<a id="top"></a>

<div align="center">

  <img src="./public/brand/logo.svg" alt="StoryLoom logo" width="420" />

  <h1>✨ StoryLoom</h1>

  <h3>A 3D story workshop: build a little island world, write branching conversations, puzzles, and endings, then play them, built with React, TypeScript, and Three.js.</h3>

  <p>
    <a href="https://nitzanm23.github.io/storyloom/">
      <img src="https://img.shields.io/badge/🌐_Live_Demo-Visit-4CAF50?style=for-the-badge" alt="Open the live demo" />
    </a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-149ECA?logo=react&logoColor=white" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white" alt="Three.js" />
    <img src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/PWA-5A0FC8?logo=pwa&logoColor=white" alt="Progressive Web App" />
    <img src="https://img.shields.io/badge/Tests-Vitest-6E9F18?logo=vitest&logoColor=white" alt="Tested with Vitest" />
    <a href="https://github.com/nitzanm23/storyloom/actions/workflows/ci.yml">
      <img src="https://github.com/nitzanm23/storyloom/actions/workflows/ci.yml/badge.svg" alt="CI status" />
    </a>
  </p>

</div>

<p align="center">
  <img src="./docs/demo.gif" alt="StoryLoom demo on desktop: the welcome screen, a conversation with the lanternkeeper, collecting the glimmer, solving the sigil puzzle, reaching an ending, and placing a new character in the workshop" width="100%" />
</p>

---

## 🎯 Overview

**StoryLoom** is a small game and the tool to make it. You walk around a low-poly floating island in 3D, talk to its characters, collect what you find, and solve a sigil puzzle to reach one of the story's endings. Then you switch to **Create** and make your own: place characters, notes, collectibles, puzzles, and gates on the island, write their branching conversations, and decide what each one needs and unlocks.

It opens with a complete demo story, _The Lanternkeeper's Promise_, which has two routes and two endings. Everything you build is checked for broken links before you can play it, saved in your browser, and can be exported as a file and imported again.

> **Scope:** A frontend demo with no server. The story you are working on is saved in your own browser (`localStorage`), and stories move between browsers as `.storyloom.json` files. The island itself is the shared stage of every story. What you place on it is yours.

---

## 🎮 How to Play

1. Press **Play** on the welcome screen. The island loads while you read. The moon button switches between day and night.
2. Click the ground to walk, drag to look around, and scroll to zoom. You can also walk with **W A S D** or the arrow keys.
3. Click a character or an object (or its name tag) to walk to it. The **Journal** holds your goal, your satchel, and **Places & people**: every place, with what it still needs, one tap away. On wide screens it stands beside the island. On phones and upright tablets it is a short card under the island, with the places in one row.
4. In a conversation, pick an answer with the mouse or the number keys **1** to **4**. Some answers need an item from your satchel or something you did earlier.
5. A sigil puzzle takes the symbols in the right order: click them or press **1** to **4**, **Backspace** to remove the last one, and **Enter** to try. The clue is somewhere in the story.
6. Reach an ending, then **Try another path** to play the other route.

## 🛠️ How to Create

The island stays in front of you the whole time. A toolbar at the bottom opens one thing at a time, and closes it again with **Done**.

1. Switch to **Create** and press **Add**. A short tray shows everything you can place and suggests what to add next.
2. Choose an object, then click (or tap) the island where it should stand. The tray steps aside while you choose the spot.
3. A story piece opens ready to write: its name, **what it does** (talks, is collected, is a puzzle, is an ending, or is scenery), and its words. Characters get a conversation of up to 12 parts, each with up to four answers. Choosing **Go to a new part** for an answer adds the next part and links it in one step.
4. Connect the threads under **Conditions and rewards**: a gate can wait for an item, and a puzzle can remember a moment (such as `lantern_lit`) that the gate waits for.
5. Click any object on the island for its quick actions: **Edit**, move, copy, or delete. **Objects** lists everything on the island.
6. **Story** shows whether the story is ready to play and what to fix, holds its title and goal, and exports, imports, and starts stories. **Undo** and **Redo** cover every edit.

---

## ✨ Features

