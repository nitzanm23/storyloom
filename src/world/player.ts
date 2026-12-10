/**
 * StoryLoom: the player.
 *
 * The walking character and how it moves: along a planned path after a click, or directly with the
 * WASD and arrow keys. Walking toward a story object remembers it as the goal, and arriving close
 * enough reports it so the story can respond. A ring on the ground marks where the walk is going.
 */

import * as T from "three";
import { distance, walkable } from "../island/layout";
import type { Point } from "../story/model";
import { mesh, playerModel } from "./models";

/** Height of the player's feet above the ground plane. */
const GROUND = 0.04;
const WALK_SPEED = 2.8;
const KEY_SPEED = 2.6;
/** How close the player gets before reaching the object it walked to. */
const ARRIVE_RANGE = 1.1;

const KEY_DIRECTIONS: Record<string, [number, number]> = {
  w: [0, -1],
  arrowup: [0, -1],
  s: [0, 1],
  arrowdown: [0, 1],
  a: [-1, 0],
  arrowleft: [-1, 0],
  d: [1, 0],
  arrowright: [1, 0],
};

/** Whether a key moves the player. */
export const isMoveKey = (key: string) => key in KEY_DIRECTIONS;

export interface Player {
  /** Where the player stands. */
  position(): Point;
  /** Puts the player at a spot and cancels any walk. */
  placeAt(p: Point): void;
  /** Starts walking along `path`. With a `goal` object id, arriving near it is reported. */
  walk(path: Point[], goal?: { id: string; at: Point }): void;
  /** Stops walking and hides the destination ring. */
  stop(): void;
  /**
   * Advances one frame: moves by the held keys or along the path, swings the arms and legs, and
   * returns the id of the goal object if the player just arrived at it.
   */
  step(
    dt: number,
    t: number,
    keys: Set<string>,
    animate: boolean,
  ): string | null;
}

/** Adds the player and the destination ring to the scene at the starting point. */
export function createPlayer(scene: T.Scene, spawn: Point): Player {
  const body = playerModel();
  scene.add(body.group);
  const pos = body.group.position;

  const marker = mesh(
    new T.RingGeometry(0.18, 0.23, 24),
    new T.MeshBasicMaterial({
      color: "#fcf4bc",
      transparent: true,
      opacity: 0.8,
      side: T.DoubleSide,
    }),
    scene,
  );
  marker.rotation.x = -Math.PI / 2;
  marker.visible = false;

  let route: Point[] = [];
  let goal: { id: string; at: Point } | null = null;
  const move = new T.Vector3();

  function stop() {
    route = [];
    goal = null;
    marker.visible = false;
  }

  function placeAt(p: Point) {
    stop();
    pos.set(p.x, GROUND, p.z);
  }

  /** Moves by the held keys. The player stops at the island's edge and at obstacles. */
  function stepByKeys(dt: number, keys: Set<string>): boolean {
    move.set(0, 0, 0);
    for (const key of keys) {
      const direction = KEY_DIRECTIONS[key];
      if (direction) move.add(new T.Vector3(direction[0], 0, direction[1]));
    }
    if (!move.lengthSq()) return false;
    move.normalize().multiplyScalar(dt * KEY_SPEED);
    const next = { x: pos.x + move.x, z: pos.z + move.z };
    if (!walkable(next, true)) return false;
    pos.x = next.x;
    pos.z = next.z;
    return true;
  }

  /** Moves along the planned path, possibly past several points in one frame. */
  function stepByRoute(dt: number): boolean {
    let remaining = dt * WALK_SPEED;
    let moved = false;
    while (route.length && remaining > 0) {
      const target = route[0]!;
      const dx = target.x - pos.x;
      const dz = target.z - pos.z;
      const length = Math.hypot(dx, dz);
      if (length < 0.015) {
        route.shift();
        continue;
      }
      const amount = Math.min(remaining, length);
      move.set(dx / length, 0, dz / length).multiplyScalar(amount);
      pos.add(move);
      remaining -= amount;
      moved = true;
      if (amount >= length) route.shift();
    }
    return moved;
  }

  /** Turns the player smoothly toward the direction it is moving. */
  function face(dt: number) {
    const angle = Math.atan2(move.x, move.z);
    const turn = angle - body.group.rotation.y;
    body.group.rotation.y +=
      Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(dt * 12, 1);
  }

  function swing(t: number, moving: boolean) {
    const stride = moving ? Math.sin(t * 13) * 0.65 : 0;
    body.legs[0]!.rotation.x = stride;
    body.legs[1]!.rotation.x = -stride;
    body.arms[0]!.rotation.x = -stride * 0.7;
    body.arms[1]!.rotation.x = stride * 0.7;
    // A small bounce while walking, a slower breath while standing
    pos.y =
      GROUND +
      (moving ? Math.abs(Math.sin(t * 13)) * 0.04 : Math.sin(t * 2) * 0.012);
  }

  placeAt(spawn);

  return {
    position: () => ({ x: pos.x, z: pos.z }),
    placeAt,
    stop,
    walk(path, target) {
      route = path;
      goal = target ?? null;
      const end = target?.at ?? path.at(-1);
      marker.visible = !!end;
      if (end) marker.position.set(end.x, 0.07, end.z);
    },
    step(dt, t, keys, animate) {
      let moving = false;
      if (keys.size) {
        // Keys take over from a clicked walk
        if (route.length || goal) stop();
        moving = stepByKeys(dt, keys);
      } else if (route.length) moving = stepByRoute(dt);
      if (moving) face(dt);
      if (animate) swing(t, moving);
      if (!route.length && !goal) marker.visible = false;

      if (goal && distance(pos, goal.at) < ARRIVE_RANGE) {
        const reached = goal.id;
        stop();
        return reached;
      }
      return null;
    },
  };
}
