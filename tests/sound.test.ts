/**
 * StoryLoom: sound tests.
 *
 * Which story moments ring a chime, the saved sound choice, and the soundscape itself, run against
 * a stand-in AudioContext that records what is built and played: nothing sounds until start(), the
 * light moves the birds and crickets, a chime plays only while the sound is on, and stop() and
 * dispose() let the audio device rest.
 */

import assert from "node:assert/strict";
import { afterEach, beforeEach, test, vi } from "vitest";

import { cueFor } from "../src/sound/cues.ts";
import {
  loadSoundPreference,
  saveSoundPreference,
  SOUND_KEY,
} from "../src/sound/preference.ts";
import { createSoundscape } from "../src/sound/soundscape.ts";
import { freshSession, type Session } from "../src/story/model.ts";
import { FakeAudioContext } from "./fake-audio.ts";

// --- Story cues ---
const session = (change: Partial<Session> = {}): Session => ({
  ...freshSession(),
  ...change,
});

test("each story moment has its chime, and an ordinary step has none", () => {
  const start = session();
  assert.equal(cueFor(start, session({ active: "finn" })), "meet");
  assert.equal(cueFor(start, session({ inventory: ["charm"] })), "collect");
  assert.equal(cueFor(start, session({ flags: ["gate-open"] })), "discover");
  assert.equal(cueFor(start, session({ ending: "Home at last." })), "ending");
  // An ending that also gives an item rings once, as an ending
  assert.equal(
    cueFor(start, session({ ending: "Done.", inventory: ["charm"] })),
    "ending",
  );
  assert.equal(cueFor(start, session({ message: "Too far away." })), null);
  // Closing a conversation is quiet
  assert.equal(cueFor(session({ active: "finn" }), start), null);
});

// --- Preference ---
function memoryStore() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

test("sound is off until the player turns it on, and the choice is remembered", () => {
  const store = memoryStore();
  assert.equal(loadSoundPreference(store), false);
  saveSoundPreference(true, store);
  assert.equal(store.getItem(SOUND_KEY), '{"on":true}');
  assert.equal(loadSoundPreference(store), true);
  saveSoundPreference(false, store);
  assert.equal(loadSoundPreference(store), false);
});

test("an unreadable or blocked preference counts as off", () => {
  const store = memoryStore();
  for (const saved of ["{broken", '"on"', '{"on":"yes"}', "null"]) {
    store.setItem(SOUND_KEY, saved);
    assert.equal(loadSoundPreference(store), false);
  }
  const blocked = {
    getItem: () => {
      throw new Error("blocked");
    },
    setItem: () => {
      throw new Error("blocked");
    },
  };
  assert.equal(loadSoundPreference(blocked), false);
  assert.doesNotThrow(() => saveSoundPreference(true, blocked));
});

const create = () =>
  createSoundscape(() => new FakeAudioContext() as unknown as AudioContext);
/** The first gain is the master level. */
const master = () => FakeAudioContext.last.gains[0]!.gain;

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

// --- The soundscape ---
test("nothing is built or heard until the sound starts, then it fades in", async () => {
  const scape = create();
  scape.cue("collect");
  scape.setNight(1);
  const built: FakeAudioContext | undefined = FakeAudioContext.last;
  assert.equal(built, undefined);

  assert.equal(await scape.start(), true);
  assert.equal(FakeAudioContext.last.state, "running");
  assert.equal(master().value, 0);
  assert.ok(master().targets.at(-1)! > 0);
  scape.dispose();
});

test("a browser that holds the sound back gets another try later", async () => {
  const scape = create();
  const first = scape.start();
  FakeAudioContext.last.allow = false;
  assert.equal(await first, true);
  scape.stop();
  await vi.advanceTimersByTimeAsync(1000);
  assert.equal(FakeAudioContext.last.state, "suspended");

  // Still held back: start reports it, and nothing fades in
  const targets = master().targets.length;
  assert.equal(await scape.start(), false);
  assert.equal(master().targets.length, targets);

  FakeAudioContext.last.allow = true;
  assert.equal(await scape.start(), true);
  scape.dispose();
});

test("chimes ring only while the sound is on, each with its own notes", async () => {
  const scape = create();
  await scape.start();
  const audio = FakeAudioContext.last;
  const before = audio.started.length;
  scape.cue("collect");
  // Three notes, each with its octave: six tones
  assert.equal(audio.started.length - before, 6);
  scape.cue("ending");
  assert.equal(audio.started.length - before, 6 + 10);

  scape.stop();
  scape.cue("meet");
  assert.equal(audio.started.length - before, 16);
  scape.dispose();
});

test("birds call by day and crickets by night", async () => {
  vi.spyOn(Math, "random").mockReturnValue(0.5);
  const scape = create();
  scape.setNight(0);
  await scape.start();
  const audio = FakeAudioContext.last;
  const calls = () =>
    audio.started.filter((frequency) => frequency > 2000).length;

  await vi.advanceTimersByTimeAsync(6000);
  const byDay = audio.started.filter((f) => f > 2000 && f < 4400);
  assert.ok(byDay.length > 0, "birds called");
  assert.ok(!audio.started.some((f) => f >= 4400), "no crickets by day");

  scape.setNight(1);
  const before = calls();
  await vi.advanceTimersByTimeAsync(6000);
  const byNight = audio.started.slice(-(calls() - before));
  assert.ok(byNight.length > 0, "crickets chirped");
  assert.ok(
    byNight.every((f) => f >= 4400),
    "no birds by night",
  );
  scape.dispose();
  vi.restoreAllMocks();
});

test("stopping fades out and rests the device; disposing closes it", async () => {
  const scape = create();
  await scape.start();
  const audio = FakeAudioContext.last;
  scape.stop();
  assert.equal(master().targets.at(-1), 0);
  await vi.advanceTimersByTimeAsync(1000);
  assert.equal(audio.state, "suspended");

  // Nothing calls while stopped
  const before = audio.started.length;
  await vi.advanceTimersByTimeAsync(10_000);
  assert.equal(audio.started.length, before);

  scape.dispose();
  await vi.advanceTimersByTimeAsync(0);
  assert.equal(audio.state, "closed");
});