- **A living 3D island:** A low-poly floating island with a cottage, a pond, a stream and waterfall, a bridge to a small islet, drifting clouds, birds, and fireflies and stars that brighten as night falls. One button turns day into a starry night.
- **An island you can hear:** Turn the sound on and the island answers: a soft chord and the wind, birds by day and crickets by night, crossfading as the light changes, and a short chime for each story moment (meeting someone, collecting an item, solving a puzzle, reaching an ending). It stays off until you ask for it, goes quiet in a hidden tab, and remembers your choice.
- **Real walking:** Click-to-walk with A\* pathfinding around trees, rocks, and water, plus keyboard movement with collision. The player only interacts with what they have walked up to.
- **Branching stories:** Conversations with up to 12 parts and four answers each. Collectibles, story flags, sigil puzzles of 2 to 8 symbols, and any number of endings.
- **Building made simple:** A toolbar opens one thing at a time: the add tray, the objects, an object's editor, or the story. Clicking an object on the island offers its quick actions, new story pieces open ready to write, and the rarer settings are folded away. Undo and redo cover up to 60 steps.
- **One design for every screen, from 320 px up:** On phones the journal is a short card under the island, the toolbar and tray sit at the bottom, and editors and story moments rise as sheets. Nothing covers the island while you place things. The camera widens its view on narrow screens so the whole island always fits, story moments center beside the journal on wide screens, and phones held sideways keep the desktop layout in a shorter frame.
- **Story check:** Missing endings, links to deleted objects or parts, flags nothing sets, and puzzles without a valid code are listed before a playtest. A story with errors cannot be played until they are fixed.
- **Import and export:** Stories travel as `.storyloom.json` files. Imports are checked field by field, and anything unexpected is rejected or dropped.
- **Keyboard and screen readers:** Every action works from the keyboard, object name tags are real buttons, panels move focus to their title and close with Escape (keeping what was typed), and dialogs use the native `<dialog>`.
- **Install and offline:** A PWA with maskable icons. Updates wait for your consent, because reloading ends the current playthrough.
- A responsive layout from 390 px up, a **Reduce motion** setting that follows the system preference, and a fallback renderer for browsers without WebGL.

---

## 🧠 Technical Highlights

- **A pure story engine:** The rules of play (`story/runtime.ts`) are pure functions from a story and a session to a new session. Playing never changes the story, and every rule is tested without a browser.
- **React outside, Three.js inside:** React owns the screens and the state. The 3D world is a separate engine (`world/engine.ts`) with a small API (`update`, `visit`, `resetCamera`, `dispose`) and events back to React. The engine is split into modules for the renderer, camera, lighting, landscape, ambience, player, story objects, labels, and input.
- **3D only when it is needed:** The welcome screen shows a picture of the island (a 17 KB WebP). Three.js and the live world load when the visitor heads to Play or Create, and pointing at those buttons starts the download early. The first page scores 100 for performance in Lighthouse on desktop and 93 on mobile, and the build check fails if Three.js ever ends up in the entry script.
- **Sound made in code:** `sound/soundscape.ts` builds every sound with the Web Audio API (oscillators, filtered noise, gentle compression) instead of playing audio files, so nothing extra downloads, nothing needs a license, and the sound follows the world. Which chime a moment gets is a pure function of the playthrough (`sound/cues.ts`), tested on its own, and the engine is tested against a stand-in `AudioContext`.
- **Files stay files offline:** The service worker answers page addresses with the app, but never addresses that end in a file name, so `sitemap.xml` always comes from the server.
- **One place for each rule:** A workspace reducer holds the screen state, a `StudioProvider` context exposes the actions, and every edit is a pure function in `story/edit.ts` that cleans up its own references (deleting an item clears every condition that used it).
- **Undo that matches how people type:** Text fields keep a draft and commit on blur, so a sentence is one undo step, not one per letter. Edits that change nothing are not recorded.
- **Safe saving:** If the saved story cannot be read, the demo opens and autosave stays off until you choose a new story, so the unreadable copy is never overwritten. Storage goes through a `StoryRepository` interface, so a server can replace the browser without touching the components.
- **Validated imports:** `story/parse.ts` checks every field, limit, and position (objects must stand on walkable ground), rejects duplicate ids, and drops undeclared properties. Story text is always rendered as text, never as HTML.
- **Hash routing on purpose:** The three screens are routes (`#/`, `#/play`, `#/create`) with React Router. GitHub Pages serves static files only and cannot send every path to `index.html`, so the routes live in the address's hash.
- **One origin, many projects:** The storage keys follow the `storyloom:story:v1` convention (with `storyloom:sound:v1` for the sound choice) because my projects share one GitHub Pages origin.

