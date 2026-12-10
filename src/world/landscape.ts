/**
 * StoryLoom: landscape.
 *
 * The fixed island every story shares: the floating main island and its rocks, the islet and the
 * bridge to it, the paths, the pond with its ripples, the stream and waterfall, trees, flowers,
 * stones, and lanterns. Positions come from island/layout.ts, the same numbers the path finder
 * uses.
 */

import * as T from "three";
import { ISLET, LANTERNS, TREES, walkable } from "../island/layout";
import {
  box,
  broadTree,
  flowers,
  lantern,
  mat,
  mesh,
  stone,
  tree,
} from "./models";

export interface Landscape {
  /** Moves the water and sways the trees. `t` is seconds since the world started. */
  animate(t: number): void;
}

/** Builds the whole landscape into the scene. */
export function createLandscape(scene: T.Scene): Landscape {
  buildIsland(scene);
  buildIslet(scene);
  buildPaths(scene);
  buildBridge(scene);
  const water = buildWater(scene);
  const trees = buildTrees(scene);
  buildGroundCover(scene);
  buildLanterns(scene);

  return {
    animate(t) {
      trees.forEach((g, i) => (g.rotation.z = Math.sin(t * 0.8 + i) * 0.015));
      water.animate(t);
    },
  };
}

// --- Islands ---
const side = mat("#958779");
const grass = mat("#9fb98a");

function buildIsland(scene: T.Scene) {
  const terrain = new T.Group();
  scene.add(terrain);
  // The grassy top, its rim, and the rocky underside tapering to a point
  mesh(
    new T.CylinderGeometry(7, 6.5, 0.65, 48, 1, true),
    [side, grass, side],
    terrain,
    0,
    -0.35,
  );
  const top = mesh(new T.RingGeometry(0, 7, 48, 12), grass, terrain, 0, -0.025);
  top.rotation.x = -Math.PI / 2;
  const base = mesh(
    new T.CylinderGeometry(6.5, 1.5, 3.7, 11, 3),
    mat("#8b817b"),
    terrain,
    0,
    -2.5,
  );
  base.rotation.y = 0.15;
  mesh(
    new T.CylinderGeometry(6.7, 5.9, 0.55, 17),
    mat("#79956d"),
    terrain,
    0,
    -0.68,
  );

  // Rocks around the edge
  for (let i = 0; i < 20; i++) {
    const angle = i * 2.4;
    const radius = 5.9 + (i % 3) * 0.25;
    const rock = mesh(
      new T.DodecahedronGeometry(0.55 + (i % 4) * 0.1),
      mat(i % 2 ? "#a69b8e" : "#798b7b"),
      terrain,
      Math.sin(angle) * radius,
      -0.65 - (i % 3) * 0.2,
      Math.cos(angle) * radius,
    );
    rock.scale.y = 1.4;
  }
}

function buildIslet(scene: T.Scene) {
  const islet = new T.Group();
  islet.position.set(ISLET.x, 0, ISLET.z);
  scene.add(islet);
  mesh(
    new T.CylinderGeometry(2.2, 1.9, 0.5, 32),
    [side, grass, side],
    islet,
    0,
    -0.3,
  );
  mesh(
    new T.CylinderGeometry(1.95, 0.5, 2.5, 7),
    mat("#9b9186"),
    islet,
    0,
    -1.7,
  );
}

function buildBridge(scene: T.Scene) {
  const bridge = new T.Group();
  bridge.position.set(5.3, -0.03, -2.75);
  bridge.rotation.y = 0.32;
  scene.add(bridge);
  for (let i = 0; i < 13; i++) {
    box(bridge, 0.25, 0.12, 0.9, "#bba584", i * 0.25, 0.03);
    for (const s of [-1, 1]) {
      if (i % 3 === 0)
        box(bridge, 0.075, 0.6, 0.075, "#968b73", i * 0.25, 0.29, s * 0.5);
      box(bridge, 0.28, 0.05, 0.05, "#c4b79b", i * 0.25, 0.6, s * 0.5);
    }
  }
}

