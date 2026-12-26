/**
 * WortMatch vocab corpus + pack/compound enrichment.
 * Lexical gloss / plural / examples / sisters live in wort2-lexicon.js
 * (assembled for the PWA via wort2-dict.js).
 */
import {
  buildWort2Dictionary,
  pluralEndingTrait,
  pluralHasUmlaut,
  pluralNote,
  resolvePluralForLemma,
} from './wort2-dict.js';
import {
  COMPOUND_BASE_ENTRIES,
  COMPOUND_BASE_THEME_PACKS,
} from './wort2-compound-bases.js';
import { DATASET_COMPOUND_BREAKDOWNS } from './wort2-dataset-builds.js';
import {
  getLexiconEntry,
  getLexiconHomographs,
  resolveLexiconSurface,
} from './wort2-lexicon.js?v=wort2-lexicon10';
import { PLANNED_VOCAB_ADDITIONS } from './wort2-pack-catalog.js';
import { applyPlannedPacks } from './wort2-packs.js';

export { pluralEndingTrait, resolvePluralForLemma };
export { COMPOUND_BASE_ENTRIES, COMPOUND_BASE_THEME_PACKS };

/** Prefer drill-primary lexicon entry (never browseOnly for pack rows). */
function lexiconForVocabRow(w) {
  const article = ['der', 'die', 'das'].includes(w.trait) ? w.trait : null;
  const surface = resolveLexiconSurface(w.word, article ? { article } : {});
  let lex = surface?.entry || getLexiconEntry(w.word);
  if (lex?.browseOnly) {
    const primary =
      getLexiconHomographs(lex.lemma).find((e) => !e.browseOnly) ||
      getLexiconEntry(lex.lemma);
    if (primary && !primary.browseOnly) lex = primary;
  }
  return { lex, surface };
}

/** Overlay canonical lexicon gloss (and article when missing) onto vocab rows. */
function applyLexiconToVocabRow(w) {
  if (!w?.word) return w;
  const { lex, surface } = lexiconForVocabRow(w);
  if (!lex) return w;
  // Never deal browse-only homographs into Sort / Plurals / Meaning.
  if (lex.browseOnly) {
    w.browseOnly = true;
    return w;
  }
  const gloss = lex.gloss?.en != null ? String(lex.gloss.en).trim() : '';
  if (gloss) w.meaning = gloss;
  // Optional curated English plural for plural→EN Meaning cards.
  // gloss.enPlural: string override | false to skip | omitted → heuristic.
  if (lex.gloss && Object.prototype.hasOwnProperty.call(lex.gloss, 'enPlural')) {
    const ep = lex.gloss.enPlural;
    w.meaningPlural = ep === false || ep == null ? false : String(ep).trim() || false;
  }
  const article = surface?.form?.article || lex.article;
  if (
    (w.pos === 'noun' || (!w.pos && w.domain === 'nouns')) &&
    article &&
    !['der', 'die', 'das'].includes(w.trait)
  ) {
    w.trait = article;
  }
  if (lex.pos && !w.pos) w.pos = lex.pos;
  if (lex.note && !w.note) w.note = lex.note;
  if (lex.lemma) w.lexiconLemma = lex.lemma;
  if (lex.id) w.lexiconId = lex.id;
  w.browseOnly = false;
  return w;
}