---

## 🏗️ Architecture

```mermaid
flowchart LR
    main["main.tsx"] --> app["app/*<br/>routes, studio state, workspace"]
    app --> screens["routes/*, play/*, create/*<br/>screens and panels"]
    app --> components["components/*<br/>header, dialogs, messages"]
    app -. lazy .-> world["world/*<br/>Three.js engine"]
    screens --> story["story/*<br/>model, rules, edits, check, storage"]
    app --> story
    world --> island["island/*<br/>layout and pathfinding"]
    story --> island
```

| Layer         | Responsibility                                                                    | React | Three.js |
| ------------- | --------------------------------------------------------------------------------- | :---: | :------: |
| `story/`      | The story model, play rules, edits, the story check, import checks, and storage   |  No   |    No    |
| `island/`     | The island's shape, obstacles, and A\* pathfinding                                |  No   |    No    |
| `world/`      | The 3D engine: renderer, camera, light, landscape, player, objects, labels, input |  No   |   Yes    |
| `app/`        | Routes, the studio layout, shared state and actions, the workspace reducer        |  Yes  |    No    |
| `routes/`     | The welcome, play, and create screens                                             |  Yes  |    No    |
| `play/`       | The journal, conversations, the sigil puzzle, and endings                         |  Yes  |    No    |
| `create/`     | The toolbar, add tray, quick actions, and the object, objects, and story panels   |  Yes  |    No    |
| `components/` | Header and world controls, footer, messages, dialogs, and error screens           |  Yes  |    No    |

---

## 🧪 Testing

