/**
 * Lightweight German → English-style phonetic respelling for karaoke beats.
 * Designed to compose with `karaokeSyllablesForPhrase` from wort2-german-syllables.js
 * without modifying it.
 *
 * Note: Rule-based output quality depends on upstream syllable cuts (e.g.,
 * compound metadata and prefix peeling in wort2-german-syllables.js). Use
 * `opts.phonetic` or `opts.phoneticOverrides` for loanwords and non-native
 * pronunciations (e.g., Restaurant, Orange, Vase, Museum).
 */

const ARTICLE_PHONETICS = {
  der: "dair",
  die: "dee",
  das: "dahs",
  den: "dayn",
  dem: "daym",
  des: "des",
  ein: "yne",
  eine: "yne-uh",
  einen: "yne-en",
  einem: "yne-em",
  einer: "yne-er",
  eines: "yne-es",
};

const UNSTRESSED_PREFIX_PHONETICS = {
  ge: "guh",
  be: "buh",
  ver: "fair",
  er: "air",
  zer: "tsair",
  ent: "ent",
  emp: "emp",
  miss: "miss",
};

const BACK_VOWEL_END_RE = /(?:a|o|u|au)$/i;
const VOWEL_RE = /[aeiouyäöü]/i;

function isVowelChar(ch) {
  return VOWEL_RE.test(ch);
}

/**
 * Respell a single German orthographic syllable into an English-style cue.
 *
 * @param {string} syllable
 * @param {{
 *   stress?: boolean,
 *   article?: boolean,
 *   isFirst?: boolean,
 *   isLast?: boolean,
 *   prevSyllable?: string,
 * }} [opts]
 * @returns {string}
 */
