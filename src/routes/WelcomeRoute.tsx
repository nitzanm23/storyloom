/**
 * Storyloom: welcome screen.
 *
 * The first thing a visitor sees: what Storyloom is, a way into the demo story, and a way to build
 * their own. Pointing at either button starts loading the 3D world, so it is ready on arrival.
 */

import { Compass, PencilRuler } from "lucide-react";
import { useNavigate } from "react-router";
import { useStudio } from "../app/StudioProvider";
import { loadWorld } from "../app/world-loader";

export function WelcomeRoute() {
  const { story } = useStudio();
  const navigate = useNavigate();
  const preload = () => void loadWorld();

  return (
    <section className="welcome" aria-labelledby="welcome-title">
      <p className="overline">✦ Your next little adventure</p>
      <h1 id="welcome-title">
        A world to explore.
        <br />A story to <em>create.</em>
      </h1>
      <p className="welcome-intro">{story.description}</p>
      <div className="welcome-actions">
        <button
          type="button"
          className="solid-button begin-button"
          onPointerEnter={preload}
          onFocus={preload}
          onTouchStart={preload}
          onClick={() => navigate("/play")}
        >
          <Compass size={18} aria-hidden="true" />
          Play “{story.title}”
        </button>
        <button
          type="button"
          className="glass-button welcome-create"
          onPointerEnter={preload}
          onFocus={preload}
          onTouchStart={preload}
          onClick={() => navigate("/create")}
        >
          <PencilRuler size={16} aria-hidden="true" />
          Build your own story
        </button>
      </div>
      <p className="welcome-footnote">
        Choices. Mysteries. A little possibility.
      </p>
    </section>
  );
}