The project has **67 tests** written with [Vitest](https://vitest.dev/). Most suites run in Node against the pure story and island code. The app tests render the real React app in a simulated browser ([happy-dom](https://github.com/capricorn86/happy-dom), chosen over jsdom because it implements the native `<dialog>` methods `showModal()` and `close()` that the app's dialogs use) with [Testing Library](https://testing-library.com/), with a stand-in for the 3D world, and use it like a player:

```bash
npm test
```

| File                      | What it checks                                                                                                                                                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `tests/app.test.tsx`      | The app in a simulated browser: the welcome screen, both routes played with the keyboard, the puzzle, placing, quick actions, editing, growing a conversation, Escape, undo, a new story, saving, the sound button |
| `tests/story.test.ts`     | The demo story, proximity and conditions, both routes to both endings, locked answers, collectibles, the story check                                                                                               |
| `tests/edit.test.ts`      | Adding, copying, and deleting objects without broken links, editing conversations, field cleanup, undo history                                                                                                     |
| `tests/storage.test.ts`   | Saving and loading, an unreadable or full store, story files, the example files, rejected and cleaned imports                                                                                                      |
| `tests/island.test.ts`    | Walking to every demo object, water and sky out of reach, the bridge, and finite geometry for every model                                                                                                          |
| `tests/sound.test.ts`     | The chime for each story moment, the saved sound choice, and the soundscape: silent until started, a browser that holds sound back, birds by day and crickets by night, stopping and closing                       |
| `tests/workspace.test.ts` | The workspace reducer: selection, one panel at a time, placing and moving, a new playthrough, the journal, time of day                                                                                             |
| `tests/copy.test.ts`      | App text and this README use plain hyphens, never en or em dashes                                                                                                                                                  |

`npm run check` runs the type check, ESLint, Prettier, and the tests together. The built app was also played through in Chrome at 390 px and 1440 px, by day and by night, and checked with `html-validate` and Lighthouse (100 in all four categories on desktop, and on mobile 93 in Performance and 100 in the rest).

---

## 🧰 Tech Stack

- **React 19** and **React Router 8** (hash routing), with **TypeScript 6.0 (strict)** and **Vite 8**
- **Three.js:** WebGL 2 rendering with shadows, with an SVG renderer as a fallback
- **vite-plugin-pwa (Workbox):** manifest, precached app, update prompt
- **Web APIs:** the Web Audio API, `localStorage`, native `<dialog>`, `ResizeObserver`, `structuredClone`, File and Blob for import and export
- **Lucide:** icons, imported one by one
- **DM Sans** and **DM Serif Display:** self-hosted with Fontsource
- **Vitest** with **happy-dom**, **Testing Library**, and **user-event** for the app tests
- **ESLint 10** with typescript-eslint, React Hooks, and JSX accessibility rules ([jsx-a11y-x](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x)), and **Prettier**
- **GitHub Actions:** checks, build, HTML validation, Lighthouse CI, and GitHub Pages deployment

---

## 📁 Project Structure

```text
storyloom/
├── index.html            # app shell: metadata, social preview, #root
├── vite.config.ts        # build, base path (DEPLOY_BASE), the PWA manifest, and Vitest settings
├── tsconfig.json         # TypeScript projects: tsconfig.app.json (src/) and tsconfig.node.json (tests, scripts, config)
├── src/
│   ├── main.tsx          # entry point: fonts, styles, error boundary, and the app
│   ├── app/              # routes, studio layout, shared state, workspace reducer
│   ├── routes/           # welcome, play, and create screens
│   ├── play/             # journal, conversations, sigil puzzle, endings
│   ├── create/           # toolbar, add tray, quick actions, object, objects, and story panels
│   ├── components/       # header, bottom bar, world controls, messages, dialogs
│   ├── story/            # story model, play rules, edits, check, import, storage, demo story
│   ├── island/           # island layout and pathfinding
│   ├── sound/            # the soundscape, story cues, and the saved sound choice
│   ├── world/            # the Three.js engine, split by responsibility
│   └── styles/           # tokens, base, layout, play, create, dialogs, responsive
├── public/               # logo, icons, island picture, sitemap, social preview
├── examples/             # story files to try with Import
├── tests/                # Vitest suites, including app tests in a simulated browser
├── scripts/              # verify-build.mjs: checks dist/ after every build
├── docs/                 # README screenshots, demo GIF, signatures
└── .github/              # CI workflow, Dependabot, html-validate and Lighthouse settings
```

---

## 🚀 Getting Started

### Run locally

Requires Node.js 24 (see `.nvmrc`) or 22.13+:

```bash
npm ci
npm run dev
```

Then open the address Vite prints (usually `http://localhost:5173`). To try importing, use one of the files in [`examples/`](examples).

| Command              | Purpose                                                         |
| -------------------- | --------------------------------------------------------------- |
| `npm run dev`        | Development server with hot reload                              |
| `npm test`           | Run the test suite once                                         |
| `npm run test:watch` | Run the tests again on every change                             |
| `npm run check`      | Type check, ESLint, Prettier check, and tests                   |
| `npm run build`      | Type check, production build to `dist/`, and build verification |
| `npm run preview`    | Serve the production build (to try the PWA and offline mode)    |
| `npm run format`     | Format every file with Prettier                                 |

### CI & deployment

Every push and pull request runs [`ci.yml`](.github/workflows/ci.yml): `npm run check`, the production build with `DEPLOY_BASE=/storyloom/`, `html-validate` on the built page, and Lighthouse CI, which fails the run if Accessibility, Best Practices, or SEO drop below 95. Pushes to `main` that pass publish that same `dist/` folder to GitHub Pages. Dependabot opens one grouped update a month for minor and patch versions of the npm packages, a separate pull request for each major version, and one grouped update for the workflow's actions. TypeScript and Node types majors are skipped, for the reasons in `dependabot.yml`.

---

## 📸 Screenshots

<table>
  <tr>
    <td width="64%" valign="top"><img src="./docs/screenshots/desktop.png" alt="StoryLoom on desktop: a conversation with Finn, the lanternkeeper, over the 3D island, with the journal" width="100%" /></td>
    <td width="18%" valign="top"><img src="./docs/screenshots/mobile.png" alt="The welcome screen on mobile, with the island above it" width="100%" /></td>
    <td width="18%" valign="top"><img src="./docs/screenshots/mobile-create.png" alt="Creating on mobile: the island with the add tray and toolbar at the bottom" width="100%" /></td>
  </tr>
</table>

<details>
  <summary>More views (welcome, add tray, editor, quick actions, puzzle, ending, night)</summary>
  <br />
  <img src="./docs/screenshots/page-welcome.jpg" alt="The welcome screen with the picture of the island" width="49%" />
  <img src="./docs/screenshots/page-add.jpg" alt="The add tray above the toolbar, with story pieces and scenery" width="49%" />
  <img src="./docs/screenshots/page-create.jpg" alt="Editing Finn: what it does and its conversation, beside the island" width="49%" />
  <img src="./docs/screenshots/page-actions.jpg" alt="Quick actions for an object chosen on the island" width="49%" />
  <img src="./docs/screenshots/page-puzzle.jpg" alt="The sigil puzzle with two sigils entered" width="49%" />
  <img src="./docs/screenshots/page-ending.jpg" alt="An ending: Your story found its way" width="49%" />
  <img src="./docs/screenshots/page-night.jpg" alt="The island at night, with the panels in their night colors" width="49%" />
</details>

<details>
  <summary>More on mobile (journal, a conversation, placing, editing)</summary>
  <br />
  <img src="./docs/screenshots/mobile-journal.png" alt="The journal as a short card under the island on mobile" width="24%" />
  <img src="./docs/screenshots/mobile-conversation.png" alt="A conversation on mobile" width="24%" />
  <img src="./docs/screenshots/mobile-placing.png" alt="Placing an object on mobile, with the whole island in view" width="24%" />
  <img src="./docs/screenshots/mobile-editor.png" alt="Editing a new character on mobile" width="24%" />
</details>

---

## 🔭 Possible Improvements

- Add a backend with accounts, cloud saves, and shareable links, so a story can be published and played by anyone with the link (the `StoryRepository` interface is the seam for it).
- Let authors shape the island itself: paths, water, and terrain, not only the objects on it.
- Add browser end-to-end tests (for example Playwright) that walk the 3D world in CI.

---

## 🙏 Credits & License

- **Artwork & sound:** The logo, app icons, every 3D model, and every sound are my own, built in code from Three.js primitives and Web Audio oscillators.
- **Fonts, icons & libraries:** DM Sans and DM Serif Display (OFL 1.1, self-hosted with [Fontsource](https://fontsource.org/)), Lucide (ISC), Three.js (MIT), React and React Router (MIT).
- **License:** My own code is released under the [MIT License](LICENSE). Third-party assets above keep their own terms.

---

## 👤 About Me

<div align="center">

  <h3>NM Dev · Nitzan Mizrachi</h3>

  <p>
    <a href="https://nm-dev.com">
      <img src="https://img.shields.io/badge/Portfolio-Visit-FF5722?style=for-the-badge&logo=google-chrome&logoColor=white" alt="Visit my portfolio" />
    </a>
    <a href="https://www.linkedin.com/in/nitzan-mizrachi/">
      <img src="https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="Connect on LinkedIn" />
    </a>
    <a href="mailto:nitzanm23@gmail.com">
      <img src="https://img.shields.io/badge/Email-Contact-D14836?style=for-the-badge&logo=gmail&logoColor=white" alt="Contact by email" />
    </a>
    <a href="https://github.com/nitzanm23">
      <img src="https://img.shields.io/badge/GitHub-Profile-181717?style=for-the-badge&logo=github&logoColor=white" alt="View my GitHub profile" />
    </a>
  </p>

  <table align="center">
    <tr>
      <td align="center">
        <img src="./docs/branding/ascii-signature.png" alt="NM Dev ASCII signature" width="250" />
      </td>
      <td align="center">
        <img src="./docs/branding/handwritten-signature.png" alt="Nitzan Mizrachi handwritten signature" width="250" />
      </td>
    </tr>
  </table>

  <p><a href="#top">⬆ Back to top</a></p>

</div>
