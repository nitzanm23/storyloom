/**
 * Storyloom: header.
 *
 * The brand, the switch between playing and creating, day or night, the starting view, and the
 * field guide.
 */

import { CircleQuestionMark, Compass, PencilRuler } from "lucide-react";
import { Link, NavLink } from "react-router";
import { useStudio } from "../app/StudioProvider";
import { useMode } from "../app/use-mode";
import { loadWorld } from "../app/world-loader";
import { WorldControls } from "./WorldControls";

export function Header() {
  const { dispatch } = useStudio();
  const mode = useMode();
  // Pointing at a mode starts loading the 3D world
  const preload = () => void loadWorld();
  return (
    <header className="studio-header">
      <Link className="brand" to="/">
        <img
          className="brand-mark"
          src={`${import.meta.env.BASE_URL}brand/mark.svg`}
          width="40"
          height="40"
          alt=""
        />
        <span className="brand-name">
          storyloom
          <span className="brand-tagline">Build a world. Tell your story.</span>
        </span>
      </Link>

      <nav className="mode-switch" aria-label="Mode">
        <NavLink to="/play" onPointerEnter={preload} onFocus={preload}>
          <Compass size={16} aria-hidden="true" />
          Play
        </NavLink>
        <NavLink to="/create" onPointerEnter={preload} onFocus={preload}>
          <PencilRuler size={16} aria-hidden="true" />
          Create
        </NavLink>
      </nav>

      <div className="header-actions">
        {mode !== "welcome" && <WorldControls />}
        <button
          type="button"
          className="round-button"
          aria-label="Field guide"
          title="Field guide"
          onClick={() => dispatch({ type: "dialog", dialog: "help" })}
        >
          <CircleQuestionMark size={19} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
