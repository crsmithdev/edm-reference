# EDM reference

Turn the approved mock (`mock/`) into a comprehensive EDM reference. Words are defined in `GLOSSARY.md`.

## Decisions

1. Electronic genres get full entries. Blend genres keep what they have, because the user blends with them.
2. Find every electronic genre that is not on the wheel. Each one gets a full entry, whatever its number of sources. Where the sources are too thin for a field, the entry says so and holds no guess. Synonyms and spelling variants merge into one searchable entry.
3. Techniques cover structures, basslines, drums (fills and rolls) and sounds. Each has prompt words, a recipe and an example.
4. Recipes use general synth terms with real values. The browser player uses the same values.
5. Each pattern shows its notes, has a play button (Web Audio) and downloads as a MIDI file. One data source feeds all three.
6. Clips are real recordings, saved locally with artist, license and source (ADR-0001). Where none is found, the entry says so.
7. Reference tracks are links. Use a timestamp only where a source gives one; otherwise link to the start and say so.
8. Every prompt is marked tested or untested.
9. Tabs: Genres, Structures, Basslines, Drums, Sounds. One search covers all. Genres and techniques link both ways. Techniques can go in the blend bar.
10. The page is static, with no server. The look, the blend rule and dark mode of the mock stay.

## Settled at the sample review

11. Techniques link to similar techniques, each link with its reason (same rhythm, same sound source, a harder or simpler variant). The links work both ways.
12. Example tracks, both clips and reference tracks, are the newest that fit the genre well. Fit comes before date. Each shows its year. At most one older track stays per genre, marked "Landmark" (field `origin`).
13. "Place + genre" names become synonyms unless a source describes a distinct sound. Every name in the raw lists gets judged.
14. A blend keeps only the first genre's tempo and key.
15. Electronic wheel genres that Suno coined keep Suno's prompt and get short sound notes, marked as coinages.
16. The mock's 12 sound notes and 18 lineages return to the page.
17. Hip-hop, R&B and rock styles get no full entry. Clips stay out of git. A clip whose license tags disagree is replaced.

## Milestone 1: sample, then stop

- The genre inventory: `data/inventory.json`, every electronic genre with its sources, synonyms, wheel match and full or thin status.
- Three full entries from different families, at least one of them an added genre.
- Five techniques: one structure, bassline, drum fill, roll and sound.
- The page, with working playback, MIDI download, search, links and blend for these entries.

A full entry holds: definition, origin, lineage, tempo range, groove, sound palette, structure by bars, Suno prompt, 3 to 5 reference tracks, linked techniques, a clip, and the sources of its facts.

The user reviews the sample before milestone 2.

## Milestone 2: the rest

Batch 1 is the changes in 11 to 17, the technique catalogue and 30 major genres; it measures the cost of an entry. Then a full entry for each of the other 777 genres, best-sourced first, and about 20 Suno test takes after the user approves the credit total.

## Sources

- Inventory: `data/raw/` (Wikidata, MusicBrainz, Every Noise), then Wikipedia and web search for recent and regional styles.
- Clips: Internet Archive netlabels first, then Wikimedia Commons and ccMixter. Free Music Archive forbids automated requests, so nothing fetches from it.
- Thin in the archive netlabels: frenchcore (22 releases) and UK garage (13). Release tags are not checked by ear.
