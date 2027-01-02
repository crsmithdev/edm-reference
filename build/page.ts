// Writes the static reference to site/: index.html from the data, and the clips next to it. Run: bun build/page.ts
import { existsSync, mkdirSync } from "node:fs";
import { repeat, sources as toolkitSources, type Variation } from "./patterns.ts";
import chords from "../data/toolkit/chords.ts";
import basslines from "../data/toolkit/basslines.ts";
import drums from "../data/toolkit/drums.ts";
import bassVariations from "../data/toolkit/bass-variations.ts";
import drumVariations from "../data/toolkit/drum-variations.ts";
import structures from "../data/toolkit/structures.ts";
import instruments from "../data/toolkit/instruments.ts";
import sounds from "../data/toolkit/sounds.ts";
import concepts from "../data/toolkit/concepts.ts";
import { agrees, rangeOf, tempos } from "./derive.ts";

const json = (name: string) => Bun.file(name).json();
const text = (name: string) => Bun.file(name).text();

// Family names are ours, read from the wheel's colours.
const FAMILIES: Record<string, string> = {
  "#3ad7ff": "Other electronic", "#ff9a3c": "Rock", "#ff5fae": "Latin, African and Caribbean", "#ffd23f": "Hip-hop", "#60a5fa": "Pop",
  "#b18cff": "R&B, soul and gospel", "#9be15d": "Folk and country", "#e9cfa0": "Classical, score and world", "#ff4d3d": "Metal",
  "#8a90a6": "Traditional", "#2fe0c0": "Jazz",
};
const wheel: any[] = (await json("genres.json")).map((x: any) => ({
  n: x.genre, p: x.prompt, f: FAMILIES[x.color], u: x.samples.map((s: string) => s.split("/").pop()),
}));
const inventory = (await json("data/inventory.json")).genres;
const deep = await json("data/deep.json"); // events, people, labels, places and craft of the genres that an article covers
// when and where each genre began, with its source: {from, to, where, cite, words}
const began: Record<string, any> = await json("data/began.json");
// the tempo facts of these name one song, a neighbour or a later strain, and not the genre itself
const OTHER_TEMPO = ["Sophisti-pop", "Batidão romântico", "Hypnotic trance"];
// one year to sort and to place a genre by: the middle of the range
const middle = (b?: any) => (b?.from ? Math.floor((b.from + b.to) / 2) : 0);
const entries: any[] = (await json("data/entries.json")).map((e: any) => {
  const { synonyms, sources: lists } = inventory.find((g: any) => g.name === e.name);
  const given = tempos(e.tempo), bpm = +(e.prompt.match(/(\d+)\s*bpm/i)?.[1] ?? 0);
  if (bpm && !agrees(bpm, given) && !OTHER_TEMPO.includes(e.name)) throw new Error(`${e.name}: the prompt says ${bpm} BPM, the sources ${given.map((r) => r.join(" to ")).join(", ")}`);
  return { ...e, synonyms, lists, prompts: [], deep: deep.genres[e.name], range: rangeOf(bpm, given), began: began[e.name], year: middle(began[e.name]) };
});
const clips = await json("data/clips.json");
const mock = await json("data/mock.json");
// A wheel genre with the name or a synonym of a full entry gives that entry its prompt. The others are the short entries.
const byName = new Map<string, any>(entries.flatMap((e) => [e.name, ...e.synonyms].map((n: string) => [n.toLowerCase(), e])));
const [merged, short] = [wheel.filter((w) => byName.has(w.n.toLowerCase())), wheel.filter((w) => !byName.has(w.n.toLowerCase()))];
for (const w of merged) byName.get(w.n.toLowerCase()).prompts.push(w);

mkdirSync("site/clips", { recursive: true });
for (const clip of clips) {
  if (existsSync(`site/clips/${clip.file}`)) continue;
  if (clip.made) throw new Error(`site/clips/${clip.file} is missing. It was generated, so no page offers it: copy it from a backup or the shelf`);
  const res = await fetch(clip.download, { headers: { "User-Agent": "genre-reference/0.1" } });
  if (!res.ok) throw new Error(`${res.status} ${clip.download}`);
  await Bun.write(`site/clips/${clip.file}`, res);
}

