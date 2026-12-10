// @vitest-environment happy-dom
/**
 * StoryLoom: app tests.
 *
 * The real app in a simulated browser (happy-dom), with a stand-in for the 3D world: the welcome
 * screen, playing the demo to an ending with the keyboard, the sigil puzzle, placing and editing
 * objects in the workshop, its story check, undo, starting a new story, saving between visits, and
 * the sound button.
 */

import assert from "node:assert/strict";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect, useImperativeHandle, type Ref } from "react";
import { beforeEach, test, vi } from "vitest";

import { App } from "../src/app/App.tsx";
import { SOUND_KEY } from "../src/sound/preference.ts";
import { createLocalRepository, STORY_KEY } from "../src/story/repository.ts";
import type { WorldEvents, WorldState } from "../src/world/engine.ts";
import type { WorldHandle } from "../src/world/WorldCanvas.tsx";
import { FakeAudioContext } from "./fake-audio.ts";

// --- Stand-ins ---
// The 3D world: visiting an object walks the player straight to it, and buttons stand in for
// clicks on the island and on an object
vi.mock("../src/world/WorldCanvas.tsx", () => ({
  default: function FakeWorld(props: {
    state: WorldState;
    events: WorldEvents;
    onReady(): void;
    ref?: Ref<WorldHandle>;
  }) {
    const { state, events, onReady, ref } = props;
    useImperativeHandle(ref, () => ({
      resetCamera() {},
      visit(id) {
        const e = state.entities.find((o) => o.id === id);
        if (e) events.onInteract(id, e);
      },
    }));
    // Like the real world, it reports ready once, when it mounts
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => onReady(), []);
    return (
      <div data-testid="world" data-paused={state.paused}>
        <button type="button" onClick={() => events.onPlace({ x: 0, z: 3 })}>
          Click the island
        </button>
        <button type="button" onClick={() => events.onSelect("charm")}>
          Click the travel charm
        </button>
      </div>
    );
  },
}));

// The service worker registration (there is none in tests)
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({
    needRefresh: [false, () => {}],
    offlineReady: [false, () => {}],
    updateServiceWorker: async () => {},
  }),
}));

beforeEach(() => {
  localStorage.clear();
  location.hash = "";
});

/** Opens the app, as a new visit would. */
async function visit(hash = "") {
  location.hash = hash;
  const user = userEvent.setup();
  render(<App repository={createLocalRepository(localStorage)} />);
  // The 3D world starts with Play or Create. The welcome screen shows a picture
  if (hash) await screen.findByTestId("world");
  else await screen.findByRole("heading", { level: 1 });
  return user;
}

/** Walks to a place from the Places & people list. */
async function goTo(user: ReturnType<typeof userEvent.setup>, name: string) {
  const places = screen.getByText("Places & people").closest("div")!;
  await user.click(
    within(places as HTMLElement).getByRole("button", {
      name: new RegExp(`^${name}`),
    }),
  );
}

// --- Welcome ---
test("the welcome screen shows a picture, then starts the world for the demo story", async () => {
  const user = await visit();
  assert.ok(
    screen.getByRole("heading", { level: 1, name: /A world to explore/ }),
  );
  assert.equal(screen.queryByTestId("world"), null);
  await user.click(
    screen.getByRole("button", { name: /Play “The Lanternkeeper’s Promise”/ }),
  );
  assert.ok(await screen.findByTestId("world"));
  assert.ok(
    await screen.findByRole("heading", { name: "The Lanternkeeper’s Promise" }),
  );
  assert.equal(location.hash, "#/play");
});

// --- Playing ---
test("the kind route plays to its ending with the keyboard and the sigil puzzle", async () => {
  const user = await visit("#/play");
  await screen.findByText("Your satchel");

  await goTo(user, "Finn, the lanternkeeper");
  assert.ok(await screen.findByText(/A little conversation/i));
  assert.equal(screen.getByTestId("world").dataset.paused, "true");
  await user.keyboard("1");
  await user.keyboard("{Escape}");

  await goTo(user, "Fern glimmer");
  assert.ok(await screen.findByText(/✧ Fern glimmer/));

  await goTo(user, "The sleeping lantern");
  assert.ok(await screen.findByText(/An island mystery/i));
  await user.keyboard("12{Enter}");
  assert.ok(await screen.findByText(/Not quite/));
  await user.keyboard("314{Enter}");
  await waitFor(() =>
    assert.equal(screen.queryByText(/An island mystery/i), null),
  );

  await goTo(user, "The promise gate");
  assert.ok(
    await screen.findByRole("heading", { name: "Your story found its way." }),
  );
  assert.ok(screen.getByText(/kinder way home/));

  await user.click(screen.getByRole("button", { name: "Try another path" }));
  assert.equal(
    screen.queryByRole("heading", { name: "Your story found its way." }),
    null,
  );
  assert.ok(screen.getByText("Empty for now."));
});

