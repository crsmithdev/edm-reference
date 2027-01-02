# EDM reference

A reference of electronic genres for making music: what each one is, how to build it and where it came from, with patterns that
play in the browser and download as MIDI.

With [Bun](https://bun.sh), serve the built page at http://127.0.0.1:4720/ (`PORT` sets another port):

    bun serve.ts

After a change to `data/` or `build/`, build it again:

    bun build/page.ts

The repository holds no audio. A build downloads the free clips into `site/clips/`. It stops at a generated clip (`"made": true` in
`data/clips.json`), because no page offers that file.

`docs/better-examples.md` says how a better example gets from the page into the data, and how the shelf fits around the page.
