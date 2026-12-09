/**
 * StoryLoom: soundscape.
 *
 * The island's sound, made in the browser with the Web Audio API rather than played from files:
 * nothing to download, nothing to license, and every part follows the world. A soft chord and the
 * wind play throughout; birds call by day and crickets by night, crossfading as the light changes;
 * and each story moment rings its own short chime. Calls and chimes are placed at random in the
 * stereo field so the island sounds wide.
 *
 * The audio context is created on start(), which the app calls after the player turns the sound
 * on, because browsers only let a page make sound after a click or a key press.
 */

import type { Cue } from "./cues";

export interface Soundscape {
  /** Starts or resumes the sound. Resolves false when the browser still holds it back. */
  start(): Promise<boolean>;
  /** Fades the sound out and suspends it. */
  stop(): void;
  /** 0 is day, 1 is night; birds, crickets, and the chord follow it. */
  setNight(night: number): void;
  /** Rings the chime for a story moment (only while the sound is on). */
  cue(cue: Cue): void;
  /** Stops everything and releases the audio device. */
  dispose(): void;
}

/** The overall level: quiet enough to read and think over. */
const MASTER = 0.55;
/** Seconds for the sound to fade in or out, and for the light to change its voice. */
const FADE = 0.6;
const DAY_TO_NIGHT = 2.5;

// Two chords in the same key: G major 7 by day, E minor 7 by night (frequencies in hertz)
const DAY_CHORD = [196.0, 246.94, 293.66, 369.99];
const NIGHT_CHORD = [164.81, 196.0, 246.94, 293.66];

const CHIMES: Record<Cue, { notes: number[]; spread: number; length: number }> =
  {
    // Two rising notes when a conversation or puzzle opens
    meet: { notes: [659.25, 987.77], spread: 0.09, length: 1.1 },
    // A bright arpeggio for something into the satchel
    collect: { notes: [783.99, 1174.66, 1567.98], spread: 0.07, length: 1.2 },
    // Four steps up for a puzzle solved or a secret learned
    discover: {
      notes: [523.25, 659.25, 783.99, 1046.5],
      spread: 0.1,
      length: 1.4,
    },
    // The whole chord at once, left to ring, for an ending
    ending: {
      notes: [523.25, 659.25, 783.99, 1046.5, 1318.51],
      spread: 0.03,
      length: 3.2,
    },
  };

/**
 * Builds the soundscape. The context is made lazily, by `createContext`, so tests can pass a fake.
 */
