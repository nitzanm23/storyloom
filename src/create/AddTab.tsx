/**
 * Storyloom: add objects.
 *
 * The first tab of the workshop: three steps to a playable story, then the objects to choose from.
 * Choosing one starts placing it; the next click on the island puts it there and opens its details.
 */

import { CircleCheck } from "lucide-react";
import { useStudio } from "../app/StudioProvider";
import { MAX_OBJECTS } from "../story/model";
import { SCENERY, STORY_PIECES } from "./assets";

export function AddTab() {
  const { story, workspace, dispatch } = useStudio();
  const full = story.entities.length >= MAX_OBJECTS;
  const has = (behavior: string) =>
    story.entities.some((e) => e.behavior === behavior);
  const steps = [
    { label: "Place a character", done: has("dialogue") },
    {
      label: "Give the player a choice",
      done: story.entities.some((e) => e.nodes.some((n) => n.choices.length)),
    },
    { label: "Add an ending", done: has("ending") },
  ];

  const shelf = (items: typeof STORY_PIECES) => (
    <div className="shelf">
      {items.map(({ kind, name, hint, icon: Icon }) => {
        const active = workspace.placing === kind && !workspace.moving;
        return (
          <button
            type="button"
            key={kind}
            disabled={full}
            aria-pressed={active}
            onClick={() =>
              dispatch({ type: "place", kind: active ? null : kind })
            }
          >
            <span className="shelf-icon">
              <Icon size={22} aria-hidden="true" />
            </span>
            <span className="shelf-text">
              {name}
              <small>{hint}</small>
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <ol className="steps" aria-label="Three steps to a playable story">
        {steps.map((s, i) => (
          <li key={s.label} className={s.done ? "done" : undefined}>
            {s.done ? (
              <CircleCheck size={16} aria-hidden="true" />
            ) : (
              <span className="step-number" aria-hidden="true">
                {i + 1}
              </span>
            )}
            {s.label}
            <span className="visually-hidden">
              {s.done ? " (done)" : " (to do)"}
            </span>
          </li>
        ))}
      </ol>

      <p className="panel-intro">
        {full
          ? `The story holds its ${MAX_OBJECTS} objects. Delete one to add another.`
          : "Choose an object, then click the island where it should stand."}
      </p>
      <h3 className="section-title">Story pieces</h3>
      {shelf(STORY_PIECES)}
      <h3 className="section-title">Scenery</h3>
      {shelf(SCENERY)}
    </>
  );
}
