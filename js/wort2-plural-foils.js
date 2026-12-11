/**
 * Synthetic wrong-plural foils for Meaning MC (same noun only).
 * Nominative plural target is always die + pluralForm.
 */

import { pluralEndingTrait, pluralHasUmlaut } from './wort2-dict.js';
import {
  normalizeMeaningAnswer,
  parseGermanArticleLemma,
  answersMatchAcceptSet,
  getMeaningAcceptSet,
} from './wort2-meaning.js';

/** Lemmas that are already plural / have no useful singular→plural step. */
export const PLURALIA_TANTUM = new Set(
  [
    'Eltern',
    'Leute',
    'Ferien',
    'Geschwister',
    'Möbel',
    'Kosten',
    'Trümmer',
  ].map((s) => s.toLowerCase()),
);

/** Mass / abstract nouns whose stored plural isn’t a beginner drill (e.g. Wässer). */
export const NO_BEGINNER_PLURAL = new Set(['wasser']);

const MUTABLE_VOWEL_RE = /au|[aou]/gi;

/** Last mutable vowel span in stem: au first preference at end, else a/o/u. */
export function findLastMutableVowel(stem) {
  const s = String(stem || '');
  let best = null;
  for (let i = 0; i < s.length; i++) {
    if (i + 1 < s.length && s.slice(i, i + 2).toLowerCase() === 'au') {
      best = { start: i, end: i + 2, kind: 'au' };
      i += 1;
      continue;
    }
    const ch = s[i];
    if (/[aouAOU]/.test(ch) && !/[äöüÄÖÜ]/.test(ch)) {
      // Skip the 'a' that starts 'au' (already handled).
      if (i + 1 < s.length && s.slice(i, i + 2).toLowerCase() === 'au') continue;
      best = { start: i, end: i + 1, kind: ch.toLowerCase() };
    }
  }
  return best;
}

export function applyUmlautToLastMutable(stem) {
  const s = String(stem || '');
  const hit = findLastMutableVowel(s);
  if (!hit) return s;
  const map = { a: 'ä', o: 'ö', u: 'ü', au: 'äu', A: 'Ä', O: 'Ö', U: 'Ü', Au: 'Äu', AU: 'ÄU' };
  const raw = s.slice(hit.start, hit.end);
  const repl =
    map[raw] ||
    map[raw.toLowerCase()] ||
    (hit.kind === 'au' ? (raw[0] === raw[0].toUpperCase() ? 'Äu' : 'äu') : null);
  if (!repl) return s;
  return s.slice(0, hit.start) + repl + s.slice(hit.end);
}

/** ä/ö/ü/äu → a/o/u/au (for umlaut-miss compare). */
export function stripUmlauts(stem) {
  return String(stem || '')
    .replace(/äu/gi, (m) => (m[0] === 'Ä' ? 'Au' : 'au'))
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/Ä/g, 'A')
    .replace(/Ö/g, 'O')
    .replace(/Ü/g, 'U');
}

export function hasMutableVowel(stem) {
  return !!findLastMutableVowel(stem);
}

/**
 * -el/-er/-en/-chen/-lein stems: avoid stacking -e/-en/-er.
 * Longer suffixes win (-chen before -en).
 */
export function isFragilePluralStem(lemma) {
  const lower = String(lemma || '').toLowerCase();
  if (/(chen|lein)$/.test(lower)) return true;
  if (/(ung|heit|keit|schaft|ion|tät|ik)$/.test(lower)) return false;
  return /(?:el|er|en)$/.test(lower);
}

export function joinPluralEnding(stem, ending) {
  const base = String(stem || '');
  const e = ending == null ? '—' : String(ending);
  if (!e || e === '—' || e === '-') return base;
  if (e === 'n') {
    if (/e$/i.test(base)) return `${base}n`;
    return `${base}n`;
  }
  return `${base}${e}`;
}

function trueEndingKey(plural) {
  return pluralEndingTrait(plural?.ending) || plural?.ending || null;
}

