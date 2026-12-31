# Reference plan: an atlas you can play

Grow the page into a full EDM reference for a producer, and keep its look. Research: `docs/research/reference-landscape.md`.
Mocks: `docs/mocks/reference/` (run `bun docs/mocks/reference/build.ts`, then open `index.html`). Words are defined in
`GLOSSARY.md`; section 4 lists the new ones.

This plan builds on `docs/specs/2026-12-29-edm-reference.md`. Section 9 names each earlier decision that it changes.

## 1. Decisions

1. **Every genre answers four questions, in one order.** Sound: what it sounds like. Make: how to build it. History:
   where it came from. Relations: what it is near. These are the four lenses of an entry. Reason: the request names
   stylistic, technical, historical and relational aspects, and one fixed order lets the user compare entries
   (MDN does the same for its pages).
2. **What the page says about sound, it also plays, draws and gives away.** A genre gets a sketch: its patterns played
   together in its tempo and key, with MIDI. A recipe gets its numbers as controls. Reason: no reference that was
   opened offers patterns that play, and "where to start" is the most named struggle in the largest survey.
3. **Every statement shows its kind of evidence.** Sourced, measured, derived, template or silent. Reason: 1,390 of
   3,800 sound fields are templates today and 366 are silent, and sources conflict on plain facts.
4. **The frame stays.** The deck, the sections, the groups, the table, the entry and the blend bar keep their place
   and their look. Reason: the user approved them.
5. **Sections stay flat, and two join them: Concepts and Scenes.** Order: Genres; Drums, Basslines, Chords,
   Structures; Sounds, Instruments; Concepts, Scenes. A gap parts the groups. Reason: one click reaches drums or
   chords, and nine names fit one row at 1280 px. The short entries of the wheel join Genres (section 10).
6. **A concept explains one idea with one figure to try.** Swing, a filter, a delay time. It links to the patterns and
   genres that use it. Reason: mixing, theory and synthesis cut across genres, and writing them 760 times is waste.
7. **A scene is a place and a period.** It holds events, people, labels, clubs and machines. People and labels are
   names with a source, not entries. Reason: Discogs and Wikipedia already hold those, and a scene is what ties them
   to a genre.
8. **Compare is a screen.** Two or three genres: what is the same is said once, what differs is drawn on one scale.
   Reason: the user said genres were hard to compare.
9. **The map has two true axes.** Year across, tempo up, one dot per genre, the lineage of one genre drawn on a
   click. There is no graph of everything. Reason: a graph of 2,014 links cannot be read, and the user disliked lines
   that only take up space.
10. **Measured numbers come from open datasets, per parent style.** Section lengths, tempo, the share of minor keys
    and loudness. A genre without its own row shows the row of a named parent style and its count of tracks. Reason:
    three open sets cover about 10 to 20 styles, and none covers 760 genres.
11. **A new fact stores the words of its source.** Its link opens the page at those words. A script can then test
    that each page still holds each fact. Reason: checking 760 entries by hand does not scale.
12. **The user's ears are part of the pipeline.** The page records "fits" or "does not fit" for a clip, and later a
    tested prompt and a pattern that sounds wrong. An export puts those verdicts into the data. Reason: 568 clips and
    971 prompts are unchecked, and only the user can check them.
13. **The blend bar becomes the workbench.** It keeps the blend rule. It also plays the blend as a sketch, exports
    its MIDI, compares its genres and gives delay times and pitches at its tempo and key. Reason: some music
    generators now mix genres themselves, so the bar must give what they do not.
14. **The page stays static and stays one build.** `bun build/page.ts` writes it. When the built page passes 10 MB,
    the build writes one data file per section and the page loads each by a script tag. It is 3.5 MB today.

## 2. What was cut

| Idea | Why not |
|---|---|
| An encyclopedia of labels and people | Others hold it. Names with sources on scenes and genres are enough |
| Quizzes for the ear | No clip is checked by ear yet, so a quiz would teach unchecked labels |
| Embedded video of reference tracks | Needs the network and a third party; decision 7 of the first spec keeps links |
| A graph of all lineage | Unreadable at 2,014 links |
| A step editor or a DAW in the page | The user has a DAW. The page changes values, it does not write tracks |
| Steps for one DAW | Decision 4 of the first spec keeps general synth terms |
| A world map | Places as text and a filter by decade serve finding; a map adds no fact |
| Loudness or spectrum of the local clips as facts about a genre | One unchecked clip per genre is not a measurement of the genre |
| A chat or an account | Needs a server |
| Sampled drum machines and classic breaks | No open set of a real TR-909 or TR-707 exists, and the breaks are protected |

## 3. Information architecture

**Sections.** As decision 5. One search covers all. A search of the form "a vs b" offers the comparison.

