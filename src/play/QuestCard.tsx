/**
 * Storyloom: adventure card.
 *
 * The story's title and goal, the satchel of collected items, and Places & people: every object the
 * player can visit, with a hint about what it needs. Choosing a place walks the player there, so the
 * whole story can be played without clicking on the 3D view at all.
 */

import { Check, MapPin, Sparkles } from "lucide-react";
import { useState } from "react";
import { useStudio } from "../app/StudioProvider";
import { entityName } from "../story/model";
import { entityHint } from "../story/runtime";

export function QuestCard() {
  const { story, session, world } = useStudio();
  const places = story.entities.filter((e) => e.behavior !== "scenery");
  const busy = !!session.ending || !!session.active;
  // Open on wide screens; on phones the list waits behind its title, so the island stays visible
  const [open, setOpen] = useState(
    () =>
      typeof matchMedia !== "function" ||
      matchMedia("(min-width: 761px)").matches,
  );

  return (
    <aside
      className="glass-card side-card quest-card"
      aria-labelledby="quest-title"
    >
      <p className="overline">
        <Sparkles size={13} aria-hidden="true" /> Your adventure
      </p>
      <h2 id="quest-title">{story.title}</h2>
      <p>{story.objective}</p>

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

      <details
        className="places"
        open={open}
        onToggle={(e) => setOpen(e.currentTarget.open)}
      >
        <summary>
          Places &amp; people <small>{places.length}</small>
        </summary>
        <ul>
          {places.map((e) => {
            const collected = session.inventory.includes(e.id);
            return (
              <li key={e.id}>
                <button
                  type="button"
                  disabled={busy || collected}
                  onClick={() => world.current?.visit(e.id)}
                >
                  <span>
                    {e.name}
                    <small>{entityHint(e, session, story)}</small>
                  </span>
                  {collected ? (
                    <Check size={13} aria-label="Collected" />
                  ) : (
                    <MapPin size={13} aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </details>
    </aside>
  );
}
