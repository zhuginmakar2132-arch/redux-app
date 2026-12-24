// «Гетто ящер»: the shared 3D world. Street runs along z, sun sets at -z, brick dead end at z=+24. All designs are procedural and original.
import * as THREE from './node_modules/three/build/three.module.js';
import { RoundedBoxGeometry } from './node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from './node_modules/three/examples/jsm/utils/BufferGeometryUtils.js';
export { THREE };
export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
export const seg = (t, a, b) => clamp((t - a) / (b - a)), ss = (t, a, b) => { const k = seg(t, a, b); return k * k * (3 - 2 * k); };
export const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 1.3) * 43758.5453; return s - Math.floor(s); };
const PI = Math.PI;
export const GL = document.createElement('canvas'); GL.width = W; GL.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: GL, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
export const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, W / H, 0.05, 900);
scene.fog = new THREE.Fog(0x888888, 30, 190);

// ---------- textures ----------
function cv(w, h, f, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
function speck(g, w, h, n, cols, s0, s1, seed) { for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(rnd(i, seed) * cols.length)]; const s = lerp(s0, s1, rnd(i, seed + 1)); g.fillRect(rnd(i, seed + 2) * w, rnd(i, seed + 3) * h, s, s); } }
const M = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, ...o });
const asphalt = cv(512, 512, (g, w, h) => { g.fillStyle = '#4b4b50'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, ['#3e3e44', '#58585e', '#47474c', '#66666a'], 1, 3, 1); g.strokeStyle = '#33333a'; g.lineWidth = 2; for (let k = 0; k < 5; k++) { g.beginPath(); let x = rnd(k, 9) * w, y = rnd(k, 10) * h; g.moveTo(x, y); for (let j = 0; j < 9; j++) { x += (rnd(k, j + 20) - 0.5) * 80; y += rnd(k, j + 40) * 45; g.lineTo(x, y); } g.stroke(); } g.fillStyle = 'rgba(30,30,35,.5)'; g.fillRect(300, 120, 130, 90); }, [2, 40]);
const concrete = cv(256, 256, (g, w, h) => { g.fillStyle = '#a9a59d'; g.fillRect(0, 0, w, h); speck(g, w, h, 2500, ['#9b978f', '#b5b1a8', '#8f8b84'], 1, 3, 5); g.strokeStyle = '#7d7972'; g.lineWidth = 4; g.strokeRect(0, 0, w, h); }, [1, 80]);
const grassT = cv(256, 256, (g, w, h) => { g.fillStyle = '#75803f'; g.fillRect(0, 0, w, h); speck(g, w, h, 5000, ['#66723a', '#838c4a', '#94925a', '#5c6a35'], 1, 4, 7); }, [20, 60]);
const siding = cv(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y, w, 4); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, y + 4, w, 8); } speck(g, w, h, 260, ['rgba(90,70,50,.18)', 'rgba(0,0,0,.1)'], 2, 10, 12); }, [2, 1]);
const roofT = cv(256, 256, (g, w, h) => { g.fillStyle = '#5a4a44'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { g.fillStyle = ['#524340', '#66544c', '#5d4b45', '#4a3c39'][Math.floor(rnd(x, y) * 4)]; g.fillRect(x * 32 - (y % 2) * 16, y * 32, 30, 30); } }, [3, 2]);
const FONT = (px, w = 900) => `${w} ${px}px Rubik`;
function bricks(g, w, h, bw = 64, bh = 28) { g.fillStyle = '#6d4a40'; g.fillRect(0, 0, w, h); for (let y = 0; y * bh < h; y++) for (let x = -1; x * bw < w; x++) { g.fillStyle = ['#9a5a48', '#8c5040', '#a86450', '#7f4a3c', '#94604f'][Math.floor(rnd(x, y + 50) * 5)]; g.fillRect(x * bw + (y % 2) * bw / 2 + 2, y * bh + 2, bw - 4, bh - 4); } }
function graf(g, s, x, y, px, c1, c2, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.transform(1, 0, -0.18, 1, 0, 0); g.font = FONT(px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = px * 0.3; g.strokeStyle = '#14141c'; g.strokeText(s, 6, 8); g.lineWidth = px * 0.14; g.strokeStyle = '#fff'; g.strokeText(s, 0, 0); const q = g.createLinearGradient(0, -px / 2, 0, px / 2); q.addColorStop(0, c1); q.addColorStop(1, c2); g.fillStyle = q; g.fillText(s, 0, 0); g.restore(); }

const Mt = {
  road: M({ map: asphalt }), walk: M({ map: concrete }), grass: M({ map: grassT, roughness: 1 }), roof: M({ map: roofT }),
  line: M({ color: 0xd8b23a }), white: M({ color: 0xe8e4da }), dark: M({ color: 0x2a2a30 }), wood: M({ color: 0x7a5a3c }), pole: M({ color: 0x5b4534 }),
  metal: M({ color: 0x9aa0a6, metalness: 0.6, roughness: 0.4 }), trunk: M({ color: 0x8a6d4c }), leaf: M({ color: 0x4f8a3a, side: THREE.DoubleSide }),
  glass: M({ color: 0x2c3a48, roughness: 0.15, metalness: 0.4 }), win: M({ color: 0x39424c, emissive: 0xffb050, emissiveIntensity: 0, roughness: 0.3 }),
  tire: M({ color: 0x17171a }), bin: M({ color: 0x3f6b4a }), red: M({ color: 0xc23a30 }), lamp: M({ color: 0xffe2a8, emissive: 0xffb860, emissiveIntensity: 0 }),
  city: new THREE.MeshBasicMaterial({ color: 0x777777, fog: false }),
};
const box = (w, h, d, m, x = 0, y = 0, z = 0, r = 0.03) => { const o = new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
const cyl = (r0, r1, h, m, x = 0, y = 0, z = 0, n = 12) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, n), m); o.position.set(x, y, z); return o; };
const sph = (r, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), m); o.position.set(x, y, z); return o; };
const cap = (r, l, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 14), m); o.position.set(x, y, z); return o; };

