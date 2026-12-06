/**
 * Storyloom: object details.
 *
 * Editing one object, simplest first: its name, what it does, and its words (a conversation, a
 * note, a puzzle, or an ending). Conditions and rewards, and its place and size, are folded away
 * until needed.
 */

import { ArrowLeft, Copy, Move, Trash } from "lucide-react";
import { useStudio } from "../app/StudioProvider";
import {
  cleanCode,
  deleteEntity,
  duplicateEntity,
  patchEntity,
  setBehavior,
} from "../story/edit";
import {
  behaviors,
  findEntity,
  MAX_OBJECTS,
  SIGILS,
  TEXT_LIMITS,
  type Behavior,
  type Entity,
} from "../story/model";
import { BEHAVIORS, kindName } from "./assets";
import { DialogueEditor } from "./DialogueEditor";
import { FlagField, ItemSelect, TextField } from "./fields";

const REWARD_LABEL: Record<Behavior, string> = {
  scenery: "",
  dialogue: "When the conversation ends, remember",
  collect: "When collected, remember",
  puzzle: "When solved, remember",
  ending: "When reached, remember",
};

export function ObjectInspector() {
  const { story, edit, workspace, dispatch, notify } = useStudio();
  const e = findEntity(story, workspace.selected);
  const back = () => {
    dispatch({ type: "select", id: null });
    dispatch({ type: "tab", tab: "objects" });
  };

  if (!e)
    return (
      <button type="button" className="text-button back-link" onClick={back}>
        <ArrowLeft size={15} aria-hidden="true" />
        All objects
      </button>
    );

  const patch = (changes: Partial<Entity>) =>
    edit(patchEntity(story, e.id, changes));
  const moving = workspace.moving === e.id;
  const conditions = [e.requireItem, e.requireFlag, e.setFlag].filter(
    Boolean,
  ).length;

  function duplicate() {
    const copied = duplicateEntity(story, e!.id);
    if (!copied) return;
    edit(copied.story);
    dispatch({ type: "select", id: copied.entity.id });
    notify(`${copied.entity.name} was added beside the original.`);
  }

  function remove() {
    edit(deleteEntity(story, e!.id));
    back();
    notify(`${e!.name} was removed. Undo brings it back.`);
  }

  return (
    <>
      <button type="button" className="text-button back-link" onClick={back}>
        <ArrowLeft size={15} aria-hidden="true" />
        All objects
      </button>
      <h3 className="object-title">
        {e.name}
        <small>{kindName(e.kind)}</small>
      </h3>

      <TextField
        label="Name"
        required
        max={TEXT_LIMITS.name}
        value={e.name}
        onChange={(name) => patch({ name })}
      />

      <fieldset className="behavior-picker">
        <legend>What it does</legend>
        {behaviors.map((b) => (
          <label key={b}>
            <input
              type="radio"
              name="behavior"
              value={b}
              checked={e.behavior === b}
              onChange={() => edit(setBehavior(story, e.id, b))}
            />
            <span aria-hidden="true">{BEHAVIORS[b].mark}</span>
            {BEHAVIORS[b].label}
          </label>
        ))}
        <small>{BEHAVIORS[e.behavior].hint}.</small>
      </fieldset>

      {e.behavior === "dialogue" && (
        <DialogueEditor
          key={e.id}
          entity={e}
          story={story}
          onChange={(nodes) => patch({ nodes })}
        />
      )}

      {(e.behavior === "scenery" || e.behavior === "collect") && (
        <TextField
          label={
            e.behavior === "collect"
              ? "Message when collected"
              : "Note to read (optional)"
          }
          area
          max={TEXT_LIMITS.text}
          value={e.text}
          onChange={(text) => patch({ text })}
        />
      )}

      {e.behavior === "puzzle" && (
        <>
          <TextField
            label="What the puzzle says"
            area
            max={TEXT_LIMITS.text}
            value={e.text}
            onChange={(text) => patch({ text })}
          />
          <TextField
            label="Correct sequence"
            max={8}
            value={e.code}
            clean={cleanCode}
            onChange={(code) => patch({ code })}
            hint={
              <>
                Type 2 to 8 digits:{" "}
                {SIGILS.map((s) => `${s.n} ${s.icon} ${s.label}`).join(", ")}.
                Hide the clue in a note or a conversation.
              </>
            }
          />
        </>
      )}

      {e.behavior === "ending" && (
        <TextField
          label="Ending text"
          area
          max={TEXT_LIMITS.ending}
          value={e.ending}
          onChange={(ending) => patch({ ending })}
        />
      )}

      {e.behavior !== "scenery" && (
        <details className="fold" open={conditions > 0}>
          <summary>
            Conditions and rewards
            <small>{conditions ? `${conditions} set` : "Optional"}</small>
          </summary>
          <p className="fold-intro">
            Make the player do something first, and let the story remember what
            happened. A remembered moment is a short name, such as lantern_lit,
            that other objects can wait for.
          </p>
          <ItemSelect
            label="Only after collecting"
            value={e.requireItem}
            story={story}
            exclude={e.id}
            onChange={(requireItem) => patch({ requireItem })}
          />
          <FlagField
            label="Only after the moment"
            value={e.requireFlag}
            onChange={(requireFlag) => patch({ requireFlag })}
          />
          <FlagField
            label={REWARD_LABEL[e.behavior]}
            value={e.setFlag}
            onChange={(setFlag) => patch({ setFlag })}
          />
        </details>
      )}

      <details className="fold">
        <summary>
          Place and size
          <small>
            {e.scale.toFixed(1)}× · {e.rotation}°
          </small>
        </summary>
        <button
          type="button"
          className="glass-button wide"
          aria-pressed={moving}
          onClick={() =>
            moving
              ? dispatch({ type: "place", kind: null })
              : dispatch({ type: "move", id: e.id, kind: e.kind })
          }
        >
          <Move size={15} aria-hidden="true" />
          {moving ? "Click a new spot on the island" : "Move it"}
        </button>
        <div className="range-pair">
          <label className="field">
            <span>
              Size <output>{e.scale.toFixed(1)}×</output>
            </span>
            <input
              type="range"
              min="0.5"
              max="1.8"
              step="0.1"
              value={e.scale}
              onChange={(ev) => patch({ scale: Number(ev.target.value) })}
            />
          </label>
          <label className="field">
            <span>
              Turn <output>{e.rotation}°</output>
            </span>
            <input
              type="range"
              min="0"
              max="360"
              step="15"
              value={e.rotation}
              onChange={(ev) => patch({ rotation: Number(ev.target.value) })}
            />
          </label>
        </div>
      </details>

      <div className="object-actions">
        <button
          type="button"
          disabled={story.entities.length >= MAX_OBJECTS}
          onClick={duplicate}
        >
          <Copy size={15} aria-hidden="true" />
          Make a copy
        </button>
        <button type="button" className="danger" onClick={remove}>
          <Trash size={15} aria-hidden="true" />
          Delete
        </button>
      </div>
    </>
  );
}
