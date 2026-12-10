/**
 * StoryLoom: story files.
 *
 * Exporting a story as a .storyloom.json download and reading one back from a chosen file.
 */

import { MAX_FILE_SIZE, type Story } from "./model";
import { parseStory } from "./parse";

// --- Export ---
/** A file name from the story title, such as "the-lanternkeeper-s-promise.storyloom.json". */
export function storyFileName(story: Story): string {
  const slug = story.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return `${slug || "story"}.storyloom.json`;
}

/** Downloads the story as formatted JSON. */
export function downloadStory(story: Story): void {
  const blob = new Blob([JSON.stringify(story, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = storyFileName(story);
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// --- Import ---
/**
 * Reads and checks a story file. Throws an Error with a message for the person when it is not
 * valid.
 */
export async function readStoryFile(file: File): Promise<Story> {
  if (file.size > MAX_FILE_SIZE)
    throw new Error("Choose a story file under 250 KB.");
  let data: unknown;
  try {
    data = JSON.parse(await file.text());
  } catch {
    throw new Error(
      "This file is not a story file. Choose a .storyloom.json file.",
    );
  }
  return parseStory(data);
}
