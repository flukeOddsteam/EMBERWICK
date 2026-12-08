# EMBERWICK Phase 3 report

## Ground and world data

The single `ground.jpg` composite and its old painted ground reference have been removed. Wickhollow now paints a grass base with seven 512×512 material tiles: grass, dirt path, cobblestone, flagstone, riverbank sand, mud, and water. A 720×480 material/alpha paint grid at 8px per cell lives in `public/world/maps/wickhollow.json`. Its varied alpha edge blends paths, paving, banks, and water into the base. The river overlays a Pixi tiling sprite with UV scroll.

![Before: combined painted ground](docs/screenshots/phase-3-before-ground.png)

![After: material ground with separate props](docs/screenshots/phase-1/desktop-06-wickhollow.png)

## Prop density and placement

Forty-four independent prop PNGs load from the world manifest. The source set includes the 20 requested vegetation models, 8 new village models, and 16 original Phase 1 painted props (houses, trees, fences, lanterns, flowers, well, and notice board). Wickhollow places 477 props from data, including house/shop variants, fences, orchard/edge tree lines, flower and grass clusters, and stream reeds/cattails. Each manifest entry stores image file, world height, anchor, footprint shadow ellipse, collision ellipses, sway, and interaction behavior. Props and characters share the y-sorted scene; large props become 40% opaque when they overlap a player behind them. Grass/bushes shake and mushrooms squash on contact, then settle over 0.9s. Day pollen, night fireflies, and lantern halos are present.

![After: dense prop field](docs/screenshots/phase-1/desktop-06-wickhollow.png)

| Prop | Height (world px) | Sway | Interaction |
|---|---:|---:|---|
| grass-tuft | 84 | 2 | shake, 96px / 900ms |
| grass-tall | 120 | 4 | shake, 96px / 900ms |
| grass-yellow-flowers | 84 | 2 | shake, 96px / 900ms |
| clover | 84 | 2 | shake, 96px / 900ms |
| daisies-small | 84 | 2 | shake, 96px / 900ms |
| daisies-large | 84 | 2 | shake, 96px / 900ms |
| fern | 84 | 2 | shake, 96px / 900ms |
| reeds | 120 | 4 | shake, 96px / 900ms |
| cattails | 120 | 4 | shake, 96px / 900ms |
| mushrooms | 84 | 2 | squash, 72px / 900ms |
| bush-small | 160 | 1 | shake, 96px / 900ms |
| bush-medium | 160 | 1 | shake, 96px / 900ms |
| bush-large | 160 | 1 | shake, 96px / 900ms |
| bush-flowering | 84 | 2 | shake, 96px / 900ms |
| oak-medium | 230 | 1 | — |
| oak-large | 300 | 1 | — |
| pine-medium | 230 | 1 | — |
| pine-large | 300 | 1 | — |
| flower-planter | 84 | 2 | shake, 96px / 900ms |
| flower-barrel | 84 | 2 | shake, 96px / 900ms |
| bridge | 160 | 0 | — |
| fence-straight | 160 | 0 | — |
| fence-corner | 160 | 0 | — |
| stone-edging | 160 | 0 | — |
| crate | 160 | 0 | — |
| barrel | 160 | 0 | — |
| shop-awning | 160 | 0 | — |
| crate-stack | 160 | 0 | — |
| elder-house | 350 | 0 | — |
| shop-cottage | 350 | 0 | — |
| windmill-house | 350 | 0 | — |
| flower-cottage | 350 | 2 | shake, 96px / 900ms |
| tree-apple | 230 | 1 | — |
| tree-blossom | 230 | 1 | — |
| tree-fruit | 230 | 1 | — |
| tree-willow | 230 | 1 | — |
| fence-rail | 160 | 0 | — |
| fence-woven | 160 | 0 | — |
| notice-board | 160 | 0 | — |
| well | 160 | 0 | — |
| lantern-post | 160 | 0 | — |
| lantern-curve | 160 | 0 | — |
| meadow-flowers | 84 | 2 | shake, 96px / 900ms |
| bluebell-patch | 160 | 0 | — |

## Animation and screen pipeline

The Wayfarer retains all seven authored moves and eight runtime facings from Phase 2, with idle/walk/attack/skill/die/sit rates at 6/10/12/12/8/4 fps; hit remains 10 fps. Monsters now have separate 6-frame attack atlases at 12 fps, 6-fps looping stun from their hit clip, 10-fps walk, and existing 4-frame idle/2-frame hit/5-frame die. Elder and Shopkeeper now have four-frame talk clips at 4 fps alongside their idle clips. Character select/create stages now include painted prop PNGs. The refreshed Playwright set covers all nine existing screens at desktop and phone sizes; combat includes Shield Bash, stun, and damage.

![Combat with active Shield Bash](docs/screenshots/phase-1/desktop-09-combat-skill.png)

## Map validation and checks

- `npm run map:validate` verifies manifest ids/files, blocking-footprint overlap, and a collision-grid route from spawn into the meadow.
- `npm run build` passes.
- `npm test` passes: 9 tests across 2 files.
- `npm run screenshots` refreshes the full 1920×1080 desktop and 390×844 phone screenshot set.
- `npm run assets` now regenerates the legacy character/actor assets, all world tiles/props, and map data.

## Cuts and remaining work

- The 44 sprites are individual PNGs, but seven tree species and sixteen source props are crops from previously generated original prop sheets. A complete bespoke repaint of every model was outside this pass.
- Monster attack clips reuse six poses from each existing painted actor sheet, and Elder/Shopkeeper talk clips reuse four authored poses. Their attack/talk poses are not separately image-generated or frame-by-frame art-directed.
- Wayfarer atlas cells remain 256×256, not the requested 400×360/480×420 source-cell sizes. I did not manually inspect every frame at source resolution, so this pass does not claim a professional frame QA sign-off.
- The title/login skyline still uses its existing CSS ridge and house illustration with painted props layered into the vista; it is not a newly painted parallax world scene. Login/select/create retain the existing interface layouts, though select/create now use separate painted prop art on their stages.
- World collision/pathfinding remains simple ellipse checks plus the existing bridge route. No full navmesh, camera zoom redesign, or prop-aware click-to-path solver was added.
- Night fireflies and day pollen are lightweight code particles; there is no large-scale authored particle system or dynamic per-object light bloom shader.
