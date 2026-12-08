/**
 * WortMatch dictionary layer — normalized lemma entries for the PWA.
 *
 * Lexical content (gloss, examples, plurals, sisters) comes from wort2-lexicon.js.
 * Game packing / scores stay in wort2-vocab.js; citation formatting in wort2-citation.js.
 *
 * Entry shape (v1):
 *   { id, pos, lemma, gloss, examples, sisters, grammar: { … } }
 */

import { LEXICON, productivePluralSpec } from '../engine/nouns/index.js';
import { getLexiconEntry, resolveLexiconSurface } from './wort2-lexicon.js';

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
 * Resolve plural for a lemma: wort2-lexicon → engine LEXICON → productive rule.
 * @returns {{ form: string, stem: string, ending: string, umlaut: boolean, source: string } | null}
 */
export function resolvePluralForLemma(lemma) {
  const word = String(lemma || '').trim();
  if (!word) return null;

  const surface = resolveLexiconSurface(word);
  const formPlural = surface?.form?.plural;
  const lexEntry = surface?.entry || getLexiconEntry(word);
  const lexPlural = formPlural ?? lexEntry?.plural;

  if (lexPlural === 'skip') return null;
  if (lexPlural && typeof lexPlural === 'object' && lexPlural.form) {
    const plural = {
      form: lexPlural.form,
      stem: lexPlural.stem || word,
      ending: lexPlural.ending,
      source: 'lexicon',
    };
    return { ...plural, umlaut: pluralHasUmlaut(word, plural) };
  }

  const lex = LEXICON[word];
  if (lex?.plural?.form) {
    const plural = {
      form: lex.plural.form,
      stem: lex.plural.stem || word,
      ending: lex.plural.ending,
      source: 'engine',
    };
    return { ...plural, umlaut: pluralHasUmlaut(word, plural) };
  }
  if (lex && lex.plural === null) return null;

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
  const surface = resolveLexiconSurface(lemma);
  const lex = surface?.entry || getLexiconEntry(lemma);
  const form = surface?.form || null;
  const pos = seed.pos || lex?.pos || 'noun';
  const article =
    seed.article ||
    form?.article ||
    lex?.article ||
    null;
  const gender = articleToGender(article);
  const id = `${lemmaSlug(lemma)}_${genderSuffix(gender)}`;

  const examples = [];
  const exSource = form?.examples?.length ? form.examples : lex?.examples;
  if (exSource?.length) {
    for (const ex of exSource) {
      if (ex?.de) examples.push({ de: ex.de, en: ex.en || '' });
    }
  }

  /** @type {Record<string, unknown>} */
  const grammar = {};

  if (pos === 'noun') {
    if (gender) grammar.gender = gender;
    if (article) grammar.article = article;
    if (lex?.forms) {
      grammar.forms = {
        masculine: lex.forms.masculine?.form || null,
        feminine: lex.forms.feminine?.form || null,
      };
    }

    const plural = resolvePluralForLemma(lemma);
    if (plural) {
      grammar.plural = {
        form: plural.form,
        stem: plural.stem,
        ending: plural.ending,
        umlaut: !!plural.umlaut,
      };
      grammar.pluralSource = plural.source;
    } else if (
      form?.plural === 'skip' ||
      lex?.plural === 'skip' ||
      LEXICON[lemma]?.plural === null
    ) {
      grammar.countability = 'uncountable';
    }

    if (seed.compound?.rootWord) {
      grammar.compound = {
        prefix: seed.compound.prefix || null,
        root: seed.compound.rootWord,
        rootId: seed.compound.rootId || null,
      };
    }

    const note = seed.note || lex?.note;
    if (note) grammar.note = note;
  }

  const glossEn =
    (lex?.gloss?.en && String(lex.gloss.en).trim()) ||
    seed.glossEn ||
    LEXICON[lemma]?.gloss ||
    '';

  return Object.freeze({
    id,
    pos,
    lemma,
    gloss: Object.freeze({ en: glossEn }),
    examples: Object.freeze(examples.map((e) => Object.freeze(e))),
    sisters: Object.freeze([...(lex?.sisters || [])]),
    sisterClusterIds: Object.freeze([...(lex?.sisterClusterIds || [])]),
    lexiconLemma: lex?.lemma || lemma,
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

/** Example sentence helper — prefers dict entry, falls back to lexicon. */
export function getExampleSentence(wordObj, dictionary = null) {
  if (!wordObj) return null;
  const lemma = wordObj.word || wordObj.lemma;
  if (!lemma) return null;
  if (dictionary?.byLemma?.has(lemma)) {
    const ex = dictionary.byLemma.get(lemma).examples?.[0];
    if (ex) return { de: ex.de, en: ex.en };
  }
  const surface = resolveLexiconSurface(lemma);
  const ex =
    surface?.form?.examples?.[0] ||
    surface?.entry?.examples?.[0] ||
    getLexiconEntry(lemma)?.examples?.[0];
  return ex ? { de: ex.de, en: ex.en } : null;
}
