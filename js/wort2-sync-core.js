import {
  SCHEMA_VERSION,
  SCORING_VERSION,
  SKILLS,
  DEFAULT_PREFS,
  DEMO_WORDS,
  MAX_ALIAS_LEN,
  uid,
  defaultSortScore,
  emptyProgress,
  emptyMap,
  provenance,
  compareClockThenDeviceThenSeq,
  isCovered,
  cloneJson,
  isSafeKey,
  own,
  sanitizeClock,
  sanitizeProgress,
  sanitizeIncludedSeq,
  sanitizePrefValue,
} from './wort2-sync-types.js?v=types2';

const SKILL_SET = new Set(SKILLS);
const PREF_KEYS = new Set(Object.keys(DEFAULT_PREFS));

/** Pass-through upgrader for schema/scoring v1. */
export function upgradeFile(file) {
  if (!file || typeof file !== 'object') return file;
  const next = cloneJson(file);
  if (!next.schemaVersion) next.schemaVersion = SCHEMA_VERSION;
  if (!next.scoringVersion) next.scoringVersion = SCORING_VERSION;
  return next;
}

function bumpClock(meta, observed = 0) {
  const safeObserved = sanitizeClock(observed) ?? 0;
  const current = sanitizeClock(meta.clock) ?? 0;
  meta.clock = Math.min(Math.max(current, safeObserved) + 1, 1e12);
  return meta.clock;
}

function observeClock(meta, clock) {
  const safe = sanitizeClock(clock);
  if (safe === null) return;
  meta.clock = Math.max(sanitizeClock(meta.clock) ?? 0, safe);
}

function coversMap(meta) {
  const covers = emptyMap();
  for (const [deviceId, seq] of Object.entries(meta.includedSeq || {})) {
    if (!isSafeKey(deviceId)) continue;
    covers[deviceId] = seq;
  }
  if (isSafeKey(meta.deviceId)) {
    covers[meta.deviceId] = Math.max(0, (meta.nextSeq || 1) - 1);
  }
  return covers;
}

function markApplied(meta, event) {
  if (!isSafeKey(event.eventId) || !isSafeKey(event.deviceId)) return;
  meta.appliedEventIds[event.eventId] = { deviceId: event.deviceId, seq: event.seq };
  observeClock(meta, event.clock);
}

function pruneApplied(meta) {
  const included = meta.includedSeq || {};
  const next = emptyMap();
  for (const [eventId, info] of Object.entries(meta.appliedEventIds || {})) {
    if (!isSafeKey(eventId) || !info || !isSafeKey(info.deviceId)) continue;
    const covered = own(included, info.deviceId);
    if (typeof covered === 'number' && info.seq <= covered) continue;
    next[eventId] = info;
  }
  meta.appliedEventIds = next;
}

function setScoreEntry(progress, wordId, skill, value, event, extras = {}) {
  if (!isSafeKey(wordId) || !SKILL_SET.has(skill)) return;
  if (!own(progress.scores, wordId)) progress.scores[wordId] = emptyMap();
  progress.scores[wordId][skill] = {
    value,
    ...extras,
    ...provenance(event),
  };
}

function clearSkillEntry(progress, wordId, skill, event) {
  const value = skill === 'sort' ? defaultSortScore(wordId) : 0;
  setScoreEntry(progress, wordId, skill, value, event, { cleared: true });
  if (skill === 'meaning' && own(progress.aliases, wordId)) delete progress.aliases[wordId];
}

