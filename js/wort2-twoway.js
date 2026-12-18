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

function toLemmaSet(words) {
  return new Set(words.map((w) => String(w).toLowerCase()));
}

/**
 * Curated spatial (Wo? / Wohin?) noun allowlists per base preposition.
 * Excludes temporal, abstract, person, animal, body-part, mass, and weak-masc
 * nouns not in the inflection table. Contractions inherit from their base prep.
 */
export const TWOWAY_CURATED_NOUNS = {
  in: toLemmaSet([
    // Rooms, buildings & interiors
    'Haus', 'Wohnhaus', 'Wohnung', 'Gebäude', 'Zimmer', 'Schlafzimmer', 'Wohnzimmer',
    'Esszimmer', 'Badezimmer', 'Bad', 'Küche', 'Keller', 'Flur', 'Gang', 'Raum', 'Saal',
    'Garage', 'Treppenhaus', 'Aufzug', 'Dusche', 'Büro', 'Hotel', 'Restaurant', 'Café',
    'Kino', 'Theater', 'Museum', 'Krankenhaus', 'Supermarkt', 'Laden', 'Geschäft',
    'Bäckerei', 'Apotheke', 'Buchhandlung', 'Bibliothek', 'Kirche', 'Kneipe', 'Kiosk',
    'Schule', 'Klasse', 'Bank', 'Post', 'Amt', 'Bahnhof', 'Terminal', 'Ausstellung',
    'Häuschen', 'Wartehäuschen', 'Zelt',
    // Bounded outdoor spaces & water
    'Garten', 'Hof', 'Park', 'Stadtpark', 'Biergarten', 'Wald', 'Dorf', 'Stadt',
    'Zentrum', 'Fußgängerzone', 'Hafen', 'Meer', 'See', 'Fluss',
    // Vehicles
    'Auto', 'Taxi', 'Bus', 'Zug', 'Bahn', 'U-Bahn', 'S-Bahn', 'Straßenbahn',
    'Flugzeug', 'Wagen',
    // Furniture, containers & pockets
    'Bett', 'Schrank', 'Schublade', 'Regal', 'Kühlschrank', 'Ofen', 'Backofen',
    'Waschmaschine', 'Tiefkühltruhe', 'Vitrine', 'Schließfach', 'Fach', 'Briefkasten',
    'Tasche', 'Einkaufstasche', 'Koffer', 'Rucksack', 'Korb', 'Einkaufskorb',
    'Einkaufswagen', 'Kiste', 'Kasten', 'Truhe', 'Schachtel', 'Packung', 'Paket',
    'Tüte', 'Papiertüte', 'Beutel', 'Eimer', 'Mülleimer', 'Mülltonne', 'Tonne',
    'Topf', 'Pfanne', 'Schüssel', 'Glas', 'Tasse', 'Flasche', 'Dose', 'Becken',
    'Jacke', 'Hose', 'Mantel',
  ]),
  an: toLemmaSet([
    // Openings, vertical surfaces & fixtures
    'Tür', 'Haustür', 'Fenster', 'Schaufenster', 'Wand', 'Decke', 'Tafel',
    'Kreidetafel', 'Abfahrtstafel', 'Spiegel', 'Haken', 'Garderobenhaken',
    'Klingel', 'Heizung', 'Schild', 'Stange', 'Haltestange', 'Auslage',
    // Water & edges
    'Meer', 'Strand', 'See', 'Fluss', 'Hafen', 'Grenze',
    // Transit, counters & checkpoints
    'Haltestelle', 'Bushaltestelle', 'Straßenbahnhaltestelle', 'Station', 'Bahnhof',
    'Gleis', 'Bahnsteig', 'Gate', 'Terminal', 'Eingang', 'Ausgang', 'Ampel',
    'Kreuzung', 'Kasse', 'Kassenband', 'Förderband', 'Theke', 'Tresen', 'Rezeption',
    'Schalter', 'Check-in-Schalter', 'Stand', 'Marktstand', 'Kiosk', 'Universität',
    'Sicherheitskontrolle', 'Passkontrolle', 'Gepäckabgabe', 'Kirche', 'Bank',
    // Furniture, appliances & landmarks
    'Tisch', 'Stammtisch', 'Nachttisch', 'Bett', 'Sofa', 'Schrank', 'Regal', 'Herd',
    'Ofen', 'Backofen', 'Kühlschrank', 'Waschbecken', 'Spüle', 'Wasserhahn',
    'Computer', 'Telefon', 'Platz', 'Sitzplatz', 'Brunnen', 'Baum', 'Haus',
    'Gebäude', 'Auto', 'Fahrrad', 'Balkon',
  ]),
  auf: toLemmaSet([
    // Furniture & seating
    'Tisch', 'Stammtisch', 'Nachttisch', 'Stuhl', 'Bett', 'Sofa', 'Sessel', 'Bank',
    'Parkbank', 'Sitzbank', 'Hocker', 'Barhocker', 'Schrank', 'Regal', 'Theke',
    'Tresen', 'Arbeitsplatte', 'Herd', 'Kühlschrank', 'Waschmaschine', 'Koffer',
    'Kiste', 'Paket',
    // Structural & ground surfaces
    'Boden', 'Balkon', 'Dach', 'Treppe', 'Straße', 'Platz', 'Parkplatz', 'Spielplatz',
    'Markt', 'Wochenmarkt', 'Weg', 'Parkweg', 'Bürgersteig', 'Zebrastreifen',
    'Brücke', 'Hof', 'Bahnsteig', 'Gleis', 'Kassenband', 'Förderband', 'Sockel',
    // Nature & geography
    'Insel', 'Berg', 'Land', 'Stein', 'Baum',
    // Ride-on & vessels
    'Schiff', 'Fahrrad', 'Motorrad', 'Rad',
    // Playground, tableware & flat objects
    'Schaukel', 'Rutsche', 'Teller', 'Brett', 'Schneidebrett', 'Backblech', 'Platte',
    'Matte', 'Fußmatte', 'Decke', 'Waage', 'Handtuch', 'Bierdeckel', 'Serviette',
    'Papier', 'Zettel', 'Buch', 'Heft', 'Karte',
    // Idiomatic institutions / rooms
    'Post', 'Toilette',
  ]),
  unter: toLemmaSet([
    'Tisch', 'Stuhl', 'Bett', 'Sofa', 'Sessel', 'Hocker', 'Schrank', 'Regal',
    'Nachttisch', 'Bank', 'Parkbank', 'Sitzbank', 'Baum', 'Dach', 'Brücke', 'Lampe',
    'Dusche', 'Treppe', 'Balkon', 'Decke', 'Waschbecken', 'Spüle', 'Wasserhahn',
    'Spiegel', 'Bild', 'Gemälde', 'Fenster', 'Uhr', 'Schild', 'Laterne', 'Schirm',
    'Regenschirm', 'Sonnenschirm', 'Auto', 'Wagen', 'Stein', 'Boden', 'Zelt',
    'Wartehäuschen', 'Heizung', 'Tuch', 'Handtuch', 'Matte', 'Fußmatte', 'Papier',
    'Zeitung', 'Buch',
  ]),
  über: toLemmaSet([
    'Tisch', 'Bett', 'Sofa', 'Stuhl', 'Sessel', 'Herd', 'Spüle', 'Waschbecken',
    'Tür', 'Haustür', 'Fenster', 'Schaufenster', 'Schrank', 'Regal', 'Nachttisch',
    'Spiegel', 'Bild', 'Theke', 'Tresen', 'Kasse', 'Stadt', 'Dorf', 'Land', 'Straße',
    'Brücke', 'Platz', 'Kreuzung', 'Zebrastreifen', 'Fluss', 'See', 'Meer', 'Wald',
    'Berg', 'Park', 'Insel', 'Garten', 'Hof', 'Dach', 'Haus', 'Gebäude', 'Bahnhof',
    'Markt', 'Eingang', 'Ausgang', 'Weg', 'Boden', 'Bank', 'Gleis', 'Bahnsteig',
    'Balkon', 'Baum',
  ]),
  vor: toLemmaSet([
    'Haus', 'Wohnhaus', 'Wohnung', 'Gebäude', 'Tür', 'Haustür', 'Fenster',
    'Schaufenster', 'Eingang', 'Ausgang', 'Hotel', 'Restaurant', 'Café', 'Kino',
    'Theater', 'Museum', 'Krankenhaus', 'Schule', 'Universität', 'Kirche',
    'Bibliothek', 'Supermarkt', 'Laden', 'Geschäft', 'Bäckerei', 'Apotheke',
    'Buchhandlung', 'Kneipe', 'Kiosk', 'Bank', 'Post', 'Bahnhof', 'Flughafen',
    'Terminal', 'Garage', 'Garten', 'Balkon', 'Keller', 'Aufzug', 'Treppe',
    'Toilette', 'Tisch', 'Stuhl', 'Bett', 'Sofa', 'Sessel', 'Schrank', 'Regal',
    'Spiegel', 'Computer', 'Herd', 'Ofen', 'Backofen', 'Kühlschrank', 'Waschbecken',
    'Spüle', 'Waschmaschine', 'Heizung', 'Kasse', 'Theke', 'Tresen', 'Rezeption',
    'Schalter', 'Ampel', 'Kreuzung', 'Haltestelle', 'Bushaltestelle', 'Brücke',
    'Park', 'Wald', 'Baum', 'Brunnen', 'Statue', 'Skulptur', 'Auto', 'Bus', 'Zug',
    'Taxi', 'Zelt', 'Markt', 'Marktstand', 'Stand', 'Tafel', 'Kreidetafel', 'Bild',
    'Vitrine', 'Schild', 'Parkbank', 'Sitzbank', 'Briefkasten', 'Wartehäuschen',
    'Laterne', 'Zebrastreifen',
  ]),
  hinter: toLemmaSet([
    'Haus', 'Wohnhaus', 'Gebäude', 'Tür', 'Haustür', 'Fenster', 'Schaufenster',
    'Hotel', 'Restaurant', 'Café', 'Kino', 'Theater', 'Museum', 'Krankenhaus',
    'Schule', 'Kirche', 'Bibliothek', 'Supermarkt', 'Laden', 'Geschäft', 'Bäckerei',
    'Apotheke', 'Kneipe', 'Kiosk', 'Bank', 'Post', 'Bahnhof', 'Flughafen', 'Garage',
    'Garten', 'Treppe', 'Tisch', 'Stuhl', 'Bett', 'Sofa', 'Sessel', 'Schrank',
    'Regal', 'Nachttisch', 'Spiegel', 'Bild', 'Wand', 'Computer', 'Herd', 'Ofen',
    'Kühlschrank', 'Waschmaschine', 'Heizung', 'Kasse', 'Theke', 'Tresen',
    'Rezeption', 'Schalter', 'Baum', 'Wald', 'Berg', 'Brücke', 'Park', 'Brunnen',
    'Statue', 'Skulptur', 'Auto', 'Bus', 'Zug', 'Taxi', 'Zelt', 'Marktstand',
    'Stand', 'Parkbank', 'Sitzbank', 'Laterne', 'Schild', 'Kiste', 'Koffer',
    'Mülltonne', 'Mülleimer', 'Wartehäuschen', 'Stein', 'Vitrine', 'Tafel', 'Wolke',
  ]),
  neben: toLemmaSet([
    'Haus', 'Wohnhaus', 'Gebäude', 'Tür', 'Haustür', 'Fenster', 'Schaufenster',
    'Eingang', 'Ausgang', 'Hotel', 'Restaurant', 'Café', 'Kino', 'Theater', 'Museum',
    'Krankenhaus', 'Schule', 'Universität', 'Kirche', 'Bibliothek', 'Supermarkt',
    'Laden', 'Geschäft', 'Bäckerei', 'Apotheke', 'Buchhandlung', 'Kneipe', 'Kiosk',
    'Bank', 'Post', 'Bahnhof', 'Flughafen', 'Garage', 'Garten', 'Aufzug', 'Treppe',
    'Tisch', 'Stuhl', 'Bett', 'Sofa', 'Sessel', 'Hocker', 'Schrank', 'Regal',
    'Nachttisch', 'Lampe', 'Spiegel', 'Bild', 'Computer', 'Telefon', 'Herd', 'Ofen',
    'Backofen', 'Kühlschrank', 'Spüle', 'Waschbecken', 'Waschmaschine', 'Heizung',
    'Kasse', 'Theke', 'Tresen', 'Rezeption', 'Schalter', 'Baum', 'Park', 'Wald',
    'Brücke', 'Brunnen', 'Statue', 'Auto', 'Bus', 'Zug', 'Taxi', 'Fahrrad', 'Zelt',
    'Marktstand', 'Stand', 'Parkbank', 'Sitzbank', 'Briefkasten', 'Mülleimer',
    'Mülltonne', 'Teller', 'Tasse', 'Glas', 'Flasche', 'Topf', 'Pfanne', 'Buch',
    'Tasche', 'Koffer', 'Rucksack', 'Schirm', 'Pflanze', 'Blume', 'Kiste', 'Paket',
    'Laterne', 'Schild', 'Haltestelle', 'Ampel', 'Straße', 'Fluss', 'See', 'Meer',
    'Vitrine', 'Tafel', 'Uhr',
  ]),
};

