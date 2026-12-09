# EMBERWICK Phase 5 report

## What changed

- Merged Claude's `fix/map-layout` commit `97add87` into `wip/scene-life`. Wickhollow now has 816 placed props, 289 blocking footprints, rounded oak canopies, the bridge and pond overlay, and the revised NPC and monster spawn layout. The protected map generator, map JSON, spawn code and decal function were not edited in this work.
- Corrected the ambient scene layer stack so clouds stay below lighting and the sky layer is always above the world. Removed child-index reordering from the particle setup.
- Reduced scene overhead: reuse Pixi's decoded prop textures to build ground shadows and minimap, batch prop shadows into one graphics layer, reserve deformable meshes for taller swaying props, cull off-camera props, update model sway at 25 Hz, and avoid redundant z-index writes and sorting.
- Replaced remote menu font requests with bundled Noto Sans Thai and Noto Serif Thai (OFL license included). Kept the menu art and interactions original to EMBERWICK, with stitched parchment, lantern-wood headers, amber/teal colours, focus feedback, and responsive phone layouts.
- Added a live Wayfarer portrait to login, marked preview readiness after the sprite atlas loads, and scaled/reflowed the character previews and create flow on phones.
- Refreshed the Playwright capture flow for desktop and phone. It captures boot, language, login, world selection, character select/create, Wickhollow, inventory, character panel and combat skill. Phone character creation has a second screenshot for the name field and create action.

## Before and after

| Screen | Before | After |
|---|---|---|
| Character select | [Desktop](docs/screenshots/phase-5/before/desktop-character-select.png) | [Desktop](docs/screenshots/phase-1/desktop-05-character-select.png), [phone](docs/screenshots/phase-1/phone-05-character-select.png) |
| Character create | [Desktop](docs/screenshots/phase-5/before/desktop-character-create.png) | [Desktop](docs/screenshots/phase-1/desktop-06-character-create.png), [phone preview/options](docs/screenshots/phase-1/phone-06-character-create.png), [phone form](docs/screenshots/phase-1/phone-06b-character-create-details.png) |
| Wickhollow | [Desktop](docs/screenshots/phase-5/before/desktop-wickhollow.png) | [Desktop](docs/screenshots/phase-1/desktop-07-wickhollow.png), [phone](docs/screenshots/phase-1/phone-07-wickhollow.png) |
| Login | [Phone](docs/screenshots/phase-5/before/phone-login.png) | [Desktop](docs/screenshots/phase-1/desktop-03-login.png), [phone](docs/screenshots/phase-1/phone-03-login.png) |

All refreshed captures are in `docs/screenshots/phase-1/`.

## Performance and remaining work

Playwright verified 816 props, a visible player, movement, and that the sky layer remains on top. Only 79 props were visible in the desktop viewport and 46 on phone. In this headless Chromium run, the measured average was about 2 FPS desktop and 6 FPS phone (p95 frame interval about 767 ms desktop and 200 ms phone). The browser environment appears to be the limiting render path; treat these figures as a headless baseline, not a hardware-GPU benchmark. The map is not yet verified as smooth on target hardware.

The requested cartoon art and layout work from Claude's branch are included. I did not regenerate art. The remaining actionable budget cut is the small-plant count: Wickhollow currently has roughly 390 small plants. Please lower that to about 180 (roughly 210 fewer, bringing the map from 816 to about 606 props) in the generator and push the result; I can then remeasure the final layout. This keeps the dense tree/bush zones and preserves clustered plant patches while reducing the broad draw list.

## Validation

- `npm run build` — passed after the map merge and scene changes.
- `npm test` — 9 tests passed.
- `npm run map:validate` — passed: 816 props, 289 blocking footprints, spawn reaches meadow.
- `npm run screenshots` — completed on desktop and phone; no browser console errors. Captured movement of 60 px desktop / 130 px phone during the keyboard movement check.
