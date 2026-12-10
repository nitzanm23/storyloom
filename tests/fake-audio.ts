/**
 * StoryLoom: a stand-in AudioContext.
 *
 * Enough of the Web Audio API for the soundscape to build its sound into, recording what it starts
 * and the levels it aims for, so tests can check the sound without a speaker. allow = false acts
 * like a browser that holds sound back until the page is clicked.
 */

class FakeParam {
  value = 0;
  targets: number[] = [];
  setTargetAtTime(value: number) {
    this.targets.push(value);
  }
  setValueAtTime() {}
  exponentialRampToValueAtTime() {}
}

class FakeNode {
  constructor(readonly kind: string) {}
  connect<T>(next: T) {
    return next;
  }
}

export class FakeAudioContext {
  static last: FakeAudioContext;
  state: "suspended" | "running" | "closed" = "suspended";
  currentTime = 0;
  sampleRate = 8000;
  destination = new FakeNode("destination");
  /** Oscillators started, by frequency, after the chord and the drifts. */
  started: number[] = [];
  gains: (FakeNode & { gain: FakeParam })[] = [];
  /** Set to false to act like a browser that holds sound back. */
  allow = true;

  constructor() {
    FakeAudioContext.last = this;
  }
  async resume() {
    if (this.allow) this.state = "running";
  }
  async suspend() {
    this.state = "suspended";
  }
  async close() {
    this.state = "closed";
  }
  createGain() {
    const node = Object.assign(new FakeNode("gain"), { gain: new FakeParam() });
    this.gains.push(node);
    return node;
  }
  createOscillator() {
    const node = Object.assign(new FakeNode("oscillator"), {
      type: "sine",
      frequency: new FakeParam(),
      detune: new FakeParam(),
      start: () => this.started.push(node.frequency.value),
      stop() {},
    });
    return node;
  }
  createBiquadFilter() {
    return Object.assign(new FakeNode("filter"), {
      type: "lowpass",
      frequency: new FakeParam(),
      Q: new FakeParam(),
    });
  }
  createDynamicsCompressor() {
    return Object.assign(new FakeNode("compressor"), {
      threshold: new FakeParam(),
      ratio: new FakeParam(),
    });
  }
  createStereoPanner() {
    return Object.assign(new FakeNode("panner"), { pan: new FakeParam() });
  }
  createBuffer(_channels: number, length: number) {
    const data = new Float32Array(length);
    return { getChannelData: () => data };
  }
  createBufferSource() {
    return Object.assign(new FakeNode("buffer"), {
      buffer: null,
      loop: false,
      start() {},
    });
  }
}
