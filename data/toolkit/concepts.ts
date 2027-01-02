// Concepts: ideas that many genres share. Each has a figure of build/figures.js to try or, in guides.json, steps to set by hand, facts with the words of their source, and the
// patterns and instruments that show it. The genres of a concept are those that use its patterns.
import { web, wp } from "../../build/patterns.ts";
import guides from "./guides.json";

for (const [id, [title, url]] of Object.entries(guides.sources)) web(id, title, url);

const LINN = web("am-linn", "Attack Magazine: Roger Linn on swing, groove and the magic of the MPC's timing, 2013", "https://www.attackmagazine.com/features/interview/roger-linn-swing-groove-magic-mpc-timing/");
const WITEK = web("plos-witek", "Witek and others: Syncopation, body-movement and pleasure in groove music. PLOS ONE, 2014", "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0094446");
const SMITH = web("mto-smith", "Jeremy W. Smith: Continuous processes in electronic dance music. Music Theory Online, 2021", "https://mtosmt.org/issues/mto.21.27.2/mto.21.27.2.smith.html");
const SOSLFO = web("sos-sonitus", "Sound On Sound: Using the Sonitus Modulator in Sonar", "https://www.soundonsound.com/techniques/using-sonitus-modulator-sonar");
const SOSKICK = web("sos-tune-kick", "Sound On Sound: How do I tune my kick-drum samples to fit with my song?", "https://www.soundonsound.com/sound-advice/q-how-do-tune-my-kick-drum-samples-fit-my-song");
const SOSBASS = web("sos-mixing-bass", "Sound On Sound: Mixing bass", "https://www.soundonsound.com/techniques/mixing-bass");
const BC = web("bc-lufs", "Bandcamp Help Center: Is there a required LUFS setting for my audio files?", "https://get.bandcamp.help/hc/en-us/articles/23020678953367-Is-there-a-required-LUFS-setting-for-my-audio-files");
const STIN = web("stinchcombe-diode", "Tim Stinchcombe: analysis of the Moog ladder and TB-303 diode ladder filters", "https://www.timstinchcombe.co.uk/index.php?pge=diode");

const RHYTHM = "Rhythm", FORM = "Harmony and form", SYNTH = "Synthesis", MIX = "Mixing";
type Fact = [text: string, source: string, words: string];
type Concept = { id: string; name: string; kind: string; sum: string; words: string; listen: string; facts: Fact[]; silent: string; see: string[];
  /** the steps of a guide: [control, setting, what it does] */
  knobs?: string[][] };

