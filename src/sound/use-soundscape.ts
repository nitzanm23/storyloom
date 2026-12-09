/**
 * StoryLoom: soundscape hook.
 *
 * Connects the soundscape to the app: it starts when the player turns the sound on and stops when
 * they turn it off, follows the time of day, rings a chime for each story moment, and goes quiet
 * while the tab is hidden. A browser that holds sound back on a fresh visit (the player turned it
 * on last time, but has not clicked anything yet) gets it on the first click or key press.
 */

import { useEffect, useRef } from "react";
import type { Session } from "../story/model";
import { cueFor } from "./cues";
import { createSoundscape, type Soundscape } from "./soundscape";

/** Whether this browser can make sound with the Web Audio API. */
export const soundSupported = () => typeof AudioContext !== "undefined";

interface Options {
  on: boolean;
  /** Time of day: 0 day to 1 night. */
  night: number;
  session: Session;
}

export function useSoundscape({ on, night, session }: Options): void {
  const scape = useRef<Soundscape | null>(null);
  const latestNight = useRef(night);
  const previous = useRef(session);

  // --- On and off ---
  useEffect(() => {
    if (!on) {
      scape.current?.stop();
      return;
    }
    if (!soundSupported()) return;
    const sound = (scape.current ??= createSoundscape());
    sound.setNight(latestNight.current);

    const retry = () => void sound.start();
    const waitForGesture = () => {
      document.addEventListener("pointerdown", retry, { once: true });
      document.addEventListener("keydown", retry, { once: true });
    };
    void sound.start().then((started) => started || waitForGesture());

    // A hidden tab plays nothing; coming back picks the sound up again
    const visibility = () =>
      document.hidden ? sound.stop() : void sound.start();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      document.removeEventListener("pointerdown", retry);
      document.removeEventListener("keydown", retry);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [on]);

  // --- Following the world ---
  useEffect(() => {
    latestNight.current = night;
    scape.current?.setNight(night);
  }, [night]);

  useEffect(() => {
    const cue = cueFor(previous.current, session);
    previous.current = session;
    if (cue) scape.current?.cue(cue);
  }, [session]);

  // The audio device is released when the app goes away
  useEffect(
    () => () => {
      scape.current?.dispose();
      scape.current = null;
    },
    [],
  );
}
