# Mock: three bold directions for the guide

Request: audit the page, then come up with some really cool designs. The audit is `docs/research/2027-01-02-page-audit.md`.

`index.html` switches between the directions. Each is a working page with the 757 full entries, their real waveforms, beats and prompts.

1. **White label** (`label.html`): a genre is a pressed record. The page takes the colour of its family. The grooves are the real loudness
   of the clip, and a click on them moves the needle. The crate below holds one spine per genre, in order of tempo.
2. **Signal field** (`signal.html`): the library is one plot. Each line is the loudness of a genre's clip, in order of tempo. A genre
   with no clip shows the sixteen steps of its beat. Scroll moves through the field. Three colour blocks say family, groove and decade.
3. **Groove machine** (`machine.html`): a genre is a beat to play and edit. The sequence keeps running when the genre changes, and the
   tempo glides, so the change is a mix.

Keys in all three: arrows for the next genre, Space to play, `/` to search, `b` for the blend.

## Decisions

- They replace the look and keep the facts. Palenight stays in the live page until the user picks.
- One idea owns each page: the record, the plot, the machine. Each idea is also the way to move around.
- Every drawing is data. Nothing is an illustration.
- Search, prompt, blend and copy stay on the first screen of each at 1280 by 613.

Not in the mocks: the four lenses, sources, sketches, compare, the map and the other sections. The drums in 3 are simple synthetic
sounds, and not the page's own kit.

## Run it

`data.js` stays out of git. With the guide on port 4720, `playwright-cli run-code --filename=docs/mocks/directions/export.js` prints its
text as a JSON string. The clips play from `/clips/` of the host, so put the folder on the guide's shelf: `shelf put docs/mocks/directions`.
