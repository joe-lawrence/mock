import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { karaokeSyllablesForPhrase } from "./wort2-german-syllables.js";
import {
  respellSyllable,
  annotateBeatsWithPhonetics,
  phoneticHintForBeats,
} from "./wort2-german-phonetics.js";

describe("respellSyllable", () => {
  it("handles core diphthongs and consonants", () => {
    assert.equal(respellSyllable("Haus", { stress: true, isFirst: true, isLast: true }), "HOWS");
    assert.equal(respellSyllable("Zei", { stress: true, isFirst: true }), "TSYE");
    assert.equal(respellSyllable("Freund", { stress: true, isFirst: true }), "FROYNT");
    assert.equal(respellSyllable("Woh", { stress: true, isFirst: true }), "VOH");
    assert.equal(respellSyllable("Buch", { stress: true, isFirst: true, isLast: true }), "BOOKH");
    assert.equal(respellSyllable("ich", { stress: true, isFirst: true, isLast: true }), "IHY");
    assert.equal(respellSyllable("Tou", { stress: true, isFirst: true }), "TOO");
  });

  it("distinguishes back-vowel ch (kh) vs front-vowel ch (hy) across syllables", () => {
    assert.equal(respellSyllable("che", { prevSyllable: "Kü", isLast: true }), "hyuh");
    assert.equal(respellSyllable("chen", { prevSyllable: "Ma", isLast: true }), "khen");
  });

  it("handles sp/st onset and final devoicing", () => {
    assert.equal(respellSyllable("Sta", { isFirst: true }), "shtah");
    assert.equal(respellSyllable("Rad", { stress: true, isFirst: true, isLast: true }), "RAHT");
  });

  it("keeps split ss voiceless (no s → z voicing after prevSyllable ending in s)", () => {
    assert.equal(respellSyllable("se", { prevSyllable: "Stras", isLast: true }), "suh");
    assert.equal(respellSyllable("ser", { prevSyllable: "Was", isLast: true }), "ser");
  });

  it("returns empty string for empty / whitespace syllable", () => {
    assert.equal(respellSyllable(""), "");
    assert.equal(respellSyllable("   "), "");
  });
});

describe("annotateBeatsWithPhonetics & phoneticHintForBeats", () => {
  it("pipes cleanly after karaokeSyllablesForPhrase", () => {
    const beats = annotateBeatsWithPhonetics(
      karaokeSyllablesForPhrase("die Zeitung")
    );
    assert.deepEqual(
      beats.map((b) => b.phonetic),
      ["dee", "TSYE", "toong"]
    );
  });

  it("handles inseparable prefixes and loanword endings", () => {
    assert.equal(
      phoneticHintForBeats(karaokeSyllablesForPhrase("das Geschäft")),
      "dahs guh-SHEHFT"
    );
    assert.equal(
      phoneticHintForBeats(karaokeSyllablesForPhrase("verstehen")),
      "fair-SHTAY-hen"
    );
    assert.equal(
      phoneticHintForBeats(karaokeSyllablesForPhrase("Station")),
      "shtah-TSYOHN"
    );
    assert.equal(
      phoneticHintForBeats(karaokeSyllablesForPhrase("Aktionen")),
      "ahk-TSYOH-nen"
    );
    assert.equal(
      phoneticHintForBeats(karaokeSyllablesForPhrase("studieren")),
      "shtoo-DEE-ren"
    );
  });

  it("handles Straße vs Strasse consistently without voicing split ss", () => {
    assert.equal(
      phoneticHintForBeats(karaokeSyllablesForPhrase("Straße")),
      "SHTRAH-suh"
    );
    assert.equal(
      phoneticHintForBeats(karaokeSyllablesForPhrase("Strasse")),
      "SHTRAHS-suh"
    );
  });

  it("respects per-word array and string overrides", () => {
    const beats = annotateBeatsWithPhonetics(
      karaokeSyllablesForPhrase("das Restaurant"),
      { phonetic: ["RES", "toh", "rahng"] }
    );
    assert.deepEqual(
      beats.map((b) => b.phonetic),
      ["dahs", "RES", "toh", "rahng"]
    );

    // Flat string override works even when syllable count differs from orthography
    assert.equal(
      phoneticHintForBeats(karaokeSyllablesForPhrase("das Café"), {
        phonetic: "kah-FAY",
      }),
      "dahs kah-FAY"
    );
    assert.equal(
      phoneticHintForBeats(karaokeSyllablesForPhrase("das Restaurant"), {
        phonetic: "RES-toh-rahng",
      }),
      "dahs RES-toh-rahng"
    );
  });

  it("falls back to rules when array override length mismatches body beats", () => {
    const beats = annotateBeatsWithPhonetics(
      karaokeSyllablesForPhrase("die Zeitung"),
      { phonetic: ["ONLY-ONE"] }
    );
    assert.deepEqual(
      beats.map((b) => b.phonetic),
      ["dee", "TSYE", "toong"]
    );
  });

  it("respects opts.phoneticOverrides dictionary (array and string)", () => {
    const overrides = {
      vase: ["VAH", "zuh"],
      museum: ["moo", "ZAY-oom"],
    };
    const vaseBeats = annotateBeatsWithPhonetics(
      karaokeSyllablesForPhrase("die Vase"),
      { phoneticOverrides: overrides }
    );
    assert.deepEqual(
      vaseBeats.map((b) => b.phonetic),
      ["dee", "VAH", "zuh"]
    );
    assert.equal(
      phoneticHintForBeats(karaokeSyllablesForPhrase("das Museum"), {
        phoneticOverrides: overrides,
      }),
      "dahs moo-ZAY-oom"
    );
  });

  it("syncs chip stress from uppercase override parts", () => {
    const beats = annotateBeatsWithPhonetics(
      karaokeSyllablesForPhrase("das Hotel"),
      { phoneticOverrides: { hotel: "ho-TEL" } }
    );
    assert.equal(beats[1].stress, false);
    assert.equal(beats[2].stress, true);
    assert.deepEqual(
      beats.map((b) => b.phonetic),
      ["dahs", "ho", "TEL"]
    );
  });

  it("does not short-circuit phoneticHintForBeats on partially annotated beats", () => {
    const partial = [
      { text: "Zei", stress: true, phonetic: "TSYE" },
      { text: "tung", stress: false },
    ];
    assert.equal(phoneticHintForBeats(partial), "TSYE-toong");
  });

  it("handles article-only, multi-word, and empty inputs", () => {
    assert.equal(
      phoneticHintForBeats([{ text: "der", stress: false, article: true }]),
      "dair"
    );
    assert.equal(
      phoneticHintForBeats(karaokeSyllablesForPhrase("der gute Mann")),
      "dair GOO-tuh-mahn"
    );
    assert.deepEqual(annotateBeatsWithPhonetics([]), []);
    assert.equal(phoneticHintForBeats([]), "");
  });
});