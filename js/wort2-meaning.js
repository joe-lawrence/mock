/**
 * Meaning-mode helpers: gloss aliases, answer matching, MC distractors,
 * sister / secondary-sense collision nudges.
 */
import {
  getLexiconEntry,
  sistersForLemma,
} from './wort2-lexicon.js?v=wort2-lexicon10';

/** Normalize for answer compare: NFKC, lower, ß↔ss, strip punct, collapse space. */
export function normalizeMeaningAnswer(raw) {
  let s = String(raw || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return s;
}

/** Token set for synonym overlap checks. */
export function meaningTokens(raw) {
  const n = normalizeMeaningAnswer(raw);
  if (!n) return new Set();
  return new Set(n.split(' ').filter((t) => t.length >= 2));
}

/**
 * Split a gloss into raw alias candidates (before normalize).
 * Always keeps the full string; also splits on / , " or ", ;
 */
export function splitGlossParts(meaning) {
  const full = String(meaning || '').trim();
  if (!full) return [];
  const parts = new Set([full]);
  const chunks = full.split(/\s*\/\s*|\s+or\s+|;\s*/i);
  for (const c of chunks) {
    const t = c.trim();
    if (t.length >= 2) parts.add(t);
  }
  return [...parts];
}

/** Primary display gloss (first slash segment, else full). */
export function primaryMeaningGloss(wordObj) {
  const full = String(wordObj?.meaning || '').trim();
  if (!full) return '';
  const first = full.split(/\s*\/\s*|\s+or\s+|;\s*/i)[0]?.trim();
  return first || full;
}

/**
 * MC option gloss: keep the full A/B/C (slash / or / ;) string so every
 * listed sense appears in the choice — not just the primary segment.
 */
export function mcMeaningGloss(wordObj) {
  return String(wordObj?.meaning || '').trim() || primaryMeaningGloss(wordObj);
}

/**
 * Accept set for EN answers (normalized strings).
 * Includes full gloss, slash parts, and optional meaningAliases[].
 */
export function getMeaningAcceptSet(wordObj) {
  const out = new Set();
  const add = (raw) => {
    const n = normalizeMeaningAnswer(raw);
    if (n) out.add(n);
  };
  for (const part of splitGlossParts(wordObj?.meaning)) add(part);
  const curated = wordObj?.meaningAliases;
  if (Array.isArray(curated)) {
    for (const a of curated) add(a);
  }
  return out;
}

/**
 * Irregular / same-form English plurals. `null` = mass/uncountable (no plural gloss).
 * Shared map — not per-lemma lexicon fields.
 */
export const EN_IRREGULAR_PLURALS = Object.freeze({
  man: 'men',
  woman: 'women',
  child: 'children',
  person: 'people',
  tooth: 'teeth',
  foot: 'feet',
  goose: 'geese',
  mouse: 'mice',
  louse: 'lice',
  ox: 'oxen',
  sheep: 'sheep',
  deer: 'deer',
  fish: 'fish',
  series: 'series',
  species: 'species',
  means: 'means',
  aircraft: 'aircraft',
  police: 'police',
  news: 'news',
  // Mass / uncountable — no invented plural.
  information: null,
  advice: null,
  furniture: null,
  luggage: null,
  baggage: null,
  homework: null,
  weather: null,
  progress: null,
  music: null,
  evidence: null,
  equipment: null,
  software: null,
  traffic: null,
  money: null,
  rice: null,
  bread: null,
  water: null,
  milk: null,
  coffee: null,
  tea: null,
  sugar: null,
  salt: null,
  health: null,
  honesty: null,
  friendliness: null,
  work: null,
  clothing: null,
  tableware: null,
  // Already-plural English glosses stay the same form (pants, not pantses).
  pants: 'pants',
  trousers: 'trousers',
  clothes: 'clothes',
  woods: 'woods',
  works: 'works',
  glasses: 'glasses',
  eyeglasses: 'eyeglasses',
  stairs: 'stairs',
  tongs: 'tongs',
  scissors: 'scissors',
  goods: 'goods',
  vegetables: 'vegetables',
  dishes: 'dishes',
  jeans: 'jeans',
  shorts: 'shorts',
  flowers: 'flowers',
  parents: 'parents',
  siblings: 'siblings',
  studies: 'studies',
  heating: null,
});

/** f→ves only for common irregulars; else roofs/chiefs keep +s. */
const EN_F_VES = new Set([
  'leaf',
  'leaves',
  'wolf',
  'loaf',
  'calf',
  'half',
  'shelf',
  'thief',
  'self',
  'elf',
]);

function matchEnglishPluralCase(singular, plural) {
  const s = String(singular || '');
  const p = String(plural || '');
  if (!s || !p) return p;
  if (s === s.toUpperCase()) return p.toUpperCase();
  if (s[0] === s[0].toUpperCase()) return p.charAt(0).toUpperCase() + p.slice(1);
  return p;
}

/** Pluralize a single English word; null if mass/unpluralizable. */
export function pluralizeEnglishWord(word) {
  const raw = String(word || '').trim();
  if (!raw || /\s/.test(raw)) return null;
  const lower = raw.toLowerCase();
  if (Object.prototype.hasOwnProperty.call(EN_IRREGULAR_PLURALS, lower)) {
    const mapped = EN_IRREGULAR_PLURALS[lower];
    if (mapped == null) return null;
    return matchEnglishPluralCase(raw, mapped);
  }
  if (/(?:s|ss|sh|ch|x|z)$/i.test(raw)) return `${raw}es`;
  if (/[^aeiou]y$/i.test(raw)) return `${raw.slice(0, -1)}ies`;
  if (/fe$/i.test(raw)) return `${raw.slice(0, -2)}ves`;
  if (/f$/i.test(raw) && EN_F_VES.has(lower)) return `${raw.slice(0, -1)}ves`;
  return `${raw}s`;
}

/**
 * Pluralize one gloss phrase (compound → last token; keep trailing parenthetical).
 * Returns null when no countable plural can be formed.
 */
export function pluralizeEnglishPhrase(phrase) {
  const full = String(phrase || '').trim();
  if (!full) return null;
  const m = full.match(/^(.*?)(\s*\([^)]*\))\s*$/);
  const core = (m ? m[1] : full).trim();
  const paren = m ? m[2] : '';
  if (!core) return null;
  const tokens = core.split(/\s+/).filter(Boolean);
  if (!tokens.length) return null;
  // "bouquet of flowers" / "slip of paper": pluralize the head, not the of-complement.
  const ofIdx = tokens.findIndex((t) => t.toLowerCase() === 'of');
  const idx = ofIdx > 0 ? ofIdx - 1 : tokens.length - 1;
  const pl = pluralizeEnglishWord(tokens[idx]);
  if (pl == null) return null;
  tokens[idx] = pl;
  return `${tokens.join(' ')}${paren}`;
}

