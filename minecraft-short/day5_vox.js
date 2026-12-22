// День 5 «Рыбалка и остров»: the day 4 voxel engine plus an island with a cherry tree, a boat, fishing, rain and a rainbow.
// Look upgrades: filmic tone mapping, a reflective lake, swaying leaves and grass, a sky with sun glow, soft shadows.
// Own procedural textures and character designs. The 2D layer (subtitles, HUD, poll cards) comes from day4.js.
import * as THREE from './node_modules/three/build/three.module.js';
import { Water } from './node_modules/three/examples/jsm/objects/Water.js';
import { EffectComposer } from './node_modules/three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from './node_modules/three/examples/jsm/postprocessing/RenderPass.js';
import { BokehPass } from './node_modules/three/examples/jsm/postprocessing/BokehPass.js';
import { UnrealBloomPass } from './node_modules/three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from './node_modules/three/examples/jsm/postprocessing/OutputPass.js';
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
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(46, W / H, 0.05, 700);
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

tile('birch_side', p => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, pick(['#e8e4d8', '#dcd7c8', '#f0ece2'], RND(x, y, 401))); for (let i = 0; i < 9; i++) { const x = Math.floor(RND(i, 402) * 13), y = Math.floor(RND(i, 403) * 16), w = 2 + Math.floor(RND(i, 404) * 3); for (let k = 0; k < w; k++) p(x + k, y, '#2e2a26'); } });
tile('birch_top', p => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)); p(x, y, d > 6.6 ? '#e6e2d6' : (Math.floor(d) % 2 ? '#d7c79a' : '#c9b88a')); } });
tile('birch_leaves', p => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (RND(x, y, 405) > 0.22) p(x, y, pick(['#6aa83e', '#7ab84a', '#5e9a36', '#86c452'], RND(x, y, 406))); });
tile('cornflower', p => { for (let y = 8; y < 16; y++) p(7, y, '#3f7a2a'); p(6, 12, '#4f8a34'); for (let y = 4; y < 8; y++) for (let x = 6; x < 9; x++) p(x, y, (x + y) % 2 ? '#4a6ad8' : '#5a82f0'); p(7, 3, '#6a92ff'); p(7, 5, '#22306a'); });
tile('allium', p => { for (let y = 7; y < 16; y++) p(7, y, '#3f7a2a'); for (let y = 2; y < 7; y++) for (let x = 5; x < 10; x++) if (Math.abs(x - 7) + Math.abs(y - 4) < 4) p(x, y, pick(['#b46ad8', '#c47ee6', '#9a54c0'], RND(x, y, 407))); });
tile('snow', p => nf(p, 0, 0, 16, 16, ['#f4f8ff', '#e8eef8', '#ffffff', '#dfe7f2'], 408));
tile('snow_side', p => { nf(p, 0, 0, 16, 16, STONE, 409); for (let x = 0; x < 16; x++) { const d = 3 + (RND(x, 410) > 0.5 ? 1 : 0); for (let y = 0; y < d; y++) p(x, y, pick(['#f4f8ff', '#e8eef8', '#ffffff'], RND(x, y, 411))); } });
tile('stone_bricks', p => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const row = y >> 2, off = row % 2 ? 4 : 0, edge = y % 4 === 3 || (x + off) % 8 === 7; p(x, y, edge ? '#5f5f5f' : pick(['#8f8f8f', '#868686', '#9a9a9a', '#7f7f7f'], RND(x >> 1, y >> 1, 412 + row))); } });
tile('dark_planks', p => boards(p, ['#6b4a2b', '#62432a', '#74512f', '#5e4026'], '#3e2a18', 413));
tile('glass', p => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const fr = x === 0 || x === 15 || y === 0 || y === 15; if (fr) p(x, y, RND(x, y, 414) > 0.5 ? '#6b4a2b' : '#5f4126'); else if ((x - y === 3 || x - y === 4 || x - y === -6) && x > 1 && x < 14) p(x, y, '#e8f6ff'); } });
tile('farmland', p => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, y % 4 === 0 ? '#4e3220' : pick(['#6e4a2e', '#644228', '#7a5434'], RND(x, y, 415))); });
tile('farmland_wet', p => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, y % 4 === 0 ? '#2e1c12' : pick(['#4a301c', '#422a18', '#523620'], RND(x, y, 416))); });
tile('red_roof', p => { for (let y = 0; y < 16; y++) { const row = y >> 2, off = row % 2 ? 2 : 0; for (let x = 0; x < 16; x++) p(x, y, y % 4 === 3 ? '#5a1e18' : (x + off) % 4 === 3 ? '#7a2a20' : pick(['#a83a2c', '#9c3428', '#b4442f', '#a03a2a'], RND(x >> 2, row, 417))); } });
tile('clay', p => nf(p, 0, 0, 16, 16, ['#9aa4b0', '#8e98a4', '#a4aeb8'], 418));
tile('wheat_y', p => { for (let b = 0; b < 6; b++) { const x0 = 1 + b * 2.5, h = 8 + Math.floor(RND(b, 419) * 6); for (let k = 0; k < h; k++) p(Math.round(x0 + (RND(b, 420) - 0.5) * k * 0.2), 15 - k, k > h - 3 ? '#9ccf4a' : pick(['#4f9a2e', '#5aa834', '#46902a'], RND(b, k, 421))); } });
tile('wheat_r', p => { for (let b = 0; b < 6; b++) { const x0 = 1 + b * 2.5, h = 10 + Math.floor(RND(b, 422) * 5); for (let k = 0; k < h; k++) { const top = k > h - 5; p(Math.round(x0 + (RND(b, 423) - 0.5) * k * 0.2), 15 - k, top ? pick(['#e8c04a', '#d8a83a', '#f2d060'], RND(b, k, 424)) : pick(['#b09a3a', '#a89030'], RND(b, k, 425))); if (top && k % 2) p(Math.round(x0 + 1), 15 - k, '#e0b040'); } } });
tile('carrot_p', p => { for (let b = 0; b < 4; b++) { const x0 = 2 + b * 4; for (let k = 0; k < 8; k++) { p(x0 + (k % 3 === 0 ? -1 : k % 3 === 1 ? 1 : 0), 15 - k - 2, pick(['#3e9a2e', '#4fb03a', '#2e8a24'], RND(b, k, 426))); } p(x0, 15, '#f08a1a'); p(x0, 14, '#e07a10'); } });
tile('water', (p, e) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, pick(['#2f6cc8', '#3a7ad6', '#2a62b8', '#4686e0'], RND(x >> 1, y, 427))); });
tile('cherry_leaves', p => {});
tile('cherry_side', p => {});
tile('cherry_top', p => {});
tile('sapling', p => { for (let y = 9; y < 16; y++) p(7, y, '#5a3a2a'); p(6, 11, '#5a3a2a'); p(8, 10, '#5a3a2a'); for (const [x, y] of [[5, 7], [6, 6], [7, 5], [8, 6], [9, 7], [6, 8], [8, 8], [7, 7], [4, 9], [10, 8], [7, 4], [5, 5], [9, 5]]) p(x, y, pick(['#f09ac0', '#f8b8d4', '#e07aa8'], RND(x, y, 431))); });
tile('lantern', (p, e) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const fr = x < 2 || x > 13 || y < 2 || y > 13 || x === 7 || x === 8; const c = fr ? '#3a3a42' : pick(['#ffd060', '#ffe090', '#ffb840'], RND(x, y, 428)); p(x, y, c); if (!fr) e(x, y, c); } });

