// What a script reads out of the facts: the year and the tempo of a genre. Nobody has checked these values.
export type Fact = [text: string, sources: string[], words?: string];

const DECADE: Record<string, number> = { early: 1, mid: 5, middle: 5, late: 8 };
/** The first year that a text names. A decade gives a year inside it, by "early", "mid" or "late". 0 for none. */
export function yearOf(text: string) {
  const m = text.match(/\b(early|mid|middle|late)?[- ]?(?:to[- ](?:early|mid|late)[- ])?(1[89]\d\d|20[0-2]\d)(s)?\b/i);
  return m ? +m[2] + (m[3] ? (DECADE[(m[1] ?? "").toLowerCase()] ?? 3) : 0) : 0;
}

/** Each tempo that a sourced fact gives, as [lowest, highest]. "Above 150" and "up to 150" leave one end open. */
export function tempos(facts: Fact[]) {
  const found: [number, number][] = [];
  for (const [text, sources] of facts) {
    if (!sources.length || /^no source/i.test(text)) continue;
    // "128 to 135 BPM", "between 80 and 110", "about 140 BPM"; a year or a date is four digits and does not match
    const rest = text.replace(/(?<![\d.,])(\d{2,3})(?:\.\d+)?\s*(?:to|-|–|and)\s*(\d{2,3})(?![\d%,])(?!s\b)/g, (_, a, b) => (+a < +b && +a >= 40 && found.push([+a, +b]), " "));
    for (const m of rest.matchAll(/(above|over|upwards of|faster than|exceed|at least|from|up to|under|below|as fast as)?\s*(?:about |around |roughly )?(?<![\d.,])(\d{2,3})(?:\.\d+)?\s*BPM((?: and| or) (?:above|over|up|beyond|more|faster|higher)|\+)?/gi)) {
      const bpm = +m[2], up = m[3] || /above|over|upwards|than|exceed|least|from/i.test(m[1] ?? ""), down = /up to|under|below|as fast/i.test(m[1] ?? "");
      found.push([down ? 0 : bpm, up ? 999 : bpm]);
    }
  }
  return found;
}
/** Whether a prompt tempo agrees with a sourced one: inside it, or 3 BPM from a single value; also at half or double time. */
export const agrees = (bpm: number, all: [number, number][]) => !all.length || all.some(([lo, hi]) => [bpm, bpm / 2, bpm * 2].some((b) => b >= lo - (lo === hi ? 3 : 0) && b <= hi + (lo === hi ? 3 : 0)));
/** The range to show: a closed one that holds the prompt tempo, else the first closed one. */
export const rangeOf = (bpm: number, all: [number, number][]) => {
  const closed = all.filter(([lo, hi]) => lo && hi < 999 && lo < hi);
  return closed.find(([lo, hi]) => bpm >= lo && bpm <= hi) ?? closed[0];
};
