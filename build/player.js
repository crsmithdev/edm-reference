// The note data of a technique, the Web Audio player and the MIDI export. The player and the export both read notesOf.
// A note is [start, length, MIDI pitch, velocity]; start and length are in sixteenth notes.
const ACCENT = 110; // a velocity from here up is an accent
const DRUMS = { kick: 1, snare: 1, hat: 1, ohat: 1, roll: 1, clap: 1, rim: 1, ride: 1, tom: 1, crash: 1, shaker: 1, perc: 1, cowbell: 1 };

/** One list of notes per part, over the whole technique. A technique with sections lays its parts out bar by bar. */
function notesOf(tech) {
  if (!tech.sections) return { bars: tech.bars, parts: tech.parts };
  const parts = Object.fromEntries(Object.keys(tech.parts).map((name) => [name, []]));
  let bar = 0;
  for (const [, length, names] of tech.sections) {
    for (const name of names) {
      const loop = Math.ceil(Math.max(...tech.parts[name].map((n) => n[0] + n[1])) / 16);
      for (let at = 0; at < length; at += loop)
        for (const [start, dur, pitch, vel] of tech.parts[name]) parts[name].push([(bar + at) * 16 + start, dur, pitch, vel]);
    }
    bar += length;
  }
  return { bars: bar, parts };
}

/** A standard MIDI file, format 1: a tempo track, then one track per part, drums on channel 10. */
function midiFile(tech) {
  const TICKS = 24; // per sixteenth note, so 96 per quarter note
  const text = (s) => [...new TextEncoder().encode(s)];
  const count = (n) => { const out = [n & 127]; while ((n >>= 7)) out.unshift((n & 127) | 128); return out; };
  const int = (n, size) => Array.from({ length: size }, (_, i) => (n >>> (8 * (size - 1 - i))) & 255);
  const meta = (type, data) => [255, type, ...count(data.length), ...data];
  // events are [tick, order, bytes]; at one tick a note ends before the next one starts
  const track = (events) => {
    let last = 0;
    const body = events.sort((a, b) => a[0] - b[0] || a[1] - b[1]).flatMap(([tick, , bytes]) => { const d = count(tick - last); last = tick; return [...d, ...bytes]; });
    body.push(0, 255, 47, 0);
    return [...text("MTrk"), ...int(body.length, 4), ...body];
  };
  const tempo = [[0, 0, meta(81, int(Math.round(6e7 / tech.bpm), 3))], [0, 0, meta(88, [4, 2, 24, 8])], [0, 0, meta(3, text(tech.name))]];
  let bar = 0;
  for (const [name, length] of tech.sections ?? []) { tempo.push([bar * 16 * TICKS, 0, meta(6, text(name))]); bar += length; }
  let melodic = 0;
  const tracks = Object.entries(notesOf(tech).parts).map(([name, notes]) => {
    const channel = DRUMS[name] ? 9 : melodic++;
    return track([[0, 0, meta(3, text(name))], ...notes.flatMap(([start, dur, pitch, vel]) => [
      [Math.round(start * TICKS), 2, [144 | channel, pitch, vel]],
      [Math.round((start + dur) * TICKS), 1, [128 | channel, pitch, 0]],
    ])]);
  });
  return new Uint8Array([...text("MThd"), ...int(6, 4), 0, 1, ...int(tracks.length + 1, 2), ...int(TICKS * 4, 2), ...track(tempo), ...tracks.flat()]);
}

const hz = (pitch) => 440 * 2 ** ((pitch - 69) / 12);

