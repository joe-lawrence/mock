/**
 * WortMatch pull-based SRS helpers (Sort + Meaning lanes).
 * Pure functions — safe to import from the app and headless sims.
 */

export const MAX_SCORE = 8;
export const GRADUATION_RATIO = 0.75;
/** Cap active Learning (score < 3) words per lane inside the deal pool. */
export const LEARNING_WORKING_SET_CAP = 15;
/** Focus miss freshness decays over this many completed rounds. */
export const MISS_DECAY_ROUNDS = 20;
export const MASTERED_THROTTLE_MS = 14 * 24 * 60 * 60 * 1000;
export const LEARNED_RUST_SOFT_MS = 3 * 24 * 60 * 60 * 1000;
export const LEARNED_RUST_HARD_MS = 14 * 24 * 60 * 60 * 1000;

/**
 * Round-robin across packs (ascending pack, then id) to pick up to `cap`
 * Learning words. Deterministic for a given pool + scores.
 * @param {object[]} pool
 * @param {(id: string) => number} getScore
 * @param {number} [cap]
 * @returns {Set<string>} active Learning word ids
 */
export function selectLearningWorkingSetIds(pool, getScore, cap = LEARNING_WORKING_SET_CAP) {
  const learning = (pool || []).filter((w) => w && (getScore(w.id) ?? 0) < 3);
  if (learning.length <= cap) return new Set(learning.map((w) => w.id));

  const byPack = new Map();
  for (const w of learning) {
    const pack = w.level ?? 0;
    if (!byPack.has(pack)) byPack.set(pack, []);
    byPack.get(pack).push(w);
  }
  // Prefer partially-learned (2 > 1 > 0) so score-0 reserves don't evict active progress.
  for (const list of byPack.values()) {
    list.sort((a, b) => {
      const sb = getScore(b.id) ?? 0;
      const sa = getScore(a.id) ?? 0;
      if (sb !== sa) return sb - sa;
      return String(a.id).localeCompare(String(b.id));
    });
  }
  const packs = [...byPack.keys()].sort((a, b) => a - b);
  const cursors = Object.fromEntries(packs.map((p) => [p, 0]));
  const picked = [];
  let guard = 0;
  while (picked.length < cap && guard < learning.length + 2) {
    guard += 1;
    let progressed = false;
    for (const pack of packs) {
      if (picked.length >= cap) break;
      const list = byPack.get(pack);
      const i = cursors[pack];
      if (i < list.length) {
        picked.push(list[i].id);
        cursors[pack] = i + 1;
        progressed = true;
      }
    }
    if (!progressed) break;
  }
  return new Set(picked);
}

/**
 * Deal-eligible subset of an active pack pool for one lane.
 * Always includes Learned+; caps Learning to the working set.
 * Focus mode may also include recent-miss Learning words outside the cap.
 * @param {object[]} pool
 * @param {{
 *   getScore: (id: string) => number,
 *   workingSetIds: Set<string>,
 *   focusBypass?: boolean,
 *   hasRecentMiss?: (id: string) => boolean,
 * }} opts
 */
export function filterDealPool(pool, opts) {
  const {
    getScore,
    workingSetIds,
    focusBypass = false,
    hasRecentMiss = () => false,
  } = opts;
  return (pool || []).filter((w) => {
    if (!w) return false;
    const score = getScore(w.id) ?? 0;
    if (score >= 3) return true;
    if (workingSetIds.has(w.id)) return true;
    if (focusBypass && hasRecentMiss(w.id)) return true;
    return false;
  });
}

/** Pack is "mostly mastered" when this fraction of lane scores are ≥ 6. */
export const PACK_MOSTLY_MASTERED_RATIO = 0.8;

/**
 * Stepped consolidation curve:
 * Learning stays hot; Learned plateaus until Mastered; then sharp drop-off.
 */
export function underMasteredWeight(score) {
  const s = typeof score === 'number' ? score : 0;
  if (s <= 2) return 9 - s; // Learning (0, 1, 2) → 9, 8, 7
  if (s <= 5) return 6; // Learned (3, 4, 5) → consolidation plateau toward Mastered
  if (s === 6) return 2.5; // Mastered entry → sharp drop-off
  if (s === 7) return 1.5; // Mastered polish
  return 1; // score === 8 (throttled further by lastSeenWakeMultiplier)
}

/**
 * Rank among active selected packs that are not yet mostly mastered (ascending ID).
 * Pack 1 unfinished → 0; next unfinished → 1; …
 * @returns {number} packRank (≥ 0); large value if pack is skipped/missing
 */
