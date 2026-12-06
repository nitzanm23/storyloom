/**
 * Storyloom: story tests.
 *
 * The demo story and the rules of play: proximity, conditions, both routes to the two endings, the
 * sigil puzzle, collectibles, and the story check that blocks a playtest.
 */

import assert from "node:assert/strict";
import { test } from "vitest";

import { demoStory } from "../src/story/demo.ts";
import {
  inspectStory,
  reachableNodes,
  storyErrors,
} from "../src/story/inspect.ts";
import { blankStory, freshSession, makeEntity } from "../src/story/model.ts";
import { parseStory } from "../src/story/parse.ts";
import {
  choiceHint,
  choose,
  closeDialogue,
  enterSigils,
  entityHint,
  interactStory,
  requirement,
  solvePuzzle,
} from "../src/story/runtime.ts";

const demo = structuredClone(demoStory);
const at = (id: string) => demo.entities.find((e) => e.id === id)!;

// --- Demo story ---
test("the demo story is valid, fully connected, and has two endings", () => {
  assert.deepEqual(parseStory(demo), demo);
  assert.deepEqual(storyErrors(demo), []);
  assert.equal(demo.entities.filter((e) => e.behavior === "ending").length, 2);
});

// --- Interactions ---
test("an object responds only when the player is close, it exists, and its conditions are met", () => {
  const s = freshSession();
  assert.equal(interactStory(demo, s, "finn", { x: 30, z: 30 }), s);
  assert.equal(interactStory(demo, s, "missing", demo.spawn), s);
  assert.equal(
    interactStory(demo, s, "moon-gate", at("moon-gate")).ending,
    null,
  );
  assert.match(
    interactStory(demo, s, "pedestal", at("pedestal")).message,
    /Fern glimmer/,
  );
});

test("helping the lanternkeeper leads through the puzzle to the kind ending", () => {
  const before = JSON.stringify(demo);
  let s = interactStory(demo, freshSession(), "finn", at("finn"));
  s = choose(demo, s, "help");
  assert.ok(s.flags.includes("kindness"));
  assert.equal(s.node, "clue");
  s = closeDialogue(demo, s);
  s = interactStory(demo, s, "glimmer", at("glimmer"));
  assert.ok(s.inventory.includes("glimmer"));
  s = interactStory(demo, s, "pedestal", at("pedestal"));
  assert.equal(s.active, "pedestal");

  s = solvePuzzle(demo, enterSigils(s, "123"));
  assert.ok(!s.flags.includes("lantern_lit"));
  assert.equal(s.attempt, "");
  assert.match(s.message, /Not quite/);

  s = solvePuzzle(demo, enterSigils(s, "314"));
  assert.ok(s.flags.includes("lantern_lit"));
  assert.equal(s.active, null);
  s = interactStory(demo, s, "moon-gate", at("moon-gate"));
  assert.match(s.ending!, /kinder way home/);
  // Playing never changes the story itself
  assert.equal(JSON.stringify(demo), before);
});

test("the quiet route gives an item and reaches the other ending", () => {
  let s = interactStory(demo, freshSession(), "finn", at("finn"));
  s = choose(demo, s, "leave");
  assert.equal(s.node, "shortcut");
  s = choose(demo, s, "accept");
  assert.ok(s.inventory.includes("charm"));
  assert.ok(s.flags.includes("quiet_path"));
  assert.equal(s.active, null);
  s = interactStory(demo, s, "quiet-gate", at("quiet-gate"));
  assert.match(s.ending!, /lantern is still waiting/);
  assert.ok(!s.flags.includes("lantern_lit"));
});

test("a locked choice cannot be chosen, and says what it needs", () => {
  const story = structuredClone(demo);
  const choice = story.entities.find((e) => e.id === "finn")!.nodes[0]!
    .choices[0]!;
  choice.requireItem = "glimmer";
  const s = interactStory(story, freshSession(), "finn", at("finn"));
  assert.equal(choose(story, s, "help"), s);
  assert.equal(choiceHint(choice, s, story), "Needs Fern glimmer");
  assert.ok(!requirement(s, "glimmer", ""));
  assert.ok(!requirement(s, "", "unmet"));
  assert.ok(requirement(s, "", ""));
});

test("collectibles are collected once, and a finished story cannot change", () => {
  let s = interactStory(demo, freshSession(), "glimmer", at("glimmer"));
  assert.equal(interactStory(demo, s, "glimmer", at("glimmer")), s);
  assert.equal(entityHint(at("glimmer"), s, demo), "In your satchel");
  s = { ...s, ending: "Finished" };
  assert.equal(interactStory(demo, s, "charm", at("charm")), s);
  assert.equal(choose(demo, s, "help"), s);
});

test("a puzzle sequence stops at eight sigils", () => {
  assert.equal(enterSigils(freshSession(), "1234123412").attempt, "12341234");
});

test("closing a conversation on its last line sets the object's flag", () => {
  const story = structuredClone(demo);
  const sign = story.entities.find((e) => e.id === "clue-sign")!;
  sign.setFlag = "read_sign";
  let s = interactStory(story, freshSession(), sign.id, sign);
  s = closeDialogue(story, s);
  assert.ok(s.flags.includes("read_sign"));
});

// --- Story check ---
test("an empty story can be edited but not played until it has an ending", () => {
  const story = blankStory();
  assert.ok(storyErrors(story).length > 0);
  const gate = makeEntity("gate", { x: 0, z: 3 });
  story.entities.push(gate);
  assert.deepEqual(storyErrors(story), []);
  assert.ok(interactStory(story, freshSession(), gate.id, gate).ending);
});

test("the check finds missing nodes, items, flags, and self-dependencies", () => {
  const story = structuredClone(demo);
  story.entities.find((e) => e.id === "finn")!.nodes[0]!.choices[0]!.next =
    "missing";
  story.entities.find((e) => e.id === "moon-gate")!.requireItem =
    "missing-item";
  story.entities.find((e) => e.id === "glimmer")!.requireItem = "glimmer";
  story.entities.find((e) => e.id === "pedestal")!.requireFlag = "impossible";
  const messages = storyErrors(story).map((i) => i.message);
  assert.ok(messages.some((m) => m.includes("missing node")));
  assert.ok(
    messages.some((m) => m.includes("required collectible is missing")),
  );
  assert.ok(messages.some((m) => m.includes("cannot require itself")));
  assert.ok(messages.some((m) => m.includes("“impossible”")));
});

test("a dialogue node nothing links to is a warning, not an error", () => {
  const story = structuredClone(demo);
  const finn = story.entities.find((e) => e.id === "finn")!;
  finn.nodes.push({ id: "hidden", text: "Hidden", choices: [] });
  assert.ok(!reachableNodes(finn).has("hidden"));
  const issue = inspectStory(story).find((i) =>
    i.message.includes("not linked"),
  );
  assert.equal(issue?.severity, "warning");
  assert.deepEqual(storyErrors(story), []);
});
