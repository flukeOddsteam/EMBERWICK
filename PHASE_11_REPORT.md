# รายงาน Phase 11 — การเคลื่อนไหว แอนิเมชัน และหน้าสร้างตัวละคร

## สิ่งที่แก้ไข

- จุดหมายจากการคลิกเก็บพิกัดที่เดินได้จริงเป็น waypoint สุดท้าย และบีบระยะก้าวสุดท้ายให้หยุดตรงจุดนั้น เปลี่ยนการตรวจเส้นทางให้สุ่มตรวจทุก 5 พิกเซลเพื่อเลี่ยงจุดติดขอบสิ่งกีดขวาง
- ล็อกตำแหน่ง/จุดหมายก่อนเลื่อนไป waypoint ถัดไป และเลื่อน waypoint เฉพาะเมื่อก้าวถึงจริงโดยไม่ชน; ลบ waypoint ซ้ำเมื่อศูนย์กลางกริดตรงกับจุดคลิก ไม่เปลี่ยนท่าเป็น idle หาก route หมดแต่ dest ยังอยู่ข้างหน้า (สาเหตุของจังหวะหยุดแล้วเดินกลับ) เพิ่มการทดสอบ page.mouse.click ที่ (1780, 2180), (1580, 2260) และ (1660, 2020) โดยตรวจเฟรม idle แรกและยืนยัน pos/dest คงที่ไม่เกิน 1 px ตลอด 1 วินาที
- จำกัดระยะเคลื่อนรวมของมอนสเตอร์ในแต่ละ tick ให้ไม่เกิน `walkSpeed × dt` รวมแรงผลักแยกตัว; การย้ายกลับบ้านหลังเกิดใหม่เป็นข้อยกเว้นเดียว
- ปุ่มลูกศรเป็นการเคลื่อนที่ต่อเนื่องตามทิศที่กด ไม่ใช้ A* หรือจุดหมายกริด ปล่อยปุ่มแล้วล้างความเร็วและจุดหมายเก่าทันที จึงไม่ถอยกลับ
- ผู้เล่นหันหาเป้าหมายทุกครั้งที่โจมตีหรือใช้ทักษะที่มีเป้าหมาย
- Wayfarer โหลด atlas จริงของ idle, walk, attack, skill, hit, die และ sit แทนการยืม atlas อื่น เมื่อยืนนิ่ง 18 วินาทีจะใช้ท่านั่ง
- มอนสเตอร์เดินแบบ state machine: เลือกจุดเดินเล่นภายในรัศมี 120 px, หยุดพัก 1.5–4 วินาที และกลับบ้านเฉพาะเมื่อไกลเกิน leash 390 px การไล่ผู้เล่นและกลับบ้านใช้ A* บนกริดชนเดิม
- จำกัดการทับซ้อนให้มอนสเตอร์อยู่ห่างผู้เล่นอย่างน้อย 60 px และผลักออกจากมอนสเตอร์ตัวอื่น ปรับตำแหน่งป้ายชื่อเมื่ออยู่ใกล้กัน มอนสเตอร์หันเข้าหาผู้เล่นตอนโจมตี
- มอนสเตอร์เล่นท่าตาย 5 เฟรมแล้วค่อย ๆ จางภายใน 720 ms มอนสเตอร์ปกติมี HP: Mossling 148, Mushcap 140, Bramble Boar 150; ดาเมจโจมตีปกติระดับ 1 อยู่ที่ 41–49 จึงใช้ 3–4 ครั้ง
- การเลือกสีผม ผิว และผ้าคลุมอัปเดตตัวอย่างทันที โดยจำกัด mask ด้วยสีและตำแหน่งในเฟรมเพื่อไม่เปลี่ยนหมวก โล่ ดาบ หรือตา
- นำตัวเลือกทรงผม 1–4 และ He/She ออกจากหน้าสร้างตัวละคร เพราะ atlas ปัจจุบันไม่มีทรงผมหรือรูปร่างตัวละครให้เลือกที่มองเห็นได้ ฟิลด์เดิมยังเก็บค่าเริ่มต้นไว้ ไม่มีการสร้างหรือแก้ไขภาพประกอบ

## ตัวเลขก่อนและหลัง

