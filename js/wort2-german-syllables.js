/**
 * Lightweight German orthographic syllabification for karaoke display.
 * Pedagogical approximation (not a full Duden hyphenator).
 */

const VOWEL_RE = /[aeiouyäöüé]/i;

/**
 * Clusters that stay wholly in the following onset (Duden-ish).
 * Keep this tight — over-grouping yields A-pfel instead of Ap-fel.
 * Note: tz is NOT included — Kat-ze splits across the cluster (unlike Zu-cker).
 */
const ONSET_CLUSTERS = [
  "sch",
  "ch",
  "ck",
  "ph",
  "th",
  "qu",
  // stop + liquid (Kon-trol-le, not Kont-rol-le)
  "tr",
  "dr",
  "br",
  "pr",
  "gr",
  "kr",
  "fr",
];

/**
 * Consonant-initial productive endings peeled as their own beat(s).
 * Includes Fugen-s forms (-heits, -keits, -schafts) for compound prefixes
 * like Sicherheits-kontrolle.
 * Vowel-initial endings (-ung, -isch, -ieren, …) stay with core nuclei so the
 * stem-final consonant opens the last syllable (Woh-nung, not Wohn-ung).
 */
const PEEL_SUFFIXES = [
  "schaften",
  "schafts",
  "schaft",
  "heiten",
  "heits",
  "heit",
  "keiten",
  "keits",
  "keit",
  "lich",
  "chen",
  "lein",
  "tionen",
  "sionen",
  "tion",
  "sion",
];

/**
 * Inseparable verbal/noun prefixes that are typically unstressed.
 * Ordered longest-first for prefix peeling.
 */
const UNSTRESSED_PREFIX_LIST = [
  "miss",
  "ver",
  "zer",
  "ent",
  "emp",
  "be",
  "ge",
  "er",
];

const UNSTRESSED_PREFIXES = new Set(UNSTRESSED_PREFIX_LIST);

/**
 * Native 2-syllable stems that start with prefix-like letters but keep initial
 * stress (GE-ben, GE-hen). Matched lowercase against the full lemma token.
 */
const INITIAL_STRESS_DENYLIST = new Set([
  "geben",
  "gehen",
  "beten",
  "besen",
  "becher",
  "beere",
  "erde",
  "erbe",
  "gegend",
  "gegner",
  "geste",
  "gestern",
  "berlin",
  "becken",
]);

const ARTICLE_RE =
  /^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines)$/i;

/** Short Fugenlaute allowed between compound prefix and root. */
const LINKER_RE = /^(s|es|n|en|e|er)$/i;

function isVowelChar(ch) {
  return VOWEL_RE.test(ch);
}

/**
 * Find vowel-nucleus spans (diphthongs count as one).
 * - `u` after `q` is not a nucleus (bequem → be-quem, not be-qu-em).
 * - `y` before a vowel is a consonant (Yoga → Yo-ga, not Y-o-ga).
 * @param {string} word
 * @returns {{ start: number, end: number }[]}
 */
function findNuclei(word) {
  const w = word;
  const nuclei = [];
  let i = 0;
  while (i < w.length) {
    const ch = w[i];
    if (!isVowelChar(ch)) {
      i += 1;
      continue;
    }
    const lowerCh = ch.toLowerCase();
    // qu: u is orthographic, not a syllable nucleus
    if (lowerCh === "u" && i > 0 && w[i - 1].toLowerCase() === "q") {
      i += 1;
      continue;
    }
    // y before a vowel acts as a consonant (Yoga, Yacht)
    if (lowerCh === "y" && i + 1 < w.length && isVowelChar(w[i + 1])) {
      i += 1;
      continue;
    }
    let end = i + 1;
    const two = w.slice(i, i + 2).toLowerCase();
    if (["ai", "ei", "au", "eu", "äu", "ie", "oi", "oy", "ou"].includes(two)) {
      end = i + 2;
    } else if (
      end < w.length &&
      isVowelChar(w[end]) &&
      // allow "oo" / "ee" style doubles as one nucleus
      w[end].toLowerCase() === lowerCh
    ) {
      end = i + 2;
    }
    nuclei.push({ start: i, end });
    i = end;
  }
  return nuclei;
}

