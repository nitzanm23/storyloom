/**
 * Storyloom: creating panel.
 *
 * The frame for editing an object, the objects list, and the story: a heading with an optional way
 * back and a Done button. It sits on the right on wide screens, beside the island, and fills the
 * screen from below on phones. Escape closes it too.
 */

import { ArrowLeft, Check } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { useStudio } from "../app/StudioProvider";
import type { Panel as PanelKind } from "../app/workspace";

interface Props {
  title: string;
  /** A small line above the title, such as the kind of object. */
  overline?: string;
  /** Where the back button leads, if there is one. */
  back?: { label: string; to: PanelKind };
  children: ReactNode;
}

export function Panel({ title, overline, back, children }: Props) {
  const { dispatch } = useStudio();
  const heading = useRef<HTMLHeadingElement>(null);
  const close = () => dispatch({ type: "panel", panel: null });

  // Opening a panel, or another object in it, moves focus to its title
  useEffect(() => heading.current?.focus(), [title]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || document.querySelector("dialog[open]"))
        return;
      // Leaving a field saves what was typed in it before the panel closes
      (document.activeElement as HTMLElement | null)?.blur();
      dispatch({ type: "panel", panel: null });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dispatch]);

  return (
    <section className="glass-card panel" aria-labelledby="panel-title">
      <div className="panel-heading">
        {back && (
          <button
            type="button"
            className="icon-button"
            aria-label={back.label}
            title={back.label}
            onClick={() => dispatch({ type: "panel", panel: back.to })}
          >
            <ArrowLeft size={19} aria-hidden="true" />
          </button>
        )}
        <div className="panel-title">
          {overline && <p className="overline">{overline}</p>}
          <h2 id="panel-title" ref={heading} tabIndex={-1}>
            {title}
          </h2>
        </div>
        <button
          type="button"
          className="solid-button done-button"
          onClick={close}
        >
          <Check size={16} aria-hidden="true" />
          Done
        </button>
      </div>
      <div className="panel-body">{children}</div>
    </section>
  );
}
