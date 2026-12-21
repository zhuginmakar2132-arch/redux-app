// День 3 in 3D voxels: block world, pixel textures, box-model characters, shadows and lights.
// Own procedural textures and character designs. The 2D layer (subtitles, HUD, cards) comes from day3.js.
import * as THREE from './node_modules/three/build/three.module.js';

const s16 = 1 / 16;
const RND = (a, b = 0, c = 0) => hash(Math.round(a * 7.31) | 0, Math.round(b * 3.17) | 0, c | 0);
const pick = (arr, r) => arr[Math.min(arr.length - 1, Math.floor(r * arr.length))];
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function tex(c) { const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return t; }
function shade(hex, a) { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, v + a)).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255); }
function nf(p, x0, y0, w, h, cols, seed) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) p(x, y, pick(cols, RND(seed, x * 17 + y * 131, 9))); }

// ---------- renderer ----------
const GL = mk(W, H);
const renderer = new THREE.WebGLRenderer({ canvas: GL, antialias: true, preserveDrawingBuffer: true, alpha: true });
renderer.setClearColor(0x000000, 0);
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(46, W / H, 0.05, 600);
scene.fog = new THREE.Fog(0x000000, 20, 100);

// ---------- block textures (16x16 tiles in one atlas) ----------
const TILE_DEFS = [], T = {};
function tile(name, paint) { T[name] = TILE_DEFS.length; TILE_DEFS.push(paint); }
const GRASS = ['#5f9f3b', '#6aad42', '#559537', '#74b74a', '#4f8b34'];
const DIRT = ['#8b5e3c', '#7c5233', '#99694a', '#6f4a2c', '#a07250'];
const STONE = ['#8b8b8b', '#808080', '#969696', '#767676', '#9e9e9e'];
function cells(p, cols, mortar, seed, n = 7) {
  const C = []; for (let i = 0; i < n; i++) C.push([RND(seed, i, 1) * 16, RND(seed, i, 2) * 16, pick(cols, RND(seed, i, 3))]);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    let d1 = 99, d2 = 99, c = cols[0];
    for (const [cx, cy, cc] of C) { let dx = Math.abs(x + 0.5 - cx), dy = Math.abs(y + 0.5 - cy); dx = Math.min(dx, 16 - dx); dy = Math.min(dy, 16 - dy); const d = Math.hypot(dx, dy); if (d < d1) { d2 = d1; d1 = d; c = cc; } else if (d < d2) d2 = d; }
    p(x, y, d2 - d1 < 1.15 ? mortar : (RND(x, y, seed) > 0.8 ? shade(c, -14) : c));
  }
}
function boards(p, cols, seam, seed) {
  for (let y = 0; y < 16; y++) { const b = y >> 2, base = pick(cols, RND(b, seed, 5)); for (let x = 0; x < 16; x++) { const vs = (b % 2 ? 4 : 11) === x; p(x, y, (y % 4 === 3 || vs) ? seam : (RND(x, y, seed) > 0.82 ? shade(base, -14) : base)); } }
}
function windowTile(p, e, pane, hi, glow) {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const frame = x === 0 || x === 15 || y === 0 || y === 15 || x === 7 || x === 8 || y === 7 || y === 8;
    const c = frame ? (RND(x, y, 14) > 0.5 ? '#6b4a2b' : '#5f4126') : ((x + y) % 7 === 0 ? hi : pane);
    p(x, y, c); if (glow && !frame) e(x, y, c);
  }
}
tile('grass_top', p => nf(p, 0, 0, 16, 16, GRASS, 1));
tile('dirt', p => nf(p, 0, 0, 16, 16, DIRT, 2));
tile('grass_side', p => { nf(p, 0, 0, 16, 16, DIRT, 3); for (let x = 0; x < 16; x++) { const d = 3 + (RND(x, 5) > 0.45 ? 1 : 0) + (RND(x, 6) > 0.8 ? 1 : 0); for (let y = 0; y < d; y++) p(x, y, pick(GRASS, RND(x, y, 44))); } });
tile('stone', p => { nf(p, 0, 0, 16, 16, STONE, 4); for (let i = 0; i < 6; i++) { const x = Math.floor(RND(i, 71) * 14), y = Math.floor(RND(i, 72) * 16); p(x, y, '#6a6a6a'); p(x + 1, y, '#717171'); } });
tile('cobble', p => cells(p, ['#8e8e8e', '#7b7b7b', '#a2a2a2', '#868686', '#969696'], '#575757', 5));
tile('mossy', p => { cells(p, ['#8a8a8a', '#7b7b7b', '#999999'], '#4f5a48', 6); for (let i = 0; i < 40; i++) p(Math.floor(RND(i, 61) * 16), Math.floor(RND(i, 62) * 16), pick(['#5a8a3a', '#4a7a32', '#6a9a42'], RND(i, 63))); });
tile('log_side', p => { for (let x = 0; x < 16; x++) { const base = pick(['#6b4a2b', '#5f4126', '#775231', '#654529'], RND(x, 81)); for (let y = 0; y < 16; y++) p(x, y, RND(x, y, 82) > 0.86 ? '#4a321c' : base); } });
tile('log_top', p => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)); p(x, y, d > 6.6 ? pick(['#5f4126', '#6b4a2b'], RND(x, y, 83)) : (Math.floor(d) % 2 ? '#b8945a' : '#a5824b')); } });
tile('leaves', p => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (RND(x, y, 91) > 0.2) p(x, y, pick(['#3e7d2b', '#4b9033', '#356f27', '#57a03b', '#2f6424'], RND(x, y, 92))); });
tile('spruce', p => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (RND(x, y, 93) > 0.18) p(x, y, pick(['#2c5a2e', '#356634', '#244c28', '#3f7038'], RND(x, y, 94))); });
tile('planks', p => boards(p, ['#b38a52', '#a77f4a', '#bd955d', '#ab844e'], '#7a5a34', 7));
tile('roof', p => boards(p, ['#7e4f30', '#71462a', '#8a5836'], '#43291a', 8));
tile('sand', p => nf(p, 0, 0, 16, 16, ['#e3d39c', '#d9c68b', '#ebdcaa', '#ddcc95'], 9));
tile('sandstone', p => { nf(p, 0, 0, 16, 16, ['#dac58c', '#d1ba7e', '#e0cc96'], 10); for (let x = 0; x < 16; x++) { p(x, 3, '#b99f66'); p(x, 4, '#c8ae74'); p(x, 11, '#b99f66'); } });
tile('sandstone_top', p => nf(p, 0, 0, 16, 16, ['#dfcb92', '#d6c084', '#e5d29e'], 11));
tile('gravel', p => nf(p, 0, 0, 16, 16, ['#8a8581', '#6f6a66', '#a19b95', '#7e7064', '#5d5955', '#968e86'], 12));
tile('path', p => nf(p, 0, 0, 16, 16, ['#9a7944', '#8a6a3a', '#a6834c', '#94723f'], 13));
tile('window', (p, e) => windowTile(p, e, '#1b2238', '#3a4a70', false));
tile('window_lit', (p, e) => windowTile(p, e, '#ffcf6a', '#fff0b0', true));
const DOOR = ['#9c6b3a', '#8f6234', '#a8763f'];
tile('door_b', p => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, x % 4 === 3 ? '#6a4626' : pick(DOOR, RND(x >> 2, y >> 3, 15))); for (let x = 0; x < 16; x++) { p(x, 0, '#6a4626'); p(x, 15, '#6a4626'); } p(12, 5, '#2e2e2e'); p(12, 6, '#2e2e2e'); });
tile('door_t', p => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, x % 4 === 3 ? '#6a4626' : pick(DOOR, RND(x >> 2, y >> 3, 16))); for (let y = 3; y < 9; y++) for (const x of [2, 3, 4, 5, 10, 11, 12, 13]) p(x, y, '#1b2238'); });
tile('furnace_side', p => cells(p, ['#8a8a8a', '#7a7a7a', '#959595'], '#5e5e5e', 17, 9));
tile('furnace_top', p => nf(p, 0, 0, 16, 16, ['#8a8a8a', '#7e7e7e', '#959595'], 18));
tile('furnace_lit', (p, e) => { cells(p, ['#8a8a8a', '#7a7a7a', '#959595'], '#5e5e5e', 19, 9); for (let y = 8; y < 14; y++) for (let x = 3; x < 13; x++) { const c = y > 10 ? pick(['#ffb43a', '#ff8a1f', '#ffd86a'], RND(x, y, 18)) : (RND(x, y, 20) > 0.7 ? '#ff7a1a' : '#1a1414'); p(x, y, c); if (c !== '#1a1414') e(x, y, c); } });
tile('lava', (p, e) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const c = pick(['#ff8a1f', '#ffb03a', '#e0601a', '#ffd060', '#f07020'], RND(x, y, 21)); p(x, y, c); e(x, y, c); } });
tile('coal_ore', p => { nf(p, 0, 0, 16, 16, STONE, 22); for (let i = 0; i < 5; i++) { const x = 2 + Math.floor(RND(i, 23) * 11), y = 2 + Math.floor(RND(i, 24) * 11); [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1]].forEach(([dx, dy]) => p(x + dx, y + dy, RND(x + dx, y + dy, 25) > 0.5 ? '#2a2a2a' : '#3c3c3c')); } });
tile('iron_ore', p => { nf(p, 0, 0, 16, 16, STONE, 26); for (let i = 0; i < 5; i++) { const x = 2 + Math.floor(RND(i, 27) * 11), y = 2 + Math.floor(RND(i, 28) * 11); [[0, 0], [1, 0], [0, 1], [1, 1], [1, 2]].forEach(([dx, dy]) => p(x + dx, y + dy, RND(x + dx, y + dy, 29) > 0.5 ? '#d8af93' : '#b98a6c')); } });
tile('cactus_side', p => { for (let x = 0; x < 16; x++) for (let y = 0; y < 16; y++) p(x, y, x % 4 === 0 ? '#3e7a2a' : (x % 4 === 2 && y % 5 === 1) ? '#e0ecb8' : pick(['#5a9a3a', '#4f8a34', '#62a540'], RND(x, y, 30))); });
tile('cactus_top', p => { nf(p, 0, 0, 16, 16, ['#6aa84a', '#5a9a3a'], 31); for (let i = 0; i < 16; i++) { p(i, 0, '#3e7a2a'); p(i, 15, '#3e7a2a'); p(0, i, '#3e7a2a'); p(15, i, '#3e7a2a'); } });
tile('wool_red', p => nf(p, 0, 0, 16, 16, ['#b52f28', '#a8291f', '#c03a31'], 32));
tile('glowstone', (p, e) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const c = pick(['#ffe08a', '#f5c25a', '#fff0b8', '#d9a040'], RND(x, y, 33)); p(x, y, c); e(x, y, c); } });
tile('tallgrass', p => { for (let b = 0; b < 7; b++) { const x0 = 1 + b * 2 + (RND(b, 34) > 0.5 ? 1 : 0), h = 6 + Math.floor(RND(b, 35) * 9), lean = RND(b, 36) - 0.5; for (let k = 0; k < h; k++) p(Math.round(x0 + lean * k * 0.4), 15 - k, pick(GRASS, RND(b, k, 37))); } });
tile('poppy', p => { for (let y = 8; y < 16; y++) p(7, y, '#3f7a2a'); p(6, 12, '#4f8a34'); p(8, 11, '#4f8a34'); for (let y = 4; y < 7; y++) for (let x = 6; x < 9; x++) p(x, y, '#d8322a'); p(7, 3, '#e04a3a'); p(5, 5, '#c02820'); p(9, 5, '#c02820'); p(7, 5, '#3a1a1a'); });
tile('dandelion', p => { for (let y = 9; y < 16; y++) p(7, y, '#3f7a2a'); p(8, 13, '#4f8a34'); for (let y = 6; y < 9; y++) for (let x = 6; x < 9; x++) p(x, y, '#f5d23a'); p(7, 5, '#ffe060'); });
tile('bookshelf', p => { boards(p, ['#b38a52', '#a77f4a'], '#7a5a34', 38); for (const r of [1, 9]) for (let x = 1; x < 15; x++) for (let y = r; y < r + 6; y++) p(x, y, pick(['#7a2a2a', '#2a4a7a', '#2a6a3a', '#8a6a2a', '#5a2a6a'], RND(x >> 1, r, 39))); });
tile('hay', p => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, (y === 4 || y === 11) ? '#8a5a20' : pick(['#d9b04a', '#c9a03a', '#e6c060'], RND(x, y, 40))); });