/** Union of all curated noun lemmas (lowercase) across two-way prepositions. */
export const TWOWAY_CURATED_ALL_NOUNS = new Set(
  Object.values(TWOWAY_CURATED_NOUNS).flatMap((set) => [...set]),
);

function basePrepFor(prepOrContraction) {
  const w = String(prepOrContraction || '').toLowerCase();
  return TWOWAY_CONTRACTIONS[w]?.prep || w;
}

export function isCuratedTwowayNoun(nounOrWord) {
  const w = typeof nounOrWord === 'string' ? nounOrWord : nounOrWord?.word || nounOrWord?.lemma;
  if (!w) return false;
  return TWOWAY_CURATED_ALL_NOUNS.has(String(w).trim().toLowerCase());
}

export function isCuratedTwowayPair(prepOrContraction, nounOrWord) {
  const base = basePrepFor(prepOrContraction);
  const allow = TWOWAY_CURATED_NOUNS[base];
  if (!allow) return false;
  const w = typeof nounOrWord === 'string' ? nounOrWord : nounOrWord?.word || nounOrWord?.lemma;
  if (!w) return false;
  return allow.has(String(w).trim().toLowerCase());
}

function isPreferentiallyContracted(prepWord, article) {
  for (const c of Object.values(TWOWAY_CONTRACTIONS)) {
    if (c.prep === prepWord && c.article === article) return true;
  }
  return false;
}

