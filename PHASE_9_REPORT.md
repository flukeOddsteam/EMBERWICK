# เฟส 9 — วาดผู้พเนจรใหม่

## สิ่งที่เปลี่ยน

- วาดแผ่นอ้างอิงและชีตต้นฉบับทั้ง 7 ท่าใหม่ให้เป็นภาพการ์ตูนเส้นหนาสีน้ำตาลเข้ม เงาเซล 3–4 โทน และสีอิ่มขึ้น โดยคงตัวละครหมวกหนัง เครื่องรางโคม เสื้อคลุมเขียว โล่ไม้ และดาบสั้น
- คงขนาดภาพ กริด จำนวนเฟรม ชื่อแอตลาส และจุดยึดเท้าเดิม วาดทิศ S/SE/E/NE/N และให้ตัวประมวลผลกลับด้าน SW/W/NW
- ปรับสีพื้นของผม ผิว และเสื้อคลุมให้เข้ากับกฎ recolor ตามเฉดแนวตั้งของเกม อุปกรณ์และหมวกยังคงใช้สีของตนเอง
- เพิ่มภาพเทียบก่อน/หลังครบทุกท่าและทิศ, ชีตทดสอบสี 3 แบบ, ภาพหน้าเลือกตัวละคร และภาพหมู่บ้านที่ผู้พเนจรอยู่ข้าง NPC

## แอตลาส

| ท่า | เฟรมต่อทิศ | ขนาด cell |
|---|---:|---:|
| ยืน / Idle | 4 | 400×360 |
| เดิน / Walk | 6 | 400×360 |
| โจมตี / Attack | 6 | 480×420 |
| ใช้สกิล / Skill | 6 | 480×420 |
| ถูกโจมตี / Hit | 2 | 400×360 |
| ล้ม / Die | 5 | 400×360 |
| นั่ง / Sit | 2 | 400×360 |

## ตรวจสอบ

- `node scripts/process-painted-assets.mjs` — ผ่าน สร้างครบ 8 ทิศตามจำนวนเฟรมเดิม
- `npm run build` — ผ่าน
- `npm test` — ผ่าน 9/9
- `npm run map:validate` — ผ่าน: 625 props, 289 collision footprints, จุดเกิดเชื่อมถึง meadow
- ทดสอบ recolor ใน preview จริงสามชุดสี โดยจัดทิศผู้พเนจรให้ตรงกันก่อนบันทึกภาพใน `docs/screenshots/phase-9/recolor-looks/`

## สิ่งที่ยังไม่เสร็จ

ไม่มีรายการที่ตัดออกจากขอบเขตเฟสนี้

# Phase 9 — Cartoon Wayfarer repaint

## Changes

- Repainted the reference sheet and all seven move sheets in a crisp cartoon style with a bold warm-dark outline, 3–4 tone cel shading and a more saturated palette. The design keeps the leather cap, lantern charm, green cloak, wooden shield and short sword.
- Preserved image dimensions, grids, frame counts, atlas names and foot anchors. S/SE/E/NE/N are authored; the processor mirrors SW/W/NW.
- Tuned the hair, skin and cloak base colors for the game’s vertical-band hue recolor rules while keeping the cap and equipment in distinct colors.
- Added before/after contact sheets for every move and facing, a three-look recolor comparison, a character-select screenshot, and a village screenshot with the Wayfarer beside NPCs.

## Atlases

| Move | Frames per facing | Cell size |
|---|---:|---:|
| Idle | 4 | 400×360 |
| Walk | 6 | 400×360 |
| Attack | 6 | 480×420 |
| Skill | 6 | 480×420 |
| Hit | 2 | 400×360 |
| Die | 5 | 400×360 |
| Sit | 2 | 400×360 |

## Verification

- `node scripts/process-painted-assets.mjs` — passed; all 8 directions repacked with the existing frame counts.
- `npm run build` — passed.
- `npm test` — passed, 9/9.
- `npm run map:validate` — passed: 625 props, 289 blocking footprints, spawn reaches meadow.
- The recolor test uses live character-create previews in three looks, returning the turntable to the same facing before capture. Individual screenshots are in `docs/screenshots/phase-9/recolor-looks/`.

## Cuts

None.
