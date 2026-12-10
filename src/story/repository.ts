/**
 * StoryLoom: story storage.
 *
 * Where the open story is saved. The rest of the app only knows the StoryRepository interface, so a
 * different store, such as a server, can replace this browser one without changing any component.
 */

import { demoStory } from "./demo";
import type { Story } from "./model";
import { parseStory } from "./parse";

/** localStorage key for the open story. */
export const STORY_KEY = "storyloom:story:v1";

export interface LoadResult {
  story: Story;
  /** Why the saved story could not be read, or "" when it loaded (or there was none). */
  error: string;
}

export interface StoryRepository {
  /** The saved story, or the demo story on a first visit or when the saved copy is unreadable. */
  load(): LoadResult;
  /**
   * Saves the story. Returns false when the browser refuses, for example in a full or private
   * store.
   */
  save(story: Story): boolean;
}

// --- Browser storage ---
/** A repository backed by localStorage (or another Storage, in tests). */
export function createLocalRepository(
  storage: Pick<Storage, "getItem" | "setItem"> = localStorage,
): StoryRepository {
  return {
    load() {
      try {
        const raw = storage.getItem(STORY_KEY);
        return {
          story: raw ? parseStory(JSON.parse(raw)) : structuredClone(demoStory),
          error: "",
        };
      } catch {
        return {
          story: structuredClone(demoStory),
          error:
            "Your saved story could not be read, so the demo opened instead. Autosave stays off until you choose New story, Import, or Load demo, so nothing is overwritten.",
        };
      }
    },
    save(story) {
      try {
        storage.setItem(STORY_KEY, JSON.stringify(story));
        return true;
      } catch {
        return false;
      }
    },
  };
}