**Genre list.** Columns: play, family bullet, name, tempo on one scale from 60 to 200 BPM, groove print, year, add.
The tempo cell shows the prompt tempo as a dot and a sourced range as a band. The groove print is the first bar of the
genre's first beat as three lanes of 16 steps. Filters: tempo, groove (four-on-the-floor, broken beat, half-time),
decade, clip.

**Entry of a genre.** Name, family and other names. One line of facts: tempo, key of the prompt, groove, year. Play
clip, play sketch, add to blend. One line of evidence. Then the lenses:

| Lens | Holds |
|---|---|
| Sound | Definition; prompt; tempo, groove and palette facts; the clip with the user's verdict; reference tracks |
| Make | The sketch. Then seven steps: tempo and key with numbers, drums, bass, chords, sounds and instruments, arrangement (template and measured), mix and loudness |
| History | Origin; a timeline of dated events; people, labels and places; scenes |
| Relations | Lineage both ways; the genres to compare with; entries that name this one; other names and the source lists that use it |

The lens stays when the next genre opens, so the user can step through Make of many genres.

**Views.** List (default), map (`map.html` in the mock), compare (`compare.html`). The address holds the open entry,
the compared set and the chosen genre of the map.

**Workbench.** The blend bar, opened: prompt, sketch, numbers.

## 4. Content model

### New words for `GLOSSARY.md`

- **Lens**: one of the four views of a genre entry: Sound, Make, History, Relations.
- **Sketch**: the patterns of a genre, or of the blend, played together in one tempo and key. It is a template.
- **Groove print**: the first bar of a beat drawn as three lanes of 16 steps: hats, snare or clap, kick.
- **Concept**: an idea of rhythm, harmony, arrangement, synthesis or mixing that many genres share. It has one figure
  to try, facts with sources, and links to the techniques and genres that use it.
- **Scene**: a place and a period in which genres formed or changed, with its events, people, labels and places.
- **Evidence**: the kind of support of a statement.
  - *Sourced*: a source that was opened says it.
  - *Measured*: counted from a named dataset or file, with the count.
  - *Derived*: computed from the data of this reference by a named rule.
  - *Template*: written for this reference.
  - *Silent*: the sources that were opened do not say.

### How it extends the data

| Record | Today | Added |
|---|---|---|
| Fact | `[text, [source ids]]` | A third part: the words of the source that support it. Old facts stay valid without it |
| Genre | definition, origin, tempo, groove, palette, structure, prompt, references, lineage, clip | `year` as a range with a source; `place`; `events`; `people`; `labels`; `places`; `craft` (how records were made); `mix`; `style` (the measured parent style) |
| Derived at build, never stored | none | sourced tempo range; groove print and feel; "led to" from every "came from"; genres to compare with; entries that name this one |
| Measured | none | One table per dataset: style, count of tracks, medians and quartiles |
| Concept | none | name, kind, summary, prompt words, figure, facts, links |
| Scene | none | name, place, years, summary, events, people, labels, places, machines, genres |
| Review | none | `data/review.json`: the user's verdict per clip, prompt and pattern, with a date |

`docs/mocks/reference/extra.js` holds one example of each added record, with real sources.

## 5. Sourcing and checking at scale

1. **Match.** Give each genre its Wikidata, MusicBrainz and Discogs id where one exists. Count the matches first: the
   research did not measure how many of the 760 names match.
2. **Prefill from open data.** Lineage from MusicBrainz relations. Year and country from Wikipedia infoboxes and
   Wikidata, stored as "about" with the source. Labels by year from the Discogs dump where a style exists. All three
   are CC0 or CC BY-SA.
3. **Measure.** Count section lengths and tempo from Raveform, tempo and key from the GiantSteps sets, loudness from
   MixCheck. Keep each script in `build/`, so a number can be made again.
4. **Read.** A worker reads the sources of one genre and writes facts in new words. Each fact gets its source and the
   supporting words. A field with no source says so. No text, image, audio or preset is copied.
5. **Check by script**, on every build:
   - each source link answers, and its page still holds the words of each fact;
   - the prompt tempo lies inside the sourced range (25 entries fail today);
   - a child is not dated before its parent (131 of 2,014 links fail today, by the script-read years);
   - each lineage link has its mirror; each name resolves or is listed as outside the reference.
6. **Check by a second reader.** A second worker gets a sample of each batch with the sources and without the
   first worker's text. A batch passes when the two agree on a share that the user sets after the first batch.
7. **Check by ear.** The user's verdicts from the page go into `data/review.json`. A clip that does not fit is
   replaced. A prompt counts as tested only with a take that the user heard.
8. **Report.** The build prints coverage per field and per kind of evidence. The same numbers show on a status line
   of the page.

A fact from a research agent ships only after a second fetch confirms it. The mocks follow this rule.

## 6. Milestones

Each ends with a review by the user. No milestone has an estimate: nothing was measured to base one on. Milestone 1
measures the cost of a deep entry, as the first spec did.

