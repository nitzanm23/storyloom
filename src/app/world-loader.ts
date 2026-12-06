/**
 * Storyloom: loading the 3D world.
 *
 * Three.js and the world load only when they are needed: when the visitor heads to Play or Create.
 * Pointing at those links starts the download early, so the island is usually ready on arrival.
 */

let loading: ReturnType<typeof load> | null = null;

const load = () => import("../world/WorldCanvas");

/** Loads the world code once; later calls return the same download. */
export function loadWorld() {
  loading ??= load();
  return loading;
}