| รายการ | ก่อน | หลัง |
| --- | --- | --- |
| คลิกเดิน | เลยจุดหมาย 12 px แล้วเดินย้อนกลับราว 32 px ไปกลางช่องกริด; กรณีล่าสุดกระโดด 20 px หลังหยุด | จุดหยุดคลาดจากจุดคลิกน้อยกว่า 0.5 px; ที่ (1780,2180) และ (1580,2260) เคลื่อน 0 px ตลอด 1 วินาที |
| กดลูกศร | เดินเลยปลายทาง 100 px แล้วหันกลับและ snap เข้ากริด | กด ArrowRight 1.5 วินาที เคลื่อน 117.5 px ในสภาพแวดล้อมทดสอบ; ระยะไหลหลังปล่อย 0 px |
| เดินเล่นของมอนสเตอร์ | เดินออกจากบ้านแล้วเด้งกลับทุกประมาณ 5 เฟรม; เดินราว 26 px/s แต่แสดง walk เต็มอัตรา | state machine เดิน–พัก; ก้าวทดสอบปกติ 92/92 px/s; trace เฟรมเดินเฉลี่ยประมาณ 92 px/s; ทุกเฟรม idle ความเร็วต่ำกว่า 40 px/s |
| Mossling | HP 42 ถูกกำจัดได้ด้วยดาเมจครั้งเดียวราว 42 | HP 148 ใช้ 3–4 การโจมตีปกติระดับ 1 พร้อมท่าตายและ fade |
| ระยะมอนสเตอร์จากผู้เล่น | ซ้อนทับตัวละครและชื่อ | ใน trace ทดสอบระยะต่ำสุด 628.9 px; โค้ด separation กันระยะต่ำกว่า 60 px |
| ระยะก้าวมอนสเตอร์ | กระโดด 92 px ในเฟรมเดียวใกล้ leash/กลับบ้าน | จำกัดทุกเฟรมไม่เกิน `walkSpeed × dt` (ยกเว้น respawn); ตรวจ trace เต็มช่วง รวมแรง separation |

Trace จาก Playwright รอบแก้ไขบันทึก 121 เฟรม รวมช่วงเดินเล่น 16 เฟรม และมีตำแหน่ง ทิศทาง ท่า และความเร็วของผู้เล่นกับมอนสเตอร์ทุกเฟรมที่ `requestAnimationFrame` เรียกใช้ การทดสอบตรวจระยะก้าวทุกคู่เฟรม โดยข้ามเฉพาะเฟรมเกิดใหม่และจุดที่ test harness ย้ายตำแหน่งเพื่อเริ่มช่วงทดสอบ และมีกรณีจำลอง leash-return แยกต่างหาก

## ภาพเปรียบเทียบ

- หน้าสร้างตัวละครและแผนที่: `docs/screenshots/phase-11/before/` และ `docs/screenshots/phase-11/after/`
- ตัวอย่างสี 4 ชุดก่อน/หลัง: `recolour-look-1.png` ถึง `recolour-look-4.png` ในโฟลเดอร์ before และ after
- Trace ทุกเฟรม: `docs/screenshots/phase-11/after/frame-trace.json`
- ภาพหลังแก้มีทั้ง desktop และ phone สำหรับหน้าสร้างตัวละครและ Wickhollow

## การตรวจสอบ

- `npm run build` — ผ่าน
- `npm test` — ผ่าน, 13 tests
- `npm run map:validate` — ผ่าน, ตรวจ 625 props และยืนยันว่า spawn ไปถึง meadow ได้
- `npm run test:phase11` — ผ่าน; ใช้ page.mouse.click บน canvas จริงจากเส้นทาง A* หลาย waypoint ทั้งสามจุด ตรวจว่าเรียก destination หนเดียว และตรวจ pos/dest ตั้งแต่เฟรม idle แรกตลอด 1 วินาที รวมถึงลูกศร ทิศโจมตี ความเร็ว separation และการเปลี่ยนสี

---

# Phase 11 Report — Movement, Animation, and Character Creation

## Changes

