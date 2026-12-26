import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  germanOrthSyllables,
  karaokeSyllablesForPhrase,
} from "./wort2-german-syllables.js";

describe("germanOrthSyllables", () => {
  it("splits common lemmas on vowel nuclei", () => {
    assert.deepEqual(germanOrthSyllables("Lehrer"), ["Leh", "rer"]);
    assert.deepEqual(germanOrthSyllables("Apfel"), ["Ap", "fel"]);
    assert.deepEqual(germanOrthSyllables("Mutter"), ["Mut", "ter"]);
  });

  it("peels consonant-initial productive suffixes", () => {
    assert.deepEqual(germanOrthSyllables("Freiheit"), ["Frei", "heit"]);
    assert.deepEqual(germanOrthSyllables("Freundschaft"), ["Freund", "schaft"]);
  });

  it("peels Fugen-s suffixes on compound prefixes (-heits, -keits, -schafts)", () => {
    assert.deepEqual(
      germanOrthSyllables("Sicherheitskontrolle", {
        compound: { prefix: "Sicherheit", linker: "s", rootWord: "Kontrolle" },
      }),
      ["Si", "cher", "heits", "kon", "trol", "le"]
    );
  });

  it("keeps stem consonant with vowel-initial endings (no ung/isch peel)", () => {
    assert.deepEqual(germanOrthSyllables("Wohnung"), ["Woh", "nung"]);
    assert.deepEqual(germanOrthSyllables("Zeitung"), ["Zei", "tung"]);
    assert.deepEqual(germanOrthSyllables("Nachtisch"), ["Nach", "tisch"]);
  });

  it("peels unstressed inseparable prefixes cleanly before consonant clusters", () => {
    assert.deepEqual(germanOrthSyllables("verstehen"), ["ver", "ste", "hen"]);
    assert.deepEqual(germanOrthSyllables("misslingen"), ["miss", "lin", "gen"]);
    assert.deepEqual(germanOrthSyllables("Vergnügen"), ["Ver", "gnü", "gen"]);
  });

  it("does not over-peel short or doubled-consonant stems", () => {
    assert.deepEqual(germanOrthSyllables("Ente"), ["En", "te"]);
    assert.deepEqual(germanOrthSyllables("besser"), ["bes", "ser"]);
    assert.deepEqual(germanOrthSyllables("gestern"), ["ges", "tern"]);
  });

  it("splits ck with following syllable and tz across syllables", () => {
    assert.deepEqual(germanOrthSyllables("Zucker"), ["Zu", "cker"]);
    assert.deepEqual(germanOrthSyllables("Katze"), ["Kat", "ze"]);
  });

  it("treats qu as a single onset (u is not a nucleus)", () => {
    assert.deepEqual(germanOrthSyllables("bequem"), ["be", "quem"]);
    assert.deepEqual(germanOrthSyllables("Quelle"), ["Quel", "le"]);
  });

  it("handles oi/oy diphthongs and consonant y before vowels", () => {
    assert.deepEqual(germanOrthSyllables("Toilette"), ["Toi", "let", "te"]);
    assert.deepEqual(germanOrthSyllables("Boykott"), ["Boy", "kott"]);
    assert.deepEqual(germanOrthSyllables("Yoga"), ["Yo", "ga"]);
    assert.deepEqual(germanOrthSyllables("typisch"), ["ty", "pisch"]);
  });

  it("treats ou as a single nucleus in loanwords", () => {
    assert.deepEqual(germanOrthSyllables("Tourist"), ["Tou", "rist"]);
    assert.deepEqual(germanOrthSyllables("Journalismus"), [
      "Jour",
      "na",
      "lis",
      "mus",
    ]);
  });

  it("keeps sch / ch clusters in the following onset", () => {
    assert.deepEqual(germanOrthSyllables("Tasche"), ["Ta", "sche"]);
    assert.deepEqual(germanOrthSyllables("Küche"), ["Kü", "che"]);
  });

  it("respects compound prefix + root", () => {
    assert.deepEqual(
      germanOrthSyllables("Bahnhof", {
        compound: { prefix: "Bahn", rootWord: "Hof" },
      }),
      ["Bahn", "hof"]
    );
  });

  it("supports optional linking elements (Fugenlaute)", () => {
    assert.deepEqual(
      germanOrthSyllables("Arbeitsplatz", {
        compound: { prefix: "Arbeit", linker: "s", rootWord: "Platz" },
      }),
      ["Ar", "beits", "platz"]
    );
    // Baked-in Fugenlaut on prefix still works unchanged.
    assert.deepEqual(
      germanOrthSyllables("Arbeitsplatz", {
        compound: { prefix: "Arbeits", rootWord: "Platz" },
      }),
      ["Ar", "beits", "platz"]
    );
  });

  it("splits hyphenated words on the hyphen", () => {
    assert.deepEqual(germanOrthSyllables("U-Bahn"), ["U", "Bahn"]);
  });

  it("syllabifies multi-word phrases per token", () => {
    assert.deepEqual(germanOrthSyllables("gute Mann"), ["gu", "te", "Mann"]);
  });

  it("keeps monosyllables whole", () => {
    assert.deepEqual(germanOrthSyllables("Buch"), ["Buch"]);
    assert.deepEqual(germanOrthSyllables("Rad"), ["Rad"]);
  });

  it("returns [] for empty / whitespace input", () => {
    assert.deepEqual(germanOrthSyllables(""), []);
    assert.deepEqual(germanOrthSyllables("   "), []);
  });

  it("peels -tion as its own beat", () => {
    assert.deepEqual(germanOrthSyllables("Station"), ["Sta", "tion"]);
    assert.deepEqual(germanOrthSyllables("Aktion"), ["Ak", "tion"]);
    assert.deepEqual(germanOrthSyllables("Nation"), ["Na", "tion"]);
  });

  it("peels -tionen / -sionen as tio/sio + nen", () => {
    assert.deepEqual(germanOrthSyllables("Aktionen"), ["Ak", "tio", "nen"]);
    assert.deepEqual(germanOrthSyllables("Nationen"), ["Na", "tio", "nen"]);
    assert.deepEqual(germanOrthSyllables("Informationen"), [
      "In",
      "for",
      "ma",
      "tio",
      "nen",
    ]);
    assert.deepEqual(germanOrthSyllables("Diskussionen"), [
      "Dis",
      "kus",
      "sio",
      "nen",
    ]);
  });

  it("does not peel be- across ei/eu diphthongs", () => {
    assert.deepEqual(germanOrthSyllables("Beutel"), ["Beu", "tel"]);
    assert.deepEqual(germanOrthSyllables("Beipack"), ["Bei", "pack"]);
    assert.deepEqual(germanOrthSyllables("beenden"), ["be", "en", "den"]);
    assert.deepEqual(germanOrthSyllables("beantworten"), [
      "be",
      "ant",
      "wor",
      "ten",
    ]);
  });

  it("keeps native Becken unprefixed and splits Café on é", () => {
    assert.deepEqual(germanOrthSyllables("Becken"), ["Be", "cken"]);
    assert.deepEqual(germanOrthSyllables("Café"), ["Ca", "fé"]);
  });

  it("splits hyphenated compound prefixes without leftover hyphens", () => {
    assert.deepEqual(
      germanOrthSyllables("S-Bahn", {
        compound: { prefix: "S-", rootWord: "Bahn" },
      }),
      ["S", "Bahn"]
    );
    assert.deepEqual(
      germanOrthSyllables("Check-in-Schalter", {
        compound: { prefix: "Check-in-", rootWord: "Schalter" },
      }),
      ["Check", "in", "Schal", "ter"]
    );
  });

  it("recursively syllabifies a nested compound root", () => {
    assert.deepEqual(
      germanOrthSyllables("Bushaltestelle", {
        compound: {
          prefix: "Bus",
          rootWord: "Haltestelle",
          rootCompound: { prefix: "Halte", rootWord: "Stelle" },
        },
      }),
      ["Bus", "hal", "te", "stel", "le"]
    );
  });

  it("splits -ieren via nuclei (ie diphthong)", () => {
    assert.deepEqual(germanOrthSyllables("studieren"), ["stu", "die", "ren"]);
  });
});

