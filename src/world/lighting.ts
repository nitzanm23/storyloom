/**
 * StoryLoom: light and sky.
 *
 * The lights over the island and the sky color behind it, blended between day and night. The
 * time-of-day slider sets a target from 0 (day) to 1 (night); the light eases toward it each frame.
 */

import * as T from "three";
import type { SVGRenderer } from "three/addons/renderers/SVGRenderer.js";
import type { WorldRenderer } from "./renderer";

const SKY = { day: new T.Color("#d3e3df"), night: new T.Color("#24334e") };
const SUN = { day: new T.Color("#fff0c8"), night: new T.Color("#acc8f2") };

export interface WorldLighting {
  /** Applies a time of day between 0 (day) and 1 (night) to the lights and the sky. */
  setNight(night: number): void;
}

/** Adds the ambient, sky, sun, and rim lights to the scene. */
export function createLighting(
  scene: T.Scene,
  host: HTMLElement,
  { renderer, compatibility }: WorldRenderer,
): WorldLighting {
  const softAmbient = new T.AmbientLight("#758271", 0.3);
  const hemisphere = new T.HemisphereLight("#f5f1cf", "#718b86", 2.2);

  const sun = new T.DirectionalLight("#fff0c8", 4);
  sun.position.set(-7, 16, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -13,
    right: 13,
    top: 13,
    bottom: -13,
  });
  sun.shadow.normalBias = 0.04;

  // A cool light from behind that outlines the island's edge
  const rim = new T.DirectionalLight("#b8d6ef", 1.3);
  rim.position.set(8, 5, -8);

  scene.add(softAmbient, hemisphere, sun, rim);
  const sky = new T.Color();

  return {
    setNight(night) {
      sky.copy(SKY.day).lerp(SKY.night, night);
      host.style.backgroundColor = sky.getStyle();
      hemisphere.intensity = 2.2 - night * 1.45;
      sun.color.copy(SUN.day).lerp(SUN.night, night);
      if (compatibility) {
        // The SVG renderer has no shadows or tone mapping, so it needs softer, flatter light
        (renderer as SVGRenderer).setClearColor(sky, 1);
        softAmbient.color.set("#84937d").multiplyScalar(1 - night * 0.6);
        sun.intensity = 0.8 - night * 0.55;
        rim.intensity = 0.25;
      } else {
        sun.intensity = 4 - night * 3.25;
        rim.intensity = 1.3 + night * 0.3;
      }
    },
  };
}
