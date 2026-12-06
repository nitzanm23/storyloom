/**
 * Storyloom: create screen.
 *
 * The island to build on, the workshop panel, and the banner that guides placing objects.
 */

import { PlacingBanner } from "../create/PlacingBanner";
import { Workshop } from "../create/Workshop";

export function CreateRoute() {
  return (
    <>
      <PlacingBanner />
      <Workshop />
    </>
  );
}
