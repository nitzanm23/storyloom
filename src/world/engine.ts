/**
 * StoryLoom: world engine.
 *
 * Puts the 3D world together and runs it: the renderer, camera, light, landscape, ambience, player,
 * story objects, labels, and input, then one animation loop that moves everything and draws a frame.
 * React talks to the engine through two things only: update(state) with what the app wants shown,
 * and the events the engine reports back (a click to place, an object reached, a message). The
 * engine never changes the story itself.
 */

import * as T from "three";
import { findPath, walkable } from "../island/layout";
import type { Entity, EntityKind, Point } from "../story/model";
import { createAmbience } from "./ambience";
import { createCamera } from "./camera";
import { createInput, type Hit } from "./input";
import { createLabels } from "./labels";
import { createLandscape } from "./landscape";
import { createLighting } from "./lighting";
import { createPlayer } from "./player";
import { createRenderer } from "./renderer";
import { createStoryObjects, disposeTree } from "./story-objects";

/** What the app wants the world to show. Sent again whenever any of it changes. */
export interface WorldState {
  mode: "play" | "create";
  /** False on the welcome screen, where the object labels would cover the introduction. */
  showLabels: boolean;
  /** True while a conversation, puzzle, ending, or dialog is open: the player cannot move. */
  paused: boolean;
  /** Time of day: 0 day to 1 night. */
  night: number;
  entities: Entity[];
  spawn: Point;
  /** In Create mode, the kind about to be placed, the starting point, or nothing. */
  placing: EntityKind | "spawn" | null;
  selected: string | null;
  /** Collected items are hidden from the island while playing. */
  collected: string[];
  /** Changes when a new playthrough starts, which puts the player back at the starting point. */
  run: string;
  reducedMotion: boolean;
}

/** What the world reports back to the app. */
export interface WorldEvents {
  /** The player reached a story object while standing at `position`. */
  onInteract(id: string, position: Point): void;
  /** In Create mode, a spot on the island was clicked while placing. */
  onPlace(p: Point): void;
  /** In Create mode, an object (or empty ground, null) was clicked. */
  onSelect(id: string | null): void;
  onMessage(text: string): void;
  onError(message: string): void;
}

export interface World {
  update(state: WorldState): void;
  /** Returns the camera to its starting view. */
  resetCamera(): void;
  /** Walks the player to a story object, as if its label had been clicked. */
  visit(id: string): void;
  dispose(): void;
}

/** In the SVG fallback, draw at most about 15 frames a second. */
const COMPATIBILITY_FRAME_MS = 65;

