# Mock: three directions for the genre reference

Request: redesign the look, because the page is not very usable. The user named three faults: too little room, genres
hard to find and compare, a flat look. Browsing, blending and reading weigh the same. Wanted: distinct or bold.

`index.html` switches between the directions. Each is a working page with all the real data.

1. **Line map** (`map.html`): a transit map. A family is a line, a genre is a station in tempo order, and the lineage is a junction to click through.
2. **Deck** (`deck.html`): a DJ library. A sortable table with tempo, key and waveform, under one player.
3. **Sleeves** (`sleeves.html`): a wall of record covers in family colours. Each cover folds the clip's loudness into ten lines.

Decisions that hold in all three:

- The blend is one bar at the bottom and opens to the full prompt, because the old one took 40% of a short window.
- Tempo and key show in each row. They come from the genre's prompt.
- Suno's wheel has its own section, so the main list is 760 genres and not 1,699.
- Filters for tempo range and clips; arrow keys, Space, `/` and `a` for quick browsing.
- Waveforms are real: `build/peaks.py` measures each clip into `data/peaks.json`.

`bun docs/mocks/redesign/build.ts` writes `data.js`, which stays out of git. Clips play from the shelf copy of the page.

## Outcome

The user chose the look of 1 with the organisation of 2, a Palenight palette, and no lines that only take up space. `build/page.html` and `build/app.js` hold that design.

- From 1: Overpass, round controls, family bullets, the filled selected row. Gone: the station rail, the junction and the rules between sections.
- From 2: the player on top, groups on the left, a sortable table with thumbnails, an entry with jump links.
- Purple marks the selection and the main action. Each family and each section keeps one colour for its bullet and its drawings.
