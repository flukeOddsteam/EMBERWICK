# เฟส 9.1 — แก้สเกลและดีไซน์ผู้พเนจร

## แก้ไขแล้ว

- วาดชีตอ้างอิงและ source sheets ใหม่ให้ตรงกัน: หมวกหนังนิ่มสีน้ำตาล ไม่มีเขา/ห่วงโลหะ, ผมบ๊อบสีน้ำตาลเข้มทรงเดิมทุกเฟรม, โคมอำพันดวงเล็กห้อยจากเข็มขัด, เสื้อคลุมเขียว โล่ไม้ และดาบสั้น
- ปรับทุกเฟรมลงในขนาดภาพและกริด source เดิม พร้อมกำหนดความสูงภาพจริงร่วมกันต่อท่า ก่อนเรียกตัวแพ็กเกอร์ ซึ่งยังใช้สเกลร่วมของแต่ละท่าแทนการเติมแต่ละ cell ให้เต็มแยกกัน
- ปรับเฟรมเดินที่เคยกระโดดจาก 284–317 px ให้คงที่ 318 px ในทุกทิศ พร้อมคงการขยับเท้าและ bob เล็กน้อย
- รักษาการยุบตัวตามท่าล้มไว้เป็นการเปลี่ยนรูปทรงโดยเจตนา เฟรมล้มที่ 4–5 จึงเตี้ยลงตามลำดับ
- สร้าง contact sheets ก่อน/หลังใหม่ครบ 7 ท่าและ 8 ทิศ รวมถึงภาพเลือกตัวละคร หมู่บ้าน และการทดสอบ recolor 3 ลุค

## ตรวจวัดความสูงที่มองเห็น

วัดจาก alpha ที่มากกว่า 24 ภายในทุก frame cell ของ atlas ที่แพ็กแล้ว; ตัวเลขเป็นพิกเซล ไม่รวมขนาด cell โปร่งใส รอบนี้เฟรมเดิน E ได้ 318, 318, 318, 318, 318, 318 px แทน 284, 286, 287, 286, 317, 287 px. ความต่างของแต่ละท่าไม่เกิน 4% ยกเว้นช่วงตัวละครล้มซึ่งเป็นท่าที่ตั้งใจย่อตัว

### ยืน / Idle — 318–318 px visible, spread 0.0%

| Direction | Frame heights (px) |
|---|---|
| S | 318, 318, 318, 318 |
| SE | 318, 318, 318, 318 |
| E | 318, 318, 318, 318 |
| NE | 318, 318, 318, 318 |
| N | 318, 318, 318, 318 |
| NW | 318, 318, 318, 318 |
| W | 318, 318, 318, 318 |
| SW | 318, 318, 318, 318 |

### เดิน / Walk — 318–318 px visible, spread 0.0%

| Direction | Frame heights (px) |
|---|---|
| S | 318, 318, 318, 318, 318, 318 |
| SE | 318, 318, 318, 318, 318, 318 |
| E | 318, 318, 318, 318, 318, 318 |
| NE | 318, 318, 318, 318, 318, 318 |
| N | 318, 318, 318, 318, 318, 318 |
| NW | 318, 318, 318, 318, 318, 318 |
| W | 318, 318, 318, 318, 318, 318 |
| SW | 318, 318, 318, 318, 318, 318 |

### โจมตี / Attack — 316–318 px visible, spread 0.6%

| Direction | Frame heights (px) |
|---|---|
| S | 318, 317, 318, 318, 318, 318 |
| SE | 318, 318, 318, 318, 318, 318 |
| E | 316, 318, 316, 316, 318, 318 |
| NE | 318, 318, 317, 318, 318, 318 |
| N | 318, 318, 318, 318, 316, 318 |
| NW | 318, 318, 317, 318, 318, 318 |
| W | 316, 318, 316, 316, 318, 318 |
| SW | 318, 318, 318, 318, 318, 318 |

### ใช้สกิล / Skill — 318–318 px visible, spread 0.0%

