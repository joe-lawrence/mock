/**
 * WortMatch Drive sync facade.
 * Dual-writes skill scores into the sparse event engine while the game keeps
 * dense appState maps. Supports one-time import from wortmatch_sort_pwa_v6.
 */
import { createGoogleAuth } from './wort2-auth-google.js?v=auth1';
import { createGoogleDrive } from './wort2-drive-google.js';
import { createMockDrive } from './wort2-drive-mock.js';
import { createSyncEngine } from './wort2-sync-engine.js?v=seed3';
import {
  SKILLS,
  defaultSortScore as protoDefaultSort,
  isSafeKey,
  own,
} from './wort2-sync-types.js?v=types2';

const CLIENT_ID_KEY = 'wort2-drive-client-id';
const LEGACY_IMPORT_KEY = 'wort2-sync-legacy-imported-v1';
const ENGINE_LABEL = 'wort2:main';

const SKILL_TO_APP_MAP = {
  sort: 'scores',
  meaning: 'meaningScores',
  meaningType: 'meaningTypeScores',
  pluralRecognize: 'pluralRecognizeScores',
  pluralProduce: 'pluralProduceScores',
  picture: 'pictureScores',
};

function initialSortFor(wordId, vocabById) {
  const item = vocabById?.get?.(wordId);
  if (item && typeof item.initialScore === 'number') return item.initialScore;
  return protoDefaultSort(wordId);
}

/**
 * @param {object} opts
 * @param {() => object} opts.getAppState
 * @param {(state: object) => void} opts.setAppStatePatch - apply dense score maps etc.
 * @param {() => void} opts.persistAppState
 * @param {Map<string, object>} opts.vocabById
 * @param {(info: object) => void} [opts.onStatus]
 */