// A technique has notes and plays. An instrument has a `demo` technique in place of notes.
const toolkit: any[] = [...chords, ...basslines, ...drums, ...sounds, ...structures, ...instruments];
const techniques: any[] = [...(await json("data/techniques.json")), ...toolkit];
// the page lists the kinds of a section in this order
const KINDS = ["Drop forms", "Song forms", "DJ tools and long grooves", "Open and slow forms", "Minor loops", "Major loops", "Seventh chords and jazz", "Modes, vamps and drones",
  "Rolling and galloping", "Pulse and drive", "Groove and movement", "Sub and 808", "Modulated and cut", "Made from the kick", "Club beats", "Broken and half-time beats", "Latin, African and Caribbean", "Sampled breaks", "Fills", "Rolls and builds",
  "Leads and stabs", "Chords and pads", "Basses", "Drum and mix effects", ...new Set(instruments.map((t) => t.kind))];
for (const t of techniques) if (!KINDS.includes(t.kind)) throw new Error(`${t.id}: no kind ${t.kind}`);
techniques.sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind));
const byId = new Map<string, any>(techniques.map((t) => [t.id, Object.assign(t, { similar: [] })]));
if (byId.size !== techniques.length) throw new Error("two techniques share an id");

// A variation leaves the build with all its parts: those it does not change are looped to its length.
for (const [id, list] of Object.entries<Variation[]>({ ...bassVariations, ...drumVariations })) {
  const t = byId.get(id);
  if (!t?.parts || t.sections) throw new Error(`no pattern ${id} to vary`);
  const seen = new Set([JSON.stringify(t.parts)]);
  t.variations = list.map(({ name, sum, bars = t.bars, parts }) => {
    const all = { ...Object.fromEntries(Object.entries<any>(t.parts).map(([n, notes]) => [n, repeat(notes, Math.ceil(bars / t.bars) * t.bars, t.bars).filter(([s]) => s < bars * 16)])), ...parts };
    const kept = Object.fromEntries(Object.entries(all).filter(([, notes]) => notes.length));
    for (const [n, notes] of Object.entries(kept)) {
      if (!t.voices[n]) throw new Error(`${id}, ${name}: no voice for ${n}`);
      for (const [start, length, pitch, vel] of notes) if (!(start >= 0 && start < bars * 16 && length > 0 && pitch > 11 && pitch < 109 && vel > 0 && vel < 128)) throw new Error(`${id}, ${name}, ${n}: bad note ${[start, length, pitch, vel]}`);
    }
    const print = JSON.stringify(kept);
    if (seen.has(print)) throw new Error(`${id}, ${name}: the same notes twice`);
    seen.add(print);
    return { name, sum, bars, parts: kept };
  });
  if (new Set(list.map((v) => v.name)).size !== list.length) throw new Error(`${id}: two variations share a name`);
}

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

// A scene lists the machines that its own text names.
const scenes: any[] = await json("data/scenes.json");
for (const s of scenes) s.gear = instruments.filter((t: any) => t.find?.test([s.summary, ...s.events.map((f: any) => f[1]), ...s.people.map((f: any) => f[1]), ...s.sound.map((f: any) => f[0])].join("\n"))).map((t: any) => t.id);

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
const sources = { ...(await json("data/sources.json")), ...deep.sources, ...toolkitSources };
for (const [name, g] of Object.entries<any>(deep.genres)) {
  if (!genre.has(name)) throw new Error(`data/deep.json: no genre ${name}`);
  for (const fact of Object.values<any>(g).flat()) if (!sources[fact.at(-2)]) throw new Error(`${name}: no source ${fact.at(-2)}`);
}
for (const e of entries) {
  e.techniques = [...new Set(e.techniques)];
  for (const id of e.techniques) if (!byId.has(id)) throw new Error(`${e.name}: no technique ${id}`);
}
const names = new Set([...entries.map((e: any) => e.name), ...short.map((w) => w.n)]);
for (const t of techniques) {
  if (t.parts && !t.similar.length) throw new Error(`${t.id} has no similar technique`);
  if (names.has(t.name)) throw new Error(`${t.id}: the name ${t.name} is taken`);
  names.add(t.name);
  for (const [fact, id] of [...t.facts, ...(t.heard ?? []).map((h: string[]) => [h[1], h[2]])]) if (id && !sources[id]) throw new Error(`${t.id}: no source ${id} for ${fact}`);
}
for (const c of concepts) {
  if (names.has(c.name)) throw new Error(`${c.id}: the name ${c.name} is taken`);
  names.add(c.name);
  for (const id of c.see) if (!byId.has(id)) throw new Error(`${c.id}: no technique ${id}`);
  if (c.knobs?.some((k) => k.length !== 3 || !k.every(Boolean))) throw new Error(`${c.id}: a step needs a control, a setting and an effect`);
  for (const [fact, id, words] of c.facts) if (!sources[id] || !words) throw new Error(`${c.id}: no source or no words for ${fact}`);
}
for (const name of Object.keys(began)) if (!genre.has(name) || began[name].cite.some((id: string) => !sources[id])) throw new Error(`data/began.json: ${name}`);
for (const s of scenes) {
  if (names.has(s.name)) throw new Error(`scene ${s.id}: the name ${s.name} is taken`);
  names.add(s.name);
  for (const g of s.genres) if (!genre.has(g)) throw new Error(`scene ${s.id}: no genre ${g}`);
  for (const fact of [...s.events, ...s.people, ...s.labels, ...s.places, ...s.sound]) if (!sources[fact.at(-2)] || !fact.at(-1)) throw new Error(`scene ${s.id}: no source for ${fact[0]}`);
}
for (const e of entries) if (e.clip && !clips.some((c: any) => c.id === e.clip)) throw new Error(`${e.name}: no clip ${e.clip}`);