/**
 * How many leading consonants of `cluster` belong to the next onset.
 * @param {string} cluster
 */
function onsetLength(cluster) {
  if (!cluster) return 0;
  const lower = cluster.toLowerCase();
  for (const c of ONSET_CLUSTERS) {
    if (lower.endsWith(c)) return c.length;
  }
  // Default maximal onset: last consonant starts next syllable.
  return 1;
}

/**
 * Peel an unstressed inseparable prefix when the remaining stem is viable
 * (e.g. verstehen → ver + stehen, misslingen → miss + lingen, Vergnügen → Ver + gnügen).
 * @param {string} raw
 * @returns {{ pre: string, rest: string } | null}
 */
function peelUnstressedPrefix(raw) {
  const lower = raw.toLowerCase();
  if (INITIAL_STRESS_DENYLIST.has(lower)) return null;

  for (const pre of UNSTRESSED_PREFIX_LIST) {
    if (!lower.startsWith(pre)) continue;
    const rest = raw.slice(pre.length);
    // Require a substantial stem with at least one vowel (protects Ente, Berg, etc.)
    if (rest.length < 3 || !findNuclei(rest).length) continue;
    // Avoid peeling into a doubled consonant (besser → bes-ser, not be-sser)
    if (
      rest.length >= 2 &&
      !isVowelChar(rest[0]) &&
      rest[0].toLowerCase() === rest[1].toLowerCase()
    ) {
      continue;
    }
    // Keep ei/eu together: Beutel → Beu-tel, Beipack → Bei-pack.
    // Do not block real prefixes such as be-enden / be-antworten.
    const preLast = pre[pre.length - 1];
    const restFirst = rest[0].toLowerCase();
    if (preLast === "e" && (restFirst === "i" || restFirst === "u")) {
      continue;
    }
    return { pre: raw.slice(0, pre.length), rest };
  }
  return null;
}

/**
 * Syllabify one orthographic token (no spaces).
 * @param {string} token
 * @returns {string[]}
 */
function syllabifyToken(token) {
  const raw = String(token || "").trim();
  if (!raw) return [];
  if (raw.length <= 2) return [raw];

  // Peel inseparable prefix first so consonant clusters like ver-stehen /
  // miss-lingen / Ver-gnügen don't pull the stem's initial consonant into the prefix.
  const preSplit = peelUnstressedPrefix(raw);
  if (preSplit) {
    return [preSplit.pre, ...syllabifyToken(preSplit.rest)];
  }

  // Peel a productive suffix when the stem still has a vowel.
  for (const suf of PEEL_SUFFIXES) {
    const shortLoanSuffix =
      suf === "tion" || suf === "sion" || suf === "tionen" || suf === "sionen";
    // Short -tion nouns (Aktion, Nation) are length suffix+2; keep the old
    // +2 guard for native suffixes so tiny stems are not over-peeled.
    if (raw.length <= suf.length + (shortLoanSuffix ? 1 : 2)) continue;
    if (!raw.toLowerCase().endsWith(suf)) continue;
    const stem = raw.slice(0, -suf.length);
    if (!findNuclei(stem).length) continue;
    const stemSyls = syllabifyTokenCore(stem);
    const sufSurface = raw.slice(stem.length); // preserve casing of suffix
    // -tion/-sion are one karaoke beat (Sta-tion), not ti-on hiatus.
    // -tionen/-sionen keep the loan nucleus together (Ak-tio-nen).
    let sufSyls;
    if (suf === "tion" || suf === "sion") {
      sufSyls = [sufSurface];
    } else if (suf === "tionen" || suf === "sionen") {
      sufSyls = [sufSurface.slice(0, 3), sufSurface.slice(3)];
    } else {
      sufSyls = syllabifyTokenCore(sufSurface);
    }
    if (stemSyls.length && sufSyls.length) {
      return [...stemSyls, ...sufSyls];
    }
  }

  return syllabifyTokenCore(raw);
}