export function createWort2Sync({
  getAppState,
  persistAppState,
  applyRemoteProgress,
  vocabById,
  onStatus = () => {},
  /** @type {(info: object) => Promise<'cloud'|'device'|'max'>} */
  onSeedConflict = null,
} = {}) {
  let auth = null;
  let engine = null;
  let drive = null;
  let usingGoogle = false;
  let lastError = null;
  let lastSyncAt = null;
  let syncing = false;
  let phase = 'idle';
  let peerHint = null;

  function clientId() {
    return (
      localStorage.getItem(CLIENT_ID_KEY) ||
      localStorage.getItem('wort2-drive-sync-proto:clientId') ||
      ''
    ).trim();
  }

  function setClientId(id) {
    localStorage.setItem(CLIENT_ID_KEY, String(id || '').trim());
    // Recreate on next ensure so Drive adapter matches the new client id.
    engine = null;
    auth = null;
    drive = null;
    usingGoogle = false;
  }

  function emit() {
    const state = engine?.getState();
    const pending = state?.queue?.length || 0;
    const profile = auth?.getProfile?.() || null;
    const engineStatus = engine?.getStatus?.() || phase || 'idle';
    onStatus({
      signedIn: !!auth?.isSignedIn?.(),
      email: profile?.email || null,
      pending,
      syncing,
      phase: syncing ? phase || engineStatus : engineStatus,
      lastSyncAt,
      lastError,
      status: engineStatus,
      hasClientId: !!clientId(),
      mode: usingGoogle ? 'google' : 'local',
      peerHint,
    });
  }

  function ensureEngine() {
    const id = clientId();
    const wantGoogle = !!id;
    if (engine && wantGoogle === usingGoogle) return engine;

    if (wantGoogle) {
      auth = createGoogleAuth({
        clientId: id,
        onChange: () => emit(),
      });
      drive = createGoogleDrive({
        getAccessToken: () => auth.getAccessToken(),
      });
    } else {
      auth = null;
      drive = createMockDrive();
    }
    usingGoogle = wantGoogle;
    engine = createSyncEngine({
      label: ENGINE_LABEL,
      drive,
      getAccountSub: () => auth?.getProfile()?.sub || null,
      onLog: () => {},
      onPhase: (next) => {
        phase = next || 'idle';
        emit();
      },
    });
    return engine;
  }

  function noteScore(wordId, skill, value) {
    ensureEngine();
    if (!isSafeKey(wordId) || !SKILLS.includes(skill)) return;
    const v = Math.max(0, Math.min(8, Number(value) || 0));
    try {
      // Skip no-op notes so Check Answers / exit don't re-dirty a clean queue.
      const existing = engine.getState()?.progress?.scores?.[wordId]?.[skill];
      if (existing && !existing.cleared && Number(existing.value) === v) return;
      engine.recordScore(wordId, skill, v);
      emit();
    } catch (err) {
      lastError = String(err?.message || err);
      emit();
    }
  }

  function noteClear(wordIds, skill) {
    ensureEngine();
    try {
      engine.recordClear(wordIds, skill);
      emit();
    } catch (err) {
      lastError = String(err?.message || err);
      emit();
    }
  }

  function noteReset() {
    ensureEngine();
    try {
      engine.recordReset();
      emit();
    } catch (err) {
      lastError = String(err?.message || err);
      emit();
    }
  }

  function noteAlias(wordId, alias) {
    ensureEngine();
    try {
      engine.recordAlias(wordId, alias);
      emit();
    } catch (_) {
      /* invalid alias — ignore for sync */
    }
  }

  function notePackAdd(wordId) {
    ensureEngine();
    try {
      engine.recordPackAdd(wordId);
      emit();
    } catch (_) {}
  }

  function notePackRemove(wordId) {
    ensureEngine();
    try {
      engine.recordPackRemove(wordId);
      emit();
    } catch (_) {}
  }

  function notePref(key, value) {
    ensureEngine();
    try {
      engine.recordPref(key, value);
      emit();
    } catch (_) {}
  }

  function noteTypeSprintDone() {
    const app = getAppState?.();
    const done = app?.meaningTypeSprintDone;
    if (!done || typeof done !== 'object') return;
    const ids = Object.keys(done)
      .filter((id) => done[id] && isSafeKey(id))
      .sort();
    if (!ids.length) return;
    ensureEngine();
    try {
      const existing = engine.getState()?.progress?.prefs?.meaningTypeSprintDone?.value;
      const merged = [...new Set([...(Array.isArray(existing) ? existing : []), ...ids])].sort();
      if (
        Array.isArray(existing) &&
        existing.length === merged.length &&
        existing.every((id, i) => id === merged[i])
      ) {
        return;
      }
      engine.recordPref('meaningTypeSprintDone', merged);
      emit();
    } catch (_) {}
  }

  /**
   * Import non-default scores / aliases / My Pack from dense appState once.
   */
  function importLegacyIfNeeded() {
    if (localStorage.getItem(LEGACY_IMPORT_KEY)) return { imported: false, reason: 'already' };
    ensureEngine();
    const progress = engine.getState().progress;
    const hasSparse = Object.keys(progress.scores || {}).length > 0;
    if (hasSparse) {
      localStorage.setItem(LEGACY_IMPORT_KEY, new Date().toISOString());
      return { imported: false, reason: 'sparse-exists' };
    }

    const app = getAppState?.();
    if (!app) return { imported: false, reason: 'no-app' };

    let count = 0;
    const note = (wordId, skill, value, def) => {
      if (typeof value !== 'number') return;
      if (value === def) return;
      engine.recordScore(wordId, skill, value);
      count += 1;
    };

    for (const [wordId, value] of Object.entries(app.scores || {})) {
      note(wordId, 'sort', value, initialSortFor(wordId, vocabById));
    }
    for (const [wordId, value] of Object.entries(app.meaningScores || {})) {
      note(wordId, 'meaning', value, 0);
    }
    for (const [wordId, value] of Object.entries(app.meaningTypeScores || {})) {
      note(wordId, 'meaningType', value, 0);
    }
    for (const [wordId, value] of Object.entries(app.pluralRecognizeScores || {})) {
      note(wordId, 'pluralRecognize', value, 0);
    }
    for (const [wordId, value] of Object.entries(app.pluralProduceScores || {})) {
      note(wordId, 'pluralProduce', value, 0);
    }
    for (const [wordId, value] of Object.entries(app.pictureScores || {})) {
      note(wordId, 'picture', value, 0);
    }

    for (const [wordId, aliases] of Object.entries(app.meaningUserAliases || {})) {
      if (!Array.isArray(aliases)) continue;
      for (const alias of aliases) {
        try {
          engine.recordAlias(wordId, alias);
          count += 1;
        } catch (_) {}
      }
    }
    for (const wordId of app.userPackIds || []) {
      try {
        engine.recordPackAdd(wordId);
        count += 1;
      } catch (_) {}
    }

    if (Array.isArray(app.setupPackKeys)) {
      try {
        engine.recordPref('packSelection', [...app.setupPackKeys]);
        count += 1;
      } catch (_) {}
    }
    if (typeof app.setupPractice === 'string') {
      try {
        engine.recordPref('practice', app.setupPractice);
        count += 1;
      } catch (_) {}
    }
    if (typeof app.sortMode === 'string') {
      try {
        engine.recordPref('sortMode', app.sortMode);
        count += 1;
      } catch (_) {}
    }
    if (typeof app.soundEnabled === 'boolean') {
      try {
        engine.recordPref('soundEnabled', app.soundEnabled);
        count += 1;
      } catch (_) {}
    }
    if (typeof app.speechEnabled === 'boolean') {
      try {
        engine.recordPref('speechEnabled', app.speechEnabled);
        count += 1;
      } catch (_) {}
    }

    localStorage.setItem(LEGACY_IMPORT_KEY, new Date().toISOString());
    emit();
    return { imported: true, count };
  }

  function progressToDenseMaps(progress) {
    const scores = {};
    const meaningScores = {};
    const meaningTypeScores = {};
    const pluralRecognizeScores = {};
    const pluralProduceScores = {};
    const pictureScores = {};
    const meaningUserAliases = {};
    const myPack = {};

    for (const [wordId, skills] of Object.entries(progress.scores || {})) {
      if (!isSafeKey(wordId)) continue;
      for (const skill of SKILLS) {
        const entry = own(skills, skill);
        if (!entry || typeof entry.value !== 'number') continue;
        const mapName = SKILL_TO_APP_MAP[skill];
        const target =
          mapName === 'scores'
            ? scores
            : mapName === 'meaningScores'
              ? meaningScores
              : mapName === 'meaningTypeScores'
                ? meaningTypeScores
                : mapName === 'pluralRecognizeScores'
                  ? pluralRecognizeScores
                  : mapName === 'pluralProduceScores'
                    ? pluralProduceScores
                    : pictureScores;
        target[wordId] = entry.value;
      }
    }
    for (const [wordId, aliases] of Object.entries(progress.aliases || {})) {
      if (!isSafeKey(wordId)) continue;
      meaningUserAliases[wordId] = Object.keys(aliases || {}).filter(isSafeKey);
    }
    for (const [wordId, entry] of Object.entries(progress.myPack || {})) {
      if (!isSafeKey(wordId)) continue;
      myPack[wordId] = !!entry?.present;
    }

    const prefs = {};
    for (const key of [
      'packSelection',
      'practice',
      'sortMode',
      'soundEnabled',
      'speechEnabled',
      'meaningTypeSprintDone',
    ]) {
      const entry = own(progress.prefs, key);
      if (entry && entry.value !== undefined) prefs[key] = entry.value;
    }

    return {
      scores,
      meaningScores,
      meaningTypeScores,
      pluralRecognizeScores,
      pluralProduceScores,
      pictureScores,
      meaningUserAliases,
      myPack,
      prefs,
    };
  }

  function applyEngineProgressToApp() {
    if (!engine || !applyRemoteProgress) return;
    const dense = progressToDenseMaps(engine.getState().progress);
    applyRemoteProgress(dense, { replace: true });
    persistAppState?.();
  }

  async function signIn() {
    lastError = null;
    if (!clientId()) throw new Error('Set a Google OAuth client ID in the Backup menu');
    ensureEngine();
    if (!auth) throw new Error('Google auth not available');
    await auth.signIn();
    importLegacyIfNeeded();
    emit();
  }

  async function signOut() {
    auth?.signOut();
    emit();
  }

  async function resolveSeedConflict(result) {
    phase = 'choosing';
    syncing = false;
    emit();
    let choice = 'max';
    if (typeof onSeedConflict === 'function') {
      choice = await onSeedConflict({
        reason: result.reason || 'first-sync',
        previousSub: result.previousSub || null,
      });
    }
    if (choice !== 'cloud' && choice !== 'device' && choice !== 'max') {
      choice = 'max';
    }
    syncing = true;
    phase = 'syncing';
    emit();
    engine.applySeedChoice(choice, {
      localProgress: result.localProgress,
      remoteProgress: result.remoteProgress,
      remoteMaxClock: result.remoteMaxClock || 0,
    });
    return engine.sync({ forceSnapshot: choice !== 'cloud' });
  }

  async function syncNow({ forceSnapshot = false } = {}) {
    if (syncing) return { status: 'busy' };
    lastError = null;
    syncing = true;
    phase = 'syncing';
    emit();
    try {
      if (!clientId()) throw new Error('Set a Google OAuth client ID in the Backup menu');
      ensureEngine();
      if (!auth) throw new Error('Google auth not available');
      importLegacyIfNeeded();
      noteTypeSprintDone();
      await auth.ensureTokenInteractive();
      let result = await engine.sync({ forceSnapshot });
      if (result.status === 'seed-conflict') {
        result = await resolveSeedConflict(result);
      }
      if (result.status === 'synced') {
        applyEngineProgressToApp();
        lastSyncAt = new Date().toISOString();
        peerHint = null;
        phase = 'synced';
      }
      return result;
    } catch (err) {
      lastError = String(err?.message || err);
      phase = 'error';
      throw err;
    } finally {
      syncing = false;
      emit();
    }
  }

  /** Best-effort sync: skip if not signed in / no client id. */
  async function syncIfPossible() {
    if (!clientId()) {
      emit();
      return { status: 'skipped', reason: 'no-client-id' };
    }
    ensureEngine();
    if (!auth?.isSignedIn?.()) {
      emit();
      return { status: 'skipped', reason: 'signed-out' };
    }
    try {
      return await syncNow();
    } catch (err) {
      return { status: 'error', error: String(err?.message || err) };
    }
  }

  /**
   * Soft multi-device rule: another device’s status file is newer than our last sync.
   * Does not hard-lock play — callers may prompt, then sync or continue.
   */
  async function checkPeerRecency() {
    if (!clientId() || !auth?.isSignedIn?.()) {
      peerHint = null;
      emit();
      return { stale: false, reason: 'not-ready' };
    }
    try {
      ensureEngine();
      // Soft pre-play check must not open a sign-in popup.
      const token = await auth.trySilentToken?.();
      if (!token) return { stale: false, reason: 'no-token' };
      const info = await engine.peekPeerActivity({ sinceIso: lastSyncAt });
      peerHint = info.stale
        ? {
            stale: true,
            newestPeerAt: info.newestPeer?.modifiedTime || null,
            peerCount: info.newerPeers.length,
          }
        : null;
      emit();
      return info;
    } catch (err) {
      return { stale: false, reason: 'error', error: String(err?.message || err) };
    }
  }

  function pendingCount() {
    return engine?.getState()?.queue?.length || 0;
  }

  function init() {
    ensureEngine();
    importLegacyIfNeeded();
    emit();
  }

  return {
    init,
    clientId,
    setClientId,
    signIn,
    signOut,
    syncNow,
    syncIfPossible,
    checkPeerRecency,
    importLegacyIfNeeded,
    noteScore,
    noteClear,
    noteReset,
    noteAlias,
    notePackAdd,
    notePackRemove,
    notePref,
    noteTypeSprintDone,
    pendingCount,
    refreshStatus: emit,
    getEngine: () => engine,
  };
}

export { CLIENT_ID_KEY, SKILL_TO_APP_MAP };