export function twowayCaseForRole(role) {
  return role === 'Dest' ? 'acc' : 'dat';
}

export function isTwowayPhraseTarget(entry) {
  if (!entry || (entry.domain !== 'twoway' && entry.domain !== 'case')) return false;
  if (entry.twowaySort === false) return false;
  const w = String(entry.word || '').toLowerCase();
  if (TWOWAY_CONTRACTIONS[w]) return true;
  return TWOWAY_PHRASE_PREPS.has(w);
}

/**
 * Context nouns eligible for unscored NP slots:
 * Learned (sort and/or meaning >= 3) and present in the curated spatial allowlist.
 * @param {object[]} nouns
 * @param {(id: string) => number} getSortScore
 * @param {(id: string) => number} getMeaningScore
 * @param {{ curatedOnly?: boolean }} [opts]
 */
export function eligibleTwowayContextNouns(
  nouns,
  getSortScore,
  getMeaningScore,
  { curatedOnly = true } = {},
) {
  const out = [];
  const seen = new Set();
  for (const n of nouns || []) {
    if (!n || n.domain !== 'nouns' || n.pos !== 'noun') continue;
    if (n.rootOnly || n.browseOnly || n.sortExempt) continue;
    if (!['der', 'die', 'das'].includes(n.trait)) continue;
    if (isMassNoun(n)) continue;
    if (curatedOnly && !isCuratedTwowayNoun(n)) continue;
    if (seen.has(n.id)) continue;
    const sortOk = (Number(getSortScore?.(n.id)) || 0) >= 3;
    const meaningOk = (Number(getMeaningScore?.(n.id)) || 0) >= 3;
    if (!sortOk && !meaningOk) continue;
    // Must be able to build Dat + Acc definite NPs.
    const dat = inflectNp({ noun: n, case: 'dat', article: 'def' });
    const acc = inflectNp({ noun: n, case: 'acc', article: 'def' });
    if (!dat || !acc) continue;
    seen.add(n.id);
    out.push(n);
  }
  return out;
}