// ---------- HD block textures: 64x64 tiles painted here (own designs), padded and mipmapped ----------
const TS = 64, PAD = 8, CELL = TS + 2 * PAD;
const hx = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const mixA = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const ramp = (cols, k) => { const s = Math.max(0, Math.min(0.9999, k)) * (cols.length - 1), i = Math.floor(s); return mixA(cols[i], cols[i + 1], s - i); };
function pn(x, y, per, seed) {  // periodic value noise, period `per` lattice cells
  const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, s = v => v * v * (3 - 2 * v), u = s(fx), v = s(fy);
  const h = (i, j) => hash(((i % per) + per) % per, ((j % per) + per) % per, seed);
  const a = h(X, Y), b = h(X + 1, Y), c = h(X, Y + 1), d = h(X + 1, Y + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, seed, base = 4, oct = 4, sx = 1, sy = 1) {
  let s = 0, amp = 0.5, n = 0, f = base;
  for (let o = 0; o < oct; o++) { s += amp * pn(x * f * sx / TS, y * f * sy / TS, f, seed + o * 31); n += amp; amp *= 0.5; f *= 2; }
  return s / n;
}
function canvasTile() {
  const d = new Float32Array(TS * TS * 4), e = new Float32Array(TS * TS * 3);
  const w = v => ((v % TS) + TS) % TS;
  return {
    d, e,
    px(x, y, c, a = 1) { const i = (w(Math.round(y)) * TS + w(Math.round(x))) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a; },
    blend(x, y, c, a) { const i = (w(Math.round(y)) * TS + w(Math.round(x))) * 4; d[i] += (c[0] - d[i]) * a; d[i + 1] += (c[1] - d[i + 1]) * a; d[i + 2] += (c[2] - d[i + 2]) * a; d[i + 3] = Math.max(d[i + 3], a > 0.5 ? 1 : d[i + 3]); },
    get(x, y) { const i = (w(y) * TS + w(x)) * 4; return [d[i], d[i + 1], d[i + 2], d[i + 3]]; },
    em(x, y, c) { const i = (w(Math.round(y)) * TS + w(Math.round(x))) * 3; e[i] = c[0]; e[i + 1] = c[1]; e[i + 2] = c[2]; },
    all(f) { for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) { const r = f(x, y); if (r) this.px(x, y, r); } },
  };
}
const jit = (c, x, y, seed, amt = 10) => { const n = (hash(x, y, seed) - 0.5) * amt; return [c[0] + n, c[1] + n, c[2] + n]; };
// periodic voronoi: nearest and second distance plus the id of the nearest point
function voro(n, seed) {
  const P = []; for (let i = 0; i < n; i++) P.push([hash(i, seed, 1) * TS, hash(i, seed, 2) * TS]);
  return (x, y) => {
    let d1 = 1e9, d2 = 1e9, id = 0, cx = 0, cy = 0;
    for (let i = 0; i < n; i++) for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
      const px = P[i][0] + ox * TS, py = P[i][1] + oy * TS, d = Math.hypot(x + 0.5 - px, y + 0.5 - py);
      if (d < d1) { d2 = d1; d1 = d; id = i; cx = px; cy = py; } else if (d < d2) d2 = d;
    }
    return { d1, d2, id, cx, cy };
  };
}
function stroke(T, x0, y0, dx, dy, len, c, a = 1, w = 1) { for (let k = 0; k < len; k++) for (let j = 0; j < w; j++) T.blend(x0 + dx * k + (dy ? j : 0), y0 + dy * k + (dy ? 0 : j), c, a); }
function blob(T, cx, cy, r, c, seed, light = 0.18, a = 1) {
  for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (d > r) continue;
    const sh = 1 + light * ((cx - x) + (cy - y)) / (r + 0.01) * 0.5;
    T.blend(x, y, jit(mul(c, sh), x, y, seed, 6), a);
  }
}
const HD = {};
const G_TOP = ['#3f7a2a', '#4f8b34', '#5f9f3b', '#6aad42', '#7cbd50'].map(hx);
const G_DIRT = ['#5e3e24', '#6f4a2c', '#83583a', '#946646', '#a87a55'].map(hx);
const G_STONE = ['#6a6a6a', '#7a7a7a', '#878787', '#939393', '#a2a2a2'].map(hx);
HD.grass_top = T => {
  T.all((x, y) => jit(ramp(G_TOP, fbm(x, y, 11, 4, 4) * 1.1 - 0.05), x, y, 12, 12));
  for (let i = 0; i < 320; i++) { const x = hash(i, 13) * TS, y = hash(i, 14) * TS, l = 2 + hash(i, 15) * 4, c = hash(i, 16) > 0.5 ? G_TOP[4] : G_TOP[0]; stroke(T, x, y, hash(i, 17) > 0.5 ? 1 : -1, 1, l, c, 0.55); }
};
function dirtInto(T, seed) {
  T.all((x, y) => jit(ramp(G_DIRT, fbm(x, y, seed, 4, 4)), x, y, seed + 1, 14));
  for (let i = 0; i < 46; i++) { const r = 0.9 + hash(i, seed, 3) * 1.8, c = hash(i, seed, 4) > 0.55 ? hx('#b08a62') : hx('#4e3420'); blob(T, hash(i, seed, 1) * TS, hash(i, seed, 2) * TS, r, c, seed + i, 0.4); }
}
HD.dirt = T => dirtInto(T, 21);
HD.path = T => { T.all((x, y) => jit(ramp(['#7d6033', '#8a6a3a', '#9a7944', '#a6834c'].map(hx), fbm(x, y, 23, 4, 4)), x, y, 24, 12)); for (let i = 0; i < 30; i++) blob(T, hash(i, 25) * TS, hash(i, 26) * TS, 0.8 + hash(i, 27) * 1.4, hx('#6e5228'), i, 0.3); };
HD.grass_side = T => {
  dirtInto(T, 31);
  for (let x = 0; x < TS; x++) {
    const d = 10 + pn(x / 6, 0.5, TS / 6, 32) * 7 + (hash(x, 33) > 0.86 ? 4 + hash(x, 34) * 6 : 0);
    for (let y = 0; y < d; y++) T.px(x, y, jit(ramp(G_TOP, fbm(x, y, 35, 4, 3) * 0.9 + (y < 3 ? 0.15 : 0)), x, y, 36, 12));
    T.px(x, Math.floor(d), mul(G_TOP[0], 0.8));
  }
};
HD.stone = T => {
  T.all((x, y) => jit(ramp(G_STONE, fbm(x, y, 41, 3, 5) * 0.9 + 0.05), x, y, 42, 10));
  for (let c = 0; c < 7; c++) {
    let x = hash(c, 43) * TS, y = hash(c, 44) * TS, dx = hash(c, 45) - 0.5, dy = hash(c, 46) - 0.5;
    const L = 6 + hash(c, 47) * 14;
    for (let k = 0; k < L; k++) { T.blend(x, y, hx('#545454'), 0.85); T.blend(x, y + 1, hx('#a8a8a8'), 0.35); x += Math.sign(dx) || 1; if (hash(c, k, 48) > 0.55) y += Math.sign(dy) || 1; }
  }
};
function cobbleInto(T, seed, cols, mortar) {
  const V = voro(15, seed);
  T.all((x, y) => {
    const v = V(x, y), edge = v.d2 - v.d1;
    if (edge < 1.7) return jit(mortar, x, y, seed + 1, 8);
    const base = cols[Math.floor(hash(v.id, seed, 7) * cols.length)];
    const sh = 1 + ((v.cx - x) + (v.cy - y)) * 0.012 - (edge < 3.2 ? 0.14 : 0);
    return jit(mul(base, sh * (0.92 + fbm(x, y, seed + 3, 8, 3) * 0.16)), x, y, seed + 2, 10);
  });
}
const COB = ['#8e8e8e', '#7b7b7b', '#a2a2a2', '#868686', '#969696'].map(hx);
HD.cobble = T => cobbleInto(T, 51, COB, hx('#4a4a4a'));
HD.mossy = T => { cobbleInto(T, 52, COB, hx('#3f4a38')); for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) { const m = fbm(x, y, 53, 4, 4); if (m > 0.55) T.blend(x, y, jit(ramp(['#3e6a2a', '#4f7f32', '#5f943c'].map(hx), (m - 0.55) * 3), x, y, 54, 10), Math.min(1, (m - 0.55) * 6)); } };
function barkInto(T, seed, cols, groove) {
  T.all((x, y) => {
    const v = fbm(x, y, seed, 4, 4, 4, 0.5), g = pn(x / 4 + fbm(x, y, seed + 9, 4, 2, 1, 1) * 2, 0.3, 16, seed + 5);
    if (g < 0.28) return jit(groove, x, y, seed + 1, 8);
    return jit(ramp(cols, v * 0.8 + g * 0.3), x, y, seed + 2, 10);
  });
}
HD.log_side = T => barkInto(T, 61, ['#4f3520', '#5f4126', '#6b4a2b', '#775231'].map(hx), hx('#3a2614'));
function ringsInto(T, seed, wood, bark, barkW = 6) {
  T.all((x, y) => {
    const dx = x + 0.5 - 32, dy = y + 0.5 - 32, edge = Math.max(Math.abs(dx), Math.abs(dy));
    if (edge > 32 - barkW) return jit(ramp(bark, hash(x, y, seed) * 0.6 + fbm(x, y, seed + 4, 8, 2) * 0.4), x, y, seed + 1, 8);
    const r = edge * 0.6 + Math.hypot(dx, dy) * 0.4 + (fbm(x, y, seed + 2, 4, 3) - 0.5) * 3;
    const ring = 0.5 + 0.5 * Math.sin(r * 1.25);
    return jit(mixA(wood[0], wood[1], ring), x, y, seed + 3, 8);
  });
  blob(T, 32, 32, 1.6, wood[0], seed, 0);
}
HD.log_top = T => ringsInto(T, 62, [hx('#a5824b'), hx('#c29c62')], ['#4f3520', '#6b4a2b', '#5f4126'].map(hx));
HD.birch_side = T => {
  T.all((x, y) => jit(ramp(['#d8d3c4', '#e6e1d3', '#f1ede2'].map(hx), fbm(x, y, 71, 4, 4)), x, y, 72, 8));
  for (let i = 0; i < 34; i++) { const x = hash(i, 73) * TS, y = hash(i, 74) * TS, w = 3 + hash(i, 75) * 7; for (let k = 0; k < w; k++) { T.blend(x + k, y, hx('#2e2a26'), 0.9); if (hash(i, k, 76) > 0.5) T.blend(x + k, y + 1, hx('#4a443c'), 0.7); } }
  for (let i = 0; i < 4; i++) blob(T, hash(i, 77) * TS, hash(i, 78) * TS, 2 + hash(i, 79) * 2.5, hx('#2a2622'), i, 0.1);
};
HD.birch_top = T => ringsInto(T, 63, [hx('#c9b88a'), hx('#dccb9e')], ['#d8d3c4', '#e6e1d3', '#bcb6a8'].map(hx), 5);
function leavesInto(T, seed, cols, n = 190, shape = 'leaf') {
  for (let i = 0; i < n; i++) {
    const depth = i / n, c = ramp(cols, depth * 0.8 + hash(i, seed, 3) * 0.2);
    const x = hash(i, seed, 1) * TS, y = hash(i, seed, 2) * TS, a = hash(i, seed, 4) * Math.PI;
    if (shape === 'needle') { const L = 5 + hash(i, seed, 5) * 5; for (let k = 0; k < L; k++) T.blend(x + Math.cos(a) * k, y + Math.sin(a) * k, jit(c, i, k, seed, 10), 1); continue; }
    const rx = 3 + hash(i, seed, 5) * 2.5, ry = 1.6 + hash(i, seed, 6) * 1.2, ca = Math.cos(a), sa = Math.sin(a);
    for (let yy = -6; yy <= 6; yy++) for (let xx = -6; xx <= 6; xx++) {
      const u = (xx * ca + yy * sa) / rx, v = (-xx * sa + yy * ca) / ry; if (u * u + v * v > 1) continue;
      T.blend(x + xx, y + yy, jit(mul(c, 1 + 0.18 * (-u - v) * 0.5 + (Math.abs(v) < 0.18 ? 0.06 : 0)), xx, yy, seed + i, 6), 1);
    }
  }
}
HD.leaves = T => leavesInto(T, 81, ['#25501c', '#2f6424', '#3e7d2b', '#4b9033', '#5ea83e'].map(hx));
HD.birch_leaves = T => leavesInto(T, 82, ['#4a7f2a', '#5e9a36', '#6aa83e', '#7ab84a', '#8cc85a'].map(hx));
HD.spruce = T => leavesInto(T, 83, ['#183a1e', '#244c28', '#2c5a2e', '#356634', '#447a40'].map(hx), 420, 'needle');
function planksInto(T, seed, cols, seam) {
  T.all((x, y) => {
    const b = y >> 4, base = cols[Math.floor(hash(b, seed, 5) * cols.length)], yy = y & 15;
    const joint = ((x + (b % 2 ? 22 : 44)) % 64) < 2;
    if (yy >= 15 || joint) return jit(seam, x, y, seed + 1, 6);
    const grain = Math.sin(x * 0.22 + fbm(x, y, seed + b, 4, 3, 1, 3) * 7 + b * 2.1) * 0.5 + 0.5;
    let c = mul(base, 0.9 + grain * 0.16 + (yy === 0 ? 0.08 : 0) - (yy === 14 ? 0.08 : 0));
    return jit(c, x, y, seed + 2, 7);
  });
  for (let b = 0; b < 4; b++) { const jx = ((b % 2 ? 42 : 20) + 64) % 64; for (const ox of [-4, 4]) { T.px(jx + ox, b * 16 + 3, mul(seam, 0.8)); T.px(jx + ox, b * 16 + 11, mul(seam, 0.8)); } }
  for (let i = 0; i < 3; i++) { const kx = hash(i, seed, 8) * TS, ky = Math.floor(hash(i, seed, 9) * 4) * 16 + 7; for (let r = 3; r >= 1; r--) blob(T, kx, ky, r * 0.9, mul(cols[0], 0.75 + r * 0.05), seed + i, 0.0, 0.8); }
}
HD.planks = T => planksInto(T, 91, ['#b38a52', '#a77f4a', '#bd955d', '#ab844e'].map(hx), hx('#6e5030'));
HD.dark_planks = T => planksInto(T, 92, ['#6b4a2b', '#62432a', '#74512f', '#5e4026'].map(hx), hx('#2e1e10'));
HD.stone_bricks = T => {
  T.all((x, y) => {
    const row = y >> 4, off = row % 2 ? 16 : 0, bx = (x + off) % 32, by = y & 15, id = Math.floor((x + off) / 32) + row * 7;
    if (by >= 14 || bx >= 30) return jit(hx('#505050'), x, y, 101, 8);
    const base = mul(hx('#8f8f8f'), 0.9 + hash(id, 102) * 0.16);
    const bev = by < 2 || bx < 2 ? 1.12 : (by > 11 || bx > 27 ? 0.86 : 1);
    return jit(mul(base, bev * (0.93 + fbm(x, y, 103, 8, 3) * 0.14)), x, y, 104, 9);
  });
  for (let c = 0; c < 3; c++) { let x = hash(c, 105) * TS, y = hash(c, 106) * TS; for (let k = 0; k < 9; k++) { T.blend(x, y, hx('#5a5a5a'), 0.8); x += 1; if (hash(c, k, 107) > 0.5) y += 1; } }
};
HD.red_roof = T => {
  T.all((x, y) => {
    const row = y >> 4, off = row % 2 ? 8 : 0, tx = (x + off) % 16, ty = y & 15;
    const curve = 13 + Math.round(Math.sin(tx / 16 * Math.PI) * 2);
    if (ty > curve) return jit(hx('#4a1812'), x, y, 111, 6);
    if (tx === 0) return jit(hx('#6a2018'), x, y, 112, 6);
    const base = mul(hx('#a83a2c'), 0.9 + hash(Math.floor((x + off) / 16), row, 113) * 0.2);
    return jit(mul(base, 1.15 - ty / 16 * 0.35 + (tx < 3 ? 0.06 : 0)), x, y, 114, 9);
  });
};
HD.sand = T => { T.all((x, y) => jit(ramp(['#d4c286', '#dccb92', '#e3d39c', '#ebdcaa'].map(hx), fbm(x, y, 121, 4, 3)), x, y, 122, 18)); for (let i = 0; i < 60; i++) T.px(hash(i, 123) * TS, hash(i, 124) * TS, hash(i, 125) > 0.5 ? hx('#b8a670') : hx('#f4e8c0')); };
HD.gravel = T => { const V = voro(38, 131), cols = ['#8a8581', '#6f6a66', '#a19b95', '#7e7064', '#5d5955', '#968e86'].map(hx); T.all((x, y) => { const v = V(x, y), e = v.d2 - v.d1; if (e < 1.2) return jit(hx('#4a4542'), x, y, 132, 8); return jit(mul(cols[v.id % cols.length], 1 + ((v.cx - x) + (v.cy - y)) * 0.03 - (e < 2.4 ? 0.12 : 0)), x, y, 133, 8); }); };
HD.water = T => T.all((x, y) => { const f = fbm(x, y, 141, 4, 4, 1, 2); return jit(ramp(['#22589e', '#2f6cc8', '#3a7ad6', '#5a9ae8'].map(hx), f), x, y, 142, 6); });
function farmInto(T, seed, cols, groove) {
  T.all((x, y) => { const r = y % 8; if (r === 0 || r === 7) return jit(groove, x, y, seed, 8); return jit(mul(ramp(cols, fbm(x, y, seed + 1, 4, 3)), 1.08 - Math.abs(r - 3.5) * 0.05), x, y, seed + 2, 10); });
}
HD.farmland = T => farmInto(T, 151, ['#5e3e24', '#6e4a2e', '#7a5434'].map(hx), hx('#3e2818'));
HD.farmland_wet = T => farmInto(T, 152, ['#3a2414', '#4a301c', '#553822'].map(hx), hx('#22140a'));
HD.glass = T => {
  for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
    const fr = Math.min(x, y, 63 - x, 63 - y);
    if (fr < 3) T.px(x, y, jit(mul(hx('#6b4a2b'), fr === 0 ? 0.8 : fr === 2 ? 1.12 : 1), x, y, 161, 8));
    else { const g = x - y; if ((g > 8 && g < 12) || (g > 15 && g < 17) || (g < -22 && g > -26)) if (x > 4 && x < 60 && y > 4 && y < 60) T.px(x, y, hx('#e8f6ff')); }
  }
};
function windowInto(T, e, lit) {
  for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
    const fr = Math.min(x, y, 63 - x, 63 - y), mull = Math.abs(x - 31.5) < 2 || Math.abs(y - 31.5) < 2;
    if (fr < 4 || mull) { T.px(x, y, jit(mul(hx('#6b4a2b'), fr === 0 ? 0.8 : 1), x, y, 171, 8)); continue; }
    const px = (x % 32) / 32 - 0.5, py = (y % 32) / 32 - 0.5, gl = 1 - Math.hypot(px, py) * 0.9;
    const c = lit ? mixA(hx('#ff9a3a'), hx('#fff0b0'), gl) : mixA(hx('#141a30'), hx('#3a4a70'), gl * 0.6 + (Math.abs(x - y) < 3 ? 0.4 : 0));
    T.px(x, y, c); if (lit) T.em(x, y, c);
  }
}
HD.window = T => windowInto(T, 0, false);
HD.window_lit = T => windowInto(T, 1, true);
function doorInto(T, top) {
  T.all((x, y) => {
    const fr = Math.min(x, 63 - x, top ? y : 63, top ? 63 : 63 - y);
    const col = Math.floor(x / 16), base = mul(hx('#9c6b3a'), 0.92 + hash(col, 181) * 0.14);
    if (fr < 4) return jit(mul(hx('#6a4626'), fr === 0 ? 0.8 : 1), x, y, 182, 8);
    if (x % 16 === 0) return jit(hx('#5e3e20'), x, y, 183, 6);
    const grain = Math.sin(y * 0.3 + fbm(x, y, 184 + col, 4, 3, 3, 1) * 6) * 0.06;
    return jit(mul(base, 1 + grain), x, y, 185, 7);
  });
  if (top) for (const [x0, x1] of [[8, 28], [36, 56]]) for (let y = 12; y < 36; y++) for (let x = x0; x < x1; x++) T.px(x, y, (x === x0 || y === 12) ? hx('#0e1220') : mixA(hx('#1b2238'), hx('#3a4a70'), Math.abs(x - y - 10) < 3 ? 0.7 : 0.2));
  else { for (let y = 20; y < 30; y++) for (let x = 48; x < 53; x++) T.px(x, y, mul(hx('#8a8a92'), x === 48 ? 1.2 : 0.9)); }
}
HD.cherry_leaves = T => { leavesInto(T, 84, ['#b04a7a', '#d0689a', '#e886b4', '#f6a8cc', '#ffd0e4'].map(hx), 230); for (let i = 0; i < 40; i++) blob(T, hash(i, 85) * TS, hash(i, 86) * TS, 1.2 + hash(i, 87) * 1.2, hx('#fff0f6'), i, 0.1, 0.85); };
HD.cherry_side = T => barkInto(T, 64, ['#3a2226', '#4a2c30', '#58363a', '#644044'].map(hx), hx('#24161a'));
HD.cherry_top = T => ringsInto(T, 65, [hx('#c49a86'), hx('#dcb6a0')], ['#3a2226', '#4a2c30', '#58363a'].map(hx));
HD.door_b = T => doorInto(T, false);
HD.door_t = T => doorInto(T, true);

