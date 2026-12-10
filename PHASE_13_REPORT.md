# Phase 13 — Mossfern Fields / เฟส 13 — ทุ่งมอสเฟิร์น

## ภาษาไทย

- แก้ประตูวาร์ปให้สลับฉากในแอป Pixi เดิมโดยไม่รีโหลดหน้า ลบเฉพาะรากของฉากเดิม มอนสเตอร์และพร็อพ แล้วสร้างฉากของแผนที่ปลายทาง ใช้ HUD, canvas, atlas ตัวละคร และ texture cache ชุดเดิม บันทึกแผนที่และตำแหน่งใหม่ก่อนจบ transition
- เพิ่มแผงเดินทางธีมประตูแสง พร้อมชื่อแผนที่ปลายทางและจางกลับเข้าฉาก เมื่อไฟล์และ texture อยู่ใน cache แล้วใช้เวลาไม่ถึง 1 วินาทีในการสลับฉาก; ไม่มีหน้าล็อกอินหรือเมนูหมู่บ้านคั่น
- เพิ่มความหนาแน่นของ Mossfern เป็น **658 พร็อพ** เทียบกับ Wickhollow 626 ชิ้น: ต้นไม้ 108, พุ่ม 72, พืช/ดอกไม้/กก 476 พร้อมกลุ่มพุ่มและดอกไม้แถวประตูตะวันตก หินกับท่อนไม้ริมบ่อ แนวต้นไม้และพืชริมน้ำ บ่อน้ำขยายเป็นวงรี 860×570 px ป้ายบอกทาง ซากรั้ว/ขอบหิน และหย่อมดินสึกกับหญ้ามอส
- คงแผนที่ JSON และกริดวัสดุ 8 px เป็นแหล่งข้อมูลหลัก เพิ่ม `scripts/render-map-ground.mjs` ให้สร้าง ground composite แบบ cache จากกริดกับ tile เดิม พร้อมขอบวัสดุไล่ระดับและเงาสัมผัสวงรี จึงไม่ต้องคอมโพสิต canvas 5760×3840 ใหม่ระหว่างวาร์ป
- อัปเดต asset manifest สำหรับหิน/ท่อนไม้และ ground composites

### ภาพหน้าจอ

- ก่อนปรับความหนาแน่น: [Mossfern ก่อนแก้](docs/screenshots/phase-13/before/mossfern-fields.png)
- หลังปรับ: [Mossfern จากประตูเข้า](docs/screenshots/phase-13/mossfern-fields.png), [บ่อและแนวป่า](docs/screenshots/phase-13/mossfern-pond-grove.png)
- [ประตูตะวันออก Wickhollow](docs/screenshots/phase-13/wickhollow-east-portal.png), [ประตูตะวันตก Mossfern](docs/screenshots/phase-13/mossfern-west-portal.png), [หน้าจอเดินทาง](docs/screenshots/phase-13/loading-fade-banner.png)

### การตรวจสอบ

- `npm run build` — ผ่าน
- `npm test` — ผ่าน (13 tests)
- `npm run map:validate` — ผ่านทั้งสองแผนที่ รวมการชนและการเข้าถึงประตูจากจุดเกิด
- `node scripts/phase-13-playwright.mjs` — ใช้ `page.mouse.click()` จริงเดินทางทั้ง Wickhollow → Mossfern และกลับ ตรวจ map id, HUD ที่มองเห็น, ไม่มีหน้า Login และ canvas Pixi เดิมยังเป็นตัวเดิม รอบสุดท้ายใช้เวลา 958 ms ไป Mossfern และ 4 ms กลับ; ฝั่งตะวันออกจำลองการตอบ JSON ช้า 350 ms เพื่อจับภาพโหลด

### ขอบเขต

ยังไม่มี NPC ใหม่ใน Mossfern; Elder Mali และร้านค้ายังคงอยู่ใน Wickhollow ส่วนมอนสเตอร์ เควสต์ และระบบไอเท็มเดิมทำงานร่วมกันข้ามแผนที่

## English

- Fixed portal travel to swap scenes inside the existing Pixi app without reloading the page. It removes the old scene roots, monsters, and props, then builds the destination scene while preserving the HUD, canvas, actor atlases, and texture cache. The active map and arrival position are saved before the transition completes.
- Added a portal-themed travel overlay with the destination name and a fade back into the scene. With assets cached, map swaps take under one second; travel no longer exposes the login screen or village menu backdrop.
- Increased Mossfern to **658 props** (Wickhollow: 626): 108 trees, 72 bushes, and 476 plants/flowers/reeds. Added west-gate plant clusters, shoreline stones and driftwood, waterside reeds, a larger 860×570 px elliptical pond, a wayfinding sign, broken fence/stone edging, and worn-soil and moss-grass patches.
- Kept the map JSON and 8 px material grid as the source of truth. Added `scripts/render-map-ground.mjs` to produce cached ground composites from the grid and existing tiles, with feathered material edges and elliptical contact shadows. Warping no longer composites a 5760×3840 canvas on the main thread.
- Updated the asset manifest for the moss rock/log and generated ground composites.

### Screenshots

- Before density update: [Mossfern before](docs/screenshots/phase-13/before/mossfern-fields.png)
- After: [Mossfern west-gate arrival](docs/screenshots/phase-13/mossfern-fields.png), [pond and grove](docs/screenshots/phase-13/mossfern-pond-grove.png)
- [Wickhollow east portal](docs/screenshots/phase-13/wickhollow-east-portal.png), [Mossfern west portal](docs/screenshots/phase-13/mossfern-west-portal.png), [travel overlay](docs/screenshots/phase-13/loading-fade-banner.png)

### Verification

- `npm run build` — passed.
- `npm test` — passed (13 tests).
- `npm run map:validate` — passed for both maps, including collision and portal reachability from spawn.
- `node scripts/phase-13-playwright.mjs` — used real `page.mouse.click()` input for Wickhollow → Mossfern and return travel. It checks map ID, visible HUD, no login screen, and that the original Pixi canvas survives both swaps. The final run took 958 ms eastbound and 4 ms on return; the eastbound map JSON response was artificially delayed by 350 ms to capture the loading screen.

### Scope

No Mossfern NPCs were added. Elder Mali and the shop remain in Wickhollow; the existing monsters, quests, and item systems work across both maps.
