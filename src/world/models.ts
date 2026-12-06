/**
 * StoryLoom: 3D models.
 *
 * Every low-poly model in the world, built from Three.js primitives (cylinders, cones, spheres,
 * boxes) with flat-shaded materials. No model files are loaded, so the world draws instantly and the
 * bundle stays small. Each builder returns a Group whose origin sits on the ground.
 */

import * as T from "three";
import type { EntityKind } from "../story/model";

// --- Building blocks ---
/** A flat-shaded material, the look every model shares. */
export const mat = (color: T.ColorRepresentation, roughness = 0.8) =>
  new T.MeshStandardMaterial({ color, roughness, flatShading: true });
/** A mesh that casts and receives shadows, added to `parent` at x, y, z. */
export function mesh(
  g: T.BufferGeometry,
  m: T.Material | T.Material[],
  parent: T.Object3D,
  x = 0,
  y = 0,
  z = 0,
) {
  const a = new T.Mesh(g, m);
  a.position.set(x, y, z);
  a.castShadow = true;
  a.receiveShadow = true;
  parent.add(a);
  return a;
}
/** A colored box added to `parent` at x, y, z. */
export function box(
  parent: T.Object3D,
  w: number,
  h: number,
  d: number,
  color: T.ColorRepresentation,
  x = 0,
  y = 0,
  z = 0,
) {
  return mesh(new T.BoxGeometry(w, h, d), mat(color), parent, x, y, z);
}
// --- Landscape ---
/** A pine of stacked cones. */
export function tree(color = "#659b75", height = 2.5) {
  const g = new T.Group();
  mesh(
    new T.CylinderGeometry(0.12, 0.2, height * 0.65, 7),
    mat("#86644f"),
    g,
    0,
    height * 0.32,
  );
  for (let i = 0; i < 3; i++) {
    const leaf = mesh(
      new T.ConeGeometry(height * (0.32 - i * 0.055), height * 0.58, 7),
      mat(i === 1 ? "#71ab80" : color),
      g,
      0,
      height * (0.45 + i * 0.21),
    );
    leaf.rotation.y = i * 0.4;
  }
  return g;
}
/** A round-crowned tree of four leafy spheres. */
export function broadTree() {
  const g = new T.Group();
  mesh(new T.CylinderGeometry(0.13, 0.2, 1.7, 7), mat("#8c6f59"), g, 0, 0.85);
  const crowns: [number, number, number, number][] = [
    [0, 2.3, 0, 0.95],
    [-0.6, 1.95, 0.15, 0.7],
    [0.55, 2, 0.1, 0.7],
    [0.1, 2, -0.55, 0.7],
  ];
  for (const [x, y, z, r] of crowns)
    mesh(
      new T.IcosahedronGeometry(r, 1),
      mat(y > 2 ? "#a6bd79" : "#89ad70"),
      g,
      x,
      y,
      z,
    );
  return g;
}
/** A small clump of three flowers. */
export function flowers() {
  const g = new T.Group();
  for (let i = 0; i < 3; i++) {
    const x = Math.sin(i * 3) * 0.4,
      z = Math.cos(i * 5) * 0.4,
      y = 0.2 + (i % 3) * 0.06;
    mesh(
      new T.CylinderGeometry(0.018, 0.025, y, 4),
      mat("#629057"),
      g,
      x,
      y / 2,
      z,
    );
    for (let j = 0; j < 5; j++)
      mesh(
        new T.SphereGeometry(0.07, 4, 2),
        mat(i % 2 ? "#f0c2c5" : "#f8df9b"),
        g,
        x + Math.cos(j * 1.256) * 0.08,
        y,
        z + Math.sin(j * 1.256) * 0.08,
      );
    mesh(new T.SphereGeometry(0.045, 5, 4), mat("#e4b550"), g, x, y + 0.025, z);
  }
  return g;
}
/** Two river stones. */
export function stone() {
  const g = new T.Group();
  const a = mesh(
    new T.IcosahedronGeometry(0.48, 0),
    mat("#9da9a4"),
    g,
    0,
    0.25,
  );
  a.scale.set(1.1, 0.7, 0.9);
  mesh(new T.IcosahedronGeometry(0.22, 0), mat("#b6c1ae"), g, 0.35, 0.1, 0.2);
  return g;
}
/** A glowing path lantern. */
export function lantern() {
  const g = new T.Group();
  box(g, 0.12, 0.8, 0.12, "#6a6859", 0, 0.4);
  box(g, 0.38, 0.1, 0.38, "#687366", 0, 0.85);
  const glass = mesh(
    new T.BoxGeometry(0.25, 0.35, 0.25),
    new T.MeshStandardMaterial({
      color: "#ffe4a3",
      emissive: "#ffd28b",
      emissiveIntensity: 0.7,
    }),
    g,
    0,
    1.05,
  );
  glass.castShadow = false;
  mesh(
    new T.ConeGeometry(0.29, 0.2, 4),
    mat("#526b60"),
    g,
    0,
    1.33,
  ).rotation.y = Math.PI / 4;
  return g;
}
/** A wooden bench. */
export function bench() {
  const g = new T.Group();
  for (const x of [-0.4, 0.4]) box(g, 0.1, 0.45, 0.6, "#676957", x, 0.22);
  for (const z of [-0.2, 0, 0.2]) box(g, 1.2, 0.08, 0.16, "#b28b64", 0, 0.5, z);
  box(g, 1.2, 0.18, 0.07, "#bc9975", 0, 0.85, -0.27);
  return g;
}
/** The cottage, with a pitched roof, door, window, and chimney. */
export function cabin() {
  const g = new T.Group();
  box(g, 1.8, 1.55, 1.6, "#ebd6b1", 0, 0.8);
  box(g, 2, 0.12, 1.8, "#93866e", 0, 0.05);
  const outline = new T.Shape();
  outline.moveTo(-1.15, 0);
  outline.lineTo(0, 0.9);
  outline.lineTo(1.15, 0);
  outline.closePath();
  const roof = mesh(
    new T.ExtrudeGeometry(outline, { depth: 1.95, bevelEnabled: false }),
    mat("#a66a58"),
    g,
    0,
    1.55,
    -0.98,
  );
  roof.castShadow = true;
  box(g, 0.46, 0.85, 0.08, "#697d67", 0.25, 0.46, 0.84);
  box(g, 0.43, 0.44, 0.08, "#c2e9db", -0.5, 1, 0.84);
  box(g, 0.03, 0.45, 0.1, "#e6dcbb", -0.5, 1, 0.88);
  box(g, 0.44, 0.03, 0.1, "#e6dcbb", -0.5, 1, 0.88);
  box(g, 0.4, 0.8, 0.4, "#998b7b", 0.5, 2.2, -0.3);
  box(g, 0.5, 0.1, 0.5, "#b1a393", 0.5, 2.65, -0.3);
  box(g, 0.65, 0.13, 0.4, "#aa9475", 0.25, 0.08, 1.05);
  return g;
}
// --- Characters ---
/** The fox character. */
export function foxModel() {
  const g = new T.Group();
  const body = mesh(
    new T.SphereGeometry(0.35, 8, 6),
    mat("#da925b"),
    g,
    0,
    0.4,
  );
  body.scale.set(0.75, 1, 0.8);
  const head = mesh(
    new T.SphereGeometry(0.3, 5, 4),
    mat("#e7a666"),
    g,
    0,
    0.82,
    0.02,
  );
  head.scale.set(1.2, 0.9, 1);
  for (const x of [-0.2, 0.2]) {
    mesh(
      new T.ConeGeometry(0.13, 0.3, 3),
      mat("#c67e50"),
      g,
      x,
      1.09,
    ).rotation.z = x * 0.7;
    mesh(
      new T.SphereGeometry(0.035, 7, 5),
      mat("#293d38"),
      g,
      x * 0.6,
      0.86,
      0.26,
    );
  }
  mesh(
    new T.ConeGeometry(0.2, 0.25, 4),
    mat("#f4e1b7"),
    g,
    0,
    0.74,
    0.25,
  ).rotation.x = Math.PI / 2;
  const tail = mesh(
    new T.ConeGeometry(0.19, 0.75, 6),
    mat("#d78b51"),
    g,
    -0.35,
    0.3,
    -0.2,
  );
  tail.rotation.z = -1;
  mesh(new T.SphereGeometry(0.17, 6, 4), mat("#f5e3ba"), g, -0.62, 0.48, -0.2);
  return g;
}
/** The player, with legs and arms in their own groups so they can swing while walking. */
export function playerModel() {
  const g = new T.Group();
  const skin = mat("#e7bd96");
  mesh(new T.SphereGeometry(0.23, 12, 9), skin, g, 0, 1.03);
  const hair = mesh(
    new T.SphereGeometry(0.245, 10, 7),
    mat("#674e40"),
    g,
    0,
    1.12,
    -0.025,
  );
  hair.scale.set(1, 0.68, 1);
  mesh(new T.ConeGeometry(0.3, 0.22, 8), mat("#cc9d6c"), g, 0, 1.36);
  mesh(
    new T.CylinderGeometry(0.33, 0.33, 0.035, 12),
    mat("#d9b57f"),
    g,
    0,
    1.27,
  );
  box(g, 0.38, 0.43, 0.25, "#c17d64", 0, 0.65);
  box(g, 0.42, 0.1, 0.29, "#b9d5a6", 0, 0.86);
  box(g, 0.3, 0.31, 0.15, "#6a8976", 0, 0.67, -0.2);
  const legs = [new T.Group(), new T.Group()];
  legs.forEach((leg, i) => {
    leg.position.set(i ? 0.12 : -0.12, 0.46, 0);
    box(leg, 0.14, 0.36, 0.14, "#526b63", 0, -0.17);
    box(leg, 0.17, 0.12, 0.25, "#66594d", 0, -0.35, 0.04);
    g.add(leg);
  });
  const arms = [new T.Group(), new T.Group()];
  arms.forEach((arm, i) => {
    arm.position.set(i ? 0.26 : -0.26, 0.83, 0);
    box(arm, 0.13, 0.3, 0.15, "#c17d64", 0, -0.13);
    mesh(new T.SphereGeometry(0.075, 7, 5), skin, arm, 0, -0.3);
    g.add(arm);
  });
  return { group: g, legs, arms };
}
// --- Story objects ---
/** The stone gate used for endings, with a glowing gem on top. */
export function arch() {
  const g = new T.Group();
  const m = mat("#b7c9b5");
  for (const x of [-0.75, 0.75]) {
    mesh(new T.CylinderGeometry(0.2, 0.26, 1.8, 7), m, g, x, 0.9);
    mesh(new T.SphereGeometry(0.27, 7, 5), m, g, x, 1.8);
  }
  mesh(new T.TorusGeometry(0.75, 0.19, 5, 16, Math.PI), m, g, 0, 1.8);
  const gem = mesh(
    new T.OctahedronGeometry(0.24),
    new T.MeshStandardMaterial({
      color: "#f1dfa8",
      emissive: "#e7c075",
      emissiveIntensity: 0.4,
    }),
    g,
    0,
    2.8,
  );
  gem.name = "beaconGem";
  return g;
}
/** A floating collectible gem in a ring. */
export function crystal() {
  const g = new T.Group();
  mesh(
    new T.OctahedronGeometry(0.22),
    new T.MeshStandardMaterial({
      color: "#f4db91",
      emissive: "#e2ad58",
      emissiveIntensity: 0.6,
    }),
    g,
    0,
    0.62,
  );
  const ring = mesh(
    new T.TorusGeometry(0.32, 0.014, 5, 32),
    mat("#d4c58e"),
    g,
    0,
    0.55,
  );
  ring.rotation.x = Math.PI / 2;
  return g;
}
/** A signpost with lines of text. */
export function sign() {
  const g = new T.Group();
  box(g, 0.1, 0.8, 0.1, "#8d745c", 0, 0.4);
  box(g, 0.78, 0.46, 0.1, "#c4ab83", 0, 0.9);
  for (let i = 0; i < 3; i++)
    box(g, 0.45 - i * 0.07, 0.018, 0.015, "#8b795d", 0, 1.03 - i * 0.1, 0.06);
  return g;
}
/** The sigil pedestal, with a gem resting on top. */
export function pedestal() {
  const g = new T.Group();
  mesh(new T.CylinderGeometry(0.4, 0.5, 0.5, 8), mat("#9eae9b"), g, 0, 0.25);
  mesh(new T.CylinderGeometry(0.5, 0.45, 0.12, 8), mat("#cad3af"), g, 0, 0.55);
  const gem = crystal();
  gem.position.y = 0.1;
  g.add(gem);
  return g;
}
// --- By kind ---
const BUILDERS: Record<EntityKind, () => T.Group> = {
  fox: foxModel,
  cabin,
  tree: broadTree,
  flowers,
  stone,
  lantern,
  bench,
  crystal,
  gate: arch,
  sign,
  switch: pedestal,
};

/** The model for a story object's kind. */
export const makeDecoration = (kind: EntityKind) => BUILDERS[kind]();
