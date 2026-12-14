/**
 * Headless SRS simulation: 20 rounds/day × 10 days, 8 packs (~200 words),
 * Sequential mode, ~80% accuracy, with a 5-day break mid-run.
 * Prints overall + Packs 1–3 tier distribution (confirm earlier packs Master).
 */
import { buildWort2Vocab } from './wort2-vocab.js';
import {
  MAX_SCORE,
  LEARNING_WORKING_SET_CAP,
  PACK_MOSTLY_MASTERED_RATIO,
  selectLearningWorkingSetIds,
  filterDealPool,
  sortDealWeight,
  meaningDealWeight,
  evaluatePackGraduation,
  findLowestUngraduatedPack,
  shouldAutoMiniSprint,
  underMasteredWeight,
  sequentialPackRank,
  sequentialPackBias,
} from './wort2-srs.js';

const { VOCAB_DATA, LEVEL_DEFINITIONS } = buildWort2Vocab();
const ACCURACY = 0.8;
const ROUNDS_PER_DAY = 20;
const SIM_DAYS = 10;
const BREAK_AFTER_DAY = 3;
const BREAK_MS = 5 * 24 * 60 * 60 * 1000;
const WORDS_PER_ROUND = 5;
const SELECTED_PACKS = [1, 2, 3, 4, 5, 6, 7, 8];
const SORT_MODE = 'sequential';

const inSelectedPacks = (w) => {
  const ids = Array.isArray(w.packIds) && w.packIds.length ? w.packIds : w.level != null ? [w.level] : [];
  return ids.some((id) => SELECTED_PACKS.includes(id));
};

const pool = VOCAB_DATA.filter(
  (w) => w.domain === 'nouns' && !w.rootOnly && inSelectedPacks(w)
);

const state = {
  scores: {},
  meaningScores: {},
  introduced: {},
  meaningBootstrapped: {},
  lastMissAt: {},
  meaningLastMissAt: {},
  lastMissRound: {},
  meaningLastMissRound: {},
  lastSeenAt: {},
  meaningLastSeenAt: {},
  roundsPlayed: 0,
  selectedPacks: [...SELECTED_PACKS],
};

for (const w of pool) {
  state.scores[w.id] = 0;
  state.meaningScores[w.id] = 0;
}

function tierCounts(scoreMap, words = pool) {
  let learning = 0;
  let learned = 0;
  let mastered = 0;
  for (const w of words) {
    const s = scoreMap[w.id] ?? 0;
    if (s < 3) learning += 1;
    else if (s <= 5) learned += 1;
    else mastered += 1;
  }
  return { learning, learned, mastered, total: words.length };
}

