// Short ways to write notes, for data/toolkit/. A note is [start, length, MIDI pitch, velocity], in sixteenth notes.
export type Note = [number, number, number, number];

/** The same idea with other notes, steps or accents. `parts` holds only the parts that change; an empty part drops out. `bars` is given when the length changes. */
export type Variation = { name: string; sum: string; bars?: number; parts: Record<string, Note[]> };

const DRUM: Record<string, number> = { kick: 36, rim: 37, snare: 38, clap: 39, hat: 42, ohat: 46, crash: 49, ride: 51, shaker: 70, tom: 45, conga: 63, bell: 56 };

/** A drum lane from a step string: X is an accent, x a hit, o a ghost note, and any other character a rest. Spaces do not count. */
export function hits(steps: string, pitch: number | string = 36, { step = 1, length = 1, at = 0, swing = 0 } = {}): Note[] {
  const p = typeof pitch === "string" ? DRUM[pitch] : pitch;
  return [...steps.replace(/[ |]/g, "")].flatMap((c, i): Note[] => {
    const vel = { X: 122, x: 100, o: 48 }[c];
    return vel ? [[at + i * step + (i % 2 ? swing : 0), length * Math.min(step, 1), p, vel]] : [];
  });
}

const LETTER: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pitch = (name: string) => {
  const [, letter, sign, octave] = name.match(/^([A-G])([#b]?)(\d)$/)!;
  return LETTER[letter] + (sign === "#" ? 1 : sign === "b" ? -1 : 0) + 12 * (+octave + 1);
};

/** A melodic line, one word per step: a note name, "-" to hold it, "." to rest. "!" adds an accent, "~" slides into the next note, "?" is quiet. */
export function line(words: string, { step = 1, swing = 0, gap = 0 } = {}): Note[] {
  const out: Note[] = [];
  words.trim().split(/[\s|]+/).forEach((w, i) => {
    if (w === "-") out.at(-1)![1] += step;
    else if (w !== ".") out.push([i * step + (i % 2 ? swing : 0), step - gap, pitch(w.replace(/[!~?]/g, "")), w.includes("!") ? 118 : w.includes("?") ? 60 : 100]);
  });
  // a slide lasts a little past the start of the next note, which is how the player knows it
  const slides = words.trim().split(/[\s|]+/).filter((w) => w !== "-" && w !== ".").map((w) => w.includes("~"));
  slides.forEach((on, i) => { if (on && out[i + 1]) out[i][1] = out[i + 1][0] - out[i][0] + 0.25; });
  return out;
}

export const repeat = (notes: Note[], bars: number, length = 1): Note[] =>
  Array.from({ length: bars / length }, (_, i) => notes.map(([s, d, p, v]): Note => [s + i * length * 16, d, p, v])).flat();

const DEGREE = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] };
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];
const SHAPE: Record<string, number[]> = {
  "": [0, 4, 7], m: [0, 3, 7], "7": [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], "9": [0, 4, 7, 10, 14], m9: [0, 3, 7, 10, 14], maj9: [0, 4, 7, 11, 14],
  add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14], sus2: [0, 2, 7], sus4: [0, 5, 7], "7sus4": [0, 5, 7, 10], "5": [0, 7, 12], "°": [0, 3, 6], m11: [0, 3, 7, 10, 17],
};
export type Chord = [numeral: string, semitones: number, suffix: string, bars: number];

