/**
 * StoryLoom: story edits.
 *
 * Every change the workshop makes to a story, as a pure function that returns a new story. Deleting
 * an object or a node also clears every reference to it, so an edit can never leave a broken link
 * behind. The undo history records each result.
 */

import { walkable } from "../island/layout";
import {
  makeChoice,
  makeEntity,
  MAX_OBJECTS,
  type Behavior,
  type Choice,
  type DialogueNode,
  type Entity,
  type EntityKind,
  type Point,
  type Story,
} from "./model";

// --- Objects ---
/** Adds a new object of `kind` at `p`. Returns the story unchanged when it is full. */
export function addEntity(
  story: Story,
  kind: EntityKind,
  p: Point,
): { story: Story; entity: Entity | null } {
  if (story.entities.length >= MAX_OBJECTS) return { story, entity: null };
  const entity = makeEntity(kind, p);
  return { story: { ...story, entities: [...story.entities, entity] }, entity };
}

/** Applies `changes` to the object with this id. */
export function patchEntity(
  story: Story,
  id: string,
  changes: Partial<Entity>,
): Story {
  return {
    ...story,
    entities: story.entities.map((e) =>
      e.id === id ? { ...e, ...changes } : e,
    ),
  };
}

/**
 * Changes what an object does. An object that becomes a conversation gets an opening node if it has
 * none. Its other fields are kept, so switching back restores them.
 */
export function setBehavior(
  story: Story,
  id: string,
  behavior: Behavior,
): Story {
  const e = story.entities.find((o) => o.id === id);
  if (!e) return story;
  const nodes =
    behavior === "dialogue" && !e.nodes.length
      ? [
          {
            id: crypto.randomUUID(),
            text: "What would you like to say?",
            choices: [],
          },
        ]
      : e.nodes;
  return patchEntity(story, id, { behavior, nodes });
}

/** Removes an object and clears every condition, reward, and choice that referred to it. */
export function deleteEntity(story: Story, id: string): Story {
  const clear = (ref: string) => (ref === id ? "" : ref);
  return {
    ...story,
    entities: story.entities
      .filter((e) => e.id !== id)
      .map((e) => ({
        ...e,
        requireItem: clear(e.requireItem),
        nodes: e.nodes.map((n) => ({
          ...n,
          choices: n.choices.map((c) => ({
            ...c,
            requireItem: clear(c.requireItem),
            giveItem: clear(c.giveItem),
          })),
        })),
      })),
  };
}

/**
 * Copies an object next to the original, with new ids for it, its nodes, and its choices (choice
 * links are remapped to the copied nodes). Returns null when the story is full.
 */
export function duplicateEntity(
  story: Story,
  id: string,
): { story: Story; entity: Entity } | null {
  const e = story.entities.find((o) => o.id === id);
  if (!e || story.entities.length >= MAX_OBJECTS) return null;
  const spot = [
    { x: e.x + 0.7, z: e.z },
    { x: e.x, z: e.z + 0.7 },
  ].find((p) => walkable(p, true)) ?? { x: e.x, z: e.z };
  const nodeIds = new Map(e.nodes.map((n) => [n.id, crypto.randomUUID()]));
  const copy: Entity = {
    ...structuredClone(e),
    ...spot,
    id: crypto.randomUUID(),
    name: `${e.name} copy`.slice(0, 60),
    nodes: e.nodes.map((n) => ({
      ...n,
      id: nodeIds.get(n.id)!,
      choices: n.choices.map((c) => ({
        ...c,
        id: crypto.randomUUID(),
        next: nodeIds.get(c.next) ?? "",
      })),
    })),
  };
  return {
    story: { ...story, entities: [...story.entities, copy] },
    entity: copy,
  };
}

// --- Dialogue ---
/** Adds a node to an object's conversation and returns its id. */
export function addNode(nodes: DialogueNode[]): {
  nodes: DialogueNode[];
  id: string;
} {
  const id = crypto.randomUUID();
  return {
    nodes: [
      ...nodes,
      { id, text: "A new part of the conversation.", choices: [] },
    ],
    id,
  };
}

/** Applies `changes` to one node. */
export const patchNode = (
  nodes: DialogueNode[],
  id: string,
  changes: Partial<DialogueNode>,
) => nodes.map((n) => (n.id === id ? { ...n, ...changes } : n));

/** Removes a node. Every choice that led to it now ends the conversation instead. */
export function removeNode(nodes: DialogueNode[], id: string): DialogueNode[] {
  return nodes
    .filter((n) => n.id !== id)
    .map((n) => ({
      ...n,
      choices: n.choices.map((c) => (c.next === id ? { ...c, next: "" } : c)),
    }));
}

/** Adds a choice to a node. */
export const addChoice = (nodes: DialogueNode[], nodeId: string) =>
  nodes.map((n) =>
    n.id === nodeId ? { ...n, choices: [...n.choices, makeChoice()] } : n,
  );

/** Applies `changes` to one choice in one node. */
export const patchChoice = (
  nodes: DialogueNode[],
  nodeId: string,
  choiceId: string,
  changes: Partial<Choice>,
) =>
  nodes.map((n) =>
    n.id === nodeId
      ? {
          ...n,
          choices: n.choices.map((c) =>
            c.id === choiceId ? { ...c, ...changes } : c,
          ),
        }
      : n,
  );

/** Removes one choice from one node. */
export const removeChoice = (
  nodes: DialogueNode[],
  nodeId: string,
  choiceId: string,
) =>
  nodes.map((n) =>
    n.id === nodeId
      ? { ...n, choices: n.choices.filter((c) => c.id !== choiceId) }
      : n,
  );

// --- Field cleanup ---
/**
 * A flag name as typed, reduced to what a flag allows: lowercase letters first, then a-z, 0-9, _
 * and -.
 */
export const cleanFlag = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .replace(/^[^a-z]+/, "")
    .slice(0, 40);

/** A sigil code as typed, reduced to the digits 1 to 4, at most 8 of them. */
export const cleanCode = (s: string) => s.replace(/[^1-4]/g, "").slice(0, 8);
