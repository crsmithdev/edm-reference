// Downloads the source lists to data/raw/. A file that is already there is kept, so a stopped run resumes.
import { existsSync, mkdirSync } from "node:fs";

const RAW = "data/raw";
const AGENT = { "User-Agent": "genre-reference/0.1" };
const WIKI = "https://en.wikipedia.org/w/api.php?format=json&formatversion=2&action=";
const PAUSE = 2500; // ms between requests; Wikipedia answers 429 when requests come faster
mkdirSync(`${RAW}/categories`, { recursive: true });

async function get(url: string): Promise<string> {
  for (let wait = 15000; ; wait *= 2) {
    const res = await fetch(url, { headers: AGENT });
    if (res.ok) return res.text();
    if (res.status !== 429 && res.status !== 503) throw new Error(`${res.status} ${url.slice(0, 120)}`);
    await Bun.sleep(Math.max(wait, Number(res.headers.get("retry-after")) * 1000));
  }
}

async function keep(name: string, make: () => Promise<string>) {
  const file = `${RAW}/${name}`;
  if (!existsSync(file)) await Bun.write(file, await make());
  return Bun.file(file);
}

const sparql = (query: string) => get(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query)}`);

/** Every page of the two electronic genre categories and of their subcategories that name a style.
 *  Each category is kept on its own, because Wikipedia limits the rate and a run can stop. */
async function categories() {
  const wikidata = (await Bun.file(`${RAW}/wikidata.json`).json()).results.bindings;
  const genres = new Set<string>(wikidata.map((b: any) => b.t?.value.toLowerCase()));
  const found: Record<string, string[]> = {};
  const queue = ["Electronic music genres", "Electronic dance music genres"];
  for (const category of queue) {
    const url = `${WIKI}query&list=categorymembers&cmlimit=500&cmtitle=${encodeURIComponent(`Category:${category}`)}`;
    const kept = await keep(`categories/${category.replace(/\W+/g, "-")}.json`, async () => {
      await Bun.sleep(PAUSE);
      return get(url);
    });
    const members: { ns: number; title: string }[] = (await kept.json()).query.categorymembers;
    found[category] = members.filter((m) => m.ns === 0).map((m) => m.title);
    for (const { ns, title } of members) {
      const sub = title.slice("Category:".length);
      const style = sub.endsWith(" genres") || genres.has(sub.toLowerCase());
      if (ns === 14 && style && !queue.includes(sub)) queue.push(sub);
    }
  }
  return JSON.stringify(found);
}

const GENRES = "?g wdt:P31/wdt:P279* wd:Q188451.";
const LABELS = `{ ?g rdfs:label ?l } UNION { ?g skos:altLabel ?l } FILTER(lang(?l) IN ("en","es","pt","fr","de","it","mul"))`;
await Promise.all([
  keep("musicbrainz.txt", () => get("https://musicbrainz.org/ws/2/genre/all?fmt=txt")),
  keep("everynoise.html", () => get("https://everynoise.com/engenremap.html")),
  keep("ishkur.json", () => get("https://music.ishkur.com/genrebiglabels.json")),
  keep("wikidata.json", () =>
    sparql(`SELECT ?g ?l ?t WHERE { ${GENRES} ${LABELS}
      OPTIONAL { ?a schema:about ?g; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?t } }`)),
  // Q9778 is electronic music
  keep("wikidata-electronic.json", () => sparql(`SELECT DISTINCT ?g ?l WHERE { ?g wdt:P279+ wd:Q9778; rdfs:label ?l FILTER(lang(?l) = "en") }`)),
]);
await keep("wikipedia-list.json", () => get(`${WIKI}parse&prop=wikitext&page=List_of_electronic_music_genres`));
await keep("wikipedia-categories.json", categories);