export function respellSyllable(syllable, opts = {}) {
  const raw = String(syllable || "").trim();
  if (!raw) return "";

  const lower = raw.toLowerCase();
  const {
    stress = false,
    article = false,
    isFirst = false,
    isLast = false,
    prevSyllable = "",
  } = opts;

  if (article && ARTICLE_PHONETICS[lower]) {
    return ARTICLE_PHONETICS[lower];
  }

  // Peeled loanword suffixes
  if (lower === "tion") return stress ? "TSYOHN" : "tsyohn";
  if (lower === "sion") return stress ? "ZYOHN" : "zyohn";
  if (lower === "tio") return stress ? "TSYOH" : "tsyoh";
  if (lower === "sio") return stress ? "ZYOH" : "zyoh";

  // Unstressed inseparable prefixes (Ge-schäft → guh-SHEHFT, ver-ste-hen → fair-SHTAY-hen)
  if (isFirst && !stress && UNSTRESSED_PREFIX_PHONETICS[lower]) {
    return UNSTRESSED_PREFIX_PHONETICS[lower];
  }

  const prevEndsWithS = String(prevSyllable || "").toLowerCase().endsWith("s");

  let out = "";
  let i = 0;

  while (i < lower.length) {
    const rest = lower.slice(i);

    // 3-letter clusters
    if (rest.startsWith("sch")) {
      out += "sh";
      i += 3;
      continue;
    }
    if (rest.startsWith("chs")) {
      out += "ks";
      i += 3;
      continue;
    }

    // 2-letter consonant clusters
    if (rest.startsWith("ch")) {
      const before = i > 0 ? lower.slice(0, i) : String(prevSyllable || "");
      out += BACK_VOWEL_END_RE.test(before) ? "kh" : "hy";
      i += 2;
      continue;
    }
    if (rest.startsWith("ck")) {
      out += "k";
      i += 2;
      continue;
    }
    if (rest.startsWith("tz")) {
      out += "ts";
      i += 2;
      continue;
    }
    if (rest.startsWith("ph")) {
      out += "f";
      i += 2;
      continue;
    }
    if (rest.startsWith("th")) {
      out += "t";
      i += 2;
      continue;
    }
    if (rest.startsWith("qu")) {
      out += "kv";
      i += 2;
      continue;
    }
    if (i === 0 && (rest.startsWith("sp") || rest.startsWith("st"))) {
      out += "sh" + rest[1];
      i += 2;
      continue;
    }
    if (rest.startsWith("ng")) {
      out += "ng";
      i += 2;
      continue;
    }
    if (rest.startsWith("ss")) {
      out += "s";
      i += 2;
      continue;
    }

    // Diphthongs & lengthened vowels (vowel + silent h)
    if (rest.startsWith("au")) {
      out += "ow";
      i += 2;
      continue;
    }
    if (rest.startsWith("ei") || rest.startsWith("ai")) {
      out += i === 0 ? "eye" : "ye";
      i += 2;
      continue;
    }
    if (rest.startsWith("eu") || rest.startsWith("äu")) {
      out += "oy";
      i += 2;
      continue;
    }
    if (rest.startsWith("ie")) {
      out += "ee";
      i += 2;
      continue;
    }
    if (rest.startsWith("ou")) {
      out += "oo";
      i += 2;
      continue;
    }
    if (rest.startsWith("ah") || rest.startsWith("aa")) {
      out += "ah";
      i += 2;
      continue;
    }
    if (rest.startsWith("eh") || rest.startsWith("ee")) {
      out += "ay";
      i += 2;
      continue;
    }
    if (rest.startsWith("oh") || rest.startsWith("oo")) {
      out += "oh";
      i += 2;
      continue;
    }
    if (rest.startsWith("uh")) {
      out += "oo";
      i += 2;
      continue;
    }
    if (rest.startsWith("äh")) {
      out += "eh";
      i += 2;
      continue;
    }
    if (rest.startsWith("öh")) {
      out += "ur";
      i += 2;
      continue;
    }
    if (rest.startsWith("üh")) {
      out += "ue";
      i += 2;
      continue;
    }

    // Single characters
    const ch = lower[i];
    const isEndOfSyllable = i === lower.length - 1;
    // Collapse orthographic geminates in the respelling (Mann → mahn, not mahnn).
    const geminate =
      !isVowelChar(ch) &&
      i + 1 < lower.length &&
      lower[i + 1] === ch &&
      ch !== "s"; // ss already handled above; keep s-path for ß/voicing rules

    if (ch === "ß") {
      out += "s";
    } else if (ch === "z") {
      out += "ts";
    } else if (ch === "w") {
      out += "v";
    } else if (ch === "v") {
      out += "f";
    } else if (ch === "j") {
      out += "y";
    } else if (
      ch === "s" &&
      i === 0 &&
      !prevEndsWithS &&
      i + 1 < lower.length &&
      VOWEL_RE.test(lower[i + 1])
    ) {
      // Syllable-initial s before vowel is voiced (z), except after a split ss (Was-ser, Stras-se).
      out += "z";
    } else if (isEndOfSyllable && ch === "d") {
      out += "t";
    } else if (isEndOfSyllable && ch === "b") {
      out += "p";
    } else if (isEndOfSyllable && ch === "g") {
      out += "k";
    } else if (ch === "a") {
      out += "ah";
    } else if (ch === "u") {
      out += "oo";
    } else if (ch === "o") {
      out += isEndOfSyllable ? "oh" : "o";
    } else if (ch === "e") {
      // Unstressed -e (including mid-phrase: gu-te → GOO-tuh) → schwa.
      if (isEndOfSyllable && !stress) {
        out += "uh";
      } else if (isEndOfSyllable && stress) {
        out += "ay";
      } else {
        out += "e";
      }
    } else if (ch === "ä") {
      out += "eh";
    } else if (ch === "ö") {
      out += "ur";
    } else if (ch === "ü") {
      out += "ue";
    } else {
      out += ch;
    }

    i += geminate ? 2 : 1;
  }

  return stress ? out.toUpperCase() : out.toLowerCase();
}

function resolveOverride(beats, opts) {
  const bodyIndices = [];
  for (let i = 0; i < beats.length; i++) {
    if (!beats[i].article) bodyIndices.push(i);
  }
  const lemmaKey = bodyIndices
    .map((idx) => beats[idx].text)
    .join("")
    .toLowerCase();

  const rawOverride =
    opts.phonetic ??
    (opts.phoneticOverrides ? opts.phoneticOverrides[lemmaKey] : undefined);

  return { bodyIndices, rawOverride };
}

