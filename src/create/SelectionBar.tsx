/**
 * Storyloom: quick actions.
 *
 * When an object is chosen on the island, a small card above the toolbar names it and offers what
 * people do most: edit it, move it, copy it, or delete it.
 */

import { Copy, Move, Pencil, Trash, X } from "lucide-react";
import { useStudio } from "../app/StudioProvider";
import { deleteEntity, duplicateEntity } from "../story/edit";
import { findEntity, MAX_OBJECTS } from "../story/model";
import { BEHAVIORS } from "./assets";

export function SelectionBar() {
  const { story, edit, workspace, dispatch, notify } = useStudio();
  const e = findEntity(story, workspace.selected);
  if (!e || workspace.panel === "object" || workspace.placing) return null;

  function copy() {
    const copied = duplicateEntity(story, e!.id);
    if (!copied) return;
    edit(copied.story);
    dispatch({ type: "select", id: copied.entity.id });
    notify(`A copy of ${e!.name} stands beside it.`);
  }

  function remove() {
    edit(deleteEntity(story, e!.id));
    dispatch({ type: "select", id: null });
    notify(`${e!.name} was removed. Undo brings it back.`);
  }

  return (
    <section className="glass-card selection" aria-label={`${e.name} actions`}>
      <span
        className={`behavior-mark behavior-${e.behavior}`}
        aria-hidden="true"
      >
        {BEHAVIORS[e.behavior].mark}
      </span>
      <p className="selection-name">
        {e.name}
        <small>{BEHAVIORS[e.behavior].hint}</small>
      </p>
      <div className="selection-actions">
        <button
          type="button"
          className="solid-button"
          onClick={() => dispatch({ type: "edit", id: e.id })}
        >
          <Pencil size={15} aria-hidden="true" />
          Edit
        </button>
        <button
          type="button"
          className="icon-button"
          aria-label="Move"
          title="Move"
          onClick={() => dispatch({ type: "move", id: e.id, kind: e.kind })}
        >
          <Move size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="icon-button"
          aria-label="Make a copy"
          title="Make a copy"
          disabled={story.entities.length >= MAX_OBJECTS}
          onClick={copy}
        >
          <Copy size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="icon-button danger"
          aria-label="Delete"
          title="Delete"
          onClick={remove}
        >
          <Trash size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="icon-button"
          aria-label="Close"
          title="Close"
          onClick={() => dispatch({ type: "select", id: null })}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
