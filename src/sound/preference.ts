/**
 * StoryLoom: sound preference.
 *
 * Whether the player turned the sound on, remembered between visits under storyloom:sound:v1.
 * Sound is off until the player asks for it. Anything unreadable counts as off.
 */

/** localStorage key for the sound preference. */
export const SOUND_KEY = "storyloom:sound:v1";

type Store = Pick<Storage, "getItem" | "setItem">;

const storage = (): Store | null => {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null; // storage blocked by the browser's privacy settings
  }
};

/** True only when the player turned the sound on in an earlier visit. */
export function loadSoundPreference(store = storage()): boolean {
  try {
    const saved: unknown = JSON.parse(store?.getItem(SOUND_KEY) ?? "null");
    return (
      typeof saved === "object" &&
      saved !== null &&
      (saved as { on?: unknown }).on === true
    );
  } catch {
    return false;
  }
}

/** Remembers the choice. A full or blocked storage only means it is not remembered. */
export function saveSoundPreference(on: boolean, store = storage()): void {
  try {
    store?.setItem(SOUND_KEY, JSON.stringify({ on }));
  } catch {
    // Not remembered, but the sound itself still follows the choice
  }
}
