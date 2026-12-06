/**
 * Storyloom: workspace state.
 *
 * Everything about the screen that is not the story or the playthrough: which object is selected,
 * what is being placed or moved, whether the workshop is open and on which tab, which dialog is open,
 * the current message, day or night, and motion preferences. A reducer keeps every change in one
 * place and easy to test.
 */

import { THEMES, type EntityKind, type Theme } from "../story/model";

export type WorkshopTab = "add" | "objects" | "object" | "story";
export type DialogKind = "help" | "new" | "demo" | "restart";

export interface Workspace {
  selected: string | null;
  /** The kind about to be placed, the starting point, or nothing. */
  placing: EntityKind | "spawn" | null;
  /** The object being moved to a new spot, or null when placing a new one. */
  moving: string | null;
  workshopOpen: boolean;
  tab: WorkshopTab;
  dialog: DialogKind | null;
  toast: string;
  /** The time of day the player chose, remembered for the theme it was chosen under. */
  night: { theme: Theme; value: number } | null;
  reducedMotion: boolean;
  /** Changes on every new playthrough. */
  run: number;
  worldReady: boolean;
  worldError: string;
}

export type WorkspaceAction =
  | { type: "select"; id: string | null }
  | { type: "place"; kind: EntityKind | "spawn" | null }
  | { type: "move"; id: string; kind: EntityKind }
  | { type: "placed" }
  | { type: "workshop"; open: boolean; tab?: WorkshopTab }
  | { type: "tab"; tab: WorkshopTab }
  | { type: "dialog"; dialog: DialogKind | null }
  | { type: "toast"; text: string }
  | { type: "night"; theme: Theme; value: number }
  | { type: "reducedMotion"; value: boolean }
  | { type: "newRun" }
  | { type: "storyReplaced" }
  | { type: "worldReady" }
  | { type: "worldError"; message: string };

/** The workspace on load, respecting the system's reduced motion setting. */
export function initialWorkspace(reducedMotion = false): Workspace {
  return {
    selected: null,
    placing: null,
    moving: null,
    workshopOpen: true,
    tab: "add",
    dialog: null,
    toast: "",
    night: null,
    reducedMotion,
    run: 0,
    worldReady: false,
    worldError: "",
  };
}

export function workspaceReducer(
  state: Workspace,
  action: WorkspaceAction,
): Workspace {
  switch (action.type) {
    case "select":
      // Selecting an object opens its details in the workshop
      return action.id
        ? { ...state, selected: action.id, workshopOpen: true, tab: "object" }
        : { ...state, selected: null };
    case "place":
      return { ...state, placing: action.kind, moving: null, selected: null };
    case "move":
      return { ...state, placing: action.kind, moving: action.id };
    case "placed":
      return { ...state, placing: null, moving: null, workshopOpen: true };
    case "workshop":
      return {
        ...state,
        workshopOpen: action.open,
        tab: action.tab ?? state.tab,
      };
    case "tab":
      return { ...state, tab: action.tab, workshopOpen: true };
    case "dialog":
      return { ...state, dialog: action.dialog };
    case "toast":
      return { ...state, toast: action.text };
    case "night":
      return { ...state, night: { theme: action.theme, value: action.value } };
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
        workshopOpen: true,
        tab: "add",
      };
    case "worldReady":
      return state.worldReady ? state : { ...state, worldReady: true };
    case "worldError":
      return { ...state, worldError: action.message };
  }
}

/** The time of day to show: the player's choice for this theme, or the theme's own starting light. */
export const nightFor = (state: Workspace, theme: Theme) =>
  state.night?.theme === theme ? state.night.value : THEMES[theme].night;
