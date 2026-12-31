// A bass line written beat by beat, for triplets and faster groups. "|" ends a beat, and the number of words in a beat sets its grid:
// 3 is a triplet, 4 is sixteenths, 6 is sixteenth triplets and 8 is thirty-seconds. A slide reaches no further than its beat.
import { line, type Note } from "../../build/patterns.ts";

export const grid = (text: string, gap = 0.2): Note[] => text.split("|").map((beat) => beat.trim()).filter(Boolean)
  .flatMap((beat, i) => line(beat, { step: 4 / beat.split(/\s+/).length, gap }).map(([s, d, p, v]): Note => [i * 4 + s, d, p, v]));