const COLS = 8, ROWS = Math.ceil(TILE_DEFS.length / COLS);
const atlasC = mk(COLS * 16, ROWS * 16), emC = mk(COLS * 16, ROWS * 16);
{
  const ag = atlasC.getContext('2d'), eg = emC.getContext('2d');
  eg.fillStyle = '#000'; eg.fillRect(0, 0, emC.width, emC.height);
  TILE_DEFS.forEach((paint, i) => {
    const ox = (i % COLS) * 16, oy = Math.floor(i / COLS) * 16;
    const p = (x, y, c) => { if (x < 0 || y < 0 || x > 15 || y > 15) return; ag.fillStyle = c; ag.fillRect(ox + x, oy + y, 1, 1); };
    const e = (x, y, c) => { eg.fillStyle = c; eg.fillRect(ox + x, oy + y, 1, 1); };
    paint(p, e);
  });
}
const atlas = tex(atlasC), emAtlas = tex(emC);
const EPS = 0.02 / (COLS * 16);
function tileUV(i) { const c = i % COLS, r = Math.floor(i / COLS); return [c / COLS + EPS, 1 - (r + 1) / ROWS + EPS, 1 / COLS - 2 * EPS, 1 / ROWS - 2 * EPS]; }

// ---------- block world ----------
const BT = {
  grass: { t: 'grass_top', s: 'grass_side', b: 'dirt' }, dirt: { a: 'dirt' }, stone: { a: 'stone' }, cobble: { a: 'cobble' }, mossy: { a: 'mossy' },
  log: { t: 'log_top', s: 'log_side', b: 'log_top' }, leaves: { a: 'leaves', see: 1 }, spruce: { a: 'spruce', see: 1 },
  planks: { a: 'planks' }, roof: { a: 'roof' }, sand: { a: 'sand' }, sandstone: { t: 'sandstone_top', s: 'sandstone', b: 'sandstone_top' },
  gravel: { a: 'gravel' }, path: { t: 'path', s: 'dirt', b: 'dirt' }, window: { a: 'window' }, wlit: { a: 'window_lit' },
  doorb: { a: 'door_b' }, doort: { a: 'door_t' }, furnace: { t: 'furnace_top', s: 'furnace_side', b: 'furnace_top', f: 'furnace_lit' },
  lava: { a: 'lava' }, coal: { a: 'coal_ore' }, iron: { a: 'iron_ore' }, cactus: { t: 'cactus_top', s: 'cactus_side', b: 'cactus_top' },
  wool: { a: 'wool_red' }, glow: { a: 'glowstone' }, books: { t: 'planks', s: 'bookshelf', b: 'planks' }, hay: { a: 'hay' },
};
const WORLD = new Map(), PLANTS = [];
const key = (x, y, z) => ((x + 2048) * 512 + (y + 128)) * 4096 + (z + 2048);
const setB = (x, y, z, t) => { if (t) WORLD.set(key(x, y, z), t); else WORLD.delete(key(x, y, z)); };
const getB = (x, y, z) => WORLD.get(key(x, y, z));

