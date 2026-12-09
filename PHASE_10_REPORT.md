# Phase 10 — รายงานแก้บั๊กจากการทดสอบจริง

ทุกข้อความที่แสดงในเกมใช้ภาษาที่เลือกเพียงภาษาเดียว (ไทยหรืออังกฤษ) และไม่ได้แก้ไขไฟล์ภาพหรือไฟล์สร้างแผนที่

## รายการแก้ไขและการตรวจสอบ

1. **ตัวละครถูกต้นไม้/บ้านบัง:** พร็อพสูงที่ครอบตำแหน่งตัวละครค่อย ๆ ลดความทึบลงจนเหลือประมาณ 40% และค่อย ๆ กลับเป็นปกติเมื่อเดินพ้น ตรวจด้วย Playwright โดยวางตัวละครใต้พร็อพสูงและตรวจค่า alpha ระหว่างเปลี่ยน
2. **แผง HUD บังปุ่มและปิดยาก:** กด Escape เพื่อปิดแผง; กด Escape เมื่อไม่มีแผงเพื่อเปิดเมนู; คลิกพื้นหลังมืดเพื่อปิด; คลิกปุ่ม HUD อื่นเพื่อสลับแผงทันที; เพิ่มปุ่มปิดมุมบนและจำกัดความสูงพร้อมเลื่อนดูเนื้อหา ตรวจการปิด/สลับ/ขอบเขตปุ่มที่ 1280×720 ด้วย Playwright
3. **หน้ากระเป๋า:** ใช้กรอบกระดาษสีอุ่น เส้นเย็บ ช่องไอเท็ม และตัวอักษรใหญ่ขึ้น พร้อมชื่อและจำนวนของไอเท็ม ตรวจจากรูปและขนาดตัวอักษรใน Playwright ทั้งเดสก์ท็อปและโทรศัพท์
4. **ภาษา:** แปล HUD, ชื่อสกิล, ปุ่มเมนู, แท็บแชต, เควสต์, ชื่อมอนสเตอร์, บทสนทนา, ข้อความระบบ และหัวข้อแผงตามภาษาที่เลือก โดยไม่แสดงคำแปลสองภาษาติดกัน ตรวจว่า HUD ภาษาอังกฤษไม่มีอักษรไทยและ HUD ภาษาไทยไม่มีคำอังกฤษในส่วนที่แปล
5. **ค่าสถานะไม่ตรงกัน:** ย้ายค่าสถานะเริ่มต้น `STR 8 / AGI 5 / VIT 7 / INT 3 / DEX 6 / LUK 4` ไปเป็นแหล่งข้อมูลเดียว ใช้ทั้งหน้าสร้าง/เลือกตัวละคร/แผงตัวละคร และย้ายเซฟเก่าที่เป็นค่าพื้นฐานเดิม ตรวจค่าทั้งหน้าสร้างและเลือกด้วย Playwright และเพิ่ม unit test การย้ายเซฟ
6. **เควสต์:** การสนทนากับผู้อาวุโสเท่านั้นที่นับ “คุยกับผู้เฒ่ามาลี”; เควสต์แสงนับเฉพาะมอสลิง 3 ตัวหลังรับเควสต์ และจะรับรางวัลได้เมื่อคุยกับผู้อาวุโสแล้ว ตรวจโดยกำจัดมอนสเตอร์ชนิดอื่น/มอสลิง เปิดบทสนทนาก่อนและหลัง แล้วกดรับรางวัลใน Playwright
7. **บันทึกการต่อสู้:** แสดงจำนวนความเสียหายและชื่อเป้าหมาย เช่น `You hit Mushcap for 12` ตรวจด้วยการโจมตีมอนสเตอร์จริงใน Playwright
8. **เก็บของ:** คลิกถุงของเพื่อเพิ่มเข้ากระเป๋าทันที หรือเดินเข้าใกล้เพื่อเก็บอัตโนมัติ พร้อมข้อความในแชต ตรวจทั้งการคลิกและการเก็บเมื่อเข้าใกล้ด้วย Playwright
9. **เลือกมอนสเตอร์:** ขยายระยะคลิกตามขนาดมอนสเตอร์และติดตามเป้าหมายที่เคลื่อนที่ต่อเนื่องจนโจมตีได้/ตายหรือเลือกตำแหน่งอื่น ตรวจคลิกนอกขอบตำแหน่งศูนย์กลางและยืนยันว่าตัวละครเริ่มไล่ตาม
10. **ปุ่มเดิน/สกิล:** คง Q/W/E/R เป็นสกิลและใช้ปุ่มลูกศรเดินเท่านั้น; เอา A/S/D ออกจากปุ่มเดินเพื่อไม่ให้ชนกับ W (Rallying Light) ตรวจว่า D ไม่เคลื่อนที่, ลูกศรขวาเคลื่อนที่ และ W ใช้ SP
11. **จำเซสชัน:** หน้าเข้าสู่ระบบแสดง “เดินทางต่อ / Continue” เมื่อมีตัวละครที่เลือกไว้ และเปิดโลกได้ทันทีหลังรีโหลด ตรวจการรีโหลดและกลับเข้าเกมด้วย Playwright
12. **หน้าสร้างตัวละครบนจอเล็ก:** จำกัดความสูงแผงรายละเอียดให้เลื่อนได้ แก้ความกว้างช่องชื่อ และทำให้ปุ่มสร้างเลื่อนเข้าถึงได้ที่ 1280×720 และ 390×844 ตรวจ bounding box ก่อนกดปุ่มและบันทึกภาพก่อน/หลังเลื่อน
13. **เวลาในเกม:** บันทึกนาทีในโลกกับเวลาบันทึกล่าสุด แล้วคำนวณต่อจากเซฟเดิมเมื่อเปิดเกมอีกครั้ง; แสงกลางวัน/กลางคืนใช้เวลาเดียวกัน ตรวจว่าเวลาที่บันทึกและเวลาหลังรีโหลดไม่ลดลง
14. **แถบ EXP:** เอาข้อความจิ๋วบนแถบเหนือฮอตบาร์ออก และเพิ่มความสูงแถบ ตรวจว่าไม่มีป้ายข้อความจิ๋วเหนือฮอตบาร์ใน Playwright

