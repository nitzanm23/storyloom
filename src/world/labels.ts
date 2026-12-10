/**
 * StoryLoom: object labels.
 *
 * A name tag floating over each story object the player can visit. The tags are real HTML buttons
 * placed over the 3D view every frame, so they stay sharp, can be reached with the keyboard, and
 * are read by screen readers. Clicking a tag walks the player to that object.
 */

import * as T from "three";
import type { Entity } from "../story/model";

export interface Labels {
  /** Recreates the tags for the objects the player can visit. */
  rebuild(entities: Entity[]): void;
  /** Moves every tag over its object and hides the ones that should not show. */
  place(camera: T.Camera, entities: Entity[], options: LabelOptions): void;
  dispose(): void;
}

export interface LabelOptions {
  /** Tags are hidden in Create mode and on the welcome screen. */
  visible: boolean;
  /** Tags cannot be clicked while a conversation or dialog is open. */
  enabled: boolean;
  collected: string[];
}

/**
 * Creates the label layer inside `host`. `onVisit` runs with an object's id when its tag is
 * clicked.
 */
export function createLabels(
  host: HTMLElement,
  onVisit: (id: string) => void,
): Labels {
  let tags: { id: string; element: HTMLButtonElement }[] = [];
  const projected = new T.Vector3();

  function rebuild(entities: Entity[]) {
    tags.forEach((tag) => tag.element.remove());
    tags = entities
      .filter((e) => e.behavior !== "scenery")
      .map((e) => {
        const element = document.createElement("button");
        element.type = "button";
        element.className = "world-label";
        element.textContent = e.name;
        element.setAttribute("aria-label", `Walk to ${e.name}`);
        // A click on a tag should not also count as a click on the ground behind it
        element.addEventListener("pointerdown", (event) =>
          event.stopPropagation(),
        );
        element.addEventListener("pointerup", (event) =>
          event.stopPropagation(),
        );
        element.addEventListener("click", () => onVisit(e.id));
        host.appendChild(element);
        return { id: e.id, element };
      });
  }

  return {
    rebuild,
    place(camera, entities, { visible, enabled, collected }) {
      const { width, height } = host.getBoundingClientRect();
      for (const tag of tags) {
        const e = entities.find((o) => o.id === tag.id);
        if (!e) continue;
        projected.set(e.x, 1.5 * e.scale, e.z).project(camera);
        tag.element.style.left = `${((projected.x + 1) / 2) * width}px`;
        tag.element.style.top = `${((-projected.y + 1) / 2) * height}px`;
        tag.element.disabled = !enabled;
        // projected.z > 1 means the object is behind the camera
        tag.element.hidden =
          !visible || collected.includes(e.id) || projected.z > 1;
      }
    },
    dispose() {
      tags.forEach((tag) => tag.element.remove());
      tags = [];
    },
  };
}
