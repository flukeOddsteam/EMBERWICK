# EMBERWICK ระยะที่ 7 — รายงานงานภาพ / Phase 7 art report

## ภาษาไทย

### ขอบเขตและงานที่ทำ

วาดอาคารและพร็อพหมู่บ้านใหม่ให้เป็นภาพการ์ตูนคมชัด เข้ากับต้นไม้และตัวละคร Phase 6 งานภาพทั้งหมดเป็นต้นฉบับ ใช้เส้นขอบสีน้ำตาลเข้ม `#2b2118` การลงเงาแบบเซล 3-4 ระดับ สีอิ่ม และพื้นหลังโปร่งใส โดยไม่มีเงาพื้นที่วาดติดมา

- **อาคาร:** `elder-house`, `shop-cottage`, `flower-cottage`, `shop-awning` ประตูของบ้านทั้งสามยังอยู่กึ่งกลางด้านล่าง และ footprint ใน manifest คงเดิม
- **พร็อพหมู่บ้าน:** `well`, `notice-board`, `lantern-post`, `lantern-curve`, `fence-rail`, `fence-woven`, `fence-straight`, `fence-corner`, `crate`, `crate-stack`, `barrel`, `flower-planter`, `flower-barrel`, `bridge`
- **พร็อพเสริม:** `stone-edging`
- **พุ่มไม้:** `bush-small`, `bush-medium`, `bush-large`, `bush-flowering`
- **พืชขนาดเล็ก:** `grass-tuft`, `grass-tall`, `grass-yellow-flowers`, `clover`, `daisies-small`, `daisies-large`, `bluebell-patch`, `meadow-flowers`, `fern`, `mushrooms`, `reeds`, `cattails` ความสูงใน manifest อยู่ที่ 32-86 px

เก็บชีตภาพต้นฉบับไว้ที่ `public/world/sources/painted-props/sheets/phase-7-{buildings,village-props,bushes,small-plants}.png` สคริปต์ `scripts/slice-phase7-art.py` แยกภาพ ลบพื้นหลังและเส้นแบ่งชีต จัดตำแหน่งหัวโคม และแพ็กชิ้นรั้วให้ต่อกัน จากนั้นเพิ่มชื่อพร็อพ Phase 7 ใน `SKIP_TOON` เพื่อรักษาสีและแสงเงาที่วาดไว้ โดย `scripts/toonify-art.py` ทำเพียงเก็บขอบโปร่งใส เติมขอบและปรับ manifest

ตำแหน่งกึ่งกลางกระจกโคมหลังแพ็กอยู่ที่ `(0.776, 0.361)` สำหรับ `lantern-post` และ `(0.779, 0.362)` สำหรับ `lantern-curve` ส่วน anchor ชี้ที่ฐานเสา รั้วแนวตรงใช้เสาครึ่งซีกที่ปลายชิ้น ทำให้รางต่อเนื่องและเสาร่วมกันที่ระยะ anchor 150 px

### ภาพก่อนและหลัง

- [ชีตภาพก่อน](docs/screenshots/phase-7/before/contact-sheet.png)
- [ชีตภาพหลัง](docs/screenshots/phase-7/after/contact-sheet.png)
- [ภาพทดสอบรั้วที่ระยะ 150 px](docs/screenshots/phase-7/after/fence-tiling.png)

### การตรวจสอบ

- `PYTHONPATH=/tmp/phase7-python python3 scripts/slice-phase7-art.py` — ผ่าน
- `PYTHONPATH=/tmp/phase7-python python3 scripts/toonify-art.py` — ผ่าน (ติดตั้ง OpenCV ใน `/tmp/phase7-python` โดยไม่เพิ่ม dependency ใน repo)
- `npm run build` — ผ่าน
- `npm test` — ผ่าน 9 tests
- `npm run map:validate` — ผ่าน: 625 props, blocking footprints 289 จุด, spawn เดินถึง meadow ได้
- ไม่แก้ไฟล์ gameplay/runtime หรือไฟล์สร้างและข้อมูลแผนที่ Wickhollow

### สิ่งที่ตัด

ไม่มีการตัดกลุ่มภาพที่ร้องขอ เพิ่ม `stone-edging` เพื่อให้ลายขอบทางเข้ากับพร็อพใหม่ เนื่องจากไม่ได้เปลี่ยนหน้าจอเกม จึงส่งภาพ contact sheet ก่อน/หลังตามที่ขอ

## English

### Scope and changes

Repainted the watercolor-style village buildings and small props as original crisp cartoon art matching the Phase 6 trees and actors. The art uses warm-dark `#2b2118` outlines, 3-4 tone cel shading, saturated colors and transparent backgrounds, with no baked ground shadows.

- **Buildings:** `elder-house`, `shop-cottage`, `flower-cottage`, `shop-awning`. All three cottage doors remain bottom-centred and their manifest footprints are unchanged.
- **Village props:** `well`, `notice-board`, `lantern-post`, `lantern-curve`, `fence-rail`, `fence-woven`, `fence-straight`, `fence-corner`, `crate`, `crate-stack`, `barrel`, `flower-planter`, `flower-barrel`, `bridge`.
- **Additional matching prop:** `stone-edging`.
- **Bushes:** `bush-small`, `bush-medium`, `bush-large`, `bush-flowering`.
- **Small plants:** `grass-tuft`, `grass-tall`, `grass-yellow-flowers`, `clover`, `daisies-small`, `daisies-large`, `bluebell-patch`, `meadow-flowers`, `fern`, `mushrooms`, `reeds`, `cattails`. Manifest heights range from 32 to 86 px.

Original contact sheets are saved under `public/world/sources/painted-props/sheets/phase-7-*.png`. `scripts/slice-phase7-art.py` extracts the sprites, removes sheet backgrounds/dividers, aligns lantern glass and packs fence sections. Phase 7 prop names are in `SKIP_TOON`, preserving their authored palette while `scripts/toonify-art.py` cleans alpha, pads, outlines and updates metadata.

Final packed lantern glass centers are `(0.776, 0.361)` for `lantern-post` and `(0.779, 0.362)` for `lantern-curve`; their anchors point to the post bases. Straight fence pieces share half-posts at their edges so rails meet at 150 px anchor spacing.

### Before and after

- [Before contact sheet](docs/screenshots/phase-7/before/contact-sheet.png)
- [After contact sheet](docs/screenshots/phase-7/after/contact-sheet.png)
- [Fence spacing preview](docs/screenshots/phase-7/after/fence-tiling.png)

### Verification

- `PYTHONPATH=/tmp/phase7-python python3 scripts/slice-phase7-art.py` — passed.
- `PYTHONPATH=/tmp/phase7-python python3 scripts/toonify-art.py` — passed. OpenCV was installed under `/tmp/phase7-python`; no repository dependency was added.
- `npm run build` — passed.
- `npm test` — 9 tests passed.
- `npm run map:validate` — passed: 625 props, 289 blocking footprints, spawn reaches the meadow.
- No gameplay/runtime code or Wickhollow generator/map data was edited.

### Cuts

No requested art group was cut. `stone-edging` was added to match the new path prop style. The game screens did not change, so the requested visual deliverables are before/after contact sheets.
