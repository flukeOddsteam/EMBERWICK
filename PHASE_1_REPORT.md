# EMBERWICK Phase 1 report

## Built

- Boot/loading, dusk title, local guest login, three character slots, delete confirmation, and character creation with name validation, gender presentation, four hairstyle choices, three skin tones, and cloak tint.
- One Wayfarer class with original sword-and-shield character art, a generated reference sheet, and seven frame atlases with JSON metadata for eight directions.
- PixiJS Wickhollow scene with village buildings, stream bridge, well, notice board, lanterns, meadow flowers, and soft character/monster shadows; DOM parchment menus and a responsive MMO HUD.
- Three original creature designs (mossling, mushroom critter, bramble boar) and two NPCs (village elder and shopkeeper). Clicking a creature moves the character to it and starts repeated attacks; kills award EXP, potions, quest progress, and a level at 100 EXP. Return to the elder after three kills to complete the starter errand and claim a reward.
- Click/tap-to-move, WASD/arrow movement, phone direction pad, a static minimap, NPC dialogue, basic shop interaction, local persistence, and a local salted SHA-256 guest passphrase hash.
- Playwright screenshots of boot, title, login, character select, character create, and Wickhollow at desktop and phone sizes in `docs/screenshots/phase-1/`.

## Placeholders and scope cuts

This is a playable vertical slice, not an online-ready MMORPG. The map and actors are original vector illustrations in PixiJS; the character reference is generated, while the atlases are procedural drawings interpreted from that reference. The game currently uses the south-facing idle/attack animation; the other atlases and directions are included but do not yet switch dynamically in play. The character creator’s options affect its preview, but are not yet baked into the in-game sprite. Character presentation is a stylized CSS preview rather than live atlas playback.

The 3-step starter errand is accept → defeat three meadow creatures → return to claim the reward. The shop/dialogue is present, but the economy is illustrative. The following brief features were cut to keep the first flow complete and focused:

- Day/night timing and dynamic fireflies in the Pixi world; the title fireflies are animated, while the map lighting is fixed.
- Monster idle/walk/attack/die animation, aggro/leash AI, rare spawn timers, and collision; defeated creatures reappear on a simple timer.
- Four functional skills with cooldowns/SP/effects, stat and skill points, equipment visuals, inventory grid/loot pickup, death/respawn, and full chat.
- A large 4–6-screen map; this version is a compact single-screen village and meadow scene. The minimap is decorative.
- Full language coverage and a proper installable account flow. English toggle coverage is partial; the guest credential is local-only and the fixed-salt hash is only a placeholder until server authentication exists.

## Next

1. Extend the map and collision/navigation layer, then add day/night and monster AI.
2. Drive all eight atlas directions and move/attack/skill states from the player controller; add layered customization.
3. Add inventory, equipment, functional skills, stat/skill progression, and the remaining quest/shop steps.
4. Replace local credentials with a server-backed `SaveService` adapter when online play begins.