function vnoise(x, z, sc, seed) {
  const X = x / sc, Z = z / sc, x0 = Math.floor(X), z0 = Math.floor(Z), sm = v => v * v * (3 - 2 * v);
  const u = sm(X - x0), v = sm(Z - z0), a = hash(x0, z0, seed), b = hash(x0 + 1, z0, seed), c = hash(x0, z0 + 1, seed), d = hash(x0 + 1, z0 + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// regions along x: forest < 112, fields < 168, village < 238, cave hill < 292, desert >= 296
const REG = x => x < 112 ? 'forest' : x < 168 ? 'fields' : x < 238 ? 'village' : x < 292 ? 'hill' : 'desert';
function heightAt(x, z) {
  const back = z < -4 ? Math.min(1, (-4 - z) / 10) : 0, front = z > 7 ? Math.min(1, (z - 7) / 12) : 0, r = REG(x);
  let h = -1 + Math.round((vnoise(x, z, 9, 31) * 5 + vnoise(x, z, 23, 32) * 10) * back + vnoise(x, z, 7, 33) * 2.5 * front);
  if (r === 'village') h = -1 + Math.round(vnoise(x, z, 11, 34) * 2.5 * back);
  if (r === 'desert') h = -1 + Math.round(vnoise(x, z, 8, 35) * 3.5 * Math.max(back, front * 0.6));
  if (x >= 243 && x < 268 && z <= -1) { const hx = Math.min(x - 243, 267 - x); h = Math.max(h, -1 + Math.min(10, Math.round(hx * 1.3 + vnoise(x, z, 5, 36) * 2))); }
  return h;
}
const X0 = -24, X1 = 372, Z0 = -46, Z1 = 18;
function genTerrain() {
  for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
    const h = heightAt(x, z), r = REG(x);
    const lo = Math.min(h, heightAt(x - 1, z), heightAt(x + 1, z), heightAt(x, z - 1), heightAt(x, z + 1)) - 2;
    const rocky = r === 'hill' && h > 3;
    for (let y = lo; y <= h; y++) {
      let t;
      if (r === 'desert') t = y > h - 3 ? 'sand' : 'sandstone';
      else if (rocky) t = y === h && h < 7 && RND(x, z, 41) > 0.4 ? 'grass' : (RND(x, y, z) > 0.94 ? 'coal' : RND(x, y, z + 3) > 0.97 ? 'iron' : 'stone');
      else t = y === h ? 'grass' : y > h - 3 ? 'dirt' : 'stone';
      setB(x, y, z, t);
    }
  }
}
function oak(x, y, z, big = 0) {
  const h = big ? 7 : 4 + Math.floor(RND(x, z, 61) * 3), R0 = big ? 3 : 2;
  for (let i = 0; i < h; i++) setB(x, y + i, z, 'log');
  for (let dy = h - 3 - big; dy <= h; dy++) {
    const r = dy >= h - 1 ? R0 - 1 : R0;
    for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
      if (dx === 0 && dz === 0 && dy < h) continue;
      if (Math.abs(dx) === r && Math.abs(dz) === r && (dy === h || RND(x + dx, y + dy, z + dz) > 0.45)) continue;
      if (!getB(x + dx, y + dy, z + dz)) setB(x + dx, y + dy, z + dz, 'leaves');
    }
  }
  setB(x, y + h + 1, z, 'leaves');
}
function spruceT(x, y, z) {
  const h = 6 + Math.floor(RND(x, z, 62) * 4);
  for (let i = 0; i < h; i++) setB(x, y + i, z, 'log');
  for (let dy = 2; dy <= h; dy++) {
    const r = dy >= h - 1 ? (dy === h ? 0 : 1) : ((h - dy) % 3 === 0 ? 1 : 2) + (dy < 4 ? 1 : 0);
    for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
      if (dx === 0 && dz === 0 && dy < h) continue;
      if (Math.abs(dx) + Math.abs(dz) > r + (r > 1 ? 1 : 0)) continue;
      if (!getB(x + dx, y + dy, z + dz)) setB(x + dx, y + dy, z + dz, 'spruce');
    }
  }
  setB(x, y + h, z, 'spruce'); setB(x, y + h + 1, z, 'spruce');
}
const CLEAR = 40;  // clearing in the forest
function genTrees() {
  for (let gx = X0; gx < 168; gx += 3) for (let gz = Z0 + 2; gz < Z1 - 1; gz += 3) {
    const x = gx + Math.floor(RND(gx, gz, 52) * 3), z = gz + Math.floor(RND(gx, gz, 53) * 3), r = RND(gx, gz, 51), reg = REG(x);
    if (z >= -2 && z <= 2) continue;
    if (REG(x) === 'forest' && z > 2) continue;
    if (Math.abs(x - CLEAR) < 9 && z > -7) continue;
    if (reg === 'forest') { if (z > 2 && (r > 0.16 || z < 4)) continue; if (z < -2 && r > 0.8) continue; }
    else if (reg === 'fields') { if (r > 0.06 || z > 2) continue; }
    else continue;
    const y = heightAt(x, z) + 1;
    if (RND(x, z, 54) > 0.62 && reg === 'forest') spruceT(x, y, z); else oak(x, y, z);
  }
  oak(CLEAR - 3, 0, -2, 1);
}
function plant(x, z, tl) { const y = heightAt(x, z) + 1; if (getB(x, y, z) || getB(x, y - 1, z) !== 'grass') return; PLANTS.push([x, y, z, tl]); }
function genPlants() {
  for (let x = X0; x < 238; x++) for (let z = -16; z < Z1; z++) {
    if (z >= -1 && z <= 2) continue;
    const r = RND(x, z, 57), reg = REG(x);
    const pg = reg === 'fields' ? 0.35 : reg === 'forest' ? 0.12 : 0.1;
    if (r < pg) plant(x, z, 'tallgrass');
    else if (r < pg + (reg === 'fields' ? 0.07 : 0.025)) plant(x, z, RND(x, z, 58) > 0.5 ? 'poppy' : 'dandelion');
  }
}
// houses face +z, front wall at z = -3
function house(x0, w, d, o = {}) {
  const zf = -3, zb = zf - d + 1, h = o.h || 4, door = o.door ?? Math.floor(w / 2);
  for (let x = x0; x < x0 + w; x++) for (let z = zb; z <= zf; z++) {
    setB(x, -1, z, o.floor || 'planks');
    for (let y = 0; y < h; y++) {
      const ex = x === x0 || x === x0 + w - 1, ez = z === zb || z === zf;
      if (!ex && !ez) { setB(x, y, z, null); continue; }
      setB(x, y, z, ex && ez ? 'log' : y === 0 ? 'cobble' : (o.wall || 'planks'));
    }
  }
  const wins = o.wins || [1, w - 2];
  wins.forEach(dx => { if (dx !== door) { setB(x0 + dx, 1, zf, o.lit ? 'wlit' : 'window'); setB(x0 + dx, 2, zf, o.lit ? 'wlit' : 'window'); } });
  if (d > 4) { setB(x0, 1, zf - 2, 'window'); setB(x0 + w - 1, 1, zf - 2, 'window'); }
  if (o.broken) { setB(x0 + door, 0, zf, null); setB(x0 + door, 1, zf, null); }
  else { setB(x0 + door, 0, zf, 'doorb'); setB(x0 + door, 1, zf, 'doort'); }
  for (let k = 0; ; k++) {
    const za = zb - 1 + k, zc = zf + 1 - k; if (za > zc) break;
    for (let x = x0 - 1; x <= x0 + w; x++) { setB(x, h + k, za, 'roof'); setB(x, h + k, zc, 'roof'); }
    if (za + 1 <= zc - 1) for (let z = za + 1; z <= zc - 1; z++) { setB(x0, h + k, z, 'planks'); setB(x0 + w - 1, h + k, z, 'planks'); }
  }
  return { zf, zb, door: x0 + door };
}
const KIDX = 190, SMITHX = 209;
function genVillage() {
  for (let x = 160; x < 240; x++) for (const z of [0, 1]) setB(x, -1, z, RND(x, z, 71) > 0.25 ? 'path' : 'gravel');
  for (let z = -2; z <= -1; z++) for (const x of [173, 181, 193, 204, 225, 231]) setB(x, -1, z, 'path');
  house(171, 5, 5, {}); house(178, 6, 6, { h: 5 });
  house(KIDX, 7, 6, { broken: true, wins: [1, 5] });
  // inside the kid's house: bed, shelf, table
  setB(KIDX + 1, 0, -8, 'wool'); setB(KIDX + 2, 0, -8, 'wool'); setB(KIDX + 5, 0, -8, 'books'); setB(KIDX + 5, 1, -8, 'books'); setB(KIDX + 4, 0, -8, 'hay');
  house(201, 5, 5, { h: 4 });
  // blacksmith: cobble hall with an open front
  const sx = SMITHX, sw = 9, sd = 6, sh = 4, zf = -3, zb = zf - sd + 1;
  for (let x = sx; x < sx + sw; x++) for (let z = zb; z <= zf; z++) {
    setB(x, -1, z, 'cobble');
    for (let y = 0; y < sh; y++) {
      const ex = x === sx || x === sx + sw - 1, ez = z === zb, ef = z === zf;
      if (ef && !ex && y < sh - 1) { setB(x, y, z, null); continue; }
      if (!ex && !ez && !ef) { setB(x, y, z, null); continue; }
      setB(x, y, z, ex && (ez || ef) ? 'log' : 'cobble');
    }
  }
  for (let x = sx - 1; x <= sx + sw; x++) for (let z = zb - 1; z <= zf + 1; z++) setB(x, sh, z, 'roof');
  setB(sx + 1, 0, zb + 1, 'furnace'); setB(sx + 2, 0, zb + 1, 'furnace'); setB(sx + 1, 1, zb + 1, 'cobble');
  for (const x of [sx + 5, sx + 6]) for (const z of [zb + 1, zb + 2]) setB(x, -1, z, 'lava');
  setB(sx + 7, 0, zb + 1, 'books');
  house(222, 5, 6, {}); house(229, 6, 5, { h: 4 });
  // lamp posts
  for (const x of [199, 220, 235]) { setB(x, 0, 2, 'log'); setB(x, 1, 2, 'log'); setB(x, 2, 2, 'glow'); }
  // hay bales and a small farm
  setB(176, 0, 3, 'hay'); setB(177, 0, 3, 'hay'); setB(176, 1, 3, 'hay');
}
const CAVEX = 252;
function genCave() {
  for (let x = CAVEX; x <= CAVEX + 2; x++) for (let y = 0; y <= 2; y++) for (let z = -2; z <= -1; z++) {
    if (y === 2 && x !== CAVEX + 1 && z === -1) continue;
    setB(x, y, z, null);
  }
  for (let x = CAVEX; x <= CAVEX + 2; x++) for (let z = -2; z <= -1; z++) setB(x, -1, z, 'gravel');
  for (let x = 238; x < 252; x++) setB(x, -1, 0, 'gravel');
}
const PYRX = 330, PYRZ = -16;
function genDesert() {
  for (let k = 0; k < 8; k++) { const r = 7 - k; for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) setB(PYRX + x, k, PYRZ + z, 'sandstone'); }
  setB(PYRX, 0, PYRZ + 7, null); setB(PYRX, 1, PYRZ + 7, null); setB(PYRX, 0, PYRZ + 6, null); setB(PYRX, 1, PYRZ + 6, null);
  for (let i = 0; i < 26; i++) {
    const x = 298 + Math.floor(RND(i, 75) * 70), z = -30 + Math.floor(RND(i, 76) * 44);
    if (Math.abs(x - PYRX) < 10 && Math.abs(z - PYRZ) < 10) continue; if (z > -2 && z < 3) continue;
    const y = heightAt(x, z) + 1, hh = 1 + Math.floor(RND(i, 77) * 3); for (let k = 0; k < hh; k++) setB(x, y + k, z, 'cactus');
  }
}
genTerrain(); genVillage(); genCave(); genDesert(); genTrees(); genPlants();

