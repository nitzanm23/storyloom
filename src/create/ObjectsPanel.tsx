/**
 * Storyloom: objects panel.
 *
 * Every object on the island, with what it does. Choosing one opens it for editing; so does
 * choosing it on the island and pressing Edit.
 */

import { ChevronRight, Plus } from "lucide-react";
import { useStudio } from "../app/StudioProvider";
import { BEHAVIORS } from "./assets";
import { Panel } from "./Panel";

export function ObjectsPanel() {
  const { story, dispatch } = useStudio();
  return (
    <Panel title="On the island" overline="Objects">
      {story.entities.length === 0 ? (
        <div className="panel-empty">
          <strong>The island is empty.</strong>
          <p>Add a character, a collectible, or an ending to begin.</p>
          <button
            type="button"
            className="solid-button"
            onClick={() => dispatch({ type: "panel", panel: "add" })}
          >
            <Plus size={15} aria-hidden="true" />
            Add an object
          </button>
        </div>
      ) : (
        <ul className="object-list">
          {story.entities.map((e) => (
            <li key={e.id}>
              <button
                type="button"
                onClick={() => dispatch({ type: "edit", id: e.id })}
              >
                <span
                  className={`behavior-mark behavior-${e.behavior}`}
                  aria-hidden="true"
                >
                  {BEHAVIORS[e.behavior].mark}
                </span>
                <span>
                  {e.name}
                  <small>{BEHAVIORS[e.behavior].hint}</small>
                </span>
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
