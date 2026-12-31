// Variations of the beats, fills and rolls, by the id of the pattern they change. Each is a template written for this reference.
// A part is a step string as in beat(), or notes. A string shorter than the variation loops. "-" holds the hit before it.
// A prefix sets the grid: "t:" eighth triplets (12 a bar), "s:" sixteenth triplets (24 a bar), "f:" thirty-seconds (32 a bar).
import { type Note, type Variation } from "../../build/patterns.ts";
import drums, { beat } from "./drums.ts";
import techniques from "../techniques.json";

const STEP: Record<string, number> = { "": 1, t: 4 / 3, s: 2 / 3, f: 0.5 };
const BARS = new Map<string, number>([...(techniques as any[]), ...drums].map((t) => [t.id, t.bars]));
type Parts = Record<string, string | Note[]>;
type Entry = [name: string, sum: string, parts: Parts, bars?: number];

/** The notes of one part over `bars` bars. Triplet and thirty-second grids do not swing, and nor does the kick. */
function lane(text: string, part: string, bars: number, swing: number): Note[] {
  if (!text) return [];
  const [, kind = "", body] = text.match(/^(?:([tsf]):)?(.*)$/)!;
  const step = STEP[kind], per = 16 / step, one = body.replace(/[ |]/g, "");
  if (one.length % per) throw new Error(`${part}: ${one.length} steps are not whole bars: ${text}`);
  const marks = one.repeat(Math.ceil((bars * per) / one.length)).slice(0, bars * per);
  const holds = marks.match(/[Xxo1-9]-*/g) ?? [];
  return beat(marks, part, { step, swing: kind || part === "kick" ? 0 : swing }).map(([s, d, p, v], i): Note => [s, holds[i].length > 1 ? holds[i].length * step : d, p, v]);
}

const set = (id: string, swing: number, list: Entry[]): Record<string, Variation[]> => ({
  [id]: list.map(([name, sum, parts, given]) => {
    const texts = Object.values(parts).filter((p) => typeof p === "string");
    const longest = texts.map((t) => Math.ceil(t.replace(/^[tsf]:|[ |]/g, "").length / (16 / STEP[t[1] === ":" ? t[0] : ""])));
    const bars = given ?? Math.max(BARS.get(id)!, ...longest);
    return { name, sum, bars, parts: Object.fromEntries(Object.entries(parts).map(([n, p]) => [n, typeof p === "string" ? lane(p, n, bars, swing) : p])) };
  }),
});

// one bar of the usual parts
const FOUR = "X...X...X...X...", BACK = "....X.......X...", OFF = "..x...x...x...x.", EIGHTHS = "x.x.x.x.x.x.x.x.", SIXTEENTHS = "xxxxxxxxxxxxxxxx", REST = "................";
/** Bars of a step string, joined. */
const bars = (...list: string[]) => list.join(" ");
const times = (bar: string, n: number) => Array(n).fill(bar).join(" ");
/** `n` bars of `bar`, then the turnaround bar. */
const turn = (bar: string, last: string, n = 3) => bars(times(bar, n), last);
/** Long kicks for the tuned hard kick, which takes its tail from the length of the note. */
const stomp = (list: [number, number, number?][], pitch = 36): Note[] => list.map(([s, d, v = 122]) => [s, d, pitch, v]);

