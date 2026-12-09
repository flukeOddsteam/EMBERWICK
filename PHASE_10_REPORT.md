# Phase 10 — รายงานแก้บั๊กจากการทดสอบจริง

ข้อความในเกมใช้ภาษาที่เลือกเพียงภาษาเดียว ไม่มีการแก้ไขภาพศิลป์; รอบแก้ตาม re-review ปรับตำแหน่งสะพานในตัวสร้างและข้อมูลแผนที่

## รายการแก้ไขและการตรวจสอบ

1. **ตัวละครถูกต้นไม้/บ้านบัง:** พร็อพสูงที่ครอบตำแหน่งตัวละครค่อย ๆ จางเหลือประมาณ 40% และคืนความทึบเมื่อเดินพ้น ตรวจด้วย Playwright
2. **แผง HUD บังปุ่มและปิดยาก:** Escape ปิดแผงและเปิดเมนูเมื่อไม่มีแผง, คลิกฉากหลังเพื่อปิด, ปุ่ม HUD สลับแผงได้ทันที, ปุ่มปิดอยู่มุมบน และการ์ดเลื่อนภายในได้ ตรวจการสลับ/ปิดที่ 1280×720 ด้วย Playwright
3. **หน้ากระเป๋า:** ใช้กรอบกระดาษสีอุ่น เส้นเย็บ ช่องไอเท็ม และชื่อ/จำนวนตัวอักษรอ่านง่าย ตรวจภาพและขนาดตัวอักษรบนเดสก์ท็อป/โทรศัพท์
4. **ภาษา:** แปล HUD, สกิล, เมนู, แชต, เควสต์, ชื่อมอนสเตอร์, บทสนทนา, ข้อความระบบ และหัวข้อแผงตามภาษาที่เลือก ตรวจ HUD ไทย/อังกฤษด้วย Playwright
5. **ค่าสถานะ:** ใช้แหล่งเดียว `STR 8 / AGI 5 / VIT 7 / INT 3 / DEX 6 / LUK 4` สำหรับสร้าง/เลือก/แผงตัวละคร และย้ายเซฟเก่า ตรวจหน้าจอด้วย Playwright และ migration ด้วย unit test
6. **เควสต์:** คุยกับผู้เฒ่ามาลีทำเครื่องหมายเควสต์รองทันที แม้คุยก่อนรับภารกิจ; เควสต์แสงนับเฉพาะมอสลิง 3 ตัวหลังรับ และรับรางวัลได้เมื่อครบเงื่อนไข ตรวจการคุยก่อน/หลังรับ, ฆ่ามอนสเตอร์ชนิดอื่น/มอสลิง และรับรางวัลด้วย Playwright
7. **บันทึกการต่อสู้:** แสดงความเสียหายและชื่อเป้าหมาย เช่น `You hit Mushcap for 12` ตรวจโจมตีในเกม
8. **เก็บของ:** คลิกถุงหรือเดินเข้าใกล้เพื่อเก็บ พร้อมข้อความแชตและไอเท็มในกระเป๋า ตรวจทั้งสองทางด้วย Playwright
9. **เลือกมอนสเตอร์:** ขยายระยะคลิกและติดตามเป้าหมายที่เคลื่อนที่ ตรวจคลิกเยื้องศูนย์กลางและการไล่ตามด้วย Playwright
10. **ปุ่มเดิน/สกิล:** คง Q/W/E/R เป็นสกิลและใช้ปุ่มลูกศรเดิน; เอา A/S/D ออกจากการเดินเพื่อไม่ให้ชนกับ W ตรวจปุ่มและ SP ด้วย Playwright
11. **จำเซสชัน:** แสดง Continue สำหรับตัวละครที่เลือกและเข้าโลกได้หลัง reload ตรวจด้วย Playwright
12. **หน้าสร้างตัวละครบนจอเล็ก:** จำกัดความสูงแผงให้เลื่อนได้ แก้ความกว้างช่องชื่อ และทำให้ปุ่มสร้างเข้าถึงได้ที่ 1280×720/390×844 ตรวจขอบเขตและภาพด้วย Playwright
13. **เวลาในเกม:** เดินต่อเฉพาะขณะเกมเปิด เริ่มจากนาทีที่บันทึกโดยไม่บวกเวลาออฟไลน์; กลางวันคือ 06:00–18:00 และป้าย DAY/NIGHT ใช้ชั่วโมงเดียวกับแสง ตรวจเวลา 13:51 และ reload โดยตั้ง timestamp เซฟให้เก่า
14. **แถบ EXP:** เอาป้ายข้อความจิ๋วเหนือฮอตบาร์ออกและเพิ่มความสูง ตรวจด้วย Playwright
15. **คุยกับผู้เฒ่ามาลี:** แก้บั๊กที่การคุยก่อนรับเควสต์ไม่นับ; หลังรับยังแสดง 1/1 ตรวจด้วย Playwright
16. **เดินอ้อมสิ่งกีดขวาง:** เพิ่ม A* บนกริดการชนที่สร้างครั้งเดียว, ป้องกันการตัดมุมเฉียง และหาจุดเดินได้ใกล้ที่สุดเมื่อจุดคลิกติดสิ่งกีดขวาง ตรวจ unit tests และ Playwright
17. **สะพานตรงกับถนน:** ย้ายสะพานไปจุดตัดจริงของถนนกับแม่น้ำ (ประมาณ X 2992, Y 2115) และผูกช่องข้ามแม่น้ำกับตำแหน่งสะพานจากแผนที่ ตรวจแนวถนนและการเดินข้ามด้วย Playwright พร้อม `map:validate`
18. **ตัวเลือกเมนู:** เพิ่มเปลี่ยนภาษา, กลับไปเลือกตัวละคร, และออกจากระบบ; เมื่อเปลี่ยนภาษา เกมบันทึกสถานะแล้วเปิดต่อด้วยภาษาใหม่ ไม่มีไฟล์เสียงหรือระบบเล่นเสียงในโปรเจกต์ จึงไม่มีสวิตช์เสียง/เพลง ตรวจการเปลี่ยนหน้าและภาษาใน Playwright
19. **แผงโทรศัพท์:** จัดตำแหน่งการ์ดผู้เล่นและแผนที่ไม่ให้ทับกันที่ 390×844 ตรวจ bounding boxes และภาพหน้าจอ

