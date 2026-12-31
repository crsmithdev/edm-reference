// Variations of the basslines, by the id of the pattern they change. Each is a template written for this reference.
import { hits, line, repeat, type Note, type Variation } from "../../build/patterns.ts";
import { grid } from "./bass-grid.ts";

const v = (name: string, sum: string, bars: number, words: string, opts?: Parameters<typeof line>[1]): Variation => ({ name, sum, bars, parts: { bass: line(words, opts) } });
// a psytrance line, with the short notes of the family
const psy = (name: string, sum: string, bars: number, words: string) => v(name, sum, bars, words, { gap: 0.2 });
// a line with more than one grid, written beat by beat
const mix = (name: string, sum: string, bars: number, beats: string, gap = 0.2): Variation => ({ name, sum, bars, parts: { bass: grid(beats, gap) } });
const notes = (name: string, sum: string, bars: number, bass: Note[]): Variation => ({ name, sum, bars, parts: { bass } });
const x = (words: string, times: number) => Array(times).fill(words).join(" ");
// gives the three sixteenths after each kick their own lengths
const lengths = (a: number, b: number, c: number) => line(x(". A1 A1 A1", 4)).map(([s, , p, vel]): Note => [s, [a, b, c][(s % 4) - 1], p, vel]);

export default {
  "rolling-16ths": [
    psy("Gallop", "The first note after each kick drops out, so two notes skip into the next kick.", 1, x(". . A1 A1!", 4)),
    psy("Early gallop", "The last sixteenth drops out, which leaves air in front of each kick and sounds heavier.", 1, x(". A1! A1 .", 4)),
    psy("Split gallop", "Only the middle note drops out, so the two that remain bounce on each side of the offbeat.", 1, x(". A1 . A1!", 4)),
    psy("Accent after the kick", "The first of the three notes is loud, so the line seems to rebound off the kick.", 1, x(". A1! A1 A1", 4)),
    psy("Accent on the offbeat", "The middle note is loud, which lays an offbeat pulse over the roll.", 1, x(". A1 A1! A1", 4)),
    psy("Accent into the kick", "The last note is loud, so each group leans forward into the next kick.", 1, x(". A1 A1 A1!", 4)),
    psy("Travelling accent", "The accent sits on a different sixteenth in each beat, so a one-note line keeps changing.", 1, ". A1! A1 A1 . A1 A1! A1 . A1 A1 A1! . A1 A1! A1"),
    notes("Long middle note", "The middle note is twice as long as its neighbours, which gives a rubbery swing without moving a note.", 1, lengths(0.45, 0.95, 0.45)),
    notes("Notes that grow", "Each group goes from short to long, so the roll opens up toward the kick.", 1, lengths(0.35, 0.6, 0.95)),
    psy("Octave into the kick", "The last sixteenth of beats two and four jumps an octave and marks each half bar.", 1, x(". A1 A1 A1 . A1 A1 A2!", 2)),
    psy("Octave offbeat", "The middle note jumps an octave, so the offbeat rings out above the roll.", 1, x(". A1 A2! A1", 4)),
    psy("Dropped notes", "One note goes from beat two and another from beat four, and the holes add a groove.", 1, ". A1 A1 A1 . . A1 A1 . A1 A1 A1 . A1 . A1"),
    psy("Four-bar turnaround", "Three bars hold the root, then the last two beats climb to the third and fall from the octave.", 4, x(". A1 A1 A1", 14) + " . A1 A1 C2! . A2! G2 E2"),
    psy("Stop on bar four", "The last beat of every fourth bar is empty, so the next downbeat hits harder.", 4, x(". A1 A1 A1", 15) + " . . . ."),
    psy("Eight bars with a move", "Six bars hold the root, then two bars move up a minor third before the line comes home.", 8, x(". A1 A1 A1", 24) + " " + x(". C2 C2 C2", 8)),
    psy("Semitone answer", "Every second bar ends a semitone up, on the flat second of A Phrygian.", 2, x(". A1 A1 A1", 6) + " . A#1 A#1 A#1! . A#1 A#1 A#1!"),
  ],
  "psy-triplet": [
    mix("Triplet gallop", "Each beat is a kick and two triplet notes, a wider and slower lurch than the straight gallop.", 1, x(". E1 E1! |", 4)),
    mix("Triplet accent first", "The accent moves to the first triplet note, so the pair falls away from the kick.", 1, x(". E1! E1 |", 4)),
    mix("Every other beat", "Straight beats and triplet beats take turns, so the line limps inside one bar.", 1, x(". E1 E1 E1 | . E1 E1! |", 2)),
    mix("Triplet octave", "The second triplet note jumps an octave and gives each beat a bright tail.", 1, x(". E1 E2! |", 4)),
    mix("Sextuplet burst", "The last beat of bar four runs four notes in sixteenth triplets, a short roll into the next phrase.", 4, x(". E1 E1 E1 |", 15) + " . . E1 E1 E1 E1!", 0.12),
    mix("Thirty-second turnaround", "Bar four ends on a triplet beat and then a burst at double speed.", 4, x(". E1 E1 E1 |", 14) + " . E1 E1! | . . E1 E1 E1 E1 E2! E1", 0.12),
    mix("Triplet climb", "Five beats of triplets on the root lead to a climb through F and G in Phrygian.", 2, x(". E1 E1! |", 5) + " . F1 F1! | . G1 G1! | . F1 F1!"),
    mix("Triplets on bar seven", "Six straight bars make the two triplet bars at the end feel like a change of gear.", 8, x(". E1 E1 E1 |", 24) + x(" . E1 E1! |", 4) + x(" . F1 F1! |", 4)),
  ],
  "psy-gallop": [
    psy("Gallop with octave tail", "Every second beat throws its last note up an octave.", 1, x(". . F#1 F#1! . . F#1 F#2!", 2)),
    psy("Gallop to roll", "Three galloping bars open into a full three-note roll, which feels like a lift.", 4, x(". . F#1 F#1!", 12) + " " + x(". F#1 F#1 F#1!", 4)),
    psy("Gallop under chords", "The root moves to D and E over four bars, so the gallop carries a progression.", 4, x(". . F#1 F#1!", 8) + " " + x(". . D2 D2!", 4) + " " + x(". . E2 E2!", 4)),
    mix("Triplet tail", "The last beat of bar two turns to triplets and pulls against the gallop.", 2, x(". . F#1 F#1! |", 7) + " . F#1 A1!"),
  ],
  "fullon-bass": [
    psy("Octave on the last note", "The jump moves from the offbeat to the sixteenth before the kick, which drives harder.", 1, ". E1 E1 E2! . E1 E1 E2! . E1 E1 E2! . E1 D2 E2!"),
    psy("Third and fourth walk", "The root holds, and the end of each bar walks through G and A.", 4, x(x(". E1 E1 E2!", 3) + " . G1 A1 B1", 2) + " " + x(". E1 E1 E2!", 3) + " . D2 B1 A1 " + x(". E1 E1 E2!", 2) + " . G1 G1 G2! . A1 B1 D2"),
    psy("Melodic answer", "Bar one rolls low and bar two plays a tune in the upper octave.", 2, ". E1 E1 E2! . E1 E1 E1 . E1 E1 E2! . E1 E1 E1 . E2 G2 E2! . D2 E2 B1 . E2 F2 E2! . D2 B1 G1"),
    psy("Roll and gallop", "Beats with two notes and beats with three take turns under the same pitches.", 2, ". E1 E1 E2! . . E1 E2! . E1 E1 E2! . . G1 E1 . E1 E1 E2! . . E1 E2! . F1 F1 F2! . . F1 E2!"),
    mix("Triplet phrase end", "Bar four breaks into triplets that fall from the octave.", 4, x(". E1 E1 E2! |", 14) + " . E2 D2! | . B1 G1!"),
  ],
  "night-fullon": [
    psy("Tritone shadow", "Every fourth bar stabs C natural, a note outside F sharp Phrygian, for a darker edge at night.", 4, x(". F#1 F#2! F#1", 12) + " . F#1 F#2! F#1 . F#1 F#2 F#1 . C2 C3! C2 . F#1 G2 F#2"),
    psy("Semitone seesaw", "The root alternates between F sharp and G on every bar.", 4, x(x(". F#1 F#2! F#1", 4) + " " + x(". G1 G2! G1", 4), 2)),
    psy("Low and straight", "The octaves disappear and the line rolls low, which saves the jumps for later.", 2, x(". F#1 F#1 F#1!", 7) + " . G1 G1 E1!"),
  ],
  "twilight-creep": [
    psy("All gallop", "Every beat gallops, and only the pitch creeps.", 4, x(". . G1 G1!", 4) + " " + x(". . G1 G1!", 3) + " . . G1 G#1! " + x(". . G#1 G#1!", 4) + " . . G1 G1! . . G1 G1! . . B1 B1! . . G#1 G#1!"),
    psy("Falling end", "Each second bar slides down the scale from the octave.", 2, x(". G1 G1 G1", 4) + " . G1 G1 G2! . F2 D#2 D2 . C2 B1 G#1! . . G1 G#1!"),
    mix("Sextuplet creep", "The semitone arrives as a fast sextuplet at the end of bar two.", 2, x(". G1 G1 G1 | . . G1 G1! |", 3) + " . G1 G1 G1 | . . G#1 G#1 G#1 G#1!", 0.12),
  ],
  "prog-psy-bounce": [
    psy("Plain offbeat", "Only the offbeat note and one late pickup remain, the emptiest form of the bounce.", 2, ". . A1! - . . A1! - . . A1! - . . A1! A1 . . A1! - . . A1! - . . A1! - . . A1! G1"),
    psy("Double pickup", "Two short notes lead from each offbeat into the kick.", 1, x(". . A1! - . A1 A1 A1 . . A1! - . . A1 A1", 1)),
    psy("Third lift", "Bars three and four move to C and G, a slow change that suits long arrangements.", 4, x(". . A1! - . . A1! A1", 4) + " . . C2! - . . C2! C2 . . C2! - . . C2! C2 . . G1! - . . G1! G1 . . G1! - . G1 B1! D2"),
    psy("Stuttered fourth beat", "Three short notes replace the long one on the last beat of each bar.", 2, x(". . A1! - . . A1! A1 . . A1! - . A1! A1 A1", 2)),
  ],
  "goa-sequence": [
    psy("Octave weave", "Low root and upper melody alternate inside each beat.", 2, ". E1 E2! E1 . E1 F2! E1 . E1 G#2! E1 . F2 E2 D2 . E1 E2! E1 . E1 D2! E1 . E1 C2! E1 . B1 A1 G#1"),
    psy("Rising sequence", "One three-note shape climbs the mode over four bars and drops at the end.", 4, ". E1 F1 G#1! . E1 F1 G#1! . E1 F1 G#1! . E1 F1 G#1! . F1 G#1 A1! . F1 G#1 A1! . F1 G#1 A1! . F1 G#1 A1! . G#1 A1 B1! . G#1 A1 B1! . G#1 A1 B1! . G#1 A1 B1! . A1 B1 C2! . B1 C2 D2! . C2 D2 E2! . D2 G#1 F1"),
    mix("Triplet sequence", "The same mode in triplets, two notes to a beat, for a swaying section.", 2, ". E1 F1 | . G#1 A1! | . E1 F1 | . B1 A1! | . E1 F1 | . G#1 B1! | . C2 B1 | . G#1 F1!"),
  ],
  "dark-psy-bass": [
    psy("Tritone pairs", "Two beats on E and two on A sharp, a chromatic tritone that never resolves.", 2, x(x(". E1 E1 E1", 2) + " " + x(". A#1 A#1 A#1", 2), 2)),
    psy("Octave pings", "Single sixteenths jump an octave at odd places.", 2, ". E1 E1 E1 . E1 E2! E1 . E1 E1 E1 . E1 E1 E2! . E2! E1 E1 . E1 E1 E1 . E1 E2! E1 . F1 E2! F1"),
    mix("Stutter every bar", "Each bar ends at double speed, so the machine seems to jam.", 1, ". E1 E1 E1 | . E1 E1 E1 | . E1 E1 E1 | . . E1 E1 E1 E1 F1! F1", 0.12),
    mix("Triplet drag", "Bars three and four fall into triplets and feel slower at the same tempo.", 4, x(". E1 E1 E1 |", 8) + x(" . E1 E1! |", 7) + " . F1 A#1!"),
  ],
  "forest-growl": [
    psy("Slide on every beat", "Each beat slides up an octave, a constant yelping motion.", 1, ". D1!~ D2 D1 . D1!~ D2 D1 . D#1!~ D2 D1 . D1!~ D2 D1"),
    psy("Accents in threes", "An accent falls on every third note, so it walks across the beat.", 2, ". D1! D1 D1 . D1! D1 D1 . D1! D1 D1 . D1! D1 D1 . D1! D1 D1 . D1! D1 D1 . D1! D1 D1 . D1! D#1 D1!"),
    mix("Croaking triplets", "Triplet beats break into the roll and croak between two pitches.", 2, ". D1! D1 D1 | . D#1!~ D1 | . D1! D1 D1 | . G#1!~ D1 | . D1! D1 D1 | . D2!~ D1 | . D1! D1 D1 | . F1!~ D#1"),
  ],
  "hitech-stutter": [
    mix("Falling lasers", "Every second beat races down through the octave in thirty-seconds.", 1, ". F#1 F#1 F#1 | . . F#2 E2 C#2 B1 A1 G1! | . F#1 F#1 F#1 | . . F#2 D2 C2 A1 G1 F#1!", 0.12),
    mix("Breather", "Two plain bars on sixteenths, then two bars of bursts. The contrast is what makes the bursts sound fast.", 4, x(". F#1 F#1 F#1 |", 8) + x(" . . F#1 F#1 F#1 F#1 F#2! F#1 |", 7) + " . . C2 C2 C2 C2 C3! C2", 0.12),
    mix("Sextuplet engine", "Every beat is a sextuplet roll, with the octave as the only accent.", 1, ". . F#1 F#1 F#1 F#2! | . . F#1 F#2! F#1 F#1 | . . F#1 F#1 F#1 F#2! | . . G1 G2! F#1 F#2!", 0.12),
  ],
  "zenon-stop-start": [
    psy("Half-bar gaps", "Beats two and four lose most of their notes, so the groove breathes in halves.", 1, ". A1 A1 A1 . . . A1 . A1 A1 A1 . A1! . ."),
    psy("Ping and reply", "One upper note in bar one gets a low reply in bar two.", 2, ". A1 . A1 . . A1 A1 . A1 . A1 . . A2! . . A1 . A1 . . A1 A1 . A1 . A1 . E1 . G1"),
    psy("Five against four", "A note goes missing every fifth sixteenth, so the hole moves through the beat.", 2, ". A1 A1 A1 . . A1 A1 . A1 . A1 . A1 A1 . . A1 A1 A1 . . A1 A1 . A1 . A1 . A1 A1 ."),
  ],
  "acid-line": [
    v("Slides into accents", "Each accent is reached by a slide, so the filter yelps upward.", 1, "A1! A1 A1~ A2! . A1 C2~ E2! . A1 G1~ G2! A1 . D2~ E2!"),
    v("Octave leaps", "Low and high copies of the root trade places for a bouncing, rubbery line.", 1, "A1! A2 . A1 A3! . A1 A2 . A2! A1 . A1 A3 A2! ."),
    v("Three notes and rests", "Few notes and long gaps let the resonance and a delay do the talking.", 1, "A1! . . A1 . . C2~ A1! . . . . A2! . . ."),
    v("Semitone menace", "The line rubs A against the flat second, B flat, for a darker acid sound.", 1, "A1! A1 A#1~ A1 . A1 A#1! . A1 A1~ A2! . A#1 A1 G1~ A1!"),
    v("Four-bar climb", "The same opening repeats while the second half climbs higher in every bar.", 4, "A1! . A1 C2 A1 . A1! . A1 . E2 . D2! C2 A1 . A1! . A1 C2 A1 . A1! . C2~ D2 E2! . G2~ E2 D2 . A1! . A1 C2 A1 . A1! . E2~ G2! A2 . G2~ E2 D2 . A1! . A1 C2 A1 . A1! . A2! A2~ G2 E2~ D2! C2~ A1! G1"),
    mix("Triplet acid", "The line turns to triplets, a rolling gallop with slides inside each beat.", 1, "A1! A1~ A2! | A1 C2!~ A1 | A1! . E2!~ | G1 G2~ A2!", 0.15),
  ],
  "offbeat-bass": [
    v("Tight offbeat", "Very short notes leave wide gaps and make the kick sound larger.", 1, x(". . A1 .", 4), { gap: 0.4 }),
    v("Full offbeat", "Each note holds up to the next kick, a warmer and fuller pump.", 1, x(". . A1 -", 4), { gap: 0.1 }),
    v("Pickup on four", "An extra sixteenth before the downbeat pushes the loop around.", 1, ". . A1 - . . A1 - . . A1 - . . A1 A1", { gap: 0.2 }),
    v("Octave turn", "The offbeat jumps an octave at the end of each bar.", 2, x(". . A1 -", 3) + " . . A2 - " + x(". . A1 -", 3) + " . . G1 G2", { gap: 0.3 }),
    v("Follow the chords", "The same rhythm moves through A minor, F, C and G, a bar each.", 4, x(". . A1 -", 4) + " " + x(". . F1 -", 4) + " " + x(". . C2 -", 4) + " " + x(". . G1 -", 4), { gap: 0.3 }),
    v("Offbeat psy pickups", "A short sixteenth follows every second offbeat, as in slow psytrance.", 1, ". . A1 - . . A1 A1 . . A1 - . . A1 A1", { gap: 0.35 }),
  ],
  "sub-808": [
    { name: "Octave slides", sum: "Notes slide up an octave and back, the clearest 808 signature.", bars: 2, parts: { bass: line("A1 - - - - - A1~ A2 - - . . C2 - - - G1 - - - - . . G1~ G2 - G1~ G1 - - - -") } },
    { name: "Stabbed pattern", sum: "Short notes with rests, so the 808 bounces and the kick can breathe.", bars: 2, parts: { bass: line("A1 - . . . . A1 . . A1 - . . . . . A1 - . . . . A1 . . . C2 - . G1 . .") } },
    { name: "Falling phrase", sum: "Each long note sinks by a step, which sounds heavy and sad.", bars: 4, parts: { bass: line("A1 - - - - - - - - - - - - - . . G1 - - - - - - - - - - - - - . . F1 - - - - - - - - - - - - - . . E1 - - - - - - - G#1~ A1 - - - - - -") } },
    { name: "Triplet tail", sum: "The second bar ends on a triplet run, the usual trap turnaround.", bars: 2, parts: { bass: [...line("A1 - - - - - - . . . C2 - - - . . G1 - - - - - - ."), ...hits("xxxxxx", 33, { step: 4 / 3, at: 24 })] } },
    { name: "Late answer", sum: "Bar one holds still and bar two answers up high after the snare.", bars: 2, parts: { bass: line("A1 - - - - - - - - - - - - - . . A1 - - . . . . . . . E2~ D2 - C2~ A1 -") } },
  ],
  "wobble-bass": [
    { name: "Half notes that move", sum: "Two notes in the bar restart the envelope and add a tune to the wobble.", parts: { bass: line("A1 - - - - - - - C2 - - - G1 - - -"), sub: line("A1 - - - - - - - C2 - - - G1 - - -") } },
    { name: "Gated eighths", sum: "The held note is cut into eighths, so the wobble turns into a stutter.", parts: { bass: line(x("A1 .", 8)) } },
    { name: "Call and silence", sum: "The wobble speaks for half a bar and the sub alone carries the rest.", parts: { bass: line("A1 - - - - - - - . . . . . . . .") } },
    { name: "Semitone drop", sum: "The second bar falls to G sharp, a note outside A minor, then climbs back.", bars: 2, parts: { bass: line("A1 - - - - - - - - - - - - - - - G#1 - - - - - - - - - - - A1 - - -"), sub: line("A1 - - - - - - - - - - - - - - - G#1 - - - - - - - - - - - A1 - - -") } },
    { name: "Stabs and tail", sum: "Three short hits lead into a long note, a phrase that sounds spoken.", parts: { bass: line("A1 . A1 . . A1 . . C2 - - - - - - -") } },
  ],
  "log-drum": [
    { name: "Triple tap", sum: "Three quick hits end each bar, the rolling fill of the log drum.", parts: { logdrum: line(". . . A1 . . A2 . . . C2 - . . . . . . . G1 . . G2 . . . . . . A1 A1 A2") } },
    { name: "Question and answer", sum: "Bar one stays low and bar two answers an octave up.", parts: { logdrum: line(". . . A1 . . . . . . E1 - . . . . . . . A2 . . G2 . . E2 . . C2 . A1 .") } },
    { name: "Melodic run", sum: "The drum plays a falling tune through the chord tones.", parts: { logdrum: line(". . E2 . . D2 . . C2 . . A1 . . G1 . . . G2 . . E2 . . D2 . B1 . . G1 . .") } },
    { name: "Wide space", sum: "Three hits in two bars leave the piano alone and make each hit an event.", parts: { logdrum: line(". . . . . . A1 - . . . . . . . . . . . . . . . . . . G1 . . A2 . .") } },
    { name: "Four-bar build", sum: "Each bar adds a hit, and the last one rolls in sixteenths.", bars: 4, parts: { logdrum: line(". . . A1 . . . . . . C2 . . . . . . . . G1 . . G2 . . . C2 . . . . . . . A1 . . A2 . . C2 . . A1 . . . . . . . G1 . . G1 . G2 . A1 A1 . A2 A1 A2") } },
  ],
  "octave-bass": [
    v("High note first", "The top note lands on the beat and the low one answers, which feels lighter.", 1, "A2 . A1 . A2 . A1 . F2 . F1 . F2 . F1 .", { gap: 0.3 }),
    v("Sixteenth octaves", "The jump happens twice as fast and turns the line into a motor.", 1, x("A1 A2", 4) + " " + x("F1 F2", 4), { gap: 0.2 }),
    v("Galloping octaves", "A long low note and two short high ones give a horse-like gait.", 1, x("A1 - A2 A2", 2) + " " + x("F1 - F2 F2", 2), { gap: 0.25 }),
    v("Fifth in the middle", "A fifth between the octaves rounds the jump into a figure of three notes.", 1, "A1 . A2 . E2 . A2 . F1 . F2 . C2 . F2 .", { gap: 0.3 }),
    v("Four chords", "The octaves move through A minor, F, C and G, one bar each.", 4, x("A1 . A2 .", 4) + " " + x("F1 . F2 .", 4) + " " + x("C2 . C3 .", 4) + " " + x("G1 . G2 .", 3) + " G1 . B1 D2", { gap: 0.3 }),
  ],
  "reverse-bass": [
    v("Double pump", "Two short swells follow each kick, so the bass bounces.", 1, x(". . A1 A1", 4), { gap: 0.15 }),
    v("Melody per beat", "Each offbeat takes its own note, the way a hardstyle tune uses the bass.", 2, ". . A1 - . . A1 - . . C2 - . . E2 - . . D2 - . . D2 - . . C2 - . . B1 -"),
    v("Root under chords", "A minor, F, C and G take a bar each under the same swell.", 4, x(". . A1 -", 4) + " " + x(". . F1 -", 4) + " " + x(". . C2 -", 4) + " " + x(". . G1 -", 4)),
    v("Rolling end", "The last beat of bar two fills all three sixteenths and launches the next phrase.", 2, x(". . A1 -", 7) + " . C2 D2 E2"),
  ],
  "warped-bass": [
    v("Slide heavy", "Most notes glide into the next, the woozy speed garage bend.", 2, ". . A1~ A2 - . . A1~ . . C2~ B1 - . . . . . A1~ E2 . A1~ G1 - . . F1~ F2 . . . ."),
    v("Sparse stabs", "Four stabs in two bars leave the drums to carry the swing.", 2, ". . A1 . . . . . . . C2 - - . . . . . . . . . A1 . . . . . G1 - F1 -"),
    v("Octave bounce", "Low and high trade on the offbeats for a jumping feel.", 2, ". . A1 . . . A2 . . . A1 . . . A2 . . . A1 . . . A2 . . . G1 G2 . . F1 F2"),
    v("Reggae roll", "A longer tune with rests on the downbeats, after the reggae side of the style.", 4, ". . A1 - C2 - A1 . . . E2 - D2 - C2 . . . A1 - . . G1 - A1 - - - . . . . . . A1 - C2 - A1 . . . E2 - G2 - E2 . . . D2~ C2 . . A1~ G1 - . F1 - - . G1 -"),
  ],
  "organ-bass": [
    v("Skipping sixteenths", "Pairs of sixteenths trip over the beat, a garage skip.", 1, ". . A2 A2 . . . E3 . . G2 G2 . A2 . .", { swing: 0.25 }),
    v("Walking fifths", "Root, fifth and seventh take turns on the offbeats.", 2, ". . A2 . . . E3 . . . G3 . . . E3 . . . F2 . . . C3 . . . G2 . . . D3 ."),
    v("Ghosted bounce", "Quiet notes between the loud ones give the hands-on-keys feel.", 1, ". A2? A2! . . . E3! A2? . . G2! G2? . . G3! ."),
    v("Four-bar hook", "The organ becomes the tune and answers itself across four bars.", 4, ". . A2 A2 . . C3 . . . A2 . . E3 . . . . A2 A2 . . C3 . D3 . . C3 . A2 . . . . F2 F2 . . A2 . . . F2 . . C3 . . . . G2 G2 . . B2 . D3 . . G3 . . F3 D3"),
  ],
  "double-offbeat": [
    v("Octave second note", "The second note of each pair jumps an octave and sounds like a yelp.", 1, x(". . A1 A2!", 4), { gap: 0.2 }),
    v("Fifth second note", "The pair climbs a fifth, which makes a little tune at hard house speed.", 2, x(". . A1 E2!", 4) + " " + x(". . G1 D2!", 4), { gap: 0.2 }),
    v("Long then short", "The first note is held a little and the second clipped, for a swung feel without swing.", 1, x(". . A1 A1", 4), { gap: 0.35, swing: 0.3 }),
    v("Turnaround climb", "Bar four walks up the minor scale in pairs.", 4, x(". . A1 A1!", 12) + " . . A1 A1! . . C2 C2! . . D2 D2! . . E2 G2!", { gap: 0.2 }),
  ],
  "donk-bass": [
    v("Double donk", "A second quick note follows each answer, so the donk chatters.", 2, ". . A2 A2 . . A2 . . . C3 C3 . . C3 . . . G2 G2 . . G2 . . . E2 E2 . . G2 ."),
    v("Octave donk", "Low and high donks trade places for a bouncier hook.", 2, ". . A2 . . . A3 . . . C3 . . . C4 . . . G2 . . . G3 . . . E2 . . . E3 ."),
    v("Four-bar tune", "The donk sings a longer melody that ends on a rising pickup.", 4, ". . A2 . . . C3 . . . E3 . . . C3 . . . D3 . . . C3 . . . A2 . . . . . . . F2 . . . A2 . . . C3 . . . A2 . . . G2 . . . B2 . . . D3 . . . E3 G3"),
    v("Gap before the hook", "The third beat is silent, and the two notes after it sound twice as cheeky.", 1, ". . A2 . . . A2 . . . . . . C3 D3 E3"),
  ],
  "moroder-pulse": [
    v("Fifth in the cycle", "A fifth joins the octave, so the pulse rocks across three notes.", 2, "A1 . A2 . E2 . A2 . A1 . A2 . E2 . A2 . F1 . F2 . C2 . F2 . G1 . G2 . D2 . G2 ."),
    v("Chord every bar", "The busier chorus form changes root on every bar.", 4, x("A1 . A2 .", 4) + " " + x("F1 . F2 .", 4) + " " + x("C2 . C3 .", 4) + " " + x("G1 . G2 .", 4)),
    v("Missing eighths", "Gaps let the delay repeat stand alone.", 2, "A1 . A2 . . . A2 . A1 . . . A1 . A2 . C2 . C3 . . . C3 . D2 . . . D2 . D3 ."),
  ],
  "steady-eighths": [
    v("Octave on the last eighth", "The bar ends an octave up and tips into the next one.", 2, x("A1 -", 7) + " A2! - " + x("F1 -", 4) + " " + x("G1 -", 3) + " G2! -", { gap: 0.3 }),
    v("Early change", "Each new root arrives an eighth early, which leans forward.", 2, x("A1 -", 7) + " F1! - " + x("F1 -", 3) + " " + x("G1 -", 4) + " A1! -", { gap: 0.3 }),
    v("Empty downbeat", "The first eighth is missing, so the line floats behind the kick.", 2, ". . " + x("A1 -", 7) + " . . " + x("F1 -", 3) + " " + x("G1 -", 4), { gap: 0.3 }),
    v("Sixteenth pickups", "Two quick notes lead into every second beat.", 2, x("A1 - A1 - A1 - A1 A1", 2) + " F1 - F1 - F1 - F1 F1 G1 - G1 - G1 - G1 B1", { gap: 0.2 }),
    v("Four chords", "The pulse walks A minor, F, C and G at a bar each.", 4, x("A1 -", 8) + " " + x("F1 -", 8) + " " + x("C2 -", 8) + " " + x("G1 -", 8), { gap: 0.3 }),
  ],
  "ebm-sequence": [
    v("Octave machine", "Root and octave alternate in a fixed, marching cell.", 1, "E1! E1 E2 E1 E1! E2 E1 E2 E1! E1 E2 E1 G1! G2 D1 D2", { gap: 0.25 }),
    v("Three-step cell", "A three-note group repeats against four beats, so the accent keeps shifting.", 1, "E2! E1 E1 E2! E1 E1 E2! E1 E1 E2! E1 E1 E2! E1 G1 D1", { gap: 0.25 }),
    v("Semitone second bar", "Bar two sits on F, the flat second, for a colder turn.", 2, "E1! E1 . E1 E1 E2! . E1 E1! E1 . E1 G1 . E1 D1 F1! F1 . F1 F1 F2! . F1 F1! F1 . F1 E1 . D1 E1", { gap: 0.25 }),
    v("Stop-start", "Rests cut the sequence into shouted phrases.", 1, "E1! E1 E1 . . . E1 E1 E1! . . G1 . A1 . .", { gap: 0.3 }),
    v("Body music climb", "The last beat of bar four climbs to the fifth.", 4, x("E1! E1 . E1 E1 E2! . E1", 7) + " E1! G1 A1 B1 D2! B1 A1 G1", { gap: 0.25 }),
  ],
  "root-flourish": [
    v("Syncopated push", "The roots arrive off the beat, so the line leans ahead of the kick.", 2, ". . A1 - - . . A1 . . A1 . - . G1 . . . F1 - - . . F1 . . G1 - - . A1 G1", { gap: 0.15 }),
    v("Fifth answer", "Each bar ends with the fifth and the octave of its chord.", 2, "A1 - . A1 . . A1 - . . A1 . E2 . A2 . F1 - . F1 . . F1 - G1 - . G1 . D2 . G2", { gap: 0.1 }),
    v("Four-bar run", "Three plain bars make the long run in bar four stand out.", 4, x("A1 - . A1 . . A1 - A1 . . A1 . . . .", 3) + " A1 - . A1 . . A1 - C2 D2 E2 G2 E2 D2 C2 B1", { gap: 0.1 }),
    v("Held and late", "Long roots with one short note at the end, for a breakdown.", 2, "A1 - - - - - - - - - - - . . A1 . F1 - - - - - - - G1 - - - - . A1 .", { gap: 0.1 }),
  ],
  "disco-walk": [
    v("Broken octaves", "Root and octave on eighths with a walk at the end of the bar.", 2, "A1! . A2 . A1 . A2 . A1 . A2 . E2 G2 . A2 D2! . D3 . D2 . D3 . E2 . E3 . E2 G2 G#2 .", { gap: 0.15 }),
    v("Octave pops with ghosts", "A quiet dead note before each high pop makes the fingers audible.", 2, "A1! . A1? A2 . A1? . G1 A1 . A1? A2 . E2 G2 . D2! . D2? D3 . D2? . C2 D2 . D2? D3 . C3 A2 .", { gap: 0.3 }),
    v("Chromatic approach", "Chromatic notes slip into each chord tone from below.", 2, "A1! - . G#1 A1 . . B1 C2 . . D#2 E2 - . . D2! - . C#2 D2 . . E2 F2 . F#2 . G2 . G#2 .", { gap: 0.15 }),
    v("Verse with space", "Fewer notes leave room for a vocal.", 2, "A1! - - . . . . A1 . . G1 - A1 . . . D2! - - . . . . D2 . . C2 - D2 . E2 .", { gap: 0.15 }),
    v("Four-bar journey", "The line climbs for two bars and walks back down for two.", 4, "A1! . C2 . D2 . E2 . G2 . A2 . G2 E2 . . D2! . F2 . G2 . A2 . C3 . D3 . C3 A2 . . G2! . E2 . D2 . C2 . A1 . . C2 . D2 . E2 D2! . C2 . A1 . G1 . E1 . G1 A1 . . . G#1", { gap: 0.2 }),
  ],
  "on-the-one": [
    v("Slap octaves", "Octave pops answer the heavy first note.", 2, "E1! - - - . . E2? . . E2? . D2 E2 . . . E1! - - - . . E2? . D2? E2? . B1 D2 E2 . ."),
    v("Mostly air", "Two ghost notes are all that stay, the last one a chromatic D sharp, and the groove gets deeper.", 2, "E1! - - - - . . . . . . . . . D2? E2? E1! - - - - . . . . . . . . B1? D2? D#2?"),
    v("Chromatic walk up", "The end of bar two climbs by semitones into the next downbeat.", 2, "E1! - - - . E2 . . D2 . B1 . . G1 A1 . E1! - - - . . G1 . A1 . A#1 . B1 C2 C#2 D2"),
    v("Sliding answers", "Each answer slides, which gives the rubber sound of a synth bass.", 2, "E1! - - - . . D2~ E2 . . G1~ A1 . . . . E1! - - - . . B1~ E2 . . D2~ B1 . A1~ G1 ."),
  ],
  "jack-ostinato": [
    v("Octave jack", "The second note of the figure jumps an octave.", 1, "A1 . . A2 . . C2 . . A1 . . G2 . A1 ."),
    v("Busier jack", "Two extra sixteenths make the figure chatter.", 1, "A1 A1? . A1 . . C2 C2? . A1 . . G1 . A1 A1?"),
    v("Three-step jack", "A note every three sixteenths runs over the bar line and moves the figure against the kick.", 2, "A1 . . A1 . . C2 . . A1 . . G1 . . A1 . . C2 . . A1 . . G1 . . A1 . . C2 ."),
    v("Call and answer", "Bar two answers the figure with a falling tail.", 2, "A1 . . A1 . . C2 . . A1 . . G1 . A1 . A1 . . A1 . . C2 . . E2 . D2 . C2 . G1"),
    v("Swung jack", "Swing on the offbeat sixteenths changes a stiff figure into a shuffle.", 1, "A1 . . A1 . A1 C2 . . A1 . A1 G1 . A1 .", { swing: 0.3 }),
  ],
  "slap-pluck": [
    v("Octave slap", "The second note of each pair jumps an octave for a brighter bounce.", 2, ". . F1 F2 . . F1 . . . F1 F2 . . F1 G1 . . C#2 C#3 . . C#2 . . . D#2 D#3 . . C2 ."),
    v("One per gap", "A single pluck on each offbeat, the darkest and emptiest form.", 2, x(". . F1 .", 6) + " . . F1 . . . G#1 ."),
    notes("Triplet skip", "A triplet pickup replaces the last pair of each bar.", 2, [...line(". . F1 . . . F1 . . . F1 . . . . . . . C#2 . . . D#2 . . . C2 ."), ...[12, 28].flatMap((at, i) => hits(".xx", i ? 36 : 29, { step: 4 / 3, at }))]),
    v("Rising answer", "Bar two climbs the F minor scale and resolves on the next downbeat.", 2, ". . F1 F1 . . F1 . . . F1 F1 . . F1 . . . G#1 G#1 . . A#1 . . . C2 C2 . C#2 . D#2"),
  ],
  "bass-house-answer": [
    { name: "Stutter call", sum: "The call stutters in sixteenths and the answer stays long.", parts: { bass: line("F1! F1 F1 . F2 . . . G#1 - - . . . . . F1! F1 F1 . F2 . . . C2~ B1 - - - . . .") } },
    { name: "Higher answer", sum: "Bar two replies an octave up, so the two voices are easy to tell apart.", parts: { bass: line("F1! - . . F1 . . . G#1 - - . . . . . F2! - . F2 . . G#2 . F2~ D#2 - . C2 . . .") } },
    { name: "Drop the one", sum: "No bass lands on the first beat of bar two, and the gap makes the answer jump out.", parts: { bass: line("F1! - . F2 . F1 . . G#1 - - . . . . . . . . . . F1 . F2 C2~ B1 - - A#1 . G#1 .") } },
    { name: "Four-bar switch", sum: "The last bar trades both voices for a rising run, with a chromatic E at the top.", bars: 4, parts: { bass: line(x("F1! - . F2 . F1 . . G#1 - - . . . . .", 3) + " F1 . G1 . G#1 . A#1 . C2 . C#2 . D#2 . E2 ."), sub: line(x("F1 - . . . F1 . . G#1 - - . . . . .", 3) + " F1 - - - G#1 - - - C2 - - - D#2 - - -") } },
  ],
  "walking-bass": [
    v("Two feel", "A note every half bar, as a jazz player does under a theme.", 2, "G1 - - - - - - - D2 - - - - - - - C2 - - - - - - - D2 - - - - - - -", { gap: 0.6 }),
    v("Swung skips", "A quiet swung note leads into every second beat.", 2, "G1 - - - B1 - . B1 D2 - - - E2 - . E2 F2 - - - E2 - . E2 D2 - - - C#2 - . D2", { gap: 0.5 }),
    v("Chromatic walk", "Semitone approach notes join the chord tones into one smooth climb and fall.", 2, "G1 - - - A1 - - - A#1 - - - B1 - - - C2 - - - B1 - - - A#1 - - - A1 - - -", { gap: 0.6 }),
    v("Four-bar turnaround", "The line climbs to the top and walks home through the dominant.", 4, "G1 - - - B1 - - - D2 - - - E2 - - - F2 - - - E2 - - - D2 - - - B1 - - - C2 - - - E2 - - - G2 - - - E2 - - - D2 - - - C2 - - - A1 - - - F#1 - - -", { gap: 0.6 }),
  ],
  "dub-bass": [
    v("Steppers", "Notes sit on the beats and march under a four-beat kick.", 2, ". . . . A1 - - - C2 - - - E1 - - - A1 - - - . . . . G1 - - - E1 - - -"),
    v("Almost empty", "Two notes in two bars leave the echo to fill the space.", 2, ". . . . A1 - - - - - - . . . . . . . . . . . . . E1 - - - - - . ."),
    v("Bubbling answer", "Short repeated notes bubble at the end of each bar.", 2, ". . . . A1 - - - C2 - - . E2 E2 . . . . . . G1 - - - A1 . A1 . E1 . . ."),
    v("Long melody", "A four-bar tune that rests on a different beat each time.", 4, ". . . . A1 - - - C2 - D2 - E2 - - - . . D2 - C2 - A1 - - - . . . . . . . . . . G1 - A1 - C2 - - - A1 - - - . . G1 - E1 - - - G1 - - - A1 - - -"),
  ],
  "jungle-sub": [
    v("Sliding phrase", "The sub slides into its long notes, a smoother, darker line.", 2, "A1 - - - - - E1~ A1 - - . . C2~ G1 - - - A1 - - - - - E2~ D2 - - C2~ A1 - - -"),
    v("Offbeat skank", "Short notes on the offbeats lock to a reggae guitar chop.", 2, x(". . A1 -", 3) + " . . C2 - " + x(". . G1 -", 3) + " . . E1 -"),
    v("Drop-out bar", "Bar two is nearly silent and lets the breaks take over.", 2, "A1 - - - - - . A1 - - C2 - - - G1 - . . . . . . . . . . . . E1 - - -"),
    v("Four-bar tune", "A longer melody with a rising last bar, in the manner of a reggae riddim.", 4, "A1 - - - - - - - C2 - - - A1 - - - E2 - - - D2 - - - C2 - - - - - - - F1 - - - - - - - A1 - - - F1 - - - G1 - - - B1 - - - D2 - - - E2 - - -"),
  ],
  "liquid-roller": [
    v("Long and warm", "Held notes make a pad-like low end for a vocal section.", 2, "A1 - - - - - - - - - C2 - - - - - D2 - - - - - - - - - F1 - - - G1 -"),
    v("Busy roller", "More sixteenths push the line while the snare hits stay clear.", 2, "A1 - A1 . . A1 A1 . A1 . A1 A1 . . C2 A1 D2 - D2 . . D2 D2 . F1 . F1 F1 . . G1 A1"),
    v("Octave slides", "Slides to the octave give the soulful lift of liquid.", 2, "A1 - - . . . A1~ A2 - - . . . . G1~ E1 F1 - - . . . F1~ F2 - - . . . . G1~ G2"),
    v("Chord walk", "The root follows F, G, A minor and E over four bars.", 4, "F1 - - . . . F1 F1 - . F1 - . . A1 C2 G1 - - . . . G1 G1 - . G1 - . . B1 D2 A1 - - . . . A1 A1 - . A1 - . . C2 E2 E1 - - . . . E1 E1 - . E1 - . . G#1 B1"),
  ],
  "miami-boom": [
    v("Falling boom", "A long slide down an octave closes each two bars.", 2, "F1! - - - - . F1 - - . F1 - - - . . F1 - - - - . F2~ F1 - - - - - - - -"),
    v("Rapid fire", "Sixteenth repeats at the end of the bar make the speakers flutter.", 2, "F1! - - - - . F1 - - . F1 F1 F1 F1 F1 F1 F1! - - - - . F1 - - . G#1 G#1 G#1 G#1 A#1 A#1"),
    v("Two-note hook", "A fourth above the root makes a tune that a car stereo can carry.", 2, "F1! - - - - . A#1 - - . F1 - - - . . F1! - - - - . A#1 - - . C2 - - - . ."),
    v("Electro syncopation", "The boom lands between the beats in the older electro manner.", 2, "F1! - - . . . F1 - . F1 . . . . F1 . F1! - - . . . F1 - . . G#1 - . . D#1 ."),
  ],
  "footwork-sub": [
    { name: "Triplet bursts", sum: "Runs of even triplets break the pattern of threes.", parts: { bass: [...line("E1 - . E1 - . G1 - . . . . . . . ."), ...hits("xxxxxx", 28, { step: 4 / 3, at: 8 }), ...line("E1 - . E1 - . A1 - . . . . . . . .").map(([s, d, p, vel]): Note => [s + 16, d, p, vel]), ...hits("xxxxxx", 31, { step: 4 / 3, at: 24 })] } },
    v("Low and high", "The root answers itself an octave up.", 2, "E1 - . E2 - . E1 - . E2 . . . . . . E1 - . E2 - . G1 - . G2 - . D2 - . ."),
    v("Hold then burst", "A long first bar makes the burst in the second bar hit harder.", 2, "E1 - - - - - - - - - - - . . . . E1 E1 E1 . E1 E1 E1 . G1 G1 G1 . A1 A1 A1 ."),
    v("Three-step loop", "One note every three sixteenths, straight through both bars.", 2, "E1 - . E1 - . E1 - . G1 - . E1 - . D1 - . E1 - . E1 - . A1 - . G1 - . E1 ."),
  ],
  "tresillo-bass": [
    v("Fifth on the short note", "The third hit of each group jumps to the fifth and lifts into the next.", 2, "A1 - - A1 - - E2 - F1 - - F1 - - C2 - C2 - - C2 - - G2 - G1 - - G1 - - D2 -", { gap: 0.3 }),
    v("Cinquillo", "Five hits in the half bar give a busier Caribbean figure.", 2, "A1 - A1 A1 . A1 A1 . F1 - F1 F1 . F1 F1 . C2 - C2 C2 . C2 C2 . G1 - G1 G1 . G1 G1 .", { gap: 0.3 }),
    v("Dembow lock", "Bass hits copy the snare, for a harder reggaeton push.", 2, ". . . A1 . . A1 . . . . A1 . . A1 . . . . F1 . . F1 . . . . G1 . . G1 .", { gap: 0.15 }),
    v("Moombahton slides", "Each group slides up into its last hit.", 2, "A1 - - A1 - - A1~ A2 F1 - - F1 - - F1~ F2 C2 - - C2 - - C2~ C3 G1 - - G1 - - G1~ G2"),
  ],
  "cumbia-bass": [
    v("Root and fifth", "A plain alternation that leaves the most room.", 2, "A1 - - - E2 - - - A1 - - - E2 - - - E1 - - - B1 - - - E1 - - - B1 - - -", { gap: 0.4 }),
    v("Walk to the next chord", "The last beat climbs step by step into the change.", 2, "A1 - - - C2 - E2 - A1 - - - B1 - D2 - E1 - - - G#1 - B1 - E1 - - - F#1 - G#1 -", { gap: 0.4 }),
    v("Syncopated push", "The second note comes a sixteenth early, a modern club form.", 2, "A1 - - . . . . C2 . . E2 . A2 . . . E1 - - . . . . G#1 . . B1 . E2 . . .", { gap: 0.2 }),
  ],
  "jump-up-foghorn": [
    v("Octave honk", "The horn leaps an octave on its second word.", 2, "F1! - - - . . F2 - - - F1~ F1 - - - . F1! - - - . . F2 - - - . . . . . ."),
    v("Bouncing horn", "Short honks on the offbeats make it hop.", 2, ". . F1 - . . F1 - . . G#1 - . . F1 . . . F1 - . . F1 - . . B1~ C2 - - . ."),
    v("Triplet reply", "Bar two answers the long note in triplet time.", 2, "F1! - - - - - - - . . . . . . . . F1 - . F1 - . G#1 - . F1 - . . . . ."),
    v("Sliding horn", "Slides join the notes into one long complaint.", 2, "F1!~ - - G#1 - - F1 - - - E1~ F1 - - . . C2~ - - F1 - - . . G1~ G#1 - - . . . ."),
  ],
  "neuro-bass": [
    { name: "Triplet words", sum: "The second bar speaks in triplets over the straight drums, with a chromatic A sharp.", parts: { bass: grid("E1! E1 E1 | E1 . E1 | G1~ E1 | . E1 | E1! E1 E1 | A#1~ A1 E1 | E2 . E1 | D1! . .", 0.15) } },
    { name: "Long snarl", sum: "Two held notes with slides give the filter time to move.", parts: { bass: line("E1! - - - - - G1~ E1 - - - - . . . . E1! - - - - - A#1~ A1 - - - E1 - . . ."), sub: line("E1 - - - - - E1 - - - - - . . . . E1 - - - - - E1 - - - E1 - . . . .") } },
    { name: "Machine gun end", sum: "The phrase ends in repeated sixteenths that cut off before the loop.", parts: { bass: line("E1! - . E1 . . G1~ E1 - . E1 F1 . . E2 . E1 E1 E1 E1 E1 E1 E1 E1 F1 F1 A#1 A#1 E2! . . .") } },
    { name: "Chromatic fall", sum: "The words step down by semitones, outside the key on purpose.", parts: { bass: line("B1! - . B1 . . A#1~ A1 - . . . . . . . G#1! - . G#1 . . G1~ F#1 - . F1 - E1 - . .") } },
  ],
  "riddim-triplet": [
    { name: "Answer on the third", sum: "The second half of the bar replies a minor third up.", parts: { bass: line("F1! F1 . F1 F1 . G#1! G#1 . G#1 G#1 .", { step: 4 / 3, gap: 0.2 }) } },
    { name: "Double triplets", sum: "Sixteenth triplets double the rate in the second half.", parts: { bass: grid("F1! F1 . | F1 F1 . | F1! F1 F1 F1 F1 F1 | G#1 G#1 G#1 F1 . .", 0.12), sub: line("F1 - - - - - - - F1 - - - G#1 - - -") } },
    { name: "Long and choke", sum: "One held wub is choked into triplets, a two-bar question and answer.", bars: 2, parts: { bass: [...line("F1! - - - - - - - - - - . . . . ."), ...line("F1 F1 F1 . G#1 . F1 F1 F1 . E1 .", { step: 4 / 3, gap: 0.2 }).map(([s, d, p, vel]): Note => [s + 16, d, p, vel])], sub: line("F1 - - - - - - - - - - . . . . . F1 - - - - - - - G#1 - - - E1 - - -") } },
    { name: "Every other triplet", sum: "Half of the hits drop out and the holes become the hook.", parts: { bass: line("F1! . . F1 . . F1! . . G#1 F1 .", { step: 4 / 3, gap: 0.2 }) } },
  ],
  "cut-up-bass": [
    { name: "Trade by the half bar", sum: "The two sounds take turns every half bar, so each is heard clearly.", parts: { saw: line("E1! - . E1 . . G1 - . . . . . . . . E1! - . E1 . . A1 - . . . . . . . ."), slap: line(". . . . . . . . E2 . E3 . D3 E2 G2 E3 . . . . . . . . E2 . E3 . B2 B2 D3 E3") } },
    { name: "Stutter end", sum: "The last beat repeats one slice in sixteenths.", parts: { saw: line("E1! - . . E1 . . G1 - . . E1 . . . . E1! - . . E1 . . A1 - . . . . . . ."), slap: line(". . . E2 . . E3 . . . D3 . . E2 G2 E3 . . . E2 . . E3 . . . . . E3 E3 E3 E3") } },
    { name: "Holes", sum: "Half of the slices go, and the silence sounds like an edit.", parts: { saw: line("E1! - . . . . . G1 - . . . . . . . E1! - . . . . . . . . . . D2~ B1 G1 ."), slap: line(". . . . . . E3 . . . . . . . . E3 . . . E2 . . . . . . . . . . . .") } },
  ],
  "rumble": [
    v("Triplet rumble", "The echo rolls in triplets, a looser and more swinging low end.", 1, ". E1 E1 . E1 E1 . E1 E1 . E1 F1", { step: 4 / 3 }),
    v("Swell toward the kick", "Each tail gets longer as it nears the next kick, like a reverb that opens.", 1, x(". E1? E1 - ", 4), { gap: 0.1 }),
    v("Gallop rumble", "The first sixteenth stays empty, so each kick has a clean tail before the rumble arrives.", 1, x(". . E1 E1", 4)),
    v("Offbeat bloom", "One long swell per beat gives a slower, heavier breathing.", 1, x(". . E1 -", 4)),
    v("Two-bar lift", "The second bar rises a semitone at the end and falls back on the loop.", 2, x(". E1 E1 E1", 7) + " . F1 F1 G1"),
    v("Broken rumble", "Holes in every second beat turn the echo into a groove.", 2, ". E1 E1 E1 . . . E1 . E1 E1 E1 . . E1 . . E1 E1 E1 . . . E1 . E1 E1 E1 . E1 . F1"),
  ],
  "tuned-kick": [
    { name: "Four-bar anthem", sum: "The kick sings a full phrase over A minor, F, C and G.", bars: 4, parts: { kick: [33, 33, 36, 40, 29, 29, 33, 36, 36, 36, 40, 43, 31, 31, 35, 38].map((p, i): Note => [i * 4, 3.4, p, 120]) } },
    { name: "Double hit ending", sum: "The last beat splits into two short kicks.", parts: { kick: [...[33, 33, 33, 33, 29, 29, 31].map((p, i): Note => [i * 4, 3.4, p, 120]), [28, 1.8, 31, 120], [30, 1.8, 31, 120]] } },
    { name: "Gallop kicks", sum: "Every second beat adds a short kick before the next one.", parts: { kick: [33, 33, 29, 31].flatMap((p, i): Note[] => [[i * 8, 3.4, p, 120], [i * 8 + 4, 1.8, p, 120], [i * 8 + 6, 1.8, p, 120]]) } },
    { name: "Raw descent", sum: "The melody falls by semitones, outside the key, for a rawstyle edge.", parts: { kick: [33, 33, 32, 32, 31, 31, 30, 28].map((p, i): Note => [i * 4, 3.4, p, 120]) } },
  ],
  "melodic-trance-bass": [
    v("Held offbeats", "Long plain offbeats for a breakdown that returns.", 4, x(". . A1 -", 4) + " " + x(". . F1 -", 4) + " " + x(". . C2 -", 4) + " " + x(". . G1 -", 4), { gap: 0.1 }),
    v("Gallop pickups", "Two sixteenths lead into each kick, so the chorus lifts.", 4, x(". . A1 A1", 4) + " " + x(". . F1 F1", 4) + " " + x(". . C2 C2", 4) + " " + x(". . G1 G1", 3) + " . . G1 B1", { gap: 0.25 }),
    v("Octave sparkle", "The last pickup of each bar jumps high.", 4, x(". . A1 - . . A1 - . . A1 - . . A1 A2", 1) + " " + x(". . F1 - . . F1 - . . F1 - . . F1 F2", 1) + " " + x(". . C2 - . . C2 - . . C2 - . . C2 C3", 1) + " " + x(". . G1 - . . G1 - . . G1 - . . G1 G2", 1), { gap: 0.3 }),
  ],
  "uplifting-roll-bass": [
    v("Roll on the root", "No octaves, which leaves the middle of the mix to the lead.", 4, x(". A1 A1 A1", 4) + " " + x(". F1 F1 F1", 4) + " " + x(". C2 C2 C2", 4) + " " + x(". G1 G1 G1", 4), { gap: 0.25 }),
    v("Gallop for the build", "Two notes a beat hold back energy before the drop.", 4, x(". . A1 A2", 4) + " " + x(". . F1 F2", 4) + " " + x(". . C2 C3", 4) + " " + x(". . G1 G2", 4), { gap: 0.25 }),
  ],
  "three-step-techno": [
    notes("Gaps in the cycle", "Every fourth note of the cycle is missing, so the pattern takes longer to repeat.", 3, Array.from({ length: 16 }, (_, i): Note => [i * 3, 1.6, 33, 100]).filter((_, i) => i % 4 !== 3)),
    notes("Octave turn", "Every third note of the cycle jumps an octave.", 3, Array.from({ length: 16 }, (_, i): Note => [i * 3, 1.6, i % 3 === 2 ? 45 : 33, 100])),
    notes("Five-step cycle", "A note every five sixteenths makes a slower, wider drift.", 5, Array.from({ length: 16 }, (_, i): Note => [i * 5, 2.6, i % 8 === 7 ? 36 : 33, 100])),
  ],
  "deep-house-bass": [
    v("Stabbed roots", "Short notes replace the long ones and leave the chords in charge.", 4, x(". . F1 . . . . F1 . . . . . . C2 .", 2) + " " + x(". . C#2 . . . . C#2 . . . . . . G#1 .", 2), { gap: 0.3 }),
    v("Octave bounce", "The offbeats jump an octave for a warmer peak-time feel.", 4, x(". . F1 . . . F2 . . . F1 . . . F2 .", 2) + " " + x(". . C#1 . . . C#2 . . . C#1 . . . C#2 .", 2), { gap: 0.2 }),
  ],
  "tech-house-bounce": [
    v("Triplet fill", "The last beat of bar two turns to triplets.", 2, ". . G1! G1? . . G1 . . G1? G1! . . A#1 . D2? . . G1! G1? . . G1 . . G2! F2? . D2 D#2 E2 F2", { swing: 0.12 }),
    v("Two knocks", "Only two knocks a half bar, for a minimal groove.", 2, ". . G1! . . . G1? . . . G1! . . . . . . . G1! . . . G1? . . . A#1! . . G1 . .", { swing: 0.12 }),
    v("Rolling octave", "Constant sixteenths between the kicks with the octave on the offbeat.", 1, x(". G1? G2! G1?", 4), { swing: 0.12 }),
  ],
  "uk-bassline-jump": [
    v("Octave riff", "The tune is one note thrown between two octaves.", 2, "F1 . F2! . F1 F2 . F1 . F2 . . F1~ F2 . . G#1 . G#2! . G#1 G#2 . G#1 . G2 . . D#2~ D#1 . .", { swing: 0.2, gap: 0.3 }),
    v("Stabbed question", "Half the notes go, which leaves room for a vocal chop.", 2, "F1 . F2! . . . . . . . . . C2~ A#1 . . F1 . F2! . . . . . G#1~ A#1 - - . . . .", { swing: 0.2 }),
  ],
  "two-step-sub": [
    v("Sliding answer", "Each phrase ends with a slide, which makes the sub talk.", 2, "F1 - - . . . . F1~ G#1 - . . C2~ A#1 . . . . F1 - . F2~ D#2 - . . C2~ G#1 - . . .", { swing: 0.25 }),
    v("Long and low", "One note a half bar for the darker end of garage.", 2, "F1 - - - - - . . D#1 - - - - - . . C#1 - - - - - . . C1 - - - E1 - . .", { swing: 0.25 }),
  ],
  "reese-roller": [
    v("Reese stabs", "Short hits with rests make the same sound urgent.", 2, "F1 - . . . . F1 - . . G#1 - . . . . F1 - . . . . F1 - . . D#1 - . E1 . ."),
    v("Two-step motion", "The notes change with the kick, on the first beat and before the third.", 2, "F1 - - - - - - - - - C2 - - - - - A#1 - - - - - - - - - G#1 - - - - -"),
  ],
  "dubstep-answer": [
    { name: "Triplet drop", sum: "Every call and answer stays in triplets, a heavier and more even drop.", bars: 2, parts: { bass: grid("E1! E1 E1 | E1 E1 . | G1! G1 G1 | . . . | E2! E2 E2 | D2 D2 . | A#1! A#1 A#1 | . . .", 0.15), sub: line("E1 - - - - - - - G1 - - - . . . . E1 - - - D1 - - - A#1 - - - . . . .") } },
    { name: "Long call", sum: "One slow filter sweep calls, and fast sixteenths answer.", bars: 2, parts: { bass: line("E1! - - - - - - - . . . . . . . . G1 G1 G1 G1 E2 E2 E2 E2 D2 . D2 . . . . ."), sub: line("E1 - - - - - - - . . . . . . . . G1 - - - E1 - - - D1 - - - . . . .") } },
  ],
  "drill-slide": [
    v("Octave bounce", "Quick slides up and down an octave on one root.", 2, "D1 - - - - . D1~ D2 - - D1 . . . . . D1 - - . . . D2~ D1 - . D1~ D2 - - . ."),
    v("Sparse menace", "Three notes in two bars, each with a long slide at the end.", 2, "D1 - - - - - - - - - - - F1~ D1 - - - - - - . . . . . . A#1~ A1 - - - -"),
  ],
  "electro-machine": [
    v("Straight engine", "Constant sixteenths with accents replace the gaps.", 1, "C2! C2? C2? C3 C2? C2? C2! C2? A#1 C2? C2! C2? C2? D#2 C2? G1"),
    v("Sparse robot", "Four hits a bar, very dry.", 2, "C2! . . . . . C3 . . . C2 . . . . . C2! . . . . . D#2 . . . C2 . . . A#1 ."),
  ],
  "gqom-sub": [
    notes("Triplet roll", "A triplet run closes each bar.", 1, [...line("E1 . . E1 . . . . . E1 . . . . . ."), ...hits("xxx", 28, { step: 4 / 3, at: 12 })]),
    v("One-note menace", "Fewer hits and longer rests, darker and more hypnotic.", 2, "E1 - . . . . . . . . E1 - . . . . E1 - . . . . E1 - . . . . . . . ."),
  ],
  "funk-bass-stabs": [
    v("Busy tamborzao", "More hits fill the gaps of the drum pattern.", 2, "E1! . E1 E1 . . E1 . E1 . E1! . A1 . G1 . E1! . E1 E1 . . E1 . E1 . G1! . F1 F1 E1 E1", { gap: 0.2 }),
    v("Siren slide", "Long slides up an octave act as the hook.", 2, "E1! - - - - - E1~ E2 - - - - . . . . E1! - - - - - E2~ E1 - - - - . . . ."),
  ],
  "breaks-riff": [
    v("Sparse break riff", "Half the notes, so a busy sampled break has room.", 2, "E1 - - . . . . . E2 . . G1~ A1 - . . E1 - - . . . . . D2 . B1 . G1 - . ."),
    v("Acid turn", "Sixteenths with slides for a harder peak.", 2, "E1 E1 E2 . E1 . D2~ E2 . E1 G1~ A1 . E1 E2 . E1 E1 E2 . E1 . D2~ B1 . A1~ B1 . G1~ E1 D1 E1"),
  ],
} satisfies Record<string, Variation[]>;
