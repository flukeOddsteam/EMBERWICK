# EMBERWICK Phase 4 report

## Wayfarer art completed

Generated new original idle, walk, and attack source sheets around the approved leather-cap Wayfarer: warm-brown hair, lantern charm, green travel cloak, round wooden shield, and short sword. The kettle-like helmet is gone. Five facings (S, SE, E, NE, N) are authored and SW/W/NW are mirrored. All seven Wayfarer atlas PNG/JSON pairs were repacked without changing their paths or animation keys. Standard cells are 400×360, attack/skill cells are 480×420, the shared content target is 318px high, and each frame has at least 12px side/top padding with the feet anchored at y=0.92.

| Wayfarer sheet | Authored frames | Runtime clips after mirroring |
|---|---:|---:|
| Idle (new art) | 4 × 5 directions = 20 | 4 × 8 = 32 |
| Walk (new art) | 6 × 5 directions = 30 | 6 × 8 = 48 |
| Attack (new art) | 6 × 5 directions = 30 | 6 × 8 = 48 |
| Skill (existing art, repacked) | 6 × 5 directions = 30 | 6 × 8 = 48 |
| Hit (existing art, repacked) | 2 × 5 directions = 10 | 2 × 8 = 16 |
| Die (existing art, repacked) | 5 × 5 directions = 25 | 5 × 8 = 40 |
| Sit (existing art, repacked) | 2 × 5 directions = 10 | 2 × 8 = 16 |

## Validation

- `npm run build` passes.
- `npm test` passes: 9 tests across 2 files.
- `npm run map:validate` passes on the rebased parity branch: 640 props, 264 blocking footprints, spawn reaches meadow.
- `npm run screenshots` is required after the atlas change; captures are refreshed in `docs/screenshots/phase-1/` at desktop and phone sizes.

## Cuts and branch notes

- The local `fix/lh-parity` ref was initially missing, but fetching exposed remote parity commit `4f94663`. The art commit was rebased onto that commit before pushing, preserving the engine work.
- Engine camera and Wayfarer scale/layout values from `4f94663` were not changed in this art pass.
- Mossling, Mushcap, Bramble Boar, Elder, and Shopkeeper source sheets were not regenerated in this pass.
- Four skill flipbook textures and additive playback were not added. Existing vector skill effects remain.
- The old source art for Wayfarer skill/hit/die/sit was repacked to the new cell dimensions but not repainted. The newly generated attack, walk, and idle sheets use consistent character content height; no extra engine changes were made.
