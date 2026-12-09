/**
 * StoryLoom: studio layout.
 *
 * The frame every screen shares: the 3D world behind everything, the header, the footer, messages,
 * and dialogs. The current route fills the middle.
 *
 * The welcome screen shows a picture of the island; the live 3D world and Three.js load only when
 * the visitor heads to Play or Create, so the first page is light and fast. Once loaded, the world
 * stays, so switching screens is instant. The island's sound, when the player turns it on, plays
 * from here too, following the light and the story.
 */

import { lazy, Suspense, useMemo, useState } from "react";
import { Outlet } from "react-router";
import { BottomBar } from "../components/BottomBar";
import { Header } from "../components/Header";
import { OfflineStatus } from "../components/OfflineStatus";
import { StudioDialogs } from "../components/StudioDialogs";
import { Toast } from "../components/Toast";
import { WorldError } from "../components/WorldError";
import { useSoundscape } from "../sound/use-soundscape";
import type { WorldEvents, WorldState } from "../world/engine";
import { useStudio } from "./StudioProvider";
import { useMode } from "./use-mode";
import { loadWorld } from "./world-loader";
import { nightFor } from "./workspace";

const WorldCanvas = lazy(loadWorld);
const poster = `${import.meta.env.BASE_URL}island`;

export function Studio() {
  const { story, session, workspace, dispatch, play, world, notify, placeAt } =
    useStudio();
  const mode = useMode();
  const night = nightFor(workspace, story.theme);
  // The world starts the first time Play or Create opens, then stays
  const [started, setStarted] = useState(mode !== "welcome");
  if (mode !== "welcome" && !started) setStarted(true);
  const loading = started && !workspace.worldReady && !workspace.worldError;
  useSoundscape({ on: workspace.sound, night, session });

  const worldState = useMemo<WorldState>(
    () => ({
      mode: mode === "create" ? "create" : "play",
      showLabels: mode === "play",
      // A conversation or an ending pauses the world while playing, never while creating
      paused:
        mode === "welcome" ||
        !!workspace.dialog ||
        (mode === "play" && (!!session.active || !!session.ending)),
      night,
      entities: story.entities,
      spawn: story.spawn,
      placing: workspace.placing,
      selected: workspace.selected,
      collected: session.inventory,
      run: `${story.id}:${workspace.run}`,
      reducedMotion: workspace.reducedMotion,
    }),
    [mode, workspace, session, night, story],
  );

  const events: WorldEvents = {
    onInteract: (id, position) => {
      if (mode === "play") play.interact(id, position);
    },
    onPlace: placeAt,
    onSelect: (id) => dispatch({ type: "select", id }),
    onMessage: notify,
    onError: (message) => dispatch({ type: "worldError", message }),
  };

  return (
    <div
      className="studio"
      data-mode={mode}
      data-time={night > 0.5 ? "night" : "day"}
      data-placing={!!workspace.placing}
      data-panel={
        mode === "create" && workspace.panel && workspace.panel !== "add"
          ? "side"
          : undefined
      }
      data-journal={
        mode === "play" && workspace.journalOpen ? "open" : undefined
      }
      data-moment={mode === "play" && (!!session.active || !!session.ending)}
    >
      <a className="skip-link" href="#main">
        Skip to the story panel
      </a>
      {!workspace.worldReady && (
        <picture className="world-poster">
          <source
            media="(max-width: 760px), (orientation: portrait)"
            srcSet={`${poster}-mobile.webp`}
            width="780"
            height="1688"
          />
          <img
            src={`${poster}.webp`}
            width="1440"
            height="900"
            alt=""
            fetchPriority="high"
          />
        </picture>
      )}
      {started && (
        <Suspense fallback={null}>
          <WorldCanvas
            ref={world}
            state={worldState}
            events={events}
            onReady={() => dispatch({ type: "worldReady" })}
          />
        </Suspense>
      )}
      <div className="world-wash" aria-hidden="true" />
      <Header />
      <main id="main" className="stage" tabIndex={-1}>
        <Outlet />
      </main>
      {loading && (
        <p className="world-loading" role="status">
          Growing your island…
        </p>
      )}
      <BottomBar />
      <Toast />
      <OfflineStatus />
      {workspace.worldError && <WorldError message={workspace.worldError} />}
      <StudioDialogs />
    </div>
  );
}
