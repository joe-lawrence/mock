import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyUmlautToLastMutable,
  stripUmlauts,
  isFragilePluralStem,
  generatePluralMcFoils,
  formatNominativePlural,
  canOfferPluralMeaningCard,
  pickPluralMeaningSlot,
  scoreTypedPluralAnswer,
  isUmlautOnlyMiss,
  findUmlautMismatchRange,
  umlautSelectInRaw,
  buildPluralMeaningMcOptions,
} from './wort2-plural-foils.js';

describe('wort2-plural-foils', () => {
  it('umlauts the last mutable vowel (compounds)', () => {
    assert.equal(applyUmlautToLastMutable('Bahnhof'), 'Bahnhöf');
    assert.equal(applyUmlautToLastMutable('Apfel'), 'Äpfel');
    assert.equal(applyUmlautToLastMutable('Haus'), 'Häus');
  });

  it('strips umlauts for compare', () => {
    assert.equal(stripUmlauts('Bäume'), 'Baume');
    assert.equal(stripUmlauts('Äpfel'), 'Apfel');
    assert.equal(stripUmlauts('Mäuse'), 'Mause');
  });

  it('marks fragile -el/-er/-chen stems', () => {
    assert.equal(isFragilePluralStem('Apfel'), true);
    assert.equal(isFragilePluralStem('Lehrer'), true);
    assert.equal(isFragilePluralStem('Mädchen'), true);
    assert.equal(isFragilePluralStem('Zeitung'), false);
    assert.equal(isFragilePluralStem('Tisch'), false);
  });

  it('Apfel foils avoid Apfele; include n/s and missing umlaut', () => {
    const foils = generatePluralMcFoils('Apfel', {
      form: 'Äpfel',
      stem: 'Äpfel',
      ending: '—',
      umlaut: true,
    });
    assert.ok(foils.includes('Apfel'));
    assert.ok(foils.includes('Apfeln'));
    assert.ok(foils.includes('Apfels'));
    assert.ok(!foils.includes('Apfele'));
    assert.ok(!foils.includes('Äpfel'));
  });

  it('Lehrer foils avoid Lehrener; include n/s', () => {
    const foils = generatePluralMcFoils('Lehrer', {
      form: 'Lehrer',
      stem: 'Lehrer',
      ending: '—',
      umlaut: false,
    });
    assert.ok(foils.includes('Lehrern'));
    assert.ok(foils.includes('Lehrers'));
    assert.ok(!foils.includes('Lehrener'));
    assert.ok(!foils.includes('Lehrere'));
  });

  it('Zeitung allows zero-change and ending foils', () => {
    const foils = generatePluralMcFoils('Zeitung', {
      form: 'Zeitungen',
      stem: 'Zeitung',
      ending: 'en',
      umlaut: false,
    });
    assert.ok(foils.includes('Zeitung'));
    assert.ok(foils.includes('Zeitunge') || foils.includes('Zeitunger'));
    assert.ok(!foils.includes('Zeitungen'));
    assert.ok(!foils.some((f) => /ü/i.test(f)));
  });

  it('Mutter missing-umlaut foil', () => {
    const foils = generatePluralMcFoils('Mutter', {
      form: 'Mütter',
      stem: 'Mütter',
      ending: '—',
      umlaut: true,
    });
    assert.ok(foils.includes('Mutter'));
  });

  it('Bahnhof umlauts hof not Bahn', () => {
    const foils = generatePluralMcFoils('Bahnhof', {
      form: 'Bahnhöfe',
      stem: 'Bahnhöf',
      ending: 'e',
      umlaut: true,
    });
    assert.ok(foils.includes('Bahnhofe') || foils.includes('Bahnhof'));
    assert.ok(!foils.some((f) => /^Bähn/i.test(f)));
  });

  it('MC options shrink when foils are thin (no other nouns)', () => {
    const word = {
      id: 't',
      word: 'Lehrer',
      pluralForm: 'Lehrer',
      pluralStem: 'Lehrer',
      pluralEnding: '—',
      hasUmlaut: false,
    };
    const opts = buildPluralMeaningMcOptions(word, { random: () => 0 });
    assert.ok(opts.length >= 2 && opts.length <= 4);
    assert.equal(opts.filter((o) => o.correct).length, 1);
    assert.ok(opts.every((o) => o.label.startsWith('die ')));
    assert.ok(!opts.some((o) => /Häuser|Äpfel/i.test(o.label)));
  });

  it('formats nominative plural', () => {
    assert.equal(formatNominativePlural('Zeitungen'), 'die Zeitungen');
  });

  it('pickPluralMeaningSlot: Learning recognition after bootstrap', () => {
    assert.equal(
      pickPluralMeaningSlot({ score: 1, bootstrapped: false, canOffer: true, pluralGateCount: 3 }),
      null,
    );
    assert.deepEqual(
      pickPluralMeaningSlot({ score: 1, bootstrapped: true, canOffer: true, pluralGateCount: 3 }),
      { mode: 'plural-gloss', format: 'mc' },
    );
    assert.equal(
      pickPluralMeaningSlot({ score: 2, bootstrapped: true, canOffer: true, pluralGateCount: 1 }),
      null,
    );
  });

  it('pickPluralMeaningSlot: Learned mixes recognition then production', () => {
    assert.equal(
      pickPluralMeaningSlot({ score: 4, bootstrapped: true, canOffer: true, pluralGateCount: 1 }),
      null,
    );
    assert.deepEqual(
      pickPluralMeaningSlot({ score: 4, bootstrapped: true, canOffer: true, pluralGateCount: 2 }),
      { mode: 'plural-gloss', format: 'mc' },
    );
    assert.deepEqual(
      pickPluralMeaningSlot({ score: 4, bootstrapped: true, canOffer: true, pluralGateCount: 4 }),
      { mode: 'plural', format: 'mc' },
    );
  });

  it('pickPluralMeaningSlot: Mastered prefers production type', () => {
    assert.deepEqual(
      pickPluralMeaningSlot({ score: 7, bootstrapped: true, canOffer: true, pluralGateCount: 1 }),
      { mode: 'plural', format: 'type' },
    );
    assert.deepEqual(
      pickPluralMeaningSlot({ score: 7, bootstrapped: true, canOffer: true, pluralGateCount: 4 }),
      { mode: 'plural-gloss', format: 'mc' },
    );
    assert.equal(
      pickPluralMeaningSlot({ score: 7, bootstrapped: true, canOffer: true, pluralGateCount: 5 }),
      null,
    );
  });

  it('skips pluralia tantum', () => {
    assert.equal(
      canOfferPluralMeaningCard({
        word: 'Eltern',
        pos: 'noun',
        pluralForm: 'Eltern',
      }),
      false,
    );
    assert.equal(
      canOfferPluralMeaningCard({
        word: 'Zeitung',
        pos: 'noun',
        pluralForm: 'Zeitungen',
      }),
      true,
    );
    assert.equal(
      canOfferPluralMeaningCard({
        word: 'Wasser',
        pos: 'noun',
        pluralForm: 'Wässer',
      }),
      false,
    );
  });

  it('types: article nudge before umlaut nudge', () => {
    const w = { word: 'Baum', pluralForm: 'Bäume' };
    const bare = scoreTypedPluralAnswer('Baume', w);
    assert.equal(bare.missingArticle, true);
    assert.equal(bare.missingUmlaut, undefined);

    const um = scoreTypedPluralAnswer('die Baume', w);
    assert.equal(um.missingUmlaut, true);
    assert.equal(um.missingArticle, undefined);

    assert.equal(scoreTypedPluralAnswer('die Bäume', w).correct, true);
    assert.equal(isUmlautOnlyMiss('Baume', 'Bäume'), true);
  });

  it('types: extra umlaut also soft-nudges', () => {
    const w = { word: 'Wagen', pluralForm: 'Wagen' };
    assert.equal(isUmlautOnlyMiss('Wägen', 'Wagen'), true);
    const um = scoreTypedPluralAnswer('die Wägen', w);
    assert.equal(um.missingUmlaut, true);
    assert.equal(um.correct, false);
    assert.equal(scoreTypedPluralAnswer('die Wagen', w).correct, true);
  });

  it('selects the mismatched umlaut char (missing and extra)', () => {
    // au↔äu selects the digraph; a↔ä / o↔ö / u↔ü selects one letter.
    assert.deepEqual(findUmlautMismatchRange('Baume', 'Bäume'), {
      start: 1,
      end: 3,
    });
    assert.deepEqual(findUmlautMismatchRange('Wägen', 'Wagen'), {
      start: 1,
      end: 2,
    });
    assert.deepEqual(findUmlautMismatchRange('Mause', 'Mäuse'), {
      start: 1,
      end: 3,
    });
    assert.deepEqual(findUmlautMismatchRange('Mäuse', 'Mause'), {
      start: 1,
      end: 3,
    });
    const missing = scoreTypedPluralAnswer('die Baume', {
      word: 'Baum',
      pluralForm: 'Bäume',
    });
    assert.deepEqual(missing.umlautSelect, { start: 5, end: 7 }); // "die B[au]me"
    const extra = scoreTypedPluralAnswer('die Wägen', {
      word: 'Wagen',
      pluralForm: 'Wagen',
    });
    assert.deepEqual(extra.umlautSelect, { start: 5, end: 6 }); // "die W[ä]gen"
    assert.deepEqual(umlautSelectInRaw('die Baume', 'Baume', 'Bäume'), {
      start: 5,
      end: 7,
    });
  });

  it('types: English gloss nudges before counting a miss', () => {
    const w = {
      word: 'Baum',
      pluralForm: 'Bäume',
      meaning: 'tree',
    };
    const gloss = scoreTypedPluralAnswer('tree', w);
    assert.equal(gloss.usedEnglishGloss, true);
    assert.equal(gloss.correct, false);

    // German singular is a hard miss (not this soft nudge).
    const deSing = scoreTypedPluralAnswer('Baum', w);
    assert.equal(deSing.usedEnglishGloss, undefined);
    assert.equal(deSing.correct, false);

    assert.equal(scoreTypedPluralAnswer('die Bäume', w).correct, true);
  });
});