/**
 * Build surface for prep/contraction + definite NP.
 * By default enforces curated spatial pairs and avoids uncontracted forms that
 * have a dedicated contraction (im, ins, am, ans).
 * @param {{ preferContractions?: boolean, curatedOnly?: boolean }} [opts]
 * @returns {{ surface: string, role: 'Loc'|'Dest', prepId: string, nounId: string, contraction: boolean } | null}
 */
export function buildTwowayPhrase(
  target,
  noun,
  role,
  { preferContractions = true, curatedOnly = true } = {},
) {
  if (!target || !noun || (role !== 'Loc' && role !== 'Dest')) return null;
  const word = String(target.word || '').toLowerCase();
  if (curatedOnly && !isCuratedTwowayPair(word, noun)) return null;
  const grammaticalCase = twowayCaseForRole(role);

  const contraction = TWOWAY_CONTRACTIONS[word];
  if (contraction) {
    if (contraction.role !== role) return null;
    // Contraction replaces prep+article; noun form still follows case.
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
  if (preferContractions && isPreferentiallyContracted(word, np.parts.article)) {
    return null;
  }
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
 * Prefers `nouns` (selected packs) and falls back to `fallbackNouns` (e.g. all
 * Learned nouns across packs) when the selected pool cannot fill a slot.
 * @param {{ fallbackNouns?: object[], preferContractions?: boolean, curatedOnly?: boolean }} [opts]
 */
export function buildTwowaySortables(
  targets,
  nouns,
  count,
  rng = Math.random,
  { fallbackNouns = [], preferContractions = true, curatedOnly = true } = {},
) {
  const pool = (targets || []).filter(isTwowayPhraseTarget);
  const primaryIds = new Set();
  const primaryPool = [];
  for (const n of nouns || []) {
    if (!n || primaryIds.has(n.id)) continue;
    primaryIds.add(n.id);
    primaryPool.push(n);
  }
  const secondaryIds = new Set();
  const secondaryPool = [];
  for (const n of fallbackNouns || []) {
    if (!n || primaryIds.has(n.id) || secondaryIds.has(n.id)) continue;
    secondaryIds.add(n.id);
    secondaryPool.push(n);
  }
  if (!pool.length || (!primaryPool.length && !secondaryPool.length) || count < 1) return [];

  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const phraseOpts = { preferContractions, curatedOnly };
  const items = [];
  const usedSurfaces = new Set();
  const usedTargetIds = new Set();
  const usedNounIds = new Set();

  const pickPhrase = (target, role) => {
    // Prefer fresh nouns (selected first, then fallback), then allow reusing nouns.
    const passes = [
      [primaryPool, true],
      [secondaryPool, true],
      [primaryPool, false],
      [secondaryPool, false],
    ];
    for (const [candidatePool, freshOnly] of passes) {
      for (const n of shuffle(candidatePool)) {
        if (freshOnly && usedNounIds.has(n.id)) continue;
        const built = buildTwowayPhrase(target, n, role, phraseOpts);
        if (built && !usedSurfaces.has(built.surface)) return built;
      }
    }
    return null;
  };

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
    const built = pickPhrase(target, role);
    if (!built) continue;
    usedSurfaces.add(built.surface);
    usedTargetIds.add(target.id);
    usedNounIds.add(built.nounId);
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
    const need = !hasLoc ? 'Loc' : 'Dest';
    let balanced = false;
    for (const target of shuffle(pool)) {
      if (usedTargetIds.has(target.id)) continue;
      const built = pickPhrase(target, need);
      if (!built) continue;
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
      usedNounIds.add(built.nounId);
      balanced = true;
      break;
    }
    if (!balanced) {
      // Flip one existing bare two-way prep to the missing role if possible.
      for (let idx = items.length - 1; idx >= 0; idx -= 1) {
        const cur = items[idx];
        const target = pool.find((t) => t.id === cur.id);
        if (!target || TWOWAY_CONTRACTIONS[String(target.word || '').toLowerCase()]) continue;
        usedNounIds.delete(cur.twowayContextId);
        const built = pickPhrase(target, need);
        if (!built) {
          usedNounIds.add(cur.twowayContextId);
          continue;
        }
        usedSurfaces.delete(cur.word);
        items[idx] = {
          ...target,
          word: built.surface,
          lemmaWord: target.word,
          trait: built.role,
          twowayPhrase: true,
          twowayContextId: built.nounId,
          domain: 'twoway',
        };
        usedSurfaces.add(built.surface);
        usedNounIds.add(built.nounId);
        break;
      }
    }
  }

  return items;
}

export function twowayEligibilityNote(contextCount, targetCount) {
  if (targetCount < 1) return 'Select the Two-way prepositions pack';
  if (contextCount < TWOWAY_MIN_CONTEXT_NOUNS) {
    return `Need ${TWOWAY_MIN_CONTEXT_NOUNS}+ Learned place/object nouns for phrases (${contextCount} ok)`;
  }
  return '';
}