### Milestone 1: the lenses on the data that exists, and three deep genres

Small on purpose: no new section, no new dataset.

Builds, in `build/page.html`, `build/app.js`, `build/player.js` and `build/page.ts`:

1. The line of facts and the four lenses for all 760 genres, from the present fields.
2. "Led to" from every "came from". Today 265 entries list a genre that they led to; with the rule, 354 do.
3. The Relations lens: lineage both ways, genres to compare with (as a list; the compare screen comes later),
   entries that name this one, the source lists that name the genre (from `data/inventory.json`).
4. The genre list: tempo on one scale, groove print, year, and the filters for groove and decade. Key and Family
   leave the row (question 2).
5. The sketch on the Make lens and in the blend bar: one switch per layer, a choice of pattern per layer, one MIDI
   file. The player gets a switch per part. By the present links, 529 genres get three layers, 137 two, 68 one and
   26 none; a genre with none shows no sketch.
6. The numbers of step 1 of Make: delay times, bar lengths, pitches of the key note.
7. Three genres to full depth in History and Make: acid house (drafted in the mock), dubstep, and one thin genre that
   the user picks. Record the sources read and the facts written per genre.
8. `GLOSSARY.md` and `PRODUCT.md` updated; an ADR for decision 3.

Done when:

- every one of the 760 entries opens in each lens with no console message, at 1280 by 613 and at 390 px wide, in both
  themes;
- a sketch plays, a layer switches off while it plays, and its MIDI file has one track per part;
- the year, the tempo band and the groove print each say on the page how they were derived;
- the three deep genres show no fact without a source or a "template" mark.

Added by the user at the review:

9. One Genres section. A wheel genre with the name or a synonym of a full entry joins that entry. The other wheel genres
   become short entries beside the full ones, with a filter for full entries.
10. The page, its words and the glossary name no music generator. Links to the sample songs keep their addresses.
11. Deeper patterns. A pattern has variations: the same idea with other notes, steps, accents or lengths, each of which
    plays, draws, exports MIDI and joins a sketch. Melodic parts show their accents. New basslines and beats cover the
    styles that one template hides, such as moving, galloping and triplet psytrance lines.

### Later milestones, in order

2. **Evidence and measurement.** The fact shape with supporting words; the build checks of section 5; the measured
   tables and the parent style per genre; the verdict buttons and `data/review.json`; the 25 tempo conflicts and the
   Melodigging entries resolved (question 5).
3. **Compare and map.** The two screens of the mock.

   Milestones 2 and 3 were built in one pass:
   - The 42 genres that rested on Melodigging alone were read against other sources, and 38 got a new definition. A field
     with no second source keeps the old text and its label. Jumptek, Modern hardtek, Broadband noise and Dark clubbing
     got nothing.
   - With the user's approval, Jumptek and Dark clubbing left the reference, because only Every Noise and Melodigging name
     them. Japanese artcore joined Artcore, because MusicBrainz and Wikidata link the two names. 757 entries remain.
   - The facts were compared with 270 cited Melodigging pages by shared runs of words, and 61 close wordings were
     rewritten. The longest runs that remain are names, dates and lists.
   - `bun build/links.ts` checks the links and the quotes. It runs by hand, not on every build, because it loads other
     people's servers.
   - Not done from section 5: the ids of step 1. Milestone 6 records the second reader of step 6.
4. **Recipes with live values, and Concepts.** Dials on recipe lines, the filter curve, and the first concepts:
   about twelve, chosen from the struggles that the research ranks first (arrangement, kick and bass, loudness,
   swing, filters, delay, sidechain).

   As built:
   - Every value that the player reads has a slider, in 37 recipes beside the sentence that names it.
   - The concepts are swing, evenly spread hits, scales, arrangement in bars, build-up, filter, LFO, detune, delay, kick and
     bass, sidechain and loudness. Each fact holds the words of its source.
   - The TR-808 set joined as ten sounds, about 180 KB, behind a switch. It starts on where a genre or a pattern names
     the machine. The user has not judged either kind of drum by ear.
   - `build/links.ts` had never read the sources of `data/toolkit/`, because it did not load those files. It does now.
5. **History.** Year and place for all genres, prefilled and checked; scenes for the genres with the most links;
   people, labels and places with sources.

   As built:
   - `data/began.json` holds a year range, a place and a source for each genre whose sources give one: 577 with years, 516 with
     places. The words come from the genre's article where it has one, and from the origin text otherwise. The year that a
     script read is gone.
   - 31 of 1,393 dated lineage links still put a child before its parent. The sources disagree there, and the About screen
     says so.
   - `data/scenes.json` holds 22 scenes with 429 facts. Los Angeles, 2006 to 2014, was written and left out, because its sources
     cover one producer and one label.