/** Authored breakdowns win over dataset-derived Builds hints. */
function mergedCompoundBreakdowns() {
  return { ...DATASET_COMPOUND_BREAKDOWNS, ...COMPOUND_BREAKDOWNS };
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

export const VOCAB_CORE = [
  // --- NOUN GENDER: FEMININE (die) ---
  { id: 'vocab.nouns.zeitung', domain: 'nouns', pos: 'noun', word: 'Zeitung', trait: 'die', note: '-ung suffix → feminine', initialScore: 0 },
  { id: 'vocab.nouns.wohnung', domain: 'nouns', pos: 'noun', word: 'Wohnung', trait: 'die', note: '-ung suffix → feminine', initialScore: 3 },
  { id: 'vocab.nouns.rechnung', domain: 'nouns', pos: 'noun', word: 'Rechnung', trait: 'die', note: '-ung suffix → feminine', initialScore: 6 },
  { id: 'vocab.nouns.meinung', domain: 'nouns', pos: 'noun', word: 'Meinung', trait: 'die', note: '-ung suffix → feminine', initialScore: 0 },
  { id: 'vocab.nouns.pruefung', domain: 'nouns', pos: 'noun', word: 'Prüfung', trait: 'die', note: '-ung suffix → feminine', initialScore: 3 },
  { id: 'vocab.nouns.gesundheit', domain: 'nouns', pos: 'noun', word: 'Gesundheit', trait: 'die', note: '-heit suffix → feminine', initialScore: 6 },
  { id: 'vocab.nouns.freundlichkeit', domain: 'nouns', pos: 'noun', word: 'Freundlichkeit', trait: 'die', note: '-keit suffix → feminine', initialScore: 0 },
  { id: 'vocab.nouns.mannschaft', domain: 'nouns', pos: 'noun', word: 'Mannschaft', trait: 'die', note: '-schaft suffix → feminine', initialScore: 3 },
  { id: 'vocab.nouns.tradition', domain: 'nouns', pos: 'noun', word: 'Tradition', trait: 'die', note: '-ion suffix → feminine', initialScore: 6 },
  { id: 'vocab.nouns.sonnenblume', domain: 'nouns', pos: 'noun', word: 'Sonnenblume', trait: 'die', note: 'Plants/flowers → feminine', initialScore: 3 },
  { id: 'vocab.nouns.aktion', domain: 'nouns', pos: 'noun', word: 'Aktion', trait: 'die', note: '-ion suffix → feminine', initialScore: 0 },
  { id: 'vocab.nouns.bedeutung', domain: 'nouns', pos: 'noun', word: 'Bedeutung', trait: 'die', note: '-ung suffix → feminine', initialScore: 3 },
  { id: 'vocab.nouns.bewegung', domain: 'nouns', pos: 'noun', word: 'Bewegung', trait: 'die', note: '-ung suffix → feminine', initialScore: 0 },
  { id: 'vocab.nouns.botschaft', domain: 'nouns', pos: 'noun', word: 'Botschaft', trait: 'die', note: '-schaft suffix → feminine', initialScore: 3 },
  { id: 'vocab.nouns.diskussion', domain: 'nouns', pos: 'noun', word: 'Diskussion', trait: 'die', note: '-ion suffix → feminine', initialScore: 6 },
  { id: 'vocab.nouns.ehrlichkeit', domain: 'nouns', pos: 'noun', word: 'Ehrlichkeit', trait: 'die', note: '-keit suffix → feminine', initialScore: 0 },
  { id: 'vocab.nouns.einheit', domain: 'nouns', pos: 'noun', word: 'Einheit', trait: 'die', note: '-heit suffix → feminine', initialScore: 3 },
  { id: 'vocab.nouns.einladung', domain: 'nouns', pos: 'noun', word: 'Einladung', trait: 'die', note: '-ung suffix → feminine', initialScore: 6 },
  { id: 'vocab.nouns.erfahrung', domain: 'nouns', pos: 'noun', word: 'Erfahrung', trait: 'die', note: '-ung suffix → feminine', initialScore: 0 },
  { id: 'vocab.nouns.erzaehlung', domain: 'nouns', pos: 'noun', word: 'Erzählung', trait: 'die', note: '-ung suffix → feminine', initialScore: 3 },
  { id: 'vocab.nouns.faehigkeit', domain: 'nouns', pos: 'noun', word: 'Fähigkeit', trait: 'die', note: '-keit suffix → feminine', initialScore: 0 },
  { id: 'vocab.nouns.freiheit', domain: 'nouns', pos: 'noun', word: 'Freiheit', trait: 'die', note: '-heit suffix → feminine', initialScore: 6 },
  { id: 'vocab.nouns.freundschaft', domain: 'nouns', pos: 'noun', word: 'Freundschaft', trait: 'die', note: '-schaft suffix → feminine', initialScore: 3 },
  { id: 'vocab.nouns.geschwindigkeit', domain: 'nouns', pos: 'noun', word: 'Geschwindigkeit', trait: 'die', note: '-keit suffix → feminine', initialScore: 0 },
  { id: 'vocab.nouns.gesellschaft', domain: 'nouns', pos: 'noun', word: 'Gesellschaft', trait: 'die', note: '-schaft suffix → feminine', initialScore: 3 },
  { id: 'vocab.nouns.hoffnung', domain: 'nouns', pos: 'noun', word: 'Hoffnung', trait: 'die', note: '-ung suffix → feminine', initialScore: 6 },
  { id: 'vocab.nouns.information', domain: 'nouns', pos: 'noun', word: 'Information', trait: 'die', note: '-ion suffix → feminine', initialScore: 6 },
  { id: 'vocab.nouns.klarheit', domain: 'nouns', pos: 'noun', word: 'Klarheit', trait: 'die', note: '-heit suffix → feminine', initialScore: 0 },
  { id: 'vocab.nouns.krankheit', domain: 'nouns', pos: 'noun', word: 'Krankheit', trait: 'die', note: '-heit suffix → feminine', initialScore: 3 },
  { id: 'vocab.nouns.landschaft', domain: 'nouns', pos: 'noun', word: 'Landschaft', trait: 'die', note: '-schaft suffix → feminine', initialScore: 3 },
  { id: 'vocab.nouns.loesung', domain: 'nouns', pos: 'noun', word: 'Lösung', trait: 'die', note: '-ung suffix → feminine', initialScore: 6 },
  { id: 'vocab.nouns.million', domain: 'nouns', pos: 'noun', word: 'Million', trait: 'die', note: '-ion suffix → feminine', initialScore: 6 },
  { id: 'vocab.nouns.moeglichkeit', domain: 'nouns', pos: 'noun', word: 'Möglichkeit', trait: 'die', note: '-keit suffix → feminine', initialScore: 0 },
  { id: 'vocab.nouns.nation', domain: 'nouns', pos: 'noun', word: 'Nation', trait: 'die', note: '-ion suffix → feminine', initialScore: 3 },
  { id: 'vocab.nouns.partnerschaft', domain: 'nouns', pos: 'noun', word: 'Partnerschaft', trait: 'die', note: '-schaft suffix → feminine', initialScore: 0 },
  { id: 'vocab.nouns.region', domain: 'nouns', pos: 'noun', word: 'Region', trait: 'die', note: '-ion suffix → feminine', initialScore: 3 },
  { id: 'vocab.nouns.richtung', domain: 'nouns', pos: 'noun', word: 'Richtung', trait: 'die', note: '-ung suffix → feminine', initialScore: 3 },
  { id: 'vocab.nouns.schoenheit', domain: 'nouns', pos: 'noun', word: 'Schönheit', trait: 'die', note: '-heit suffix → feminine', initialScore: 0 },
  { id: 'vocab.nouns.schwierigkeit', domain: 'nouns', pos: 'noun', word: 'Schwierigkeit', trait: 'die', note: '-keit suffix → feminine', initialScore: 0 },
  { id: 'vocab.nouns.sicherheit', domain: 'nouns', pos: 'noun', word: 'Sicherheit', trait: 'die', note: '-heit suffix → feminine', initialScore: 3 },
  { id: 'vocab.nouns.situation', domain: 'nouns', pos: 'noun', word: 'Situation', trait: 'die', note: '-ion suffix → feminine', initialScore: 6 },
  { id: 'vocab.nouns.station', domain: 'nouns', pos: 'noun', word: 'Station', trait: 'die', note: '-ion suffix → feminine', initialScore: 3 },
  { id: 'vocab.nouns.uebung', domain: 'nouns', pos: 'noun', word: 'Übung', trait: 'die', note: '-ung suffix → feminine', initialScore: 6 },
  { id: 'vocab.nouns.wahrheit', domain: 'nouns', pos: 'noun', word: 'Wahrheit', trait: 'die', note: '-heit suffix → feminine', initialScore: 3 },
  { id: 'vocab.nouns.wirklichkeit', domain: 'nouns', pos: 'noun', word: 'Wirklichkeit', trait: 'die', note: '-keit suffix → feminine', initialScore: 0 },
  { id: 'vocab.nouns.wirtschaft', domain: 'nouns', pos: 'noun', word: 'Wirtschaft', trait: 'die', note: '-schaft suffix → feminine', initialScore: 3 },
  { id: 'vocab.nouns.wissenschaft', domain: 'nouns', pos: 'noun', word: 'Wissenschaft', trait: 'die', note: '-schaft suffix → feminine', initialScore: 0 },
  { id: 'vocab.nouns.lilie', domain: 'nouns', pos: 'noun', word: 'Lilie', trait: 'die', note: 'Flowers → feminine', initialScore: 0 },
  { id: 'vocab.nouns.narzisse', domain: 'nouns', pos: 'noun', word: 'Narzisse', trait: 'die', note: 'Flowers → feminine', initialScore: 0 },
  { id: 'vocab.nouns.nelke', domain: 'nouns', pos: 'noun', word: 'Nelke', trait: 'die', note: 'Flowers → feminine', initialScore: 3 },
  { id: 'vocab.nouns.orchidee', domain: 'nouns', pos: 'noun', word: 'Orchidee', trait: 'die', note: 'Flowers → feminine', initialScore: 0 },
  { id: 'vocab.nouns.rose', domain: 'nouns', pos: 'noun', word: 'Rose', trait: 'die', note: 'Flowers → feminine', initialScore: 6 },
  { id: 'vocab.nouns.tulpe', domain: 'nouns', pos: 'noun', word: 'Tulpe', trait: 'die', note: 'Flowers → feminine', initialScore: 3 },

  // --- NOUN GENDER: MASCULINE (der) ---
  { id: 'vocab.nouns.lehrer', domain: 'nouns', pos: 'noun', word: 'Lehrer', trait: 'der', note: '-er agent suffix → masculine', initialScore: 0 },
  { id: 'vocab.nouns.lehrerin', domain: 'nouns', pos: 'noun', word: 'Lehrerin', trait: 'die', note: '-in feminine agent → feminine', initialScore: 0 },
  { id: 'vocab.nouns.schuelerin', domain: 'nouns', pos: 'noun', word: 'Schülerin', trait: 'die', note: '-in feminine agent → feminine', initialScore: 0 },
  { id: 'vocab.nouns.aerztin', domain: 'nouns', pos: 'noun', word: 'Ärztin', trait: 'die', note: '-in feminine agent → feminine', initialScore: 0 },
  { id: 'vocab.nouns.koechin', domain: 'nouns', pos: 'noun', word: 'Köchin', trait: 'die', note: '-in feminine agent → feminine', initialScore: 0 },
  { id: 'vocab.nouns.mann', domain: 'nouns', pos: 'noun', word: 'Mann', trait: 'der', note: 'People → masculine', initialScore: 6 },
  { id: 'vocab.nouns.frau', domain: 'nouns', pos: 'noun', word: 'Frau', trait: 'die', note: 'People → feminine', initialScore: 6 },
  { id: 'vocab.nouns.kind', domain: 'nouns', pos: 'noun', word: 'Kind', trait: 'das', note: 'Young people / -kind → neuter', initialScore: 6 },
  { id: 'vocab.nouns.junge', domain: 'nouns', pos: 'noun', word: 'Junge', trait: 'der', note: 'People → masculine', initialScore: 3 },
  { id: 'vocab.nouns.freund', domain: 'nouns', pos: 'noun', word: 'Freund', trait: 'der', note: 'People → masculine', initialScore: 3 },
  { id: 'vocab.nouns.freundin', domain: 'nouns', pos: 'noun', word: 'Freundin', trait: 'die', note: '-in feminine agent → feminine', initialScore: 3 },
  { id: 'vocab.nouns.tourist', domain: 'nouns', pos: 'noun', word: 'Tourist', trait: 'der', note: '-ist suffix → masculine', initialScore: 0 },
  { id: 'vocab.nouns.touristin', domain: 'nouns', pos: 'noun', word: 'Touristin', trait: 'die', note: '-in feminine agent → feminine', initialScore: 0 },
  { id: 'vocab.nouns.polizist', domain: 'nouns', pos: 'noun', word: 'Polizist', trait: 'der', note: '-ist suffix → masculine', initialScore: 0 },
  { id: 'vocab.nouns.polizistin', domain: 'nouns', pos: 'noun', word: 'Polizistin', trait: 'die', note: '-in feminine agent → feminine', initialScore: 0 },

  { id: 'vocab.nouns.fahrer', domain: 'nouns', pos: 'noun', word: 'Fahrer', trait: 'der', note: '-er agent suffix → masculine', initialScore: 3 },
  { id: 'vocab.nouns.baecker', domain: 'nouns', pos: 'noun', word: 'Bäcker', trait: 'der', note: '-er agent suffix → masculine', initialScore: 6 },
  { id: 'vocab.nouns.schmetterling', domain: 'nouns', pos: 'noun', word: 'Schmetterling', trait: 'der', note: '-ling suffix → masculine', initialScore: 0 },
  { id: 'vocab.nouns.zwilling', domain: 'nouns', pos: 'noun', word: 'Zwilling', trait: 'der', note: '-ling suffix → masculine', initialScore: 3 },
  { id: 'vocab.nouns.montag', domain: 'nouns', pos: 'noun', word: 'Montag', trait: 'der', note: 'Days of week → masculine', initialScore: 6 },
  { id: 'vocab.nouns.sturm', domain: 'nouns', pos: 'noun', word: 'Sturm', trait: 'der', note: 'Weather phenomena → masculine', initialScore: 3 },
  { id: 'vocab.nouns.kellner', domain: 'nouns', pos: 'noun', word: 'Kellner', trait: 'der', note: '-er agent suffix → masculine', initialScore: 6 },
  { id: 'vocab.nouns.arbeiter', domain: 'nouns', pos: 'noun', word: 'Arbeiter', trait: 'der', note: '-er agent suffix → masculine', initialScore: 3 },
  { id: 'vocab.nouns.dezember', domain: 'nouns', pos: 'noun', word: 'Dezember', trait: 'der', note: 'Months → masculine', initialScore: 6 },
  { id: 'vocab.nouns.donner', domain: 'nouns', pos: 'noun', word: 'Donner', trait: 'der', note: 'Weather phenomena → masculine', initialScore: 0 },
  { id: 'vocab.nouns.fluechtling', domain: 'nouns', pos: 'noun', word: 'Flüchtling', trait: 'der', note: '-ling suffix → masculine', initialScore: 0 },
  { id: 'vocab.nouns.fruehling', domain: 'nouns', pos: 'noun', word: 'Frühling', trait: 'der', note: 'Seasons & -ling → masculine', initialScore: 3 },
  { id: 'vocab.nouns.gaertner', domain: 'nouns', pos: 'noun', word: 'Gärtner', trait: 'der', note: '-er agent suffix → masculine', initialScore: 3 },
  { id: 'vocab.nouns.journalismus', domain: 'nouns', pos: 'noun', word: 'Journalismus', trait: 'der', note: '-ismus suffix → masculine', initialScore: 0 },
  { id: 'vocab.nouns.kapitalismus', domain: 'nouns', pos: 'noun', word: 'Kapitalismus', trait: 'der', note: '-ismus suffix → masculine', initialScore: 0 },
  { id: 'vocab.nouns.lehrling', domain: 'nouns', pos: 'noun', word: 'Lehrling', trait: 'der', note: '-ling suffix → masculine', initialScore: 3 },
  { id: 'vocab.nouns.liebling', domain: 'nouns', pos: 'noun', word: 'Liebling', trait: 'der', note: '-ling suffix → masculine', initialScore: 3 },
  { id: 'vocab.nouns.november', domain: 'nouns', pos: 'noun', word: 'November', trait: 'der', note: 'Months → masculine', initialScore: 6 },
  { id: 'vocab.nouns.oktober', domain: 'nouns', pos: 'noun', word: 'Oktober', trait: 'der', note: 'Months → masculine', initialScore: 6 },
  { id: 'vocab.nouns.optimismus', domain: 'nouns', pos: 'noun', word: 'Optimismus', trait: 'der', note: '-ismus suffix → masculine', initialScore: 0 },
  { id: 'vocab.nouns.partner', domain: 'nouns', pos: 'noun', word: 'Partner', trait: 'der', note: '-er suffix → masculine', initialScore: 6 },
  { id: 'vocab.nouns.rentner', domain: 'nouns', pos: 'noun', word: 'Rentner', trait: 'der', note: '-er agent suffix → masculine', initialScore: 3 },
  { id: 'vocab.nouns.schueler', domain: 'nouns', pos: 'noun', word: 'Schüler', trait: 'der', note: '-er agent suffix → masculine', initialScore: 6 },
  { id: 'vocab.nouns.september', domain: 'nouns', pos: 'noun', word: 'September', trait: 'der', note: 'Months → masculine', initialScore: 6 },
  { id: 'vocab.nouns.sommer', domain: 'nouns', pos: 'noun', word: 'Sommer', trait: 'der', note: 'Seasons → masculine', initialScore: 6 },
  { id: 'vocab.nouns.tourismus', domain: 'nouns', pos: 'noun', word: 'Tourismus', trait: 'der', note: '-ismus suffix → masculine', initialScore: 3 },
  { id: 'vocab.nouns.verkaeufer', domain: 'nouns', pos: 'noun', word: 'Verkäufer', trait: 'der', note: '-er agent suffix → masculine', initialScore: 3 },
  { id: 'vocab.nouns.winter', domain: 'nouns', pos: 'noun', word: 'Winter', trait: 'der', note: 'Seasons → masculine', initialScore: 6 },
  { id: 'vocab.nouns.april', domain: 'nouns', pos: 'noun', word: 'April', trait: 'der', note: 'Months → masculine', initialScore: 6 },
  { id: 'vocab.nouns.arzt', domain: 'nouns', pos: 'noun', word: 'Arzt', trait: 'der', note: 'Male professions → masculine', initialScore: 6 },
  { id: 'vocab.nouns.august', domain: 'nouns', pos: 'noun', word: 'August', trait: 'der', note: 'Months → masculine', initialScore: 6 },
  { id: 'vocab.nouns.dienstag', domain: 'nouns', pos: 'noun', word: 'Dienstag', trait: 'der', note: 'Days of week → masculine', initialScore: 6 },
  { id: 'vocab.nouns.donnerstag', domain: 'nouns', pos: 'noun', word: 'Donnerstag', trait: 'der', note: 'Days of week → masculine', initialScore: 3 },
  { id: 'vocab.nouns.februar', domain: 'nouns', pos: 'noun', word: 'Februar', trait: 'der', note: 'Months → masculine', initialScore: 6 },
  { id: 'vocab.nouns.freitag', domain: 'nouns', pos: 'noun', word: 'Freitag', trait: 'der', note: 'Days of week → masculine', initialScore: 6 },
  { id: 'vocab.nouns.frost', domain: 'nouns', pos: 'noun', word: 'Frost', trait: 'der', note: 'Weather phenomena → masculine', initialScore: 0 },
  { id: 'vocab.nouns.hagel', domain: 'nouns', pos: 'noun', word: 'Hagel', trait: 'der', note: 'Weather phenomena → masculine', initialScore: 0 },
  { id: 'vocab.nouns.herbst', domain: 'nouns', pos: 'noun', word: 'Herbst', trait: 'der', note: 'Seasons → masculine', initialScore: 3 },
  { id: 'vocab.nouns.januar', domain: 'nouns', pos: 'noun', word: 'Januar', trait: 'der', note: 'Months → masculine', initialScore: 6 },
  { id: 'vocab.nouns.juli', domain: 'nouns', pos: 'noun', word: 'Juli', trait: 'der', note: 'Months → masculine', initialScore: 6 },
  { id: 'vocab.nouns.juni', domain: 'nouns', pos: 'noun', word: 'Juni', trait: 'der', note: 'Months → masculine', initialScore: 6 },
  { id: 'vocab.nouns.koch', domain: 'nouns', pos: 'noun', word: 'Koch', trait: 'der', note: 'Male professions → masculine', initialScore: 3 },
  { id: 'vocab.nouns.mai', domain: 'nouns', pos: 'noun', word: 'Mai', trait: 'der', note: 'Months → masculine', initialScore: 6 },
  { id: 'vocab.nouns.maerz', domain: 'nouns', pos: 'noun', word: 'März', trait: 'der', note: 'Months → masculine', initialScore: 3 },
  { id: 'vocab.nouns.mittwoch', domain: 'nouns', pos: 'noun', word: 'Mittwoch', trait: 'der', note: 'Days of week → masculine', initialScore: 3 },
  { id: 'vocab.nouns.nebel', domain: 'nouns', pos: 'noun', word: 'Nebel', trait: 'der', note: 'Weather phenomena → masculine', initialScore: 0 },
  { id: 'vocab.nouns.norden', domain: 'nouns', pos: 'noun', word: 'Norden', trait: 'der', note: 'Compass directions → masculine', initialScore: 3 },
  { id: 'vocab.nouns.osten', domain: 'nouns', pos: 'noun', word: 'Osten', trait: 'der', note: 'Compass directions → masculine', initialScore: 3 },
  { id: 'vocab.nouns.regen', domain: 'nouns', pos: 'noun', word: 'Regen', trait: 'der', note: 'Weather phenomena → masculine', initialScore: 6 },
  { id: 'vocab.nouns.samstag', domain: 'nouns', pos: 'noun', word: 'Samstag', trait: 'der', note: 'Days of week → masculine', initialScore: 6 },
  { id: 'vocab.nouns.schnee', domain: 'nouns', pos: 'noun', word: 'Schnee', trait: 'der', note: 'Weather phenomena → masculine', initialScore: 6 },
  { id: 'vocab.nouns.sonntag', domain: 'nouns', pos: 'noun', word: 'Sonntag', trait: 'der', note: 'Days of week → masculine', initialScore: 6 },
  { id: 'vocab.nouns.sueden', domain: 'nouns', pos: 'noun', word: 'Süden', trait: 'der', note: 'Compass directions → masculine', initialScore: 3 },
  { id: 'vocab.nouns.westen', domain: 'nouns', pos: 'noun', word: 'Westen', trait: 'der', note: 'Compass directions → masculine', initialScore: 3 },
  { id: 'vocab.nouns.wind', domain: 'nouns', pos: 'noun', word: 'Wind', trait: 'der', note: 'Weather phenomena → masculine', initialScore: 6 },

  // --- NOUN GENDER: NEUTER (das) ---
  { id: 'vocab.nouns.kaetzchen', domain: 'nouns', pos: 'noun', word: 'Kätzchen', trait: 'das', note: '-chen diminutive → neuter', initialScore: 0 },
  { id: 'vocab.nouns.element', domain: 'nouns', pos: 'noun', word: 'Element', trait: 'das', note: '-ment suffix → neuter', initialScore: 3 },
  { id: 'vocab.nouns.theater', domain: 'nouns', pos: 'noun', word: 'Theater', trait: 'das', note: 'Public venues → neuter', initialScore: 6 },
  { id: 'vocab.nouns.krankenhaus', domain: 'nouns', pos: 'noun', word: 'Krankenhaus', trait: 'das', note: 'Compound with das Haus → neuter', initialScore: 6 },
  { id: 'vocab.nouns.argument', domain: 'nouns', pos: 'noun', word: 'Argument', trait: 'das', note: '-ment suffix → neuter', initialScore: 3 },
  { id: 'vocab.nouns.koerbchen', domain: 'nouns', pos: 'noun', word: 'Körbchen', trait: 'das', note: '-chen diminutive → neuter', initialScore: 0 },
  { id: 'vocab.nouns.broetchen', domain: 'nouns', pos: 'noun', word: 'Brötchen', trait: 'das', note: '-chen diminutive → neuter', initialScore: 6 },
  { id: 'vocab.nouns.paeckchen', domain: 'nouns', pos: 'noun', word: 'Päckchen', trait: 'das', note: '-chen diminutive → neuter', initialScore: 0 },
  { id: 'vocab.nouns.dokument', domain: 'nouns', pos: 'noun', word: 'Dokument', trait: 'das', note: '-ment suffix → neuter', initialScore: 3 },
  { id: 'vocab.nouns.experiment', domain: 'nouns', pos: 'noun', word: 'Experiment', trait: 'das', note: '-ment suffix → neuter', initialScore: 3 },
  { id: 'vocab.nouns.schaelchen', domain: 'nouns', pos: 'noun', word: 'Schälchen', trait: 'das', note: '-chen diminutive → neuter', initialScore: 0 },
  { id: 'vocab.nouns.haeuschen', domain: 'nouns', pos: 'noun', word: 'Häuschen', trait: 'das', note: '-chen diminutive → neuter', initialScore: 3 },
  { id: 'vocab.nouns.taeschchen', domain: 'nouns', pos: 'noun', word: 'Täschchen', trait: 'das', note: '-chen diminutive → neuter', initialScore: 0 },
  { id: 'vocab.nouns.huendchen', domain: 'nouns', pos: 'noun', word: 'Hündchen', trait: 'das', note: '-chen diminutive → neuter', initialScore: 0 },
  { id: 'vocab.nouns.instrument', domain: 'nouns', pos: 'noun', word: 'Instrument', trait: 'das', note: '-ment suffix → neuter', initialScore: 6 },
  { id: 'vocab.nouns.kaninchen', domain: 'nouns', pos: 'noun', word: 'Kaninchen', trait: 'das', note: '-chen ending → neuter', initialScore: 3 },
  { id: 'vocab.nouns.teilchen', domain: 'nouns', pos: 'noun', word: 'Teilchen', trait: 'das', note: '-chen diminutive → neuter', initialScore: 0 },
  { id: 'vocab.nouns.maedchen', domain: 'nouns', pos: 'noun', word: 'Mädchen', trait: 'das', note: '-chen diminutive → neuter', initialScore: 6 },
  { id: 'vocab.nouns.maerchen', domain: 'nouns', pos: 'noun', word: 'Märchen', trait: 'das', note: '-chen diminutive → neuter', initialScore: 3 },
  { id: 'vocab.nouns.medikament', domain: 'nouns', pos: 'noun', word: 'Medikament', trait: 'das', note: '-ment suffix → neuter', initialScore: 3 },
  { id: 'vocab.nouns.monument', domain: 'nouns', pos: 'noun', word: 'Monument', trait: 'das', note: '-ment suffix → neuter', initialScore: 0 },
  { id: 'vocab.nouns.buero', domain: 'nouns', pos: 'noun', word: 'Büro', trait: 'das', note: 'Places/venues → neuter', initialScore: 6 },
  { id: 'vocab.nouns.caf', domain: 'nouns', pos: 'noun', word: 'Café', trait: 'das', note: 'Places/venues → neuter', initialScore: 6 },
  { id: 'vocab.nouns.hotel', domain: 'nouns', pos: 'noun', word: 'Hotel', trait: 'das', note: 'Places/venues → neuter', initialScore: 6 },
  { id: 'vocab.nouns.kino', domain: 'nouns', pos: 'noun', word: 'Kino', trait: 'das', note: 'Places/venues → neuter', initialScore: 6 },
  { id: 'vocab.nouns.museum', domain: 'nouns', pos: 'noun', word: 'Museum', trait: 'das', note: '-um suffix → neuter', initialScore: 6 },
  { id: 'vocab.nouns.restaurant', domain: 'nouns', pos: 'noun', word: 'Restaurant', trait: 'das', note: 'Places/venues → neuter', initialScore: 6 },
  // Scene-grounded neuter additions to balance der/die/das pack distribution
  { id: 'vocab.nouns.geschirr', domain: 'nouns', pos: 'noun', word: 'Geschirr', trait: 'das', note: 'Ge- collective → neuter', initialScore: 0 },
  { id: 'vocab.nouns.gewuerz', domain: 'nouns', pos: 'noun', word: 'Gewürz', trait: 'das', note: 'Ge- collective → neuter', initialScore: 0 },
  { id: 'vocab.nouns.gemuese', domain: 'nouns', pos: 'noun', word: 'Gemüse', trait: 'das', note: 'Ge- collective → neuter', initialScore: 3 },
  { id: 'vocab.nouns.obst', domain: 'nouns', pos: 'noun', word: 'Obst', trait: 'das', note: 'Collective food → neuter', initialScore: 3 },
  { id: 'vocab.nouns.salz', domain: 'nouns', pos: 'noun', word: 'Salz', trait: 'das', note: 'Substances/ingredients → neuter', initialScore: 3 },
  { id: 'vocab.nouns.oel', domain: 'nouns', pos: 'noun', word: 'Öl', trait: 'das', note: 'Substances/liquids → neuter', initialScore: 0 },
  { id: 'vocab.nouns.schliessfach', domain: 'nouns', pos: 'noun', word: 'Schließfach', trait: 'das', note: 'Compound with das Fach → neuter', initialScore: 0 },
  { id: 'vocab.nouns.wechselgeld', domain: 'nouns', pos: 'noun', word: 'Wechselgeld', trait: 'das', note: 'Compound with das Geld → neuter', initialScore: 0 },
  { id: 'vocab.nouns.etikett', domain: 'nouns', pos: 'noun', word: 'Etikett', trait: 'das', note: '-ett loanword → neuter', initialScore: 0 },
  { id: 'vocab.nouns.ticket', domain: 'nouns', pos: 'noun', word: 'Ticket', trait: 'das', note: '-et loanword → neuter', initialScore: 3 },
  { id: 'vocab.nouns.datum', domain: 'nouns', pos: 'noun', word: 'Datum', trait: 'das', note: '-um suffix → neuter', initialScore: 3 },
  { id: 'vocab.nouns.zentrum', domain: 'nouns', pos: 'noun', word: 'Zentrum', trait: 'das', note: '-um suffix → neuter', initialScore: 3 },
  { id: 'vocab.nouns.publikum', domain: 'nouns', pos: 'noun', word: 'Publikum', trait: 'das', note: '-um suffix → neuter', initialScore: 0 },
  { id: 'vocab.nouns.werkzeug', domain: 'nouns', pos: 'noun', word: 'Werkzeug', trait: 'das', note: '-zeug collective → neuter', initialScore: 0 },
  { id: 'vocab.nouns.spielzeug', domain: 'nouns', pos: 'noun', word: 'Spielzeug', trait: 'das', note: '-zeug collective → neuter', initialScore: 0 },
  { id: 'vocab.nouns.waschbecken', domain: 'nouns', pos: 'noun', word: 'Waschbecken', trait: 'das', note: 'Compound with das Becken → neuter', initialScore: 0 },

  // --- CASE: Pack I (OFUDGE + Blue Danube + core one-case verbs) ---
  { id: 'vocab.case.sehen', domain: 'case', pos: 'verb', word: 'sehen', trait: 'Akk', note: 'Transitive verb → Accusative', initialScore: 6 },
  { id: 'vocab.case.haben', domain: 'case', pos: 'verb', word: 'haben', trait: 'Akk', note: 'Transitive verb → Accusative', initialScore: 6 },
  { id: 'vocab.case.fuer', domain: 'case', pos: 'prep', word: 'für', trait: 'Akk', note: 'Accusative preposition', initialScore: 6 },
  { id: 'vocab.case.ohne', domain: 'case', pos: 'prep', word: 'ohne', trait: 'Akk', note: 'Accusative preposition', initialScore: 3 },
  { id: 'vocab.case.brauchen', domain: 'case', pos: 'verb', word: 'brauchen', trait: 'Akk', note: 'Transitive verb → Accusative', initialScore: 6 },
  { id: 'vocab.case.suchen', domain: 'case', pos: 'verb', word: 'suchen', trait: 'Akk', note: 'Transitive verb → Accusative', initialScore: 3 },
  { id: 'vocab.case.um', domain: 'case', pos: 'prep', word: 'um', trait: 'Akk', meaningAliases: ['about'], note: 'Accusative preposition', initialScore: 0 },
  { id: 'vocab.case.gegen', domain: 'case', pos: 'prep', word: 'gegen', trait: 'Akk', note: 'Accusative preposition', initialScore: 0 },
  { id: 'vocab.case.helfen', domain: 'case', pos: 'verb', word: 'helfen', trait: 'Dat', note: 'Dative verb', initialScore: 6 },
  { id: 'vocab.case.mit', domain: 'case', pos: 'prep', word: 'mit', trait: 'Dat', note: 'Dative preposition', initialScore: 6 },
  { id: 'vocab.case.aus', domain: 'case', pos: 'prep', word: 'aus', trait: 'Dat', note: 'Dative preposition', initialScore: 6 },
  { id: 'vocab.case.danken', domain: 'case', pos: 'verb', word: 'danken', trait: 'Dat', note: 'Dative verb', initialScore: 3 },
  { id: 'vocab.case.gefallen', domain: 'case', pos: 'verb', word: 'gefallen', trait: 'Dat', note: 'Dative verb', initialScore: 0 },
  { id: 'vocab.case.ausser', domain: 'case', pos: 'prep', word: 'außer', trait: 'Dat', note: 'Dative preposition', initialScore: 0 },
  { id: 'vocab.case.bei', domain: 'case', pos: 'prep', word: 'bei', trait: 'Dat', note: 'Dative preposition', initialScore: 6 },
  { id: 'vocab.case.nach', domain: 'case', pos: 'prep', word: 'nach', trait: 'Dat', note: 'Dative preposition', initialScore: 6 },
  { id: 'vocab.case.von', domain: 'case', pos: 'prep', word: 'von', trait: 'Dat', note: 'Dative preposition', initialScore: 6 },
  { id: 'vocab.case.zu', domain: 'case', pos: 'prep', word: 'zu', trait: 'Dat', note: 'Dative preposition', initialScore: 6 },
  { id: 'vocab.case.folgen', domain: 'case', pos: 'verb', word: 'folgen', trait: 'Dat', note: 'Dative verb', initialScore: 0 },

  // --- CASE: Pack II (everyday Akk verbs + remaining one-case items) ---
  { id: 'vocab.case.nehmen', domain: 'case', pos: 'verb', word: 'nehmen', trait: 'Akk', note: 'Transitive verb → Accusative', initialScore: 3 },
  { id: 'vocab.case.finden', domain: 'case', pos: 'verb', word: 'finden', trait: 'Akk', note: 'Transitive verb → Accusative', initialScore: 6 },
  { id: 'vocab.case.durch', domain: 'case', pos: 'prep', word: 'durch', trait: 'Akk', note: 'Accusative preposition', initialScore: 3 },
  { id: 'vocab.case.entlang', domain: 'case', pos: 'prep', word: 'entlang', trait: 'Akk', note: 'Often postposed after the noun → Accusative (den Weg entlang)', initialScore: 0 },
  { id: 'vocab.case.seit', domain: 'case', pos: 'prep', word: 'seit', trait: 'Dat', note: 'Dative preposition', initialScore: 3 },
  { id: 'vocab.case.gehoeren', domain: 'case', pos: 'verb', word: 'gehören', trait: 'Dat', note: 'Dative verb', initialScore: 3 },
  { id: 'vocab.case.kaufen', domain: 'case', pos: 'verb', word: 'kaufen', trait: 'Akk', note: 'Transitive verb → Accusative', initialScore: 6 },
  { id: 'vocab.case.essen', domain: 'case', pos: 'verb', word: 'essen', trait: 'Akk', note: 'Transitive verb → Accusative', initialScore: 6 },
  { id: 'vocab.case.trinken', domain: 'case', pos: 'verb', word: 'trinken', trait: 'Akk', note: 'Transitive verb → Accusative', initialScore: 6 },
  { id: 'vocab.case.lesen', domain: 'case', pos: 'verb', word: 'lesen', trait: 'Akk', note: 'Transitive verb → Accusative', initialScore: 6 },
  { id: 'vocab.case.machen', domain: 'case', pos: 'verb', word: 'machen', trait: 'Akk', note: 'Transitive verb → Accusative', initialScore: 6 },
  { id: 'vocab.case.besuchen', domain: 'case', pos: 'verb', word: 'besuchen', trait: 'Akk', note: 'Transitive verb → Accusative', initialScore: 3 },
  { id: 'vocab.case.fragen', domain: 'case', pos: 'verb', word: 'fragen', trait: 'Akk', note: 'Transitive verb → Accusative', initialScore: 3 },

  // --- CASE: Additional single-object Akk / Dat verbs ---
  { id: 'vocab.case.anrufen', domain: 'case', pos: 'verb', word: 'anrufen', trait: 'Akk', meaning: 'to call (by phone)', note: 'Transitive verb → Accusative', initialScore: 0, examples: [{ de: 'Ich rufe meinen Freund an.', en: 'I am calling my friend.' }] },
  { id: 'vocab.case.kennen', domain: 'case', pos: 'verb', word: 'kennen', trait: 'Akk', meaning: 'to know (person/place)', note: 'Transitive verb → Accusative', initialScore: 0, examples: [{ de: 'Ich kenne den Mann nicht.', en: 'I do not know the man.' }] },
  { id: 'vocab.case.lieben', domain: 'case', pos: 'verb', word: 'lieben', trait: 'Akk', meaning: 'to love', note: 'Transitive verb → Accusative', initialScore: 0, examples: [{ de: 'Sie liebt ihren Hund.', en: 'She loves her dog.' }] },
  { id: 'vocab.case.moegen', domain: 'case', pos: 'verb', word: 'mögen', trait: 'Akk', meaning: 'to like', note: 'Transitive verb → Accusative', initialScore: 0, examples: [{ de: 'Er mag den Film.', en: 'He likes the movie.' }] },
  { id: 'vocab.case.treffen', domain: 'case', pos: 'verb', word: 'treffen', trait: 'Akk', meaning: 'to meet', note: 'Transitive verb → Accusative', initialScore: 0, examples: [{ de: 'Wir treffen heute unseren Lehrer.', en: 'We are meeting our teacher today.' }] },
  { id: 'vocab.case.einladen', domain: 'case', pos: 'verb', word: 'einladen', trait: 'Akk', meaning: 'to invite', note: 'Transitive verb → Accusative', initialScore: 0, examples: [{ de: 'Ich lade meinen Bruder ein.', en: 'I am inviting my brother.' }] },
  { id: 'vocab.case.vergessen', domain: 'case', pos: 'verb', word: 'vergessen', trait: 'Akk', meaning: 'to forget', note: 'Transitive verb → Accusative', initialScore: 0, examples: [{ de: 'Er vergisst oft seinen Schlüssel.', en: 'He often forgets his key.' }] },
  { id: 'vocab.case.verstehen', domain: 'case', pos: 'verb', word: 'verstehen', trait: 'Akk', meaning: 'to understand', note: 'Transitive verb → Accusative', initialScore: 0, examples: [{ de: 'Ich verstehe die Frage.', en: 'I understand the question.' }] },
  { id: 'vocab.case.bezahlen', domain: 'case', pos: 'verb', word: 'bezahlen', trait: 'Akk', meaning: 'to pay (for)', note: 'Transitive verb → Accusative', initialScore: 0, examples: [{ de: 'Sie bezahlt die Rechnung.', en: 'She pays the bill.' }] },
  { id: 'vocab.case.bestellen', domain: 'case', pos: 'verb', word: 'bestellen', trait: 'Akk', meaning: 'to order', note: 'Transitive verb → Accusative', initialScore: 0, examples: [{ de: 'Ich bestelle einen Kaffee.', en: 'I am ordering a coffee.' }] },
  { id: 'vocab.case.oeffnen', domain: 'case', pos: 'verb', word: 'öffnen', trait: 'Akk', meaning: 'to open', note: 'Transitive verb → Accusative', initialScore: 0, examples: [{ de: 'Bitte öffne das Fenster.', en: 'Please open the window.' }] },
  { id: 'vocab.case.tragen', domain: 'case', pos: 'verb', word: 'tragen', trait: 'Akk', meaning: 'to carry / to wear', note: 'Transitive verb → Accusative', initialScore: 0, examples: [{ de: 'Er trägt den schweren Koffer.', en: 'He is carrying the heavy suitcase.' }] },
  { id: 'vocab.case.antworten', domain: 'case', pos: 'verb', word: 'antworten', trait: 'Dat', meaning: 'to answer / to reply', note: 'Dative verb', initialScore: 0, examples: [{ de: 'Ich antworte meiner Mutter.', en: 'I am replying to my mother.' }] },
  { id: 'vocab.case.glauben', domain: 'case', pos: 'verb', word: 'glauben', trait: 'Dat', meaning: 'to believe', note: 'Dative verb', initialScore: 0, examples: [{ de: 'Ich glaube dem Freund.', en: 'I believe the friend.' }] },
  { id: 'vocab.case.passen', domain: 'case', pos: 'verb', word: 'passen', trait: 'Dat', meaning: 'to fit / to suit', note: 'Dative verb', initialScore: 0, examples: [{ de: 'Die Jacke passt meinem Vater.', en: 'The jacket fits my father.' }] },
  { id: 'vocab.case.schmecken', domain: 'case', pos: 'verb', word: 'schmecken', trait: 'Dat', meaning: 'to taste good (to)', note: 'Dative verb', initialScore: 0, examples: [{ de: 'Die Suppe schmeckt dem Kind.', en: 'The child likes the soup.' }] },
  { id: 'vocab.case.fehlen', domain: 'case', pos: 'verb', word: 'fehlen', trait: 'Dat', meaning: 'to be missing / to miss', note: 'Dative verb', initialScore: 0, examples: [{ de: 'Der Schlüssel fehlt mir.', en: 'I am missing the key.' }] },
  { id: 'vocab.case.gratulieren', domain: 'case', pos: 'verb', word: 'gratulieren', trait: 'Dat', meaning: 'to congratulate', note: 'Dative verb', initialScore: 0, examples: [{ de: 'Wir gratulieren der Freundin.', en: 'We congratulate our friend.' }] },
  { id: 'vocab.case.vertrauen', domain: 'case', pos: 'verb', word: 'vertrauen', trait: 'Dat', meaning: 'to trust', note: 'Dative verb', initialScore: 0, examples: [{ de: 'Sie vertraut ihrem Arzt.', en: 'She trusts her doctor.' }] },
  { id: 'vocab.case.zuhoeren', domain: 'case', pos: 'verb', word: 'zuhören', trait: 'Dat', meaning: 'to listen (to)', note: 'Dative verb', initialScore: 0, examples: [{ de: 'Die Kinder hören dem Lehrer zu.', en: 'The children listen to the teacher.' }] },
  { id: 'vocab.case.wehtun', domain: 'case', pos: 'verb', word: 'wehtun', trait: 'Dat', meaning: 'to hurt', note: 'Dative verb', initialScore: 0, examples: [{ de: 'Mein Fuß tut mir weh.', en: 'My foot hurts.' }] },
  { id: 'vocab.case.begegnen', domain: 'case', pos: 'verb', word: 'begegnen', trait: 'Dat', meaning: 'to encounter / to run into', note: 'Dative verb', initialScore: 0, examples: [{ de: 'Ich begegne oft dem Nachbarn.', en: 'I often run into the neighbor.' }] },

  // --- CASE: Wechselpräpositionen (Zwei) + common contractions (stable vocab.twoway.* IDs) ---
  { id: 'vocab.twoway.in', domain: 'case', pos: 'prep', word: 'in', trait: 'Zwei', twowayRole: 'both', meaning: 'in / into', note: 'Two-way: Wo? dative · Wohin? accusative', initialScore: 0, examples: [{ de: 'Das Buch liegt in dem Schrank.', en: 'The book is in the cupboard.' }, { de: 'Ich gehe in das Büro.', en: 'I am going into the office.' }] },
  { id: 'vocab.twoway.an', domain: 'case', pos: 'prep', word: 'an', trait: 'Zwei', twowayRole: 'both', meaning: 'at / onto (vertical)', note: 'Two-way: Wo? dative · Wohin? accusative', initialScore: 0, examples: [{ de: 'Das Bild hängt an der Wand.', en: 'The picture is hanging on the wall.' }, { de: 'Ich hänge das Bild an die Wand.', en: 'I hang the picture on the wall.' }] },
  { id: 'vocab.twoway.auf', domain: 'case', pos: 'prep', word: 'auf', trait: 'Zwei', twowayRole: 'both', meaning: 'on / onto (horizontal)', note: 'Two-way: Wo? dative · Wohin? accusative', initialScore: 0, examples: [{ de: 'Der Teller steht auf dem Tisch.', en: 'The plate is on the table.' }, { de: 'Ich lege das Buch auf den Tisch.', en: 'I put the book on the table.' }] },
  { id: 'vocab.twoway.unter', domain: 'case', pos: 'prep', word: 'unter', trait: 'Zwei', twowayRole: 'both', meaning: 'under / underneath', note: 'Two-way: Wo? dative · Wohin? accusative', initialScore: 0, examples: [{ de: 'Die Katze sitzt unter dem Tisch.', en: 'The cat is sitting under the table.' }, { de: 'Die Katze kriecht unter den Tisch.', en: 'The cat crawls under the table.' }] },
  { id: 'vocab.twoway.ueber', domain: 'case', pos: 'prep', word: 'über', trait: 'Zwei', twowayRole: 'both', meaning: 'over / above / across', note: 'Two-way: Wo? dative · Wohin? accusative', initialScore: 0, examples: [{ de: 'Die Lampe hängt über dem Tisch.', en: 'The lamp hangs above the table.' }, { de: 'Wir gehen über die Brücke.', en: 'We are walking across the bridge.' }] },
  { id: 'vocab.twoway.vor', domain: 'case', pos: 'prep', word: 'vor', trait: 'Zwei', twowayRole: 'both', meaning: 'in front of / before', note: 'Two-way: Wo? dative · Wohin? accusative', initialScore: 0, examples: [{ de: 'Das Auto steht vor dem Haus.', en: 'The car is in front of the house.' }, { de: 'Ich stelle das Fahrrad vor das Haus.', en: 'I put the bike in front of the house.' }] },
  { id: 'vocab.twoway.hinter', domain: 'case', pos: 'prep', word: 'hinter', trait: 'Zwei', twowayRole: 'both', meaning: 'behind', note: 'Two-way: Wo? dative · Wohin? accusative', initialScore: 0, examples: [{ de: 'Der Garten liegt hinter dem Haus.', en: 'The garden is behind the house.' }, { de: 'Wir gehen hinter das Haus.', en: 'We are going behind the house.' }] },
  { id: 'vocab.twoway.neben', domain: 'case', pos: 'prep', word: 'neben', trait: 'Zwei', twowayRole: 'both', meaning: 'next to / beside', note: 'Two-way: Wo? dative · Wohin? accusative', initialScore: 0, examples: [{ de: 'Das Sofa steht neben dem Fenster.', en: 'The sofa is next to the window.' }, { de: 'Ich stelle den Stuhl neben das Sofa.', en: 'I put the chair next to the sofa.' }] },
  { id: 'vocab.twoway.zwischen', domain: 'case', pos: 'prep', word: 'zwischen', trait: 'Zwei', twowayRole: 'both', meaning: 'between', note: 'Two-way: Wo? dative · Wohin? accusative', initialScore: 0, examples: [{ de: 'Der Tisch steht zwischen den Stühlen.', en: 'The table stands between the chairs.' }, { de: 'Ich setze mich zwischen die Freunde.', en: 'I sit down between the friends.' }] },
  { id: 'vocab.twoway.im', domain: 'case', pos: 'contraction', word: 'im', trait: 'Dat', twowayRole: 'loc', contracts: { prep: 'in', article: 'dem' }, meaning: 'in the (masc/neut · location)', note: 'in + dem', initialScore: 0, examples: [{ de: 'Ich bin im Park.', en: 'I am in the park.' }] },
  { id: 'vocab.twoway.ins', domain: 'case', pos: 'contraction', word: 'ins', trait: 'Akk', twowayRole: 'dest', contracts: { prep: 'in', article: 'das' }, meaning: 'into the (neut · destination)', note: 'in + das', initialScore: 0, examples: [{ de: 'Wir gehen ins Haus.', en: 'We are going into the house.' }] },
  { id: 'vocab.twoway.am', domain: 'case', pos: 'contraction', word: 'am', trait: 'Dat', twowayRole: 'loc', contracts: { prep: 'an', article: 'dem' }, meaning: 'at the (masc/neut · location)', note: 'an + dem', initialScore: 0, examples: [{ de: 'Wir treffen uns am Bahnhof.', en: 'We are meeting at the station.' }] },
  { id: 'vocab.twoway.ans', domain: 'case', pos: 'contraction', word: 'ans', trait: 'Akk', twowayRole: 'dest', contracts: { prep: 'an', article: 'das' }, meaning: 'onto the (neut · destination)', note: 'an + das', initialScore: 0, examples: [{ de: 'Sie geht ans Fenster.', en: 'She goes to the window.' }] },
  { id: 'vocab.twoway.zum', domain: 'case', pos: 'contraction', word: 'zum', trait: 'Dat', twowayRole: 'none', contracts: { prep: 'zu', article: 'dem' }, meaning: 'to the (masc/neut)', note: 'zu + dem', initialScore: 0, examples: [{ de: 'Ich gehe zum Arzt.', en: 'I am going to the doctor.' }] },
  { id: 'vocab.twoway.zur', domain: 'case', pos: 'contraction', word: 'zur', trait: 'Dat', twowayRole: 'none', contracts: { prep: 'zu', article: 'der' }, meaning: 'to the (fem)', note: 'zu + der', initialScore: 0, examples: [{ de: 'Wir fahren zur Schule.', en: 'We are going to school.' }] },
  { id: 'vocab.twoway.vom', domain: 'case', pos: 'contraction', word: 'vom', trait: 'Dat', twowayRole: 'none', contracts: { prep: 'von', article: 'dem' }, meaning: 'from the (masc/neut)', note: 'von + dem', initialScore: 0, examples: [{ de: 'Das Geschenk ist vom Freund.', en: 'The gift is from the friend.' }] },
];

export const SCENE_NOUN_ENTRIES = [
  ['die', 'Stadt'],
  ['die', 'Straße'],
  ['die', 'Fußgängerzone'],
  ['die', 'Kreuzung'],
  ['die', 'Ampel'],
  ['der', 'Zebrastreifen'],
  ['der', 'Bürgersteig'],
  ['das', 'Fahrrad'],
  ['die', 'Straßenbahn'],
  ['die', 'Haltestelle'],
  ['das', 'Taxi'],
  ['das', 'Geschäft'],
  ['die', 'Buchhandlung'],
  ['das', 'Schaufenster'],
  ['der', 'Kiosk'],
  ['der', 'Briefkasten'],
  ['das', 'Schild'],
  ['der', 'Mülleimer'],
  ['der', 'Hund'],
  ['der', 'Fußgänger'],
  ['die', 'Tür'],
  ['der', 'Eingang'],
  ['der', 'Ausgang'],
  ['die', 'Bank'],
  ['die', 'Laterne'],
  ['der', 'Bahnhof'],
  ['der', 'Zug'],
  ['das', 'Gleis'],
  ['der', 'Bahnsteig'],
  ['die', 'Fahrkarte'],
  ['der', 'Fahrkartenautomat'],
  ['die', 'Abfahrtstafel'],
  ['die', 'Verspätung'],
  ['der', 'Aufzug'],
  ['die', 'Treppe'],
  ['der', 'Koffer'],
  ['der', 'Rucksack'],
  ['die', 'Tasche'],
  ['das', 'Gepäck'],
  ['der', 'Fahrgast'],
  ['der', 'Schaffner'],
  ['die', 'Toilette'],
  ['das', 'Smartphone'],
  ['die', 'Uhr'],
  ['das', 'Gleisschild'],
  ['der', 'Tisch'],
  ['der', 'Stuhl'],
  ['die', 'Theke'],
  ['der', 'Barhocker'],
  ['die', 'Speisekarte'],
  ['die', 'Tasse'],
  ['der', 'Teller'],
  ['das', 'Glas'],
  ['das', 'Besteck'],
  ['der', 'Löffel'],
  ['die', 'Gabel'],
  ['das', 'Messer'],
  ['der', 'Kaffee'],
  ['der', 'Kuchen'],
  ['das', 'Croissant'],
  ['die', 'Kasse'],
  ['der', 'Gast'],
  ['die', 'Kellnerin'],
  ['das', 'Fenster'],
  ['die', 'Espressomaschine'],
  ['der', 'Supermarkt'],
  ['der', 'Einkaufswagen'],
  ['der', 'Einkaufskorb'],
  ['die', 'Einkaufstasche'],
  ['das', 'Kassenband'],
  ['die', 'Kassenkraft'],
  ['das', 'Regal'],
  ['der', 'Gang'],
  ['das', 'Brot'],
  ['die', 'Milch'],
  ['der', 'Käse'],
  ['der', 'Apfel'],
  ['die', 'Banane'],
  ['die', 'Kartoffel'],
  ['die', 'Karotte'],
  ['die', 'Flasche'],
  ['das', 'Angebot'],
  ['die', 'Schlange'],
  ['das', 'Geld'],
  ['die', 'Tüte'],
  ['die', 'Dose'],
  ['der', 'Joghurt'],
  ['die', 'Tiefkühltruhe'],
  ['die', 'Rezeption'],
  ['das', 'Zimmer'],
  ['der', 'Schlüssel'],
  ['die', 'Schlüsselkarte'],
  ['das', 'Bett'],
  ['der', 'Schrank'],
  ['das', 'Badezimmer'],
  ['die', 'Dusche'],
  ['das', 'Handtuch'],
  ['der', 'Spiegel'],
  ['der', 'Kofferwagen'],
  ['der', 'Rezeptionist'],
  ['die', 'Rezeptionistin'],
  ['die', 'Lampe'],
  ['der', 'Nachttisch'],
  ['die', 'Minibar'],
  ['die', 'Kneipe'],
  ['der', 'Tresen'],
  ['die', 'Zapfanlage'],
  ['der', 'Bierkrug'],
  ['das', 'Bier'],
  ['der', 'Bierdeckel'],
  ['die', 'Brezel'],
  ['die', 'Wurst'],
  ['die', 'Getränkekarte'],
  ['der', 'Wirt'],
  ['der', 'Stammtisch'],
  ['die', 'Kreidetafel'],
  ['der', 'Hocker'],
  ['die', 'Serviette'],
  ['der', 'Garderobenhaken'],
  ['der', 'Wochenmarkt'],
  ['der', 'Marktstand'],
  ['die', 'Verkäuferin'],
  ['der', 'Korb'],
  ['die', 'Waage'],
  ['die', 'Kiste'],
  ['die', 'Birne'],
  ['die', 'Tomate'],
  ['die', 'Zwiebel'],
  ['die', 'Blume'],
  ['der', 'Blumenstrauß'],
  ['der', 'Preis'],
  ['der', 'Sonnenschirm'],
  ['das', 'Zelt'],
  ['die', 'Traube'],
  ['der', 'Kürbis'],
  ['die', 'Münze'],
  ['der', 'Flughafen'],
  ['das', 'Terminal'],
  ['der', 'Check-in-Schalter'],
  ['das', 'Gate'],
  ['die', 'Anzeige'],
  ['der', 'Abflug'],
  ['die', 'Ankunft'],
  ['die', 'Sicherheitskontrolle'],
  ['die', 'Passkontrolle'],
  ['die', 'Gepäckabgabe'],
  ['das', 'Handgepäck'],
  ['die', 'Bordkarte'],
  ['der', 'Reisepass'],
  ['der', 'Gepäckwagen'],
  ['das', 'Flugzeug'],
  ['der', 'Sitzplatz'],
  ['das', 'Förderband'],
  ['die', 'Küche'],
  ['der', 'Kühlschrank'],
  ['der', 'Herd'],
  ['der', 'Backofen'],
  ['die', 'Spüle'],
  ['der', 'Wasserhahn'],
  ['die', 'Schublade'],
  ['die', 'Arbeitsplatte'],
  ['der', 'Topf'],
  ['die', 'Pfanne'],
  ['das', 'Schneidebrett'],
  ['der', 'Wasserkocher'],
  ['das', 'Geschirrtuch'],
  ['die', 'Schüssel'],
  ['der', 'Stadtpark'],
  ['der', 'Biergarten'],
  ['der', 'Baum'],
  ['die', 'Parkbank'],
  ['der', 'Brunnen'],
  ['der', 'Parkweg'],
  ['der', 'Spielplatz'],
  ['die', 'Schaukel'],
  ['die', 'Rutsche'],
  ['der', 'Parkplan'],
  ['der', 'Ball'],
  ['die', 'Decke'],
  ['die', 'Bäckerei'],
  ['die', 'Bäckerin'],
  ['der', 'Laib'],
  ['das', 'Gebäck'],
  ['die', 'Auslage'],
  ['das', 'Backblech'],
  ['der', 'Ofen'],
  ['das', 'Mehl'],
  ['der', 'Teig'],
  ['die', 'Zange'],
  ['die', 'Papiertüte'],
  ['der', 'Kunde'],
  ['die', 'Apotheke'],
  ['der', 'Apotheker'],
  ['die', 'Apothekerin'],
  ['die', 'Tablette'],
  ['die', 'Packung'],
  ['die', 'Salbe'],
  ['das', 'Pflaster'],
  ['der', 'Verband'],
  ['das', 'Thermometer'],
  ['die', 'Creme'],
  ['der', 'Hustensaft'],
  ['die', 'Schachtel'],
  ['das', 'Rezept'],
  ['die', 'Kundin'],
  ['der', 'Beipackzettel'],
  ['die', 'Bushaltestelle'],
  ['die', 'Straßenbahnhaltestelle'],
  ['der', 'Bus'],
  ['die', 'Fahrerin'],
  ['der', 'Fahrplan'],
  ['die', 'Linie'],
  ['die', 'Sitzbank'],
  ['das', 'Wartehäuschen'],
  ['das', 'Dach'],
  ['der', 'Knopf'],
  ['die', 'Haltestange'],
  ['der', 'Kinderwagen'],
  ['der', 'Regenschirm'],
  ['das', 'Wohnhaus'],
  ['das', 'Gebäude'],
  ['die', 'Haustür'],
  ['die', 'Klingel'],
  ['der', 'Flur'],
  ['das', 'Treppenhaus'],
  ['der', 'Balkon'],
  ['die', 'Fußmatte'],
  ['der', 'Hof'],
  ['die', 'Mülltonne'],
  ['die', 'Pflanze'],
  ['das', 'Paket'],
  ['die', 'Ausstellung'],
  ['das', 'Bild'],
  ['das', 'Gemälde'],
  ['der', 'Bilderrahmen'],
  ['die', 'Skulptur'],
  ['die', 'Statue'],
  ['der', 'Sockel'],
  ['die', 'Vitrine'],
  ['der', 'Text'],
  ['die', 'Eintrittskarte'],
  ['der', 'Saal'],
  ['die', 'Wand'],
  ['der', 'Boden'],
  ['der', 'Besucher'],
  ['die', 'Besucherin'],
  ['der', 'Führer'],
  ['die', 'Führerin'],
  // --- Everyday expansions: synonyms, hypernyms, related lemmas ---
  ['der', 'Laden'],
  ['das', 'WC'],
  ['die', 'Quittung'],
  ['die', 'Abfahrt'],
  ['das', 'Auto'],
  ['die', 'U-Bahn'],
  ['die', 'S-Bahn'],
  ['die', 'Verbindung'],
  ['der', 'Anschluss'],
  ['das', 'Wasser'],
  ['der', 'Tee'],
  ['der', 'Wein'],
  ['die', 'Suppe'],
  ['der', 'Salat'],
  ['das', 'Ei'],
  ['die', 'Butter'],
  ['das', 'Fleisch'],
  ['der', 'Fisch'],
  ['die', 'Schokolade'],
  ['das', 'Eis'],
  ['die', 'Pizza'],
  ['das', 'Wohnzimmer'],
  ['das', 'Schlafzimmer'],
  ['das', 'Esszimmer'],
  ['der', 'Keller'],
  ['die', 'Garage'],
  ['das', 'Sofa'],
  ['der', 'Sessel'],
  ['der', 'Tag'],
  ['die', 'Woche'],
  ['der', 'Monat'],
  ['das', 'Jahr'],
  ['die', 'Stunde'],
  ['die', 'Minute'],
  ['das', 'Wochenende'],
  ['das', 'Wetter'],
  ['die', 'Sonne'],
  ['die', 'Wolke'],
  ['der', 'Himmel'],
  ['die', 'Jacke'],
  ['die', 'Hose'],
  ['der', 'Schuh'],
  ['das', 'Hemd'],
  ['der', 'Mantel'],
  ['die', 'Hand'],
  ['der', 'Fuß'],
  ['der', 'Kopf'],
  ['das', 'Auge'],
  ['der', 'Markt'],
  ['die', 'Kreditkarte'],
  ['der', 'Schein'],
  ['das', 'Kleingeld'],
  ['der', 'Beutel'],
];

export const COMPOUND_ROOT_ENTRIES = [
  ['das', 'Haus'],
  ['die', 'Karte'],
  ['der', 'Automat'],
  ['die', 'Tafel'],
  ['der', 'Wagen'],
  ['das', 'Band'],
  ['das', 'Tuch'],
  ['der', 'Krug'],
  ['der', 'Deckel'],
  ['der', 'Park'],
  ['der', 'Haken'],
  ['der', 'Stand'],
  ['der', 'Schirm'],
  ['der', 'Schalter'],
  ['die', 'Kontrolle', { meaningAliases: ['checkpoint', 'control'] }],
  ['der', 'Pass'],
  ['der', 'Platz'],
  ['die', 'Platte'],
  ['das', 'Brett'],
  ['der', 'Garten'],
  ['der', 'Weg'],
  ['der', 'Plan'],
  ['der', 'Saft'],
  ['der', 'Zettel'],
  ['die', 'Stange'],
  ['die', 'Matte'],
  ['die', 'Tonne'],
  ['der', 'Rahmen'],
  ['der', 'Eimer'],
  ['der', 'Kasten'],
  ['der', 'Markt'],
  ['das', 'Zimmer'],
  ['die', 'Bahn'],
  ['das', 'Ende'],
  ['das', 'Geld'],
  // Additional generic base nouns unlocked by further compound splitting.
  // rootOnly: keep for breakdown hints; do not drill as standalone sort cards.
  ['die', 'Zone'],
  ['die', 'Handlung', { rootOnly: true }],
  ['der', 'Hahn', { rootOnly: true }],
  ['der', 'Kocher'],
  ['der', 'Strauß'],
  ['der', 'Hafen'],
  ['das', 'Zeug', { rootOnly: true }],
  ['das', 'Blech', { rootOnly: true }],
  ['die', 'Abgabe', { rootOnly: true }],
  ['die', 'Maschine'],
  ['die', 'Kraft', { rootOnly: true }],
  ['die', 'Truhe'],
  ['der', 'Steig', { rootOnly: true }],
  ['der', 'Streifen'],
  ['der', 'Stein'],
  ['das', 'Fach'],
  ['das', 'Becken'],
  ['das', 'Rad'],
];

export const COMPOUND_BREAKDOWNS = {
  // -haus
  'Krankenhaus': { prefix: 'Kranken', rootWord: 'Haus' },
  'Wohnhaus': { prefix: 'Wohn', rootWord: 'Haus' },
  'Treppenhaus': { prefix: 'Treppen', rootWord: 'Haus' },
  'Wartehäuschen': { prefix: 'Warte', rootWord: 'Häuschen' },
  // -karte
  'Fahrkarte': { prefix: 'Fahr', rootWord: 'Karte' },
  'Speisekarte': { prefix: 'Speise', rootWord: 'Karte' },
  'Getränkekarte': { prefix: 'Getränke', rootWord: 'Karte' },
  'Schlüsselkarte': { prefix: 'Schlüssel', rootWord: 'Karte' },
  'Bordkarte': { prefix: 'Bord', rootWord: 'Karte' },
  'Eintrittskarte': { prefix: 'Eintritts', rootWord: 'Karte' },
  'Kreditkarte': { prefix: 'Kredit', rootWord: 'Karte' },
  // -automat / -maschine
  'Fahrkartenautomat': { prefix: 'Fahrkarten', rootWord: 'Automat' },
  'Espressomaschine': { prefix: 'Espresso', rootWord: 'Maschine' },
  // -tafel
  'Abfahrtstafel': { prefix: 'Abfahrts', rootWord: 'Tafel' },
  'Kreidetafel': { prefix: 'Kreide', rootWord: 'Tafel' },
  // -wagen
  'Einkaufswagen': { prefix: 'Einkaufs', rootWord: 'Wagen' },
  'Kofferwagen': { prefix: 'Koffer', rootWord: 'Wagen' },
  'Gepäckwagen': { prefix: 'Gepäck', rootWord: 'Wagen' },
  'Kinderwagen': { prefix: 'Kinder', rootWord: 'Wagen' },
  // -band
  'Kassenband': { prefix: 'Kassen', rootWord: 'Band' },
  'Förderband': { prefix: 'Förder', rootWord: 'Band' },
  // -tuch
  'Handtuch': { prefix: 'Hand', rootWord: 'Tuch' },
  'Geschirrtuch': { prefix: 'Geschirr', rootWord: 'Tuch' },
  // -krug / -deckel
  'Bierkrug': { prefix: 'Bier', rootWord: 'Krug' },
  'Bierdeckel': { prefix: 'Bier', rootWord: 'Deckel' },
  // -haken / -stand / -schirm
  'Garderobenhaken': { prefix: 'Garderoben', rootWord: 'Haken' },
  'Marktstand': { prefix: 'Markt', rootWord: 'Stand' },
  'Sonnenschirm': { prefix: 'Sonnen', rootWord: 'Schirm' },
  'Regenschirm': { prefix: 'Regen', rootWord: 'Schirm' },
  // -schalter / -kontrolle / -pass / -abgabe
  'Check-in-Schalter': { prefix: 'Check-in-', rootWord: 'Schalter' },
  'Sicherheitskontrolle': { prefix: 'Sicherheits', rootWord: 'Kontrolle' },
  'Passkontrolle': { prefix: 'Pass', rootWord: 'Kontrolle' },
  'Reisepass': { prefix: 'Reise', rootWord: 'Pass' },
  'Gepäckabgabe': { prefix: 'Gepäck', rootWord: 'Abgabe' },
  // -platz / -platte / -brett
  'Sitzplatz': { prefix: 'Sitz', rootWord: 'Platz' },
  'Spielplatz': { prefix: 'Spiel', rootWord: 'Platz' },
  'Arbeitsplatte': { prefix: 'Arbeits', rootWord: 'Platte' },
  'Schneidebrett': { prefix: 'Schneide', rootWord: 'Brett' },
  // -park / -garten / -weg / -plan
  'Stadtpark': { prefix: 'Stadt', rootWord: 'Park' },
  'Biergarten': { prefix: 'Bier', rootWord: 'Garten' },
  'Parkweg': { prefix: 'Park', rootWord: 'Weg' },
  'Parkplan': { prefix: 'Park', rootWord: 'Plan' },
  'Fahrplan': { prefix: 'Fahr', rootWord: 'Plan' },
  // -saft / -zettel / -stange / -matte / -tonne / -rahmen / -eimer / -kasten
  'Hustensaft': { prefix: 'Husten', rootWord: 'Saft' },
  'Beipackzettel': { prefix: 'Beipack', rootWord: 'Zettel' },
  'Haltestange': { prefix: 'Halte', rootWord: 'Stange' },
  'Fußmatte': { prefix: 'Fuß', rootWord: 'Matte' },
  'Mülltonne': { prefix: 'Müll', rootWord: 'Tonne' },
  'Bilderrahmen': { prefix: 'Bilder', rootWord: 'Rahmen' },
  'Mülleimer': { prefix: 'Müll', rootWord: 'Eimer' },
  'Briefkasten': { prefix: 'Brief', rootWord: 'Kasten' },
  // -haltestelle / -bahn / -hafen / -steig
  'Bushaltestelle': { prefix: 'Bus', rootWord: 'Haltestelle' },
  'Straßenbahnhaltestelle': { prefix: 'Straßenbahn', rootWord: 'Haltestelle' },
  'Straßenbahn': { prefix: 'Straßen', rootWord: 'Bahn' },
  'U-Bahn': { prefix: 'U-', rootWord: 'Bahn' },
  'S-Bahn': { prefix: 'S-', rootWord: 'Bahn' },
  'Flughafen': { prefix: 'Flug', rootWord: 'Hafen' },
  'Bahnsteig': { prefix: 'Bahn', rootWord: 'Steig' },
  'Bürgersteig': { prefix: 'Bürger', rootWord: 'Steig' },
  // -fenster / -schild / -hocker / -korb / -tasche / -tüte / -tür
  'Schaufenster': { prefix: 'Schau', rootWord: 'Fenster' },
  'Gleisschild': { prefix: 'Gleis', rootWord: 'Schild' },
  'Barhocker': { prefix: 'Bar', rootWord: 'Hocker' },
  'Einkaufskorb': { prefix: 'Einkaufs', rootWord: 'Korb' },
  'Einkaufstasche': { prefix: 'Einkaufs', rootWord: 'Tasche' },
  'Papiertüte': { prefix: 'Papier', rootWord: 'Tüte' },
  'Haustür': { prefix: 'Haus', rootWord: 'Tür' },
  // -zimmer / -tisch / -bank / -schrank
  'Badezimmer': { prefix: 'Bade', rootWord: 'Zimmer' },
  'Wohnzimmer': { prefix: 'Wohn', rootWord: 'Zimmer' },
  'Schlafzimmer': { prefix: 'Schlaf', rootWord: 'Zimmer' },
  'Esszimmer': { prefix: 'Ess', rootWord: 'Zimmer' },
  'Nachttisch': { prefix: 'Nacht', rootWord: 'Tisch' },
  'Stammtisch': { prefix: 'Stamm', rootWord: 'Tisch' },
  'Parkbank': { prefix: 'Park', rootWord: 'Bank' },
  'Sitzbank': { prefix: 'Sitz', rootWord: 'Bank' },
  'Kühlschrank': { prefix: 'Kühl', rootWord: 'Schrank' },
  // -markt / -gepäck / -geld / -ende / -blume
  'Wochenmarkt': { prefix: 'Wochen', rootWord: 'Markt' },
  'Supermarkt': { prefix: 'Super', rootWord: 'Markt' },
  'Handgepäck': { prefix: 'Hand', rootWord: 'Gepäck' },
  'Kleingeld': { prefix: 'Klein', rootWord: 'Geld' },
  'Wechselgeld': { prefix: 'Wechsel', rootWord: 'Geld' },
  'Wochenende': { prefix: 'Wochen', rootWord: 'Ende' },
  'Sonnenblume': { prefix: 'Sonnen', rootWord: 'Blume' },
  // Additional generic base-word decompositions
  'Fußgängerzone': { prefix: 'Fußgänger', rootWord: 'Zone' },
  'Buchhandlung': { prefix: 'Buch', rootWord: 'Handlung' },
  'Wasserhahn': { prefix: 'Wasser', rootWord: 'Hahn' },
  'Wasserkocher': { prefix: 'Wasser', rootWord: 'Kocher' },
  'Blumenstrauß': { prefix: 'Blumen', rootWord: 'Strauß' },
  'Flugzeug': { prefix: 'Flug', rootWord: 'Zeug' },
  'Werkzeug': { prefix: 'Werk', rootWord: 'Zeug' },
  'Spielzeug': { prefix: 'Spiel', rootWord: 'Zeug' },
  'Backblech': { prefix: 'Back', rootWord: 'Blech' },
  'Backofen': { prefix: 'Back', rootWord: 'Ofen' },
  'Kassenkraft': { prefix: 'Kassen', rootWord: 'Kraft' },
  'Tiefkühltruhe': { prefix: 'Tiefkühl', rootWord: 'Truhe' },
  'Zebrastreifen': { prefix: 'Zebra', rootWord: 'Streifen' },
  'Schließfach': { prefix: 'Schließ', rootWord: 'Fach' },
  'Waschbecken': { prefix: 'Wasch', rootWord: 'Becken' },
  'Fahrrad': { prefix: 'Fahr', rootWord: 'Rad' },
  'Frühstück': { prefix: 'Früh', rootWord: 'Stück' },
  'Zapfanlage': { prefix: 'Zapf', rootWord: 'Anlage' },
};

/**
 * Mutates a fresh vocab array: assigns packs, compounds, buildsCompounds.
 * @returns {{
 *   VOCAB_DATA: object[],
 *   LEVEL_DEFINITIONS: { nouns: object[], case: object[], plurals: object[] },
 *   DICTIONARY: { entries: object[], byLemma: Map<string, object>, byId: Map<string, object> },
 * }}
 */
export function buildWort2Vocab() {
  const VOCAB_DATA = VOCAB_CORE.map((w) => applyLexiconToVocabRow({ ...w }));
  const LEVEL_DEFINITIONS = {
    nouns: [],
    case: [],
    plurals: [],
  };

  // Case packs: I = OFUDGE + Blue Danube + core one-case verbs;
  // II = everyday Akk verbs + remaining fixed preps / Dat verb.
  const CASE_PACK_I = new Set([
    'sehen', 'haben', 'für', 'ohne', 'brauchen', 'suchen', 'um', 'gegen',
    'helfen', 'mit', 'aus', 'danken', 'gefallen', 'außer', 'bei', 'nach', 'von', 'zu', 'folgen',
  ]);
  const CASE_PACK_II = new Set([
    'nehmen', 'finden', 'durch', 'entlang', 'seit', 'gehören',
    'kaufen', 'essen', 'trinken', 'lesen', 'machen', 'besuchen', 'fragen',
  ]);
  LEVEL_DEFINITIONS.case = [
    { id: 1, title: 'Pack I' },
    { id: 2, title: 'Pack II' },
  ];
  VOCAB_DATA.forEach(w => {
    if (w.domain !== 'case') return;
    if (CASE_PACK_I.has(w.word)) w.level = 1;
    else if (CASE_PACK_II.has(w.word)) w.level = 2;
    else w.level = 1;
  });

  const existingNounKeys = new Set(
    VOCAB_DATA.filter(w => w.domain === 'nouns').map(w => `${w.trait}:${w.word.toLowerCase()}`)
  );

  // Add standalone compound root nouns
  // Row shapes: [trait, word] | [trait, word, meaning] | [trait, word, opts] | [trait, word, meaning, opts]
  COMPOUND_ROOT_ENTRIES.forEach((row, idx) => {
    const trait = row[0];
    const word = row[1];
    let meaning = '';
    let opts = null;
    if (row.length >= 3) {
      if (row[2] && typeof row[2] === 'object') {
        opts = row[2];
      } else {
        meaning = row[2] || '';
        opts = row[3] || null;
      }
    }
    const key = `${trait}:${word.toLowerCase()}`;
    if (existingNounKeys.has(key)) return;
    existingNounKeys.add(key);
    const slug = lemmaSlug(word);
    VOCAB_DATA.push(
      applyLexiconToVocabRow({
        id: `vocab.root.${slug}.${idx}`,
        domain: 'nouns',
        pos: 'noun',
        word,
        trait,
        meaning,
        isRoot: true,
        rootOnly: !!(opts && opts.rootOnly),
        ...(Array.isArray(opts?.meaningAliases) && opts.meaningAliases.length
          ? { meaningAliases: [...opts.meaningAliases] }
          : {}),
        initialScore: 0,
      })
    );
  });

  // Add deduplicated scene nouns
  SCENE_NOUN_ENTRIES.forEach(([trait, word, meaning], idx) => {
    const key = `${trait}:${word.toLowerCase()}`;
    if (existingNounKeys.has(key)) return;
    existingNounKeys.add(key);
    const slug = lemmaSlug(word);
    VOCAB_DATA.push(
      applyLexiconToVocabRow({
        id: `vocab.scene.${slug}.${idx}`,
        domain: 'nouns',
        pos: 'noun',
        word,
        trait,
        meaning: meaning || '',
        initialScore: 0,
      })
    );
  });

  // Compound-base theme packs: one canonical nouns-domain card per lemma.
  // Overlaps keep authored gloss; new lemmas use dataset gloss. Verb/adj are
  // Meaning-only (sortExempt). frontStems / canBeBack stored for later compounds.
  const nounsByLemmaLower = new Map();
  VOCAB_DATA.filter((w) => w.domain === 'nouns').forEach((w) => {
    const key = w.word.toLowerCase();
    if (!nounsByLemmaLower.has(key) || w.isRoot) {
      nounsByLemmaLower.set(key, w);
    }
  });

  const applyCompoundBaseMeta = (w, base) => {
    w.compoundBase = {
      id: base.id,
      frontStems: [...base.frontStems],
      canBeBack: !!base.canBeBack,
      themePack: base.themePack,
    };
    w.themePack = base.themePack;
    if (base.pos !== 'noun') {
      w.sortExempt = true;
    }
    // Theme bases are drillable even if they previously existed as rootOnly hints.
    if (w.rootOnly && base.pos === 'noun') {
      w.rootOnly = false;
      w.isRoot = true;
    }
  };

  COMPOUND_BASE_ENTRIES.forEach((base, idx) => {
    const key = base.lemma.toLowerCase();
    const existing = nounsByLemmaLower.get(key);
    if (existing) {
      applyCompoundBaseMeta(existing, base);
      return;
    }
    const slug = lemmaSlug(base.lemma);
    const isNoun = base.pos === 'noun';
    const lex = getLexiconEntry(base.lemma);
    const entry = applyLexiconToVocabRow({
      id: `vocab.base.${slug}.${idx}`,
      domain: 'nouns',
      pos: base.pos,
      word: base.lemma,
      trait: isNoun && base.article ? base.article : null,
      meaning: lex?.gloss?.en || base.meaning || '',
      initialScore: 0,
      isRoot: true,
    });
    applyCompoundBaseMeta(entry, base);
    VOCAB_DATA.push(entry);
    nounsByLemmaLower.set(key, entry);
    if (isNoun && base.article) {
      existingNounKeys.add(`${base.article}:${key}`);
    }
  });

  // Planned A1/A2, scene, and pattern words that were not already in the corpus.
  // Insert before compound linking so planned compounds receive breakdown metadata.
  const plannedKeys = new Set(
    VOCAB_DATA.filter((w) => w.domain === 'nouns').map((w) => `${w.pos || 'noun'}:${w.word}`)
  );
  PLANNED_VOCAB_ADDITIONS.forEach((add, idx) => {
    const pos = add.pos || (add.article ? 'noun' : 'noun');
    const key = `${pos}:${add.word}`;
    if (plannedKeys.has(key)) return;
    plannedKeys.add(key);
    const entry = applyLexiconToVocabRow({
      id: `vocab.planned.${lemmaSlug(add.word)}.${idx}`,
      domain: 'nouns',
      pos,
      word: add.word,
      trait: pos === 'noun' && add.article ? add.article : null,
      meaning: add.meaning || '',
      initialScore: 0,
      ...(pos !== 'noun' ? { sortExempt: true } : {}),
    });
    if (entry.pos && entry.pos !== pos) {
      entry.pos = pos;
      entry.meaning = add.meaning || entry.meaning;
      if (pos !== 'noun') {
        entry.trait = null;
        entry.sortExempt = true;
      }
    }
    if (pos !== 'noun') entry.sortExempt = true;
    VOCAB_DATA.push(entry);
  });

  // Link each compound word to its root word ID & split metadata
  const breakdowns = mergedCompoundBreakdowns();
  const nounByWordLower = new Map();
  VOCAB_DATA.filter(w => w.domain === 'nouns').forEach(w => {
    const key = w.word.toLowerCase();
    if (!nounByWordLower.has(key) || w.isRoot) {
      nounByWordLower.set(key, w);
    }
  });

  VOCAB_DATA.forEach(w => {
    if (w.domain !== 'nouns') return;
    const spec = breakdowns[w.word];
    if (spec) {
      const rootObj = nounByWordLower.get(spec.rootWord.toLowerCase());
      const rootSpec = breakdowns[spec.rootWord];
      w.compound = {
        prefix: spec.prefix,
        rootWord: spec.rootWord,
        rootTrait: rootObj ? rootObj.trait : w.trait,
        rootId: rootObj ? rootObj.id : null,
        ...(rootSpec
          ? {
              rootCompound: {
                prefix: rootSpec.prefix,
                rootWord: rootSpec.rootWord,
                ...(rootSpec.linker ? { linker: rootSpec.linker } : {}),
              },
            }
          : {}),
      };
    }
  });

  // Reverse index: root word → compounds that end with it (for "Builds:" hints).
  // Prefer hand-authored examples first, then shorter / alphabetical dataset fills.
  const compoundsByRoot = new Map();
  Object.entries(breakdowns).forEach(([compoundWord, spec]) => {
    const key = spec.rootWord.toLowerCase();
    if (!compoundsByRoot.has(key)) compoundsByRoot.set(key, []);
    compoundsByRoot.get(key).push(compoundWord);
  });
  VOCAB_DATA.forEach(w => {
    if (w.domain !== 'nouns') return;
    const builds = compoundsByRoot.get(w.word.toLowerCase());
    if (builds && builds.length) {
      const authoredFirst = [];
      const rest = [];
      for (const surface of builds) {
        if (Object.prototype.hasOwnProperty.call(COMPOUND_BREAKDOWNS, surface)) {
          authoredFirst.push(surface);
        } else {
          rest.push(surface);
        }
      }
      rest.sort((a, b) => a.length - b.length || a.localeCompare(b, 'de'));
      w.buildsCompounds = [...authoredFirst, ...rest];
    }
  });

  // Partition sortable Noun Gender words into packs (~6 per gender when supply allows).
  // rootOnly entries stay in VOCAB_DATA for compound hints but are not drilled.
  // Compound-base theme lemmas are held out for dedicated thematic packs (below).
  // Pack count is capped by the scarcest gender so packs stay 3-way; leftovers
  // from der/die fold back across those packs (no der/die-only tail).
  const allNouns = VOCAB_DATA.filter(w => w.domain === 'nouns');
  const sortableNouns = allNouns.filter(
    (w) => !w.rootOnly && !w.sortExempt && !w.themePack && ['der', 'die', 'das'].includes(w.trait)
  );
  const rootWordSet = new Set(
    Object.values(breakdowns).map(spec => spec.rootWord.toLowerCase())
  );

  const prioritySort = (a, b) => {
    const aIsRoot = rootWordSet.has(a.word.toLowerCase()) ? 0 : 1;
    const bIsRoot = rootWordSet.has(b.word.toLowerCase()) ? 0 : 1;
    if (aIsRoot !== bIsRoot) return aIsRoot - bIsRoot;
    const aIsComp = a.compound ? 1 : 0;
    const bIsComp = b.compound ? 1 : 0;
    if (aIsComp !== bIsComp) return aIsComp - bIsComp;
    return 0;
  };

  const derPool = sortableNouns.filter(w => w.trait === 'der').sort(prioritySort);
  const diePool = sortableNouns.filter(w => w.trait === 'die').sort(prioritySort);
  const dasPool = sortableNouns.filter(w => w.trait === 'das').sort(prioritySort);

  const PER_TRAIT_PER_PACK = 6; // target 6 der + 6 die + 6 das when supply allows
  const totalPacks = Math.max(
    1,
    Math.min(
      Math.ceil(derPool.length / PER_TRAIT_PER_PACK) || 1,
      Math.ceil(diePool.length / PER_TRAIT_PER_PACK) || 1,
      Math.ceil(dasPool.length / PER_TRAIT_PER_PACK) || 1
    )
  );

  const takeSlice = (pool, packIndex) => {
    const start = packIndex * PER_TRAIT_PER_PACK;
    return pool.slice(start, start + PER_TRAIT_PER_PACK);
  };

  for (let p = 0; p < totalPacks; p++) {
    const packId = p + 1;
    takeSlice(derPool, p).forEach(w => { w.level = packId; });
    takeSlice(diePool, p).forEach(w => { w.level = packId; });
    takeSlice(dasPool, p).forEach(w => { w.level = packId; });
    LEVEL_DEFINITIONS.nouns.push({
      id: packId,
      title: `Pack ${packId}`
    });
  }

  // Fold leftover abundant-gender nouns into existing packs (round-robin).
  const leftovers = [
    ...derPool.slice(totalPacks * PER_TRAIT_PER_PACK),
    ...diePool.slice(totalPacks * PER_TRAIT_PER_PACK),
    ...dasPool.slice(totalPacks * PER_TRAIT_PER_PACK)
  ];
  leftovers.forEach((w, i) => {
    w.level = (i % totalPacks) + 1;
  });

  // rootOnly: no pack level (excluded from sort pools)
  allNouns.filter(w => w.rootOnly).forEach(w => { w.level = null; });

  // Thematic compound-base packs sit alongside auto Pack N (after them).
  const themePackIdByKey = new Map();
  COMPOUND_BASE_THEME_PACKS.forEach((pack, i) => {
    const packId = totalPacks + i + 1;
    themePackIdByKey.set(pack.id, packId);
    LEVEL_DEFINITIONS.nouns.push({
      id: packId,
      title: pack.title,
      titleDe: pack.titleDe,
      themePack: pack.id,
    });
  });
  allNouns.forEach((w) => {
    if (!w.themePack || w.rootOnly) return;
    const packId = themePackIdByKey.get(w.themePack);
    if (packId != null) w.level = packId;
  });

  const maxPackId = totalPacks + COMPOUND_BASE_THEME_PACKS.length;

  // Guarantee every compound sits in a strictly higher pack number than its root noun.
  // Skip when the root lives in a thematic pack (often numbered after early compounds);
  // score-based unlock (isCompoundUnlocked) still gates those.
  allNouns.filter((w) => !w.rootOnly).forEach(w => {
    if (w.compound && w.compound.rootId) {
      const rootObj = VOCAB_DATA.find(item => item.id === w.compound.rootId);
      if (!rootObj || rootObj.rootOnly || rootObj.themePack) return;
      if (rootObj.level != null && w.level != null && w.level <= rootObj.level) {
        w.level = Math.min(maxPackId, rootObj.level + 1);
      }
    }
  });

  // —— Central dictionary index (lemma → gloss / plural / examples) ——
  const dictSeeds = [];
  const seenDictLemmas = new Set();
  for (const w of VOCAB_DATA) {
    if (!w.word || seenDictLemmas.has(w.word)) continue;
    // Prefer noun gender rows for article; still index case lemmas.
    if (w.domain === 'nouns' && w.rootOnly) continue;
    seenDictLemmas.add(w.word);
    const lex = getLexiconEntry(w.word);
    dictSeeds.push({
      lemma: w.word,
      pos: w.pos || lex?.pos || (w.domain === 'case' ? null : 'noun'),
      article: ['der', 'die', 'das'].includes(w.trait)
        ? w.trait
        : lex?.article || null,
      glossEn: lex?.gloss?.en || w.meaning || '',
      note: w.note || lex?.note || '',
      vocabId: w.id,
      examples: Array.isArray(w.examples) ? w.examples : undefined,
      compound: w.compound
        ? {
            prefix: w.compound.prefix,
            rootWord: w.compound.rootWord,
            rootId: w.compound.rootId,
          }
        : null,
    });
  }
  // Fill pos for case items from trait-less rows.
  dictSeeds.forEach((s) => {
    if (!s.pos) {
      const src = VOCAB_DATA.find((w) => w.word === s.lemma);
      s.pos = src?.pos || 'noun';
    }
  });
  const DICTIONARY = buildWort2Dictionary(dictSeeds);

  // Attach resolved plurals onto gender nouns for dictionary display / Plurals.
  VOCAB_DATA.forEach((w) => {
    if (w.domain !== 'nouns' || w.pos !== 'noun') return;
    const entry = DICTIONARY.byLemma.get(w.word);
    const plural = entry?.grammar?.plural
      ? {
          form: entry.grammar.plural.form,
          stem: entry.grammar.plural.stem,
          ending: entry.grammar.plural.ending,
          umlaut: entry.grammar.plural.umlaut,
          source: entry.grammar.pluralSource,
        }
      : resolvePluralForLemma(w.word);
    if (!plural) return;
    w.pluralForm = plural.form;
    w.pluralEnding = plural.ending;
    w.pluralStem = plural.stem;
    w.pluralTrait = pluralEndingTrait(plural.ending);
    w.hasUmlaut = !!plural.umlaut || pluralHasUmlaut(w.word, plural);
    w.dictId = entry?.id || null;
  });

  // —— Plurals domain: one item per gender sortable with a resolved plural ——
  const PLURAL_TRAITS = ['+en', '+e', '+er', '+s', '—'];
  const pluralPools = Object.fromEntries(PLURAL_TRAITS.map((t) => [t, []]));
  const seenPluralLemmas = new Set();
  const genderSortables = VOCAB_DATA.filter(
    (w) =>
      w.domain === 'nouns' &&
      w.pos === 'noun' &&
      !w.rootOnly &&
      !w.sortExempt &&
      !w.browseOnly &&
      w.level != null &&
      ['der', 'die', 'das'].includes(w.trait)
  );

  for (const w of genderSortables) {
    if (seenPluralLemmas.has(w.word)) continue;
    const entry = DICTIONARY.byLemma.get(w.word);
    const plural = entry?.grammar?.plural
      ? {
          form: entry.grammar.plural.form,
          stem: entry.grammar.plural.stem,
          ending: entry.grammar.plural.ending,
          umlaut: entry.grammar.plural.umlaut,
          source: entry.grammar.pluralSource,
        }
      : resolvePluralForLemma(w.word);
    if (!plural) continue;
    const trait = pluralEndingTrait(plural.ending);
    if (!trait || !pluralPools[trait]) continue;
    seenPluralLemmas.add(w.word);
    pluralPools[trait].push({
      id: `vocab.plurals.${lemmaSlug(w.word)}`,
      domain: 'plurals',
      pos: 'noun',
      word: w.word,
      trait,
      meaning: w.meaning || entry?.gloss?.en || w.word,
      note: pluralNote(w.word, plural),
      initialScore: 0,
      pluralForm: plural.form,
      pluralEnding: plural.ending,
      pluralStem: plural.stem,
      genderArticle: ['der', 'die', 'das'].includes(w.trait) ? w.trait : null,
      genderSourceId: w.id,
      pluralSource: plural.source,
      hasUmlaut: !!plural.umlaut,
      dictId: entry?.id || null,
    });
  }

  // Stable order within each ending class (umlaut exemplars earlier for +e/+er).
  for (const t of PLURAL_TRAITS) {
    pluralPools[t].sort((a, b) => {
      if (!!b.hasUmlaut !== !!a.hasUmlaut) return a.hasUmlaut ? -1 : 1;
      return a.word.localeCompare(b.word, 'de');
    });
  }

  // ~20 words/pack; round-robin each ending class so packs stay mixed (not +en-only tails).
  const TARGET_PER_PACK = 20;
  const pluralTotal = PLURAL_TRAITS.reduce((n, t) => n + pluralPools[t].length, 0);
  const pluralPackCount = Math.max(1, Math.ceil(pluralTotal / TARGET_PER_PACK));

  for (const t of PLURAL_TRAITS) {
    pluralPools[t].forEach((w, i) => {
      w.level = (i % pluralPackCount) + 1;
    });
  }

  // Seed a few pack-1 anchors so Sort can start without a huge sprint.
  const pack1 = PLURAL_TRAITS.flatMap((t) =>
    pluralPools[t].filter((w) => w.level === 1)
  ).sort((a, b) => a.word.localeCompare(b.word, 'de'));
  pack1.slice(0, 2).forEach((w, i) => {
    w.initialScore = i === 0 ? 6 : 3;
  });

  for (let p = 1; p <= pluralPackCount; p++) {
    LEVEL_DEFINITIONS.plurals.push({ id: p, title: `Pack ${p}` });
  }
  for (const t of PLURAL_TRAITS) {
    VOCAB_DATA.push(...pluralPools[t]);
  }

  applyPlannedPacks(VOCAB_DATA, LEVEL_DEFINITIONS);

  // Final gate: browse-only lexicon homographs never enter deal pools.
  const dealable = VOCAB_DATA.filter((w) => !w.browseOnly);

  return { VOCAB_DATA: dealable, LEVEL_DEFINITIONS, DICTIONARY };
}