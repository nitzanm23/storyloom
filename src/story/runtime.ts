/**
 * StoryLoom: story runtime.
 *
 * The rules of play. Each function takes the story and the current session and returns the next
 * session: reaching an object, choosing in a conversation, entering a puzzle sequence, closing a
 * conversation. They never change the story and never touch React or the 3D world, so every rule
 * can be tested on its own.
 */

import { distance, INTERACT_RANGE } from "../island/layout";
import {
  entityName,
  findEntity,
  type Choice,
  type Entity,
  type Point,
  type Session,
  type Story,
} from "./model";

// --- Conditions ---
/** Whether the session has the item and the flag (an empty requirement always passes). */
export function requirement(s: Session, item: string, flag: string): boolean {
  return (
    (!item || s.inventory.includes(item)) && (!flag || s.flags.includes(flag))
  );
}

function addFlag(s: Session, flag: string): Session {
  return flag && !s.flags.includes(flag)
    ? { ...s, flags: [...s.flags, flag] }
    : s;
}

function addItem(s: Session, item: string): Session {
  return item && !s.inventory.includes(item)
    ? { ...s, inventory: [...s.inventory, item] }
    : s;
}

/** Why an object is not ready yet, naming the missing collectible when there is one. */
function notReadyMessage(story: Story, s: Session, e: Entity): string {
  const missingItem =
    e.requireItem && !s.inventory.includes(e.requireItem)
      ? ` Find ${entityName(story, e.requireItem, "the required item")}.`
      : "";
  const missingFlag =
    e.requireFlag && !s.flags.includes(e.requireFlag)
      ? " Something in the story still needs to change."
      : "";
  return `${e.name} is not ready.${missingItem}${missingFlag}`;
}

// --- Reaching an object ---
/**
 * The player reaches object `id` while standing at `position`. Too far away, or the story already
 * over, and nothing happens. Otherwise the object responds by its behavior: a collectible goes into
 * the satchel, a character opens its conversation, a puzzle opens its sigils, an ending ends the
 * story, and scenery shows its note.
 */
export function interactStory(
  story: Story,
  s: Session,
  id: string,
  position: Point,
): Session {
  if (s.ending) return s;
  const e = findEntity(story, id);
  if (!e || distance(e, position) > INTERACT_RANGE) return s;
  if (!requirement(s, e.requireItem, e.requireFlag))
    return {
      ...s,
      message: notReadyMessage(story, s, e),
      active: null,
      node: null,
    };

  const next = {
    ...s,
    visited: [...new Set([...s.visited, e.id])],
    message: "",
  };
  switch (e.behavior) {
    case "collect":
      if (s.inventory.includes(id)) return s;
      return addFlag(
        { ...addItem(next, id), message: `Collected ${e.name}. ${e.text}` },
        e.setFlag,
      );
    case "dialogue":
      return { ...next, active: id, node: e.nodes[0]?.id ?? null };
    case "puzzle":
      return e.setFlag && s.flags.includes(e.setFlag)
        ? { ...next, message: "This puzzle is already solved." }
        : { ...next, active: id, node: null, attempt: "" };
    case "ending":
      return addFlag(
        {
          ...next,
          ending: e.ending || "Your adventure is complete.",
          active: null,
          node: null,
        },
        e.setFlag,
      );
    case "scenery":
      return { ...next, message: e.text || `A quiet moment beside ${e.name}.` };
  }
}

// --- Conversations ---
/**
 * The player picks choice `choiceId` in the open conversation. A locked choice does nothing. A
 * choice can give an item and set a flag, then moves to its next node or, with none, ends the
 * conversation and sets the object's own flag.
 */
export function choose(story: Story, s: Session, choiceId: string): Session {
  if (s.ending) return s;
  const e = findEntity(story, s.active);
  const c = e?.nodes
    .find((n) => n.id === s.node)
    ?.choices.find((c) => c.id === choiceId);
  if (!e || !c || !requirement(s, c.requireItem, c.requireFlag)) return s;

  const next = addItem(addFlag({ ...s, message: "" }, c.setFlag), c.giveItem);
  if (c.next) return { ...next, node: c.next };
  return { ...addFlag(next, e.setFlag), active: null, node: null };
}

/**
 * Closes the open conversation or puzzle. Closing a conversation on a final node (one with no
 * choices) counts as finishing it, so the object's flag is set.
 */
export function closeDialogue(story: Story, s: Session): Session {
  const e = findEntity(story, s.active);
  const node = e?.nodes.find((n) => n.id === s.node);
  const finished =
    e?.behavior === "dialogue" && node && !node.choices.length
      ? addFlag(s, e.setFlag)
      : s;
  return { ...finished, active: null, node: null, attempt: "" };
}

// --- Puzzles ---
/** Records the sigils entered so far (at most 8) and clears the last message. */
export function enterSigils(s: Session, attempt: string): Session {
  return { ...s, attempt: attempt.slice(0, 8), message: "" };
}

/**
 * Tries the entered sequence. Right, and the puzzle closes and sets its flag. Wrong, and it clears.
 */
export function solvePuzzle(story: Story, s: Session): Session {
  const e = findEntity(story, s.active);
  if (
    !e ||
    e.behavior !== "puzzle" ||
    !requirement(s, e.requireItem, e.requireFlag)
  )
    return s;
  if (s.attempt !== e.code)
    return {
      ...s,
      attempt: "",
      message: "Not quite. Read the clue and try the sequence again.",
    };
  return {
    ...addFlag(s, e.setFlag),
    active: null,
    node: null,
    attempt: "",
    message: `${e.name} wakes. Something in this world has changed.`,
  };
}

// --- Hints ---
/** A short status for an object in the places list, such as "Needs Fern glimmer" or "Solved". */
export function entityHint(e: Entity, s: Session, story: Story): string {
  if (e.requireItem && !s.inventory.includes(e.requireItem))
    return `Needs ${entityName(story, e.requireItem)}`;
  if (e.requireFlag && !s.flags.includes(e.requireFlag))
    return "Needs a story event";
  if (e.behavior === "collect" && s.inventory.includes(e.id))
    return "In your satchel";
  if (e.behavior === "puzzle" && e.setFlag && s.flags.includes(e.setFlag))
    return "Solved";
  return {
    dialogue: "Talk or read",
    ending: "Discover an ending",
    puzzle: "Solve the sigils",
    collect: "Explore",
    scenery: "Explore",
  }[e.behavior];
}

/** Why a choice is locked, or "" when it can be chosen. */
export function choiceHint(c: Choice, s: Session, story: Story): string {
  if (requirement(s, c.requireItem, c.requireFlag)) return "";
  return c.requireItem && !s.inventory.includes(c.requireItem)
    ? `Needs ${entityName(story, c.requireItem)}`
    : "Needs a story event";
}