function applyClearToProgress(progress, event) {
  const skills =
    event.skill === 'all' ? [...SKILLS] : event.skill && SKILL_SET.has(event.skill) ? [event.skill] : [...SKILLS];
  for (const wordId of event.wordIds || []) {
    if (!isSafeKey(wordId)) continue;
    const skillMap = own(progress.scores, wordId);
    for (const skill of skills) {
      const entry = skillMap ? own(skillMap, skill) : undefined;
      if (entry && !isCovered(entry, event.covers)) continue;
      clearSkillEntry(progress, wordId, skill, event);
    }
    if (event.skill === 'all' || event.skill === 'meaning') {
      const aliases = own(progress.aliases, wordId);
      if (aliases) {
        const kept = emptyMap();
        for (const [alias, entry] of Object.entries(aliases)) {
          if (!isSafeKey(alias)) continue;
          if (!isCovered(entry, event.covers)) kept[alias] = entry;
        }
        if (Object.keys(kept).length) progress.aliases[wordId] = kept;
        else delete progress.aliases[wordId];
      }
    }
  }
}

function applyResetToProgress(progress, event) {
  for (const wordId of Object.keys(progress.scores)) {
    if (!isSafeKey(wordId)) {
      delete progress.scores[wordId];
      continue;
    }
    for (const skill of Object.keys(progress.scores[wordId] || {})) {
      if (!SKILL_SET.has(skill)) {
        delete progress.scores[wordId][skill];
        continue;
      }
      const entry = progress.scores[wordId][skill];
      if (!isCovered(entry, event.covers)) continue;
      delete progress.scores[wordId][skill];
    }
    if (!Object.keys(progress.scores[wordId] || {}).length) delete progress.scores[wordId];
  }
  for (const wordId of Object.keys(progress.aliases)) {
    if (!isSafeKey(wordId)) {
      delete progress.aliases[wordId];
      continue;
    }
    const aliases = progress.aliases[wordId];
    const kept = Object.create(null);
    for (const [alias, entry] of Object.entries(aliases || {})) {
      if (!isSafeKey(alias)) continue;
      if (!isCovered(entry, event.covers)) kept[alias] = entry;
    }
    if (Object.keys(kept).length) progress.aliases[wordId] = kept;
    else delete progress.aliases[wordId];
  }
  const packEntry = own(progress.prefs, 'packSelection');
  if (!packEntry || isCovered(packEntry, event.covers)) {
    progress.prefs.packSelection = {
      value: [...DEFAULT_PREFS.packSelection],
      ...provenance(event),
    };
  }
}

function applyScoreToProgress(progress, event) {
  const wordId = event.wordId;
  const skill = event.skill;
  if (!isSafeKey(wordId) || !SKILL_SET.has(skill)) return;
  if (sanitizeClock(event.clock) === null) return;
  const entry = own(own(progress.scores, wordId) || emptyMap(), skill);
  if (entry && compareClockThenDeviceThenSeq(entry, event) > 0) return;
  const value = Math.max(0, Math.min(8, Number(event.value) || 0));
  setScoreEntry(progress, wordId, skill, value, event);
}

function normalizeAlias(raw) {
  const alias = String(raw || '')
    .trim()
    .toLowerCase()
    .slice(0, MAX_ALIAS_LEN);
  if (!alias || !isSafeKey(alias) || /[<>&"'`]/.test(alias)) return '';
  return alias;
}

function applyAliasToProgress(progress, event) {
  const alias = normalizeAlias(event.alias);
  if (!alias || !isSafeKey(event.wordId)) return;
  if (sanitizeClock(event.clock) === null) return;
  if (!own(progress.aliases, event.wordId)) progress.aliases[event.wordId] = emptyMap();
  const existing = own(progress.aliases[event.wordId], alias);
  if (existing && compareClockThenDeviceThenSeq(existing, event) > 0) return;
  progress.aliases[event.wordId][alias] = { ...provenance(event) };
}

function applyPackToProgress(progress, event) {
  const wordId = event.wordId;
  if (!isSafeKey(wordId) || sanitizeClock(event.clock) === null) return;
  const existing = own(progress.myPack, wordId);
  if (existing && compareClockThenDeviceThenSeq(existing, event) > 0) return;
  if (event.type === 'packRemove') {
    progress.myPack[wordId] = { present: false, ...provenance(event) };
  } else {
    progress.myPack[wordId] = { present: true, ...provenance(event) };
  }
}

function unionPrefIds(a, b) {
  const out = [];
  const seen = new Set();
  for (const item of [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])]) {
    if (typeof item !== 'string' || seen.has(item)) continue;
    seen.add(item);
    out.push(item);
  }
  return out;
}