/**
 * Split gloss senses on / , " or ", ; — ignoring delimiters inside (...).
 */
export function splitTopLevelGlossSenses(meaning) {
  const full = String(meaning || '').trim();
  if (!full) return [];
  const senses = [];
  let depth = 0;
  let start = 0;
  let i = 0;
  while (i < full.length) {
    const c = full[i];
    if (c === '(') {
      depth += 1;
      i += 1;
      continue;
    }
    if (c === ')') {
      depth = Math.max(0, depth - 1);
      i += 1;
      continue;
    }
    if (depth === 0) {
      const rest = full.slice(i);
      const m = rest.match(/^(\s*\/\s*|\s+or\s+|;\s*)/i);
      if (m) {
        const piece = full.slice(start, i).trim();
        if (piece) senses.push(piece);
        i += m[0].length;
        start = i;
        continue;
      }
    }
    i += 1;
  }
  const tail = full.slice(start).trim();
  if (tail) senses.push(tail);
  return senses;
}

/**
 * Pluralize a full meaning gloss. Slash / "or" / ";" senses are pluralized
 * independently; senses that cannot pluralize are dropped. null if none work.
 */
export function pluralizeEnglishGloss(meaning) {
  const full = String(meaning || '').trim();
  if (!full) return null;
  const senses = splitTopLevelGlossSenses(full);
  if (senses.length <= 1) return pluralizeEnglishPhrase(full);

  const pluralized = [];
  for (const sense of senses) {
    const pl = pluralizeEnglishPhrase(sense);
    if (pl) pluralized.push(pl);
  }
  return pluralized.length ? pluralized.join(' / ') : null;
}

/**
 * Display gloss for plural→EN MC / answer key.
 * Uses curated wordObj.meaningPlural when set; meaningPlural === false skips.
 */
export function mcMeaningPluralGloss(wordObj) {
  if (wordObj?.meaningPlural === false) return '';
  if (typeof wordObj?.meaningPlural === 'string' && wordObj.meaningPlural.trim()) {
    return wordObj.meaningPlural.trim();
  }
  return pluralizeEnglishGloss(mcMeaningGloss(wordObj)) || '';
}

