// Runs in the open guide and returns what the mocks need of each full entry, derived by the page's own rules. README.md has the command.
async page => {
  await page.goto("http://127.0.0.1:4720/");
  return page.evaluate(() => {
    const vel = (t, names) => { const v = Array(16).fill(0); for (const n of names) for (const [s, , , a] of t.parts[n] || []) if (s < 16) v[Math.floor(s)] = Math.max(v[Math.floor(s)], a); return v; };
    const G = genres.map(x => { const c = clips.get(x.clip); return {
      n: x.n, g: x.g, bpm: x.bpm, k: x.k, range: x.range, when: span(x.full.began), year: x.year, where: x.full.began?.where?.[0] || "", p: x.p,
      def: x.full.definition[0]?.[0] || "", from: x.parents.slice(0, 6), to: x.kids.slice(0, 8), feel: x.feel, beatName: x.beat?.name || "", lent: !!x.lent,
      beat: x.beat ? LANES.map(l => vel(x.beat, l)) : null, clip: c && { f: c.file, t: c.title, a: c.artist, lic: c.license, sec: D.peaks[c.id]?.[0] || 0, w: D.peaks[c.id]?.[1] || "" } }; });
    return "const G=" + JSON.stringify(G) + ",FAMS=" + JSON.stringify(Object.fromEntries(Object.entries(FAMS).map(([k, v]) => [k, v[1]]))) + ";";
  });
}
