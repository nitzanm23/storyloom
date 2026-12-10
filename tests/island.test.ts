/**
 * StoryLoom: island tests.
 *
 * Walking on the island (every demo object can be reached, but not the water or the open sky)
 * and the 3D models (every kind builds with real geometry).
 */

import assert from "node:assert/strict";
import * as T from "three";
import { test } from "vitest";

import { distance, findPath, walkable } from "../src/island/layout.ts";
import { demoStory } from "../src/story/demo.ts";
import { entityKinds } from "../src/story/model.ts";
import { makeDecoration } from "../src/world/models.ts";

// --- Walking ---
for (const e of demoStory.entities)
  test(`the player can walk to ${e.name}`, () => {
    const path = findPath(demoStory.spawn, e, true);
    assert.ok(path.length > 0);
    let previous = demoStory.spawn;
    for (const p of path) {
      assert.ok(walkable(p, true));
      assert.ok(distance(previous, p) < 0.8);
      previous = p;
    }
  });

test("the pond and the sky around the island cannot be walked to", () => {
  assert.ok(!walkable({ x: 2, z: -1.6 }, true));
  assert.equal(findPath(demoStory.spawn, { x: 2, z: -1.6 }, true).length, 0);
  assert.ok(!walkable({ x: 30, z: 0 }, true));
});

test("the islet is reachable only across the bridge", () => {
  const islet = { x: 9, z: -4 };
  assert.ok(findPath(demoStory.spawn, islet, true).length > 0);
  assert.equal(findPath(demoStory.spawn, islet, false).length, 0);
});

// --- Models ---
test("every object kind builds a model with finite geometry", () => {
  for (const kind of entityKinds) {
    const model = makeDecoration(kind);
    let meshes = 0;
    model.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      meshes++;
      for (const value of o.geometry.getAttribute("position").array)
        assert.ok(Number.isFinite(value), `${kind} has a broken vertex`);
      o.geometry.dispose();
    });
    assert.ok(meshes > 0, `${kind} has no meshes`);
  }
});
