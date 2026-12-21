/**
 * WortMatch canonical lemma lexicon (gloss, examples, plurals, sisters, senses).
 *
 * gloss.en = primary drill/pack string. Optional senses[] for browse + routing.
 * gloss.enPlural = optional English plural for plural→EN Meaning cards
 *   (string override, or false to skip). Omitted → heuristic / irregular map.
 * Homographs with different article/plural are separate entries (see browseOnly).
 */

export const SISTER_CLUSTERS = Object.freeze([
  Object.freeze({ id: "bench", tier: "A", lemmas: Object.freeze(["Bank", "Sitzbank", "Parkbank"]) }),
  Object.freeze({ id: "oven", tier: "A", lemmas: Object.freeze(["Ofen", "Backofen", "Herd"]) }),
  Object.freeze({ id: "pack", tier: "A", lemmas: Object.freeze(["Packung", "Päckchen"]) }),
  Object.freeze({ id: "toilet", tier: "A", lemmas: Object.freeze(["Toilette", "WC"]) }),
  Object.freeze({ id: "bath", tier: "A", lemmas: Object.freeze(["Bad", "Badezimmer"]) }),
  Object.freeze({ id: "passport", tier: "A", lemmas: Object.freeze(["Pass", "Reisepass", "Passkontrolle"]) }),
  Object.freeze({ id: "umbrella", tier: "A", lemmas: Object.freeze(["Schirm", "Regenschirm", "Sonnenschirm"]) }),
  Object.freeze({ id: "chalkboard", tier: "A", lemmas: Object.freeze(["Tafel", "Kreidetafel"]) }),
  Object.freeze({ id: "seat_place", tier: "A", lemmas: Object.freeze(["Platz", "Sitzplatz", "Ort"]) }),
  Object.freeze({ id: "room", tier: "A", lemmas: Object.freeze(["Zimmer", "Raum"]) }),
  Object.freeze({ id: "shop", tier: "A", lemmas: Object.freeze(["Laden", "Geschäft"]) }),
  Object.freeze({ id: "train", tier: "A", lemmas: Object.freeze(["Bahn", "Zug", "S-Bahn"]) }),
  Object.freeze({ id: "hallway", tier: "A", lemmas: Object.freeze(["Gang", "Flur"]) }),
  Object.freeze({ id: "painting", tier: "A", lemmas: Object.freeze(["Bild", "Gemälde"]) }),
  Object.freeze({ id: "connection", tier: "A", lemmas: Object.freeze(["Verbindung", "Anschluss"]) }),
  Object.freeze({ id: "bag", tier: "A", lemmas: Object.freeze(["Tasche", "Beutel", "Täschchen", "Einkaufstasche", "Tüte", "Papiertüte"]) }),
  Object.freeze({ id: "towel", tier: "A", lemmas: Object.freeze(["Tuch", "Handtuch", "Geschirrtuch"]) }),
  Object.freeze({ id: "trash", tier: "A", lemmas: Object.freeze(["Mülltonne", "Mülleimer", "Tonne"]) }),
  Object.freeze({ id: "departure", tier: "B", lemmas: Object.freeze(["Abfahrt", "Abflug", "Abfahrtstafel"]) }),
  Object.freeze({ id: "offer", tier: "B", lemmas: Object.freeze(["Aktion", "Angebot"]) }),
  Object.freeze({ id: "display", tier: "B", lemmas: Object.freeze(["Anzeige", "Auslage", "Vitrine"]) }),
  Object.freeze({ id: "stool", tier: "B", lemmas: Object.freeze(["Hocker", "Barhocker"]) }),
  Object.freeze({ id: "belt", tier: "B", lemmas: Object.freeze(["Band", "Förderband", "Kassenband"]) }),
  Object.freeze({ id: "cart", tier: "B", lemmas: Object.freeze(["Wagen", "Einkaufswagen", "Kofferwagen", "Gepäckwagen", "Kinderwagen"]) }),
  Object.freeze({ id: "stop", tier: "B", lemmas: Object.freeze(["Haltestelle", "Bushaltestelle", "Straßenbahnhaltestelle", "Station"]) }),
  Object.freeze({ id: "card_ticket", tier: "B", lemmas: Object.freeze(["Karte", "Fahrkarte", "Eintrittskarte", "Kreditkarte", "Schlüsselkarte", "Bordkarte", "Ticket"]) }),
  Object.freeze({ id: "box", tier: "A", lemmas: Object.freeze(["Kasten", "Kiste", "Schachtel"]) }),
]);

