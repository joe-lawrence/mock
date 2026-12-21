/** Shared constants and helpers for the Drive sync prototype. */

export const SCHEMA_VERSION = 1;
export const SCORING_VERSION = 1;
export const SNAPSHOT_EVENT_THRESHOLD = 50;
export const GRACE_MS = 30 * 24 * 60 * 60 * 1000;
export const MAX_SCORE = 8;
export const MAX_CLOCK = 1e12;
export const MAX_ID_LEN = 64;
export const MAX_ALIAS_LEN = 64;

export const SKILLS = Object.freeze([
  'sort',
  'meaning',
  'meaningType',
  'pluralRecognize',
  'pluralProduce',
  'picture',
]);

/** Demo lexicon: sparse defaults only. */
export const DEMO_WORDS = Object.freeze({
  apfel: { id: 'apfel', lemma: 'Apfel', initialScore: 0 },
  wasser: { id: 'wasser', lemma: 'Wasser', initialScore: 0 },
  wohnen: { id: 'wohnen', lemma: 'wohnen', initialScore: 0 },
  zeitung: { id: 'zeitung', lemma: 'Zeitung', initialScore: 3 },
  wohnung: { id: 'wohnung', lemma: 'Wohnung', initialScore: 6 },
});

export const DEFAULT_PREFS = Object.freeze({
  packSelection: ['nouns:1'],
  practice: 'meaning',
  sortMode: 'sequential',
  soundEnabled: true,
  speechEnabled: true,
  meaningTypeSprintDone: [],
});

export const PRACTICE_VALUES = Object.freeze([
  'sort',
  'meaning',
  'gender',
  'case',
  'plurals',
  'pluralRecognize',
  'pluralProduce',
  'picture',
]);
export const SORT_MODE_VALUES = Object.freeze([
  'sequential',
  'random',
  'weakest',
  'focus',
  'unfinished',
  'review',
]);

const BLOCKED_KEYS = new Set([
  '__proto__',
  'constructor',
  'prototype',
  'toString',
  'valueOf',
  'hasOwnProperty',
  'isPrototypeOf',
  'propertyIsEnumerable',
  'toLocaleString',
]);

export function emptyMap() {
  return Object.create(null);
}

export function isSafeKey(key) {
  return typeof key === 'string' && key.length > 0 && key.length <= MAX_ID_LEN && !BLOCKED_KEYS.has(key);
}

/** Own-property read that also rejects prototype / blocked keys. */
export function own(obj, key) {
  if (!obj || !isSafeKey(key)) return undefined;
  return Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : undefined;
}

export function sanitizeClock(clock) {
  const n = Number(clock);
  if (!Number.isSafeInteger(n) || n < 0 || n > MAX_CLOCK) return null;
  return n;
}

