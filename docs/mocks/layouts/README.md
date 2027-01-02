# Two conventional layouts that cover every section

The request: "keep trying, something a little more conventional but not like the current thing, make good use of space". The three designs in `../directions/` showed genres only. Both of these show all ten sections: genres, drums, bass, chords, structures, sounds, instruments, concepts, scenes and the short entries.

- **`spread.html`, Full page.** Sections run along the top, the items of one section stand in a list, and the chosen item fills the rest.
- **`session.html`, Session.** Each family or kind is a column and each item is a cell, as in the session view of a music program. The chosen item lies along the bottom.

The user chose Full page on 2027-01-02. `build/page.html` and `build/app.js` hold it now, with what the mock left out: the map, the comparison, the sketch, the verdicts and the better examples.

## Decisions

- **No tabs inside an item.** The panels flow into as many columns as the window holds, so a wide window shows more of the item at once.
- **Colour is the family or kind.** It fills the head, the chosen row and the cells, so colour always carries a fact.
- **Light ground, square corners, one typeface in each.** The current page is dark, with rounded chips and three panes.
- **The sound is the widest thing in the head.** A genre shows the waveform of its clip, and a pattern shows its notes. A click in either one plays from there.
- **Full page sorts by name, Session sorts by tempo or year.** One is for a name you know, the other is for comparison.
- **Patterns play through the page's own player.** `build.js` copies it out of the built page, so the mock has no second version.
- **The dark theme moves the family colour from the ground to the ink.** The user asked what a dark version looks like. A full colour band glares on a dark page, so the head is a deep tint, and the name and the sound take the full colour. The chosen row keeps the solid colour. `dark.css` holds it, and the button at the top right changes the theme.
- **The palette has no yellow.** The user asked for a "less yellow" one. House, the first family, was amber and filled the page with it. It is now blue, and lime and olive are gone too.

## Make the data

`data.js` is not in git. With the guide running on port 4720:

```bash
playwright-cli open about:blank
playwright-cli run-code --filename=docs/mocks/layouts/build.js | sed -n 2p | bun -e 'await Bun.write("docs/mocks/layouts/data.js", JSON.parse(await Bun.stdin.text()))'
```

The clips come from `/clips/` of the host that serves the mock.
