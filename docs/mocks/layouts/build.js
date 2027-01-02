// Runs in the open guide and returns the page's data, its player and what it derives for each full entry. README.md has the command.
async page => {
  await page.goto("http://127.0.0.1:4720/");
  return page.evaluate(async () => {
    const src = await (await fetch("/")).text(), line = src.split("\n").find(l => l.startsWith("const D="));
    const from = src.indexOf("// The note data of a technique"), to = src.indexOf("/** Starts the technique at a bar."), end = src.indexOf("\n}\n", to) + 3;
    const more = Object.fromEntries(genres.map(x => [x.n, { bpm: x.bpm, k: x.k, range: x.range, when: span(x.full.began), where: x.full.began?.where?.[0] || "", from: x.parents, to: x.kids,
      tech: Object.fromEntries(["drums", "basslines", "chords"].map(t => { const o = offers(x, t)[0]; return [t, o && [o[0].id, o[1]]]; })) }]));
    return `${line}\n${src.slice(from, end)}\nconst MORE=${JSON.stringify(more)},FAMS=${JSON.stringify(Object.fromEntries(Object.entries(FAMS).map(([k, v]) => [k, v[1]])))};`;
  });
}