export function uid(prefix = 'e') {
  const rand =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${rand}`;
}

export function defaultSortScore(wordId) {
  return DEMO_WORDS[wordId]?.initialScore ?? 0;
}

export function emptyProgress() {
  return {
    schemaVersion: SCHEMA_VERSION,
    scoringVersion: SCORING_VERSION,
    scores: emptyMap(),
    aliases: emptyMap(),
    myPack: emptyMap(),
    prefs: emptyMap(),
  };
}

export function emptySyncMeta(deviceId = uid('dev')) {
  return {
    deviceId,
    nextSeq: 1,
    clock: 0,
    accountSub: null,
    appliedEventIds: emptyMap(),
    includedSeq: emptyMap(),
    lastSnapshotId: null,
    pendingUpload: null,
  };
}

export function emptyLocalState(deviceId) {
  return {
    progress: emptyProgress(),
    queue: [],
    meta: emptySyncMeta(deviceId),
  };
}

export function provenance(event) {
  return {
    deviceId: event.deviceId,
    seq: event.seq,
    clock: event.clock,
    eventId: event.eventId,
  };
}

export function compareClockThenDeviceThenSeq(a, b) {
  if (a.clock !== b.clock) return a.clock - b.clock;
  if (a.deviceId !== b.deviceId) return a.deviceId < b.deviceId ? -1 : 1;
  return a.seq - b.seq;
}

export function isCovered(entry, covers) {
  if (!entry || !covers) return false;
  const coveredSeq = own(covers, entry.deviceId);
  return typeof coveredSeq === 'number' && coveredSeq >= entry.seq;
}

export function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function sanitizeProvenance(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (!isSafeKey(raw.deviceId) || !isSafeKey(raw.eventId)) return null;
  const clock = sanitizeClock(raw.clock);
  const seq = Number(raw.seq);
  if (clock === null || !Number.isSafeInteger(seq) || seq < 1) return null;
  return { deviceId: raw.deviceId, seq, clock, eventId: raw.eventId };
}

function sanitizePrefValue(key, value) {
  const sample = DEFAULT_PREFS[key];
  if (sample === undefined) return undefined;
  if (typeof sample === 'boolean') return typeof value === 'boolean' ? value : undefined;
  if (typeof sample === 'string') {
    if (typeof value !== 'string' || value.length > MAX_ID_LEN) return undefined;
    if (key === 'practice' && !PRACTICE_VALUES.includes(value)) return undefined;
    if (key === 'sortMode' && !SORT_MODE_VALUES.includes(value)) return undefined;
    return value;
  }
  if (Array.isArray(sample)) {
    const limit = key === 'meaningTypeSprintDone' ? 5000 : 64;
    if (!Array.isArray(value) || value.length > limit) return undefined;
    const out = [];
    const seen = new Set();
    for (const item of value) {
      if (typeof item !== 'string' || item.length > MAX_ID_LEN || !isSafeKey(item) || seen.has(item)) continue;
      seen.add(item);
      out.push(item);
    }
    return out;
  }
  return undefined;
}

/**
 * Rebuild progress into null-prototype maps with validated keys/values.
 * Used after JSON.parse / Drive snapshot loads.
 */
export function sanitizeProgress(raw) {
  const out = emptyProgress();
  if (!raw || typeof raw !== 'object') return out;
  out.schemaVersion = Number(raw.schemaVersion) || SCHEMA_VERSION;
  out.scoringVersion = Number(raw.scoringVersion) || SCORING_VERSION;

  const scores = raw.scores;
  if (scores && typeof scores === 'object') {
    for (const wordId of Object.keys(scores)) {
      if (!isSafeKey(wordId)) continue;
      const skills = own(scores, wordId);
      if (!skills || typeof skills !== 'object') continue;
      const skillMap = emptyMap();
      for (const skill of Object.keys(skills)) {
        if (!SKILLS.includes(skill)) continue;
        const entry = own(skills, skill);
        if (!entry || typeof entry !== 'object') continue;
        const prov = sanitizeProvenance(entry);
        if (!prov) continue;
        const value = Math.max(0, Math.min(MAX_SCORE, Number(entry.value) || 0));
        skillMap[skill] = { value, ...prov, ...(entry.cleared ? { cleared: true } : {}) };
      }
      if (Object.keys(skillMap).length) out.scores[wordId] = skillMap;
    }
  }

  const aliases = raw.aliases;
  if (aliases && typeof aliases === 'object') {
    for (const wordId of Object.keys(aliases)) {
      if (!isSafeKey(wordId)) continue;
      const map = own(aliases, wordId);
      if (!map || typeof map !== 'object') continue;
      const aliasMap = emptyMap();
      for (const alias of Object.keys(map)) {
        if (!isSafeKey(alias) || alias.length > MAX_ALIAS_LEN || /[<>&"'`]/.test(alias)) continue;
        const entry = own(map, alias);
        const prov = sanitizeProvenance(entry);
        if (!prov) continue;
        aliasMap[alias] = prov;
      }
      if (Object.keys(aliasMap).length) out.aliases[wordId] = aliasMap;
    }
  }

  const myPack = raw.myPack;
  if (myPack && typeof myPack === 'object') {
    for (const wordId of Object.keys(myPack)) {
      if (!isSafeKey(wordId)) continue;
      const entry = own(myPack, wordId);
      const prov = sanitizeProvenance(entry);
      if (!prov) continue;
      out.myPack[wordId] = { present: !!entry.present, ...prov };
    }
  }

  const prefs = raw.prefs;
  if (prefs && typeof prefs === 'object') {
    for (const key of Object.keys(prefs)) {
      if (!Object.prototype.hasOwnProperty.call(DEFAULT_PREFS, key)) continue;
      const entry = own(prefs, key);
      if (!entry || typeof entry !== 'object') continue;
      const prov = sanitizeProvenance(entry);
      if (!prov) continue;
      const value = sanitizePrefValue(key, entry.value);
      if (value === undefined) continue;
      out.prefs[key] = { value, ...prov };
    }
  }

  return out;
}

