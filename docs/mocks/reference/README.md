# Mock: the reference as an atlas you can play

Request: grow the page into a comprehensive EDM reference for a producer, keep the present look, and show a plan and
mocks. The plan is `docs/specs/2026-12-30-reference-plan.md`. The research is `docs/research/reference-landscape.md`.

## Run it

```
bun docs/mocks/reference/build.ts
```

The script writes `data.js` and `overpass.woff2` next to the pages. Both stay out of git. `data.js` holds the data of
`site/index.html`, the naming sources of `data/inventory.json` and the player of `build/player.js`. Then serve the
repository root, or open `index.html` from disk.

The clips are not in git. One constant, `CLIPS` in `core.js`, says where they are: `site/clips/`, three folders up.
Patterns and sketches need no files.

## Screens

`index.html` links each one.

| Screen | File | What it proves |
|---|---|---|
| Find and read | `app.html` | Tempo on one scale and a groove print per row; filters for groove and decade; one line of facts and four lenses per genre |
| Make lens | `app.html#entry=Acid%20house&lens=make` | The sketch: the patterns of a genre in one tempo and key, with a switch per layer, another pattern per layer and one MIDI file |
| Recipe with live values | `app.html#entry=303%20acid%20line` | A recipe line, its controls, the filter curve and the sound stay equal |
| Compare | `compare.html` | Shared facts said once; tempo, groove and form on one scale |
| Map | `map.html` | 760 genres by year and tempo, with the lineage of one |
| Concept and scene | `app.html#entry=Swing`, `app.html#entry=Chicago%2C%201979%20to%201988` | Two new kinds of entry |
| Workbench | `app.html#entry=Acid%20house&bench` | The blend as prompt, sketch and numbers |

## What is real

- **Repository data:** every list, entry, pattern, clip, prompt and source number.
- **Derived by a rule that the screen names:** the tempo band (a range in a sourced tempo fact), the groove print (the
  first bar of the first beat that the genre links, or of a beat common in its family, shown paler), the year (the
  first year or decade in the origin text), "led to" (the genres that name this one as a parent), "close to" and
  "named in other entries".
- **Sample content, in `extra.js`:** the history of acid house, three concepts, two scenes, section lengths for seven
  styles and loudness for eight. Each fact was read on its source on 2026-12-30. Each source number opens the page at
  the words that support the fact.
- **Planned:** a dashed outline marks a field that holds nothing yet.

The section lengths come from the Raveform annotations (CC BY 4.0). They were counted for this mock with a script that
is not in the repository: bars are seconds times BPM divided by 240, per section, then the median and the quartiles.

## Decisions that the mock holds

- The page keeps its frame: the deck, the sections, groups on the left, the table, the entry and the blend bar.
- Sections stay flat. Two join them: Concepts and Scenes. A gap groups the sections by what they are for.
- The genre table loses Key and Family and gains tempo on one scale, the groove print and the year.
- An entry is read through four lenses, and the lens stays when the next genre opens.
- The blend bar also plays and exports what it holds.
- A new fact carries the words of its source, so a link can open the page at those words.

## What was checked

A real browser (Chromium through `playwright-cli`) loaded 12 screens at 1280 by 613, 1920 by 1080 and 390 by 844, in
dark and light: 72 screenshots and no console message. A second script drove the dials, the sweep, the swing figure,
the search, the filters, the hover card, the clip verdict, the blend, the comparison and the map.

Not checked: Firefox and Safari, a screen reader, and touch. The colours of the three compared genres are the blend
colours of the page. A palette validator passes them for colour-blind separation and contrast and fails them on its
lightness band, so each mark also carries a letter.