// tiles without an HD painter are enlarged from their 16px design, with fine texture noise
function upscale16(paint) {
  const S = [], E = [];
  paint((x, y, c) => { if (x >= 0 && y >= 0 && x < 16 && y < 16) S[y * 16 + x] = hx(c); }, (x, y, c) => { E[y * 16 + x] = hx(c); });
  return T => {
    for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
      const c = S[(y >> 2) * 16 + (x >> 2)]; if (!c) continue;
      T.px(x, y, jit(mul(c, 0.95 + fbm(x, y, 191, 16, 2) * 0.1), x, y, 192, 6));
      const ec = E[(y >> 2) * 16 + (x >> 2)]; if (ec) T.em(x, y, ec);
    }
  };
}
const COLS = 8, ROWS = Math.ceil(TILE_DEFS.length / COLS);
const atlasC = mk(COLS * CELL, ROWS * CELL), emC = mk(COLS * CELL, ROWS * CELL);
{
  const ag = atlasC.getContext('2d'), eg = emC.getContext('2d');
  const AI = ag.createImageData(atlasC.width, atlasC.height), EI = eg.createImageData(emC.width, emC.height);
  for (let i = 3; i < EI.data.length; i += 4) EI.data[i] = 255;
  const names = Object.keys(T);
  TILE_DEFS.forEach((paint, i) => {
    const name = names.find(n => T[n] === i), Tl = canvasTile();
    (HD[name] || upscale16(paint))(Tl);
    const ox = (i % COLS) * CELL, oy = Math.floor(i / COLS) * CELL;
    for (let y = -PAD; y < TS + PAD; y++) for (let x = -PAD; x < TS + PAD; x++) {  // padding repeats the tile, so mipmaps do not bleed
      const sx = ((x % TS) + TS) % TS, sy = ((y % TS) + TS) % TS, si = (sy * TS + sx), di = ((oy + PAD + y) * atlasC.width + ox + PAD + x) * 4;
      for (let k = 0; k < 3; k++) { AI.data[di + k] = Tl.d[si * 4 + k]; EI.data[di + k] = Tl.e[si * 3 + k]; }
      AI.data[di + 3] = Tl.d[si * 4 + 3] > 0.5 ? 255 : 0;
    }
  });
  ag.putImageData(AI, 0, 0); eg.putImageData(EI, 0, 0);
}
function atlasTex(c) {
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace; return t;
}
const atlas = atlasTex(atlasC), emAtlas = atlasTex(emC);
const EPS = 0.5 / atlasC.width;
function tileUV(i) {
  const c = i % COLS, r = Math.floor(i / COLS), AW = atlasC.width, AH = atlasC.height;
  return [(c * CELL + PAD) / AW + EPS, 1 - (r * CELL + PAD + TS) / AH + EPS, TS / AW - 2 * EPS, TS / AH - 2 * EPS];
}

