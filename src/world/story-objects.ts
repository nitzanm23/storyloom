/**
 * StoryLoom: story objects in the world.
 *
 * Draws the objects a story places on the island, rebuilding them only when an object is added,
 * removed, moved, resized, or renamed. In Create mode it also shows a ring under the selected object
 * and a see-through preview of the object about to be placed.
 */

import * as T from "three";
import type { Entity, EntityKind } from "../story/model";
import { makeDecoration, mesh } from "./models";

export interface StoryObjects {
  /** Redraws the objects if anything that affects how they look has changed. */
  sync(entities: Entity[]): boolean;
  /** Hides collected items while playing; in Create mode everything stays visible. */
  setVisibility(creating: boolean, collected: string[]): void;
  /** Shows the selection ring under `entity`, or hides it. */
  select(entity: Entity | undefined): void;
  /** Shows a preview of `kind` (a lantern stands in for the starting point), or hides it. */
  preview(kind: EntityKind | "spawn" | null): void;
  /** Moves the placement preview to a spot, or hides it when the spot is not open ground. */
  movePreview(p: { x: number; z: number } | null): void;
  /** Frees the GPU memory of every object. */
  dispose(): void;
}

/** Frees the geometry and materials of every mesh under `object`. */
export function disposeTree(object: T.Object3D): void {
  object.traverse((o) => {
    if (o instanceof T.Mesh || o instanceof T.Points) {
      o.geometry.dispose();
      const materials = Array.isArray(o.material) ? o.material : [o.material];
      materials.forEach((m) => m.dispose());
    }
  });
}

/** Adds the object layer, the selection ring, and the placement preview to the scene. */
export function createStoryObjects(scene: T.Scene): StoryObjects {
  const group = new T.Group();
  const ghost = new T.Group();
  scene.add(group, ghost);

  const ring = mesh(
    new T.RingGeometry(0.6, 0.63, 40),
    new T.MeshBasicMaterial({ color: "#ffe5a4", side: T.DoubleSide }),
    scene,
    0,
    0.065,
  );
  ring.rotation.x = -Math.PI / 2;
  ring.visible = false;

  let signature = "";
  let ghostKind: string | null = null;

  function clear(target: T.Group) {
    for (const child of [...target.children]) {
      disposeTree(child);
      target.remove(child);
    }
  }

  return {
    sync(entities) {
      // Only the fields that change how objects look or respond to clicks
      const next = JSON.stringify(
        entities.map(({ id, kind, name, behavior, x, z, rotation, scale }) => [
          id,
          kind,
          name,
          behavior,
          x,
          z,
          rotation,
          scale,
        ]),
      );
      if (next === signature) return false;
      signature = next;
      clear(group);
      for (const e of entities) {
        const model = makeDecoration(e.kind);
        model.userData.entityId = e.id;
        model.position.set(e.x, 0, e.z);
        model.rotation.y = (e.rotation * Math.PI) / 180;
        model.scale.setScalar(e.scale);
        // Every mesh knows its object, so a click on any part of the model finds it
        model.traverse((o) => {
          o.userData.decoration = e.id;
          if (e.behavior !== "scenery") o.userData.interact = e.id;
        });
        group.add(model);
      }
      return true;
    },
    setVisibility(creating, collected) {
      for (const model of group.children)
        model.visible =
          creating || !collected.includes(model.userData.entityId);
    },
    select(entity) {
      ring.visible = !!entity;
      if (entity) {
        ring.position.set(entity.x, 0.065, entity.z);
        ring.scale.setScalar(entity.scale);
      }
    },
    preview(kind) {
      if (kind === ghostKind) return;
      ghostKind = kind;
      clear(ghost);
      if (!kind) return;
      const model = makeDecoration(kind === "spawn" ? "lantern" : kind);
      model.traverse((o) => {
        if (o instanceof T.Mesh) {
          const material = o.material as T.MeshStandardMaterial;
          material.transparent = true;
          material.opacity = 0.45;
          o.castShadow = false;
        }
      });
      ghost.add(model);
      ghost.visible = false;
    },
    movePreview(p) {
      ghost.visible = !!p && !!ghostKind;
      if (p) ghost.position.set(p.x, 0, p.z);
    },
    dispose() {
      clear(group);
      clear(ghost);
    },
  };
}
