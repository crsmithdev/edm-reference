// Merges the source lists into data/inventory.json. Which names are genres, which are one genre and which are
// not electronic is judged by hand in data/inventory-rules.json.
const raw = (name: string) => Bun.file(`data/raw/${name}`);
const rules: {
  exclude: Record<string, string>; // name -> why it is not an electronic genre
  synonyms: Record<string, string[]>; // name -> other names of the same genre
  variants: Record<string, string>; // place or modifier name -> the genre it merges into
  include: string[]; // electronic genres that only MusicBrainz or Every Noise name
} = await Bun.file("data/inventory-rules.json").json();

export const norm = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&|\bn'|'n'/g, " and ")
    .replace(/\bdnb\b/g, "drum and bass")
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/ (music|genre)$/, "")
    .replace(/[^a-z0-9]+/g, "");

// Wikipedia and Wikidata copy one another, so they are one group.
type Seen = { source: string; group: string; as: string };
const canon = new Map<string, string>();
for (const [name, others] of Object.entries(rules.synonyms)) for (const other of others) canon.set(norm(other), norm(name));
for (const [variant, name] of Object.entries(rules.variants)) canon.set(norm(variant), canon.get(norm(name)) ?? norm(name));
const variants = new Set(Object.keys(rules.variants).map(norm));
const key = (name: string) => canon.get(norm(name)) ?? norm(name);

const found = new Map<string, Seen[]>();
const display = new Map<string, string>();
const electronic = new Set<string>(); // keys that a source or a hand rule classes as electronic
function see(name: string, source: string, group: string, classes: boolean) {
  const k = key(name);
  if (!k) return;
  const seen = found.get(k) ?? [];
  if (!seen.some((s) => s.source === source && s.as === name)) seen.push({ source, group, as: name });
  found.set(k, seen);
  if (!display.has(k) && norm(name) === k) display.set(k, name);
  if (classes) electronic.add(k);
}

// Wikipedia list: bullets until the end of the list, "[[target|label]]" or "{{ill|name|..}}"
const list: string = (await raw("wikipedia-list.json").json()).parse.wikitext;
for (const line of list.slice(0, list.indexOf("</onlyinclude>")).split("\n")) {
  const m = line.match(/^\*+\s*'*(?:\{\{ill\|([^|}]+)|\[\[(?:[^\]|]*\|)?([^\]]+)\]\])/);
  if (m) see((m[1] ?? m[2]).replaceAll("''", "").replaceAll("'", "’").replace(/^’+|’+$/g, ""), "wikipedia-list", "wikimedia", true);
}

type Binding = { g: { value: string }; l: { value: string; "xml:lang": string }; t?: { value: string } };
const wikidata: Binding[] = (await raw("wikidata.json").json()).results.bindings;
const genrePages = new Set(wikidata.flatMap((b) => (b.t ? [b.t.value] : [])));
for (const b of (await raw("wikidata-electronic.json").json()).results.bindings) see(b.l.value, "wikidata", "wikimedia", true);

// A category also holds albums, devices and people, so only pages that Wikidata calls a genre count.
const categories: Record<string, string[]> = await raw("wikipedia-categories.json").json();
for (const titles of Object.values(categories))
  for (const title of titles) if (genrePages.has(title)) see(title.replace(/ \([^)]*\)$/, ""), "wikipedia-category", "wikimedia", true);

for (const f of (await raw("ishkur.json").json()).features) see(f.properties.name, "ishkur", "ishkur", true);

const web: { id: string; url: string; title: string; names: string[] }[] = await Bun.file("data/web.json").json();
// A Wikipedia page that web.json lists joins the Wikipedia and Wikidata group.
for (const page of web) for (const name of page.names) see(name, page.id, page.id.startsWith("wp-") ? "wikimedia" : page.id, true);

for (const name of rules.include) electronic.add(key(name));