// meshing with per-vertex ambient occlusion
const FACES = [
  { n: [1, 0, 0], o: [1, 0, 1], u: [0, 0, -1], v: [0, 1, 0], k: 's', f: 0.8 },
  { n: [-1, 0, 0], o: [0, 0, 0], u: [0, 0, 1], v: [0, 1, 0], k: 's', f: 0.8 },
  { n: [0, 0, 1], o: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], k: 'f', f: 0.9 },
  { n: [0, 0, -1], o: [1, 0, 0], u: [-1, 0, 0], v: [0, 1, 0], k: 's', f: 0.72 },
  { n: [0, 1, 0], o: [0, 1, 1], u: [1, 0, 0], v: [0, 0, -1], k: 't', f: 1.0 },
  { n: [0, -1, 0], o: [0, 0, 0], u: [1, 0, 0], v: [0, 0, 1], k: 'b', f: 0.55 },
];
const AO = [0.45, 0.64, 0.82, 1.0];
const blockMat = new THREE.MeshLambertMaterial({ map: atlas, emissiveMap: emAtlas, emissive: 0xffffff, vertexColors: true, alphaTest: 0.5 });
function tileOf(type, k) { const d = BT[type]; const nm = k === 't' ? (d.t || d.a) : k === 'b' ? (d.b || d.a) : k === 'f' ? (d.f || d.s || d.a) : (d.s || d.a); return T[nm]; }
function buildWorld() {
  const chunks = new Map();
  const occ = (x, y, z) => { const b = getB(x, y, z); return b ? 1 : 0; };
  const skyCache = new Map();
  const skyAt = (x, y, z) => {  // 1 open sky, lower under roofs and leaves
    const k = key(x, y, z); if (skyCache.has(k)) return skyCache.get(k);
    let v = 1; for (let dy = 1; dy <= 14; dy++) { const b = getB(x, y + dy, z); if (!b) continue; if (BT[b].see) v = Math.min(v, 0.72); else { v = dy <= 2 ? 0.3 : 0.38; break; } }
    skyCache.set(k, v); return v;
  };
  for (const [kk, type] of WORLD) {
    const z = (kk % 4096) - 2048, rest = Math.floor(kk / 4096), y = (rest % 512) - 128, x = Math.floor(rest / 512) - 2048;
    const ck = Math.floor(x / 16) + ',' + Math.floor(z / 16);
    let C = chunks.get(ck); if (!C) { C = { pos: [], nor: [], uv: [], col: [], idx: [] }; chunks.set(ck, C); }
    const see = BT[type].see;
    for (const F of FACES) {
      const nx = x + F.n[0], ny = y + F.n[1], nz = z + F.n[2], nb = getB(nx, ny, nz);
      if (nb && (!BT[nb].see || (see && nb === type))) continue;
      const [u0, v0, du, dv] = tileUV(tileOf(type, F.k));
      const skyL = skyAt(nx, ny - (F.n[1] < 0 ? 0 : 0), nz);
      const base = C.pos.length / 3, aos = [];
      for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const px = x + F.o[0] + F.u[0] * a + F.v[0] * b, py = y + F.o[1] + F.u[1] * a + F.v[1] * b, pz = z + F.o[2] + F.u[2] * a + F.v[2] * b;
        C.pos.push(px, py, pz); C.nor.push(...F.n); C.uv.push(u0 + du * a, v0 + dv * b);
        const su = a ? F.u : F.u.map(q => -q), sv = b ? F.v : F.v.map(q => -q);
        const s1 = occ(nx + su[0], ny + su[1], nz + su[2]), s2 = occ(nx + sv[0], ny + sv[1], nz + sv[2]), cc = occ(nx + su[0] + sv[0], ny + su[1] + sv[1], nz + su[2] + sv[2]);
        const ao = s1 && s2 ? 0 : 3 - (s1 + s2 + cc); aos.push(ao);
        const l = F.f * AO[ao] * skyL; C.col.push(l, l, l);
      }
      if (aos[0] + aos[2] >= aos[1] + aos[3]) C.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      else C.idx.push(base, base + 1, base + 3, base + 1, base + 2, base + 3);
    }
  }
  for (const C of chunks.values()) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(C.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(C.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(C.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C.col, 3)); g.setIndex(C.idx);
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, blockMat); m.castShadow = true; m.receiveShadow = true; scene.add(m);
  }
  // plants: crossed quads
  const pos = [], nor = [], uv = [], idx = [];
  for (const [x, y, z, tl] of PLANTS) {
    const [u0, v0, du, dv] = tileUV(T[tl]), jx = (RND(x, z, 59) - 0.5) * 0.3, jz = (RND(x, z, 60) - 0.5) * 0.3;
    for (const [ax, az, bx, bz] of [[0.15, 0.15, 0.85, 0.85], [0.15, 0.85, 0.85, 0.15]]) {
      const b = pos.length / 3;
      pos.push(x + ax + jx, y, z + az + jz, x + bx + jx, y, z + bz + jz, x + bx + jx, y + 0.9, z + bz + jz, x + ax + jx, y + 0.9, z + az + jz);
      for (let i = 0; i < 4; i++) nor.push(0, 1, 0);
      uv.push(u0, v0, u0 + du, v0, u0 + du, v0 + dv, u0, v0 + dv);
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const pm = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: atlas, alphaTest: 0.5, side: THREE.DoubleSide }));
  pm.receiveShadow = true; scene.add(pm);
}
buildWorld();

// ---------- sky ----------
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float h = clamp(vP.y, 0.0, 1.0); gl_FragColor = vec4(mix(hor, top, smoothstep(0.0, 0.5, h)), 1.0);\n#include <colorspace_fragment>\n}',
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), skyMat); sky.renderOrder = -10; scene.add(sky);
const starGeo = new THREE.BufferGeometry(); {
  const p = []; for (let i = 0; i < 900; i++) { const a = RND(i, 1) * Math.PI * 2, e = Math.asin(0.05 + RND(i, 2) * 0.95); p.push(Math.cos(e) * Math.cos(a) * 480, Math.sin(e) * 480, Math.cos(e) * Math.sin(a) * 480); }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
}
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 2.5, sizeAttenuation: false, fog: false, transparent: true, depthWrite: false });
const stars = new THREE.Points(starGeo, starMat); stars.renderOrder = -9; scene.add(stars);
function discTex(kind) {
  const c = mk(16, 16), g = c.getContext('2d'), p = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  if (kind === 'moon') { nf(p, 2, 2, 12, 12, ['#eef1ff', '#e2e6f6', '#f6f8ff'], 301); [[5, 5], [6, 5], [5, 6], [10, 9], [9, 10], [10, 10], [7, 11]].forEach(([x, y]) => p(x, y, '#c4cae0')); }
  else { nf(p, 2, 2, 12, 12, ['#fff6b0', '#ffe878', '#ffffff'], 302); }
  return tex(c);
}
function halo(col) { const c = mk(128, 128), g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const moon = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: discTex('moon'), fog: false, transparent: true, depthWrite: false }));
const sunD = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), new THREE.MeshBasicMaterial({ map: discTex('sun'), fog: false, transparent: true, depthWrite: false }));
const haloM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: halo('rgba(255,255,255,0.55)'), fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
[moon, sunD, haloM].forEach(m => { m.renderOrder = -8; scene.add(m); });
// voxel clouds
{
  const pos = [], idx = [];
  const box = (x, y, z, w, h, d) => { const b = pos.length / 3; const v = [[0, 0, 0], [w, 0, 0], [w, h, 0], [0, h, 0], [0, 0, d], [w, 0, d], [w, h, d], [0, h, d]]; v.forEach(q => pos.push(x + q[0], y + q[1], z + q[2])); [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [3, 7, 6, 2], [0, 4, 7, 3], [1, 2, 6, 5]].forEach(f => idx.push(b + f[0], b + f[1], b + f[2], b + f[0], b + f[2], b + f[3])); };
  for (let cx = -60; cx < 420; cx += 4) for (let cz = -140; cz < 20; cz += 4) if (vnoise(cx, cz, 26, 88) > 0.68) box(cx, 46, cz, 4, 2, 4);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  var clouds = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false })); scene.add(clouds);
}

// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 160 });
sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03; scene.add(sun, sun.target);
const PLs = [0, 1, 2, 3, 4].map(() => { const l = new THREE.PointLight(0xffffff, 0, 12, 1.6); scene.add(l); return l; });
let plN = 0;
function addLight(x, y, z, col, I, dist = 12) { const l = PLs[plN++]; if (!l) return; l.position.set(x, y, z); l.color.set(col); l.intensity = I; l.distance = dist; }

const MOODS = {
  night: { top: '#03061a', hor: '#1a2656', fog: '#121a40', fn: 8, ff: 62, hs: '#4656a8', hg: '#0e1220', hi: 0.62, sc: '#9fb2ff', si: 0.5, dir: [-0.35, 1, 0.45], stars: 1, moon: 1, sun: 0, cloud: 0.18 },
  dawn: { top: '#33357a', hor: '#ffa070', fog: '#e8a084', fn: 25, ff: 130, hs: '#ffc8a8', hg: '#4a3040', hi: 1.25, sc: '#ffb478', si: 2.2, dir: [1, 0.32, 0.55], stars: 0.25, moon: 0, sun: 1, cloud: 0.55 },
  day: { top: '#3f86e0', hor: '#c2e2ff', fog: '#bcdcff', fn: 30, ff: 170, hs: '#d8ecff', hg: '#7a6848', hi: 1.35, sc: '#fff1d6', si: 2.5, dir: [0.55, 1, 0.65], stars: 0, moon: 0, sun: 1, cloud: 0.85 },
  dusk: { top: '#2a3a80', hor: '#ffb48a', fog: '#c9a0a0', fn: 20, ff: 120, hs: '#ffd0b0', hg: '#40303a', hi: 1.15, sc: '#ffc090', si: 1.6, dir: [-0.8, 0.45, 0.5], stars: 0, moon: 0, sun: 1, cloud: 0.6 },
};
const C1 = new THREE.Color(), C2 = new THREE.Color();
const mixc = (a, b, k) => C1.set(a).lerp(C2.set(b), k).getHex();
function mood(name, name2, k = 0) {
  const A = MOODS[name], B = MOODS[name2 || name], L = (p) => lerp(A[p], B[p], k);
  skyMat.uniforms.top.value.set(mixc(A.top, B.top, k)); skyMat.uniforms.hor.value.set(mixc(A.hor, B.hor, k));
  scene.fog.color.set(mixc(A.fog, B.fog, k)); scene.fog.near = L('fn'); scene.fog.far = L('ff');
  hemi.color.set(mixc(A.hs, B.hs, k)); hemi.groundColor.set(mixc(A.hg, B.hg, k)); hemi.intensity = L('hi');
  sun.color.set(mixc(A.sc, B.sc, k)); sun.intensity = L('si');
  const d = A.dir.map((v, i) => lerp(v, B.dir[i], k)); MOOD.dir.set(...d).normalize();
  starMat.opacity = L('stars'); stars.visible = starMat.opacity > 0.01;
  MOOD.moon = L('moon'); MOOD.sun = L('sun'); clouds.material.opacity = L('cloud');
  clouds.material.color.set(mixc(name === 'night' ? '#3a4470' : '#ffffff', name2 === 'night' ? '#3a4470' : (name2 || name) === 'dawn' ? '#ffd8c8' : '#ffffff', k));
}
const MOOD = { dir: new THREE.Vector3(0, 1, 0), moon: 0, sun: 0, sunAt: null };

