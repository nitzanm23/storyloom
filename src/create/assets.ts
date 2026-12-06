/**
 * Storyloom: object shelf.
 *
 * What each object kind is called in the workshop, what it is for, the icon it is shown with, and
 * how each behavior is described.
 */

import {
  Armchair,
  BookOpen,
  Flag,
  Flower,
  House,
  Lamp,
  Mountain,
  PawPrint,
  Sparkles,
  TreePine,
  type LucideIcon,
} from "lucide-react";
import type { Behavior, EntityKind } from "../story/model";

export interface ShelfItem {
  kind: EntityKind;
  name: string;
  /** What it adds to the story, in a few words. */
  hint: string;
  icon: LucideIcon;
}

/** Story pieces: the objects the player interacts with. */
export const STORY_PIECES: ShelfItem[] = [
  {
    kind: "fox",
    name: "Character",
    hint: "Talks with the player",
    icon: PawPrint,
  },
  {
    kind: "crystal",
    name: "Collectible",
    hint: "Goes in the satchel",
    icon: Sparkles,
  },
  { kind: "sign", name: "Note", hint: "Holds a clue to read", icon: BookOpen },
  { kind: "switch", name: "Puzzle", hint: "Opens with a sequence", icon: Lamp },
  { kind: "gate", name: "Ending", hint: "Finishes the story", icon: Flag },
];

/** Scenery: decoration only, until it is given something to do. */
export const SCENERY: ShelfItem[] = [
  { kind: "cabin", name: "Cottage", hint: "Scenery", icon: House },
  { kind: "tree", name: "Tree", hint: "Scenery", icon: TreePine },
  { kind: "flowers", name: "Flowers", hint: "Scenery", icon: Flower },
  { kind: "stone", name: "Stones", hint: "Scenery", icon: Mountain },
  { kind: "bench", name: "Bench", hint: "Scenery", icon: Armchair },
];

/** The shelf name of a kind, such as Character for a fox. */
export const kindName = (kind: EntityKind) =>
  [...STORY_PIECES, ...SCENERY].find((item) => item.kind === kind)?.name ??
  "Object";

/** How each behavior is named and described in the workshop. */
export const BEHAVIORS: Record<
  Behavior,
  { label: string; hint: string; mark: string }
> = {
  dialogue: { label: "Talks", hint: "Starts a conversation", mark: "✦" },
  collect: { label: "Collected", hint: "Goes in the satchel", mark: "✧" },
  puzzle: { label: "Puzzle", hint: "Needs the right sequence", mark: "◈" },
  ending: { label: "Ending", hint: "Finishes the story", mark: "⚑" },
  scenery: { label: "Scenery", hint: "Decoration, or a note", mark: "•" },
};
