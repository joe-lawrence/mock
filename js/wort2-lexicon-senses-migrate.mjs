/**
 * One-shot: senses[], entry ids, homograph splits, box sister cluster,
 * rewrite lexicon index helpers.
 *
 * Usage: node mock/js/wort2-lexicon-senses-migrate.mjs
 */
import fs from 'node:fs';
import {
  LEXICON_ENTRIES,
  SISTER_CLUSTERS,
} from './wort2-lexicon.js';

function jsString(s) {
  return JSON.stringify(s == null ? '' : String(s));
}

function slug(lemma) {
  return String(lemma)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function defaultId(e) {
  if (e.id) return e.id;
  if (e.forms) return `${slug(e.lemma)}_person`;
  const g =
    e.article === 'der' ? 'm' : e.article === 'die' ? 'f' : e.article === 'das' ? 'n' : 'x';
  return `${slug(e.lemma)}_${g}`;
}

function clonePlural(p) {
  if (p === 'skip') return 'skip';
  if (p?.form) return { form: p.form, stem: p.stem || '', ending: p.ending };
  return null;
}

function cloneExamples(examples) {
  return (examples || []).map((x) => ({ de: x.de, en: x.en || '' }));
}

function serializePlural(p) {
  if (p === 'skip') return `'skip'`;
  if (p?.form) {
    return `Object.freeze({ form: ${jsString(p.form)}, stem: ${jsString(p.stem)}, ending: ${jsString(p.ending)} })`;
  }
  return 'null';
}

function serializeExamples(examples) {
  if (!examples?.length) return 'Object.freeze([])';
  return `Object.freeze([${examples
    .map((x) => `Object.freeze({ de: ${jsString(x.de)}, en: ${jsString(x.en)} })`)
    .join(', ')}])`;
}

function serializeSenses(senses) {
  if (!senses?.length) return null;
  return `Object.freeze([${senses
    .map((s) => {
      const bits = [`id: ${jsString(s.id)}`, `en: ${jsString(s.en)}`];
      if (s.examples?.length) bits.push(`examples: ${serializeExamples(s.examples)}`);
      return `Object.freeze({ ${bits.join(', ')} })`;
    })
    .join(', ')}])`;
}

function serializeForm(f) {
  return `Object.freeze({\n      article: ${jsString(f.article)},\n      form: ${jsString(f.form)},\n      plural: ${serializePlural(f.plural)},\n      examples: ${serializeExamples(f.examples || [])}\n    })`;
}

function serializeEntry(e) {
  const parts = [
    `id: ${jsString(e.id)}`,
    `lemma: ${jsString(e.lemma)}`,
    `pos: ${jsString(e.pos || 'noun')}`,
  ];
  if (e.homographGroupId) parts.push(`homographGroupId: ${jsString(e.homographGroupId)}`);
  if (e.browseOnly) parts.push('browseOnly: true');
  if (e.forms) {
    parts.push('article: null');
    parts.push(`gloss: Object.freeze({ en: ${jsString(e.gloss?.en || '')} })`);
    parts.push(`examples: ${serializeExamples(e.examples || [])}`);
    parts.push('plural: null');
    parts.push(
      `forms: Object.freeze({\n    masculine: ${serializeForm(e.forms.masculine)},\n    feminine: ${serializeForm(e.forms.feminine)}\n  })`
    );
  } else {
    parts.push(e.article ? `article: ${jsString(e.article)}` : 'article: null');
    parts.push(`gloss: Object.freeze({ en: ${jsString(e.gloss?.en || '')} })`);
    parts.push(`examples: ${serializeExamples(e.examples || [])}`);
    parts.push(`plural: ${serializePlural(e.plural)}`);
  }
  if (e.primarySenseId) parts.push(`primarySenseId: ${jsString(e.primarySenseId)}`);
  const sensesSer = serializeSenses(e.senses);
  if (sensesSer) parts.push(`senses: ${sensesSer}`);
  if (e.note) parts.push(`note: ${jsString(e.note)}`);
  const ids = e.sisterClusterIds || [];
  parts.push(
    ids.length
      ? `sisterClusterIds: Object.freeze([${ids.map(jsString).join(', ')}])`
      : 'sisterClusterIds: Object.freeze([])'
  );
  return `  Object.freeze({\n    ${parts.join(',\n    ')}\n  })`;
}

/** lemma → patch */
const SENSE_PATCHES = {
  Decke: {
    gloss: 'blanket',
    primarySenseId: 'bedding',
    senses: [
      { id: 'bedding', en: 'blanket' },
      { id: 'ceiling', en: 'ceiling' },
    ],
  },
  Fach: {
    gloss: 'compartment',
    primarySenseId: 'compartment',
    senses: [
      { id: 'compartment', en: 'compartment / cubby' },
      { id: 'subject', en: 'school subject / field' },
    ],
  },
  Tasche: {
    gloss: 'bag / handbag',
    primarySenseId: 'bag',
    senses: [
      { id: 'bag', en: 'bag / handbag' },
      { id: 'pocket', en: 'pocket' },
    ],
  },
  Schirm: {
    gloss: 'umbrella',
    primarySenseId: 'umbrella',
    senses: [
      { id: 'umbrella', en: 'umbrella' },
      { id: 'screen', en: 'screen / shade' },
    ],
  },
  Platz: {
    gloss: 'place / square / seat',
    primarySenseId: 'place',
    senses: [
      { id: 'place', en: 'place / square / seat' },
      { id: 'square', en: 'town square' },
      { id: 'seat', en: 'seat / spot' },
    ],
  },
  Marke: {
    gloss: 'brand',
    primarySenseId: 'brand',
    senses: [
      { id: 'brand', en: 'brand / make' },
      { id: 'stamp', en: 'postage stamp' },
    ],
  },
  Eis: {
    gloss: 'ice cream',
    primarySenseId: 'icecream',
    senses: [
      { id: 'icecream', en: 'ice cream' },
      { id: 'ice', en: 'ice' },
    ],
  },
  Post: {
    gloss: 'mail / post office',
    primarySenseId: 'mail',
    senses: [
      { id: 'mail', en: 'mail / post' },
      { id: 'office', en: 'post office' },
    ],
  },
  Station: {
    gloss: 'stop',
    primarySenseId: 'stop',
    senses: [
      { id: 'stop', en: 'transit stop' },
      { id: 'ward', en: 'hospital ward' },
    ],
  },
  Deckel: {
    gloss: 'lid',
    primarySenseId: 'lid',
    senses: [
      { id: 'lid', en: 'lid / cover' },
      { id: 'coaster', en: 'beer coaster' },
    ],
  },
  Gesellschaft: {
    gloss: 'society',
    primarySenseId: 'society',
    senses: [
      { id: 'society', en: 'society' },
      { id: 'company', en: 'company / companionship' },
    ],
  },
  Rezept: {
    gloss: 'prescription',
    primarySenseId: 'prescription',
    senses: [
      { id: 'prescription', en: 'prescription' },
      { id: 'recipe', en: 'recipe' },
    ],
  },
  Schlange: {
    gloss: 'queue / line',
    primarySenseId: 'queue',
    senses: [
      { id: 'queue', en: 'queue / line' },
      { id: 'snake', en: 'snake' },
    ],
  },
  Schalter: {
    gloss: 'service counter',
    primarySenseId: 'counter',
    senses: [
      { id: 'counter', en: 'service counter' },
      { id: 'switch', en: 'light switch' },
    ],
  },
  Botschaft: {
    gloss: 'message',
    primarySenseId: 'message',
    senses: [
      { id: 'message', en: 'message' },
      { id: 'embassy', en: 'embassy' },
    ],
  },
  Preis: {
    gloss: 'price',
    primarySenseId: 'price',
    senses: [
      { id: 'price', en: 'price' },
      { id: 'prize', en: 'prize / award' },
    ],
  },
  Karte: {
    gloss: 'card',
    primarySenseId: 'card',
    senses: [
      { id: 'card', en: 'card' },
      { id: 'map', en: 'map' },
      { id: 'menu', en: 'menu' },
      { id: 'ticket', en: 'ticket' },
    ],
  },
  Stunde: {
    gloss: 'hour',
    primarySenseId: 'hour',
    senses: [
      { id: 'hour', en: 'hour' },
      { id: 'lesson', en: 'lesson / class' },
    ],
  },
  Schein: {
    gloss: 'banknote',
    primarySenseId: 'banknote',
    senses: [
      { id: 'banknote', en: 'banknote' },
      { id: 'permit', en: 'permit / license' },
      { id: 'glow', en: 'shine / glow' },
    ],
  },
  Hahn: {
    gloss: 'tap / faucet',
    primarySenseId: 'tap',
    senses: [
      { id: 'tap', en: 'tap / faucet' },
      { id: 'rooster', en: 'rooster' },
    ],
  },
  Strauß: {
    gloss: 'bouquet',
    primarySenseId: 'bouquet',
    senses: [
      { id: 'bouquet', en: 'bouquet' },
      { id: 'ostrich', en: 'ostrich' },
    ],
  },
  Schild: {
    gloss: 'sign',
    primarySenseId: 'sign',
    senses: [{ id: 'sign', en: 'sign' }],
  },
  Bank: {
    gloss: 'bench',
    primarySenseId: 'bench',
    senses: [{ id: 'bench', en: 'bench' }],
  },
  See: {
    gloss: 'lake',
    primarySenseId: 'lake',
    senses: [{ id: 'lake', en: 'lake' }],
  },
  Band: {
    gloss: 'belt / ribbon',
    primarySenseId: 'ribbon',
    senses: [{ id: 'ribbon', en: 'belt / ribbon' }],
  },
};

const HOMOGRAPHS = [
  {
    id: 'schild_m',
    lemma: 'Schild',
    homographGroupId: 'schild',
    browseOnly: true,
    pos: 'noun',
    article: 'der',
    gloss: { en: 'shield' },
    examples: [{ de: 'Der Schild hängt an der Wand.', en: 'The shield hangs on the wall.' }],
    plural: { form: 'Schilde', stem: 'Schild', ending: 'e' },
    primarySenseId: 'shield',
    senses: [{ id: 'shield', en: 'shield' }],
    sisterClusterIds: [],
  },
  {
    id: 'bank_finance',
    lemma: 'Bank',
    homographGroupId: 'bank',
    browseOnly: true,
    pos: 'noun',
    article: 'die',
    gloss: { en: 'bank (finance)' },
    examples: [{ de: 'Die Bank ist geschlossen.', en: 'The bank is closed.' }],
    plural: { form: 'Banken', stem: 'Bank', ending: 'en' },
    primarySenseId: 'finance',
    senses: [{ id: 'finance', en: 'bank (finance)' }],
    sisterClusterIds: [],
  },
  {
    id: 'see_f',
    lemma: 'See',
    homographGroupId: 'see',
    browseOnly: true,
    pos: 'noun',
    article: 'die',
    gloss: { en: 'sea / ocean' },
    examples: [{ de: 'Die See ist rau.', en: 'The sea is rough.' }],
    plural: { form: 'Seen', stem: 'See', ending: 'n' },
    primarySenseId: 'sea',
    senses: [{ id: 'sea', en: 'sea / ocean' }],
    sisterClusterIds: [],
  },
  {
    id: 'band_m',
    lemma: 'Band',
    homographGroupId: 'band',
    browseOnly: true,
    pos: 'noun',
    article: 'der',
    gloss: { en: 'volume (book)' },
    examples: [{ de: 'Der Band ist dick.', en: 'The volume is thick.' }],
    plural: { form: 'Bände', stem: 'Bänd', ending: 'e' },
    primarySenseId: 'volume',
    senses: [{ id: 'volume', en: 'volume (book)' }],
    sisterClusterIds: [],
  },
  {
    id: 'band_f',
    lemma: 'Band',
    homographGroupId: 'band',
    browseOnly: true,
    pos: 'noun',
    article: 'die',
    gloss: { en: 'band (music)' },
    examples: [{ de: 'Die Band spielt laut.', en: 'The band plays loudly.' }],
    plural: { form: 'Bands', stem: 'Band', ending: 's' },
    primarySenseId: 'music',
    senses: [{ id: 'music', en: 'band (music)' }],
    sisterClusterIds: [],
  },
];

const byLemma = new Map();
for (const raw of LEXICON_ENTRIES) {
  const e = {
    ...raw,
    id: defaultId(raw),
    gloss: { en: raw.gloss?.en || '' },
    examples: cloneExamples(raw.examples),
    plural: clonePlural(raw.plural),
    sisterClusterIds: [...(raw.sisterClusterIds || [])],
  };
  if (raw.forms) {
    e.forms = {
      masculine: {
        article: raw.forms.masculine.article,
        form: raw.forms.masculine.form,
        plural: clonePlural(raw.forms.masculine.plural),
        examples: cloneExamples(raw.forms.masculine.examples),
      },
      feminine: {
        article: raw.forms.feminine.article,
        form: raw.forms.feminine.form,
        plural: clonePlural(raw.forms.feminine.plural),
        examples: cloneExamples(raw.forms.feminine.examples),
      },
    };
    e.article = null;
    e.plural = null;
  }
  const patch = SENSE_PATCHES[e.lemma];
  if (patch) {
    e.gloss = { en: patch.gloss };
    e.primarySenseId = patch.primarySenseId;
    e.senses = patch.senses.map((s) => ({ ...s }));
    if (e.lemma === 'Schild') {
      e.id = 'schild_n';
      e.homographGroupId = 'schild';
    }
    if (e.lemma === 'Bank') {
      e.id = 'bank_bench';
      e.homographGroupId = 'bank';
    }
    if (e.lemma === 'See') {
      e.id = 'see_m';
      e.homographGroupId = 'see';
    }
    if (e.lemma === 'Band') {
      e.id = 'band_n';
      e.homographGroupId = 'band';
      e.sisterClusterIds = [...new Set([...e.sisterClusterIds, 'belt'])];
    }
  }
  // First wins for same lemma before homographs appended
  if (!byLemma.has(e.lemma)) byLemma.set(e.lemma, e);
  else {
    // keep existing primary; ignore duplicate from source
  }
}

const entries = [...byLemma.values()];
for (const h of HOMOGRAPHS) {
  entries.push({
    ...h,
    gloss: { en: h.gloss.en },
    examples: cloneExamples(h.examples),
    plural: clonePlural(h.plural),
    senses: h.senses.map((s) => ({ ...s })),
    sisterClusterIds: [...(h.sisterClusterIds || [])],
  });
}

entries.sort((a, b) => {
  const c = a.lemma.localeCompare(b.lemma, 'de');
  if (c !== 0) return c;
  return String(a.id).localeCompare(String(b.id));
});

const clusters = [
  ...SISTER_CLUSTERS.map((c) => ({
    id: c.id,
    tier: c.tier,
    lemmas: [...c.lemmas],
  })),
  { id: 'box', tier: 'A', lemmas: ['Kasten', 'Kiste', 'Schachtel'] },
];
// dedupe box if somehow present
const seenC = new Set();
const clustersOut = [];
for (const c of clusters) {
  if (seenC.has(c.id)) continue;
  seenC.add(c.id);
  clustersOut.push(c);
}

// Keep entry.sisterClusterIds in sync with SISTER_CLUSTERS (browse/debug).
const clusterIdsByLemma = new Map();
for (const c of clustersOut) {
  for (const lemma of c.lemmas) {
    if (!clusterIdsByLemma.has(lemma)) clusterIdsByLemma.set(lemma, []);
    clusterIdsByLemma.get(lemma).push(c.id);
  }
}
for (const e of entries) {
  const fromClusters = clusterIdsByLemma.get(e.lemma) || [];
  if (!fromClusters.length) continue;
  e.sisterClusterIds = [...new Set([...(e.sisterClusterIds || []), ...fromClusters])];
}

function serializeClusters() {
  return `export const SISTER_CLUSTERS = Object.freeze([\n${clustersOut
    .map((c) => {
      const lemmas = c.lemmas.map(jsString).join(', ');
      return `  Object.freeze({ id: ${jsString(c.id)}, tier: ${jsString(c.tier)}, lemmas: Object.freeze([${lemmas}]) }),`;
    })
    .join('\n')}\n]);\n`;
}

const helpers = `
function formsSurfaces(entry) {
  const out = [];
  if (entry?.forms?.masculine?.form) out.push(entry.forms.masculine.form);
  if (entry?.forms?.feminine?.form) out.push(entry.forms.feminine.form);
  return out;
}

function entrySurfaces(entry) {
  const forms = formsSurfaces(entry);
  if (forms.length) return forms;
  return entry?.lemma ? [entry.lemma] : [];
}

function normalizeSenses(entry) {
  if (Array.isArray(entry.senses) && entry.senses.length) {
    return entry.senses.map((s) =>
      Object.freeze({
        id: s.id,
        en: s.en,
        examples: Object.freeze(cloneEx(s.examples || [])),
      })
    );
  }
  const en = entry.gloss?.en || '';
  if (!en) return [];
  return [
    Object.freeze({
      id: entry.primarySenseId || 'primary',
      en,
      examples: Object.freeze(cloneEx(entry.examples || [])),
    }),
  ];
}

function cloneEx(examples) {
  return (examples || []).map((x) => Object.freeze({ de: x.de, en: x.en || '' }));
}

/**
 * Resolve a surface spelling to its drill-primary lexicon entry + gendered form.
 */
export function resolveLexiconSurface(surface, { article = null } = {}) {
  if (!surface) return null;
  const all = LEXICON_HOMOGRAPHS_BY_LEMMA.get(surface) || [];
  let entry =
    (article && all.find((e) => e.article === article)) ||
    LEXICON_BY_SURFACE.get(surface) ||
    LEXICON_BY_LEMMA.get(surface) ||
    all.find((e) => !e.browseOnly) ||
    all[0] ||
    null;
  if (!entry) return null;
  if (entry.forms) {
    if (entry.forms.masculine?.form === surface) {
      return { entry, gender: 'masculine', form: entry.forms.masculine };
    }
    if (entry.forms.feminine?.form === surface) {
      return { entry, gender: 'feminine', form: entry.forms.feminine };
    }
    if (entry.lemma === surface) {
      return { entry, gender: 'masculine', form: entry.forms.masculine };
    }
  }
  return { entry, gender: null, form: null };
}

export function sistersForLemma(lemma, clusters = SISTER_CLUSTERS) {
  let head = lemma;
  const hit = resolveLexiconSurface(lemma)?.entry;
  if (hit?.lemma) head = hit.lemma;
  const out = new Set();
  for (const c of clusters) {
    if (!c.lemmas.includes(head)) continue;
    for (const other of c.lemmas) {
      if (other !== head) out.add(other);
    }
  }
  return [...out].sort((a, b) => a.localeCompare(b, 'de'));
}

export function buildLexiconIndex(rawEntries = LEXICON_ENTRIES) {
  const byId = new Map();
  const byLemmaAll = new Map();
  const bySurface = new Map();
  const entries = [];

  for (const raw of rawEntries) {
    const lemma = raw.lemma;
    if (!lemma) continue;
    const id = raw.id || String(lemma);
    if (byId.has(id)) continue;

    const senses = normalizeSenses(raw);
    const primarySenseId = raw.primarySenseId || senses[0]?.id || 'primary';
    const entry = Object.freeze({
      ...raw,
      id,
      primarySenseId,
      senses: Object.freeze(senses),
      browseOnly: !!raw.browseOnly,
      sisterClusterIds: Object.freeze([...(raw.sisterClusterIds || [])]),
      sisters: Object.freeze([]),
      homographs: Object.freeze([]),
    });
    byId.set(id, entry);
    if (!byLemmaAll.has(lemma)) byLemmaAll.set(lemma, []);
    byLemmaAll.get(lemma).push(entry);
    entries.push(entry);
  }

  // Attach sisters + homographs
  const finalized = entries.map((entry) => {
    const sisters = sistersForLemma(entry.lemma);
    let homographs = [];
    if (entry.homographGroupId) {
      homographs = entries
        .filter(
          (e) =>
            e.homographGroupId === entry.homographGroupId && e.id !== entry.id
        )
        .map((e) => e.id);
    } else {
      const sibs = byLemmaAll.get(entry.lemma) || [];
      homographs = sibs.filter((e) => e.id !== entry.id).map((e) => e.id);
    }
    return Object.freeze({
      ...entry,
      sisters: Object.freeze(sisters),
      homographs: Object.freeze(homographs),
    });
  });

  const byId2 = new Map();
  const byLemmaAll2 = new Map();
  const byLemma = new Map();
  const bySurface2 = new Map();

  for (const entry of finalized) {
    byId2.set(entry.id, entry);
    if (!byLemmaAll2.has(entry.lemma)) byLemmaAll2.set(entry.lemma, []);
    byLemmaAll2.get(entry.lemma).push(entry);
    for (const s of entrySurfaces(entry)) {
      // Prefer non-browseOnly for bare surface map
      const prev = bySurface2.get(s);
      if (!prev || (prev.browseOnly && !entry.browseOnly)) {
        bySurface2.set(s, entry);
      }
    }
  }

  for (const [lemma, list] of byLemmaAll2) {
    const primary = list.find((e) => !e.browseOnly) || list[0];
    byLemma.set(lemma, primary);
  }

  return {
    entries: Object.freeze(finalized),
    byId: byId2,
    byLemma,
    byLemmaAll: byLemmaAll2,
    bySurface: bySurface2,
  };
}

const _index = buildLexiconIndex();
export const LEXICON_BY_ID = _index.byId;
export const LEXICON_BY_LEMMA = _index.byLemma;
export const LEXICON_HOMOGRAPHS_BY_LEMMA = _index.byLemmaAll;
export const LEXICON_BY_SURFACE = _index.bySurface;
export const LEXICON_INDEX_ENTRIES = _index.entries;

export function getLexiconEntry(lemmaOrId) {
  if (!lemmaOrId) return null;
  return (
    LEXICON_BY_ID.get(lemmaOrId) ||
    LEXICON_BY_SURFACE.get(lemmaOrId) ||
    LEXICON_BY_LEMMA.get(lemmaOrId) ||
    null
  );
}

export function getLexiconHomographs(lemma) {
  if (!lemma) return [];
  return [...(LEXICON_HOMOGRAPHS_BY_LEMMA.get(lemma) || [])];
}
`;

// Fix helpers - sistersForLemma uses resolveLexiconSurface which uses maps before init.
// Inline sisters from clusters only during build using lemma string.

const helpersFixed = helpers.replace(
  `export function sistersForLemma(lemma, clusters = SISTER_CLUSTERS) {
  let head = lemma;
  const hit = resolveLexiconSurface(lemma)?.entry;
  if (hit?.lemma) head = hit.lemma;
  const out = new Set();
  for (const c of clusters) {
    if (!c.lemmas.includes(head)) continue;
    for (const other of c.lemmas) {
      if (other !== head) out.add(other);
    }
  }
  return [...out].sort((a, b) => a.localeCompare(b, 'de'));
}`,
  `export function sistersForLemma(lemma, clusters = SISTER_CLUSTERS) {
  const head = lemma;
  const out = new Set();
  for (const c of clusters) {
    if (!c.lemmas.includes(head)) continue;
    for (const other of c.lemmas) {
      if (other !== head) out.add(other);
    }
  }
  return [...out].sort((a, b) => a.localeCompare(b, 'de'));
}`
);

const header = `/**
 * WortMatch canonical lemma lexicon (gloss, examples, plurals, sisters, senses).
 *
 * gloss.en = primary drill/pack string. Optional senses[] for browse + routing.
 * Homographs with different article/plural are separate entries (see browseOnly).
 */

`;

fs.writeFileSync(
  new URL('./wort2-lexicon.js', import.meta.url),
  `${header}${serializeClusters()}
export const LEXICON_ENTRIES = Object.freeze([
${entries.map(serializeEntry).join(',\n')}
]);
${helpersFixed}
`
);

console.log(
  'entries',
  entries.length,
  'with senses',
  entries.filter((e) => e.senses?.length).length,
  'browseOnly',
  entries.filter((e) => e.browseOnly).length,
  'clusters',
  clustersOut.length
);