| Direction | Frame heights (px) |
|---|---|
| S | 318, 318, 318, 318, 318, 318 |
| SE | 318, 318, 318, 318, 318, 318 |
| E | 318, 318, 318, 318, 318, 318 |
| NE | 318, 318, 318, 318, 318, 318 |
| N | 318, 318, 318, 318, 318, 318 |
| NW | 318, 318, 318, 318, 318, 318 |
| W | 318, 318, 318, 318, 318, 318 |
| SW | 318, 318, 318, 318, 318, 318 |

### ถูกโจมตี / Hit — 318–318 px visible, spread 0.0%

| Direction | Frame heights (px) |
|---|---|
| S | 318, 318 |
| SE | 318, 318 |
| E | 318, 318 |
| NE | 318, 318 |
| N | 318, 318 |
| NW | 318, 318 |
| W | 318, 318 |
| SW | 318, 318 |

### ล้ม / Die — 212–318 px visible, spread 33.3%

| Direction | Frame heights (px) |
|---|---|
| S | 318, 318, 317, 248, 212 |
| SE | 318, 317, 316, 250, 212 |
| E | 318, 318, 316, 248, 212 |
| NE | 318, 318, 316, 250, 212 |
| N | 318, 318, 318, 250, 212 |
| NW | 318, 318, 316, 250, 212 |
| W | 318, 318, 316, 248, 212 |
| SW | 318, 317, 316, 250, 212 |

### นั่ง / Sit — 317–318 px visible, spread 0.3%

| Direction | Frame heights (px) |
|---|---|
| S | 318, 318 |
| SE | 318, 317 |
| E | 318, 318 |
| NE | 318, 318 |
| N | 318, 318 |
| NW | 318, 318 |
| W | 318, 318 |
| SW | 318, 317 |


## ตรวจสอบ

- `node scripts/process-painted-assets.mjs` — ผ่าน; ชื่อเฟรม, cell sizes, anchor 0.5/0.92, จำนวนเฟรม และ 5 ทิศที่วาดคงเดิม
- `npm run build` — ผ่าน
- `npm test` — ผ่าน 9/9
- `npm run map:validate` — ผ่าน
- ทดสอบหน้า create ด้วย 3 ชุดสีจริง โดยหมุนกลับทิศเดียวกันก่อนจับภาพเพื่อยืนยันผม ผิว และเสื้อคลุมเปลี่ยนสีได้

## ไฟล์ภาพ

- `docs/screenshots/phase-9/before/` และ `after/` — contact sheets ครบทุกท่า/ทิศ
- `docs/screenshots/phase-9/recolor-test-sheet.png` และ `recolor-looks/` — ทดสอบสี 3 ลุค
- `docs/screenshots/phase-9/character-select-desktop.png`
- `docs/screenshots/phase-9/village-wayfarer-npcs-desktop.png`

# Phase 9.1 — Wayfarer scale and design fixes

## Changes

- Repainted the reference and source sheets to one consistent design: a soft brown leather cap with no horns or metal loop, the same dark chestnut bob in every frame, a small amber lantern hanging from the belt, a green cloak, wooden shield and short sword.
- Kept the original source canvas dimensions and grid. Set a common visible silhouette height per move before packing, so the packer retains its shared move scale instead of filling each cell independently.
- Removed the walk-cycle size pop: all walk facings and frames now measure 318px high. The former E sequence was 284, 286, 287, 286, 317, 287px.
- Retained intentional collapse in the final die poses; those are listed as the only move with a height spread above 4%.
- Regenerated all after contact sheets, character-select and village screenshots, and the three-look recolor comparison.

## Verification

- `node scripts/process-painted-assets.mjs` — passed; names, cell sizes, 0.5/0.92 anchor, frame counts and five authored facings remain unchanged.
- `npm run build` — passed.
- `npm test` — passed, 9/9.
- `npm run map:validate` — passed.
- Tested three live character-create recolor looks, returning the turntable to the same facing before capture.

The full per-frame visible-height table above lists all moves and directions. Idle, walk, skill, hit, attack and sit remain within 4%; die intentionally contracts through its collapse frames.