// ---------- static set ----------
const S = new THREE.Group();
const plane = (w, h, m, x, y, z) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.rotation.x = -PI / 2; o.position.set(x, y, z); return o; };
S.add(plane(160, 330, Mt.grass, 0, -0.06, -135), plane(9, 300, Mt.road, 0, 0, -126));
for (const s of [-1, 1]) { const k = box(2.6, 0.16, 300, Mt.walk, s * 5.8, 0.04, -126, 0); S.add(k); }
for (let z = 20; z > -180; z -= 5) S.add(plane(0.16, 2.4, Mt.line, 0, 0.012, z));
const wallC = [0xd9b98a, 0x9fc2bd, 0xe0a08a, 0xc9d0a0, 0xb7a6c9, 0xe3d6b0, 0x8fb0cc];
function house(x, z, side, i) {
  const g = new THREE.Group(), wm = M({ map: siding, color: wallC[i % wallC.length] });
  g.add(box(9, 3.2, 8, wm, 0, 1.75, 0, 0), box(9.2, 0.3, 8.2, Mt.white, 0, 0.12, 0, 0));
  const sh = new THREE.Shape(); sh.moveTo(-4.9, 0); sh.lineTo(0, 2.1); sh.lineTo(4.9, 0); sh.closePath();
  const gab = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 7.9, bevelEnabled: false }), wm); gab.position.set(0, 3.35, -3.95); g.add(gab);
  for (const s of [-1, 1]) { const r = box(5.75, 0.16, 9, Mt.roof, s * 2.5, 4.42, 0, 0); r.rotation.z = -s * 0.405; g.add(r); }
  // the front faces +z of the group
  g.add(box(1.1, 2.1, 0.1, Mt.wood, -0.4, 1.35, 4.02), box(1.35, 2.3, 0.06, Mt.white, -0.4, 1.4, 4.0));
  for (const wx of [-3, 2.6]) { g.add(box(1.7, 1.35, 0.08, Mt.white, wx, 2, 4.0), box(1.5, 1.15, 0.1, Mt.win, wx, 2, 4.02, 0), box(0.07, 1.15, 0.14, Mt.white, wx, 2, 4.02, 0)); }
  g.add(box(9, 0.3, 2.2, Mt.wood, 0, 0.15, 5.1, 0), box(9.3, 0.14, 2.6, Mt.roof, 0, 3.1, 5.1, 0)); for (const px of [-4.2, -1.5, 1.4, 4.2]) g.add(box(0.14, 2.9, 0.14, Mt.white, px, 1.6, 6, 0));
  g.add(box(1.6, 0.5, 0.6, Mt.red, 2.6, 0.55, 4.8), box(1.6, 0.6, 0.16, Mt.red, 2.6, 0.9, 4.5));
  g.position.set(x, 0, z); g.rotation.y = side < 0 ? PI / 2 : -PI / 2; S.add(g);
}
function palm(x, z, h, i) {
  const n = 7, lean = (rnd(i, 3) - 0.5) * 1.3; for (let k = 0; k < n; k++) { const c = cyl(0.13 + 0.01 * (n - k), 0.17 + 0.012 * (n - k), h / n + 0.05, Mt.trunk, x + lean * (k / n) ** 2, h / n * (k + 0.5), z, 8); S.add(c); }
  for (let k = 0; k < 11; k++) {
    const sh = new THREE.PlaneGeometry(0.75, 3, 2, 8), p = sh.attributes.position;
    for (let j = 0; j < p.count; j++) { const u = (p.getY(j) + 1.5) / 3, ax = Math.abs(p.getX(j)); p.setXYZ(j, p.getX(j) * Math.sin(PI * (0.12 + 0.86 * u)), 0.9 * u - 2.3 * u * u - ax * 0.45, 3 * u * 0.95); }
    sh.computeVertexNormals(); const l = new THREE.Mesh(sh, Mt.leaf); l.position.set(x + lean, h, z); l.rotation.y = k / 11 * PI * 2 + rnd(i, k); l.scale.setScalar(0.85 + rnd(k, i) * 0.35); S.add(l);
  }
}
export function car(col) {
  const g = new THREE.Group(), p = M({ color: col, roughness: 0.3, metalness: 0.35 });
  g.add(box(1.85, 0.55, 4.6, p, 0, 0.62, 0, 0.16), box(1.6, 0.55, 2.3, Mt.glass, 0, 1.1, -0.25, 0.18), box(1.5, 0.08, 1.9, p, 0, 1.38, -0.25));
  for (const sx of [-1, 1]) for (const sz of [-1.4, 1.4]) { const w = cyl(0.35, 0.35, 0.24, Mt.tire, sx * 0.86, 0.35, sz, 20); w.rotation.z = PI / 2; g.add(w); const r = cyl(0.19, 0.19, 0.26, Mt.metal, sx * 0.86, 0.35, sz, 10); r.rotation.z = PI / 2; g.add(r); }
  g.add(box(1.7, 0.16, 0.1, Mt.metal, 0, 0.42, 2.3)); const hl = []; for (const sx of [-1, 1]) { const m = M({ color: 0xfff4d8, emissive: 0xfff0d0, emissiveIntensity: 0.1 }); g.add(box(0.36, 0.16, 0.08, m, sx * 0.62, 0.7, 2.3)); g.add(box(0.36, 0.14, 0.08, Mt.red, sx * 0.62, 0.7, -2.3)); hl.push(m); }
  g.userData.hl = hl; return g;
}
let hi = 0; for (let z = 12; z > -150; z -= 14) { if (Math.abs(z + 44) > 9) house(-15.5, z, -1, hi++); house(15.5, z - 4, 1, hi++); }
for (let i = 0; i < 20; i++) palm((i % 2 ? 8 : -8) + (rnd(i, 1) - 0.5), 14 - i * 8, 7.5 + rnd(i, 2) * 3, i);
for (let i = 0; i < 6; i++) { const x = 7.4, z = 8 - i * 26; S.add(cyl(0.11, 0.15, 9, Mt.pole, x, 4.5, z), box(2.2, 0.13, 0.13, Mt.pole, x, 8.3, z)); if (i < 5) for (const o of [-0.95, 0.95]) { const c = new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map(k => new THREE.Vector3(x + o, 8.35 - Math.sin(k * PI) * 0.9, z - 26 * k))); S.add(new THREE.Mesh(new THREE.TubeGeometry(c, 14, 0.02, 4), Mt.dark)); } }
export const lamps = []; for (let i = 0; i < 6; i++) { const z = 4 - i * 24; S.add(cyl(0.07, 0.1, 6, Mt.dark, -7, 3, z), box(1.7, 0.09, 0.12, Mt.dark, -6.2, 6, z), box(0.5, 0.1, 0.24, Mt.lamp, -5.4, 5.94, z)); }
// fences
for (const s of [-1, 1]) for (let z = 18; z > -140; z -= 2.4) { if (s < 0 && Math.abs(z + 44) < 9 || Math.floor(z / 2.4) % 6 === 0) continue; S.add(cyl(0.035, 0.035, 1.2, Mt.metal, s * 9, 0.6, z, 6), box(0.04, 0.04, 2.4, Mt.metal, s * 9, 1.18, z - 1.2, 0), box(0.02, 0.9, 0.02, Mt.metal, s * 9, 0.6, z - 0.8, 0), box(0.02, 0.9, 0.02, Mt.metal, s * 9, 0.6, z - 1.6, 0), box(0.03, 0.03, 2.4, Mt.metal, s * 9, 0.6, z - 1.2, 0)); }
[[-3.4, -20, 0x7a3b8f, 0], [3.4, -36, 0x2f6f8f, PI], [-3.4, -66, 0xb58a2c, 0], [3.4, -80, 0x8f2f2f, PI], [3.45, 2, 0x4a7a4a, PI]].forEach(([x, z, c, r]) => { const k = car(c); k.position.set(x, 0, z); k.rotation.y = r; S.add(k); });
// petrol station (own brand)
{ const g = new THREE.Group(); g.add(plane(13, 16, Mt.walk, 0, 0.03, 0), box(8, 0.6, 11, Mt.white, 0.5, 4.6, 0), box(8.1, 0.22, 11.1, Mt.red, 0.5, 4.45, 0, 0)); for (const z of [-3.5, 3.5]) { g.add(cyl(0.16, 0.16, 4.4, Mt.metal, 0.5, 2.2, z), box(0.9, 0.2, 2.4, Mt.walk, 0.5, 0.1, z), box(0.6, 1.6, 0.9, Mt.red, 0.5, 1, z + 0.7), box(0.64, 0.4, 0.6, Mt.dark, 0.5, 1.45, z + 0.7)); }
  g.add(box(5, 3.2, 11, Mt.white, -7.5, 1.6, 0, 0), box(0.1, 1.7, 8, Mt.win, -4.98, 1.6, 0, 0));
  const sg = new THREE.MeshStandardMaterial({ map: cv(512, 256, (c, w, h) => { c.fillStyle = '#c23a30'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 130px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('БЕНЗ', w / 2, h / 2 + 8); }) });
  const b = box(0.2, 1.5, 3, Mt.white, 4.3, 5.8, 0, 0), f = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.4), sg); f.rotation.y = PI / 2; f.position.set(4.42, 5.8, 0); g.add(b, f); g.position.set(-14, 0, -44); S.add(g); }
