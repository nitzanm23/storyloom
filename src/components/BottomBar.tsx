/**
 * StoryLoom: bottom bar.
 *
 * The open story's title on the left and the portfolio credit on the right.
 */

import { CodeXml, Compass } from "lucide-react";
import { useMode } from "../app/use-mode";
import { useStudio } from "../app/StudioProvider";

export function BottomBar() {
  const { story } = useStudio();
  const mode = useMode();
  return (
    <footer className="bottom-bar">
      <p className="story-location">
        <Compass size={17} aria-hidden="true" />
        <span>
          {story.title}
          <small>
            {mode === "create" ? "Building the story" : "A StoryLoom adventure"}
          </small>
        </span>
      </p>
      <div className="credit">
        <p>Story workshop · Portfolio demonstration</p>
        <p>
          &copy; {new Date().getFullYear()} StoryLoom. Built by{" "}
          <a
            className="credit-link"
            href="https://nm-dev.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            <CodeXml size={14} aria-hidden="true" />
            &nbsp;NM Dev.
          </a>
        </p>
      </div>
    </footer>
  );
}
