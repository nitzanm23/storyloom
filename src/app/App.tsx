/**
 * StoryLoom: routes.
 *
 * Three screens share one studio layout and one 3D world: the welcome screen (/), playing the story
 * (/play), and the workshop (/create). The router uses the address's hash (#/play) because GitHub
 * Pages serves static files only and cannot send every path to index.html.
 */

import { HashRouter, Navigate, Route, Routes } from "react-router";
import { CreateRoute } from "../routes/CreateRoute";
import { PlayRoute } from "../routes/PlayRoute";
import { WelcomeRoute } from "../routes/WelcomeRoute";
import type { StoryRepository } from "../story/repository";
import { Studio } from "./Studio";
import { StudioProvider } from "./StudioProvider";

export function App({ repository }: { repository: StoryRepository }) {
  return (
    <HashRouter>
      <StudioProvider repository={repository}>
        <Routes>
          <Route element={<Studio />}>
            <Route index element={<WelcomeRoute />} />
            <Route path="play" element={<PlayRoute />} />
            <Route path="create" element={<CreateRoute />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </StudioProvider>
    </HashRouter>
  );
}
