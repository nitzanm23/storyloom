/**
 * StoryLoom: story file parser.
 *
 * Turns unknown data, from an imported file or saved progress, into a Story the app can trust.
 * Every field is checked for its type, length, and range, every id for its format, and every
 * position for solid ground. Anything else in the file is dropped, so the app only ever holds the
 * declared model. Story text is only ever shown as text. Nothing in a file is run as code.
 */

import { BOUNDS, walkable } from "../island/layout";
import {
  behaviors,
  entityKinds,
  MAX_CHOICES,
  MAX_NODES,
  MAX_OBJECTS,
  TEXT_LIMITS,
  themes,
  type Choice,
  type DialogueNode,
  type Entity,
  type Point,
  type Story,
} from "./model";

/**
 * Thrown when data is not a valid story. Its message is written for the person importing the file.
 */
export class StoryFormatError extends Error {
  constructor() {
    super(
      "This file is not a valid StoryLoom story. Check its format and limits.",
    );
    this.name = "StoryFormatError";
  }
}

// --- Field checks ---
type Data = Record<string, unknown>;

const isRecord = (v: unknown): v is Data =>
  !!v && typeof v === "object" && !Array.isArray(v);

const isText = (v: unknown, max: number, required = false): v is string =>
  typeof v === "string" && v.length <= max && (!required || !!v.trim());

/** An id: letters, digits, "_" and "-", up to 80 characters. */
const isId = (v: unknown): v is string =>
  typeof v === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(v);

/** A reference to another id, or "" for none. */
const isRef = (v: unknown): v is string => v === "" || isId(v);

/** A flag name: lowercase, starting with a letter, up to 40 characters, or "" for none. */
const isFlag = (v: unknown): v is string =>
  v === "" || (typeof v === "string" && /^[a-z][a-z0-9_-]{0,39}$/.test(v));

const isNumber = (v: unknown, min: number, max: number): v is number =>
  typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;

const isOneOf = <T extends string>(list: readonly T[], v: unknown): v is T =>
  list.includes(v as T);

/** A position inside the island bounds and on walkable ground (the bridge and islet included). */
function isPlace(v: Data): boolean {
  return (
    isNumber(v.x, BOUNDS.minX, BOUNDS.maxX) &&
    isNumber(v.z, BOUNDS.minZ, BOUNDS.maxZ) &&
    walkable({ x: v.x, z: v.z }, true)
  );
}

/** Whether every item is unique by `id`. */
const uniqueIds = (list: Data[]) =>
  new Set(list.map((item) => item.id)).size === list.length;

// --- Parsing ---
/**
 * Checks `value` and returns a clean copy of the story. Throws StoryFormatError if anything is off.
 */
export function parseStory(value: unknown): Story {
  if (
    !isRecord(value) ||
    value.version !== 1 ||
    !isId(value.id) ||
    !isText(value.title, TEXT_LIMITS.title, true) ||
    !isText(value.description, TEXT_LIMITS.description) ||
    !isText(value.objective, TEXT_LIMITS.objective, true) ||
    !isOneOf(themes, value.theme) ||
    !isRecord(value.spawn) ||
    !isPlace(value.spawn) ||
    !Array.isArray(value.entities) ||
    value.entities.length > MAX_OBJECTS
  )
    throw new StoryFormatError();

  const entities = value.entities.map(parseEntity);
  if (!uniqueIds(entities as unknown as Data[])) throw new StoryFormatError();

  return {
    version: 1,
    id: value.id,
    title: value.title,
    description: value.description,
    objective: value.objective,
    theme: value.theme,
    spawn: { x: value.spawn.x as number, z: value.spawn.z as number },
    entities,
  };
}

function parseEntity(raw: unknown): Entity {
  if (
    !isRecord(raw) ||
    !isId(raw.id) ||
    !isText(raw.name, TEXT_LIMITS.name, true) ||
    !isOneOf(entityKinds, raw.kind) ||
    !isPlace(raw) ||
    !isNumber(raw.scale, 0.5, 1.8) ||
    !isNumber(raw.rotation, 0, 360) ||
    !isOneOf(behaviors, raw.behavior) ||
    !isText(raw.text, TEXT_LIMITS.text) ||
    !isRef(raw.requireItem) ||
    !isFlag(raw.requireFlag) ||
    !isFlag(raw.setFlag) ||
    !isText(raw.code, 8) ||
    !isText(raw.ending, TEXT_LIMITS.ending) ||
    !Array.isArray(raw.nodes) ||
    raw.nodes.length > MAX_NODES
  )
    throw new StoryFormatError();

  const nodes = raw.nodes.map(parseNode);
  if (!uniqueIds(nodes as unknown as Data[])) throw new StoryFormatError();
  const place = raw as unknown as Point;

  return {
    id: raw.id,
    name: raw.name,
    kind: raw.kind,
    x: place.x,
    z: place.z,
    scale: raw.scale,
    rotation: raw.rotation,
    behavior: raw.behavior,
    text: raw.text,
    requireItem: raw.requireItem,
    requireFlag: raw.requireFlag,
    setFlag: raw.setFlag,
    code: raw.code,
    ending: raw.ending,
    nodes,
  };
}

function parseNode(raw: unknown): DialogueNode {
  if (
    !isRecord(raw) ||
    !isId(raw.id) ||
    !isText(raw.text, TEXT_LIMITS.text) ||
    !Array.isArray(raw.choices) ||
    raw.choices.length > MAX_CHOICES
  )
    throw new StoryFormatError();

  const choices = raw.choices.map(parseChoice);
  if (!uniqueIds(choices as unknown as Data[])) throw new StoryFormatError();
  return { id: raw.id, text: raw.text, choices };
}

function parseChoice(raw: unknown): Choice {
  if (
    !isRecord(raw) ||
    !isId(raw.id) ||
    !isText(raw.label, TEXT_LIMITS.choice, true) ||
    !isRef(raw.next) ||
    !isRef(raw.requireItem) ||
    !isFlag(raw.requireFlag) ||
    !isRef(raw.giveItem) ||
    !isFlag(raw.setFlag)
  )
    throw new StoryFormatError();

  return {
    id: raw.id,
    label: raw.label,
    next: raw.next,
    requireItem: raw.requireItem,
    requireFlag: raw.requireFlag,
    giveItem: raw.giveItem,
    setFlag: raw.setFlag,
  };
}