function applyPrefToProgress(progress, event) {
  const key = event.key;
  if (!PREF_KEYS.has(key) || sanitizeClock(event.clock) === null) return;
  const value = sanitizePrefValue(key, event.value);
  if (value === undefined) return;
  const existing = own(progress.prefs, key);
  if (key === 'meaningTypeSprintDone') {
    progress.prefs[key] = {
      value: unionPrefIds(existing?.value, value),
      ...provenance(event),
    };
    return;
  }
  if (existing && compareClockThenDeviceThenSeq(existing, event) > 0) return;
  progress.prefs[key] = { value, ...provenance(event) };
}

function eventLooksValid(event) {
  if (!event || typeof event !== 'object') return false;
  if (!isSafeKey(event.eventId) || !isSafeKey(event.deviceId)) return false;
  if (sanitizeClock(event.clock) === null) return false;
  if (!Number.isSafeInteger(event.seq) || event.seq < 1) return false;
  return true;
}

export function applyEvent(progress, event) {
  if (!eventLooksValid(event)) return;
  switch (event.type) {
    case 'score':
      applyScoreToProgress(progress, event);
      break;
    case 'clear':
      applyClearToProgress(progress, event);
      break;
    case 'reset':
      applyResetToProgress(progress, event);
      break;
    case 'alias':
      applyAliasToProgress(progress, event);
      break;
    case 'packAdd':
    case 'packRemove':
      applyPackToProgress(progress, event);
      break;
    case 'pref':
      applyPrefToProgress(progress, event);
      break;
    default:
      break;
  }
}

export function mergeEvents(progress, events, meta) {
  const sorted = [...events].filter(eventLooksValid).sort(compareClockThenDeviceThenSeq);
  for (const event of sorted) {
    if (own(meta.appliedEventIds, event.eventId)) continue;
    applyEvent(progress, event);
    markApplied(meta, event);
  }
}

export function createEvent(state, partial) {
  const meta = state.meta;
  const event = {
    eventId: uid('ev'),
    deviceId: meta.deviceId,
    seq: meta.nextSeq,
    clock: bumpClock(meta),
    at: new Date().toISOString(),
    scoringVersion: SCORING_VERSION,
    ...partial,
  };
  if (event.type === 'clear' || event.type === 'reset') {
    event.covers = coversMap(meta);
  }
  if (event.type === 'alias') {
    event.alias = normalizeAlias(event.alias);
  }
  meta.nextSeq += 1;
  state.queue.push(event);
  applyEvent(state.progress, event);
  markApplied(meta, event);
  return event;
}

export function recordScore(state, wordId, skill, value) {
  if (!isSafeKey(wordId) || !SKILL_SET.has(skill)) {
    throw new Error('Invalid wordId or skill');
  }
  return createEvent(state, { type: 'score', wordId, skill, value });
}

export function recordClear(state, wordIds, skill = 'all') {
  const ids = (wordIds || []).filter(isSafeKey);
  return createEvent(state, { type: 'clear', wordIds: ids, skill });
}

export function recordReset(state) {
  return createEvent(state, { type: 'reset' });
}

export function recordAlias(state, wordId, alias) {
  if (!isSafeKey(wordId)) throw new Error('Invalid wordId');
  const normalized = normalizeAlias(alias);
  if (!normalized) throw new Error('Invalid alias');
  return createEvent(state, { type: 'alias', wordId, alias: normalized });
}

export function recordPackAdd(state, wordId) {
  if (!isSafeKey(wordId)) throw new Error('Invalid wordId');
  return createEvent(state, { type: 'packAdd', wordId });
}

