# EMBERWICK Phase 3.2 report

## Ground material edges

Removed the hard 8px cell-edge look with a smoothly upsampled, noise-varied alpha mask. Dirt, cobble, water, and plaza cores now render fully opaque with only their boundaries feathered at roughly 36–48 world pixels over the tiled grass base. Hand-painted grass fringe decals soften dirt margins, and painted pebble scatter follows the cobblestone plaza edge. The map remains a 720×480 paint grid at 8px per cell; materials and placements remain data-driven.

![Before: stepped material edges](docs/screenshots/phase-3-before-ground.png)

![After: feathered material edges with painted fringe](docs/screenshots/phase-1/desktop-06-wickhollow.png)

## World scale and meadow density

The scale reference is a 100px Wayfarer; desktop camera zoom is raised to target a 95–110px on-screen character at 1080p, making existing world-height rules read at the intended scale. Props now use category-specific world heights: vegetation 20–90px, shrubs 50–90px, trees 180–320px, small village props 14–110px, and houses 135–320px. The map validator checks every manifest height and fails out-of-range models. Fence runs use adjoining straight segments and end corner pieces. Crates are 45px, barrels 55px, stone edging 18px, and fence rails 42px.

Wickhollow now places 1,250 props. The map generation favors the lower meadow, tree lines, and stream banks with mixed 3–7 sprite vegetation clusters, targeting roughly 3× the prior meadow/village plant coverage, while it skips readable road corridors and the water edge. The painted village plaza remains clear.

![Before: earlier prop density](docs/screenshots/phase-3-before-density.png)

![After: clustered meadow, separate props, softened paths](docs/screenshots/phase-1/desktop-06-wickhollow.png)

| Prop | Height (world px) | Sway | Interaction |
|---|---:|---:|---|
| grass-tuft | 26 | 2 | shake · 96px / 900ms / strength 0.7 |
| grass-tall | 48 | 4 | shake · 96px / 900ms / strength 0.7 |
| grass-yellow-flowers | 30 | 2 | shake · 96px / 900ms / strength 0.7 |
| clover | 26 | 2 | shake · 96px / 900ms / strength 0.7 |
| daisies-small | 30 | 2 | shake · 96px / 900ms / strength 0.7 |
| daisies-large | 30 | 2 | shake · 96px / 900ms / strength 0.7 |
| fern | 38 | 2 | shake · 96px / 900ms / strength 0.7 |
| reeds | 72 | 4 | shake · 96px / 900ms / strength 0.7 |
| cattails | 72 | 4 | shake · 96px / 900ms / strength 0.7 |
| mushrooms | 30 | 2 | squash · 72px / 900ms / strength 0.28 |
| bush-small | 55 | 1 | shake · 96px / 900ms / strength 0.7 |
| bush-medium | 72 | 1 | shake · 96px / 900ms / strength 0.7 |
| bush-large | 88 | 1 | shake · 96px / 900ms / strength 0.7 |
| bush-flowering | 88 | 2 | shake · 96px / 900ms / strength 0.7 |
| oak-medium | 210 | 1 | — |
| oak-large | 300 | 1 | — |
| pine-medium | 210 | 1 | — |
| pine-large | 300 | 1 | — |
| flower-planter | 44 | 2 | shake · 96px / 900ms / strength 0.7 |
| flower-barrel | 44 | 2 | shake · 96px / 900ms / strength 0.7 |
| bridge | 78 | 0 | — |
| fence-straight | 42 | 0 | — |
| fence-corner | 42 | 0 | — |
| stone-edging | 18 | 0 | — |
| crate | 45 | 0 | — |
| barrel | 55 | 0 | — |
| shop-awning | 62 | 0 | — |
| crate-stack | 72 | 0 | — |
| elder-house | 230 | 0 | — |
| shop-cottage | 230 | 0 | — |
| windmill-house | 230 | 0 | — |
| flower-cottage | 230 | 2 | shake · 96px / 900ms / strength 0.7 |
| tree-apple | 210 | 1 | — |
| tree-blossom | 210 | 1 | — |
| tree-fruit | 210 | 1 | — |
| tree-willow | 210 | 1 | — |
| fence-rail | 42 | 0 | — |
| fence-woven | 42 | 0 | — |
| notice-board | 76 | 0 | — |
| well | 72 | 0 | — |
| lantern-post | 92 | 0 | — |
| lantern-curve | 92 | 0 | — |
| meadow-flowers | 30 | 2 | shake · 96px / 900ms / strength 0.7 |
| bluebell-patch | 36 | 0 | — |

## Menu and character staging

Removed the flat CSS house and ridge silhouettes. Title, login, and select now share a dusk sky gradient, tiled grass/plaza, original painted house/tree/flower/lantern sprites, and slow parallax layers. Character select and create keep their live Wayfarer turntable over a small tiled village stage assembled from the same separate prop PNGs.

![Painted title vista](docs/screenshots/phase-1/desktop-02-title.png)

![Character select on the painted vista](docs/screenshots/phase-1/desktop-04-character-select.png)

## Validation and screenshots

- `npm run map:validate` checks all manifest ids/files, scale ranges, blocking-footprint overlaps, and a reachable route from spawn to meadow.
- `npm run build` passes.
- `npm test` passes: 9 tests across 2 files.
- `npm run screenshots` refreshes all 9 screens at 1920×1080 and 390×844.

## Cuts

- Wayfarer source cells remain at the existing 256×256 atlas size. Resizing source cells to 400×360 (and attack to 480×420) requires new source art plus atlas/anchor QA; it did not fit this polish pass.
- The title/login/select stages use CSS parallax and sky/ground composition around original painted sprites rather than a newly generated full-scene illustration. The plaza is tiled ground under individual props.
- Paint smoothing is a canvas alpha-mask feather and the edge decals are small original vector-painted PNGs; they are not hand-painted bespoke regional masks.