/** Builds the world inside `host` and starts the animation loop. */
export function createWorld(
  host: HTMLElement,
  initial: WorldState,
  events: WorldEvents,
): World {
  let state = initial;
  const scene = new T.Scene();
  const view = createRenderer(host);
  const {
    camera,
    controls,
    reset,
    dispose: disposeCamera,
  } = createCamera(host, view);
  const lighting = createLighting(scene, host, view);
  const landscape = createLandscape(scene);
  const ambience = createAmbience(scene);
  const player = createPlayer(scene, initial.spawn);
  const objects = createStoryObjects(scene);
  const labels = createLabels(host, (id) => visit(id));

  // --- Playing ---
  /** Walks to a story object along a path that ends next to it. */
  function visit(id: string) {
    if (state.paused || state.mode !== "play" || state.collected.includes(id))
      return;
    const target = state.entities.find((e) => e.id === id);
    if (!target) return;
    const path = findPath(player.position(), target, true);
    if (path.length) player.walk(path, { id, at: target });
    else events.onMessage("Choose a clear spot near this object.");
  }

  function clickToWalk(hit: Hit) {
    if (hit.interact) return visit(hit.interact);
    if (!hit.ground || !walkable(hit.ground, true)) return;
    const path = findPath(player.position(), hit.ground, true);
    if (path.length) player.walk(path);
  }

  /** The interact key reaches the nearest story object within range. */
  function interactNearby() {
    if (state.paused || state.mode !== "play") return;
    const here = player.position();
    const nearby = state.entities.find(
      (e) =>
        e.behavior !== "scenery" &&
        Math.hypot(e.x - here.x, e.z - here.z) < 1.5,
    );
    if (nearby) events.onInteract(nearby.id, here);
  }

  // --- Creating ---
  function clickToCreate(hit: Hit) {
    if (!state.placing) return events.onSelect(hit.decoration);
    if (hit.ground && walkable(hit.ground)) {
      // One decimal place is plenty, and keeps exported story files tidy
      const round = (n: number) => Math.round(n * 10) / 10;
      events.onPlace({ x: round(hit.ground.x), z: round(hit.ground.z) });
    } else events.onMessage("Choose an open spot on the main island.");
  }

  const input = createInput(host, camera, scene, {
    onClick(hit) {
      if (state.paused) return;
      if (state.mode === "create") clickToCreate(hit);
      else clickToWalk(hit);
    },
    onHover(ground) {
      if (state.mode === "create" && state.placing)
        objects.movePreview(ground && walkable(ground) ? ground : null);
    },
    onInteractKey: interactNearby,
    ignoreKeys: () => state.paused || state.mode !== "play",
  });

  // --- Animation loop ---
  let frame = 0;
  let last = 0;
  let lastDrawn = 0;
  let t = 0;
  let night = initial.night;
  let disposed = false;

  function tick(time: number) {
    if (disposed) return;
    frame = requestAnimationFrame(tick);
    if (document.hidden) return;
    if (view.compatibility && time - lastDrawn < COMPATIBILITY_FRAME_MS) return;
    lastDrawn = time;
    // Seconds since the last frame, capped so a long pause does not make everything jump
    const dt = Math.min((time - last) / 1000 || 0, 0.2);
    last = time;
    t += dt;

    night = T.MathUtils.damp(night, state.night, 2, dt);
    lighting.setNight(night);
    ambience.setNight(night);

    const animate = !state.reducedMotion;
    const canMove = state.mode === "play" && !state.paused;
    const reached = player.step(
      dt,
      t,
      canMove ? input.keys : new Set(),
      animate,
    );
    if (reached && canMove) events.onInteract(reached, player.position());
    if (animate) {
      landscape.animate(t);
      ambience.animate(t, dt);
    }

    labels.place(camera, state.entities, {
      visible: state.showLabels && state.mode === "play",
      enabled: !state.paused,
      collected: state.collected,
    });
    controls.update();
    view.renderer.render(scene, camera);
  }

  // --- Updates from the app ---
  function update(next: WorldState) {
    const newRun = next.run !== state.run;
    state = next;
    if (state.paused || state.mode === "create") {
      player.stop();
      input.keys.clear();
    }
    if (newRun || state.mode === "create") player.placeAt(state.spawn);

    if (objects.sync(state.entities)) labels.rebuild(state.entities);
    objects.setVisibility(state.mode === "create", state.collected);
    const creating = state.mode === "create";
    objects.select(
      creating
        ? state.entities.find((e) => e.id === state.selected)
        : undefined,
    );
    objects.preview(creating ? state.placing : null);
    view.renderer.domElement.style.cursor =
      creating && state.placing ? "crosshair" : "grab";
  }

  const contextLost = (event: Event) => {
    event.preventDefault();
    events.onError(
      "The 3D view was interrupted by the browser. Reload to return to your island; your story is saved.",
    );
  };
  view.renderer.domElement.addEventListener("webglcontextlost", contextLost);

  update(initial);
  frame = requestAnimationFrame(tick);

  return {
    update,
    resetCamera: reset,
    visit,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      input.dispose();
      disposeCamera();
      labels.dispose();
      objects.dispose();
      view.renderer.domElement.removeEventListener(
        "webglcontextlost",
        contextLost,
      );
      disposeTree(scene);
      view.gpu?.dispose();
      view.renderer.domElement.remove();
    },
  };
}
