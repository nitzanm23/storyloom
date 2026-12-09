/**
 * StoryLoom: world controls.
 *
 * Day or night, sound on or off, and back to the starting view, beside the field guide in the
 * header. Each story opens in its own light; the player's choice lasts until the story's light
 * changes. The sound choice is remembered between visits.
 */

import { Maximize, Moon, Sun, Volume2, VolumeOff } from "lucide-react";
import { useStudio } from "../app/StudioProvider";
import { nightFor } from "../app/workspace";
import { saveSoundPreference } from "../sound/preference";
import { soundSupported } from "../sound/use-soundscape";

export function WorldControls() {
  const { story, world, workspace, dispatch } = useStudio();
  const dark = nightFor(workspace, story.theme) > 0.5;
  return (
    <>
      <button
        type="button"
        className="round-button"
        aria-label={dark ? "Switch to day" : "Switch to night"}
        title={dark ? "Switch to day" : "Switch to night"}
        onClick={() =>
          dispatch({ type: "night", theme: story.theme, value: dark ? 0 : 1 })
        }
      >
        {dark ? (
          <Sun size={18} aria-hidden="true" />
        ) : (
          <Moon size={18} aria-hidden="true" />
        )}
      </button>
      {soundSupported() && (
        <button
          type="button"
          className="round-button"
          aria-label="Sound"
          aria-pressed={workspace.sound}
          title={workspace.sound ? "Turn the sound off" : "Turn the sound on"}
          onClick={() => {
            dispatch({ type: "sound", on: !workspace.sound });
            saveSoundPreference(!workspace.sound);
          }}
        >
          {workspace.sound ? (
            <Volume2 size={18} aria-hidden="true" />
          ) : (
            <VolumeOff size={18} aria-hidden="true" />
          )}
        </button>
      )}
      <button
        type="button"
        className="round-button"
        aria-label="Back to the starting view"
        title="Back to the starting view"
        onClick={() => world.current?.resetCamera()}
      >
        <Maximize size={18} aria-hidden="true" />
      </button>
    </>
  );
}