export function recordPackRemove(state, wordId) {
  if (!isSafeKey(wordId)) throw new Error('Invalid wordId');
  return createEvent(state, { type: 'packRemove', wordId });
}

export function recordPref(state, key, value) {
  if (!PREF_KEYS.has(key)) throw new Error('Invalid pref key');
  return createEvent(state, { type: 'pref', key, value });
}

/** Build events from a local snapshot for account-switch merge. */
export function baselineEventsFromProgress(progress, meta) {
  const events = [];
  const push = (partial) => {
    const event = {
      eventId: uid('ev'),
      deviceId: meta.deviceId,
      seq: meta.nextSeq,
      clock: bumpClock(meta),
      at: new Date().toISOString(),
      scoringVersion: SCORING_VERSION,
      ...partial,
    };
    meta.nextSeq += 1;
    events.push(event);
  };

  for (const [wordId, skills] of Object.entries(progress.scores || {})) {
    if (!isSafeKey(wordId)) continue;
    for (const [skill, entry] of Object.entries(skills || {})) {
      if (!SKILL_SET.has(skill)) continue;
      if (entry?.cleared) {
        push({
          type: 'clear',
          wordIds: [wordId],
          skill,
          covers: { [meta.deviceId]: Math.max(0, meta.nextSeq - 1) },
        });
      } else {
        push({ type: 'score', wordId, skill, value: entry.value });
      }
    }
  }
  for (const [wordId, aliases] of Object.entries(progress.aliases || {})) {
    if (!isSafeKey(wordId)) continue;
    for (const alias of Object.keys(aliases || {})) {
      const normalized = normalizeAlias(alias);
      if (!normalized) continue;
      push({ type: 'alias', wordId, alias: normalized });
    }
  }
  for (const [wordId, entry] of Object.entries(progress.myPack || {})) {
    if (!isSafeKey(wordId)) continue;
    push({ type: entry.present ? 'packAdd' : 'packRemove', wordId });
  }
  for (const [key, entry] of Object.entries(progress.prefs || {})) {
    if (!PREF_KEYS.has(key)) continue;
    push({ type: 'pref', key, value: entry.value });
  }
  return events;
}

export function buildChangeFile(deviceId, events) {
  if (!events.length) return null;
  const seqs = events.map((e) => e.seq);
  return {
    kind: 'change',
    schemaVersion: SCHEMA_VERSION,
    scoringVersion: SCORING_VERSION,
    deviceId,
    fromSeq: Math.min(...seqs),
    toSeq: Math.max(...seqs),
    events: cloneJson(events),
  };
}

export function buildSnapshot(state) {
  const includedSeq = Object.create(null);
  for (const [deviceId, seq] of Object.entries(state.meta.includedSeq || {})) {
    if (!isSafeKey(deviceId)) continue;
    includedSeq[deviceId] = seq;
  }
  for (const event of state.queue) {
    if (!isSafeKey(event.deviceId)) continue;
    includedSeq[event.deviceId] = Math.max(includedSeq[event.deviceId] || 0, event.seq);
  }
  for (const info of Object.values(state.meta.appliedEventIds || {})) {
    if (!info || !isSafeKey(info.deviceId)) continue;
    includedSeq[info.deviceId] = Math.max(includedSeq[info.deviceId] || 0, info.seq);
  }
  if (isSafeKey(state.meta.deviceId)) {
    includedSeq[state.meta.deviceId] = Math.max(
      includedSeq[state.meta.deviceId] || 0,
      state.meta.nextSeq - 1,
    );
  }

  let maxClock = sanitizeClock(state.meta.clock) || 0;
  const bump = (entry) => {
    const c = sanitizeClock(entry?.clock);
    if (c !== null) maxClock = Math.max(maxClock, c);
  };
  for (const skills of Object.values(state.progress.scores || {})) {
    for (const entry of Object.values(skills || {})) bump(entry);
  }
  for (const aliases of Object.values(state.progress.aliases || {})) {
    for (const entry of Object.values(aliases || {})) bump(entry);
  }
  for (const entry of Object.values(state.progress.myPack || {})) bump(entry);
  for (const entry of Object.values(state.progress.prefs || {})) bump(entry);

  // Re-sanitize so snapshot bodies never ship polluted JSON maps.
  const cleanProgress = sanitizeProgress(state.progress);

  return {
    kind: 'snapshot',
    schemaVersion: SCHEMA_VERSION,
    scoringVersion: SCORING_VERSION,
    snapshotId: uid('snap'),
    deviceId: state.meta.deviceId,
    maxClock,
    writtenAt: new Date().toISOString(),
    includedSeq,
    progress: cleanProgress,
  };
}