// ---------- block world ----------
// ---------- block world ----------
const BT = {
  grass: { t: 'grass_top', s: 'grass_side', b: 'dirt' }, dirt: { a: 'dirt' }, stone: { a: 'stone' }, cobble: { a: 'cobble' }, mossy: { a: 'mossy' },
  log: { t: 'log_top', s: 'log_side', b: 'log_top' }, leaves: { a: 'leaves', see: 1, wave: 1 }, spruce: { a: 'spruce', see: 1, wave: 1 },
  birch: { t: 'birch_top', s: 'birch_side', b: 'birch_top' }, bleaves: { a: 'birch_leaves', see: 1, wave: 1 },
  planks: { a: 'planks' }, roof: { a: 'roof' }, sand: { a: 'sand' }, sandstone: { t: 'sandstone_top', s: 'sandstone', b: 'sandstone_top' },
  gravel: { a: 'gravel' }, path: { t: 'path', s: 'dirt', b: 'dirt' }, window: { a: 'window' }, wlit: { a: 'window_lit' },
  doorb: { a: 'door_b' }, doort: { a: 'door_t' }, furnace: { t: 'furnace_top', s: 'furnace_side', b: 'furnace_top', f: 'furnace_lit' },
  lava: { a: 'lava' }, coal: { a: 'coal_ore' }, iron: { a: 'iron_ore' }, cactus: { t: 'cactus_top', s: 'cactus_side', b: 'cactus_top' },
  wool: { a: 'wool_red' }, glow: { a: 'glowstone' }, books: { t: 'planks', s: 'bookshelf', b: 'planks' }, hay: { a: 'hay' },
  snow: { t: 'snow', s: 'snow_side', b: 'dirt' }, snowb: { a: 'snow' }, bricks: { a: 'stone_bricks' }, dplanks: { a: 'dark_planks' },
  glass: { a: 'glass', see: 1 }, farm: { t: 'farmland', s: 'dirt', b: 'dirt' }, farmw: { t: 'farmland_wet', s: 'dirt', b: 'dirt' },
  redroof: { a: 'red_roof' }, clay: { a: 'clay' }, water: { a: 'water', see: 1 },
  cherry: { t: 'cherry_top', s: 'cherry_side', b: 'cherry_top' }, cleaves: { a: 'cherry_leaves', see: 1, wave: 1 },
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
// Layout: the home plot sits at the origin with its front facing +z. Behind it the lake (LX, LZ), behind the
// lake a snowy range. Forest to the left, a rocky hill with the cave to the right (CAVEX).
const LX = 8, LZ = -25, LRX = 22, LRZ = 10.5, WATER_Y = -0.14;
const lakeD = (x, z) => Math.hypot((x + 0.5 - LX) / LRX, (z + 0.5 - LZ) / LRZ) + (vnoise(x, z, 6, 81) - 0.5) * 0.12;
const CAVEX = 52;
// the island in the lake, where the cherry tree grows
const IX = 18, IZ = -28, IRX = 4.2, IRZ = 3.2;
const islD = (x, z) => Math.hypot((x + 0.5 - IX) / IRX, (z + 0.5 - IZ) / IRZ) + (vnoise(x, z, 3, 91) - 0.5) * 0.18;
function heightAt(x, z) {
  const d = lakeD(x, z);
  { const di = islD(x, z); if (di < 1) return -1; if (di < 1.45) return -2; }
  if (d < 1) return -1 - Math.min(4, 1 + Math.floor((1 - d) * 7));
  let h = -1;
  const plot = x >= -12 && x <= 26 && z >= -13 && z <= 8;
  // meadow undulation away from the plot
  if (!plot) h += Math.round((vnoise(x, z, 13, 31) - 0.35) * 2.2 * Math.min(1, Math.max(Math.abs(x - 7) - 18, z - 8, 0) / 6));
  // mountains behind the lake
  const back = Math.max(0, (-z - 36) / 30);
  if (back > 0) h = Math.max(h, -1 + Math.round(Math.pow(vnoise(x, z, 17, 32), 1.3) * 34 * Math.min(1, back * 1.6) + vnoise(x, z, 6, 33) * 4 * back));
  // side hills around the lake
  const side = Math.max(0, Math.abs(x - LX) - 30) / 14;
  if (side > 0 && z < 4) h = Math.max(h, -1 + Math.round(vnoise(x, z, 13, 34) * 12 * Math.min(1, side) * Math.min(1, (6 - z) / 14)));
  // the cave hill: a cliff facing +z with a slope behind it
  if (x >= 42 && x <= 64 && z <= -1 && z >= -24) { const hx = Math.min(x - 42, 64 - x), hz = z + 24; h = Math.max(h, -1 + Math.min(12, Math.round(Math.min(hx * 1.3, hz * 0.9, 7 + (-1 - z) * 0.45) + vnoise(x, z, 5, 36) * 2))); }
  if (d < 1.18 && h > -1) h = -1;
  return h;
}
const X0 = -70, X1 = 96, Z0 = -96, Z1 = 30;
function genTerrain() {
  for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
    const h = heightAt(x, z), d = lakeD(x, z);
    const lo = Math.min(h, heightAt(x - 1, z), heightAt(x + 1, z), heightAt(x, z - 1), heightAt(x, z + 1)) - 2;
    for (let y = lo; y <= h; y++) {
      let t;
      const di = islD(x, z);
      if (di < 1.45) t = y === h ? (di < 0.78 ? 'grass' : 'sand') : y > h - 2 ? (di < 0.78 ? 'dirt' : 'sand') : 'stone';
      else if (d < 1.13 && h <= -1) t = y === h ? (d < 1 && RND(x, z, 42) > 0.6 ? 'gravel' : d < 1 ? 'clay' : 'sand') : y > h - 3 ? 'sand' : 'stone';
      else if (h >= 21) t = y === h ? 'snow' : y > h - 2 && h >= 24 ? 'snowb' : 'stone';
      else if (h >= 9) t = y === h && RND(x, z, 41) > 0.55 && h < 15 ? 'grass' : (RND(x, y, z) > 0.95 ? 'coal' : RND(x, y, z + 3) > 0.975 ? 'iron' : RND(x, y, z + 5) > 0.9 ? 'gravel' : 'stone');
      else if (x >= 42 && x <= 64 && z <= -1 && h > 2) t = y === h && RND(x, z, 43) > 0.35 ? 'grass' : RND(x, y, z) > 0.93 ? 'coal' : RND(x, y, z + 1) > 0.85 ? 'cobble' : 'stone';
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
function birchT(x, y, z) {
  const h = 5 + Math.floor(RND(x, z, 63) * 3);
  for (let i = 0; i < h; i++) setB(x, y + i, z, 'birch');
  for (let dy = h - 3; dy <= h; dy++) {
    const r = dy >= h - 1 ? 1 : 2;
    for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
      if (dx === 0 && dz === 0 && dy < h) continue;
      if (Math.abs(dx) === r && Math.abs(dz) === r && RND(x + dx, y + dy, z + dz) > 0.4) continue;
      if (!getB(x + dx, y + dy, z + dz)) setB(x + dx, y + dy, z + dz, 'bleaves');
    }
  }
  setB(x, y + h + 1, z, 'bleaves');
}
function spruceT(x, y, z) {
  const h = 6 + Math.floor(RND(x, z, 62) * 5);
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
const CHOP = [-6, 4];  // the tree that gets chopped is a dynamic object, not part of the world
const inPlot = (x, z) => x >= -11 && x <= 25 && z >= -12 && z <= 7;
function genTrees() {
  for (let gx = X0; gx < X1; gx += 3) for (let gz = Z0 + 2; gz < Z1 - 1; gz += 3) {
    const x = gx + Math.floor(RND(gx, gz, 52) * 3), z = gz + Math.floor(RND(gx, gz, 53) * 3), r = RND(gx, gz, 51);
    const h = heightAt(x, z); if (h < -1 || h >= 16 || lakeD(x, z) < 1.25 || inPlot(x, z)) continue;
    if (x >= 42 && x <= 64 && z <= -1 && h > 1 && RND(x, z, 55) > 0.12) continue;
    if (Math.abs(x - CAVEX - 1) < 8 && z > -2 && z < 9) continue;
    if (x > -14 && x < 30 && z > -2 && z < 28) continue;  // keep the camera paths in front of the house clear
    let p;
    if (x < -16) p = 0.75;                                 // forest on the left
    else if (z < -36) p = h > 6 ? 0.25 : 0.5;              // slopes behind the lake
    else if (Math.abs(x - LX) > 26) p = 0.35;              // lake sides
    else p = 0.06;                                         // meadow
    if (z > 14) p *= 0.4;
    if (r > p) continue;
    const y = h + 1, k = RND(x, z, 54);
    if (h > 5 || z < -40) spruceT(x, y, z); else if (k > 0.66) birchT(x, y, z); else if (k > 0.22 || x > -16) oak(x, y, z); else spruceT(x, y, z);
  }
  oak(-9, 0, -14, 1); oak(27, 0, 6); birchT(-12, 0, 9); birchT(-14, 0, -5);
}
function plant(x, z, tl) { const y = heightAt(x, z) + 1; if (getB(x, y, z) || getB(x, y - 1, z) !== 'grass') return; PLANTS.push([x, y, z, tl]); }
// home plot layout (shared with the build plan)
const HX0 = 2, HW = 9, HZF = -3, HZB = -9, DOORX = 6;
const FX0 = 13, FX1 = 19, FZ0 = -9, FZ1 = -3, WCX = 16;
const PX0 = -9, PX1 = -2, PZ0 = -10, PZ1 = -3, GATEX = -6;
const PIER = [7, 8], PZS = -14, PZE = -19, FIRE = [12.5, 0, -11.5];
const inR = (x, z, a, b, c, d) => x >= a && x <= b && z >= c && z <= d;
const blocked = (x, z) => islD(x, z) < 1.6 || inR(x, z, HX0 - 2, HX0 + HW + 1, HZB - 2, HZF + 1) || inR(x, z, FX0 - 1, FX1 + 1, FZ0 - 1, FZ1 + 1) || inR(x, z, PX0 - 1, PX1 + 1, PZ0 - 1, PZ1 + 1)
  || Math.hypot(x + 0.5 - CHOP[0] - 0.5, z + 0.5 - CHOP[1] - 0.5) < 2.6 || Math.hypot(x - FIRE[0], z - FIRE[2]) < 2.5 || inR(x, z, DOORX - 1, DOORX + 1, HZF, 8);
function genPlants() {
  for (let x = X0; x < X1; x++) for (let z = -60; z < Z1; z++) {
    if (blocked(x, z)) continue;
    const r = RND(x, z, 57), fl = vnoise(x, z, 9, 59), near = inPlot(x, z) ? 0.5 : 1;
    if (r < 0.3 * near) plant(x, z, 'tallgrass');
    else if (r < 0.3 * near + 0.14 * fl * fl) plant(x, z, pick(['poppy', 'dandelion', 'cornflower', 'dandelion', 'poppy', 'allium'], RND(x, z, 58)));
  }
}
// the cave mouth in the hill, facing +z
function genCave() {
  for (let x = CAVEX; x <= CAVEX + 2; x++) for (let y = 0; y <= 2; y++) for (let z = -4; z <= -1; z++) {
    if (y === 2 && x !== CAVEX + 1 && z === -1) continue;
    setB(x, y, z, null);
  }
  for (let x = CAVEX; x <= CAVEX + 2; x++) for (let z = -4; z <= 0; z++) setB(x, -1, z, 'gravel');
  for (let x = CAVEX - 3; x <= CAVEX + 5; x++) for (let z = 0; z <= 3; z++) if (RND(x, z, 45) > 0.5) setB(x, -1, z, 'gravel');
  [[CAVEX - 1, 0, 0], [CAVEX + 3, 0, 0], [CAVEX + 4, 0, 1]].forEach(([x, y, z]) => setB(x, y, z, RND(x, z, 46) > 0.5 ? 'mossy' : 'cobble'));
}
// a dirt path from the plot toward the cave
function genPath() {
  for (let z = HZF + 1; z <= 6; z++) if (getB(DOORX, -1, z) === 'grass') setB(DOORX, -1, z, 'path');
  for (let x = DOORX; x <= 12; x++) for (const z of [6, 7]) if (getB(x, -1, z) === 'grass') setB(x, -1, z, RND(x, z, 48) > 0.2 ? 'path' : 'gravel');
  for (let x = 12; x < CAVEX; x++) { const z = 6 + Math.round(Math.sin(x * 0.18) * 1.2); for (const dz of [0, 1]) if (getB(x, -1, z + dz) === 'grass') setB(x, -1, z + dz, RND(x, z, 47) > 0.2 ? 'path' : 'gravel'); } }
genTerrain(); genCave(); genPath(); genTrees(); genPlants();
for (let x = FX0; x <= FX1; x++) for (let z = FZ0; z <= FZ1; z++) setB(x, -1, z, null);  // the farm cells are dynamic blocks

// ---------- meshing ----------
const FACES = [
  { n: [1, 0, 0], o: [1, 0, 1], u: [0, 0, -1], v: [0, 1, 0], k: 's', f: 0.8 },
  { n: [-1, 0, 0], o: [0, 0, 0], u: [0, 0, 1], v: [0, 1, 0], k: 's', f: 0.8 },
  { n: [0, 0, 1], o: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], k: 'f', f: 0.9 },
  { n: [0, 0, -1], o: [1, 0, 0], u: [-1, 0, 0], v: [0, 1, 0], k: 's', f: 0.72 },
  { n: [0, 1, 0], o: [0, 1, 1], u: [1, 0, 0], v: [0, 0, -1], k: 't', f: 1.0 },
  { n: [0, -1, 0], o: [0, 0, 0], u: [1, 0, 0], v: [0, 0, 1], k: 'b', f: 0.55 },
];
const AO = [0.45, 0.64, 0.82, 1.0];
const uTime = { value: 0 };
function waveMat(m) {
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float wave;\nuniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      if (wave > 0.0) { vec4 wp4 = modelMatrix * vec4(transformed, 1.0); float wv = sin(uTime * 1.6 + wp4.x * 0.8 + wp4.z * 0.55) * 0.6 + sin(uTime * 2.7 + wp4.x * 0.31 - wp4.z * 1.1) * 0.4; transformed.x += wv * 0.1 * wave; transformed.z += wv * 0.07 * wave; }`);
  };
  m.customProgramCacheKey = () => 'wave'; return m;
}
const blockMat = waveMat(new THREE.MeshLambertMaterial({ map: atlas, emissiveMap: emAtlas, emissive: 0xffffff, vertexColors: true, alphaTest: 0.5 }));
function tileOf(type, k) { const d = BT[type]; const nm = k === 't' ? (d.t || d.a) : k === 'b' ? (d.b || d.a) : k === 'f' ? (d.f || d.s || d.a) : (d.s || d.a); return T[nm]; }
function meshBlocks(src, G, parent) {
  const chunks = new Map();
  const occ = (x, y, z) => { const b = G(x, y, z); return b ? 1 : 0; };
  const skyCache = new Map();
  const skyAt = (x, y, z) => {  // 1 open sky, lower under roofs and leaves
    const k = key(x, y, z); if (skyCache.has(k)) return skyCache.get(k);
    let v = 1; for (let dy = 1; dy <= 14; dy++) { const b = G(x, y + dy, z); if (!b) continue; if (BT[b].see) v = Math.min(v, 0.72); else { v = Math.min(v, dy <= 1 ? 0.42 : dy <= 3 ? 0.6 : dy <= 6 ? 0.75 : 0.85); break; } }
    skyCache.set(k, v); return v;
  };
  for (const [kk, type] of src) {
    const z = (kk % 4096) - 2048, rest = Math.floor(kk / 4096), y = (rest % 512) - 128, x = Math.floor(rest / 512) - 2048;
    const ck = Math.floor(x / 16) + ',' + Math.floor(z / 16);
    let C = chunks.get(ck); if (!C) { C = { pos: [], nor: [], uv: [], col: [], wv: [], idx: [] }; chunks.set(ck, C); }
    const see = BT[type].see, wave = BT[type].wave ? 0.5 : 0;
    for (const F of FACES) {
      const nx = x + F.n[0], ny = y + F.n[1], nz = z + F.n[2], nb = G(nx, ny, nz);
      if (nb && (!BT[nb].see || (see && nb === type))) continue;
      const [u0, v0, du, dv] = tileUV(tileOf(type, F.k));
      const skyL = skyAt(nx, ny, nz);
      const base = C.pos.length / 3, aos = [];
      for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const px = x + F.o[0] + F.u[0] * a + F.v[0] * b, py = y + F.o[1] + F.u[1] * a + F.v[1] * b, pz = z + F.o[2] + F.u[2] * a + F.v[2] * b;
        C.pos.push(px, py, pz); C.nor.push(...F.n); C.uv.push(u0 + du * a, v0 + dv * b); C.wv.push(wave);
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
    g.setAttribute('uv', new THREE.Float32BufferAttribute(C.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C.col, 3));
    g.setAttribute('wave', new THREE.Float32BufferAttribute(C.wv, 1)); g.setIndex(C.idx);
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, blockMat); m.castShadow = true; m.receiveShadow = true; parent.add(m);
  }
}
function buildWorld() {
  meshBlocks(WORLD, getB, scene);
  // plants: crossed quads whose tops sway
  const pos = [], nor = [], uv = [], idx = [], wv = [];
  for (const [x, y, z, tl] of PLANTS) {
    const [u0, v0, du, dv] = tileUV(T[tl]), jx = (RND(x, z, 59) - 0.5) * 0.3, jz = (RND(x, z, 60) - 0.5) * 0.3, hh = tl === 'tallgrass' ? 0.75 + RND(x, z, 64) * 0.3 : 0.9;
    for (const [ax, az, bx, bz] of [[0.15, 0.15, 0.85, 0.85], [0.15, 0.85, 0.85, 0.15]]) {
      const b = pos.length / 3;
      pos.push(x + ax + jx, y, z + az + jz, x + bx + jx, y, z + bz + jz, x + bx + jx, y + hh, z + bz + jz, x + ax + jx, y + hh, z + az + jz);
      for (let i = 0; i < 4; i++) nor.push(0, 1, 0);
      wv.push(0, 0, 1, 1);
      uv.push(u0, v0, u0 + du, v0, u0 + du, v0 + dv, u0, v0 + dv);
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('wave', new THREE.Float32BufferAttribute(wv, 1)); g.setIndex(idx);
  const pm = new THREE.Mesh(g, waveMat(new THREE.MeshLambertMaterial({ map: atlas, alphaTest: 0.5, side: THREE.DoubleSide })));
  pm.receiveShadow = true; scene.add(pm);
}
buildWorld();

// ---------- the lake: a reflective water plane ----------
const waterNormals = (() => {
  const N = 256, c = mk(N, N), g = c.getContext('2d'), im = g.createImageData(N, N);
  const waves = []; for (let i = 0; i < 14; i++) waves.push([1 + Math.floor(RND(i, 501) * 7), Math.floor((RND(i, 502) - 0.5) * 12), RND(i, 503) * 6.283, 0.6 + RND(i, 504)]);
  const hgt = (x, y) => { let h = 0; for (const [a, b, ph, amp] of waves) h += Math.sin((a * x + b * y) / N * 6.283 + ph) * amp / Math.hypot(a, b); return h; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = hgt(x + 1, y) - hgt(x - 1, y), dy = hgt(x, y + 1) - hgt(x, y - 1), k = 1.0, n = [-dx * k, -dy * k, 1], l = Math.hypot(...n), i = (y * N + x) * 4;
    im.data[i] = (n[0] / l * 0.5 + 0.5) * 255; im.data[i + 1] = (n[1] / l * 0.5 + 0.5) * 255; im.data[i + 2] = (n[2] / l * 0.5 + 0.5) * 255; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
})();
const water = new Water(new THREE.PlaneGeometry(LRX * 2 + 8, LRZ * 2 + 8), { textureWidth: 432, textureHeight: 768, waterNormals, sunDirection: new THREE.Vector3(0.5, 0.7, 0.5), sunColor: 0xffffff, waterColor: 0x0e3a52, distortionScale: 0.18, fog: true });
water.material.fragmentShader = water.material.fragmentShader.replace('vec3 outgoingLight = albedo;', 'vec3 outgoingLight = mix(albedo, albedo * vec3(0.6, 0.85, 1.15) + waterColor * 0.35, 0.5);');
water.rotation.x = -Math.PI / 2; water.position.set(LX + 0.5, WATER_Y, LZ + 0.5); water.material.uniforms.size.value = 9; scene.add(water);

// ---------- sky ----------
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, glow: { value: 0 } },
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol; uniform float glow; varying vec3 vP;
  void main(){ vec3 d = normalize(vP); float h = clamp(d.y, 0.0, 1.0);
    vec3 c = mix(hor, top, smoothstep(0.0, 0.55, pow(h, 0.8)));
    float s = max(dot(d, normalize(sunDir)), 0.0);
    c += sunCol * glow * (pow(s, 6.0) * 0.35 + pow(s, 48.0) * 0.5);
    c = mix(c, hor * 1.05, (1.0 - smoothstep(0.0, 0.12, h)) * 0.5);
    gl_FragColor = vec4(c, 1.0);
#include <colorspace_fragment>
}`,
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
// voxel clouds, drifting
const clouds = (() => {
  const pos = [], idx = [];
  const box = (x, y, z, w, h, d) => { const b = pos.length / 3; const v = [[0, 0, 0], [w, 0, 0], [w, h, 0], [0, h, 0], [0, 0, d], [w, 0, d], [w, h, d], [0, h, d]]; v.forEach(q => pos.push(x + q[0], y + q[1], z + q[2])); [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [3, 7, 6, 2], [0, 4, 7, 3], [1, 2, 6, 5]].forEach(f => idx.push(b + f[0], b + f[1], b + f[2], b + f[0], b + f[2], b + f[3])); };
  for (let cx = -260; cx < 300; cx += 6) for (let cz = -300; cz < 60; cz += 6) if (vnoise(cx, cz, 34, 88) > 0.66) box(cx, 64, cz, 6, 3, 6);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false, fog: false })); scene.add(m); return m;
})();

// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 220 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2.5; scene.add(sun, sun.target);
const PLs = [0, 1, 2, 3, 4, 5].map(() => { const l = new THREE.PointLight(0xffffff, 0, 12, 1.6); scene.add(l); return l; });
let plN = 0;
function addLight(x, y, z, col, I, dist = 12) { const l = PLs[plN++]; if (!l) return; l.position.set(x, y, z); l.color.set(col); l.intensity = I; l.distance = dist; }

// sun directions point toward the sun; the lake and mountains lie toward -z
const MOODS = {
  night: { top: '#040820', hor: '#1c2a5c', fog: '#141c44', fn: 14, ff: 120, hs: '#6a7ad0', hg: '#141a30', hi: 1.0, sc: '#a8b8ff', si: 0.55, dir: [-0.3, 1, -0.6], stars: 1, moon: 1, sun: 0, cloud: 0.14, glow: 0, wc: '#06142a' },
  morning: { top: '#4a86d8', hor: '#ffd8b0', fog: '#e8d0c0', fn: 40, ff: 200, hs: '#e0ecff', hg: '#6a5a48', hi: 1.25, sc: '#ffe2b8', si: 2.4, dir: [0.9, 0.55, 0.45], stars: 0, moon: 0, sun: 1, cloud: 0.8, glow: 0.6, wc: '#14506a' },
  day: { top: '#3a82e0', hor: '#c4e2ff', fog: '#c0dcf8', fn: 45, ff: 220, hs: '#dceeff', hg: '#7a6848', hi: 1.3, sc: '#fff1d6', si: 2.6, dir: [0.55, 1, 0.65], stars: 0, moon: 0, sun: 1, cloud: 0.85, glow: 0.4, wc: '#155a78' },
  gold: { top: '#3c68c0', hor: '#ffc890', fog: '#f2c49a', fn: 18, ff: 150, hs: '#ffe2c4', hg: '#7a5a44', hi: 1.55, sc: '#ffc27a', si: 2.8, dir: [-0.35, 0.3, -1], stars: 0, moon: 0, sun: 1, cloud: 0.7, glow: 1.2, wc: '#1a4a66' },
  dawn: { top: '#4f6cc0', hor: '#ffb48a', fog: '#f0c2a8', fn: 26, ff: 160, hs: '#ffd6c4', hg: '#5a4a50', hi: 1.35, sc: '#ffb07a', si: 2.3, dir: [0.55, 0.45, -1], stars: 0.05, moon: 0, sun: 1, cloud: 0.7, glow: 1.5, wc: '#1a4466' },
  rain: { top: '#56606e', hor: '#a0a8b2', fog: '#8e98a2', fn: 10, ff: 85, hs: '#c4ccd6', hg: '#4a5054', hi: 1.3, sc: '#d0d8e0', si: 0.45, dir: [0.3, 1, 0.4], stars: 0, moon: 0, sun: 0, cloud: 0.95, glow: 0, wc: '#1a3242' },
  dusk: { top: '#26306e', hor: '#ff9a6a', fog: '#b8889a', fn: 30, ff: 170, hs: '#ffc8b0', hg: '#3a2a36', hi: 1.0, sc: '#ff9a5a', si: 1.9, dir: [-0.25, 0.14, -1], stars: 0.25, moon: 0, sun: 1, cloud: 0.6, glow: 1.6, wc: '#1a2a48' },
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
  const cc = n => n === 'rain' ? '#7a828c' : n === 'dawn' ? '#ffc8b0' : n === 'night' ? '#3a4470' : n === 'dusk' ? '#ffb090' : n === 'gold' ? '#ffe0c0' : '#ffffff';
  clouds.material.color.set(mixc(cc(name), cc(name2 || name), k));
  skyMat.uniforms.sunDir.value.copy(MOOD.dir); skyMat.uniforms.sunCol.value.set(mixc(A.sc, B.sc, k)); skyMat.uniforms.glow.value = L('glow');
  const wu = water.material.uniforms; wu.sunDirection.value.copy(MOOD.dir); wu.sunColor.value.set(mixc(A.sc, B.sc, k)).multiplyScalar(MOOD.moon > 0.5 ? 0.6 : 1); wu.waterColor.value.set(mixc(A.wc, B.wc, k));
  MOOD.name = k < 0.5 ? name : (name2 || name);
}
const MOOD = { dir: new THREE.Vector3(0, 1, 0), moon: 0, sun: 0, sunAt: null, name: 'day' };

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
const TORCH_CELLS = (() => { const c = []; for (let y = 6; y < 16; y++) { c.push([7, y, '#7a5530'], [8, y, '#6a4628']); } [[7, 4, '#ffd23a', 1], [8, 4, '#ffe680', 1], [7, 5, '#ffb030', 1], [8, 5, '#ffd23a', 1], [7, 3, '#ff9a20', 1], [8, 3, '#ffc040', 1], [8, 2, '#ff8a20', 1]].forEach(q => c.push(q)); return c; })();
const torchItem = pixelGroup(TORCH_CELLS, [7.5, 12], 0.9);
function holder(item, ry = -Math.PI / 2) { const h = new THREE.Group(); h.rotation.y = ry; h.add(item); return h; }
const heroL = holder(torchItem); hero.handL.add(heroL);
function propBox(w, h, d, col, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w * s16, h * s16, d * s16), new THREE.MeshLambertMaterial({ color: col })); m.position.set(x * s16, y * s16, z * s16); m.castShadow = true; m.receiveShadow = true; return m; }
// ---------- dynamic blocks: the house, farm, pen and the chopped tree appear and vanish over time ----------
const FACE_SHADE = [0.8, 0.8, 1.0, 0.55, 0.9, 0.72], FACE_K = ['s', 's', 't', 'b', 'f', 's'];
const GEO = new Map();
function geoFor(type, h = 1) {
  const k = type + h; if (GEO.has(k)) return GEO.get(k);
  const g = new THREE.BoxGeometry(1, h, 1), uv = g.attributes.uv, col = [];
  for (let f = 0; f < 6; f++) {
    const [u0, v0, du, dv] = tileUV(tileOf(type, FACE_K[f]));
    for (let j = 0; j < 4; j++) { const i = f * 4 + j; uv.setXY(i, u0 + du * uv.getX(i), v0 + dv * (f < 2 || f > 3 ? (uv.getY(i) * h + (1 - h)) : uv.getY(i))); col.push(FACE_SHADE[f], FACE_SHADE[f], FACE_SHADE[f]); }
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const wv = []; for (let i = 0; i < 24; i++) wv.push(BT[type].wave ? 0.5 : 0); g.setAttribute('wave', new THREE.Float32BufferAttribute(wv, 1));
  GEO.set(k, g); return g;
}
const DYN = [], dynGroup = new THREE.Group(); scene.add(dynGroup);
const dynKey = new Map();
function dyn(x, y, z, type, tIn, tOut = Infinity, o = {}) {
  const m = new THREE.Mesh(geoFor(type, o.h || 1), blockMat); m.castShadow = true; m.receiveShadow = true;
  m.position.set(x + 0.5, y + (o.h || 1) / 2, z + 0.5); dynGroup.add(m);
  const d = { x, y, z, type, tIn, tOut, m, lit: o.lit, house: o.house, pop: o.pop ?? 0.2, drop: o.drop ?? 0.4 }; DYN.push(d); dynKey.set(key(x, y, z), d); return d;
}
let LIT = 0;
function updateDyn(t) {
  houseGroup.visible = t >= B.done;
  for (const d of DYN) {
    const vis = t >= d.tIn && t < d.tOut && !(d.house && t >= B.done); d.m.visible = vis; if (!vis) continue;
    const a = d.pop > 0 ? clamp((t - d.tIn) / d.pop) : 1, s = a < 1 ? 0.55 + 0.45 * backOut(a) : 1;
    d.m.scale.set(s, s, s); d.m.position.y = d.y + d.m.geometry.parameters.height / 2 + d.drop * (1 - easeOut(a));
    if (d.lit) d.m.geometry = geoFor(LIT ? d.lit : d.type);
  }
}
// plants that grow: crossed quads with a height factor
const CROPS = [];
const cropMat = new THREE.MeshLambertMaterial({ map: atlas, alphaTest: 0.5, side: THREE.DoubleSide });
function cropGeo(tl) {
  const k = 'crop' + tl; if (GEO.has(k)) return GEO.get(k);
  const [u0, v0, du, dv] = tileUV(T[tl]), pos = [], uv = [], nor = [], idx = [], wv = [];
  for (const [ax, az, bx, bz] of [[0.1, 0.1, 0.9, 0.9], [0.1, 0.9, 0.9, 0.1]]) {
    const b = pos.length / 3; pos.push(ax - 0.5, 0, az - 0.5, bx - 0.5, 0, bz - 0.5, bx - 0.5, 1, bz - 0.5, ax - 0.5, 1, az - 0.5);
    uv.push(u0, v0, u0 + du, v0, u0 + du, v0 + dv, u0, v0 + dv); for (let i = 0; i < 4; i++) nor.push(0, 1, 0); wv.push(0, 0, 1, 1);
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('wave', new THREE.Float32BufferAttribute(wv, 1)); g.setIndex(idx); GEO.set(k, g); return g;
}
function crop(x, y, z, young, ripe, tIn, tGrow0, tGrow1, tRipe) {
  const m = new THREE.Mesh(cropGeo(young), cropMat); m.position.set(x + 0.5 + (RND(x, z, 440) - 0.5) * 0.1, y, z + 0.5); m.receiveShadow = true; dynGroup.add(m);
  CROPS.push({ m, young, ripe, tIn, tGrow0, tGrow1, tRipe, x, z });
}
function updateCrops(t) {
  for (const c of CROPS) {
    c.m.visible = t >= c.tIn; if (!c.m.visible) continue;
    const g = 0.18 + 0.82 * smooth(seg(t, c.tGrow0, c.tGrow1)), pop = backOut(seg(t, c.tIn, c.tIn + 0.25));
    c.m.scale.set(0.6 + 0.4 * g, g * pop * 0.95, 0.6 + 0.4 * g);
    c.m.geometry = cropGeo(t >= c.tRipe && c.ripe ? c.ripe : c.young);
  }
}
// fences: a post plus rails toward the neighbours that are fences too
const FENCES = [], fenceMat = new THREE.MeshLambertMaterial({ map: atlas });
function fenceBox(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, [u0, v0, du, dv] = tileUV(T.planks);
  for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + du * (0.3 + uv.getX(i) * 0.25), v0 + dv * (0.2 + uv.getY(i) * 0.6));
  return g;
}
const POST = fenceBox(0.25, 1.0, 0.25), RAILX = fenceBox(0.75, 0.16, 0.12), RAILZ = fenceBox(0.12, 0.16, 0.75);
function addF(m, tIn) { m.castShadow = true; m.receiveShadow = true; dynGroup.add(m); FENCES.push({ g: m, tIn }); }
function fenceRing(cells, tIn0, tIn1, gate, gateT) {
  const T0 = new Map();
  cells.forEach(([x, z], i) => T0.set(x + ',' + z, lerp(tIn0, tIn1, i / Math.max(1, cells.length - 1))));
  if (gate) T0.set(gate[0] + ',' + gate[1], gateT);
  for (const [x, z] of cells.concat(gate ? [gate] : [])) {
    const tp = T0.get(x + ',' + z);
    const post = new THREE.Mesh(POST, fenceMat); post.position.set(x + 0.5, 0.5, z + 0.5); addF(post, tp);
    for (const [dx, dz, geo] of [[1, 0, RAILX], [0, 1, RAILZ]]) {
      const nk = (x + dx) + ',' + (z + dz); if (!T0.has(nk)) continue;
      const tr = Math.max(tp, T0.get(nk));
      for (const y of [0.4, 0.78]) { const r = new THREE.Mesh(geo, fenceMat); r.position.set(x + 0.5 + dx * 0.5, y, z + 0.5 + dz * 0.5); addF(r, tr); }
    }
  }
}
function updateFences(t) { for (const f of FENCES) { f.g.visible = t >= f.tIn; if (f.g.visible) { const a = clamp((t - f.tIn) / 0.2); f.g.scale.setScalar(a < 1 ? 0.6 + 0.4 * backOut(a) : 1); } } }
// lanterns
const LANTERNS = [], lanternGeo = (() => { const g = new THREE.BoxGeometry(0.36, 0.44, 0.36), uv = g.attributes.uv, [u0, v0, du, dv] = tileUV(T.lantern); for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + du * uv.getX(i), v0 + dv * uv.getY(i)); return g; })();
const lanternMat = new THREE.MeshLambertMaterial({ map: atlas, emissiveMap: emAtlas, emissive: 0xffffff, emissiveIntensity: 1 });
function lantern(x, y, z, tIn) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const m = new THREE.Mesh(lanternGeo, lanternMat); m.castShadow = true; g.add(m);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.22), new THREE.MeshLambertMaterial({ color: '#2a2a30' })); cap.position.y = 0.26; g.add(cap);
  const ch = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.05), new THREE.MeshLambertMaterial({ color: '#3a3a42' })); ch.position.y = 0.45; g.add(ch);
  dynGroup.add(g); LANTERNS.push({ g, tIn, x, y, z });
}
function updateLanterns(t) { for (const l of LANTERNS) { l.g.visible = t >= l.tIn; if (l.g.visible) { l.g.rotation.z = Math.sin(t * 1.3 + l.x) * 0.05; l.g.scale.setScalar(0.5 + 0.5 * backOut(clamp((t - l.tIn) / 0.25))); } } }

