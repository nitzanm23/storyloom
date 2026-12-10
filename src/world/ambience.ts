/**
 * StoryLoom: ambience.
 *
 * The life around the island: drifting clouds below it, birds circling above, fireflies that glow
 * brighter at night, and stars that appear as the sky darkens.
 */

import * as T from "three";
import { box, mesh } from "./models";

export interface Ambience {
  setNight(night: number): void;
  /**
   * Moves the clouds, birds, and fireflies. `t` is seconds since start, `dt` seconds since the last
   * frame.
   */
  animate(t: number, dt: number): void;
}

/** Adds the clouds, birds, fireflies, and stars to the scene. */
export function createAmbience(scene: T.Scene): Ambience {
  const clouds = buildClouds(scene);
  const birds = buildBirds(scene);
  const fireflies = points(
    scene,
    120,
    (i) => [Math.sin(i * 57) * 7, 0.4 + (i % 9) * 0.25, Math.cos(i * 41) * 6],
    { color: "#ffffcf", size: 0.055 },
  );
  const stars = points(
    scene,
    200,
    (i) => [
      Math.sin(i * 54) * 45,
      12 + Math.abs(Math.cos(i * 27)) * 22,
      Math.cos(i * 18) * 45,
    ],
    { color: "#e9eafa", size: 0.12 },
  );

  return {
    setNight(night) {
      (stars.material as T.PointsMaterial).opacity = night * 0.85;
      (fireflies.material as T.PointsMaterial).opacity = 0.2 + night * 0.7;
    },
    animate(t, dt) {
      clouds.children.forEach((cloud, i) => {
        cloud.position.x += dt * 0.06;
        if (cloud.position.x > 19) cloud.position.x = -19;
        cloud.position.y += Math.sin(t * 0.3 + i) * 0.0008;
      });
      birds.children.forEach((bird, i) => {
        const angle = t * 0.16 + i * 2.1;
        bird.position.set(
          Math.cos(angle) * 9,
          4.5 + i * 0.3,
          Math.sin(angle) * 6,
        );
        bird.rotation.y = -angle;
        bird.children.forEach((wing, j) => {
          wing.rotation.z = Math.sin(t * 8 + i) * (j ? 1 : -1) * 0.4;
        });
      });
      fireflies.rotation.y = Math.sin(t * 0.05) * 0.025;
    },
  };
}

/** Nine soft clouds, each four flattened polyhedra, scattered below and around the island. */
function buildClouds(scene: T.Scene): T.Group {
  const clouds = new T.Group();
  for (let c = 0; c < 9; c++) {
    const cloud = new T.Group();
    for (let i = 0; i < 4; i++) {
      const puff = mesh(
        new T.IcosahedronGeometry(1.1, 0),
        new T.MeshStandardMaterial({
          color: "#f3f5ec",
          transparent: true,
          opacity: 0.72,
          roughness: 1,
        }),
        cloud,
        i * 0.7,
        Math.sin(i) * 0.2,
        Math.cos(i) * 0.15,
      );
      puff.scale.set(1, 0.45, 0.7);
      puff.castShadow = false;
    }
    cloud.position.set(
      -15 + ((c * 7) % 31),
      -3 - (c % 3) * 1.8,
      -9 + ((c * 11) % 23),
    );
    cloud.scale.setScalar(0.7 + (c % 4) * 0.3);
    clouds.add(cloud);
  }
  scene.add(clouds);
  return clouds;
}

/** Three birds, each a pair of wings that flap. */
function buildBirds(scene: T.Scene): T.Group {
  const birds = new T.Group();
  for (let i = 0; i < 3; i++) {
    const bird = new T.Group();
    for (const s of [-1, 1]) {
      const wing = box(bird, 0.22, 0.035, 0.08, "#687d77", s * 0.13, 0);
      wing.rotation.z = s * 0.3;
    }
    birds.add(bird);
  }
  scene.add(birds);
  return birds;
}

/** A cloud of `count` small glowing points, placed by `place`. */
function points(
  scene: T.Scene,
  count: number,
  place: (i: number) => [number, number, number],
  { color, size }: { color: string; size: number },
): T.Points {
  const positions = Array.from({ length: count }, (_, i) => place(i)).flat();
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  const cloud = new T.Points(
    geometry,
    new T.PointsMaterial({
      color,
      size,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  scene.add(cloud);
  return cloud;
}