// ---------- box-model characters ----------
function boxPart(w, h, d, faces, anchor = 'center') {
  const geo = new THREE.BoxGeometry(w * s16, h * s16, d * s16);
  if (anchor === 'top') geo.translate(0, -h * s16 / 2, 0);
  if (anchor === 'bottom') geo.translate(0, h * s16 / 2, 0);
  if (anchor === 'back') geo.translate(0, 0, d * s16 / 2);
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  const mats = ['px', 'nx', 'py', 'ny', 'pz', 'nz'].map((k, i) => {
    const f = faces[k] || ((k === 'px' || k === 'nx') && faces.side) || faces.all;
    const cw = Math.max(1, Math.ceil(dims[i][0])), ch = Math.max(1, Math.ceil(dims[i][1])), c = mk(cw, ch), g = c.getContext('2d');
    f((x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); }, cw, ch);
    return new THREE.MeshLambertMaterial({ map: tex(c) });
  });
  const m = new THREE.Mesh(geo, mats); m.castShadow = true; m.receiveShadow = true; return m;
}
const fill = (cols, seed) => (p, w, h) => nf(p, 0, 0, w, h, cols, seed);
const ACTORS = [];
function humanoid(o) {
  const root = new THREE.Group(), rig = new THREE.Group(), inner = new THREE.Group();
  const [lw, lh, ld] = o.leg.dim, [bw, bh, bd] = o.body.dim, [aw, ah, ad] = o.arm.dim, [hw, hh, hd] = o.head.dim;
  const cy = (lh + bh / 2) * s16; rig.position.y = cy; inner.position.y = -cy; root.add(rig); rig.add(inner);
  const hips = new THREE.Group(); hips.position.y = lh * s16; inner.add(hips);
  const body = boxPart(bw, bh, bd, o.body.faces, 'bottom'); hips.add(body);
  const neck = new THREE.Group(); neck.position.y = bh * s16; hips.add(neck);
  const head = boxPart(hw, hh, hd, o.head.faces, 'bottom'); neck.add(head);
  const arm = side => {
    const g = new THREE.Group(); g.position.set(side * (bw + aw) / 2 * s16, (bh - 2) * s16, 0);
    const m = boxPart(aw, ah, ad, o.arm.faces(side), 'top'); m.position.y = 2 * s16; g.add(m);
    const hand = new THREE.Group(); hand.position.set(0, -(ah - 3.5) * s16, 0); g.add(hand); hips.add(g); return [g, hand];
  };
  const [armR, handR] = arm(-1), [armL, handL] = arm(1);
  const leg = side => { const g = new THREE.Group(); g.position.set(side * (o.legX ?? lw / 2) * s16, lh * s16, 0); g.add(boxPart(lw, lh, ld, o.leg.faces(side), 'top')); inner.add(g); return g; };
  const a = { root, rig, inner, hips, body, neck, head, armR, armL, handR, handL, legR: leg(-1), legL: leg(1), hh, faceMat: head.material[4] };
  scene.add(root); ACTORS.push(a); return a;
}
// hero
const SKIN = ['#e9b48c', '#e2a983', '#efbd96'], HAIR = ['#5a3a1e', '#4d311a', '#674326'];
const HOOD = ['#f07a1f', '#e8701a', '#f68a30'], HOOD_D = '#c95f12', JEANS = ['#2f4fa8', '#29479a', '#3658b5'];
const FACE_CACHE = new Map();
function heroFace(expr, blink) {
  const k = expr + blink; if (FACE_CACHE.has(k)) return FACE_CACHE.get(k);
  const c = mk(8, 8), g = c.getContext('2d'), p = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  nf(p, 0, 0, 8, 8, SKIN, 101); nf(p, 0, 0, 8, 2, HAIR, 102); [0, 1, 6, 7].forEach(x => p(x, 2, HAIR[1])); p(3, 2, HAIR[0]); p(4, 2, HAIR[2]); p(0, 3, HAIR[1]); p(7, 3, HAIR[1]);
  const BR = '#3e2614', IR = '#2f58c9', IR2 = '#1f3c8f', WH = '#ffffff', M = '#8e3b2c', big = expr === 'surprised' || expr === 'scared';
  if (expr === 'determined') { p(1, 3, BR); p(2, 3, BR); p(3, 3, BR); p(4, 3, BR); p(5, 3, BR); p(6, 3, BR); p(1, 2, BR); p(6, 2, BR); }
  else if (expr === 'worried' || expr === 'scared') { p(1, 3, BR); p(2, 2, BR); p(5, 2, BR); p(6, 3, BR); }
  else { p(1, 3, BR); p(2, 3, BR); p(5, 3, BR); p(6, 3, BR); }
  if (blink) [1, 2, 5, 6].forEach(x => p(x, 4, '#b9805c'));
  else if (expr === 'happy') { [1, 2, 5, 6].forEach(x => p(x, 4, '#3a2416')); p(1, 3, SKIN[0]); p(6, 3, SKIN[0]); }
  else if (big) { p(1, 4, WH); p(2, 4, IR); p(5, 4, IR); p(6, 4, WH); p(1, 5, WH); p(2, 5, IR2); p(5, 5, IR2); p(6, 5, WH); }
  else { p(1, 4, WH); p(2, 4, IR); p(5, 4, IR); p(6, 4, WH); }
  if (!big) { p(3, 5, '#d39570'); p(4, 5, '#d39570'); }
  if (expr === 'happy') { p(2, 6, M); p(3, 6, WH); p(4, 6, WH); p(5, 6, M); p(3, 7, M); p(4, 7, M); }
  else if (big) { [[3, 6], [4, 6], [3, 7], [4, 7]].forEach(([x, y]) => p(x, y, '#4a1c16')); }
  else if (expr === 'determined') { [2, 3, 4, 5].forEach(x => p(x, 6, M)); }
  else if (expr === 'worried') { p(3, 6, M); p(4, 6, M); p(2, 7, M); p(5, 7, M); }
  else { p(3, 6, M); p(4, 6, M); }
  const t = tex(c); FACE_CACHE.set(k, t); return t;
}
const hero = humanoid({
  head: { dim: [8, 8, 8], faces: { pz: (p) => {}, nz: fill(HAIR, 103), py: fill(HAIR, 104), ny: fill(SKIN, 105), side: (p) => { nf(p, 0, 0, 8, 8, SKIN, 106); nf(p, 0, 0, 8, 3, HAIR, 107); for (let y = 3; y < 6; y++) { p(0, y, HAIR[1]); p(1, y, HAIR[0]); } p(5, 4, '#d39570'); } } },
  body: { dim: [8, 12, 4], faces: { pz: p => { nf(p, 0, 0, 8, 12, HOOD, 111); for (let x = 0; x < 8; x++) p(x, 11, HOOD_D); for (let x = 1; x < 7; x++) p(x, 0, HOOD_D); [[3, 1], [3, 2], [4, 1], [4, 2]].forEach(([x, y]) => p(x, y, '#ffffff')); p(3, 3, '#dddddd'); p(4, 3, '#dddddd'); for (let x = 1; x < 7; x++) p(x, 7, HOOD_D); for (let x = 2; x < 6; x++) p(x, 8, '#d96814'); p(1, 8, HOOD_D); p(6, 8, HOOD_D); }, nz: p => { nf(p, 0, 0, 8, 12, HOOD, 112); for (let x = 1; x < 7; x++) for (let y = 0; y < 3; y++) p(x, y, '#d86a16'); for (let x = 0; x < 8; x++) p(x, 11, HOOD_D); }, all: fill(HOOD, 113) } },
  arm: { dim: [4, 12, 4], faces: () => ({ all: p => { nf(p, 0, 0, 4, 9, HOOD, 114); for (let x = 0; x < 4; x++) p(x, 9, HOOD_D); nf(p, 0, 10, 4, 2, SKIN, 115); }, py: fill(HOOD, 116), ny: fill(SKIN, 117) }) },
  leg: { dim: [4, 12, 4], faces: () => ({ all: p => { nf(p, 0, 0, 4, 10, JEANS, 118); nf(p, 0, 10, 4, 2, ['#f2f2f2', '#dedede'], 119); p(1, 10, '#9a9a9a'); }, py: fill(JEANS, 120), ny: fill(['#7a7a7a'], 121) }) },
});
// zombie Gena
const ZSKIN = ['#5a9a4a', '#4f8a42', '#62a552'], SHIRT = ['#6a4c9c', '#5e4290', '#7a5aaa'], PANTS = ['#5b4632', '#4e3b2a', '#664f38'];
function zombieModel(seed) {
  return humanoid({
    head: { dim: [8, 8, 8], faces: { pz: p => { nf(p, 0, 0, 8, 8, ZSKIN, seed); nf(p, 0, 0, 8, 1, ['#3e6e32', '#46783a'], seed + 1); [[1, 3], [2, 3], [5, 3], [6, 3]].forEach(([x, y]) => p(x, y, '#2e4a28')); [[1, 4], [2, 4], [5, 4], [6, 4]].forEach(([x, y]) => p(x, y, '#141c14')); p(2, 4, '#c8e05a'); p(5, 4, '#c8e05a'); [2, 3, 4, 5].forEach(x => p(x, 6, '#2e4a28')); p(3, 7, '#2e4a28'); p(6, 1, '#7a3030'); p(6, 2, '#7a3030'); }, all: fill(ZSKIN, seed + 2), py: fill(['#3e6e32', '#46783a'], seed + 3) } },
    body: { dim: [8, 12, 4], faces: { all: p => { nf(p, 0, 0, 8, 12, SHIRT, seed + 4); [[2, 9], [3, 10], [6, 4], [5, 11], [1, 6]].forEach(([x, y]) => p(x, y, ZSKIN[0])); } } },
    arm: { dim: [4, 12, 4], faces: () => ({ all: p => { nf(p, 0, 0, 4, 5, SHIRT, seed + 5); nf(p, 0, 5, 4, 7, ZSKIN, seed + 6); } }) },
    leg: { dim: [4, 12, 4], faces: () => ({ all: p => { nf(p, 0, 0, 4, 10, PANTS, seed + 7); nf(p, 0, 10, 4, 2, ['#3a3a40', '#2e2e34'], seed + 8); } }) },
  });
}
const gena = zombieModel(130), zomb2 = zombieModel(140), zomb3 = zombieModel(150);
// skeleton
const BONE = ['#d9d9d9', '#cfcfcf', '#e3e3e3', '#c6c6c6'];
const skel = humanoid({
  head: { dim: [8, 8, 8], faces: { pz: p => { nf(p, 0, 0, 8, 8, BONE, 160); [[1, 3], [2, 3], [1, 4], [2, 4], [5, 3], [6, 3], [5, 4], [6, 4]].forEach(([x, y]) => p(x, y, '#262626')); p(3, 5, '#555'); p(4, 5, '#555'); for (let x = 1; x < 7; x++) p(x, 6, x % 2 ? '#3a3a3a' : '#e8e8e8'); }, all: fill(BONE, 161) } },
  body: { dim: [8, 12, 4], faces: { all: p => { nf(p, 0, 0, 8, 12, ['#2c2c2c', '#262626'], 162); for (const y of [1, 3, 5, 7]) for (let x = 1; x < 7; x++) p(x, y, pick(BONE, RND(x, y, 163))); for (let y = 0; y < 12; y++) { p(3, y, BONE[0]); p(4, y, BONE[1]); } for (let x = 1; x < 7; x++) { p(x, 10, BONE[2]); p(x, 11, BONE[3]); } } } },
  arm: { dim: [2, 12, 2], faces: () => ({ all: fill(BONE, 164) }) },
  leg: { dim: [2, 12, 2], faces: () => ({ all: fill(BONE, 165) }) }, legX: 2,
});
// villagers
function villagerModel(robe, o = {}) {
  const sk = o.skin || ['#c9a07c', '#bd9470', '#d4ab86'];
  const a = humanoid({
    head: { dim: [8, 10, 8], faces: { pz: p => { nf(p, 0, 0, 8, 10, sk, 170); nf(p, 0, 0, 8, 2, o.hair || ['#5a4030', '#4e3628'], 171); for (let x = 1; x < 7; x++) p(x, 3, '#3a2a1e'); p(1, 4, '#ffffff'); p(2, 4, '#2f7a3a'); p(5, 4, '#2f7a3a'); p(6, 4, '#ffffff'); if (o.kid) { p(2, 8, '#7a4a32'); p(5, 8, '#7a4a32'); p(3, 9, '#7a4a32'); p(4, 9, '#7a4a32'); } else { for (let x = 2; x < 6; x++) p(x, 8, o.stache ? '#8a8a8a' : '#7a4a32'); if (o.stache) { p(1, 8, '#8a8a8a'); p(6, 8, '#8a8a8a'); p(1, 9, '#8a8a8a'); p(6, 9, '#8a8a8a'); } } }, all: fill(sk, 172), py: fill(o.hair || ['#5a4030', '#4e3628'], 173) } },
    body: { dim: [8, 12, 6], faces: { pz: p => { nf(p, 0, 0, 8, 12, robe, 174); if (o.apron) nf(p, 1, 2, 6, 10, o.apron, 175); }, all: fill(robe, 176) } },
    arm: { dim: [4, 12, 4], faces: () => ({ all: p => { nf(p, 0, 0, 4, 9, robe, 177); nf(p, 0, 9, 4, 3, sk, 178); } }) },
    leg: { dim: [4, 12, 4], faces: () => ({ all: p => { nf(p, 0, 0, 4, 10, ['#4a3a2e', '#3e3026'], 179); nf(p, 0, 10, 4, 2, ['#2e2620'], 180); } }) },
  });
  const nose = boxPart(2, 4, 2, { all: fill(sk.map(c => shade(c, -16)), 181) }); nose.position.set(0, 3.5 * s16, 5 * s16); a.head.add(nose);
  const skirt = boxPart(8, 8, 6, { pz: p => { nf(p, 0, 0, 8, 8, robe, 182); if (o.apron) nf(p, 1, 0, 6, 8, o.apron, 183); }, all: fill(robe, 184) }, 'top'); skirt.position.y = 0.5 * s16; a.hips.add(skirt);
  return a;
}
const kid = villagerModel(['#3a6fd0', '#3264c0', '#4478dc'], { kid: true, hair: ['#b07a3a', '#a06a30'] }); kid.root.scale.setScalar(0.62);
const smith = villagerModel(['#6d4c3d', '#634436', '#775444'], { apron: ['#2b2b33', '#25252c', '#32323a'], stache: true, hair: ['#3a3a3a', '#2e2e2e'] });
// golem
const IRON = ['#dcd6c8', '#d1cabb', '#e6e0d3', '#c4bdae'];
const vines = seed => (p, w, h) => { nf(p, 0, 0, w, h, IRON, seed); for (let i = 0; i < Math.ceil(w * h / 18); i++) { const x = Math.floor(RND(i, seed, 1) * w), y0 = Math.floor(RND(i, seed, 2) * h), L = 1 + Math.floor(RND(i, seed, 3) * 4); for (let k = 0; k < L; k++) p(x, Math.min(h - 1, y0 + k), RND(i, k, seed) > 0.5 ? '#4f8a34' : '#3e7a2a'); } for (let i = 0; i < 3; i++) p(Math.floor(RND(i, seed, 4) * w), Math.floor(RND(i, seed, 5) * h), '#9a9488'); };
const golem = humanoid({
  head: { dim: [8, 10, 8], faces: { pz: p => { nf(p, 0, 0, 8, 10, IRON, 190); for (let x = 1; x < 7; x++) p(x, 3, '#6a6458'); p(2, 4, '#2a2420'); p(5, 4, '#2a2420'); p(1, 4, '#ffffff'); p(6, 4, '#ffffff'); p(2, 8, '#8a8478'); p(5, 8, '#8a8478'); for (let y = 0; y < 3; y++) p(1, y, '#4f8a34'); }, all: vines(191) } },
  body: { dim: [16, 14, 10], faces: { all: vines(192) } },
  arm: { dim: [4, 26, 6], faces: () => ({ all: vines(193) }) },
  leg: { dim: [6, 14, 5], faces: () => ({ all: vines(194) }) }, legX: 4,
});
{ const nose = boxPart(2, 4, 2, { all: fill(['#c4bdae', '#b8b0a0'], 195) }); nose.position.set(0, 3.5 * s16, 5 * s16); golem.head.add(nose); }
// wolf Kubik
const FUR = ['#ececec', '#e1e1e1', '#f5f5f5', '#d6d6d6'];
const WOLF_FACES = new Map();
function wolfFace(expr) {
  if (WOLF_FACES.has(expr)) return WOLF_FACES.get(expr);
  const c = mk(6, 6), g = c.getContext('2d'), p = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  nf(p, 0, 0, 6, 6, FUR, 201); const D = '#202020';
  if (expr === 'sad') { p(1, 3, D); p(4, 3, D); p(2, 2, '#9a9a9a'); p(3, 2, '#9a9a9a'); }
  else if (expr === 'happy') { p(1, 2, D); p(4, 2, D); p(0, 2, '#bdbdbd'); p(5, 2, '#bdbdbd'); p(0, 4, '#f0a0b0'); p(5, 4, '#f0a0b0'); }
  else if (expr === 'angry') { p(1, 3, D); p(4, 3, D); p(1, 2, '#6a6a6a'); p(4, 2, '#6a6a6a'); p(2, 2, '#9a9a9a'); p(3, 2, '#9a9a9a'); }
  else { p(1, 2, D); p(4, 2, D); }
  const t = tex(c); WOLF_FACES.set(expr, t); return t;
}
function wolfModel() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const torso = boxPart(6, 6, 10, { all: fill(FUR, 210) }); torso.position.set(0, 9.5 * s16, 0); body.add(torso);
  const mane = boxPart(7, 7, 4, { all: fill(FUR.map(c => shade(c, 6)), 211) }); mane.position.set(0, 10.5 * s16, 3 * s16); body.add(mane);
  const collar = boxPart(7.4, 2, 2, { all: fill(['#d02a2a', '#b82222', '#e03838'], 212) }); collar.position.set(0, 12 * s16, 5 * s16); body.add(collar);
  const tag = boxPart(1.5, 1.5, 0.6, { all: fill(['#ffd84a'], 213) }); tag.position.set(0, 10.8 * s16, 6.1 * s16); body.add(tag);
  const headG = new THREE.Group(); headG.position.set(0, 12.5 * s16, 5.5 * s16); body.add(headG);
  const head = boxPart(6, 6, 4, { all: fill(FUR, 214) }, 'back'); headG.add(head);
  const snout = boxPart(3, 3, 3, { pz: p => { nf(p, 0, 0, 3, 3, ['#e6ddd4', '#dcd2c6'], 215); p(1, 0, '#1a1a1a'); p(1, 2, '#5a5a5a'); }, all: fill(['#e6ddd4', '#dcd2c6'], 216) }); snout.position.set(0, -1.5 * s16, 5.5 * s16); headG.add(snout);
  const tongue = boxPart(1.2, 0.5, 1.5, { all: fill(['#e0607a'], 217) }); tongue.position.set(0, -3.2 * s16, 6.2 * s16); headG.add(tongue);
  [-2, 2].forEach(x => { const e = boxPart(2, 2, 1, { all: fill(FUR, 218), pz: fill(['#e8a0a8', '#f0b0b8'], 219) }); e.position.set(x * s16, 4 * s16, 1.5 * s16); headG.add(e); });
  const legs = [[-1.9, 3.5], [1.9, 3.5], [-1.9, -3.5], [1.9, -3.5]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x * s16, 7 * s16, z * s16); g.add(boxPart(2, 7, 2, { all: p => { nf(p, 0, 0, 2, 8, FUR, 220); p(0, 7, '#bdbdbd'); p(1, 7, '#bdbdbd'); } }, 'top')); body.add(g); return g; });
  const tail = new THREE.Group(); tail.position.set(0, 12 * s16, -5 * s16); tail.add(boxPart(2, 7, 2, { all: p => { nf(p, 0, 0, 2, 7, FUR, 221); p(0, 6, '#c8c8c8'); p(1, 6, '#c8c8c8'); } }, 'top')); body.add(tail);
  head.material[4] = head.material[4].clone();
  const w = { root, body, headG, head, legs, tail, tongue, faceMat: head.material[4] };
  root.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  scene.add(root); ACTORS.push(w); return w;
}
const kubik = wolfModel(); kubik.root.scale.setScalar(1.25);

