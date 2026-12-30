// Writes the static reference to site/: index.html from the data, and the clips next to it. Run: bun build/page.ts
import { existsSync, mkdirSync } from "node:fs";

const json = (name: string) => Bun.file(name).json();
const text = (name: string) => Bun.file(name).text();

// Family names are ours, read from the wheel's colours.
const FAMILIES: Record<string, string> = {
  "#3ad7ff": "Electronic", "#ff9a3c": "Rock", "#ff5fae": "Latin, African and Caribbean", "#ffd23f": "Hip-hop", "#60a5fa": "Pop",
  "#b18cff": "R&B, soul and gospel", "#9be15d": "Folk and country", "#e9cfa0": "Classical, score and world", "#ff4d3d": "Metal",
  "#8a90a6": "Traditional", "#2fe0c0": "Jazz",
};
const wheel = (await json("genres.json")).map((x: any) => ({
  n: x.genre, p: x.prompt, f: FAMILIES[x.color], u: x.samples.map((s: string) => s.split("/").pop()),
}));
const inventory = (await json("data/inventory.json")).genres;
const entries = (await json("data/entries.json")).map((e: any) => ({ ...e, synonyms: inventory.find((g: any) => g.name === e.name).synonyms }));
const clips = await json("data/clips.json");
const mock = await json("data/mock.json");
// The page finds each thing by its name, so a wheel genre that also has a full entry gets a name of its own.
for (const w of wheel.filter((w: any) => entries.some((e: any) => e.name === w.n))) {
  const name = `${w.n} (Suno wheel)`;
  mock.notes[name] = mock.notes[w.n];
  w.n = name;
}

mkdirSync("site/clips", { recursive: true });
for (const clip of clips) {
  if (existsSync(`site/clips/${clip.file}`)) continue;
  const res = await fetch(clip.download, { headers: { "User-Agent": "genre-reference/0.1" } });
  if (!res.ok) throw new Error(`${res.status} ${clip.download}`);
  await Bun.write(`site/clips/${clip.file}`, res);
}

// A link between similar techniques is written once and shown on both.
const techniques = await json("data/techniques.json");
const byId = new Map(techniques.map((t: any) => [t.id, Object.assign(t, { similar: [] as string[][] })]));
for (const [a, b, reason] of await json("data/links.json")) {
  const from: any = byId.get(a), to: any = byId.get(b);
  if (!from || !to || a === b || !reason) throw new Error(`bad link ${a} ${b}`);
  if (from.similar.some(([id]: string[]) => id === b)) throw new Error(`link ${a} ${b} twice`);
  from.similar.push([b, reason]);
  to.similar.push([a, reason]);
}
for (const t of techniques) {
  if (!t.similar.length) throw new Error(`${t.id} has no similar technique`);
  for (const [id] of t.similar) if (!(byId.get(id) as any).similar.some(([back]: string[]) => back === t.id)) throw new Error(`no return link from ${id} to ${t.id}`);
}
for (const e of entries) for (const id of e.techniques) if (!byId.has(id)) throw new Error(`${e.name}: no technique ${id}`);
for (const e of entries) if (e.clip && !clips.some((c: any) => c.id === e.clip)) throw new Error(`${e.name}: no clip ${e.clip}`);

const data = { wheel, entries, clips, mock, soundNotes: await json("data/sound-notes.json"), techniques, sources: await json("data/sources.json") };
const parts: Record<string, string> = {
  "/*DATA*/": JSON.stringify(data).replaceAll("</", "<\\/"),
  "/*PLAYER*/": await text("build/player.js"),
  "/*APP*/": await text("build/app.js"),
};
const page = (await text("build/page.html")).replace(/\/\*(?:DATA|PLAYER|APP)\*\//g, (slot) => parts[slot]);
await Bun.write("site/index.html", page);
console.log(`site/index.html: ${page.length} characters`);
