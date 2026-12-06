/**
 * StoryLoom: dialogs.
 *
 * The field guide, the new-story form, and the confirmations that replace work: loading the demo
 * over the open story and restarting an adventure.
 */

import { Plus } from "lucide-react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router";
import { useStudio } from "../app/StudioProvider";
import { demoStory } from "../story/demo";
import {
  blankStory,
  TEXT_LIMITS,
  THEMES,
  themes,
  type Theme,
} from "../story/model";
import { Modal } from "./Modal";

export function StudioDialogs() {
  const { workspace, dispatch } = useStudio();
  const close = () => dispatch({ type: "dialog", dialog: null });
  const kind = workspace.dialog;
  return (
    <Modal open={!!kind} labelledBy="dialog-title" onClose={close}>
      {kind === "help" && <HelpContent close={close} />}
      {kind === "new" && <NewStoryForm />}
      {kind === "demo" && <LoadDemo close={close} />}
      {kind === "restart" && <RestartAdventure close={close} />}
    </Modal>
  );
}

// --- Field guide ---
function HelpContent({ close }: { close(): void }) {
  const { workspace, dispatch } = useStudio();
  return (
    <>
      <h2 id="dialog-title">A field guide to possibility.</h2>
      <p>
        <strong>Play.</strong> Click the ground to walk, drag to look around,
        and scroll or pinch to zoom. Click a character or an object to walk to
        it, or choose it in the Journal.
      </p>
      <p>
        <strong>Create.</strong> Press Add, choose an object, then click the
        island where it should stand. It opens ready to write: give it a name,
        choose what it does, and write its words. Choose any object on the
        island to edit, move, copy, or delete it.
      </p>
      <p>
        <strong>Connect the threads.</strong> Under Conditions and rewards, a
        gate can wait for an item, and a puzzle can remember a moment that the
        gate waits for. Story shows anything that still needs fixing.
      </p>
      <p>
        <strong>Keep it yours.</strong> Your story saves in this browser. Export
        it from Story to keep a copy or share it.
      </p>
      <h3>Keyboard</h3>
      <dl className="shortcuts">
        <div>
          <dt>W A S D or arrow keys</dt>
          <dd>Walk</dd>
        </div>
        <div>
          <dt>E</dt>
          <dd>Talk to or use what is nearby</dd>
        </div>
        <div>
          <dt>1 to 4</dt>
          <dd>Pick a choice, or a sigil in a puzzle</dd>
        </div>
        <div>
          <dt>Backspace / Enter</dt>
          <dd>Remove the last sigil / try the sequence</dd>
        </div>
        <div>
          <dt>Escape</dt>
          <dd>Close what is open, or stop placing</dd>
        </div>
      </dl>
      <label className="check-field">
        <input
          type="checkbox"
          name="reducedMotion"
          checked={workspace.reducedMotion}
          onChange={(e) =>
            dispatch({ type: "reducedMotion", value: e.target.checked })
          }
        />
        Reduce motion (stops the animated water, clouds, birds, and walking)
      </label>
      <div className="modal-actions">
        <button type="button" className="solid-button" onClick={close}>
          Back to my world
        </button>
      </div>
    </>
  );
}

// --- New story ---
function NewStoryForm() {
  const { replaceStory } = useStudio();
  const navigate = useNavigate();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title")).trim();
    if (!title) return;
    replaceStory(
      { ...blankStory(), title, theme: String(data.get("theme")) as Theme },
      "Your new story is ready. Undo brings back the one you had open.",
    );
    navigate("/create");
  }

  return (
    <form onSubmit={submit}>
      <h2 id="dialog-title">A story starts with you.</h2>
      <p>
        Begin with an empty island. Add your characters, write their choices,
        and decide how the adventure ends. This replaces the open story; Undo
        brings it back, and Export keeps a copy.
      </p>
      <label className="field">
        <span>Story title</span>
        <input
          name="title"
          required
          maxLength={TEXT_LIMITS.title}
          placeholder="The story only you can tell"
          autoComplete="off"
        />
      </label>
      <label className="field">
        <span>Opening atmosphere</span>
        <select name="theme" defaultValue="woodland">
          {themes.map((theme) => (
            <option key={theme} value={theme}>
              {THEMES[theme].label}
            </option>
          ))}
        </select>
      </label>
      <div className="modal-actions">
        <button type="submit" className="solid-button">
          <Plus size={15} aria-hidden="true" />
          Create my story
        </button>
      </div>
    </form>
  );
}

// --- Confirmations ---
function LoadDemo({ close }: { close(): void }) {
  const { replaceStory } = useStudio();
  return (
    <>
      <h2 id="dialog-title">Revisit the lanternkeeper?</h2>
      <p>
        Load a complete example with branching dialogue, two endings, and a
        sigil puzzle. It replaces the open story; Undo brings it back, and
        Export keeps a copy first.
      </p>
      <div className="modal-actions">
        <button type="button" className="text-button" onClick={close}>
          Keep creating
        </button>
        <button
          type="button"
          className="solid-button"
          onClick={() =>
            replaceStory(
              structuredClone(demoStory),
              "The demo story is open. Undo brings back the one you had before.",
            )
          }
        >
          Load the demo story
        </button>
      </div>
    </>
  );
}

function RestartAdventure({ close }: { close(): void }) {
  const { startRun } = useStudio();
  return (
    <>
      <h2 id="dialog-title">Try another path?</h2>
      <p>
        This empties your satchel and forgets your choices and puzzle progress.
        The story itself stays as it is.
      </p>
      <div className="modal-actions">
        <button type="button" className="text-button" onClick={close}>
          Stay here
        </button>
        <button
          type="button"
          className="solid-button"
          onClick={() => {
            close();
            startRun();
          }}
        >
          Restart the adventure
        </button>
      </div>
    </>
  );
}
