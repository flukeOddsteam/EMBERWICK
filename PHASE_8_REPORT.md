# EMBERWICK Phase 8 — รายงานงานภาพ

## ผลงาน

- วาดชีตไอคอนของเดิมใหม่ครบ 6 ชิ้นในลำดับ 3×2: ขนมปัง field-bread, ดาบ scout-blade, เสื้อ reed-vest, เครื่องราง Moonbristle, healing potion และ generic loot ใช้เส้นสีน้ำตาลเข้ม เงาเซล 3–4 โทน และพื้นหลังโปร่งใส
- รีแพ็กเป็น atlas 96×96 ต่อช่องโดยใช้ชื่อเฟรมเดิมใน `public/art/ui/items.json`; ตรวจครบทั้ง 6 ชื่อ
- แทนที่กระเบื้องน้ำด้วยภาพการ์ตูน 512×512 สีแบน มีเส้นระลอกและประกาย และบังคับให้ขอบซ้าย/ขวาและบน/ล่างตรงกันพอดี เพื่อให้ต่อซ้ำโดยไม่มีรอยต่อ
- ปรับ `scripts/toonify-art.py` ให้เส้นขอบนอกของพุ่มและพืชเล็กบางลงครึ่งหนึ่ง (ประมาณ 1–1.4 พิกเซลที่ขนาดแสดงผล) โดยคงเส้นหมึกและน้ำหนักเดิมของอาคาร ต้นไม้ และรั้ว แล้วสร้าง props และ manifest ใหม่
- รัน `scripts/capture-menu-backdrop.mjs` ด้วย Chromium ที่ติดตั้งอยู่ และอัปเดตภาพพื้นหลังเมนู
- เพิ่มชีตเทียบก่อน/หลังของไอคอน น้ำ และพืชที่ `docs/screenshots/phase-8/contact-sheets/`
- จับภาพด้วย Playwright สำหรับเมนู หมู่บ้าน และช่องเก็บของทั้งเดสก์ท็อปและมือถือที่ `docs/screenshots/phase-8/`

## การตรวจสอบ

- `npm run build` — ผ่าน
- `npm test` — ผ่าน 9 tests
- `npm run map:validate` — ผ่าน: 625 props, 289 blocking footprints, spawn reaches meadow
- ตรวจ `water.png` 512×512 และความต่างสีเฉลี่ยระหว่างขอบตรงข้ามเป็น 0 ทั้งแนวนอนและแนวตั้ง
- `npm run screenshots` เริ่มจับภาพได้ แต่สคริปต์หยุดด้วย assertion เดิมที่คาดหวัง props 800 รายการและให้ sky เป็น scene layer สุดท้าย; แผนที่บน `main` ปัจจุบันตรวจผ่านที่ 625 props และลำดับ layer ไม่ตรงกับ assertion นั้น จึงจับภาพที่ต้องการซ้ำด้วย Playwright โดยข้ามเฉพาะ assertion สองข้อนี้ โดยไม่แก้เกมโค้ด
- การสุ่มตัวอย่างระหว่างจับภาพรายงาน 1 FPS บนเดสก์ท็อปและ 8 FPS บนมือถือใน headless Chromium พร้อม GPU readback stalls; ไม่ได้แก้ engine เพราะขอบเขต Phase 8 เป็นงานภาพ

## สิ่งที่ตัด

- ไม่มีการตัดงานภาพตามขอบเขต Phase 8

# EMBERWICK Phase 8 — Art Report

## Delivered

- Repainted the existing 3×2 item atlas with six original icons in the same order: field bread, scout blade, reed vest, Moonbristle Charm, healing potion and generic loot. The art uses warm dark outlines, 3–4 tone cel shading and transparent background.
- Repacked the atlas as 96×96 frames with the existing names in `public/art/ui/items.json`; verified all six frame names.
- Replaced water with a 512×512 flat-color cartoon tile with simple ripples and sparkles. Opposite edges are pixel-matched for seamless tiling.
- Updated `scripts/toonify-art.py` to halve outer silhouette outlines on bushes and small plants (about 1–1.4 display pixels), preserving inner ink and existing building, tree and fence outline weights; rebuilt props and manifest.
- Ran `scripts/capture-menu-backdrop.mjs` with the installed Chromium executable and refreshed the menu backdrop.
- Added before/after icon, water and plant contact sheets under `docs/screenshots/phase-8/contact-sheets/`.
- Captured Playwright screenshots of the menu, village and inventory on desktop and phone under `docs/screenshots/phase-8/`.

## Verification

- `npm run build` — passed.
- `npm test` — passed, 9 tests.
- `npm run map:validate` — passed: 625 props, 289 blocking footprints, spawn reaches meadow.
- Verified `water.png` is 512×512 and mean color difference between opposite edges is 0 on both axes.
- `npm run screenshots` began capturing but stopped at existing assertions requiring 800 props and sky as the final scene layer. The current `main` map validates at 625 props and its layer order differs from that assertion. Re-captured the requested views with Playwright while bypassing only those two assertions; no game code was changed.
- The screenshot run sampled 1 FPS on desktop and 8 FPS on phone in headless Chromium, with GPU readback stalls. The engine was left untouched because Phase 8 is art-only.

## Cuts

- No Phase 8 art scope was cut.