/** Starts the technique at a bar. Returns a handle with stop() and position(), the current step. */
function play(tech, fromBar, loop, onEnd) {
  const ctx = (play.ctx ??= new AudioContext());
  ctx.resume();
  const out = ctx.createGain();
  out.gain.value = 0.6;
  const limit = ctx.createDynamicsCompressor();
  out.connect(limit).connect(ctx.destination);
  const step = 15 / tech.bpm; // seconds in a sixteenth note
  const { bars, parts } = notesOf(tech);
  const total = bars * 16, first = fromBar * 16;
  const events = Object.entries(parts)
    .flatMap(([name, notes]) => {
      // a mono voice slides when a note lasts past the start of the next one
      const sorted = [...notes].sort((a, b) => a[0] - b[0]);
      return sorted.map((note, i) => ({ name, note, slideIn: i > 0 && sorted[i - 1][0] + sorted[i - 1][1] > note[0], slideOut: i + 1 < sorted.length && note[0] + note[1] > sorted[i + 1][0] }));
    })
    .sort((a, b) => a.note[0] - b.note[0]);

  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  noise.getChannelData(0).forEach((_, i, d) => (d[i] = Math.random() * 2 - 1));
  // the six square waves of the TR-808 cymbals, in Hz, with some noise
  const metal = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  metal.getChannelData(0).forEach((_, i, d) => (d[i] = [205, 304, 370, 523, 540, 800].reduce((sum, f) => sum + Math.sign(Math.sin((2 * Math.PI * f * i) / ctx.sampleRate)), 0) / 6 + Math.random() * 0.8 - 0.4));
  const warm = Float32Array.from({ length: 512 }, (_, i) => Math.tanh(2.2 * (i / 255.5 - 1)));
  const tail = ctx.createBuffer(2, ctx.sampleRate * 1.6, ctx.sampleRate);
  for (const side of [0, 1]) tail.getChannelData(side).forEach((_, i, d) => (d[i] = (Math.random() * 2 - 1) * Math.exp((-4.5 * i) / d.length)));
  const node = (kind, values, to) => {
    const n = ctx[kind]();
    for (const [k, v] of Object.entries(values)) n[k] instanceof AudioParam ? (n[k].value = v) : (n[k] = v);
    if (to) n.connect(to);
    return n;
  };
  const room = node("createBiquadFilter", { type: "highpass", frequency: 350 }, node("createConvolver", { buffer: tail }, out));
  // how much of a part goes to the room; kick and bass stay dry
  const ROOM = { snare: 0.16, roll: 0.16, clap: 0.2, rim: 0.2, tom: 0.15, hat: 0.04, ohat: 0.06, ride: 0.06, crash: 0.2, shaker: 0.05, perc: 0.15, cowbell: 0.12, chord: 0.25, lead: 0.25, pad: 0.35 };
  // Each part has its own chain into the mix, for the effects its voice asks for: drive, ducking, a delay and the room.
  const buses = {};
  function bus(name, v) {
    if (buses[name]) return buses[name];
    const mix = node("createGain", { gain: 1 }, out);
    let input = mix;
    if (v.drive) {
      const curve = Float32Array.from({ length: 512 }, (_, i) => Math.tanh(v.drive * (i / 255.5 - 1)) / Math.tanh(v.drive));
      input = node("createWaveShaper", { curve }, mix);
    }
    if (v.delay) {
      const delay = node("createDelay", { delayTime: v.delay * step }, out);
      const feedback = node("createGain", { gain: v.feedback }, delay);
      delay.connect(feedback);
      mix.connect(delay);
    }
    const wet = v.room ?? ROOM[name];
    if (wet) mix.connect(node("createGain", { gain: wet }, room));
    return (buses[name] = { input, mix });
  }
  // the level falls on every beat and climbs back, as under a sidechained compressor
  function duck(name, v, at, start, length) {
    const { mix } = bus(name, v), beat = 4 * step, { to = 0.08, release = 0.75 } = v.duck;
    for (let t = at - (start % 4) * step; t < at + length; t += beat) {
      if (t < at - 0.001) continue;
      mix.gain.setValueAtTime(to, t);
      mix.gain.linearRampToValueAtTime(1, t + beat * release);
    }
  }
  const env = (at, peak, decay, to) => {
    const g = node("createGain", { gain: 0 }, to);
    g.gain.setValueAtTime(peak, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + decay);
    return g;
  };
  const tone = (type, freq, at, length, to) => {
    const o = node("createOscillator", { type, frequency: freq }, to);
    o.start(at);
    o.stop(at + length);
    return o;
  };
  /** A tone that falls to a pitch. The start needs its own event, or the fall begins when the note is scheduled. */
  const fall = (type, from, pitch, time, at, length, to) => {
    const o = tone(type, from, at, length, to);
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(pitch, at + time);
  };
  const hiss = (at, length, filter, freq, peak, to, buffer = noise) => {
    const source = node("createBufferSource", { buffer }, node("createBiquadFilter", { type: filter, frequency: freq }, env(at, peak, length, to)));
    source.start(at, Math.random() * 0.5, length);
  };
  // A drum takes the time, the loudness, where to play, the pitch, the length of the note in seconds and its voice.
  const drum = {
    kick: (at, v, to, pitch, length, { tune = 45 }) => {
      fall("sine", 280, tune, 0.07, at, 0.45, node("createWaveShaper", { curve: warm }, env(at, v, 0.45, to)));
      hiss(at, 0.012, "highpass", 2500, v * 0.35, to);
    },
    hardkick: (at, v, to, pitch, length) => fall("sine", hz(pitch) * 6, hz(pitch), 0.06, at, length, env(at, v, length * 1.5, to)),
    // written at MIDI pitch 38; another pitch tunes the drum, as in a roll that climbs
    snare: (at, v, to, pitch) => {
      const tune = 2 ** ((pitch - 38) / 12);
      hiss(at, 0.22, "highpass", 1400 * tune, v * 0.55, to);
      fall("triangle", 330 * tune, 185 * tune, 0.03, at, 0.14, env(at, v * 0.7, 0.14, to));
      fall("triangle", 480 * tune, 330 * tune, 0.02, at, 0.08, env(at, v * 0.35, 0.08, to));
    },
    // noise held at one level, then cut off
    gated: (at, v, to, pitch) => {
      const gate = node("createGain", { gain: 0 }, to);
      gate.gain.setValueAtTime(v * 0.5, at);
      gate.gain.setValueAtTime(0, at + 0.28);
      const source = node("createBufferSource", { buffer: noise }, node("createBiquadFilter", { type: "bandpass", frequency: 1500, Q: 0.5 }, gate));
      source.start(at, Math.random() * 0.5, 0.3);
      drum.snare(at, v, to, pitch);
    },
    hat: (at, v, to) => hiss(at, 0.06, "highpass", 7500, v * 0.6, to, metal),
    ohat: (at, v, to) => hiss(at, 0.3, "highpass", 7000, v * 0.5, to, metal),
    crash: (at, v, to) => hiss(at, 0.95, "highpass", 4500, v * 0.35, to),
    shaker: (at, v, to) => hiss(at, 0.07, "bandpass", 6500, v * 0.35, to),
    ride: (at, v, to) => hiss(at, 0.7, "highpass", 5500, v * 0.28, to, metal),
    clap: (at, v, to) => { for (const [late, length] of [[0, 0.02], [0.012, 0.02], [0.024, 0.18]]) hiss(at + late, length, "bandpass", 1300, v * 1.2, to); },
    rim: (at, v, to) => tone("triangle", 820, at, 0.05, env(at, v * 0.6, 0.05, to)),
    tom: (at, v, to, pitch) => fall("sine", hz(pitch) * 1.6, hz(pitch), 0.08, at, 0.3, env(at, v, 0.3, to)),
    cowbell: (at, v, to, pitch) => {
      const band = node("createBiquadFilter", { type: "bandpass", frequency: hz(pitch) * 1.5, Q: 1 }, env(at, v * 0.5, 0.3, to));
      for (const interval of [0, 7]) tone("square", hz(pitch + interval), at, 0.3, band);
    },
    riser: (at, v, to, pitch, length) => {
      const gain = node("createGain", { gain: 0 }, to);
      gain.gain.setValueAtTime(0.001, at);
      gain.gain.exponentialRampToValueAtTime(v * 0.35, at + length);
      gain.gain.setValueAtTime(0, at + length + 0.01);
      const band = node("createBiquadFilter", { type: "bandpass", frequency: 300, Q: 2 }, gain);
      band.frequency.setValueAtTime(300, at);
      band.frequency.exponentialRampToValueAtTime(8000, at + length);
      const source = node("createBufferSource", { buffer: noise, loop: true }, band);
      source.start(at);
      source.stop(at + length);
    },
  };
  drum.roll = drum.snare;
  /** Plays a recorded drum of the TR-808. A tuned drum changes its speed, as a sampler does. */
  function sampled(sound, at, v, to, pitch, { tune = 50 }) {
    const { buffer, level, base } = sampled.kit[sound];
    const rate = { kick: tune / 50, snare: 2 ** ((pitch - 38) / 12), tom: hz(pitch) / base, cowbell: pitch === 56 ? 1 : hz(pitch) / base }[sound] ?? 1;
    const source = node("createBufferSource", { buffer, playbackRate: Math.max(0.4, Math.min(3, rate)) }, node("createGain", { gain: v * level }, to));
    source.start(at);
  }
  // each sound: its level beside the synthesized one, and the pitch in Hz of the recording
  if (tech.kit) sampled.kit = play.kit ??= Object.fromEntries(Object.entries({ kick: [1.3], snare: [1.4], clap: [1], rim: [0.6], hat: [0.8], ohat: [0.6], crash: [0.4], shaker: [0.35], cowbell: [0.5, 540], tom: [1, 135] }).map(([name, [level, base]]) => {
    const [rate, text] = D.kit.sounds[name], bytes = Uint8Array.from(atob(text), (c) => c.charCodeAt(0)), pcm = new Int16Array(bytes.buffer);
    const buffer = ctx.createBuffer(1, pcm.length, rate);
    buffer.copyToChannel(Float32Array.from(pcm, (x) => x / 32768), 0);
    return [name, { buffer, level, base }];
  }));

  // A mono synth voice keeps its oscillators running and shapes each note with the gate and the filter.
  const mono = {};
  function monoVoice(name, v) {
    const gate = node("createGain", { gain: 0 }, bus(name, v).input);
    // two 12 dB filters make 24 dB per octave; Web Audio takes the resonance of a low-pass in dB
    const q = v.resonance ?? (v.resonancePercent ?? 0) * 0.2;
    const second = node("createBiquadFilter", { type: "lowpass", frequency: v.cutoff, Q: 0 }, gate);
    const filter = node("createBiquadFilter", { type: "lowpass", frequency: v.cutoff, Q: q }, second);
    const detune = v.sound === "reese" ? [v.semitones * 100, -v.semitones * 100] : [0];
    const oscillators = detune.map((cents) => {
      const o = node("createOscillator", { type: v.wave ?? "sawtooth", detune: cents }, filter);
      o.start();
      return o;
    });
    // a low-frequency oscillator moves the cutoff; v.wobble is the length of one cycle in steps
    if (v.wobble) {
      const lfo = node("createOscillator", { frequency: 1 / (v.wobble * step) });
      const depth = node("createGain", { gain: v.depth });
      lfo.connect(depth);
      depth.connect(filter.frequency);
      depth.connect(second.frequency);
      lfo.start();
      oscillators.push(lfo);
    }
    return { gate, filters: [filter, second], oscillators };
  }
  function playMono(name, v, { note: [start, dur, pitch, vel], slideIn, slideOut }, at) {
    const voice = (mono[name] ??= monoVoice(name, v));
    if (v.duck) duck(name, v, at, start, dur * step);
    const accent = v.sound === "acid" && vel >= ACCENT;
    const force = accent ? 1.35 : vel / 100; // most notes are written at 100
    const level = (v.sound === "reese" ? 0.3 : 0.28) * force;
    for (const o of voice.oscillators.slice(0, v.sound === "reese" ? 2 : 1))
      slideIn ? o.frequency.setTargetAtTime(hz(pitch), at, (v.glide ?? 0.04) / 3) : o.frequency.setValueAtTime(hz(pitch), at);
    if (!slideIn) {
      voice.gate.gain.setTargetAtTime(level, at, 0.003);
      for (const f of voice.filters) {
        if (!v.envmod) continue;
        f.frequency.setValueAtTime(v.cutoff + v.envmod * (accent ? 2 : force), at);
        f.frequency.setTargetAtTime(v.cutoff, at, v.decay / 3);
      }
    }
    if (!slideOut) voice.gate.gain.setTargetAtTime(0, at + dur * step * (v.sound === "reese" ? 0.98 : 0.85), 0.008);
  }
  function playPoly(name, v, [start, dur, pitch, vel], at) {
    const length = dur * step;
    const soft = v.sound === "pad";
    const count = v.oscillators ?? 1, octaves = v.octaves ?? [0];
    const attack = v.attack ?? (soft ? 0.15 : 0.005);
    const filter = node("createBiquadFilter", { type: "lowpass", frequency: v.cutoff, Q: v.resonance ?? 0 }, bus(name, v).input), gain = node("createGain", { gain: 0 }, filter);
    const level = (vel / 127) * (soft ? 0.09 : 0.2) / Math.sqrt(count * octaves.length);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level, at + attack);
    // a plucked voice dies away by itself, a held one at the end of its note
    if (v.pluck) gain.gain.setTargetAtTime(0, at + attack, v.pluck / 3);
    else gain.gain.setTargetAtTime(0, at + length * 0.9, soft ? 0.12 : 0.03);
    if (v.duck) duck(name, v, at, start, length);
    const last = (v.pluck ?? length) + 0.5;
    // the same oscillator on the cutoff as in a mono voice, but it starts again with each note
    if (v.wobble) tone("sine", 1 / (v.wobble * step), at, last, node("createGain", { gain: v.depth }, filter.frequency));
    for (const octave of octaves)
      for (let i = 0; i < count; i++) {
        // detuned voices spread from left to right
        const o = tone(v.wave ?? "sawtooth", hz(pitch + octave), at, last, count > 1 ? node("createStereoPanner", { pan: i % 2 ? 0.7 : -0.7 }, gain) : gain);
        o.detune.value = count > 1 ? v.detune * ((2 * i) / (count - 1) - 1) : 0;
        // frequency modulation: a sine at v.ratio times the pitch bends it by v.index times its own frequency, and fades first
        if (v.index) {
          const freq = hz(pitch + octave) * v.ratio;
          tone("sine", freq, at, last, env(at, freq * v.index * (vel / 100), (v.pluck ?? length) * 0.5, o.frequency));
        }
        // v.bend is the distance in semitones that the pitch starts from
        if (v.bend) {
          o.frequency.setValueAtTime(hz(pitch + octave + v.bend), at);
          o.frequency.exponentialRampToValueAtTime(hz(pitch + octave), at + v.bendTime);
        }
      }
  }

  let t0 = ctx.currentTime + 0.08, i = events.findIndex((e) => e.note[0] >= first), base = first;
  function tick() {
    const soon = ctx.currentTime + 0.2;
    for (;;) {
      if (i < 0 || i >= events.length) {
        if (!loop) break;
        t0 += (total - base) * step;
        base = 0;
        i = 0;
      }
      const e = events[i], at = t0 + (e.note[0] - base) * step;
      if (at > soon) return;
      if (tech.muted?.has(e.name)) { i++; continue; } // a layer of a sketch can be switched off while it plays
      const v = tech.voices[e.name];
      const sound = v.sound ?? (e.name === "roll" ? "snare" : e.name), hit = drum[sound], loud = (e.note[3] / 127) ** 1.5;
      if (sampled.kit?.[sound]) sampled(sound, at, loud, bus(e.name, v).input, e.note[2], v);
      else if (hit) hit(at, loud, bus(e.name, v).input, e.note[2], e.note[1] * step, v);
      else if (v.mono || v.sound === "acid" || v.sound === "reese" || v.sound === "saw" && v.oscillators === 1) playMono(e.name, v, e, at);
      else playPoly(e.name, v, e.note, at);
      i++;
    }
    if (ctx.currentTime > t0 + (total - base) * step) { handle.stop(); onEnd(); }
  }
  const timer = setInterval(tick, 50);
  const handle = {
    stop() {
      clearInterval(timer);
      out.gain.setTargetAtTime(0, ctx.currentTime, 0.01);
      setTimeout(() => { out.disconnect(); for (const v of Object.values(mono)) v.oscillators.forEach((o) => o.stop()); }, 100);
    },
    position: () => {
      const p = base + (ctx.currentTime - t0) / step;
      return Math.max(first, loop ? ((p % total) + total) % total : Math.min(p, total));
    },
  };
  tick();
  return handle;
}