export function sequentialPackRank(packId, { selectedPackIds = [], isPackMostlyMastered } = {}) {
  const sorted = [...(selectedPackIds || [])].sort((a, b) => a - b);
  let rank = 0;
  let found = false;
  for (const id of sorted) {
    if (typeof isPackMostlyMastered === 'function' && isPackMostlyMastered(id)) {
      continue;
    }
    if (id === packId) {
      found = true;
      break;
    }
    rank += 1;
  }
  // Missing / already-mastered packs get no front-pack boost.
  return found ? rank : Number.POSITIVE_INFINITY;
}

/** Sequential earlier-pack multiplier: 2.0×, 1.5×, … → 1.0×. */
export function sequentialPackBias(packRank) {
  if (!Number.isFinite(packRank) || packRank < 0) return 1;
  return 1 + 1 / (1 + packRank);
}

/**
 * Passive wake-up multiplier from lastSeenAt (no background timers).
 * @param {number} score
 * @param {number|null|undefined} lastSeenAt
 * @param {number} [now]
 */
export function lastSeenWakeMultiplier(score, lastSeenAt, now = Date.now()) {
  if (!lastSeenAt || !Number.isFinite(lastSeenAt)) return 1;
  const age = Math.max(0, now - lastSeenAt);
  if (score >= MAX_SCORE) {
    return age < MASTERED_THROTTLE_MS ? 0.15 : 1;
  }
  if (score >= 3 && score <= 5) {
    if (age >= LEARNED_RUST_HARD_MS) return 2;
    if (age >= LEARNED_RUST_SOFT_MS) return 1.5;
  }
  return 1;
}

/**
 * Focus miss freshness using roundsPlayed - lastMissRound (20-round window),
 * falling back to lastMissAt age (~2 days) for legacy saves.
 */
export function missFreshness({
  roundsPlayed = 0,
  lastMissRound,
  lastMissAt,
  now = Date.now(),
} = {}) {
  if (typeof lastMissRound === 'number' && Number.isFinite(lastMissRound)) {
    const ageRounds = Math.max(0, (roundsPlayed ?? 0) - lastMissRound);
    return Math.max(0.15, 1 - ageRounds / MISS_DECAY_ROUNDS);
  }
  if (lastMissAt) {
    const day = 24 * 60 * 60 * 1000;
    const ageMs = Math.max(0, now - lastMissAt);
    return Math.max(0.15, 1 - ageMs / (2 * day));
  }
  return 0;
}

/** Oldest-first boost: never-seen words lead, then longest since last score. */
export function oldestScoreWeight(lastSeenAt, now = Date.now()) {
  if (!lastSeenAt || !Number.isFinite(lastSeenAt)) return 24;
  const ageDays = Math.max(0, now - lastSeenAt) / (24 * 60 * 60 * 1000);
  return 1 + Math.min(23, ageDays);
}

/**
 * Shuffle ties, then lowest score first.
 * Used by "Lower scores first" so a session walks weak words before mastered ones.
 */
export function orderByLowestScore(pool, getScore, random = Math.random) {
  const decorated = (pool || []).map((item) => ({
    item,
    score: typeof getScore === 'function' ? getScore(item?.id) ?? 0 : 0,
    tie: random(),
  }));
  decorated.sort((a, b) => a.score - b.score || a.tie - b.tie);
  return decorated.map((row) => row.item);
}

/**
 * Sort deal weight. Live modes: low / srs / oldest.
 * Legacy focus / sequential / unfinished remain for sims.
 */
