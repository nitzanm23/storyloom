/**
 * StoryLoom: renderer.
 *
 * Draws the scene with WebGL 2 when the browser has it. Without WebGL (some locked-down or very old
 * devices), it falls back to Three.js's SVG renderer: no shadows and fewer frames, but the island
 * stays usable instead of showing a blank page.
 */

import * as T from "three";
import { SVGRenderer } from "three/addons/renderers/SVGRenderer.js";

export interface WorldRenderer {
  renderer: T.WebGLRenderer | SVGRenderer;
  /** The WebGL renderer, or null in the SVG fallback. */
  gpu: T.WebGLRenderer | null;
  /** True when drawing with the SVG fallback. */
  compatibility: boolean;
}

/** Creates the renderer, adds its canvas (or SVG) to `host`, and labels it for screen readers. */
export function createRenderer(host: HTMLElement): WorldRenderer {
  const gpu = tryWebGL();
  const renderer = gpu ?? new SVGRenderer();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));

  if (gpu) {
    gpu.shadowMap.enabled = true;
    gpu.shadowMap.type = T.PCFShadowMap;
    gpu.toneMapping = T.ACESFilmicToneMapping;
    gpu.toneMappingExposure = 1.25;
    gpu.setClearColor("#cfdbd9", 0);
  } else {
    (renderer as SVGRenderer).setQuality("high");
    (renderer as SVGRenderer).setPrecision(2);
  }

  const element = renderer.domElement;
  element.setAttribute("role", "img");
  element.setAttribute(
    "aria-label",
    "A three-dimensional island. Click the ground to walk, drag to look around, and scroll to zoom. The places list reaches every object without the map.",
  );
  element.dataset.renderer = gpu ? "webgl" : "compatibility";
  host.appendChild(element);
  return { renderer, gpu, compatibility: !gpu };
}

function tryWebGL(): T.WebGLRenderer | null {
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2");
    if (!context) return null;
    return new T.WebGLRenderer({
      canvas,
      context,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }
}