export const LEXICON_ENTRIES = Object.freeze([
  Object.freeze({
    id: "abend_m",
    lemma: "Abend",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "evening" }),
    examples: Object.freeze([Object.freeze({ de: "Der Abend ist ruhig.", en: "The evening is quiet." })]),
    plural: Object.freeze({ form: "Abende", stem: "Abend", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "abfahrt_f",
    lemma: "Abfahrt",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "departure (rail / bus)" }),
    examples: Object.freeze([Object.freeze({ de: "Die Abfahrt ist um zehn.", en: "Departure is at ten." })]),
    plural: Object.freeze({ form: "Abfahrten", stem: "Abfahrt", ending: "en" }),
    sisterClusterIds: Object.freeze(["departure"])
  }),
  Object.freeze({
    id: "abfahrtstafel_f",
    lemma: "Abfahrtstafel",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "departure board" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Abfahrtstafel.", en: "I see the departure board." })]),
    plural: Object.freeze({ form: "Abfahrtstafeln", stem: "Abfahrtstafel", ending: "n" }),
    sisterClusterIds: Object.freeze(["departure"])
  }),
  Object.freeze({
    id: "abflug_m",
    lemma: "Abflug",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "departure" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Abflug.", en: "I see the departure." })]),
    plural: Object.freeze({ form: "Abflüge", stem: "Abflüg", ending: "e" }),
    sisterClusterIds: Object.freeze(["departure"])
  }),
  Object.freeze({
    id: "abgabe_f",
    lemma: "Abgabe",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "drop-off / submission" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Abgaben", stem: "Abgabe", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "aktion_f",
    lemma: "Aktion",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "special offer" }),
    examples: Object.freeze([Object.freeze({ de: "Heute gibt es eine Aktion auf Brot.", en: "There is a special offer on bread today." })]),
    plural: Object.freeze({ form: "Aktionen", stem: "Aktion", ending: "en" }),
    note: "-ion suffix → feminine",
    sisterClusterIds: Object.freeze(["offer"])
  }),
  Object.freeze({
    id: "alt_x",
    lemma: "alt",
    pos: "adj",
    article: null,
    gloss: Object.freeze({ en: "old" }),
    examples: Object.freeze([Object.freeze({ de: "Das Auto ist alt.", en: "The car is old." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "ampel_f",
    lemma: "Ampel",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "traffic light" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Ampel.", en: "I see the traffic light." })]),
    plural: Object.freeze({ form: "Ampeln", stem: "Ampel", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "amt_n",
    lemma: "Amt",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "agency / public office" }),
    examples: Object.freeze([Object.freeze({ de: "Das Amt ist geschlossen.", en: "The public office is closed." })]),
    plural: Object.freeze({ form: "Ämter", stem: "Ämt", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "angebot_n",
    lemma: "Angebot",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "offer / special" }),
    examples: Object.freeze([Object.freeze({ de: "Das Angebot ist hier.", en: "The offer is here." })]),
    plural: Object.freeze({ form: "Angebote", stem: "Angebot", ending: "e" }),
    sisterClusterIds: Object.freeze(["offer"])
  }),
  Object.freeze({
    id: "ankunft_f",
    lemma: "Ankunft",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "arrival" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Ankunft?", en: "Where is the arrival?" })]),
    plural: Object.freeze({ form: "Ankünfte", stem: "Ankünft", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "anschluss_m",
    lemma: "Anschluss",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "transfer / connection" }),
    examples: Object.freeze([Object.freeze({ de: "Wir haben zehn Minuten Anschluss.", en: "We have a ten-minute transfer." })]),
    plural: Object.freeze({ form: "Anschlüsse", stem: "Anschlüss", ending: "e" }),
    sisterClusterIds: Object.freeze(["connection"])
  }),
  Object.freeze({
    id: "antworten_x",
    lemma: "antworten",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to answer" }),
    examples: Object.freeze([Object.freeze({ de: "Bitte antworte dem Lehrer.", en: "Please answer the teacher." })]),
    plural: null,
    note: "Dative verb",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "anzeige_f",
    lemma: "Anzeige",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "display / screen" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Anzeige?", en: "Where is the display?" })]),
    plural: Object.freeze({ form: "Anzeigen", stem: "Anzeige", ending: "n" }),
    sisterClusterIds: Object.freeze(["display"])
  }),
  Object.freeze({
    id: "anzug_m",
    lemma: "Anzug",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "suit" }),
    examples: Object.freeze([Object.freeze({ de: "Der Anzug ist teuer.", en: "The suit is expensive." })]),
    plural: Object.freeze({ form: "Anzüge", stem: "Anzüg", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "apfel_m",
    lemma: "Apfel",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "apple" }),
    examples: Object.freeze([Object.freeze({ de: "Der Apfel ist rot.", en: "The apple is red." })]),
    plural: Object.freeze({ form: "Äpfel", stem: "Äpfel", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "apotheke_f",
    lemma: "Apotheke",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "pharmacy" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Apotheke.", en: "I see the pharmacy." })]),
    plural: Object.freeze({ form: "Apotheken", stem: "Apotheke", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "apotheker_person",
    lemma: "Apotheker",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "pharmacist" }),
    examples: Object.freeze([]),
    plural: null,
    forms: Object.freeze({
    masculine: Object.freeze({
      article: "der",
      form: "Apotheker",
      plural: Object.freeze({ form: "Apotheker", stem: "Apotheker", ending: "—" }),
      examples: Object.freeze([Object.freeze({ de: "Wo ist der Apotheker?", en: "Where is the pharmacist?" })])
    }),
    feminine: Object.freeze({
      article: "die",
      form: "Apothekerin",
      plural: Object.freeze({ form: "Apothekerinnen", stem: "Apothekerinn", ending: "en" }),
      examples: Object.freeze([Object.freeze({ de: "Wo ist die Apothekerin?", en: "Where is the pharmacist?" })])
    })
  }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "april_m",
    lemma: "April",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "April" }),
    examples: Object.freeze([Object.freeze({ de: "Der April ist hier.", en: "The April is here." })]),
    plural: Object.freeze({ form: "Aprile", stem: "April", ending: "e" }),
    note: "Months → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "arbeit_f",
    lemma: "Arbeit",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "work / job" }),
    examples: Object.freeze([Object.freeze({ de: "Die Arbeit ist wichtig.", en: "Work is important." })]),
    plural: Object.freeze({ form: "Arbeiten", stem: "Arbeit", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "arbeiter_m",
    lemma: "Arbeiter",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "worker" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Arbeiter.", en: "I see the worker." })]),
    plural: Object.freeze({ form: "Arbeiter", stem: "Arbeiter", ending: "—" }),
    note: "-er agent suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "arbeitsplatte_f",
    lemma: "Arbeitsplatte",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "countertop" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Arbeitsplatte.", en: "I see the countertop." })]),
    plural: Object.freeze({ form: "Arbeitsplatten", stem: "Arbeitsplatte", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "argument_n",
    lemma: "Argument",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "argument" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Argument.", en: "I see the argument." })]),
    plural: Object.freeze({ form: "Argumente", stem: "Argument", ending: "e" }),
    note: "-ment suffix → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "arzt_person",
    lemma: "Arzt",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "doctor" }),
    examples: Object.freeze([]),
    plural: null,
    forms: Object.freeze({
    masculine: Object.freeze({
      article: "der",
      form: "Arzt",
      plural: Object.freeze({ form: "Ärzte", stem: "Ärzt", ending: "e" }),
      examples: Object.freeze([Object.freeze({ de: "Wo ist der Arzt?", en: "Where is the doctor?" })])
    }),
    feminine: Object.freeze({
      article: "die",
      form: "Ärztin",
      plural: Object.freeze({ form: "Ärztinnen", stem: "Ärztinn", ending: "en" }),
      examples: Object.freeze([Object.freeze({ de: "Die Ärztin hilft dem Kind.", en: "The doctor is helping the child." })])
    })
  }),
    note: "Male professions → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "aufgabe_f",
    lemma: "Aufgabe",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "task / assignment" }),
    examples: Object.freeze([Object.freeze({ de: "Die Aufgabe ist schwer.", en: "The assignment is hard." })]),
    plural: Object.freeze({ form: "Aufgaben", stem: "Aufgabe", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "aufzug_m",
    lemma: "Aufzug",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "elevator" }),
    examples: Object.freeze([Object.freeze({ de: "Der Aufzug ist hier.", en: "The elevator is here." })]),
    plural: Object.freeze({ form: "Aufzüge", stem: "Aufzüg", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "auge_n",
    lemma: "Auge",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "eye" }),
    examples: Object.freeze([Object.freeze({ de: "Das Auge ist blau.", en: "The eye is blue." })]),
    plural: Object.freeze({ form: "Augen", stem: "Auge", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "august_m",
    lemma: "August",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "August" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den August.", en: "I see the August." })]),
    plural: Object.freeze({ form: "Auguste", stem: "August", ending: "e" }),
    note: "Months → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "aus_x",
    lemma: "aus",
    pos: "prep",
    article: null,
    gloss: Object.freeze({ en: "out of / from" }),
    examples: Object.freeze([Object.freeze({ de: "Sie kommt aus Berlin.", en: "She is from Berlin." })]),
    plural: null,
    note: "Dative preposition",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "ausgang_m",
    lemma: "Ausgang",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "exit" }),
    examples: Object.freeze([Object.freeze({ de: "Der Ausgang ist hier.", en: "The exit is here." })]),
    plural: Object.freeze({ form: "Ausgänge", stem: "Ausgäng", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "auslage_f",
    lemma: "Auslage",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "shop display / window display" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Auslage.", en: "I see the display case." })]),
    plural: Object.freeze({ form: "Auslagen", stem: "Auslage", ending: "n" }),
    sisterClusterIds: Object.freeze(["display"])
  }),
  Object.freeze({
    id: "ausser_x",
    lemma: "außer",
    pos: "prep",
    article: null,
    gloss: Object.freeze({ en: "except / besides" }),
    examples: Object.freeze([Object.freeze({ de: "Außer dem Hund war niemand da.", en: "Except for the dog, nobody was there." })]),
    plural: Object.freeze({ form: "außer", stem: "außer", ending: "—" }),
    note: "Dative preposition",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "ausstellung_f",
    lemma: "Ausstellung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "exhibition" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Ausstellung.", en: "I see the exhibition." })]),
    plural: Object.freeze({ form: "Ausstellungen", stem: "Ausstellung", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "auto_n",
    lemma: "Auto",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "car" }),
    examples: Object.freeze([Object.freeze({ de: "Das Auto steht vor dem Haus.", en: "The car is in front of the house." })]),
    plural: Object.freeze({ form: "Autos", stem: "Auto", ending: "s" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "automat_m",
    lemma: "Automat",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "vending machine / dispenser" }),
    examples: Object.freeze([Object.freeze({ de: "Der Automat ist wichtig.", en: "The machine matters." })]),
    plural: Object.freeze({ form: "Automaten", stem: "Automat", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "backblech_n",
    lemma: "Backblech",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "baking sheet" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Backblech.", en: "I see the baking sheet." })]),
    plural: Object.freeze({ form: "Backbleche", stem: "Backblech", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "baecker_person",
    lemma: "Bäcker",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "baker" }),
    examples: Object.freeze([]),
    plural: null,
    forms: Object.freeze({
    masculine: Object.freeze({
      article: "der",
      form: "Bäcker",
      plural: Object.freeze({ form: "Bäcker", stem: "Bäcker", ending: "—" }),
      examples: Object.freeze([Object.freeze({ de: "Ich sehe den Bäcker.", en: "I see the baker." })])
    }),
    feminine: Object.freeze({
      article: "die",
      form: "Bäckerin",
      plural: Object.freeze({ form: "Bäckerinnen", stem: "Bäckerinn", ending: "en" }),
      examples: Object.freeze([Object.freeze({ de: "Die Bäckerin ist hier.", en: "The baker is here." })])
    })
  }),
    note: "-er agent suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "baeckerei_f",
    lemma: "Bäckerei",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "bakery" }),
    examples: Object.freeze([Object.freeze({ de: "Die Bäckerei ist hier.", en: "The bakery is here." })]),
    plural: Object.freeze({ form: "Bäckereien", stem: "Bäckerei", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "backofen_m",
    lemma: "Backofen",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "baking oven" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Backofen?", en: "Where is the oven?" })]),
    plural: Object.freeze({ form: "Backöfen", stem: "Backöfen", ending: "—" }),
    sisterClusterIds: Object.freeze(["oven"])
  }),
  Object.freeze({
    id: "bad_n",
    lemma: "Bad",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "bath / bathroom" }),
    examples: Object.freeze([Object.freeze({ de: "Das Bad ist frei.", en: "The bathroom is free." })]),
    plural: Object.freeze({ form: "Bäder", stem: "Bäd", ending: "er" }),
    sisterClusterIds: Object.freeze(["bath"])
  }),
  Object.freeze({
    id: "baden_x",
    lemma: "baden",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to bathe / to swim" }),
    examples: Object.freeze([Object.freeze({ de: "Die Kinder baden.", en: "The children are bathing." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "badezimmer_n",
    lemma: "Badezimmer",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "bathroom" }),
    examples: Object.freeze([Object.freeze({ de: "Das Badezimmer ist hier.", en: "The bathroom is here." })]),
    plural: Object.freeze({ form: "Badezimmer", stem: "Badezimmer", ending: "—" }),
    sisterClusterIds: Object.freeze(["bath"])
  }),
  Object.freeze({
    id: "bahn_f",
    lemma: "Bahn",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "rail / train / way" }),
    examples: Object.freeze([Object.freeze({ de: "Die Bahn hat Verspätung.", en: "The train is delayed." })]),
    plural: Object.freeze({ form: "Bahnen", stem: "Bahn", ending: "en" }),
    sisterClusterIds: Object.freeze(["train"])
  }),
  Object.freeze({
    id: "bahnhof_m",
    lemma: "Bahnhof",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "train station" }),
    examples: Object.freeze([Object.freeze({ de: "Der Bahnhof ist hier.", en: "The train station is here." })]),
    plural: Object.freeze({ form: "Bahnhöfe", stem: "Bahnhöf", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "bahnsteig_m",
    lemma: "Bahnsteig",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "platform" }),
    examples: Object.freeze([Object.freeze({ de: "Wir warten auf dem Bahnsteig.", en: "We are waiting on the platform." })]),
    plural: Object.freeze({ form: "Bahnsteige", stem: "Bahnsteig", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "balkon_m",
    lemma: "Balkon",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "balcony" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Balkon.", en: "I see the balcony." })]),
    plural: Object.freeze({ form: "Balkone", stem: "Balkon", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "ball_m",
    lemma: "Ball",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "ball" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Ball.", en: "I see the ball." })]),
    plural: Object.freeze({ form: "Bälle", stem: "Bäll", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "banane_f",
    lemma: "Banane",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "banana" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Banane.", en: "I see the banana." })]),
    plural: Object.freeze({ form: "Bananen", stem: "Banane", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "band_f",
    lemma: "Band",
    pos: "noun",
    homographGroupId: "band",
    browseOnly: true,
    article: "die",
    gloss: Object.freeze({ en: "band (music)" }),
    examples: Object.freeze([Object.freeze({ de: "Die Band spielt laut.", en: "The band plays loudly." })]),
    plural: Object.freeze({ form: "Bands", stem: "Band", ending: "s" }),
    primarySenseId: "music",
    senses: Object.freeze([Object.freeze({ id: "music", en: "band (music)" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "band_m",
    lemma: "Band",
    pos: "noun",
    homographGroupId: "band",
    browseOnly: true,
    article: "der",
    gloss: Object.freeze({ en: "volume (book)" }),
    examples: Object.freeze([Object.freeze({ de: "Der Band ist dick.", en: "The volume is thick." })]),
    plural: Object.freeze({ form: "Bände", stem: "Bänd", ending: "e" }),
    primarySenseId: "volume",
    senses: Object.freeze([Object.freeze({ id: "volume", en: "volume (book)" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "band_n",
    lemma: "Band",
    pos: "noun",
    homographGroupId: "band",
    article: "das",
    gloss: Object.freeze({ en: "belt / ribbon" }),
    examples: Object.freeze([Object.freeze({ de: "Das Band ist wichtig.", en: "The belt matters." })]),
    plural: Object.freeze({ form: "Bänder", stem: "Bänd", ending: "er" }),
    primarySenseId: "ribbon",
    senses: Object.freeze([Object.freeze({ id: "ribbon", en: "belt / ribbon" })]),
    sisterClusterIds: Object.freeze(["belt"])
  }),
  Object.freeze({
    id: "bank_bench",
    lemma: "Bank",
    pos: "noun",
    homographGroupId: "bank",
    article: "die",
    gloss: Object.freeze({ en: "bench" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Bank?", en: "Where is the bench?" })]),
    plural: Object.freeze({ form: "Bänke", stem: "Bänk", ending: "e" }),
    primarySenseId: "bench",
    senses: Object.freeze([Object.freeze({ id: "bench", en: "bench" })]),
    sisterClusterIds: Object.freeze(["bench"])
  }),
  Object.freeze({
    id: "bank_finance",
    lemma: "Bank",
    pos: "noun",
    homographGroupId: "bank",
    browseOnly: true,
    article: "die",
    gloss: Object.freeze({ en: "bank (finance)" }),
    examples: Object.freeze([Object.freeze({ de: "Die Bank ist geschlossen.", en: "The bank is closed." })]),
    plural: Object.freeze({ form: "Banken", stem: "Bank", ending: "en" }),
    primarySenseId: "finance",
    senses: Object.freeze([Object.freeze({ id: "finance", en: "bank (finance)" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "barhocker_m",
    lemma: "Barhocker",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "bar stool" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Barhocker?", en: "Where is the bar stool?" })]),
    plural: Object.freeze({ form: "Barhocker", stem: "Barhocker", ending: "—" }),
    sisterClusterIds: Object.freeze(["stool"])
  }),
  Object.freeze({
    id: "bauen_x",
    lemma: "bauen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to build" }),
    examples: Object.freeze([Object.freeze({ de: "Sie bauen ein Haus.", en: "They are building a house." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "baum_m",
    lemma: "Baum",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "tree" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Baum.", en: "I see the tree." })]),
    plural: Object.freeze({ form: "Bäume", stem: "Bäum", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "becken_n",
    lemma: "Becken",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "basin / pool" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Becken", stem: "Becken", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "bedeutung_f",
    lemma: "Bedeutung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "meaning" }),
    examples: Object.freeze([Object.freeze({ de: "Die Bedeutung ist hier.", en: "The meaning is here." })]),
    plural: Object.freeze({ form: "Bedeutungen", stem: "Bedeutung", ending: "en" }),
    note: "-ung suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "bei_x",
    lemma: "bei",
    pos: "prep",
    article: null,
    gloss: Object.freeze({ en: "at / with" }),
    examples: Object.freeze([Object.freeze({ de: "Ich bin bei der Arbeit.", en: "I am at work." })]),
    plural: null,
    note: "Dative preposition",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "beipackzettel_m",
    lemma: "Beipackzettel",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "package leaflet" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Beipackzettel?", en: "Where is the package leaflet?" })]),
    plural: Object.freeze({ form: "Beipackzettel", stem: "Beipackzettel", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "berg_m",
    lemma: "Berg",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "mountain / hill" }),
    examples: Object.freeze([Object.freeze({ de: "Der Berg ist hoch.", en: "The mountain is high." })]),
    plural: Object.freeze({ form: "Berge", stem: "Berg", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "besteck_n",
    lemma: "Besteck",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "cutlery" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist das Besteck?", en: "Where is the cutlery?" })]),
    plural: Object.freeze({ form: "Bestecke", stem: "Besteck", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "besuchen_x",
    lemma: "besuchen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to visit" }),
    examples: Object.freeze([Object.freeze({ de: "Wir besuchen die Freundin.", en: "We are visiting the friend." })]),
    plural: Object.freeze({ form: "besuchen", stem: "besuchen", ending: "—" }),
    note: "Transitive verb → Accusative",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "besucher_person",
    lemma: "Besucher",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "visitor" }),
    examples: Object.freeze([]),
    plural: null,
    forms: Object.freeze({
    masculine: Object.freeze({
      article: "der",
      form: "Besucher",
      plural: Object.freeze({ form: "Besucher", stem: "Besucher", ending: "—" }),
      examples: Object.freeze([Object.freeze({ de: "Der Besucher ist hier.", en: "The visitor is here." })])
    }),
    feminine: Object.freeze({
      article: "die",
      form: "Besucherin",
      plural: Object.freeze({ form: "Besucherinnen", stem: "Besucherinn", ending: "en" }),
      examples: Object.freeze([Object.freeze({ de: "Die Besucherin ist hier.", en: "The visitor is here." })])
    })
  }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "bett_n",
    lemma: "Bett",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "bed" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Bett.", en: "I see the bed." })]),
    plural: Object.freeze({ form: "Betten", stem: "Bett", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "beutel_m",
    lemma: "Beutel",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "pouch / drawstring bag" }),
    examples: Object.freeze([Object.freeze({ de: "Der Beutel ist voll.", en: "The pouch is full." })]),
    plural: Object.freeze({ form: "Beutel", stem: "Beutel", ending: "—" }),
    sisterClusterIds: Object.freeze(["bag"])
  }),
  Object.freeze({
    id: "bewegung_f",
    lemma: "Bewegung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "movement" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Bewegung.", en: "I see the movement." })]),
    plural: Object.freeze({ form: "Bewegungen", stem: "Bewegung", ending: "en" }),
    note: "-ung suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "bier_n",
    lemma: "Bier",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "beer" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Bier.", en: "I see the beer." })]),
    plural: Object.freeze({ form: "Biere", stem: "Bier", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "bierdeckel_m",
    lemma: "Bierdeckel",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "beer coaster" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Bierdeckel?", en: "Where is the beer coaster?" })]),
    plural: Object.freeze({ form: "Bierdeckel", stem: "Bierdeckel", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "biergarten_m",
    lemma: "Biergarten",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "beer garden" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Biergarten.", en: "I see the beer garden." })]),
    plural: Object.freeze({ form: "Biergärten", stem: "Biergärten", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "bierkrug_m",
    lemma: "Bierkrug",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "beer mug" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Bierkrug?", en: "Where is the beer mug?" })]),
    plural: Object.freeze({ form: "Bierkrüge", stem: "Bierkrüg", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "bild_n",
    lemma: "Bild",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "picture / painting" }),
    examples: Object.freeze([Object.freeze({ de: "Das Bild ist hier.", en: "The picture is here." })]),
    plural: Object.freeze({ form: "Bilder", stem: "Bild", ending: "er" }),
    sisterClusterIds: Object.freeze(["painting"])
  }),
  Object.freeze({
    id: "bilderrahmen_m",
    lemma: "Bilderrahmen",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "picture frame" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Bilderrahmen?", en: "Where is the picture frame?" })]),
    plural: Object.freeze({ form: "Bilderrahmen", stem: "Bilderrahmen", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "birne_f",
    lemma: "Birne",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "pear" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Birne?", en: "Where is the pear?" })]),
    plural: Object.freeze({ form: "Birnen", stem: "Birne", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "bitten-um_x",
    lemma: "bitten um",
    pos: "verb+prep",
    article: null,
    gloss: Object.freeze({ en: "to ask for" }),
    examples: Object.freeze([Object.freeze({ de: "Ich bitte um die Rechnung.", en: "I ask for the bill." })]),
    plural: null,
    note: "um + Accusative",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "blech_n",
    lemma: "Blech",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "sheet metal / tray" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Bleche", stem: "Blech", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "blume_f",
    lemma: "Blume",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "flower" }),
    examples: Object.freeze([Object.freeze({ de: "Die Blume riecht schön.", en: "The flower smells nice." })]),
    plural: Object.freeze({ form: "Blumen", stem: "Blume", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "blumenstrauss_m",
    lemma: "Blumenstrauß",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "bouquet of flowers" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Blumenstrauß.", en: "I see the bouquet of flowers." })]),
    plural: Object.freeze({ form: "Blumensträuße", stem: "Blumensträuß", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "boden_m",
    lemma: "Boden",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "floor / ground" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Boden.", en: "I see the floor." })]),
    plural: Object.freeze({ form: "Böden", stem: "Böden", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "bordkarte_f",
    lemma: "Bordkarte",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "boarding pass" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Bordkarte?", en: "Where is the boarding pass?" })]),
    plural: Object.freeze({ form: "Bordkarten", stem: "Bordkarte", ending: "n" }),
    sisterClusterIds: Object.freeze(["card_ticket"])
  }),
  Object.freeze({
    id: "botschaft_f",
    lemma: "Botschaft",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "message" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Botschaft.", en: "I see the message." })]),
    plural: Object.freeze({ form: "Botschaften", stem: "Botschaft", ending: "en" }),
    primarySenseId: "message",
    senses: Object.freeze([Object.freeze({ id: "message", en: "message" }), Object.freeze({ id: "embassy", en: "embassy" })]),
    note: "-schaft suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "brauchen_x",
    lemma: "brauchen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to need" }),
    examples: Object.freeze([Object.freeze({ de: "Ich brauche ein Ticket.", en: "I need a ticket." })]),
    plural: Object.freeze({ form: "brauchen", stem: "brauchen", ending: "—" }),
    note: "Transitive verb → Accusative",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "brett_n",
    lemma: "Brett",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "wooden board / plank" }),
    examples: Object.freeze([Object.freeze({ de: "Das Brett ist wichtig.", en: "The board matters." })]),
    plural: Object.freeze({ form: "Bretter", stem: "Brett", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "brezel_f",
    lemma: "Brezel",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "pretzel" }),
    examples: Object.freeze([Object.freeze({ de: "Die Brezel ist hier.", en: "The pretzel is here." })]),
    plural: Object.freeze({ form: "Brezeln", stem: "Brezel", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "brief_m",
    lemma: "Brief",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "letter" }),
    examples: Object.freeze([Object.freeze({ de: "Der Brief ist hier.", en: "The letter is here." })]),
    plural: Object.freeze({ form: "Briefe", stem: "Brief", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "briefkasten_m",
    lemma: "Briefkasten",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "mailbox" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Briefkasten?", en: "Where is the mailbox?" })]),
    plural: Object.freeze({ form: "Briefkästen", stem: "Briefkästen", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "brille_f",
    lemma: "Brille",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "eyeglasses / glasses", enPlural: "pairs of glasses / eyeglasses" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Brille?", en: "Where are the glasses?" })]),
    plural: Object.freeze({ form: "Brillen", stem: "Brille", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "brot_n",
    lemma: "Brot",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "bread", enPlural: false }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Brot.", en: "I see the bread." })]),
    plural: Object.freeze({ form: "Brote", stem: "Brot", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "broetchen_n",
    lemma: "Brötchen",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "bread roll" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Brötchen.", en: "I see the bread roll." })]),
    plural: Object.freeze({ form: "Brötchen", stem: "Brötchen", ending: "—" }),
    note: "-chen diminutive → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "bruder_m",
    lemma: "Bruder",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "brother" }),
    examples: Object.freeze([Object.freeze({ de: "Mein Bruder spielt Fußball.", en: "My brother plays soccer." })]),
    plural: Object.freeze({ form: "Brüder", stem: "Brüd", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "brunnen_m",
    lemma: "Brunnen",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "fountain" }),
    examples: Object.freeze([Object.freeze({ de: "Der Brunnen ist hier.", en: "The fountain is here." })]),
    plural: Object.freeze({ form: "Brunnen", stem: "Brunnen", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "buch_n",
    lemma: "Buch",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "book" }),
    examples: Object.freeze([Object.freeze({ de: "Das Buch ist interessant.", en: "The book is interesting." })]),
    plural: Object.freeze({ form: "Bücher", stem: "Büch", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "buchhandlung_f",
    lemma: "Buchhandlung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "bookstore" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Buchhandlung?", en: "Where is the bookstore?" })]),
    plural: Object.freeze({ form: "Buchhandlungen", stem: "Buchhandlung", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "buechlein_x",
    lemma: "Büchlein",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Büchlein.", en: "I see the booklet." })]),
    plural: Object.freeze({ form: "Büchlein", stem: "Büchlein", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "buergersteig_m",
    lemma: "Bürgersteig",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "sidewalk" }),
    examples: Object.freeze([Object.freeze({ de: "Der Bürgersteig ist hier.", en: "The sidewalk is here." })]),
    plural: Object.freeze({ form: "Bürgersteige", stem: "Bürgersteig", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "buero_n",
    lemma: "Büro",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "office" }),
    examples: Object.freeze([Object.freeze({ de: "Das Büro ist hier.", en: "The office is here." })]),
    plural: Object.freeze({ form: "Büros", stem: "Büro", ending: "s" }),
    note: "Places/venues → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "buerste_f",
    lemma: "Bürste",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "brush" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Bürste?", en: "Where is the brush?" })]),
    plural: Object.freeze({ form: "Bürsten", stem: "Bürste", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "bus_m",
    lemma: "Bus",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "bus" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Bus.", en: "I see the bus." })]),
    plural: Object.freeze({ form: "Busse", stem: "Buss", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "bushaltestelle_f",
    lemma: "Bushaltestelle",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "bus stop" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Bushaltestelle?", en: "Where is the bus stop?" })]),
    plural: Object.freeze({ form: "Bushaltestellen", stem: "Bushaltestelle", ending: "n" }),
    sisterClusterIds: Object.freeze(["stop"])
  }),
  Object.freeze({
    id: "butter_f",
    lemma: "Butter",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "butter" }),
    examples: Object.freeze([Object.freeze({ de: "Die Butter steht im Kühlschrank.", en: "The butter is in the fridge." })]),
    plural: 'skip',
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "cafe_n",
    lemma: "Café",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "café" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Café.", en: "I see the café." })]),
    plural: Object.freeze({ form: "Cafés", stem: "Café", ending: "s" }),
    note: "Places/venues → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "check-in-schalter_m",
    lemma: "Check-in-Schalter",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "check-in counter" }),
    examples: Object.freeze([Object.freeze({ de: "Der Check-in-Schalter ist hier.", en: "The check-in counter is here." })]),
    plural: Object.freeze({ form: "Check-in-Schalter", stem: "Check-in-Schalter", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "computer_m",
    lemma: "Computer",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "computer" }),
    examples: Object.freeze([Object.freeze({ de: "Der Computer ist schnell.", en: "The computer is fast." })]),
    plural: Object.freeze({ form: "Computer", stem: "Computer", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "creme_f",
    lemma: "Creme",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "cream" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Creme?", en: "Where is the cream?" })]),
    plural: Object.freeze({ form: "Cremes", stem: "Creme", ending: "s" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "croissant_n",
    lemma: "Croissant",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "croissant" }),
    examples: Object.freeze([Object.freeze({ de: "Das Croissant ist hier.", en: "The croissant is here." })]),
    plural: Object.freeze({ form: "Croissants", stem: "Croissant", ending: "s" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "dach_n",
    lemma: "Dach",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "roof" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist das Dach?", en: "Where is the roof?" })]),
    plural: Object.freeze({ form: "Dächer", stem: "Däch", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "danken_x",
    lemma: "danken",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to thank" }),
    examples: Object.freeze([Object.freeze({ de: "Ich danke dir für die Hilfe.", en: "I thank you for the help." })]),
    plural: null,
    note: "Dative verb",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "datum_n",
    lemma: "Datum",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "date" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Daten", stem: "Dat", ending: "en" }),
    note: "-um suffix → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "decke_f",
    lemma: "Decke",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "blanket" }),
    examples: Object.freeze([Object.freeze({ de: "Die Decke ist hier.", en: "The blanket is here." })]),
    plural: Object.freeze({ form: "Decken", stem: "Decke", ending: "n" }),
    primarySenseId: "bedding",
    senses: Object.freeze([Object.freeze({ id: "bedding", en: "blanket" }), Object.freeze({ id: "ceiling", en: "ceiling" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "deckel_m",
    lemma: "Deckel",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "lid" }),
    examples: Object.freeze([Object.freeze({ de: "Der Deckel ist wichtig.", en: "The lid matters." })]),
    plural: Object.freeze({ form: "Deckel", stem: "Deckel", ending: "—" }),
    primarySenseId: "lid",
    senses: Object.freeze([Object.freeze({ id: "lid", en: "lid / cover" }), Object.freeze({ id: "coaster", en: "beer coaster" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "denken-an_x",
    lemma: "denken an",
    pos: "verb+prep",
    article: null,
    gloss: Object.freeze({ en: "to think of" }),
    examples: Object.freeze([Object.freeze({ de: "Ich denke an den Urlaub.", en: "I am thinking of the vacation." })]),
    plural: null,
    note: "an + Accusative",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "dezember_m",
    lemma: "Dezember",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "December" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Dezember.", en: "I see the December." })]),
    plural: Object.freeze({ form: "Dezember", stem: "Dezember", ending: "—" }),
    note: "Months → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "dienst_m",
    lemma: "Dienst",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "service / duty" }),
    examples: Object.freeze([Object.freeze({ de: "Der Dienst beginnt früh.", en: "The shift starts early." })]),
    plural: Object.freeze({ form: "Dienste", stem: "Dienst", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "dienstag_m",
    lemma: "Dienstag",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "Tuesday" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Dienstag.", en: "I see the Tuesday." })]),
    plural: Object.freeze({ form: "Dienstage", stem: "Dienstag", ending: "e" }),
    note: "Days of week → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "diskussion_f",
    lemma: "Diskussion",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "discussion" }),
    examples: Object.freeze([Object.freeze({ de: "Die Diskussion ist hier.", en: "The discussion is here." })]),
    plural: Object.freeze({ form: "Diskussionen", stem: "Diskussion", ending: "en" }),
    note: "-ion suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "dokument_n",
    lemma: "Dokument",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "document" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Dokument.", en: "I see the document." })]),
    plural: Object.freeze({ form: "Dokumente", stem: "Dokument", ending: "e" }),
    note: "-ment suffix → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "donner_m",
    lemma: "Donner",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "thunder" }),
    examples: Object.freeze([Object.freeze({ de: "Der Donner ist hier.", en: "The thunder is here." })]),
    plural: Object.freeze({ form: "Donner", stem: "Donner", ending: "—" }),
    note: "Weather phenomena → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "donnerstag_m",
    lemma: "Donnerstag",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "Thursday" }),
    examples: Object.freeze([Object.freeze({ de: "Der Donnerstag ist hier.", en: "The Thursday is here." })]),
    plural: Object.freeze({ form: "Donnerstage", stem: "Donnerstag", ending: "e" }),
    note: "Days of week → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "dorf_n",
    lemma: "Dorf",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "village" }),
    examples: Object.freeze([Object.freeze({ de: "Das Dorf ist klein.", en: "The village is small." })]),
    plural: Object.freeze({ form: "Dörfer", stem: "Dörf", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "dose_f",
    lemma: "Dose",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "tin can" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Dose.", en: "I see the tin can." })]),
    plural: Object.freeze({ form: "Dosen", stem: "Dose", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "durch_x",
    lemma: "durch",
    pos: "prep",
    article: null,
    gloss: Object.freeze({ en: "through" }),
    examples: Object.freeze([Object.freeze({ de: "Der Weg führt durch die Stadt.", en: "The path leads through the city." })]),
    plural: null,
    note: "Accusative preposition",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "dusche_f",
    lemma: "Dusche",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "shower" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Dusche.", en: "I see the shower." })]),
    plural: Object.freeze({ form: "Duschen", stem: "Dusche", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "ehrlichkeit_f",
    lemma: "Ehrlichkeit",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "honesty", enPlural: false }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Ehrlichkeit.", en: "I see the honesty." })]),
    plural: Object.freeze({ form: "Ehrlichkeiten", stem: "Ehrlichkeit", ending: "en" }),
    note: "-keit suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "ei_n",
    lemma: "Ei",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "egg" }),
    examples: Object.freeze([Object.freeze({ de: "Das Ei ist frisch.", en: "The egg is fresh." })]),
    plural: Object.freeze({ form: "Eier", stem: "Ei", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "eimer_m",
    lemma: "Eimer",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "bucket" }),
    examples: Object.freeze([Object.freeze({ de: "Der Eimer ist wichtig.", en: "The bucket matters." })]),
    plural: Object.freeze({ form: "Eimer", stem: "Eimer", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "eingang_m",
    lemma: "Eingang",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "entrance" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Eingang?", en: "Where is the entrance?" })]),
    plural: Object.freeze({ form: "Eingänge", stem: "Eingäng", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "einheit_f",
    lemma: "Einheit",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "unit / unity" }),
    examples: Object.freeze([Object.freeze({ de: "Die Einheit ist hier.", en: "The unit is here." })]),
    plural: Object.freeze({ form: "Einheiten", stem: "Einheit", ending: "en" }),
    note: "-heit suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "einkaufskorb_m",
    lemma: "Einkaufskorb",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "shopping basket" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Einkaufskorb.", en: "I see the shopping basket." })]),
    plural: Object.freeze({ form: "Einkaufskörbe", stem: "Einkaufskörb", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "einkaufstasche_f",
    lemma: "Einkaufstasche",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "shopping bag" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Einkaufstasche?", en: "Where is the shopping bag?" })]),
    plural: Object.freeze({ form: "Einkaufstaschen", stem: "Einkaufstasche", ending: "n" }),
    sisterClusterIds: Object.freeze(["bag"])
  }),
  Object.freeze({
    id: "einkaufswagen_m",
    lemma: "Einkaufswagen",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "shopping cart" }),
    examples: Object.freeze([Object.freeze({ de: "Der Einkaufswagen ist hier.", en: "The shopping cart is here." })]),
    plural: Object.freeze({ form: "Einkaufswagen", stem: "Einkaufswagen", ending: "—" }),
    sisterClusterIds: Object.freeze(["cart"])
  }),
  Object.freeze({
    id: "einladung_f",
    lemma: "Einladung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "invitation" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Einladung.", en: "I see the invitation." })]),
    plural: Object.freeze({ form: "Einladungen", stem: "Einladung", ending: "en" }),
    note: "-ung suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "eintrittskarte_f",
    lemma: "Eintrittskarte",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "admission ticket" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Eintrittskarte.", en: "I see the admission ticket." })]),
    plural: Object.freeze({ form: "Eintrittskarten", stem: "Eintrittskarte", ending: "n" }),
    sisterClusterIds: Object.freeze(["card_ticket"])
  }),
  Object.freeze({
    id: "eis_n",
    lemma: "Eis",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "ice cream" }),
    examples: Object.freeze([Object.freeze({ de: "Im Sommer esse ich Eis.", en: "In summer I eat ice cream." })]),
    plural: 'skip',
    primarySenseId: "icecream",
    senses: Object.freeze([Object.freeze({ id: "icecream", en: "ice cream" }), Object.freeze({ id: "ice", en: "ice" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "element_n",
    lemma: "Element",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "element" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Element.", en: "I see the element." })]),
    plural: Object.freeze({ form: "Elemente", stem: "Element", ending: "e" }),
    note: "-ment suffix → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "ende_n",
    lemma: "Ende",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "end" }),
    examples: Object.freeze([Object.freeze({ de: "Am Ende der Straße ist der Park.", en: "At the end of the street is the park." })]),
    plural: Object.freeze({ form: "Enden", stem: "Ende", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "entlang_x",
    lemma: "entlang",
    pos: "prep",
    article: null,
    gloss: Object.freeze({ en: "along" }),
    examples: Object.freeze([Object.freeze({ de: "Wir gehen den Parkweg entlang.", en: "We are walking along the park path." })]),
    plural: null,
    note: "Often postposed after the noun → Accusative (den Weg entlang)",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "erfahrung_f",
    lemma: "Erfahrung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "experience (knowledge/skill)" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Erfahrung?", en: "Where is the experience?" })]),
    plural: Object.freeze({ form: "Erfahrungen", stem: "Erfahrung", ending: "en" }),
    note: "-ung suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "erzaehlen_x",
    lemma: "erzählen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to tell" }),
    examples: Object.freeze([Object.freeze({ de: "Erzähle dem Kind eine Geschichte.", en: "Tell the child a story." })]),
    plural: null,
    note: "Dative listener",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "erzaehlung_f",
    lemma: "Erzählung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "story / narrative" }),
    examples: Object.freeze([Object.freeze({ de: "Die Erzählung ist hier.", en: "The story is here." })]),
    plural: Object.freeze({ form: "Erzählungen", stem: "Erzählung", ending: "en" }),
    note: "-ung suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "espressomaschine_f",
    lemma: "Espressomaschine",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "espresso machine" }),
    examples: Object.freeze([Object.freeze({ de: "Die Espressomaschine ist hier.", en: "The espresso machine is here." })]),
    plural: Object.freeze({ form: "Espressomaschinen", stem: "Espressomaschine", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "essen_x",
    lemma: "essen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to eat" }),
    examples: Object.freeze([Object.freeze({ de: "Wir essen die Pizza.", en: "We are eating the pizza." })]),
    plural: null,
    note: "Transitive verb → Accusative",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "essen_n",
    lemma: "Essen",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "food / meal" }),
    examples: Object.freeze([Object.freeze({ de: "Das Essen ist gut.", en: "The food is good." })]),
    plural: 'skip',
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "esszimmer_n",
    lemma: "Esszimmer",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "dining room" }),
    examples: Object.freeze([Object.freeze({ de: "Wir essen im Esszimmer.", en: "We eat in the dining room." })]),
    plural: Object.freeze({ form: "Esszimmer", stem: "Esszimmer", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "etikett_n",
    lemma: "Etikett",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "label / price tag" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Etiketten", stem: "Etikett", ending: "en" }),
    note: "-ett loanword → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "experiment_n",
    lemma: "Experiment",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "experiment" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Experiment.", en: "I see the experiment." })]),
    plural: Object.freeze({ form: "Experimente", stem: "Experiment", ending: "e" }),
    note: "-ment suffix → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fach_n",
    lemma: "Fach",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "compartment" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Fächer", stem: "Fäch", ending: "er" }),
    primarySenseId: "compartment",
    senses: Object.freeze([Object.freeze({ id: "compartment", en: "compartment / cubby" }), Object.freeze({ id: "subject", en: "school subject / field" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "faehigkeit_f",
    lemma: "Fähigkeit",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "ability" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Fähigkeit.", en: "I see the ability." })]),
    plural: Object.freeze({ form: "Fähigkeiten", stem: "Fähigkeit", ending: "en" }),
    note: "-keit suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fahren_x",
    lemma: "fahren",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to drive / to go" }),
    examples: Object.freeze([Object.freeze({ de: "Wir fahren nach Hause.", en: "We are driving home." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fahrer_person",
    lemma: "Fahrer",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "driver" }),
    examples: Object.freeze([]),
    plural: null,
    forms: Object.freeze({
    masculine: Object.freeze({
      article: "der",
      form: "Fahrer",
      plural: Object.freeze({ form: "Fahrer", stem: "Fahrer", ending: "—" }),
      examples: Object.freeze([Object.freeze({ de: "Wo ist der Fahrer?", en: "Where is the driver?" })])
    }),
    feminine: Object.freeze({
      article: "die",
      form: "Fahrerin",
      plural: Object.freeze({ form: "Fahrerinnen", stem: "Fahrerinn", ending: "en" }),
      examples: Object.freeze([Object.freeze({ de: "Ich sehe die Fahrerin.", en: "I see the driver." })])
    })
  }),
    note: "-er agent suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fahrgast_m",
    lemma: "Fahrgast",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "passenger" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Fahrgast.", en: "I see the passenger." })]),
    plural: Object.freeze({ form: "Fahrgäste", stem: "Fahrgäst", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fahrkarte_f",
    lemma: "Fahrkarte",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "fare ticket / train ticket" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Fahrkarte.", en: "I see the ticket." })]),
    plural: Object.freeze({ form: "Fahrkarten", stem: "Fahrkarte", ending: "n" }),
    sisterClusterIds: Object.freeze(["card_ticket"])
  }),
  Object.freeze({
    id: "fahrkartenautomat_m",
    lemma: "Fahrkartenautomat",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "ticket machine" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Fahrkartenautomat?", en: "Where is the ticket machine?" })]),
    plural: Object.freeze({ form: "Fahrkartenautomaten", stem: "Fahrkartenautomat", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fahrplan_m",
    lemma: "Fahrplan",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "timetable / schedule" }),
    examples: Object.freeze([Object.freeze({ de: "Der Fahrplan ist hier.", en: "The timetable is here." })]),
    plural: Object.freeze({ form: "Fahrpläne", stem: "Fahrplän", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fahrrad_n",
    lemma: "Fahrrad",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "bicycle" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Fahrrad.", en: "I see the bicycle." })]),
    plural: Object.freeze({ form: "Fahrräder", stem: "Fahrräd", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fahrt_f",
    lemma: "Fahrt",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "ride / trip" }),
    examples: Object.freeze([Object.freeze({ de: "Die Fahrt dauert eine Stunde.", en: "The ride takes an hour." })]),
    plural: Object.freeze({ form: "Fahrten", stem: "Fahrt", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "familie_f",
    lemma: "Familie",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "family" }),
    examples: Object.freeze([Object.freeze({ de: "Die Familie ist groß.", en: "The family is large." })]),
    plural: Object.freeze({ form: "Familien", stem: "Familie", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "februar_m",
    lemma: "Februar",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "February" }),
    examples: Object.freeze([Object.freeze({ de: "Der Februar ist hier.", en: "The February is here." })]),
    plural: Object.freeze({ form: "Februare", stem: "Februar", ending: "e" }),
    note: "Months → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fenster_n",
    lemma: "Fenster",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "window" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Fenster.", en: "I see the window." })]),
    plural: Object.freeze({ form: "Fenster", stem: "Fenster", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fern_x",
    lemma: "fern",
    pos: "adj",
    article: null,
    gloss: Object.freeze({ en: "far / distant" }),
    examples: Object.freeze([Object.freeze({ de: "Der Bahnhof ist fern.", en: "The station is far." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "finden_x",
    lemma: "finden",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to find" }),
    examples: Object.freeze([Object.freeze({ de: "Hast du das Buch gefunden?", en: "Did you find the book?" })]),
    plural: null,
    note: "Transitive verb → Accusative",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fisch_m",
    lemma: "Fisch",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "fish" }),
    examples: Object.freeze([Object.freeze({ de: "Der Fisch schmeckt gut.", en: "The fish tastes good." })]),
    plural: Object.freeze({ form: "Fische", stem: "Fisch", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "flasche_f",
    lemma: "Flasche",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "bottle" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Flasche?", en: "Where is the bottle?" })]),
    plural: Object.freeze({ form: "Flaschen", stem: "Flasche", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fleisch_n",
    lemma: "Fleisch",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "meat" }),
    examples: Object.freeze([Object.freeze({ de: "Wir kaufen Fleisch auf dem Markt.", en: "We buy meat at the market." })]),
    plural: 'skip',
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fluechtling_m",
    lemma: "Flüchtling",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "refugee" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Flüchtling.", en: "I see the refugee." })]),
    plural: Object.freeze({ form: "Flüchtlinge", stem: "Flüchtling", ending: "e" }),
    note: "-ling suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "flug_m",
    lemma: "Flug",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "flight" }),
    examples: Object.freeze([Object.freeze({ de: "Der Flug ist lang.", en: "The flight is long." })]),
    plural: Object.freeze({ form: "Flüge", stem: "Flüg", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "flughafen_m",
    lemma: "Flughafen",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "airport" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Flughafen.", en: "I see the airport." })]),
    plural: Object.freeze({ form: "Flughäfen", stem: "Flughäfen", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "flugzeug_n",
    lemma: "Flugzeug",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "airplane" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Flugzeug.", en: "I see the airplane." })]),
    plural: Object.freeze({ form: "Flugzeuge", stem: "Flugzeug", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "flur_m",
    lemma: "Flur",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "hallway" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Flur.", en: "I see the hallway." })]),
    plural: Object.freeze({ form: "Flure", stem: "Flur", ending: "e" }),
    sisterClusterIds: Object.freeze(["hallway"])
  }),
  Object.freeze({
    id: "folgen_x",
    lemma: "folgen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to follow" }),
    examples: Object.freeze([Object.freeze({ de: "Folge dem Weg.", en: "Follow the path." })]),
    plural: null,
    note: "Dative verb",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "foerderband_n",
    lemma: "Förderband",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "conveyor belt" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Förderband.", en: "I see the conveyor belt." })]),
    plural: Object.freeze({ form: "Förderbänder", stem: "Förderbänd", ending: "er" }),
    sisterClusterIds: Object.freeze(["belt"])
  }),
  Object.freeze({
    id: "fragen_x",
    lemma: "fragen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to ask" }),
    examples: Object.freeze([Object.freeze({ de: "Ich frage den Lehrer.", en: "I ask the teacher." })]),
    plural: null,
    note: "Transitive verb → Accusative",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "frau_f",
    lemma: "Frau",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "woman" }),
    examples: Object.freeze([Object.freeze({ de: "Die Frau kauft Brot.", en: "The woman is buying bread." })]),
    plural: Object.freeze({ form: "Frauen", stem: "Frau", ending: "en" }),
    note: "People → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fraeulein_x",
    lemma: "Fräulein",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist das Fräulein?", en: "Where is the young woman (dated)?" })]),
    plural: Object.freeze({ form: "Fräulein", stem: "Fräulein", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "frei_x",
    lemma: "frei",
    pos: "adj",
    article: null,
    gloss: Object.freeze({ en: "free / vacant" }),
    examples: Object.freeze([Object.freeze({ de: "Der Platz ist frei.", en: "The seat is free." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "freiheit_f",
    lemma: "Freiheit",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "freedom" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Freiheit.", en: "I see the freedom." })]),
    plural: Object.freeze({ form: "Freiheiten", stem: "Freiheit", ending: "en" }),
    note: "-heit suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "freitag_m",
    lemma: "Freitag",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "Friday" }),
    examples: Object.freeze([Object.freeze({ de: "Der Freitag ist hier.", en: "The Friday is here." })]),
    plural: Object.freeze({ form: "Freitage", stem: "Freitag", ending: "e" }),
    note: "Days of week → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fremd_x",
    lemma: "fremd",
    pos: "adj",
    article: null,
    gloss: Object.freeze({ en: "foreign / unfamiliar" }),
    examples: Object.freeze([Object.freeze({ de: "Das Wort ist fremd.", en: "The word is unfamiliar." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "freund_person",
    lemma: "Freund",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "friend" }),
    examples: Object.freeze([]),
    plural: null,
    forms: Object.freeze({
    masculine: Object.freeze({
      article: "der",
      form: "Freund",
      plural: Object.freeze({ form: "Freunde", stem: "Freund", ending: "e" }),
      examples: Object.freeze([Object.freeze({ de: "Mein Freund kommt am Wochenende.", en: "My friend is coming on the weekend." })])
    }),
    feminine: Object.freeze({
      article: "die",
      form: "Freundin",
      plural: Object.freeze({ form: "Freundinnen", stem: "Freundinn", ending: "en" }),
      examples: Object.freeze([Object.freeze({ de: "Ich treffe meine Freundin.", en: "I am meeting my friend." })])
    })
  }),
    note: "People → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "freundlichkeit_f",
    lemma: "Freundlichkeit",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "friendliness", enPlural: false }),
    examples: Object.freeze([Object.freeze({ de: "Die Freundlichkeit ist hier.", en: "The friendliness is here." })]),
    plural: Object.freeze({ form: "Freundlichkeiten", stem: "Freundlichkeit", ending: "en" }),
    note: "-keit suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "freundschaft_f",
    lemma: "Freundschaft",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "friendship" }),
    examples: Object.freeze([Object.freeze({ de: "Die Freundschaft ist hier.", en: "The friendship is here." })]),
    plural: Object.freeze({ form: "Freundschaften", stem: "Freundschaft", ending: "en" }),
    note: "-schaft suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "frost_m",
    lemma: "Frost",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "frost" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Frost.", en: "I see the frost." })]),
    plural: Object.freeze({ form: "Fröste", stem: "Fröst", ending: "e" }),
    note: "Weather phenomena → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fruehling_m",
    lemma: "Frühling",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "spring (season)" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Frühling?", en: "Where is the spring (season)?" })]),
    plural: Object.freeze({ form: "Frühlinge", stem: "Frühling", ending: "e" }),
    note: "Seasons & -ling → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fuehrer_person",
    lemma: "Führer",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "guide" }),
    examples: Object.freeze([]),
    plural: null,
    forms: Object.freeze({
    masculine: Object.freeze({
      article: "der",
      form: "Führer",
      plural: Object.freeze({ form: "Führer", stem: "Führer", ending: "—" }),
      examples: Object.freeze([Object.freeze({ de: "Ich sehe den Führer.", en: "I see the guide." })])
    }),
    feminine: Object.freeze({
      article: "die",
      form: "Führerin",
      plural: Object.freeze({ form: "Führerinnen", stem: "Führerinn", ending: "en" }),
      examples: Object.freeze([Object.freeze({ de: "Die Führerin ist hier.", en: "The guide is here." })])
    })
  }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fuer_x",
    lemma: "für",
    pos: "prep",
    article: null,
    gloss: Object.freeze({ en: "for" }),
    examples: Object.freeze([Object.freeze({ de: "Das Geschenk ist für dich.", en: "The gift is for you." })]),
    plural: null,
    note: "Accusative preposition",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fuss_m",
    lemma: "Fuß",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "foot" }),
    examples: Object.freeze([Object.freeze({ de: "Mein Fuß tut weh.", en: "My foot hurts." })]),
    plural: Object.freeze({ form: "Füße", stem: "Füß", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fussgaenger_m",
    lemma: "Fußgänger",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "pedestrian" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Fußgänger.", en: "I see the pedestrian." })]),
    plural: Object.freeze({ form: "Fußgänger", stem: "Fußgänger", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fussgaengerzone_f",
    lemma: "Fußgängerzone",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "pedestrian zone" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Fußgängerzone.", en: "I see the pedestrian zone." })]),
    plural: Object.freeze({ form: "Fußgängerzonen", stem: "Fußgängerzone", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "fussmatte_f",
    lemma: "Fußmatte",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "doormat" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Fußmatte.", en: "I see the doormat." })]),
    plural: Object.freeze({ form: "Fußmatten", stem: "Fußmatte", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gabel_f",
    lemma: "Gabel",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "fork" }),
    examples: Object.freeze([Object.freeze({ de: "Die Gabel ist hier.", en: "The fork is here." })]),
    plural: Object.freeze({ form: "Gabeln", stem: "Gabel", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gang_m",
    lemma: "Gang",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "aisle / hallway" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Gang?", en: "Where is the aisle?" })]),
    plural: Object.freeze({ form: "Gänge", stem: "Gäng", ending: "e" }),
    sisterClusterIds: Object.freeze(["hallway"])
  }),
  Object.freeze({
    id: "garage_f",
    lemma: "Garage",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "garage" }),
    examples: Object.freeze([Object.freeze({ de: "Das Auto ist in der Garage.", en: "The car is in the garage." })]),
    plural: Object.freeze({ form: "Garagen", stem: "Garage", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "garderobenhaken_m",
    lemma: "Garderobenhaken",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "coat hook" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Garderobenhaken?", en: "Where is the coat hook?" })]),
    plural: Object.freeze({ form: "Garderobenhaken", stem: "Garderobenhaken", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "garten_m",
    lemma: "Garten",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "garden" }),
    examples: Object.freeze([Object.freeze({ de: "Der Garten ist wichtig.", en: "The garden matters." })]),
    plural: Object.freeze({ form: "Gärten", stem: "Gärten", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gaertner_m",
    lemma: "Gärtner",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "gardener" }),
    examples: Object.freeze([Object.freeze({ de: "Der Gärtner ist hier.", en: "The gardener is here." })]),
    plural: Object.freeze({ form: "Gärtner", stem: "Gärtner", ending: "—" }),
    note: "-er agent suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gast_m",
    lemma: "Gast",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "guest" }),
    examples: Object.freeze([Object.freeze({ de: "Der Gast ist hier.", en: "The guest is here." })]),
    plural: Object.freeze({ form: "Gäste", stem: "Gäst", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gate_n",
    lemma: "Gate",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "gate" }),
    examples: Object.freeze([Object.freeze({ de: "Das Gate ist hier.", en: "The gate is here." })]),
    plural: Object.freeze({ form: "Gates", stem: "Gate", ending: "s" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gebaeck_n",
    lemma: "Gebäck",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "pastry / baked goods" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist das Gebäck?", en: "Where is the pastry?" })]),
    plural: Object.freeze({ form: "Gebäcke", stem: "Gebäck", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gebaeude_n",
    lemma: "Gebäude",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "building" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Gebäude.", en: "I see the building." })]),
    plural: Object.freeze({ form: "Gebäude", stem: "Gebäude", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "geben_x",
    lemma: "geben",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to give" }),
    examples: Object.freeze([Object.freeze({ de: "Ich gebe der Frau den Schlüssel.", en: "I give the woman the key." })]),
    plural: null,
    note: "Dative recipient (+ Accusative thing)",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "geburt_f",
    lemma: "Geburt",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "birth" }),
    examples: Object.freeze([Object.freeze({ de: "Die Geburt war gestern.", en: "The birth was yesterday." })]),
    plural: Object.freeze({ form: "Geburten", stem: "Geburt", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gefallen_x",
    lemma: "gefallen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to be pleasing" }),
    examples: Object.freeze([Object.freeze({ de: "Das Hemd gefällt mir.", en: "I like the shirt." })]),
    plural: null,
    note: "Dative verb",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gegen_x",
    lemma: "gegen",
    pos: "prep",
    article: null,
    gloss: Object.freeze({ en: "against" }),
    examples: Object.freeze([Object.freeze({ de: "Das Medikament hilft gegen Husten.", en: "The medicine helps against a cough." })]),
    plural: null,
    note: "Accusative preposition",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gehoeren_x",
    lemma: "gehören",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to belong to" }),
    examples: Object.freeze([Object.freeze({ de: "Das Buch gehört der Frau.", en: "The book belongs to the woman." })]),
    plural: null,
    note: "Dative verb",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "geld_n",
    lemma: "Geld",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "money", enPlural: false }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist das Geld?", en: "Where is the money?" })]),
    plural: Object.freeze({ form: "Gelder", stem: "Geld", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gemaelde_n",
    lemma: "Gemälde",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "painting" }),
    examples: Object.freeze([Object.freeze({ de: "Das Gemälde ist hier.", en: "The painting is here." })]),
    plural: Object.freeze({ form: "Gemälde", stem: "Gemälde", ending: "—" }),
    sisterClusterIds: Object.freeze(["painting"])
  }),
  Object.freeze({
    id: "gemuese_n",
    lemma: "Gemüse",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "vegetables" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Gemüse", stem: "Gemüse", ending: "—" }),
    note: "Ge- collective → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gepaeck_n",
    lemma: "Gepäck",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "luggage" }),
    examples: Object.freeze([Object.freeze({ de: "Das Gepäck ist hier.", en: "The luggage is here." })]),
    plural: 'skip',
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gepaeckabgabe_f",
    lemma: "Gepäckabgabe",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "baggage drop" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Gepäckabgabe.", en: "I see the baggage drop." })]),
    plural: Object.freeze({ form: "Gepäckabgaben", stem: "Gepäckabgabe", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gepaeckwagen_m",
    lemma: "Gepäckwagen",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "luggage trolley" }),
    examples: Object.freeze([Object.freeze({ de: "Der Gepäckwagen ist hier.", en: "The luggage trolley is here." })]),
    plural: Object.freeze({ form: "Gepäckwagen", stem: "Gepäckwagen", ending: "—" }),
    sisterClusterIds: Object.freeze(["cart"])
  }),
  Object.freeze({
    id: "geschaeft_n",
    lemma: "Geschäft",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "store / business" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Geschäft.", en: "I see the shop." })]),
    plural: Object.freeze({ form: "Geschäfte", stem: "Geschäft", ending: "e" }),
    sisterClusterIds: Object.freeze(["shop"])
  }),
  Object.freeze({
    id: "geschirr_n",
    lemma: "Geschirr",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "dishes / tableware" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Geschirre", stem: "Geschirr", ending: "e" }),
    note: "Ge- collective → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "geschirrtuch_n",
    lemma: "Geschirrtuch",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "dish towel" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Geschirrtuch.", en: "I see the dish towel." })]),
    plural: Object.freeze({ form: "Geschirrtücher", stem: "Geschirrtüch", ending: "er" }),
    sisterClusterIds: Object.freeze(["towel"])
  }),
  Object.freeze({
    id: "geschwindigkeit_f",
    lemma: "Geschwindigkeit",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "speed" }),
    examples: Object.freeze([Object.freeze({ de: "Die Geschwindigkeit ist hier.", en: "The speed is here." })]),
    plural: Object.freeze({ form: "Geschwindigkeiten", stem: "Geschwindigkeit", ending: "en" }),
    note: "-keit suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gesellschaft_f",
    lemma: "Gesellschaft",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "society" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Gesellschaft?", en: "Where is the society?" })]),
    plural: Object.freeze({ form: "Gesellschaften", stem: "Gesellschaft", ending: "en" }),
    primarySenseId: "society",
    senses: Object.freeze([Object.freeze({ id: "society", en: "society" }), Object.freeze({ id: "company", en: "company / companionship" })]),
    note: "-schaft suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gesundheit_f",
    lemma: "Gesundheit",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "health", enPlural: false }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Gesundheit.", en: "I see the health." })]),
    plural: Object.freeze({ form: "Gesundheiten", stem: "Gesundheit", ending: "en" }),
    note: "-heit suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "getraenkekarte_f",
    lemma: "Getränkekarte",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "drink menu" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Getränkekarte.", en: "I see the drink menu." })]),
    plural: Object.freeze({ form: "Getränkekarten", stem: "Getränkekarte", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gewuerz_n",
    lemma: "Gewürz",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "spice / seasoning" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Gewürze", stem: "Gewürz", ending: "e" }),
    note: "Ge- collective → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "glas_n",
    lemma: "Glas",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "glass" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Glas.", en: "I see the glass." })]),
    plural: Object.freeze({ form: "Gläser", stem: "Gläs", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "glauben_x",
    lemma: "glauben",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to believe" }),
    examples: Object.freeze([Object.freeze({ de: "Ich glaube dem Freund.", en: "I believe the friend." })]),
    plural: null,
    note: "Dative verb",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gleis_n",
    lemma: "Gleis",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "track" }),
    examples: Object.freeze([Object.freeze({ de: "Der Zug fährt von Gleis 4 ab.", en: "The train departs from track 4." })]),
    plural: Object.freeze({ form: "Gleise", stem: "Gleis", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gleisschild_n",
    lemma: "Gleisschild",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "track sign" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Gleisschild.", en: "I see the track sign." })]),
    plural: Object.freeze({ form: "Gleisschilder", stem: "Gleisschild", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "gross_x",
    lemma: "groß",
    pos: "adj",
    article: null,
    gloss: Object.freeze({ en: "big / tall" }),
    examples: Object.freeze([Object.freeze({ de: "Das Haus ist groß.", en: "The house is big." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "haben_x",
    lemma: "haben",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to have" }),
    examples: Object.freeze([Object.freeze({ de: "Wir haben keine Zeit.", en: "We have no time." })]),
    plural: null,
    note: "Transitive verb → Accusative",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "hafen_m",
    lemma: "Hafen",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "harbor / port" }),
    examples: Object.freeze([Object.freeze({ de: "Der Hafen ist hier.", en: "The harbor is here." })]),
    plural: Object.freeze({ form: "Häfen", stem: "Häfen", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "hagel_m",
    lemma: "Hagel",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "hail" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Hagel?", en: "Where is the hail?" })]),
    plural: 'skip',
    note: "Weather phenomena → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "hahn_m",
    lemma: "Hahn",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "tap / faucet" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Hähne", stem: "Hähn", ending: "e" }),
    primarySenseId: "tap",
    senses: Object.freeze([Object.freeze({ id: "tap", en: "tap / faucet" }), Object.freeze({ id: "rooster", en: "rooster" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "haken_m",
    lemma: "Haken",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "hook" }),
    examples: Object.freeze([Object.freeze({ de: "Der Haken ist wichtig.", en: "The hook matters." })]),
    plural: Object.freeze({ form: "Haken", stem: "Haken", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "halb_x",
    lemma: "halb",
    pos: "adj",
    article: null,
    gloss: Object.freeze({ en: "half" }),
    examples: Object.freeze([Object.freeze({ de: "Es ist halb drei.", en: "It is half past two." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "halten_x",
    lemma: "halten",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to hold / to stop" }),
    examples: Object.freeze([Object.freeze({ de: "Der Bus hält hier.", en: "The bus stops here." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "haltestange_f",
    lemma: "Haltestange",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "handrail" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Haltestange.", en: "I see the handrail." })]),
    plural: Object.freeze({ form: "Haltestangen", stem: "Haltestange", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "haltestelle_f",
    lemma: "Haltestelle",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "transit stop" }),
    examples: Object.freeze([Object.freeze({ de: "Die Haltestelle ist hier.", en: "The transit stop is here." })]),
    plural: Object.freeze({ form: "Haltestellen", stem: "Haltestelle", ending: "n" }),
    sisterClusterIds: Object.freeze(["stop"])
  }),
  Object.freeze({
    id: "hand_f",
    lemma: "Hand",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "hand" }),
    examples: Object.freeze([Object.freeze({ de: "Gib mir die Hand.", en: "Give me your hand." })]),
    plural: Object.freeze({ form: "Hände", stem: "Händ", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "handgepaeck_n",
    lemma: "Handgepäck",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "hand luggage" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist das Handgepäck?", en: "Where is the hand luggage?" })]),
    plural: 'skip',
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "handlung_f",
    lemma: "Handlung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "shop / action" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Handlungen", stem: "Handlung", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "handtuch_n",
    lemma: "Handtuch",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "towel" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Handtuch.", en: "I see the towel." })]),
    plural: Object.freeze({ form: "Handtücher", stem: "Handtüch", ending: "er" }),
    sisterClusterIds: Object.freeze(["towel"])
  }),
  Object.freeze({
    id: "handy_n",
    lemma: "Handy",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "cell phone / mobile" }),
    examples: Object.freeze([Object.freeze({ de: "Mein Handy ist neu.", en: "My cell phone is new." })]),
    plural: Object.freeze({ form: "Handys", stem: "Handy", ending: "s" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "haupt_x",
    lemma: "haupt",
    pos: "adj",
    article: null,
    gloss: Object.freeze({ en: "main / chief" }),
    examples: Object.freeze([Object.freeze({ de: "Das ist das Hauptproblem.", en: "That is the main problem." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "haus_n",
    lemma: "Haus",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "house" }),
    examples: Object.freeze([Object.freeze({ de: "Das Haus steht an der Ecke.", en: "The house is on the corner." })]),
    plural: Object.freeze({ form: "Häuser", stem: "Häus", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "haeuschen_n",
    lemma: "Häuschen",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "little house" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist das Häuschen?", en: "Where is the little house?" })]),
    plural: Object.freeze({ form: "Häuschen", stem: "Häuschen", ending: "—" }),
    note: "-chen diminutive → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "haeuslein_x",
    lemma: "Häuslein",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Häuslein.", en: "I see the little house." })]),
    plural: Object.freeze({ form: "Häuslein", stem: "Häuslein", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "haustuer_f",
    lemma: "Haustür",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "front door" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Haustür.", en: "I see the front door." })]),
    plural: Object.freeze({ form: "Haustüren", stem: "Haustür", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "heft_n",
    lemma: "Heft",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "notebook / exercise book" }),
    examples: Object.freeze([Object.freeze({ de: "Das Heft liegt hier.", en: "The notebook is lying here." })]),
    plural: Object.freeze({ form: "Hefte", stem: "Heft", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "helfen_x",
    lemma: "helfen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to help" }),
    examples: Object.freeze([Object.freeze({ de: "Kannst du mir helfen?", en: "Can you help me?" })]),
    plural: null,
    note: "Dative verb",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "hemd_n",
    lemma: "Hemd",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "shirt" }),
    examples: Object.freeze([Object.freeze({ de: "Das Hemd gefällt mir.", en: "I like the shirt." })]),
    plural: Object.freeze({ form: "Hemden", stem: "Hemd", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "herbst_m",
    lemma: "Herbst",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "autumn / fall" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Herbst?", en: "Where is the autumn?" })]),
    plural: Object.freeze({ form: "Herbste", stem: "Herbst", ending: "e" }),
    note: "Seasons → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "herd_m",
    lemma: "Herd",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "stove" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Herd.", en: "I see the stove." })]),
    plural: Object.freeze({ form: "Herde", stem: "Herd", ending: "e" }),
    sisterClusterIds: Object.freeze(["oven"])
  }),
  Object.freeze({
    id: "himmel_m",
    lemma: "Himmel",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "sky" }),
    examples: Object.freeze([Object.freeze({ de: "Der Himmel ist blau.", en: "The sky is blue." })]),
    plural: Object.freeze({ form: "Himmel", stem: "Himmel", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "hoch_x",
    lemma: "hoch",
    pos: "adj",
    article: null,
    gloss: Object.freeze({ en: "high / tall" }),
    examples: Object.freeze([Object.freeze({ de: "Der Berg ist hoch.", en: "The mountain is high." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "hocker_m",
    lemma: "Hocker",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "stool" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Hocker.", en: "I see the stool." })]),
    plural: Object.freeze({ form: "Hocker", stem: "Hocker", ending: "—" }),
    sisterClusterIds: Object.freeze(["stool"])
  }),
  Object.freeze({
    id: "hof_m",
    lemma: "Hof",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "courtyard" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Hof?", en: "Where is the courtyard?" })]),
    plural: Object.freeze({ form: "Höfe", stem: "Höf", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "hoffnung_f",
    lemma: "Hoffnung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "hope" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Hoffnung.", en: "I see the hope." })]),
    plural: Object.freeze({ form: "Hoffnungen", stem: "Hoffnung", ending: "en" }),
    note: "-ung suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "hose_f",
    lemma: "Hose",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "pants / trousers", enPlural: "pairs of pants / trousers" }),
    examples: Object.freeze([Object.freeze({ de: "Die Hose ist neu.", en: "The pants are new." })]),
    plural: Object.freeze({ form: "Hosen", stem: "Hose", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "hotel_n",
    lemma: "Hotel",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "hotel" }),
    examples: Object.freeze([Object.freeze({ de: "Das Hotel ist hier.", en: "The hotel is here." })]),
    plural: Object.freeze({ form: "Hotels", stem: "Hotel", ending: "s" }),
    note: "Places/venues → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "hund_m",
    lemma: "Hund",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "dog" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Hund.", en: "I see the dog." })]),
    plural: Object.freeze({ form: "Hunde", stem: "Hund", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "huendchen_n",
    lemma: "Hündchen",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "puppy / little dog" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist das Hündchen?", en: "Where is the puppy?" })]),
    plural: Object.freeze({ form: "Hündchen", stem: "Hündchen", ending: "—" }),
    note: "-chen diminutive → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "hustensaft_m",
    lemma: "Hustensaft",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "cough syrup" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Hustensaft?", en: "Where is the cough syrup?" })]),
    plural: Object.freeze({ form: "Hustensäfte", stem: "Hustensäft", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "information_f",
    lemma: "Information",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "information", enPlural: false }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Information?", en: "Where is the information?" })]),
    plural: Object.freeze({ form: "Informationen", stem: "Information", ending: "en" }),
    note: "-ion suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "instrument_n",
    lemma: "Instrument",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "instrument" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist das Instrument?", en: "Where is the instrument?" })]),
    plural: Object.freeze({ form: "Instrumente", stem: "Instrument", ending: "e" }),
    note: "-ment suffix → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "jacke_f",
    lemma: "Jacke",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "jacket" }),
    examples: Object.freeze([Object.freeze({ de: "Die Jacke ist warm.", en: "The jacket is warm." })]),
    plural: Object.freeze({ form: "Jacken", stem: "Jacke", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "jahr_n",
    lemma: "Jahr",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "year" }),
    examples: Object.freeze([Object.freeze({ de: "Nächstes Jahr lerne ich mehr.", en: "Next year I will learn more." })]),
    plural: Object.freeze({ form: "Jahre", stem: "Jahr", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "januar_m",
    lemma: "Januar",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "January" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Januar.", en: "I see the January." })]),
    plural: Object.freeze({ form: "Januare", stem: "Januar", ending: "e" }),
    note: "Months → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "joghurt_m",
    lemma: "Joghurt",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "yogurt" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Joghurt?", en: "Where is the yogurt?" })]),
    plural: Object.freeze({ form: "Joghurts", stem: "Joghurt", ending: "s" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "journalismus_m",
    lemma: "Journalismus",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "journalism" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Journalismus?", en: "Where is the journalism?" })]),
    plural: 'skip',
    note: "-ismus suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "juli_m",
    lemma: "Juli",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "July" }),
    examples: Object.freeze([Object.freeze({ de: "Der Juli ist hier.", en: "The July is here." })]),
    plural: Object.freeze({ form: "Julis", stem: "Juli", ending: "s" }),
    note: "Months → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "junge_m",
    lemma: "Junge",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "boy" }),
    examples: Object.freeze([Object.freeze({ de: "Der Junge fährt Fahrrad.", en: "The boy is riding a bike." })]),
    plural: Object.freeze({ form: "Jungen", stem: "Junge", ending: "n" }),
    note: "People → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "juni_m",
    lemma: "Juni",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "June" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Juni.", en: "I see the June." })]),
    plural: Object.freeze({ form: "Junis", stem: "Juni", ending: "s" }),
    note: "Months → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kaffee_m",
    lemma: "Kaffee",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "coffee" }),
    examples: Object.freeze([Object.freeze({ de: "Ich trinke einen Kaffee.", en: "I am drinking a coffee." })]),
    plural: Object.freeze({ form: "Kaffees", stem: "Kaffee", ending: "s" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kaninchen_n",
    lemma: "Kaninchen",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "rabbit" }),
    examples: Object.freeze([Object.freeze({ de: "Das Kaninchen ist hier.", en: "The rabbit is here." })]),
    plural: Object.freeze({ form: "Kaninchen", stem: "Kaninchen", ending: "—" }),
    note: "-chen ending → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kapitalismus_m",
    lemma: "Kapitalismus",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "capitalism" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Kapitalismus?", en: "Where is the capitalism?" })]),
    plural: 'skip',
    note: "-ismus suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "karotte_f",
    lemma: "Karotte",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "carrot" }),
    examples: Object.freeze([Object.freeze({ de: "Die Karotte ist hier.", en: "The carrot is here." })]),
    plural: Object.freeze({ form: "Karotten", stem: "Karotte", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "karte_f",
    lemma: "Karte",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "card" }),
    examples: Object.freeze([Object.freeze({ de: "Die Karte ist wichtig.", en: "The card matters." })]),
    plural: Object.freeze({ form: "Karten", stem: "Karte", ending: "n" }),
    primarySenseId: "card",
    senses: Object.freeze([Object.freeze({ id: "card", en: "card" }), Object.freeze({ id: "map", en: "map" }), Object.freeze({ id: "menu", en: "menu" }), Object.freeze({ id: "ticket", en: "ticket" })]),
    sisterClusterIds: Object.freeze(["card_ticket"])
  }),
  Object.freeze({
    id: "kartoffel_f",
    lemma: "Kartoffel",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "potato" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Kartoffel.", en: "I see the potato." })]),
    plural: Object.freeze({ form: "Kartoffeln", stem: "Kartoffel", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kaese_m",
    lemma: "Käse",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "cheese" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Käse.", en: "I see the cheese." })]),
    plural: Object.freeze({ form: "Käse", stem: "Käse", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kasse_f",
    lemma: "Kasse",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "cash register / checkout" }),
    examples: Object.freeze([Object.freeze({ de: "Die Kasse ist hier.", en: "The cash register is here." })]),
    plural: Object.freeze({ form: "Kassen", stem: "Kasse", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kassenband_n",
    lemma: "Kassenband",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "checkout conveyor belt" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Kassenband.", en: "I see the checkout conveyor belt." })]),
    plural: Object.freeze({ form: "Kassenbänder", stem: "Kassenbänd", ending: "er" }),
    sisterClusterIds: Object.freeze(["belt"])
  }),
  Object.freeze({
    id: "kassenkraft_f",
    lemma: "Kassenkraft",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "cashier" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Kassenkraft.", en: "I see the cashier." })]),
    plural: Object.freeze({ form: "Kassenkräfte", stem: "Kassenkräft", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kasten_m",
    lemma: "Kasten",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "rigid box" }),
    examples: Object.freeze([Object.freeze({ de: "Der Kasten ist wichtig.", en: "The box matters." })]),
    plural: Object.freeze({ form: "Kästen", stem: "Kästen", ending: "—" }),
    sisterClusterIds: Object.freeze(["box"])
  }),
  Object.freeze({
    id: "kaetzchen_n",
    lemma: "Kätzchen",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "kitten" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist das Kätzchen?", en: "Where is the kitten?" })]),
    plural: Object.freeze({ form: "Kätzchen", stem: "Kätzchen", ending: "—" }),
    note: "-chen diminutive → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "katze_f",
    lemma: "Katze",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "cat" }),
    examples: Object.freeze([Object.freeze({ de: "Die Katze schläft.", en: "The cat is sleeping." })]),
    plural: Object.freeze({ form: "Katzen", stem: "Katze", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kaufen_x",
    lemma: "kaufen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to buy" }),
    examples: Object.freeze([Object.freeze({ de: "Ich kaufe das Brot.", en: "I am buying the bread." })]),
    plural: null,
    note: "Transitive verb → Accusative",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "keller_m",
    lemma: "Keller",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "basement / cellar" }),
    examples: Object.freeze([Object.freeze({ de: "Die Koffer stehen im Keller.", en: "The suitcases are in the basement." })]),
    plural: Object.freeze({ form: "Keller", stem: "Keller", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kellner_person",
    lemma: "Kellner",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "waiter / server" }),
    examples: Object.freeze([]),
    plural: null,
    forms: Object.freeze({
    masculine: Object.freeze({
      article: "der",
      form: "Kellner",
      plural: Object.freeze({ form: "Kellner", stem: "Kellner", ending: "—" }),
      examples: Object.freeze([Object.freeze({ de: "Wo ist der Kellner?", en: "Where is the waiter?" })])
    }),
    feminine: Object.freeze({
      article: "die",
      form: "Kellnerin",
      plural: Object.freeze({ form: "Kellnerinnen", stem: "Kellnerinn", ending: "en" }),
      examples: Object.freeze([Object.freeze({ de: "Ich sehe die Kellnerin.", en: "I see the waitress." })])
    })
  }),
    note: "-er agent suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kind_n",
    lemma: "Kind",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "child" }),
    examples: Object.freeze([Object.freeze({ de: "Das Kind spielt im Park.", en: "The child is playing in the park." })]),
    plural: Object.freeze({ form: "Kinder", stem: "Kind", ending: "er" }),
    note: "Young people / -kind → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kinderwagen_m",
    lemma: "Kinderwagen",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "stroller" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Kinderwagen?", en: "Where is the stroller?" })]),
    plural: Object.freeze({ form: "Kinderwagen", stem: "Kinderwagen", ending: "—" }),
    sisterClusterIds: Object.freeze(["cart"])
  }),
  Object.freeze({
    id: "kindlein_x",
    lemma: "Kindlein",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist das Kindlein?", en: "Where is the little child?" })]),
    plural: Object.freeze({ form: "Kindlein", stem: "Kindlein", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kino_n",
    lemma: "Kino",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "cinema" }),
    examples: Object.freeze([Object.freeze({ de: "Das Kino ist hier.", en: "The cinema is here." })]),
    plural: Object.freeze({ form: "Kinos", stem: "Kino", ending: "s" }),
    note: "Places/venues → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kiosk_m",
    lemma: "Kiosk",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "kiosk" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Kiosk.", en: "I see the kiosk." })]),
    plural: Object.freeze({ form: "Kioske", stem: "Kiosk", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kiste_f",
    lemma: "Kiste",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "crate" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Kiste.", en: "I see the crate." })]),
    plural: Object.freeze({ form: "Kisten", stem: "Kiste", ending: "n" }),
    sisterClusterIds: Object.freeze(["box"])
  }),
  Object.freeze({
    id: "klarheit_f",
    lemma: "Klarheit",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "clarity" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Klarheit?", en: "Where is the clarity?" })]),
    plural: Object.freeze({ form: "Klarheiten", stem: "Klarheit", ending: "en" }),
    note: "-heit suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kleidung_f",
    lemma: "Kleidung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "clothing / clothes", enPlural: false }),
    examples: Object.freeze([Object.freeze({ de: "Die Kleidung ist neu.", en: "The clothing is new." })]),
    // Rare/collective Kleidungen — not a beginner plural drill.
    plural: 'skip',
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "klein_x",
    lemma: "klein",
    pos: "adj",
    article: null,
    gloss: Object.freeze({ en: "small / little" }),
    examples: Object.freeze([Object.freeze({ de: "Der Tisch ist klein.", en: "The table is small." })]),
    plural: Object.freeze({ form: "klein", stem: "klein", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kleingeld_n",
    lemma: "Kleingeld",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "small change" }),
    examples: Object.freeze([Object.freeze({ de: "Ich brauche Kleingeld für den Automaten.", en: "I need change for the machine." })]),
    plural: 'skip',
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "klingel_f",
    lemma: "Klingel",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "doorbell" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Klingel?", en: "Where is the doorbell?" })]),
    plural: Object.freeze({ form: "Klingeln", stem: "Klingel", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kneipe_f",
    lemma: "Kneipe",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "pub / tavern" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Kneipe.", en: "I see the pub." })]),
    plural: Object.freeze({ form: "Kneipen", stem: "Kneipe", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "knopf_m",
    lemma: "Knopf",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "button" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Knopf?", en: "Where is the button?" })]),
    plural: Object.freeze({ form: "Knöpfe", stem: "Knöpf", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "koch_person",
    lemma: "Koch",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "cook / chef" }),
    examples: Object.freeze([]),
    plural: null,
    forms: Object.freeze({
    masculine: Object.freeze({
      article: "der",
      form: "Koch",
      plural: Object.freeze({ form: "Köche", stem: "Köch", ending: "e" }),
      examples: Object.freeze([Object.freeze({ de: "Ich sehe den Koch.", en: "I see the cook." })])
    }),
    feminine: Object.freeze({
      article: "die",
      form: "Köchin",
      plural: Object.freeze({ form: "Köchinnen", stem: "Köchinn", ending: "en" }),
      examples: Object.freeze([Object.freeze({ de: "Die Köchin macht die Suppe.", en: "The cook is making the soup." })])
    })
  }),
    note: "Male professions → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kochen_x",
    lemma: "kochen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to cook" }),
    examples: Object.freeze([Object.freeze({ de: "Ich koche Suppe.", en: "I am cooking soup." })]),
    plural: Object.freeze({ form: "kochen", stem: "kochen", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kocher_m",
    lemma: "Kocher",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "cooker / boiler" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Kocher", stem: "Kocher", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "koffer_m",
    lemma: "Koffer",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "suitcase" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Koffer?", en: "Where is the suitcase?" })]),
    plural: Object.freeze({ form: "Koffer", stem: "Koffer", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kofferwagen_m",
    lemma: "Kofferwagen",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "luggage cart" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Kofferwagen?", en: "Where is the luggage cart?" })]),
    plural: Object.freeze({ form: "Kofferwagen", stem: "Kofferwagen", ending: "—" }),
    sisterClusterIds: Object.freeze(["cart"])
  }),
  Object.freeze({
    id: "kontrolle_f",
    lemma: "Kontrolle",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "check / inspection" }),
    examples: Object.freeze([Object.freeze({ de: "Die Kontrolle ist wichtig.", en: "The check matters." })]),
    plural: Object.freeze({ form: "Kontrollen", stem: "Kontrolle", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kopf_m",
    lemma: "Kopf",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "head" }),
    examples: Object.freeze([Object.freeze({ de: "Er schüttelt den Kopf.", en: "He shakes his head." })]),
    plural: Object.freeze({ form: "Köpfe", stem: "Köpf", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "korb_m",
    lemma: "Korb",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "basket" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Korb.", en: "I see the basket." })]),
    plural: Object.freeze({ form: "Körbe", stem: "Körb", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "koerbchen_n",
    lemma: "Körbchen",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "small basket" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Körbchen.", en: "I see the little basket." })]),
    plural: Object.freeze({ form: "Körbchen", stem: "Körbchen", ending: "—" }),
    note: "-chen diminutive → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kraft_f",
    lemma: "Kraft",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "force / strength" }),
    examples: Object.freeze([Object.freeze({ de: "die Kraft ist hier.", en: "The power is here." })]),
    plural: Object.freeze({ form: "Kräfte", stem: "Kräft", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "krank_x",
    lemma: "krank",
    pos: "adj",
    article: null,
    gloss: Object.freeze({ en: "sick / ill" }),
    examples: Object.freeze([Object.freeze({ de: "Das Kind ist krank.", en: "The child is sick." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "krankenhaus_n",
    lemma: "Krankenhaus",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "hospital" }),
    examples: Object.freeze([Object.freeze({ de: "Er arbeitet im Krankenhaus.", en: "He works in the hospital." })]),
    plural: Object.freeze({ form: "Krankenhäuser", stem: "Krankenhäus", ending: "er" }),
    note: "Compound with das Haus → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "krankheit_f",
    lemma: "Krankheit",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "illness" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Krankheit.", en: "I see the illness." })]),
    plural: Object.freeze({ form: "Krankheiten", stem: "Krankheit", ending: "en" }),
    note: "-heit suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kreditkarte_f",
    lemma: "Kreditkarte",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "credit card" }),
    examples: Object.freeze([Object.freeze({ de: "Ich zahle mit der Kreditkarte.", en: "I am paying with the credit card." })]),
    plural: Object.freeze({ form: "Kreditkarten", stem: "Kreditkarte", ending: "n" }),
    sisterClusterIds: Object.freeze(["card_ticket"])
  }),
  Object.freeze({
    id: "kreidetafel_f",
    lemma: "Kreidetafel",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "chalk board / chalkboard" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Kreidetafel?", en: "Where is the chalkboard?" })]),
    plural: Object.freeze({ form: "Kreidetafeln", stem: "Kreidetafel", ending: "n" }),
    sisterClusterIds: Object.freeze(["chalkboard"])
  }),
  Object.freeze({
    id: "kreuzung_f",
    lemma: "Kreuzung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "intersection" }),
    examples: Object.freeze([Object.freeze({ de: "Die Kreuzung ist hier.", en: "The intersection is here." })]),
    plural: Object.freeze({ form: "Kreuzungen", stem: "Kreuzung", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "krug_m",
    lemma: "Krug",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "mug / pitcher" }),
    examples: Object.freeze([Object.freeze({ de: "Der Krug ist wichtig.", en: "The mug matters." })]),
    plural: Object.freeze({ form: "Krüge", stem: "Krüg", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kueche_f",
    lemma: "Küche",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "kitchen" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Küche?", en: "Where is the kitchen?" })]),
    plural: Object.freeze({ form: "Küchen", stem: "Küche", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kuchen_m",
    lemma: "Kuchen",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "cake" }),
    examples: Object.freeze([Object.freeze({ de: "Der Kuchen ist hier.", en: "The cake is here." })]),
    plural: Object.freeze({ form: "Kuchen", stem: "Kuchen", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kuehl_x",
    lemma: "kühl",
    pos: "adj",
    article: null,
    gloss: Object.freeze({ en: "cool / chilly" }),
    examples: Object.freeze([Object.freeze({ de: "Das Wasser ist kühl.", en: "The water is cool." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kuehlschrank_m",
    lemma: "Kühlschrank",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "refrigerator" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Kühlschrank?", en: "Where is the refrigerator?" })]),
    plural: Object.freeze({ form: "Kühlschränke", stem: "Kühlschränk", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kunde_person",
    lemma: "Kunde",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "customer" }),
    examples: Object.freeze([]),
    plural: null,
    forms: Object.freeze({
    masculine: Object.freeze({
      article: "der",
      form: "Kunde",
      plural: Object.freeze({ form: "Kunden", stem: "Kunde", ending: "n" }),
      examples: Object.freeze([Object.freeze({ de: "Der Kunde ist hier.", en: "The customer is here." })])
    }),
    feminine: Object.freeze({
      article: "die",
      form: "Kundin",
      plural: Object.freeze({ form: "Kundinnen", stem: "Kundinn", ending: "en" }),
      examples: Object.freeze([Object.freeze({ de: "Ich sehe die Kundin.", en: "I see the customer." })])
    })
  }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kuerbis_m",
    lemma: "Kürbis",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "pumpkin" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Kürbis.", en: "I see the pumpkin." })]),
    plural: Object.freeze({ form: "Kürbisse", stem: "Kürbiss", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "kurs_m",
    lemma: "Kurs",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "course / class" }),
    examples: Object.freeze([Object.freeze({ de: "Der Kurs beginnt heute.", en: "The course starts today." })]),
    plural: Object.freeze({ form: "Kurse", stem: "Kurs", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "laden_m",
    lemma: "Laden",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "shop / storefront" }),
    examples: Object.freeze([Object.freeze({ de: "Der Laden ist noch offen.", en: "The shop is still open." })]),
    plural: Object.freeze({ form: "Läden", stem: "Läden", ending: "—" }),
    sisterClusterIds: Object.freeze(["shop"])
  }),
  Object.freeze({
    id: "laib_m",
    lemma: "Laib",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "loaf" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Laib?", en: "Where is the loaf?" })]),
    plural: Object.freeze({ form: "Laibe", stem: "Laib", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "lampe_f",
    lemma: "Lampe",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "lamp" }),
    examples: Object.freeze([Object.freeze({ de: "Die Lampe ist hier.", en: "The lamp is here." })]),
    plural: Object.freeze({ form: "Lampen", stem: "Lampe", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "land_n",
    lemma: "Land",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "country / land" }),
    examples: Object.freeze([Object.freeze({ de: "Das Land ist schön.", en: "The country is beautiful." })]),
    plural: Object.freeze({ form: "Länder", stem: "Länd", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "landschaft_f",
    lemma: "Landschaft",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "landscape" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Landschaft?", en: "Where is the landscape?" })]),
    plural: Object.freeze({ form: "Landschaften", stem: "Landschaft", ending: "en" }),
    note: "-schaft suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "laterne_f",
    lemma: "Laterne",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "streetlamp" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Laterne?", en: "Where is the streetlamp?" })]),
    plural: Object.freeze({ form: "Laternen", stem: "Laterne", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "leben_n",
    lemma: "Leben",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "life" }),
    examples: Object.freeze([Object.freeze({ de: "Das Leben ist kurz.", en: "Life is short." })]),
    plural: Object.freeze({ form: "Leben", stem: "Leben", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "lehrer_person",
    lemma: "Lehrer",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "teacher" }),
    examples: Object.freeze([]),
    plural: null,
    forms: Object.freeze({
    masculine: Object.freeze({
      article: "der",
      form: "Lehrer",
      plural: Object.freeze({ form: "Lehrer", stem: "Lehrer", ending: "—" }),
      examples: Object.freeze([Object.freeze({ de: "Der Lehrer erklärt die Regel.", en: "The teacher explains the rule." })])
    }),
    feminine: Object.freeze({
      article: "die",
      form: "Lehrerin",
      plural: Object.freeze({ form: "Lehrerinnen", stem: "Lehrerinn", ending: "en" }),
      examples: Object.freeze([Object.freeze({ de: "Die Lehrerin erklärt die Regel.", en: "The teacher explains the rule." })])
    })
  }),
    note: "-er agent suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "lehrling_m",
    lemma: "Lehrling",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "apprentice" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Lehrling?", en: "Where is the apprentice?" })]),
    plural: Object.freeze({ form: "Lehrlinge", stem: "Lehrling", ending: "e" }),
    note: "-ling suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "lesen_x",
    lemma: "lesen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to read" }),
    examples: Object.freeze([Object.freeze({ de: "Er liest die Zeitung.", en: "He is reading the newspaper." })]),
    plural: null,
    note: "Transitive verb → Accusative",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "licht_n",
    lemma: "Licht",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "light" }),
    examples: Object.freeze([Object.freeze({ de: "Das Licht ist an.", en: "The light is on." })]),
    plural: Object.freeze({ form: "Lichter", stem: "Licht", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "liebling_m",
    lemma: "Liebling",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "favorite / darling" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Liebling.", en: "I see the favorite." })]),
    plural: Object.freeze({ form: "Lieblinge", stem: "Liebling", ending: "e" }),
    note: "-ling suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "lilie_f",
    lemma: "Lilie",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "lily" }),
    examples: Object.freeze([Object.freeze({ de: "Die Lilie ist hier.", en: "The lily is here." })]),
    plural: Object.freeze({ form: "Lilien", stem: "Lilie", ending: "n" }),
    note: "Flowers → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "linie_f",
    lemma: "Linie",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "transit line" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Linie?", en: "Where is the transit line?" })]),
    plural: Object.freeze({ form: "Linien", stem: "Linie", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "loeffel_m",
    lemma: "Löffel",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "spoon" }),
    examples: Object.freeze([Object.freeze({ de: "Der Löffel ist hier.", en: "The spoon is here." })]),
    plural: Object.freeze({ form: "Löffel", stem: "Löffel", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "loesung_f",
    lemma: "Lösung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "solution" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Lösung.", en: "I see the solution." })]),
    plural: Object.freeze({ form: "Lösungen", stem: "Lösung", ending: "en" }),
    note: "-ung suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "machen_x",
    lemma: "machen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to make / do" }),
    examples: Object.freeze([Object.freeze({ de: "Ich mache die Übung.", en: "I am doing the exercise." })]),
    plural: Object.freeze({ form: "machen", stem: "machen", ending: "—" }),
    note: "Transitive verb → Accusative",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "maedchen_n",
    lemma: "Mädchen",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "girl" }),
    examples: Object.freeze([Object.freeze({ de: "Das Mädchen spielt im Park.", en: "The girl is playing in the park." })]),
    plural: Object.freeze({ form: "Mädchen", stem: "Mädchen", ending: "—" }),
    note: "-chen diminutive → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "mai_m",
    lemma: "Mai",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "May" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Mai?", en: "Where is the May?" })]),
    plural: Object.freeze({ form: "Maie", stem: "Mai", ending: "e" }),
    note: "Months → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "mann_m",
    lemma: "Mann",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "man" }),
    examples: Object.freeze([Object.freeze({ de: "Der Mann wartet am Bahnhof.", en: "The man is waiting at the station." })]),
    plural: Object.freeze({ form: "Männer", stem: "Männ", ending: "er" }),
    note: "People → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "mannschaft_f",
    lemma: "Mannschaft",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "team" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Mannschaft?", en: "Where is the team?" })]),
    plural: Object.freeze({ form: "Mannschaften", stem: "Mannschaft", ending: "en" }),
    note: "-schaft suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "mantel_m",
    lemma: "Mantel",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "coat" }),
    examples: Object.freeze([Object.freeze({ de: "Im Winter trage ich den Mantel.", en: "In winter I wear the coat." })]),
    plural: Object.freeze({ form: "Mäntel", stem: "Mäntel", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "maerchen_n",
    lemma: "Märchen",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "fairy tale" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Märchen.", en: "I see the fairy tale." })]),
    plural: Object.freeze({ form: "Märchen", stem: "Märchen", ending: "—" }),
    note: "-chen diminutive → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "marke_f",
    lemma: "Marke",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "brand" }),
    examples: Object.freeze([Object.freeze({ de: "Die Marke ist bekannt.", en: "The brand is well known." })]),
    plural: Object.freeze({ form: "Marken", stem: "Marke", ending: "n" }),
    primarySenseId: "brand",
    senses: Object.freeze([Object.freeze({ id: "brand", en: "brand / make" }), Object.freeze({ id: "stamp", en: "postage stamp" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "markt_m",
    lemma: "Markt",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "market" }),
    examples: Object.freeze([Object.freeze({ de: "Auf dem Markt gibt es Obst.", en: "There is fruit at the market." })]),
    plural: Object.freeze({ form: "Märkte", stem: "Märkt", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "marktstand_m",
    lemma: "Marktstand",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "market stall" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Marktstand.", en: "I see the market stall." })]),
    plural: Object.freeze({ form: "Marktstände", stem: "Marktständ", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "maerz_m",
    lemma: "März",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "March" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den März.", en: "I see the March." })]),
    plural: Object.freeze({ form: "Märze", stem: "März", ending: "e" }),
    note: "Months → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "maschine_f",
    lemma: "Maschine",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "machine / engine" }),
    examples: Object.freeze([Object.freeze({ de: "die Maschine ist hier.", en: "The machine is here." })]),
    plural: Object.freeze({ form: "Maschinen", stem: "Maschine", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "matte_f",
    lemma: "Matte",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "mat" }),
    examples: Object.freeze([Object.freeze({ de: "Die Matte ist wichtig.", en: "The mat matters." })]),
    plural: Object.freeze({ form: "Matten", stem: "Matte", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "medikament_n",
    lemma: "Medikament",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "medication" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Medikament.", en: "I see the medication." })]),
    plural: Object.freeze({ form: "Medikamente", stem: "Medikament", ending: "e" }),
    note: "-ment suffix → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "meer_n",
    lemma: "Meer",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "sea / ocean" }),
    examples: Object.freeze([Object.freeze({ de: "Das Meer ist blau.", en: "The sea is blue." })]),
    plural: Object.freeze({ form: "Meere", stem: "Meer", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "mehl_n",
    lemma: "Mehl",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "flour" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist das Mehl?", en: "Where is the flour?" })]),
    plural: Object.freeze({ form: "Mehle", stem: "Mehl", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "meinung_f",
    lemma: "Meinung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "opinion" }),
    examples: Object.freeze([Object.freeze({ de: "Die Meinung ist hier.", en: "The opinion is here." })]),
    plural: Object.freeze({ form: "Meinungen", stem: "Meinung", ending: "en" }),
    note: "-ung suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "messer_n",
    lemma: "Messer",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "knife" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Messer.", en: "I see the knife." })]),
    plural: Object.freeze({ form: "Messer", stem: "Messer", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "mieten_x",
    lemma: "mieten",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to rent" }),
    examples: Object.freeze([Object.freeze({ de: "Wir mieten ein Auto.", en: "We are renting a car." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "milch_f",
    lemma: "Milch",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "milk" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Milch.", en: "I see the milk." })]),
    plural: 'skip',
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "million_f",
    lemma: "Million",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "million" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Million?", en: "Where is the million?" })]),
    plural: Object.freeze({ form: "Millionen", stem: "Million", ending: "en" }),
    note: "-ion suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "minibar_f",
    lemma: "Minibar",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "minibar" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Minibar?", en: "Where is the minibar?" })]),
    plural: Object.freeze({ form: "Minibars", stem: "Minibar", ending: "s" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "minute_f",
    lemma: "Minute",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "minute" }),
    examples: Object.freeze([Object.freeze({ de: "Bitte warten Sie eine Minute.", en: "Please wait a minute." })]),
    plural: Object.freeze({ form: "Minuten", stem: "Minute", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "mit_x",
    lemma: "mit",
    pos: "prep",
    article: null,
    gloss: Object.freeze({ en: "with" }),
    examples: Object.freeze([Object.freeze({ de: "Ich fahre mit dem Bus.", en: "I am going by bus." })]),
    plural: null,
    note: "Dative preposition",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "mittag_m",
    lemma: "Mittag",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "noon / midday" }),
    examples: Object.freeze([Object.freeze({ de: "Am Mittag esse ich.", en: "I eat at noon." })]),
    plural: Object.freeze({ form: "Mittage", stem: "Mittag", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "mittel_n",
    lemma: "Mittel",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "means / remedy" }),
    examples: Object.freeze([Object.freeze({ de: "Das Mittel hilft.", en: "The remedy helps." })]),
    plural: Object.freeze({ form: "Mittel", stem: "Mittel", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "mittwoch_m",
    lemma: "Mittwoch",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "Wednesday" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Mittwoch?", en: "Where is the Wednesday?" })]),
    plural: Object.freeze({ form: "Mittwoche", stem: "Mittwoch", ending: "e" }),
    note: "Days of week → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "moeglichkeit_f",
    lemma: "Möglichkeit",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "possibility" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Möglichkeit.", en: "I see the possibility." })]),
    plural: Object.freeze({ form: "Möglichkeiten", stem: "Möglichkeit", ending: "en" }),
    note: "-keit suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "monat_m",
    lemma: "Monat",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "month" }),
    examples: Object.freeze([Object.freeze({ de: "Der Monat hat dreißig Tage.", en: "The month has thirty days." })]),
    plural: Object.freeze({ form: "Monate", stem: "Monat", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "montag_m",
    lemma: "Montag",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "Monday" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Montag?", en: "Where is the Monday?" })]),
    plural: Object.freeze({ form: "Montage", stem: "Montag", ending: "e" }),
    note: "Days of week → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "monument_n",
    lemma: "Monument",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "monument" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist das Monument?", en: "Where is the monument?" })]),
    plural: Object.freeze({ form: "Monumente", stem: "Monument", ending: "e" }),
    note: "-ment suffix → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "muell_m",
    lemma: "Müll",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "trash / garbage" }),
    examples: Object.freeze([Object.freeze({ de: "Der Müll ist voll.", en: "The trash is full." })]),
    plural: 'skip',
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "muelleimer_m",
    lemma: "Mülleimer",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "trash can" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Mülleimer?", en: "Where is the trash can?" })]),
    plural: Object.freeze({ form: "Mülleimer", stem: "Mülleimer", ending: "—" }),
    sisterClusterIds: Object.freeze(["trash"])
  }),
  Object.freeze({
    id: "muelltonne_f",
    lemma: "Mülltonne",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "trash bin" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Mülltonne.", en: "I see the trash bin." })]),
    plural: Object.freeze({ form: "Mülltonnen", stem: "Mülltonne", ending: "n" }),
    sisterClusterIds: Object.freeze(["trash"])
  }),
  Object.freeze({
    id: "mund_m",
    lemma: "Mund",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "mouth" }),
    examples: Object.freeze([Object.freeze({ de: "Mach den Mund auf!", en: "Open your mouth!" })]),
    plural: Object.freeze({ form: "Münder", stem: "Münd", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "muenze_f",
    lemma: "Münze",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "coin" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Münze?", en: "Where is the coin?" })]),
    plural: Object.freeze({ form: "Münzen", stem: "Münze", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "museum_n",
    lemma: "Museum",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "museum" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist das Museum?", en: "Where is the museum?" })]),
    plural: Object.freeze({ form: "Museen", stem: "Muse", ending: "en" }),
    note: "-um suffix → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "mutter_f",
    lemma: "Mutter",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "mother" }),
    examples: Object.freeze([Object.freeze({ de: "Die Mutter ist hier.", en: "The mother is here." })]),
    plural: Object.freeze({ form: "Mütter", stem: "Mütt", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "nach_x",
    lemma: "nach",
    pos: "prep",
    article: null,
    gloss: Object.freeze({ en: "after / to" }),
    examples: Object.freeze([Object.freeze({ de: "Nach dem Essen gehen wir spazieren.", en: "After the meal we go for a walk." })]),
    plural: null,
    note: "Dative preposition",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "nacht_f",
    lemma: "Nacht",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "night" }),
    examples: Object.freeze([Object.freeze({ de: "Die Nacht ist dunkel.", en: "The night is dark." })]),
    plural: Object.freeze({ form: "Nächte", stem: "Nächt", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "nachttisch_m",
    lemma: "Nachttisch",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "nightstand" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Nachttisch?", en: "Where is the nightstand?" })]),
    plural: Object.freeze({ form: "Nachttische", stem: "Nachttisch", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "narzisse_f",
    lemma: "Narzisse",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "daffodil" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Narzisse.", en: "I see the daffodil." })]),
    plural: Object.freeze({ form: "Narzissen", stem: "Narzisse", ending: "n" }),
    note: "Flowers → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "nation_f",
    lemma: "Nation",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "nation" }),
    examples: Object.freeze([Object.freeze({ de: "Die Nation ist hier.", en: "The nation is here." })]),
    plural: Object.freeze({ form: "Nationen", stem: "Nation", ending: "en" }),
    note: "-ion suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "nebel_m",
    lemma: "Nebel",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "fog" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Nebel?", en: "Where is the fog?" })]),
    plural: Object.freeze({ form: "Nebel", stem: "Nebel", ending: "—" }),
    note: "Weather phenomena → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "nehmen_x",
    lemma: "nehmen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to take" }),
    examples: Object.freeze([Object.freeze({ de: "Ich nehme den Bus.", en: "I am taking the bus." })]),
    plural: null,
    note: "Transitive verb → Accusative",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "nelke_f",
    lemma: "Nelke",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "carnation" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Nelke.", en: "I see the carnation." })]),
    plural: Object.freeze({ form: "Nelken", stem: "Nelke", ending: "n" }),
    note: "Flowers → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "norden_m",
    lemma: "Norden",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "north" }),
    examples: Object.freeze([Object.freeze({ de: "Der Norden ist hier.", en: "The north is here." })]),
    plural: 'skip',
    note: "Compass directions → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "november_m",
    lemma: "November",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "November" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den November.", en: "I see the November." })]),
    plural: Object.freeze({ form: "November", stem: "November", ending: "—" }),
    note: "Months → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "nummer_f",
    lemma: "Nummer",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "number" }),
    examples: Object.freeze([Object.freeze({ de: "Die Nummer ist falsch.", en: "The number is wrong." })]),
    plural: Object.freeze({ form: "Nummern", stem: "Nummer", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "obst_n",
    lemma: "Obst",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "fruit" }),
    examples: Object.freeze([]),
    plural: 'skip',
    note: "Collective food → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "ofen_m",
    lemma: "Ofen",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "oven" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Ofen.", en: "I see the oven." })]),
    plural: Object.freeze({ form: "Öfen", stem: "Öfen", ending: "—" }),
    sisterClusterIds: Object.freeze(["oven"])
  }),
  Object.freeze({
    id: "ohne_x",
    lemma: "ohne",
    pos: "prep",
    article: null,
    gloss: Object.freeze({ en: "without" }),
    examples: Object.freeze([Object.freeze({ de: "Ohne Schlüssel komme ich nicht rein.", en: "Without a key I cannot get in." })]),
    plural: null,
    note: "Accusative preposition",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "ohr_n",
    lemma: "Ohr",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "ear" }),
    examples: Object.freeze([Object.freeze({ de: "Das Ohr tut weh.", en: "The ear hurts." })]),
    plural: Object.freeze({ form: "Ohren", stem: "Ohr", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "oktober_m",
    lemma: "Oktober",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "October" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Oktober?", en: "Where is the October?" })]),
    plural: Object.freeze({ form: "Oktober", stem: "Oktober", ending: "—" }),
    note: "Months → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "oel_n",
    lemma: "Öl",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "oil" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Öle", stem: "Öl", ending: "e" }),
    note: "Substances/liquids → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "optimismus_m",
    lemma: "Optimismus",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "optimism" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Optimismus.", en: "I see the optimism." })]),
    plural: 'skip',
    note: "-ismus suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "orchidee_f",
    lemma: "Orchidee",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "orchid" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Orchidee.", en: "I see the orchid." })]),
    plural: Object.freeze({ form: "Orchideen", stem: "Orchidee", ending: "n" }),
    note: "Flowers → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "ort_m",
    lemma: "Ort",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "place / location" }),
    examples: Object.freeze([Object.freeze({ de: "Der Ort ist klein.", en: "The place is small." })]),
    plural: Object.freeze({ form: "Orte", stem: "Ort", ending: "e" }),
    sisterClusterIds: Object.freeze(["seat_place"])
  }),
  Object.freeze({
    id: "osten_m",
    lemma: "Osten",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "east" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Osten.", en: "I see the east." })]),
    plural: 'skip',
    note: "Compass directions → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "paeckchen_n",
    lemma: "Päckchen",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "small parcel / packet" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Päckchen", stem: "Päckchen", ending: "—" }),
    note: "-chen diminutive → neuter",
    sisterClusterIds: Object.freeze(["pack"])
  }),
  Object.freeze({
    id: "packung_f",
    lemma: "Packung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "pack / packet" }),
    examples: Object.freeze([Object.freeze({ de: "Die Packung ist hier.", en: "The pack is here." })]),
    plural: Object.freeze({ form: "Packungen", stem: "Packung", ending: "en" }),
    sisterClusterIds: Object.freeze(["pack"])
  }),
  Object.freeze({
    id: "paket_n",
    lemma: "Paket",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "package / parcel" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Paket.", en: "I see the package." })]),
    plural: Object.freeze({ form: "Pakete", stem: "Paket", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "papier_n",
    lemma: "Papier",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "paper" }),
    examples: Object.freeze([Object.freeze({ de: "Das Papier ist weiß.", en: "The paper is white." })]),
    plural: Object.freeze({ form: "Papiere", stem: "Papier", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "papiertuete_f",
    lemma: "Papiertüte",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "paper bag" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Papiertüte.", en: "I see the paper bag." })]),
    plural: Object.freeze({ form: "Papiertüten", stem: "Papiertüte", ending: "n" }),
    sisterClusterIds: Object.freeze(["bag"])
  }),
  Object.freeze({
    id: "park_m",
    lemma: "Park",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "park" }),
    examples: Object.freeze([Object.freeze({ de: "Der Park ist wichtig.", en: "The park matters." })]),
    plural: Object.freeze({ form: "Parks", stem: "Park", ending: "s" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "parkbank_f",
    lemma: "Parkbank",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "park bench" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Parkbank?", en: "Where is the park bench?" })]),
    plural: Object.freeze({ form: "Parkbänke", stem: "Parkbänk", ending: "e" }),
    sisterClusterIds: Object.freeze(["bench"])
  }),
  Object.freeze({
    id: "parkplan_m",
    lemma: "Parkplan",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "park map" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Parkplan?", en: "Where is the park map?" })]),
    plural: Object.freeze({ form: "Parkpläne", stem: "Parkplän", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "parkweg_m",
    lemma: "Parkweg",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "park path" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Parkweg?", en: "Where is the park path?" })]),
    plural: Object.freeze({ form: "Parkwege", stem: "Parkweg", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "partner_m",
    lemma: "Partner",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "partner" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Partner?", en: "Where is the partner?" })]),
    plural: Object.freeze({ form: "Partner", stem: "Partner", ending: "—" }),
    note: "-er suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "partnerschaft_f",
    lemma: "Partnerschaft",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "partnership" }),
    examples: Object.freeze([Object.freeze({ de: "Die Partnerschaft ist hier.", en: "The partnership is here." })]),
    plural: Object.freeze({ form: "Partnerschaften", stem: "Partnerschaft", ending: "en" }),
    note: "-schaft suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "pass_m",
    lemma: "Pass",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "pass / passport" }),
    examples: Object.freeze([Object.freeze({ de: "Zeigen Sie bitte Ihren Pass.", en: "Please show your passport." })]),
    plural: Object.freeze({ form: "Pässe", stem: "Päss", ending: "e" }),
    sisterClusterIds: Object.freeze(["passport"])
  }),
  Object.freeze({
    id: "passen_x",
    lemma: "passen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to fit (someone)" }),
    examples: Object.freeze([Object.freeze({ de: "Die Jacke passt dem Kind.", en: "The jacket fits the child." })]),
    plural: null,
    note: "Dative verb",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "passen-zu_x",
    lemma: "passen zu",
    pos: "verb+prep",
    article: null,
    gloss: Object.freeze({ en: "to fit with" }),
    examples: Object.freeze([Object.freeze({ de: "Die Schuhe passen zu dem Kleid.", en: "The shoes go with the dress." })]),
    plural: null,
    note: "zu + Dative",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "passkontrolle_f",
    lemma: "Passkontrolle",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "passport control" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Passkontrolle.", en: "I see the passport control." })]),
    plural: Object.freeze({ form: "Passkontrollen", stem: "Passkontrolle", ending: "n" }),
    sisterClusterIds: Object.freeze(["passport"])
  }),
  Object.freeze({
    id: "pause_f",
    lemma: "Pause",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "break / pause" }),
    examples: Object.freeze([Object.freeze({ de: "Die Pause ist kurz.", en: "The break is short." })]),
    plural: Object.freeze({ form: "Pausen", stem: "Pause", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "pfanne_f",
    lemma: "Pfanne",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "pan" }),
    examples: Object.freeze([Object.freeze({ de: "Die Pfanne ist hier.", en: "The pan is here." })]),
    plural: Object.freeze({ form: "Pfannen", stem: "Pfanne", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "pflanze_f",
    lemma: "Pflanze",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "plant" }),
    examples: Object.freeze([Object.freeze({ de: "Die Pflanze ist hier.", en: "The plant is here." })]),
    plural: Object.freeze({ form: "Pflanzen", stem: "Pflanze", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "pflaster_n",
    lemma: "Pflaster",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "band-aid / plaster" }),
    examples: Object.freeze([Object.freeze({ de: "Das Pflaster ist hier.", en: "The band-aid is here." })]),
    plural: Object.freeze({ form: "Pflaster", stem: "Pflaster", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "pizza_f",
    lemma: "Pizza",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "pizza" }),
    examples: Object.freeze([Object.freeze({ de: "Wir bestellen eine Pizza.", en: "We are ordering a pizza." })]),
    plural: Object.freeze({ form: "Pizzen", stem: "Pizz", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "plan_m",
    lemma: "Plan",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "plan / map" }),
    examples: Object.freeze([Object.freeze({ de: "Der Plan ist wichtig.", en: "The plan matters." })]),
    plural: Object.freeze({ form: "Pläne", stem: "Plän", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "platte_f",
    lemma: "Platte",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "slab / platter" }),
    examples: Object.freeze([Object.freeze({ de: "Die Platte ist wichtig.", en: "The slab matters." })]),
    plural: Object.freeze({ form: "Platten", stem: "Platte", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "platz_m",
    lemma: "Platz",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "place / square / seat" }),
    examples: Object.freeze([Object.freeze({ de: "Der Platz ist wichtig.", en: "The place matters." })]),
    plural: Object.freeze({ form: "Plätze", stem: "Plätz", ending: "e" }),
    primarySenseId: "place",
    senses: Object.freeze([Object.freeze({ id: "place", en: "place / square / seat" }), Object.freeze({ id: "square", en: "town square" }), Object.freeze({ id: "seat", en: "seat / spot" })]),
    sisterClusterIds: Object.freeze(["seat_place"])
  }),
  Object.freeze({
    id: "polizist_person",
    lemma: "Polizist",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "police officer" }),
    examples: Object.freeze([]),
    plural: null,
    forms: Object.freeze({
    masculine: Object.freeze({
      article: "der",
      form: "Polizist",
      plural: Object.freeze({ form: "Polizisten", stem: "Polizist", ending: "en" }),
      examples: Object.freeze([Object.freeze({ de: "Der Polizist zeigt den Weg.", en: "The police officer shows the way." })])
    }),
    feminine: Object.freeze({
      article: "die",
      form: "Polizistin",
      plural: Object.freeze({ form: "Polizistinnen", stem: "Polizistinn", ending: "en" }),
      examples: Object.freeze([Object.freeze({ de: "Die Polizistin hilft der Frau.", en: "The police officer helps the woman." })])
    })
  }),
    note: "-ist suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "post_f",
    lemma: "Post",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "mail / post office" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Post?", en: "Where is the post office?" })]),
    plural: 'skip',
    primarySenseId: "mail",
    senses: Object.freeze([Object.freeze({ id: "mail", en: "mail / post" }), Object.freeze({ id: "office", en: "post office" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "preis_m",
    lemma: "Preis",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "price" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Preis?", en: "Where is the price?" })]),
    plural: Object.freeze({ form: "Preise", stem: "Preis", ending: "e" }),
    primarySenseId: "price",
    senses: Object.freeze([Object.freeze({ id: "price", en: "price" }), Object.freeze({ id: "prize", en: "prize / award" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "pruefung_f",
    lemma: "Prüfung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "exam / test" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Prüfung.", en: "I see the exam." })]),
    plural: Object.freeze({ form: "Prüfungen", stem: "Prüfung", ending: "en" }),
    note: "-ung suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "publikum_n",
    lemma: "Publikum",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "audience / crowd" }),
    examples: Object.freeze([]),
    plural: 'skip',
    note: "-um suffix → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "quittung_f",
    lemma: "Quittung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "receipt" }),
    examples: Object.freeze([Object.freeze({ de: "Bitte geben Sie mir die Quittung.", en: "Please give me the receipt." })]),
    plural: Object.freeze({ form: "Quittungen", stem: "Quittung", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "rad_n",
    lemma: "Rad",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "wheel" }),
    examples: Object.freeze([Object.freeze({ de: "das Rad ist hier.", en: "The wheel is here." })]),
    plural: Object.freeze({ form: "Räder", stem: "Räd", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "rahmen_m",
    lemma: "Rahmen",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "frame" }),
    examples: Object.freeze([Object.freeze({ de: "Der Rahmen ist wichtig.", en: "The frame matters." })]),
    plural: Object.freeze({ form: "Rahmen", stem: "Rahmen", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "raum_m",
    lemma: "Raum",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "room / space" }),
    examples: Object.freeze([Object.freeze({ de: "Der Raum ist groß.", en: "The room is large." })]),
    plural: Object.freeze({ form: "Räume", stem: "Räum", ending: "e" }),
    sisterClusterIds: Object.freeze(["room"])
  }),
  Object.freeze({
    id: "rechnung_f",
    lemma: "Rechnung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "bill / invoice" }),
    examples: Object.freeze([Object.freeze({ de: "Können wir bitte die Rechnung haben?", en: "Could we have the bill, please?" })]),
    plural: Object.freeze({ form: "Rechnungen", stem: "Rechnung", ending: "en" }),
    note: "-ung suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "recht_n",
    lemma: "Recht",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "law / right" }),
    examples: Object.freeze([Object.freeze({ de: "Das Recht ist wichtig.", en: "The law is important." })]),
    plural: Object.freeze({ form: "Rechte", stem: "Recht", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "regal_n",
    lemma: "Regal",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "shelf" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist das Regal?", en: "Where is the shelf?" })]),
    plural: Object.freeze({ form: "Regale", stem: "Regal", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "regen_m",
    lemma: "Regen",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "rain" }),
    examples: Object.freeze([Object.freeze({ de: "Der Regen ist hier.", en: "The rain is here." })]),
    plural: 'skip',
    note: "Weather phenomena → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "regenschirm_m",
    lemma: "Regenschirm",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "umbrella / rain umbrella" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Regenschirm?", en: "Where is the umbrella?" })]),
    plural: Object.freeze({ form: "Regenschirme", stem: "Regenschirm", ending: "e" }),
    sisterClusterIds: Object.freeze(["umbrella"])
  }),
  Object.freeze({
    id: "region_f",
    lemma: "Region",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "region" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Region?", en: "Where is the region?" })]),
    plural: Object.freeze({ form: "Regionen", stem: "Region", ending: "en" }),
    note: "-ion suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "reise_f",
    lemma: "Reise",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "trip / journey" }),
    examples: Object.freeze([Object.freeze({ de: "Die Reise war schön.", en: "The trip was nice." })]),
    plural: Object.freeze({ form: "Reisen", stem: "Reise", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "reisepass_m",
    lemma: "Reisepass",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "passport / travel passport" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Reisepass?", en: "Where is the passport?" })]),
    plural: Object.freeze({ form: "Reisepässe", stem: "Reisepäss", ending: "e" }),
    sisterClusterIds: Object.freeze(["passport"])
  }),
  Object.freeze({
    id: "rentner_m",
    lemma: "Rentner",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "retiree" }),
    examples: Object.freeze([Object.freeze({ de: "Der Rentner ist hier.", en: "The retiree is here." })]),
    plural: Object.freeze({ form: "Rentner", stem: "Rentner", ending: "—" }),
    note: "-er agent suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "restaurant_n",
    lemma: "Restaurant",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "restaurant" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Restaurant.", en: "I see the restaurant." })]),
    plural: Object.freeze({ form: "Restaurants", stem: "Restaurant", ending: "s" }),
    note: "Places/venues → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "rezept_n",
    lemma: "Rezept",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "prescription" }),
    examples: Object.freeze([Object.freeze({ de: "Das Rezept ist hier.", en: "The prescription is here." })]),
    plural: Object.freeze({ form: "Rezepte", stem: "Rezept", ending: "e" }),
    primarySenseId: "prescription",
    senses: Object.freeze([Object.freeze({ id: "prescription", en: "prescription" }), Object.freeze({ id: "recipe", en: "recipe" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "rezeption_f",
    lemma: "Rezeption",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "reception" }),
    examples: Object.freeze([Object.freeze({ de: "Die Rezeption ist hier.", en: "The reception is here." })]),
    plural: Object.freeze({ form: "Rezeptionen", stem: "Rezeption", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "rezeptionist_person",
    lemma: "Rezeptionist",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "receptionist" }),
    examples: Object.freeze([]),
    plural: null,
    forms: Object.freeze({
    masculine: Object.freeze({
      article: "der",
      form: "Rezeptionist",
      plural: Object.freeze({ form: "Rezeptionisten", stem: "Rezeptionist", ending: "en" }),
      examples: Object.freeze([Object.freeze({ de: "Der Rezeptionist ist hier.", en: "The receptionist is here." })])
    }),
    feminine: Object.freeze({
      article: "die",
      form: "Rezeptionistin",
      plural: Object.freeze({ form: "Rezeptionistinnen", stem: "Rezeptionistinn", ending: "en" }),
      examples: Object.freeze([Object.freeze({ de: "Die Rezeptionistin ist hier.", en: "The receptionist is here." })])
    })
  }),
    note: "-ist agent → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "richtung_f",
    lemma: "Richtung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "direction" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Richtung.", en: "I see the direction." })]),
    plural: Object.freeze({ form: "Richtungen", stem: "Richtung", ending: "en" }),
    note: "-ung suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "rose_f",
    lemma: "Rose",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "rose" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Rose?", en: "Where is the rose?" })]),
    plural: Object.freeze({ form: "Rosen", stem: "Rose", ending: "n" }),
    note: "Flowers → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "rucksack_m",
    lemma: "Rucksack",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "backpack" }),
    examples: Object.freeze([Object.freeze({ de: "Der Rucksack ist hier.", en: "The backpack is here." })]),
    plural: Object.freeze({ form: "Rucksäcke", stem: "Rucksäck", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "rutsche_f",
    lemma: "Rutsche",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "slide" }),
    examples: Object.freeze([Object.freeze({ de: "Die Rutsche ist hier.", en: "The slide is here." })]),
    plural: Object.freeze({ form: "Rutschen", stem: "Rutsche", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "s-bahn_f",
    lemma: "S-Bahn",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "suburban train" }),
    examples: Object.freeze([Object.freeze({ de: "Die S-Bahn fährt zum Flughafen.", en: "The S-Bahn goes to the airport." })]),
    plural: Object.freeze({ form: "S-Bahnen", stem: "S-Bahn", ending: "en" }),
    sisterClusterIds: Object.freeze(["train"])
  }),
  Object.freeze({
    id: "saal_m",
    lemma: "Saal",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "hall" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Saal.", en: "I see the hall." })]),
    plural: Object.freeze({ form: "Säle", stem: "Säl", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "saft_m",
    lemma: "Saft",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "juice" }),
    examples: Object.freeze([Object.freeze({ de: "Der Saft ist wichtig.", en: "The juice matters." })]),
    plural: Object.freeze({ form: "Säfte", stem: "Säft", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "salat_m",
    lemma: "Salat",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "salad" }),
    examples: Object.freeze([Object.freeze({ de: "Ich esse einen Salat.", en: "I am eating a salad." })]),
    plural: Object.freeze({ form: "Salate", stem: "Salat", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "salbe_f",
    lemma: "Salbe",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "ointment" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Salbe?", en: "Where is the ointment?" })]),
    plural: Object.freeze({ form: "Salben", stem: "Salbe", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "salz_n",
    lemma: "Salz",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "salt" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Salze", stem: "Salz", ending: "e" }),
    note: "Substances/ingredients → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "samstag_m",
    lemma: "Samstag",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "Saturday" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Samstag?", en: "Where is the Saturday?" })]),
    plural: Object.freeze({ form: "Samstage", stem: "Samstag", ending: "e" }),
    note: "Days of week → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schachtel_f",
    lemma: "Schachtel",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "cardboard box" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Schachtel.", en: "I see the cardboard box." })]),
    plural: Object.freeze({ form: "Schachteln", stem: "Schachtel", ending: "n" }),
    sisterClusterIds: Object.freeze(["box"])
  }),
  Object.freeze({
    id: "schaffner_m",
    lemma: "Schaffner",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "conductor" }),
    examples: Object.freeze([Object.freeze({ de: "Der Schaffner ist hier.", en: "The conductor is here." })]),
    plural: Object.freeze({ form: "Schaffner", stem: "Schaffner", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schaelchen_n",
    lemma: "Schälchen",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "small bowl" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Schälchen", stem: "Schälchen", ending: "—" }),
    note: "-chen diminutive → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schalter_m",
    lemma: "Schalter",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "service counter" }),
    examples: Object.freeze([Object.freeze({ de: "Der Schalter ist wichtig.", en: "The service counter matters." })]),
    plural: Object.freeze({ form: "Schalter", stem: "Schalter", ending: "—" }),
    primarySenseId: "counter",
    senses: Object.freeze([Object.freeze({ id: "counter", en: "service counter" }), Object.freeze({ id: "switch", en: "light switch" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schaufenster_n",
    lemma: "Schaufenster",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "shop window" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Schaufenster.", en: "I see the shop window." })]),
    plural: Object.freeze({ form: "Schaufenster", stem: "Schaufenster", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schaukel_f",
    lemma: "Schaukel",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "swing" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Schaukel?", en: "Where is the swing?" })]),
    plural: Object.freeze({ form: "Schaukeln", stem: "Schaukel", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schein_m",
    lemma: "Schein",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "banknote" }),
    examples: Object.freeze([Object.freeze({ de: "Haben Sie einen Schein?", en: "Do you have a banknote?" })]),
    plural: Object.freeze({ form: "Scheine", stem: "Schein", ending: "e" }),
    primarySenseId: "banknote",
    senses: Object.freeze([Object.freeze({ id: "banknote", en: "banknote" }), Object.freeze({ id: "permit", en: "permit / license" }), Object.freeze({ id: "glow", en: "shine / glow" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schild_m",
    lemma: "Schild",
    pos: "noun",
    homographGroupId: "schild",
    browseOnly: true,
    article: "der",
    gloss: Object.freeze({ en: "shield" }),
    examples: Object.freeze([Object.freeze({ de: "Der Schild hängt an der Wand.", en: "The shield hangs on the wall." })]),
    plural: Object.freeze({ form: "Schilde", stem: "Schild", ending: "e" }),
    primarySenseId: "shield",
    senses: Object.freeze([Object.freeze({ id: "shield", en: "shield" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schild_n",
    lemma: "Schild",
    pos: "noun",
    homographGroupId: "schild",
    article: "das",
    gloss: Object.freeze({ en: "sign" }),
    examples: Object.freeze([Object.freeze({ de: "Das Schild ist hier.", en: "The sign is here." })]),
    plural: Object.freeze({ form: "Schilder", stem: "Schild", ending: "er" }),
    primarySenseId: "sign",
    senses: Object.freeze([Object.freeze({ id: "sign", en: "sign" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schirm_m",
    lemma: "Schirm",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "umbrella" }),
    examples: Object.freeze([Object.freeze({ de: "Der Schirm ist wichtig.", en: "The umbrella matters." })]),
    plural: Object.freeze({ form: "Schirme", stem: "Schirm", ending: "e" }),
    primarySenseId: "umbrella",
    senses: Object.freeze([Object.freeze({ id: "umbrella", en: "umbrella" }), Object.freeze({ id: "screen", en: "screen / shade" })]),
    sisterClusterIds: Object.freeze(["umbrella"])
  }),
  Object.freeze({
    id: "schlafen_x",
    lemma: "schlafen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to sleep" }),
    examples: Object.freeze([Object.freeze({ de: "Die Kinder schlafen.", en: "The children are sleeping." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schlafzimmer_n",
    lemma: "Schlafzimmer",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "bedroom" }),
    examples: Object.freeze([Object.freeze({ de: "Das Schlafzimmer ist oben.", en: "The bedroom is upstairs." })]),
    plural: Object.freeze({ form: "Schlafzimmer", stem: "Schlafzimmer", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schlange_f",
    lemma: "Schlange",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "queue / line" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Schlange?", en: "Where is the queue?" })]),
    plural: Object.freeze({ form: "Schlangen", stem: "Schlange", ending: "n" }),
    primarySenseId: "queue",
    senses: Object.freeze([Object.freeze({ id: "queue", en: "queue / line" }), Object.freeze({ id: "snake", en: "snake" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schliessfach_n",
    lemma: "Schließfach",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "locker" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Schließfächer", stem: "Schließfäch", ending: "er" }),
    note: "Compound with das Fach → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schluessel_m",
    lemma: "Schlüssel",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "key" }),
    examples: Object.freeze([Object.freeze({ de: "Der Schlüssel ist hier.", en: "The key is here." })]),
    plural: Object.freeze({ form: "Schlüssel", stem: "Schlüssel", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schluesselkarte_f",
    lemma: "Schlüsselkarte",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "key card" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Schlüsselkarte.", en: "I see the key card." })]),
    plural: Object.freeze({ form: "Schlüsselkarten", stem: "Schlüsselkarte", ending: "n" }),
    sisterClusterIds: Object.freeze(["card_ticket"])
  }),
  Object.freeze({
    id: "schmerz_m",
    lemma: "Schmerz",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "pain / ache" }),
    examples: Object.freeze([Object.freeze({ de: "Der Schmerz ist stark.", en: "The pain is strong." })]),
    plural: Object.freeze({ form: "Schmerzen", stem: "Schmerz", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schmetterling_m",
    lemma: "Schmetterling",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "butterfly" }),
    examples: Object.freeze([Object.freeze({ de: "Der Schmetterling ist hier.", en: "The butterfly is here." })]),
    plural: Object.freeze({ form: "Schmetterlinge", stem: "Schmetterling", ending: "e" }),
    note: "-ling suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schnee_m",
    lemma: "Schnee",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "snow" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Schnee?", en: "Where is the snow?" })]),
    plural: 'skip',
    note: "Weather phenomena → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schneidebrett_n",
    lemma: "Schneidebrett",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "cutting board" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist das Schneidebrett?", en: "Where is the cutting board?" })]),
    plural: Object.freeze({ form: "Schneidebretter", stem: "Schneidebrett", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schnell_x",
    lemma: "schnell",
    pos: "adj",
    article: null,
    gloss: Object.freeze({ en: "fast / quick" }),
    examples: Object.freeze([Object.freeze({ de: "Der Zug ist schnell.", en: "The train is fast." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schokolade_f",
    lemma: "Schokolade",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "chocolate" }),
    examples: Object.freeze([Object.freeze({ de: "Die Schokolade ist süß.", en: "The chocolate is sweet." })]),
    plural: Object.freeze({ form: "Schokoladen", stem: "Schokolade", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schoenheit_f",
    lemma: "Schönheit",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "beauty" }),
    examples: Object.freeze([Object.freeze({ de: "Die Schönheit ist hier.", en: "The beauty is here." })]),
    plural: Object.freeze({ form: "Schönheiten", stem: "Schönheit", ending: "en" }),
    note: "-heit suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schrank_m",
    lemma: "Schrank",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "cabinet / wardrobe" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Schrank.", en: "I see the wardrobe." })]),
    plural: Object.freeze({ form: "Schränke", stem: "Schränk", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schreiben_x",
    lemma: "schreiben",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to write" }),
    examples: Object.freeze([Object.freeze({ de: "Ich schreibe einen Brief.", en: "I am writing a letter." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schublade_f",
    lemma: "Schublade",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "drawer" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Schublade.", en: "I see the drawer." })]),
    plural: Object.freeze({ form: "Schubladen", stem: "Schublade", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schuh_m",
    lemma: "Schuh",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "shoe" }),
    examples: Object.freeze([Object.freeze({ de: "Der Schuh ist zu klein.", en: "The shoe is too small." })]),
    plural: Object.freeze({ form: "Schuhe", stem: "Schuh", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schule_f",
    lemma: "Schule",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "school" }),
    examples: Object.freeze([Object.freeze({ de: "Die Schule ist nah.", en: "The school is nearby." })]),
    plural: Object.freeze({ form: "Schulen", stem: "Schule", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schueler_person",
    lemma: "Schüler",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "student / pupil" }),
    examples: Object.freeze([]),
    plural: null,
    forms: Object.freeze({
    masculine: Object.freeze({
      article: "der",
      form: "Schüler",
      plural: Object.freeze({ form: "Schüler", stem: "Schüler", ending: "—" }),
      examples: Object.freeze([Object.freeze({ de: "Wo ist der Schüler?", en: "Where is the student?" })])
    }),
    feminine: Object.freeze({
      article: "die",
      form: "Schülerin",
      plural: Object.freeze({ form: "Schülerinnen", stem: "Schülerinn", ending: "en" }),
      examples: Object.freeze([Object.freeze({ de: "Die Schülerin liest den Text.", en: "The pupil is reading the text." })])
    })
  }),
    note: "-er agent suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schuessel_f",
    lemma: "Schüssel",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "bowl" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Schüssel.", en: "I see the bowl." })]),
    plural: Object.freeze({ form: "Schüsseln", stem: "Schüssel", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schutz_m",
    lemma: "Schutz",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "protection" }),
    examples: Object.freeze([Object.freeze({ de: "Der Schutz ist wichtig.", en: "Protection is important." })]),
    plural: 'skip',
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schwester_f",
    lemma: "Schwester",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "sister" }),
    examples: Object.freeze([Object.freeze({ de: "Meine Schwester liest.", en: "My sister is reading." })]),
    plural: Object.freeze({ form: "Schwestern", stem: "Schwester", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "schwierigkeit_f",
    lemma: "Schwierigkeit",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "difficulty" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Schwierigkeit?", en: "Where is the difficulty?" })]),
    plural: Object.freeze({ form: "Schwierigkeiten", stem: "Schwierigkeit", ending: "en" }),
    note: "-keit suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "see_f",
    lemma: "See",
    pos: "noun",
    homographGroupId: "see",
    browseOnly: true,
    article: "die",
    gloss: Object.freeze({ en: "sea / ocean" }),
    examples: Object.freeze([Object.freeze({ de: "Die See ist rau.", en: "The sea is rough." })]),
    plural: Object.freeze({ form: "Seen", stem: "See", ending: "n" }),
    primarySenseId: "sea",
    senses: Object.freeze([Object.freeze({ id: "sea", en: "sea / ocean" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "see_m",
    lemma: "See",
    pos: "noun",
    homographGroupId: "see",
    article: "der",
    gloss: Object.freeze({ en: "lake" }),
    examples: Object.freeze([Object.freeze({ de: "Der See ist kalt.", en: "The lake is cold." })]),
    plural: Object.freeze({ form: "Seen", stem: "See", ending: "n" }),
    primarySenseId: "lake",
    senses: Object.freeze([Object.freeze({ id: "lake", en: "lake" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "sehen_x",
    lemma: "sehen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to see" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Zug.", en: "I see the train." })]),
    plural: null,
    note: "Transitive verb → Accusative",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "seit_x",
    lemma: "seit",
    pos: "prep",
    article: null,
    gloss: Object.freeze({ en: "since" }),
    examples: Object.freeze([Object.freeze({ de: "Seit dem Montag lerne ich Deutsch.", en: "I have been learning German since Monday." })]),
    plural: null,
    note: "Dative preposition",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "september_m",
    lemma: "September",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "September" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den September.", en: "I see the September." })]),
    plural: Object.freeze({ form: "September", stem: "September", ending: "—" }),
    note: "Months → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "serviette_f",
    lemma: "Serviette",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "napkin" }),
    examples: Object.freeze([Object.freeze({ de: "Die Serviette ist hier.", en: "The napkin is here." })]),
    plural: Object.freeze({ form: "Servietten", stem: "Serviette", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "sessel_m",
    lemma: "Sessel",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "armchair" }),
    examples: Object.freeze([Object.freeze({ de: "Der Sessel ist bequem.", en: "The armchair is comfortable." })]),
    plural: Object.freeze({ form: "Sessel", stem: "Sessel", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "sicherheit_f",
    lemma: "Sicherheit",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "safety / security" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Sicherheit.", en: "I see the safety." })]),
    plural: Object.freeze({ form: "Sicherheiten", stem: "Sicherheit", ending: "en" }),
    note: "-heit suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "sicherheitskontrolle_f",
    lemma: "Sicherheitskontrolle",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "security check" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Sicherheitskontrolle?", en: "Where is the security check?" })]),
    plural: Object.freeze({ form: "Sicherheitskontrollen", stem: "Sicherheitskontrolle", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "situation_f",
    lemma: "Situation",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "situation" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Situation.", en: "I see the situation." })]),
    plural: Object.freeze({ form: "Situationen", stem: "Situation", ending: "en" }),
    note: "-ion suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "sitzbank_f",
    lemma: "Sitzbank",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "seating bench" }),
    examples: Object.freeze([Object.freeze({ de: "Die Sitzbank ist hier.", en: "The bench is here." })]),
    plural: Object.freeze({ form: "Sitzbänke", stem: "Sitzbänk", ending: "e" }),
    sisterClusterIds: Object.freeze(["bench"])
  }),
  Object.freeze({
    id: "sitzplatz_m",
    lemma: "Sitzplatz",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "seat" }),
    examples: Object.freeze([Object.freeze({ de: "Der Sitzplatz ist hier.", en: "The seat is here." })]),
    plural: Object.freeze({ form: "Sitzplätze", stem: "Sitzplätz", ending: "e" }),
    sisterClusterIds: Object.freeze(["seat_place"])
  }),
  Object.freeze({
    id: "skulptur_f",
    lemma: "Skulptur",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "sculpture" }),
    examples: Object.freeze([Object.freeze({ de: "Die Skulptur ist hier.", en: "The sculpture is here." })]),
    plural: Object.freeze({ form: "Skulpturen", stem: "Skulptur", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "smartphone_n",
    lemma: "Smartphone",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "smartphone" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist das Smartphone?", en: "Where is the smartphone?" })]),
    plural: Object.freeze({ form: "Smartphones", stem: "Smartphone", ending: "s" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "sockel_m",
    lemma: "Sockel",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "pedestal" }),
    examples: Object.freeze([Object.freeze({ de: "Der Sockel ist hier.", en: "The pedestal is here." })]),
    plural: Object.freeze({ form: "Sockel", stem: "Sockel", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "sofa_n",
    lemma: "Sofa",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "sofa" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sitze auf dem Sofa.", en: "I am sitting on the sofa." })]),
    plural: Object.freeze({ form: "Sofas", stem: "Sofa", ending: "s" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "sommer_m",
    lemma: "Sommer",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "summer" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Sommer?", en: "Where is the summer?" })]),
    plural: Object.freeze({ form: "Sommer", stem: "Sommer", ending: "—" }),
    note: "Seasons → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "sonne_f",
    lemma: "Sonne",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "sun" }),
    examples: Object.freeze([Object.freeze({ de: "Die Sonne scheint.", en: "The sun is shining." })]),
    plural: Object.freeze({ form: "Sonnen", stem: "Sonne", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "sonnenblume_f",
    lemma: "Sonnenblume",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "sunflower" }),
    examples: Object.freeze([Object.freeze({ de: "Die Sonnenblume ist hier.", en: "The sunflower is here." })]),
    plural: Object.freeze({ form: "Sonnenblumen", stem: "Sonnenblume", ending: "n" }),
    note: "Plants/flowers → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "sonnenschirm_m",
    lemma: "Sonnenschirm",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "parasol / sun umbrella" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Sonnenschirm.", en: "I see the parasol." })]),
    plural: Object.freeze({ form: "Sonnenschirme", stem: "Sonnenschirm", ending: "e" }),
    sisterClusterIds: Object.freeze(["umbrella"])
  }),
  Object.freeze({
    id: "sonntag_m",
    lemma: "Sonntag",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "Sunday" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Sonntag?", en: "Where is the Sunday?" })]),
    plural: Object.freeze({ form: "Sonntage", stem: "Sonntag", ending: "e" }),
    note: "Days of week → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "speisekarte_f",
    lemma: "Speisekarte",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "menu" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Speisekarte.", en: "I see the menu." })]),
    plural: Object.freeze({ form: "Speisekarten", stem: "Speisekarte", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "spiegel_m",
    lemma: "Spiegel",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "mirror" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Spiegel.", en: "I see the mirror." })]),
    plural: Object.freeze({ form: "Spiegel", stem: "Spiegel", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "spielen_x",
    lemma: "spielen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to play" }),
    examples: Object.freeze([Object.freeze({ de: "Die Kinder spielen draußen.", en: "The children are playing outside." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "spielplatz_m",
    lemma: "Spielplatz",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "playground" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Spielplatz?", en: "Where is the playground?" })]),
    plural: Object.freeze({ form: "Spielplätze", stem: "Spielplätz", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "spielzeug_n",
    lemma: "Spielzeug",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "toy" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Spielzeuge", stem: "Spielzeug", ending: "e" }),
    note: "-zeug collective → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "sport_m",
    lemma: "Sport",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "sport / exercise" }),
    examples: Object.freeze([Object.freeze({ de: "Sport ist gesund.", en: "Sport is healthy." })]),
    plural: 'skip',
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "sprache_f",
    lemma: "Sprache",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "language" }),
    examples: Object.freeze([Object.freeze({ de: "Die Sprache ist Deutsch.", en: "The language is German." })]),
    plural: Object.freeze({ form: "Sprachen", stem: "Sprache", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "sprechen-mit_x",
    lemma: "sprechen mit",
    pos: "verb+prep",
    article: null,
    gloss: Object.freeze({ en: "to speak with" }),
    examples: Object.freeze([Object.freeze({ de: "Ich spreche mit dem Arzt.", en: "I am speaking with the doctor." })]),
    plural: null,
    note: "mit + Dative",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "spuele_f",
    lemma: "Spüle",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "kitchen sink" }),
    examples: Object.freeze([Object.freeze({ de: "Die Spüle ist hier.", en: "The kitchen sink is here." })]),
    plural: Object.freeze({ form: "Spülen", stem: "Spüle", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "spuelen_x",
    lemma: "spülen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to rinse / to wash dishes" }),
    examples: Object.freeze([Object.freeze({ de: "Ich spüle den Teller.", en: "I rinse the plate." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "stadt_f",
    lemma: "Stadt",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "city" }),
    examples: Object.freeze([Object.freeze({ de: "Die Stadt ist sehr alt.", en: "The city is very old." })]),
    plural: Object.freeze({ form: "Städte", stem: "Städt", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "stadtpark_m",
    lemma: "Stadtpark",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "city park" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Stadtpark.", en: "I see the city park." })]),
    plural: Object.freeze({ form: "Stadtparks", stem: "Stadtpark", ending: "s" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "stammtisch_m",
    lemma: "Stammtisch",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "regulars’ table" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Stammtisch?", en: "Where is the regulars’ table?" })]),
    plural: Object.freeze({ form: "Stammtische", stem: "Stammtisch", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "stand_m",
    lemma: "Stand",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "stand / booth" }),
    examples: Object.freeze([Object.freeze({ de: "Der Stand ist wichtig.", en: "The stand matters." })]),
    plural: Object.freeze({ form: "Stände", stem: "Ständ", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "stange_f",
    lemma: "Stange",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "pole / bar" }),
    examples: Object.freeze([Object.freeze({ de: "Die Stange ist wichtig.", en: "The pole matters." })]),
    plural: Object.freeze({ form: "Stangen", stem: "Stange", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "station_f",
    lemma: "Station",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "stop" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Station.", en: "I see the stop." })]),
    plural: Object.freeze({ form: "Stationen", stem: "Station", ending: "en" }),
    primarySenseId: "stop",
    senses: Object.freeze([Object.freeze({ id: "stop", en: "transit stop" }), Object.freeze({ id: "ward", en: "hospital ward" })]),
    note: "-ion suffix → feminine",
    sisterClusterIds: Object.freeze(["stop"])
  }),
  Object.freeze({
    id: "statue_f",
    lemma: "Statue",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "statue" }),
    examples: Object.freeze([Object.freeze({ de: "Die Statue ist hier.", en: "The statue is here." })]),
    plural: Object.freeze({ form: "Statuen", stem: "Statue", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "steig_m",
    lemma: "Steig",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "platform / steep path" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Steige", stem: "Steig", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "stein_m",
    lemma: "Stein",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "stone" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Steine", stem: "Stein", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "stelle_f",
    lemma: "Stelle",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "spot / position" }),
    examples: Object.freeze([Object.freeze({ de: "Die Stelle ist frei.", en: "The position is open." })]),
    plural: Object.freeze({ form: "Stellen", stem: "Stelle", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "stift_m",
    lemma: "Stift",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "pen / pencil" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Stift?", en: "Where is the pen?" })]),
    plural: Object.freeze({ form: "Stifte", stem: "Stift", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "strasse_f",
    lemma: "Straße",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "street" }),
    examples: Object.freeze([Object.freeze({ de: "Die Straße ist hier.", en: "The street is here." })]),
    plural: Object.freeze({ form: "Straßen", stem: "Straße", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "strassenbahn_f",
    lemma: "Straßenbahn",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "tram / streetcar" }),
    examples: Object.freeze([Object.freeze({ de: "Die Straßenbahn ist hier.", en: "The tram is here." })]),
    plural: Object.freeze({ form: "Straßenbahnen", stem: "Straßenbahn", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "strassenbahnhaltestelle_f",
    lemma: "Straßenbahnhaltestelle",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "tram stop" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Straßenbahnhaltestelle.", en: "I see the tram stop." })]),
    plural: Object.freeze({ form: "Straßenbahnhaltestellen", stem: "Straßenbahnhaltestelle", ending: "n" }),
    sisterClusterIds: Object.freeze(["stop"])
  }),
  Object.freeze({
    id: "strauss_m",
    lemma: "Strauß",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "bouquet" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Sträuße", stem: "Sträuß", ending: "e" }),
    primarySenseId: "bouquet",
    senses: Object.freeze([Object.freeze({ id: "bouquet", en: "bouquet" }), Object.freeze({ id: "ostrich", en: "ostrich" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "streifen_m",
    lemma: "Streifen",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "strip / stripe" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Streifen", stem: "Streifen", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "stuhl_m",
    lemma: "Stuhl",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "chair" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Stuhl.", en: "I see the chair." })]),
    plural: Object.freeze({ form: "Stühle", stem: "Stühl", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "stunde_f",
    lemma: "Stunde",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "hour" }),
    examples: Object.freeze([Object.freeze({ de: "Die Stunde ist um.", en: "The hour is up." })]),
    plural: Object.freeze({ form: "Stunden", stem: "Stunde", ending: "n" }),
    primarySenseId: "hour",
    senses: Object.freeze([Object.freeze({ id: "hour", en: "hour" }), Object.freeze({ id: "lesson", en: "lesson / class" })]),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "sturm_m",
    lemma: "Sturm",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "storm" }),
    examples: Object.freeze([Object.freeze({ de: "Der Sturm ist hier.", en: "The storm is here." })]),
    plural: Object.freeze({ form: "Stürme", stem: "Stürm", ending: "e" }),
    note: "Weather phenomena → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "suchen_x",
    lemma: "suchen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to look for" }),
    examples: Object.freeze([Object.freeze({ de: "Sie sucht den Ausgang.", en: "She is looking for the exit." })]),
    plural: Object.freeze({ form: "suchen", stem: "suchen", ending: "—" }),
    note: "Transitive verb → Accusative",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "sueden_m",
    lemma: "Süden",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "south" }),
    examples: Object.freeze([Object.freeze({ de: "Der Süden ist hier.", en: "The south is here." })]),
    plural: 'skip',
    note: "Compass directions → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "supermarkt_m",
    lemma: "Supermarkt",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "supermarket" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Supermarkt.", en: "I see the supermarket." })]),
    plural: Object.freeze({ form: "Supermärkte", stem: "Supermärkt", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "suppe_f",
    lemma: "Suppe",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "soup" }),
    examples: Object.freeze([Object.freeze({ de: "Die Suppe ist heiß.", en: "The soup is hot." })]),
    plural: Object.freeze({ form: "Suppen", stem: "Suppe", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "tablette_f",
    lemma: "Tablette",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "tablet / pill" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Tablette.", en: "I see the tablet." })]),
    plural: Object.freeze({ form: "Tabletten", stem: "Tablette", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "tafel_f",
    lemma: "Tafel",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "chalkboard / display board" }),
    examples: Object.freeze([Object.freeze({ de: "Die Tafel ist wichtig.", en: "The board matters." })]),
    plural: Object.freeze({ form: "Tafeln", stem: "Tafel", ending: "n" }),
    sisterClusterIds: Object.freeze(["chalkboard"])
  }),
  Object.freeze({
    id: "tag_m",
    lemma: "Tag",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "day" }),
    examples: Object.freeze([Object.freeze({ de: "Heute ist ein schöner Tag.", en: "Today is a beautiful day." })]),
    plural: Object.freeze({ form: "Tage", stem: "Tag", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "tanken_x",
    lemma: "tanken",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to refuel" }),
    examples: Object.freeze([Object.freeze({ de: "Ich tanke Benzin.", en: "I am getting gas." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "taeschchen_n",
    lemma: "Täschchen",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "small purse / clutch" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Täschchen", stem: "Täschchen", ending: "—" }),
    note: "-chen diminutive → neuter",
    sisterClusterIds: Object.freeze(["bag"])
  }),
  Object.freeze({
    id: "tasche_f",
    lemma: "Tasche",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "bag / handbag" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Tasche?", en: "Where is the bag?" })]),
    plural: Object.freeze({ form: "Taschen", stem: "Tasche", ending: "n" }),
    primarySenseId: "bag",
    senses: Object.freeze([Object.freeze({ id: "bag", en: "bag / handbag" }), Object.freeze({ id: "pocket", en: "pocket" })]),
    sisterClusterIds: Object.freeze(["bag"])
  }),
  Object.freeze({
    id: "tasse_f",
    lemma: "Tasse",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "cup" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Tasse?", en: "Where is the cup?" })]),
    plural: Object.freeze({ form: "Tassen", stem: "Tasse", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "taxi_n",
    lemma: "Taxi",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "taxi" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Taxi.", en: "I see the taxi." })]),
    plural: Object.freeze({ form: "Taxis", stem: "Taxi", ending: "s" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "tee_m",
    lemma: "Tee",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "tea" }),
    examples: Object.freeze([Object.freeze({ de: "Möchten Sie Tee oder Kaffee?", en: "Would you like tea or coffee?" })]),
    plural: Object.freeze({ form: "Tees", stem: "Tee", ending: "s" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "teig_m",
    lemma: "Teig",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "dough" }),
    examples: Object.freeze([Object.freeze({ de: "Der Teig ist hier.", en: "The dough is here." })]),
    plural: Object.freeze({ form: "Teige", stem: "Teig", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "teilchen_n",
    lemma: "Teilchen",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "sweet pastry / small piece" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Teilchen", stem: "Teilchen", ending: "—" }),
    note: "-chen diminutive → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "telefon_n",
    lemma: "Telefon",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "telephone / phone" }),
    examples: Object.freeze([Object.freeze({ de: "Das Telefon klingelt.", en: "The telephone is ringing." })]),
    plural: Object.freeze({ form: "Telefone", stem: "Telefon", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "teller_m",
    lemma: "Teller",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "plate" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Teller?", en: "Where is the plate?" })]),
    plural: Object.freeze({ form: "Teller", stem: "Teller", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "terminal_n",
    lemma: "Terminal",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "terminal" }),
    examples: Object.freeze([Object.freeze({ de: "Das Terminal ist hier.", en: "The terminal is here." })]),
    plural: Object.freeze({ form: "Terminals", stem: "Terminal", ending: "s" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "text_m",
    lemma: "Text",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "text" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Text?", en: "Where is the text?" })]),
    plural: Object.freeze({ form: "Texte", stem: "Text", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "theater_n",
    lemma: "Theater",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "theater" }),
    examples: Object.freeze([Object.freeze({ de: "Das Theater ist hier.", en: "The theater is here." })]),
    plural: Object.freeze({ form: "Theater", stem: "Theater", ending: "—" }),
    note: "Public venues → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "theke_f",
    lemma: "Theke",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "counter" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Theke.", en: "I see the counter." })]),
    plural: Object.freeze({ form: "Theken", stem: "Theke", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "thermometer_n",
    lemma: "Thermometer",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "thermometer" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Thermometer.", en: "I see the thermometer." })]),
    plural: Object.freeze({ form: "Thermometer", stem: "Thermometer", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "ticket_n",
    lemma: "Ticket",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "ticket (loanword)" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Tickets", stem: "Ticket", ending: "s" }),
    note: "-et loanword → neuter",
    sisterClusterIds: Object.freeze(["card_ticket"])
  }),
  Object.freeze({
    id: "tiefkuehltruhe_f",
    lemma: "Tiefkühltruhe",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "chest freezer" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Tiefkühltruhe.", en: "I see the chest freezer." })]),
    plural: Object.freeze({ form: "Tiefkühltruhen", stem: "Tiefkühltruhe", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "tier_n",
    lemma: "Tier",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "animal" }),
    examples: Object.freeze([Object.freeze({ de: "Das Tier ist wild.", en: "The animal is wild." })]),
    plural: Object.freeze({ form: "Tiere", stem: "Tier", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "tisch_m",
    lemma: "Tisch",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "table" }),
    examples: Object.freeze([Object.freeze({ de: "Der Tisch ist hier.", en: "The table is here." })]),
    plural: Object.freeze({ form: "Tische", stem: "Tisch", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "toilette_f",
    lemma: "Toilette",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "restroom / toilet" }),
    examples: Object.freeze([Object.freeze({ de: "Die Toilette ist hier.", en: "The restroom is here." })]),
    plural: Object.freeze({ form: "Toiletten", stem: "Toilette", ending: "n" }),
    sisterClusterIds: Object.freeze(["toilet"])
  }),
  Object.freeze({
    id: "tomate_f",
    lemma: "Tomate",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "tomato" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Tomate?", en: "Where is the tomato?" })]),
    plural: Object.freeze({ form: "Tomaten", stem: "Tomate", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "tonne_f",
    lemma: "Tonne",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "bin / barrel" }),
    examples: Object.freeze([Object.freeze({ de: "Die Tonne ist wichtig.", en: "The bin matters." })]),
    plural: Object.freeze({ form: "Tonnen", stem: "Tonne", ending: "n" }),
    sisterClusterIds: Object.freeze(["trash"])
  }),
  Object.freeze({
    id: "topf_m",
    lemma: "Topf",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "pot" }),
    examples: Object.freeze([Object.freeze({ de: "Der Topf ist hier.", en: "The pot is here." })]),
    plural: Object.freeze({ form: "Töpfe", stem: "Töpf", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "tourismus_m",
    lemma: "Tourismus",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "tourism" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Tourismus?", en: "Where is the tourism?" })]),
    plural: 'skip',
    note: "-ismus suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "tourist_person",
    lemma: "Tourist",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "tourist" }),
    examples: Object.freeze([]),
    plural: null,
    forms: Object.freeze({
    masculine: Object.freeze({
      article: "der",
      form: "Tourist",
      plural: Object.freeze({ form: "Touristen", stem: "Tourist", ending: "en" }),
      examples: Object.freeze([Object.freeze({ de: "Der Tourist sucht den Dom.", en: "The tourist is looking for the cathedral." })])
    }),
    feminine: Object.freeze({
      article: "die",
      form: "Touristin",
      plural: Object.freeze({ form: "Touristinnen", stem: "Touristinn", ending: "en" }),
      examples: Object.freeze([Object.freeze({ de: "Die Touristin macht ein Foto.", en: "The tourist is taking a photo." })])
    })
  }),
    note: "-ist suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "tradition_f",
    lemma: "Tradition",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "tradition" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Tradition?", en: "Where is the tradition?" })]),
    plural: Object.freeze({ form: "Traditionen", stem: "Tradition", ending: "en" }),
    note: "-ion suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "traube_f",
    lemma: "Traube",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "grape" }),
    examples: Object.freeze([Object.freeze({ de: "Die Traube ist hier.", en: "The grape is here." })]),
    plural: Object.freeze({ form: "Trauben", stem: "Traube", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "treppe_f",
    lemma: "Treppe",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "stairs / staircase", enPlural: "staircases / stairs" }),
    examples: Object.freeze([Object.freeze({ de: "Die Treppe ist hier.", en: "The stairs are here." })]),
    plural: Object.freeze({ form: "Treppen", stem: "Treppe", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "treppenhaus_n",
    lemma: "Treppenhaus",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "stairwell" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Treppenhaus.", en: "I see the stairwell." })]),
    plural: Object.freeze({ form: "Treppenhäuser", stem: "Treppenhäus", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "tresen_m",
    lemma: "Tresen",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "bar counter" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Tresen.", en: "I see the bar counter." })]),
    plural: Object.freeze({ form: "Tresen", stem: "Tresen", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "trinken_x",
    lemma: "trinken",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to drink" }),
    examples: Object.freeze([Object.freeze({ de: "Sie trinkt den Tee.", en: "She is drinking the tea." })]),
    plural: null,
    note: "Transitive verb → Accusative",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "truhe_f",
    lemma: "Truhe",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "chest / trunk" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Truhen", stem: "Truhe", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "tuch_n",
    lemma: "Tuch",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "cloth" }),
    examples: Object.freeze([Object.freeze({ de: "Das Tuch ist wichtig.", en: "The cloth matters." })]),
    plural: Object.freeze({ form: "Tücher", stem: "Tüch", ending: "er" }),
    sisterClusterIds: Object.freeze(["towel"])
  }),
  Object.freeze({
    id: "tulpe_f",
    lemma: "Tulpe",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "tulip" }),
    examples: Object.freeze([Object.freeze({ de: "Die Tulpe ist hier.", en: "The tulip is here." })]),
    plural: Object.freeze({ form: "Tulpen", stem: "Tulpe", ending: "n" }),
    note: "Flowers → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "tuer_f",
    lemma: "Tür",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "door" }),
    examples: Object.freeze([Object.freeze({ de: "Die Tür ist hier.", en: "The door is here." })]),
    plural: Object.freeze({ form: "Türen", stem: "Tür", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "tuete_f",
    lemma: "Tüte",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "carrier bag / plastic bag" }),
    examples: Object.freeze([Object.freeze({ de: "Die Tüte ist hier.", en: "The bag is here." })]),
    plural: Object.freeze({ form: "Tüten", stem: "Tüte", ending: "n" }),
    sisterClusterIds: Object.freeze(["bag"])
  }),
  Object.freeze({
    id: "u-bahn_f",
    lemma: "U-Bahn",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "subway / metro" }),
    examples: Object.freeze([Object.freeze({ de: "Ich nehme die U-Bahn.", en: "I am taking the subway." })]),
    plural: Object.freeze({ form: "U-Bahnen", stem: "U-Bahn", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "uebung_f",
    lemma: "Übung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "exercise / practice" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Übung?", en: "Where is the exercise?" })]),
    plural: Object.freeze({ form: "Übungen", stem: "Übung", ending: "en" }),
    note: "-ung suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "uhr_f",
    lemma: "Uhr",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "clock / watch" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Uhr.", en: "I see the clock." })]),
    plural: Object.freeze({ form: "Uhren", stem: "Uhr", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "um_x",
    lemma: "um",
    pos: "prep",
    article: null,
    gloss: Object.freeze({ en: "around / for" }),
    examples: Object.freeze([Object.freeze({ de: "Wir laufen um den Park.", en: "We are walking around the park." })]),
    plural: null,
    note: "Accusative preposition",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "universitaet_f",
    lemma: "Universität",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "university" }),
    examples: Object.freeze([Object.freeze({ de: "Die Universität ist alt.", en: "The university is old." })]),
    plural: Object.freeze({ form: "Universitäten", stem: "Universität", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "urlaub_m",
    lemma: "Urlaub",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "vacation / holiday" }),
    examples: Object.freeze([Object.freeze({ de: "Der Urlaub war toll.", en: "The vacation was great." })]),
    plural: Object.freeze({ form: "Urlaube", stem: "Urlaub", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "vater_m",
    lemma: "Vater",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "father" }),
    examples: Object.freeze([Object.freeze({ de: "Mein Vater ist hier.", en: "My father is here." })]),
    plural: Object.freeze({ form: "Väter", stem: "Vät", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "verband_m",
    lemma: "Verband",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "bandage" }),
    examples: Object.freeze([Object.freeze({ de: "Der Verband ist hier.", en: "The bandage is here." })]),
    plural: Object.freeze({ form: "Verbände", stem: "Verbänd", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "verbindung_f",
    lemma: "Verbindung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "connection" }),
    examples: Object.freeze([Object.freeze({ de: "Gibt es eine Verbindung nach Köln?", en: "Is there a connection to Cologne?" })]),
    plural: Object.freeze({ form: "Verbindungen", stem: "Verbindung", ending: "en" }),
    sisterClusterIds: Object.freeze(["connection"])
  }),
  Object.freeze({
    id: "verkaeufer_person",
    lemma: "Verkäufer",
    pos: "noun",
    article: null,
    gloss: Object.freeze({ en: "salesperson" }),
    examples: Object.freeze([]),
    plural: null,
    forms: Object.freeze({
    masculine: Object.freeze({
      article: "der",
      form: "Verkäufer",
      plural: Object.freeze({ form: "Verkäufer", stem: "Verkäufer", ending: "—" }),
      examples: Object.freeze([Object.freeze({ de: "Wo ist der Verkäufer?", en: "Where is the salesperson?" })])
    }),
    feminine: Object.freeze({
      article: "die",
      form: "Verkäuferin",
      plural: Object.freeze({ form: "Verkäuferinnen", stem: "Verkäuferinn", ending: "en" }),
      examples: Object.freeze([Object.freeze({ de: "Wo ist die Verkäuferin?", en: "Where is the salesperson?" })])
    })
  }),
    note: "-er agent suffix → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "verkehr_m",
    lemma: "Verkehr",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "traffic" }),
    examples: Object.freeze([Object.freeze({ de: "Der Verkehr ist stark.", en: "The traffic is heavy." })]),
    plural: 'skip',
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "verspaetung_f",
    lemma: "Verspätung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "delay" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Verspätung.", en: "I see the delay." })]),
    plural: Object.freeze({ form: "Verspätungen", stem: "Verspätung", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "vertrag_m",
    lemma: "Vertrag",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "contract" }),
    examples: Object.freeze([Object.freeze({ de: "Der Vertrag ist fertig.", en: "The contract is ready." })]),
    plural: Object.freeze({ form: "Verträge", stem: "Verträg", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "vitrine_f",
    lemma: "Vitrine",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "glass case / display cabinet" }),
    examples: Object.freeze([Object.freeze({ de: "Die Vitrine ist hier.", en: "The display case is here." })]),
    plural: Object.freeze({ form: "Vitrinen", stem: "Vitrine", ending: "n" }),
    sisterClusterIds: Object.freeze(["display"])
  }),
  Object.freeze({
    id: "voll_x",
    lemma: "voll",
    pos: "adj",
    article: null,
    gloss: Object.freeze({ en: "full" }),
    examples: Object.freeze([Object.freeze({ de: "Das Glas ist voll.", en: "The glass is full." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "von_x",
    lemma: "von",
    pos: "prep",
    article: null,
    gloss: Object.freeze({ en: "from / of" }),
    examples: Object.freeze([Object.freeze({ de: "Der Zug kommt von Köln.", en: "The train is coming from Cologne." })]),
    plural: null,
    note: "Dative preposition",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "waage_f",
    lemma: "Waage",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "scale" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Waage.", en: "I see the scale." })]),
    plural: Object.freeze({ form: "Waagen", stem: "Waage", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wagen_m",
    lemma: "Wagen",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "cart / carriage" }),
    examples: Object.freeze([Object.freeze({ de: "Der Wagen ist wichtig.", en: "The cart matters." })]),
    plural: Object.freeze({ form: "Wagen", stem: "Wagen", ending: "—" }),
    sisterClusterIds: Object.freeze(["cart"])
  }),
  Object.freeze({
    id: "wahrheit_f",
    lemma: "Wahrheit",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "truth" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Wahrheit?", en: "Where is the truth?" })]),
    plural: Object.freeze({ form: "Wahrheiten", stem: "Wahrheit", ending: "en" }),
    note: "-heit suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wald_m",
    lemma: "Wald",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "forest / woods" }),
    examples: Object.freeze([Object.freeze({ de: "Der Wald ist dunkel.", en: "The forest is dark." })]),
    plural: Object.freeze({ form: "Wälder", stem: "Wäld", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wand_f",
    lemma: "Wand",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "wall" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Wand.", en: "I see the wall." })]),
    plural: Object.freeze({ form: "Wände", stem: "Wänd", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wandern_x",
    lemma: "wandern",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to hike" }),
    examples: Object.freeze([Object.freeze({ de: "Wir wandern in den Bergen.", en: "We are hiking in the mountains." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "warm_x",
    lemma: "warm",
    pos: "adj",
    article: null,
    gloss: Object.freeze({ en: "warm" }),
    examples: Object.freeze([Object.freeze({ de: "Der Tee ist warm.", en: "The tea is warm." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wartehaeuschen_n",
    lemma: "Wartehäuschen",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "bus shelter" }),
    examples: Object.freeze([Object.freeze({ de: "Das Wartehäuschen ist hier.", en: "The bus shelter is here." })]),
    plural: Object.freeze({ form: "Wartehäuschen", stem: "Wartehäuschen", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "warten-auf_x",
    lemma: "warten auf",
    pos: "verb+prep",
    article: null,
    gloss: Object.freeze({ en: "to wait for" }),
    examples: Object.freeze([Object.freeze({ de: "Wir warten auf den Zug.", en: "We are waiting for the train." })]),
    plural: null,
    note: "auf + Accusative",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "waschbecken_n",
    lemma: "Waschbecken",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "sink / washbasin" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Waschbecken", stem: "Waschbecken", ending: "—" }),
    note: "Compound with das Becken → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "waschen_x",
    lemma: "waschen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to wash" }),
    examples: Object.freeze([Object.freeze({ de: "Ich wasche die Wäsche.", en: "I wash the laundry." })]),
    plural: Object.freeze({ form: "waschen", stem: "waschen", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wasser_n",
    lemma: "Wasser",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "water" }),
    examples: Object.freeze([Object.freeze({ de: "Ich trinke Wasser.", en: "I am drinking water." })]),
    // Rare/literary Wässer — not a beginner plural drill.
    plural: 'skip',
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wasserhahn_m",
    lemma: "Wasserhahn",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "faucet / tap" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Wasserhahn?", en: "Where is the faucet?" })]),
    plural: Object.freeze({ form: "Wasserhähne", stem: "Wasserhähn", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wasserkocher_m",
    lemma: "Wasserkocher",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "electric kettle" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Wasserkocher.", en: "I see the electric kettle." })]),
    plural: Object.freeze({ form: "Wasserkocher", stem: "Wasserkocher", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wc_n",
    lemma: "WC",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "toilet / restroom" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist das WC?", en: "Where is the restroom?" })]),
    plural: Object.freeze({ form: "WCs", stem: "WC", ending: "s" }),
    sisterClusterIds: Object.freeze(["toilet"])
  }),
  Object.freeze({
    id: "wechselgeld_n",
    lemma: "Wechselgeld",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "change (money back)" }),
    examples: Object.freeze([]),
    plural: 'skip',
    note: "Compound with das Geld → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "weg_m",
    lemma: "Weg",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "path / way" }),
    examples: Object.freeze([Object.freeze({ de: "Der Weg ist wichtig.", en: "The path matters." })]),
    plural: Object.freeze({ form: "Wege", stem: "Weg", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wein_m",
    lemma: "Wein",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "wine" }),
    examples: Object.freeze([Object.freeze({ de: "Ein Glas Wein, bitte.", en: "A glass of wine, please." })]),
    plural: Object.freeze({ form: "Weine", stem: "Wein", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "werk_n",
    lemma: "Werk",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "works / factory" }),
    examples: Object.freeze([Object.freeze({ de: "Das Werk ist alt.", en: "The plant is old." })]),
    plural: Object.freeze({ form: "Werke", stem: "Werk", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "werkzeug_n",
    lemma: "Werkzeug",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "tool" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Werkzeuge", stem: "Werkzeug", ending: "e" }),
    note: "-zeug collective → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "westen_m",
    lemma: "Westen",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "west" }),
    examples: Object.freeze([Object.freeze({ de: "Der Westen ist hier.", en: "The west is here." })]),
    plural: 'skip',
    note: "Compass directions → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wetter_n",
    lemma: "Wetter",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "weather" }),
    examples: Object.freeze([Object.freeze({ de: "Das Wetter ist heute schön.", en: "The weather is nice today." })]),
    plural: 'skip',
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wind_m",
    lemma: "Wind",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "wind" }),
    examples: Object.freeze([Object.freeze({ de: "Der Wind ist hier.", en: "The wind is here." })]),
    plural: Object.freeze({ form: "Winde", stem: "Wind", ending: "e" }),
    note: "Weather phenomena → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "winter_m",
    lemma: "Winter",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "winter" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Winter.", en: "I see the winter." })]),
    plural: Object.freeze({ form: "Winter", stem: "Winter", ending: "—" }),
    note: "Seasons → masculine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wirklichkeit_f",
    lemma: "Wirklichkeit",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "reality" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Wirklichkeit.", en: "I see the reality." })]),
    plural: Object.freeze({ form: "Wirklichkeiten", stem: "Wirklichkeit", ending: "en" }),
    note: "-keit suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wirt_m",
    lemma: "Wirt",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "innkeeper / host" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Wirt?", en: "Where is the innkeeper?" })]),
    plural: Object.freeze({ form: "Wirte", stem: "Wirt", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wirtschaft_f",
    lemma: "Wirtschaft",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "economy" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Wirtschaft?", en: "Where is the economy?" })]),
    plural: Object.freeze({ form: "Wirtschaften", stem: "Wirtschaft", ending: "en" }),
    note: "-schaft suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wissenschaft_f",
    lemma: "Wissenschaft",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "science" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Wissenschaft?", en: "Where is the science?" })]),
    plural: Object.freeze({ form: "Wissenschaften", stem: "Wissenschaft", ending: "en" }),
    note: "-schaft suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "woche_f",
    lemma: "Woche",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "week" }),
    examples: Object.freeze([Object.freeze({ de: "In einer Woche fahren wir.", en: "We are leaving in a week." })]),
    plural: Object.freeze({ form: "Wochen", stem: "Woche", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wochenende_n",
    lemma: "Wochenende",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "weekend" }),
    examples: Object.freeze([Object.freeze({ de: "Am Wochenende gehe ich in den Park.", en: "On the weekend I go to the park." })]),
    plural: Object.freeze({ form: "Wochenenden", stem: "Wochenende", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wochenmarkt_m",
    lemma: "Wochenmarkt",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "weekly market" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Wochenmarkt?", en: "Where is the weekly market?" })]),
    plural: Object.freeze({ form: "Wochenmärkte", stem: "Wochenmärkt", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wohnen_x",
    lemma: "wohnen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to live / to reside" }),
    examples: Object.freeze([Object.freeze({ de: "Ich wohne in Berlin.", en: "I live in Berlin." })]),
    plural: null,
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wohnhaus_n",
    lemma: "Wohnhaus",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "apartment building" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Wohnhaus.", en: "I see the apartment building." })]),
    plural: Object.freeze({ form: "Wohnhäuser", stem: "Wohnhäus", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wohnung_f",
    lemma: "Wohnung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "apartment / flat" }),
    examples: Object.freeze([Object.freeze({ de: "Wir suchen eine Wohnung in der Stadt.", en: "We are looking for an apartment in the city." })]),
    plural: Object.freeze({ form: "Wohnungen", stem: "Wohnung", ending: "en" }),
    note: "-ung suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wohnzimmer_n",
    lemma: "Wohnzimmer",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "living room" }),
    examples: Object.freeze([Object.freeze({ de: "Das Wohnzimmer ist groß.", en: "The living room is big." })]),
    plural: Object.freeze({ form: "Wohnzimmer", stem: "Wohnzimmer", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wolke_f",
    lemma: "Wolke",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "cloud" }),
    examples: Object.freeze([Object.freeze({ de: "Eine Wolke verdeckt die Sonne.", en: "A cloud covers the sun." })]),
    plural: Object.freeze({ form: "Wolken", stem: "Wolke", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wort_n",
    lemma: "Wort",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "word" }),
    examples: Object.freeze([Object.freeze({ de: "Das Wort ist neu.", en: "The word is new." })]),
    plural: Object.freeze({ form: "Wörter", stem: "Wört", ending: "er" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "wurst_f",
    lemma: "Wurst",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "sausage" }),
    examples: Object.freeze([Object.freeze({ de: "Die Wurst ist hier.", en: "The sausage is here." })]),
    plural: Object.freeze({ form: "Würste", stem: "Würst", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "zahn_m",
    lemma: "Zahn",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "tooth" }),
    examples: Object.freeze([Object.freeze({ de: "Der Zahn tut weh.", en: "The tooth hurts." })]),
    plural: Object.freeze({ form: "Zähne", stem: "Zähn", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "zange_f",
    lemma: "Zange",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "tongs / pair of tongs", enPlural: "pairs of tongs" }),
    examples: Object.freeze([Object.freeze({ de: "Die Zange ist hier.", en: "The tongs are here." })]),
    plural: Object.freeze({ form: "Zangen", stem: "Zange", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "zapfanlage_f",
    lemma: "Zapfanlage",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "beer tap system" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist die Zapfanlage?", en: "Where is the beer tap system?" })]),
    plural: Object.freeze({ form: "Zapfanlagen", stem: "Zapfanlage", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "zebrastreifen_m",
    lemma: "Zebrastreifen",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "crosswalk" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist der Zebrastreifen?", en: "Where is the crosswalk?" })]),
    plural: Object.freeze({ form: "Zebrastreifen", stem: "Zebrastreifen", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "zeigen_x",
    lemma: "zeigen",
    pos: "verb",
    article: null,
    gloss: Object.freeze({ en: "to show" }),
    examples: Object.freeze([Object.freeze({ de: "Ich zeige dem Kind das Buch.", en: "I show the child the book." })]),
    plural: null,
    note: "Dative recipient (+ Accusative thing)",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "zeit_f",
    lemma: "Zeit",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "time" }),
    examples: Object.freeze([Object.freeze({ de: "Die Zeit ist knapp.", en: "Time is short." })]),
    plural: Object.freeze({ form: "Zeiten", stem: "Zeit", ending: "en" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "zeitung_f",
    lemma: "Zeitung",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "newspaper" }),
    examples: Object.freeze([Object.freeze({ de: "Ich lese die Zeitung am Morgen.", en: "I read the newspaper in the morning." })]),
    plural: Object.freeze({ form: "Zeitungen", stem: "Zeitung", ending: "en" }),
    note: "-ung suffix → feminine",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "zelt_n",
    lemma: "Zelt",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "tent" }),
    examples: Object.freeze([Object.freeze({ de: "Wo ist das Zelt?", en: "Where is the tent?" })]),
    plural: Object.freeze({ form: "Zelte", stem: "Zelt", ending: "e" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "zentrum_n",
    lemma: "Zentrum",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "center / downtown" }),
    examples: Object.freeze([Object.freeze({ de: "das Zentrum ist hier.", en: "The center is here." })]),
    plural: Object.freeze({ form: "Zentren", stem: "Zentr", ending: "en" }),
    note: "-um suffix → neuter",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "zettel_m",
    lemma: "Zettel",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "note / slip of paper" }),
    examples: Object.freeze([Object.freeze({ de: "Der Zettel ist wichtig.", en: "The note matters." })]),
    plural: Object.freeze({ form: "Zettel", stem: "Zettel", ending: "—" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "zeug_n",
    lemma: "Zeug",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "stuff / gear" }),
    examples: Object.freeze([Object.freeze({ de: "Das Zeug liegt hier.", en: "The stuff is lying here." })]),
    plural: 'skip',
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "zimmer_n",
    lemma: "Zimmer",
    pos: "noun",
    article: "das",
    gloss: Object.freeze({ en: "room" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe das Zimmer.", en: "I see the room." })]),
    plural: Object.freeze({ form: "Zimmer", stem: "Zimmer", ending: "—" }),
    sisterClusterIds: Object.freeze(["room"])
  }),
  Object.freeze({
    id: "zone_f",
    lemma: "Zone",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "zone / area" }),
    examples: Object.freeze([]),
    plural: Object.freeze({ form: "Zonen", stem: "Zone", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "zu_x",
    lemma: "zu",
    pos: "prep",
    article: null,
    gloss: Object.freeze({ en: "to" }),
    examples: Object.freeze([Object.freeze({ de: "Wir gehen zu dem Park.", en: "We are going to the park." })]),
    plural: null,
    note: "Dative preposition",
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "zug_m",
    lemma: "Zug",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "train" }),
    examples: Object.freeze([Object.freeze({ de: "Der Zug hat Verspätung.", en: "The train is delayed." })]),
    plural: Object.freeze({ form: "Züge", stem: "Züg", ending: "e" }),
    sisterClusterIds: Object.freeze(["train"])
  }),
  Object.freeze({
    id: "zwiebel_f",
    lemma: "Zwiebel",
    pos: "noun",
    article: "die",
    gloss: Object.freeze({ en: "onion" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe die Zwiebel.", en: "I see the onion." })]),
    plural: Object.freeze({ form: "Zwiebeln", stem: "Zwiebel", ending: "n" }),
    sisterClusterIds: Object.freeze([])
  }),
  Object.freeze({
    id: "zwilling_m",
    lemma: "Zwilling",
    pos: "noun",
    article: "der",
    gloss: Object.freeze({ en: "twin" }),
    examples: Object.freeze([Object.freeze({ de: "Ich sehe den Zwilling.", en: "I see the twin." })]),
    plural: Object.freeze({ form: "Zwillinge", stem: "Zwilling", ending: "e" }),
    note: "-ling suffix → masculine",
    sisterClusterIds: Object.freeze([])
  })
]);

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
  const head = lemma;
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
    const id = raw.id || `${lemma}`;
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

