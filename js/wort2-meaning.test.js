import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeMeaningAnswer,
  splitGlossParts,
  primaryMeaningGloss,
  mcMeaningGloss,
  mcMeaningPluralGloss,
  getMeaningAcceptSet,
  getPluralMeaningAcceptSet,
  getLemmaAcceptSet,
  answersMatchAcceptSet,
  formatGermanLemmaWithArticle,
  scoreTypedGermanAnswer,
  matchSisterGermanAnswer,
  matchSecondarySenseEnglish,
  glossMatchCandidates,
  glossSetsOverlap,
  stringSimilarity,
  meaningInvertChance,
  pickMeaningDistractors,
  buildMeaningMcOptions,
  meaningArticleTrapEligible,
  buildPluralGlossMcOptions,
  pluralizeEnglishWord,
  pluralizeEnglishGloss,
  canOfferEnglishPluralGloss,
} from './wort2-meaning.js';

describe('wort2-meaning', () => {
  const wohnung = {
    id: 'vocab.nouns.wohnung',
    word: 'Wohnung',
    meaning: 'apartment / flat',
    pos: 'noun',
    level: 1,
    domain: 'nouns',
  };
  const um = {
    id: 'vocab.case.um',
    word: 'um',
    meaning: 'around / for',
    meaningAliases: ['about'],
    pos: 'prep',
    level: 1,
    domain: 'case',
  };

  it('normalizes ß and punctuation', () => {
    assert.equal(normalizeMeaningAnswer('Straße!'), 'strasse');
    assert.equal(normalizeMeaningAnswer('  Bill / Invoice '), 'bill invoice');
  });

  it('splits slash glosses and keeps full string', () => {
    const parts = splitGlossParts('apartment / flat');
    assert.ok(parts.includes('apartment / flat'));
    assert.ok(parts.includes('apartment'));
    assert.ok(parts.includes('flat'));
  });

  it('primary gloss is first segment', () => {
    assert.equal(primaryMeaningGloss(wohnung), 'apartment');
  });

  it('pluralizes English words and glosses', () => {
    assert.equal(pluralizeEnglishWord('newspaper'), 'newspapers');
    assert.equal(pluralizeEnglishWord('box'), 'boxes');
    assert.equal(pluralizeEnglishWord('party'), 'parties');
    assert.equal(pluralizeEnglishWord('knife'), 'knives');
    assert.equal(pluralizeEnglishWord('child'), 'children');
    assert.equal(pluralizeEnglishWord('fish'), 'fish');
    assert.equal(pluralizeEnglishWord('health'), null);
    assert.equal(pluralizeEnglishWord('clothing'), null);
    assert.equal(pluralizeEnglishWord('pants'), 'pants');
    assert.equal(pluralizeEnglishWord('woods'), 'woods');
    assert.equal(pluralizeEnglishWord('works'), 'works');
    assert.equal(pluralizeEnglishWord('clothes'), 'clothes');
    assert.equal(pluralizeEnglishWord('parents'), 'parents');
    assert.equal(pluralizeEnglishWord('siblings'), 'siblings');
    assert.equal(pluralizeEnglishWord('bus'), 'buses');
    assert.equal(pluralizeEnglishGloss('apartment / flat'), 'apartments / flats');
    assert.equal(pluralizeEnglishGloss('special offer'), 'special offers');
    assert.equal(pluralizeEnglishGloss('work / job'), 'jobs');
    assert.equal(pluralizeEnglishGloss('traffic light'), 'traffic lights');
    assert.equal(pluralizeEnglishGloss('pants / trousers'), 'pants / trousers');
    assert.equal(pluralizeEnglishGloss('clothing / clothes'), 'clothes');
    assert.equal(pluralizeEnglishGloss('forest / woods'), 'forests / woods');
    assert.equal(pluralizeEnglishGloss('works / factory'), 'works / factories');
    assert.equal(pluralizeEnglishGloss('bouquet of flowers'), 'bouquets of flowers');
    assert.equal(pluralizeEnglishGloss('dishes / tableware'), 'dishes');
    assert.equal(
      pluralizeEnglishGloss('experience (knowledge/skill)'),
      'experiences (knowledge/skill)',
    );
  });

  it('pair nouns keep distinct singular and plural English glosses', async () => {
    const { buildWort2Vocab } = await import('./wort2-vocab.js');
    const { VOCAB_DATA } = buildWort2Vocab();
    const row = (word) => VOCAB_DATA.find((w) => w.word === word && !w.rootOnly);
    const cases = [
      ['Brille', 'eyeglasses / glasses', 'pairs of glasses / eyeglasses'],
      ['Hose', 'pants / trousers', 'pairs of pants / trousers'],
      ['Treppe', 'stairs / staircase', 'staircases / stairs'],
      ['Zange', 'tongs / pair of tongs', 'pairs of tongs'],
    ];
    for (const [word, singular, plural] of cases) {
      const w = row(word);
      assert.equal(w?.meaning, singular, word);
      assert.equal(mcMeaningPluralGloss(w), plural, word);
      const accept = getMeaningAcceptSet(w);
      assert.ok(answersMatchAcceptSet(singular.split(' / ')[0], accept), word);
      const pluralAccept = getPluralMeaningAcceptSet(w);
      assert.ok(answersMatchAcceptSet(plural.split(' / ')[0], pluralAccept), word);
    }
    assert.ok(answersMatchAcceptSet('glasses', getMeaningAcceptSet(row('Brille'))));
    assert.equal(pluralizeEnglishGloss('eyeglasses / glasses'), 'eyeglasses / glasses');
  });

  it('plural→EN MC gloss and accept set', () => {
    const zeitung = {
      id: 'z',
      word: 'Zeitung',
      meaning: 'newspaper',
      pos: 'noun',
    };
    assert.equal(mcMeaningPluralGloss(zeitung), 'newspapers');
    assert.equal(canOfferEnglishPluralGloss(zeitung), true);
    const accept = getPluralMeaningAcceptSet(zeitung);
    assert.ok(answersMatchAcceptSet('newspapers', accept));
    assert.ok(answersMatchAcceptSet('newspaper', accept)); // soft singular
    assert.equal(mcMeaningPluralGloss({ meaning: 'health', meaningPlural: false }), '');
    assert.equal(canOfferEnglishPluralGloss({ meaning: 'health', meaningPlural: false }), false);
    assert.equal(
      mcMeaningPluralGloss({ meaning: 'child', meaningPlural: 'kiddos' }),
      'kiddos',
    );
    const opts = buildMeaningMcOptions(
      zeitung,
      [{ id: 'a', word: 'Buch', meaning: 'book' }],
      'de-en',
      { enPlural: true },
    );
    assert.ok(opts.some((o) => o.correct && o.label === 'newspapers'));
    assert.ok(opts.some((o) => !o.correct && o.label === 'books'));

    const withTrap = buildPluralGlossMcOptions(zeitung, [
      { id: 'a', word: 'Buch', meaning: 'book' },
      { id: 'b', word: 'Haus', meaning: 'house' },
      { id: 'c', word: 'Auto', meaning: 'car' },
    ]);
    assert.ok(withTrap.some((o) => o.correct && o.label === 'newspapers'));
    assert.ok(withTrap.some((o) => o.singularTrap && o.label === 'newspaper'));
    assert.equal(withTrap.filter((o) => o.correct).length, 1);

    // Same-form plural (fish) — no singular trap.
    const fish = { id: 'f', word: 'Fisch', meaning: 'fish' };
    const fishOpts = buildPluralGlossMcOptions(fish, [
      { id: 'a', word: 'Buch', meaning: 'book' },
    ]);
    assert.ok(!fishOpts.some((o) => o.singularTrap));
  });

  it('accept set includes aliases and curated meaningAliases', () => {
    const set = getMeaningAcceptSet(um);
    assert.ok(answersMatchAcceptSet('around', set));
    assert.ok(answersMatchAcceptSet('for', set));
    assert.ok(answersMatchAcceptSet('about', set));
    assert.ok(answersMatchAcceptSet('Around / For', set));
  });

  it('does not treat the verb particle to as a shared meaning', () => {
    const bathe = getMeaningAcceptSet({ word: 'baden', meaning: 'to bathe / to swim', pos: 'verb' });
    const wash = getMeaningAcceptSet({ word: 'waschen', meaning: 'to wash', pos: 'verb' });
    assert.equal(glossSetsOverlap(bathe, wash), false);
  });

  it('detects synonym gloss overlap', () => {
    const a = getMeaningAcceptSet({ meaning: 'bill / invoice' });
    const b = getMeaningAcceptSet({ meaning: 'invoice' });
    assert.equal(glossSetsOverlap(a, b), true);
    const c = getMeaningAcceptSet({ meaning: 'newspaper' });
    assert.equal(glossSetsOverlap(a, c), false);
  });

  it('invert chance rises with score', () => {
    assert.equal(meaningInvertChance(2), 0);
    assert.ok(Math.abs(meaningInvertChance(3) - 0.3) < 1e-9);
    assert.ok(Math.abs(meaningInvertChance(5) - 0.45) < 1e-9);
    assert.ok(Math.abs(meaningInvertChance(8) - 0.7) < 1e-9);
  });

  it('distractors prefer similarly spelled German lemmas and skip synonym glosses', () => {
    const target = {
      id: 't1',
      word: 'Rechnung',
      meaning: 'bill / invoice',
      pos: 'noun',
      level: 1,
      domain: 'nouns',
    };
    const pool = [
      { id: 'a', word: 'Meinung', meaning: 'opinion', pos: 'noun', level: 1, domain: 'nouns' },
      { id: 'b', word: 'Zeitung', meaning: 'newspaper', pos: 'noun', level: 1, domain: 'nouns' },
      { id: 'c', word: 'Invoice', meaning: 'invoice', pos: 'noun', level: 1, domain: 'nouns' },
      { id: 'd', word: 'Wohnung', meaning: 'apartment / flat', pos: 'noun', level: 2, domain: 'nouns' },
      { id: 'e', word: 'helfen', meaning: 'to help', pos: 'verb', level: 1, domain: 'nouns' },
    ];
    const picks = pickMeaningDistractors(target, pool, {
      direction: 'de-en',
      preferPackIds: new Set([1]),
      count: 3,
    });
    assert.ok(!picks.some((p) => p.id === 'c'), 'synonym gloss excluded');
    assert.equal(picks.length, 3);
    // -ung neighbors should outrank unrelated helfen when filling by DE similarity.
    assert.ok(
      picks.filter((p) => ['a', 'b', 'd'].includes(p.id)).length >= 2,
      'prefer German near-spellings',
    );
    const opts = buildMeaningMcOptions(target, picks, 'de-en');
    assert.equal(opts.length, 4);
    assert.equal(opts.filter((o) => o.correct).length, 1);
    // Full A/B gloss — not just the primary segment.
    assert.ok(opts.some((o) => o.correct && o.label === 'bill / invoice'));
  });

  it('EN→DE verb choices stay verbs, without noun articles', () => {
    const target = {
      id: 'v1',
      word: 'baden',
      meaning: 'to bathe / to swim',
      pos: 'verb',
      level: 9,
      domain: 'nouns',
    };
    const pool = [
      target,
      { id: 'v2', word: 'waschen', meaning: 'to wash', pos: 'verb', level: 9, domain: 'nouns' },
      { id: 'v3', word: 'spülen', meaning: 'to rinse', pos: 'verb', level: 9, domain: 'nouns' },
      { id: 'v4', word: 'schlafen', meaning: 'to sleep', pos: 'verb', level: 9, domain: 'nouns' },
      { id: 'n1', word: 'Garten', meaning: 'garden', pos: 'noun', trait: 'der', level: 9, domain: 'nouns' },
      { id: 'n2', word: 'Tür', meaning: 'door', pos: 'noun', trait: 'die', level: 9, domain: 'nouns' },
      { id: 'a1', word: 'kühl', meaning: 'cool', pos: 'adj', level: 9, domain: 'nouns' },
    ];
    const picks = pickMeaningDistractors(target, pool, {
      direction: 'en-de',
      count: 3,
    });
    assert.equal(picks.length, 3);
    assert.ok(picks.every((p) => p.pos === 'verb'));
    const opts = buildMeaningMcOptions(target, picks, 'en-de');
    assert.equal(opts.length, 4);
    assert.ok(opts.every((o) => !/^(der|die|das)\s/i.test(o.label)));
  });

  it('offers a wrong-article noun twin only from Learned Type', () => {
    const garden = {
      id: 'n-garden',
      word: 'Garten',
      meaning: 'garden',
      pos: 'noun',
      trait: 'der',
      level: 9,
      domain: 'nouns',
    };
    assert.equal(meaningArticleTrapEligible(garden, 2), false);
    assert.equal(meaningArticleTrapEligible(garden, 3), true);
    assert.equal(meaningArticleTrapEligible({ word: 'baden', pos: 'verb' }, 5), false);

    const distractors = [
      { id: 'n2', word: 'Tür', meaning: 'door', pos: 'noun', trait: 'die' },
      { id: 'n3', word: 'Haus', meaning: 'house', pos: 'noun', trait: 'das' },
      { id: 'n4', word: 'Gast', meaning: 'guest', pos: 'noun', trait: 'der' },
    ];
    const plain = buildMeaningMcOptions(garden, distractors, 'en-de');
    assert.equal(plain.length, 4);
    assert.equal(plain.filter((o) => /garten$/i.test(o.label)).length, 1);
    assert.ok(plain.some((o) => o.correct && o.label === 'der Garten'));

    const trapped = buildMeaningMcOptions(garden, distractors.slice(0, 2), 'en-de', {
      articleTrap: true,
    });
    assert.equal(trapped.length, 4);
    assert.equal(trapped.filter((o) => o.correct).length, 1);
    assert.ok(trapped.some((o) => o.correct && o.label === 'der Garten'));
    const trap = trapped.find((o) => o.articleTrap);
    assert.ok(trap);
    assert.equal(trap.correct, false);
    assert.match(trap.label, /^(die|das) Garten$/);
    assert.equal(trapped.filter((o) => /garten$/i.test(o.label)).length, 2);
  });

  it('mcMeaningGloss keeps every slash sense in the option label', () => {
    const w = { id: 'x', word: 'Station', meaning: 'stop / ward', trait: 'die', pos: 'noun' };
    assert.equal(primaryMeaningGloss(w), 'stop');
    assert.equal(mcMeaningGloss(w), 'stop / ward');
    const opts = buildMeaningMcOptions(w, [], 'de-en');
    assert.equal(opts[0].label, 'stop / ward');
  });

  it('stringSimilarity ranks German near-spellings higher', () => {
    assert.ok(stringSimilarity('Rechnung', 'Meinung') > stringSimilarity('Rechnung', 'helfen'));
  });

  it('German answers require article; bare lemma nudges missingArticle', () => {
    const n = {
      word: 'Zeitung',
      pos: 'noun',
      trait: 'die',
      meaning: 'newspaper',
    };
    assert.equal(formatGermanLemmaWithArticle(n), 'die Zeitung');
    assert.ok(answersMatchAcceptSet('die Zeitung', getLemmaAcceptSet(n)));
    assert.equal(answersMatchAcceptSet('Zeitung', getLemmaAcceptSet(n)), false);
    const miss = scoreTypedGermanAnswer('zeitung', n);
    assert.equal(miss.correct, false);
    assert.equal(miss.missingArticle, true);
    assert.equal(miss.article, 'die');
    assert.equal(scoreTypedGermanAnswer('die Zeitung', n).correct, true);
  });

  it('wrong article is a miss, not a missing-article nudge', () => {
    const n = {
      word: 'Statue',
      pos: 'noun',
      trait: 'die',
      meaning: 'statue',
    };
    const wrong = scoreTypedGermanAnswer('das Statue', n);
    assert.equal(wrong.correct, false);
    assert.equal(wrong.wrongArticle, true);
    assert.equal(wrong.missingArticle, undefined);
    assert.equal(wrong.article, 'die');
    assert.equal(scoreTypedGermanAnswer('der Statue', n).missingArticle, undefined);
  });

  it('EN→DE sister nudge: Kiste vs Kasten, Karte vs Fahrkarte', () => {
    const kasten = { word: 'Kasten', meaning: 'rigid box', trait: 'der', pos: 'noun' };
    const fahrkarte = {
      word: 'Fahrkarte',
      meaning: 'fare ticket / train ticket',
      trait: 'die',
      pos: 'noun',
    };
    const sister = matchSisterGermanAnswer('die Kiste', kasten);
    assert.equal(sister?.kind, 'sister');
    assert.equal(sister?.typedLemma, 'Kiste');
    assert.equal(matchSisterGermanAnswer('der Kasten', kasten), null);
    const card = matchSisterGermanAnswer('Karte', fahrkarte);
    assert.equal(card?.kind, 'sister');
    assert.equal(card?.typedLemma, 'Karte');
  });

  it('DE→EN sense + same-article homograph nudge', () => {
    const decke = { word: 'Decke', meaning: 'blanket', trait: 'die', pos: 'noun' };
    const bank = { word: 'Bank', meaning: 'bench', trait: 'die', pos: 'noun' };
    const ceil = matchSecondarySenseEnglish('ceiling', decke);
    assert.equal(ceil?.kind, 'sense');
    assert.equal(ceil?.senseId, 'ceiling');
    assert.equal(matchSecondarySenseEnglish('blanket', decke), null);
    const finance = matchSecondarySenseEnglish('bank', bank);
    assert.equal(finance?.kind, 'homograph');
    assert.equal(finance?.id, 'bank_finance');
    assert.ok(glossMatchCandidates('bank (finance)').has('bank'));
  });
});
