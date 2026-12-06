/**
 * StoryLoom: studio state.
 *
 * One provider holds everything the screens share: the story and its history, the current
 * playthrough, the workspace, and a handle to the 3D world. Components read it with useStudio() and
 * change it only through the actions here, so each rule (what placing does, what starting a
 * playthrough resets) lives in exactly one place.
 */

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { addEntity, patchEntity } from "../story/edit";
import { readStoryFile } from "../story/files";
import {
  freshSession,
  MAX_OBJECTS,
  type Point,
  type Session,
  type Story,
} from "../story/model";
import type { StoryRepository } from "../story/repository";
import {
  choose,
  closeDialogue,
  enterSigils,
  interactStory,
  solvePuzzle,
} from "../story/runtime";
import type { WorldHandle } from "../world/WorldCanvas";
import { useStory, type StoryState } from "./use-story";
import {
  initialWorkspace,
  workspaceReducer,
  type Workspace,
  type WorkspaceAction,
} from "./workspace";

// --- Types ---
export interface PlayActions {
  interact(id: string, position: Point): void;
  choose(choiceId: string): void;
  close(): void;
  enterSigils(attempt: string): void;
  solve(): void;
}

export interface Studio extends StoryState {
  workspace: Workspace;
  dispatch(action: WorkspaceAction): void;
  session: Session;
  play: PlayActions;
  world: RefObject<WorldHandle | null>;
  /** Shows a short message at the bottom of the screen. */
  notify(text: string): void;
  /** Clears the message, including one from the playthrough. */
  dismissMessage(): void;
  /** Starts a fresh playthrough from the starting point with an empty satchel. */
  startRun(): void;
  /** Replaces the story with a new, imported, or demo one, and opens it in the workshop. */
  replaceStory(story: Story, message: string): void;
  /** Places the object being added or moved, or the starting point, at a clicked spot. */
  placeAt(p: Point): void;
  /** Imports a story file chosen by the person. */
  importFile(file: File): Promise<void>;
}

// --- Context ---
const StudioContext = createContext<Studio | null>(null);

/** The shared studio state. Must be used inside StudioProvider. */
export function useStudio(): Studio {
  const studio = useContext(StudioContext);
  if (!studio)
    throw new Error("useStudio must be used inside <StudioProvider>.");
  return studio;
}

const matches = (query: string) =>
  typeof matchMedia === "function" && matchMedia(query).matches;

// --- Provider ---
export function StudioProvider({
  repository,
  children,
}: {
  repository: StoryRepository;
  children: ReactNode;
}) {
  const storyState = useStory(repository);
  const { story, edit, replace } = storyState;
  const [workspace, dispatch] = useReducer(
    workspaceReducer,
    undefined,
    // A saved story that could not be read is explained in the first message
    () => ({
      ...initialWorkspace(
        matches("(prefers-reduced-motion: reduce)"),
        // The journal starts open where there is room beside the island
        !matches("(max-width: 760px)"),
      ),
      toast: storyState.loadError,
    }),
  );
  const [session, setSession] = useState(freshSession);
  const world = useRef<WorldHandle | null>(null);

  // --- Messages and playthroughs ---
  const notify = useCallback(
    (text: string) => dispatch({ type: "toast", text }),
    [],
  );

  const dismissMessage = useCallback(() => {
    dispatch({ type: "toast", text: "" });
    setSession((s) => ({ ...s, message: "" }));
  }, []);

  const startRun = useCallback(() => {
    setSession(freshSession());
    dispatch({ type: "newRun" });
  }, []);

  const replaceStory = useCallback(
    (next: Story, message: string) => {
      replace(next);
      setSession(freshSession());
      dispatch({ type: "storyReplaced" });
      notify(message);
    },
    [replace, notify],
  );

  // --- Placing ---
  const placeAt = useCallback(
    (p: Point) => {
      const { placing, moving } = workspace;
      if (placing === "spawn") {
        edit({ ...story, spawn: p });
        notify("Starting point set. Your next playtest begins here.");
      } else if (moving) {
        edit(patchEntity(story, moving, p));
        dispatch({ type: "placed" });
        dispatch({ type: "select", id: moving });
        return;
      } else if (placing) {
        const added = addEntity(story, placing, p);
        if (!added.entity) {
          notify(`The story has reached its ${MAX_OBJECTS} object limit.`);
          return;
        }
        edit(added.story);
        dispatch({ type: "placed" });
        // A hint about an earlier missed spot no longer applies
        dispatch({ type: "toast", text: "" });
        // A story piece opens ready to write; scenery just stays selected
        if (added.entity.behavior === "scenery")
          dispatch({ type: "select", id: added.entity.id });
        else dispatch({ type: "edit", id: added.entity.id });
        return;
      }
      dispatch({ type: "placed" });
    },
    [workspace, story, edit, notify],
  );

  // --- Files ---
  const importFile = useCallback(
    async (file: File) => {
      try {
        replaceStory(
          await readStoryFile(file),
          "Story imported. Undo brings back the one you had open.",
        );
      } catch (error) {
        notify(
          error instanceof Error
            ? error.message
            : "This story could not be opened.",
        );
      }
    },
    [replaceStory, notify],
  );

  // --- Play ---
  const play = useMemo<PlayActions>(() => {
    // Each step of play replaces the previous hint, so the newest message is the one on screen
    const step = (next: (s: Session) => Session) => {
      dispatch({ type: "toast", text: "" });
      setSession(next);
    };
    return {
      interact: (id, position) =>
        step((s) => interactStory(story, s, id, position)),
      choose: (choiceId) => step((s) => choose(story, s, choiceId)),
      close: () => setSession((s) => closeDialogue(story, s)),
      enterSigils: (attempt) => setSession((s) => enterSigils(s, attempt)),
      solve: () => step((s) => solvePuzzle(story, s)),
    };
  }, [story]);

  const value: Studio = {
    ...storyState,
    workspace,
    dispatch,
    session,
    play,
    world,
    notify,
    dismissMessage,
    startRun,
    replaceStory,
    placeAt,
    importFile,
  };

  return (
    <StudioContext.Provider value={value}>{children}</StudioContext.Provider>
  );
}