describe("karaokeSyllablesForPhrase", () => {
  it("prefixes a leading article beat", () => {
    const beats = karaokeSyllablesForPhrase("der Lehrer");
    assert.deepEqual(
      beats.map((b) => b.text),
      ["der", "Leh", "rer"]
    );
    assert.equal(beats[0].article, true);
    assert.equal(beats[1].stress, true);
  });

  it("marks first stem syllable stressed by default", () => {
    const beats = karaokeSyllablesForPhrase("Zeitung");
    assert.deepEqual(
      beats.map((b) => b.text),
      ["Zei", "tung"]
    );
    assert.equal(beats[0].stress, true);
    assert.equal(beats[1].stress, false);
  });

  it("shifts stress after unstressed inseparable prefixes", () => {
    const geschaeft = karaokeSyllablesForPhrase("das Geschäft");
    assert.deepEqual(
      geschaeft.map((b) => b.text),
      ["das", "Ge", "schäft"]
    );
    assert.equal(geschaeft[0].stress, false);
    assert.equal(geschaeft[1].stress, false);
    assert.equal(geschaeft[2].stress, true);

    const verstehen = karaokeSyllablesForPhrase("verstehen");
    assert.deepEqual(
      verstehen.map((b) => b.text),
      ["ver", "ste", "hen"]
    );
    assert.equal(verstehen[0].stress, false);
    assert.equal(verstehen[1].stress, true);
    assert.equal(verstehen[2].stress, false);

    const bequem = karaokeSyllablesForPhrase("bequem");
    assert.deepEqual(
      bequem.map((b) => b.text),
      ["be", "quem"]
    );
    assert.equal(bequem[0].stress, false);
    assert.equal(bequem[1].stress, true);
  });

  it("stresses the tio beat of -tionen plurals", () => {
    const beats = karaokeSyllablesForPhrase("die Aktionen");
    assert.deepEqual(
      beats.map((b) => b.text),
      ["die", "Ak", "tio", "nen"]
    );
    assert.equal(beats[2].stress, true);
  });

  it("keeps initial stress on denylisted native stems (geben / gehen)", () => {
    const geben = karaokeSyllablesForPhrase("geben");
    assert.deepEqual(
      geben.map((b) => b.text),
      ["ge", "ben"]
    );
    assert.equal(geben[0].stress, true);
    assert.equal(geben[1].stress, false);

    const gehen = karaokeSyllablesForPhrase("gehen");
    assert.deepEqual(
      gehen.map((b) => b.text),
      ["ge", "hen"]
    );
    assert.equal(gehen[0].stress, true);
  });

  it("stresses the -tion beat and the -ie- beat of -ieren", () => {
    const station = karaokeSyllablesForPhrase("Station");
    assert.deepEqual(
      station.map((b) => b.text),
      ["Sta", "tion"]
    );
    assert.equal(station[0].stress, false);
    assert.equal(station[1].stress, true);

    const studieren = karaokeSyllablesForPhrase("studieren");
    assert.deepEqual(
      studieren.map((b) => b.text),
      ["stu", "die", "ren"]
    );
    assert.equal(studieren[0].stress, false);
    assert.equal(studieren[1].stress, true);
    assert.equal(studieren[2].stress, false);
  });

  it("syllabifies multi-word phrases without trapping spaces", () => {
    const beats = karaokeSyllablesForPhrase("der gute Mann");
    assert.deepEqual(
      beats.map((b) => b.text),
      ["der", "gu", "te", "Mann"]
    );
    assert.equal(beats[0].article, true);
    assert.ok(beats.every((b) => !/\s/.test(b.text)));
  });

  it("returns [] for whitespace-only input", () => {
    assert.deepEqual(karaokeSyllablesForPhrase("   "), []);
  });
});