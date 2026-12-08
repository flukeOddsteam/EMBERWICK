# Build "EMBERWICK" — Phase 1 vertical slice (1 character, 1 map)

Repository: flukeOddsteam/EMBERWICK (empty; scaffold everything from scratch).

You are building a brand-new, ORIGINAL cozy 2D MMORPG-style web game called **EMBERWICK**
(Thai subtitle: **เอมเบอร์วิก — ไส้ตะเกียงแห่งหมู่บ้าน**). Single-player for now, but structured so
online play can be added later. It must run in a desktop and mobile web browser.

Genre reference (feel only — do NOT copy any names, logos, characters, art, icons, text or layouts
from any existing game): a storybook-style cozy 2D MMORPG with classic click-to-fight combat, like
Ragnarok-style online RPGs — top-down 3/4 view, chibi characters, warm lantern light, cream
parchment UI.

Keep the scope tight: ONE playable class, ONE map. Polish over quantity.

## Tech
- Vite + TypeScript. **PixiJS v8** for the game world. Plain DOM/CSS (or Preact) for menus and HUD.
- Characters animate **frame-by-frame** with `AnimatedSprite` from texture-atlas sprite sheets
  (TexturePacker-style JSON + PNG/WebP), NOT skeletal animation.
- Save data in `localStorage` (accounts, characters, position, level, inventory). Put it behind a small
  `SaveService` interface so a real server can replace it later.
- `npm run dev`, `npm run build`, `npm test` (Vitest for logic) must work. Static build deployable to
  any host.

## Art direction (original)
- Storybook chibi: ~2.2 heads tall, thick warm-brown outlines, 2–3 tone cel shading, simple dot eyes,
  soft rounded shapes. Warm palette (moss green, honey, terracotta, slate blue); night has deep
  indigo with orange lantern/firefly glow as the signature light.
- UI: cream parchment panels, carved-wood and brass frames, rounded corners, serif display font for
  headings (pick an open-license font, e.g. from Google Fonts), clean sans for body. Hand-painted
  style icons. Thai first, English second; language toggle TH/EN.
- Generate all art yourself with your image generation tool and keep every asset consistent with one
  reference sheet. List every asset and its source in `ASSET_MANIFEST.md`. No third-party copyrighted art.

## The one character: "Wayfarer" (ผู้พเนจร) — sword & shield
1. First make a **reference sheet** (front, back, side, 3/4, face close-up, color callouts). This
   locks the design; generate every frame from it.
2. Body options at creation: male / female; 4 hair styles; 6 hair colors; 3 skin tones; outfit
   color tint. Build these as separate layered sprites aligned on every frame (body, hair, outfit
   layer) OR as pre-baked variants — your choice, but they must stay aligned in every frame.
3. Animations, each as its own sheet + JSON (`characters/wayfarer/<variant>/<move>.png|json`):
   | move | frames per direction | fps | loop |
   |---|---|---|---|
   | idle | 4 | 6 | yes |
   | walk | 6 | 10 | yes |
   | attack | 6 | 12 | no |
   | skill (strike) | 6 | 12 | no |
   | hit | 2 | 10 | no |
   | die | 5 | 8 | no |
   | sit | 2 | 4 | yes |
4. **8 facing directions** (S, SE, E, NE, N, NW, W, SW). Draw 5 unique directions (S, SE, E, NE, N)
   and mirror SE/E/NE to make SW/W/NW.
5. Frame size ~400×360, anchor at the feet (`anchor.y ≈ 0.92`), per-direction center offset so the
   character does not jitter when turning. Display downscaled with smooth filtering; character is
   ~90–110 px tall on a 1080p screen (small character, big world).
6. Soft elliptical ground shadow drawn in code under every actor.

## Screens (front-end) — every screen finished and polished
1. **Boot/loading**: painted splash, logo, progress bar shaped like a lantern filling with light,
   rotating Thai tips.
2. **Title**: wide painted village-at-dusk vista with animated fireflies and drifting clouds, game
   logo (original), "แตะเพื่อเริ่ม / Tap to start", settings + language buttons, version line.
3. **Login**: parchment card over the title scene — "Play as guest" and username/password
   (local only for now, hashed with a simple salt, clearly marked as local), remember-me, TH/EN toggle,
   friendly error states.
4. **Character select**: up to 3 slots; selected character shown large standing on a painted stage
   with idle animation; name, level, map; buttons: Create, Delete (with confirm), Enter game.
5. **Character create**: big live preview that rotates through the 8 directions and can play walk /
   attack; tabs for body, hair style, hair color, skin, outfit tint; name field with validation
   (2–16 chars, Thai/English); class card for Wayfarer showing role, difficulty and stat preview
   (STR/AGI/VIT/INT/DEX/LUK); "Create & enter".
6. Transitions: panels fade/slide 180–260 ms, buttons press-squash, respect `prefers-reduced-motion`.

## The one map: "Wickhollow" (หมู่บ้านวิกฮอลโลว์) + its meadow
- One large open map (≈ 4–6 screens wide): a lantern village center (well, notice board, item
  shop NPC, healer NPC, 2–3 houses, bridge over a stream) opening onto a meadow/forest-edge hunting
  area. Painted terrain layers + placed props (trees, fences, lanterns, flowers) with y-sorting so
  actors walk behind/in front of props. Collision on houses, water, trees.
- Day/night cycle (~10 min) with a night color grade and glowing lanterns/fireflies.
- Camera follows the player smoothly; clamp at map edges; minimap.
- **3 monster types** in the meadow, each with idle/walk/attack/hit/die frames in 4–8 directions:
  a moss slime, a mushroom critter, a grumpy boar (mini-boss, rare spawn). Respawn timers, simple
  aggro/leash AI.
- **2 NPCs** with dialogue: Village Elder (gives a 3-step starter quest chain) and Shopkeeper
  (buy/sell potions and a starter sword upgrade).

## Gameplay (classic click-to-fight)
- Click a monster → walk to it and auto-attack; click ground or WASD/arrows to move; tap-to-move on
  mobile plus a virtual joystick.
- Hotbar with 4 Wayfarer skills (e.g. Shield Bash stun, Spin Slash AoE, Guard buff, Rallying Light
  heal) with cooldowns, SP cost and visible effects.
- Big punchy damage numbers, crits, hit flash, small screen shake on crits.
- EXP, Base Level up to 15 in this slice, stat points (STR/AGI/VIT/INT/DEX/LUK) and skill points.
- Loot drops with pickup, inventory grid, equip weapon/armor (equipment shows on the character if
  feasible; otherwise stat-only for this phase and note it).
- Death → respawn at the village lantern.

## HUD (modern classic-MMO layout)
Character frame + HP/SP/EXP bars top-left, quest tracker under it, minimap top-right with map name
and clock, hotbar bottom-center, chat/system log bottom-left, menu buttons (character, inventory,
skills, quest, settings) bottom-right, AUTO-attack toggle. Name plates and HP bars over actors.
Must scale cleanly from 360 px phone width to 2560 px desktop.

## Deliverables / definition of done
- Playable flow: boot → title → login → character select → create → enter map → fight → level up →
  finish the starter quest → save → reload and continue.
- Runs at 60 fps on a mid laptop; no console errors.
- Playwright screenshots of every screen (desktop 1920×1080 and phone 390×844) in
  `docs/screenshots/phase-1/`, and a short `PHASE_1_REPORT.md` describing what was built, what is
  placeholder, and what to do next.
- Clean README with run/build instructions.

Work in one branch, commit in logical steps, and open one PR when done.
