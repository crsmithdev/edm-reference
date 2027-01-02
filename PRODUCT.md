# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One person, who makes electronic tracks in a DAW and with text prompts. The page is private; its repository is public.
They do three jobs with equal weight: browse and listen across genres, build a prompt, and learn one genre in depth
well enough to make it.

## Product Purpose

A reference of 757 electronic genres with full entries, 924 short entries, 215 playable patterns with 611 variations, and 57
instruments. Success is a pattern or a sketch taken into a DAW, a sound understood well enough to rebuild, or a prompt.

## Positioning

What the page says about a genre, it also plays, draws and gives away as MIDI. It interleaves the prompts of several genres and techniques, one item from each in turn, and shows which genre
each word came from. Each fact links to its source, and thin sources are stated.

## Operating Context

A desktop browser beside a DAW, often in a short window (about 1280 by 613 CSS pixels). Phones are second.

## Capabilities and Constraints

- Static page: one `index.html` with its data, plus local clips. `bun build/page.ts` builds it. It works with no server, and
  `bun serve.ts` serves it with the shelf around it.
- 568 local clips, Web Audio playback of patterns and sketches, MIDI download, one search over all things, and a dark
  mode with a switch to a light one.
- Nine sections and the Prompt tab run along the top, the items of one stand in a list by family or kind, and the chosen item fills the rest. Its parts
  flow into as many columns as the window holds, with no tabs inside (`docs/mocks/layouts/README.md`).
  A genre is the exception: its parts have four fixed columns (words, patterns, sounds and form, records), two by two in a narrow window.
- The Prompt tab mixes genres, by hand, by fit (lineage, family, tempo, shared patterns) or at random. The rule stays: one item
  from each in turn, repeats skipped, only the first tempo and key kept, 1,000 characters. The user can then move and remove
  words, drop repeats, arrange them, or clean up a prompt of their own.
  The words come without repeats and in order. A distance setting picks from the same family, any family or other families.
  Each ingredient can be locked or picked again. An instrumental switch, the words to leave out and the cues for structure and
  lyrics start from the first genre, and the user can change them.
- The Genres list shows the 757 full entries, and a filter adds the short ones or keeps those with 3, 4 or 5 sourced fields.
- Two or three genres compare on one screen, and a map places the 757 full entries by year and tempo.
- Section lengths, tempo, minor keys and loudness come from open datasets, for the styles that those cover.
- The user can judge a clip or a prompt on the page and export the verdicts to `data/review.json`.
- Every guess has a yellow sign: templates, silent fields, unheard clips and untested prompts. Each takes a better example, which the page
  sends to the session that waits on the shelf.
- The values of a recipe move with sliders, and twelve concepts each have a figure to try. 51 more hold steps to set by hand: 30 on
  synthesis and building a sound, 21 on rhythm, harmony, mixing and sampling. Their settings are starting points, not sourced facts.
- 577 genres have a sourced year range and 516 a place. 510 have history or production facts: 278 read from their
  own article, 232 from pages about a related genre or scene.
  22 scenes, from Kingston to Johannesburg, link the genres to places, people and labels.
- Words are defined in `GLOSSARY.md`.

## Evidence on Hand

Known faults of the first design, from the user on 2026-12-30: too little room for the list and entry, genres hard to
find and compare, and a flat, dull look.