// ---------- the build plan ----------
const B = {};  // phase times, filled by plan()
function sweep(cells, t0, t1, type, o = {}) { cells.forEach((c, i) => dyn(c[0], c[1], c[2], c[3] || type, lerp(t0, t1, i / Math.max(1, cells.length - 1)), Infinity, o)); }
function perimeter(y) {
  const out = [];
  for (let x = HX0; x < HX0 + HW; x++) out.push([x, y, HZF]);
  for (let z = HZF - 1; z >= HZB; z--) out.push([HX0 + HW - 1, y, z]);
  for (let x = HX0 + HW - 2; x >= HX0; x--) out.push([x, y, HZB]);
  for (let z = HZB + 1; z < HZF; z++) out.push([HX0, y, z]);
  return out;
}
const isCorner = (x, z) => (x === HX0 || x === HX0 + HW - 1) && (z === HZF || z === HZB);
const WIN = new Set();
[[3, 2, HZF], [3, 3, HZF], [4, 2, HZF], [4, 3, HZF], [8, 2, HZF], [8, 3, HZF], [9, 2, HZF], [9, 3, HZF],
 [3, 6, HZF], [3, 7, HZF], [4, 6, HZF], [4, 7, HZF], [8, 6, HZF], [8, 7, HZF], [9, 6, HZF], [9, 7, HZF], [6, 7, HZF],
 [4, 2, HZB], [4, 3, HZB], [8, 2, HZB], [8, 3, HZB], [4, 6, HZB], [5, 6, HZB], [6, 6, HZB], [7, 6, HZB], [8, 6, HZB], [4, 7, HZB], [5, 7, HZB], [6, 7, HZB], [7, 7, HZB], [8, 7, HZB],
 [HX0, 2, -6], [HX0, 3, -6], [HX0 + HW - 1, 2, -6], [HX0 + HW - 1, 3, -6], [HX0, 6, -6], [HX0, 7, -6], [HX0 + HW - 1, 6, -6], [HX0 + HW - 1, 7, -6]].forEach(([x, y, z]) => WIN.add(x + ',' + y + ',' + z));
