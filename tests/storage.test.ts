/**
 * Storyloom: storage tests.
 *
 * Saving and loading in the browser, reading story files, and the import checks that reject broken
 * or unsafe stories without touching the open one.
 */

import assert from "node:assert/strict";
import { test } from "vitest";

import { demoStory } from "../src/story/demo.ts";
import { readStoryFile, storyFileName } from "../src/story/files.ts";
import { makeChoice, MAX_FILE_SIZE } from "../src/story/model.ts";
import { parseStory, StoryFormatError } from "../src/story/parse.ts";
import { createLocalRepository, STORY_KEY } from "../src/story/repository.ts";

const demo = structuredClone(demoStory);

/** An in-memory Storage. */
function memory(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

// --- Browser storage ---
test("a first visit opens the demo, and a saved story comes back", () => {
  const storage = memory();
  const repository = createLocalRepository(storage);
  assert.deepEqual(repository.load(), { story: demo, error: "" });
  assert.ok(repository.save({ ...demo, title: "Mine" }));
  assert.equal(createLocalRepository(storage).load().story.title, "Mine");
  assert.ok(storage.data.has(STORY_KEY));
});

test("an unreadable saved story opens the demo and explains why", () => {
  const { story, error } = createLocalRepository(
    memory({ [STORY_KEY]: "{bad" }),
  ).load();
  assert.equal(story.id, demo.id);
  assert.match(error, /could not be read/);
});

test("a full or blocked store reports that it did not save", () => {
  const repository = createLocalRepository({
    getItem: () => null,
    setItem: () => {
      throw new Error("QuotaExceededError");
    },
  });
  assert.equal(repository.save(demo), false);
});

// --- Files ---
test("exported files are named after the story", () => {
  assert.equal(
    storyFileName(demo),
    "the-lanternkeeper-s-promise.storyloom.json",
  );
  assert.equal(storyFileName({ ...demo, title: "✦✦" }), "story.storyloom.json");
});

test("story files are read and checked, and bad files explain the problem", async () => {
  const file = (text: string) => new File([text], "story.storyloom.json");
  assert.equal((await readStoryFile(file(JSON.stringify(demo)))).id, demo.id);
  await assert.rejects(readStoryFile(file("not json")), /not a story file/);
  await assert.rejects(
    readStoryFile(file("x".repeat(MAX_FILE_SIZE + 1))),
    /under 250 KB/,
  );
});

test("the example story files in the repository import cleanly", async () => {
  const { readFileSync, readdirSync } = await import("node:fs");
  const files = readdirSync("examples").filter((name) =>
    name.endsWith(".json"),
  );
  assert.ok(files.length > 0);
  for (const name of files)
    assert.doesNotThrow(() =>
      parseStory(JSON.parse(readFileSync(`examples/${name}`, "utf8"))),
    );
});

// --- Import checks ---
test("broken stories are rejected without changing the open one", () => {
  const first = demo.entities[0]!;
  for (const value of [
    null,
    {},
    { ...demo, version: 2 },
    { ...demo, entities: [...demo.entities, first] },
    { ...demo, spawn: { x: 2, z: -1.6 } },
    { ...demo, entities: [{ ...first, scale: Infinity }] },
    {
      ...demo,
      entities: [
        {
          ...first,
          nodes: [
            {
              id: "x",
              text: "hey",
              choices: [{ ...makeChoice(), setFlag: "bad flag" }],
            },
          ],
        },
      ],
    },
  ])
    assert.throws(() => parseStory(value), StoryFormatError);
  assert.equal(demo.title, demoStory.title);
});

test("imports drop undeclared fields and keep story text as plain text", () => {
  const input = { ...structuredClone(demo), script: "alert(1)" };
  input.entities[0]!.text = "<script>bad()</script>";
  const parsed = parseStory(input);
  assert.ok(!("script" in parsed));
  assert.equal(parsed.entities[0]!.text, "<script>bad()</script>");
});
