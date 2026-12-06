/**
 * StoryLoom: story panel.
 *
 * Whether the story is ready to play (and what to fix if not), its title, introduction, goal,
 * opening light, and starting point, and the story file: new, import, export, and the demo.
 */

import {
  CircleCheck,
  Cloud,
  CloudOff,
  Download,
  MapPin,
  Plus,
  RotateCcw,
  Upload,
} from "lucide-react";
import { useRef } from "react";
import { useStudio } from "../app/StudioProvider";
import { downloadStory } from "../story/files";
import { inspectStory } from "../story/inspect";
import { TEXT_LIMITS, THEMES, themes, type Theme } from "../story/model";
import { TextField } from "./fields";
import { Panel } from "./Panel";

export function StoryPanel() {
  const { story, edit, workspace, dispatch, saved, importFile } = useStudio();
  const file = useRef<HTMLInputElement>(null);
  const placingSpawn = workspace.placing === "spawn";
  const issues = inspectStory(story).sort(
    (a, b) => Number(b.severity === "error") - Number(a.severity === "error"),
  );
  const errors = issues.filter((i) => i.severity === "error").length;

  return (
    <Panel title="Your story" overline="Story">
      {/* ---- Check ---- */}
      <section
        className={`check-summary${errors ? " has-errors" : ""}`}
        aria-labelledby="check-title"
      >
        <h3 id="check-title">
          {errors ? "A few loose threads" : "Ready to play"}
        </h3>
        {issues.length === 0 ? (
          <p>
            <CircleCheck size={15} aria-hidden="true" /> Every link leads
            somewhere. Play each route to try it.
          </p>
        ) : (
          <ul className="issue-list">
            {issues.map((issue, i) => {
              const content = (
                <>
                  <span className="issue-mark" aria-hidden="true">
                    {issue.severity === "error" ? "!" : "i"}
                  </span>
                  <span>
                    <span className="visually-hidden">
                      {issue.severity === "error" ? "Error: " : "Suggestion: "}
                    </span>
                    {issue.message}
                  </span>
                </>
              );
              return (
                <li key={i} className={`issue ${issue.severity}`}>
                  {issue.entity ? (
                    <button
                      type="button"
                      onClick={() =>
                        dispatch({ type: "edit", id: issue.entity! })
                      }
                    >
                      {content}
                    </button>
                  ) : (
                    <p>{content}</p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* ---- Details ---- */}
      <h3 className="section-title">About the story</h3>
      <TextField
        label="Title"
        required
        max={TEXT_LIMITS.title}
        value={story.title}
        onChange={(title) => edit({ ...story, title })}
      />
      <TextField
        label="Introduction"
        area
        max={TEXT_LIMITS.description}
        value={story.description}
        onChange={(description) => edit({ ...story, description })}
        hint="Shown on the welcome screen."
      />
      <TextField
        label="The player’s goal"
        area
        required
        max={TEXT_LIMITS.objective}
        value={story.objective}
        onChange={(objective) => edit({ ...story, objective })}
      />
      <label className="field">
        <span>Light</span>
        <select
          name="theme"
          value={story.theme}
          onChange={(e) => edit({ ...story, theme: e.target.value as Theme })}
        >
          {themes.map((theme) => (
            <option key={theme} value={theme}>
              {THEMES[theme].label}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className="glass-button wide"
        aria-pressed={placingSpawn}
        onClick={() =>
          dispatch({ type: "place", kind: placingSpawn ? null : "spawn" })
        }
      >
        <MapPin size={15} aria-hidden="true" />
        {placingSpawn
          ? "Click the island to set it"
          : "Move the starting point"}
      </button>

      {/* ---- File ---- */}
      <h3 className="section-title">Story file</h3>
      <p className={`save-state${saved ? "" : " unsaved"}`}>
        {saved ? (
          <Cloud size={15} aria-hidden="true" />
        ) : (
          <CloudOff size={15} aria-hidden="true" />
        )}
        {saved
          ? "Saved in this browser as you work."
          : "Not saved. Export a copy to keep your work."}
      </p>
      <div className="file-actions">
        <button type="button" onClick={() => downloadStory(story)}>
          <Download size={15} aria-hidden="true" />
          Export
        </button>
        <button type="button" onClick={() => file.current?.click()}>
          <Upload size={15} aria-hidden="true" />
          Import
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: "dialog", dialog: "new" })}
        >
          <Plus size={15} aria-hidden="true" />
          New story
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: "dialog", dialog: "demo" })}
        >
          <RotateCcw size={15} aria-hidden="true" />
          Demo story
        </button>
      </div>
      <input
        ref={file}
        type="file"
        name="storyFile"
        accept="application/json,.json"
        hidden
        aria-label="Import a story file"
        onChange={(e) => {
          const chosen = e.target.files?.[0];
          e.target.value = "";
          if (chosen) void importFile(chosen);
        }}
      />
    </Panel>
  );
}
