// Asks each source whether it still answers, and whether its page still holds the words that support a fact.
// Slow, and it loads other people's servers: run it by hand, before a release. Run: bun build/links.ts
// It writes data/link-check.json: the sources that do not answer, those that refuse a script, and the words that are gone.
import { sources as toolkitSources } from "./patterns.ts";
import sounds from "../data/toolkit/sounds.ts";
import concepts from "../data/toolkit/concepts.ts";
// each toolkit file adds its sources when it loads
for (const file of ["chords", "basslines", "drums", "structures", "instruments"]) await import(`../data/toolkit/${file}.ts`);

const json = (name: string) => Bun.file(name).json();
const deep = await json("data/deep.json"), entries = await json("data/entries.json");
const sources: Record<string, { url: string }> = { ...(await json("data/sources.json")), ...deep.sources, ...toolkitSources };
const words = new Map<string, Set<string>>();
const quote = (source: string, text?: string) => text && (words.get(source) ?? words.set(source, new Set()).get(source)!).add(text);
for (const e of entries) for (const field of ["definition", "origin", "tempo", "groove", "palette"]) for (const [, ids, text] of e[field]) quote(ids[0], text);
for (const { cite, words } of Object.values<any>(await json("data/began.json"))) quote(cite[0], words);
for (const s of await json("data/scenes.json")) for (const fact of [...s.events, ...s.people, ...s.labels, ...s.places, ...s.sound]) quote(fact.at(-2), fact.at(-1));
for (const c of [...concepts, ...sounds]) for (const [, source, text] of c.facts) quote(source, text);
for (const g of Object.values<any>(deep.genres)) for (const fact of Object.values<any>(g).flat()) quote(fact.at(-2), fact.at(-1));

const plain = (html: string) => html.replace(/<(script|style)\b.*?<\/\1>/gs, " ").replace(/<[^>]+>/g, "").replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&(quot|amp|nbsp|rsquo|lsquo|ndash|mdash|ldquo|rdquo);/g, (_, n) => ({ quot: '"', amp: "&", nbsp: " ", ndash: "-", mdash: "-", ldquo: '"', rdquo: '"' })[n as string] ?? "'")
  .replace(/&([a-z])(acute|grave|circ|tilde|uml|cedil);/gi, (_, c, mark) => (c + { acute: "\u0301", grave: "\u0300", circ: "\u0302", tilde: "\u0303", uml: "\u0308", cedil: "\u0327" }[mark as string]).normalize("NFC")).replace(/\u00ad/g, "")
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/\[[\w ]{1,4}\]/g, "").replace(/\s+/g, " ").toLowerCase();
const report = { dead: [] as string[], refused: [] as string[], gone: [] as string[] };
async function check(id: string, url: string) {
  // a removed video still has a page, but no embed data
  const video = /youtube\.com\/watch|youtu\.be/.test(url), quoted = [...(words.get(id) ?? [])];
  try {
    const res = await fetch(video ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}` : url, { headers: { "User-Agent": "genre-reference/0.1" }, signal: AbortSignal.timeout(20_000) });
    if (res.status === 404 || res.status === 410 || (video && res.status === 400)) return void report.dead.push(id);
    if (!res.ok) return void report.refused.push(`${id} ${res.status}`);
    if (quoted.length && !video && !/pdf/.test(res.headers.get("content-type") ?? "")) {
      const page = plain(await res.text());
      for (const text of quoted) if (!page.includes(plain(text).trim())) report.gone.push(`${id}: ${text}`);
    } else await res.body?.cancel();
  } catch (e: any) { report.refused.push(`${id} ${e.name}`); }
}
// one request at a time to a site and its subdomains, with a pause; many sites at once. The Free Music Archive asks scripts to stay away.
const hosts = Map.groupBy(Object.entries(sources).filter(([, s]) => !/freemusicarchive\.org/.test(s.url)), ([, s]) => new URL(s.url).host.split(".").slice(-2).join("."));
const queue = [...hosts.values()].sort((a, b) => b.length - a.length);
await Promise.all(Array.from({ length: 24 }, async () => {
  for (let list; (list = queue.shift()); ) for (const [id, { url }] of list) { await check(id, url); await Bun.sleep(300); }
}));
for (const list of Object.values(report)) list.sort();
await Bun.write("data/link-check.json", JSON.stringify(report, null, 1) + "\n");
console.log(`${Object.keys(sources).length} sources: ${report.dead.length} dead, ${report.refused.length} refused a script, ${report.gone.length} quotes gone`);
