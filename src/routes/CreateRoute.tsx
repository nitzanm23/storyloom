/**
 * Storyloom: create screen.
 *
 * The island fills the screen. The toolbar at the bottom opens one thing at a time: the add tray,
 * the objects, an object's editor, or the story. Choosing an object on the island shows its quick
 * actions, and a banner guides placing.
 */

import { useStudio } from "../app/StudioProvider";
import { AddTray } from "../create/AddTray";
import { CreateDock } from "../create/CreateDock";
import { ObjectEditor } from "../create/ObjectEditor";
import { ObjectsPanel } from "../create/ObjectsPanel";
import { PlacingBanner } from "../create/PlacingBanner";
import { SelectionBar } from "../create/SelectionBar";
import { StoryPanel } from "../create/StoryPanel";

export function CreateRoute() {
  const { workspace } = useStudio();
  return (
    <>
      <PlacingBanner />
      {workspace.panel === "add" && <AddTray />}
      {workspace.panel === "objects" && <ObjectsPanel />}
      {workspace.panel === "object" && <ObjectEditor />}
      {workspace.panel === "story" && <StoryPanel />}
      <SelectionBar />
      <CreateDock />
    </>
  );
}
