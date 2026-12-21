import {
  SNAPSHOT_EVENT_THRESHOLD,
  GRACE_MS,
  emptyLocalState,
  emptyProgress,
  emptyMap,
  cloneJson,
  uid,
  sanitizeClock,
  sanitizeProgress,
  sanitizeSyncMeta,
  sanitizeIncludedSeq,
  sanitizePendingUpload,
} from './wort2-sync-types.js?v=types2';
import {
  upgradeFile,
  buildChangeFile,
  buildSnapshot,
  chooseNewestSnapshot,
  eventsNeededAfterSnapshot,
  mergeEvents,
  applySnapshotLocally,
  baselineEventsFromProgress,
  pruneApplied,
  progressHasPlayData,
  maxMergeProgress,
  recordScore,
  recordClear,
  recordReset,
  recordAlias,
  recordPackAdd,
  recordPackRemove,
  recordPref,
  summarizeProgress,
} from './wort2-sync-core.js?v=core3';

function storageKey(label) {
  return `wort2-drive-sync-proto:${label}`;
}

export function loadLocalState(label, deviceId) {
  try {
    const raw = localStorage.getItem(storageKey(label));
    if (!raw) return emptyLocalState(deviceId || uid('dev'));
    const parsed = JSON.parse(raw);
    const fallbackDeviceId = deviceId || uid('dev');
    return {
      progress: sanitizeProgress(parsed.progress),
      queue: Array.isArray(parsed.queue) ? parsed.queue : [],
      meta: sanitizeSyncMeta(parsed.meta, fallbackDeviceId),
    };
  } catch (_) {
    return emptyLocalState(deviceId || uid('dev'));
  }
}

export function saveLocalState(label, state) {
  localStorage.setItem(
    storageKey(label),
    JSON.stringify({
      progress: state.progress,
      queue: state.queue,
      meta: state.meta,
    }),
  );
}

function changeFileName(deviceId, fromSeq, toSeq) {
  return `change_${deviceId}_${fromSeq}-${toSeq}.json`;
}

function snapshotFileName(snapshot) {
  return `snapshot_${snapshot.deviceId}_${snapshot.snapshotId}_c${snapshot.maxClock}.json`;
}

function statusFileName(deviceId) {
  return `status_${deviceId}.json`;
}

function ageMs(iso) {
  const t = Date.parse(iso || '');
  if (!Number.isFinite(t)) return Number.POSITIVE_INFINITY;
  return Date.now() - t;
}

/**
 * Sync engine for one local device label against a Drive adapter.
 */
