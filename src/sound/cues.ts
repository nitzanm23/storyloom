/**
 * StoryLoom: story cues.
 *
 * Which chime a moment of play deserves, read from how the playthrough changed: an ending, an item
 * collected, a flag earned (a puzzle solved or a secret learned), or a new conversation opened.
 * A pure function of two sessions, so the rules are tested without any sound.
 */

import type { Session } from "../story/model";

export type Cue = "meet" | "collect" | "discover" | "ending";

/** The cue for the change from `before` to `after`, or null when nothing worth a chime happened. */
export function cueFor(before: Session, after: Session): Cue | null {
  if (after.ending && !before.ending) return "ending";
  if (after.inventory.length > before.inventory.length) return "collect";
  if (after.flags.length > before.flags.length) return "discover";
  if (after.active && after.active !== before.active) return "meet";
  return null;
}
