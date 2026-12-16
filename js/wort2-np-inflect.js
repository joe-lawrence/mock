/**
 * Shared NP inflection for two-way / prep phrases.
 * Refuse unsupported lemmas rather than guessing.
 */

/** Mass / uncountable lemmas — no default ein/einen/einem count phrases. */
export const MASS_NOUNS = new Set(
  [
    'Milch',
    'Wasser',
    'Brot',
    'Käse',
    'Reis',
    'Zucker',
    'Geld',
    'Fleisch',
    'Obst',
    'Gemüse',
    'Butter',
    'Salz',
    'Mehl',
    'Öl',
    'Kaffee',
    'Tee',
    'Wein',
    'Bier',
    'Saft',
    'Essen',
    'Hunger',
    'Durst',
    'Wetter',
    'Regen',
    'Schnee',
    'Müll',
    'Wäsche',
    'Kleidung',
    'Möbel',
    'Gepäck',
    'Kleingeld',
    'Wechselgeld',
  ].map((w) => w.toLowerCase()),
);

/**
 * Weak masculine (n-nouns): Acc/Dat singular add -(e)n.
 * Value is the Acc/Dat singular stem+ending surface (without article).
 */
const WEAK_MASC_ACC_DAT = new Map(
  Object.entries({
    Name: 'Namen',
    Junge: 'Jungen',
    Herr: 'Herrn',
    Mensch: 'Menschen',
    Student: 'Studenten',
    Nachbar: 'Nachbarn',
    Kunde: 'Kunden',
    Kollege: 'Kollegen',
    Experte: 'Experten',
    Löwe: 'Löwen',
    Affe: 'Affen',
    Riese: 'Riesen',
    Prinz: 'Prinzen',
    Bauer: 'Bauern',
    Nachbarin: null, // feminine — not weak masc
  }).filter(([, v]) => v),
);

const CASES = new Set(['nom', 'acc', 'dat']);
const ARTICLES = new Set(['def', 'indef', 'none']);

function genderKey(articleOrTrait) {
  const t = String(articleOrTrait || '').trim().toLowerCase();
  if (t === 'der' || t === 'm' || t === 'masc') return 'm';
  if (t === 'die' || t === 'f' || t === 'fem') return 'f';
  if (t === 'das' || t === 'n' || t === 'neut') return 'n';
  return null;
}

function lemmaOf(noun) {
  if (!noun) return '';
  if (typeof noun === 'string') return noun.trim();
  return String(noun.word || noun.lemma || '').trim();
}

function genderOf(noun) {
  if (!noun || typeof noun === 'string') return null;
  return genderKey(noun.trait) || genderKey(noun.genderArticle) || genderKey(noun.article);
}

/** Definite article for gender × case (singular). */
export function definiteArticle(gender, grammaticalCase) {
  const g = genderKey(gender);
  const c = String(grammaticalCase || '').toLowerCase();
  if (!g || !CASES.has(c)) return null;
  if (c === 'nom') return g === 'm' ? 'der' : g === 'f' ? 'die' : 'das';
  if (c === 'acc') return g === 'm' ? 'den' : g === 'f' ? 'die' : 'das';
  if (c === 'dat') return g === 'm' ? 'dem' : g === 'f' ? 'der' : 'dem';
  return null;
}

/** Indefinite article for gender × case (singular). */
export function indefiniteArticle(gender, grammaticalCase) {
  const g = genderKey(gender);
  const c = String(grammaticalCase || '').toLowerCase();
  if (!g || !CASES.has(c)) return null;
  if (c === 'nom') return g === 'm' ? 'ein' : g === 'f' ? 'eine' : 'ein';
  if (c === 'acc') return g === 'm' ? 'einen' : g === 'f' ? 'eine' : 'ein';
  if (c === 'dat') return g === 'm' ? 'einem' : g === 'f' ? 'einer' : 'einem';
  return null;
}

/**
 * Singular noun surface for Acc/Dat (handles a small weak-masc table).
 * @returns {string|null}
 */
export function inflectNounSingular(noun, grammaticalCase) {
  const lemma = lemmaOf(noun);
  if (!lemma) return null;
  const c = String(grammaticalCase || '').toLowerCase();
  if (!CASES.has(c)) return null;
  if (c === 'nom') return lemma;

  const g = genderOf(noun) || genderKey(noun);
  if (g === 'm') {
    const weak = WEAK_MASC_ACC_DAT.get(lemma);
    if (weak) return weak;
  }
  return lemma;
}

/**
 * @param {{
 *   lemmaId?: string,
 *   noun: object|string,
 *   case: 'nom'|'acc'|'dat',
 *   article?: 'def'|'indef'|'none',
 * }} opts
 * @returns {{ surface: string, parts: { article: string, noun: string }, case: string } | null}
 */
export function inflectNp(opts) {
  const grammaticalCase = String(opts?.case || '').toLowerCase();
  const articleKind = String(opts?.article || 'def').toLowerCase();
  if (!CASES.has(grammaticalCase) || !ARTICLES.has(articleKind)) return null;

  const noun = opts.noun;
  const lemma = lemmaOf(noun);
  if (!lemma) return null;

  const gender = genderOf(noun);
  if (!gender && articleKind !== 'none') return null;

  if (articleKind === 'indef' && MASS_NOUNS.has(lemma.toLowerCase())) {
    return null;
  }

  const nounSurface = inflectNounSingular(noun, grammaticalCase);
  if (!nounSurface) return null;

  let article = '';
  if (articleKind === 'def') {
    article = definiteArticle(gender, grammaticalCase);
    if (!article) return null;
  } else if (articleKind === 'indef') {
    article = indefiniteArticle(gender, grammaticalCase);
    if (!article) return null;
  }

  const parts = { article, noun: nounSurface };
  const surface = article ? `${article} ${nounSurface}` : nounSurface;
  return { surface, parts, case: grammaticalCase, lemmaId: opts.lemmaId || noun?.id || null };
}

export function isMassNoun(noun) {
  return MASS_NOUNS.has(lemmaOf(noun).toLowerCase());
}