export default {
  // ---- house
  ...set("four-on-floor", 0, [
    ["Sixteenth hats", "Closed hats on every sixteenth, with the accent on the offbeat, make the groove run.", { hat: "o3X3o3X3o3X3o3X3" }],
    ["Shuffled hats", "The last sixteenth of each beat comes late and quiet, so the groove skips like early house.", { hat: "s:..x..5..x..5..x..5..x..5", ohat: "..7...7...7...7." }],
    ["Pickup clap", "A quiet clap one sixteenth before beat one pulls every other bar into the next.", { clap: bars("....X.......X...", "....X.......X..4") }],
    ["No clap, rim groove", "A rim in 3+3+2 replaces the clap and leaves room for a voice in a verse.", { clap: "", rim: "...x..x....x..x." }],
    ["Kick skip", "An extra quiet kick before beat three of every second bar adds a limp without losing the floor.", { kick: bars(FOUR, "X...X..4X...X...") }],
    ["Open hat lift", "Open hats double up at the end of the second bar and announce the loop point.", { ohat: bars(OFF, "..x...x...x.X.X.") }],
    ["Eight bars with a turnaround", "The loop gains a ride halfway and drops the kick for the last beat.", { kick: turn(times(FOUR, 1), "X...X...X.......", 7), ride: bars(times(REST, 4), times(EIGHTHS, 4)), clap: turn(BACK, "....X.......X.XX", 7) }],
    ["Ghost kick bounce", "Very quiet kicks on the last sixteenth of beats two and four give the low end a bounce.", { kick: "X...X..oX...X..o" }],
  ]),
  ...set("chicago-jack", 0.16, [
    ["Clap on every beat", "Claps double the kick, the bluntest form of the jack.", { clap: "x...X...x...X..." }],
    ["Sixteenth kick stutter", "Two quick kicks at the end of bar two sound like a finger on the machine.", { kick: bars(FOUR, "X...X...X...X.XX") }],
    ["Snare jack", "A snare joins the extra claps and answers in bar two.", { snare: bars("..........5.....", ".......5..5..5..") }],
    ["Rim only", "The claps leave and a rim line carries the jack, for an intro.", { clap: "", rim: "x..x..x...x..x.." }],
  ]),
  ...set("deep-house-beat", 0.16, [
    ["Sparse verse", "The shaker drops to the offbeats and leaves the chords alone.", { shaker: "..6...6...6...6.", perc: "" }],
    ["Ghost kick", "A soft kick before beat one rocks the bar without a fill.", { kick: bars(FOUR, "X...X...X...X..4") }],
    ["Hand drum conversation", "A two-bar conga line talks across the backbeat.", { perc: bars("...4..5....4.6..", "..5....4...5..64") }],
  ]),
  ...set("tech-house-beat", 0.12, [
    ["Rolling percussion", "The percussion runs in threes across the four and never lands twice in the same place.", { perc: bars("x..5..x..5..x..5", "..5..x..5..x..x.") }],
    ["Snare pickup", "A snare creeps in before each second clap.", { snare: bars("...........4....", "..........45...."), }],
    ["Kick drop-out bar", "Bar four loses its kick while the percussion goes on, the usual tech house tease.", { kick: turn(FOUR, "X..............."), perc: turn("...x..x...x.....", "x.xx.xx.xx.xx.xx") }],
    ["Offbeat only", "Closed hats leave and the open hats do all the work, which makes the drop feel bigger.", { hat: "", rim: "" }],
  ]),
  ...set("jackin-house-beat", 0.3, [
    ["Clap on the floor", "A second clap layer on every beat hardens the pulse.", { clap: "4...X...4...X..." }],
    ["Busy jack", "The dry claps fill more of the gaps, for a peak section.", { rim: bars(".x..x..x.x...x..", "...x..xx.x..x.xx") }],
    ["Kick turnaround", "Extra kicks in bar four trip the floor before the repeat.", { kick: turn(FOUR, "X...X..xX..xX.X.") }],
  ]),
  ...set("french-house-beat", 0.22, [
    ["Filtered intro", "Only kick and hats, ready for a low-pass sweep.", { snare: "", clap: "", shaker: "" }],
    ["Disco ghost snares", "Quiet snares between the backbeats make the loop sound sampled.", { snare: bars("....x..o.o..x..o", "....x..o.o..x.o.") }],
    ["Stop for the sample", "The kit cuts out for the last half bar of four so the loop can speak.", { kick: turn(FOUR, "X...X..........."), hat: turn("8485848584858485", "84858485........"), ohat: turn(OFF, "..x...x........."), snare: turn(BACK, "....X......."+"X.X.") }],
  ]),
  ...set("garage-house-beat", 0.28, [
    ["Ride chorus", "A ride joins on the eighths and lifts the chorus.", { ride: "7.5.7.5.7.5.7.5." }],
    ["Skipping kick", "A late extra kick before beat three leans toward London garage.", { kick: bars(FOUR, "X...X..6X...X...") }],
    ["Gospel claps", "Claps answer themselves at the end of each second bar.", { clap: bars(BACK, "....x..6....x.66") }],
  ]),
  ...set("disco-beat", 0, [
    ["Pea-soup sixteenths", "Sixteenths pass from closed to open on the offbeat, the drummer's classic disco hat.", { hat: "x6.xx6.xx6.xx6.x", ohat: "..X...X...X...X." }],
    ["Kick push", "A quiet extra kick before beat three pushes the bass forward.", { kick: bars(FOUR, "X...X..5X...X...") }],
    ["Cowbell chorus", "A cowbell on the quarters marks the chorus.", { cowbell: "X...x...X...x..." }],
    ["Tom turnaround", "Two beats of toms end the four bars.", { tom: turn(REST, "........xx+.X.X.", 3), hat: turn("xx.xxx.xxx.xxx.x", "xx.xxx.x........") }],
    ["Breakdown, congas up", "Kick and snare leave and the hands carry the time.", { kick: "", snare: "", perc: "x.xx.x.xx.x.xxx." }],
  ]),
  ...set("latin-tech-beat", 0.08, [
    ["3-2 clave", "The clave turns round, so the busy half comes first.", { rim: bars("x.....x.....x...", "....x...x.......") }],
    ["Conga break", "The kick stops for a bar and the congas play through.", { kick: bars(FOUR, "X..............."), clap: bars(BACK, REST) }],
    ["Cowbell tumbao", "A syncopated bell replaces the plain quarters.", { cowbell: bars("x..x..x.x..x..x.", "x..x..x.x.x.x.x.") }],
  ]),
  ...set("speed-garage-beat", 0.37, [
    ["Sparse rims", "One rim answer each half bar leaves room for a warped bass.", { rim: "....x....o..x..." }],
    ["Skip kick", "A quiet late kick before beat three of bar two adds the garage stumble.", { kick: bars(FOUR, "X...X..5X...X...") }],
    ["Shuffle hats forward", "Every off sixteenth is filled and ghosted, so the swing is loud.", { hat: "x3X4x3X4x3X4x3X4" }],
    ["Snare on the backbeat", "A real snare under the rims turns it toward bassline.", { snare: BACK }],
    ["Four-bar with stutter", "A snare stutter closes the fourth bar.", { rim: turn("....x..o.o..x...", "....x..o.o..xxxx"), kick: turn(FOUR, "X...X...X...X...") }, 4],
  ]),
  ...set("schaffel-beat", 0, [
    ["Every triplet", "The hat plays all twelve steps with the middle one ghosted.", { hat: "t:x3xx3xx3xx3x" }],
    ["Stomp", "The kick drops its pickups and stamps on the beat like a glam rock floor tom.", { kick: "t:X..X..X..X.." }],
    ["Tom shuffle", "Toms take the pickups and thicken the swing.", { tom: "t:..x..x..x..x", kick: "t:X..X..X..X.." }],
    ["Triplet fill", "Bar four runs snare triplets into the next phrase.", { snare: "t:...X.....X.. ...X.....X.. ...X.....X.. ...X..xxxxXX" }],
  ]),
  // ---- techno
  ...set("techno-909", 0, [
    ["Sixteenth hat drive", "Quiet closed hats on every sixteenth fill the space between kick and open hat.", { hat: "64.564.564.564.5" }],
    ["Ride on the offbeat", "The ride moves off the beat and the loop breathes more.", { ride: "..X...X...X...X.", ohat: "" }],
    ["Backbeat claps", "Plain claps on 2 and 4 make the loop read as a main section.", { clap: BACK }],
    ["Rim rolls", "The rim runs in dotted eighths and crosses the bar line.", { rim: "x..x..x..x..x..x ..x..x..x..x..x." }],
    ["Double kick every eighth bar", "Two late kicks close eight bars, the plain techno turnaround.", { kick: turn(FOUR, "X...X...X...X.xx", 7) }],
    ["Tribal toms", "Low toms gallop under the ride and push it toward hardgroove.", { tom: "..xx..x...xx..x. ..xx..x...xx.xxx", clap: "" }],
    ["Kick out, hats up", "A breakdown bar pair with no kick keeps the tempo in the ride and hats.", { kick: "", hat: SIXTEENTHS.replace(/x/g, "6"), ride: EIGHTHS }],
  ]),
  ...set("hypnotic-techno", 0, [
    ["Five against four", "The rim cycles every five steps and takes five bars to come round.", { rim: "7....7....7....7....7....7....7....7....7....7....7....7....7....7....7....7....", tom: "" }],
    ["Offbeat only", "All percussion leaves but the offbeat hat, so the next layer is felt.", { tom: "", rim: "" }],
    ["Tom in dotted eighths", "Toms in threes accent a new point of each beat every bar.", { tom: "x..".repeat(22).slice(0, 64) }],
  ]),
  ...set("dub-techno-beat", 0.08, [
    ["Rim on the offbeat", "One rim late in the bar lets the echo do the backbeat.", { rim: bars("......x.........", "..............4.") }],
    ["No closed hats", "Only the open hat stays, and the delay tails become audible.", { hat: "" }],
    ["Ride wash", "A very soft ride spreads across the second half of an eight bar phrase.", { ride: bars(times(REST, 4), times("5.3.5.3.5.3.5.3.", 4)) }],
  ]),
  ...set("schranz-beat", 0, [
    ["Galloping loop", "The percussion drops the first sixteenth of each beat and gallops.", { perc: "" , hat: ".8x8.8x8.8x8.8x8" }],
    ["Ride hammer", "A ride on every eighth raises the noise floor for the peak.", { ride: "x.x.x.x.x.x.x.x." }],
    ["Kick stutter", "The last beat of bar two breaks into quick kicks.", { kick: bars(FOUR, "X...X...X...XxXx") }],
  ]),
  ...set("industrial-techno", 0, [
    ["Metal on three", "The clang moves to beat three, a half-time weight over a straight kick.", { clap: "........x......." }],
    ["Rumble off", "The quiet kicks leave and the loop sounds drier and closer.", { kick: FOUR }],
    ["Ride grind", "A ride on the eighths with a metal answer drives the second drop.", { ride: "x.x.x.x.x.x.x.x.", cowbell: "..x.....x.....x." }],
  ]),
  ...set("broken-techno", 0.08, [
    ["Two-step kick", "The kick thins to two hits and the hats take over the drive.", { kick: bars("X.........x.....", "X.........x..x..") }],
    ["Tresillo kick", "The kick locks into 3+3+2 twice a bar.", { kick: "X..x..x.X..x..x." }],
    ["Full floor relief", "Four bars broken, then four straight, so the return to the break feels new.", { kick: bars(times("X..x..x...X.....", 4), times(FOUR, 4)) }],
  ]),
  ...set("minimal-clicks", 0.2, [
    ["One click moves", "A single rim drifts a step later in each bar.", { rim: "...x............ ....x........... .....x.......... ......x.....x..." }],
    ["Clap removed", "Only the clicks remain, and the kick sounds closer.", { clap: "" }],
    ["Dense microhouse", "Ghosted hats fill almost every step at very low level.", { hat: "34o33o4o34o33o4o" }],
    ["Glitch turnaround", "A burst of thirty-second clicks ends four bars.", { rim: "f:" + turn("......x.........x.........x.....", "......x.........x.......x4x5x6x7") }],
  ]),
  // ---- trance and psytrance
  ...set("trance-beat", 0, [
    ["Offbeat only", "The sixteenths leave, for the first drop after a breakdown.", { hat: "" }],
    ["Triplet hats", "Hats in sixteenth triplets give the drop a faster, rolling top.", { hat: "s:x44x44x44x44x44x44x44x44" }],
    ["Ride on the last drop", "A ride on each eighth lifts the final chorus.", { ride: EIGHTHS }],
    ["Sixteenth accent roll", "The hats accent the last sixteenth of each beat and lean into the next kick.", { hat: "33.833.833.833.8" }],
    ["Snare pickup", "Two quiet snares at the end of bar two hand the phrase over.", { snare: bars(REST, "..............46") }],
    ["Eight-bar lift", "The open hat waits four bars and a snare roll closes the eighth.", { ohat: bars(times(REST, 4), times("..X...X...X...X.", 4)), snare: bars(times(REST, 7), "x.x.x.x.xxxxXXXX"), kick: turn(FOUR, "X...X...X...X...", 7) }],
  ]),
  ...set("psytrance-beat", 0, [
    ["Sixteenth hats", "Straight sixteenths with the offbeat left to the open hat.", { hat: "55.655.655.655.6" }],
    ["Triplet hats", "Hats in eighth triplets ride across the straight bass.", { hat: "t:x5xx5xx5xx5x" }],
    ["Percussion loop", "A quiet two-bar shaker and rim figure for the middle of the track.", { shaker: bars("3.5.3.563.5.3.56", "3.5.3.563.56.565"), rim: bars("...4......4.....", "...4......4..4.4") }],
    ["Snare under the clap", "A tight snare doubles the clap in the second half.", { snare: BACK }],
    ["Triplet fill", "Bar four ends in a climbing triplet snare run.", { snare: "s:" + turn(".".repeat(24), "............345566778899"), kick: turn(FOUR, "X...X...X.......") }],
    ["Half-bar gap", "Kick and hats stop for two beats and one tom hit marks the gap.", { kick: turn(FOUR, "X...X..........."), ohat: turn(OFF, "..x...x........."), tom: turn(REST, "........X.......") }],
    ["Galloping toms", "Two toms after each offbeat hat mimic the galloping bass in the drums.", { tom: ".....x.x.....x.x" }],
  ]),
  ...set("goa-beat", 0, [
    ["Ride sixteenths", "A ride accents every third sixteenth and turns over the bar.", { ride: "7337337337337337" }],
    ["Drums only", "Kick and clap leave so the hand drums lead a breakdown.", { kick: "", clap: "" }],
    ["Tom triplet fill", "The last beat of four bars rolls down the toms in triplets.", { tom: "s:" + turn(".".repeat(24), "..................xxxxxx") }],
  ]),
  // ---- UK garage
  ...set("two-step", 0.33, [
    ["Ghost snares", "Quiet snares before the second backbeat give the skip a live feel.", { snare: bars("....X..3....X...", "....X....3..X..3") }],
    ["Late second kick", "The second kick waits until the last sixteenth of beat three, which drags the skip.", { kick: "X..........x...." }],
    ["Skippy kick", "Three kicks a bar, none on beat three, make the busier dance floor form.", { kick: bars("X......x..x.....", "..x....x..x....o") }],
    ["Triplet hat flick", "A fast triplet flick ends each bar of hats.", { hat: "s:x.....x..x.....x..x..6x6" }],
    ["Rim answers", "Rimshots talk back between the snares.", { rim: bars(".......x.o......", "...o.....x...o..") }],
    ["Shaker roll", "Sixteenth shakers with soft offbeats add the rolling motion.", { shaker: "4264426442644264" }],
    ["Four bars, open end", "The kick leaves bar four and an open hat hisses into the loop.", { kick: bars("X.........x.....", "X......o..x.....", "X.........x.....", "..........x....."), ohat: turn(REST, "..............X.") }, 4],
  ]),
  ...set("breaky-garage", 0.24, [
    ["Kick forward", "Extra kicks push the break toward breakstep.", { kick: bars("X.x.......x.....", "..x...x...x..x..") }],
    ["Tight and dry", "Ghost snares leave and the skeleton shows.", { snare: BACK, shaker: "" }],
    ["Rim chatter", "Rims run against the ghost snares in the second bar.", { rim: bars(REST, "..x..x..x..x..x.") }],
  ]),
  ...set("future-garage-beat", 0.3, [
    ["Half-time clack", "The clack moves to beat three and the beat floats.", { rim: "........x......." }],
    ["Kick and space", "Hats leave, and only texture fills the gaps.", { hat: "" }],
    ["Late flurry", "A small burst of hats ends four bars.", { hat: turn("..4..3....4..3..", "..4..3....434456") }],
  ]),
  // ---- jungle and drum and bass
  ...set("dnb-two-step", 0, [
    ["Ghost snares", "Two quiet snares between the backbeats start the roll.", { snare: "....X..3.3..X..." }],
    ["Skip kick", "A kick before beat three in every second bar breaks the repetition.", { kick: bars("X.........x.....", "X.x.......x.....") }, 2],
    ["Ride and pedal", "A ride on the eighths with a soft hat between them is the smoother liquid top.", { ride: "7.5.7.5.7.5.7.5.", hat: "..4...4...4...4." }],
    ["Sixteenth shuffle", "Sixteenth hats with accents on the offbeats raise the energy.", { hat: "6393639363936393" }],
    ["Double snare turnaround", "The fourth bar ends with two extra snares.", { snare: turn(BACK, "....X.......X.XX") }, 4],
    ["Delayed kick", "The second kick moves a step later, which drags the bar.", { kick: "X..........x...." }],
    ["Open hat lift", "An open hat on the and of four opens each bar into the next.", { ohat: "..............X." }],
    ["Drop bar", "Bar one is only a kick and a crash, so the beat lands harder in bar two.", { snare: bars(REST, BACK), hat: bars(REST, EIGHTHS), crash: bars("X...............", REST) }, 2],
  ]),
  ...set("dnb-roller", 0, [
    ["Liquid ride", "Ghosts soften and the ride accents the offbeat, for a floating roll.", { snare: "....X..o.o..X..o", ride: "5.8.5.8.5.8.5.8." }],
    ["Shuffled ghosts", "Ghost snares sit late in the second half and give a stumble.", { snare: bars("....X..3.3..X.33", "....X..3.3.3X..3") }],
    ["Open offbeats", "A short open hat on each offbeat lifts the second sixteen bars.", { ohat: "..5...5...5...5." }],
    ["Kick pickup turnaround", "Extra kicks at the end of four bars send the loop round.", { kick: turn("X.........x.....", "X.........x..x.x") }, 4],
  ]),
  ...set("dnb-steppers", 0, [
    ["Dub skank hats", "Open hats on the offbeat make the reggae link plain.", { ohat: OFF, hat: "" }],
    ["Ghost snare roll", "Ghosts between the backbeats add jungle movement over the marching kick.", { snare: "....X..o.o..X..o .o..X..o.o.oX..o" }],
    ["Half kick, half step", "Two bars march, then two bars break to a two-step.", { kick: bars(times(FOUR, 2), times("X.........x.....", 2)) }],
  ]),
  ...set("jump-up-beat", 0, [
    ["Kick double", "A second kick before beat three adds swagger.", { kick: "X.x.......X....." }],
    ["Snare fill every four", "A beat of sixteenth snares ends the fourth bar.", { snare: turn(BACK, "....X.......XXXX"), ohat: turn(OFF, "..x...x...x.....") }],
    ["Call and gap", "Bar two loses its second half so the bass can answer.", { kick: bars("X.........X.....", "X..............."), snare: bars(BACK, "....X..........."), ohat: bars(OFF, "..x...x........."), hat: bars("x3.3x3.3x3.3x3.3", "x3.3x3.3........") }],
  ]),
  ...set("techstep-beat", 0, [
    ["Stripped neuro", "Ticks and hats thin out, so the bass design is heard.", { hat: "..x...x...x...x.", rim: "" }],
    ["Syncopated kick", "Kicks land on odd sixteenths and lock to a stabbing bass.", { kick: bars("X......x..X.....", "X..x......X..x..") }],
    ["Ride drive", "A ride on the quarters firms up the second drop.", { ride: "x...x...x...x..." }],
    ["Gap and stutter", "Bar four stops and stutters into the repeat.", { kick: turn("X.........X.....", "X..............."), snare: turn(BACK, "....X.......xxxX"), hat: turn(EIGHTHS, "x.x.x.x.........") }],
  ]),
  ...set("drumfunk-ghosts", 0, [
    ["Accent on the move", "The loud snare lands a step later each bar.", { snare: "....X..o.o..X..o .o..X..o.o...X.o ....X..o.o.oX..o .o...X.o.o..o.XX" }],
    ["Kick chatter", "The kick joins the ghosts and crowds the bar.", { kick: "X.xx....x.xx..x. X..x..x.x.X..x.x" }],
    ["Hi-hat in place of ride", "Closed hats tighten the top for a verse.", { ride: "", hat: "x6o6x6o6x6o6x6o6" }],
    ["Thirty-second drag", "Tiny double strokes before the backbeat imitate a drag.", { snare: "f:........X.....o.o.....o.X.....o. ......ooX.....o...o.....X...oooo" }, 2],
  ]),
  ...set("halftime-170", 0, [
    ["Bare half-time", "Eighth hats and two kicks, for maximum weight.", { hat: EIGHTHS, kick: "X.........x....." }],
    ["Triplet hats", "Hats in triplets pull against the straight kick.", { hat: "t:x6xx6xx6xx6x" }],
    ["Ghost snare wind-up", "Ghosts before beat three make the big snare bigger.", { snare: bars(".....o.oX.......", "......ooX.....o.") }],
    ["Full-time switch", "Every second pair of bars doubles to the two-step.", { snare: bars(times("........X.......", 2), times(BACK, 2)), kick: bars("X.....x...x.....", "X..x......x.....", times("X.........x.....", 2)) }],
  ]),
  ...set("jungle-chop", 0, [
    ["Snare rush ending", "The fourth bar climbs in thirty-seconds at its last beat.", { snare: "f:" + bars("........X....o..o.......X.....o.", "..o.....X.....o.X.....o.........", "........X....o..o.......X.....o.", "........X.....X.o...o.X.xxxxXXXX") }],
    ["Kick-led chop", "Kick slices repeat in pairs and the snares hold back.", { kick: "X.x...x.x......x X.x...x.x...x.x. X.x...x.x......x xx..xx....x.x...", snare: "....X.......X..o ....X.......X..o ....X.......X... ....X.......X.XX" }],
    ["Gap chop", "Bar four drops everything on beat one and starts late.", { kick: turn("X.x.......x.....", "....x.....x..x.."), ride: turn(EIGHTHS, "....x.x.x.x.x.x."), crash: turn(REST, "..............X.") }],
    ["Time-stretched stutter", "One snare repeats in triplets through the last half bar.", { snare: "s:" + turn("......X.....x.....X....x", "......X.....xxxxxxxxXXXX") }],
  ]),
  ...set("amen-break", 0, [
    ["Two-bar loop, early style chop", "Bars one and two repeat, so the delayed snare never arrives.", { kick: "X.x.......xx....", snare: "....X..o.o..X..o", ride: EIGHTHS, crash: "" }],
    ["Snare slice stutter", "A chop in the style of jungle: one snare slice repeats across beat four.", { snare: "....X..o.o..X..o ....X..o.o..XXXX" }, 2],
    ["Kick slice pairs", "A chop that moves the doubled kicks to the front of bar two.", { kick: "X.x.......xx.... xx..x.....xx....", snare: "....X..o.o..X..o ......Xo.o..X..o" }, 2],
    ["Two-step edit", "An edit that keeps the break's ghosts over a drum and bass kick.", { kick: "X.........x.....", snare: "....X..o.o..X..o" }],
    ["Displaced half bar", "An edit that swaps the halves of bar two, so the backbeat turns over.", { kick: "X.x.......xx.... ..xx....X.x.....", snare: "....X..o.o..X..o .o..X..o....X..o" }, 2],
    ["Retrigger fill", "An edit that retriggers one slice in thirty-seconds in the last beat.", { snare: "f:" + turn("........X.....o.o.......X.....o.", "........X.....o.o.......XxXxXXXX") }],
  ]),
  ...set("rave-break", 0, [
    ["Break without the floor", "The added kick leaves and the funk swing shows.", { kick: "X.x.......xx.... X.x.......x..x.." }],
    ["Open hat rave", "An open hat on each offbeat adds the 1992 piano-section lift.", { ohat: OFF }],
    ["Stuttered end", "The last beat repeats one snare as a sampler would.", { snare: turn("....X..o....X..o", "....X..o....XXXX") }],
  ]),
  ...set("funky-drummer", 0, [
    ["Eighth hats", "Hats at half the rate leave the ghost snares exposed.", { hat: EIGHTHS, ohat: "" }],
    ["Busier ghosts", "A chop that doubles the quiet snares in bar two.", { snare: "....X..o.o.oX..o .o..X.oo.o.oXo.o" }],
    ["Boom-bap edit", "An edit that keeps two kicks and the backbeat.", { kick: "X.........x.....", snare: "....X.......X..." }],
    ["Kick-up chop", "A chop that moves a kick onto beat three.", { kick: "X.x.....x.x..x.." }],
  ]),
  ...set("think-break", 0, [
    ["Tambourine only", "An intro slice with no kick.", { kick: "", snare: "" }],
    ["Vocal hit gaps", "A chop that leaves beat three of bar two empty for a shout.", { kick: "X.....x...x..... X.....x.........", snare: "....X..x.o..X... ....X......."+"X..x" }],
    ["Snare stutter", "An edit that rolls one snare slice into the next bar.", { snare: "....X..x.o..X... ....X..x.o..xxXX" }],
  ]),
  ...set("impeach-break", 0, [
    ["Second bar kick", "A chop that answers with a late kick in bar two.", { kick: "X......xx.....x. X.x....x..x.....", hat: "x.x.x.x.x.x.x..." }, 2],
    ["Slowed and swung", "Quiet sixteenth hats between the eighths loosen it for hip-hop.", { hat: "x3x3x3x3x3x3x3.." }],
    ["Ghost snare edit", "Ghost notes from the snare slice fill the second half.", { snare: "....X..o.o..X..o" }],
  ]),
  // ---- hip-hop tempo and grime
  ...set("half-time", 0, [
    ["Sixteenth hats", "Quiet sixteenths with a louder offbeat keep the tempo felt under one snare.", { hat: "4373437343734373" }],
    ["Triplet percussion", "A triplet rim figure sets up a swaying 140 feel.", { rim: "t:..x..x..x..x" }],
    ["Syncopated kick", "Kicks on late sixteenths give the bass something to lock to.", { kick: bars("X.........x..x..", "X.....x...x.....") }],
    ["Ghost snare", "One quiet snare after beat three leans the bar forward.", { snare: bars("........X.....3.", "........X..3....") }],
    ["Shaker shuffle", "A swung shaker figure with a gap on the snare.", { shaker: "3.53.3....53.3.5" }],
    ["Four bar turnaround", "Bar four doubles the snare and clears the hats.", { snare: turn("........X.......", "........X...X.XX"), kick: turn("X...............", "X.....x........."), hat: turn("x...x...x...x...", "x...x...........") }],
    ["Open air", "Hats leave completely, the deepest form for an intro.", { hat: "" }],
  ]),
  ...set("early-dubstep", 0.2, [
    ["Kick on one only", "The kick thins and the percussion carries the syncopation.", { kick: "X..............." }],
    ["2-step backbeat", "Snares on 2 and 4 show the garage parent.", { snare: BACK }],
    ["Triplet drum break", "Hand drums turn to triplets for the last bar of four.", { perc: "t:" + turn("............", "x.xx.xx.xxxx") }],
  ]),
  ...set("deep-dubstep", 0, [
    ["Intro, no snare", "Percussion and kick only, so the first snare is an event.", { snare: "", clap: "" }],
    ["Wood rhythm", "A 3+3+2 wood pattern comes forward.", { perc: "x..x..x.x..x..x." }],
    ["Syncopated sub kick", "Extra soft kicks lag behind the beat.", { kick: bars("X.........x..6..", "X....6....x.....") }],
  ]),
  ...set("brostep-beat", 0, [
    ["Chop kick", "Kicks follow a stuttering bass with sixteenth pairs.", { kick: "X.xx......x..... ..x...xx..x..x.. X.xx......x..... X.x..x.xx......." }],
    ["Snare on two and four", "The beat switches to full time for a lift.", { snare: BACK, kick: "X.........x....." }],
    ["Pre-drop bar", "The fourth bar holds one kick and a rising snare run.", { snare: "f:" + turn("................X...............", "................3344556677889999"), kick: turn("X.........x.....", "X..............."), hat: turn(EIGHTHS, REST), ohat: turn("......x.......x.", REST) }],
    ["Triplet drop", "Hats and crash follow a triplet bass in the second half of the drop.", { hat: "t:x.xx.xx.xx.x" }],
  ]),
  ...set("riddim-beat", 0, [
    ["Bare step", "Percussion leaves so that each bass hit is clear.", { perc: "", hat: "t:x..x..x..x.." }],
    ["Triplet kick pickup", "Two triplet kicks lead into beat one.", { kick: "t:X........... X.......x.xx" }],
    ["Triplet snare end", "A triplet snare run closes four bars.", { snare: "t:" + turn("......X.....", "......X..xxX") }],
  ]),
  ...set("grime-beat", 0, [
    ["Clap only on four", "The first backbeat goes missing and the bar feels wider.", { clap: "............X..." }],
    ["Square-wave hats", "Straight eighths replace the broken hats for a harder sixteen.", { hat: EIGHTHS }],
    ["Triplet fill", "Claps in triplets end eight bars.", { clap: "t:" + turn("...X.....X..", "...X.....XXX", 3) }],
    ["Eski sparse", "Only kick and clap, the coldest form.", { hat: "" }],
  ]),
  ...set("drill-beat", 0, [
    ["Triplet hat runs", "Hats break into sixteenth triplets at the end of each bar.", { hat: "s:x.......x....x....x.xxxx" }],
    ["Both snares late", "Every bar takes the late snare, a heavier drag.", { snare: "............X..." }],
    ["808 kick syncopation", "Kicks cluster after the snare for a sliding bass.", { kick: bars("X.....x..x.x....", "..x..x....x..x..") }],
    ["Counter rim", "A rim answers in the second half of each bar.", { rim: "..........o..o.." }],
    ["Gliding hat roll", "A thirty-second run fills the last half beat of four bars.", { hat: "f:" + turn("x.....x.....x...x.....x.....x...", "x.....x.....x...x.....x.xxxxxxxx") }],
  ]),
  ...set("boom-bap", 0.3, [
    ["Double kick", "Two kicks before beat three push the head nod.", { kick: "X......xx.x....." }],
    ["Ghost snares", "Quiet snares around the backbeat loosen the loop.", { snare: "....X..o.o..X..o" }],
    ["Open hat breath", "One open hat per bar on the last offbeat.", { ohat: "..............x.", hat: "x.x.x.x.x.x.x..." }],
    ["Sixteenth hats", "Soft sixteenths double the time feel for a faster verse.", { hat: "x3x3x3x3x3x3x3x3" }],
    ["Drop the one", "The loop restarts with no kick on beat one of bar two.", { kick: bars("X......x..x.....", ".......x..x.....") }],
  ]),
  // ---- breaks and electro
  ...set("nu-skool-beat", 0.12, [
    ["Stomping breaks", "A kick on every beat under the ghost snares.", { kick: FOUR }],
    ["Half-bar answer", "Bar two doubles its backbeat into a stutter.", { snare: "....X..4.4..X..4 ....X..4.4..XX.X" }],
    ["Acid break space", "Hats go to eighths and leave room for a squelching line.", { hat: EIGHTHS }],
  ]),
  ...set("electro-808", 0, [
    ["Planet-style kick", "A busier kick line pushes against the straight backbeat.", { kick: "X.....x...x..x.. X..x..x...x....." }],
    ["Eighth hats", "Half as many hats make an older, emptier machine sound.", { hat: "X.x.X.x.X.x.X.x." }],
    ["Cowbell line", "An 808 cowbell plays a two-bar figure.", { cowbell: "..x..x....x..... ..x..x....x.x.x." }],
    ["Clap layer", "Claps double both backbeats.", { clap: BACK }],
    ["Hat rush", "Thirty-second hats stutter on beat four.", { hat: "f:" + turn("X.o.x.o.X.o.x.o.X.o.x.o.X.o.x.o.", "X.o.x.o.X.o.x.o.X.o.x.o.xxxxxxxx") }],
    ["Tom break", "Falling hits on the rim and low drum end four bars.", { tom: turn(REST, "........x.x.xxxx") }],
  ]),
  // ---- trap
  ...set("trap-hats", 0, [
    ["Straight eighths", "The plain eighth grid for a verse, so later rolls stand out.", { hat: EIGHTHS }],
    ["Sixteenth grid", "Sixteenths with accents on the eighths give a busier rage feel.", { hat: "x6x6x6x6x6x6x6x6" }],
    ["Triplet run", "The second bar turns to eighth triplets and drags against the kick.", { hat: "t:x.x.x.x.x.x. xxxxxxxxxxxx" }],
    ["Gaps and bursts", "Silence between short rolls leaves space for a rapper.", { hat: "f:x...x...x...xxxx........x...x... x...xxxxx...............xxxxxxxx" }],
    ["Busy 808 kick", "The kick follows a sliding bass with doubled hits.", { kick: "X.....x..x...... X.x.......x..x.." }],
    ["Open hat accent", "One open hat in each bar breaks the machine flow.", { ohat: "..............X." }],
    ["Snare for clap", "A rim on the last sixteenth leads into each bar.", { rim: "...............x" }],
  ]),
  // ---- phonk
  ...set("drift-phonk-beat", 0, [
    ["Cowbell answer", "The riff plays in bar one and rests in bar two.", { cowbell: "X..x..x.X..x..x. ................" }],
    ["Half-time Memphis", "One clap per bar and lazy hats pull it back toward Memphis phonk.", { clap: "........x.......", hat: "x.x.x.x.x.x.x.xx", kick: "X......x..x....." }],
    ["Floor phonk", "A kick on every beat turns it into phonk house.", { kick: FOUR, ohat: OFF, hat: "" }],
    ["Clap roll exit", "A run of claps ends four bars.", { clap: turn(BACK, "....x.......xxxx"), kick: turn("X..x..x.X..x..x.", "X..x..x.X.......") }],
  ]),
  // ---- footwork and club
  ...set("footwork-kicks", 0, [
    ["Juke floor", "A kick on every beat with claps on 2 and 4, the older and straighter juke.", { kick: FOUR, clap: BACK, rim: OFF }],
    ["Triplet kicks", "Kicks in quarter triplets float over the straight claps.", { kick: "t:X.x.x.X.x.x." }],
    ["Half-time drop", "The kicks thin to the downbeats, the switch that dancers wait for.", { kick: "X.......x..x....", clap: "........X......." }],
    ["Tom answers", "Toms reply to the kicks in the gaps.", { tom: "..x.....x....x.. ..x.....x..x.xx." }],
    ["Clap rush", "Claps fill the second half of every other bar in triplets.", { clap: "t:" + turn("......X.....", "......XxxxXX", 1) }],
    ["Machine-gun kick", "A kick run in thirty-seconds closes the second bar.", { kick: "f:X.....X.....X...X.....X.....X... X.....X.....X...X.....X.xxxxxxxx" }],
    ["Snare for space", "Kicks stop for the whole second half of bar two.", { kick: "X..x..X.X..x..X. X..x..X.........", rim: "..x...x...x...x. ..x...x........." }],
  ]),
  ...set("triplet-kick", 0, [
    ["Bed squeak", "Two high hits on each offbeat pair stand in for the squeaking bed sample.", { rim: "..x..x....x..x.." }],
    ["Crash bar", "A crash opens each four bars and the claps wait for the second half.", { crash: turn("X...............", REST, 1), clap: "....X.......X..." }, 4],
    ["Late snare roll", "Snares on the last two club hits of each bar, then three in bar two.", { snare: "........x..x.... ........x.xx...." }],
    ["Kick stutter", "Bar two repeats the dotted figure until it trips.", { kick: "X...X...X..X..X. X..X..X.X..X..XX" }, 2],
    ["Stripped drop", "Only the five kicks and a clap, for a vocal chop.", { hat: "" }],
  ]),
  ...set("baltimore-break", 0, [
    ["Kick doubles", "The last kick doubles and hurries into the next bar.", { kick: "X...X...X..X..X. X...X...X..X..XX" }],
    ["Clap call", "Claps on the offbeats answer the shouted hook.", { clap: "..x...x...x...x." }],
    ["Break only", "The kick leaves and the chopped break plays alone for two bars.", { kick: "" }],
    ["Snare roll exit", "The fourth bar rolls through its last beat.", { snare: turn("....X..x.o..X...", "....X..x.o..XXXX") }],
  ]),
  ...set("vogue-ha", 0, [
    ["Straight runway", "A kick on each beat for walking, the crash unchanged.", { kick: FOUR }],
    ["Double crash", "Two crashes a bar make a call for two dips.", { crash: "....X.......X..." }],
    ["Chant break", "The kick drops out and rim chops carry the bar.", { kick: "", rim: "x.x...xx.x..x.x." }],
  ]),
  // ---- hard dance
  ...set("hardcore-stomp", 0, [
    ["Stripped stomp", "Kick alone, the oldest trick before a drop.", { ohat: "", snare: "" }],
    ["Backbeat clap", "Claps on 2 and 4 make the happy hardcore form.", { clap: BACK }],
    ["Triplet kick fill", "The last beat of four bars rolls in triplets.", { kick: [...stomp(Array.from({ length: 15 }, (_, i) => [i * 4, 3])), ...stomp([[60, 1.2], [60 + 4 / 3, 1.2], [60 + 8 / 3, 1.2]])] }, 4],
    ["Uptempo doubles", "Kicks double in bar two, shorter and closer together.", { kick: stomp([[0, 3], [4, 3], [8, 3], [12, 3], [16, 1.8], [18, 1.8], [20, 1.8], [22, 1.8], [24, 3], [28, 0.9], [29, 0.9], [30, 0.9], [31, 0.9]]) }],
  ]),
  ...set("hard-kick", 0, [
    ["Offbeat answer", "A short second kick sits on each offbeat and makes the frenchcore bounce.", { kick: stomp(Array.from({ length: 8 }, (_, i) => [i * 2, 1.8, i % 2 ? 100 : 124]), 31), hat: "" }],
    ["Gallop", "Two short kicks after each long one gallop toward the next beat.", { kick: stomp(Array.from({ length: 4 }, (_, i): [number, number, number?][] => [[i * 4, 1.8], [i * 4 + 2, 0.9, 90], [i * 4 + 3, 0.9, 104]]).flat(), 31) }],
    ["Held and cut", "Long tails with a gap before beat four, so the tail can be heard.", { kick: stomp([[0, 4], [4, 4], [8, 2], [12, 4]], 31) }],
    ["Roll out", "The second bar halves the gap twice.", { kick: stomp([[0, 3], [4, 3], [8, 3], [12, 3], [16, 3], [20, 3], [24, 1.8], [26, 1.8], [28, 0.9], [29, 0.9], [30, 0.9], [31, 0.9]], 31) }, 2],
  ]),
  ...set("hardstyle-beat", 0, [
    ["Reverse-bass space", "The clap and hat leave the first two bars so the kick and bass are exposed.", { clap: bars(REST, REST, BACK, BACK), ohat: bars(REST, REST, OFF, OFF) }],
    ["Triplet kick ending", "The last half bar of four turns to triplets.", { kick: [...stomp(Array.from({ length: 14 }, (_, i) => [i * 4, 3.8])), ...stomp(Array.from({ length: 6 }, (_, i) => [56 + (i * 4) / 3, 1.2]))] }],
    ["Gallop drop", "Short pickup kicks before beats one and three add jumpstyle swing.", { kick: stomp(Array.from({ length: 16 }, (_, i): [number, number, number?][] => (i % 2 ? [[i * 4, 2.8], [i * 4 + 3, 0.9, 96]] : [[i * 4, 3.8]])).flat()) }],
    ["Ride climax", "A ride on the eighths for the final drop.", { ride: EIGHTHS }],
  ]),
  ...set("rawstyle-beat", 0, [
    ["Stutter phrase", "The second half of each bar breaks into sixteenth stabs.", { kick: stomp([[0, 3.8], [4, 3.8], [8, 0.9], [9, 0.9], [11, 0.9], [12, 3.8], [16, 3.8], [20, 2.8], [23, 0.9], [24, 0.9], [26, 0.9], [27, 0.9], [28, 3.8]]) }],
    ["Triplet riff", "Bar two runs in triplets.", { kick: stomp([[0, 3.8], [4, 3.8], [8, 3.8], [12, 3.8], ...Array.from({ length: 12 }, (_, i): [number, number] => [16 + (i * 4) / 3, 1.2])]) }],
    ["Long and empty", "Three long hits and a hole, for the screech to fill.", { kick: stomp([[0, 5.8], [6, 1.8], [8, 3.8], [16, 5.8], [22, 1.8], [24, 3.8]]), ohat: "" }],
  ]),
  ...set("frenchcore-beat", 0, [
    ["Kick only", "No hats or claps, the DJ-tool form.", { clap: "", hat: "" }],
    ["Claps every backbeat", "Claps in each bar for a happier sing-along section.", { clap: BACK }],
    ["Triplet bounce", "The offbeat answer moves into triplets for the second drop.", { kick: stomp(Array.from({ length: 48 }, (_, i): [number, number, number] => [(i * 4) / 3, 1.2, i % 3 ? 100 : 124])) }],
  ]),
  ...set("blast-core", 0, [
    ["Half-speed relief", "The blast drops to eighths so that the next burst hits again.", { kick: "X...X...X...X...", snare: "..x...x...x...x." }],
    ["Kick stream", "The snare leaves and the kick runs alone.", { kick: SIXTEENTHS.replace(/x/g, "X"), snare: "" }],
    ["Extratone tail", "The last half bar doubles to thirty-seconds and turns into a pitch.", { kick: "f:" + bars("X...X...X...X...X...X...X...X...", "X...X...X...X...XXXXXXXXXXXXXXXX") }],
  ]),
  // ---- live and leftfield
  ...set("motorik", 0, [
    ["Open hat on four", "One open hat ends each bar and nothing else changes.", { ohat: "..............x." }],
    ["Ride section", "The ride takes over from the hat for the second half of the song.", { hat: "", ride: EIGHTHS }],
    ["Crash marker", "A crash every four bars marks the change in place of a fill.", { crash: turn("X...............", REST, 1), kick: "X.x...x.X.x...x." }, 4],
  ]),
  ...set("breakcore-beat", 0, [
    ["Sane two bars", "A plain break to set up the next burst.", { kick: "X.x.......x.....", snare: "....X..o.o..X..o", hat: EIGHTHS, crash: "" }],
    ["Kick wall", "A distorted kick on every beat under the edits.", { kick: FOUR }],
    ["Triplet shred", "Snare slices run in sextuplets through the last bar.", { snare: "s:" + turn("......X.....x.....X....x", "x.xx.xxxxxxxxxxxxxxxXXXX") }],
  ]),
  ...set("idm-beat", 0, [
    ["Seven-step kick", "The kick loops every seven steps and ignores the bar.", { kick: "X......X......X......X......X......X......X......X......X......X" }],
    ["Burst edit", "Thirty-second snare bursts replace one hit in each bar.", { snare: "f:" + bars("................X...............", "........X...............xxxx....", "................X.......o.o.ooxx", "........X...xxxxxx..............") }],
    ["Bare clicks", "Only kick and the five-step click.", { snare: "", hat: "" }],
  ]),
  ...set("hyperpop-beat", 0, [
    ["Straight verse", "A calm half-time loop for a vocal.", { kick: "X.....x...x.....", clap: "........X.......", hat: EIGHTHS, snare: "" }],
    ["Double-time chorus", "Claps on 2 and 4 with a floor kick.", { kick: FOUR, clap: BACK, hat: OFF, snare: "" }],
    ["Glitch stop", "Bar four freezes and stutters one kick.", { kick: turn("X.....x...x.....", "X.......XXXXXXXX"), clap: turn("........X.......", REST), hat: turn("x.x.x.x.x.x.xxxx", REST), snare: "" }],
  ]),
  // ---- Latin, African and Caribbean
  ...set("dembow", 0, [
    ["Timbal accents", "A rim picks out the second snare of each pair and sharpens the bounce.", { rim: "......x.......x." }],
    ["Perreo sixteenths", "Sixteenth hats with offbeat accents drive the club form.", { hat: "4373437343734373" }],
    ["Half-bar roll", "The last half bar of four rolls in thirty-seconds.", { snare: "f:" + turn("......x.....X.........x.....X...", "......x.....X...xxxxxxxxXXXXXXXX"), kick: turn(FOUR, "X...X...X.......") }],
    ["Old-school two snares", "Only the loud snares remain, a slower, heavier sway.", { snare: "...x..X....x..X.", hat: "" }],
    ["Kick dropout verse", "The kick rests in beat three of the second bar.", { kick: bars(FOUR, "X...X.......X...") }],
  ]),
  ...set("moombahton-beat", 0, [
    ["Open drop", "Fill and percussion leave, the plain bounce for a lead.", { snare: "...x..X....x..X.", perc: "" }],
    ["Tom answer", "Toms answer the dembow at the end of each bar.", { tom: "..............x. ..........x.x.xx" }],
    ["Breakdown bar", "The kick waits while the snare keeps the dembow.", { kick: turn(FOUR, "X...............") }],
  ]),
  ...set("broken-kick", 0, [
    ["Second bar answer", "The kick moves in bar two, so the loop takes twice as long to repeat.", { kick: "X.....x...x..... X..x......x..x.." }, 2],
    ["Tom drive", "Toms fill more sixteenths and push the taps.", { tom: "..xx.....x.xx.x." }],
    ["Gqom stab gap", "The clap leaves and one crash lands alone in every second bar.", { clap: "", kick: "X.....x...x..... X.....x........." }, 2],
    ["Triplet toms", "Toms in triplets lope against the broken kick.", { tom: "t:..x..x.xx.xx" }],
    ["Full gqom taps", "A two-bar tap line with accents and ghosts.", { tom: "..o+..o.o+..o+.o .+o...o+.o+.+o+o".replace(/\+/g, "8") }, 2],
  ]),
  ...set("shaker-groove", 0, [
    ["Three-kick amapiano", "Beat three loses its kick and leaves the log drum room.", { kick: "X...X.......X..." }],
    ["Private school", "The kick leaves and soft shakers and rim hold the time, for the jazz-chord style.", { kick: "", rim: "......4....4...4" }],
    ["Swung shaker", "The shaker accents move to the last sixteenth of each beat.", { hat: "6347634763476347" }],
    ["Rim call", "A two-bar rim phrase answers itself.", { rim: "......x....x..x. ...x..x...x....." }, 2],
    ["Kick build", "A bar of eighth kicks signals the log drum entry.", { kick: turn(FOUR, "X.X.X.X.X.X.XXXX") }],
  ]),
  ...set("three-step", 0, [
    ["No clap", "Rim and drums only, deeper and looser.", { clap: "" }],
    ["Busy toms", "The hand drums roll through the empty beat.", { perc: "..o.....x.x.xx.x" }],
    ["Four-kick lift", "Every fourth bar restores the missing kick.", { kick: turn("X...X.......X...", FOUR) }],
  ]),
  ...set("afro-clave", 0, [
    ["2-3 clave", "The two-stroke bar comes first, which changes where the phrase leans.", { rim: "....X...X....... X.....X.....X..." }],
    ["Rumba clave", "The third stroke of the three side arrives one step later.", { rim: "X.....X.......X. ....X...X......." }],
    ["Conga lead", "A busier high and low conga line for the percussion break.", { perc: "x.ox.ox.x.ox.oxx x.ox.ox.x.oxxox.", clap: "" }],
    ["Kick out", "The floor drops and the percussion carries four bars.", { kick: "" }],
  ]),
  ...set("kuduro-beat", 0, [
    ["Snare on all three", "The full tresillo, closer to dembow.", { snare: "x..x..x.x..x..x." }],
    ["Tom rush", "The last beat of four bars rolls on the drums.", { perc: turn("......x.x.....xx", "......x.x...xxXX") }],
    ["Broken kick", "The kick follows the snare for a half time break.", { kick: "X..X....X..X...." }],
  ]),
  ...set("tamborzao", 0, [
    ["Sparse mandelão style", "The hand drums thin out and the deep kick is exposed.", { perc: "...X..x.....x...", clap: "" }],
    ["Lighter for 150 BPM", "A shorter drum figure that stays clear at a faster tempo.", { perc: "...x..x...x.x...", clap: "......x.......x." }],
    ["Voice-drum fill", "The last bar of four stutters its drum hits.", { perc: turn("...X..x...x.x.x.", "...X..x.x.xxxxXX") }],
    ["Extra kick push", "A third kick lands late in bar two.", { kick: "X......xX....... X......xX.....x." }],
  ]),
  ...set("automotivo-beat", 0, [
    ["Kick on one", "Sparse kicks leave room for a long voice chop.", { kick: "X..........X...." }],
    ["Tick stream", "The click runs in sixteenths with accents on 3+3+2.", { rim: "x44x44x4x44x44x4" }],
    ["One-beat mute", "Everything but the voice stops on the last beat of four bars.", { kick: turn("X..x..x...X..x..", "X..x..x........."), clap: turn("....x.......x...", "....x..........."), rim: turn("..x..x...x..x.x.", "..x..x..........") }],
  ]),
  ...set("cumbia-beat", 0, [
    ["Cumbia rebajada", "Sparser hand drums, as if the record were slowed.", { perc: "......x.......x." }],
    ["Full percussion", "The hand drums play both offbeats of every beat.", { perc: "..x...x...x...xx" }],
    ["Dembow crossover", "A snare adds the reggaeton figure.", { snare: "...x..x....x..x." }],
  ]),
  ...set("guarachero-beat", 0, [
    ["Galloping congas", "The congas drop the middle triplet and gallop.", { perc: "t:x.xx.xx.xx.x" }],
    ["Backbeat out", "Claps leave for a percussion break.", { clap: "" }],
    ["Triplet kick fill", "The kick joins the triplets in the last bar of four.", { kick: "t:" + turn("X..X..X..X..", "X..X..XxxXxX") }],
  ]),
  ...set("singeli-beat", 0, [
    ["Tom relay", "Drums fall into pairs that chase each other.", { perc: ".xx..xx..xx..xx." }],
    ["Clap on every beat", "Claps mark each beat for the MC.", { clap: "x...x...x...x..." }],
    ["Hat relief", "Hats halve for four bars and the loop is heard.", { hat: EIGHTHS }],
  ]),
  ...set("one-drop", 0.25, [
    ["Rockers", "Kick on beats one and three, the form between one drop and steppers.", { kick: "X.......X......." }],
    ["Open hat skank", "An open hat at the end of each bar.", { ohat: "..............x." }],
    ["Triplet rim fill", "A rim run in triplets feeds the echo before the steppers.", { rim: "t:" + bars("......X.....", "......X..xxx", "......X.....", "......X..x.x") }],
  ]),
  ...set("samba-break", 0, [
    ["Surdo kick", "Extra kicks an eighth before beats three and one add a samba heartbeat.", { kick: "X.....x.X.....x." }],
    ["Bells rest", "The bells play one bar and rest one.", { cowbell: [0, 3, 6, 8, 11, 14].map((s, i): Note => [s, 1, i % 3 ? 73 : 68, 90]) }],
    ["Batucada run", "The snare runs sixteenths with samba accents.", { snare: "33X33X3X33X33X3X" }],
  ]),
  // ---- fills: a beat, half a bar, a bar
  ...set("break-chop-fill", 0, [
    ["One-beat tag", "The break plays through and only the last beat stutters.", { kick: "X.x.......xx....", snare: "....X..o.o..X..o ....X..o.o..XxXX", hat: EIGHTHS }],
    ["Half-bar triplet chop", "The last two beats turn to triplet slices.", { kick: "X.x.......xx.... X.x.....X.......", snare: "s:......X...........X..... ......X.....xxxxxxxxXXXX", hat: bars(EIGHTHS, "x.x.x.x.........") }],
    ["Kick chop", "The fill moves to the kick and the snare holds the backbeat.", { snare: "....X..o.o..X..o ....X.......X...", kick: "X.x.......xx.... X.x.x.xx..x.x.xx", hat: EIGHTHS }],
    ["Gap then rush", "Half a bar of silence, then thirty-seconds.", { kick: "X.x.......xx.... X...............", snare: "f:........X.....o.o.......X.....o. ........X...............xxxxXXXX", hat: "x.x.x.x.x.x.x.x. x.x.x.x........." }],
  ]),
  ...set("tom-fill", 0, [
    ["One-beat tom tag", "Four toms in the last beat, small enough for every eight bars.", { tom: [[28, 1, 50, 90], [29, 1, 50, 100], [30, 1, 47, 110], [31, 1, 43, 122]] }],
    ["Full-bar descent", "Toms fill the whole second bar from high to low.", { tom: Array.from({ length: 16 }, (_, i): Note => [16 + i, 1, [50, 50, 47, 43][i >> 2], 70 + i * 3]), clap: "....X.......X... ....X..........." }],
    ["Syncopated half bar", "Toms in 3+3+2 over the last two beats, with gaps that swing.", { tom: [[24, 1, 50, 112], [27, 1, 47, 112], [30, 1, 43, 120]] }],
    ["Triplet tumble", "The last two beats roll in triplets down three drums.", { tom: Array.from({ length: 6 }, (_, i): Note => [24 + (i * 4) / 3, 1, [50, 50, 47, 47, 43, 43][i], 90 + i * 6]) }],
    ["Kick drop", "The kick stops for the whole fill bar, so the toms sound bigger.", { kick: bars(FOUR, REST) }],
  ]),
  ...set("ramp-fill", 0, [
    ["Half-bar ramp", "The ramp starts at beat three, quicker to arrive.", { snare: bars(REST, REST, REST, "........34567899"), kick: turn(FOUR, "X...X...X.......") }],
    ["One-beat ramp", "Four rising sixteenths only, for a small section change.", { snare: turn(REST, "............4689"), kick: turn(FOUR, "X...X...X...X...") }],
    ["Eighths into sixteenths", "Two beats of eighths, then two beats of sixteenths.", { snare: turn(REST, "3.4.5.6.67778899") }],
    ["Two-bar ramp", "Quarters, eighths and sixteenths over the last two bars.", { snare: bars(REST, REST, "3...4...5.5.6.6.", "6666777788889999"), kick: turn(FOUR, "X..............."), clap: bars(BACK, BACK, REST, REST), ohat: bars(OFF, OFF, REST, REST) }],
    ["Thirty-second finish", "The last beat doubles its speed.", { snare: "f:" + turn(".".repeat(32), "3.3.4.4.4.5.5.5.6.6.6.7.77888999") }],
  ]),
  ...set("dropout-fill", 0, [
    ["Half-bar gap", "Two beats of silence make a drop-in feel twice as heavy.", { kick: bars(FOUR, "X...X..........."), clap: bars(BACK, "....x..........."), ohat: bars(OFF, "..x............."), snare: "" }],
    ["Full-bar stop", "A whole bar of nothing but one quiet clap, the biggest form.", { kick: bars(FOUR, REST), clap: bars(BACK, "............x..."), ohat: bars(OFF, REST), snare: "" }],
    ["Kick only drops", "Hats and clap go on while the kick waits a bar.", { kick: bars(FOUR, REST), clap: BACK, ohat: OFF, snare: "" }],
    ["Drop-in crash", "The gap ends in a crash and kick on the next bar.", { kick: bars(FOUR, "X...X...X.......", FOUR), clap: bars(BACK, "....x...........", BACK), ohat: bars(OFF, "..x...x.........", OFF), snare: bars(REST, "..............X.", REST), crash: bars(REST, REST, "X...............") }, 3],
  ]),
  ...set("stutter-fill", 0, [
    ["Half-beat repeats", "The last beat alone splits into thirty-seconds.", { kick: bars(FOUR, FOUR), clap: BACK, hat: bars(EIGHTHS, "x.x.x.x.x.x....."), snare: "f:" + bars(".".repeat(32), "........................xxxxXXXX") }],
    ["Triplet stutter", "The repeats run in triplets and lurch.", { snare: "s:" + bars(".".repeat(24), "............xxxxxxxxXXXX") }],
    ["Gated gap", "Stutter, a hole, then one hit.", { snare: bars(REST, "........xxxx...X") }],
  ]),
  ...set("trap-snare-fill", 0, [
    ["One-beat roll", "A short triplet burst in the last beat.", { snare: "s:" + bars(".".repeat(24), "..................567899"), kick: "X.....x...x..... X.....x...x.....", clap: "........X....... ........X.......", hat: "x.x.x.x.x.x.x.x. x.x.x.x.x.x....." }],
    ["Triplet half bar", "Two beats of eighth triplets, steady and heavy.", { snare: "t:" + bars("............", "......6789xX") }],
    ["Gapped burst", "Two bursts with silence between them.", { snare: "f:" + bars(".".repeat(32), "................5678........89xX") }],
  ]),
  ...set("motown-fill", 0, [
    ["Snare-only pickup", "Three snares and no toms, the smallest form.", { tom: "", snare: bars(BACK, "....X.......xXX.") }],
    ["Flam into the one", "A quiet stroke just before each last snare thickens it.", { snare: [...[4, 12, 20].map((s): Note => [s, 1, 38, 122]), [27.5, 0.5, 38, 50], [28, 1, 38, 105], [29, 1, 38, 112]] }],
    ["Tom walk", "Toms take the whole second half.", { tom: [[24, 1, 50, 100], [26, 1, 50, 108], [28, 1, 47, 112], [30, 1, 43, 120]], snare: bars(BACK, "....X...........") }],
  ]),
  ...set("rock-fill", 0, [
    ["Half-bar run", "The run starts at beat three and uses two drums.", { snare: bars(BACK, "....X...XXXX...."), tom: [24, 25, 26, 27].map((s): Note => [s, 1, 50, 112]).concat([28, 29, 30, 31].map((s): Note => [s, 1, 43, 120])) }],
    ["Gated eighths", "Toms in eighths, huge and slow.", { snare: bars(BACK, BACK), tom: [24, 26, 28, 30].map((s, i): Note => [s, 2, [50, 47, 45, 43][i], 122]) }],
    ["Triplet cascade", "The last two beats fall in triplets.", { snare: bars(BACK, "....X..........."), tom: Array.from({ length: 12 }, (_, i): Note => [24 + (i * 2) / 3, 0.6, [50, 47, 43][i >> 2], 96 + i * 2]) }],
  ]),
  ...set("conga-fill", 0, [
    ["Quinto solo", "The high drum plays alone over the last bar.", { perc: [16, 19, 20, 22, 23, 26, 27, 28, 30, 31].map((s, i): Note => [s, 1, 67, i % 3 ? 82 : 118]) }],
    ["One-beat slap", "Three quick strokes in the last beat only.", { perc: [[2, 1, 60, 80], [5, 1, 64, 90], [10, 1, 60, 80], [13, 1, 64, 90], [28, 1, 64, 100], [29.33, 1, 67, 110], [30.67, 1, 60, 120]] }],
    ["Timbale cascara", "A rim plays the shell pattern while the congas rest in bar two.", { rim: bars(REST, "x.xx.x.xx.x.x.xx") }],
  ]),
  ...set("amen-rush", 0, [
    ["Half-bar rush", "The groove holds for longer and the rush takes only two beats.", { snare: "f:" + bars("........X.....o.o.......X.....o.", "........X.......xxxxxxxxXXXXXXXX"), kick: "X.x.......xx.... X...............", ride: EIGHTHS }],
    ["Rush and stop", "The fire stops a beat early and leaves air.", { snare: "s:" + bars("......X.....x.....X....x", "xxxxxxxxxxxxXXXXXX......"), ride: "x.x.x.x.x.x.x.x. ................", kick: "X.x.......xx.... X..............." }],
    ["Stepped pitch rush", "The snare slice climbs in pitch in place of falling.", { snare: Array.from({ length: 24 }, (_, i): Note => [16 + i * (2 / 3), 0.5, 38 + Math.floor(i / 3), 72 + i * 2]).concat([[4, 1, 38, 122], [12, 1, 38, 122]]) }],
  ]),
  ...set("kick-double-fill", 0, [
    ["One late pair", "Two sixteenth kicks at the very end.", { kick: turn(FOUR, "X...X...X...X.XX"), clap: BACK, ohat: OFF }],
    ["Half-bar 3+3+2", "Kicks in 3+3+2 over the last two beats.", { kick: turn(FOUR, "X...X...X..X..X.") }],
    ["Pull the one", "The floor misses beat three of bar four and doubles beat four.", { kick: turn(FOUR, "X...X.......XxXx") }],
    ["Snare answer", "Snares answer the extra kicks.", { kick: turn(FOUR, "X...X...X.x.X..."), snare: turn(REST, ".........x.x..xx") }],
  ]),
  // ---- rolls and builds at several rates
  ...set("snare-roll", 0, [
    ["Four-bar build", "Quarters, eighths, sixteenths and thirty-seconds, one bar each.", { snare: "f:" + bars("3.......3.......4.......4.......", "4...5...5...5...6...6...6...6...", "6.6.6.6.7.7.7.7.7.7.7.7.8.8.8.8.", "88888888888888899999999999999999") }, 4],
    ["Backbeat first", "Two bars of plain backbeat delay the climb.", { snare: bars(BACK, BACK, "x...x...x...x...", "x...x...x...x...", "6.6.6.6.6.6.6.6.", "7.7.7.7.7.7.7.7.", "7777777788888888", "88889999999999..") }],
    ["Triplet finish", "The last bar turns to sixteenth triplets and pulls against the grid.", { snare: "s:" + bars(times("3.....3.....4.....4.....", 2), times("4..4..5..5..5..5..6..6..", 2), times("6.6.6.6.6.6.7.7.7.7.7.7.", 2), "777777777777888888888888", "888888999999999999......") }],
    ["Gap before the drop", "The roll stops one beat short.", { snare: bars(times("4...4...4...4...", 2), times("5.5.5.5.5.5.5.5.", 2), times("6666666666666666", 2), "8888888888888888", "999999999999....") }],
  ]),
  ...set("triplet-roll", 0, [
    ["Rising triplets", "The snare climbs an octave as it speeds up.", { snare: Array.from({ length: 24 }, (_, i): Note => [i * (4 / 3), 1, 38, 55 + i]).concat(Array.from({ length: 48 }, (_, i): Note => [32 + i * (2 / 3), 0.5, 38 + (i >> 2), Math.min(127, 70 + i * 2)])) }],
    ["Two-bar triplet", "A shorter build with one bar at each rate.", { snare: "s:" + bars("6.6.6.6.6.6.6.6.6.6.6.6.", "777777777777888888999999"), kick: FOUR }, 2],
    ["Gap at the end", "The kick leaves bar four and the roll ends a beat early.", { kick: turn(FOUR, REST), snare: "s:" + bars("4.....4.....4.....4.....", "5..5..5..5..5..5..5..5..", "6.6.6.6.6.6.7.7.7.7.7.7.", "888888888888999999......") }],
  ]),
  ...set("kick-roll", 0, [
    ["Two-bar roll", "The same climb in half the time.", { kick: "f:" + bars("X.......X.......X...X...X...X...", "X.X.X.X.X.X.X.X.XXXXXXXXXXXXXXXX"), clap: BACK }, 2],
    ["Triplet climb", "The third bar uses triplets before the blur.", { kick: [...beat("X...X...X...X...", "kick"), ...beat("X.X.X.X.X.X.X.X.", "kick", { at: 16 }), ...beat("X".repeat(12), "kick", { at: 32, step: 4 / 3 }), ...beat("X".repeat(24), "kick", { at: 48, step: 0.5 })] }],
    ["Half-bar gap", "The blur lasts two beats only, and the longer silence gives the drop kick more contrast.", { kick: [...beat("X...X...X...X...", "kick"), ...beat("X.X.X.X.X.X.X.X.", "kick", { at: 16 }), ...beat("X".repeat(16), "kick", { at: 32 }), ...beat("X".repeat(16), "kick", { at: 48, step: 0.5 })] }],
  ]),
  ...set("clap-build", 0, [
    ["Four-bar build", "Each rate lasts one bar.", { clap: "x...x...x...x... x.x.x.x.x.x.x.x. 6666666666666666 888888888888....", kick: bars(FOUR, FOUR, FOUR, "X...X...X...X...") }, 4],
    ["Kick holds on", "The kick stays for all eight bars until the last beat, which keeps a dance floor moving through the build.", { kick: turn(FOUR, "X...X...X.......", 7) }],
    ["Triplet crown", "The last bar of claps turns to triplets.", { clap: "s:" + bars(times("x.....x.....x.....x.....", 4), times("x..x..x..x..x..x..x..x..", 2), "x.x.x.x.x.x.x.x.x.x.x.x.", "xxxxxxxxxxxxxxxxxx......") }],
  ]),
  ...set("buzz-roll", 0, [
    ["Accented buzz", "Accents in threes inside a buzz at one pitch make a second rhythm.", { snare: "f:" + "844".repeat(20) + "...." }],
    ["One-bar buzz", "The buzz takes only the second bar, after a bar of backbeat.", { snare: "f:" + bars("........X...............X.......", "33333333444444445555555566667789") }],
    ["Halving buzz", "Sixteenth triplets, then thirty-seconds, in one bar each.", { snare: "s:" + bars("555555555555666666666666", "777777777777888888999999") }],
  ]),
  ...set("tom-roll", 0, [
    ["Half-bar gallop", "The gallop fills only the last two beats of four bars.", { tom: [...Array.from({ length: 8 }, (_, i): Note => [56 + i, 1, 41 + (i >> 1) * 2, i % 3 ? 82 : 118])], kick: turn(FOUR, "X...X...X...X...") }],
    ["Triplet tribe", "The toms run in triplets against the kick.", { tom: Array.from({ length: 48 }, (_, i): Note => [i * (4 / 3), 1, 41 + 2 * Math.floor(i / 12), i % 3 ? 76 : 116]) }],
    ["Call and response", "A high and a low drum trade beats.", { tom: Array.from({ length: 64 }, (_, i): Note => [i, 1, (i >> 2) % 2 ? 43 : 50, i % 4 ? 70 : 116]).filter(([s]) => s % 4 !== 1) }],
  ]),
  ...set("hat-roll", 0, [
    ["Triplet cascade", "Hats move through eighths, triplets and sextuplets in one bar.", { hat: "s:" + bars("x.....x.....x..x..xxxxxx", "x.....x..x..x.....xxxxxx") }],
    ["Thirty-second stutter", "Short bursts on the third beat only.", { hat: "f:x...x...x...x...xxxxxxxxx...x... x...x...x...x...x...x...x.xxxxxx" }],
    ["Open hat release", "An open hat ends each bar in place of the last roll.", { hat: "x.x.x.x.x.x.x...", ohat: "..............X." }],
  ]),
  ...set("riser-build", 0, [
    ["Four-bar build", "The same shape in half the length.", { snare: "f:" + bars("3.......3.......4.......4.......", "4...4...5...5...5...5...6...6...", "6.6.6.6.6.6.6.6.7.7.7.7.7.7.7.7.", "888888888888888899999999........"), riser: [[0, 60, 60, 110]], kick: bars(FOUR, FOUR, FOUR, REST) }, 4],
    ["Riser alone", "No roll, only kick and sweep, for a subtle build.", { snare: "" }],
    ["Restarting sweeps", "A new sweep starts every two bars, each one higher in level.", { riser: [0, 1, 2, 3].map((i): Note => [i * 32, 30, 60, 60 + i * 20]) }],
  ]),
} satisfies Record<string, Variation[]>;