function pickWeighted(items, weightFn) {
  if (!items.length) return null;
  let total = 0;
  const weights = items.map((w) => {
    const wt = Math.max(0.05, weightFn(w));
    total += wt;
    return wt;
  });
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

function getLevelStats(levelId) {
  const items = pool.filter((w) => {
    const ids = Array.isArray(w.packIds) && w.packIds.length ? w.packIds : w.level != null ? [w.level] : [];
    return ids.includes(levelId);
  });
  return evaluatePackGraduation(items, {
    getSortScore: (id) => state.scores[id] ?? 0,
    getMeaningScore: (id) => state.meaningScores[id] ?? 0,
    isMeaningBootstrapped: (id) => !!state.meaningBootstrapped[id],
    isSortIntroduced: (id) => !!state.introduced[id],
  });
}

function isPackMostlyMastered(packId, getScore) {
  const items = pool.filter((w) => {
    const ids = Array.isArray(w.packIds) && w.packIds.length ? w.packIds : w.level != null ? [w.level] : [];
    return ids.includes(packId);
  });
  if (!items.length) return true;
  const mastered = items.filter((w) => (getScore(w.id) ?? 0) >= 6).length;
  return mastered / items.length >= PACK_MOSTLY_MASTERED_RATIO;
}

function sortWeightCtx(now, { forAnchor = false } = {}) {
  const getScore = (id) => state.scores[id] ?? 0;
  return {
    sortMode: SORT_MODE,
    getScore,
    getLevelStats,
    isIntroduced: (id) => !!state.introduced[id],
    roundsPlayed: state.roundsPlayed,
    lastMissRound: state.lastMissRound,
    lastMissAt: state.lastMissAt,
    lastSeenAt: state.lastSeenAt,
    now,
    forAnchor,
    selectedPackIds: state.selectedPacks,
    isPackMostlyMastered: (packId) => isPackMostlyMastered(packId, getScore),
  };
}

function meaningWeightCtx(now) {
  const getScore = (id) => state.meaningScores[id] ?? 0;
  return {
    sortMode: SORT_MODE,
    getScore,
    getLevelStats,
    roundsPlayed: state.roundsPlayed,
    lastMissRound: state.meaningLastMissRound,
    lastMissAt: state.meaningLastMissAt,
    lastSeenAt: state.meaningLastSeenAt,
    now,
    selectedPackIds: state.selectedPacks,
    isPackMostlyMastered: (packId) => isPackMostlyMastered(packId, getScore),
  };
}

function autoAdvance() {
  const levels = LEVEL_DEFINITIONS.nouns || [];
  const pivotId = findLowestUngraduatedPack(state.selectedPacks, levels, getLevelStats);
  if (pivotId == null) return;
  const stats = getLevelStats(pivotId);
  if (!stats.graduated) return;
  const next = pivotId + 1;
  const maxPack = levels[levels.length - 1]?.id ?? pivotId;
  if (next <= maxPack && !state.selectedPacks.includes(next)) {
    state.selectedPacks.push(next);
    state.selectedPacks.sort((a, b) => a - b);
  }
}

function activePool() {
  return pool.filter((w) => {
    const ids = Array.isArray(w.packIds) && w.packIds.length ? w.packIds : w.level != null ? [w.level] : [];
    return ids.some((id) => state.selectedPacks.includes(id));
  });
}

function sortDealPool() {
  const p = activePool();
  const workingSetIds = selectLearningWorkingSetIds(
    p,
    (id) => state.scores[id] ?? 0,
    LEARNING_WORKING_SET_CAP
  );
  return {
    workingSetIds,
    deal: filterDealPool(p, {
      getScore: (id) => state.scores[id] ?? 0,
      workingSetIds,
      focusBypass: false,
      hasRecentMiss: () => false,
    }),
  };
}

function maybeMiniSprint(workingSetIds, now) {
  const p = activePool();
  if (
    !shouldAutoMiniSprint({
      pool: p,
      getSortScore: (id) => state.scores[id] ?? 0,
      isIntroduced: (id) => !!state.introduced[id],
      workingSetIds,
    })
  ) {
    return 0;
  }
  const unintroduced = p
    .filter(
      (w) =>
        workingSetIds.has(w.id) &&
        !state.introduced[w.id] &&
        (state.scores[w.id] ?? 0) < 3
    )
    .sort((a, b) => a.level - b.level || String(a.id).localeCompare(String(b.id)))
    .slice(0, 6);
  for (const w of unintroduced) {
    state.introduced[w.id] = true;
    if (Math.random() < ACCURACY) {
      state.scores[w.id] = Math.max(state.scores[w.id] ?? 0, 1);
    }
    state.lastSeenAt[w.id] = now;
  }
  return unintroduced.length;
}

function simulateSortRound(now) {
  const { workingSetIds, deal } = sortDealPool();
  maybeMiniSprint(workingSetIds, now);

  const learning = deal.filter((w) => (state.scores[w.id] ?? 0) < 3);
  const anchorPool = learning.length ? learning : deal;
  const left = pickWeighted(anchorPool, (w) =>
    sortDealWeight(w, sortWeightCtx(now, { forAnchor: true }))
  );
  if (left) state.introduced[left.id] = true;

  const exclude = new Set(left ? [left.id] : []);
  const rightPool = anchorPool.filter((w) => !exclude.has(w.id));
  const right = pickWeighted(
    rightPool.length ? rightPool : deal.filter((w) => !exclude.has(w.id)),
    (w) => sortDealWeight(w, sortWeightCtx(now, { forAnchor: true }))
  );
  if (right) {
    state.introduced[right.id] = true;
    exclude.add(right.id);
  }

  const introducedLearning = deal.filter(
    (w) => !exclude.has(w.id) && state.introduced[w.id] && (state.scores[w.id] ?? 0) < 3
  );
  const sortablePool =
    introducedLearning.length > 0
      ? [
          ...introducedLearning,
          ...deal.filter((w) => !exclude.has(w.id) && (state.scores[w.id] ?? 0) >= 3),
        ]
      : deal.filter((w) => !exclude.has(w.id));

  const picked = [];
  const used = new Set(exclude);
  for (let i = 0; i < WORDS_PER_ROUND && sortablePool.length; i++) {
    const candidates = sortablePool.filter((w) => !used.has(w.id));
    if (!candidates.length) break;
    const w = pickWeighted(candidates, (word) =>
      sortDealWeight(word, sortWeightCtx(now))
    );
    if (!w) break;
    picked.push(w);
    used.add(w.id);
  }

  state.roundsPlayed = (state.roundsPlayed ?? 0) + 1;
  const roundN = state.roundsPlayed;

  for (const w of picked) {
    state.lastSeenAt[w.id] = now;
    const prev = state.scores[w.id] ?? 0;
    const correct = Math.random() < ACCURACY;
    if (correct) {
      state.scores[w.id] = Math.min(MAX_SCORE, prev + 1);
    } else {
      state.scores[w.id] = Math.max(0, prev - 1);
      state.lastMissAt[w.id] = now;
      state.lastMissRound[w.id] = roundN;
    }
  }

  for (const a of [left, right]) {
    if (!a) continue;
    if (Math.random() < ACCURACY && (state.scores[a.id] ?? 0) < 3) {
      state.scores[a.id] = Math.min(3, (state.scores[a.id] ?? 0) + 1);
    }
  }

  autoAdvance();
}

function simulateMeaningCard(now) {
  const p = activePool();
  const workingSetIds = selectLearningWorkingSetIds(
    p,
    (id) => state.meaningScores[id] ?? 0,
    LEARNING_WORKING_SET_CAP
  );
  const deal = filterDealPool(p, {
    getScore: (id) => state.meaningScores[id] ?? 0,
    workingSetIds,
  });
  if (!deal.length) return;

  const w = pickWeighted(deal, (word) => meaningDealWeight(word, meaningWeightCtx(now)));
  if (!w) return;

  if (!state.meaningBootstrapped[w.id]) {
    const wasIntroduced = !!state.introduced[w.id];
    state.meaningBootstrapped[w.id] = true;
    const roll = Math.random();
    if (roll < 0.25) state.meaningScores[w.id] = 0;
    else if (roll < 0.7) state.meaningScores[w.id] = 3;
    else state.meaningScores[w.id] = 6;
    if (!wasIntroduced && state.introduced[w.id]) {
      throw new Error(`Familiar/Knew leaked Sort introduced for ${w.id}`);
    }
  } else {
    const prev = state.meaningScores[w.id] ?? 0;
    const correct = Math.random() < ACCURACY;
    state.roundsPlayed = (state.roundsPlayed ?? 0) + 1;
    state.meaningLastSeenAt[w.id] = now;
    if (correct) {
      state.meaningScores[w.id] = Math.min(MAX_SCORE, prev + 1);
    } else {
      state.meaningScores[w.id] = Math.max(0, prev - 1);
      state.meaningLastMissAt[w.id] = now;
      state.meaningLastMissRound[w.id] = state.roundsPlayed;
    }
  }
  autoAdvance();
}

function fmtTier(t) {
  return `0–2:${t.learning} 3–5:${t.learned} 6–8:${t.mastered}`;
}

function printTiers(label) {
  const sort = tierCounts(state.scores);
  const meaning = tierCounts(state.meaningScores);
  console.log(
    `${label} | Sort ${fmtTier(sort)} | Meaning ${fmtTier(meaning)} | packs:[${state.selectedPacks.join(',')}] rounds:${state.roundsPlayed}`
  );
}

function printEarlyPacks(label) {
  for (const packId of [1, 2, 3]) {
    const words = pool.filter((w) => {
      const ids = Array.isArray(w.packIds) && w.packIds.length ? w.packIds : w.level != null ? [w.level] : [];
      return ids.includes(packId);
    });
    const sort = tierCounts(state.scores, words);
    const rank = sequentialPackRank(packId, {
      selectedPackIds: state.selectedPacks,
      isPackMostlyMastered: (id) =>
        isPackMostlyMastered(id, (wid) => state.scores[wid] ?? 0),
    });
    const bias = sequentialPackBias(rank);
    const mostly = isPackMostlyMastered(packId, (id) => state.scores[id] ?? 0);
    console.log(
      `  ${label} Pack ${packId} Sort ${fmtTier(sort)}` +
        ` | rank:${Number.isFinite(rank) ? rank : 'skip'} bias:${bias.toFixed(2)}× mostlyMastered:${mostly}`
    );
  }
}

// Smoke: stepped curve + pack bias
console.log(
  'underMasteredWeight:',
  [0, 1, 2, 3, 4, 5, 6, 7, 8].map((s) => `${s}→${underMasteredWeight(s)}`).join(' ')
);
console.log(
  'packBias:',
  [0, 1, 2, 5, Infinity]
    .map((r) => `${r}→${sequentialPackBias(r).toFixed(2)}×`)
    .join(' ')
);

let now = Date.UTC(2026, 0, 1, 12, 0, 0);
console.log(
  `Sim (${SORT_MODE}): ${pool.length} words, packs ${SELECTED_PACKS.join(',')}, ` +
    `${ROUNDS_PER_DAY}/day × ${SIM_DAYS}d, ~${ACCURACY * 100}% accuracy, 5-day break after day ${BREAK_AFTER_DAY}`
);
printTiers('Day 0');
printEarlyPacks('Day 0');

for (let day = 1; day <= SIM_DAYS; day++) {
  if (day === BREAK_AFTER_DAY + 1) {
    now += BREAK_MS;
    console.log('--- 5-day break (wake-up weights apply) ---');
  }
  for (let r = 0; r < ROUNDS_PER_DAY; r++) {
    if (r % 3 === 2) {
      for (let c = 0; c < 3; c++) simulateMeaningCard(now);
    } else {
      simulateSortRound(now);
    }
    now += 3 * 60 * 1000;
  }
  now += 18 * 60 * 60 * 1000;
  printTiers(`Day ${day}`);
  if (day === 5 || day === 10) printEarlyPacks(`Day ${day}`);
}

console.log('Familiar/Knew → Sort introduced: decoupled (bootstrap path asserts no leak).');
console.log('Done.');
