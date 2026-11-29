/**
 * WortMatch dictionary layer — beginnings of the shared lemma-entry dataset.
 *
 * One normalized entry per lemma gathers dictionary facts that used to live in
 * separate files (gloss, plural, examples, compound). Game packing / scores
 * stay in wort2-vocab.js; citation formatting stays in wort2-citation.js.
 *
 * Target shape (v1 subset of the fuller PWA dict schema):
 *   { id, pos, lemma, gloss, examples, grammar: { … } }
 *
 * Sources (assembled, not hand-duplicated yet):
 *   - seed rows from wort2-vocab (lemma, article/trait, meaning, notes, compound)
 *   - engine LEXICON + wort2-authored-plurals (plural)
 *   - wort2-definitions EXAMPLE_SENTENCES (examples)
 */

import { LEXICON, productivePluralSpec } from '../engine/nouns/index.js';
import {
  AUTHORED_PLURALS,
  AUTHORED_PLURAL_SKIP,
} from './wort2-authored-plurals.js';
import { EXAMPLE_SENTENCES } from './wort2-definitions.js';

/** Map lexicon plural.ending → sort trait (n merges into +en). */
export function pluralEndingTrait(ending) {
  if (ending === 'n' || ending === 'en') return '+en';
  if (ending === 'e') return '+e';
  if (ending === 'er') return '+er';
  if (ending === 's') return '+s';
  if (ending === '—' || ending === '-') return '—';
  return null;
}

export function pluralHasUmlaut(lemma, plural) {
  const countUmlauts = (s) => (String(s || '').match(/[äöüÄÖÜ]/g) || []).length;
  return countUmlauts(plural?.stem) > countUmlauts(lemma);
}

/**
 * Resolve plural for a lemma: engine lexicon → authored TSV → productive rule.
 * @returns {{ form: string, stem: string, ending: string, umlaut: boolean, source: string } | null}
 */
export function resolvePluralForLemma(lemma) {
  const word = String(lemma || '').trim();
  if (!word) return null;
  if (AUTHORED_PLURAL_SKIP.has(word)) return null;

  const lex = LEXICON[word];
  if (lex?.plural?.form) {
    const plural = {
      form: lex.plural.form,
      stem: lex.plural.stem || word,
      ending: lex.plural.ending,
      source: 'lexicon',
    };
    return { ...plural, umlaut: pluralHasUmlaut(word, plural) };
  }
  if (lex && lex.plural === null) return null;

  const authored = AUTHORED_PLURALS[word];
  if (authored?.form) {
    const plural = {
      form: authored.form,
      stem: authored.stem || word,
      ending: authored.ending,
      source: 'authored',
    };
    return { ...plural, umlaut: pluralHasUmlaut(word, plural) };
  }

  const prod = productivePluralSpec(word);
  if (prod?.form) {
    const plural = {
      form: prod.form,
      stem: prod.stem || word,
      ending: prod.ending,
      source: 'productive',
    };
    return { ...plural, umlaut: pluralHasUmlaut(word, plural) };
  }
  return null;
}

/** Optional Plurals-card note — only when it teaches something the ending chip doesn't. */
export function pluralNote(lemma, plural) {
  const trait = pluralEndingTrait(plural?.ending);
  if (trait === '+en' && String(lemma).endsWith('in')) {
    return 'Feminine -in doubles n → -innen';
  }
  if (trait === '—' && pluralHasUmlaut(lemma, plural)) {
    return 'Plural takes umlaut (no ending)';
  }
  return '';
}

function lemmaSlug(lemma) {
  return String(lemma)
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-');
}

function articleToGender(article) {
  if (article === 'der') return 'masculine';
  if (article === 'die') return 'feminine';
  if (article === 'das') return 'neuter';
  return null;
}

function genderSuffix(gender) {
  if (gender === 'masculine') return 'm';
  if (gender === 'feminine') return 'f';
  if (gender === 'neuter') return 'n';
  return 'x';
}

/**
 * @typedef {object} Wort2DictSeed
 * @property {string} lemma
 * @property {string} [pos]
 * @property {string} [article] der|die|das
 * @property {string} [glossEn]
 * @property {string} [note]
 * @property {string} [vocabId] WortMatch curriculum id
 * @property {{ prefix?: string, rootWord?: string, rootId?: string } | null} [compound]
 */

/**
 * Build one dictionary entry (v1 schema subset).
 * @param {Wort2DictSeed} seed
 */
export function buildDictEntry(seed) {
  const lemma = String(seed.lemma || '').trim();
  const pos = seed.pos || 'noun';
  const article = seed.article || null;
  const gender = articleToGender(article);
  const id = `${lemmaSlug(lemma)}_${genderSuffix(gender)}`;

  const examples = [];
  const ex = EXAMPLE_SENTENCES[lemma];
  if (ex?.de) {
    examples.push({ de: ex.de, en: ex.en || '' });
  }

  /** @type {Record<string, unknown>} */
  const grammar = {};

  if (pos === 'noun') {
    if (gender) grammar.gender = gender;
    if (article) grammar.article = article;

    const plural = resolvePluralForLemma(lemma);
    if (plural) {
      grammar.plural = {
        form: plural.form,
        stem: plural.stem,
        ending: plural.ending,
        umlaut: !!plural.umlaut,
      };
      grammar.pluralSource = plural.source;
    } else if (AUTHORED_PLURAL_SKIP.has(lemma) || LEXICON[lemma]?.plural === null) {
      grammar.countability = 'uncountable';
    }

    if (seed.compound?.rootWord) {
      grammar.compound = {
        prefix: seed.compound.prefix || null,
        root: seed.compound.rootWord,
        rootId: seed.compound.rootId || null,
      };
    }

    if (seed.note) grammar.note = seed.note;
  }

  return Object.freeze({
    id,
    pos,
    lemma,
    gloss: Object.freeze({
      en: seed.glossEn || LEXICON[lemma]?.gloss || '',
    }),
    examples: Object.freeze(examples.map((e) => Object.freeze(e))),
    grammar: Object.freeze(grammar),
    /** WortMatch curriculum link (not part of shared dict long-term). */
    vocabId: seed.vocabId || null,
  });
}

/**
 * Assemble the dictionary index from curriculum seeds.
 * @param {Wort2DictSeed[]} seeds
 * @returns {{
 *   entries: object[],
 *   byLemma: Map<string, object>,
 *   byId: Map<string, object>,
 * }}
 */
export function buildWort2Dictionary(seeds) {
  const byLemma = new Map();
  const byId = new Map();
  const entries = [];

  for (const seed of seeds || []) {
    const lemma = String(seed.lemma || '').trim();
    if (!lemma) continue;
    // First seed wins (gender nouns before duplicate scene rows).
    if (byLemma.has(lemma)) continue;
    const entry = buildDictEntry(seed);
    byLemma.set(lemma, entry);
    byId.set(entry.id, entry);
    entries.push(entry);
  }

  return {
    entries: Object.freeze(entries),
    byLemma,
    byId,
  };
}

/** Example sentence helper — prefers dict entry, falls back to EXAMPLE_SENTENCES. */
export function getExampleSentence(wordObj, dictionary = null) {
  if (!wordObj) return null;
  const lemma = wordObj.word || wordObj.lemma;
  if (!lemma) return null;
  if (dictionary?.byLemma?.has(lemma)) {
    const ex = dictionary.byLemma.get(lemma).examples?.[0];
    if (ex) return { de: ex.de, en: ex.en };
  }
  return EXAMPLE_SENTENCES[lemma] || null;
}
