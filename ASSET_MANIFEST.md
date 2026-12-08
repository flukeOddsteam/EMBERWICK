# Asset manifest

Every asset is original to EMBERWICK. The Wayfarer, two village characters, three monster sheets, Wickhollow terrain, and map props were generated for this project. `scripts/process-painted-assets.mjs`, `scripts/process-map-assets.mjs`, and `scripts/process-actor-assets.mjs` crop the generated sheets, remove matte backgrounds, pad sprites, and emit atlas metadata.

| Asset | Source | Notes |
|---|---|---|
| `public/art/characters/wayfarer/reference-sheet.png` | Image generation tool | Original turn-around, face, equipment and palette design reference. |
| `public/art/characters/wayfarer/source/painted-{idle,walk,attack}-sheet.png` | Image generation tool, guided by the reference sheet | Phase 4 original leather-cap, lantern-charm, green-cloak design: idle 4×5, walk 6×5, attack 6×5; S/SE/E/NE/N drawn and the other three facings mirrored. |
| `public/art/characters/wayfarer/standard/{idle,walk,attack}.png` | `scripts/process-painted-assets.mjs` | Idle/walk 400×360 cells; attack 480×420 cells; eight directions with 12px padding and feet baseline at 92% of cell height. |
| `public/art/characters/wayfarer/standard/{idle,walk,attack}.json` | `scripts/process-painted-assets.mjs` | TexturePacker-style JSON atlas with 8-facing animations, 0.5/0.92 anchor, fps, and loop metadata. |
| `public/art/characters/wayfarer/source/painted-{skill,hit,die,sit}-sheet.png` | Image generation tool, guided by the Wayfarer reference sheet | Original painted skill (6), hit (2), die (5), and sit (2) frame sheets; five authored facings with a neutral matte for transparent extraction. |
| `public/art/characters/wayfarer/standard/{skill,hit,die,sit}.png` and `.json` | `scripts/process-painted-assets.mjs` | Existing source art repacked to 480×420 skill and 400×360 hit/die/sit cells, with 12px padding, feet baseline, and eight-direction clips. |
| `public/art/actors/sources/{elder,shopkeeper,mossling,mushcap,bramble-boar}-sheet.png` | Image generation tool, guided by the Wayfarer and Wickhollow references | Original painted chibi sheets with five authored directions and six poses per direction. |
| `public/art/actors/{elder,shopkeeper}/idle.png|json` | `scripts/process-actor-assets.mjs` | Four-frame idle animation, eight directions, padded feet baseline, and mirrored side/back views. |
| `public/art/actors/{mossling,mushcap,bramble-boar}/{idle,walk,hit,die}.png|json` | Image generation tool and `scripts/process-actor-assets.mjs` | Painted idle (4) and walk (6) clips; hit uses two warm-red recolors, die uses five shrinking/tilting painted poses. Eight facing animations with three mirrored. |
| `public/art/maps/wickhollow/painted-props-source.png` | Image generation tool, guided by the painted ground | Transparent 4×4 sheet: four cottages, four trees, two fences, notice board, well, two lanterns, flower patch, bluebell patch. |
| `public/art/maps/wickhollow/props.png` and `.json` | `scripts/process-map-assets.mjs` | Extracted painted object atlas; placed and y-sorted in the PixiJS map. |
| `public/art/maps/wickhollow/ground-materials-source.png` | Image generation tool | Original 3×3 sheet of pure ground materials; no plants, props or painted shadows. |
| `public/art/world/sources/{vegetation-atlas,village-props-atlas}.png` | Image generation tool | Original isolated transparent vegetation and village-prop sheets; source for independently trimmed prop PNGs. |
| `public/world/tiles/*.png` | `scripts/process-world-assets.mjs` | Nine 512×512 cross-faded storybook material tiles; seven are used by Wickhollow ground and animated water. |
| `public/world/decals/{grass-fringe,pebble-scatter}.png` | `scripts/process-world-assets.mjs` | Original transparent vector-painted edge decals for dirt paths and cobblestone. |
| `public/world/props/*.png` and `public/world/manifest.json` | `scripts/process-world-assets.mjs` | Forty-four independent prop sprites, each with category-scaled height, anchor, footprint shadow, collision, sway and interaction metadata. |
| `public/world/maps/wickhollow.json` | `scripts/generate-wickhollow.mjs` | 5760×3840 material map with 8px noise-alpha paint grid, spawn, and 1,250 individually placed props. |
| Dusk menu vista and fireflies | `src/main.ts`, `src/style.css` | Original painted prop sprites over tiled materials, gradient sky, and layered parallax. |
| Day/night tint, lantern halos, actor nameplates, combat effects, parchment inventory and zone banner | `src/game-world.ts`, `src/style.css` | Original code art and UI; ten-minute smooth light cycle and zone banner fades after three seconds. |
| Desktop and phone screenshots | `scripts/capture-screenshots.mjs` | Playwright captures at 1920×1080 and 390×844 using a seeded character; includes scenes, world, inventory, character panel, and combat-with-skill states. |
| `public/art/ui/source/painted-item-icons.png` | Image generation tool, guided by the painted Wayfarer reference | Original 3×2 painted icon sheet: bread, leafsteel sword, reedweave vest, Moonbristle Charm, healing potion, and generic loot. |
| `public/art/ui/items.png` and `.json` | `scripts/process-ui-icons.mjs` | Transparent 96px-cell atlas loaded by Pixi for ground loot and by CSS for the inventory/hotbar. |
| Painted skill impact, slash arc, Guard dome, and Rally motes | `src/game-world.ts` | Original Pixi Graphics particle effects animated over the map and combat targets. |
| Wayfarer character panel portrait | `public/art/characters/wayfarer/standard/idle.png`, drawn by `src/game-world.ts` | Static front-facing painted atlas frame cropped onto the parchment character panel. |
| Phone virtual joystick | `src/game-world.ts`, `src/style.css` | Touch pointer-driven analog joystick; moves in eight directions and uses normal collision checks. |
| `public/art/ui/menu-backdrop.jpg` | `scripts/capture-menu-backdrop.mjs` (renders the in-game Wickhollow map with the hero and HUD hidden) | Still of the village plaza shown behind the language, sign-in, world, character-select and creation screens; slowly panned in CSS. |
| Storybook menu kit (panels, green header banners, chunky buttons, fields, plinth) | `src/menu.css`, inline SVG icons and lantern in `src/main.ts` | Original CSS/SVG UI drawn for EMBERWICK; no external art. |
| `public/world/tiles/flagstone.png`, `public/world/tiles/cobblestone.png` | `scripts/make-stone-tiles.py` | Seamless procedural stone tiles (wrapped Voronoi stones, bevel light, dark mortar); replace the earlier soft tiles that had a visible seam band. |
| In-game HUD (player card, real minimap, quest list, chat panel, hotbar, menu grid, menu icons) | `src/hud.css`, `src/game-world.ts` | Original CSS/SVG HUD; minimap is the game's own ground and props redrawn at 1/6 scale at load. |
| Objective ring | `src/game-world.ts` | Pixi Graphics dotted ring marking the next quest target. |
| `public/world/props/*.png`, `public/world/decals/*.png` (cartoon pass) | `scripts/toonify-art.py` from the painted originals kept in `public/world/sources/painted-props` and `painted-decals` | Edge-preserving flattening, per-image palette, cel shading, ink lines and a bold outline; small sources upscaled to 1.6x display height. Manifest anchors/heights adjusted from `public/world/sources/manifest-painted.json`. |
| `public/world/tiles/grass*.png`, `dirt-*.png`, `riverbank-sand.png`, `mud.png` | `scripts/make-ground-tiles.py` | Seamless procedural cartoon ground: flat colour fields, drawn grass tufts, flowers and pebbles. Originals kept in `public/world/sources/painted-tiles`. |
