/**
 * StoryLoom: the open story.
 *
 * Holds the story being edited and played, with its undo history, and saves every new version
 * through the story repository as it is made. If the saved story could not be read when the page
 * opened, autosave stays off until a new story replaces it, so the unreadable copy is never
 * overwritten by accident.
 */

import { useCallback, useRef, useState } from "react";
import {
  commit,
  redo,
  startHistory,
  undo,
  type History,
} from "../story/history";
import type { Story } from "../story/model";
import type { StoryRepository } from "../story/repository";

export interface StoryState {
  story: Story;
  /** Records an edit in the history. */
  edit(story: Story): void;
  /** Replaces the whole story (new, imported, or demo). Undo can still bring the old one back. */
  replace(story: Story): void;
  undo(): void;
  redo(): void;
  canUndo: boolean;
  canRedo: boolean;
  /** Whether the latest version is saved in this browser. */
  saved: boolean;
  /** Why the saved story could not be loaded, or "". */
  loadError: string;
}

/** The open story with undo history, saved through `repository` after every change. */
export function useStory(repository: StoryRepository): StoryState {
  const [initial] = useState(() => {
    const loaded = repository.load();
    return { history: startHistory(loaded.story), error: loaded.error };
  });
  const [history, setHistory] = useState(initial.history);
  // A story read from storage is already saved. The demo on a first visit has nothing to lose yet
  const [saved, setSaved] = useState(!initial.error);
  const [loadError, setLoadError] = useState(initial.error);
  // Read by the callbacks below, so each one always works from the newest version
  const current = useRef({
    history: initial.history,
    autosave: !initial.error,
  });

  const apply = useCallback(
    (next: History) => {
      if (next === current.current.history) return;
      current.current.history = next;
      setHistory(next);
      if (current.current.autosave) setSaved(repository.save(next.present));
    },
    [repository],
  );

  const edit = useCallback(
    (story: Story) => apply(commit(current.current.history, story)),
    [apply],
  );

  const replace = useCallback(
    (story: Story) => {
      current.current.autosave = true;
      setLoadError("");
      const next = commit(current.current.history, story);
      // Replacing with the same story still turns autosave back on, so save it now
      if (next === current.current.history)
        setSaved(repository.save(next.present));
      else apply(next);
    },
    [apply, repository],
  );

  return {
    story: history.present,
    edit,
    replace,
    undo: useCallback(() => apply(undo(current.current.history)), [apply]),
    redo: useCallback(() => apply(redo(current.current.history)), [apply]),
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    saved,
    loadError,
  };
}
