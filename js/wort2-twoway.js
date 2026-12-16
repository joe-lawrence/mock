/**
 * Two-way preposition (Wechselpräposition) sort helpers:
 * Location (Dat · Wo?) vs Destination (Acc · Wohin?).
 */
import { inflectNp, isMassNoun } from './wort2-np-inflect.js';

export const TWOWAY_MIN_CONTEXT_NOUNS = 4;
export const TWOWAY_TRAITS = ['Loc', 'Dest'];

/** Preps that participate in Location/Destination phrase rounds (not zwischen). */
export const TWOWAY_PHRASE_PREPS = new Set([
  'in',
  'an',
  'auf',
  'unter',
  'über',
  'vor',
  'hinter',
  'neben',
]);

/** Contractions with fixed role for sort. */
export const TWOWAY_CONTRACTIONS = {
  im: { prep: 'in', role: 'Loc', article: 'dem' },
  ins: { prep: 'in', role: 'Dest', article: 'das' },
  am: { prep: 'an', role: 'Loc', article: 'dem' },
  ans: { prep: 'an', role: 'Dest', article: 'das' },
};

export function twowayCaseForRole(role) {
  return role === 'Dest' ? 'acc' : 'dat';
}

export function isTwowayPhraseTarget(entry) {
  if (!entry || entry.domain !== 'twoway') return false;
  if (entry.twowaySort === false) return false;
  const w = String(entry.word || '').toLowerCase();
  if (TWOWAY_CONTRACTIONS[w]) return true;
  return TWOWAY_PHRASE_PREPS.has(w);
}

/**
 * Context nouns eligible for unscored NP slots (Learned on sort and/or meaning).
 * @param {object[]} nouns
 * @param {(id: string) => number} getSortScore
 * @param {(id: string) => number} getMeaningScore
 */
export function eligibleTwowayContextNouns(nouns, getSortScore, getMeaningScore) {
  const out = [];
  for (const n of nouns || []) {
    if (!n || n.domain !== 'nouns' || n.pos !== 'noun') continue;
    if (n.rootOnly || n.browseOnly || n.sortExempt) continue;
    if (!['der', 'die', 'das'].includes(n.trait)) continue;
    if (isMassNoun(n)) continue;
    // Definite NP only in v1 templates — need a gender.
    const sortOk = (Number(getSortScore?.(n.id)) || 0) >= 3;
    const meaningOk = (Number(getMeaningScore?.(n.id)) || 0) >= 3;
    if (!sortOk && !meaningOk) continue;
    // Must be able to build Dat + Acc definite NPs.
    const dat = inflectNp({ noun: n, case: 'dat', article: 'def' });
    const acc = inflectNp({ noun: n, case: 'acc', article: 'def' });
    if (!dat || !acc) continue;
    out.push(n);
  }
  return out;
}

/**
 * Build surface for prep/contraction + definite NP.
 * @returns {{ surface: string, role: 'Loc'|'Dest', prepId: string, nounId: string } | null}
 */
export function buildTwowayPhrase(target, noun, role) {
  if (!target || !noun || (role !== 'Loc' && role !== 'Dest')) return null;
  const word = String(target.word || '').toLowerCase();
  const grammaticalCase = twowayCaseForRole(role);

  const contraction = TWOWAY_CONTRACTIONS[word];
  if (contraction) {
    if (contraction.role !== role) return null;
    // Contractions replaces prep+article; noun form still follows case.
    const np = inflectNp({ noun, case: grammaticalCase, article: 'def' });
    if (!np) return null;
    // Expect article match (dem/das) for the contraction; gender must fit.
    if (np.parts.article !== contraction.article) return null;
    return {
      surface: `${target.word} ${np.parts.noun}`,
      role,
      prepId: target.id,
      nounId: noun.id,
      contraction: true,
    };
  }

  if (!TWOWAY_PHRASE_PREPS.has(word)) return null;
  const np = inflectNp({ noun, case: grammaticalCase, article: 'def' });
  if (!np) return null;
  return {
    surface: `${target.word} ${np.surface}`,
    role,
    prepId: target.id,
    nounId: noun.id,
    contraction: false,
  };
}

/**
 * Build up to `count` unique phrase sortables (by surface).
 * Scores attach to target.id (prep/contraction).
 */
export function buildTwowaySortables(targets, nouns, count, rng = Math.random) {
  const pool = (targets || []).filter(isTwowayPhraseTarget);
  const nounPool = [...(nouns || [])];
  if (!pool.length || !nounPool.length || count < 1) return [];

  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const items = [];
  const usedSurfaces = new Set();
  const usedTargetIds = new Set();
  const attempts = shuffle(pool).flatMap((t) => {
    const w = String(t.word || '').toLowerCase();
    if (TWOWAY_CONTRACTIONS[w]) {
      return [{ target: t, role: TWOWAY_CONTRACTIONS[w].role }];
    }
    return [
      { target: t, role: 'Loc' },
      { target: t, role: 'Dest' },
    ];
  });

  for (const { target, role } of shuffle(attempts)) {
    if (items.length >= count) break;
    if (usedTargetIds.has(target.id)) continue;
    const noun = shuffle(nounPool)[0];
    if (!noun) continue;
    // Prefer a noun whose definite article matches contraction gender needs.
    let built = null;
    for (const n of shuffle(nounPool)) {
      built = buildTwowayPhrase(target, n, role);
      if (built) break;
    }
    if (!built || usedSurfaces.has(built.surface)) continue;
    usedSurfaces.add(built.surface);
    usedTargetIds.add(target.id);
    items.push({
      ...target,
      word: built.surface,
      lemmaWord: target.word,
      trait: built.role,
      twowayPhrase: true,
      twowayContextId: built.nounId,
      domain: 'twoway',
    });
  }

  // Ensure both columns represented when possible.
  const hasLoc = items.some((i) => i.trait === 'Loc');
  const hasDest = items.some((i) => i.trait === 'Dest');
  if (items.length >= 2 && (!hasLoc || !hasDest)) {
    // Try one replacement
    const need = !hasLoc ? 'Loc' : 'Dest';
    for (const target of shuffle(pool)) {
      if (usedTargetIds.has(target.id)) continue;
      for (const n of shuffle(nounPool)) {
        const built = buildTwowayPhrase(target, n, need);
        if (!built || usedSurfaces.has(built.surface)) continue;
        // Replace last item
        const dropped = items.pop();
        usedTargetIds.delete(dropped.id);
        usedSurfaces.delete(dropped.word);
        items.push({
          ...target,
          word: built.surface,
          lemmaWord: target.word,
          trait: built.role,
          twowayPhrase: true,
          twowayContextId: built.nounId,
          domain: 'twoway',
        });
        usedTargetIds.add(target.id);
        usedSurfaces.add(built.surface);
        break;
      }
      if (items.some((i) => i.trait === need)) break;
    }
  }

  return items;
}

export function twowayEligibilityNote(contextCount, targetCount) {
  if (targetCount < 1) return 'Select the Two-way prepositions pack';
  if (contextCount < TWOWAY_MIN_CONTEXT_NOUNS) {
    return `Need ${TWOWAY_MIN_CONTEXT_NOUNS}+ Learned nouns in selection for phrases (${contextCount} ok)`;
  }
  return '';
}
