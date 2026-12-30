// Writes data.js for the three mocks from the built page and data/peaks.json. Run: bun docs/mocks/redesign/build.ts
const page = await Bun.file("site/index.html").text();
const line = page.split("\n").find((l) => l.startsWith("const D="))!;
const peaks = await Bun.file("data/peaks.json").text();
await Bun.write(`${import.meta.dir}/data.js`, `${line}\nD.peaks=${peaks};\n${await Bun.file("build/player.js").text()}`);
