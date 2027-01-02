// Serves site/ on 127.0.0.1, by itself. Where ~/aleph-tools exists, the shelf wraps the page: its notes, and a send that wakes
// `shelf wait guide`. Run: bun serve.ts
import { existsSync, mkdirSync, symlinkSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, sep } from "node:path";

const port = Number(process.env.PORT ?? 4720);
const site = join(import.meta.dir, "site"), tools = join(homedir(), "aleph-tools/shelf.ts");
const none = () => new Response("not found", { status: 404 });

function plain(req: Request) {
  const { pathname } = new URL(req.url), path = join(site, pathname === "/" ? "index.html" : decodeURIComponent(pathname));
  return req.method === "GET" && path.startsWith(site + sep) && existsSync(path) ? new Response(Bun.file(path)) : none();
}

/** The shelf's handler, with the guide as the item `guide` of this project's own store. */
async function wrapped() {
  // The shelf reads its store's place when it loads. `shelf wait`, run in this repository, looks in the same place.
  process.env.SHELF_DIR ??= join(import.meta.dir, ".margin/shelf");
  const { announce, dir, shelf } = await import(tools);
  const item = join(dir, "guide");
  if (!existsSync(item)) {
    mkdirSync(item, { recursive: true });
    symlinkSync(site, join(item, "files"));
    writeFileSync(join(item, "meta.json"), JSON.stringify({ id: "guide", title: "EDM reference", kind: "report", source: site, at: new Date().toISOString() }));
  }
  await announce(`http://127.0.0.1:${port}`);
  return async (req: Request) => {
    const url = new URL(req.url), origin = req.headers.get("origin");
    // A note becomes an agent's input, so no other site may post one through the user's browser.
    if (req.method !== "GET" && (!origin || new URL(origin).host !== req.headers.get("host"))) return new Response("forbidden", { status: 403 });
    if (!url.pathname.startsWith("/shelf/")) url.pathname = `/shelf/i/guide${url.pathname}`;
    return (await shelf(new Request(url, req))) ?? none();
  };
}

const shelved = existsSync(tools);
Bun.serve({ hostname: "127.0.0.1", port, idleTimeout: 120, fetch: shelved ? await wrapped() : plain });
console.log(`http://127.0.0.1:${port}/ ${shelved ? "with" : "without"} the shelf`);
