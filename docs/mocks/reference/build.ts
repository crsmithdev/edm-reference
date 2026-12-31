// Writes data.js and copies the font for the mocks. Run from the repo root: bun docs/mocks/reference/build.ts
const page = await Bun.file("site/index.html").text();
const data = page.split("\n").find((l) => l.startsWith("const D="))!;
// which of the source lists name each genre; the built page does not carry this yet
const named = Object.fromEntries((await Bun.file("data/inventory.json").json()).genres.map((g: any) => [g.name, g.sources]));
// The sketch mutes a layer while it plays. The player has no such switch yet, so the mock adds one line to its copy.
const player = (await Bun.file("build/player.js").text()).replace("const v = tech.voices[e.name];", "if (tech.muted?.has(e.name)) { i++; continue; }\n      const v = tech.voices[e.name];");
if (!player.includes("tech.muted")) throw new Error("build/player.js changed: the mute line found no place");
await Bun.write(`${import.meta.dir}/data.js`, `${data}\nD.named=${JSON.stringify(named)};\n${player}`);
await Bun.write(`${import.meta.dir}/overpass.woff2`, Bun.file("build/overpass.woff2"));
console.log(`data.js: ${data.length + player.length} characters`);
