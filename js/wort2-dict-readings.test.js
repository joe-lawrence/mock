import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildWort2Vocab } from './wort2-vocab.js';
import { buildDictionaryReadings } from './wort2-dict.js';

describe('buildDictionaryReadings', () => {
  const { DICTIONARY } = buildWort2Vocab();

  it('orders Decke senses with primary first', () => {
    const pages = buildDictionaryReadings(DICTIONARY.byLemma.get('Decke'));
    assert.equal(pages.length, 2);
    assert.equal(pages[0].kind, 'sense');
    assert.equal(pages[0].primary, true);
    assert.equal(pages[0].gloss, 'blanket');
    assert.equal(pages[1].gloss, 'ceiling');
    assert.equal(pages[1].primary, false);
    assert.equal(pages[0].article, 'die');
    assert.equal(pages[1].article, 'die');
    // Secondary senses must not inherit the primary entry example.
    assert.equal(pages[1].examples.length, 0);
    assert.ok(pages[0].examples.length >= 0);
  });

  it('secondary senses without authored examples stay empty', () => {
    for (const lemma of ['Decke', 'Rezept', 'Schlange']) {
      const pages = buildDictionaryReadings(DICTIONARY.byLemma.get(lemma));
      const secondary = pages.filter((p) => p.kind === 'sense' && !p.primary);
      assert.ok(secondary.length >= 1, lemma);
      for (const p of secondary) {
        assert.equal(p.examples.length, 0, `${lemma} ${p.gloss}`);
      }
    }
  });

  it('appends Bank finance homograph after bench sense', () => {
    const pages = buildDictionaryReadings(DICTIONARY.byLemma.get('Bank'));
    assert.ok(pages.length >= 2);
    assert.equal(pages[0].gloss, 'bench');
    assert.equal(pages[0].primary, true);
    assert.equal(pages[0].pluralForm, 'Bänke');
    const finance = pages.find((p) => p.kind === 'homograph');
    assert.ok(finance);
    assert.equal(finance.gloss, 'bank (finance)');
    assert.equal(finance.browseOnly, true);
    assert.equal(finance.pluralForm, 'Banken');
    assert.equal(finance.article, 'die');
  });

  it('Schild includes der shield browseOnly page', () => {
    const pages = buildDictionaryReadings(DICTIONARY.byLemma.get('Schild'));
    assert.equal(pages[0].gloss, 'sign');
    assert.equal(pages[0].article, 'das');
    const shield = pages.find((p) => p.kind === 'homograph');
    assert.ok(shield);
    assert.equal(shield.gloss, 'shield');
    assert.equal(shield.article, 'der');
    assert.equal(shield.pluralForm, 'Schilde');
  });

  it('single-sense word yields one page', () => {
    const pages = buildDictionaryReadings(DICTIONARY.byLemma.get('Wohnung'));
    assert.equal(pages.length, 1);
    assert.equal(pages[0].primary, true);
    assert.match(pages[0].gloss, /apartment/);
  });

  it('null entry yields empty list', () => {
    assert.deepEqual(buildDictionaryReadings(null), []);
  });
});