/** True when plural→EN can show/check an English plural gloss. */
export function canOfferEnglishPluralGloss(wordObj) {
  if (wordObj?.meaningPlural === false) return false;
  return !!mcMeaningPluralGloss(wordObj);
}

/**
 * Accept set for plural→EN type answers: plural forms + singular (soft accept)
 * + curated meaningPlural + meaningAliases.
 */
export function getPluralMeaningAcceptSet(wordObj) {
  const out = new Set();
  const add = (raw) => {
    const n = normalizeMeaningAnswer(raw);
    if (n) out.add(n);
  };
  const curated =
    typeof wordObj?.meaningPlural === 'string' ? wordObj.meaningPlural.trim() : '';
  if (curated) {
    add(curated);
    for (const part of splitGlossParts(curated)) add(part);
  }
  const plMc = mcMeaningPluralGloss(wordObj);
  if (plMc) {
    add(plMc);
    for (const part of splitGlossParts(plMc)) add(part);
  }
  for (const part of splitGlossParts(wordObj?.meaning)) {
    const pl = pluralizeEnglishGloss(part);
    if (pl) add(pl);
  }
  // Soft-accept singular glosses / aliases.
  for (const a of getMeaningAcceptSet(wordObj)) out.add(a);
  return out;
}

/** Nominative article for Meaning prompts/answers, when known. */
export function nounArticle(wordObj) {
  if (!wordObj) return null;
  if (wordObj.pos === 'noun' && ['der', 'die', 'das'].includes(wordObj.trait)) {
    return wordObj.trait;
  }
  if (['der', 'die', 'das'].includes(wordObj.genderArticle)) {
    return wordObj.genderArticle;
  }
  return null;
}

/** `die Zeitung` when an article is known; otherwise bare lemma. */
export function formatGermanLemmaWithArticle(wordObj) {
  const lemma = String(wordObj?.word || '').trim();
  if (!lemma) return '';
  const art = nounArticle(wordObj);
  return art ? `${art} ${lemma}` : lemma;
}

/** Accept set for DE answers (invert type) — article required for nouns. */
export function getLemmaAcceptSet(wordObj) {
  const out = new Set();
  const full = formatGermanLemmaWithArticle(wordObj);
  const n = normalizeMeaningAnswer(full);
  if (n) out.add(n);
  return out;
}

export function answersMatchAcceptSet(userRaw, acceptSet) {
  const n = normalizeMeaningAnswer(userRaw);
  if (!n || !acceptSet || acceptSet.size === 0) return false;
  if (acceptSet.has(n)) return true;
  return false;
}

/** Strip parentheticals for loose sense matching ("bank (finance)" → "bank"). */
export function glossMatchCandidates(en) {
  const out = new Set();
  for (const part of splitGlossParts(en)) {
    const n = normalizeMeaningAnswer(part);
    if (n) out.add(n);
    const stripped = normalizeMeaningAnswer(
      String(part || '').replace(/\([^)]*\)/g, ' '),
    );
    if (stripped) out.add(stripped);
  }
  return out;
}

/** Parse optional nominative article + lemma from a typed German answer. */
export function parseGermanArticleLemma(raw) {
  const s = String(raw || '').trim();
  if (!s) return { article: null, lemma: '' };
  const m = s.match(/^(der|die|das)\s+(.+)$/i);
  if (m) {
    return { article: m[1].toLowerCase(), lemma: m[2].trim() };
  }
  return { article: null, lemma: s };
}

/**
 * EN→DE: typed German is a sister lemma of the target (not the target itself).
 * @returns {{ kind: 'sister', typedLemma: string, targetLemma: string } | null}
 */
export function matchSisterGermanAnswer(userRaw, targetWord) {
  const targetLemma = String(targetWord?.word || targetWord?.lemma || '').trim();
  if (!targetLemma) return null;
  const { lemma } = parseGermanArticleLemma(userRaw);
  if (!lemma) return null;

  const typedNorm = normalizeMeaningAnswer(lemma);
  const targetNorm = normalizeMeaningAnswer(targetLemma);
  if (!typedNorm || typedNorm === targetNorm) return null;

  const head = targetWord?.lexiconLemma || targetLemma;
  const sisters = sistersForLemma(head);
  if (!sisters.length) return null;

  const typedEntry = getLexiconEntry(lemma);
  const typedHead = typedEntry?.lemma || lemma;
  const typedHeadNorm = normalizeMeaningAnswer(typedHead);

  for (const s of sisters) {
    if (normalizeMeaningAnswer(s) === typedNorm || normalizeMeaningAnswer(s) === typedHeadNorm) {
      return { kind: 'sister', typedLemma: s, targetLemma };
    }
  }
  return null;
}

