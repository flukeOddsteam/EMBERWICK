# EMBERWICK Phase 2 report

## Phase 2 gameplay

- Added four Wayfarer action sheets generated as original painted chibi art from the reference sheet: skill (6 frames), hit (2), die (5), and sit (2). The frame processor crops them into padded 256px cells, removes the sheet matte, aligns feet, and builds the same five authored directions (S, SE, E, NE, N) with mirrored SW/W/NW. Player attacks, hit reactions, skill casts, death fade, respawn and sit-capable preview atlas clips now use the animation controller.
- Added Shield Bash (18 SP, cooldown, target hit and 1.5s stun), Spin Slash (AoE), Guard (5s damage reduction), and Rallying Light (4.5s healing over time). Q/W/E/R and clickable/tappable hotbar buttons cast them; cooldown masks, SP costs, combat numbers and colored area effects provide feedback. Potion use is on slot 1.
- Added aggro, chase, spawn leash, post-combat regeneration and timed respawn for monsters. The Bramble Boar can rarely appear as a larger, high-HP mini-boss with a charge attack and a Moonbristle Charm drop.
- Monsters drop original ground loot that auto-picks up near the player. Added a parchment inventory grid, useable Field Bread, weapon and armor equip slots, and derived combat stats for equipped gear.
- Added the STR, AGI, VIT, INT, DEX and LUK character panel, derived HP/SP/attack/defense, skill ranks, level-up stat/skill points and a level cap of 15.
- Added a short fade on defeat, village lantern respawn, 60% HP/50% SP recovery, and a small EXP penalty. HUD now shows live health, spirit, EXP, inventory, character and skill controls.
- Added Playwright desktop and phone captures for Wickhollow, Inventory, Character, and Combat with a skill effect. Existing boot/title/login/select/create captures are refreshed too.

## Scope cuts

- No trading, party play, multiplayer/server persistence, equipment comparison or drag/drop inventory. Progress is saved locally.
- Equipment is represented by item names/derived stats rather than new paper-doll gear overlays. There is no separate accessory slot; the rare Moonbristle Charm currently occupies the armor slot and adds its listed bonuses.
- Skill ranks scale damage/healing, but no branching skill tree or skill-specific point costs beyond one point per rank.
- Mobile supports a virtual joystick, tap-to-move and tap-to-cast. The minimap remains decorative.
- Day/night uses the Phase 1 map tint and lantern halos rather than dynamic per-object shadows. Monster collision and pathing are simple; no navmesh, knockback, status UI, or boss telegraph state machine.

## Validation

- `npm run assets` regenerates the painted Wayfarer action atlases as well as the actor and map outputs from included source art.
- `npm run build` passes.
- `npm test` passes (9 tests across two files), including equipment/stat derivation, skill SP/cooldown gates, skill damage, guard mitigation, level-up point/cap formulas, and healing-over-time bounds.
- `npm run screenshots` captures nine screens at both 1920×1080 and 390×844 with Playwright; the last three show inventory, the character panel, and an active skill effect.

## Earlier phase foundations

- Phase 1.1 introduced the painted Wayfarer idle/walk/attack sheets and the 5760×3840 painted Wickhollow map with camera follow, y-sorted props and simple collision.
- Phase 1.2 added painted Elder, Shopkeeper and monster sprites, parchment nameplates, the fading zone banner, and the smooth day/night tint with lantern glows. The title/login/character selection/creation flow remains in place.

## Phase 2.1 polish

- Generated six original painted UI item icons in the Wayfarer/Wickhollow storybook style and packed them into one transparent atlas: Field Bread, Leafsteel Sword, Reedweave Vest, Moonbristle Charm, healing potion, and generic loot. Inventory slots, skill/potion hotbar slots, and dropped loot now use atlas art instead of emoji placeholders.
- Reworked skill effects as distinct bright particle/painted shapes: Shield Bash has an impact flash and stun stars, Spin Slash sweeps a three-trail circular arc, Guard raises a golden protective dome, and Rallying Light sends warm motes upward. Shield Bash now retains its selected target while closing distance, casts on arrival, and stuns for 1.5 seconds.
- Replaced the character panel's missing portrait with a painted front-facing frame from the Wayfarer reference-derived atlas. It now clearly lists equipped weapon and armor names, HP, and SP alongside progression stats.
- Added a touch virtual joystick to the phone HUD, with continuous eight-direction movement and collision checks.
- Refreshed screenshots on desktop and phone; the combat capture now waits for the actual Shield Bash stun message after approaching and hitting a monster, so its impact effect and damage number are visible together.

## Validation update

- `npm run build` passes.
- `npm test` passes (9 unit tests).
- `npm run screenshots` regenerates the full desktop and phone screen set.
- `scripts/process-ui-icons.mjs` regenerates the six-frame item atlas from its included painted source.

## Phase 3 handoff

Phase 3 world rebuild details, validation results, screenshots, asset metadata, and remaining scope cuts are in [PHASE_3_REPORT.md](PHASE_3_REPORT.md).