/**
 * Attach a `phonetic` cue to each beat returned by `karaokeSyllablesForPhrase`.
 *
 * Override priority:
 * 1. `opts.phonetic` (string[] matching body beats 1:1, or a hyphenated string
 *    whose parts match body beats 1:1)
 * 2. `opts.phoneticOverrides[lowercaseLemma]`
 * 3. Rule-based `respellSyllable` fallback (also used if an array override's
 *    length does not match the body beat count)
 *
 * @param {Array<{ text: string, stress: boolean, article?: boolean }>} beats
 * @param {{
 *   phonetic?: string[] | string | null,
 *   phoneticOverrides?: Record<string, string[] | string> | null,
 * }} [opts]
 * @returns {Array<{ text: string, stress: boolean, article?: boolean, phonetic: string }>}
 */
export function annotateBeatsWithPhonetics(beats, opts = {}) {
  if (!Array.isArray(beats) || !beats.length) return [];

  const { bodyIndices, rawOverride } = resolveOverride(beats, opts);

  let overrideParts = null;
  if (Array.isArray(rawOverride)) {
    overrideParts = rawOverride;
  } else if (typeof rawOverride === "string" && rawOverride.trim()) {
    overrideParts = rawOverride.trim().split("-");
  }

  if (overrideParts && overrideParts.length === bodyIndices.length) {
    let bodyPos = 0;
    return beats.map((beat) => {
      if (beat.article) {
        return {
          ...beat,
          phonetic: respellSyllable(beat.text, { article: true }),
        };
      }
      const phonetic = String(overrideParts[bodyPos++]);
      return {
        ...beat,
        phonetic,
        stress: /[A-Z]/.test(phonetic),
      };
    });
  }

  // Rule-based fallback per beat
  return beats.map((beat, idx) => {
    if (beat.article) {
      return {
        ...beat,
        phonetic: respellSyllable(beat.text, { article: true }),
      };
    }
    const bodyPos = bodyIndices.indexOf(idx);
    const prevSyllable =
      bodyPos > 0 ? beats[bodyIndices[bodyPos - 1]].text : "";

    return {
      ...beat,
      phonetic: respellSyllable(beat.text, {
        stress: beat.stress,
        isFirst: bodyPos === 0,
        isLast: bodyPos === bodyIndices.length - 1,
        prevSyllable,
      }),
    };
  });
}

/**
 * Join annotated beats into a single display hint (e.g. "dahs guh-SHEHFT").
 * Supports flat string overrides even when phonetic syllable count differs
 * from orthographic beat count.
 *
 * @param {Array<{ text: string, stress: boolean, article?: boolean, phonetic?: string }>} beats
 * @param {{
 *   phonetic?: string[] | string | null,
 *   phoneticOverrides?: Record<string, string[] | string> | null,
 * }} [opts]
 * @returns {string}
 */
export function phoneticHintForBeats(beats, opts = {}) {
  if (!Array.isArray(beats) || !beats.length) return "";

  const { rawOverride } = resolveOverride(beats, opts);
  if (typeof rawOverride === "string" && rawOverride.trim()) {
    const articles = beats
      .filter((b) => b.article)
      .map((b) => respellSyllable(b.text, { article: true }));
    const bodyStr = rawOverride.trim();
    return articles.length ? `${articles.join(" ")} ${bodyStr}` : bodyStr;
  }
  if (Array.isArray(rawOverride) && rawOverride.length) {
    const articles = beats
      .filter((b) => b.article)
      .map((b) => respellSyllable(b.text, { article: true }));
    const bodyStr = rawOverride.map((part) => String(part)).join("-");
    return articles.length ? `${articles.join(" ")} ${bodyStr}` : bodyStr;
  }

  const allAnnotated = beats.every(
    (b) => typeof b.phonetic === "string" && b.phonetic.length > 0
  );
  const annotated = allAnnotated
    ? beats
    : annotateBeatsWithPhonetics(beats, opts);

  const articles = annotated.filter((b) => b.article).map((b) => b.phonetic);
  const body = annotated.filter((b) => !b.article).map((b) => b.phonetic);

  const bodyStr = body.join("-");
  if (!bodyStr) return articles.join(" ");
  return articles.length ? `${articles.join(" ")} ${bodyStr}` : bodyStr;
}