export function chooseNewestSnapshot(files) {
  const snaps = files.filter((f) => f.kind === 'snapshot' || f.appProperties?.kind === 'snapshot');
  if (!snaps.length) return null;
  return snaps.slice().sort((a, b) => {
    const aClock = sanitizeClock(a.maxClock ?? a.appProperties?.maxClock) ?? 0;
    const bClock = sanitizeClock(b.maxClock ?? b.appProperties?.maxClock) ?? 0;
    if (aClock !== bClock) return bClock - aClock;
    const aTime = a.createdTime || a.writtenAt || '';
    const bTime = b.createdTime || b.writtenAt || '';
    if (aTime !== bTime) return aTime < bTime ? 1 : -1;
    const aDev = a.deviceId || a.appProperties?.deviceId || '';
    const bDev = b.deviceId || b.appProperties?.deviceId || '';
    if (aDev !== bDev) return aDev < bDev ? 1 : -1;
    const aId = a.snapshotId || a.appProperties?.snapshotId || '';
    const bId = b.snapshotId || b.appProperties?.snapshotId || '';
    return aId < bId ? 1 : -1;
  })[0];
}

export function eventsNeededAfterSnapshot(changeFiles, snapshot) {
  const included = snapshot?.includedSeq || {};
  const out = [];
  for (const file of changeFiles) {
    const body = file.body || file;
    for (const event of body.events || []) {
      if (!eventLooksValid(event)) continue;
      const covered = own(included, event.deviceId);
      if (typeof covered === 'number' && event.seq <= covered) continue;
      out.push(event);
    }
  }
  return out;
}

export function getDisplayScore(progress, wordId, skill) {
  const entry = own(own(progress.scores, wordId) || emptyMap(), skill);
  if (!entry) return skill === 'sort' ? defaultSortScore(wordId) : 0;
  return entry.value;
}

export function summarizeProgress(progress) {
  const rows = [];
  for (const word of Object.values(DEMO_WORDS)) {
    const skillMap = own(progress.scores, word.id) || emptyMap();
    const aliasMap = own(progress.aliases, word.id) || emptyMap();
    const pack = own(progress.myPack, word.id);
    rows.push({
      id: word.id,
      lemma: word.lemma,
      sort: getDisplayScore(progress, word.id, 'sort'),
      meaning: getDisplayScore(progress, word.id, 'meaning'),
      sortCleared: !!own(skillMap, 'sort')?.cleared,
      meaningCleared: !!own(skillMap, 'meaning')?.cleared,
      inPack: !!pack?.present,
      aliases: Object.keys(aliasMap).filter(isSafeKey),
    });
  }
  return rows;
}

export function applySnapshotLocally(state, snapshot) {
  const body = upgradeFile(snapshot.body || snapshot);
  state.progress = sanitizeProgress(body.progress || emptyProgress());
  state.meta.includedSeq = sanitizeIncludedSeq(body.includedSeq || {});
  state.meta.lastSnapshotId = isSafeKey(body.snapshotId) ? body.snapshotId : null;
  // Snapshot replaces progress; drop applied ids so post-snapshot change
  // events (including this device's uploaded-but-wiped scores) can re-merge.
  state.meta.appliedEventIds = emptyMap();
  observeClock(state.meta, body.maxClock || 0);
}

