/**
 * StoryLoom: conversation editor.
 *
 * Writes one object's branching conversation as a list of parts, one open at a time. Each part has
 * what is said and up to four player choices. A choice can lead to another part, straight into a
 * new one, or end the conversation. It can also need an item or a moment, and give an item or
 * remember a moment.
 */

import { ChevronDown, Plus, Trash, X } from "lucide-react";
import { useState } from "react";
import {
  addChoice,
  addNode,
  patchChoice,
  patchNode,
  removeChoice,
  removeNode,
} from "../story/edit";
import { reachableNodes } from "../story/inspect";
import {
  MAX_CHOICES,
  MAX_NODES,
  TEXT_LIMITS,
  type DialogueNode,
  type Entity,
  type Story,
} from "../story/model";
import { FlagField, ItemSelect, TextField } from "./fields";

interface Props {
  entity: Entity;
  story: Story;
  onChange(nodes: DialogueNode[]): void;
}

/** The "Then" choice that starts a new part and leads straight to it. */
const NEW_PART = "new-part";

/** A part's name: "Opening" or "Part 3". */
const partName = (i: number) => (i === 0 ? "Opening" : `Part ${i + 1}`);

/** The start of what a part says, for the list and the pickers. */
const preview = (text: string, length = 34) =>
  text.length > length ? `${text.slice(0, length)}…` : text;

export function DialogueEditor({ entity, story, onChange }: Props) {
  const nodes = entity.nodes;
  const [openId, setOpenId] = useState(nodes[0]?.id ?? "");
  const reachable = reachableNodes(entity);
  const full = nodes.length >= MAX_NODES;

  function addPart() {
    const added = addNode(nodes);
    onChange(added.nodes);
    setOpenId(added.id);
  }

  return (
    <section className="dialogue-editor" aria-labelledby="dialogue-title">
      <h4 id="dialogue-title">Conversation</h4>
      <p className="branch-summary">
        Each part is what is said, then the player’s choices. A choice can lead
        to another part or end the conversation.
      </p>

      <ol className="parts">
        {nodes.map((node, index) => {
          const open = node.id === openId;
          const linked = reachable.has(node.id);
          return (
            <li key={node.id} className={`part${open ? " open" : ""}`}>
              <button
                type="button"
                className="part-toggle"
                aria-expanded={open}
                onClick={() => setOpenId(open ? "" : node.id)}
              >
                <span className="part-name">
                  {partName(index)}
                  {!linked && (
                    <small className="part-warning">Not linked</small>
                  )}
                </span>
                <span className="part-preview">{preview(node.text)}</span>
                <ChevronDown size={16} aria-hidden="true" />
              </button>

              {open && (
                <div className="part-body">
                  <TextField
                    label="What is said"
                    area
                    max={TEXT_LIMITS.text}
                    value={node.text}
                    onChange={(text) =>
                      onChange(patchNode(nodes, node.id, { text }))
                    }
                  />

                  {node.choices.length === 0 && (
                    <p className="branch-summary">
                      No choices yet: the conversation ends after this part.
                    </p>
                  )}

                  {node.choices.map((c, i) => {
                    const update = (
                      changes: Parameters<typeof patchChoice>[3],
                    ) => onChange(patchChoice(nodes, node.id, c.id, changes));
                    return (
                      <fieldset className="choice-editor" key={c.id}>
                        <legend>Choice {i + 1}</legend>
                        <button
                          type="button"
                          className="icon-button choice-remove"
                          aria-label={`Remove choice ${i + 1}`}
                          onClick={() =>
                            onChange(removeChoice(nodes, node.id, c.id))
                          }
                        >
                          <X size={14} aria-hidden="true" />
                        </button>
                        <TextField
                          label="The player says"
                          required
                          max={TEXT_LIMITS.choice}
                          value={c.label}
                          onChange={(label) => update({ label })}
                        />
                        <label className="field">
                          <span>Then</span>
                          <select
                            name="next"
                            value={c.next}
                            onChange={(e) => {
                              if (e.target.value !== NEW_PART)
                                return update({ next: e.target.value });
                              // A new part, already linked from this choice
                              const added = addNode(nodes);
                              onChange(
                                patchChoice(added.nodes, node.id, c.id, {
                                  next: added.id,
                                }),
                              );
                              setOpenId(added.id);
                            }}
                          >
                            <option value="">End the conversation</option>
                            {nodes.map((n, j) => (
                              <option key={n.id} value={n.id}>
                                Go to {partName(j)} · {preview(n.text, 22)}
                              </option>
                            ))}
                            {!full && (
                              <option value={NEW_PART}>Go to a new part</option>
                            )}
                          </select>
                        </label>
                        <details>
                          <summary>Conditions and rewards</summary>
                          <ItemSelect
                            label="Only after collecting"
                            value={c.requireItem}
                            story={story}
                            onChange={(requireItem) => update({ requireItem })}
                          />
                          <FlagField
                            label="Only after the moment"
                            value={c.requireFlag}
                            onChange={(requireFlag) => update({ requireFlag })}
                          />
                          <ItemSelect
                            label="Gives the player"
                            value={c.giveItem}
                            story={story}
                            onChange={(giveItem) => update({ giveItem })}
                          />
                          <FlagField
                            label="Then remember"
                            value={c.setFlag}
                            onChange={(setFlag) => update({ setFlag })}
                          />
                        </details>
                      </fieldset>
                    );
                  })}

                  <div className="part-actions">
                    <button
                      type="button"
                      className="glass-button"
                      disabled={node.choices.length >= MAX_CHOICES}
                      onClick={() => onChange(addChoice(nodes, node.id))}
                    >
                      <Plus size={14} aria-hidden="true" />
                      Add a choice
                    </button>
                    {index > 0 && (
                      <button
                        type="button"
                        className="text-button danger"
                        onClick={() => {
                          onChange(removeNode(nodes, node.id));
                          setOpenId(nodes[0]?.id ?? "");
                        }}
                      >
                        <Trash size={14} aria-hidden="true" />
                        Remove part
                      </button>
                    )}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <button
        type="button"
        className="text-button"
        disabled={full}
        onClick={addPart}
      >
        <Plus size={14} aria-hidden="true" />
        Add a part
      </button>
    </section>
  );
}
