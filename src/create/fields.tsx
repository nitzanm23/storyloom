/**
 * StoryLoom: workshop fields.
 *
 * The form fields the workshop is built from. Text fields keep a draft while typing and save on
 * blur, so one sentence becomes one undo step instead of one per letter. A required field that is
 * cleared goes back to its last value.
 */

import { useId, useState, type ReactNode } from "react";
import type { Story } from "../story/model";
import { cleanFlag } from "../story/edit";

/** A form field name from its label, such as "the-player-says" for "The player says". */
const fieldName = (label: string) =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

interface TextFieldProps {
  label: string;
  value: string;
  onChange(value: string): void;
  max: number;
  area?: boolean;
  required?: boolean;
  hint?: ReactNode;
  placeholder?: string;
  /** Cleans the text as it is typed, such as limiting a flag to the characters it allows. */
  clean?(value: string): string;
}

export function TextField({
  label,
  value,
  onChange,
  max,
  area = false,
  required = false,
  hint,
  placeholder,
  clean = (s) => s,
}: TextFieldProps) {
  const [draft, setDraft] = useState(value);
  const [last, setLast] = useState(value);
  const hintId = useId();
  // A new value from outside (undo, another object) replaces the draft
  if (value !== last) {
    setLast(value);
    setDraft(value);
  }

  const props = {
    value: draft,
    maxLength: max,
    required,
    placeholder,
    name: fieldName(label),
    "aria-describedby": hint ? hintId : undefined,
    onChange: (e: { target: { value: string } }) =>
      setDraft(clean(e.target.value)),
    onBlur: () => {
      const next = draft.trim();
      if (required && !next) return setDraft(value);
      if (next !== value) onChange(next);
      else setDraft(value);
    },
  };

  return (
    <label className="field">
      <span>{label}</span>
      {area ? (
        <textarea {...props} rows={3} />
      ) : (
        <input {...props} autoComplete="off" />
      )}
      {hint && <small id={hintId}>{hint}</small>}
    </label>
  );
}

/** A story flag: a short name that remembers a choice or an event, such as lantern_lit. */
export function FlagField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange(value: string): void;
}) {
  return (
    <TextField
      label={label}
      value={value}
      max={40}
      clean={cleanFlag}
      onChange={onChange}
      placeholder="such as lantern_lit"
    />
  );
}

/** A choice of one of the story's collectibles. */
export function ItemSelect({
  label,
  value,
  story,
  exclude = "",
  onChange,
}: {
  label: string;
  value: string;
  story: Story;
  /** An object that cannot be chosen, such as the one being edited. */
  exclude?: string;
  onChange(value: string): void;
}) {
  const items = story.entities.filter(
    (e) => e.behavior === "collect" && e.id !== exclude,
  );
  return (
    <label className="field">
      <span>{label}</span>
      <select
        name={fieldName(label)}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">None</option>
        {value && !items.some((i) => i.id === value) && (
          <option value={value}>Missing item (choose another)</option>
        )}
        {items.map((e) => (
          <option key={e.id} value={e.id}>
            {e.name}
          </option>
        ))}
      </select>
    </label>
  );
}