// dead end
const wallTex = cv(2048, 640, (g, w, h) => { bricks(g, w, h); });
export function paintWall() { const g = wallTex.image.getContext('2d'); bricks(g, 2048, 640); graf(g, 'ТУПИК', 1020, 330, 250, '#ffe14d', '#ff5a3c', -0.05); graf(g, 'ГЕТТО', 330, 430, 130, '#8affc1', '#2a9d8f', 0.08); graf(g, 'EAST', 1720, 260, 130, '#c49bff', '#5a4bff', 0.05); g.strokeStyle = '#7fe04a'; g.lineWidth = 12; g.beginPath(); g.moveTo(1560, 520); g.quadraticCurveTo(1650, 430, 1760, 500); g.quadraticCurveTo(1860, 560, 1950, 470); g.stroke(); wallTex.needsUpdate = true; }
{ const w = new THREE.Mesh(new THREE.BoxGeometry(18, 5, 0.5), [Mt.white, Mt.white, Mt.white, Mt.white, Mt.white, M({ map: wallTex })]); w.position.set(0, 2.5, 23); S.add(w); S.add(box(18.3, 0.2, 0.7, Mt.walk, 0, 5.05, 23, 0)); }
export const BIN = new THREE.Vector3(-3.4, 0, 19.6);
{ const g = new THREE.Group(); g.add(box(1.9, 1.15, 1.1, Mt.bin, 0, 0.72, 0, 0.06)); const l = box(2, 0.1, 1.2, Mt.dark, 0, 1.34, 0); l.rotation.x = 0.1; g.add(l); for (const s of [-0.8, 0.8]) g.add(cyl(0.09, 0.09, 0.1, Mt.tire, s, 0.09, 0.4)); g.position.copy(BIN); S.add(g);
  for (const [x, z, s] of [[3.6, 21.6, 0.45], [4.3, 21.2, 0.38], [3.9, 20.7, 0.33]]) { const b = sph(s, Mt.dark, x, s * 0.8, z); b.scale.y = 0.85; S.add(b); } S.add(box(0.8, 0.7, 0.7, Mt.wood, -4.9, 0.4, 21.5), box(0.6, 0.5, 0.6, Mt.wood, -4.9, 1, 21.5)); }
