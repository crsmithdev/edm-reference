// Basslines. Each pattern is written for this reference; the facts and the tracks named come from the source beside them.
import { hits, line, repeat, VOICE, web, wp, type Note } from "../../build/patterns.ts";
import { grid } from "./bass-grid.ts";

const AM = (n: number, title: string) => web(`am-bass-${n}`, `Attack Magazine: eight common bassline styles, ${title}`, `https://www.attackmagazine.com/technique/tutorials/low-end-theory-exploring-eight-common-bassline-styles/${n > 1 ? n : ""}`);
const TPS = web("tps-bass", "The Producer School: 5 essential bass patterns", "https://theproducerschool.com/blogs/featured-blogs/5-essential-bass-patterns-that-define-hard-house-and-trance-music");
const LANDR = web("landr-bass", "LANDR: 10 bassline styles every producer should know", "https://blog.landr.com/10-basslines-every-producer-should-know");
const MYL = web("myloops-psy-bass", "Myloops: how to make a psytrance rolling bassline", "https://www.myloops.net/how-to-make-a-psytrance-rolling-bassline");
const HIVE = web("hiveswarm-psy-bass", "Hiveswarm: psytrance bass", "https://hiveswarm.blogspot.com/2007/07/psytrance-bass.html");
const PBP = web("blueprint-triplet", "Psytrance Blueprint: triplet bass", "https://psytrance-blueprint.com/tutorials/triplet-bass");
const PSYNEWS = web("psynews-bass", "Psynews forum: the ins and outs of psytrance bassline", "https://www.psynews.org/forums/topic/72935-the-ins-and-outs-of-psytrance-bassline/");
const WRT = web("am-warehouse-bass", "Attack Magazine: warehouse rolling techno bass", "https://www.attackmagazine.com/technique/tutorials/warehouse-rolling-techno-bass/");
// The acid player voice is a mono sawtooth that also plays accents, which the plain saw voice does not.
const PSY = { sound: "acid", wave: "sawtooth", cutoff: 250, resonance: 0, envmod: 1000, decay: 0.08, glide: 0.04 };
const ROLL = "Rolling and galloping", PULSE = "Pulse and drive", GROOVE = "Groove and movement", SUB = "Sub and 808", MOD = "Modulated and cut", KICK = "Made from the kick";
const four = (n = 1) => repeat(hits("X...X...X...X...", "kick"), n), claps = (n = 1) => repeat(hits("....x.......x...", "clap"), n), offhat = (n = 1) => repeat(hits("..x...x...x...x.", "ohat"), n);

type Spec = { id: string; name: string; kind: string; bpm: number; bars?: number; sum: string; words: string; facts: [string, string | null][]; recipe: [string, string][]; heard?: [string, string, string][];
  genres: string; like: [string, string][]; voices: Record<string, any>; parts: Record<string, Note[]> };
const bassline = ({ sum, genres, facts, bars = 1, heard = [], recipe, ...s }: Spec) => ({
  ...s, tab: "basslines", bars, heard, summary: sum, genres: genres.split(", "), recipe: [["Tempo", "{bpm} BPM."], ...recipe], facts: [...facts, ["The notes are a template written for this reference.", null]], tested: false,
});

