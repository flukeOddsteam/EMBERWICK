// Wickhollow layout, placed by design rather than scattered:
//   village on the west bank around an elliptical flagstone plaza (well in the middle),
//   four cottages on the north arc facing the plaza, each joined to it by a dirt path,
//   a mill by the river, an orchard in rows to the south-west, a reed pond to the south,
//   the main road leaving the plaza east over a bridge into the meadow,
//   themed woods framing the map (conifers north-east, oaks south, mixed elsewhere),
//   a few planned groves in the east meadow, and plants grouped in patches
//   (flower meadows, tufts along path edges, reeds only at water, mushrooms only under trees).
import fs from 'node:fs/promises';
const W = 5760, H = 3840, C = 8, COLS = W / C, ROWS = H / C;
const ids = {grass: '0', dirt: '1', cobble: '2', flagstone: '3', sand: '4', mud: '5', water: '6'};
const level = '0123456789abcdefghijklmnopqrstuv';
const hash = (x, y) => { let n = Math.imul(x + 0x9e3779b9, y + 0x85ebca6b); n ^= n >>> 16; n = Math.imul(n, 0x7feb352d); n ^= n >>> 15; return (n >>> 0) / 4294967295 };
let seed = 0x51b17; const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 };
const pick = a => a[Math.floor(rand() * a.length)];
const smooth = (x, y, s) => { // value noise for organic edges
  const gx = Math.floor(x / s), gy = Math.floor(y / s), fx = x / s - gx, fy = y / s - gy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

// ---- landmarks ----
export const riverX = y => 1880 + y * .56 + 135 * Math.sin(y / 570);   // must match createWaterOverlay()
const plaza = {x: 1500, y: 2050, rx: 330, ry: 215};
const bridgeY = 2115, bridgeX = Math.round(riverX(bridgeY));
const roadY = x => 2060 - .03 * (x - 1830) + 90 * Math.sin((x - 1830) / 700) * Math.min(1, (x - 1830) / 500); // east road, from plaza edge
const pond = {x: 1560, y: 2800, rx: 280, ry: 155};
const houses = [
  {id: 'elder-house', x: 1000, y: 1800, flip: false},
  {id: 'shop-cottage', x: 1540, y: 1700, flip: false},
  {id: 'flower-cottage', x: 2060, y: 1830, flip: true},
  {id: 'windmill-house', x: 2520, y: 1620, flip: false},
];
const door = h => ({x: h.x, y: h.y + 18});
const orchard = {x0: 330, y0: 2400, cols: 3, rows: 3, dx: 330, dy: 290};

// ---- path network (polylines, drawn as dirt into the ground grid) ----
const ellipseEdge = (cx, cy, rx, ry, tx, ty) => { const a = Math.atan2((ty - cy) / ry, (tx - cx) / rx); return {x: cx + Math.cos(a) * rx * .92, y: cy + Math.sin(a) * ry * .92} };
const paths = [];
for (const h of houses) { const d = door(h), e = ellipseEdge(plaza.x, plaza.y, plaza.rx, plaza.ry, d.x, d.y); const mid = {x: (d.x + e.x) / 2 + (h.x < plaza.x ? 30 : -30), y: (d.y + e.y) / 2 + 20}; paths.push({w: 46, pts: [d, mid, e]}) }
{ const e = ellipseEdge(plaza.x, plaza.y, plaza.rx, plaza.ry, plaza.x - 120, plaza.y + 400); paths.push({w: 52, pts: [e, {x: 1440, y: 2470}, {x: 1520, y: pond.y - pond.ry - 30}]}) } // to the pond
{ const e = ellipseEdge(plaza.x, plaza.y, plaza.rx, plaza.ry, 600, 2300); paths.push({w: 44, pts: [e, {x: 900, y: 2230}, {x: 720, y: orchard.y0 - 70}]}) }   // to the orchard
const road = []; for (let x = 1800; x <= W - 120; x += 60) road.push({x, y: roadY(x)});
paths.push({w: 96, pts: road});
const segDist = (px, py, a, b) => { const vx = b.x - a.x, vy = b.y - a.y, t = Math.max(0, Math.min(1, ((px - a.x) * vx + (py - a.y) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(px - a.x - vx * t, py - a.y - vy * t) };
const pathDist = (x, y) => { let best = 1e9, w = 0; for (const p of paths) for (let i = 0; i < p.pts.length - 1; i++) { const d = segDist(x, y, p.pts[i], p.pts[i + 1]) - p.w / 2; if (d < best) { best = d; w = p.w } } return best };
const inEllipse = (x, y, e, pad = 0) => ((x - e.x) / (e.rx + pad)) ** 2 + ((y - e.y) / (e.ry + pad)) ** 2;

// ---- ground grid ----
const grid = [];
for (let gy = 0; gy < ROWS; gy++) {
  let row = ''; const y = gy * C + C / 2;
  for (let gx = 0; gx < COLS; gx++) {
    const x = gx * C + C / 2, noise = (smooth(x, y, 90) - .5) * 26;
    let mat = 'grass', a = 0;
    const river = Math.abs(x - riverX(y));
    if (river < 128 + noise) { mat = 'water'; a = river < 88 ? 31 : Math.min(31, Math.max(2, Math.round((128 - river + noise + 18) / 7))) }
    else if (river < 205 + noise) { mat = 'sand'; a = Math.min(27, Math.max(1, Math.round((205 - river + noise) / 8))) }
    const pe = inEllipse(x, y, pond);
    if (pe < 1.0) { mat = 'water'; a = pe < .7 ? 31 : Math.round(31 * (1 - pe) / .3) }
    else if (pe < 1.45 + noise / 100) { mat = 'sand'; a = Math.max(a, Math.min(26, Math.round(26 * (1.45 - pe) / .45))) }
    if (mat !== 'water') {
      const d = pathDist(x, y);
      if (d < 26 + noise * .6) { mat = 'dirt'; a = Math.max(a, d < 0 ? 31 : Math.min(31, Math.max(2, Math.round((26 + noise * .6 - d) / 1.4)))) }
      const pz = inEllipse(x, y, plaza);
      if (pz < 1) { mat = 'flagstone'; a = 31 }
      else if (pz < 1.12) { mat = 'cobble'; a = 31 } // a ring of cobbles edges the plaza
    }
    row += ids[mat] + level[Math.min(31, Math.max(0, a))];
  }
  grid.push(row);
}

// ---- props ----
const props = [];
const spacing = id => /house|cottage/.test(id) ? 170 : /^(oak|pine|tree-)/.test(id) ? 62 : /^bush/.test(id) ? 32 : /fence/.test(id) ? 0 : ['well', 'notice-board', 'crate-stack', 'shop-awning', 'lantern-post', 'lantern-curve', 'bridge'].includes(id) ? 36 : /^(crate|barrel|flower-)/.test(id) ? 18 : 16;
const near = (x, y, r) => props.some(p => Math.hypot(x - p.x, (y - p.y) * 1.25) < r + spacing(p.prop));
const add = (prop, x, y, flip = rand() < .5, force = false) => { x = Math.round(x); y = Math.round(y); if (x < 40 || y < 60 || x > W - 40 || y > H - 20) return false; if (!force && near(x, y, spacing(prop))) return false; props.push({prop, x, y, flip}); return true };
const onWater = (x, y, pad = 0) => Math.abs(x - riverX(y)) < 205 + pad || inEllipse(x, y, pond, 80 + pad) < 1;
const onPath = (x, y, pad = 0) => pathDist(x, y) < 20 + pad || inEllipse(x, y, plaza, 40 + pad) < 1;
const houseZone = (x, y, pad = 0) => houses.some(h => Math.abs(x - h.x) < 230 + pad && y > h.y - 300 - pad && y < h.y + 70 + pad);
const open = (x, y, pad = 0) => !onWater(x, y, pad) && !onPath(x, y, pad) && !houseZone(x, y, pad);

// 1. Village
for (const h of houses) add(h.id, h.x, h.y, h.flip, true);
add('well', plaza.x, plaza.y - 10, false, true);
add('notice-board', plaza.x - plaza.rx - 40, plaza.y - 40, false, true);
add('shop-awning', 1790, 1760, false, true); add('crate-stack', 1880, 1790, false, true); add('barrel', 1950, 1795, false, true); add('crate', 1730, 1800, true, true);
for (const [h, dx] of [[houses[0], -150], [houses[0], 150], [houses[1], -150], [houses[2], 150]]) add(pick(['flower-planter', 'flower-barrel']), h.x + dx, h.y + 30, false, true);
add('barrel', houses[3].x + 170, houses[3].y + 30, false, true); add('crate', houses[3].x + 230, houses[3].y + 40, false, true);
for (const a of [Math.PI * .22, Math.PI * .78, Math.PI * 1.22, Math.PI * 1.78]) add('lantern-curve', plaza.x + Math.cos(a) * (plaza.rx + 55), plaza.y + Math.sin(a) * (plaza.ry + 40), Math.cos(a) > 0, true);
// garden fence west of the elder's house, open toward the path
const fence = (x0, y, n, kind) => { add('fence-corner', x0 - 70, y, false, true); for (let i = 0; i < n; i++) add(kind, x0 + i * 150, y, false, true); add('fence-corner', x0 + n * 150 - 80, y, true, true) };
fence(330, orchard.y0 - 110, 2, 'fence-woven');
fence(2280, 1890, 1, 'fence-straight');
add('bridge', bridgeX, bridgeY, false, true);
// lanterns along the road, alternating sides every ~460 px; two on the pond path
let side = 1; for (let x = 2150; x < 4900; x += 460) { if (Math.abs(x - bridgeX) < 260) continue; add(side > 0 ? 'lantern-post' : 'lantern-curve', x, roadY(x) + side * 82, side < 0, true); side = -side }
add('lantern-post', 1520, 2470, false, true); add('lantern-curve', 1430, pond.y - pond.ry - 50, true, true);

// 2. Orchard: fruit trees in rows
const fruit = ['tree-apple', 'tree-fruit', 'tree-blossom'];
for (let r = 0; r < orchard.rows; r++) for (let c = 0; c < orchard.cols; c++) add(fruit[(r + c) % 3], orchard.x0 + c * orchard.dx + (r % 2) * 50 + (rand() - .5) * 18, orchard.y0 + r * orchard.dy + (rand() - .5) * 14, rand() < .5, true);

// 3. Pond: reeds and cattails ring the water, willows lean over it
for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2 + rand() * .2; if (Math.abs(Math.sin(a) + 1) < .25 && Math.cos(a) > -.3 && Math.cos(a) < .3) continue; const k = 1.12 + rand() * .12; add(rand() < .55 ? 'reeds' : 'cattails', pond.x + Math.cos(a) * pond.rx * k, pond.y + Math.sin(a) * pond.ry * k) }
add('tree-willow', pond.x + pond.rx + 170, pond.y + 60, true, true);
// river banks: willows every so often, reeds in small clumps, never at the bridge
for (let y = 300; y < H - 200; y += 190 + rand() * 120) { if (Math.abs(y - bridgeY) < 220) continue; const rx = riverX(y); for (const s of [-1, 1]) { if (rand() < .3) continue; const n = 1 + Math.floor(rand() * 3); for (let k = 0; k < n; k++) add(rand() < .6 ? 'reeds' : 'cattails', rx + s * (170 + rand() * 40), y + (rand() - .5) * 70) } }
for (let y = 520; y < H - 400; y += 640 + rand() * 260) { if (Math.abs(y - bridgeY) < 380) continue; const s = rand() < .5 ? -1 : 1; add('tree-willow', riverX(y) + s * 300, y, s > 0) }

// 4. Woods framing the map. The inner edge undulates with noise; species follow zones.
const species = (x, y) => x > 3800 && y < 1500 ? ['pine-large', 'pine-medium', 'pine-medium', 'pine-large', 'oak-medium']
  : y > H - 700 ? ['oak-large', 'oak-medium', 'oak-large', 'tree-willow', 'pine-medium']
  : x < 700 ? ['pine-medium', 'oak-medium', 'oak-large', 'pine-large']
  : ['oak-medium', 'oak-large', 'pine-medium', 'pine-large', 'oak-medium'];
const wood = (x, y) => { // depth of the wood belt at this point of the border
  const e = Math.min(x, W - x, y * 1.15, (H - y) * 1.15);
  const depth = 260 + smooth(x, y, 420) * 360; return e < depth };
for (let y = 40; y < H + 60; y += 120) for (let x = 40; x < W; x += 120) {
  const jx = x + (rand() - .5) * 90, jy = y + (rand() - .5) * 70;
  if (!wood(jx, jy) || onWater(jx, jy, -40) || onPath(jx, jy, 40)) continue;
  add(pick(species(jx, jy)), jx, jy);
}
// understory along the inner edge of the woods
for (let i = 0; i < 2600 && props.filter(p => /^bush/.test(p.prop)).length < 95; i++) { const x = 140 + rand() * (W - 280), y = 220 + rand() * (H - 420); if (wood(x, y) || !wood(x + (x < W / 2 ? -150 : 150), y) && !wood(x, y + (y < H / 2 ? -150 : 150))) continue; if (!open(x, y, 10)) continue; add(pick(['bush-small', 'bush-medium', 'bush-large', 'bush-medium', 'bush-flowering']), x, y) }

// 5. Planned groves in the east meadow, each with bushes at its feet
const groves = [[3700, 1250, 'oak'], [4500, 1050, 'pine'], [3500, 2750, 'oak'], [4400, 2550, 'mixed'], [5050, 1750, 'oak'], [2250, 2650, 'mixed']];
for (const [cx, cy, kind] of groves) {
  const pool = kind === 'pine' ? ['pine-large', 'pine-medium'] : kind === 'oak' ? ['oak-large', 'oak-medium'] : ['oak-medium', 'pine-medium', 'tree-blossom'];
  const n = 3 + Math.floor(rand() * 3);
  for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + rand() * .5, d = k === 0 ? 0 : 110 + rand() * 60; add(pool[k % pool.length], cx + Math.cos(a) * d, cy + Math.sin(a) * d * .6) }
  for (let k = 0; k < 4; k++) { const a = rand() * Math.PI * 2; add(pick(['bush-small', 'bush-medium', 'bush-flowering']), cx + Math.cos(a) * 210, cy + Math.sin(a) * 120 + 40) }
}
// village greenery: a shade tree behind each cottage pair and bushes at house corners
for (const [x, y, id] of [[760, 1620, 'oak-medium'], [1290, 1560, 'tree-blossom'], [1820, 1580, 'oak-medium'], [2280, 1700, 'tree-fruit']]) add(id, x, y, rand() < .5, true);
for (const h of houses) for (const s of [-1, 1]) add(pick(['bush-small', 'bush-flowering', 'bush-medium']), h.x + s * 205, h.y - 10);

// 6. Plants in patches
const nearTree = (x, y, r) => props.some(p => /^(oak|pine|tree-)/.test(p.prop) && Math.hypot(x - p.x, (y - p.y) * 1.3) < r);
const patch = (cx, cy, r, kinds, n) => { let placed = 0; for (let t = 0; t < n * 8 && placed < n; t++) { const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * r, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .62; if (!open(x, y, 6)) continue; if (add(pick(kinds), x, y)) placed++ } };
const themes = [['daisies-small', 'daisies-large', 'clover'], ['bluebell-patch', 'meadow-flowers', 'grass-tall'], ['grass-yellow-flowers', 'grass-tuft', 'daisies-small'], ['meadow-flowers', 'daisies-large', 'grass-tuft'], ['fern', 'grass-tall', 'clover']];
let made = 0; for (let t = 0; t < 400 && made < 15; t++) { const x = 500 + rand() * (W - 1000), y = 600 + rand() * (H - 1200); if (!open(x, y, 60) || wood(x, y)) continue; if (Math.hypot(x - plaza.x, y - plaza.y) < 520) continue; patch(x, y, 130 + rand() * 110, pick(themes), 4 + Math.floor(rand() * 4)); made++ }
// tufts and clover hugging both sides of every path
for (const p of paths) for (let i = 0; i < p.pts.length - 1; i++) { const a = p.pts[i], b = p.pts[i + 1], len = Math.hypot(b.x - a.x, b.y - a.y); for (let s = 0; s < len; s += 150) { const t = s / len, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len; for (const side of [-1, 1]) if (rand() < .2) { const off = p.w / 2 + 26 + rand() * 18, px = x + nx * off * side, py = y + ny * off * side; if (!onWater(px, py) && !houseZone(px, py, -40)) add(pick(['grass-tuft', 'grass-tuft', 'clover', 'daisies-small']), px, py) } } }
// mushrooms only in tree shade
for (let i = 0; i < 1500; i++) { const x = 200 + rand() * (W - 400), y = 300 + rand() * (H - 500); if (!nearTree(x, y, 150) || nearTree(x, y, 50) || !open(x, y)) continue; if (rand() < .12) add('mushrooms', x, y) }
// a sprinkle of single tufts so the open meadow is not bare (low density, spaced wide)
for (let i = 0; i < 160; i++) { const x = 300 + rand() * (W - 600), y = 400 + rand() * (H - 800); if (!open(x, y, 20) || wood(x, y)) continue; if (near(x, y, 230)) continue; add(pick(['grass-tuft', 'grass-tuft', 'clover', 'grass-tall']), x, y) }

const spawn = {x: plaza.x, y: plaza.y + plaza.ry - 30};
const map = {id: 'wickhollow', width: W, height: H, cellSize: C, base: 'grass', materials: ['grass', 'dirt-path', 'cobblestone', 'flagstone', 'riverbank-sand', 'mud', 'water', 'grass-mossy', 'dirt-worn'], grid: {encoding: 'material-index:1-char-alpha:base36-1-char', columns: COLS, rows: ROWS, rowsData: grid}, spawn,
  layout: {plaza, pond, bridge: {x: bridgeX, y: bridgeY}, road: {fromX: 1830}, portalSign:{x:4530,y:roadY(4530)+100}, houses: houses.map(h => ({id: h.id, x: h.x, y: h.y}))},
  portals:[{id:'east-gate',x:4700,y:roadY(4700),radius:82,targetMap:'mossfern',target:{x:600,y:2200}}],props};
props.push({prop:'notice-board',x:4530,y:roadY(4530)+100,flip:false});
await fs.mkdir('public/world/maps', {recursive: true}); await fs.writeFile('public/world/maps/wickhollow.json', JSON.stringify(map));
console.log(`Wickhollow ${COLS}x${ROWS} cells; ${props.length} props`, Object.entries(props.reduce((m, p) => { const k = /^(oak|pine|tree-)/.test(p.prop) ? 'trees' : /^bush/.test(p.prop) ? 'bushes' : /house|cottage/.test(p.prop) ? 'houses' : /fence/.test(p.prop) ? 'fences' : /lantern/.test(p.prop) ? 'lanterns' : 'other'; m[k] = (m[k] || 0) + 1; return m }, {})).map(e => e.join(':')).join(' '));
