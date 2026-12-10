/**
 * StoryLoom: pointer and keyboard input.
 *
 * Turns clicks on the 3D view into ground positions and story objects, and keeps track of the
 * movement keys being held. A press that moves more than a few pixels is a drag to look around, not
 * a click, so orbiting the camera never makes the player walk.
 */

import * as T from "three";
import type { Point } from "../story/model";
import { isMoveKey } from "./player";

/** What a click landed on: a spot on the ground plane, and the story object under it, if any. */
export interface Hit {
  ground: Point | null;
  /** The object a player can visit (any behavior but scenery). */
  interact: string | null;
  /** Any story object, scenery included, for selection in Create mode. */
  decoration: string | null;
}

export interface InputHandlers {
  /** A click (not a drag) on the view. */
  onClick(hit: Hit): void;
  /** The pointer moved over the view without a button held. */
  onHover(ground: Point | null): void;
  /** The interact key (E) was pressed. */
  onInteractKey(): void;
  /** Whether keyboard movement is ignored right now, such as while a dialog is open. */
  ignoreKeys(): boolean;
}

export interface Input {
  /** The movement keys held right now, lowercased. */
  keys: Set<string>;
  dispose(): void;
}

const DRAG_THRESHOLD = 6;

/** Listens on `host` for pointer input and on the window for keys. */
export function createInput(
  host: HTMLElement,
  camera: T.Camera,
  scene: T.Scene,
  handlers: InputHandlers,
): Input {
  const keys = new Set<string>();
  const raycaster = new T.Raycaster();
  const pointer = new T.Vector2();
  const floor = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const point = new T.Vector3();
  let down = { x: 0, y: 0 };

  /**
   * Casts a ray from the camera through the pointer and returns where it meets the ground plane.
   */
  function aim(event: PointerEvent): Point | null {
    const r = host.getBoundingClientRect();
    pointer.set(
      ((event.clientX - r.left) / r.width) * 2 - 1,
      -((event.clientY - r.top) / r.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    return raycaster.ray.intersectPlane(floor, point)
      ? { x: point.x, z: point.z }
      : null;
  }

  const pointerDown = (event: PointerEvent) => {
    down = { x: event.clientX, y: event.clientY };
  };

  const pointerUp = (event: PointerEvent) => {
    if (
      Math.hypot(event.clientX - down.x, event.clientY - down.y) >
      DRAG_THRESHOLD
    )
      return;
    const ground = aim(event);
    const hit = raycaster
      .intersectObjects(scene.children, true)
      .find((h) => h.object.userData.interact || h.object.userData.decoration);
    handlers.onClick({
      ground,
      interact: hit?.object.userData.interact ?? null,
      decoration: hit?.object.userData.decoration ?? null,
    });
  };

  const pointerMove = (event: PointerEvent) => {
    if (!event.buttons) handlers.onHover(aim(event));
  };

  const keydown = (event: KeyboardEvent) => {
    if (handlers.ignoreKeys() || event.ctrlKey || event.metaKey || event.altKey)
      return;
    // Typing in a field or using a dialog must never move the player
    const target = event.target as HTMLElement;
    if (target.closest("input, textarea, select, dialog, [contenteditable]"))
      return;
    const key = event.key.toLowerCase();
    if (isMoveKey(key)) {
      event.preventDefault();
      keys.add(key);
    } else if (key === "e" && !event.repeat) handlers.onInteractKey();
  };
  const keyup = (event: KeyboardEvent) => keys.delete(event.key.toLowerCase());
  const release = () => keys.clear();

  host.addEventListener("pointerdown", pointerDown);
  host.addEventListener("pointerup", pointerUp);
  host.addEventListener("pointermove", pointerMove);
  window.addEventListener("keydown", keydown);
  window.addEventListener("keyup", keyup);
  window.addEventListener("blur", release);
  document.addEventListener("visibilitychange", release);

  return {
    keys,
    dispose() {
      host.removeEventListener("pointerdown", pointerDown);
      host.removeEventListener("pointerup", pointerUp);
      host.removeEventListener("pointermove", pointerMove);
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("keyup", keyup);
      window.removeEventListener("blur", release);
      document.removeEventListener("visibilitychange", release);
    },
  };
}
