/**
 * Storyloom: workshop.
 *
 * The one panel for building a story, docked on the right on wide screens and a bottom sheet on
 * phones. Three tabs: Add (place new objects), Objects (edit what is on the island), and Story (its
 * title, goal, check, and file). Undo, Redo, and whether the story is ready to play stay in the
 * heading. The tabs follow the ARIA tabs pattern, so arrow keys move between them.
 */

import {
  ChevronDown,
  ChevronUp,
  CircleAlert,
  CircleCheck,
  ListTree,
  Plus,
  Redo2,
  Settings2,
  Undo2,
} from "lucide-react";
import { useRef, type KeyboardEvent } from "react";
import { useStudio } from "../app/StudioProvider";
import type { WorkshopTab } from "../app/workspace";
import { storyErrors } from "../story/inspect";
import { AddTab } from "./AddTab";
import { ObjectInspector } from "./ObjectInspector";
import { ObjectsTab } from "./ObjectsTab";
import { StoryTab } from "./StoryTab";

const TABS = [
  { id: "add", label: "Add", icon: Plus },
  { id: "objects", label: "Objects", icon: ListTree },
  { id: "story", label: "Story", icon: Settings2 },
] as const;

export function Workshop() {
  const { story, workspace, dispatch, undo, redo, canUndo, canRedo } =
    useStudio();
  const errors = storyErrors(story).length;
  const open = workspace.workshopOpen;
  // An object's details belong to the Objects tab
  const current = workspace.tab === "object" ? "objects" : workspace.tab;
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function select(tab: WorkshopTab) {
    dispatch({ type: "tab", tab });
  }

  function onKeyDown(event: KeyboardEvent) {
    const index = TABS.findIndex((t) => t.id === current);
    const next =
      event.key === "ArrowRight"
        ? (index + 1) % TABS.length
        : event.key === "ArrowLeft"
          ? (index + TABS.length - 1) % TABS.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? TABS.length - 1
              : -1;
    const tab = TABS[next];
    if (!tab) return;
    event.preventDefault();
    select(tab.id);
    tabs.current[next]?.focus();
  }

  // Undo can bring back a deleted object, so nothing stays selected
  const step = (action: () => void) => () => {
    action();
    if (workspace.tab === "object") dispatch({ type: "tab", tab: "objects" });
    dispatch({ type: "select", id: null });
  };

  return (
    <aside
      className="glass-card workshop"
      data-open={open}
      aria-labelledby="workshop-title"
    >
      <div className="workshop-heading">
        <h2 id="workshop-title">Workshop</h2>
        <button
          type="button"
          className={`status-chip${errors ? " has-errors" : ""}`}
          onClick={() => select("story")}
        >
          {errors ? (
            <CircleAlert size={14} aria-hidden="true" />
          ) : (
            <CircleCheck size={14} aria-hidden="true" />
          )}
          {errors ? `${errors} to fix` : "Ready to play"}
        </button>
        <div className="workshop-history">
          <button
            type="button"
            className="icon-button"
            aria-label="Undo"
            disabled={!canUndo}
            onClick={step(undo)}
          >
            <Undo2 size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label="Redo"
            disabled={!canRedo}
            onClick={step(redo)}
          >
            <Redo2 size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label={open ? "Minimize the workshop" : "Expand the workshop"}
            aria-expanded={open}
            aria-controls="workshop-body"
            onClick={() => dispatch({ type: "workshop", open: !open })}
          >
            {open ? (
              <ChevronDown size={18} aria-hidden="true" />
            ) : (
              <ChevronUp size={18} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div className="workshop-body" id="workshop-body" hidden={!open}>
        <div
          className="workshop-tabs"
          role="tablist"
          aria-label="Workshop sections"
          onKeyDown={onKeyDown}
        >
          {TABS.map(({ id, label, icon: Icon }, i) => (
            <button
              type="button"
              key={id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              role="tab"
              id={`tab-${id}`}
              aria-controls="workshop-panel"
              aria-selected={current === id}
              tabIndex={current === id ? 0 : -1}
              onClick={() => select(id)}
            >
              <Icon size={15} aria-hidden="true" />
              {label}
              {id === "objects" && (
                <span className="tab-count">{story.entities.length}</span>
              )}
            </button>
          ))}
        </div>

        <div
          className="workshop-panel"
          id="workshop-panel"
          role="tabpanel"
          aria-labelledby={`tab-${current}`}
          tabIndex={0}
        >
          {workspace.tab === "add" && <AddTab />}
          {workspace.tab === "objects" && <ObjectsTab />}
          {workspace.tab === "object" && <ObjectInspector />}
          {workspace.tab === "story" && <StoryTab />}
        </div>
      </div>
    </aside>
  );
}