const isWin = (x, y, z) => WIN.has(x + ',' + y + ',' + z);
const isDoor = (x, y, z) => x === DOORX && z === HZF && (y === 1 || y === 2);
// farm and pen
function plan(P) {
  Object.assign(B, P); B.done = P.done ?? P.roof1 + 0.7; const H = { house: 1 };
  // foundation: stone bricks ring, dark planks inside (y = 0)
  const ring0 = perimeter(0), inner0 = [];
  for (let x = HX0 + 1; x < HX0 + HW - 1; x++) for (let z = HZF - 1; z > HZB; z--) inner0.push([x, 0, z]);
  sweep(ring0, P.found0, P.found0 + (P.found1 - P.found0) * 0.6, 'bricks', H);
  sweep(inner0, P.found0 + (P.found1 - P.found0) * 0.45, P.found1, 'dplanks', H);
  dyn(DOORX, 0, HZF + 1, 'bricks', P.found1, Infinity, H);
  // ground floor walls y 1..4
  const w1 = [];
  for (let y = 1; y <= 4; y++) for (const [x, , z] of perimeter(y)) { if (isDoor(x, y, z) || isWin(x, y, z)) continue; w1.push([x, y, z, isCorner(x, z) ? 'log' : 'planks']); }
  sweep(w1, P.walls0, P.walls1, null, H);
  // second floor: beam ring + floor at y 5, a small balcony toward the lake, walls y 6..8
  const f2 = [];
  for (const [x, , z] of perimeter(5)) f2.push([x, 5, z, isCorner(x, z) ? 'log' : 'dplanks']);
  for (let x = HX0 + 1; x < HX0 + HW - 1; x++) for (let z = HZF - 1; z > HZB; z--) f2.push([x, 5, z, 'dplanks']);
  for (let x = 4; x <= 8; x++) f2.push([x, 5, HZB - 1, 'dplanks']);
  sweep(f2, P.floor0, P.floor1, null, H);
  const w2 = [];
  for (let y = 6; y <= 8; y++) for (const [x, , z] of perimeter(y)) { if (isWin(x, y, z)) continue; w2.push([x, y, z, isCorner(x, z) ? 'log' : 'planks']); }
  sweep(w2, P.floor1, P.walls2, null, H);
  // roof: gable along x, red tiles, plank gable ends
  const rf = [];
  for (let k = 0; ; k++) {
    const za = HZB - 1 + k, zc = HZF + 1 - k; if (za > zc) break;
    for (let x = HX0 - 1; x <= HX0 + HW; x++) { rf.push([x, 8 + k, za, 'redroof']); if (zc !== za) rf.push([x, 8 + k, zc, 'redroof']); }
    if (k > 0) for (let z = za + 1; z <= zc - 1; z++) { rf.push([HX0, 8 + k, z, 'planks']); rf.push([HX0 + HW - 1, 8 + k, z, 'planks']); }
  }
  rf.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  sweep(rf, P.roof0, P.roof1, null, H);
  // chimney
  for (let y = 12; y <= 14; y++) dyn(9, y, -5, "cobble", lerp(P.roof1, P.roof1 + 0.5, (y - 12) / 2), Infinity, H);
  // windows and door
  const wl = [...WIN].map(s => s.split(',').map(Number)).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  wl.forEach((c, i) => dyn(c[0], c[1], c[2], 'glass', lerp(P.win0, P.win1, i / (wl.length - 1)), Infinity, { lit: 'wlit' }));
  dyn(DOORX, 1, HZF, 'doorb', P.door); dyn(DOORX, 2, HZF, 'doort', P.door + 0.12);
  // interior: furnace, bookshelf, bed upstairs
  dyn(3, 1, -8, 'furnace', P.floor0 - 0.2, Infinity, H); dyn(9, 1, -8, 'books', P.floor0 - 0.1, Infinity, H); dyn(9, 2, -8, 'books', P.floor0, Infinity, H);
  dyn(4, 6, -8, 'wool', P.walls2, Infinity, H); dyn(5, 6, -8, 'wool', P.walls2 + 0.1, Infinity, H);
  // lanterns by the door, on the corners and on the pier
  lantern(DOORX - 0.6, 2.75, HZF + 1.35, P.lamp0); lantern(DOORX + 1.6, 2.75, HZF + 1.35, P.lamp0 + 0.25);
  lantern(HX0 - 0.15, 4.6, HZF + 1.3, P.lamp0 + 0.45); lantern(HX0 + HW + 0.15, 4.6, HZF + 1.3, P.lamp0 + 0.6);
  // pier into the lake and a campfire on the shore
  const pr = []; for (let z = PZS; z >= PZE; z--) for (const x of PIER) pr.push([x, -1, z, 'planks']);
  sweep(pr, P.pier0, P.pier1, 'planks', { drop: 0.2 });
  for (const [x, z] of [[PIER[0], PZE], [PIER[1], PZE], [PIER[0], PZS - 3], [PIER[1], PZS - 3]]) for (let y = -2; y >= -5; y--) dyn(x, y, z, 'log', P.pier1, Infinity, { pop: 0 });
  dyn(FIRE[0] - 0.5 - 2, 0, FIRE[2] - 0.5, 'log', P.pier1); dyn(FIRE[0] - 0.5, 0, FIRE[2] - 0.5 + 2, 'log', P.pier1 + 0.1);
  // farm: grass turns into farmland, a water channel down the middle, crops
  for (let x = FX0; x <= FX1; x++) for (let z = FZ0; z <= FZ1; z++) {
    const k = ((x - FX0) * 7 + (FZ1 - z)) / ((FX1 - FX0 + 1) * 7), th = lerp(P.hoe0, P.hoe1, k);
    dyn(x, -1, z, 'grass', -1, x === WCX ? P.water : th, { pop: 0 });
    if (x === WCX) { const w = dyn(x, -1, z, 'water', P.water + (FZ1 - z) * 0.06, Infinity, { h: 0.86, pop: 0.12, drop: 0 }); w.water = 1; continue; }
    dyn(x, -1, z, 'farmw', th, Infinity, { pop: 0.15, drop: 0 });
    const wheat = x < WCX, ts = lerp(P.seed0, P.seed1, k);
    crop(x, 0, z, wheat ? 'wheat_y' : 'carrot_p', wheat ? 'wheat_r' : null, ts, P.grow0 + RND(x, z, 441) * 0.6, P.grow1 + RND(x, z, 442) * 0.5, P.ripe + RND(x, z, 443) * 0.4);
  }
  // pen
  const pc = [];
  for (let x = PX0; x <= PX1; x++) pc.push([x, PZ1]);
  for (let z = PZ1 - 1; z >= PZ0; z--) pc.push([PX1, z]);
  for (let x = PX1 - 1; x >= PX0; x--) pc.push([x, PZ0]);
  for (let z = PZ0 + 1; z < PZ1; z++) pc.push([PX0, z]);
  fenceRing(pc.filter(([x, z]) => !(z === PZ1 && x === GATEX)), P.pen0, P.pen1, [GATEX, PZ1], P.gate);
  dyn(PX0 + 1, 0, PZ0 + 1, 'hay', P.pen1); dyn(PX0 + 2, 0, PZ0 + 1, 'hay', P.pen1 + 0.1); dyn(PX0 + 1, 1, PZ0 + 1, 'hay', P.pen1 + 0.2);
}
// the tree that gets chopped: logs fall away one by one, leaves burst
const CHOPT = { logs: [], leaves: [] };
function chopTree(tHit, tFell) {
  const [cx, cz] = CHOP;
  for (let y = 0; y < 6; y++) CHOPT.logs.push(dyn(cx, y, cz, 'log', -1, y === 0 ? tHit[tHit.length - 1] + 0.05 : tFell + (y - 1) * 0.06, { pop: 0 }));
  for (let dy = 3; dy <= 6; dy++) { const r = dy >= 5 ? 1 : 2; for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) { if (dx === 0 && dz === 0 && dy < 6) continue; if (Math.abs(dx) === r && Math.abs(dz) === r && RND(dx, dy, dz) > 0.5) continue; CHOPT.leaves.push(dyn(cx + dx, dy, cz + dz, 'leaves', -1, tFell + 0.1 + RND(dx, dy, dz + 9) * 0.25, { pop: 0 })); } }
  dyn(cx, 7, cz, 'leaves', -1, tFell + 0.2, { pop: 0 });
}

// ---------- pigs ----------
const PINK = ['#f0a8a8', '#e89c9e', '#f5b4b2', '#e4999a'];
const pigFaceTex = (() => { const c = mk(8, 8), g = c.getContext('2d'), p = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); }; nf(p, 0, 0, 8, 8, PINK, 450); p(1, 3, '#ffffff'); p(2, 3, '#1a1a1a'); p(5, 3, '#1a1a1a'); p(6, 3, '#ffffff'); return tex(c); })();
function pigModel(seed) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const torso = boxPart(10, 8, 15, { all: fill(PINK, seed), py: p => { nf(p, 0, 0, 10, 15, PINK, seed + 1); [[3, 5], [6, 9], [2, 11]].forEach(([x, y]) => p(x, y, '#d88a8c')); } }); torso.position.set(0, 9 * s16, 0); body.add(torso);
  const headG = new THREE.Group(); headG.position.set(0, 11 * s16, 7 * s16); body.add(headG);
  const head = boxPart(8, 8, 8, { all: fill(PINK, seed + 2) }, 'back'); headG.add(head); head.material[4] = new THREE.MeshLambertMaterial({ map: pigFaceTex });
  const snout = boxPart(4, 3, 1, { all: p => { nf(p, 0, 0, 4, 3, ['#e48a90', '#da8086'], seed + 3); p(1, 1, '#8a3a40'); p(2, 1, '#8a3a40'); } }); snout.position.set(0, -1.5 * s16, 8.5 * s16); headG.add(snout);
  const legs = [[-3, 5], [3, 5], [-3, -5], [3, -5]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x * s16, 6 * s16, z * s16); g.add(boxPart(4, 6, 4, { all: p => { nf(p, 0, 0, 4, 6, PINK, seed + 4); for (let x = 0; x < 4; x++) p(x, 5, '#c07a7e'); } }, 'top')); body.add(g); return g; });
  root.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  scene.add(root); const a = { root, body, headG, legs }; ACTORS.push(a); return a;
}
const pigs = [pigModel(460), pigModel(470), pigModel(480)]; pigs[2].root.scale.setScalar(0.62);
function pigPose(pg, P, t) {
  pg.root.visible = true; pg.root.position.set(P.x, P.y || 0, P.z); pg.root.rotation.set(0, P.ry || 0, 0);
  const s = P.walk ? Math.sin(t * 11 + (P.ph || 0)) : 0;
  pg.legs[0].rotation.x = s * 0.7; pg.legs[3].rotation.x = s * 0.7; pg.legs[1].rotation.x = -s * 0.7; pg.legs[2].rotation.x = -s * 0.7;
  pg.body.position.y = P.walk ? Math.abs(Math.cos(t * 11 + (P.ph || 0))) * 0.03 : 0;
  pg.headG.rotation.set(P.headX || 0, P.headY || 0, 0);
}
// ---------- extra items ----------
const AXE_CELLS = (() => { const c = []; for (let i = 0; i < 11; i++) c.push([3 + i, 14 - i, i % 2 ? '#8a5a2c' : '#7a4c24']); [[9, 2], [10, 2], [11, 2], [8, 3], [9, 3], [10, 3], [11, 3], [12, 3], [8, 4], [9, 4], [10, 4], [11, 4], [9, 5], [10, 5], [8, 1], [9, 1], [10, 1]].forEach(([x, y]) => c.push([x, y, x < 9 ? '#e8ecf0' : RND(x, y, 451) > 0.5 ? '#a8b0b8' : '#9098a2'])); return c; })();
const CARROT_CELLS = (() => { const c = []; for (let i = 0; i < 9; i++) { c.push([3 + i, 13 - i, i % 3 ? '#f08a1a' : '#e07210']); if (i < 6) c.push([4 + i, 13 - i, '#f5a040']); } [[12, 2], [13, 1], [13, 3], [14, 2], [12, 1], [14, 1], [13, 2], [11, 3], [12, 4]].forEach(([x, y]) => c.push([x, y, RND(x, y, 452) > 0.5 ? '#4fb03a' : '#3e9a2e'])); return c; })();
const HOE_CELLS = (() => { const c = []; for (let i = 0; i < 11; i++) c.push([3 + i, 14 - i, i % 2 ? '#8a5a2c' : '#7a4c24']); [[10, 2], [11, 2], [12, 2], [11, 3], [12, 3], [10, 1], [9, 2]].forEach(([x, y]) => c.push([x, y, '#b8c0c8'])); return c; })();
const PLANK_ITEM = (() => { const m = new THREE.Mesh(geoFor('planks'), blockMat); m.scale.set(0.45, 0.12, 0.7); return m; })();
const axeItem = pixelGroup(AXE_CELLS, [3, 14], 1.0), carrotItem = pixelGroup(CARROT_CELLS, [5, 11], 0.7), hoeItem = pixelGroup(HOE_CELLS, [3, 14], 1.0);
const heroAxe = holder(axeItem), heroCarrot = holder(carrotItem), heroHoe = holder(hoeItem);
hero.handR.add(heroAxe); hero.handR.add(heroCarrot); hero.handR.add(heroHoe);
const kubikPlank = new THREE.Group(); kubikPlank.add(PLANK_ITEM); PLANK_ITEM.position.set(0, -0.12, 0.42); kubik.headG.add(kubikPlank);
// floating drops (log, plank, carrot icons as tiny blocks)
const DROPS = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(geoFor('log'), blockMat); m.scale.setScalar(0.28); m.castShadow = true; scene.add(m); DROPS.push(m); }
// cave darkness and the eyes inside
const caveVoid = new THREE.Mesh(new THREE.BoxGeometry(2.98, 2.98, 3.96), new THREE.MeshBasicMaterial({ color: 0x030305, side: THREE.BackSide })); caveVoid.position.set(CAVEX + 1.5, 1.49, -2.0); scene.add(caveVoid);
const eyes = new THREE.Group(); for (const x of [-0.16, 0.16]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.02), new THREE.MeshBasicMaterial({ color: '#ff2a1a' })); e.position.x = x; eyes.add(e); } eyes.position.set(CAVEX + 1.5, 1.55, -3.2); scene.add(eyes);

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
  for (let i = 0; i < 6; i++) { const ph = (t * 0.8 + RND(i, seed, 4)) % 1; cube(x + (RND(i, seed, 5) - 0.5) * w + ph * 0.3, y + h * 0.8 + ph * h * 1.6, z, 0.13 * (0.5 + ph) * k * (1 - ph * 0.6), ph < 0.5 ? '#9a9a9a' : '#7a7a7a', false, ph * 2); }
}
function fireflies(t, cx, cz, n, seed) {
  for (let i = 0; i < n; i++) {
    const x = cx + (RND(i, seed, 1) - 0.5) * 22 + Math.sin(t * 0.9 + i) * 0.6, y = 0.4 + RND(i, seed, 2) * 3 + Math.sin(t * 1.3 + i * 2) * 0.3, z = cz + (RND(i, seed, 3) - 0.6) * 12;
    const a = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7); cube(x, y, z, 0.05 + 0.04 * a, a > 0.5 ? '#e8ffa0' : '#9ad84a');
  }
}


