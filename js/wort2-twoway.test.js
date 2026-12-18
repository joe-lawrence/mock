import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTwowayPhrase,
  buildTwowaySortables,
  eligibleTwowayContextNouns,
  twowayEligibilityNote,
  TWOWAY_CURATED_NOUNS,
  TWOWAY_MIN_CONTEXT_NOUNS,
} from './wort2-twoway.js';
import { buildWort2Vocab } from './wort2-vocab.js';
import { isMassNoun } from './wort2-np-inflect.js';

const inPrep = { id: 'vocab.twoway.in', domain: 'twoway', word: 'in', pos: 'prep', trait: 'Zwei' };
const anPrep = { id: 'vocab.twoway.an', domain: 'twoway', word: 'an', pos: 'prep', trait: 'Zwei' };
const aufPrep = { id: 'vocab.twoway.auf', domain: 'twoway', word: 'auf', pos: 'prep', trait: 'Zwei' };
const ueberPrep = { id: 'vocab.twoway.ueber', domain: 'twoway', word: 'über', pos: 'prep', trait: 'Zwei' };
const im = { id: 'vocab.twoway.im', domain: 'twoway', word: 'im', pos: 'contraction', trait: 'Loc' };
const ins = { id: 'vocab.twoway.ins', domain: 'twoway', word: 'ins', pos: 'contraction', trait: 'Dest' };
const am = { id: 'vocab.twoway.am', domain: 'twoway', word: 'am', pos: 'contraction', trait: 'Loc' };
const ans = { id: 'vocab.twoway.ans', domain: 'twoway', word: 'ans', pos: 'contraction', trait: 'Dest' };

const buero = { id: 'n.buero', domain: 'nouns', pos: 'noun', word: 'Büro', trait: 'das' };
const kueche = { id: 'n.kueche', domain: 'nouns', pos: 'noun', word: 'Küche', trait: 'die' };
const garten = { id: 'n.garten', domain: 'nouns', pos: 'noun', word: 'Garten', trait: 'der' };
const tisch = { id: 'n.tisch', domain: 'nouns', pos: 'noun', word: 'Tisch', trait: 'der' };
const wand = { id: 'n.wand', domain: 'nouns', pos: 'noun', word: 'Wand', trait: 'die' };
const fenster = { id: 'n.fenster', domain: 'nouns', pos: 'noun', word: 'Fenster', trait: 'das' };
const strand = { id: 'n.strand', domain: 'nouns', pos: 'noun', word: 'Strand', trait: 'der' };
const meer = { id: 'n.meer', domain: 'nouns', pos: 'noun', word: 'Meer', trait: 'das' };
const zucker = { id: 'n.zucker', domain: 'nouns', pos: 'noun', word: 'Zucker', trait: 'der' };
const fruehling = { id: 'n.fruehling', domain: 'nouns', pos: 'noun', word: 'Frühling', trait: 'der' };
const bruder = { id: 'n.bruder', domain: 'nouns', pos: 'noun', word: 'Bruder', trait: 'der' };
const tier = { id: 'n.tier', domain: 'nouns', pos: 'noun', word: 'Tier', trait: 'das' };
const monat = { id: 'n.monat', domain: 'nouns', pos: 'noun', word: 'Monat', trait: 'der' };
const abend = { id: 'n.abend', domain: 'nouns', pos: 'noun', word: 'Abend', trait: 'der' };
const eltern = { id: 'n.eltern', domain: 'nouns', pos: 'noun', word: 'Eltern', trait: 'die' };