## ภาพหน้าจอ

ภาพก่อนแก้และหลังแก้อยู่ใน [`docs/screenshots/phase-10/`](docs/screenshots/phase-10/) แบ่งเป็น `before/` และ `after/` มีภาพล็อกอิน, สร้าง/เลือกตัวละคร, หมู่บ้านภาษาไทย/อังกฤษ, กระเป๋า, แผงตัวละคร/สกิล/เควสต์/แผนที่/เมนู และมุมมองโทรศัพท์

## การตรวจสอบ

- `node scripts/phase-10-playwright.mjs` — Playwright scenarios 1–14
- `npm test` — 10 tests ผ่าน
- `npm run build` — ผ่าน
- `npm run map:validate` — ผ่าน: 625 props, 289 blocking footprints, spawn ไป meadow ได้

# Phase 10 — Real Playtest Bug Fixes

All in-game text follows the selected language (Thai or English). No image files or map-generation files were changed.

## Fixes and verification

1. **Hero occlusion:** Tall props that cover the hero smoothly fade toward 40% opacity, then return to full opacity when the hero clears them. Playwright positioned the hero under a tall prop and checked its interpolated alpha.
2. **Modal HUD panels:** Escape closes a panel and opens Menu when none is open; clicking the scrim closes it; HUD buttons switch panels directly. Added a top-right close control and a scrollable height bound. Playwright checked switching, Escape, scrim dismissal, and the close control at 1280×720.
3. **Inventory styling:** Replaced the plain white appearance with a warm parchment card, stitched border, item slots, larger readable names, and quantities. Verified on desktop and phone screenshots and checked the rendered font size.
4. **Language selection:** Localized the HUD, skill labels, six menu buttons, chat tabs, quests, monster nameplates, dialogue, system messages, and panel titles. Playwright checks the English HUD has no Thai script and the Thai HUD has no untranslated English labels.
5. **Starter stats:** Centralized `STR 8 / AGI 5 / VIT 7 / INT 3 / DEX 6 / LUK 4` and use that source for creation, selection, and the character panel. Migrated old untouched starter stats. Playwright compared creation and selection; a unit test checks save migration.
6. **Quests:** Talking to Elder Mali is required for that objective; Gather Meadow Lights counts only three Mosslings after accepting the quest, and the reward is available after speaking with her. Playwright killed a different monster and Mosslings, checked completion gating, then claimed the reward.
7. **Combat log:** Messages report damage dealt and the target, for example `You hit Mushcap for 12`. Verified with an in-browser attack.
8. **Loot:** Clicking a loot bag adds it immediately; moving into pickup range collects it automatically. Both paths show a chat message. Verified by Playwright.
9. **Monster targeting:** Enlarged the click area and kept the target locked while the hero chases it. Playwright clicked with an offset from the monster center and checked movement toward it.
10. **Movement keys:** Kept Q/W/E/R for skills and arrow keys for movement; removed A/S/D movement so W can remain Rallying Light. Playwright checked D, Right Arrow, and W/SP behavior.
11. **Session continuation:** The login screen offers Continue for the saved active character and enters the world directly. Verified through reload and resume.
12. **Character creation layout:** The detail card scrolls, the name field stays inside its card, and the create button can be brought into view at 1280×720 and 390×844. Playwright checked button bounds and captured both sizes.
13. **World clock:** Persisted world minutes and the save timestamp, then resumes elapsed time from that value. Day/night follows the resumed clock. Playwright checked the stored clock before and after reload.
14. **EXP label:** Removed the tiny text on the bar above the hotbar and increased the bar height. Playwright checks that no tiny label remains.

## Screenshots

Before/after captures are in [`docs/screenshots/phase-10/`](docs/screenshots/phase-10/), including login, character create/select, Thai/English village HUD, inventory, character/skills/quest/map/menu panels, and phone views.

## Checks

- `node scripts/phase-10-playwright.mjs` — Playwright scenarios 1–14
- `npm test` — 10 tests passed
- `npm run build` — passed
- `npm run map:validate` — passed: 625 props, 289 blocking footprints, spawn reaches meadow
