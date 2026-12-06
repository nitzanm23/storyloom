/**
 * Storyloom: world controls.
 *
 * Day or night, reset the camera, and, while playing, restart the adventure. Each story opens in
 * its own light; the player's choice lasts until the story's light changes.
 */

import { Maximize, Moon, RotateCcw, Sun } from "lucide-react";
import { useMode } from "../app/use-mode";
import { useStudio } from "../app/StudioProvider";

export function WorldControls({ night }: { night: number }) {
  const { story, world, dispatch } = useStudio();
  const mode = useMode();
  const dark = night > 0.5;
  return (
    <div className="world-controls">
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
      <button
        type="button"
        className="round-button"
        aria-label="Reset the camera"
        title="Reset the camera"
        onClick={() => world.current?.resetCamera()}
      >
        <Maximize size={18} aria-hidden="true" />
      </button>
      {mode === "play" && (
        <button
          type="button"
          className="round-button"
          aria-label="Restart the adventure"
          title="Restart the adventure"
          onClick={() => dispatch({ type: "dialog", dialog: "restart" })}
        >
          <RotateCcw size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
