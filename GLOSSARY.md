# EDM reference

A private, static page for making electronic music: what each genre is, how to build it, and where it came from.

## Genres

**Full entry**:
The complete treatment of an electronic genre. A field that the sources do not cover says so.

**Thin genre**:
An electronic genre that only one source names. It still gets a full entry, with more fields that say the sources are silent.
_Avoid_: unverified genre, thin entry

**Short entry**:
A genre with only a name, a prompt and sample songs, from a scraped list of 939. It exists to be found and mixed; the list hides it until the user shows it. A
name of that list that matches a full entry or its synonym gives the full entry a second prompt instead.
_Avoid_: wheel genre, blend genre

**Lens**:
One of the four parts of a full entry, one below the other on its page: Sound, Make, History, Relations.

**Evidence**:
The kind of support of a statement. _Sourced_: a source that was opened says it. _Measured_: counted from a named dataset.
_Derived_: computed from this reference by a named rule, such as the middle of the years in which a genre began. _Template_: written
for this reference. _Silent_: the opened sources do not say.

**Guess**:
A part of a full entry that no source backs, or that nobody has checked by ear: a template, a silent field, an unheard clip or
an untested prompt. The page marks it and asks for a better example.
_Avoid_: inferred value, placeholder

**Better example**:
What the user sends to replace a guess: a link, a file or a text, with its rights. `docs/better-examples.md` says what happens to it.

**Measured style**:
A style that a dataset has numbers for. A genre shows them when it is that style, or when its entry names the style as a parent.

**Compare screen**:
Two or three genres side by side: what they share is said once, and what differs is drawn on one scale.

**Began**:
The years and the place in which a genre started, as its source gives them. "Early 1990s" is 1990 to 1993, and "1990s" is 1990
to 1999. A list, a filter and the map use the middle of the range.

**Scene**:
A place and a period in which genres formed or changed. It has a timeline, people, labels, places and machines, and each fact
holds the words of its source.

**Map**:
Every full entry as a dot, by year and prompt tempo. A click draws the lineage of one genre.

## Techniques

**Technique**:
A reusable structure, chord progression, bassline, drum pattern or sound that genres link to. It carries prompt words, a recipe and an example.

**Recipe**:
The DAW instructions for a technique, in general synth terms with real values.

**Live value**:
A number of a recipe or of a player voice that a slider moves. The sentence, the filter curve and the sound follow it.
A reset sets it back.

**Drum samples**:
Ten recorded sounds of one Roland TR-808 that the player can use in place of its synthesized drums.
_Avoid_: kit (a kit row is a line of the toolkit)

**Concept**:
An idea of rhythm, harmony, form, synthesis or mixing that many genres share. It has one figure to try, facts that hold
the words of their source, and links to patterns.

**Pattern**:
The MIDI notes of a technique, playable on the page.

**Variation**:
The same pattern with other notes, steps, accents or lengths. It plays, exports and joins a sketch like the pattern.

**Sketch**:
One drum pattern, bassline and chord progression of a genre, or of the Prompt tab, played together in one tempo and key. It is
a template.

**Groove print**:
The first bar of a beat drawn as three lanes of 16 steps: hats, snare or clap, kick.

**Chord progression**:
A technique written in Roman numerals. The page names its chords in the chosen key and plays them there.

**Instrument**:
A drum machine, synth, sampler, effect or hand drum, with its background and how to get its sound. It has no notes of its own.

**Kind**:
The group of a technique or instrument inside its section, such as "Fills" or "Bass synths". A genre has a family instead.

**Toolkit**:
The techniques and instruments that a genre page offers.

## Examples

**Clip**:
A saved recording under a Creative Commons or public domain license, with its artist, license and source (ADR-0001), or
a generated sample of the genre (`made` in `data/clips.json`). The repo holds no audio.

**Reference track**:
A fully copyrighted track that defines a genre or technique. The page links to it and holds no copy.

**Tested prompt**:
A prompt with at least one generated take that was compared with the genre. Every other prompt is untested.

**Verdict**:
The user's judgment, by ear, that a clip or a prompt fits its genre or does not. The page exports verdicts as `data/review.json`.
