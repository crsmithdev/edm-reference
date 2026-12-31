// Counts data/measured.json from three open datasets. Run: bun build/measure.ts. The downloads stay in data/raw/measure/.
// Raveform: Kim, Kim, Kim and Nam, TISMIR 2026, CC BY 4.0. GiantSteps tempo and MTG key: CC BY-SA 4.0.
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { $ } from "bun";

const DIR = "data/raw/measure", FEW = 15; // a style with fewer tracks than this gives no number
mkdirSync(DIR, { recursive: true });
// the archive is 480 MB, and one file of it is needed
if (!existsSync(`${DIR}/segments.json`)) {
  await $`curl -sfL -o ${DIR}/raveform.zip https://huggingface.co/datasets/taejunkim/raveform/resolve/main/raveform.zip`;
  await $`unzip -pq ${DIR}/raveform.zip raveform/structures/segments.json > ${DIR}/segments.json && rm ${DIR}/raveform.zip`;
}
for (const set of ["giantsteps-tempo-dataset", "giantsteps-mtg-key-dataset"])
  if (!existsSync(`${DIR}/${set}`)) await $`git clone -q --depth 1 https://github.com/GiantSteps/${set} ${DIR}/${set}`;

// a store's name for a style, where it is not the name or a synonym of an entry
const STORE: Record<string, string> = { "drum & bass": "Drum and bass", "psy-trance": "Psychedelic trance", "chill out": "Chill-out" };
const inventory = (await Bun.file("data/inventory.json").json()).genres;
const names = new Map<string, string>(inventory.flatMap((g: any) => [g.name, ...g.synonyms].map((n: string) => [n.toLowerCase(), g.name])));
// "Minimal" is minimal house and minimal techno in one, so it belongs to no entry
const nameOf = (store: string) => store === "Minimal" ? undefined : STORE[store.toLowerCase()] ?? names.get(store.toLowerCase()) ?? names.get(store.toLowerCase().replaceAll("-", " "));

/** [median, lower quartile, upper quartile], as whole numbers. */
const spread = (values: number[]) => {
  const v = [...values].sort((a, b) => a - b), n = v.length, mid = n % 2 ? v[n >> 1] : (v[n / 2 - 1] + v[n / 2]) / 2;
  return [mid, v[n >> 2], v[(3 * n) >> 2]].map(Math.round);
};
const styles: Record<string, any> = {}, unnamed = new Set<string>();
const put = (store: string, count: number, value: object) => {
  const name = nameOf(store);
  if (count < FEW) return;
  if (!name) return void unnamed.add(store);
  Object.assign((styles[name] ??= {}), value);
};

// sections in bars: seconds x BPM / 240. Neighbours with one label are one section.
const tracks: any[] = await Bun.file(`${DIR}/segments.json`).json();
for (const [store, list] of Map.groupBy(tracks, (t) => t.genre as string)) {
  const forms = list.map((t) => {
    const blocks: { name: string; from: number; to: number }[] = [];
    for (const s of t.sections) {
      if (s.name === "start" || s.name === "end") continue;
      if (blocks.at(-1)?.name === s.name) blocks.at(-1)!.to = s.end;
      else blocks.push({ name: s.name, from: s.start, to: s.end });
    }
    const bars = (seconds: number) => (seconds * t.average_bpm) / 240, size = (b: any) => bars(b.to - b.from);
    const drop = blocks.find((b) => b.name === "drop"), of = (name: string) => blocks.filter((b) => b.name === name).map(size);
    return {
      intro: blocks[0].name === "intro" ? [size(blocks[0])] : [], build: of("buildup"), dropAt: drop ? [bars(drop.from - blocks[0].from)] : [], drop: drop ? [size(drop)] : [],
      breakdown: of("breakdown"), outro: blocks.at(-1)!.name === "outro" ? [size(blocks.at(-1))] : [], track: [bars(blocks.at(-1)!.to - blocks[0].from)],
    };
  });
  const keys = Object.keys(forms[0]) as (keyof (typeof forms)[0])[];
  put(store, list.length, { form: { n: list.length, ...Object.fromEntries(keys.map((k) => [k, spread(forms.flatMap((f) => f[k]))])) }, tempo: { n: list.length, set: "raveform", bpm: spread(list.map((t) => t.average_bpm)) } });
}

// tempo, for the styles that Raveform does not hold: the second, crowdsourced annotation
const T = `${DIR}/giantsteps-tempo-dataset`, tempos: [string, number][] = [];
for (const file of readdirSync(`${T}/annotations/genre`)) {
  const tempo = Bun.file(`${T}/annotations_v2/tempo/${file.replace(".genre", ".bpm")}`);
  if ((await tempo.exists()) && +(await tempo.text()) > 0) tempos.push([(await Bun.file(`${T}/annotations/genre/${file}`).text()).trim(), +(await tempo.text())]);
}
for (const [store, list] of Map.groupBy(tempos, (t) => t[0])) if (!styles[nameOf(store)!]?.tempo) put(store, list.length, { tempo: { n: list.length, set: "giantsteps", bpm: spread(list.map((t) => t[1])) } });

// keys: only the labels that a person gave with the highest confidence, and only one key per track
const K = `${DIR}/giantsteps-mtg-key-dataset/annotations`, rows = async (file: string) => (await Bun.file(`${K}/${file}`).text()).trim().split(/\r?\n/).slice(1).map((l) => l.split("\t"));
const style = new Map((await rows("beatport_metadata.txt")).map((r) => [r[0], r[5].trim()]));
const keys = (await rows("annotations.txt")).filter((r) => r[2]?.trim() === "2" && /^[A-G]#? (major|minor)$/.test(r[1].trim()) && style.has(r[0]));
for (const [store, list] of Map.groupBy(keys, (r) => style.get(r[0])!)) put(store, list.length, { mode: { n: list.length, minor: Math.round((100 * list.filter((r) => /minor/.test(r[1])).length) / list.length) } });

await Bun.write("data/measured.json", JSON.stringify(styles, null, 1) + "\n");
console.log(`data/measured.json: ${Object.keys(styles).length} styles. No entry for: ${[...unnamed].join(", ")}`);
