# เฟส 9.2 — แก้ทิศ NE และจังหวะเดิน

## แก้ไขแล้ว

- วาดแถว NE ใหม่ครบทั้ง 7 ท่าให้เป็นมุมหลังสามส่วน: เห็นด้านหลังหมวกและผม เสื้อคลุมปิดแผ่นหลัง และไม่เห็นดวงตา; แพ็กเกอร์สะท้อนภาพ NE ไปเป็น NW
- ปรับท่าเดินด้วยการขยับช่วงลำตัวเหนือเท้าใน source pose โดยคงความกว้างของศีรษะและจุดยึดเท้า แพ็กเกอร์ใช้สเกลร่วมหนึ่งค่าในแต่ละท่า คำนวณจากเฟรมที่สูงที่สุด
- ความสูงภาพเดินในทุกทิศเป็น 311/314/318 px สำหรับ contact/down/passing ตามลำดับ จึงมีจังหวะยกตัว 7 px โดยหัวไม่กระโดดตามสเกล
- ตรวจความกว้าง head band แยกทุกทิศ; การกระจายของเฟรมอยู่ในช่วง 0.59–2.45% ต่ำกว่าเป้าหมายประมาณ 3%
- สร้าง contact sheets หลังแก้ครบทุกท่าและทุกทิศ และจับภาพหน้าเลือกตัวละครกับฉากหมู่บ้านที่หัน NE

## ความสูง alpha ที่มองเห็นต่อเฟรม

วัดใน atlas ที่แพ็กแล้ว โดยนับ alpha มากกว่า 24; แต่ละแถวเรียงตามหมายเลขเฟรม 0 เป็นต้นไป ตัวเลขเป็นพิกเซล ความเปลี่ยนแปลงช่วงยุบตัวใน die เป็นท่าที่ตั้งใจ

| ท่า | ทิศ | ความสูงต่อเฟรม (px) |
|---|---|---|
| Idle | S | 318, 318, 318, 318 |
| Idle | SE | 318, 318, 318, 318 |
| Idle | E | 318, 318, 318, 318 |
| Idle | NE | 316, 318, 318, 315 |
| Idle | N | 318, 318, 318, 318 |
| Idle | NW | 316, 318, 318, 315 |
| Idle | W | 318, 318, 318, 318 |
| Idle | SW | 318, 318, 318, 318 |
| Walk | S | 311, 314, 318, 311, 314, 318 |
| Walk | SE | 311, 314, 318, 311, 314, 318 |
| Walk | E | 311, 314, 318, 311, 314, 318 |
| Walk | NE | 311, 314, 318, 311, 314, 318 |
| Walk | N | 311, 314, 318, 311, 314, 318 |
| Walk | NW | 311, 314, 318, 311, 314, 318 |
| Walk | W | 311, 314, 318, 311, 314, 318 |
| Walk | SW | 311, 314, 318, 311, 314, 318 |
| Attack | S | 318, 317, 318, 318, 318, 318 |
| Attack | SE | 318, 318, 318, 318, 318, 318 |
| Attack | E | 316, 318, 316, 316, 318, 318 |
| Attack | NE | 315, 315, 318, 313, 316, 318 |
| Attack | N | 318, 318, 318, 318, 316, 318 |
| Attack | NW | 315, 315, 318, 313, 316, 318 |
| Attack | W | 316, 318, 316, 316, 318, 318 |
| Attack | SW | 318, 318, 318, 318, 318, 318 |
| Skill | S | 318, 318, 318, 318, 318, 318 |
| Skill | SE | 318, 318, 318, 318, 318, 318 |
| Skill | E | 318, 318, 318, 318, 318, 318 |
| Skill | NE | 318, 315, 313, 316, 311, 315 |
| Skill | N | 318, 318, 318, 318, 318, 318 |
| Skill | NW | 318, 315, 313, 316, 311, 315 |
| Skill | W | 318, 318, 318, 318, 318, 318 |
| Skill | SW | 318, 318, 318, 318, 318, 318 |
| Hit | S | 318, 318 |
| Hit | SE | 318, 318 |
| Hit | E | 318, 318 |
| Hit | NE | 318, 318 |
| Hit | N | 318, 318 |
| Hit | NW | 318, 318 |
| Hit | W | 318, 318 |
| Hit | SW | 318, 318 |
| Die | S | 318, 318, 317, 248, 212 |
| Die | SE | 318, 317, 316, 250, 212 |
| Die | E | 318, 318, 316, 248, 212 |
| Die | NE | 318, 280, 247, 202, 146 |
| Die | N | 318, 318, 318, 250, 212 |
| Die | NW | 318, 280, 247, 202, 146 |
| Die | W | 318, 318, 316, 248, 212 |
| Die | SW | 318, 317, 316, 250, 212 |
| Sit | S | 318, 318 |
| Sit | SE | 318, 317 |
| Sit | E | 318, 318 |
| Sit | NE | 318, 318 |
| Sit | N | 318, 318 |
| Sit | NW | 318, 318 |
| Sit | W | 318, 318 |
| Sit | SW | 318, 317 |

