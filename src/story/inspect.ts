/**
 * StoryLoom: story check.
 *
 * Finds the problems that would stop a story from being played or finished: missing endings, links
 * to objects or flags that do not exist, puzzles without a valid code, and dialogue that can never
 * be reached. Errors block a playtest. Warnings only advise.
 */

import { SIGIL_CODE, type Entity, type Story } from "./model";

export interface Issue {
  severity: "error" | "warning";
  /** The object the issue belongs to, or null for the story as a whole. */
  entity: string | null;
  message: string;
}

// --- Story check ---
/** Every issue in the story, errors and warnings together, in story order. */
export function inspectStory(story: Story): Issue[] {
  const issues: Issue[] = [];
  const add = (
    severity: Issue["severity"],
    entity: string | null,
    message: string,
  ) => issues.push({ severity, entity, message });

  const items = new Set(
    story.entities.filter((e) => e.behavior === "collect").map((e) => e.id),
  );
  const flags = flagsSet(story.entities);

  if (!story.entities.some((e) => e.behavior === "ending"))
    add(
      "error",
      null,
      "Add at least one ending so the adventure can be completed.",
    );

  for (const e of story.entities) {
    if (e.requireItem && !items.has(e.requireItem))
      add("error", e.id, `${e.name}: required collectible is missing.`);
    if (e.requireItem === e.id)
      add("error", e.id, `${e.name}: an object cannot require itself.`);
    if (e.requireFlag && !flags.has(e.requireFlag))
      add("error", e.id, `${e.name}: no action sets flag “${e.requireFlag}”.`);
    if (e.requireFlag && e.setFlag === e.requireFlag && !setElsewhere(story, e))
      add("error", e.id, `${e.name}: its condition depends on its own reward.`);
    if (e.behavior === "dialogue") inspectDialogue(e, items, flags, add);
    if (e.behavior === "puzzle") {
      if (!SIGIL_CODE.test(e.code))
        add("error", e.id, `${e.name}: use 2 to 8 sigils, numbered 1 to 4.`);
      if (!e.setFlag)
        add("warning", e.id, `${e.name}: this puzzle has no flag reward.`);
    }
  }

  if (!story.entities.some((e) => e.behavior === "dialogue"))
    add(
      "warning",
      null,
      "A character or sign can help players understand the story.",
    );
  return issues;
}

/** Only the issues that block a playtest. */
export const storyErrors = (story: Story) =>
  inspectStory(story).filter((issue) => issue.severity === "error");

// --- Dialogue ---
/**
 * Checks one conversation: every node reachable from the opening, every link and reference real.
 */
function inspectDialogue(
  e: Entity,
  items: Set<string>,
  flags: Set<string>,
  add: (severity: Issue["severity"], entity: string, message: string) => void,
) {
  if (!e.nodes.length)
    add("error", e.id, `${e.name}: add an opening dialogue node.`);
  const ids = new Set(e.nodes.map((n) => n.id));
  const reachable = reachableNodes(e);

  for (const n of e.nodes) {
    if (!n.text.trim())
      add("warning", e.id, `${e.name}: a dialogue node has no text.`);
    if (!reachable.has(n.id))
      add(
        "warning",
        e.id,
        `${e.name}: a dialogue node is not linked from the opening.`,
      );
    for (const c of n.choices) {
      if (c.next && !ids.has(c.next))
        add("error", e.id, `${e.name}: a choice points to a missing node.`);
      for (const ref of [c.requireItem, c.giveItem])
        if (ref && !items.has(ref))
          add(
            "error",
            e.id,
            `${e.name}: a choice refers to a missing collectible.`,
          );
      if (c.requireFlag && !flags.has(c.requireFlag))
        add("error", e.id, `${e.name}: a choice requires an undefined flag.`);
    }
  }
}

/** The ids of every node a player can reach by following choices from the opening node. */
export function reachableNodes(e: Entity): Set<string> {
  const reachable = new Set<string>();
  const visit = (id: string) => {
    if (reachable.has(id)) return;
    reachable.add(id);
    for (const c of e.nodes.find((n) => n.id === id)?.choices ?? [])
      if (c.next) visit(c.next);
  };
  if (e.nodes[0]) visit(e.nodes[0].id);
  return reachable;
}

// --- Flags ---
/** Every flag something in the story can set: an object's reward or a dialogue choice. */
function flagsSet(entities: Entity[]): Set<string> {
  return new Set(
    entities
      .flatMap((e) => [
        e.setFlag,
        ...e.nodes.flatMap((n) => n.choices.map((c) => c.setFlag)),
      ])
      .filter(Boolean),
  );
}

/** Whether another object, or a choice in it, can set the flag this object requires. */
const setElsewhere = (story: Story, e: Entity) =>
  story.entities.some(
    (other) =>
      other.id !== e.id &&
      (other.setFlag === e.requireFlag ||
        other.nodes.some((n) =>
          n.choices.some((c) => c.setFlag === e.requireFlag),
        )),
  );