function preferredFoilEndings(trait) {
  switch (trait) {
    case '+e':
      return ['—', 'en', 'er'];
    case '+en':
      return ['—', 'e'];
    case '+er':
      return ['—', 'e'];
    case '+s':
      return ['—', 'e'];
    case '—':
      return ['e', 'en'];
    default:
      return ['—', 'e', 'en'];
  }
}

function endingToken(ending) {
  if (!ending || ending === '—' || ending === '-') return '—';
  if (ending === 'n') return 'n';
  return String(ending);
}

/**
 * @param {string} lemma singular
 * @param {{ form: string, stem?: string, ending?: string, umlaut?: boolean }|null} plural
 * @returns {string[]} bare plural-form foils (no article), same noun only
 */
export function generatePluralMcFoils(lemma, plural) {
  const singular = String(lemma || '').trim();
  const form = String(plural?.form || '').trim();
  if (!singular || !form) return [];

  const trait = trueEndingKey(plural);
  const trueEnd = endingToken(plural?.ending);
  const hasUmlaut = !!(plural?.umlaut || pluralHasUmlaut(singular, plural));
  const fragile = isFragilePluralStem(singular);
  const out = new Set();

  const add = (cand) => {
    const c = String(cand || '').trim();
    if (!c || c === form) return;
    out.add(c);
  };

  // Zero-change foil when plural differs from singular.
  if (singular !== form) add(singular);

  // Ending foils
  for (const end of preferredFoilEndings(trait)) {
    const tok = endingToken(end);
    if (fragile) {
      // Prefer -n / -s traps instead of -e/-en/-er stacking.
      continue;
    }
    if (tok === '—') add(singular);
    else if (tok === trueEnd && !hasUmlaut) continue;
    else add(joinPluralEnding(singular, tok === '—' ? '—' : tok));
  }

  if (fragile || trait === '—') {
    add(`${singular}n`); // dative-plural lookalike
    add(`${singular}s`); // English-interference
  }

  // Productive feminine suffixes: foil with zero / short ending
  if (/(ung|heit|keit|schaft|ion)$/i.test(singular)) {
    add(singular);
    add(joinPluralEnding(singular, 'e'));
  }

  // -in → missing double-n (Lehrerinen vs Lehrerinnen)
  if (/in$/i.test(singular) && /innen$/i.test(form)) {
    add(`${singular}en`);
  }

  // Umlaut foils (skip productive -ung/-heit/… — they never umlaut)
  const productiveNoUmlaut = /(ung|heit|keit|schaft|ion|tät|chen|lein)$/i.test(singular);
  if (hasUmlaut) {
    // Prefer stripping umlaut from the true plural (Mutter←Mütter, Bahnhofe←Bahnhöfe)
    // instead of re-joining singular+ending (which yields Lehrener / Mutterer).
    add(stripUmlauts(form));
  } else if (!productiveNoUmlaut && !fragile && hasMutableVowel(singular)) {
    const um = applyUmlautToLastMutable(singular);
    if (um !== singular) {
      add(joinPluralEnding(um, trueEnd === '—' ? '—' : trueEnd));
    }
  }

  return [...out].filter((c) => c !== form);
}

/** Pick up to `max` foils; caller builds die + form labels. */
export function pickPluralMcFoils(lemma, plural, max = 3) {
  const all = generatePluralMcFoils(lemma, plural);
  // Prefer diverse: shuffle lightly but keep stable-ish order for tests via slice
  const copy = [...all];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.max(0, max));
}

export function formatNominativePlural(pluralForm) {
  const form = String(pluralForm || '').trim();
  return form ? `die ${form}` : '';
}

export function isPluraliaTantum(wordObj) {
  if (!wordObj) return false;
  if (wordObj.pluralOnly || wordObj.pluraliaTantum) return true;
  const lemma = String(wordObj.word || wordObj.lemma || '').trim().toLowerCase();
  return PLURALIA_TANTUM.has(lemma);
}

