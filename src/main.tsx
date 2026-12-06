/**
 * StoryLoom: entry point.
 *
 * Loads the fonts and styles and renders the app, with the story stored in this browser.
 */

import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/dm-serif-display/latin-400.css";
import "@fontsource/dm-serif-display/latin-400-italic.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/layout.css";
import "./styles/play.css";
import "./styles/create.css";
import "./styles/dialogs.css";
import "./styles/responsive.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { createLocalRepository } from "./story/repository";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <App repository={createLocalRepository()} />
    </ErrorBoundary>
  </StrictMode>,
);
