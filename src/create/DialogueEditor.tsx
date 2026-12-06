/**
 * Storyloom: conversation editor.
 *
 * Writes one object's branching conversation: a list of nodes, each with its text and up to four
 * player choices. A choice can lead to another node or end the conversation, can need an item or a
 * flag, and can give an item or set a flag.
 */

import { Plus, Trash, X } from "lucide-react";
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

/** How a node is named in the pickers: "Opening" or "Part 3", with the start of its text. */
const nodeLabel = (n: DialogueNode, i: number) =>
  `${i === 0 ? "Opening" : `Part ${i + 1}`} · ${n.text.slice(0, 26)}${n.text.length > 26 ? "…" : ""}`;

export function DialogueEditor({ entity, story, onChange }: Props) {
  const nodes = entity.nodes;
  const [nodeId, setNodeId] = useState(nodes[0]?.id ?? "");
  const opening = nodes[0];
  const node = nodes.find((n) => n.id === nodeId) ?? opening;
  const reachable = reachableNodes(entity);
  if (!node || !opening) return null;
  const isOpening = node.id === opening.id;

  return (
    <section className="dialogue-editor" aria-labelledby="dialogue-title">
      <div className="dialogue-heading">
        <h4 id="dialogue-title">Conversation</h4>
        <button
          type="button"
          className="text-button"
          disabled={nodes.length >= MAX_NODES}
          onClick={() => {
            const added = addNode(nodes);
            onChange(added.nodes);
            setNodeId(added.id);
          }}
        >
          <Plus size={14} aria-hidden="true" />
          Add a part
        </button>
      </div>

      <label className="field">
        <span>Editing</span>
        <select value={node.id} onChange={(e) => setNodeId(e.target.value)}>
          {nodes.map((n, i) => (
            <option key={n.id} value={n.id}>
              {nodeLabel(n, i)}
              {reachable.has(n.id) ? "" : " (not linked yet)"}
            </option>
          ))}
        </select>
      </label>

      <TextField
        label="What is said"
        area
        max={TEXT_LIMITS.text}
        value={node.text}
        onChange={(text) => onChange(patchNode(nodes, node.id, { text }))}
      />

      {!isOpening && (
        <button
          type="button"
          className="text-button danger"
          onClick={() => {
            onChange(removeNode(nodes, node.id));
            setNodeId(opening.id);
          }}
        >
          <Trash size={13} aria-hidden="true" />
          Remove this part (choices that led here will end the conversation)
        </button>
      )}

      <p className="branch-summary">
        {node.choices.length
          ? `${node.choices.length} of ${MAX_CHOICES} player choices`
          : "No choices: the player closes the conversation here."}
      </p>

      {node.choices.map((c, i) => {
        const update = (changes: Parameters<typeof patchChoice>[3]) =>
          onChange(patchChoice(nodes, node.id, c.id, changes));
        return (
          <fieldset className="choice-editor" key={c.id}>
            <legend>Choice {i + 1}</legend>
            <button
              type="button"
              className="icon-button choice-remove"
              aria-label={`Remove choice ${i + 1}`}
              onClick={() => onChange(removeChoice(nodes, node.id, c.id))}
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
                value={c.next}
                onChange={(e) => update({ next: e.target.value })}
              >
                <option value="">End the conversation</option>
                {nodes.map((n, j) => (
                  <option key={n.id} value={n.id}>
                    Go to {nodeLabel(n, j)}
                  </option>
                ))}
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

      <button
        type="button"
        className="glass-button wide"
        disabled={node.choices.length >= MAX_CHOICES}
        onClick={() => onChange(addChoice(nodes, node.id))}
      >
        <Plus size={14} aria-hidden="true" />
        Add a player choice
      </button>
    </section>
  );
}
