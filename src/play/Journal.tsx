/**
 * StoryLoom: adventure journal.
 *
 * The story's title and goal, the satchel of collected items, and Places & people: every object the
 * player can visit, with a hint about what it needs. Choosing a place walks the player there, so the
 * whole story can be played without clicking on the 3D view at all. It sits beside the island on wide
 * screens and opens from a button on phones, so the island stays in view.
 */

import {
  Check,
  MapPin,
  NotebookPen,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { useStudio } from "../app/StudioProvider";
import { entityName } from "../story/model";
import { entityHint } from "../story/runtime";

export function Journal() {
  const { story, session, world, workspace, dispatch } = useStudio();
  const places = story.entities.filter((e) => e.behavior !== "scenery");
  const busy = !!session.ending || !!session.active;
  const close = () => dispatch({ type: "journal", open: false });

  if (!workspace.journalOpen)
    return (
      <button
        type="button"
        className="glass-button journal-toggle"
        aria-expanded="false"
        onClick={() => dispatch({ type: "journal", open: true })}
      >
        <NotebookPen size={17} aria-hidden="true" />
        Journal
        {session.inventory.length > 0 && (
          <span className="badge">
            {session.inventory.length}
            <span className="visually-hidden"> in the satchel</span>
          </span>
        )}
      </button>
    );

  return (
    <aside className="glass-card journal" aria-labelledby="journal-title">
      <div className="journal-heading">
        <p className="overline">
          <Sparkles size={13} aria-hidden="true" /> Your adventure
        </p>
        <button
          type="button"
          className="icon-button"
          aria-label="Close the journal"
          aria-expanded="true"
          onClick={close}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <h2 id="journal-title">{story.title}</h2>
      <p className="journal-goal">{story.objective}</p>

      <div className="satchel">
        <h3 className="overline">Your satchel</h3>
        {session.inventory.length ? (
          <ul>
            {session.inventory.map((id) => (
              <li key={id}>✧ {entityName(story, id)}</li>
            ))}
          </ul>
        ) : (
          <p>Empty for now. Curiosity helps.</p>
        )}
      </div>

      <div className="places">
        <h3 className="overline">Places &amp; people</h3>
        <ul>
          {places.map((e) => {
            const collected = session.inventory.includes(e.id);
            return (
              <li key={e.id}>
                <button
                  type="button"
                  disabled={busy || collected}
                  onClick={() => {
                    // On a phone the journal steps aside so the walk can be seen
                    if (matchMedia("(max-width: 760px)").matches) close();
                    world.current?.visit(e.id);
                  }}
                >
                  <span>
                    {e.name}
                    <small>{entityHint(e, session, story)}</small>
                  </span>
                  {collected ? (
                    <Check size={14} aria-label="Collected" />
                  ) : (
                    <MapPin size={14} aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <button
        type="button"
        className="text-button journal-restart"
        onClick={() => dispatch({ type: "dialog", dialog: "restart" })}
      >
        <RotateCcw size={14} aria-hidden="true" />
        Restart the adventure
      </button>
    </aside>
  );
}
