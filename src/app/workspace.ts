/**
 * StoryLoom: workspace state.
 *
 * Everything about the screen that is not the story or the playthrough: which object is selected,
 * what is being placed or moved, which creating panel is open, whether the journal is open, which
 * dialog is open, the current message, day or night, sound, and motion preferences. A reducer keeps
 * every change in one place and easy to test.
 */

import { THEMES, type EntityKind, type Theme } from "../story/model";

/** The panel open while creating: the shelf, the objects list, one object, or the story. */
export type Panel = "add" | "objects" | "object" | "story";
export type DialogKind = "help" | "new" | "demo" | "restart";

export interface Workspace {
  selected: string | null;
  /** The kind about to be placed, the starting point, or nothing. */
  placing: EntityKind | "spawn" | null;
  /** The object being moved to a new spot, or null when placing a new one. */
  moving: string | null;
  panel: Panel | null;
  /** Whether the adventure journal is open while playing. */
  journalOpen: boolean;
  dialog: DialogKind | null;
  toast: string;
  /** The time of day the player chose, remembered for the theme it was chosen under. */
  night: { theme: Theme; value: number } | null;
  /** Whether the island's sound is on (off until the player turns it on). */
  sound: boolean;
  reducedMotion: boolean;
  /** Changes on every new playthrough. */
  run: number;
  worldReady: boolean;
  worldError: string;
}

export type WorkspaceAction =
  | { type: "select"; id: string | null }
  | { type: "edit"; id: string }
  | { type: "panel"; panel: Panel | null }
  | { type: "place"; kind: EntityKind | "spawn" | null }
  | { type: "move"; id: string; kind: EntityKind }
  | { type: "placed" }
  | { type: "journal"; open: boolean }
  | { type: "dialog"; dialog: DialogKind | null }
  | { type: "toast"; text: string }
  | { type: "night"; theme: Theme; value: number }
  | { type: "sound"; on: boolean }
  | { type: "reducedMotion"; value: boolean }
  | { type: "newRun" }
  | { type: "storyReplaced" }
  | { type: "worldReady" }
  | { type: "worldError"; message: string };

/**
 * The workspace on load, respecting the system's reduced motion setting and the saved sound choice.
 */
export function initialWorkspace(
  reducedMotion = false,
  sound = false,
): Workspace {
  return {
    selected: null,
    placing: null,
    moving: null,
    panel: null,
    journalOpen: true,
    dialog: null,
    toast: "",
    night: null,
    sound,
    reducedMotion,
    run: 0,
    worldReady: false,
    worldError: "",
  };
}

/** Applies one change to the workspace. */
export function workspaceReducer(
  state: Workspace,
  action: WorkspaceAction,
): Workspace {
  switch (action.type) {
    case "select":
      // Choosing an object on the island shows its quick actions. An open editor follows it
      return {
        ...state,
        selected: action.id,
        panel: !action.id && state.panel === "object" ? null : state.panel,
      };
    case "edit":
      return { ...state, selected: action.id, panel: "object", placing: null };
    case "panel":
      return { ...state, panel: action.panel, placing: null, moving: null };
    case "place":
      // Placing needs the whole island, so every panel closes
      return {
        ...state,
        placing: action.kind,
        moving: null,
        selected: null,
        panel: null,
      };
    case "move":
      return {
        ...state,
        placing: action.kind,
        moving: action.id,
        selected: action.id,
        panel: null,
      };
    case "placed":
      return { ...state, placing: null, moving: null };
    case "journal":
      return { ...state, journalOpen: action.open };
    case "dialog":
      return { ...state, dialog: action.dialog };
    case "toast":
      return { ...state, toast: action.text };
    case "night":
      return { ...state, night: { theme: action.theme, value: action.value } };
    case "sound":
      return { ...state, sound: action.on };
    case "reducedMotion":
      return { ...state, reducedMotion: action.value };
    case "newRun":
      return {
        ...state,
        run: state.run + 1,
        placing: null,
        moving: null,
        selected: null,
      };
    case "storyReplaced":
      return {
        ...state,
        run: state.run + 1,
        selected: null,
        placing: null,
        moving: null,
        dialog: null,
        panel: null,
      };
    case "worldReady":
      return state.worldReady ? state : { ...state, worldReady: true };
    case "worldError":
      return { ...state, worldError: action.message };
  }
}

/**
 * The time of day to show: the player's choice for this theme, or the theme's own starting light.
 */
export const nightFor = (state: Workspace, theme: Theme) =>
  state.night?.theme === theme ? state.night.value : THEMES[theme].night;
