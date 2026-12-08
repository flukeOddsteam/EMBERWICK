# Asset manifest

Every asset is original to EMBERWICK. The Wayfarer was generated from the included character reference sheet; all three playable animation sheets were generated from that reference. Wickhollow’s painted terrain and prop sheet were generated for this project. `scripts/process-painted-assets.mjs` and `scripts/process-map-assets.mjs` crop the generated sheets, remove transparent-edge artifacts, pad sprites, and emit atlas metadata. The UI, NPCs, and monsters remain original DOM/CSS or PixiJS art.

| Asset | Source | Notes |
|---|---|---|
| `public/art/characters/wayfarer/reference-sheet.png` | Image generation tool | Original turn-around, face, equipment and palette design reference. |
| `public/art/characters/wayfarer/source/painted-{idle,walk,attack}-sheet.png` | Image generation tool, guided by the reference sheet | Painted sprite sheets: idle 4×5, walk 6×5, attack 6×5; rows are S, SE, E, NE, N. |
| `public/art/characters/wayfarer/standard/{idle,walk,attack}.png` | `scripts/process-painted-assets.mjs` | 256×256 full-body padded frame cells; eight directions, with SW/W/NW mirrored from SE/E/NE and feet aligned at y=238. |
| `public/art/characters/wayfarer/standard/{idle,walk,attack}.json` | `scripts/process-painted-assets.mjs` | TexturePacker-style JSON atlas with direction animations, anchor, fps, and loop metadata. |
| `public/art/characters/wayfarer/standard/{skill,hit,die,sit}.png` and `.json` | Earlier procedural art pass | Retained as unused placeholders; the player controller currently uses the painted idle, walk, and attack sheets. |
| `public/art/maps/wickhollow/painted-ground-reference.png` | Image generation tool | Painted 3:2 ground layer with grass, golden paths, and a winding stream. |
| `public/art/maps/wickhollow/painted-props-source.png` | Image generation tool, guided by the painted ground | Transparent 4×4 sheet: four cottages, four trees, two fences, notice board, well, two lanterns, flower patch, bluebell patch. |
| `public/art/maps/wickhollow/ground.jpg` | `scripts/process-map-assets.mjs` | Ground enlarged to a 5760×3840 explorable region (three 1920px view widths). |
| `public/art/maps/wickhollow/props.png` and `.json` | `scripts/process-map-assets.mjs` | Extracted painted object atlas; placed and y-sorted in the PixiJS map. |
| Dusk title scene and fireflies | `src/style.css` | Original CSS illustration and animation. |
| NPCs, monsters, bridge, minimap and UI | `src/game-world.ts`, `src/main.ts`, `src/style.css` | Original game/UI code art; monster and NPC sprites remain simple vector placeholders. |
| Desktop and phone screenshots | `scripts/capture-screenshots.mjs` | Playwright captures at 1920×1080 and 390×844 using a seeded existing character for the select screen. |
