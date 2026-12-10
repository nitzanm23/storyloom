/**
 * StoryLoom: story model.
 *
 * The types every part of the app shares: a story, the objects placed on the island, their
 * dialogue, and a play session. Also the limits a story must stay within and the factories that
 * create new stories, objects, choices, and sessions. Nothing here knows about React or Three.js.
 */

// --- Places on the island ---
/** A spot on the island floor. x runs west to east, z runs north to south. */
export interface Point {
  x: number;
  z: number;
}

// --- Limits ---
/** The most objects one story can hold. */
export const MAX_OBJECTS = 40;
/** The most dialogue nodes one object can hold. */
export const MAX_NODES = 12;
/** The most choices one dialogue node can offer. */
export const MAX_CHOICES = 4;
/** The largest story file that can be imported, in bytes. */
export const MAX_FILE_SIZE = 250_000;

/** Longest allowed text for each field, shared by the editor and the file checks. */
export const TEXT_LIMITS = {
  title: 70,
  description: 350,
  objective: 350,
  name: 60,
  text: 800,
  ending: 1000,
  choice: 120,
} as const;

// --- Objects ---
export const entityKinds = [
  "fox",
  "cabin",
  "tree",
  "flowers",
  "stone",
  "lantern",
  "bench",
  "crystal",
  "gate",
  "sign",
  "switch",
] as const;

/** The model an object is drawn with. */
export type EntityKind = (typeof entityKinds)[number];

export const behaviors = [
  "scenery",
  "dialogue",
  "collect",
  "puzzle",
  "ending",
] as const;

/** What happens when the player reaches an object. */
export type Behavior = (typeof behaviors)[number];

export const themes = ["woodland", "sunset", "moonlit"] as const;

/** The light a story opens with. */
export type Theme = (typeof themes)[number];

/** How each theme is named in the editor, and the time of day it starts at (0 day, 1 night). */
export const THEMES: Record<Theme, { label: string; night: number }> = {
  woodland: { label: "Golden woodland", night: 0 },
  sunset: { label: "Quiet dusk", night: 0.55 },
  moonlit: { label: "Moonlit sky", night: 1 },
};

/** The name a new object gets and what it does by default. */
const KIND_DEFAULTS: Record<EntityKind, { name: string; behavior: Behavior }> =
  {
    fox: { name: "Woodland friend", behavior: "dialogue" },
    cabin: { name: "Little cottage", behavior: "scenery" },
    tree: { name: "Willow tree", behavior: "scenery" },
    flowers: { name: "Wildflowers", behavior: "scenery" },
    stone: { name: "River stones", behavior: "scenery" },
    lantern: { name: "Little lantern", behavior: "scenery" },
    bench: { name: "Woodland bench", behavior: "scenery" },
    crystal: { name: "Glimmer", behavior: "collect" },
    gate: { name: "Moon gate", behavior: "ending" },
    sign: { name: "Weathered sign", behavior: "dialogue" },
    switch: { name: "Sigil pedestal", behavior: "puzzle" },
  };

// --- Puzzle sigils ---
/**
 * The four sigils a puzzle sequence is made of. A puzzle's code stores their numbers, such as
 * "314".
 */
export const SIGILS = [
  { n: "1", icon: "☾", label: "Moon" },
  { n: "2", icon: "✦", label: "Star" },
  { n: "3", icon: "♧", label: "Leaf" },
  { n: "4", icon: "☀", label: "Sun" },
] as const;

/** A valid sigil code: 2 to 8 sigils, each numbered 1 to 4. */
export const SIGIL_CODE = /^[1-4]{2,8}$/;

// --- Story types ---
export interface Choice {
  id: string;
  label: string;
  /** The node this choice leads to, or "" to end the conversation. */
  next: string;
  requireItem: string;
  requireFlag: string;
  giveItem: string;
  setFlag: string;
}

export interface DialogueNode {
  id: string;
  text: string;
  choices: Choice[];
}

export interface Entity extends Point {
  id: string;
  name: string;
  kind: EntityKind;
  scale: number;
  /** Degrees, 0 to 360. */
  rotation: number;
  behavior: Behavior;
  /** A collectible's message, a scenery note, or a puzzle's prompt. */
  text: string;
  /** The collectible the player needs before this object responds, or "". */
  requireItem: string;
  /** The flag that must be set before this object responds, or "". */
  requireFlag: string;
  /** The flag set when this object is completed, or "". */
  setFlag: string;
  /** A puzzle's sigil sequence. */
  code: string;
  /** An ending's closing text. */
  ending: string;
  nodes: DialogueNode[];
}

export interface Story {
  version: 1;
  id: string;
  title: string;
  description: string;
  objective: string;
  theme: Theme;
  spawn: Point;
  entities: Entity[];
}

/** One playthrough. It lives only in memory and never changes the story itself. */
export interface Session {
  inventory: string[];
  flags: string[];
  visited: string[];
  /** The object the player is talking to or solving, or null. */
  active: string | null;
  /** The dialogue node on screen, or null. */
  node: string | null;
  /** The ending text once the story is complete, or null. */
  ending: string | null;
  message: string;
  /** The sigils entered so far in the open puzzle. */
  attempt: string;
}

// --- Factories ---
/** A new playthrough with an empty satchel. */
export const freshSession = (): Session => ({
  inventory: [],
  flags: [],
  visited: [],
  active: null,
  node: null,
  ending: null,
  message: "",
  attempt: "",
});

/** An empty story: the shared island, a starting point, and no objects. */
export function blankStory(): Story {
  return {
    version: 1,
    id: crypto.randomUUID(),
    title: "An unwritten adventure",
    description: "A little world, waiting for your story.",
    objective: "Explore this world and discover its ending.",
    theme: "woodland",
    spawn: { x: -0.4, z: 3.5 },
    entities: [],
  };
}

/** A new object of the given kind at a spot, with the defaults that kind starts with. */
export function makeEntity(kind: EntityKind, p: Point): Entity {
  const { name, behavior } = KIND_DEFAULTS[kind];
  return {
    id: crypto.randomUUID(),
    kind,
    name,
    x: p.x,
    z: p.z,
    scale: 1,
    rotation: 0,
    behavior,
    text: behavior === "collect" ? "A little discovery for your satchel." : "",
    requireItem: "",
    requireFlag: "",
    setFlag: "",
    code: "123",
    ending: "A new chapter begins.",
    nodes: behavior === "dialogue" ? [makeNode()] : [],
  };
}

/** A new dialogue node with a starter line and no choices. */
export function makeNode(): DialogueNode {
  return {
    id: crypto.randomUUID(),
    text: "Every little world has a story. What will yours be?",
    choices: [],
  };
}

/** A new choice that ends the conversation. */
export function makeChoice(): Choice {
  return {
    id: crypto.randomUUID(),
    label: "Continue",
    next: "",
    requireItem: "",
    requireFlag: "",
    giveItem: "",
    setFlag: "",
  };
}

// --- Lookups ---
/** The object with this id, if the story has one. */
export const findEntity = (story: Story, id: string | null) =>
  story.entities.find((e) => e.id === id);

/** An object's name, or a fallback when the id no longer exists. */
export const entityName = (story: Story, id: string, fallback = "an item") =>
  findEntity(story, id)?.name ?? fallback;
