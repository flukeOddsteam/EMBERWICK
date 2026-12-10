# เฟส 12 — ปรับทิศทางและการเดิน

## สิ่งที่แก้ไข

- Wayfarer: กลับด้านภาพต้นทาง E และ SE ในทุกท่า ก่อนสร้าง W และ SW จากภาพสะท้อน ทำให้ E/SE หันขวา และ W/SW หันซ้าย โดยคงชื่อเฟรม กริด จำนวนเฟรม และตำแหน่งเท้าเดิม
- มอนสเตอร์: แก้การแพ็ก Mossling, Mushcap และ Bramble Boar ให้ E/SE หันขวา และ W/SW หันซ้าย ตรวจภาพหน้าและด้านข้างของแต่ละตัว; Elder และ Shopkeeper ไม่เปลี่ยน
- อินพุต: คลิกขวาไม่สั่งเดิน และเมนูเบราว์เซอร์บนแคนวาสถูกป้องกัน; คลิกซ้ายเพื่อเดิน; กดค้างและลากจะอัปเดตเป้าหมายตามเคอร์เซอร์ และปล่อยแล้วหยุดทันที
- ผลตอบรับ: แสดงวงแหวนเล็กสีอำพันที่จุดคลิกและฝุ่นการ์ตูนที่จังหวะเท้าลง
- เพิ่ม `npm run test:phase12` สำหรับเรนเดอร์ atlas ใน Playwright และตรวจพิกเซลบนใบหน้า/ปากกระบอกในแต่ละทิศ รวมการทดสอบอินพุตเมาส์จริง

## ภาพตรวจสอบ

- ก่อน: [ผู้พเนจร](docs/screenshots/phase-12/before/wayfarer-idle.png), [Mossling](docs/screenshots/phase-12/before/mossling-idle.png), [Mushcap](docs/screenshots/phase-12/before/mushcap-idle.png), [Bramble Boar](docs/screenshots/phase-12/before/bramble-boar-idle.png)
- หลัง: [contact sheet ทุกทิศ](docs/screenshots/phase-12/after/facing-contact.png), [เกมและวงแหวนจุดคลิก](docs/screenshots/phase-12/after/desktop-village-click-marker.png), [รายละเอียดวงแหวน](docs/screenshots/phase-12/after/desktop-marker-detail.png), [ฝุ่นก้าวเท้า](docs/screenshots/phase-12/after/desktop-footstep-detail.png), [เกมบนมือถือ](docs/screenshots/phase-12/after/phone-village-input.png)

## การตรวจสอบ

- `npm run build` — ผ่าน
- `npm test` — ผ่าน
- `npm run map:validate` — ผ่าน
- `npm run test:phase12` — ผ่าน: ทดสอบ 8 ทิศของ Wayfarer และมอนสเตอร์ 3 ตัว; คลิกขวาไม่ขยับ; คลิกซ้ายแสดงวงแหวนและเดินพร้อมเกิดฝุ่นก้าวเท้า; ลากเปลี่ยนเป้าหมาย 9 ครั้งและหยุดเมื่อปล่อย

# Phase 12 — Facing and walking polish

## Changes

- Wayfarer: horizontally flipped the original E and SE source frames in all seven moves before deriving mirrored W and SW. E/SE now face right and W/SW face left; frame names, grids, counts, and feet placement remain unchanged.
- Monsters: corrected Mossling, Mushcap, and Bramble Boar atlas packing so E/SE face right and W/SW face left. Checked each face and profile; Elder and Shopkeeper mappings remain unchanged.
- Input: right click no longer issues movement and the browser context menu is prevented on the canvas. Left click moves. Holding and dragging retargets to the cursor, and release stops movement immediately.
- Feedback: added a small amber ground ring at the clicked point and rounded cartoon dust puffs on footfalls.
- Added `npm run test:phase12`: Playwright renders each atlas facing and checks face/snout pixel direction, with real mouse tests for click, drag, and release.

## Screenshots

- Before contact sheets: [Wayfarer](docs/screenshots/phase-12/before/wayfarer-idle.png), [Mossling](docs/screenshots/phase-12/before/mossling-idle.png), [Mushcap](docs/screenshots/phase-12/before/mushcap-idle.png), [Bramble Boar](docs/screenshots/phase-12/before/bramble-boar-idle.png).
- After: [all facings contact sheet](docs/screenshots/phase-12/after/facing-contact.png), [desktop click marker](docs/screenshots/phase-12/after/desktop-village-click-marker.png), [marker close-up](docs/screenshots/phase-12/after/desktop-marker-detail.png), [footstep dust close-up](docs/screenshots/phase-12/after/desktop-footstep-detail.png), [phone gameplay](docs/screenshots/phase-12/after/phone-village-input.png).

## Verification

- `npm run build` — passed
- `npm test` — passed
- `npm run map:validate` — passed
- `npm run test:phase12` — passed: all 8 facings for the Wayfarer and three monsters; right click did not move; left click showed the ring, walked, and emitted a footstep puff; drag retargeted 9 times and stopped on release.
