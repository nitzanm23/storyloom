/**
 * StoryLoom: placing instructions.
 *
 * While an object or the starting point is being placed or moved, a banner at the top says what
 * the next click on the island will do, with a way to cancel. Escape cancels too.
 */

import { MousePointerClick } from "lucide-react";
import { useEffect } from "react";
import { useStudio } from "../app/StudioProvider";
import { findEntity } from "../story/model";
import { kindName } from "./assets";

export function PlacingBanner() {
  const { story, workspace, dispatch } = useStudio();
  const { placing, moving } = workspace;

  useEffect(() => {
    if (!placing) return;
    const cancel = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector("dialog[open]"))
        dispatch({ type: "place", kind: null });
    };
    window.addEventListener("keydown", cancel);
    return () => window.removeEventListener("keydown", cancel);
  }, [placing, dispatch]);

  if (!placing) return null;
  // Touch screens tap. Everything else clicks
  const tap =
    typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches
      ? "Tap"
      : "Click";
  const text =
    placing === "spawn"
      ? `${tap} the island where the player should start.`
      : moving
        ? `${tap} the island where ${findEntity(story, moving)?.name ?? "it"} should move.`
        : `${tap} the island to place the ${kindName(placing).toLowerCase()}.`;

  return (
    <div className="placing-banner" role="status">
      <MousePointerClick size={18} aria-hidden="true" />
      <span>{text}</span>
      <button
        type="button"
        className="text-button"
        onClick={() => dispatch({ type: "place", kind: null })}
      >
        Cancel
      </button>
    </div>
  );
}