export default [
  bassline({ id: "double-offbeat", name: "Double offbeat bass", kind: PULSE, bpm: 150, sum: "Pairs of notes fill each gap between the kicks, so the line pushes twice as hard at the same tempo.", words: "double offbeat bass, driving paired bass notes between kicks, hard house energy",
    facts: [["The notes fall on steps 3 and 4, then 7 and 8, and so on through the bar.", TPS], ["It keeps the kick and the bass apart, so it needs less sidechain than a rolling bass.", TPS]],
    recipe: [["Synth", "One sawtooth, low-pass near 600 Hz, short decay."], ["Length", "Keep both notes shorter than a sixteenth."], ["Accent", "Make the second note of each pair a little louder."]],
    genres: "Hard house, UK hard house, Hands up, Hard trance, Hardbass, Scouse house, Hard NRG, Bouncy techno, Hard dance, Pumping house, Melbourne bounce", like: [["offbeat-bass", "the same line with one note per gap"], ["rolling-16ths", "one more note, on the kick"]],
    voices: { kick: {}, bass: VOICE.saw }, parts: { kick: four(), bass: line("A1? . A1 A1! . . A1 A1! . . A1 A1! . . A1 A1!", { gap: 0.2 }).slice(1) } }),
  bassline({ id: "donk-bass", name: "Donk bass", kind: PULSE, bpm: 150, bars: 2, sum: "A hollow, pipe-like note answers each kick and carries the tune.", words: "donk bass, bouncy hollow pipe bass on the offbeat, cheeky rave energy",
    facts: [["The offbeat bass of hard house and trance is often called the donk. The kick calls on the beat and the bass answers between.", TPS]],
    recipe: [["Synth", "FM or a sine with a fast downward pitch bend, 0.03 s."], ["Drive", "Clip it a little so that it is heard on small speakers."], ["Melody", "Move it with the chords; it is the hook."]],
    genres: "Donk, Scouse house, Hardbass, Bouncy techno, Vina Bounce, Melbourne bounce, Pumping house, Euro Techno, Poky", like: [["offbeat-bass", "the same rhythm with a plain synth"], ["double-offbeat", "the busier version"]],
    voices: { kick: {}, clap: {}, bass: { sound: "synth", wave: "sine", cutoff: 2600, octaves: [0, 12], bend: 19, bendTime: 0.03, pluck: 0.16, drive: 3 } },
    parts: { kick: four(2), clap: claps(2), bass: line(". . A2 . . . A2 . . . C3 . . . C3 . . . G2 . . . G2 . . . E2 . . . G2 .") } }),
  bassline({ id: "moroder-pulse", name: "Delayed octave pulse", kind: PULSE, bpm: 126, bars: 2, sum: "Eighth notes jump an octave, and one delay repeat fills the gaps into a sixteenth-note stream.", words: "hypnotic sequenced synth bass, octave pulse, sixteenth-note delay, analogue disco",
    facts: [["On \"I Feel Love\" Giorgio Moroder feeds an eighth-note octave bass into a single tempo-locked repeat, which makes a sixteenth-note pulse.", AM(4, "bass as lead")], ["The bass moves slowly through four notes in the verse and once per bar in the chorus.", AM(4, "bass as lead")]],
    heard: [["Donna Summer", "I Feel Love", AM(4, "bass as lead")]],
    recipe: [["Synth", "One sawtooth, low-pass near 900 Hz with a snappy filter envelope."], ["Delay", "One repeat, one sixteenth late, no feedback."], ["Pan", "Send the dry sound left and the repeat right."]],
    genres: "Italo disco, Space disco, Hi-NRG, Synthwave, Spacesynth, Eurodisco, Electro-disco, Dark disco, Synth music, Proto-techno, Nu-disco, Outrun, Berlin School", like: [["octave-bass", "the line without the delay"], ["ebm-sequence", "a colder machine line"]],
    voices: { kick: {}, ohat: {}, bass: { sound: "synth", cutoff: 900, oscillators: 1, detune: 0, pluck: 0.13, delay: 1, feedback: 0, resonance: 6 } },
    parts: { kick: four(2), ohat: offhat(2), bass: line("A1 . A2 . A1 . A2 . A1 . A2 . A1 . A2 . C2 . C3 . C2 . C3 . D2 . D3 . D2 . D3 .") } }),
  bassline({ id: "steady-eighths", name: "Steady eighths", kind: PULSE, bpm: 112, bars: 2, sum: "The same note on each eighth, like a picked bass guitar. The drums are free to dance on top.", words: "driving eighth-note bass, steady post-punk pulse, analogue synth bass",
    facts: [["LANDR calls this the heavy eighths pattern: eighth notes under each chord, which draw the ear to the pulse and leave room for the drums.", LANDR], ["Attack Magazine links eighth-note root pulses to stadium rock, and hears them in the chorus of \"Your Love\".", AM(2, "root rhythm")]],
    heard: [["Jamie Principle", "Your Love", AM(2, "root rhythm")], ["U2", "With or Without You", AM(2, "root rhythm")]],
    recipe: [["Synth", "Two sawtooth waves a few cents apart, low-pass near 700 Hz."], ["Accent", "Play the first eighth of each beat louder."], ["Change", "Move with the chord on the first beat only."]],
    genres: "Synthwave, Dark wave, New wave, Synth-pop, Cold wave, Minimal wave, Krautrock, Electronic rock, Neue Deutsche Welle, Yugoslav new wave, Horror synth, Futurepop, Synth-punk, Darksynth, Dance-punk", like: [["ebm-sequence", "twice as many notes, more syncopated"], ["root-flourish", "the same roots with a rhythm"]],
    voices: { kick: {}, snare: { sound: "gated" }, hat: {}, bass: { ...VOICE.saw, cutoff: 700, envmod: 500 } },
    parts: { kick: repeat(hits("X.......X.......", "kick"), 2), snare: repeat(hits("....X.......X...", "snare"), 2), hat: repeat(hits("x.x.x.x.x.x.x.x.", "hat"), 2), bass: line("A1! - A1 - A1! - A1 - A1! - A1 - A1! - A1 - F1! - F1 - F1! - F1 - G1! - G1 - G1! - G1 -", { gap: 0.3 }) } }),
  bassline({ id: "industrial-drone", name: "Industrial bass drone", kind: PULSE, bpm: 100, bars: 2, sum: "One distorted low note held under the loop, with a half step up at the end.", words: "distorted bass drone, grinding low synth, factory hum",
    facts: [], recipe: [["Synth", "Two detuned sawtooths, low-pass near 400 Hz."], ["Drive", "Distort it after the filter."], ["Movement", "Let the filter rise and fall once per bar."]],
    genres: "Industrial", like: [["ebm-sequence", "the danceable relative"]],
    voices: { kick: { drive: 7 }, bass: { sound: "reese", semitones: 0.12, cutoff: 420, resonance: 4, wobble: 16, depth: 220, drive: 5 } }, parts: { kick: hits("X.....X.X.......X.....X.X..X....", "kick"), bass: [[0, 16, 33, 72], [16, 12, 33, 72], [28, 4, 34, 80]] } }),
  bassline({ id: "ebm-sequence", name: "EBM bass sequence", kind: PULSE, bpm: 124, sum: "A dry, muscular line of sixteenths on two or three notes. It never swings and never rests.", words: "sequenced EBM bass, dry punchy sixteenth-note synth bass, militant, cold",
    facts: [["The reference entry for electronic body music describes a monophonic sequenced bass in straight eighths or sixteenths that drives the track.", null]],
    recipe: [["Synth", "One sawtooth or pulse, low-pass near 400 Hz, no reverb."], ["Envelope", "Decay near 0.1 s, no sustain."], ["Accent", "Jump an octave on one offbeat per bar."]],
    genres: "Electronic body music (EBM), Old school EBM, Techno body music, Anhalt EBM, New beat, Electro-industrial, Aggrotech, Dark electro, Industrial dance, Futurepop, Electroclash, Hard beat", like: [["steady-eighths", "the same idea at half the density"], ["acid-line", "the same density with slides and resonance"]],
    voices: { kick: {}, snare: {}, bass: { sound: "saw", cutoff: 380, oscillators: 1, detune: 0, envmod: 1700, decay: 0.09, resonance: 5, drive: 2.5 } },
    parts: { kick: four(), snare: hits("....X.......X...", "snare"), bass: line("E1! E1 . E1 E1 E2! . E1 E1! E1 . E1 G1 . E1 D1", { gap: 0.25 }) } }),
  bassline({ id: "psy-triplet", name: "Triplet psytrance bass", kind: ROLL, bpm: 148, bars: 2, sum: "Three even notes after each kick, then a change to triplets that makes the floor lurch.", words: "rolling psytrance bass, triplet bass switch, tight and dry, hypnotic",
    facts: [["A triplet grid rolls where a straight grid marches, and the notes go around the kick, not on top of it.", PBP], ["The change from sixteenths to triplets is a producer template here, not a sourced rule.", null]],
    recipe: [["Synth", "One sawtooth, low-pass near 250 Hz with a fast envelope."], ["Phase", "Restart the oscillator on each note, so that all notes sound the same."], ["Triplets", "Place notes every 1.33 steps for one bar in eight."]],
    genres: "Psychedelic trance, Full-on, Dark psytrance, Hi-tech psytrance, Goa trance, Psycore, Twilight psytrance, Forest psytrance, Nitzhonot, Hi-tech full-on, Psystyle, Morning psytrance", like: [["rolling-16ths", "the straight version"], ["phrygian-pair", "the harmony that suits it"]],
    voices: { kick: {}, bass: PSY },
    parts: { kick: four(2), bass: [...line(". E1 E1 E1 . E1 E1 E1 . E1 E1 E1 . E1 E1 F1", { gap: 0.15 }), ...hits(".xx.xx.xx.xx", 28, { step: 4 / 3, at: 16 })] } }),
  bassline({ id: "root-flourish", name: "Root rhythm with a flourish", kind: GROOVE, bpm: 122, bars: 2, sum: "The bass stays on the root of each chord and adds a small run at the end of the bar.", words: "melodic root-note bassline, warm analogue bass, small end-of-bar run, progressive",
    facts: [["Attack Magazine calls this a traditional trance pattern. The bass stays on the root and plays a more complex rhythm.", AM(2, "root rhythm")], ["\"Good Life\" is given as a classic example, with the notes following the chords all the way through.", AM(2, "root rhythm")]],
    heard: [["Inner City", "Good Life", AM(2, "root rhythm")], ["Lane 8", "Be Mine", AM(2, "root rhythm")], ["Nathan Fake", "The Sky Was Pink", AM(2, "root rhythm")]],
    recipe: [["Synth", "One sawtooth and one square, low-pass near 600 Hz."], ["Velocity", "Let velocity open the filter."], ["Tension", "Change to the next root one step early now and then."]],
    genres: "Progressive house, Progressive trance, Detroit techno, Melodic house, Deep house, Trance, Progressive techno, Detroit house, Balearic trance, Stadium house, Progressive, Melodic techno", like: [["disco-walk", "more movement between the roots"], ["steady-eighths", "the same roots without the rhythm"]],
    voices: { kick: {}, ohat: {}, bass: VOICE.saw }, parts: { kick: four(2), ohat: offhat(2), bass: line("A1! - . A1 . . A1 - A1 . . A1 . C2 D2 . F1! - . F1 . . F1 - G1 . . G1 . A1 G1 .", { gap: 0.1 }) } }),
  bassline({ id: "disco-walk", name: "Melodic disco bass", kind: GROOVE, bpm: 118, bars: 2, sum: "A fingered bass line that wanders through the chord and comes home on the first beat.", words: "funky disco bass guitar, melodic walking groove, syncopated, live feel",
    facts: [["Attack Magazine traces the type to players such as Bernard Edwards of Chic. The line can go almost anywhere, then returns to the root.", AM(3, "melodic bass")], ["Gaps matter as much as notes: too many notes on the beat kill the anticipation.", AM(3, "melodic bass")], ["Disco bass lines are syncopated and make heavy use of broken octaves.", wp("Disco")]],
    heard: [["Chic", "I Want Your Love", AM(3, "melodic bass")], ["Daft Punk", "Around the World", AM(3, "melodic bass")], ["Herbie Hancock", "Chameleon", AM(3, "melodic bass")]],
    recipe: [["Sound", "A sampled bass guitar, or a triangle wave with a short filter envelope."], ["Ghosts", "Add quiet dead notes just before the strong ones."], ["Timing", "Push the offbeat notes a few milliseconds late."]],
    genres: "Disco, Nu-disco, Funky house, French house, Boogie, Post-disco, Future funk, Funktronica, Italo house, Afro/cosmic music, Hip house, Hardbag", like: [["octave-bass", "the simple octave version"], ["on-the-one", "the funk version, heavier on the first beat"]],
    voices: { kick: {}, clap: {}, ohat: {}, bass: { ...VOICE.round, cutoff: 1100, drive: 1.6 } }, parts: { kick: four(2), clap: claps(2), ohat: offhat(2), bass: line("A1! - . A2? A1 . C2 D2 . E2 . G2 E2 . D2 C2 D2! - . D3? D2 . F2 A2 . G2 . E2 D2 C2 . G1", { gap: 0.15 }) } }),
  bassline({ id: "on-the-one", name: "Funk on the one", kind: GROOVE, bpm: 106, bars: 2, sum: "One heavy note on the first beat, then quiet, busy ghost notes until the next one.", words: "heavy funk bass on the one, rubbery synth bass, ghost notes, P-funk",
    facts: [["LANDR credits the style to Bootsy Collins: heavy notes on the first beat of each measure, with ghost notes in between.", LANDR]],
    recipe: [["Synth", "Minimoog style: two sawtooth waves, low-pass with a round resonance, a short glide."], ["Weight", "Hold the first note for a full beat."], ["Ghosts", "Play the other notes at half the velocity."]],
    genres: "Synth-funk, Boogie, Electro hop, Skweee, Ghetto funk, Funktronica, Freestyle, Purple sound, Funky breaks, Glitch hop, Synth-pop, Electro", like: [["disco-walk", "a more even line"], ["warped-bass", "another line that lives on its glide"]],
    voices: { kick: {}, snare: {}, hat: {}, bass: { sound: "saw", mono: true, cutoff: 550, oscillators: 1, detune: 0, envmod: 900, decay: 0.2, glide: 0.06, resonance: 7 } },
    parts: { kick: repeat(hits("X......x..x.....", "kick"), 2), snare: repeat(hits("....X.......X...", "snare"), 2), hat: repeat(hits("x.x.x.x.x.x.x.xx", "hat"), 2), bass: line("E1! - - - . E2? . D2? E2? . B1? D2~ E2 . G1 A1 E1! - - - . G1? A1? . B1? . D2? B1? A1? G1? . D1") } }),
  bassline({ id: "jack-ostinato", name: "Jacking ostinato", kind: GROOVE, bpm: 123, sum: "A short figure repeats without a change while everything around it moves.", words: "jacking house bass, repeating two-note riff, raw drum machine groove, Chicago",
    facts: [["An ostinato repeats while other elements change against it. Attack Magazine calls it a staple of early jacking house.", AM(6, "ostinato bass")], ["The line leans on the play between kick and bass, and does not lead.", AM(6, "ostinato bass")]],
    heard: [["The Housemaster Boyz", "House Nation", AM(6, "ostinato bass")], ["Ninetoes", "Finder (The Path)", AM(6, "ostinato bass")]],
    recipe: [["Synth", "A short square wave or an FM bass preset."], ["Length", "All notes short and equal."], ["Movement", "Automate the filter and leave the notes alone."]],
    genres: "Chicago house, Jackin house, Ghetto house, Tech house, House, Juke house, UK jackin', Hardgroove, Deep tech, Acid house, Rara tech, Ghettotech", like: [["minor-vamp", "the harmony it implies"], ["acid-line", "the same loop with a moving filter"]],
    voices: { kick: {}, clap: {}, hat: {}, bass: { sound: "synth", wave: "square", cutoff: 900, pluck: 0.12, resonance: 4 } }, parts: { kick: four(), clap: claps(), hat: hits("..x...x...x...xx", "hat"), bass: line("A1 . . A1 . . C2 . . A1 . . G1 . A1 .") } }),
  bassline({ id: "slap-pluck", name: "Slap house pluck", kind: GROOVE, bpm: 122, bars: 2, sum: "A round, bouncing pluck fills each gap between the kicks and slides now and then.", words: "slap house bass, deep bouncing plucked bass, dark, minimal vocal",
    facts: [["The reference entry for slap house describes a bouncing, plucked bass in the gaps of a strong kick.", null]],
    recipe: [["Synth", "Sine with some drive, fast pitch drop at the start."], ["Decay", "Near 0.2 s, no sustain."], ["Sidechain", "Duck it fully under the kick."]],
    genres: "Slap house, Brazilian bass, Phonk house, G-house, Deep house, Dance-pop, Aura phonk, Bahia house", like: [["offbeat-bass", "the plain version"], ["three-chord-hang", "the harmony it often follows"]],
    voices: { kick: {}, clap: {}, bass: { sound: "synth", wave: "triangle", cutoff: 900, bend: 12, bendTime: 0.025, pluck: 0.22, drive: 4 } },
    parts: { kick: four(2), clap: claps(2), bass: line(". . F1 F1 . . F1 . . . F1 F1 . . F1 G1 . . C#2 C#2 . . C#2 . . . D#2 D#2 . . C2 .") } }),
  bassline({ id: "bass-house-answer", name: "Bass house call and answer", kind: MOD, bpm: 126, bars: 2, sum: "A growl speaks, a different growl answers, and the kick keeps time.", words: "bass house growl, call and response distorted bass, swung, gritty jackin groove",
    facts: [["The Producer School gives one rule for a syncopated bass: write one good bar, then repeat it, so the ear can hold on to it.", TPS]],
    recipe: [["Synth", "Square wave with FM, band-pass filter moved by an envelope."], ["Two patches", "Alternate two patches, one open and one closed."], ["Swing", "Delay each second sixteenth by about 15%."]],
    genres: "Bass house, G-house, Fidget house, Electro house, Speed house, Filthy Electrohouse, UK bass, Bassline, Phonk house", like: [["jack-ostinato", "its Chicago ancestor"], ["warped-bass", "its UK garage cousin"]],
    voices: { kick: {}, clap: {}, hat: {}, bass: { ...VOICE.grit, wobble: 3, depth: 700 }, sub: VOICE.sub },
    parts: { kick: four(2), clap: claps(2), hat: repeat(hits("..x...x...x...xx", "hat", { swing: 0.15 }), 2), bass: line("F1! - . F2 . F1 . . G#1 - - . . . . . F1! - . F2 . F1 . C2~ B1 - - . D#2 . F2 ."), sub: line("F1 - . . . F1 . . G#1 - - . . . . . F1 - . . . F1 . . F1 - - . . . . .") } }),
  bassline({ id: "walking-bass", name: "Walking bass", kind: GROOVE, bpm: 120, bars: 2, sum: "One note per beat steps through the chord like an upright bass player.", words: "walking upright bass, swing jazz groove, warm acoustic low end",
    facts: [["The notes outline the chord on the strong beats and lead to the next root by step. That is a producer template, not a sourced rule.", null]],
    recipe: [["Sound", "A sampled upright bass, with some finger noise."], ["Timing", "Place each note a few milliseconds before the kick."], ["Approach", "End each bar one semitone from the next root."]],
    genres: "Electro swing, Jazz house, Nu jazz, Jazzstep, Jazzdance, Lofi hip-hop, Hip house, Trip hop", like: [["twelve-bar", "a form it was made for"], ["disco-walk", "the disco version"]],
    voices: { kick: {}, ride: {}, bass: { ...VOICE.round, cutoff: 900 } }, parts: { kick: four(2), ride: repeat(hits("x...x..xx...x..x", "ride"), 2), bass: line("G1 - - - B1 - - - D2 - - - E2 - - - F2 - - - E2 - - - D2 - - - C#2 - - -", { gap: 0.6 }) } }),
  bassline({ id: "dub-bass", name: "Dub bass", kind: SUB, bpm: 140, bars: 2, sum: "A slow, heavy melody with the first beat left empty. The bass is the lead instrument.", words: "heavy dub bassline, deep sine sub, reggae weight, spacious, first beat empty",
    facts: [["Dub grew from reggae remixes that strip a track to drums and bass and add delay and reverb.", wp("Dub music")], ["In the one drop rhythm the first beat is left empty.", wp("One drop rhythm")]],
    recipe: [["Synth", "A sine or triangle wave, low-pass near 200 Hz."], ["Space", "Leave whole beats empty for the echoes."], ["Mix", "Let the bass sit louder than the drums."]],
    genres: "Dub, Ambient dub, Dubwise, Dubwise drum and bass, Electro dub, Psydub, Experimental dub, Dubtronica, Dubstep, Dubstyle, Raggacore, Trip hop, Reggaestep, Illbient", like: [["one-drop", "the drum pattern that goes with it"], ["jungle-sub", "the same line at double speed"]],
    voices: { kick: {}, rim: {}, hat: {}, bass: { ...VOICE.sub, wave: "triangle", cutoff: 260 } },
    parts: { kick: repeat(hits("........X.......", "kick"), 2), rim: repeat(hits("........x.......", "rim"), 2), hat: repeat(hits("x..xx..xx..xx..x", "hat"), 2), bass: line(". . . . A1 - A1 - C2 - - . E1 - G1 - . . . . A1 - A1 - G1 - - . E1 - D1 -") } }),
  bassline({ id: "jungle-sub", name: "Jungle sub line", kind: SUB, bpm: 165, bars: 2, sum: "Long sine notes move at half the speed of the breaks and carry a reggae tune.", words: "deep jungle sub bass, long sine notes, reggae melody, rolling breaks",
    facts: [["Drum and bass took the TR-808 kick and played it through a sampler as a bass line.", AM(5, "kick as bass")], ["Dub was a basis for jungle and drum and bass.", wp("Dub music")]],
    heard: [["Deep Blue and Blame", "Re-Transitions", AM(5, "kick as bass")]],
    recipe: [["Sound", "An 808 kick or a sine, tuned, with a long decay."], ["Length", "Notes of two to six steps, with a real gap before each new one."], ["Glide", "Slide down at the end of a phrase."]],
    genres: "Jungle, Ragga jungle, Drum and bass, Jungle techno, Atmospheric drum and bass, Intelligent drum and bass, Darkcore, Drumfunk, Breakbeat hardcore, Footwork jungle, Experimental jungle, Halftime", like: [["dub-bass", "the source of the idea"], ["sub-808", "the hip-hop use of the same sound"]],
    voices: { kick: {}, snare: {}, hat: {}, bass: VOICE.sub808 },
    parts: { kick: repeat(hits("X.X.......XX....", "kick"), 2), snare: repeat(hits("....X..o.o..X..o", "snare"), 2), hat: repeat(hits("x.x.x.x.x.x.x.x.", "hat"), 2), bass: line("A1! - - - - . A1 - . . C2 - - . G1 - A1! - - - - . E1 - . . G1 - - - - .") } }),
  bassline({ id: "liquid-roller", name: "Rolling drum and bass line", kind: SUB, bpm: 174, bars: 2, sum: "Short, even bass notes roll between the kick and the snare and keep the track gliding.", words: "rolling liquid bassline, smooth reese sub, soulful drum and bass",
    facts: [["The Reese bass comes from Kevin Saunderson's 1988 track \"Just Want Another Chance\", and it became very influential in jungle and drum and bass.", wp("Kevin Saunderson")]],
    recipe: [["Synth", "Two sawtooth waves a third of a semitone apart, low-pass near 400 Hz, a sine below."], ["Gaps", "Leave the snare hits clear."], ["Movement", "Open the filter slowly over eight bars."]],
    genres: "Liquid funk, Deep drum and bass, Minimal drum and bass, Drum and bass, Microfunk, Autonomic, Dancefloor drum and bass, Jazzstep, Sambass, Dubwise drum and bass", like: [["reese-bass", "the same sound, held"], ["jungle-sub", "a slower, older line"]],
    voices: { kick: {}, snare: {}, hat: {}, bass: { sound: "reese", semitones: 0.22, cutoff: 420, resonancePercent: 10 } },
    parts: { kick: repeat(hits("X.........X.....", "kick"), 2), snare: repeat(hits("....X.......X...", "snare"), 2), hat: repeat(hits("x.x.x.x.x.x.x.x.", "hat"), 2), bass: line("A1 - - . . . A1 A1 - . A1 - . . C2 - D2 - - . . . D2 D2 - . F1 - . . G1 -") } }),
  bassline({ id: "miami-boom", name: "Miami bass boom", kind: SUB, bpm: 128, bars: 2, sum: "The 808 kick rings for whole beats and becomes the bass line itself.", words: "booming 808 bass, long decay kick, car audio low end, Miami bass",
    facts: [["The 808 makes its sounds with analogue circuits, not with samples.", wp("Roland TR-808")], ["A bass drop was used in Miami bass in the 1980s.", wp("Drop (music)")]],
    recipe: [["Sound", "An 808 kick with the longest decay, tuned near 45 Hz."], ["Drops", "End a phrase with one note that falls an octave."], ["Test", "Check it on small speakers; add drive until you hear it there."]],
    genres: "Miami bass, Car audio bass, Techno bass, Electro hop, Electro, Bass, Ghettotech, Funk carioca, Twerk, Freestyle", like: [["sub-808", "the trap version, with slides"], ["electro-808", "the drum pattern it belongs to"]],
    voices: { kick: {}, clap: {}, hat: {}, bass: VOICE.sub808 }, parts: { kick: repeat(hits("X.....x...x.....", "kick"), 2), clap: claps(2), hat: repeat(hits("xxxxxxxxxxxxxxxx", "hat"), 2), bass: line("F1! - - - - . F1 - - . F1 - - - . . F1! - - - - . G#1 - - . F1 - - - - -") } }),
  bassline({ id: "footwork-sub", name: "Footwork sub stabs", kind: SUB, bpm: 160, bars: 2, sum: "Fast sub notes in threes run against a slow clap.", words: "footwork sub bass, rapid triplet 808 hits, skipping, tense",
    facts: [["Juke runs about 150 to 165 BPM, with kicks that pound rapidly, and at times sparsely, against snares and claps.", wp("Ghetto house")]],
    recipe: [["Sound", "A tuned 808 with a decay near 0.25 s."], ["Rhythm", "Groups of three steps, reset on the bar."], ["Rest", "Mute the sub for two bars, then bring it back."]],
    genres: "Footwork, Juke house, Footwork jungle, Halftime, Future riddim, Hard drum, Jersey club", like: [["footwork-kicks", "the kick pattern it doubles"], ["sub-808", "the slower version"]],
    voices: { kick: {}, clap: {}, bass: { ...VOICE.sub808, glide: 0.03 } }, parts: { kick: hits("X..X..X..X..X...X..X..X...X.X...", "kick"), clap: hits("............X...............X...", "clap"), bass: line("E1 - . E1 - . G1 - . E1 - . . . . . E1 - . E1 - . A1 - . . G1 - E1 - . .") } }),
  bassline({ id: "tresillo-bass", name: "Tresillo bass", kind: GROOVE, bpm: 105, bars: 2, sum: "Three uneven notes per half bar: long, long, short. It is the walk of reggaeton and moombahton.", words: "tresillo bass rhythm, 3+3+2 sub bass, reggaeton swing, tropical",
    facts: [["Wikipedia calls the tresillo the most fundamental rhythmic cell with a duple pulse in Latin American music.", wp("Tresillo (rhythm)")]],
    recipe: [["Rhythm", "Notes on steps 1, 4 and 7 of each half bar."], ["Sound", "A round sine with light drive."], ["Kick", "Keep the kick on the beat; the two rhythms lock."]],
    genres: "Moombahton, Neoperreo, Electro latino, Tropical house, Tropical Bass, Moombahsoul, Bubbling, UK funky, Moombahcore, Cumbiatón, Dance-pop, Electro bailando", like: [["dembow", "the drums on top of it"], ["afro-clave", "the longer African and Cuban key pattern"]],
    voices: { kick: {}, snare: {}, bass: VOICE.sub808 }, parts: { kick: four(2), snare: repeat(hits("...x..x....x..x.", "snare"), 2), bass: line("A1 - - A1 - - A1 - F1 - - F1 - - F1 - C2 - - C2 - - C2 - G1 - - G1 - - G1 -", { gap: 0.3 }) } }),
  bassline({ id: "cumbia-bass", name: "Cumbia bass", kind: GROOVE, bpm: 95, bars: 2, sum: "Root on the beat, then two quick notes that lift to the next one.", words: "bouncy cumbia bass, root and fifth, tropical, playful",
    facts: [["LANDR describes the root and fifth pattern as a bouncy alternation that gives a steady pulse.", LANDR]],
    recipe: [["Notes", "Root on the beat, then the third and fifth on the two eighths after beat two."], ["Sound", "A dry electric bass or a triangle wave."], ["Mute", "Stop each note before the next one."]],
    genres: "Digital cumbia, Tecnocumbia, Tribal guarachero, Nortec, RKT, Cumbiatón, Turreo, Tecnorumba, Koplo", like: [["cumbia-beat", "the drums that go with it"], ["tresillo-bass", "the Caribbean club version"]],
    voices: { kick: {}, shaker: { sound: "shaker" }, bass: VOICE.round }, parts: { kick: repeat(hits("X.......X.......", "kick"), 2), shaker: repeat(hits("x.oox.oox.oox.oo", "shaker"), 2), bass: line("A1 - - - C2 - E2 - A1 - - - C2 - E2 - E1 - - - G#1 - B1 - E1 - - - G#1 - B1 -", { gap: 0.4 }) } }),
  bassline({ id: "jump-up-foghorn", name: "Jump-up foghorn", kind: MOD, bpm: 175, bars: 2, sum: "Two or three huge notes with a wobble in them, played for laughs and for impact.", words: "jump-up foghorn bass, wobbling mid bass, cheeky, rolling drums",
    facts: [["A modulated bass keeps the melody simple and lets the change in the synth give the interest.", AM(7, "modulated bass")]],
    recipe: [["Synth", "Two sawtooth waves, resonant low-pass moved by an LFO."], ["LFO", "Change the rate from note to note: eighths, then triplets."], ["Answer", "Leave bar two half empty for a sound effect."]],
    genres: "Jump-up, Clownstep, Drum and bass, Bassline, Drumstep, Tearout dubstep, Dancefloor drum and bass", like: [["wobble-bass", "the half-time version"], ["neuro-bass", "the darker, tighter version"]],
    voices: { kick: {}, snare: {}, hat: {}, bass: { sound: "saw", mono: true, cutoff: 700, oscillators: 1, detune: 0, wobble: 2, depth: 600, resonance: 9, drive: 4, glide: 0.05 } },
    parts: { kick: repeat(hits("X.........X.....", "kick"), 2), snare: repeat(hits("....X.......X...", "snare"), 2), hat: repeat(hits("x.x.x.x.x.x.x.x.", "hat"), 2), bass: line("F1! - - - . . F1 - - - C2~ B1 - - - . F1! - - - . . G#1 - - - . . . . . .") } }),
  bassline({ id: "neuro-bass", name: "Neurofunk bass phrase", kind: MOD, bpm: 174, bars: 2, sum: "Short bass words, each with a different filter or distortion, cut together like speech.", words: "neurofunk bass, twisting modulated reese, metallic, surgical, dark",
    facts: [["Attack Magazine hears harsh, constantly moved mid-range synths over a Reese low end in \"Alien Girl\".", AM(7, "modulated bass")]],
    heard: [["Ed Rush, Optical and Fierce", "Alien Girl", AM(7, "modulated bass")]],
    recipe: [["Resample", "Record a moving Reese, cut the best parts and play them as samples."], ["Notch", "Sweep two notch filters across the mid range."], ["Split", "Keep the sub on its own clean sine."]],
    genres: "Neurofunk, Techstep, Darkstep, Neurohop, Neurostep, Technoid, Skullstep, Crossbreed, Industrial drum and bass, Halftime, Colour bass, Midtempo bass", like: [["reese-bass", "the raw material"], ["cut-up-bass", "the electro house way to cut a bass"]],
    voices: { kick: {}, snare: {}, hat: {}, bass: { ...VOICE.grit, wobble: 1.5, depth: 500, cutoff: 750 }, sub: VOICE.sub },
    parts: { kick: repeat(hits("X.........X.....", "kick"), 2), snare: repeat(hits("....X.......X...", "snare"), 2), hat: repeat(hits("xxxxxxxxxxxxxxxx", "hat"), 2), bass: line("E1! - . E1 . . G1~ E1 - . E1 F1 . . E2 . E1! - . E1 . . A#1~ A1 - . E1 E1 . D1 . ."), sub: line("E1 - - . . . E1 - - . E1 - . . . . E1 - - . . . E1 - - . E1 - . . . .") } }),
  bassline({ id: "riddim-triplet", name: "Riddim triplet bass", kind: MOD, bpm: 142, sum: "One wonky sound repeats in triplets over a half-time beat, and the gaps are the groove.", words: "riddim dubstep bass, repetitive triplet wub, minimal, swampy",
    facts: [["The reference entry for riddim describes half-time drums and a looping triplet bass phrase.", null]],
    recipe: [["Synth", "Square wave, band-pass, LFO in triplets."], ["Sameness", "Use one patch for the whole drop."], ["Gaps", "Cut each note hard with a gate."]],
    genres: "Riddim, Briddim, Liquid riddim, Future riddim, Tearout brostep, Tearout dubstep, Deathstep, Minatory, Brostep, Dubstep", like: [["wobble-bass", "the older, longer wobble"], ["triplet-roll", "the same triplets on a drum"]],
    voices: { kick: {}, snare: {}, bass: { sound: "saw", mono: true, cutoff: 500, oscillators: 1, detune: 0, wobble: 4 / 3, depth: 450, resonance: 12, drive: 5 }, sub: VOICE.sub },
    parts: { kick: hits("X.....x.........", "kick"), snare: hits("........X.......", "snare"), bass: line("F1! F1 . F1 F1 . F1! F1 . G#1 F1 .", { step: 4 / 3, gap: 0.2 }), sub: line("F1 - . F1 - . F1 - . F1 - .", { step: 4 / 3 }) } }),
  bassline({ id: "cut-up-bass", name: "Cut-up bass", kind: MOD, bpm: 128, bars: 2, sum: "Several bass sounds are sliced and shuffled, so each step has its own colour.", words: "chopped glitchy bass, slap bass edits, distorted electro, stuttering",
    facts: [["Attack Magazine describes parts that are edited, rearranged and reversed, then held together by strong sidechain compression.", AM(8, "sliced bass")], ["Its main example is \"Genesis\", which joins distorted sawtooth bass with sampled slap bass.", AM(8, "sliced bass")]],
    heard: [["Justice", "Genesis", AM(8, "sliced bass")], ["Skrillex", "Scary Monsters and Nice Sprites", AM(8, "sliced bass")], ["Madeon", "The City", AM(8, "sliced bass")]],
    recipe: [["Source", "Make four versions of one riff: clean, distorted, filtered, reversed."], ["Cut", "Take each step from a different version."], ["Glue", "Compress the result under the kick."]],
    genres: "Complextro, French electro, Blog house, Electro house, Fidget house, Glitch hop, Progressive electro house, Glitchbreak, Neo-electro, New rave, Stutter house", like: [["neuro-bass", "the drum and bass way"], ["on-the-one", "the funk line behind it"]],
    voices: { kick: {}, clap: {}, saw: { ...VOICE.grit, glide: 0.02 }, slap: { sound: "synth", wave: "square", cutoff: 3200, pluck: 0.07, drive: 3, resonance: 6 } },
    parts: { kick: four(2), clap: claps(2), saw: line("E1! - . . E1 . . G1 - . . E1 . . . . E1! - . . E1 . . A1 - . . . D2~ B1 G1 ."), slap: line(". . . E2 . . E3 . . . D3 . . E2 G2 E3 . . . E2 . . E3 . . . B2 B2 . . . E3") } }),
  bassline({ id: "rumble", name: "Techno rumble", kind: KICK, bpm: 138, sum: "The low end is the echo of the kick. Reverb, filtered and ducked, rolls between the beats.", words: "rumbling techno low end, dark warehouse kick rumble, relentless, hypnotic",
    facts: [["Attack Magazine describes tracks where the kick does the low-frequency work, so it can be lower and longer.", AM(5, "kick as bass")]],
    recipe: [["Send", "Send the kick to a short, dark reverb. Low-pass the return near 120 Hz."], ["Duck", "Sidechain the return to the kick, so that it swells between beats."], ["Drive", "Distort the return before the filter."]],
    genres: "Hard techno, Raw techno, Dark techno, Peak time techno, Industrial techno, Berlin techno, Schranz, Techno, Birmingham sound, Hypertechno, Neo rave", like: [["tuned-kick", "a kick that plays notes"], ["offbeat-bass", "the clean way to fill the same gaps"]],
    voices: { kick: { drive: 3 }, hat: {}, bass: { sound: "sub", mono: true, wave: "triangle", cutoff: 150, glide: 0.02, drive: 4 } }, parts: { kick: four(), hat: hits("..x...x...x...x.", "hat"), bass: line(". E1? E1 E1! . E1? E1 E1! . E1? E1 E1! . E1? E1 F1!") } }),
  bassline({ id: "tuned-kick", name: "Tuned kick bassline", kind: KICK, bpm: 150, bars: 2, sum: "The kick is distorted until it rings as a note, then it plays the melody.", words: "pitched hardstyle kicks, distorted tonal kick melody, reverse bass, euphoric",
    facts: [["A hardstyle kick is sustained, so producers play basslines with the kick alone. Distortion, equalisation and layers give it a clear tone.", wp("Hardstyle")], ["Early hardstyle ran near 140 BPM and the modern style near 150.", wp("Hardstyle")]],
    recipe: [["Chain", "Kick, distortion, equaliser, distortion again."], ["Pitch", "Tune the tail to the root of each chord."], ["Length", "Make the tail fill the whole beat."]],
    genres: "Hardstyle, Euphoric hardstyle, Rawstyle, Rawphoric, Xtra raw, Early hardstyle, Nustyle, Trapstyle, Frenchcore, Uptempo hardcore, Euphoric frenchcore, Hard dance, Big room house", like: [["hard-kick", "the same kick without the melody"], ["reverse-bass", "the older hardstyle bass"]],
    voices: { kick: { sound: "hardkick", drive: 9 }, hat: {} }, parts: { kick: [33, 33, 33, 33, 29, 29, 31, 31].map((p, i): Note => [i * 4, 3.4, p, 120]), hat: offhat(2) } }),
  bassline({ id: "psy-gallop", name: "Galloping psytrance bass", kind: ROLL, bpm: 146, bars: 4, sum: "Two notes instead of three after each kick. The empty sixteenth behind the kick gives the horse-like skip.", words: "galloping psytrance bass, two notes into each kick, tight, driving",
    facts: [["The bass keeps off the kick. One source writes the notes as the three sixteenths between kicks; this gallop drops the first of them.", MYL], ["The dropped note and the phrase end are a producer template.", null]],
    recipe: [["Synth", "One sawtooth, low-pass near 250 Hz with a fast envelope."], ["Accent", "Make the second note of each pair louder, so that the pair leans into the kick."], ["Phrase", "Play the full three notes only in the last beat of bar four."]],
    genres: "Psychedelic trance, Full-on, Goa trance, Nitzhonot, Morning psytrance, Uplifting psy, Classic psytrance", like: [["rolling-16ths", "the same grid with the gap filled"], ["psy-triplet", "another way to make two notes lurch"]],
    voices: { kick: {}, bass: PSY }, parts: { kick: four(4), bass: line(`. . F#1 F#1! . . F#1 F#1! . . F#1 F#1! . . F#1 F#1!
      . . F#1 F#1! . . F#1 F#1! . . F#1 F#1! . . F#1 F#2!
      . . F#1 F#1! . . F#1 F#1! . . F#1 F#1! . . F#1 F#1!
      . . F#1 F#1! . . F#1 F#1! . . A1 A1! . E1 E2! E1`, { gap: 0.2 }) } }),
  bassline({ id: "fullon-bass", name: "Full-on moving bass", kind: ROLL, bpm: 145, bars: 4, sum: "A rolling line that jumps an octave into the offbeats, then walks to the third and the flat second in bars three and four.", words: "full-on psytrance bassline, melodic rolling bass with octave jumps, Phrygian, energetic, crisp",
    facts: [["Full-on often has melodic, energetic and crisp basslines, usually at 140 to 148 BPM.", wp("Psychedelic trance")], ["A forum poster describes full-on basses as jumping over one or two octaves, with little need for a sub layer.", PSYNEWS]],
    recipe: [["Synth", "One sawtooth, low-pass near 350 Hz, a little resonance."], ["Key", "E Phrygian. F natural is its flat second and gives bar four its pull."], ["Phrase", "Stay on the root for two bars, move, and come home on bar one."]],
    genres: "Full-on, Morning psytrance, Uplifting psy, Psystyle, Psychedelic trance", like: [["rolling-16ths", "the same rhythm on one note"], ["night-fullon", "the darker, longer version"]],
    voices: { kick: {}, ohat: {}, bass: { ...PSY, cutoff: 350, resonance: 3, envmod: 1400 } }, parts: { kick: four(4), ohat: offhat(4), bass: line(`. E1 E1 E2! . E1 E1 E1 . E1 E1 E2! . E1 G1 E1
      . E1 E1 E2! . E1 E1 E1 . E1 D2 E2! . B1 D2 E2
      . G1 G1 G2! . G1 G1 G1 . E1 E1 E2! . G1 A1 G1
      . F1 F1 F2! . F1 F1 F1 . F1 F2! F1 . E2 D2 B1`, { gap: 0.2 }) } }),
  bassline({ id: "night-fullon", name: "Night full-on bass", kind: ROLL, bpm: 147, bars: 8, sum: "Eight bars: the octave sits in the middle of each beat, the root slips up a semitone, and the last bar breaks into a gallop.", words: "night full-on bassline, dark rolling octave bass, semitone tension, forceful",
    facts: [["Night and twilight variants of full-on have bolder, lower bass notes.", wp("Psychedelic trance")], ["The eight-bar plan is a producer template.", null]],
    recipe: [["Synth", "One sawtooth, low-pass near 300 Hz, light drive."], ["Key", "F sharp Phrygian, so G natural is the semitone above the root."], ["Plan", "Bars 1, 2, 4 and 5 hold the root. Bars 3, 6 and 7 move."]],
    genres: "Full-on, Twilight psytrance, Psychedelic trance", like: [["fullon-bass", "the brighter four-bar version"], ["twilight-creep", "more gaps and more semitones"]],
    voices: { kick: {}, clap: {}, bass: { ...PSY, cutoff: 300, resonance: 4, envmod: 1300, drive: 2 } }, parts: { kick: four(8), clap: claps(8), bass: line(`. F#1 F#2! F#1 . F#1 F#2 F#1 . F#1 F#2! F#1 . F#1 F#2 F#1
      . F#1 F#2! F#1 . F#1 F#2 F#1 . F#1 F#2! F#1 . F#1 G2 F#2
      . G1 G2! G1 . G1 G2 G1 . G1 G2! G1 . G1 B1 G1
      . F#1 F#2! F#1 . F#1 F#2 F#1 . F#1 F#2! F#1 . E2 C#2 A1
      . F#1 F#2! F#1 . F#1 F#2 F#1 . F#1 F#2! F#1 . F#1 F#2 F#1
      . D2 D2 D2 . D2 D2 D2 . C#2 C#2 C#2 . C#2 C#2 C#2
      . B1 B2! B1 . A1 A2! A1 . G1 G2! G1 . G1 G2! G1
      . . F#1 F#1! . . F#1 F#2! . . G1 G1! . G2 E2 C#2`, { gap: 0.2 }) } }),
  bassline({ id: "twilight-creep", name: "Twilight semitone creep", kind: ROLL, bpm: 148, bars: 4, sum: "Rolling beats and galloping beats take turns, and the line creeps up a semitone and back.", words: "twilight psytrance bass, rolling and galloping, creeping semitone movement, ominous",
    facts: [["Night and twilight variants of full-on have bolder, lower bass notes.", wp("Psychedelic trance")], ["The line is a producer template.", null]],
    recipe: [["Synth", "One sawtooth, low-pass near 240 Hz, resonance for a wet edge."], ["Key", "G Phrygian dominant. G sharp and B give the uneasy step."], ["Mix", "Change between three notes and two notes on every beat."]],
    genres: "Twilight psytrance, Full-on, Dark psytrance", like: [["psy-gallop", "the gallop on its own"], ["night-fullon", "the octave-driven relative"]],
    voices: { kick: {}, ohat: {}, bass: { ...PSY, cutoff: 240, resonance: 7, envmod: 1400 } }, parts: { kick: four(4), ohat: offhat(4), bass: line(`. G1 G1 G1 . . G1 G1! . G1 G1 G1 . . G1 G#1!
      . G1 G1 G1 . . G1 G1! . G1 G1 G1 . . B1 G#1!
      . G#1 G#1 G#1 . . G#1 G#1! . G#1 G#1 G#1 . . G#1 B1!
      . G1 G1 G2! . . F2 D#2 . D2 C2 B1 . . G#1 G#1!`, { gap: 0.2 }) } }),
  bassline({ id: "prog-psy-bounce", name: "Progressive psy bounce", kind: ROLL, bpm: 136, bars: 2, sum: "A longer offbeat note with one or two short pickups. It bounces where the fast styles roll.", words: "progressive psytrance bass, bouncy offbeat with pickups, round, hypnotic, spacious",
    facts: [["A forum poster names offbeat, minimal and electro-like lines beside the three-note roll as progressive psy bass patterns.", PSYNEWS], ["The notes and lengths are a producer template.", null]],
    recipe: [["Synth", "One sawtooth, low-pass near 320 Hz, slower envelope than for full-on."], ["Length", "Hold the offbeat note for two sixteenths and cut the pickups short."], ["Space", "Leave gaps for delayed percussion."]],
    genres: "Progressive psytrance, Offbeat psytrance, 8th Note Prog, Minimal Prog, McProg, Twinkle Prog, Psytech, Solipsynthm", like: [["offbeat-bass", "the offbeat note alone"], ["rolling-16ths", "the faster style it slows down"]],
    voices: { kick: {}, clap: {}, ohat: {}, bass: { ...PSY, cutoff: 320, envmod: 700, decay: 0.15 } }, parts: { kick: four(2), clap: claps(2), ohat: offhat(2), bass: line(`. . A1! - . . A1! A1 . . A1! - . A1 A1! .
      . . A1! - . . A1! A1 . . C2! - . G1 . E1`, { gap: 0.3 }) } }),
  bassline({ id: "goa-sequence", name: "Goa Phrygian sequence", kind: ROLL, bpm: 145, bars: 4, sum: "The three notes after each kick spell a melody in Phrygian dominant, and the fourth bar leaps octaves.", words: "Goa trance bassline, moving Phrygian dominant sequence, melodic sixteenths, mystical",
    facts: [["A psytrance bass guide suggests a minor scale and says that its melody is worth much time.", HIVE], ["The mode and the notes are a producer template.", null]],
    recipe: [["Synth", "One sawtooth, low-pass near 400 Hz, medium resonance."], ["Key", "E Phrygian dominant: E, F, G sharp, A, B, C, D."], ["Shape", "Keep two notes of each beat low and let the third one move."]],
    genres: "Goa trance, Classic psytrance, Nitzhonot, Psychedelic trance", like: [["phrygian-pair", "the harmony it moves over"], ["fullon-bass", "a later, leaner way to move"]],
    voices: { kick: {}, ohat: {}, bass: { ...PSY, cutoff: 400, resonance: 6, envmod: 1500, decay: 0.1 } }, parts: { kick: four(4), ohat: offhat(4), bass: line(`. E1 E1 F1! . E1 E1 G#1! . E1 E1 A1! . G#1 F1 E1
      . E1 E1 F1! . E1 E1 G#1! . B1 B1 C2! . B1 A1 G#1
      . A1 A1 B1! . A1 A1 C2! . G#1 G#1 A1! . G#1 F1 E1
      . E1 E2! F2 . E1 E2! D2 . E1 C2! B1 . A1 G#1 F1`, { gap: 0.2 }) } }),
  bassline({ id: "dark-psy-bass", name: "Dark psytrance machine bass", kind: ROLL, bpm: 152, bars: 4, sum: "A strict roll on one low note, broken by a tritone and by a burst of thirty-seconds at the end.", words: "dark psytrance bass, relentless low roll, tritone stabs, stuttering fill, menacing",
    facts: [["Dark psytrance is often marked by dismal sounds and heavy basslines, from about 150 BPM.", wp("Psychedelic trance")], ["The tritone and the burst are a producer template.", null]],
    recipe: [["Synth", "One sawtooth, low-pass near 200 Hz, resonance and drive."], ["Chromatic", "A sharp is outside E minor. Use it once or twice in four bars."], ["Fill", "Double the speed in the last beat only."]],
    genres: "Dark psytrance, Psycore, Forest psytrance", like: [["rolling-16ths", "the clean roll underneath"], ["forest-growl", "the more irregular relative"]],
    voices: { kick: { drive: 2 }, bass: { ...PSY, cutoff: 200, resonance: 8, envmod: 1600, drive: 2.5 } }, parts: { kick: four(4), bass: grid(`. E1 E1 E1 | . E1 E1 E1 | . E1 E1 E1 | . E1 E1 F1!
      | . E1 E1 E1 | . E1 E1 E1 | . E1 E1 E1 | . E1 E1 A#1!
      | . E1 E1 E1 | . E1 E1 E1 | . E1 E1 E1 | . F1 F1 F1!
      | . E1 E1 E1 | . E1 E1 A#1! | . E1 E2! E1 | . . E1 E1 E1 E1 E2! A#1`) } }),
  bassline({ id: "forest-growl", name: "Forest growl bass", kind: ROLL, bpm: 150, bars: 4, sum: "Accents and short slides fall in a different place on each beat, so the roll seems to talk.", words: "forest psytrance bass, squelchy growling roll, shifting accents, slides, organic and eerie",
    facts: [["The line is a producer template.", null]],
    recipe: [["Synth", "Square wave, low-pass near 220 Hz, high resonance, short envelope."], ["Accent", "Move the accent on every beat. An accent opens the filter twice as far."], ["Slide", "Slide only between two notes of the same beat."], ["Chromatic", "G sharp is a tritone from D. It is outside D Phrygian."]],
    genres: "Forest psytrance, Dark psytrance, Suomisaundi", like: [["dark-psy-bass", "the stricter relative"], ["acid-line", "the same use of accent and slide"]],
    voices: { kick: {}, shaker: { sound: "shaker" }, bass: { ...PSY, wave: "square", cutoff: 220, resonance: 11, envmod: 1800, decay: 0.07, drive: 2 } }, parts: { kick: four(4), shaker: repeat(hits("..x...x...x...xx", "shaker"), 4), bass: line(`. D1! D1 D1 . D1 D1 D#1! . D1 D2!~ D1 . D1 D1! D1
      . D1 D1! D1 . D2!~ D1 D1 . D1 D1 G#1!~ . D#1 F1! D1
      . D1! D1 D1 . D1 D1 D#1! . D1 D2!~ D1 . F1!~ D#1 D1
      . C1 C1! C1 . D#1!~ D1 D1 . G#1 G1!~ F1 . D#1! D2 D1`, { gap: 0.25 }) } }),
  bassline({ id: "hitech-stutter", name: "Hi-tech stutter bass", kind: ROLL, bpm: 180, bars: 4, sum: "The grid itself changes from beat to beat: sixteenths, sextuplets and thirty-seconds, with sudden octave jumps.", words: "hi-tech psytrance bass, extremely fast stuttering bassline, glitchy bursts, octave jumps",
    facts: [["The line is a producer template.", null]],
    recipe: [["Synth", "One sawtooth, low-pass near 300 Hz, very fast envelope, no release."], ["Grid", "Draw each beat on its own grid. Keep the first slot of each beat empty."], ["Chromatic", "C natural is a tritone from F sharp. It is there to jar."]],
    genres: "Hi-tech psytrance, Hi-tech full-on, Psycore", like: [["dark-psy-bass", "a slower relative"], ["psy-triplet", "the first step away from straight sixteenths"]],
    voices: { kick: {}, bass: { ...PSY, cutoff: 300, resonance: 9, envmod: 2200, decay: 0.05, drive: 2 } }, parts: { kick: four(4), bass: grid(`. F#1 F#1 F#1 | . . F#1 F#1 F#2! F#1 | . F#1 F#1 F#1 | . . F#1 F#1 F#1 F#1 F#2! F#1
      | . F#1 F#2! F#1 | . . G1 G1 G2! G1 | . F#1 F#1 F#1 | . C2 F#2!
      | . F#1 F#1 F#1 | . . F#1 F#1 F#2! F#1 | . . E1 E1 E1 E1 E1 E1 | . F#1 C2! F#1
      | . . F#2 E2 C#2 C2! | . . F#1 F#1 F#1 F#1 F#1 F#1 | . G2! F#2 | . . F#1 F#2 F#1 F#2 F#1 F#2!`, 0.12) } }),
  bassline({ id: "zenon-stop-start", name: "Zenonesque stop-start bass", kind: ROLL, bpm: 134, bars: 4, sum: "A roll with notes taken out, so that the holes move round the bar and make a slow groove.", words: "zenonesque bassline, minimal psytrance, syncopated dropped notes, deep, dry, mysterious",
    facts: [["Wikipedia lists minimal, or Zenonesque, among the forms of psytrance.", wp("Psychedelic trance")], ["The line is a producer template.", null]],
    recipe: [["Synth", "One sawtooth, low-pass near 220 Hz, soft envelope."], ["Holes", "Take out one or two notes per beat, never the same ones twice in a row."], ["Key", "A minor. Leave the root only for one note at a time."]],
    genres: "Zenonesque, Minimal psytrance, Progressive psytrance, Psytech", like: [["prog-psy-bounce", "a more regular slow line"], ["rolling-16ths", "the full roll it takes notes from"]],
    voices: { kick: {}, rim: {}, bass: { ...PSY, cutoff: 220, envmod: 700, decay: 0.1 } }, parts: { kick: four(4), rim: repeat(hits("......x.....x...", "rim"), 4), bass: line(`. A1 . A1 . . A1 A1 . A1! . . . . A1 A1
      . A1 A1 . . A1 . A1 . . A1! . . C2 . A1
      . A1 . A1 . . A1 A1 . A1! . . . . A1 G1
      . . A1! . . A1 . . . E1 . E1 . A2! . .`, { gap: 0.25 }) } }),
  bassline({ id: "melodic-trance-bass", name: "Melodic trance pluck bass", kind: PULSE, bpm: 128, bars: 4, sum: "An offbeat bass that follows the chords and adds a small pickup to the fifth or the octave.", words: "melodic trance bass, warm plucked offbeat, emotional chord movement, smooth sidechain",
    facts: [["The line is a producer template over the chords A minor, F, C and G.", null]],
    recipe: [["Synth", "Sawtooth plus a sine one octave down, low-pass with a short envelope."], ["Sidechain", "Duck it under the kick."], ["Pickup", "Use the last sixteenth of a beat to point at the next note."]],
    genres: "Trance, Melodic trance, Uplifting trance, Vocal trance, Balearic trance, Progressive trance, Dream trance", like: [["offbeat-bass", "the plain version on one note"], ["uplifting-roll-bass", "the busier partner"]],
    voices: { kick: {}, clap: {}, ohat: {}, bass: { sound: "saw", mono: true, cutoff: 500, oscillators: 1, detune: 0, envmod: 1300, decay: 0.16, duck: true } }, parts: { kick: four(4), clap: claps(4), ohat: offhat(4), bass: line(`. . A1 - . . A1 - . . A1 - . . A1 E2
      . . F1 - . . F1 - . . F1 - . . F1 C2
      . . C2 - . . C2 - . . C2 - . . C2 G1
      . . G1 - . . G1 - . . G1 - . G2 D2 B1`, { gap: 0.3 }) } }),
  bassline({ id: "uplifting-roll-bass", name: "Uplifting octave roll", kind: ROLL, bpm: 138, bars: 4, sum: "Three notes after each kick with the octave in the middle, so the offbeat shines. The root follows each chord.", words: "uplifting trance rolling bass, octave offbeat, pumping, euphoric chord progression",
    facts: [["The line is a producer template over the chords A minor, F, C and G.", null]],
    recipe: [["Synth", "Sawtooth, low-pass near 500 Hz."], ["Sidechain", "Duck deeply, so that the first note after the kick is soft."], ["Change", "Change root on the first beat of each bar."]],
    genres: "Uplifting trance, Trance, Eurotrance, Hard trance, Classic trance, Tech trance", like: [["rolling-16ths", "the psytrance form on one note"], ["melodic-trance-bass", "the calmer partner"]],
    voices: { kick: {}, ohat: {}, bass: { sound: "saw", mono: true, cutoff: 500, oscillators: 1, detune: 0, envmod: 1100, decay: 0.1, duck: true } }, parts: { kick: four(4), ohat: offhat(4), bass: line(`. A1 A2 A1 . A1 A2 A1 . A1 A2 A1 . A1 A2 A1
      . F1 F2 F1 . F1 F2 F1 . F1 F2 F1 . F1 F2 F1
      . C2 C3 C2 . C2 C3 C2 . C2 C3 C2 . C2 C3 C2
      . G1 G2 G1 . G1 G2 G1 . G1 G2 G1 . G1 B1 D2`, { gap: 0.25 }) } }),
  bassline({ id: "three-step-techno", name: "Hypnotic three-step bass", kind: PULSE, bpm: 132, bars: 3, sum: "A note every three sixteenths turns against the four-beat kick and only lines up again after three bars.", words: "hypnotic techno bassline, three against four polyrhythm, looping, deep, driving",
    facts: [["The reference tutorial keeps the first sixteenth of each beat empty against the kick. This line crosses it, so the sidechain must make the room.", WRT], ["The line is a producer template.", null]],
    recipe: [["Synth", "One square wave, low-pass near 350 Hz."], ["Sidechain", "Duck fully under the kick."], ["Loop", "Loop three bars against four-bar drum phrases."]],
    genres: "Techno, Hypnotic trance, Deep techno, Berlin techno, Minimal techno, Raw techno, Dub techno", like: [["rumble", "the other hypnotic low end"], ["ebm-sequence", "a straight machine line"]],
    voices: { kick: {}, hat: {}, bass: { sound: "saw", mono: true, wave: "square", cutoff: 350, envmod: 700, decay: 0.12, resonance: 6, duck: true } }, parts: { kick: four(3), hat: repeat(hits("..x...x...x...x.", "hat"), 3), bass: Array.from({ length: 16 }, (_, i): Note => [i * 3, 1.6, i % 8 === 5 ? 43 : i % 8 === 7 ? 34 : 33, 100]) } }),
  bassline({ id: "deep-house-bass", name: "Deep house chord bass", kind: GROOVE, bpm: 122, bars: 4, sum: "Long round notes sit under the chords and push into each change a sixteenth early.", words: "deep house bassline, warm round sub, late night, soulful, syncopated",
    facts: [["The line is a producer template over F minor seventh and D flat major seventh.", null]],
    recipe: [["Synth", "Triangle wave, low-pass near 500 Hz, no drive."], ["Push", "Start the new root one sixteenth before the bar line."], ["Rest", "Leave the second beat almost empty."], ["Chromatic", "The E natural at the end leads back up to F."]],
    genres: "Deep house, Modern deep house, US Deep House, Euro Deep House, Lo-fi house, Soulful house, Vocal house", like: [["root-flourish", "a busier root line"], ["organ-bass", "the same space with a brighter sound"]],
    voices: { kick: {}, clap: {}, ohat: {}, bass: { ...VOICE.round, cutoff: 500 } }, parts: { kick: four(4), clap: claps(4), ohat: offhat(4), bass: line(`F1 - - . . . F1 . . . C2 - . . D#2 F2
      . . F2? . . D#2 . C2 . . G#1 - . . . C#2
      - - - . . . C#2 . . . G#1 - . . C2 C#2
      . . C#2? . . C2 . G#1 . . F1 - . D#1 . E1`, { gap: 0.2 }) } }),
  bassline({ id: "tech-house-bounce", name: "Tech house bounce", kind: GROOVE, bpm: 126, bars: 2, sum: "Short knocks between the kicks with ghost notes, so the bass plays like percussion.", words: "tech house bassline, bouncy percussive bass, ghost notes, groovy, minimal",
    facts: [["The line is a producer template.", null]],
    recipe: [["Synth", "Square wave with a short pluck and some drive."], ["Ghosts", "Keep ghost notes at about half velocity."], ["Swing", "Delay each second sixteenth a little."]],
    genres: "Tech house, Minimal Tech, Deep tech, Club house, Latin tech, Rominimal", like: [["jack-ostinato", "the older, straighter figure"], ["bass-house-answer", "the louder cousin"]],
    voices: { kick: {}, clap: {}, hat: {}, bass: { sound: "synth", wave: "square", cutoff: 750, pluck: 0.14, resonance: 5, drive: 2 } }, parts: { kick: four(2), clap: claps(2), hat: repeat(hits("x.xx..x.x.xx..xx", "hat", { swing: 0.12 }), 2), bass: line(`. . G1! G1? . . G1 . . G1? G1! . . A#1 . D2?
      . . G1! G1? . . G1 . . G2! F2? . D2 . A#1? .`, { swing: 0.12 }) } }),
  bassline({ id: "uk-bassline-jump", name: "UK bassline jumper", kind: MOD, bpm: 138, bars: 4, sum: "A swung bass that carries the tune, leaps octaves and slides between notes.", words: "UK bassline, 4x4 niche bass, swung, jumping octave riff, warped slides",
    facts: [["Speed garage has warped, heavy basslines; this faster line is a producer template that starts there.", wp("Speed garage")]],
    recipe: [["Synth", "Square wave, resonant low-pass, glide near 0.05 s."], ["Swing", "Delay each second sixteenth."], ["Phrase", "Write a question in bar one and answer it in bar two."]],
    genres: "Bassline, UK bass, Speed garage, UK garage", like: [["warped-bass", "the older, slower form"], ["organ-bass", "the preset sound it often uses"]],
    voices: { kick: {}, clap: {}, hat: {}, bass: { sound: "saw", mono: true, wave: "square", cutoff: 800, envmod: 1400, decay: 0.14, resonance: 9, glide: 0.05, drive: 2 } }, parts: { kick: four(4), clap: claps(4), hat: repeat(hits("..x...xx..x...xx", "hat", { swing: 0.2 }), 4), bass: line(`F1 . F2! . . F1 . G#1~ A#1 . . F1 . C2~ A#1 .
      F1 . F2! . . D#2 . C2 . . G#1~ A#1 - . . .
      F1 . F2! . . F1 . G#1~ A#1 . . F1 . C2~ D#2 .
      C#2 . C#3! . . C2 . C3! . . D#2~ F2 - . D#2 C2`, { swing: 0.2, gap: 0.25 }) } }),
  bassline({ id: "two-step-sub", name: "2-step garage sub", kind: SUB, bpm: 132, bars: 2, sum: "A swung sub that fills the holes in the broken kick and leaves the first beat of bar two late.", words: "2-step garage sub bass, swung, sparse syncopated low end, skippy",
    facts: [["The line is a producer template.", null]],
    recipe: [["Sound", "Sine with a touch of drive."], ["Swing", "Use the same swing as the hats."], ["Gaps", "Stop the note before each snare."], ["Chromatic", "The E natural at the end leads back up to F."]],
    genres: "2-step garage, UK garage, Future garage, Dark garage, Breakstep", like: [["warped-bass", "the four-beat garage line"], ["two-step", "the drums under it"]],
    voices: { kick: {}, snare: {}, hat: {}, bass: { ...VOICE.sub808, drive: 1.5 } }, parts: { kick: repeat(hits("X.........X.....", "kick"), 2), snare: repeat(hits("....X.......X...", "snare"), 2), hat: repeat(hits("x.xx..x.x.xx..x.", "hat", { swing: 0.25 }), 2), bass: line(`F1 - - . . . . F1~ G#1 - . . . . C2 .
      . . F1 - . F2 . . D#2 - . C2 . . D#1 E1`, { swing: 0.25 }) } }),
  bassline({ id: "reese-roller", name: "Dark reese roller", kind: SUB, bpm: 174, bars: 4, sum: "Long detuned notes move by small steps and slide, so the movement comes from the beating of the two saws.", words: "dark reese roller, detuned moving bass, minimal drum and bass, brooding",
    facts: [["The Reese bass comes from Kevin Saunderson's 1988 track \"Just Want Another Chance\", and it became very influential in jungle and drum and bass.", wp("Kevin Saunderson")], ["The line is a producer template.", null]],
    recipe: [["Synth", "Two sawtooth waves a quarter semitone apart, low-pass near 350 Hz."], ["Sub", "Keep a clean sine under it."], ["Chromatic", "B natural in bar four is outside F minor. It leads up to C."]],
    genres: "Drum and bass, Techstep, Deep drum and bass, Minimal drum and bass, Neurofunk, Hardstep", like: [["liquid-roller", "the warmer, busier line"], ["neuro-bass", "the same source, cut into words"]],
    voices: { kick: {}, snare: {}, hat: {}, bass: { sound: "reese", semitones: 0.25, cutoff: 350, resonancePercent: 20 } }, parts: { kick: repeat(hits("X.........X.....", "kick"), 4), snare: repeat(hits("....X.......X...", "snare"), 4), hat: repeat(hits("x.x.x.x.x.x.x.x.", "hat"), 4), bass: line(`F1 - - - - - - - - - G#1~ G1 - - - -
      F1 - - - - - - - - - . . D#1 - - -
      F1 - - - - - - - - - G#1~ A#1 - - - -
      C#2 - - - - - C2 - - - B1~ C2 - - . .`) } }),
  bassline({ id: "dubstep-answer", name: "Dubstep call and answer", kind: MOD, bpm: 140, bars: 4, sum: "Each note opens the filter once, so the note values set the wub rate: eighths call, triplets and sixteenths answer.", words: "dubstep drop bass, call and response wubs, triplet and sixteenth wobble rates, half-time",
    facts: [["A wobble bass is an extended bass note that is changed rhythmically, typically with a low-frequency oscillator.", wp("Wobble bass")], ["Here new notes take the place of the oscillator. The phrase is a producer template.", null]],
    recipe: [["Synth", "Sawtooth, high resonance, a filter envelope on each note, heavy drive."], ["Rates", "Change the note value each half bar."], ["Sub", "Hold a clean sine under each call and answer."], ["Chromatic", "A sharp and B natural at the phrase ends are outside E minor."]],
    genres: "Dubstep, Brostep, Tearout dubstep, Tearout brostep, Deathstep, Drumstep", like: [["wobble-bass", "the oscillator way to make the wub"], ["riddim-triplet", "one rate and one sound"]],
    voices: { kick: {}, snare: {}, bass: { sound: "saw", mono: true, cutoff: 250, oscillators: 1, detune: 0, envmod: 2200, decay: 0.2, resonance: 14, drive: 5 }, sub: VOICE.sub },
    parts: { kick: repeat(hits("X.....x.........", "kick"), 4), snare: repeat(hits("........X.......", "snare"), 4),
      bass: grid(`E1! . E1 . | E1 . E1 . | G1! . . . | . . . . | E2! E2 E2 | E2 E2 E2 | D2 D2 D2 D2 | A#1! . . .
        | E1! . E1 . | E1 . E1 . | G1! . . . | . . . . | E1 E1 E1 E1 | G1 G1 G1 G1 | A#1 A#1 A#1 | B1! . . .`, 0.15),
      sub: line(`E1 - - - E1 - - - G1 - - - . . . . E1 - - - E1 - - - D1 - - - . . . .
        E1 - - - E1 - - - G1 - - - . . . . E1 - - - G1 - - - A#1 - - - B1 - - -`) } }),
  bassline({ id: "drill-slide", name: "Drill sliding 808", kind: SUB, bpm: 142, bars: 4, sum: "The 808 slides up and down into its notes, late and syncopated against a half-time snare.", words: "drill 808 glides, sliding sub bass, syncopated, dark, half-time",
    facts: [["The line is a producer template.", null]],
    recipe: [["Sound", "A tuned 808 with long decay and some drive."], ["Slide", "Overlap two notes. A slide up an octave is the signature."], ["Kick", "Start a kick with most new notes."], ["Chromatic", "G sharp and C sharp are outside D natural minor. Each leads a semitone up."]],
    genres: "Drill beats, Grime, Sigilkore, Trap (EDM), Phonk", like: [["sub-808", "the slower trap form"], ["miami-boom", "the older long 808"]],
    voices: { kick: {}, clap: {}, hat: {}, bass: { ...VOICE.sub808, glide: 0.12 } }, parts: { kick: repeat(hits("X.....X...x.....", "kick"), 4), clap: repeat(hits("........X.......", "clap"), 4), hat: repeat(hits("x..x..x.x..x..x.", "hat"), 4), bass: line(`D1 - - - - . D1 - - . F1~ D2 - . . .
      D1 - - . . . A1 - - . G#1~ F1 - - - -
      D1 - - - - . D2 - - . C2~ D1 - . . .
      A#1 - - - . . A#1 - A#2~ A1 - - - . C2 C#2`) } }),
  bassline({ id: "electro-machine", name: "Electro machine funk", kind: GROOVE, bpm: 128, bars: 2, sum: "Stiff, syncopated sixteenths with octave pops over a broken 808 beat.", words: "electro bassline, robotic syncopated synth funk, 808 drums, octave pops",
    facts: [["The line is a producer template.", null]],
    recipe: [["Synth", "Square wave, resonant low-pass, short envelope."], ["Grid", "No swing."], ["Octave", "Pop the octave just before the snare."]],
    genres: "Electro, Electro hop, Miami bass, Freestyle, Skweee, Ghettotech", like: [["on-the-one", "the funk line it mechanises"], ["electro-808", "the drum pattern under it"]],
    voices: { kick: {}, clap: {}, hat: {}, bass: { sound: "synth", wave: "square", cutoff: 1100, pluck: 0.13, resonance: 7 } }, parts: { kick: repeat(hits("X.....x...x.....", "kick"), 2), clap: claps(2), hat: repeat(hits("xxxxxxxxxxxxxxxx", "hat"), 2), bass: line(`C2! . . C3 . . C2 . A#1 . C2! . . D#2 . G1
      C2! . . C3 . . D#2 . F2 . D#2! . C2 A#1 . G1`) } }),
  bassline({ id: "gqom-sub", name: "Gqom broken sub", kind: SUB, bpm: 127, bars: 2, sum: "Dark sub hits leave wide holes and lock to a broken kick, not to four beats.", words: "gqom bass, dark broken sub hits, minimal, heavy, Durban club",
    facts: [["The line is a producer template.", null]],
    recipe: [["Sound", "Sine with heavy drive, short decay."], ["Rhythm", "Put the hits on the kick pattern, then take some away."], ["Space", "Leave long gaps."]],
    genres: "Gqom, Electro gqom, Gqom tech, Gospel gqom, Gqom trap, Sgubhu, Afrikaans gqom", like: [["log-drum", "the other South African bass voice"], ["footwork-sub", "another broken sub pattern"]],
    voices: { kick: {}, clap: {}, shaker: { sound: "shaker" }, bass: { ...VOICE.sub808, drive: 3, glide: 0.04 } }, parts: { kick: repeat(hits("X..X..X...X.X...", "kick"), 2), clap: repeat(hits("....X.......X...", "clap"), 2), shaker: repeat(hits("x.xxx.xxx.xxx.xx", "shaker"), 2), bass: line(`E1 - . E1 . . . . . . E1 - F1 - . .
      E1 - . E1 . . E1 - . . . . A#1~ E1 - .`) } }),
  bassline({ id: "funk-bass-stabs", name: "Baile funk bass stabs", kind: SUB, bpm: 130, bars: 2, sum: "Hard, clipped bass hits double the funk beat and jump a fourth for the hook.", words: "baile funk bass, distorted 808 stabs, syncopated Brazilian club rhythm, aggressive",
    facts: [["The line is a producer template.", null]],
    recipe: [["Sound", "An 808 with strong drive and a short note."], ["Rhythm", "Follow the kick of the funk beat."], ["Hook", "Change pitch only at the end of the bar."]],
    genres: "Funk carioca, Mandelão, Brazilian phonk, Funk 150 bpm, Montagem, Automotivo, Brega funk, Funk mtg", like: [["tresillo-bass", "the even Caribbean cousin"], ["miami-boom", "the Miami root of the 808 sound"]],
    voices: { kick: {}, clap: {}, bass: { ...VOICE.sub808, drive: 5, glide: 0.03 } }, parts: { kick: repeat(hits("X..X..X...X..X..", "kick"), 2), clap: repeat(hits("....x.......x...", "clap"), 2), bass: line(`E1! - . E1 . . E1 . . . E1! - . A1 . .
      E1! - . E1 . . E1 . . . G1! - . F1 . E1`, { gap: 0.2 }) } }),
  bassline({ id: "breaks-riff", name: "Breakbeat riff bass", kind: GROOVE, bpm: 132, bars: 2, sum: "A gritty riff that answers the break, with a slide into the second half of each bar.", words: "breakbeat bassline, gritty funk riff, syncopated, rolling breaks",
    facts: [["The line is a producer template.", null]],
    recipe: [["Synth", "Sawtooth, resonant low-pass, drive."], ["Rhythm", "Play in the holes of the break."], ["Answer", "Make bar two end differently from bar one."]],
    genres: "Breakbeat, Nu skool breaks, Florida breaks, Progressive breaks, Funky breaks, West Coast breaks, Big beat, Psybreaks", like: [["on-the-one", "the funk ancestor"], ["cut-up-bass", "the edited electro way"]],
    voices: { kick: {}, snare: {}, hat: {}, bass: { ...VOICE.grit, cutoff: 650, envmod: 900, decay: 0.15, glide: 0.05 } }, parts: { kick: repeat(hits("X.X.......XX....", "kick"), 2), snare: repeat(hits("....X..o.o..X...", "snare"), 2), hat: repeat(hits("x.x.x.x.x.x.x.x.", "hat"), 2), bass: line(`E1 - . E2 . . D2 . E2 . . G1~ A1 - . .
      E1 - . E2 . . D2 . B1 . A1 . G1~ A1~ G1 D1`, { gap: 0.2 }) } }),
];