export function sanitizeIncludedSeq(raw) {
  const out = emptyMap();
  if (!raw || typeof raw !== 'object') return out;
  for (const deviceId of Object.keys(raw)) {
    if (!isSafeKey(deviceId)) continue;
    const seq = Number(own(raw, deviceId));
    if (!Number.isSafeInteger(seq) || seq < 0) continue;
    out[deviceId] = seq;
  }
  return out;
}

export function sanitizeAppliedEventIds(raw) {
  const out = emptyMap();
  if (!raw || typeof raw !== 'object') return out;
  for (const eventId of Object.keys(raw)) {
    if (!isSafeKey(eventId)) continue;
    const info = own(raw, eventId);
    if (!info || typeof info !== 'object') continue;
    if (!isSafeKey(info.deviceId)) continue;
    const seq = Number(info.seq);
    if (!Number.isSafeInteger(seq) || seq < 1) continue;
    out[eventId] = { deviceId: info.deviceId, seq };
  }
  return out;
}

export function sanitizeSyncMeta(raw, fallbackDeviceId) {
  const base = emptySyncMeta(fallbackDeviceId || uid('dev'));
  if (!raw || typeof raw !== 'object') return base;
  if (isSafeKey(raw.deviceId)) base.deviceId = raw.deviceId;
  const nextSeq = Number(raw.nextSeq);
  if (Number.isSafeInteger(nextSeq) && nextSeq >= 1) base.nextSeq = nextSeq;
  const clock = sanitizeClock(raw.clock);
  if (clock !== null) base.clock = clock;
  if (raw.accountSub == null || typeof raw.accountSub === 'string') {
    base.accountSub = raw.accountSub || null;
  }
  base.appliedEventIds = sanitizeAppliedEventIds(raw.appliedEventIds);
  base.includedSeq = sanitizeIncludedSeq(raw.includedSeq);
  if (raw.lastSnapshotId == null || isSafeKey(raw.lastSnapshotId)) {
    base.lastSnapshotId = raw.lastSnapshotId || null;
  }
  base.pendingUpload = sanitizePendingUpload(raw.pendingUpload);
  return base;
}

/** Keep only a well-formed change-file shaped pendingUpload (no arbitrary junk). */
export function sanitizePendingUpload(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.kind !== 'change') return null;
  if (!isSafeKey(raw.deviceId)) return null;
  if (!Array.isArray(raw.events) || raw.events.length === 0 || raw.events.length > 500) return null;
  const fromSeq = Number(raw.fromSeq);
  const toSeq = Number(raw.toSeq);
  if (!Number.isSafeInteger(fromSeq) || !Number.isSafeInteger(toSeq) || fromSeq < 1 || toSeq < fromSeq) {
    return null;
  }
  const events = [];
  for (const event of raw.events) {
    if (!event || typeof event !== 'object') continue;
    if (!isSafeKey(event.eventId) || !isSafeKey(event.deviceId)) continue;
    if (sanitizeClock(event.clock) === null) continue;
    if (!Number.isSafeInteger(event.seq) || event.seq < 1) continue;
    if (typeof event.type !== 'string' || event.type.length > 32) continue;
    events.push(event);
  }
  if (!events.length) return null;
  const maxClock = sanitizeClock(raw.maxClock) ?? Math.max(0, ...events.map((e) => sanitizeClock(e.clock) ?? 0));
  return {
    kind: 'change',
    schemaVersion: Number(raw.schemaVersion) || SCHEMA_VERSION,
    scoringVersion: Number(raw.scoringVersion) || SCORING_VERSION,
    deviceId: raw.deviceId,
    fromSeq,
    toSeq,
    maxClock,
    events,
  };
}

export { sanitizePrefValue };