export default ([
  ...guides.entries as unknown as Concept[],
  { id: "swing", name: "Swing", kind: RHYTHM, sum: "Swing plays every second sixteenth note late. A little loosens a beat, and a lot turns it into a shuffle.",
    words: "swung sixteenth notes, shuffled hi-hats, loose groove", listen: "The hats between the kicks. At 50% they tick evenly. Past 60% they lean into the next beat.",
    facts: [["Swing is the share of an eighth note that the first of its two sixteenths takes. At 50% both are equal.", LINN, "50% is no swing"], ["At 66% the pair is a perfect triplet.", LINN, "66% means perfect"],
      ["Roger Linn says that 54% loosens a straight sixteenth beat without it sounding swung.", LINN, "a swing setting of 54% will loosen up the feel"], ["He also says that a groove at 90 BPM feels looser at 62% than at 66%.", LINN, "than at a perfect swing setting of 66%"]],
    silent: "No opened source measures swing by electronic genre. The values that guides name are the habits of producers.",
    see: ["speed-garage-beat", "two-step", "schaffel-beat", "boom-bap"] },
  { id: "euclid", name: "Evenly spread hits", kind: RHYTHM, sum: "Spread a few hits as evenly as possible over 8 or 16 steps and you get many of the rhythms that dance music lives on.",
    words: "syncopated tresillo rhythm, three-three-two accents, rolling offbeat percussion", listen: "How the pattern pulls against the kick. Three hits in eight steps is the tresillo.",
    facts: [["A Euclidean rhythm spreads a fixed number of accents as evenly as possible over a fixed number of steps.", wp("Euclidean rhythm"), "a distribution of a fixed number of emphases as evenly as possible"],
      ["Godfried Toussaint named the idea in 2004. The method is the one that Euclid used to find the greatest common divisor.", wp("Euclidean rhythm"), "introduced as an organizing principle by Godfried Toussaint in 2004"],
      ["The tresillo is the most common rhythmic cell in duple time in Latin American music and in music south of the Sahara.", wp("Tresillo (rhythm)"), "the most fundamental duple-pulse rhythmic cell in Latin American music"],
      ["In a web survey with funk drum breaks, a medium amount of syncopation made people want to move most.", WITEK, "medium degrees of syncopation elicited the most desire to move"]],
    silent: "The survey tested funk breaks, not electronic tracks.",
    see: ["dembow", "tresillo-bass", "afro-clave", "broken-kick"] },
  { id: "modes", name: "Minor, Dorian and Phrygian", kind: FORM, sum: "One changed note gives a minor key another colour: a raised sixth is Dorian and brighter, a lowered second is Phrygian and darker.",
    words: "Phrygian melody, dark minor key, tense half-step movement", listen: "The coloured note each time the scale passes it. The bass holds the key note, so you hear the distance.",
    facts: [["The natural minor scale is also called the Aeolian mode.", wp("Aeolian mode"), "a diatonic scale also called the natural minor scale"], ["Dorian is the natural minor scale with a major sixth.", wp("Dorian mode"), "equivalent to the natural minor scale"],
      ["Phrygian is the natural minor scale with its second note a semitone lower.", wp("Phrygian mode"), "with the second scale degree lowered by a semitone"]],
    silent: "The minor shares below were counted from hand-labelled keys. No opened dataset counts Dorian or Phrygian by genre.",
    see: ["two-chord-dorian", "get-lucky", "phrygian-pair", "andalusian", "minor-vamp"] },
  { id: "form", name: "Arrangement in bars", kind: FORM, sum: "Dance tracks change in blocks of 8, 16 or 32 bars. The counts of released tracks show how long each part really lasts.",
    words: "extended DJ intro, long breakdown, clear sixteen-bar sections", listen: "Choose a style and set the tempo of your track. The strip gives the bar and the minute where each part falls.",
    facts: [["Trance is written in phrases of 16 or 32 beats, which is 4 or 8 bars.", "wp-trance", "16- or 32-beat phrases"], ["Tension follows the kick: it rises while the kick is held back.", SMITH, "Tension is linked with the withholding of the beat and specifically the kick drum"]],
    silent: "The lengths are medians of tracks from DJ mixes, so they lean toward club versions. No opened set counts dubstep, garage or psytrance.",
    see: ["club-layout", "radio-layout", "tech-house-tool", "trance-journey", "dj-friendly-32s"] },
  { id: "build", name: "Build-up and drop", kind: FORM, sum: "A build adds hits, pitch and level for some bars, stops for a moment, and gives the kick back.",
    words: "accelerating snare roll, rising pitch, short silence before the drop", listen: "The moment of silence. Set it to 0 beats, then to 2, and compare how hard the first kick lands.",
    facts: [["The rise in energy usually lasts about seven bars, and a sudden cut follows.", SMITH, "usually lasts for about seven measures"], ["The most common moves are a rising pitch or noise sweep and a crescendo.", SMITH, "ascending pitch slides or noise sweeps, and crescendos"],
      ["A typical snare roll halves its note length again and again: half notes, quarters, eighths, then sixteenths.", SMITH, "by playing half notes in the first eight measures, quarter notes in the next four, eighth notes in the next two"],
      ["The cut is often filled by one cue: a voice, a hook or one snare hit.", SMITH, "a vocal line, a speech sample, a melodic hook, or even just a single snare drum hit"]],
    silent: "The analysis covers builds as a formula of trance, progressive and big room. A techno track can do without one.",
    see: ["snare-roll", "noise-riser", "build-and-drop", "two-drop"] },
  { id: "filter", name: "Cutoff and resonance", kind: SYNTH, sum: "A low-pass filter removes what lies above its cutoff. Resonance adds a peak at the cutoff, and that peak is what squelches.",
    words: "resonant low-pass filter, squelching filter sweep, filter slowly opening", listen: "Raise the cutoff and the line gets brighter. Raise the resonance and each note starts to whistle at the cutoff.",
    facts: [["A low-pass filter passes what is below its cutoff frequency and weakens what is above it.", wp("Low-pass filter"), "passes signals with a frequency lower than a selected cutoff frequency"], ["The acid sound comes from high resonance and a low cutoff.", "wp-acid-house", "raising the filter resonance and lowering the cutoff frequency"],
      ["Tim Stinchcombe modelled the circuit of the TB-303. He concludes that it has four poles and falls 24 dB per octave.", STIN, "4th-order, 4-pole, 24dB/octave"]],
    silent: "The player of this page uses two 12 dB filters in a row. It models the idea and not the circuit of the TB-303.",
    see: ["acid-line", "wobble-bass", "tb-303"] },
  { id: "lfo", name: "Wobble and LFO rate", kind: SYNTH, sum: "A slow oscillator turns a knob for you. Tie its cycle to a note length and the bass talks in time.",
    words: "tempo-synced wobble bass, LFO on the filter, talking bass movement", listen: "One cycle per beat, then two, then three. Dubstep basslines change this length from bar to bar.",
    facts: [["A low-frequency oscillator usually runs below 20 Hz.", wp("Low-frequency oscillation"), "usually below 20 Hz"], ["On a filter cutoff it makes a wobble bass.", wp("Low-frequency oscillation"), "modulating cutoff frequency to create a wobble bass effect"],
      ["For its rate in Hz, divide the tempo by 60 for a quarter note, 30 for an eighth and 15 for a sixteenth.", SOSLFO, "the amount by which you need to divide the tempo in bpm"]],
    silent: "The sources give the arithmetic and the effect. They do not say which rates a genre prefers.",
    see: ["wobble-bass", "warped-bass", "reese-bass"] },
  { id: "detune", name: "Detune and unison", kind: SYNTH, sum: "Copies of one wave, each a little out of tune, beat against each other. That is the width of a supersaw.",
    words: "wide detuned supersaw, seven-voice unison lead, lush chorus of saws", listen: "One voice is thin. Three voices at 10 cents shimmer. Past 40 cents the note turns sour.",
    facts: [["Two tones close in pitch beat at the difference of their frequencies.", wp("Beat (acoustics)"), "the rate of which is the difference of the two frequencies"], ["Roland's Supersaw acts like seven sawtooth oscillators that are detuned against each other.", wp("Roland JP-8000"), "7 sawtooth oscillators detuned against each other"],
      ["Detuned bass patches with several oscillators can lose their low end in mono.", SOSBASS, "Multi-oscillator detuned bass synth patches can cause mono compatibility problems"]],
    silent: "The player spreads its voices evenly. The JP-8000 does not, so equal cents will not sound equal.",
    see: ["supersaw", "hoover", "reese-bass", "jp-8000"] },
  { id: "delay", name: "Delay times from the tempo", kind: MIX, sum: "An echo sits in the groove when its time is a note length. The tempo gives that time.",
    words: "tempo-synced delay, dotted eighth echoes, dub delay", listen: "Three sixteenths is the dotted eighth of dub techno: the echoes fall between the beats. Two sixteenths falls on the off-beat.",
    facts: [["A quarter note lasts 60,000 divided by the tempo, in milliseconds.", "x-sos-delay", "ms = 60,000"]],
    silent: "The other note lengths follow by arithmetic: a sixteenth is a quarter of that, and a dotted eighth is three sixteenths.",
    see: ["dub-chord", "arp-pluck", "slow-evolve"] },
  { id: "kick-bass", name: "Kick and bass", kind: MIX, sum: "Both live below 100 Hz and share the same headroom. Give each its own pitch, its own moment, or both.",
    words: "tight punchy kick, deep sub bass locked to the kick, clean low end", listen: "Put the bass on the kick, then between the kicks. Then move the kick away from the note of the bass. Use headphones or large speakers.",
    facts: [["Below 100 Hz the kick and the bass usually make up most of the level of a mix.", SOSBASS, "responsible for the lion's share of the mix bus's output level"], ["Producers often part the two in time, as with a bass on the off-beat.", SOSBASS, "separate the kick and bass parts in time"],
      ["Moving the pitch of the kick can save equalizing.", SOSBASS, "nudge your kick sample's pitch can save a good deal of EQ work"], ["A kick with a clear pitch can clash with the harmony. Change the speed of the sample to retune it, because pitch-shifters blur its attack.", SOSKICK, "tend to compromise the attack of percussive sounds"],
      ["Many club systems add the low frequencies of both channels together, so check the bass in mono.", SOSBASS, "many PAs sum low frequencies to mono"]],
    silent: "No opened source sets one crossover frequency between kick and bass for a genre.",
    see: ["offbeat-bass", "rolling-16ths", "sub-808", "four-on-floor"] },
  { id: "sidechain", name: "Sidechain ducking", kind: MIX, sum: "The kick turns the bass or the pads down, and they swell back before the next one. It makes room, and past a point it is the groove.",
    words: "sidechained pads, pumping bass, ducking under the kick", listen: "At 4 dB you hear a cleaner kick. At 20 dB with a long release the pad breathes in time.",
    facts: [["In electronic dance music the kick often controls a compressor on the bass, so the two do not collide.", wp("Dynamic range compression"), "side-chaining is often used on basslines, controlled by the kick drum"], ["Most producers avoid pumping. Many dance and hip-hop producers want it.", wp("Dynamic range compression"), "many dance and hip-hop musicians purposefully use this phenomenon"]],
    silent: "No opened source gives a depth or a release per genre. Set the release by ear, so that the level is back before the next kick.",
    see: ["sidechain-pump", "rumble", "rolling-16ths"] },
  { id: "loudness", name: "Loudness", kind: MIX, sum: "LUFS measures how loud a track sounds over its length. Releases differ by several dB between styles, and a streaming player can level them again.",
    words: "loud polished master, punchy dynamics, controlled low end", listen: "Set the dial to the number that your meter shows for the loud part of your track.",
    facts: [["Loudness normalization changes the level by perceived loudness, not by the highest peak.", wp("Audio normalization"), "Loudness normalization adjusts the recording based on perceived loudness"], ["YouTube aims at -14 LUFS, so it turns a track at -10 LUFS down by 4 dB.", wp("Audio normalization"), "YouTube will lower the loudness by 4 dB"],
      ["Bandcamp recommends no level and leaves the audio unchanged.", BC, "We don't have a recommended LUFS level for your uploads"], ["Raising loudness past full scale by compression can end in clipping and other distortion.", wp("Loudness war"), "efforts to increase loudness can result in clipping and other audible distortion"]],
    silent: "The ranges are shop previews, which hold the loud part of a track. They describe releases and are not a target.",
    see: ["sidechain-pump"] },
] as Concept[]);
