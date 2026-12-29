# Mock: genre reference

Request: a searchable, styled reference for Suno's genre wheel that also interleaves genre prompts.

- **Colour only means "in the blend".** Each added genre gets one colour; its row, its strand and its prompt items share it, so the interleave is visible.
- **The blend sits at the top** (at the bottom on phones) because the composite prompt is what leaves the page.
- **One rule:** split prompts on commas, take one item from each genre in turn, skip repeats.
- **Sourced and interpreted text have separate headings.** Lineage comes from Wikipedia; sound notes are Claude's.
- **Status is one of** Real genre, Suno coinage, Unverified, Not checked yet.
- Real: all 939 names, prompts and samples, and the lineage of 18 genres. Written in full: 12 wheel entries. Family names are ours, read from the wheel's colours.

`python3 build.py` fills `template.html` and writes `index.html`.
- **Light and dark:** follows the system setting until the user picks one with the button in the blend bar. Blend colours stay the same in both, always with dark text.
