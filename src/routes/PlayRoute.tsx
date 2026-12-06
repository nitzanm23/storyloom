/**
 * Storyloom: play screen.
 *
 * Starts a fresh playthrough whenever the screen opens, then shows the adventure card, any open
 * conversation or puzzle, and the ending. A story with errors cannot be played: the workshop opens
 * on its Check tab instead, so the problems can be fixed first.
 */

import { useEffect, useRef } from "react";
import { Navigate } from "react-router";
import { useStudio } from "../app/StudioProvider";
import { QuestCard } from "../play/QuestCard";
import { StoryOverlay } from "../play/StoryOverlay";
import { storyErrors } from "../story/inspect";

export function PlayRoute() {
  const { story, startRun, notify, dispatch } = useStudio();
  const blocked = storyErrors(story).length > 0;
  const started = useRef(false);

  useEffect(() => {
    if (blocked) {
      dispatch({ type: "tab", tab: "story" });
      notify(
        "A few story threads need fixing before a playtest. Check lists them.",
      );
      return;
    }
    // Once per visit to this screen (StrictMode runs effects twice in development)
    if (started.current) return;
    started.current = true;
    startRun();
    notify(
      "Click the ground to walk, or visit a character or object to begin.",
    );
  }, [blocked, startRun, notify, dispatch]);

  if (blocked) return <Navigate to="/create" replace />;
  return (
    <>
      <QuestCard />
      <StoryOverlay />
    </>
  );
}