// the numbers of the status line. A verdict comes from data/review.json, which the page exports.
const review: Record<string, string> = await json("data/review.json");
for (const id of Object.keys(review)) {
  const [kind, name] = [id.slice(0, id.indexOf(":")), id.slice(id.indexOf(":") + 1)];
  if (!(kind === "clip" ? clips.some((c: any) => c.id === name) : kind === "prompt" ? genre.has(name) : kind === "pattern" && byId.has(name.split("~")[0]))) throw new Error(`data/review.json: nothing is named ${id}`);
}
// what the user gave in place of a guess: "part:genre" to { link, rights, did }. No batch may write over such a part.
const examples: Record<string, any> = await json("data/examples.json");
for (const id of Object.keys(examples)) if (!/^(prompt|clip|tempo|groove|palette|origin|sketch|form):/.test(id) || !genre.has(id.slice(id.indexOf(":") + 1))) throw new Error(`data/examples.json: nothing is named ${id}`);
const measured = await json("data/measured.json"), loudness = await json("data/loudness.json");
for (const name of [...Object.keys(measured), ...Object.keys(loudness)]) if (!genre.has(name)) throw new Error(`measured: no genre ${name}`);
const FIELDS = ["definition", "origin", "tempo", "groove", "palette"];
const coverage = Object.fromEntries(FIELDS.map((field) => {
  const kinds = entries.map((e) => (e[field].some(([text, ids]: any) => ids.length && !/^no source/i.test(text)) ? "sourced" : e[field].some(([text]: any) => /no source/i.test(text)) ? "silent" : "template"));
  return [field, ["sourced", "template", "silent"].map((kind) => kinds.filter((k) => k === kind).length)];
}));
const known = (name: string) => byName.get(name.toLowerCase());
const links = entries.flatMap((e) => e.from.map((name: string) => [e, known(name)])), early = links.filter(([e, p]) => p?.year && e.year && p.began.from > e.began.to);
const quoted = [...entries.flatMap((e) => FIELDS.flatMap((f) => e[f])), ...Object.values<any>(deep.genres).flatMap((g) => Object.values<any>(g).flat())].filter((f: any) => typeof f.at(-1) === "string" && f.length > 2).length;
const status = { coverage, early: early.length, dated: links.filter(([e, p]) => p?.year && e.year).length, outside: links.filter(([, p]) => !p).length, links: links.length, sources: Object.keys(sources).length };
console.table(Object.fromEntries(Object.entries(coverage).map(([field, [sourced, template, silent]]) => [field, { sourced, template, silent }])));
console.log(`${early.length} of ${status.dated} dated lineage links put the child before its parent. ${status.outside} of ${links.length} parents have no entry. ${quoted} facts hold their supporting words.`);

const data = { concepts, scenes, kit: await json("data/kit-808.json"), measured, loudness, review, examples, status, short, entries, clips, mock, soundNotes: await json("data/sound-notes.json"), techniques, sources, peaks: await json("data/peaks.json") };
const parts: Record<string, string> = {
  "/*DATA*/": JSON.stringify(data).replaceAll("</", "<\\/"),
  "/*PLAYER*/": await text("build/player.js"),
  "/*SCREENS*/": await text("build/screens.js"),
  "/*PROMPT*/": await text("build/prompt.js"),
  "/*BETTER*/": await text("build/better.js"),
  "/*FIGURES*/": await text("build/figures.js"),
  "/*APP*/": await text("build/app.js"),
  "/*FONT*/": Buffer.from(await Bun.file("build/familjen.woff2").arrayBuffer()).toString("base64"),
};
const page = (await text("build/page.html")).replace(/\/\*(?:DATA|PLAYER|SCREENS|PROMPT|BETTER|FIGURES|APP|FONT)\*\//g, (slot) => parts[slot]);
await Bun.write("site/index.html", page);
console.log(`site/index.html: ${page.length} characters`);
