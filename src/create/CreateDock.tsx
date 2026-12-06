/**
 * Storyloom: creating toolbar.
 *
 * The few things a builder needs, always in the same place at the bottom of the screen: add an
 * object, see the objects, the story (with whether it is ready to play), and undo or redo.
 */

import {
  BookOpen,
  CircleAlert,
  ListTree,
  Plus,
  Redo2,
  Undo2,
} from "lucide-react";
import { useStudio } from "../app/StudioProvider";
import type { Panel } from "../app/workspace";
import { storyErrors } from "../story/inspect";

export function CreateDock() {
  const { story, workspace, dispatch, undo, redo, canUndo, canRedo } =
    useStudio();
  const errors = storyErrors(story).length;
  const open = (panel: Panel) => () =>
    dispatch({
      type: "panel",
      panel: workspace.panel === panel ? null : panel,
    });
  // Undo can remove the selected object, so the selection is cleared
  const step = (action: () => void) => () => {
    action();
    dispatch({ type: "select", id: null });
  };

  return (
    <nav className="dock" aria-label="Creating tools">
      <button
        type="button"
        className="dock-add"
        aria-pressed={workspace.panel === "add"}
        onClick={open("add")}
      >
        <Plus size={20} aria-hidden="true" />
        <span>Add</span>
      </button>
      <button
        type="button"
        aria-pressed={
          workspace.panel === "objects" || workspace.panel === "object"
        }
        onClick={open("objects")}
      >
        <ListTree size={19} aria-hidden="true" />
        <span>
          Objects <small>{story.entities.length}</small>
        </span>
      </button>
      <button
        type="button"
        aria-pressed={workspace.panel === "story"}
        onClick={open("story")}
      >
        {errors ? (
          <CircleAlert size={19} aria-hidden="true" className="dock-alert" />
        ) : (
          <BookOpen size={19} aria-hidden="true" />
        )}
        <span>
          Story
          {errors > 0 && (
            <small className="dock-alert">
              {" "}
              {errors}
              <span className="visually-hidden"> to fix</span>
            </small>
          )}
        </span>
      </button>
      <span className="dock-divider" aria-hidden="true" />
      <button
        type="button"
        className="dock-icon"
        aria-label="Undo"
        title="Undo"
        disabled={!canUndo}
        onClick={step(undo)}
      >
        <Undo2 size={19} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="dock-icon"
        aria-label="Redo"
        title="Redo"
        disabled={!canRedo}
        onClick={step(redo)}
      >
        <Redo2 size={19} aria-hidden="true" />
      </button>
    </nav>
  );
}
