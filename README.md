# EMBERWICK · เอมเบอร์วิก

A cozy, original storybook RPG vertical slice. Thai UI is shown first, with English alongside it; the language button switches the primary UI language.

## Run locally

```sh
npm install
npm run dev
```

Open the Vite URL in a desktop or mobile browser. Guest accounts, characters, position, quest progress, and inventory are saved in this browser’s `localStorage`. There is no server account or network play.

## Build and checks

```sh
npm run build       # TypeScript check + static production build
npm test            # Vitest logic checks
npm run assets      # Rebuild padded painted character and map atlases from included source sheets
npm run screenshots # Capture the six screens at desktop and phone viewports
```

The production bundle is in `dist/` and can be hosted as static files. See [Phase 1 notes](PHASE_1_REPORT.md), [asset manifest](ASSET_MANIFEST.md), and [the brief](docs/PHASE_1_BRIEF.md).
