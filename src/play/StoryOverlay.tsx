/**
 * StoryLoom: story moments.
 *
 * What appears over the world while playing: an open conversation, a sigil puzzle, or the ending.
 * Each one can be played from the keyboard: number keys pick a choice or a sigil, Backspace removes
 * the last sigil, Enter tries the sequence, and Escape closes.
 */

import { BookOpen, Check, Lock, RotateCcw, Sparkles, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { useStudio } from "../app/StudioProvider";
import { findEntity, SIGILS, type Entity, type Session } from "../story/model";
import { choiceHint, requirement } from "../story/runtime";

export function StoryOverlay() {
  const { story, session } = useStudio();
  if (session.ending) return <EndingCard text={session.ending} />;
  const entity = findEntity(story, session.active);
  if (!entity) return null;
  return entity.behavior === "puzzle" ? (
    <PuzzleCard entity={entity} session={session} />
  ) : (
    <DialogueCard entity={entity} session={session} />
  );
}

/** Runs `onKey` for key presses while a story moment is open, except when a dialog is open. */
function useStoryKeys(onKey: (event: KeyboardEvent) => void) {
  const handler = useRef(onKey);
  useEffect(() => {
    handler.current = onKey;
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (document.querySelector("dialog[open]")) return;
      handler.current(event);
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
}

/** The heading of a conversation or puzzle card, with its close button. */
function CardTitle({
  entity,
  kind,
  onClose,
}: {
  entity: Entity;
  kind: string;
  onClose(): void;
}) {
  return (
    <div className="moment-title">
      <span className="medallion" aria-hidden="true">
        {entity.kind === "fox" ? (
          "✦"
        ) : entity.behavior === "puzzle" ? (
          "◈"
        ) : (
          <BookOpen size={20} />
        )}
      </span>
      <div>
        <p className="overline">{kind}</p>
        <h2 id="moment-title">{entity.name}</h2>
      </div>
      <button
        type="button"
        className="icon-button"
        aria-label="Close"
        onClick={onClose}
      >
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

// --- Conversation ---
function DialogueCard({
  entity,
  session,
}: {
  entity: Entity;
  session: Session;
}) {
  const { story, play } = useStudio();
  const node = entity.nodes.find((n) => n.id === session.node);
  const choices = node?.choices ?? [];
  const first = useRef<HTMLButtonElement>(null);

  // Each new line of dialogue moves focus to its first choice, so the keyboard follows the story
  useEffect(() => first.current?.focus(), [session.node]);

  useStoryKeys((event) => {
    if (event.key === "Escape") play.close();
    const index = Number(event.key) - 1;
    const choice = choices[index];
    if (
      choice &&
      requirement(session, choice.requireItem, choice.requireFlag)
    ) {
      event.preventDefault();
      play.choose(choice.id);
    }
  });

  return (
    <section
      className="glass-card moment"
      aria-labelledby="moment-title"
      aria-live="polite"
    >
      <CardTitle
        entity={entity}
        kind="A little conversation"
        onClose={play.close}
      />
      <p className="moment-text">
        {node?.text || "There is nothing written here yet."}
      </p>
      <div className="choices">
        {choices.length ? (
          choices.map((c, i) => {
            const hint = choiceHint(c, session, story);
            return (
              <button
                type="button"
                key={c.id}
                ref={i === 0 ? first : undefined}
                disabled={!!hint}
                onClick={() => play.choose(c.id)}
              >
                <kbd aria-hidden="true">{i + 1}</kbd>
                <span>{c.label}</span>
                {hint ? (
                  <small>
                    <Lock size={11} aria-hidden="true" />
                    {hint}
                  </small>
                ) : (
                  <Sparkles size={13} aria-hidden="true" />
                )}
              </button>
            );
          })
        ) : (
          <button type="button" ref={first} onClick={play.close}>
            <span>Continue the adventure</span>
            <Sparkles size={13} aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}

// --- Puzzle ---
function PuzzleCard({ entity, session }: { entity: Entity; session: Session }) {
  const { play } = useStudio();
  const attempt = session.attempt;
  const add = (n: string) => play.enterSigils(attempt + n);

  useStoryKeys((event) => {
    if (event.key === "Escape") return play.close();
    if (event.key === "Backspace") {
      event.preventDefault();
      return play.enterSigils(attempt.slice(0, -1));
    }
    if (
      event.key === "Enter" &&
      attempt &&
      !(event.target as HTMLElement).closest("button")
    ) {
      event.preventDefault();
      return play.solve();
    }
    if (SIGILS.some((s) => s.n === event.key)) {
      event.preventDefault();
      add(event.key);
    }
  });

  return (
    <section className="glass-card moment" aria-labelledby="moment-title">
      <CardTitle
        entity={entity}
        kind="An island mystery"
        onClose={play.close}
      />
      <p className="moment-text">
        {entity.text || "Enter the sequence this world remembers."}
      </p>
      <p className="sigil-attempt" aria-live="polite">
        {attempt ? (
          <>
            <span aria-hidden="true">
              {[...attempt]
                .map((n) => SIGILS.find((s) => s.n === n)?.icon)
                .join(" ")}
            </span>
            <span className="visually-hidden">
              Your sequence:{" "}
              {[...attempt]
                .map((n) => SIGILS.find((s) => s.n === n)?.label)
                .join(", ")}
            </span>
          </>
        ) : (
          <small>Choose the sigils in order</small>
        )}
      </p>
      <div className="sigil-keys">
        {SIGILS.map((s) => (
          <button
            type="button"
            key={s.n}
            disabled={attempt.length >= 8}
            onClick={() => add(s.n)}
            aria-label={`Add the ${s.label} sigil`}
          >
            <strong aria-hidden="true">{s.icon}</strong>
            <span aria-hidden="true">
              <kbd>{s.n}</kbd> {s.label}
            </span>
          </button>
        ))}
      </div>
      {session.message && (
        <p className="puzzle-feedback" role="status">
          {session.message}
        </p>
      )}
      <div className="moment-actions">
        <button
          type="button"
          className="text-button"
          disabled={!attempt}
          onClick={() => play.enterSigils(attempt.slice(0, -1))}
        >
          Remove the last sigil
        </button>
        <button
          type="button"
          className="solid-button"
          disabled={!attempt}
          onClick={play.solve}
        >
          <Check size={15} aria-hidden="true" />
          Try the sequence
        </button>
      </div>
    </section>
  );
}

// --- Ending ---
function EndingCard({ text }: { text: string }) {
  const { startRun } = useStudio();
  const navigate = useNavigate();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <section className="glass-card ending" aria-labelledby="ending-title">
      <span className="ending-star" aria-hidden="true">
        ✦
      </span>
      <p className="overline">A chapter complete</p>
      <h2 id="ending-title" ref={heading} tabIndex={-1}>
        Your story found its way.
      </h2>
      <p>{text}</p>
      <div className="ending-actions">
        <button type="button" className="solid-button" onClick={startRun}>
          <RotateCcw size={15} aria-hidden="true" />
          Try another path
        </button>
        <button
          type="button"
          className="text-button"
          onClick={() => navigate("/create")}
        >
          Make a story of your own
        </button>
      </div>
    </section>
  );
}
