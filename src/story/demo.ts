/**
 * StoryLoom: the demo story.
 *
 * "The Lanternkeeper's Promise": a complete story with branching dialogue, two collectibles, a
 * sigil puzzle, and two endings. It is what a first visit opens, and Load demo brings it back.
 */

import { makeEntity, type Story } from "./model";

/** The Lanternkeeper's Promise: two routes, a sigil puzzle, and two endings. */
export const demoStory: Story = {
  version: 1,
  id: "lanternkeepers-promise",
  title: "The Lanternkeeper’s Promise",
  description:
    "A quiet island. A missing light. Two ways to find your way home.",
  objective:
    "Discover the sigil sequence, wake the old lantern, and find a way through the moon gate.",
  theme: "woodland",
  spawn: { x: -0.4, z: 3.5 },
  entities: [
    {
      ...makeEntity("cabin", { x: -3.1, z: -2.3 }),
      id: "cottage",
      name: "The lanternkeeper’s cottage",
    },
    {
      ...makeEntity("fox", { x: -1.8, z: 1 }),
      id: "finn",
      name: "Finn, the lanternkeeper",
      nodes: [
        {
          id: "greeting",
          text: "You found us. The moon gate has forgotten its promise. Will you help me wake the lantern, or take the quiet way home?",
          choices: [
            {
              id: "help",
              label: "I’ll help you. Where do I start?",
              next: "clue",
              requireItem: "",
              requireFlag: "",
              giveItem: "",
              setFlag: "kindness",
            },
            {
              id: "leave",
              label: "I need to get home. Is there another way?",
              next: "shortcut",
              requireItem: "",
              requireFlag: "",
              giveItem: "",
              setFlag: "",
            },
          ],
        },
        {
          id: "clue",
          text: "A glimmer waits by the fern. The old sign remembers the order of the sigils. Bring the glimmer to the pedestal, then listen to the island.",
          choices: [],
        },
        {
          id: "shortcut",
          text: "Take my little travel charm. The quiet gate will guide you home, though our lantern will stay asleep.",
          choices: [
            {
              id: "accept",
              label: "Thank you. I’ll take the quiet path.",
              next: "",
              requireItem: "",
              requireFlag: "",
              giveItem: "charm",
              setFlag: "quiet_path",
            },
          ],
        },
      ],
    },
    {
      ...makeEntity("sign", { x: -0.7, z: -3.4 }),
      id: "clue-sign",
      name: "A weathered inscription",
      nodes: [
        {
          id: "inscription",
          text: "The roots remember: Leaf first. Moon second. Sun last. Three small promises, spoken in order.",
          choices: [],
        },
      ],
    },
    {
      ...makeEntity("crystal", { x: -4, z: 2.7 }),
      id: "glimmer",
      name: "Fern glimmer",
    },
    {
      ...makeEntity("crystal", { x: 4.5, z: 3 }),
      id: "charm",
      name: "Travel charm",
    },
    {
      ...makeEntity("switch", { x: 3.9, z: 1.7 }),
      id: "pedestal",
      name: "The sleeping lantern",
      requireItem: "glimmer",
      setFlag: "lantern_lit",
      code: "314",
      text: "A glimmer settles into the stone. Which sigils did the island remember?",
    },
    {
      ...makeEntity("gate", { x: 9, z: -4 }),
      id: "moon-gate",
      name: "The promise gate",
      requireFlag: "lantern_lit",
      ending:
        "The lantern wakes, and warm light returns to the island. You kept a promise that wasn’t yours to keep. Finn will remember. A kinder way home.",
    },
    {
      ...makeEntity("gate", { x: 1.2, z: 4 }),
      id: "quiet-gate",
      name: "The quiet gate",
      scale: 0.7,
      requireItem: "charm",
      ending:
        "The travel charm carries you safely home. Somewhere above the clouds, a little lantern is still waiting for another wanderer.",
    },
  ],
};
