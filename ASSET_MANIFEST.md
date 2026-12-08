# Asset manifest

All project art is original and created for EMBERWICK. The Wayfarer reference sheet was generated for this project; the frame atlases are procedural SVG drawings rasterized to PNG by `scripts/generate-assets.mjs`. UI, map, monsters, props, and NPCs are original DOM/CSS or PixiJS vector drawings.

| Asset | Source | Notes |
|---|---|---|
| `public/art/characters/wayfarer/reference-sheet.png` | Generated specifically for EMBERWICK with the image generation tool | Character design reference sheet with front, side, back, face, equipment, and palette callouts. |
| `public/art/characters/wayfarer/standard/{idle,walk,attack,skill,hit,die,sit}.png` | `scripts/generate-assets.mjs` | Frame-by-frame 256×256 cell PNG atlas per move. Five directions are drawn and reverse directions are mirrored in the generated SVG art. |
| `public/art/characters/wayfarer/standard/{idle,walk,attack,skill,hit,die,sit}.json` | `scripts/generate-assets.mjs` | TexturePacker-style frame metadata, eight direction animations, fps, and looping metadata. |
| Title/login backdrop and fireflies | `src/style.css`, `src/main.ts` | Original CSS silhouettes, village buildings, lanterns, and animated light points. |
| Wickhollow terrain, houses, bridge, well, notice board, trees, flowers, NPCs, and monsters | PixiJS drawing code in `src/main.ts` | Original vector shapes built at runtime; no third-party sprites. |
| Wayfarer preview, icons, parchment panels, HUD, buttons | `src/main.ts`, `src/style.css` | Original CSS/vector UI and illustrations. |
| Phase 1 screenshots | `scripts/capture-screenshots.mjs` | Playwright captures at 1920×1080 and 390×844. |