## ภาพหน้าจอ

ภาพก่อนหน้าและภาพหลังแก้ทั้งหมดอยู่ใน [`docs/screenshots/phase-10/`](docs/screenshots/phase-10/). ภาพเพิ่มเติมหลัง re-review: `desktop-elder-talked.png`, `desktop-clock-day.png`, `desktop-bridge-path.png`, `desktop-menu-options.png`, `desktop-language-switch.png`, `desktop-menu-character-select.png`, `desktop-menu-signed-out.png` และ `phone-village-en.png`.

## การตรวจสอบ

- `npm run test:phase10` — Playwright 20 scenarios ผ่าน
- `npm test` — 13 tests ผ่าน
- `npm run build` — ผ่าน
- `npm run map:validate` — ผ่าน: 625 props, 289 blocking footprints, spawn reaches meadow

# Phase 10 — Real Playtest Bug Fixes

In-game text follows the selected language. No artwork changed; the re-review moves the bridge in the generator and map data.

## Fixes and verification

1. **Hero occlusion:** Tall props covering the hero fade smoothly toward 40% opacity and recover when cleared. Verified in Playwright.
2. **HUD panels:** Escape and scrim close panels; HUD buttons switch panels; close control stays visible and cards scroll internally. Verified at 1280×720.
3. **Inventory styling:** Parchment frame, stitched edge, readable item names and quantities. Checked desktop and phone screenshots.
4. **Language:** Localized HUD, skills, menus, chat, quests, monsters, dialogue, system messages, and panel titles. Playwright checked both language modes.
5. **Starter stats:** Centralized `STR 8 / AGI 5 / VIT 7 / INT 3 / DEX 6 / LUK 4` across create, select, and Character; migrated legacy stats. Checked UI and save migration.
6. **Quests:** Elder Mali conversation immediately completes the side objective, including before quest acceptance. Gather Meadow Lights counts only three Mosslings after acceptance; its reward requires the Elder conversation and all three lights. Verified conversation timing, monster types, and reward claim in Playwright.
7. **Combat log:** Reports damage and target, such as `You hit Mushcap for 12`. Verified an in-game attack.
8. **Loot:** Clicking or walking over a drop collects it, shows a chat line, and adds it to inventory. Verified both paths.
9. **Monster targeting:** Enlarged the click area and kept targets locked while chasing. Verified offset clicks and movement.
10. **Movement keys:** Q/W/E/R remain skills; arrow keys move; A/S/D no longer move so W can cast Rallying Light. Verified keys and SP use.
11. **Session continuation:** Continue resumes the saved character after reload. Verified in Playwright.
12. **Character creation layout:** Scrollable detail card, contained name field, reachable create button at desktop and phone sizes. Verified bounds and screenshots.
13. **World clock:** Advances only while the game is open, restores the saved minute without offline time, and labels 06:00–18:00 as DAY. Verified 13:51 and reload with a stale save timestamp.
14. **EXP label:** Removed tiny text above the hotbar and enlarged the bar. Verified in Playwright.
15. **Pathfinding:** A* uses a cached collision grid, avoids diagonal corner cuts, and routes blocked clicks to the nearest reachable cell. Covered by unit tests and a Playwright river crossing.
16. **Bridge alignment:** Moved the bridge to the actual road/river crossing around X 2992, Y 2115; collision opening follows map placement. Verified road alignment and traversal, plus `map:validate`.
17. **Menu options:** Added language switch, character select, and sign out. Saved state and re-entered the world after language changes. No audio assets or playback exist, so no sound/music toggles are shown. Verified transitions in Playwright.
18. **Phone HUD:** Player card and minimap no longer overlap at 390×844. Verified bounding boxes and screenshot.

## Screenshots

Before and after captures are in [`docs/screenshots/phase-10/`](docs/screenshots/phase-10/), including new Elder, clock, bridge, menu, language-switch, sign-out, and phone HUD views.

## Checks

- `npm run test:phase10` — all 20 Playwright scenarios passed
- `npm test` — 13 tests passed
- `npm run build` — passed
- `npm run map:validate` — passed: 625 props, 289 blocking footprints, spawn reaches meadow