// ---------- pixel items ----------
function pixelGroup(cells, grip, size = 1) {
  const map = new Map(); cells.forEach(c => { if (c[0] >= 0 && c[0] < 16 && c[1] >= 0 && c[1] < 16) map.set(c[0] + ',' + c[1], c); });
  const mkGeo = (glow) => {
    const pos = [], nor = [], col = [], idx = [], cc = new THREE.Color();
    const quad = (pts, n, c) => { const b = pos.length / 3; pts.forEach(q => { pos.push(...q); nor.push(...n); col.push(c.r, c.g, c.b); }); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    for (const [x, y, hex, gl] of map.values()) {
      if (!!gl !== glow) continue;
      cc.set(hex);
      const X = x - grip[0], Y = grip[1] - y, z0 = -0.5, z1 = 0.5;
      quad([[X, Y - 1, z1], [X + 1, Y - 1, z1], [X + 1, Y, z1], [X, Y, z1]], [0, 0, 1], cc);
      quad([[X + 1, Y - 1, z0], [X, Y - 1, z0], [X, Y, z0], [X + 1, Y, z0]], [0, 0, -1], cc);
      const has = (dx, dy) => map.has((x + dx) + ',' + (y + dy));
      const dk = cc.clone().multiplyScalar(0.75);
      if (!has(1, 0)) quad([[X + 1, Y - 1, z1], [X + 1, Y - 1, z0], [X + 1, Y, z0], [X + 1, Y, z1]], [1, 0, 0], dk);
      if (!has(-1, 0)) quad([[X, Y - 1, z0], [X, Y - 1, z1], [X, Y, z1], [X, Y, z0]], [-1, 0, 0], dk);
      if (!has(0, -1)) quad([[X, Y, z1], [X + 1, Y, z1], [X + 1, Y, z0], [X, Y, z0]], [0, 1, 0], cc);
      if (!has(0, 1)) quad([[X, Y - 1, z0], [X + 1, Y - 1, z0], [X + 1, Y - 1, z1], [X, Y - 1, z1]], [0, -1, 0], dk);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
  };
  const grp = new THREE.Group(), inner = new THREE.Group(); inner.scale.setScalar(size / 16); grp.add(inner);
  const lit = new THREE.Mesh(mkGeo(false), new THREE.MeshLambertMaterial({ vertexColors: true })); lit.castShadow = true; inner.add(lit);
  if (cells.some(c => c[3])) inner.add(new THREE.Mesh(mkGeo(true), new THREE.MeshBasicMaterial({ vertexColors: true })));
  return grp;
}
function swordCells(blade, edge, mid, guard, handle) {
  const c = [];
  for (let i = 0; i < 10; i++) c.push([5 + i, 10 - i, mid], [6 + i, 10 - i, edge], [5 + i, 9 - i, blade]);
  c.push([15, 0, edge]);
  [[2, 9], [3, 10], [4, 11], [5, 12], [6, 13]].forEach(([x, y]) => c.push([x, y, guard]));
  [[3, 12], [2, 13], [1, 14]].forEach(([x, y]) => c.push([x, y, handle])); c.push([0, 15, guard]);
  return c;
}
const BONE_CELLS = (() => { const c = []; for (let i = 0; i < 8; i++) c.push([4 + i, 11 - i, '#f4f1e8'], [5 + i, 11 - i, '#dcd6c8']); [[2, 11], [2, 12], [3, 12], [3, 13], [4, 13], [3, 11], [12, 2], [13, 2], [13, 3], [12, 3], [12, 4], [11, 2], [13, 1], [2, 13]].forEach(([x, y]) => c.push([x, y, RND(x, y, 230) > 0.4 ? '#f4f1e8' : '#e2dccd'])); return c; })();
const ARROW_CELLS = (() => { const c = []; for (let i = 0; i < 10; i++) c.push([2 + i, 13 - i, i % 2 ? '#8a5a2c' : '#7a4c24']); [[12, 3, '#9aa2aa'], [13, 2, '#dfe4ea'], [12, 2, '#c0c6cc'], [13, 3, '#c0c6cc'], [14, 1, '#ffffff'], [1, 14, '#eeeeee'], [0, 14, '#cccccc'], [1, 15, '#cccccc'], [0, 15, '#eeeeee'], [2, 14, '#dddddd'], [1, 13, '#dddddd']].forEach(q => c.push(q)); return c; })();
const BOW_CELLS = (() => { const c = []; for (let y = 1; y < 16; y++) { const x = 2 + Math.round(5 * Math.sin(Math.PI * (y - 1) / 14)); c.push([x, y, y % 3 ? '#7a4f26' : '#5e3a1a']); if (y > 2 && y < 14) c.push([x - 1, y, '#8f6030']); c.push([1, y, '#e6e6e6']); } return c; })();
const TORCH_CELLS = (() => { const c = []; for (let y = 6; y < 16; y++) { c.push([7, y, '#7a5530'], [8, y, '#6a4628']); } [[7, 4, '#ffd23a', 1], [8, 4, '#ffe680', 1], [7, 5, '#ffb030', 1], [8, 5, '#ffd23a', 1], [7, 3, '#ff9a20', 1], [8, 3, '#ffc040', 1], [8, 2, '#ff8a20', 1]].forEach(q => c.push(q)); return c; })();
const woodSword = pixelGroup(swordCells('#b48a52', '#7a5a34', '#d2a868', '#5a3a1e', '#4a2e16'), [2, 13], 1.0);
const ironSword = pixelGroup(swordCells('#dfe4ea', '#9aa4ae', '#ffffff', '#3b3b45', '#5a3a1e'), [2, 13], 1.05);
const torchItem = pixelGroup(TORCH_CELLS, [7.5, 12], 0.9);
const bowItem = pixelGroup(BOW_CELLS, [7, 8], 1.0);
const revealSword = pixelGroup(swordCells('#dfe4ea', '#9aa4ae', '#ffffff', '#3b3b45', '#5a3a1e'), [8, 8], 1.0); scene.add(revealSword);
function holder(item, ry = -Math.PI / 2) { const h = new THREE.Group(); h.rotation.y = ry; h.add(item); return h; }
const heroR = holder(woodSword), heroR2 = holder(ironSword), heroL = holder(torchItem);
hero.handR.add(heroR); hero.handR.add(heroR2); hero.handL.add(heroL);
const skelBow = holder(bowItem); skel.handL.add(skelBow);
const ARROWS3 = [0, 1, 2, 3, 4, 5].map(() => { const g = new THREE.Group(), it = pixelGroup(ARROW_CELLS, [8, 8], 0.62); it.rotation.z = -Math.PI / 4; g.add(it); scene.add(g); return g; });
const BONES3 = []; for (let i = 0; i < 18; i++) { const b = pixelGroup(BONE_CELLS, [8, 8], 0.55); scene.add(b); BONES3.push(b); }
// skeleton debris: copies of its parts
const DEBRIS = [];
[skel.head, skel.body, skel.armR.children[0], skel.armL.children[0], skel.legR.children[0], skel.legL.children[0]].forEach(m => { const c = m.clone(); c.geometry = m.geometry.clone(); c.geometry.center(); const g = new THREE.Group(); g.add(c); scene.add(g); DEBRIS.push(g); });
// misc props
function propBox(w, h, d, col, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w * s16, h * s16, d * s16), new THREE.MeshLambertMaterial({ color: col })); m.position.set(x * s16, y * s16, z * s16); m.castShadow = true; m.receiveShadow = true; return m; }
const anvil = new THREE.Group(); anvil.add(propBox(12, 4, 8, '#45454c', 0, 2), propBox(6, 5, 4, '#3a3a40', 0, 6.5), propBox(14, 5, 8, '#4c4c54', 0, 11.5)); scene.add(anvil);
const bowl = new THREE.Group(); bowl.add(propBox(8, 2, 8, '#8a5a30', 0, 1), propBox(10, 3, 1, '#9a6a38', 0, 3.5, 4.5), propBox(10, 3, 1, '#9a6a38', 0, 3.5, -4.5), propBox(1, 3, 8, '#9a6a38', 4.5, 3.5), propBox(1, 3, 8, '#9a6a38', -4.5, 3.5)); scene.add(bowl);
const doorSlab = new THREE.Group(); {
  const c = mk(16, 32), g = c.getContext('2d'), tl = n => [(T[n] % COLS) * 16, Math.floor(T[n] / COLS) * 16];
  g.drawImage(atlasC, ...tl('door_t'), 16, 16, 0, 0, 16, 16); g.drawImage(atlasC, ...tl('door_b'), 16, 16, 0, 16, 16, 16);
  const top = new THREE.MeshLambertMaterial({ map: tex(c) }), side = new THREE.MeshLambertMaterial({ color: '#7a5230' });
  const m = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 0.18), [side, side, side, side, top, top]); m.castShadow = true; m.receiveShadow = true; doorSlab.add(m); scene.add(doorSlab);
}
const caveVoid = new THREE.Mesh(new THREE.BoxGeometry(2.98, 2.98, 1.96), new THREE.MeshBasicMaterial({ color: 0x050508, side: THREE.BackSide })); caveVoid.position.set(CAVEX + 1.5, 1.49, -1.0); scene.add(caveVoid);
const mapItem = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.02), new THREE.MeshLambertMaterial({ color: '#e9cf98' })); kid.handR.add(mapItem); mapItem.position.set(0, -0.1, 0.12);

