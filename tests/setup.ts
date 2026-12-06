/**
 * StoryLoom: test setup.
 *
 * Unmounts rendered components after each test that runs in the simulated browser, so every test
 * starts from an empty page.
 */

import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => {
  if (typeof document !== "undefined") cleanup();
});