export function sortDealWeight(word, ctx) {
  const {
    sortMode = 'srs',
    getScore,
    getLevelStats,
    isIntroduced,
    roundsPlayed = 0,
    lastMissRound,
    lastMissAt,
    lastSeenAt,
    now = Date.now(),
    forAnchor = false,
    selectedPackIds = null,
    isPackMostlyMastered = null,
  } = ctx;

  const score = getScore(word.id) ?? 0;
  let weight = underMasteredWeight(score);

  if (sortMode === 'low') {
    weight = Math.max(1, 9 - score);
    if (forAnchor && isIntroduced && !isIntroduced(word.id) && score < 3) {
      weight *= 10;
    }
    return Math.max(0.05, weight);
  } else if (sortMode === 'oldest') {
    weight = oldestScoreWeight(lastSeenAt?.[word.id], now);
    if (forAnchor && isIntroduced && !isIntroduced(word.id) && score < 3) {
      weight *= 10;
    }
    return Math.max(0.05, weight);
  } else if (sortMode === 'srs') {
    weight = underMasteredWeight(score);
    weight *= lastSeenWakeMultiplier(score, lastSeenAt?.[word.id], now);
    if (forAnchor && isIntroduced && !isIntroduced(word.id) && score < 3) {
      weight *= 10;
    }
    return Math.max(0.05, weight);
  } else if (sortMode === 'focus') {
    const missAt = lastMissAt?.[word.id] || 0;
    const missRound = lastMissRound?.[word.id];
    if (missAt || typeof missRound === 'number') {
      const freshness = missFreshness({
        roundsPlayed,
        lastMissRound: missRound,
        lastMissAt: missAt || null,
        now,
      });
      weight = underMasteredWeight(score) + freshness * 24;
    }
  } else if (sortMode === 'unfinished') {
    const stats = getLevelStats(word.level);
    const incompleteBoost = stats?.graduated ? 1 : 1 + (1 - (stats?.ratio ?? 1)) * 8;
    const belowLearned = score < 3 ? 3 : 1;
    weight = incompleteBoost * belowLearned * underMasteredWeight(score);
  } else if (sortMode === 'sequential' && selectedPackIds && isPackMostlyMastered) {
    // Earlier unfinished packs get 2.0× → 1.5× → … (disabled in focus/unfinished).
    const packRank = sequentialPackRank(word.level, {
      selectedPackIds,
      isPackMostlyMastered,
    });
    weight *= sequentialPackBias(packRank);
  }

  weight *= lastSeenWakeMultiplier(score, lastSeenAt?.[word.id], now);

  // Anchors: heavily prefer unintroduced Learning words.
  if (forAnchor && isIntroduced && !isIntroduced(word.id) && score < 3) {
    weight *= 10;
  }

  return Math.max(0.05, weight);
}

/**
 * Meaning deal weight × lastSeen wake-up (same mode policies as before).
 */
export function meaningDealWeight(word, ctx) {
  const {
    sortMode = 'srs',
    getScore,
    getLevelStats,
    roundsPlayed = 0,
    lastMissRound,
    lastMissAt,
    lastSeenAt,
    now = Date.now(),
    selectedPackIds = null,
    isPackMostlyMastered = null,
  } = ctx;

  const score = getScore(word.id) ?? 0;
  let weight = underMasteredWeight(score);

  if (sortMode === 'low') {
    weight = Math.max(1, 9 - score);
    return Math.max(0.05, weight);
  }
  if (sortMode === 'oldest') {
    return Math.max(0.05, oldestScoreWeight(lastSeenAt?.[word.id], now));
  }
  if (sortMode === 'srs') {
    weight = underMasteredWeight(score);
    weight *= lastSeenWakeMultiplier(score, lastSeenAt?.[word.id], now);
    return Math.max(0.05, weight);
  }

  if (sortMode === 'focus') {
    const missAt = lastMissAt?.[word.id] || 0;
    const missRound = lastMissRound?.[word.id];
    if (missAt || typeof missRound === 'number') {
      const freshness = missFreshness({
        roundsPlayed,
        lastMissRound: missRound,
        lastMissAt: missAt || null,
        now,
      });
      weight = underMasteredWeight(score) + freshness * 24;
    }
  } else if (sortMode === 'unfinished') {
    const stats = getLevelStats(word.level);
    const incompleteBoost = stats?.graduated ? 1 : 1 + (1 - (stats?.ratio ?? 1)) * 8;
    const belowLearned = score < 3 ? 3 : 1;
    weight = incompleteBoost * belowLearned * underMasteredWeight(score);
  } else if (sortMode === 'sequential' && selectedPackIds && isPackMostlyMastered) {
    const packRank = sequentialPackRank(word.level, {
      selectedPackIds,
      isPackMostlyMastered,
    });
    weight *= sequentialPackBias(packRank);
  }

  weight *= lastSeenWakeMultiplier(score, lastSeenAt?.[word.id], now);
  return Math.max(0.05, weight);
}

/**
 * Dual-lane pack graduation check with single-lane safeguard.
 * @returns {{ graduated: boolean, learnedOrBetter: number, total: number, ratio: number, lane: string }}
 */
