/**
 * Storyloom: objects list.
 *
 * Every object on the island, with what it does. Choosing one opens its details; so does clicking
 * it on the island.
 */

import { ChevronRight, Plus } from "lucide-react";
import { useStudio } from "../app/StudioProvider";
import { BEHAVIORS } from "./assets";

export function ObjectsTab() {
  const { story, dispatch } = useStudio();
  if (!story.entities.length)
    return (
      <div className="panel-empty">
        <strong>The island is empty.</strong>
        <p>Add a character, a collectible, or an ending to begin.</p>
        <button
          type="button"
          className="solid-button"
          onClick={() => dispatch({ type: "tab", tab: "add" })}
        >
          <Plus size={15} aria-hidden="true" />
          Add an object
        </button>
      </div>
    );

  return (
    <>
      <p className="panel-intro">
        Choose an object here, or click it on the island.
      </p>
      <ul className="object-list">
        {story.entities.map((e) => (
          <li key={e.id}>
            <button
              type="button"
              onClick={() => dispatch({ type: "select", id: e.id })}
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
    </>
  );
}