// merge the set by material
S.updateMatrixWorld(true); const by = new Map();
S.traverse(o => { if (!o.isMesh) return; if (Array.isArray(o.material)) { const c = o.clone(); c.matrixAutoUpdate = false; c.matrix.copy(o.matrixWorld); c.castShadow = c.receiveShadow = true; scene.add(c); return; } let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); g.clearGroups(); g.applyMatrix4(o.matrixWorld); if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(g); });
for (const [m, gs] of by) { const o = new THREE.Mesh(mergeGeometries(gs), m); o.castShadow = m !== Mt.road && m !== Mt.grass; o.receiveShadow = true; scene.add(o); }
// skyline
{ const gs = []; for (let i = 0; i < 46; i++) { const c = Math.exp(-(((i - 30) / 9) ** 2)), w = 9 + rnd(i, 60) * 9, h = 9 + rnd(i, 61) * 16 + c * 20, b = new THREE.BoxGeometry(w, h, 5); b.translate((i - 23) * 11, h / 2 - 2, -330 + rnd(i, 62) * 20); gs.push(b); } scene.add(new THREE.Mesh(mergeGeometries(gs), Mt.city)); }

// ---------- sky and light ----------
const skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { r: { value: 0 }, n: { value: 0 }, t: { value: 0 } },
  vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 d; uniform float r,n,t;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
  void main(){ vec3 v=normalize(d); float y=max(v.y,0.); vec3 S=normalize(vec3(.03,.15,-1.)); float c=max(dot(v,S),0.);
   vec3 g=mix(vec3(.50,.505,.515),vec3(.40,.41,.43),smoothstep(0.,.6,y)); g+=.035*(fb(v.xz/(y+.18)*1.2)-.5);
   vec3 a=mix(vec3(1.,.50,.16),vec3(.98,.27,.30),smoothstep(.0,.16,y)); a=mix(a,vec3(.45,.16,.46),smoothstep(.12,.38,y)); a=mix(a,vec3(.07,.07,.26),smoothstep(.3,.85,y)); a=mix(a,vec3(.36,.18,.42),(1.-smoothstep(-.6,.5,-v.z))*.6);
   float cl=smoothstep(.48,.78,fb(vec2(v.x*2.2/(y+.16),1.4/(y+.13))+vec2(t*.02,0.))); a=mix(a,mix(vec3(.55,.16,.36),vec3(1.,.56,.30),pow(c,5.)),cl*.75*smoothstep(.02,.12,y));
   a+=vec3(1.,.55,.2)*pow(c,9.)*.35+vec3(1.,.75,.4)*pow(c,120.)*.6; a=mix(a,vec3(1.6,1.25,.75),smoothstep(.99805,.9984,c));
   vec3 k=mix(vec3(.13,.10,.24),vec3(.015,.02,.07),smoothstep(0.,.5,y)); k+=vec3(.22,.07,.09)*pow(c,4.); vec2 q=floor(v.xy/(abs(v.z)+.3)*170.); k+=step(.9965,h(q))*smoothstep(.1,.3,y)*.8;
   gl_FragColor=vec4(mix(mix(g,a,r),k,n),1.); }` });
const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 48, 32), skyM); scene.add(sky);
const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1), sun = new THREE.DirectionalLight(0xffffff, 1), fill = new THREE.DirectionalLight(0xffffff, 0);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 90 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
export const spot = new THREE.PointLight(0xffb060, 0, 16, 1.6); scene.add(hemi, sun, sun.target, fill, fill.target, spot);
const C = (a) => new THREE.Color(a), mixC = (a, b, n, r, k) => C(a).lerp(C(b), r).lerp(C(n), k);
// r: 0 = game without a redux (flat grey), 1 = with it; n: night
export function look(r, n, t, f) {
  skyM.uniforms.r.value = r; skyM.uniforms.n.value = n; skyM.uniforms.t.value = t;
  hemi.color = mixC(0xd4d8dc, 0xc4b0e8, 0x5a6ab8, r, n); hemi.groundColor = mixC(0x8a8a88, 0xa88078, 0x2a2a44, r, n); hemi.intensity = lerp(lerp(3.1, 2.0, r), 0.95, n);
  sun.color = mixC(0xe0e2e4, 0xffbc84, 0x7a90ff, r, n); sun.intensity = lerp(lerp(0.7, 3.7, r), 0.8, n);
  const d = new THREE.Vector3(lerp(6, 9, r), lerp(34, 10.5, r), lerp(8, -30, r)); sun.position.copy(f).add(d); sun.target.position.copy(f);
  fill.color.set(0xb8a0ff); fill.position.set(0,0,0); fill.intensity = 0.9 * r * (1 - n); fill.position.copy(f).add(new THREE.Vector3(-14, 9, 16)); fill.target.position.copy(f);
  scene.fog.color = mixC(0x858789, 0xd9674c, 0x15152c, r, n); scene.fog.near = lerp(25, 45, r); scene.fog.far = lerp(170, 330, r);
  Mt.city.color = mixC(0x7c7e81, 0x7c2f4e, 0x0d0d1e, r, n); Mt.win.emissiveIntensity = lerp(1.1 * r, 1.6, n); Mt.lamp.emissiveIntensity = lerp(1.5 * r, 4, n); Mt.road.roughness = lerp(0.97, 0.5, r); Mt.glass.roughness = lerp(0.6, 0.12, r);
  renderer.toneMappingExposure = lerp(lerp(1.15, 1.0, r), 1.25, n);
}
export function draw() { sky.position.copy(camera.position); renderer.render(scene, camera); }

// ---------- people ----------
const ik = (up, lo, dy, dz, A, B, knee) => { const D = clamp(Math.hypot(dy, dz), 0.05, A + B - 0.002), th = Math.atan2(-dz, -dy), al = Math.acos(clamp((A * A + D * D - B * B) / (2 * A * D), -1, 1)), be = PI - Math.acos(clamp((A * A + B * B - D * D) / (2 * A * B), -1, 1)); up.rotation.x = th + (knee ? -al : al); lo.rotation.x = knee ? be : -be; };
const TH = 0.44, SHN = 0.44, UA = 0.3, FA = 0.29;
export function person(o) {
  const g = new THREE.Group(), body = new THREE.Group(), skin = M({ color: o.skin, roughness: 0.6 }), top = M({ color: o.top }), pants = M({ color: o.pants }), shoe = M({ color: o.shoe });
  g.add(body); body.position.y = 0.92;
  const torso = new THREE.Group(); body.add(torso);
  const ch = box(0.46, 0.6, 0.27, top, 0, 0.32, 0, 0.12), hip = box(0.38, 0.22, 0.25, pants, 0, 0.02, 0, 0.09); torso.add(ch, hip);
  const head = new THREE.Group(); head.position.set(0, 0.68, 0); torso.add(head); torso.add(cyl(0.075, 0.085, 0.14, skin, 0, 0.64, 0));
  const P = { g, body, torso, head, L: {}, R: {}, mats: { skin, top, pants } };
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.285, 0.54, 0); torso.add(sh); sh.add(sph(0.095, top)); sh.add(cap(0.078, UA - 0.08, o.bare ? skin : top, 0, -UA / 2, 0));
    const el = new THREE.Group(); el.position.y = -UA; sh.add(el); el.add(cap(0.062, FA - 0.1, o.sleeve ? top : skin, 0, -FA / 2 + 0.02, 0)); const hand = new THREE.Group(); hand.position.y = -FA; el.add(hand); hand.add(box(0.09, 0.13, 0.1, skin, 0, -0.02, 0, 0.04), box(0.035, 0.08, 0.04, skin, -s * 0.05, 0, 0.04, 0.015));
    const hp = new THREE.Group(); hp.position.set(s * 0.11, 0, 0); body.add(hp); hp.add(cap(0.105, TH - 0.12, pants, 0, -TH / 2, 0)); const kn = new THREE.Group(); kn.position.y = -TH; hp.add(kn); kn.add(cap(0.082, SHN - 0.14, pants, 0, -SHN / 2 + 0.03, 0)); const ft = new THREE.Group(); ft.position.y = -SHN; kn.add(ft); ft.add(box(0.13, 0.1, 0.3, shoe, 0, 0.02, 0.06, 0.045), box(0.135, 0.04, 0.31, Mt.white, 0, -0.03, 0.06, 0.015));
    P[k] = { sh, el, hand, hp, kn, ft };
  }
  P.leg = (k, dy, dz) => ik(P[k].hp, P[k].kn, dy, dz, TH, SHN, true); P.arm = (k, dy, dz, out = 0.1) => { ik(P[k].sh, P[k].el, dy, dz, UA, FA, false); P[k].sh.rotation.z = (k === 'L' ? 1 : -1) * out; };
  P.reset = () => { body.position.set(0, 0.92, 0); torso.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1); g.visible = true; for (const k of ['L', 'R']) { P.leg(k, -0.86, 0.01); P.arm(k, -0.57, 0.04); P[k].ft.rotation.x = 0; P[k].hand.rotation.set(0, 0, 0); P[k].hp.rotation.z = (k === 'L' ? 1 : -1) * 0.05; } };
  P.idle = (t, e = 0) => { body.position.y = 0.92 - 0.006 + Math.sin(t * 2.2) * 0.006; torso.rotation.x = 0.03 + Math.sin(t * 2.2) * 0.012; for (const k of ['L', 'R']) P.leg(k, -body.position.y + 0.05, 0); head.rotation.x = -0.02 - e * 0.09; head.rotation.y += Math.sin(t * 1.3) * 0.04; };
  P.run = (t, sp = 1) => { const w = t * 9.5 * sp; body.position.y = 0.88 + Math.abs(Math.sin(w)) * 0.07; torso.rotation.x = 0.24; torso.rotation.y = Math.sin(w) * 0.16; head.rotation.x = -0.18;
    for (const [k, p] of [['L', 0], ['R', PI]]) { const a = w + p; P.leg(k, -0.80 + Math.max(0, Math.cos(a)) * 0.32, Math.sin(a) * 0.42 - Math.max(0, Math.cos(a)) * 0.08); P[k].ft.rotation.x = 0.35 * Math.cos(a); P[k].sh.rotation.set(Math.sin(a) * 0.95, 0, (k === 'L' ? 1 : -1) * 0.12); P[k].el.rotation.x = -1.45; } };
  P.walk = (t) => { const w = t * 6; body.position.y = 0.9 + Math.abs(Math.sin(w)) * 0.025; torso.rotation.x = 0.05; for (const [k, p] of [['L', 0], ['R', PI]]) { const a = w + p; P.leg(k, -0.85 + Math.max(0, Math.cos(a)) * 0.12, Math.sin(a) * 0.26); P[k].sh.rotation.set(Math.sin(a) * 0.45, 0, (k === 'L' ? 1 : -1) * 0.1); P[k].el.rotation.x = -0.3; } };
  g.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; });
  return P;
}
const shadowOn = (g) => g.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; });
export function lizard() {  // the hero: a lizard mask, green hoodie, jeans
  const P = person({ skin: 0xd9a37c, top: 0x3c8f4a, pants: 0x3c5178, shoe: 0xf0f0f0, sleeve: true }), h = P.head;
  const sk = M({ color: 0x6cc24a, roughness: 0.45 }), be = M({ color: 0xd8e89a, roughness: 0.5 }), sp = M({ color: 0xf0703a, roughness: 0.5 }), wh = M({ color: 0xfff6c8, roughness: 0.15 }), bk = M({ color: 0x111114, roughness: 0.1 }), mo = M({ color: 0x7a1f2a });
  const sku = sph(0.185, sk, 0, 0.2, -0.01); sku.scale.set(0.95, 1.05, 1.05); h.add(sku); const sn = box(0.24, 0.115, 0.25, sk, 0, 0.17, 0.2, 0.05); h.add(sn);
  for (const s of [-1, 1]) h.add(sph(0.013, bk, s * 0.05, 0.215, 0.318));
  P.jaw = new THREE.Group(); P.jaw.position.set(0, 0.115, 0.06); P.jaw.add(box(0.22, 0.06, 0.25, be, 0, -0.02, 0.13, 0.028), box(0.17, 0.03, 0.2, mo, 0, 0.012, 0.12, 0.012)); h.add(P.jaw);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.028, 6), Mt.white); t.position.set(s * 0.1, 0.108, 0.1 + i * 0.038); t.rotation.x = PI; h.add(t); }
  P.lid = []; P.eye = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.112, 0.295, 0.115); e.rotation.y = s * 0.35; e.add(sph(0.068, wh)); const pu = sph(0.03, bk, 0, 0, 0.05); pu.scale.set(0.5, 1.35, 0.8); e.add(pu); e.add(sph(0.01, Mt.white, 0.018, 0.025, 0.074)); const lid = new THREE.Mesh(new THREE.SphereGeometry(0.074, 20, 12, 0, PI * 2, 0, PI / 2), sk); e.add(lid); P.lid.push(lid); P.eye.push(pu); h.add(e); }
  for (let i = 0; i < 6; i++) { const a = -0.5 + i * 0.42, c = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.11 - i * 0.007, 8), sp); c.position.set(0, 0.2 + Math.cos(a) * 0.215, -0.01 - Math.sin(a) * 0.215); c.rotation.x = -a; h.add(c); }
  const hood = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.06, 10, 20), P.mats.top); hood.rotation.x = PI / 2 - 0.35; hood.position.set(0, 0.63, -0.03); P.torso.add(hood); P.torso.add(box(0.26, 0.15, 0.04, M({ color: 0x347c40 }), 0, 0.17, 0.135, 0.02));
  for (const s of [-1, 1]) P.torso.add(cyl(0.007, 0.007, 0.17, Mt.white, s * 0.05, 0.5, 0.145, 6));
  P.phone = new THREE.Group(); P.scr = new THREE.MeshStandardMaterial({ color: 0x101820, emissive: 0x7ac8ff, emissiveIntensity: 0.9 }); P.phone.add(box(0.085, 0.17, 0.014, Mt.dark, 0, -0.09, 0.06, 0.006), box(0.074, 0.15, 0.004, P.scr, 0, -0.09, 0.051, 0)); P.phone.visible = false; P.R.hand.add(P.phone);
  P.face = (mouth, lid = 0.25, look = 0, open = 0) => { P.jaw.rotation.x = 0.05 + Math.max(mouth * 0.55, open); P.lid.forEach(l => l.rotation.x = -0.55 + lid * 1.6 - (open ? 0.5 : 0)); P.eye.forEach(e => { e.position.x = look * 0.035; const k = open ? 0.6 : 1; e.scale.set(0.5 * k, 1.35 * k, 0.8); }); };
  shadowOn(P.g); return P;
}
function human(P, eyeC, brow) { const h = P.head, sk = P.mats.skin; const f = sph(0.155, sk, 0, 0.17, 0); f.scale.set(0.92, 1.15, 1); h.add(f); h.add(box(0.045, 0.06, 0.05, sk, 0, 0.165, 0.155, 0.02)); for (const s of [-1, 1]) h.add(sph(0.032, sk, s * 0.145, 0.17, 0)); P.brows = []; P.lids = [];
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.057, 0.205, 0.118); const w = sph(0.031, Mt.white); w.scale.set(1.15, 0.85, 0.8); const p = sph(0.015, M({ color: eyeC, roughness: 0.1 }), 0, 0, 0.018); e.add(w, p); const l = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 8, 0, PI * 2, 0, PI / 2), sk); l.scale.set(1.12, 0.9, 0.85); e.add(l); P.lids.push(l); h.add(e); const b = box(0.075, 0.018, 0.025, M({ color: brow }), s * 0.058, 0.252, 0.14, 0.008); h.add(b); P.brows.push(b); } }
export function thief() {  // red bandana over the face, black cap, white tee under a dark vest
  const P = person({ skin: 0x86644e, top: 0x26262c, pants: 0x4a4a42, shoe: 0xc23a30, bare: true }), h = P.head; human(P, 0x1a120c, 0x1a120c);
  const red = M({ color: 0xc8261f }), cap_ = M({ color: 0x17171b }); P.mask = new THREE.Group();
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 14, 0, PI * 2, PI * 0.47, PI * 0.42), red); m.scale.set(0.95, 1.12, 1.06); m.position.y = 0.175; P.mask.add(m); const tail = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.17, 4), red); tail.rotation.set(PI, PI / 4, 0); tail.scale.z = 0.5; tail.position.set(0, -0.0, 0.1); P.mask.add(tail);
  for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.3; P.mask.add(sph(0.011, Mt.white, Math.sin(a) * 0.158, 0.085 + (i % 2) * 0.03, Math.cos(a) * 0.172)); } const kn = box(0.09, 0.05, 0.05, red, 0, 0.14, -0.18, 0.02); P.mask.add(kn); h.add(P.mask);
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.172, 24, 12, 0, PI * 2, 0, PI * 0.5), cap_); c.scale.set(0.97, 0.95, 1.05); c.position.set(0, 0.255, -0.01); h.add(c); const br = box(0.24, 0.022, 0.18, cap_, 0, 0.262, 0.2, 0.01); br.rotation.x = 0.12; h.add(br);
  P.torso.add(box(0.2, 0.5, 0.02, Mt.white, 0, 0.36, 0.133, 0.01)); const ch = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 24), M({ color: 0xffc93c, metalness: 0.8, roughness: 0.25 })); ch.position.set(0, 0.52, 0.09); ch.rotation.x = -0.5; ch.scale.y = 1.35; P.torso.add(ch);
  P.face = (mouth, lid = 0.35, brow = 0) => { P.mask.position.y = -mouth * 0.022; P.mask.scale.set(1, 1 + mouth * 0.07, 1 + mouth * 0.06); P.lids.forEach(l => l.rotation.x = -0.75 + lid * 1.6); P.brows.forEach((b, i) => { b.position.y = 0.25 + brow * 0.02 + mouth * 0.006; b.rotation.z = (i ? -1 : 1) * 0.12; }); };
  shadowOn(P.g); return P;
}
export function granny() {
  const P = person({ skin: 0xe2b494, top: 0x9a5a9a, pants: 0x6a4a78, shoe: 0x5a3a2a, sleeve: true }), h = P.head; human(P, 0x2a3a5a, 0xdddddd); const sc = M({ color: 0xe8c23a });
  const s = new THREE.Mesh(new THREE.SphereGeometry(0.19, 24, 16, PI * 0.0, PI * 2, 0, PI * 0.95), sc); s.scale.set(1, 1.1, 1); s.position.set(0, 0.185, -0.055); h.add(s); h.add(box(0.12, 0.07, 0.06, sc, 0, 0.0, 0.1, 0.03));
  for (const k of [-1, 1]) { const g = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.007, 8, 20), Mt.dark); g.position.set(k * 0.057, 0.2, 0.16); h.add(g); }
  const sk = cyl(0.23, 0.36, 0.7, M({ color: 0x7a4a8a }), 0, -0.3, 0, 20); P.body.add(sk); P.torso.add(box(0.3, 0.42, 0.03, Mt.white, 0, 0.12, 0.13, 0.015));
  const bat = new THREE.Group(); bat.add(cyl(0.045, 0.022, 0.85, M({ color: 0xc99a5a, roughness: 0.4 }), 0, 0.36, 0)); bat.rotation.x = PI / 2; P.R.hand.add(bat); P.bat = bat; P.face = () => { P.lids.forEach(l => l.rotation.x = -0.5); P.brows.forEach((b, i) => b.rotation.z = (i ? 1 : -1) * 0.45); }; shadowOn(P.g); return P;
}
export function bike() {
  const g = new THREE.Group(), fr = M({ color: 0xffb02e, roughness: 0.35, metalness: 0.2 }), wheels = [];
  const tube = (a, b, r, m) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), c = cyl(r, r, A.distanceTo(B), m, 0, 0, 0, 8); c.position.copy(A).lerp(B, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); g.add(c); return c; };
  for (const z of [-0.48, 0.52]) { const w = new THREE.Group(); const t = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.034, 10, 32), Mt.tire); t.rotation.y = PI / 2; w.add(t); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.012, 6, 32), Mt.metal); rim.rotation.y = PI / 2; w.add(rim); for (let i = 0; i < 8; i++) { const s = cyl(0.004, 0.004, 0.51, Mt.metal, 0, 0, 0, 4); s.rotation.x = i * PI / 8; w.add(s); } w.position.set(0, 0.325, z); g.add(w); wheels.push(w); }
  const BB = [0, 0.32, 0.0], ST = [0, 0.68, -0.14], HT = [0, 0.74, 0.36], HB = [0, 0.6, 0.41];
  tube(BB, ST, 0.02, fr); tube(ST, HT, 0.02, fr); tube(BB, HB, 0.024, fr); tube(HT, HB, 0.026, fr); for (const s of [-0.05, 0.05]) { tube([s, 0.325, -0.48], [s * 0.4, 0.32, 0], 0.012, fr); tube([s, 0.325, -0.48], [s * 0.4, 0.66, -0.13], 0.012, fr); tube([s, 0.325, 0.52], [s, 0.62, 0.42], 0.014, Mt.metal); }
  tube(HT, [0, 0.97, 0.3], 0.014, Mt.metal); tube([-0.25, 1.02, 0.24], [0.25, 1.02, 0.24], 0.013, Mt.metal); tube([-0.12, 0.97, 0.3], [0.12, 0.97, 0.3], 0.013, Mt.metal); for (const s of [-1, 1]) { tube([s * 0.12, 0.97, 0.3], [s * 0.16, 1.02, 0.24], 0.012, Mt.metal); tube([s * 0.2, 1.02, 0.24], [s * 0.3, 1.02, 0.24], 0.02, Mt.dark); }
  g.add(box(0.13, 0.05, 0.25, Mt.dark, 0, 0.77, -0.17, 0.02)); tube(ST, [0, 0.76, -0.16], 0.012, Mt.metal);
  const cr = new THREE.Group(); cr.position.set(0, 0.32, 0); for (const s of [-1, 1]) { const a = box(0.018, 0.17, 0.025, Mt.metal, s * 0.07, -s * 0.08, 0, 0.005); cr.add(a); const p = box(0.09, 0.02, 0.08, Mt.dark, s * 0.13, -s * 0.16, 0, 0.005); cr.add(p); } const di = cyl(0.08, 0.08, 0.01, Mt.metal, 0.045, 0, 0, 20); di.rotation.z = PI / 2; cr.add(di); g.add(cr);
  const nt = cv(512, 384, (c) => { c.fillStyle = '#f4ecd2'; c.fillRect(0, 0, 512, 384); }); const note = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.15), new THREE.MeshStandardMaterial({ map: nt, side: THREE.DoubleSide, roughness: 0.9 })); note.position.set(0, 1.07, 0.262); note.rotation.x = -0.35; note.rotation.y = PI; note.rotation.set(-0.25, 0, -0.06); note.visible = false; g.add(note);
  shadowOn(g);
  return { g, wheels, cr, note, paint() { const c = nt.image.getContext('2d'); c.fillStyle = '#f4ecd2'; c.fillRect(0, 0, 512, 384); speck(c, 512, 384, 300, ['rgba(120,90,40,.12)'], 2, 9, 31); c.strokeStyle = 'rgba(80,110,170,.35)'; c.lineWidth = 2; for (let y = 60; y < 384; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke(); } c.fillStyle = '#b3131b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(256, 190); c.rotate(-0.06); c.font = FONT(100); c.fillText('ТЫ', 0, -65); c.font = FONT(80); c.fillText('СЛЕДУЮЩИЙ', 0, 45, 480); c.fillRect(-215, 100, 430, 9); c.restore(); nt.needsUpdate = true; },
    roll(d) { wheels.forEach(w => w.rotation.x = d / 0.32); cr.rotation.x = d / 0.75; } };
}
// put a person on the bike (both face +z of the bike group)
export function ride(P, B, x, z, dist, ry = 0, stand = 0) {
  B.g.position.set(x, 0, z); B.g.rotation.set(0, ry, 0); B.roll(dist); P.g.position.set(x, 0, z); P.g.rotation.set(0, ry, 0); const by = 0.9 + stand * 0.12 + Math.abs(Math.sin(dist / 0.75)) * stand * 0.05, bz = -0.16 + stand * 0.1; P.body.position.set(0, by, bz); P.torso.rotation.x = 0.36; P.torso.rotation.y = 0; P.head.rotation.x = -0.28;
  const a = B.cr.rotation.x; for (const [k, s] of [['L', 1], ['R', -1]]) { const py = 0.32 - s * 0.16 * Math.cos(a), pz = -s * 0.16 * Math.sin(a); P.leg(k, py + 0.07 - by, pz - bz - 0.03); P[k].ft.rotation.x = 0.15; const c = Math.cos(0.36), sn = Math.sin(0.36), sy = by + 0.54 * c, sz = bz + 0.54 * sn, dy = 1.03 - sy, dz = 0.2 - sz; const ly = dy * c + dz * sn, lz = -dy * sn + dz * c; P.arm(k, ly, lz, 0.02); }
}
export function cam(px, py, pz, tx, ty, tz, fov = 45, roll = 0) { camera.position.set(px, py, pz); camera.fov = fov; camera.updateProjectionMatrix(); camera.up.set(Math.sin(roll), Math.cos(roll), 0); camera.lookAt(tx, ty, tz); }
