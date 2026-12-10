/**
 * StoryLoom: camera.
 *
 * A perspective camera that orbits the island. The player can drag to look around and scroll to
 * zoom within limits that keep the island in view. The field of view widens on narrow screens so
 * the whole island and its islet always fit across. On wide screens the view shifts right to leave
 * room for the journal on the left. On upright screens it shifts up to leave room for the cards
 * below.
 */

import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { WorldRenderer } from "./renderer";

const HOME = {
  position: new T.Vector3(18, 16, 23),
  target: new T.Vector3(1, -0.4, 0),
};

export interface WorldCamera {
  camera: T.PerspectiveCamera;
  controls: OrbitControls;
  /** Returns the camera to its starting view. */
  reset(): void;
  dispose(): void;
}

/** Creates the camera and its orbit controls, and keeps them sized to `host`. */
export function createCamera(
  host: HTMLElement,
  { renderer }: WorldRenderer,
): WorldCamera {
  const camera = new T.PerspectiveCamera(36, 1, 0.1, 160);
  camera.position.copy(HOME.position);

  const controls = new OrbitControls(camera, host);
  controls.target.copy(HOME.target);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 15;
  controls.maxDistance = 33;
  controls.minPolarAngle = 0.3;
  controls.maxPolarAngle = 1.35;
  controls.minAzimuthAngle = -Math.PI * 0.7;
  controls.maxAzimuthAngle = Math.PI * 0.85;
  controls.mouseButtons = {
    LEFT: T.MOUSE.ROTATE,
    MIDDLE: T.MOUSE.DOLLY,
    RIGHT: T.MOUSE.ROTATE,
  };
  controls.touches = { ONE: T.TOUCH.ROTATE, TWO: T.TOUCH.DOLLY_PAN };
  controls.update();

  const resize = new ResizeObserver(() => {
    const { width, height } = host.getBoundingClientRect();
    renderer.setSize(width, height);
    camera.aspect = width / Math.max(1, height);
    // About 40 degrees across fits the island and the islet. Never narrower than 36 degrees tall
    const across = Math.tan(T.MathUtils.degToRad(20));
    camera.fov = Math.min(
      80,
      Math.max(36, T.MathUtils.radToDeg(2 * Math.atan(across / camera.aspect))),
    );
    if (camera.aspect > 1.1)
      camera.setViewOffset(width, height, -width * 0.08, 0, width, height);
    else if (camera.aspect < 0.9)
      camera.setViewOffset(width, height, 0, height * 0.13, width, height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  });
  resize.observe(host);

  return {
    camera,
    controls,
    reset() {
      camera.position.copy(HOME.position);
      controls.target.copy(HOME.target);
      controls.update();
    },
    dispose() {
      resize.disconnect();
      controls.dispose();
    },
  };
}