export function progressHasPlayData(progress) {
  const p = progress || emptyProgress();
  if (Object.keys(p.scores || {}).length) return true;
  if (Object.keys(p.aliases || {}).length) return true;
  if (Object.keys(p.myPack || {}).length) return true;
  return false;
}

/**
 * Per skill, keep the higher numeric score. Aliases and My Pack are unions.
 * Prefs prefer local when both exist.
 *
 * Returns a baseline *draft* (values only — no deviceId/seq/clock/eventId).
 * Callers must pass this through baselineEventsFromProgress so real provenance
 * is minted; do not persist or upload this draft as a snapshot.
 */
export function maxMergeProgress(localProgress, remoteProgress) {
  const local = sanitizeProgress(localProgress);
  const remote = sanitizeProgress(remoteProgress);
  const out = emptyProgress();

  const wordIds = new Set([
    ...Object.keys(local.scores || {}),
    ...Object.keys(remote.scores || {}),
  ]);
  for (const wordId of wordIds) {
    if (!isSafeKey(wordId)) continue;
    const localSkills = own(local.scores, wordId) || emptyMap();
    const remoteSkills = own(remote.scores, wordId) || emptyMap();
    for (const skill of SKILLS) {
      const a = own(localSkills, skill);
      const b = own(remoteSkills, skill);
      if (!a && !b) continue;
      if (a?.cleared && !b) {
        if (!own(out.scores, wordId)) out.scores[wordId] = emptyMap();
        out.scores[wordId][skill] = { value: a.value, cleared: true };
        continue;
      }
      if (b?.cleared && !a) {
        if (!own(out.scores, wordId)) out.scores[wordId] = emptyMap();
        out.scores[wordId][skill] = { value: b.value, cleared: true };
        continue;
      }
      const av = a && !a.cleared ? Number(a.value) : null;
      const bv = b && !b.cleared ? Number(b.value) : null;
      if (av == null && bv == null) continue;
      const value = av == null ? bv : bv == null ? av : Math.max(av, bv);
      if (!own(out.scores, wordId)) out.scores[wordId] = emptyMap();
      out.scores[wordId][skill] = { value };
    }
  }

  const aliasWords = new Set([
    ...Object.keys(local.aliases || {}),
    ...Object.keys(remote.aliases || {}),
  ]);
  for (const wordId of aliasWords) {
    if (!isSafeKey(wordId)) continue;
    const merged = emptyMap();
    for (const src of [local.aliases, remote.aliases]) {
      const map = own(src, wordId) || emptyMap();
      for (const alias of Object.keys(map)) {
        const normalized = normalizeAlias(alias);
        if (normalized) merged[normalized] = true;
      }
    }
    if (Object.keys(merged).length) out.aliases[wordId] = merged;
  }

  const packWords = new Set([
    ...Object.keys(local.myPack || {}),
    ...Object.keys(remote.myPack || {}),
  ]);
  for (const wordId of packWords) {
    if (!isSafeKey(wordId)) continue;
    const a = own(local.myPack, wordId);
    const b = own(remote.myPack, wordId);
    const present = !!(a?.present || b?.present);
    if (present || a || b) out.myPack[wordId] = { present };
  }

  for (const key of PREF_KEYS) {
    const a = own(local.prefs, key);
    const b = own(remote.prefs, key);
    if (key === 'meaningTypeSprintDone') {
      const value = unionPrefIds(a?.value, b?.value);
      if (value.length) out.prefs[key] = { value };
      continue;
    }
    const entry = a || b;
    if (!entry) continue;
    out.prefs[key] = { value: entry.value };
  }

  return out;
}

export { pruneApplied, observeClock, bumpClock, coversMap, normalizeAlias, eventLooksValid };
