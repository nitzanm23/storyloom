/**
 * StoryLoom: island layout.
 *
 * The fixed landscape every story is told on, as plain numbers: the main island, the small islet
 * and the bridge between them, the pond and trees the player walks around, and the path finder that
 * plans a walk around them. The 3D world draws this layout. The story checks use it to keep objects
 * on solid ground. Nothing here depends on Three.js.
 */

import type { Point } from "../story/model";

// --- Landscape ---
/** Radius of the main island's walkable ground, centered on 0, 0. */
export const ISLAND_RADIUS = 6.55;
/** The small islet across the bridge, where the demo's promise gate stands. */
export const ISLET = { x: 9, z: -4, radius: 1.85 };
/** The bridge from the main island to the islet: a start point and a direction. */
const BRIDGE = { x: 4.9, z: -2.6, dx: 3.4, dz: -1.1, halfWidth: 0.55 };
/** The bounds every stored position must fall within. */
export const BOUNDS = { minX: -7, maxX: 11, minZ: -7, maxZ: 7 };

/** The pond, then the trunks of the trees the player cannot walk through. */
export const OBSTACLES = [
  { x: 2, z: -1.6, r: 1.55 },
  { x: -5, z: -0.7, r: 0.48 },
  { x: -4.8, z: -3.4, r: 0.5 },
  { x: 0.5, z: -4.8, r: 0.45 },
  { x: 4.5, z: -1.6, r: 0.4 },
  { x: 1.8, z: 4.8, r: 0.4 },
];

/**
 * Trees drawn on the landscape: x, z, and scale. The first six near the path are also obstacles.
 */
export const TREES = [
  [-5, -0.7, 1.1],
  [-4.8, -3.4, 1.05],
  [-2.8, -4.9, 0.85],
  [0.5, -4.8, 0.9],
  [3.2, -4.5, 0.95],
  [4.5, -1.6, 0.9],
  [1.8, 4.8, 0.85],
  [-4.7, 3.6, 0.9],
  [-5.8, 1.6, 0.7],
  [-2.9, 4.8, 0.65],
  [4.5, 3.1, 0.7],
  [7.9, -4.5, 0.7],
  [10, -4.8, 0.8],
] as const;

/** Lanterns along the paths: x, z. */
export const LANTERNS = [
  [-0.8, 3.3],
  [0.6, 0.4],
  [4.2, -2.7],
  [8.3, -3.1],
  [-2.1, -1.2],
] as const;

// --- Distances ---
/** How close the player must be for an object to respond. */
export const INTERACT_RANGE = 1.65;

/** Straight-line distance between two points on the island floor. */
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.z - b.z);

// --- Walkable ground ---
/**
 * Whether a point is open ground: on the main island (or, with `bridge`, also on the bridge and the
 * islet) and clear of every obstacle. New objects can only be placed on the main island. The player
 * and stored stories may also use the bridge and the islet.
 */
export function walkable(p: Point, bridge = false): boolean {
  const onMain = Math.hypot(p.x, p.z) < ISLAND_RADIUS;
  const onIslet = distance(p, ISLET) < ISLET.radius;
  if (!onMain && !(bridge && (onIslet || onBridge(p)))) return false;
  return !OBSTACLES.some((o) => distance(p, o) < o.r + 0.15);
}

/** Whether a point lies on the bridge deck: near the line from its start to the islet. */
function onBridge(p: Point): boolean {
  const { x, z, dx, dz, halfWidth } = BRIDGE;
  const along = ((p.x - x) * dx + (p.z - z) * dz) / (dx ** 2 + dz ** 2);
  const t = Math.max(0, Math.min(1, along));
  return distance(p, { x: x + t * dx, z: z + t * dz }) < halfWidth;
}

// --- Path finding ---
const STEP = 0.35;
const MAX_ITERATIONS = 5500;
const DIRECTIONS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
] as const;

/**
 * A walk from `start` to `goal` around every obstacle, as a list of points to pass through, ending
 * at `goal`. Uses A* on a grid of 0.35-unit cells. A diagonal step is allowed only when both
 * straight steps beside it are open, so a walk never cuts a corner of the pond. Returns [] when the
 * goal is not walkable or cannot be reached.
 */
export function findPath(start: Point, goal: Point, bridge = false): Point[] {
  if (!walkable(goal, bridge)) return [];
  const key = (p: Point) =>
    `${Math.round(p.x / STEP)},${Math.round(p.z / STEP)}`;
  const snap = (p: Point) => ({
    x: Math.round(p.x / STEP) * STEP,
    z: Math.round(p.z / STEP) * STEP,
  });
  const source = snap(start);
  const target = snap(goal);
  // g: the distance walked so far; f: g plus the straight-line distance still to go
  const open = [{ p: source, g: 0, f: distance(source, target) }];
  const best = new Map([[key(source), 0]]);
  const parent = new Map<string, Point>();

  for (let i = 0; open.length && i < MAX_ITERATIONS; i++) {
    open.sort((a, b) => a.f - b.f);
    const current = open.shift()!;
    if (distance(current.p, target) < STEP * 0.8)
      return traceBack(current.p, source, parent, key, goal);

    for (const [dx, dz] of DIRECTIONS) {
      const p = { x: current.p.x + dx * STEP, z: current.p.z + dz * STEP };
      if (!walkable(p, bridge)) continue;
      const cutsCorner =
        dx &&
        dz &&
        (!walkable({ x: p.x, z: current.p.z }, bridge) ||
          !walkable({ x: current.p.x, z: p.z }, bridge));
      if (cutsCorner) continue;
      const g = current.g + Math.hypot(dx, dz) * STEP;
      const k = key(p);
      if (g >= (best.get(k) ?? Infinity)) continue;
      best.set(k, g);
      parent.set(k, current.p);
      open.push({ p, g, f: g + distance(p, target) });
    }
  }
  return [];
}

/**
 * Follows the parent links back from the reached cell to the start, then ends at the exact goal.
 */
function traceBack(
  reached: Point,
  source: Point,
  parent: Map<string, Point>,
  key: (p: Point) => string,
  goal: Point,
): Point[] {
  const path = [goal];
  let p = reached;
  while (key(p) !== key(source)) {
    path.unshift(p);
    const previous = parent.get(key(p));
    if (!previous) return [];
    p = previous;
  }
  return path;
}