// ---------- particles (instanced cubes) ----------
const MAXP = 1500;
const PB = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), MAXP);
const PLm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), MAXP);
PLm.castShadow = true;
[PB, PLm].forEach(m => { m.frustumCulled = false; m.setColorAt(0, new THREE.Color()); scene.add(m); });
let nB = 0, nL = 0;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _sv = new THREE.Vector3(), _c = new THREE.Color();
function cube(x, y, z, s, col, lit = false, rot = 0) {
  const M = lit ? PLm : PB; let n = lit ? nL : nB; if (n >= MAXP) return;
  _e.set(rot, rot * 1.3, rot * 0.7); _q.setFromEuler(_e);
  if (Array.isArray(s)) _sv.set(s[0], s[1], s[2]); else _sv.set(s, s, s);
  _m.compose(_v.set(x, y, z), _q, _sv); M.setMatrixAt(n, _m); M.setColorAt(n, _c.set(col));
  if (lit) nL++; else nB++;
}
function spray(t, t0, x, y, z, n, seed, o = {}) {
  const a = t - t0; if (a < 0) return;
  const life = o.life || 0.8, sp = o.speed || 4, up = o.up ?? 3, g = o.g ?? 12, cols = o.cols || ['#ffffff'], sz = o.size || 0.1;
  for (let i = 0; i < n; i++) {
    const L = life * (0.6 + 0.4 * RND(i, seed, 1)); if (a > L) continue;
    const th = RND(i, seed, 2) * Math.PI * 2, ph = RND(i, seed, 3), v = sp * (0.4 + 0.6 * RND(i, seed, 4));
    const vx = Math.cos(th) * v * (o.flat ? 1 : Math.sqrt(1 - ph * ph)) + (o.vx || 0), vz = Math.sin(th) * v * 0.6 + (o.vz || 0), vy = up * (0.5 + RND(i, seed, 5)) + (o.vy || 0);
    let py = y + vy * a - 0.5 * g * a * a; if (o.floor != null) py = Math.max(o.floor, py);
    cube(x + vx * a, py, z + vz * a, sz * (1 - 0.6 * a / L), pick(cols, RND(i, seed, 6)), !!o.lit, a * 6 + i);
  }
}
function fire(x, y, z, w, h, t, k = 1, seed = 1) {
  for (let i = 0; i < 26; i++) {
    const ph = (t * 1.7 + RND(i, seed, 1)) % 1, sx = (RND(i, seed, 2) - 0.5) * w, sz = (RND(i, seed, 3) - 0.5) * w * 0.7;
    cube(x + sx * (1 - ph * 0.5), y + ph * h, z + sz, (0.2 * (1 - ph) + 0.04) * k, ph < 0.3 ? '#fff2a0' : ph < 0.6 ? '#ffb030' : '#ff5a1a', false, ph * 3);
  }
  for (let i = 0; i < 10; i++) { const ph = (t * 0.8 + RND(i, seed, 4)) % 1; cube(x + (RND(i, seed, 5) - 0.5) * w + ph * 0.3, y + h * 0.8 + ph * h * 1.6, z, 0.25 * (0.4 + ph) * k, ph < 0.5 ? '#5a5a5a' : '#3a3a3a', true, ph * 2); }
}
function fireflies(t, cx, cz, n, seed) {
  for (let i = 0; i < n; i++) {
    const x = cx + (RND(i, seed, 1) - 0.5) * 22 + Math.sin(t * 0.9 + i) * 0.6, y = 0.4 + RND(i, seed, 2) * 3 + Math.sin(t * 1.3 + i * 2) * 0.3, z = cz + (RND(i, seed, 3) - 0.6) * 12;
    const a = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7); cube(x, y, z, 0.05 + 0.04 * a, a > 0.5 ? '#e8ffa0' : '#9ad84a');
  }
}

