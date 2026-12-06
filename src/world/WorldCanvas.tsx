/**
 * Storyloom: 3D world component.
 *
 * The bridge between React and the world engine. It creates the engine once when it mounts, sends it
 * every new state, forwards its events, and disposes of it when it unmounts. This module and Three.js
 * load lazily (see app/Studio.tsx), so the page appears before the 3D code has downloaded.
 */

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import {
  createWorld,
  type World,
  type WorldEvents,
  type WorldState,
} from "./engine";

/** What the rest of the app can ask the world to do directly. */
export interface WorldHandle {
  resetCamera(): void;
  visit(id: string): void;
}

interface Props {
  state: WorldState;
  events: WorldEvents;
  /** Runs once the world has drawn and is ready to play. */
  onReady(): void;
  ref?: Ref<WorldHandle>;
}

export default function WorldCanvas({ state, events, onReady, ref }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const world = useRef<World | null>(null);
  // The latest callbacks, read by the engine without recreating it on every render
  const latest = useRef({ events, onReady });
  const initial = useRef(state);

  useEffect(() => {
    latest.current = { events, onReady };
  });

  useImperativeHandle(
    ref,
    () => ({
      resetCamera: () => world.current?.resetCamera(),
      visit: (id) => world.current?.visit(id),
    }),
    [],
  );

  useEffect(() => {
    if (!host.current) return;
    const forward: WorldEvents = {
      onInteract: (...args) => latest.current.events.onInteract(...args),
      onPlace: (p) => latest.current.events.onPlace(p),
      onSelect: (id) => latest.current.events.onSelect(id),
      onMessage: (text) => latest.current.events.onMessage(text),
      onError: (message) => latest.current.events.onError(message),
    };
    try {
      world.current = createWorld(host.current, initial.current, forward);
      latest.current.onReady();
    } catch {
      forward.onError(
        "The island could not be drawn. Reload to try again; your saved story is safe.",
      );
    }
    return () => {
      world.current?.dispose();
      world.current = null;
    };
  }, []);

  useEffect(() => {
    world.current?.update(state);
  }, [state]);

  return <div className="world-canvas" ref={host} />;
}