## ความกว้างศีรษะในท่าเดิน

วัดแถบศีรษะด้านบนภายในกรอบกึ่งกลางของแต่ละ cell; เฟรมเรียง 0–5

| ทิศ | ความกว้างต่อเฟรม (px) | ช่วงต่าง |
|---|---|---|
| S | 169, 170, 168, 170, 170, 169 | 1.18% |
| SE | 168, 168, 170, 171, 171, 169 | 1.77% |
| E | 165, 165, 166, 166, 163, 162 | 2.43% |
| NE | 157, 158, 158, 157, 160, 159 | 1.90% |
| N | 169, 169, 169, 167, 169, 170 | 1.78% |
| NW | 157, 158, 158, 157, 160, 159 | 1.90% |
| W | 165, 165, 166, 166, 163, 162 | 2.43% |
| SW | 168, 168, 170, 171, 171, 169 | 1.77% |

## ตรวจสอบ

- `node scripts/process-painted-assets.mjs` — ผ่าน; โครง atlas, ชื่อเฟรม, 8 ทิศ, anchor 0.5/0.92 และ padding เดิมคงอยู่
- `npm run build` — ผ่าน
- `npm test` — ผ่าน 9/9
- `npm run map:validate` — ผ่าน
- Playwright: อัปเดตภาพหน้าเลือกตัวละครและฉากหมู่บ้านโดยให้ผู้เล่นเคลื่อนไปทาง NE

ภาพเปรียบเทียบครบทุกท่าและทิศอยู่ที่ `docs/screenshots/phase-9/before/` และ `docs/screenshots/phase-9/after/` ภาพ Playwright อยู่ที่ `character-select-desktop.png` และ `village-wayfarer-npcs-desktop.png`

# Phase 9.2 — NE facing and walk timing fixes

## Changes

- Repainted the NE source row for all seven moves as a rear three-quarter view: the back of the cap and hair are visible, the cloak covers the back, and the eyes are hidden. The packer mirrors NE to NW.
- Added the walk rise in the source poses by moving the upper body relative to anchored feet while preserving head width. The packer continues to use one common scale per move, computed from its tallest frame.
- Walk visible heights are 311/314/318 px for contact/down/passing across all eight directions, for a 7 px rise without a scale pop.
- Measured the head band in every walk frame and facing; per-facing spread is 0.59–2.45%, within the approximately 3% target.
- Regenerated after contact sheets for every move and facing, plus Playwright character-select and village captures with the player facing NE.

The complete per-frame alpha-height table and per-facing head-width measurements appear above. Die frames intentionally shrink through the collapse pose.

## Verification

- `node scripts/process-painted-assets.mjs` — passed; atlas layout, frame names, eight directions, 0.5/0.92 anchor and padding are preserved.
- `npm run build` — passed.
- `npm test` — passed, 9/9.
- `npm run map:validate` — passed.
- Playwright captured character select and Wickhollow with the player moving NE.