- Click movement keeps the exact reachable click as its final waypoint and clamps the last step to it. Route checks sample every 5 px and deduplicate the final grid point when it matches the click. Arrival is locked before another waypoint can replace the click destination. The hero stays in walk state when a waypoint becomes the active destination even if the remaining route array is empty; this removes the one-frame idle pause followed by a step toward the next point.
- Regression coverage reproduces the reported clicks at (1780, 2180), (1580, 2260), and (1660, 2020), then verifies the hero moves no more than 1 px for a full second.
- Total monster displacement is capped to `walkSpeed × dt` per tick, including separation adjustments. Respawn relocation is the sole exception.
- Arrow keys now drive continuous directional movement without A* routes or grid snapping. Key release clears velocity and the stale destination immediately.
- The Wayfarer faces the target on every normal attack and targeted skill.
- Wayfarer loads its real idle, walk, attack, skill, hit, die, and sit atlases. The hero uses the sit pose after 18 seconds without movement.
- Monsters use explicit wander, pause, chase, and leash-return states. They pick roam points within 120 px of home, pause for 1.5–4 seconds, and return only past a 390 px leash. Chase and return routes use A* on the existing collision grid.
- Separation keeps monsters at least 60 px from the hero and moves them away from one another. Nearby nameplates are staggered, and monsters turn toward the player when attacking.
- Monsters play the five-frame die animation and fade over 720 ms. Normal level-one monsters have 148 HP (Mossling), 140 HP (Mushcap), and 150 HP (Bramble Boar). Normal damage is 41–49, so each takes 3–4 hits.
- Hair, skin, and cloak selections recolor the preview immediately. Position and color masks protect the cap, shield, sword, and eyes.
- Removed the hair-style 1–4 and He/She controls because the current atlas has no visible hairstyle or body variants. Their existing save fields retain defaults. No artwork was generated or edited.

## Before and after measurements

| Item | Before | After |
| --- | --- | --- |
| Click movement | Passed the target by 12 px, then walked back about 32 px to a grid center; latest trace showed a 20 px post-arrival jump | Final position is within 0.5 px of the click; all three reported destinations stayed fixed with 0 px drift for 1 s |
| Arrow movement | Overshot a 100 px destination, turned back, and snapped to the grid | ArrowRight moved 117.5 px during a 1.5 s hold in this test environment; release drift was 0 px |
| Monster wandering | Bounced at home radius about every 5 frames; moved around 26 px/s while playing a full-rate walk | Explicit walk/pause states; deterministic movement check measured 92/92 px/s; trace walk average was about 92 px/s; idle state speed stayed below 40 px/s |
| Mossling | 42 HP and died to one hit of about 42 | 148 HP, requiring 3–4 normal level-one attacks, with a visible death animation and fade |
| Monster spacing | Sprite and nameplate overlapped the hero | Minimum trace spacing was 628.9 px in the scenario; runtime separation prevents distances below 60 px |
| Monster step distance | A monster jumped 92 px in one frame near leash/return | Full trace asserts each step is at most `walkSpeed × dt` (respawns excepted), including separation |

The updated Playwright trace recorded 121 frames, including 16 wandering frames, with hero and monster position, facing, move state, and speed at each `requestAnimationFrame` sample. The monster displacement assertion checks every consecutive pair in the trace and skips respawns and the deliberate fixture reposition between trace segments. A separate leash-return step test verifies the leash transition stays within the same speed budget. Real `page.mouse.click` input at all three reported map coordinates invokes the movement handler once; from the first idle frame, pos and dest remain on the actual click point for one second.

## Screenshot evidence

- Character creation and map screenshots: `docs/screenshots/phase-11/before/` and `docs/screenshots/phase-11/after/`
- Four recolour combinations before/after: `recolour-look-1.png` through `recolour-look-4.png` in both folders
- Frame trace: `docs/screenshots/phase-11/after/frame-trace.json`; real-canvas click samples: `docs/screenshots/phase-11/after/canvas-click-arrivals.json`
- After screenshots include desktop and phone character creation and Wickhollow

## Verification

- `npm run build` — passed
- `npm test` — passed, 13 tests
- `npm run map:validate` — passed, 625 props; spawn reaches the meadow
- `npm run test:phase11` — passed; uses real canvas clicks from multi-waypoint A* starts at all three reported destinations, checks one handler invocation, then checks pos/dest from the first idle frame for one-second stability, held-arrow movement/release, per-frame monster movement bounds, hero and monster attack facing, skill facing, movement/animation speed, separation, idle speed, normal-monster HP and death animation, and immediate recolouring