test("the quiet route reaches its ending, and the workshop still works afterwards", async () => {
  const user = await visit("#/play");
  await goTo(user, "Finn, the lanternkeeper");
  await user.keyboard("2");
  await user.keyboard("1");
  await goTo(user, "The quiet gate");
  assert.ok(
    await screen.findByRole("heading", { name: "Your story found its way." }),
  );
  assert.equal(screen.getByTestId("world").dataset.paused, "true");
  // An ending pauses play, but never the island in the workshop
  await user.click(screen.getByRole("link", { name: /Create/ }));
  assert.equal(screen.getByTestId("world").dataset.paused, "false");
});

test("the journal restarts the adventure after asking, and can be closed", async () => {
  const user = await visit("#/play");
  await goTo(user, "Fern glimmer");
  assert.ok(await screen.findByText(/✧ Fern glimmer/));
  await user.click(
    screen.getByRole("button", { name: "Restart the adventure" }),
  );
  const dialog = screen.getByRole("dialog");
  await user.click(
    within(dialog).getByRole("button", { name: "Restart the adventure" }),
  );
  assert.ok(screen.getByText("Empty for now."));
  await user.click(screen.getByRole("button", { name: "Close the journal" }));
  assert.ok(screen.getByRole("button", { name: /Journal/ }));
});

test("a locked place says what it needs", async () => {
  await visit("#/play");
  const lantern = await screen.findByRole("button", {
    name: /The sleeping lantern/,
  });
  assert.match(lantern.textContent ?? "", /Needs Fern glimmer/);
});

// --- Creating ---
/** Opens one of the toolbar's panels. */
async function openPanel(
  user: ReturnType<typeof userEvent.setup>,
  name: RegExp,
) {
  const toolbar = await screen.findByRole("navigation", {
    name: "Creating tools",
  });
  await user.click(within(toolbar).getByRole("button", { name }));
}

test("a new object is chosen, placed with a click, and opens ready to edit", async () => {
  const user = await visit("#/create");
  await openPanel(user, /^Add/);
  await user.click(screen.getByRole("button", { name: /^Character/ }));
  // The tray steps aside so the whole island can be used
  assert.equal(
    screen.queryByRole("heading", { name: "Add to your island" }),
    null,
  );
  assert.ok(screen.getByText("Click the island to place the character."));
  await user.click(screen.getByRole("button", { name: "Click the island" }));
  assert.ok(screen.getByRole("heading", { name: "Woodland friend" }));
  assert.equal(
    (screen.getByRole("radio", { name: /Talks/ }) as HTMLInputElement).checked,
    true,
  );
  await user.click(screen.getByRole("radio", { name: /Ending/ }));
  assert.ok(screen.getByLabelText("Ending text"));
  // The size and turn sliders are named by their labels, not by the numbers beside them
  assert.equal(
    screen.getByRole("slider", { name: "Size" }).getAttribute("aria-valuetext"),
    "1.0 times",
  );
  assert.ok(screen.getByRole("slider", { name: "Turn" }));
  await user.click(screen.getByRole("button", { name: "Done" }));
  assert.equal(screen.queryByLabelText("Ending text"), null);
  assert.ok(screen.getByRole("button", { name: "Edit" }));
});

test("a conversation grows by choosing a new part for a choice", async () => {
  const user = await visit("#/create");
  await openPanel(user, /^Add/);
  await user.click(screen.getByRole("button", { name: /^Character/ }));
  await user.click(screen.getByRole("button", { name: "Click the island" }));
  await user.click(screen.getByRole("button", { name: "Add a choice" }));
  await user.selectOptions(screen.getByLabelText("Then"), "Go to a new part");
  // The new part opens, already linked from the choice
  const part = screen.getByRole("button", { name: /^Part 2/ });
  assert.equal(part.getAttribute("aria-expanded"), "true");
  assert.equal(within(part).queryByText("Not linked"), null);
  assert.equal(
    screen
      .getByRole("button", { name: /^Opening/ })
      .getAttribute("aria-expanded"),
    "false",
  );
});