// ---------- day 5 props: rod, fish, bobber and line, boat, rainbow, rain ----------
const ROD_CELLS = (() => { const c = []; for (let i = 0; i < 13; i++) c.push([2 + i, 15 - i, i < 4 ? (i % 2 ? '#3a2a1a' : '#4a3422') : (i % 2 ? '#8a5a2c' : '#9a6a38')]); [[5, 12], [9, 8], [13, 4]].forEach(([x, y]) => c.push([x, y - 1, '#b8c0c8'])); return c; })();
const FISH_CELLS = (cooked) => {
  const c = [], B = cooked ? ['#a86a3a', '#8a5228', '#c88a4a'] : ['#8ab4d8', '#4a7aa8', '#d8e8f2'], F = cooked ? '#6a3a1a' : '#3a6a98';
  for (let x = 3; x <= 12; x++) { const hh = Math.round(Math.sin((x - 2.5) / 10.5 * Math.PI) * 3.2); for (let y = 8 - hh; y <= 8 + hh; y++) c.push([x, y, y < 7 ? B[1] : y > 9 ? B[2] : B[0]]); }
  for (const [x, y] of [[1, 5], [1, 6], [2, 6], [2, 7], [1, 10], [1, 11], [2, 10], [2, 9], [1, 7], [1, 8], [1, 9], [2, 8]]) c.push([x, y, F]);
  c.push([7, 4, F], [8, 4, F], [7, 12, cooked ? F : '#e88a5a'], [11, 7, '#111111'], [12, 9, cooked ? '#5a2a10' : '#2a4a6a']);
  if (cooked) for (const [x, y] of [[5, 7], [7, 9], [9, 7], [6, 10]]) c.push([x, y, '#5a3214']);
  return c;
};
const rodItem = pixelGroup(ROD_CELLS, [2, 15], 1.7), rodTip = new THREE.Object3D(); rodTip.position.set(12.5, 12.5, 0); rodItem.children[0].add(rodTip);
const heroRod = holder(rodItem); hero.handR.add(heroRod);
const heroFish = holder(pixelGroup(FISH_CELLS(false), [7, 8], 0.75)); hero.handR.add(heroFish);
const kubikFish = pixelGroup(FISH_CELLS(false), [7, 8], 0.7); kubikFish.rotation.y = Math.PI / 2; kubikFish.position.set(0, -0.14, 0.5); kubik.headG.add(kubikFish);
const kubikFishC = pixelGroup(FISH_CELLS(true), [7, 8], 0.7); kubikFishC.rotation.y = Math.PI / 2; kubikFishC.position.set(0, -0.14, 0.5); kubik.headG.add(kubikFishC);
const FISHES = [0, 1, 2].map(i => { const f = pixelGroup(FISH_CELLS(i > 0), [7, 8], i ? 0.8 : 0.75); scene.add(f); return f; });  // a loose raw fish and two on sticks
const lineMat = new THREE.MeshBasicMaterial({ color: 0xeef2f6 });
const rodLine = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 1), lineMat); scene.add(rodLine);
const bobber = new THREE.Group(); { const a = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.14), new THREE.MeshLambertMaterial({ color: '#e8322a' })); a.position.y = 0.05; const b = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.14), new THREE.MeshLambertMaterial({ color: '#f4f4f4' })); b.position.y = -0.05; bobber.add(a, b); } scene.add(bobber);
const _t1 = new THREE.Vector3();
function line(bx, by, bz, sag = 0.3) {  // fishing line from the rod tip to the bobber, in two straight pieces with a little sag
  scene.updateMatrixWorld(true); rodTip.getWorldPosition(_t1);
  rodLine.visible = true; const a = _t1, b = new THREE.Vector3(bx, by, bz), m = a.clone().lerp(b, 0.5); m.y -= sag;
  rodLine.position.copy(a).lerp(b, 0.5); rodLine.scale.set(1, 1, a.distanceTo(b)); rodLine.lookAt(b);
  bobber.visible = true; bobber.position.set(bx, by, bz);
}
// the boat: plank parts that can appear one by one
const boat = new THREE.Group(), BOATP = []; scene.add(boat);
function plankBox(w, h, d, type = 'planks') {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, [u0, v0, du, dv] = tileUV(T[type === 'planks' ? 'planks' : 'dark_planks']);
  for (let i = 0; i < uv.count; i++) { const f = Math.floor(i / 4), sw = f < 2 ? d : w, sh = f === 2 || f === 3 ? d : h; uv.setXY(i, u0 + du * uv.getX(i) * Math.min(1, sw), v0 + dv * uv.getY(i) * Math.min(1, sh)); }
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: atlas })); m.castShadow = true; m.receiveShadow = true; return m;
}
[[1.3, 0.1, 2.8, 0, 0.05, 0, 'd'], [0.1, 0.42, 2.8, -0.65, 0.26, 0, 'd'], [0.1, 0.42, 2.8, 0.65, 0.26, 0, 'd'], [1.3, 0.42, 0.1, 0, 0.26, -1.4, 'd'], [1.0, 0.42, 0.1, 0, 0.26, 1.4, 'd'],
 [0.75, 0.36, 0.5, 0, 0.27, 1.62, 'd'], [1.2, 0.08, 0.4, 0, 0.36, -0.5, 'p'], [1.2, 0.08, 0.36, 0, 0.36, 0.7, 'p']].forEach(([w, h, d, x, y, z, k]) => { const m = plankBox(w, h, d, k === 'p' ? 'planks' : 'dark'); m.position.set(x, y, z); boat.add(m); BOATP.push(m); });
const oars = [-1, 1].map(sd => { const g = new THREE.Group(); g.position.set(sd * 0.7, 0.45, 0.1); const st = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.7), new THREE.MeshLambertMaterial({ color: '#8a5a2c' })); st.position.z = -0.2; const bl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.45), new THREE.MeshLambertMaterial({ color: '#a77f4a' })); bl.position.z = -1.0; g.add(st, bl); g.children.forEach(m => m.castShadow = true); boat.add(g); BOATP.push(g); return g; });
function boatPose(x, z, ry, t, built = 1, row = 0) {
  boat.visible = true; boat.position.set(x, WATER_Y - 0.05 + Math.sin(t * 1.7) * 0.03, z); boat.rotation.set(Math.sin(t * 1.3) * 0.02, ry, Math.sin(t * 1.1) * 0.025);
  BOATP.forEach((m, i) => { const k = clamp(built * BOATP.length - i); m.visible = k > 0; m.scale.setScalar(k < 1 ? 0.5 + 0.5 * backOut(k) : 1); });
  oars.forEach((o, i) => { const ph = t * 3.2 + i * 0.0; o.rotation.set(row ? 0.25 + Math.sin(ph) * 0.15 : 0.1, (i ? -1 : 1) * (row ? 0.4 + Math.cos(ph) * 0.5 : 0.25), 0); });
}
// the rainbow: a half ring far behind the lake
const rainbow = new THREE.Mesh(new THREE.RingGeometry(55, 62.5, 96, 1, 0, Math.PI), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, fog: false, uniforms: { a: { value: 0 } },
  vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float a; varying vec2 vP;
  vec3 hue(float h){ return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
  void main(){ float r = (length(vP) - 55.0) / 7.5; float band = smoothstep(0.0, 0.12, r) * smoothstep(1.0, 0.88, r);
    float ang = atan(vP.y, vP.x); float ends = smoothstep(0.02, 0.45, ang) * smoothstep(3.12, 2.69, ang);
    gl_FragColor = vec4(mix(hue(0.8 - r * 0.8), vec3(1.0), 0.12), band * ends * a * 0.5); }`,
}));
rainbow.renderOrder = -7; scene.add(rainbow);  // placed by the scene, in front of the camera
function rain(t, cx, cy, cz, n = 650, k = 1) {  // falling streaks in a box around a point, plus splashes on the ground and the water
  for (let i = 0; i < n * k; i++) {
    const x = cx + (RND(i, 601) - 0.5) * 26, z = cz + (RND(i, 602) - 0.5) * 26, span = 14, y = cy + span - ((t * 13 + RND(i, 603) * span) % span);
    cube(x + (cy + span - y) * 0.06, y, z, [0.026, 0.62, 0.026], '#dce8f6');
    if (i % 3 === 0) { const ph = (t * 2.2 + RND(i, 604)) % 1, gx = cx + (RND(i, 605) - 0.5) * 22, gz = cz + (RND(i, 606) - 0.5) * 22, gy = Math.max(WATER_Y + 0.02, heightAt(Math.floor(gx), Math.floor(gz)) + 1.02); cube(gx, gy + ph * 0.12, gz, [0.06 + ph * 0.18, 0.012, 0.06 + ph * 0.18], '#d8e6f4'); }
  }
}
// ---------- posing ----------
function hideAll() {
  ACTORS.forEach(a => { a.root.visible = false; });
  [heroL, heroAxe, heroCarrot, heroHoe, kubikPlank, eyes, heroRod, heroFish, kubikFish, kubikFishC, rodLine, bobber, boat, ...FISHES].forEach(o => o.visible = false); rainbow.material.uniforms.a.value = 0; rainbow.visible = false;
  DROPS.forEach(d => d.visible = false);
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
  heroAxe.visible = P.item === 'axe'; heroCarrot.visible = P.item === 'carrot'; heroHoe.visible = P.item === 'hoe'; heroL.visible = !!P.torch; heroRod.visible = P.item === 'rod'; heroFish.visible = P.item === 'fish';
  heroAxe.rotation.x = heroHoe.rotation.x = heroCarrot.rotation.x = heroRod.rotation.x = heroFish.rotation.x = P.itemX || 0;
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
  w.tongue.visible = !!P.tongue && !P.fish; kubikFish.visible = P.fish === 'raw'; kubikFishC.visible = P.fish === 'cooked';
  if (P.paw != null) { w.legs[0].rotation.x = -P.paw; } w.faceMat.map = wolfFace(P.expr || 'normal');
}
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
function update(t) { uTime.value = t; water.material.uniforms.time.value = t * 0.55; clouds.position.x = t * 0.9; updateDyn(t); updateCrops(t); updateFences(t); updateLanterns(t); }
// ---------- shader post-processing on every frame: HDR bloom, depth of field, filmic output ----------
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 8, aperture: 0.00028, maxblur: 0.007 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.45, 0.55, 0.8); composer.addPass(bloom);
composer.addPass(new OutputPass());
const BLOOM = { dawn: 0.45, rain: 0.22, day: 0.32, morning: 0.38, gold: 0.38, dusk: 0.6, night: 0.85 };
const FX = { focus: null, aperture: null, bloom: null };
function fx(o) { Object.assign(FX, o); }
function render3D() {
  skyBodies();
  [PB, PLm].forEach(M => { M.count = M === PB ? nB : nL; M.instanceMatrix.needsUpdate = true; if (M.instanceColor) M.instanceColor.needsUpdate = true; });
  // focus on what the camera looks at, unless a scene sets it
  bokeh.uniforms.focus.value = FX.focus ?? camera.position.distanceTo(LOOK);
  bokeh.uniforms.aperture.value = FX.aperture ?? 0.00028;
  bloom.strength = FX.bloom ?? BLOOM[MOOD.name] ?? 0.4;
  composer.render();
  FX.focus = FX.aperture = FX.bloom = null;
}
function blit(x = 0, y = 0, w = W, h = H) { ctx.drawImage(GL, x, y, w, h); }

// the finished house becomes one meshed object with ambient occlusion and skylight
const houseGroup = new THREE.Group(); houseGroup.visible = false; scene.add(houseGroup);
function finalizeHouse() {
  const HM = new Map(), OCC = new Map();
  for (const d of DYN) { if (d.tOut !== Infinity || d.water) continue; const k = key(d.x, d.y, d.z); OCC.set(k, d.type === 'glass' ? 'glass' : d.type); if (d.house) HM.set(k, d.type); }
  meshBlocks(HM, (x, y, z) => OCC.get(key(x, y, z)) || getB(x, y, z), houseGroup);
}
function setLit(v) { LIT = v; }

window.VOX = { rodLine, line, bobber, boat, boatPose, rainbow, rain, FISHES, kubikFish, IX, IZ, islD, lantern, dyn, crop, fenceRing, WATER_Y, THREE, scene, camera, renderer, GL, mood, focus, cam, camL, hero, kubik, pigs, heroPose, wolfPose, pigPose, pose, run, hideAll, render3D, blit, toScreen, cube, spray, fire, fireflies, addLight,
  update, fx, plan, chopTree, finalizeHouse, houseGroup, setLit, B, DYN, CROPS, LANTERNS, DROPS, eyes, heroL, kubikPlank, getB, heightAt, MOOD, water, sun,
  CAVEX, CHOP, LX, LZ, HX0, HW, HZF, HZB, DOORX, FX0, FX1, FZ0, FZ1, WCX, PX0, PX1, PZ0, PZ1, GATEX, PIER, PZS, PZE, FIRE,
  setShake: v => { SHAKE = v; }, setT: t => { T_NOW = t; } };
window.dispatchEvent(new Event('vox-ready'));