// --- Paths ---
/** A flat strip that follows a smooth curve through `points`, used for paths and the stream. */
function ribbon(
  scene: T.Scene,
  points: [number, number][],
  width: number,
  color: string,
  y = 0.02,
) {
  const curve = new T.CatmullRomCurve3(
    points.map(([x, z]) => new T.Vector3(x, 0, z)),
  );
  const samples = curve.getPoints(70);
  const vertices: number[] = [];
  const indices: number[] = [];
  samples.forEach((p, i) => {
    const tangent = curve.getTangent(i / (samples.length - 1));
    // Sideways from the curve, half the width each way
    const normal = new T.Vector3(-tangent.z, 0, tangent.x)
      .normalize()
      .multiplyScalar(width / 2);
    vertices.push(
      p.x + normal.x,
      y,
      p.z + normal.z,
      p.x - normal.x,
      y,
      p.z - normal.z,
    );
    if (i < samples.length - 1) {
      const k = i * 2;
      indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  });
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const material = mat(color);
  material.side = T.DoubleSide;
  const strip = mesh(geometry, material, scene);
  strip.castShadow = false;
  return strip;
}

function buildPaths(scene: T.Scene) {
  ribbon(
    scene,
    [
      [-0.6, 5.8],
      [-0.15, 3],
      [-0.2, 1],
      [-0.5, -0.5],
      [-2.4, -1.2],
    ],
    0.95,
    "#d1c5a0",
  );
  ribbon(
    scene,
    [
      [-0.2, 0.8],
      [1.8, -0.1],
      [3.4, -2.3],
      [5.4, -2.7],
    ],
    0.8,
    "#c7bd99",
  );
}

// --- Water ---
function buildWater(scene: T.Scene) {
  const pond = mesh(
    new T.CircleGeometry(1.42, 48),
    new T.MeshStandardMaterial({
      color: "#79c6c3",
      roughness: 0.22,
      metalness: 0.2,
    }),
    scene,
    2,
    0.035,
    -1.6,
  );
  pond.rotation.x = -Math.PI / 2;
  pond.scale.set(1.1, 0.82, 1);
  const edge = mesh(
    new T.TorusGeometry(1.4, 0.14, 5, 48),
    mat("#b9bc97"),
    scene,
    2,
    0.01,
    -1.6,
  );
  edge.rotation.x = -Math.PI / 2;
  edge.scale.set(1.1, 0.82, 1);

  const stream = ribbon(
    scene,
    [
      [3.2, -1.4],
      [4.4, -0.6],
      [6.55, 0.05],
    ],
    0.64,
    "#83d2cd",
    0.045,
  );
  (stream.material as T.MeshStandardMaterial).roughness = 0.2;

  // The waterfall pouring off the island's edge, with drops falling through it
  const falling = new T.Group();
  falling.position.set(6.55, -1.7, 0.05);
  scene.add(falling);
  const waterfall = mesh(
    new T.CylinderGeometry(0.32, 0.23, 3.5, 7, 1, true),
    new T.MeshStandardMaterial({
      color: "#b0e6df",
      transparent: true,
      opacity: 0.7,
      roughness: 0.15,
      side: T.DoubleSide,
    }),
    falling,
  );
  waterfall.scale.z = 0.6;
  const drops = Array.from({ length: 22 }, (_, i) =>
    mesh(
      new T.SphereGeometry(0.035 + (i % 3) * 0.025, 5, 4),
      new T.MeshBasicMaterial({
        color: "#e6fff6",
        transparent: true,
        opacity: 0.7,
      }),
      falling,
      Math.sin(i * 7) * 0.35,
      (i / 22) * 3.5 - 1.7,
      Math.cos(i * 3) * 0.25,
    ),
  );

  // Three rings that spread across the pond and fade
  const ripples = Array.from({ length: 3 }, () => {
    const ring = mesh(
      new T.RingGeometry(0.35, 0.365, 48),
      new T.MeshBasicMaterial({
        color: "#d6fff3",
        transparent: true,
        opacity: 0.5,
        side: T.DoubleSide,
      }),
      scene,
      2,
      0.049,
      -1.6,
    );
    ring.rotation.x = -Math.PI / 2;
    return ring;
  });

  return {
    animate(t: number) {
      ripples.forEach((ring, i) => {
        const size = ((t * 0.28 + i * 0.33) % 1) * 2 + 0.1;
        ring.scale.setScalar(size);
        (ring.material as T.MeshBasicMaterial).opacity = (2.1 - size) * 0.18;
      });
      drops.forEach((drop, i) => {
        drop.position.y = 1.7 - ((t * 1.6 + (i / 22) * 3.5) % 3.5);
      });
    },
  };
}

// --- Plants and lanterns ---
function buildTrees(scene: T.Scene): T.Group[] {
  return TREES.map(([x, z, scale], i) => {
    const group =
      i % 3 ? tree(i % 2 ? "#648a70" : "#7eab7b", 2.5) : broadTree();
    group.position.set(x, 0, z);
    group.scale.setScalar(scale);
    scene.add(group);
    return group;
  });
}

/** Flowers and stones spread in a spiral, skipping the pond, the trees, and the main path. */
function buildGroundCover(scene: T.Scene) {
  for (let i = 0; i < 24; i++) {
    const angle = i * 2.399;
    const radius = 2.7 + (i % 7) * 0.46;
    const p = { x: Math.sin(angle) * radius, z: Math.cos(angle) * radius };
    if (!walkable(p) || Math.abs(p.x) < 0.7) continue;
    const plant = i % 4 ? flowers() : stone();
    plant.position.set(p.x, 0, p.z);
    plant.scale.setScalar(i % 4 ? 0.45 : 0.65);
    plant.rotation.y = i;
    scene.add(plant);
  }
}

function buildLanterns(scene: T.Scene) {
  for (const [x, z] of LANTERNS) {
    const light = lantern();
    light.position.set(x, 0, z);
    light.scale.setScalar(0.6);
    scene.add(light);
  }
}
