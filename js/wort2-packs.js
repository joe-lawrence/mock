/**
 * Assign the reorganized multi-pack catalog onto built vocab rows.
 */
import {
  PLANNED_CASE_PACKS,
  PLANNED_NOUN_PACKS,
  PLANNED_PLURAL_PACKS,
  PLANNED_TWOWAY_PACKS,
} from './wort2-pack-catalog.js';

function addPackId(word, packId) {
  if (!word.packIds) word.packIds = [];
  if (!word.packIds.includes(packId)) word.packIds.push(packId);
}

function findNounRow(rows, word, article) {
  const hits = rows.filter((w) => w.domain === 'nouns' && w.word === word && !w.rootOnly);
  if (!hits.length) return null;
  if (article) {
    return hits.find((w) => w.trait === article) || null;
  }
  return hits.find((w) => w.pos && w.pos !== 'noun') || hits[0];
}

function finishMembership(word) {
  if (!Array.isArray(word.packIds)) word.packIds = [];
  word.packIds.sort((a, b) => a - b);
  word.level = word.packIds.length ? word.packIds[0] : null;
}

/**
 * Replace single-pack levels with the planned overlapping catalog.
 * @param {object[]} vocab
 * @param {{ nouns: object[], case: object[], plurals: object[], twoway?: object[] }} levels
 */
export function applyPlannedPacks(vocab, levels) {
  const nouns = vocab.filter((w) => w.domain === 'nouns');
  for (const w of nouns) {
    w.packIds = [];
    if (w.rootOnly) w.level = null;
  }

  const missing = [];
  for (const pack of PLANNED_NOUN_PACKS) {
    for (const item of pack.words) {
      const word = item[0];
      const article = item[1] || null;
      const row = findNounRow(nouns, word, article);
      if (!row) {
        missing.push(`${pack.title}: ${article ? article + ' ' : ''}${word}`);
        continue;
      }
      addPackId(row, pack.id);
    }
  }

  // Keep every dealable noun reachable even if a catalog line failed to match.
  const lastGender = [...PLANNED_NOUN_PACKS].reverse().find((p) => p.group === 'Gender');
  for (const w of nouns) {
    if (w.rootOnly || w.browseOnly) continue;
    if (w.packIds.length) continue;
    if (w.pos === 'noun' && ['der', 'die', 'das'].includes(w.trait) && lastGender) {
      addPackId(w, lastGender.id);
    }
  }

  for (const w of nouns) finishMembership(w);

  levels.nouns = PLANNED_NOUN_PACKS.map((p) => ({
    id: p.id,
    title: p.title,
    group: p.group,
  }));

  for (const w of vocab) {
    if (w.domain !== 'case') continue;
    w.packIds = [];
  }
  for (const pack of PLANNED_CASE_PACKS) {
    for (const item of pack.words) {
      const row = vocab.find((w) => w.domain === 'case' && w.word === item[0]);
      if (!row) {
        missing.push(`${pack.title}: ${item[0]}`);
        continue;
      }
      addPackId(row, pack.id);
    }
  }
  for (const w of vocab) {
    if (w.domain === 'case') finishMembership(w);
  }
  levels.case = PLANNED_CASE_PACKS.map((p) => ({
    id: p.id,
    title: p.title,
    group: p.group,
  }));

  const plurals = vocab.filter((w) => w.domain === 'plurals');
  for (const w of plurals) w.packIds = [];
  for (const pack of PLANNED_PLURAL_PACKS) {
    for (const item of pack.words) {
      const row = plurals.find((w) => w.word === item[0]);
      if (!row) continue;
      addPackId(row, pack.id);
    }
  }

  // New countable nouns, and any plural item the snapshot missed, still get a pack.
  const pluralCounts = PLANNED_PLURAL_PACKS.map((p) => ({
    id: p.id,
    n: plurals.filter((w) => w.packIds.includes(p.id)).length,
  }));
  for (const w of plurals) {
    if (w.packIds.length) continue;
    pluralCounts.sort((a, b) => a.n - b.n || a.id - b.id);
    const slot = pluralCounts[0];
    if (!slot) continue;
    addPackId(w, slot.id);
    slot.n += 1;
  }
  for (const w of plurals) {
    w.initialScore = 0;
    finishMembership(w);
  }
  const pack1 = plurals
    .filter((w) => w.packIds.includes(1))
    .sort((a, b) => a.word.localeCompare(b.word, 'de'));
  pack1.slice(0, 2).forEach((w, i) => {
    w.initialScore = i === 0 ? 6 : 3;
  });

  levels.plurals = PLANNED_PLURAL_PACKS.map((p) => ({
    id: p.id,
    title: p.title,
    group: p.group,
  }));

  for (const w of vocab) {
    if (w.domain !== 'twoway') continue;
    w.packIds = [];
  }
  for (const pack of PLANNED_TWOWAY_PACKS) {
    for (const item of pack.words) {
      const row = vocab.find((w) => w.domain === 'twoway' && w.word === item[0]);
      if (!row) {
        missing.push(`${pack.title}: ${item[0]}`);
        continue;
      }
      addPackId(row, pack.id);
    }
  }
  for (const w of vocab) {
    if (w.domain === 'twoway') finishMembership(w);
  }
  levels.twoway = PLANNED_TWOWAY_PACKS.map((p) => ({
    id: p.id,
    title: p.title,
    group: p.group,
  }));

  if (missing.length) {
    console.warn('[wort2-packs] catalog words without a vocab row:', missing);
  }
  return missing;
}
