/**
 * StoryLoom: workspace tests.
 *
 * The screen state reducer: selecting and editing objects, one panel at a time, placing and moving,
 * a new playthrough, a replaced story, the journal, and the time of day each theme opens with.
 */

import assert from "node:assert/strict";
import { test } from "vitest";

import {
  initialWorkspace,
  nightFor,
  workspaceReducer as reduce,
} from "../src/app/workspace.ts";

const start = initialWorkspace();

test("choosing an object shows its quick actions; editing opens its panel", () => {
  const chosen = reduce(start, { type: "select", id: "finn" });
  assert.equal(chosen.selected, "finn");
  assert.equal(chosen.panel, null);
  const editing = reduce(chosen, { type: "edit", id: "finn" });
  assert.equal(editing.panel, "object");
  // Choosing empty ground closes the editor, but not the objects list
  assert.equal(reduce(editing, { type: "select", id: null }).panel, null);
  const listing = reduce(start, { type: "panel", panel: "objects" });
  assert.equal(reduce(listing, { type: "select", id: null }).panel, "objects");
});

test("placing closes every panel so the whole island can be used", () => {
  const busy = reduce(start, { type: "panel", panel: "add" });
  const placing = reduce(busy, { type: "place", kind: "gate" });
  assert.equal(placing.panel, null);
  assert.equal(placing.placing, "gate");
  // Opening a panel stops placing
  assert.equal(
    reduce(placing, { type: "panel", panel: "story" }).placing,
    null,
  );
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
  const replaced = reduce(
    { ...busy, panel: "story" },
    { type: "storyReplaced" },
  );
  assert.equal(replaced.dialog, null);
  assert.equal(replaced.panel, null);
  assert.equal(replaced.selected, null);
});

test("each theme opens in its own light until the player switches it", () => {
  assert.equal(nightFor(start, "woodland"), 0);
  assert.equal(nightFor(start, "moonlit"), 1);
  const dusk = reduce(start, { type: "night", theme: "woodland", value: 0.4 });
  assert.equal(nightFor(dusk, "woodland"), 0.4);
  // A different theme starts from its own light again
  assert.equal(nightFor(dusk, "moonlit"), 1);
});

test("reduced motion is respected, and the journal starts open", () => {
  assert.equal(initialWorkspace(true).reducedMotion, true);
  assert.equal(initialWorkspace().journalOpen, true);
  assert.equal(
    reduce(initialWorkspace(), { type: "journal", open: false }).journalOpen,
    false,
  );
});