/**
 * Nucleus-based split without suffix peeling.
 * @param {string} word
 * @returns {string[]}
 */
function syllabifyTokenCore(word) {
  const w = String(word || "");
  if (!w) return [];
  const nuclei = findNuclei(w);
  if (nuclei.length <= 1) return [w];

  const cuts = [0];
  for (let n = 0; n < nuclei.length - 1; n++) {
    const afterNucleus = nuclei[n].end;
    const beforeNext = nuclei[n + 1].start;
    const cluster = w.slice(afterNucleus, beforeNext);
    if (!cluster.length) {
      // Hiatus: split between vowels
      cuts.push(afterNucleus);
      continue;
    }
    // Double consonant → split in the middle (Mit-tag, Bren-nen)
    if (
      cluster.length >= 2 &&
      cluster[0].toLowerCase() === cluster[1].toLowerCase() &&
      !isVowelChar(cluster[0])
    ) {
      cuts.push(afterNucleus + 1);
      continue;
    }
    let onset = onsetLength(cluster);
    if (onset > cluster.length) onset = cluster.length;
    // Never leave the previous syllable without its nucleus already included.
    const cut = beforeNext - onset;
    cuts.push(Math.max(afterNucleus, cut));
  }
  cuts.push(w.length);

  const parts = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const piece = w.slice(cuts[i], cuts[i + 1]);
    if (piece) parts.push(piece);
  }
  return parts.length ? parts : [w];
}

/**
 * Resolve compound boundary: prefix (+ optional linker) + rootWord.
 * @param {string} raw
 * @param {{ prefix?: string, rootWord?: string, linker?: string } | null | undefined} compound
 * @returns {{ pre: string, root: string } | null}
 */
function resolveCompoundParts(raw, compound) {
  if (!compound?.prefix || !compound?.rootWord) return null;
  const lower = raw.toLowerCase();
  const prefix = String(compound.prefix);
  const rootWord = String(compound.rootWord);
  const linker = String(compound.linker || "");

  const joined = `${prefix}${linker}${rootWord}`;
  if (joined.toLowerCase() === lower) {
    const preLen = prefix.length + linker.length;
    return { pre: raw.slice(0, preLen), root: raw.slice(preLen) };
  }

  // Infer a short Fugenlaut when prefix/root sandwich the surface.
  if (
    !linker &&
    lower.startsWith(prefix.toLowerCase()) &&
    lower.endsWith(rootWord.toLowerCase())
  ) {
    const mid = raw.slice(prefix.length, raw.length - rootWord.length);
    if (mid && LINKER_RE.test(mid)) {
      return {
        pre: raw.slice(0, prefix.length + mid.length),
        root: raw.slice(prefix.length + mid.length),
      };
    }
  }

  return null;
}

/**
 * Split a compound segment on hyphens, then syllabify each piece.
 * Nested compound metadata applies to the last hyphen piece only.
 * @param {string} segment
 * @param {{ prefix?: string, rootWord?: string, linker?: string, rootCompound?: object } | null} [compound]
 * @returns {string[]}
 */
function syllabifyCompoundSegment(segment, compound = null) {
  const raw = String(segment || "");
  if (!raw) return [];
  const pieces = raw.split(/-+/).filter(Boolean);
  if (!pieces.length) return [];
  if (pieces.length === 1 && !raw.includes("-")) {
    return compound
      ? germanOrthSyllables(pieces[0], { compound })
      : syllabifyToken(pieces[0]);
  }
  return pieces.flatMap((part, i) => {
    const nested = compound && i === pieces.length - 1 ? compound : null;
    return nested
      ? germanOrthSyllables(part, { compound: nested })
      : syllabifyToken(part);
  });
}