export function createSoundscape(
  createContext: () => AudioContext = () => new AudioContext(),
): Soundscape {
  let ctx: AudioContext | null = null;
  let master: GainNode;
  let dayVoices: GainNode;
  let nightVoices: GainNode;
  let night = 0;
  let on = false;
  const timers = new Set<ReturnType<typeof setTimeout>>();

  // --- Building the graph ---
  function build(): AudioContext {
    const audio = createContext();
    master = audio.createGain();
    master.gain.value = 0;
    // A gentle compressor keeps a chime over the chord from ever getting harsh
    const glue = audio.createDynamicsCompressor();
    glue.threshold.value = -18;
    glue.ratio.value = 3;
    master.connect(glue).connect(audio.destination);

    // The chord, through one slowly breathing low-pass filter
    const warmth = audio.createBiquadFilter();
    warmth.type = "lowpass";
    warmth.frequency.value = 900;
    warmth.connect(master);
    breathe(audio, warmth.frequency, 0.07, 220);
    dayVoices = chord(audio, DAY_CHORD, warmth);
    nightVoices = chord(audio, NIGHT_CHORD, warmth);

    wind(audio).connect(master);
    return audio;
  }

  /** One chord of soft, slightly detuned pairs of triangle waves. */
  function chord(audio: AudioContext, notes: number[], out: AudioNode) {
    const level = audio.createGain();
    level.gain.value = 0;
    level.connect(out);
    for (const frequency of notes)
      for (const detune of [-5, 5]) {
        const voice = audio.createOscillator();
        voice.type = "triangle";
        voice.frequency.value = frequency;
        voice.detune.value = detune;
        voice.connect(level);
        voice.start();
      }
    return level;
  }

  /** Wind over the water: soft noise through a band-pass filter that drifts. */
  function wind(audio: AudioContext): AudioNode {
    const seconds = 3;
    const buffer = audio.createBuffer(
      1,
      audio.sampleRate * seconds,
      audio.sampleRate,
    );
    const data = buffer.getChannelData(0);
    // Brown noise (each sample a small step from the last) sounds like air rather than hiss
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      data[i] = last * 3.5;
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const band = audio.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 520;
    band.Q.value = 0.6;
    breathe(audio, band.frequency, 0.05, 260);
    const level = audio.createGain();
    level.gain.value = 0.16;
    source.connect(band).connect(level);
    source.start();
    return level;
  }

  /** Moves a value slowly up and down around where it is: `rate` in hertz, `depth` in its units. */
  function breathe(
    audio: AudioContext,
    param: AudioParam,
    rate: number,
    depth: number,
  ) {
    const lfo = audio.createOscillator();
    lfo.frequency.value = rate;
    const amount = audio.createGain();
    amount.gain.value = depth;
    lfo.connect(amount).connect(param);
    lfo.start();
  }

  /** A sound placed somewhere between left and right (when the browser can pan). */
  function placed(audio: AudioContext, spread = 0.7): AudioNode {
    if (typeof audio.createStereoPanner !== "function") return master;
    const pan = audio.createStereoPanner();
    pan.pan.value = (Math.random() * 2 - 1) * spread;
    pan.connect(master);
    return pan;
  }

  // --- Day and night ---
  function applyNight(audio: AudioContext) {
    const now = audio.currentTime;
    dayVoices.gain.setTargetAtTime(0.03 * (1 - night), now, DAY_TO_NIGHT / 3);
    nightVoices.gain.setTargetAtTime(0.03 * night, now, DAY_TO_NIGHT / 3);
  }

  /** Calls `fn` again and again, a random time apart, while the sound is on. */
  function every(min: number, max: number, fn: (audio: AudioContext) => void) {
    const next = () => {
      const timer = setTimeout(
        () => {
          timers.delete(timer);
          if (!on || !ctx) return;
          if (ctx.state === "running") fn(ctx);
          next();
        },
        (min + Math.random() * (max - min)) * 1000,
      );
      timers.add(timer);
    };
    next();
  }

  /** A bird: two to four quick whistles that sweep in pitch. */
  function bird(audio: AudioContext) {
    const loudness = 0.05 * (1 - night);
    if (loudness < 0.005) return;
    const out = placed(audio);
    const base = 2600 + Math.random() * 1600;
    const calls = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < calls; i++) {
      const at = audio.currentTime + i * 0.13;
      const whistle = audio.createOscillator();
      whistle.frequency.value = base;
      whistle.frequency.setValueAtTime(base, at);
      whistle.frequency.exponentialRampToValueAtTime(
        base * (i % 2 ? 0.78 : 1.3),
        at + 0.08,
      );
      envelope(audio, whistle, out, at, loudness, 0.09);
    }
  }

  /** Crickets: a short burst of high, fast pulses. */
  function crickets(audio: AudioContext) {
    const loudness = 0.018 * night;
    if (loudness < 0.003) return;
    const out = placed(audio, 0.9);
    const pulses = 3 + Math.floor(Math.random() * 4);
    for (let i = 0; i < pulses; i++) {
      const chirp = audio.createOscillator();
      chirp.frequency.value = 4400 + Math.random() * 300;
      envelope(
        audio,
        chirp,
        out,
        audio.currentTime + i * 0.065,
        loudness,
        0.035,
      );
    }
  }

  /** Plays one oscillator from `at` for `length` seconds: a quick rise and a soft fall. */
  function envelope(
    audio: AudioContext,
    source: OscillatorNode,
    out: AudioNode,
    at: number,
    peak: number,
    length: number,
  ) {
    const level = audio.createGain();
    level.gain.setValueAtTime(0.0001, at);
    level.gain.exponentialRampToValueAtTime(
      peak,
      at + Math.min(0.015, length / 4),
    );
    level.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(level).connect(out);
    source.start(at);
    source.stop(at + length + 0.05);
  }

  // --- The soundscape ---
  return {
    async start() {
      ctx ??= build();
      try {
        await ctx.resume();
      } catch {
        // Resolved below: the context stays suspended until the next click or key press
      }
      if (ctx.state !== "running") return false;
      if (!on) {
        on = true;
        applyNight(ctx);
        master.gain.setTargetAtTime(MASTER, ctx.currentTime, FADE / 3);
        every(1.8, 5.5, bird);
        every(0.9, 2.4, crickets);
      }
      return true;
    },

    stop() {
      on = false;
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
      const audio = ctx;
      if (!audio) return;
      master.gain.setTargetAtTime(0, audio.currentTime, FADE / 3);
      // Suspended once faded, so a silent page uses no audio processing
      const timer = setTimeout(
        () => {
          timers.delete(timer);
          if (!on) void audio.suspend().catch(() => {});
        },
        FADE * 1000 + 100,
      );
      timers.add(timer);
    },

    setNight(value) {
      night = Math.min(1, Math.max(0, value));
      if (ctx && on) applyNight(ctx);
    },

    cue(cue) {
      if (!ctx || !on || ctx.state !== "running") return;
      const { notes, spread, length } = CHIMES[cue];
      const out = placed(ctx, 0.35);
      notes.forEach((frequency, i) => {
        const at = ctx!.currentTime + i * spread;
        // Each note is a sine with a quieter octave above it, which reads as a small bell
        for (const [multiple, loudness] of [
          [1, 0.09],
          [2, 0.025],
        ] as const) {
          const tone = ctx!.createOscillator();
          tone.frequency.value = frequency * multiple;
          envelope(ctx!, tone, out, at, loudness, length);
        }
      });
    },

    dispose() {
      on = false;
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
      void ctx?.close().catch(() => {});
      ctx = null;
    },
  };
}
