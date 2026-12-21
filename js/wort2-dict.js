/**
 * WortMatch dictionary layer — normalized lemma entries for the PWA.
 *
 * Lexical content (gloss, examples, plurals, sisters) comes from wort2-lexicon.js.
 * Game packing / scores stay in wort2-vocab.js; citation formatting in wort2-citation.js.
 *
 * Entry shape (v1):
 *   { id, lexiconId, pos, lemma, gloss, senses, primarySenseId,
 *     sisters, homographGroupId, browseOnly, homographs, grammar: { … } }
 */

import { LEXICON, productivePluralSpec } from '../engine/nouns/index.js';
import { getLexiconEntry, resolveLexiconSurface } from './wort2-lexicon.js?v=wort2-lexicon10';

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

/** Plurals for newly added catalog nouns that the lexicon does not yet list. */
const PLANNED_NOUN_PLURALS = {
  Miete: ['Mieten', 'Miete', 'n'],
  Name: ['Namen', 'Name', 'n'],
  Adresse: ['Adressen', 'Adresse', 'n'],
  'E-Mail': ['E-Mails', 'E-Mail', 's'],
  Tochter: ['Töchter', 'Töcht', 'er'],
  Frühstück: ['Frühstücke', 'Frühstück', 'e'],
  Seife: ['Seifen', 'Seife', 'n'],
  Rock: ['Röcke', 'Röck', 'e'],
  Mütze: ['Mützen', 'Mütze', 'n'],
  Socke: ['Socken', 'Socke', 'n'],
  Stiefel: ['Stiefel', 'Stiefel', '—'],
  Nachbar: ['Nachbarn', 'Nachbar', 'n'],
  Stockwerk: ['Stockwerke', 'Stockwerk', 'e'],
  Waschmaschine: ['Waschmaschinen', 'Waschmaschine', 'n'],
  Umzug: ['Umzüge', 'Umzüg', 'e'],
  Haushalt: ['Haushalte', 'Haushalt', 'e'],
  Brücke: ['Brücken', 'Brücke', 'n'],
  Schiff: ['Schiffe', 'Schiff', 'e'],
  Ausweis: ['Ausweise', 'Ausweis', 'e'],
  Grenze: ['Grenzen', 'Grenze', 'n'],
  Kirche: ['Kirchen', 'Kirche', 'n'],
  Stadtplan: ['Stadtpläne', 'Stadtplän', 'e'],
  Parkplatz: ['Parkplätze', 'Parkplätz', 'e'],
  Motorrad: ['Motorräder', 'Motorräd', 'er'],
  Führerschein: ['Führerscheine', 'Führerschein', 'e'],
  Klasse: ['Klassen', 'Klasse', 'n'],
  Hausaufgabe: ['Hausaufgaben', 'Hausaufgabe', 'n'],
  Bibliothek: ['Bibliotheken', 'Bibliothek', 'en'],
  Firma: ['Firmen', 'Firm', 'en'],
  Beruf: ['Berufe', 'Beruf', 'e'],
  Kollege: ['Kollegen', 'Kollege', 'n'],
  Kollegin: ['Kolleginnen', 'Kollegin', 'en'],
  Termin: ['Termine', 'Termin', 'e'],
  Geburtstag: ['Geburtstage', 'Geburtstag', 'e'],
  Feiertag: ['Feiertage', 'Feiertag', 'e'],
  Student: ['Studenten', 'Student', 'en'],
  Studentin: ['Studentinnen', 'Studentin', 'en'],
  Studium: ['Studien', 'Studi', 'en'],
  Oma: ['Omas', 'Oma', 's'],
  Opa: ['Opas', 'Opa', 's'],
  Onkel: ['Onkel', 'Onkel', '—'],
  Tante: ['Tanten', 'Tante', 'n'],
  Mittagessen: ['Mittagessen', 'Mittagessen', '—'],
  Abendessen: ['Abendessen', 'Abendessen', '—'],
  Orange: ['Orangen', 'Orange', 'n'],
  Zitrone: ['Zitronen', 'Zitrone', 'n'],
  Nudel: ['Nudeln', 'Nudel', 'n'],
  Schinken: ['Schinken', 'Schinken', '—'],
  Arm: ['Arme', 'Arm', 'e'],
  Bein: ['Beine', 'Bein', 'e'],
  Rücken: ['Rücken', 'Rücken', '—'],
  Bauch: ['Bäuche', 'Bäuch', 'e'],
  Hals: ['Hälse', 'Häls', 'e'],
  Haar: ['Haare', 'Haar', 'e'],
  Gesicht: ['Gesichter', 'Gesicht', 'er'],
  Nase: ['Nasen', 'Nase', 'n'],
  Pferd: ['Pferde', 'Pferd', 'e'],
  Vogel: ['Vögel', 'Vögel', '—'],
  Fluss: ['Flüsse', 'Flüss', 'e'],
  Strand: ['Strände', 'Stränd', 'e'],
  Insel: ['Inseln', 'Insel', 'n'],
  Nachbarin: ['Nachbarinnen', 'Nachbarin', 'en'],
  Morgen: ['Morgen', 'Morgen', '—'],
  Pullover: ['Pullover', 'Pullover', '—'],
  Euro: ['Euro', 'Euro', '—'],
  Cent: ['Cent', 'Cent', '—'],
};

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
  const planned = PLANNED_NOUN_PLURALS[word];
  if (planned) {
    const plural = {
      form: planned[0],
      stem: planned[1],
      ending: planned[2],
      source: 'planned',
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
 * @property {Array<{ de: string, en?: string }>} [examples] authored when lexicon has none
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
  const exSource = form?.examples?.length
    ? form.examples
    : lex?.examples?.length
      ? lex.examples
      : seed.examples;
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

  const senses = Object.freeze(
    (lex?.senses || []).map((s) =>
      Object.freeze({
        id: s.id,
        en: s.en,
        examples: Object.freeze(
          (s.examples || []).map((x) => Object.freeze({ de: x.de, en: x.en || '' })),
        ),
      }),
    ),
  );

  const homographs = Object.freeze(
    (lex?.homographs || [])
      .map((hid) => getLexiconEntry(hid))
      .filter(Boolean)
      .map((h) =>
        Object.freeze({
          id: h.id,
          lemma: h.lemma,
          article: h.article || null,
          gloss: Object.freeze({ en: h.gloss?.en || '' }),
          browseOnly: !!h.browseOnly,
          plural: h.plural?.form
            ? Object.freeze({ form: h.plural.form })
            : null,
        }),
      ),
  );

  // Prefer lexicon's stable id when present (homograph-safe).
  const dictId = lex?.id || id;

  return Object.freeze({
    id: dictId,
    lexiconId: lex?.id || null,
    pos,
    lemma,
    gloss: Object.freeze({ en: glossEn }),
    senses,
    primarySenseId: lex?.primarySenseId || senses[0]?.id || null,
    examples: Object.freeze(examples.map((e) => Object.freeze(e))),
    sisters: Object.freeze([...(lex?.sisters || [])]),
    sisterClusterIds: Object.freeze([...(lex?.sisterClusterIds || [])]),
    homographGroupId: lex?.homographGroupId || null,
    browseOnly: !!lex?.browseOnly,
    homographs,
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

/**
 * Ordered browse pages for the dictionary popup (senses, then homographs).
 * Primary sense first. Single-gloss entries yield one page.
 *
 * @param {object|null|undefined} dictEntry from DICTIONARY.byLemma / byId
 * @returns {ReadonlyArray<{
 *   id: string,
 *   kind: 'sense'|'homograph',
 *   gloss: string,
 *   examples: ReadonlyArray<{de: string, en: string}>,
 *   article: string|null,
 *   pluralForm: string|null,
 *   pluralEnding: string|null,
 *   hasUmlaut: boolean,
 *   browseOnly: boolean,
 *   primary: boolean,
 * }>}
 */
export function buildDictionaryReadings(dictEntry) {
  if (!dictEntry) return Object.freeze([]);

  const article = dictEntry.grammar?.article || null;
  const pluralForm = dictEntry.grammar?.plural?.form || null;
  const pluralEnding = dictEntry.grammar?.plural?.ending || null;
  const hasUmlaut = !!dictEntry.grammar?.plural?.umlaut;
  const entryExamples = freezeExamples(dictEntry.examples);
  const pages = [];

  const senses = Array.isArray(dictEntry.senses) ? dictEntry.senses : [];
  const primaryId = dictEntry.primarySenseId || senses[0]?.id || null;

  if (senses.length) {
    const ordered = [...senses].sort((a, b) => {
      if (a.id === primaryId) return -1;
      if (b.id === primaryId) return 1;
      return 0;
    });
    for (const sense of ordered) {
      const gloss = String(sense?.en || '').trim();
      if (!gloss) continue;
      const senseEx = freezeExamples(sense.examples);
      const isPrimary = sense.id === primaryId;
      pages.push(
        Object.freeze({
          id: `sense:${sense.id}`,
          kind: 'sense',
          gloss,
          // Only the primary page may reuse entry-level examples; secondary
          // senses without authored examples stay empty (hide example UI).
          examples: senseEx.length
            ? senseEx
            : isPrimary
              ? entryExamples
              : Object.freeze([]),
          article,
          pluralForm,
          pluralEnding,
          hasUmlaut,
          browseOnly: !!dictEntry.browseOnly,
          primary: isPrimary,
        }),
      );
    }
  } else {
    const gloss = String(dictEntry.gloss?.en || '').trim();
    if (gloss) {
      pages.push(
        Object.freeze({
          id: `sense:${primaryId || 'primary'}`,
          kind: 'sense',
          gloss,
          examples: entryExamples,
          article,
          pluralForm,
          pluralEnding,
          hasUmlaut,
          browseOnly: !!dictEntry.browseOnly,
          primary: true,
        }),
      );
    }
  }

  for (const h of dictEntry.homographs || []) {
    if (!h) continue;
    const lex = getLexiconEntry(h.id) || null;
    const gloss = String(h.gloss?.en || lex?.gloss?.en || '').trim();
    if (!gloss) continue;
    const pl = lex?.plural?.form
      ? lex.plural
      : h.plural?.form
        ? { form: h.plural.form, stem: '', ending: null }
        : null;
    const hExamples = freezeExamples(lex?.examples);
    pages.push(
      Object.freeze({
        id: `homograph:${h.id}`,
        kind: 'homograph',
        gloss,
        examples: hExamples.length ? hExamples : Object.freeze([]),
        article: h.article || lex?.article || null,
        pluralForm: pl?.form || null,
        pluralEnding: pl?.ending || null,
        hasUmlaut: pl ? pluralHasUmlaut(h.lemma || dictEntry.lemma, pl) : false,
        browseOnly: !!h.browseOnly,
        primary: false,
      }),
    );
  }

  return Object.freeze(pages);
}

function freezeExamples(examples) {
  if (!Array.isArray(examples) || !examples.length) return Object.freeze([]);
  return Object.freeze(
    examples
      .filter((x) => x?.de)
      .map((x) => Object.freeze({ de: x.de, en: x.en || '' })),
  );
}

/** Example sentence helper — prefers dict entry, falls back to lexicon / vocab. */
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
    getLexiconEntry(lemma)?.examples?.[0] ||
    wordObj.examples?.[0];
  return ex ? { de: ex.de, en: ex.en || '' } : null;
}
