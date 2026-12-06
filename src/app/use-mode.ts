/**
 * StoryLoom: current screen.
 *
 * Which of the three screens the address shows, for the parts of the layout that change with it.
 */

import { useLocation } from "react-router";

export type Mode = "welcome" | "play" | "create";

/** Which screen the address shows. */
export function useMode(): Mode {
  const { pathname } = useLocation();
  return pathname.startsWith("/create")
    ? "create"
    : pathname.startsWith("/play")
      ? "play"
      : "welcome";
}
