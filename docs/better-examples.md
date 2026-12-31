# Use a better example

The page marks each guess and lets the user send something better for it. A send reaches the session that runs
`shelf wait <item>` as a note with the part and the genre (`groove:Jump-up`), a link or a file path, the rights and a text.

## Handle one example

1. Open the link or the file. A Windows path needs `wslpath -u`. If a site refuses, tell the user and stop. Do not work around it.
2. Settle the rights from the page of the work itself. The user's choice in the form is a hint, except "My own work". If the
   page names no licence, the work is copyrighted.
3. Use it as the table says.
4. Correct what was made from the old guess: the prompt words and the linked patterns (`techniques`).
5. Record it in `data/examples.json`:
   `"groove:Jump-up": {"link": "...", "rights": "...", "did": "one sentence", "at": "2026-12-31"}`. The page then shows the part as
   the user's example and no longer as a guess. Record it also when a source now backs the field, so that no batch replaces it.
6. Run `bun build/page.ts`, check the entry in a browser, land it, and publish the page again.

| Example | Use |
|---|---|
| Audio under a Creative Commons licence or CC0 | Save it as the clip in `data/clips.json`, with artist, licence and source. Play an ND work unaltered (ADR 0001) |
| Copyrighted audio on the web | Add it to `references` as a link. Do not download it |
| A file that the user owns | Measure tempo, key and sections. Keep the numbers, not the audio, unless the user made it |
| An article or a tutorial | Write facts in new words, each with its source and a run of its words |
| The user's own pattern, MIDI file or description | Use it as it is, and record it |

Rules for all batches: a part that `data/examples.json` names belongs to the user. Do not write over it. The repository is public, so
`data/examples.json` and the clips list hold no personal details and no file path.

## Publish the page on the shelf

The clips stay in one shelf item, and each new page points at it:

    out=$(mktemp -d)
    sed "s#const CLIPS='clips/'#const CLIPS='/shelf/i/20261230-104852-rov0/clips/'#" site/index.html > "$out/index.html"
    shelf put "$out/index.html" --title "EDM reference"

Then run `shelf wait <id>` in the background. The page keeps unsent examples in the browser, and "About the evidence" sends or saves them.

## Another host

`deliver` in `build/better.js` is the only code that knows the shelf. A standalone page needs another body there.

A browser must be paired with the shelf's host to send (`aleph ui pair`). An unpaired one keeps the example and says so.