describe('wort2-twoway', () => {
  it('builds curated non-contracting Loc/Dest phrases', () => {
    assert.equal(buildTwowayPhrase(inPrep, kueche, 'Loc').surface, 'in der Küche');
    assert.equal(buildTwowayPhrase(inPrep, kueche, 'Dest').surface, 'in die Küche');
    assert.equal(buildTwowayPhrase(inPrep, garten, 'Dest').surface, 'in den Garten');
    assert.equal(buildTwowayPhrase(anPrep, wand, 'Loc').surface, 'an der Wand');
    assert.equal(buildTwowayPhrase(anPrep, strand, 'Dest').surface, 'an den Strand');
    assert.equal(buildTwowayPhrase(aufPrep, tisch, 'Loc').surface, 'auf dem Tisch');
    assert.equal(buildTwowayPhrase(aufPrep, tisch, 'Dest').surface, 'auf den Tisch');
  });

  it('prefers contractions for in/an + dem/das by default', () => {
    assert.equal(buildTwowayPhrase(inPrep, buero, 'Loc'), null);
    assert.equal(buildTwowayPhrase(inPrep, buero, 'Dest'), null);
    assert.equal(buildTwowayPhrase(inPrep, garten, 'Loc'), null);
    assert.equal(buildTwowayPhrase(anPrep, fenster, 'Loc'), null);
    assert.equal(buildTwowayPhrase(anPrep, fenster, 'Dest'), null);
    assert.equal(buildTwowayPhrase(anPrep, strand, 'Loc'), null);
    assert.equal(
      buildTwowayPhrase(inPrep, buero, 'Loc', { preferContractions: false }).surface,
      'in dem Büro',
    );
  });

  it('builds contractions only with curated nouns and matching gender/case', () => {
    assert.equal(buildTwowayPhrase(im, buero, 'Loc').surface, 'im Büro');
    assert.equal(buildTwowayPhrase(im, garten, 'Loc').surface, 'im Garten');
    assert.equal(buildTwowayPhrase(im, kueche, 'Loc'), null); // dem ≠ der
    assert.equal(buildTwowayPhrase(ins, buero, 'Dest').surface, 'ins Büro');
    assert.equal(buildTwowayPhrase(ins, garten, 'Dest'), null); // das ≠ den
    assert.equal(buildTwowayPhrase(am, fenster, 'Loc').surface, 'am Fenster');
    assert.equal(buildTwowayPhrase(ans, meer, 'Dest').surface, 'ans Meer');
  });

  it('rejects non-spatial or unidiomatic pairs', () => {
    assert.equal(buildTwowayPhrase(anPrep, fruehling, 'Dest'), null);
    assert.equal(buildTwowayPhrase(aufPrep, bruder, 'Loc'), null);
    assert.equal(buildTwowayPhrase(ans, tier, 'Dest'), null);
    assert.equal(buildTwowayPhrase(im, monat, 'Loc'), null);
    assert.equal(buildTwowayPhrase(ueberPrep, abend, 'Dest'), null);
    assert.equal(buildTwowayPhrase(inPrep, tisch, 'Dest'), null);
    assert.equal(buildTwowayPhrase(inPrep, wand, 'Loc'), null);
  });

  it('filters context nouns by Learned scores, mass, curated allowlist, and deduplicates', () => {
    const scores = {
      'n.buero': 4,
      'n.tisch': 1,
      'n.wand': 5,
      'n.zucker': 8,
      'n.fruehling': 8,
      'n.bruder': 8,
      'n.eltern': 8,
    };
    const ok = eligibleTwowayContextNouns(
      [buero, buero, tisch, wand, zucker, fruehling, bruder, eltern],
      (id) => scores[id],
      () => 0,
    );
    assert.deepEqual(
      ok.map((w) => w.id).sort(),
      ['n.buero', 'n.wand'],
    );
  });

  it('eligibility note requires pack + context nouns', () => {
    assert.match(twowayEligibilityNote(0, 0), /Two-way/);
    assert.match(twowayEligibilityNote(1, 5), /Learned/);
    assert.equal(twowayEligibilityNote(TWOWAY_MIN_CONTEXT_NOUNS, 5), '');
  });

  it('builds a mixed Loc/Dest sortable set and uses fallback nouns when selected cannot fill a slot', () => {
    // Selected only has feminine `Küche` — cannot satisfy `ins` or `ans`, so fallback supplies `Büro` / `Meer`.
    const items = buildTwowaySortables([inPrep, ins, ans], [kueche], 3, () => 0.3, {
      fallbackNouns: [buero, meer],
    });
    assert.equal(items.length, 3);
    assert.ok(items.some((i) => i.twowayContextId === 'n.kueche'));
    assert.ok(items.some((i) => i.word === 'ins Büro' || i.word === 'ins Meer'));
    assert.ok(items.some((i) => i.word === 'ans Meer'));
    assert.ok(items.some((i) => i.trait === 'Loc'));
    assert.ok(items.some((i) => i.trait === 'Dest'));
  });

  it('every curated lemma exists in VOCAB_DATA as a non-mass noun', () => {
    const { VOCAB_DATA } = buildWort2Vocab();
    const byLower = new Map(
      VOCAB_DATA.filter(
        (n) =>
          n.domain === 'nouns' &&
          n.pos === 'noun' &&
          ['der', 'die', 'das'].includes(n.trait) &&
          !n.rootOnly &&
          !n.browseOnly &&
          !n.sortExempt,
      ).map((n) => [n.word.toLowerCase(), n]),
    );
    const missing = [];
    const mass = [];
    for (const [prep, set] of Object.entries(TWOWAY_CURATED_NOUNS)) {
      for (const w of set) {
        const n = byLower.get(w);
        if (!n) missing.push(`${prep}:${w}`);
        else if (isMassNoun(n)) mass.push(`${prep}:${n.word}`);
      }
    }
    assert.deepEqual(missing, []);
    assert.deepEqual(mass, []);
  });
});