test("choosing an object on the island offers quick actions, and delete can be undone", async () => {
  const user = await visit("#/create");
  await user.click(
    screen.getByRole("button", { name: "Click the travel charm" }),
  );
  const actions = screen.getByRole("region", { name: "Travel charm actions" });
  await user.click(within(actions).getByRole("button", { name: "Delete" }));
  assert.equal(screen.queryByRole("region", { name: /Travel charm/ }), null);
  assert.ok(screen.getByText(/Travel charm was removed/));
  await user.click(screen.getByRole("button", { name: "Undo" }));
  await openPanel(user, /^Objects/);
  await user.click(screen.getByRole("button", { name: /Travel charm/ }));
  assert.ok(screen.getByRole("heading", { name: "Travel charm" }));
  await user.click(screen.getByRole("button", { name: "All objects" }));
  assert.ok(screen.getByRole("heading", { name: "On the island" }));
});

test("editing the title saves it, and undo brings the old one back", async () => {
  const user = await visit("#/create");
  await openPanel(user, /^Story/);
  const title = screen.getByLabelText("Title");
  await user.clear(title);
  await user.type(title, "The Fox Who Forgot");
  await user.tab();
  assert.equal(
    JSON.parse(localStorage.getItem(STORY_KEY)!).title,
    "The Fox Who Forgot",
  );
  await user.click(screen.getByRole("button", { name: "Undo" }));
  await waitFor(() =>
    assert.equal(
      (screen.getByLabelText("Title") as HTMLInputElement).value,
      "The Lanternkeeper’s Promise",
    ),
  );
});

test("a new story starts empty, cannot be played yet, and the check explains why", async () => {
  const user = await visit("#/create");
  await openPanel(user, /^Story/);
  await user.click(screen.getByRole("button", { name: "New story" }));
  const dialog = screen.getByRole("dialog");
  await user.type(
    within(dialog).getByLabelText("Story title"),
    "Moss and Moonlight",
  );
  await user.click(
    within(dialog).getByRole("button", { name: "Create my story" }),
  );
  assert.ok(screen.getByRole("button", { name: /Story 1 to fix/ }));

  // Playing a story with errors opens the check instead
  await user.click(screen.getByRole("link", { name: /Play/ }));
  assert.ok(
    await screen.findByRole("heading", { name: "A few loose threads" }),
  );
  assert.ok(screen.getByText(/Add at least one ending/));
  assert.equal(location.hash, "#/create");
});

test("Escape keeps what was typed and closes the panel", async () => {
  const user = await visit("#/create");
  await openPanel(user, /^Story/);
  const goal = screen.getByLabelText("The player’s goal");
  await user.clear(goal);
  await user.type(goal, "Find the way home.");
  await user.keyboard("{Escape}");
  assert.equal(screen.queryByLabelText("The player’s goal"), null);
  assert.equal(
    JSON.parse(localStorage.getItem(STORY_KEY)!).objective,
    "Find the way home.",
  );
});

// --- Saving ---
test("an unreadable saved story opens the demo, explains why, and is not overwritten", async () => {
  localStorage.setItem(STORY_KEY, "{broken");
  const user = await visit("#/create");
  assert.ok(await screen.findByText(/could not be read/));
  await openPanel(user, /^Story/);
  assert.ok(screen.getByText(/Not saved/));
  const title = screen.getByLabelText("Title");
  await user.type(title, "!");
  await user.tab();
  assert.equal(localStorage.getItem(STORY_KEY), "{broken");
});

// --- Sound ---
test("the sound starts off, turns on and off from the header, and is remembered", async () => {
  vi.stubGlobal("AudioContext", FakeAudioContext);
  try {
    const user = await visit("#/play");
    const sound = screen.getByRole("button", { name: "Sound" });
    assert.equal(sound.getAttribute("aria-pressed"), "false");

    await user.click(sound);
    assert.equal(sound.getAttribute("aria-pressed"), "true");
    assert.equal(localStorage.getItem(SOUND_KEY), '{"on":true}');
    await waitFor(() => assert.equal(FakeAudioContext.last.state, "running"));

    await user.click(sound);
    assert.equal(sound.getAttribute("aria-pressed"), "false");
    assert.equal(localStorage.getItem(SOUND_KEY), '{"on":false}');
  } finally {
    vi.unstubAllGlobals();
  }
});

test("without Web Audio there is no sound button", async () => {
  await visit("#/play");
  assert.equal(screen.queryByRole("button", { name: "Sound" }), null);
});