/**
 * DE→EN: typed English fits a non-primary sense on this entry, or a
 * same-article homograph sibling (e.g. Bank finance while drilling bench).
 * @returns {{ kind: 'sense'|'homograph', en: string, senseId?: string, id?: string } | null}
 */
export function matchSecondarySenseEnglish(userRaw, targetWord) {
  const n = normalizeMeaningAnswer(userRaw);
  if (!n) return null;

  const entry = getLexiconEntry(
    targetWord?.lexiconId || targetWord?.lexiconLemma || targetWord?.word || targetWord?.lemma,
  );
  if (!entry) return null;

  // Already accepted as primary — caller should have passed; still skip primary senses.
  const primaryId = entry.primarySenseId;
  for (const sense of entry.senses || []) {
    if (sense.id === primaryId) continue;
    if (glossMatchCandidates(sense.en).has(n)) {
      return { kind: 'sense', senseId: sense.id, en: sense.en };
    }
  }

  for (const sibId of entry.homographs || []) {
    const sib = getLexiconEntry(sibId);
    if (!sib) continue;
    if (entry.article && sib.article && entry.article !== sib.article) continue;
    if (glossMatchCandidates(sib.gloss?.en || '').has(n)) {
      return { kind: 'homograph', id: sib.id, en: sib.gloss.en };
    }
    for (const sense of sib.senses || []) {
      if (glossMatchCandidates(sense.en).has(n)) {
        return { kind: 'homograph', id: sib.id, senseId: sense.id, en: sense.en };
      }
    }
  }
  return null;
}

/**
 * Score a typed German answer.
 * @returns {{ correct: boolean, missingArticle?: boolean, article?: string|null, wrongArticle?: boolean }}
 */
export function scoreTypedGermanAnswer(userRaw, wordObj) {
  const accept = getLemmaAcceptSet(wordObj);
  if (answersMatchAcceptSet(userRaw, accept)) {
    return { correct: true };
  }
  const art = nounArticle(wordObj);
  const lemma = String(wordObj?.word || '').trim();
  if (!art || !lemma) return { correct: false };

  const n = normalizeMeaningAnswer(userRaw);
  const bare = normalizeMeaningAnswer(lemma);
  if (n === bare) {
    return { correct: false, missingArticle: true, article: art };
  }
  for (const a of ['der', 'die', 'das']) {
    if (n === normalizeMeaningAnswer(`${a} ${lemma}`) && a !== art) {
      // Wrong article ≠ missing — no second-chance nudge.
      return { correct: false, wrongArticle: true, article: art };
    }
  }
  return { correct: false };
}

/** True if two gloss accept-sets share a content token (synonym-ish). */
const GLOSS_OVERLAP_STOPWORDS = new Set(['to', 'a', 'an', 'the']);

export function glossSetsOverlap(aSet, bSet) {
  if (!aSet?.size || !bSet?.size) return false;
  const tokensA = new Set();
  for (const s of aSet) {
    for (const t of s.split(' ')) {
      if (t.length >= 2 && !GLOSS_OVERLAP_STOPWORDS.has(t)) tokensA.add(t);
    }
  }
  for (const s of bSet) {
    for (const t of s.split(' ')) {
      if (t.length >= 2 && !GLOSS_OVERLAP_STOPWORDS.has(t) && tokensA.has(t)) return true;
    }
  }
  return false;
}

/** Cheap string similarity 0..1 (shared prefix + length). */
export function stringSimilarity(a, b) {
  const x = normalizeMeaningAnswer(a);
  const y = normalizeMeaningAnswer(b);
  if (!x || !y) return 0;
  if (x === y) return 1;
  let pref = 0;
  const lim = Math.min(x.length, y.length);
  while (pref < lim && x[pref] === y[pref]) pref += 1;
  const prefScore = pref / Math.max(x.length, y.length);
  const lenScore = 1 - Math.abs(x.length - y.length) / Math.max(x.length, y.length);
  // Bigram Jaccard for a bit of mid-string similarity.
  const grams = (s) => {
    const g = new Set();
    for (let i = 0; i < s.length - 1; i++) g.add(s.slice(i, i + 2));
    return g;
  };
  const ga = grams(x);
  const gb = grams(y);
  let inter = 0;
  for (const g of ga) if (gb.has(g)) inter += 1;
  const union = ga.size + gb.size - inter || 1;
  const jacc = inter / union;
  return prefScore * 0.35 + lenScore * 0.15 + jacc * 0.5;
}

