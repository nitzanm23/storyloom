/**
 * StoryLoom: add tray.
 *
 * A short tray above the toolbar with everything that can be placed, so the island stays in view.
 * It suggests the next step toward a playable story. Choosing an object closes the tray. The next
 * click on the island places it.
 */

import { Sparkles, X } from "lucide-react";
import { useStudio } from "../app/StudioProvider";
import { MAX_OBJECTS } from "../story/model";
import { SCENERY, STORY_PIECES, type ShelfItem } from "./assets";

export function AddTray() {
  const { story, dispatch } = useStudio();
  const full = story.entities.length >= MAX_OBJECTS;
  const has = (behavior: string) =>
    story.entities.some((e) => e.behavior === behavior);
  const next = full
    ? `The island holds its ${MAX_OBJECTS} objects. Delete one to add another.`
    : !has("dialogue")
      ? "Start with a character to talk to."
      : !has("ending")
        ? "Add an ending so the story can finish."
        : "Choose something, then pick its spot on the island.";

  const row = (label: string, items: ShelfItem[]) => (
    <div className="tray-group" role="group" aria-label={label}>
      <h3 className="tray-label">{label}</h3>
      <div className="tray-row">
        {items.map(({ kind, name, hint, icon: Icon }) => (
          <button
            type="button"
            key={kind}
            disabled={full}
            onClick={() => dispatch({ type: "place", kind })}
          >
            <span className="tray-icon">
              <Icon size={22} aria-hidden="true" />
            </span>
            <span className="tray-name">{name}</span>
            <small>{hint}</small>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <section className="glass-card tray" aria-labelledby="tray-title">
      <div className="tray-heading">
        <h2 id="tray-title">Add to your island</h2>
        <button
          type="button"
          className="icon-button"
          aria-label="Close"
          onClick={() => dispatch({ type: "panel", panel: null })}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <p className="tray-hint">
        <Sparkles size={14} aria-hidden="true" />
        {next}
      </p>
      {row("Story pieces", STORY_PIECES)}
      {row("Scenery", SCENERY)}
    </section>
  );
}
