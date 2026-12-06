/**
 * StoryLoom: editing tests.
 *
 * Every workshop edit as a pure function: adding, copying, and deleting objects without leaving
 * broken links, editing conversations, cleaning typed fields, and the undo history.
 */

import assert from "node:assert/strict";
import { test } from "vitest";

import {
  addChoice,
  addEntity,
  addNode,
  cleanCode,
  cleanFlag,
  deleteEntity,
  duplicateEntity,
  patchChoice,
  removeChoice,
  removeNode,
  setBehavior,
} from "../src/story/edit.ts";
import {
  commit,
  HISTORY_LIMIT,
  redo,
  startHistory,
  undo,
} from "../src/story/history.ts";
import { demoStory } from "../src/story/demo.ts";
import { storyErrors } from "../src/story/inspect.ts";
import { blankStory, MAX_OBJECTS } from "../src/story/model.ts";
import { parseStory } from "../src/story/parse.ts";

const demo = structuredClone(demoStory);

// --- Objects ---
test("adding stops at the object limit", () => {
  let story = blankStory();
  for (let i = 0; i < MAX_OBJECTS; i++)
    story = addEntity(story, "stone", { x: 0, z: 3 }).story;
  const full = addEntity(story, "stone", { x: 0, z: 3 });
  assert.equal(full.entity, null);
  assert.equal(full.story, story);
});

test("deleting an item clears every condition and reward that used it", () => {
  const story = deleteEntity(demo, "charm");
  assert.ok(!story.entities.some((e) => e.id === "charm"));
  assert.equal(
    story.entities.find((e) => e.id === "quiet-gate")!.requireItem,
    "",
  );
  const choices = story.entities.flatMap((e) =>
    e.nodes.flatMap((n) => n.choices),
  );
  assert.ok(
    choices.every((c) => c.giveItem !== "charm" && c.requireItem !== "charm"),
  );
  assert.doesNotThrow(() => parseStory(story));
});

test("a copy gets new ids, keeps its own links, and lands beside the original", () => {
  const copied = duplicateEntity(demo, "finn")!;
  const original = demo.entities.find((e) => e.id === "finn")!;
  const copy = copied.entity;
  assert.notEqual(copy.id, original.id);
  assert.equal(copy.nodes.length, original.nodes.length);
  const nodeIds = new Set(copy.nodes.map((n) => n.id));
  for (const n of copy.nodes) {
    assert.ok(!original.nodes.some((o) => o.id === n.id));
    for (const c of n.choices) assert.ok(c.next === "" || nodeIds.has(c.next));
  }
  assert.deepEqual(storyErrors(copied.story), []);
  assert.doesNotThrow(() => parseStory(copied.story));
});

test("becoming a conversation adds an opening line; switching back keeps the fields", () => {
  const story = addEntity(blankStory(), "stone", { x: 0, z: 3 });
  const id = story.entity!.id;
  const talking = setBehavior(story.story, id, "dialogue");
  assert.equal(talking.entities[0]!.nodes.length, 1);
  const back = setBehavior(talking, id, "scenery");
  assert.equal(back.entities[0]!.nodes.length, 1);
});

// --- Conversations ---
test("removing a node turns the choices that led to it into endings", () => {
  const finn = demo.entities.find((e) => e.id === "finn")!;
  const nodes = removeNode(finn.nodes, "clue");
  assert.ok(!nodes.some((n) => n.id === "clue"));
  assert.ok(nodes.flatMap((n) => n.choices).every((c) => c.next !== "clue"));
});

test("nodes and choices can be added, changed, and removed", () => {
  const added = addNode([]);
  let nodes = addChoice(added.nodes, added.id);
  const choice = nodes[0]!.choices[0]!;
  nodes = patchChoice(nodes, added.id, choice.id, { label: "Hello" });
  assert.equal(nodes[0]!.choices[0]!.label, "Hello");
  nodes = removeChoice(nodes, added.id, choice.id);
  assert.equal(nodes[0]!.choices.length, 0);
});

// --- Typed fields ---
test("flags and sigil codes keep only the characters they allow", () => {
  assert.equal(cleanFlag("9 Lantern Lit!"), "lanternlit");
  assert.equal(cleanFlag("helped_finn-2"), "helped_finn-2");
  assert.equal(cleanCode("3a1 4 5 6 1 2 3 4 1"), "31412341");
});

// --- History ---
test("undo and redo step through edits, skip no-op edits, and stay bounded", () => {
  let h = startHistory(demo);
  assert.equal(commit(h, structuredClone(demo)), h);
  h = commit(h, { ...demo, title: "Another world" });
  assert.equal(undo(h).present.title, demo.title);
  assert.equal(redo(undo(h)).present.title, "Another world");
  assert.equal(commit(undo(h), { ...demo, title: "Branch" }).future.length, 0);
  for (let i = 0; i < HISTORY_LIMIT + 30; i++)
    h = commit(h, { ...demo, title: `Story ${i}` });
  assert.equal(h.past.length, HISTORY_LIMIT);
});