/**
 * Invert probability by meaning score (Learned+ only).
 * 3→0.30 … 5→0.45 … 6→0.50 … 8→0.70
 */
export function meaningInvertChance(score) {
  const s = Number(score) || 0;
  if (s < 3) return 0;
  if (s <= 5) return 0.3 + ((s - 3) / 2) * 0.15;
  if (s <= 8) return 0.5 + ((s - 6) / 2) * 0.2;
  return 0.7;
}

/**
 * Pick up to `count` distractor words.
 * @param {object} target
 * @param {object[]} pool same-domain candidates
 * @param {{ direction: 'de-en'|'en-de', preferPackIds?: Set<number>, count?: number }} opts
 */
export function pickMeaningDistractors(target, pool, opts = {}) {
  const direction = opts.direction || 'de-en';
  const count = opts.count ?? 3;
  const preferPackIds = opts.preferPackIds || null;
  const targetAccept = getMeaningAcceptSet(target);
  const targetLemmaLabel = formatGermanLemmaWithArticle(target);
  const targetMcGloss = mcMeaningGloss(target);

  const usedLabels = new Set();
  if (direction === 'de-en') {
    usedLabels.add(normalizeMeaningAnswer(targetMcGloss));
    for (const a of targetAccept) usedLabels.add(a);
  } else {
    usedLabels.add(normalizeMeaningAnswer(targetLemmaLabel));
  }

  const targetHasArticle = !!nounArticle(target);
  const sameArticleShape = (w) => {
    if (direction === 'en-de' && !!nounArticle(w) !== targetHasArticle) return false;
    return true;
  };
  const samePosMatch = (w) => !(target.pos && w.pos && w.pos !== target.pos);

  const scored = [];
  for (const w of pool || []) {
    if (!w || w.id === target.id) continue;
    if (!sameArticleShape(w)) continue;
    const candAccept = getMeaningAcceptSet(w);
    if (glossSetsOverlap(targetAccept, candAccept)) continue;

    let label;
    if (direction === 'de-en') {
      label = mcMeaningGloss(w);
      const n = normalizeMeaningAnswer(label);
      if (!n || usedLabels.has(n)) continue;
      // Also skip if this gloss (or its primary) is an accepted alias of the target.
      if (targetAccept.has(n) || targetAccept.has(normalizeMeaningAnswer(primaryMeaningGloss(w)))) {
        continue;
      }
    } else {
      label = formatGermanLemmaWithArticle(w);
      const n = normalizeMeaningAnswer(label);
      if (!n || usedLabels.has(n)) continue;
    }

    const samePos = samePosMatch(w) ? 1 : 0;
    const packIdsOf = (row) =>
      Array.isArray(row?.packIds) && row.packIds.length ? row.packIds : row?.level != null ? [row.level] : [];
    const samePack =
      preferPackIds && packIdsOf(w).some((id) => preferPackIds.has(id))
        ? 1
        : packIdsOf(w).some((id) => packIdsOf(target).includes(id))
          ? 0.75
          : 0;
    // Always rank by German lemma spelling (even when MC labels are English).
    const sim = stringSimilarity(target.word, w.word);

    scored.push({
      word: w,
      label,
      score: samePos * 2 + samePack * 1.5 + sim * 3,
    });
  }

  scored.sort((a, b) => b.score - a.score || Math.random() - 0.5);

  const picked = [];
  const takeFrom = (rows, onlySamePos) => {
    for (const row of rows) {
      if (picked.length >= count) break;
      if (onlySamePos && !samePosMatch(row.word)) continue;
      const n = normalizeMeaningAnswer(row.label);
      if (usedLabels.has(n)) continue;
      usedLabels.add(n);
      picked.push(row.word);
    }
  };
  takeFrom(scored, true);
  takeFrom(scored, false);

  // Fill randomly if thin. Same POS first, then any other word with the same EN→DE shape.
  if (picked.length < count) {
    const rest = shuffleCopy(
      (pool || []).filter(
        (w) =>
          w &&
          w.id !== target.id &&
          sameArticleShape(w) &&
          !picked.some((p) => p.id === w.id) &&
          !glossSetsOverlap(targetAccept, getMeaningAcceptSet(w)),
      ),
    );
    const fillFrom = (onlySamePos) => {
      for (const w of rest) {
        if (picked.length >= count) break;
        if (picked.some((p) => p.id === w.id)) continue;
        if (onlySamePos && !samePosMatch(w)) continue;
        const label =
          direction === 'de-en' ? mcMeaningGloss(w) : formatGermanLemmaWithArticle(w);
        const n = normalizeMeaningAnswer(label);
        if (!n || usedLabels.has(n)) continue;
        usedLabels.add(n);
        picked.push(w);
      }
    };
    fillFrom(true);
    fillFrom(false);
  }

  return picked.slice(0, count);
}