/** Noun eligible for plural Meaning cards (recognition or production). */
export function canOfferPluralMeaningCard(wordObj) {
  if (!wordObj) return false;
  if (wordObj.pos && wordObj.pos !== 'noun') return false;
  const singular = String(wordObj.word || wordObj.lemma || '').trim();
  if (!singular) return false;
  if (NO_BEGINNER_PLURAL.has(singular.toLowerCase())) return false;
  const plural = String(wordObj.pluralForm || '').trim();
  if (!plural) return false;
  if (isPluraliaTantum(wordObj)) return false;
  return true;
}

/**
 * Pick plural-related Meaning slot for this draw (null = stay on gloss).
 * Learning (bootstrapped): every 3rd → plural→EN MC.
 * Learned: every other → alternate plural→EN MC then singular→plural MC.
 * Mastered: 4 of 5 → mostly singular→plural type; every 4th plural slot → plural→EN MC.
 *
 * @param {{ score: number, bootstrapped?: boolean, canOffer: boolean, pluralGateCount: number }} opts
 *   pluralGateCount is 1-based after increment for this draw.
 * @returns {null | { mode: 'plural-gloss'|'plural', format: 'mc'|'type' }}
 */
export function pickPluralMeaningSlot({
  score,
  bootstrapped = false,
  canOffer,
  pluralGateCount,
}) {
  if (!canOffer) return null;
  const n = Number(pluralGateCount) || 0;
  if (n < 1) return null;
  const s = Number(score) || 0;

  // Learning: recognition only, after bootstrap, every 3rd eligible draw.
  if (s < 3) {
    if (!bootstrapped) return null;
    if (n % 3 !== 0) return null;
    return { mode: 'plural-gloss', format: 'mc' };
  }

  // Learned: every other draw is plural-related; odd slots = recognition, even = production.
  if (s < 6) {
    if (n % 2 !== 0) return null;
    const kindIdx = Math.floor(n / 2);
    if (kindIdx % 2 === 1) return { mode: 'plural-gloss', format: 'mc' };
    return { mode: 'plural', format: 'mc' };
  }

  // Mastered: 4 of 5 plural-related; mostly production type, occasional recognition MC.
  if (n % 5 === 0) return null;
  const pluralSeq = n - Math.floor(n / 5);
  if (pluralSeq % 4 === 0) return { mode: 'plural-gloss', format: 'mc' };
  return { mode: 'plural', format: 'type' };
}

export function getPluralAcceptSet(wordObj) {
  const form = String(wordObj?.pluralForm || '').trim();
  const out = new Set();
  if (!form) return out;
  const full = normalizeMeaningAnswer(formatNominativePlural(form));
  if (full) out.add(full);
  return out;
}

/**
 * True when typed and true plural match after stripping umlauts but differ
 * with umlauts on — covers missing umlaut (Baume vs Bäume) and extra umlaut
 * (Wägen vs Wagen).
 */
export function isUmlautOnlyMiss(typedLemma, pluralForm) {
  const typed = String(typedLemma || '').trim();
  const form = String(pluralForm || '').trim();
  if (!typed || !form) return false;
  if (normalizeMeaningAnswer(typed) === normalizeMeaningAnswer(form)) return false;
  return (
    normalizeMeaningAnswer(stripUmlauts(typed)) ===
    normalizeMeaningAnswer(stripUmlauts(form))
  );
}

/** äu/au digraph length at i, else 1. */
function umlautUnitLen(s, i) {
  const two = String(s || '')
    .slice(i, i + 2)
    .toLowerCase();
  if (two === 'äu' || two === 'au') return 2;
  return 1;
}

/**
 * First umlaut-only mismatch span inside typedLemma (missing or extra).
 * @returns {{ start: number, end: number } | null}
 */