export function evaluatePackGraduation(items, {
  getSortScore,
  getMeaningScore,
  isMeaningBootstrapped,
  isSortIntroduced,
  isSortExempt,
} = {}) {
  const total = items?.length || 0;
  if (total === 0) {
    return { graduated: true, learnedOrBetter: 0, total: 0, ratio: 1, lane: 'empty' };
  }

  const meaningActiveCount = items.filter((w) => isMeaningBootstrapped?.(w.id)).length;
  const sortActiveCount = items.filter(
    (w) => !isSortExempt?.(w.id) && isSortIntroduced?.(w.id)
  ).length;
  const sortEligibleTotal = items.filter((w) => !isSortExempt?.(w.id)).length || 1;
  const meaningSparse = meaningActiveCount / total < 0.1;
  const sortSparse = sortActiveCount / sortEligibleTotal < 0.1;

  let lane = 'dual';
  let learnedOrBetter = 0;
  for (const w of items) {
    const sortExempt = !!isSortExempt?.(w.id);
    const sortOk = sortExempt || (getSortScore?.(w.id) ?? 0) >= 3;
    const meaningOk = (getMeaningScore?.(w.id) ?? 0) >= 3;
    if (meaningSparse && !sortSparse) {
      lane = 'sort-only';
      if (sortOk) learnedOrBetter += 1;
    } else if (sortSparse && !meaningSparse) {
      lane = 'meaning-only';
      if (meaningOk) learnedOrBetter += 1;
    } else if (sortExempt) {
      if (meaningOk) learnedOrBetter += 1;
    } else {
      if (Math.min(
        getSortScore?.(w.id) ?? 0,
        getMeaningScore?.(w.id) ?? 0
      ) >= 3) {
        learnedOrBetter += 1;
      }
    }
  }

  const ratio = learnedOrBetter / total;
  return {
    graduated: ratio >= GRADUATION_RATIO,
    learnedOrBetter,
    total,
    ratio,
    lane,
  };
}

/**
 * Lowest selected pack id that has not yet graduated (dual-lane aware).
 * @returns {number|null} pack id to evaluate for unlock, or null if none
 */
export function findLowestUngraduatedPack(selectedIds, levels, evalPack) {
  const sorted = [...selectedIds].sort((a, b) => a - b);
  for (const id of sorted) {
    const result = evalPack(id);
    if (!result?.graduated) return id;
  }
  // All selected graduated — unlock after the highest selected.
  return sorted.length ? sorted[sorted.length - 1] : null;
}

/**
 * Whether to auto-fire a mini Sprint: few introduced Learning words left
 * in the Sort working set while unintroduced Learning still sits in the cap.
 */
export function shouldAutoMiniSprint({
  pool,
  getSortScore,
  isIntroduced,
  workingSetIds,
} = {}) {
  const activeLearning = (pool || []).filter((w) => {
    const score = getSortScore(w.id) ?? 0;
    return score < 3 && workingSetIds.has(w.id);
  });
  if (activeLearning.length === 0) return false;
  const introducedLearning = activeLearning.filter((w) => isIntroduced(w.id)).length;
  const hasUnintroduced = activeLearning.some((w) => !isIntroduced(w.id));
  return introducedLearning < 4 && hasUnintroduced;
}

/** Spotlight covers the minimum pack set reaching this share of total deal weight. */
export const SPOTLIGHT_WEIGHT_COVERAGE = 0.7;

/**
 * Pick pack indices (into a parallel packs/weights array) whose cumulative
 * deal weight reaches ≥ coverage of the pool, plus any forced indices
 * (e.g. Focus packs with a recent miss).
 * @param {number[]} packWeights
 * @param {{ coverage?: number, forceIndices?: number[] }} [opts]
 * @returns {number[]} sorted unique indices
 */
export function selectSpotlightPackIndices(packWeights, {
  coverage = SPOTLIGHT_WEIGHT_COVERAGE,
  forceIndices = [],
} = {}) {
  const weights = Array.isArray(packWeights) ? packWeights : [];
  const total = weights.reduce((a, b) => a + Math.max(0, b || 0), 0);
  const chosen = new Set(
    (forceIndices || []).filter((i) => Number.isInteger(i) && i >= 0 && i < weights.length)
  );
  if (weights.length === 0) return [];

  const ranked = weights
    .map((w, i) => ({ i, w: Math.max(0, w || 0) }))
    .sort((a, b) => b.w - a.w || a.i - b.i);

  let acc = 0;
  for (const item of ranked) {
    chosen.add(item.i);
    acc += item.w;
    if (total <= 0 || acc / total >= coverage) break;
  }
  return [...chosen].sort((a, b) => a - b);
}

/**
 * Group sorted indices into contiguous { start, end } runs (inclusive).
 * @param {number[]} indices
 * @returns {{ start: number, end: number }[]}
 */
export function groupContiguousRuns(indices) {
  const sorted = [...(indices || [])].sort((a, b) => a - b);
  const runs = [];
  for (const idx of sorted) {
    const last = runs[runs.length - 1];
    if (last && idx === last.end + 1) last.end = idx;
    else runs.push({ start: idx, end: idx });
  }
  return runs;
}
