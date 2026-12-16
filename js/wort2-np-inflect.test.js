import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  definiteArticle,
  indefiniteArticle,
  inflectNp,
  inflectNounSingular,
  isMassNoun,
} from './wort2-np-inflect.js';

describe('wort2-np-inflect', () => {
  it('definite articles by gender × case', () => {
    assert.equal(definiteArticle('der', 'nom'), 'der');
    assert.equal(definiteArticle('der', 'acc'), 'den');
    assert.equal(definiteArticle('der', 'dat'), 'dem');
    assert.equal(definiteArticle('die', 'dat'), 'der');
    assert.equal(definiteArticle('das', 'acc'), 'das');
    assert.equal(definiteArticle('das', 'dat'), 'dem');
  });

  it('indefinite articles by gender × case', () => {
    assert.equal(indefiniteArticle('der', 'acc'), 'einen');
    assert.equal(indefiniteArticle('die', 'dat'), 'einer');
    assert.equal(indefiniteArticle('das', 'dat'), 'einem');
  });

  it('inflects regular definite NPs', () => {
    const buero = { id: 'n.buero', word: 'Büro', trait: 'das' };
    const dat = inflectNp({ noun: buero, case: 'dat', article: 'def' });
    const acc = inflectNp({ noun: buero, case: 'acc', article: 'def' });
    assert.equal(dat.surface, 'dem Büro');
    assert.equal(acc.surface, 'das Büro');
  });

  it('inflects weak masculine Name', () => {
    const name = { word: 'Name', trait: 'der' };
    assert.equal(inflectNounSingular(name, 'acc'), 'Namen');
    assert.equal(inflectNp({ noun: name, case: 'dat', article: 'def' }).surface, 'dem Namen');
  });

  it('refuses indefinite mass nouns', () => {
    assert.equal(isMassNoun({ word: 'Zucker', trait: 'der' }), true);
    assert.equal(
      inflectNp({ noun: { word: 'Zucker', trait: 'der' }, case: 'acc', article: 'indef' }),
      null,
    );
  });
});