// ---------- posing ----------
function hideAll() {
  ACTORS.forEach(a => { a.root.visible = false; });
  [heroR, heroR2, heroL, skelBow, revealSword, anvil, bowl, doorSlab, mapItem].forEach(o => o.visible = false);
  ARROWS3.forEach(a => a.visible = false); BONES3.forEach(b => b.visible = false); DEBRIS.forEach(d => d.visible = false);
  kid.root.parent !== scene && scene.attach(kid.root);
  nB = 0; nL = 0; plN = 0; PLs.forEach(l => l.intensity = 0);
}
function pose(a, P) {
  a.root.visible = true; a.root.position.set(P.x, (P.y || 0) + (P.bob || 0), P.z); a.root.rotation.set(0, P.ry || 0, 0);
  a.rig.rotation.set(P.rollX || 0, 0, P.roll || 0);
  a.armR.rotation.set(P.armR || 0, 0, P.armRz || 0); a.armL.rotation.set(P.armL || 0, 0, P.armLz || 0);
  a.legR.rotation.set(P.legR || 0, 0, 0); a.legL.rotation.set(P.legL || 0, 0, 0);
  a.neck.rotation.set(P.headX || 0, P.head || 0, P.headZ || 0); a.hips.rotation.set(P.lean || 0, P.twist || 0, 0);
}
function run(t, sp = 13, amp = 0.95) { const s = Math.sin(t * sp); return { legR: s * amp, legL: -s * amp, armR: -s * amp * 0.85, armL: s * amp * 0.85, bob: Math.abs(Math.cos(t * sp)) * 0.07, lean: 0.18 }; }
function heroPose(P, t) {
  pose(hero, P); const blink = (t % 3.1) < 0.12; hero.faceMat.map = heroFace(P.expr || 'normal', blink && P.expr !== 'happy');
  heroR.visible = P.item === 'sword'; heroR2.visible = P.item === 'iron'; heroL.visible = !!P.torch;
  heroR.rotation.x = heroR2.rotation.x = P.itemX || 0; heroL.rotation.x = -(P.armL || 0) + (P.torchX || 0);
  if (P.torch) { const w = hero.handL.getWorldPosition(new THREE.Vector3()); addLight(w.x, w.y + 0.6, w.z + 0.5, '#ffa050', (P.torchI ?? 4.5) * (1 + 0.08 * Math.sin(t * 23) + 0.05 * Math.sin(t * 37)), 13); }
}
function wolfPose(P, t) {
  const w = kubik; w.root.visible = true; w.root.position.set(P.x, P.y || 0, P.z); w.root.rotation.set(0, P.ry || 0, 0);
  const sp = P.run ? Math.sin(t * 18) : 0;
  w.legs[0].rotation.x = sp * 0.9; w.legs[3].rotation.x = sp * 0.9; w.legs[1].rotation.x = -sp * 0.9; w.legs[2].rotation.x = -sp * 0.9;
  if (P.sit) { w.legs[2].rotation.x = w.legs[3].rotation.x = -1.3; }
  w.body.position.y = (P.crouch ? -0.06 : 0) + (P.run ? Math.abs(Math.cos(t * 18)) * 0.05 : 0) + (P.sit ? -0.12 : 0);
  w.body.rotation.x = P.sit ? -0.45 : (P.pitch || 0);
  w.tail.rotation.set(P.tail ?? 2.3, 0, P.wag ? Math.sin(t * 22) * 0.6 : 0);
  w.headG.rotation.set(P.headX || 0, P.headY || 0, P.headZ || 0);
  w.tongue.visible = !!P.tongue; w.faceMat.map = wolfFace(P.expr || 'normal');
}
function face(a, expr) { /* villagers keep one face */ }

// ---------- camera helpers ----------
const LOOK = new THREE.Vector3();
let SHAKE = 0;
function cam(px, py, pz, tx, ty, tz, fov = 46, roll = 0) {
  const sh = SHAKE; camera.position.set(px + (RND(Math.floor(T_NOW * 60), 1) - 0.5) * sh, py + (RND(Math.floor(T_NOW * 60), 2) - 0.5) * sh, pz);
  LOOK.set(tx, ty, tz); camera.up.set(Math.sin(roll), Math.cos(roll), 0); camera.lookAt(LOOK); camera.fov = fov; camera.updateProjectionMatrix();
}
const camL = (A, B, k, fovA = 46, fovB = fovA) => cam(lerp(A[0], B[0], k), lerp(A[1], B[1], k), lerp(A[2], B[2], k), lerp(A[3], B[3], k), lerp(A[4], B[4], k), lerp(A[5], B[5], k), lerp(fovA, fovB, k));
const _p = new THREE.Vector3();
function toScreen(x, y, z) { _p.set(x, y, z).project(camera); return [(_p.x + 1) / 2 * W, (1 - _p.y) / 2 * H, _p.z < 1]; }
function focus(x, y, z, size = 14) {
  sun.target.position.set(x, y, z); sun.position.set(x + MOOD.dir.x * 60, y + MOOD.dir.y * 60, z + MOOD.dir.z * 60);
  const c = sun.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.updateProjectionMatrix();
}
function skyBodies() {
  sky.position.copy(camera.position); stars.position.copy(camera.position);
  const place = (m, dir, dist, size) => { m.position.copy(camera.position).addScaledVector(dir, dist); m.lookAt(camera.position); m.scale.setScalar(size); };
  moon.visible = MOOD.moon > 0.01; sunD.visible = MOOD.sun > 0.01; haloM.visible = moon.visible || sunD.visible;
  if (moon.visible) { const d = new THREE.Vector3(-0.25, 0.42, -1).normalize(); place(moon, d, 400, 1); place(haloM, d, 405, 130); haloM.material.color.set('#8090ff'); }
  if (sunD.visible) { const d = MOOD.dir.clone().setY(Math.max(0.04, MOOD.dir.y * 0.6)).normalize(); if (d.z > -0.2) d.z = -0.6; d.normalize(); place(sunD, d, 400, 1); place(haloM, d, 405, 220); haloM.material.color.set('#ffc070'); MOOD.sunAt = d; }
}
let T_NOW = 0;
function render3D() {
  skyBodies();
  [PB, PLm].forEach(M => { M.count = M === PB ? nB : nL; M.instanceMatrix.needsUpdate = true; if (M.instanceColor) M.instanceColor.needsUpdate = true; });
  renderer.render(scene, camera);
}
function blit(x = 0, y = 0, w = W, h = H) { ctx.drawImage(GL, x, y, w, h); }
// second pass: only objects on layer 1 (the floating reward), drawn over the 2D layer
revealSword.traverse(o => o.layers.set(1)); hemi.layers.enable(1);
const revealL = new THREE.DirectionalLight(0xffffff, 2.2); revealL.layers.set(1); scene.add(revealL);
function renderLayer1() { revealL.position.copy(camera.position).add(new THREE.Vector3(1, 2, 1)); camera.layers.set(1); renderer.render(scene, camera); camera.layers.set(0); }

window.VOX = { renderLayer1, heroL, heroR, heroR2,  THREE, scene, camera, renderer, GL, mood, focus, cam, camL, hero, kubik, gena, zomb2, zomb3, skel, kid, smith, golem, heroPose, wolfPose, pose, run, hideAll, render3D, blit, toScreen, cube, spray, fire, fireflies, addLight, ARROWS3, BONES3, DEBRIS, revealSword, anvil, bowl, doorSlab, mapItem, skelBow, getB, CLEAR, KIDX, SMITHX, CAVEX, PYRX, PYRZ, MOOD, setShake: v => { SHAKE = v; }, setT: t => { T_NOW = t; } };
window.dispatchEvent(new Event('vox-ready'));
