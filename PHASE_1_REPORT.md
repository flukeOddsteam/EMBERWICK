# EMBERWICK Phase 1.2 report

## Phase 1.2 changes

- Generated painted chibi atlases for the Elder and Shopkeeper, plus the Mossling, Mushcap, and Bramble Boar. Each has four-frame idle animation in five authored facings; the monsters also have six-frame walk and two-frame hit atlases and a five-frame painted-art fade/tilt die sequence. Other directions mirror the closest painted view. The monsters now wander with their idle/walk clips and play hit/die clips in combat.
- Replaced every NPC and monster vector placeholder with the painted sprites and soft ground shadows. Added small parchment nameplates above actors; moved the area name to a centered banner that fades after three seconds.
- Added a smooth ten-minute night tint and warm lantern halos that brighten as the map darkens.
- Increased the real atlas character previews on select and create so they occupy roughly 55–65% of the stage height. Corrected the idle control to `ยืน · IDLE` and audited source UI for stray CJK characters, including the old dusk glyph.
- Updated desktop and phone screenshots and asset generation for the new actor atlases.

## Phase 1.1 changes

- Replaced the procedural playable Wayfarer idle, walk, and attack atlases with generated hand-painted chibi sheets based on the included character reference. Each frame is cropped into a 256×256 cell with transparent head/side padding and a shared feet baseline. The sheets contain five authored views (S, SE, E, NE, N); SW, W, and NW are mirrored. Idle has 4 breathing frames, walk has 6 readable steps, and attack has 6 sword-swing poses.
- Added a Wayfarer controller that selects all eight facings from movement direction and switches between idle, walk, and attack. Player input walks toward a clicked ground location or monster; collision checks stop movement at houses, trees, fences, and the stream.
- Character select and create now render the real atlas in PixiJS. Previews cycle through eight directions; create-screen buttons play idle, walk, or attack. Hair style/color, skin tone, and cloak tint recolor the corresponding painted sprite palette and are saved with the character.
- Replaced the flat game map with original generated painted terrain and a transparent prop atlas. The terrain is 5760×3840 (three 1920px view widths) with paths and a winding stream. Houses, trees, fences, a well, notice board, lanterns and flower patches are placed as painted, y-sorted Pixi sprites; the camera follows the player.
- Updated desktop and phone screenshots to show a selected character with atlas animation and the visible player in the painted map.

## Existing Phase 1 flow

Boot, title, local guest login, three character slots, deletion confirmation, character creation, Wayfarer combat, NPC dialogue, starter errand, local persistence, and a responsive HUD remain in place. Three monster types and two NPCs are present. The starter errand is accept → defeat three meadow creatures → return to the elder and claim a reward.

## Remaining placeholders / cuts

- The Wayfarer still has only painted idle, walk, and attack sheets; skill, hit, die, and sit remain unused placeholders. NPCs have painted idle only. Monster hit frames use recolored painted poses, and die frames use progressively tilted/faded painted poses rather than a separately generated collapse sequence.
- Monster idle/walk/hit/die sheets use five authored views; SW/W/NW mirror SE/E/NE. Monster aggro/leash behavior and rare boar spawn are not implemented. Defeated creatures respawn on a timer.
- The water/house/tree collision is intentionally simple rather than a tile/navmesh system. The minimap remains decorative.
- The four hotbar skills, stat/skill points, equipment visuals, loot drops, inventory grid, death/respawn, and full chat remain future work.
- The day/night pass is a simple full-map tint with lantern halos; local shadow casting and map fireflies remain future work. The title scene retains its animated fireflies.
- Login is local-only and the placeholder fixed-salt passphrase hash is not server authentication.

## Validation

- `npm run assets` regenerates padded character atlases and the painted Wickhollow map layers from the included generated source sheets.
- `npm run screenshots` captures boot, title, login, character select, character create, and Wickhollow at 1920×1080 and 390×844.
- `npm run build` and `npm test` pass.
