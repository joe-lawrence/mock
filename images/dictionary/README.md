# Dictionary reference images

Web copies live in this folder as 512×512 WebP files. The dictionary card shows a matching image between the definition and the example sentences. A missing file simply hides the image.

Name files after stable dictionary ids, not after first / second / third meaning. Sense order can change when a primary meaning is reordered.

## Names

| Kind | Filename | Example |
|---|---|---|
| Single meaning, short name | `<lemma>.webp` | `apfel.webp` |
| Single meaning, lexicon id | `<lexiconId>.webp` | `apfel_m.webp` |
| Same spelling, separate entry | `<lexiconId>.webp` | `see_m.webp` (lake), `see_f.webp` (sea) |
| Gendered form of one entry | `<displayedLemma>.webp` | `arzt.webp` (Arzt), `aerztin.webp` (Ärztin) |
| Same entry, one sense | `<lexiconId>.<senseId>.webp` | `decke_f.bedding.webp`, `decke_f.ceiling.webp` |
| Homograph sense, if needed | `<lexiconId>.<senseId>.webp` | `see_f.sea.webp` |

Lexicon ids and sense ids are the ones in `js/wort2-lexicon.js`.

## Lookup order

For the reading currently on the card:

1. Homograph page: `<homographLexiconId>.webp` only. It does not reuse the drilled word’s picture.
2. Sense page: `<lexiconId>.<senseId>.webp`.
3. Primary sense only, if that file is missing: `<lexiconId>.webp`, then `<lemma>.webp`.

A secondary sense does not fall back to the primary picture. If it has no file of its own, the card shows no image.

Current single-meaning files such as `apfel.webp` keep working through the lemma fallback.
