/**
 * Storyloom: workspace tests.
 *
 * The screen state reducer: selecting, placing and moving objects, tabs, a new playthrough, a
 * replaced story, and the time of day each theme opens with.
 */

import assert from "node:assert/strict";
import { test } from "vitest";

import {
  initialWorkspace,
  nightFor,
  workspaceReducer as reduce,
} from "../src/app/workspace.ts";

const start = initialWorkspace();

test("selecting an object opens its details in the workshop", () => {
  const closed = reduce(start, { type: "workshop", open: false });
  const state = reduce(closed, { type: "select", id: "finn" });
  assert.equal(state.selected, "finn");
  assert.equal(state.workshopOpen, true);
  assert.equal(state.tab, "object");
});

test("placing clears the selection, and moving remembers the object", () => {
  let state = reduce(
    { ...start, selected: "finn" },
    { type: "place", kind: "fox" },
  );
  assert.equal(state.selected, null);
  assert.equal(state.placing, "fox");
  state = reduce(state, { type: "move", id: "finn", kind: "fox" });
  assert.equal(state.moving, "finn");
  state = reduce(state, { type: "placed" });
  assert.equal(state.placing, null);
  assert.equal(state.moving, null);
});

test("a new playthrough and a replaced story reset what was in progress", () => {
  const busy = {
    ...start,
    placing: "gate" as const,
    selected: "finn",
    dialog: "new" as const,
  };
  const run = reduce(busy, { type: "newRun" });
  assert.equal(run.run, start.run + 1);
  assert.equal(run.placing, null);
  const replaced = reduce({ ...busy, tab: "story" }, { type: "storyReplaced" });
  assert.equal(replaced.dialog, null);
  assert.equal(replaced.tab, "add");
  assert.equal(replaced.selected, null);
});

test("each theme opens in its own light until the player moves the slider", () => {
  assert.equal(nightFor(start, "woodland"), 0);
  assert.equal(nightFor(start, "moonlit"), 1);
  const dusk = reduce(start, { type: "night", theme: "woodland", value: 0.4 });
  assert.equal(nightFor(dusk, "woodland"), 0.4);
  // A different theme starts from its own light again
  assert.equal(nightFor(dusk, "moonlit"), 1);
});

test("the system's reduced motion setting is respected from the start", () => {
  assert.equal(initialWorkspace(true).reducedMotion, true);
});
