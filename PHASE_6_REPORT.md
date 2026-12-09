# EMBERWICK Phase 6 — original art pass

## Changes

- Repainted eight Wickhollow tree sources as distinct, transparent 720×720 cartoon props: `oak-medium`, `oak-large`, `pine-medium`, `pine-large`, `tree-apple`, `tree-fruit`, `tree-blossom`, and `tree-willow`. Each has a dark warm outline, flat cel shading, saturated foliage, irregular silhouettes, and no painted ground shadow. Oak-large now has its own design.
- Added those names to `SKIP_TOON` in `scripts/toonify-art.py`. Re-running the script preserves their generated palette and shading while doing alpha cleanup, padding and silhouette outlines.
- Split the windmill into `windmill-house.png` with continuous thatch behind the rotor and a separate square `windmill-blades.png`. Added fractional hub coordinates `[0.54, 0.26]` and `bladesHeight: 270` to `props.windmill-house` in both manifests.
- Repainted all five actor source sheets in the existing 6×5 layout: Mossling, Mushcap, Bramble Boar, Elder and Shopkeeper. The packer now draws the SE and NE source rows and mirrors the remaining directions, while retaining existing atlas paths, cell size and move counts.
- Updated `ASSET_MANIFEST.md` and added original before/after contact sheets under `docs/screenshots/phase-6/`.

## Actor atlas frame counts

| Actors | Moves | Frames per move | Cell size |
|---|---|---|---|
| Mossling, Mushcap, Bramble Boar | idle, walk, attack, hit, die | 4, 6, 6, 2, 5 | 256×256 |
| Elder, Shopkeeper | idle, talk | 4, 4 | 256×256 |

All output atlases retain eight directions and their original filenames/JSON shape. SE and NE are the authored source directions; the other six are horizontally mirrored from the nearest of those sources.

## Before and after

- Trees: [before](docs/screenshots/phase-6/before/tree-contact.png) · [after](docs/screenshots/phase-6/after/tree-contact.png)
- Actors: [before](docs/screenshots/phase-6/before/actor-contact.png) · [after](docs/screenshots/phase-6/after/actor-contact.png)
- Windmill: [before](docs/screenshots/phase-6/before/windmill.png) · [separate house and rotor layers](docs/screenshots/phase-6/after/windmill-layers.png)

## Validation

- `python3 scripts/toonify-art.py` — passed (OpenCV was installed into `/tmp/phase6-python` for this run; no repository dependency was added).
- `node scripts/process-actor-assets.mjs` — passed for all five sheets.
- `npm run build` — passed.
- `npm test` — 9 tests passed.
- `npm run map:validate` — passed: 625 props, 289 blocking footprints, spawn reaches meadow.

## Not included

Windmill rotation wiring is intentionally left for the concurrent gameplay/code branch; the house hub and blade display height are now available in the manifest. I did not edit `src/game-world.ts`, `src/main.ts`, `scripts/generate-wickhollow.mjs`, or `public/world/maps/wickhollow.json`.