/** Roman numerals to chords and notes. In a minor key a plain VI, VII or III is the chord of the natural minor scale. "i7:2" lasts two bars. */
export function chords(key: number, mode: "major" | "minor", numerals: string, rhythm = "") {
  const list: Chord[] = numerals.split(" ").map((word) => {
    const [name, bars = "1"] = word.split(":");
    const [, sign, roman, rest] = name.match(/^(b|#)?(VII|VI|V|IV|III|II|I|vii|vi|v|iv|iii|ii|i)(.*)$/)!;
    const low = roman === roman.toLowerCase();
    const at = (sign ? DEGREE.major : DEGREE[mode])[ROMAN.indexOf(roman.toUpperCase())] + (sign === "b" ? -1 : sign === "#" ? 1 : 0);
    const suffix = low && rest !== "°" && rest !== "5" && !rest.includes("sus") ? "m" + rest : rest;
    if (!SHAPE[suffix]) throw new Error(`no shape for ${word}`);
    return [name.replace(/^b/, "♭").replace(/^#/, "♯"), (at + 12) % 12, suffix, +bars];
  });
  const chord: Note[] = [], bass: Note[] = [];
  let bar = 0, last = 64;
  for (const [, at, suffix, bars] of list) {
    const root = key + at;
    // the inversion whose middle is nearest to the chord before it
    const shape = SHAPE[suffix];
    let best: number[] = [], gap = 99;
    for (let turn = 0; turn < shape.length; turn++) {
      const start = 52 + ((((root + shape[turn]) % 12) - 4 + 12) % 12);
      const voices = shape.map((i) => start + ((((root + i - start) % 12) + 12) % 12)).sort((a, b) => a - b);
      const mid = voices.reduce((a, b) => a + b) / voices.length;
      if (Math.abs(mid - last) < gap) { gap = Math.abs(mid - last); best = voices; }
    }
    last = (best.reduce((a, b) => a + b) / best.length + 64) / 2;
    const low = 28 + ((((root - 4) % 12) + 12) % 12);
    if (rhythm) for (let b = 0; b < bars; b++) for (const [s, d] of hold(rhythm)) for (const p of best) chord.push([(bar + b) * 16 + s, d, p, 92]);
    else for (const p of best) chord.push([bar * 16, bars * 16, p, 84]);
    bass.push([bar * 16, bars * 16 - 0.5, low, 96]);
    bar += bars;
  }
  return { chord, bass, bars: bar, harmony: { key, mode, list } };
}
/** A rhythm string for chords: x starts one, "-" holds it. */
const hold = (s: string) => {
  const out: [number, number][] = [];
  [...s.replace(/ /g, "")].forEach((c, i) => { if (c === "x") out.push([i, 1]); else if (c === "-") out.at(-1)![1]++; });
  return out;
};

export const sources: Record<string, { title: string; url: string }> = {};
export const web = (id: string, title: string, url: string) => { sources[id] = { title, url }; return id; };
export const wp = (page: string, title = page) => web(`wiki-${page}`, `Wikipedia: ${title}`, `https://en.wikipedia.org/wiki/${encodeURIComponent(page.replaceAll(" ", "_"))}`);

// voices of the browser player
export const VOICE = {
  pad: { sound: "pad", cutoff: 1500, oscillators: 3, detune: 12 },
  strings: { sound: "pad", cutoff: 3200, oscillators: 3, detune: 16 },
  pumped: { sound: "pad", cutoff: 2800, oscillators: 5, detune: 18, duck: true },
  supersaw: { sound: "synth", cutoff: 6500, oscillators: 7, detune: 26, octaves: [0, 12] },
  piano: { sound: "synth", cutoff: 4800, wave: "triangle", octaves: [0, 12], pluck: 0.7 },
  rhodes: { sound: "synth", cutoff: 1900, wave: "triangle", octaves: [0], pluck: 1.4 },
  organ: { sound: "synth", cutoff: 2600, wave: "sine", octaves: [0, 12, 19], drive: 1.3 },
  stab: { sound: "synth", cutoff: 2600, oscillators: 2, detune: 9, pluck: 0.24 },
  dub: { sound: "synth", cutoff: 1100, oscillators: 2, detune: 10, pluck: 0.2, delay: 3, feedback: 0.5, resonance: 5 },
  power: { sound: "synth", cutoff: 2600, oscillators: 2, detune: 8, drive: 7 },
  square: { sound: "synth", cutoff: 5000, wave: "square", pluck: 0.4 },
  sub: { sound: "sub", mono: true, wave: "sine", cutoff: 400, glide: 0.06 },
  sub808: { sound: "sub", mono: true, wave: "sine", cutoff: 900, glide: 0.08, drive: 2.2 },
  saw: { sound: "saw", cutoff: 600, oscillators: 1, detune: 0, envmod: 1200, decay: 0.12 },
  round: { sound: "sub", mono: true, wave: "triangle", cutoff: 700, glide: 0.04 },
  grit: { sound: "saw", cutoff: 900, oscillators: 1, detune: 0, mono: true, resonance: 7, drive: 5 },
};
