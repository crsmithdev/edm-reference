// Writes the static reference to site/: index.html from the data, and the clips next to it. Run: bun build/page.ts
import { existsSync, mkdirSync } from "node:fs";
import { sources as toolkitSources } from "./patterns.ts";
import chords from "../data/toolkit/chords.ts";
import basslines from "../data/toolkit/basslines.ts";
import drums from "../data/toolkit/drums.ts";
import structures from "../data/toolkit/structures.ts";
import instruments from "../data/toolkit/instruments.ts";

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

// A technique has notes and plays. An instrument has a `demo` technique in place of notes.
const toolkit: any[] = [...chords, ...basslines, ...drums, ...structures, ...instruments];
const techniques: any[] = [...(await json("data/techniques.json")), ...toolkit];
// the page lists the kinds of a section in this order
const KINDS = ["Drop forms", "Song forms", "DJ tools and long grooves", "Open and slow forms", "Minor loops", "Major loops", "Seventh chords and jazz", "Modes, vamps and drones",
  "Pulse and drive", "Groove and movement", "Sub and 808", "Modulated and cut", "Made from the kick", "Club beats", "Broken and half-time beats", "Latin, African and Caribbean", "Sampled breaks", "Fills", "Rolls and builds",
  "Leads and stabs", "Chords and pads", "Basses", "Drum and mix effects", ...new Set(instruments.map((t) => t.kind))];
for (const t of techniques) if (!KINDS.includes(t.kind)) throw new Error(`${t.id}: no kind ${t.kind}`);
techniques.sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind));
const byId = new Map<string, any>(techniques.map((t) => [t.id, Object.assign(t, { similar: [] })]));
if (byId.size !== techniques.length) throw new Error("two techniques share an id");

// A link of links.json is written once and its reason holds on both sides. A toolkit item gives its own reasons, so a return link without one stays bare.
const link = (a: string, b: string, reason: string) => {
  const from = byId.get(a);
  if (!from || !byId.has(b) || a === b) throw new Error(`bad link ${a} ${b}`);
  if (from.similar.some(([id]: string[]) => id === b)) throw new Error(`link ${a} ${b} twice`);
  from.similar.push([b, reason]);
};
for (const [a, b, reason] of await json("data/links.json")) link(a, b, reason), link(b, a, reason);
for (const t of toolkit) for (const [id, reason] of t.like ?? []) link(t.id, id, reason);
for (const t of techniques) for (const [id] of t.similar) if (!byId.get(id).similar.some(([back]: string[]) => back === t.id)) link(id, t.id, "");

// A genre lists the techniques it names, those that name it, and each instrument that its own text mentions.
const genre = new Map<string, any>(entries.map((e: any) => [e.name, e]));
for (const t of toolkit) {
  for (const name of t.genres) {
    if (!genre.has(name)) throw new Error(`${t.id}: no genre ${name}`);
    genre.get(name).techniques.push(t.id);
  }
  if (t.find) for (const e of entries) {
    const own = [e.prompt, ...[e.definition, e.origin, e.groove, e.palette].flat().map((fact: any) => fact[0])].join("\n");
    if (t.find.test(own)) e.techniques.push(t.id);
  }
  if (t.demo && !byId.has(t.demo)) throw new Error(`${t.id}: no demo ${t.demo}`);
  delete t.genres, delete t.find, delete t.like;
}
const sources = { ...(await json("data/sources.json")), ...toolkitSources };
for (const e of entries) {
  e.techniques = [...new Set(e.techniques)];
  for (const id of e.techniques) if (!byId.has(id)) throw new Error(`${e.name}: no technique ${id}`);
}
const names = new Set([...entries.map((e: any) => e.name), ...wheel.map((w: any) => w.n)]);
for (const t of techniques) {
  if (t.parts && !t.similar.length) throw new Error(`${t.id} has no similar technique`);
  if (names.has(t.name)) throw new Error(`${t.id}: the name ${t.name} is taken`);
  names.add(t.name);
  for (const [fact, id] of [...t.facts, ...(t.heard ?? []).map((h: string[]) => [h[1], h[2]])]) if (id && !sources[id]) throw new Error(`${t.id}: no source ${id} for ${fact}`);
}
for (const e of entries) if (e.clip && !clips.some((c: any) => c.id === e.clip)) throw new Error(`${e.name}: no clip ${e.clip}`);

const data = { wheel, entries, clips, mock, soundNotes: await json("data/sound-notes.json"), techniques, sources, peaks: await json("data/peaks.json") };
const parts: Record<string, string> = {
  "/*DATA*/": JSON.stringify(data).replaceAll("</", "<\\/"),
  "/*PLAYER*/": await text("build/player.js"),
  "/*APP*/": await text("build/app.js"),
  "/*FONT*/": Buffer.from(await Bun.file("build/overpass.woff2").arrayBuffer()).toString("base64"),
};
const page = (await text("build/page.html")).replace(/\/\*(?:DATA|PLAYER|APP|FONT)\*\//g, (slot) => parts[slot]);
await Bun.write("site/index.html", page);
console.log(`site/index.html: ${page.length} characters`);
