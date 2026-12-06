/**
 * StoryLoom: undo history.
 *
 * Keeps the last 60 versions of a story so every edit can be undone and redone. Each version is a
 * whole immutable story, so undo is simply stepping back to the previous one.
 */

import type { Story } from "./model";

/** How many earlier versions undo can reach. */
export const HISTORY_LIMIT = 60;

export interface History {
  past: Story[];
  present: Story;
  future: Story[];
}

/** A history whose only version is `story`. */
export const startHistory = (story: Story): History => ({
  past: [],
  present: structuredClone(story),
  future: [],
});

/**
 * Records `story` as the new present. An edit that changes nothing is not recorded, and a new edit
 * after an undo discards the versions that could have been redone.
 */
export function commit(h: History, story: Story): History {
  if (JSON.stringify(h.present) === JSON.stringify(story)) return h;
  return {
    past: [...h.past, h.present].slice(-HISTORY_LIMIT),
    present: story,
    future: [],
  };
}

/** Steps back one version, if there is one. */
export function undo(h: History): History {
  const previous = h.past.at(-1);
  if (!previous) return h;
  return {
    past: h.past.slice(0, -1),
    present: previous,
    future: [h.present, ...h.future],
  };
}

/** Steps forward one version, if an undo left one. */
export function redo(h: History): History {
  const [next, ...rest] = h.future;
  if (!next) return h;
  return { past: [...h.past, h.present], present: next, future: rest };
}