export function createSyncEngine({
  label,
  drive,
  deviceId,
  getAccountSub = () => null,
  onLog = () => {},
  onPhase = () => {},
} = {}) {
  let state = loadLocalState(label, deviceId);
  let syncing = false;
  let status = 'idle';
  /** After the player picks cloud/device/max, the next sync must not re-prompt. */
  let skipSeedConflictOnce = false;

  function persist() {
    saveLocalState(label, state);
  }

  function log(message, detail) {
    onLog({ at: new Date().toISOString(), message, detail });
  }

  function setStatus(next) {
    status = next;
    try {
      onPhase(next);
    } catch (_) {
      /* UI listeners must not break sync */
    }
  }

  function ensureFreshDeviceForAccount(sub) {
    if (!sub) return { switched: false };
    const prev = state.meta.accountSub;
    if (prev && prev !== sub) {
      // Keep a copy for the merge prompt, but clear local progress immediately so a
      // refresh mid-confirm cannot snapshot account A's data into account B.
      const localProgress = sanitizeProgress(state.progress);
      state.meta.accountSub = sub;
      state.meta.deviceId = uid('dev');
      state.meta.nextSeq = 1;
      state.meta.clock = 0;
      state.meta.appliedEventIds = emptyMap();
      state.meta.includedSeq = emptyMap();
      state.meta.lastSnapshotId = null;
      state.meta.pendingUpload = null;
      state.queue = [];
      state.progress = emptyProgress();
      persist();
      return { switched: true, previousSub: prev, localProgress };
    }
    if (!prev) {
      state.meta.accountSub = sub;
      persist();
    }
    return { switched: false };
  }

  async function uploadPending() {
    const pending = state.meta.pendingUpload
      ? sanitizePendingUpload(state.meta.pendingUpload)
      : buildChangeFile(
          state.meta.deviceId,
          state.queue.filter((e) => !e._uploaded),
        );
    if (!pending) {
      if (state.meta.pendingUpload) {
        state.meta.pendingUpload = null;
        persist();
      }
      return null;
    }

    state.meta.pendingUpload = pending;
    persist();

    const changeMaxClock = Math.max(
      0,
      ...(pending.events || []).map((e) => sanitizeClock(e.clock) ?? 0),
    );
    pending.maxClock = changeMaxClock;
    const uploaded = await drive.createFile({
      name: changeFileName(pending.deviceId, pending.fromSeq, pending.toSeq),
      body: pending,
      appProperties: {
        kind: 'change',
        deviceId: pending.deviceId,
        fromSeq: String(pending.fromSeq),
        toSeq: String(pending.toSeq),
        maxClock: String(changeMaxClock),
      },
    });

    const ids = new Set((pending.events || []).map((e) => e.eventId));
    state.queue = state.queue.filter((e) => !ids.has(e.eventId));
    state.meta.pendingUpload = null;
    persist();
    log('Uploaded change file', { id: uploaded.id, fromSeq: pending.fromSeq, toSeq: pending.toSeq });
    return uploaded;
  }

  async function writeSnapshotIfNeeded(force = false) {
    const appliedCount = Object.keys(state.meta.appliedEventIds || {}).length;
    const need =
      force ||
      !state.meta.lastSnapshotId ||
      appliedCount >= SNAPSHOT_EVENT_THRESHOLD;
    if (!need) return null;

    const snapshot = buildSnapshot(state);
    const created = await drive.createFile({
      name: snapshotFileName(snapshot),
      body: snapshot,
      appProperties: {
        kind: 'snapshot',
        snapshotId: snapshot.snapshotId,
        deviceId: snapshot.deviceId,
        maxClock: String(snapshot.maxClock),
      },
    });
    state.meta.lastSnapshotId = snapshot.snapshotId;
    state.meta.includedSeq = sanitizeIncludedSeq(snapshot.includedSeq);
    pruneApplied(state.meta);
    persist();
    log('Wrote snapshot', { id: created.id, snapshotId: snapshot.snapshotId, maxClock: snapshot.maxClock });
    return { file: created, snapshot };
  }

  async function updateStatusFile(snapshotId) {
    const listing = await drive.listFiles();
    const existing = listing.find(
      (f) => f.appProperties?.kind === 'status' && f.appProperties?.deviceId === state.meta.deviceId,
    );
    const body = {
      kind: 'status',
      deviceId: state.meta.deviceId,
      snapshotId,
      updatedAt: new Date().toISOString(),
    };
    if (existing) {
      await drive.updateFile(existing.id, {
        body,
        appProperties: {
          kind: 'status',
          deviceId: state.meta.deviceId,
          snapshotId: snapshotId || '',
        },
      });
    } else {
      await drive.createFile({
        name: statusFileName(state.meta.deviceId),
        body,
        appProperties: {
          kind: 'status',
          deviceId: state.meta.deviceId,
          snapshotId: snapshotId || '',
        },
      });
    }
  }

  async function cleanup(listing, chosenSnapshot) {
    if (!chosenSnapshot) return;
    const snapBody =
      chosenSnapshot.body ||
      (await drive.readFile(chosenSnapshot.id).then(upgradeFile));
    const included = snapBody.includedSeq || {};
    const statusFiles = listing.filter((f) => f.appProperties?.kind === 'status');
    const active = statusFiles.filter((f) => ageMs(f.modifiedTime) <= GRACE_MS);
    const snapId = snapBody.snapshotId;

    for (const file of listing) {
      if (file.appProperties?.kind !== 'change') continue;
      const deviceId = file.appProperties.deviceId;
      const toSeq = Number(file.appProperties.toSeq || 0);
      const covered = included[deviceId];
      if (!(typeof covered === 'number' && toSeq <= covered)) continue;
      const mergedBySnapshot = state.meta.lastSnapshotId === snapId || !!state.meta.includedSeq[deviceId];
      if (!mergedBySnapshot) continue;
      const allActiveHaveSnap = active.every((s) => {
        const named = s.appProperties?.snapshotId;
        return named === snapId;
      });
      const oldEnough = ageMs(file.createdTime) > GRACE_MS;
      if (!allActiveHaveSnap && !oldEnough) continue;
      await drive.deleteFile(file.id);
      log('Deleted change file', { id: file.id, name: file.name });
    }
  }

  async function peekRemoteMaxClock() {
    try {
      const listing = await drive.listFiles();
      let max = 0;
      const snapMeta = chooseNewestSnapshot(listing);
      if (snapMeta) {
        const fromProps = sanitizeClock(snapMeta.maxClock ?? snapMeta.appProperties?.maxClock);
        if (fromProps !== null) max = Math.max(max, fromProps);
        else {
          const body = upgradeFile(await drive.readFile(snapMeta.id));
          const fromBody = sanitizeClock(body.maxClock);
          if (fromBody !== null) max = Math.max(max, fromBody);
        }
      }
      // Include unsnapshotted change files so baseline clocks beat recent remotes.
      for (const file of listing) {
        if (file.appProperties?.kind !== 'change') continue;
        const c = sanitizeClock(file.appProperties?.maxClock);
        if (c !== null) max = Math.max(max, c);
      }
      return max;
    } catch (_) {
      return 0;
    }
  }

  /**
   * Compare this device's last successful sync to other devices' status files.
   * Used for the soft “another device synced more recently” prompt.
   */
  async function loadRemoteProgress() {
    const listing = await drive.listFiles();
    const snapMeta = chooseNewestSnapshot(listing);
    let progress = emptyProgress();
    const meta = {
      deviceId: state.meta.deviceId,
      nextSeq: 1,
      clock: 0,
      appliedEventIds: emptyMap(),
      includedSeq: emptyMap(),
    };
    let maxClock = 0;
    if (snapMeta) {
      const body = upgradeFile(await drive.readFile(snapMeta.id));
      progress = sanitizeProgress(body.progress || emptyProgress());
      meta.includedSeq = sanitizeIncludedSeq(body.includedSeq || {});
      maxClock = Math.max(maxClock, sanitizeClock(body.maxClock) || 0);
    }
    const changeMetas = listing.filter((f) => f.appProperties?.kind === 'change');
    const changeBodies = [];
    for (const file of changeMetas) {
      const body = upgradeFile(await drive.readFile(file.id));
      changeBodies.push({ ...file, body });
    }
    const remoteEvents = eventsNeededAfterSnapshot(changeBodies, {
      includedSeq: meta.includedSeq,
    });
    if (remoteEvents.length) {
      mergeEvents(progress, remoteEvents, meta);
      for (const event of remoteEvents) {
        maxClock = Math.max(maxClock, sanitizeClock(event.clock) || 0);
      }
    }
    return {
      progress: sanitizeProgress(progress),
      maxClock,
      hasData: !!snapMeta || changeMetas.length > 0 || progressHasPlayData(progress),
    };
  }

  function applySeedChoice(choice, { localProgress, remoteProgress, remoteMaxClock = 0 } = {}) {
    state.queue = [];
    state.meta.pendingUpload = null;
    state.meta.appliedEventIds = emptyMap();
    state.meta.includedSeq = emptyMap();
    state.meta.lastSnapshotId = null;
    skipSeedConflictOnce = true;

    if (choice === 'cloud') {
      state.progress = emptyProgress();
      persist();
      log('Seed choice: use cloud');
      return;
    }

    // 'max' returns a values-only draft; baselineEventsFromProgress (via
    // mergeAccountProgress) mints real device provenance. Never persist the draft.
    const source =
      choice === 'max'
        ? maxMergeProgress(localProgress, remoteProgress || emptyProgress())
        : sanitizeProgress(localProgress);
    state.progress = emptyProgress();
    persist();
    mergeAccountProgress(source, { remoteMaxClock, draft: choice === 'max' });
    log('Seed choice applied', { choice, events: state.queue.length, remoteMaxClock });
  }

  async function peekPeerActivity({ sinceIso = null } = {}) {
    const listing = await drive.listFiles();
    const mine = state.meta.deviceId;
    const sinceMs = Date.parse(sinceIso || '') || 0;
    const peers = [];
    let newestPeer = null;
    for (const file of listing) {
      if (file.appProperties?.kind !== 'status') continue;
      const peerId = file.appProperties?.deviceId;
      if (!peerId || peerId === mine) continue;
      const modifiedTime = file.modifiedTime || null;
      const peer = {
        deviceId: peerId,
        modifiedTime,
        snapshotId: file.appProperties?.snapshotId || null,
      };
      peers.push(peer);
      const t = Date.parse(modifiedTime || '') || 0;
      if (!newestPeer || t > (Date.parse(newestPeer.modifiedTime || '') || 0)) {
        newestPeer = peer;
      }
    }
    const newerPeers = peers.filter((p) => (Date.parse(p.modifiedTime || '') || 0) > sinceMs);
    return {
      deviceId: mine,
      peers,
      newerPeers,
      newestPeer,
      stale: newerPeers.length > 0,
    };
  }

  async function sync({ forceSnapshot = false } = {}) {
    if (syncing) {
      log('Sync already running');
      return { status: 'busy' };
    }
    syncing = true;
    setStatus('syncing');
    try {
      const sub = getAccountSub?.() || null;
      if (drive.kind === 'google' && !sub) {
        throw new Error('Google account identity required before sync');
      }
      const switched = ensureFreshDeviceForAccount(sub);
      if (switched.switched) {
        log('Account changed; reset sync cursors and device id', {
          previousSub: switched.previousSub,
          nextSub: sub,
        });
        const remote = await loadRemoteProgress();
        if (remote.hasData && progressHasPlayData(switched.localProgress)) {
          setStatus('choosing');
          return {
            status: 'seed-conflict',
            reason: 'account-switch',
            previousSub: switched.previousSub,
            localProgress: switched.localProgress,
            remoteProgress: remote.progress,
            remoteMaxClock: remote.maxClock,
            hasRemote: true,
          };
        }
        if (progressHasPlayData(switched.localProgress)) {
          mergeAccountProgress(switched.localProgress, {
            remoteMaxClock: remote.maxClock,
          });
        }
      }

      // First sync against an account that already has Drive data, while this
      // device also has local scores — pause for cloud / device / max choice.
      const bypassSeed = skipSeedConflictOnce;
      skipSeedConflictOnce = false;
      if (!bypassSeed && !state.meta.lastSnapshotId && progressHasPlayData(state.progress)) {
        const remote = await loadRemoteProgress();
        if (remote.hasData) {
          setStatus('choosing');
          return {
            status: 'seed-conflict',
            reason: 'first-sync',
            localProgress: sanitizeProgress(state.progress),
            remoteProgress: remote.progress,
            remoteMaxClock: remote.maxClock,
            hasRemote: true,
          };
        }
      }

      setStatus('uploading');
      await uploadPending();

      setStatus('downloading');
      const listing = await drive.listFiles();
      const snapMeta = chooseNewestSnapshot(listing);
      let chosenBody = null;
      if (snapMeta && snapMeta.snapshotId !== state.meta.lastSnapshotId && snapMeta.appProperties?.snapshotId !== state.meta.lastSnapshotId) {
        chosenBody = upgradeFile(await drive.readFile(snapMeta.id));
        applySnapshotLocally(state, chosenBody);
        persist();
        log('Applied remote snapshot', { snapshotId: chosenBody.snapshotId, maxClock: chosenBody.maxClock });
      } else if (snapMeta) {
        chosenBody = {
          snapshotId: snapMeta.snapshotId || snapMeta.appProperties?.snapshotId,
          includedSeq: state.meta.includedSeq,
          maxClock: Number(snapMeta.maxClock || snapMeta.appProperties?.maxClock || 0),
        };
      }

      const changeMetas = listing.filter((f) => f.appProperties?.kind === 'change');
      const changeBodies = [];
      for (const meta of changeMetas) {
        const body = upgradeFile(await drive.readFile(meta.id));
        changeBodies.push({ ...meta, body });
      }
      const remoteEvents = eventsNeededAfterSnapshot(changeBodies, {
        includedSeq: state.meta.includedSeq,
      });
      if (remoteEvents.length) {
        setStatus('downloading');
        mergeEvents(state.progress, remoteEvents, state.meta);
        persist();
        log('Merged remote events', { count: remoteEvents.length });
      }

      setStatus('uploading');
      const written = await writeSnapshotIfNeeded(forceSnapshot);
      const statusSnapId =
        written?.snapshot?.snapshotId || state.meta.lastSnapshotId || chosenBody?.snapshotId || '';
      await updateStatusFile(statusSnapId);

      const listingAfter = await drive.listFiles();
      const chosenAfter = chooseNewestSnapshot(listingAfter);
      await cleanup(listingAfter, chosenAfter);

      setStatus('synced');
      return { status: 'synced', remoteEvents: remoteEvents.length };
    } catch (err) {
      setStatus('error');
      log('Sync failed', { error: String(err?.message || err) });
      throw err;
    } finally {
      syncing = false;
      if (status !== 'synced' && status !== 'error' && status !== 'choosing') {
        setStatus('idle');
      }
    }
  }

  function mergeAccountProgress(localProgress, { remoteMaxClock = 0, draft = false } = {}) {
    // Advance past the remote account's clock before minting baseline events,
    // so local-only history does not lose every LWW conflict by default.
    const remote = sanitizeClock(remoteMaxClock) ?? 0;
    if (remote > 0) {
      state.meta.clock = Math.max(state.meta.clock || 0, remote);
    }
    // Drafts from maxMergeProgress have no provenance; sanitizeProgress would
    // drop them. baselineEventsFromProgress only needs values and mints ids.
    const forBaseline = draft ? localProgress : sanitizeProgress(localProgress);
    const events = baselineEventsFromProgress(forBaseline, state.meta);
    state.queue.push(...events);
    mergeEvents(state.progress, events, state.meta);
    persist();
    log('Queued baseline events from previous local snapshot', {
      count: events.length,
      remoteMaxClock: remote,
    });
  }

  function replaceWithRemoteOnly() {
    state.progress = emptyProgress();
    state.queue = [];
    state.meta.appliedEventIds = emptyMap();
    state.meta.includedSeq = emptyMap();
    state.meta.lastSnapshotId = null;
    persist();
  }

  return {
    getState: () => state,
    getStatus: () => status,
    persist,
    summarize: () => summarizeProgress(state.progress),
    peekPeerActivity,
    peekRemoteMaxClock,
    loadRemoteProgress,
    applySeedChoice,
    recordScore: (wordId, skill, value) => {
      const event = recordScore(state, wordId, skill, value);
      persist();
      return event;
    },
    recordClear: (wordIds, skill) => {
      const event = recordClear(state, wordIds, skill);
      persist();
      return event;
    },
    recordReset: () => {
      const event = recordReset(state);
      persist();
      return event;
    },
    recordAlias: (wordId, alias) => {
      const event = recordAlias(state, wordId, alias);
      persist();
      return event;
    },
    recordPackAdd: (wordId) => {
      const event = recordPackAdd(state, wordId);
      persist();
      return event;
    },
    recordPackRemove: (wordId) => {
      const event = recordPackRemove(state, wordId);
      persist();
      return event;
    },
    recordPref: (key, value) => {
      const event = recordPref(state, key, value);
      persist();
      return event;
    },
    sync,
    mergeAccountProgress,
    replaceWithRemoteOnly,
    resetLocal() {
      state = emptyLocalState(uid('dev'));
      persist();
    },
  };
}
