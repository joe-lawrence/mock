import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTwowayPhrase,
  buildTwowaySortables,
  eligibleTwowayContextNouns,
  twowayEligibilityNote,
  TWOWAY_MIN_CONTEXT_NOUNS,
} from './wort2-twoway.js';

const inPrep = {
  id: 'vocab.twoway.in',
  domain: 'twoway',
  word: 'in',
  pos: 'prep',
  trait: 'Zwei',
};
const im = {
  id: 'vocab.twoway.im',
  domain: 'twoway',
  word: 'im',
  pos: 'contraction',
  trait: 'Loc',
};
const ins = {
  id: 'vocab.twoway.ins',
  domain: 'twoway',
  word: 'ins',
  pos: 'contraction',
  trait: 'Dest',
};
const buero = { id: 'n.buero', domain: 'nouns', pos: 'noun', word: 'Büro', trait: 'das' };
const tisch = { id: 'n.tisch', domain: 'nouns', pos: 'noun', word: 'Tisch', trait: 'der' };
const wand = { id: 'n.wand', domain: 'nouns', pos: 'noun', word: 'Wand', trait: 'die' };
const zucker = { id: 'n.zucker', domain: 'nouns', pos: 'noun', word: 'Zucker', trait: 'der' };

describe('wort2-twoway', () => {
  it('builds Loc/Dest phrases for in', () => {
    assert.equal(buildTwowayPhrase(inPrep, buero, 'Loc').surface, 'in dem Büro');
    assert.equal(buildTwowayPhrase(inPrep, buero, 'Dest').surface, 'in das Büro');
    assert.equal(buildTwowayPhrase(inPrep, tisch, 'Dest').surface, 'in den Tisch');
    assert.equal(buildTwowayPhrase(inPrep, wand, 'Loc').surface, 'in der Wand');
  });

  it('builds contractions only with matching gender/case', () => {
    assert.equal(buildTwowayPhrase(im, buero, 'Loc').surface, 'im Büro');
    assert.equal(buildTwowayPhrase(im, wand, 'Loc'), null); // dem ≠ der
    assert.equal(buildTwowayPhrase(ins, buero, 'Dest').surface, 'ins Büro');
    assert.equal(buildTwowayPhrase(ins, tisch, 'Dest'), null); // das ≠ den
  });

  it('filters context nouns by Learned scores and mass', () => {
    const scores = { 'n.buero': 4, 'n.tisch': 1, 'n.wand': 5, 'n.zucker': 8 };
    const meaning = { 'n.buero': 0, 'n.tisch': 0, 'n.wand': 0, 'n.zucker': 0 };
    const ok = eligibleTwowayContextNouns(
      [buero, tisch, wand, zucker],
      (id) => scores[id],
      (id) => meaning[id],
    );
    assert.deepEqual(
      ok.map((w) => w.id).sort(),
      ['n.buero', 'n.wand'],
    );
  });

  it('eligibility note requires pack + context nouns', () => {
    assert.match(twowayEligibilityNote(0, 0), /Two-way/);
    assert.match(twowayEligibilityNote(1, 5), /Learned nouns/);
    assert.equal(twowayEligibilityNote(TWOWAY_MIN_CONTEXT_NOUNS, 5), '');
  });

  it('builds a mixed Loc/Dest sortable set', () => {
    const nouns = [buero, tisch, wand];
    const items = buildTwowaySortables([inPrep, im, ins], nouns, 4, () => 0.3);
    assert.ok(items.length >= 2);
    assert.ok(items.every((i) => i.twowayPhrase && (i.trait === 'Loc' || i.trait === 'Dest')));
    assert.ok(items.some((i) => i.trait === 'Loc'));
    assert.ok(items.some((i) => i.trait === 'Dest'));
  });
});