6. **Depth at scale.** The Make and History fields of the remaining genres in batches, best-sourced first; more
   sounds; test takes once the user approves credits.

   As built:
   - 278 genres have events, people, labels, places or production facts from their own article. The other 479 have no article of
     their own among the saved sources.
   - The cited pages were searched for paragraphs that name one of those 479, and 298 had enough to read. 270 gained 957 facts,
     and 232 of them now have history or production facts. Sourced grooves went from 62 to 128 genres and sourced palettes from
     110 to 220. A second reader sampled 120 of the new facts: 115 held and 5 were corrected.
   - 247 genres still have no history. The pages already cited say too little about them, so they need new sources.
   - Eight sounds joined, 19 in all. The player gained frequency modulation and a moving filter for chords.
   - A script checked that each quote stands in its source.
   - The second reader of section 5, step 6, read 90 random facts of the 3,418 with a quote, beside the source and not
     blind to the claim. The source supported 83. The other 7 said more than the source and were corrected. The sample
     left out Bandcamp, YouTube and the Free Music Archive.
   - The user set the pass mark at 90%. The facts from genre histories passed with 48 of 50. The scene facts and the entry
     facts were then read in full, except the 9 whose source refuses scripts: 21 were reworded and 4 got a better source.

## 7. Risks

| Risk | What limits it |
|---|---|
| A derived value reads as a fact. The script-read year puts 131 children before their parents | The page names the rule beside the value; milestone 5 replaces the year with a sourced range |
| A parent style's measurement misleads for a subgenre | The page names the style and the count; the user approves the mapping rule (question 4) |
| A sketch sounds wrong: a bassline with its own tune over other chords | It is marked a template; a bass on one note follows the chords; the user hears the three deep genres in milestone 1 |
| Melodigging's terms forbid derivative works, and 287 entries cite it | Question 5. The entries hold facts in new words with a link, and a check for close paraphrase comes before more is built on them |
| The repository is public with the scraped prompts in it | Question 1 |
| Text adapted closely from Wikipedia would need credit and the same license | Workers write facts in new words; the link names the page |
| A page changes and a fact loses its words | The build check reports it |
| A research agent reports a page wrongly | A second fetch before a fact ships |
| The page grows past what one file serves well | Decision 14: split by section at 10 MB |
| The scope drifts toward a wiki or a DAW | The cut list of section 2 |
| A generator changes how it reads a prompt. No help page says that BPM or key in a style prompt has an effect | Test takes in milestone 6; the blend rule stays until a test says otherwise |

## 8. What the mock does not settle

- The sound of the sketch for most genres: only acid house, dubstep, riddim, brostep, acid techno and acid trance
  were played, and by a script, not judged by ear.
- The entry at full width uses one column. A second column for the numbers and the lineage is open.
- The map on a phone scrolls sideways. A list of the lineage may serve better there.
- The address holds the entry but not the lens.

## 9. Earlier decisions that this plan changes

| Earlier decision | Change | Why |
|---|---|---|
| First spec, 18: eight sections | Nine, in a new order | The wheel joins Genres; Concepts and Scenes need a home; the order follows how a track is built |
| Redesign mock: "Tempo and key show in each row" | Key leaves the row and stays in the entry | The key is a choice of the prompt, as 2 entries already say, and the row needs the room for groove and year |
| First spec, 22: facts or templates | Two more kinds: measured and derived | Datasets and build rules now supply values that are neither |
| First spec, 21: a section with fewer than two techniques adds the family's | Unchanged, and the sketch uses the same rule | |
| First spec, 14: a blend keeps the first tempo and key | Unchanged, and the sketch of the blend follows it | |
| ADR-0001: clips may be NC or ND because the page is private | Unchanged. The plan publishes nothing | See question 1 |

## 10. Settled at the review

The user answered on 2026-12-30:

1. The page stays private. The repository is public and holds the scraped prompts; the clips stay out of git.
2. Key and Family leave the genre row. Key stays in the entry, and the family stays as the bullet and the group list.
3. Substep is the third deep entry, beside acid house and dubstep.
4. A genre shows a measured number of another style only when its own entry names that style as a parent, or it is
   that style.
5. Entries that cite Melodigging keep their facts and links. The 42 that rest on it alone are read first against other
   sources, and the rest are checked for close paraphrase in milestone 2.
6. The names "Concepts" and "Scenes" stay.
7. The open TR-808 sample set waits for milestone 4, after the synthesized drums are heard in the sketches.
8. Credits for test takes are spent after milestone 2, on the deep genres first.
9. Genres and the wheel become one section, and nothing is labelled with the name of a music generator where that can
   be avoided.
10. Drum patterns and basslines go deeper, with variations of notes, steps and accents.

No other merge of duplicate genres is approved. If the match of step 1 in section 5 finds duplicates, the plan lists them
and asks first.