// MusicBrainz and Every Noise do not say what is electronic: they only confirm names.
for (const name of (await raw("musicbrainz.txt").text()).split("\n")) if (name) see(name, "musicbrainz", "musicbrainz", false);
const entities: Record<string, string> = { "&amp;": "&", "&#039;": "'", "&quot;": '"' };
const everynoise = [...(await raw("everynoise.html").text()).matchAll(/class="genre scanme"[^\n]*?>([^<>]+)<a class=navlink/g)]
  .map((m) => m[1].replace(/&[#a-z0-9]+;/g, (e) => entities[e] ?? e));
for (const name of everynoise) see(name, "everynoise", "everynoise", false);

// Wikidata alternative labels add synonyms: a label that is no other item's main name.
const items = new Map<string, { main: string[]; labels: Set<string> }>();
for (const b of wikidata) {
  const item = items.get(b.g.value) ?? { main: [], labels: new Set<string>() };
  if (b.l["xml:lang"] === "en" || b.l["xml:lang"] === "mul") item.labels.add(b.l.value);
  if (b.t) item.main = [b.t.value];
  items.set(b.g.value, item);
}

const wheel: { genre: string; prompt: string }[] = await Bun.file("genres.json").json();
const onWheel = new Map(wheel.map((w) => [key(w.genre), w.genre]));
const inPrompts = new Map<string, number>();
for (const w of wheel) for (const k of new Set(w.prompt.split(",").map((t) => key(t)))) inPrompts.set(k, (inPrompts.get(k) ?? 0) + 1);

const excluded = new Map(Object.entries(rules.exclude).map(([name, why]) => [key(name), why]));
const genres = [...electronic]
  .filter((k) => !excluded.has(k) && found.has(k))
  .map((k) => {
    const seen = found.get(k)!;
    // The name without "music" when a source writes it so, with a capital first letter.
    const main = display.get(k) ?? seen[0].as;
    const short = main.replace(/ music$/i, "");
    const plain = seen.some((x) => x.as.toLowerCase() === short.toLowerCase()) ? short : main;
    const name = /^\p{Ll}[\p{Ll} -]/u.test(plain) ? plain[0].toUpperCase() + plain.slice(1) : plain;
    const synonyms = new Set(seen.map((s) => s.as));
    for (const other of rules.synonyms[main] ?? []) synonyms.add(other);
    for (const item of items.values()) {
      if (!item.main.length || key(item.main[0]) !== k) continue;
      for (const label of item.labels) if (!found.has(key(label))) synonyms.add(label);
    }
    const lower = new Set<string>();
    return {
      name,
      synonyms: [...synonyms].filter((s) => !variants.has(norm(s)) && s.toLowerCase() !== name.toLowerCase() && !lower.has(s.toLowerCase()) && !!lower.add(s.toLowerCase())).sort(),
      sources: [...new Set(seen.map((s) => s.source))].sort(),
      // each merged name keeps the sources that list it
      variants: seen.filter((s) => variants.has(norm(s.as))).map((s) => [s.as, s.source]),
      status: new Set(seen.map((s) => s.group)).size > 1 ? "full" : "thin",
      wheel: onWheel.get(k) ?? null,
      inPrompts: inPrompts.get(k) ?? 0,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));

// Every name in the raw lists has a verdict: a genre, a variant of one, excluded with a reason, or not electronic
// (data/not-electronic.txt). A name a new download adds has none, and the run stops until it is judged.
const notElectronic = new Set((await Bun.file("data/not-electronic.txt").text()).split("\n").map(key));
const unjudged = [...found].filter(([k]) => !electronic.has(k) && !excluded.has(k) && !notElectronic.has(k)).map(([, s]) => s[0].as);
if (unjudged.length) throw new Error(`${unjudged.length} names to judge: ${unjudged.sort().join("; ")}`);

await Bun.write(
  "data/inventory.json",
  JSON.stringify({ pages: web.map(({ id, url, title }) => ({ id, url, title })), genres, excluded: rules.exclude }, null, 1) + "\n",
);

const count = (f: (g: (typeof genres)[number]) => boolean) => genres.filter(f).length;
console.log({
  total: genres.length,
  full: count((g) => g.status === "full"),
  thin: count((g) => g.status === "thin"),
  onWheel: count((g) => !!g.wheel),
  added: count((g) => !g.wheel),
});