/**
 * Orthographic syllables for a German lemma (or compound / multi-word phrase).
 * @param {string} word
 * @param {{ compound?: { prefix?: string, rootWord?: string, linker?: string, rootCompound?: object } | null }} [opts]
 * @returns {string[]}
 */
export function germanOrthSyllables(word, opts = {}) {
  const raw = String(word || "").trim();
  if (!raw) return [];

  // Multi-word: syllabify each token; compound meta applies to the last token only.
  if (/\s/.test(raw)) {
    const parts = raw.split(/\s+/).filter(Boolean);
    if (parts.length > 1) {
      return parts.flatMap((part, i) =>
        germanOrthSyllables(part, i === parts.length - 1 ? opts : {})
      );
    }
  }

  const { compound } = opts;
  const compoundParts = resolveCompoundParts(raw, compound);
  if (compoundParts) {
    return [
      ...syllabifyCompoundSegment(compoundParts.pre),
      ...syllabifyCompoundSegment(
        compoundParts.root,
        compound?.rootCompound || null
      ),
    ];
  }

  if (raw.includes("-")) {
    return raw.split("-").flatMap((part) => syllabifyToken(part));
  }

  return syllabifyToken(raw);
}

/**
 * Which body-syllable index carries primary stress (0-based within the lemma).
 * @param {string[]} body
 * @param {string} lemma
 */
function stressIndexForLemma(body, lemma) {
  const n = body.length;
  if (n <= 1) return 0;

  const lower = String(lemma || "").toLowerCase();

  // -tionen / -sionen: stress the tio/sio beat (second-to-last).
  if ((lower.endsWith("tionen") || lower.endsWith("sionen")) && n >= 2) {
    return n - 2;
  }

  // -tion / -sion peel: stress the suffix beat (last).
  if (lower.endsWith("tion") || lower.endsWith("sion")) {
    return n - 1;
  }

  // -ieren: stress the -ie- beat (second-to-last), e.g. stu-DIE-ren.
  if (lower.endsWith("ieren") && n >= 2) {
    return n - 2;
  }

  // Inseparable prefixes: stress the following stem syllable, unless denylisted.
  if (!INITIAL_STRESS_DENYLIST.has(lower)) {
    const first = body[0].toLowerCase();
    if (UNSTRESSED_PREFIXES.has(first) && n >= 2) {
      return 1;
    }
  }

  return 0;
}

/**
 * Karaoke beats for a spoken phrase (optional leading article + lemma syllables).
 *
 * @param {string} phrase
 * @param {{ compound?: { prefix?: string, rootWord?: string, linker?: string } | null }} [opts]
 * @returns {Array<{ text: string, stress: boolean, article?: boolean }>}
 */
export function karaokeSyllablesForPhrase(phrase, opts = {}) {
  const trimmed = String(phrase || "").trim();
  if (!trimmed) return [];

  const tokens = trimmed.split(/\s+/);
  if (tokens.length >= 2 && ARTICLE_RE.test(tokens[0])) {
    const article = tokens[0];
    const lemmaTokens = tokens.slice(1);
    const lemma = lemmaTokens.join(" ");
    // Pass opts through: germanOrthSyllables applies compound to the last token.
    const body = germanOrthSyllables(lemma, opts);
    // Stress rules apply to a single lemma token; multi-word → first stem beat.
    const stressAt =
      lemmaTokens.length === 1
        ? stressIndexForLemma(body, lemmaTokens[0])
        : 0;
    return [
      { text: article, stress: false, article: true },
      ...body.map((text, i) => ({ text, stress: i === stressAt })),
    ];
  }

  const body = germanOrthSyllables(trimmed, opts);
  // Bare multi-word: stress first beat; single token gets full stress rules.
  const stressAt = /\s/.test(trimmed)
    ? 0
    : stressIndexForLemma(body, trimmed);
  return body.map((text, i) => ({ text, stress: i === stressAt }));
}