/** Learned Type and up: EN→DE noun MC may show the right noun with a wrong article. */
export function meaningArticleTrapEligible(wordObj, typeScore) {
  return (Number(typeScore) || 0) >= 3 && !!nounArticle(wordObj);
}

function withWrongArticleTrap(target, options) {
  const art = nounArticle(target);
  const lemma = String(target?.word || '').trim();
  if (!art || !lemma) return options;

  const used = new Set(options.map((o) => normalizeMeaningAnswer(o.label)));
  const foil = shuffleCopy(['der', 'die', 'das'].filter((a) => a !== art))
    .map((a) => `${a} ${lemma}`)
    .find((label) => !used.has(normalizeMeaningAnswer(label)));
  if (!foil) return options;

  const next = options.filter((o) => o.correct);
  const others = options.filter((o) => !o.correct);
  // Keep four choices: correct, one wrong-article twin, and the other noun foils.
  const keep = others.slice(0, Math.max(0, 3 - 1));
  next.push(...keep);
  next.push({
    label: foil,
    wordId: target.id,
    correct: false,
    articleTrap: true,
  });
  return next;
}

/**
 * Build 4 shuffled MC options.
 * @param {'de-en'|'en-de'} direction
 * @param {{ enPlural?: boolean, articleTrap?: boolean }} [opts]
 *   enPlural: pluralize English labels (plural→EN).
 *   articleTrap: EN→DE noun card includes the lemma with a wrong article.
 * @returns {{ label: string, wordId: string, correct: boolean, articleTrap?: boolean }[]}
 */
export function buildMeaningMcOptions(target, distractors, direction = 'de-en', opts = {}) {
  const enPlural = !!opts.enPlural && direction === 'de-en';
  const enLabel = (w) => (enPlural ? mcMeaningPluralGloss(w) : mcMeaningGloss(w));
  const correctLabel =
    direction === 'de-en' ? enLabel(target) : formatGermanLemmaWithArticle(target);
  let options = [
    { label: correctLabel, wordId: target.id, correct: true },
    ...distractors.map((w) => ({
      label: direction === 'de-en' ? enLabel(w) : formatGermanLemmaWithArticle(w),
      wordId: w.id,
      correct: false,
    })),
  ].filter((o) => String(o.label || '').trim());
  if (opts.articleTrap && direction === 'en-de') {
    options = withWrongArticleTrap(target, options);
  }
  return shuffleCopy(options);
}

/**
 * Plural→EN MC: correct English plural + singular of the same gloss as a trap
 * foil (when they differ) + other plural distractors.
 * @returns {{ label: string, wordId: string, correct: boolean, singularTrap?: boolean }[]}
 */
export function buildPluralGlossMcOptions(target, distractors) {
  const plural = mcMeaningPluralGloss(target);
  const singular = mcMeaningGloss(target);
  if (!plural) return [];

  const used = new Set([normalizeMeaningAnswer(plural)]);
  const options = [{ label: plural, wordId: target.id, correct: true }];

  const singularNorm = normalizeMeaningAnswer(singular);
  const canTrap =
    !!singularNorm &&
    singularNorm !== normalizeMeaningAnswer(plural) &&
    !used.has(singularNorm);
  if (canTrap) {
    used.add(singularNorm);
    options.push({
      label: singular,
      wordId: target.id,
      correct: false,
      singularTrap: true,
    });
  }

  for (const w of distractors || []) {
    if (options.length >= 4) break;
    if (!w || w.id === target.id) continue;
    const label = mcMeaningPluralGloss(w) || mcMeaningGloss(w);
    const n = normalizeMeaningAnswer(label);
    if (!n || used.has(n)) continue;
    used.add(n);
    options.push({ label, wordId: w.id, correct: false });
  }

  return shuffleCopy(options);
}

function shuffleCopy(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