export function findUmlautMismatchRange(typedLemma, pluralForm) {
  const typed = String(typedLemma || '').trim();
  const form = String(pluralForm || '').trim();
  if (!isUmlautOnlyMiss(typed, form)) return null;

  let i = 0;
  let j = 0;
  while (i < typed.length && j < form.length) {
    const tLen = umlautUnitLen(typed, i);
    const fLen = umlautUnitLen(form, j);
    // Prefer digraph alignment when either side has au/äu.
    const useDigraph = tLen === 2 || fLen === 2;
    const tl = useDigraph ? tLen : 1;
    const fl = useDigraph ? fLen : 1;
    const tPart = typed.slice(i, i + tl);
    const fPart = form.slice(j, j + fl);
    if (
      stripUmlauts(tPart).toLowerCase() === stripUmlauts(fPart).toLowerCase()
    ) {
      if (tPart.toLowerCase() !== fPart.toLowerCase()) {
        return { start: i, end: i + tl };
      }
      i += tl;
      j += fl;
      continue;
    }
    if (typed[i] === form[j]) {
      i += 1;
      j += 1;
      continue;
    }
    // Shouldn’t happen for umlaut-only misses; bail.
    return { start: i, end: i + 1 };
  }
  return null;
}

/** Map a lemma-local umlaut span onto indices in the full typed answer. */
export function umlautSelectInRaw(userRaw, typedLemma, pluralForm) {
  const local = findUmlautMismatchRange(typedLemma, pluralForm);
  if (!local) return null;
  const raw = String(userRaw || '');
  const lemma = String(typedLemma || '').trim();
  if (!lemma) return null;
  const at = raw.toLowerCase().lastIndexOf(lemma.toLowerCase());
  if (at < 0) return null;
  return { start: at + local.start, end: at + local.end };
}

/**
 * Score typed nominative plural (die + pluralForm).
 * Soft misses (in priority order): English gloss → missing article → umlaut.
 */
export function scoreTypedPluralAnswer(userRaw, wordObj) {
  const form = String(wordObj?.pluralForm || '').trim();
  if (!form) return { correct: false };
  const accept = getPluralAcceptSet(wordObj);
  if (answersMatchAcceptSet(userRaw, accept)) {
    return { correct: true };
  }

  // Gloss reflex: typed the English meaning instead of the German plural.
  if (answersMatchAcceptSet(userRaw, getMeaningAcceptSet(wordObj))) {
    return { correct: false, usedEnglishGloss: true };
  }

  const { article, lemma } = parseGermanArticleLemma(userRaw);
  const typedLemma = lemma || String(userRaw || '').trim();
  const bare = normalizeMeaningAnswer(form);
  const typed = normalizeMeaningAnswer(typedLemma);

  // Bare correct plural (or umlaut-stripped bare) → article first.
  if (!article) {
    if (typed === bare || isUmlautOnlyMiss(typedLemma, form)) {
      return { correct: false, missingArticle: true, article: 'die' };
    }
    return { correct: false };
  }

  if (article !== 'die') {
    if (typed === bare || isUmlautOnlyMiss(typedLemma, form)) {
      return { correct: false, wrongArticle: true, article: 'die' };
    }
    return { correct: false };
  }

  if (isUmlautOnlyMiss(typedLemma, form)) {
    return {
      correct: false,
      missingUmlaut: true,
      umlautSelect: umlautSelectInRaw(userRaw, typedLemma, form),
    };
  }

  return { correct: false };
}

/**
 * Build MC options for plural form: die + correct / foils.
 * Uses 3 total options when fewer than 3 foils exist.
 */
export function buildPluralMeaningMcOptions(wordObj, { random = Math.random } = {}) {
  const lemma = String(wordObj?.word || '').trim();
  const form = String(wordObj?.pluralForm || '').trim();
  const plural = {
    form,
    stem: wordObj.pluralStem || lemma,
    ending: wordObj.pluralEnding,
    umlaut: !!wordObj.hasUmlaut,
  };
  const foils = generatePluralMcFoils(lemma, plural);
  // Deterministic-ish pick without importing rng mess: shuffle via random
  const shuffled = [...foils];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const picked = shuffled.slice(0, 3);
  const correctLabel = formatNominativePlural(form);
  const options = [
    { label: correctLabel, wordId: wordObj.id, correct: true },
    ...picked.map((f, i) => ({
      label: formatNominativePlural(f),
      wordId: `${wordObj.id}:foil:${i}`,
      correct: false,
    })),
  ];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options;
}
