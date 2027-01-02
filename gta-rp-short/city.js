// Shared by all episodes: renderer, city, cars, people, props, subtitles. Line times come from epN/lines.js.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const [W, H] = window.SIZE || [1080, 1920], cv = document.getElementById('c'), ctx = cv.getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, b) => clamp((t - a) / (b - a)), smooth = k => k * k * (3 - 2 * k), out3 = k => 1 - (1 - k) ** 3;
const back = k => { k = clamp(k); return 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; };
const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 13.3) * 43758.5453; return s - Math.floor(s); };
const L = LINES, at = (i, f) => lerp(L[i].a, L[i].b, f);

// time of a character position in a line; uses the exact sentence starts when the voice has them
const ct = (l, n) => { const s = l.text.replace(/\*/g, ''); if (!l.s) return lerp(l.a, l.b, Math.min(1, n / s.length)); const st = [0]; for (const m of s.matchAll(/[.!?:]+ /g)) st.push(m.index + m[0].length); if (st.length !== l.s.length) throw Error('sentences: ' + s + st.length + '/' + l.s.length); let k = 0; while (k < st.length - 1 && n >= st[k + 1]) k++; const a = l.a + l.s[k], b = k < st.length - 1 ? l.a + l.s[k + 1] : l.b, len = (st[k + 1] ?? s.length) - st[k]; return lerp(a, b, Math.min(1, (n - st[k]) / len)); };

// ---------- renderer ----------
const GL = document.createElement('canvas'); GL.width = W; GL.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: GL, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(46, W / H, 0.1, 900);
scene.fog = new THREE.Fog('#fff', 60, 420);
const hemi = new THREE.HemisphereLight('#fff', '#888', 1), sun = new THREE.DirectionalLight('#fff', 3);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 160 }); scene.add(hemi, sun, sun.target);
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.3, 0.5, 0.9); composer.addPass(bloom); composer.addPass(new OutputPass());

const sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, sd: { value: new THREE.Vector3() }, sk: { value: 1 } },
  vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 p;uniform vec3 top,mid,bot,sunC,sd;uniform float sk;void main(){vec3 d=normalize(p);float h=max(d.y,0.);
    vec3 c=mix(bot,mid,smoothstep(0.,.22,h));c=mix(c,top,smoothstep(.18,.75,h));float s=max(dot(d,normalize(sd)),0.);
    c+=sunC*sk*(pow(s,8.)*.25+pow(s,60.)*.5+smoothstep(.9975,.9985,s)*2.);gl_FragColor=vec4(c,1.);}` }));
scene.add(sky);

const MOODS = {
  day: { top: '#2f7fe0', mid: '#79b8f2', bot: '#d5ecfa', sun: '#fff0d0', sk: .6, I: 3.3, dir: [-.55, .85, .5], hs: '#cfe6ff', hg: '#8a8078', hi: 2.3, fog: '#c4def0', near: 60, far: 420, win: 0, ex: 1.3, bl: .15 },
  dull: { top: '#8d9499', mid: '#9ea4a7', bot: '#b0b3b3', sun: '#dcdcdc', sk: 0, I: .5, dir: [-.3, .9, .3], hs: '#b5babd', hg: '#77756f', hi: 2.0, fog: '#a9adae', near: 25, far: 190, win: 0, ex: .8, bl: 0 },
  sunset: { top: '#2a1f66', mid: '#d9508c', bot: '#ffa04d', sun: '#ffb766', sk: 1.1, I: 3.6, dir: [-.28, .2, -1], hs: '#c48ae0', hg: '#b05a50', hi: 2.3, fog: '#e87a72', near: 50, far: 400, win: .65, ex: 1.0, bl: .24 },
};
const winMats = [], lampMats = [];
let MD = MOODS.day;
function mood(n) {
  const m = MD = MOODS[n], u = sky.material.uniforms; u.top.value.set(m.top); u.mid.value.set(m.mid); u.bot.value.set(m.bot); u.sunC.value.set(m.sun); u.sk.value = m.sk; u.sd.value.set(...m.dir);
  sun.color.set(m.sun); sun.intensity = m.I; hemi.color.set(m.hs); hemi.groundColor.set(m.hg); hemi.intensity = m.hi;
  scene.fog.color.set(m.fog); scene.fog.near = m.near; scene.fog.far = m.far; renderer.toneMappingExposure = m.ex; bloom.strength = m.bl;
  winMats.forEach(w => w.emissiveIntensity = m.win); lampMats.forEach(l => l.emissiveIntensity = m.win * 1.6);
}
function focus(x, z) { const d = new THREE.Vector3(...MD.dir).normalize(); if (MD === MOODS.sunset) d.y = .38; d.normalize(); sun.target.position.set(x, 0, z); sun.position.set(x, 0, z).addScaledVector(d, 70); }
export const ST = { shake: 0 }; // camera shake, set by the scenes
function cam(px, py, pz, tx, ty, tz, fov, t, roll = 0) {
  const s = ST.shake, n = k => (rnd(Math.floor(t * 30), k) - .5) * s;
  camera.position.set(px + n(1), py + n(2), pz + n(3) * .4); camera.up.set(Math.sin(roll), Math.cos(roll), 0); camera.lookAt(tx, ty, tz); camera.fov = fov; camera.updateProjectionMatrix(); sky.position.copy(camera.position);
}

// ---------- helpers ----------
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c, rep) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .75, metalness: 0, ...o });
function mesh(geo, m, x = 0, y = 0, z = 0, p = scene, cast = true) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o; }
const box = (w, h, d, m, x, y, z, p, cast) => mesh(new THREE.BoxGeometry(w, h, d), typeof m === 'string' ? mat(m) : m, x, y, z, p, cast);
const cyl = (r1, r2, h, m, x, y, z, p, seg = 16) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg), typeof m === 'string' ? mat(m) : m, x, y, z, p);
const G = (p = scene) => { const g = new THREE.Group(); p.add(g); return g; };

// ---------- city: a straight avenue along z ----------
const Z0 = 60, Z1 = -560;
{
  const c = mk(512, 512), g = c.getContext('2d'); g.fillStyle = '#5b606b'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { const v = 75 + rnd(i, 1) * 45; g.fillStyle = `rgba(${v},${v + 2},${v + 8},.35)`; g.fillRect(rnd(i, 2) * 512, rnd(i, 3) * 512, 2, 2); }
  g.fillStyle = '#e9e4d4'; g.fillRect(10, 0, 8, 512); g.fillRect(494, 0, 8, 512); g.fillRect(130, 0, 7, 256); g.fillRect(375, 0, 7, 256);
  g.fillStyle = '#f2b32c'; g.fillRect(246, 0, 6, 512); g.fillRect(260, 0, 6, 512);
  const t = tex(c, 1); t.repeat.set(1, (Z0 - Z1) / 12);
  const road = mesh(new THREE.PlaneGeometry(13, Z0 - Z1), mat('#fff', { map: t, roughness: .55 }), 0, 0, (Z0 + Z1) / 2, scene, false); road.rotation.x = -Math.PI / 2;
  const s = mk(256, 256), q = s.getContext('2d'); q.fillStyle = '#b9b2a6'; q.fillRect(0, 0, 256, 256); q.strokeStyle = '#968f84'; q.lineWidth = 4; q.strokeRect(0, 0, 128, 128); q.strokeRect(128, 0, 128, 128); q.strokeRect(0, 128, 128, 128); q.strokeRect(128, 128, 128, 128);
  for (const sd of [-1, 1]) { const st = tex(s, 1); st.repeat.set(3, (Z0 - Z1) / 4); box(5.5, .22, Z0 - Z1, mat('#fff', { map: st }), sd * 9.25, .08, (Z0 + Z1) / 2, scene, false); box(.25, .26, Z0 - Z1, '#d8d2c6', sd * 6.55, .09, (Z0 + Z1) / 2, scene, false); }
  const gr = mesh(new THREE.PlaneGeometry(900, 1000), mat('#8d8a78'), 0, -.05, -250, scene, false); gr.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 9; i++) mesh(new THREE.PlaneGeometry(.8, 4), mat('#f4f1e6', { roughness: .6 }), -5.4 + i * 1.35, .012, 0, scene, false).rotation.x = -Math.PI / 2;
}
const facades = [['#f0d9b5', '#8fb6cf'], ['#e8a48c', '#6f9cba'], ['#d8dfe4', '#5b8fb5'], ['#c9dfcf', '#6d9db0'], ['#f4c9a8', '#7fa8c4'], ['#a9b7d6', '#4f7fae']].map(([wall, glass], k) => {
  const c = mk(256, 256), e = mk(256, 256), g = c.getContext('2d'), q = e.getContext('2d'); g.fillStyle = wall; g.fillRect(0, 0, 256, 256); q.fillStyle = '#000'; q.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) { g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(0, y * 64 + 58, 256, 6); for (let x = 0; x < 4; x++) {
    const X = x * 64 + (k % 2 ? 8 : 14), w = k % 2 ? 48 : 36; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(X - 3, y * 64 + 9, w + 6, 44); g.fillStyle = glass; g.fillRect(X, y * 64 + 12, w, 38);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(X, y * 64 + 40); g.lineTo(X + w * .6, y * 64 + 12); g.lineTo(X + w * .85, y * 64 + 12); g.lineTo(X, y * 64 + 50); g.fill();
    if (rnd(k, x, y) > .52) { q.fillStyle = ['#ffcf7a', '#ffb45c', '#ffe3a8'][(x + y) % 3]; q.fillRect(X, y * 64 + 12, w, 38); } } }
  const m = mat('#fff', { map: tex(c, 1), emissiveMap: tex(e, 1), emissive: '#fff', emissiveIntensity: 0, roughness: .8 }); winMats.push(m); return m;
});
function sized(w, h, d) { const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, n = g.attributes.normal; for (let i = 0; i < u.count; i++) { const side = Math.abs(n.getX(i)) > .5, top = Math.abs(n.getY(i)) > .5; u.setXY(i, top ? 0.01 : u.getX(i) * Math.round((side ? d : w) / 3) / 4, top ? .01 : u.getY(i) * Math.round(h / 3.2) / 4); } return g; }
const SHOPS = ['КАФЕ', '24/7', 'BARBER', 'АВТО', 'ПИЦЦА', 'BANK', 'ЦВЕТЫ', 'GYM'], AW = ['#e6483d', '#2f9e78', '#3569c9', '#e8a321', '#8d4fc2'];
await Promise.all(['800 60px Rubik', '900 60px Rubik'].map(f => document.fonts.load(f, 'ЯZ0')));
for (const sd of [-1, 1]) {
  let z = 40, i = 0;
  while (z > Z1 + 20) {
    i++; const w = 11 + rnd(i, sd) * 8, h = 9 + Math.round(rnd(i, sd, 2) * 8) * 3.2 + (rnd(i, sd, 3) > .8 ? 24 : 0), gap = rnd(i, sd, 5) > .75 ? 6 : .3;
    const X = sd * (12 + 6), m = facades[Math.floor(rnd(i, sd, 6) * 6)];
    mesh(sized(12, h, w), m, X, h / 2, z - w / 2);
    box(12.5, .5, w + .3, '#efe8da', X, h + .1, z - w / 2, scene, false); if (rnd(i, 7) > .4) box(3, 2, 3, '#9aa0a6', X + 1, h + 1, z - w / 2, scene, false);
    // shop front, awning and sign on the ground floor
    const ac = AW[Math.floor(rnd(i, sd, 8) * 5)], fx = sd * 11.9;
    box(.3, 2.6, w * .8, mat('#29323c', { roughness: .15, metalness: .4 }), fx, 1.5, z - w / 2, scene, false);
    const aw = box(1.6, .12, w * .84, ac, sd * 11.2, 3.1, z - w / 2); aw.rotation.z = sd * .3;
    const c = mk(512, 96), g = c.getContext('2d'); g.fillStyle = '#1c2230'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#fff'; g.font = '900 68px Rubik'; g.textAlign = 'center'; g.fillText(SHOPS[Math.floor(rnd(i, sd, 9) * 8)], 256, 72);
    const sm = mat('#fff', { map: tex(c), emissiveMap: tex(c), emissive: '#fff', emissiveIntensity: 0 }); winMats.push(sm);
    const sg = mesh(new THREE.PlaneGeometry(5.4, 1), sm, sd * 11.75, 4.1, z - w / 2, scene, false); sg.rotation.y = -sd * Math.PI / 2;
    z -= w + gap;
  }
  const trunk = mat('#8a6a48'), leaf = mat('#3f9a45', { side: THREE.DoubleSide }), pole = mat('#3a4049'), bulb = mat('#fff3d6', { emissive: '#ffc56b', emissiveIntensity: 0 }); lampMats.push(bulb);
  for (let k = 0; k < 24; k++) {
    const pz = 30 - k * 24 + (sd > 0 ? 6 : 0), g = G(); g.position.set(sd * 7.7, .15, pz);
    for (let j = 0; j < 5; j++) cyl(.15 - j * .012, .2 - j * .012, 1.35, trunk, Math.sin(j * .5) * .12, .65 + j * 1.25, 0, g, 8);
    for (let j = 0; j < 9; j++) { const l = G(g); l.position.y = 6.6; l.rotation.y = j / 9 * 6.283 + k; const a = box(.6, .05, 1.7, leaf, 0, .2, .8, l); a.rotation.x = -.15; const b = box(.5, .05, 1.5, leaf, 0, .02, 2.1, l); b.rotation.x = .55; }
    const lz = pz - 12, lp = G(); lp.position.set(sd * 7.1, .15, lz); cyl(.07, .11, 6, pole, 0, 3, 0, lp, 8); box(1.8, .1, .14, pole, -sd * .8, 6, 0, lp); box(.7, .1, .3, bulb, -sd * 1.5, 5.92, 0, lp, false);
  }
}
// parked cars and passers-by come later (they need the models)

// ---------- cars: extruded side profile with bevels, front looks to +z ----------
function profile(pts, w, m, p, bevel = .08) {
  const s = new THREE.Shape(); pts.forEach(([z, y], i) => i ? s.lineTo(z, y) : s.moveTo(z, y));
  const g = new THREE.ExtrudeGeometry(s, { depth: w - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3 }); g.translate(0, 0, -w / 2 + bevel); g.rotateY(-Math.PI / 2);
  return mesh(g, m, 0, 0, 0, p);
}
function car(color, kind = 'sedan') {
  const g = G(), body = G(g), paint = mat(color, { roughness: .28, metalness: .25 }), dark = mat('#15181d', { roughness: .5 }), glass = mat('#16222e', { roughness: .08, metalness: .6 }), chrome = mat('#cfd5da', { roughness: .25, metalness: .8 });
  if (kind === 'cabrio') {
    profile([[-2.25, .35], [-2.3, .85], [-1.5, 1.0], [-1.25, .62], [.5, .62], [.72, .98], [2.0, .78], [2.28, .55], [2.25, .35]], 1.95, paint, body);
    for (const s of [-1, 1]) { const d = profile([[-1.5, .5], [-1.5, .98], [.72, .96], [.72, .5]], .12, paint, body, .03); d.position.x = s * .9; const p = box(.06, .62, .06, dark, s * .84, 1.22, .62, body); p.rotation.x = -.5; box(.18, .13, .22, paint, s * 1.12, 1.1, .5, body);
      const seat = G(body); seat.position.set(s * .42, .62, -.62); box(.6, .16, .6, '#7a2230', 0, .08, .1, seat); const b = box(.6, .7, .16, '#7a2230', 0, .4, -.25, seat); b.rotation.x = -.18; }
    box(1.74, .06, .06, dark, 0, 1.49, .47, body); box(1.6, .2, .3, dark, 0, .92, .5, body);
    const wh = mesh(new THREE.TorusGeometry(.18, .03, 8, 20), dark, .42, 1.0, .25, body); wh.rotation.x = -.4;
    for (const s of [-.28, .28]) box(.22, .03, 1.2, '#ffffff', s, .968, 1.36, body, false).rotation.x = .155;
    box(1.8, .06, .35, paint, 0, 1.3, -2.15, body); for (const s of [-.7, .7]) box(.07, .35, .2, dark, s, 1.12, -2.1, body);
  } else {
    profile([[-2.25, .35], [-2.3, .9], [-1.6, 1.0], [.9, 1.0], [2.05, .85], [2.28, .6], [2.25, .35]], 1.95, paint, body);
    profile([[-1.65, .98], [-1.1, 1.5], [.15, 1.5], [.95, .98]], 1.66, glass, body, .06); box(1.5, .06, 1.25, kind === 'police' ? '#f4f6f8' : paint, 0, 1.57, -.48, body);
  }
  const hl = mat('#fff', { emissive: '#fff3cf', emissiveIntensity: .75 }), tl = mat('#c22', { emissive: '#ff2a1a', emissiveIntensity: 1.2 });
  for (const s of [-1, 1]) { box(.42, .15, .08, hl, s * .68, .66, 2.32, body, false); box(.45, .13, .06, tl, s * .66, .8, -2.36, body, false); }
  box(1.0, .16, .06, dark, 0, .5, 2.33, body, false); box(1.9, .12, .2, dark, 0, .33, 2.25, body, false); box(.6, .16, .03, '#f1f1ea', 0, .55, -2.38, body, false);
  const lights = [];
  if (kind === 'police') {
    for (const s of [-1, 1]) box(.03, .42, 1.9, '#f4f6f8', s * .99, .72, -.35, body, false);
    box(1.94, .02, 1.1, '#f4f6f8', 0, 1.01, 1.4, body, false).rotation.x = .12; box(1.2, .08, .3, dark, 0, 1.63, -.45, body);
    for (const [s, c] of [[-1, '#ff2436'], [1, '#2a5bff']]) { const m = mat(c, { emissive: c, emissiveIntensity: 1 }); box(.55, .17, .28, m, s * .32, 1.73, -.45, body, false); lights.push(m); }
    const pl = [new THREE.PointLight('#ff2436', 0, 14), new THREE.PointLight('#2a5bff', 0, 14)]; pl.forEach((l, i) => { l.position.set(i ? .8 : -.8, 2.1, 0); g.add(l); lights.push(l); });
    const c = mk(256, 64), q = c.getContext('2d'); q.fillStyle = '#f4f6f8'; q.fillRect(0, 0, 256, 64); q.fillStyle = '#1b2f66'; q.font = '900 44px Rubik'; q.textAlign = 'center'; q.fillText('ПОЛИЦИЯ', 128, 48);
    for (const s of [-1, 1]) { const m = mesh(new THREE.PlaneGeometry(1.5, .36), mat('#fff', { map: tex(c) }), s * 1.012, .74, -.35, body, false); m.rotation.y = s * Math.PI / 2; }
  }
  const wheels = []; for (const s of [-1, 1]) for (const z of [-1.4, 1.42]) { const w = G(g); w.position.set(s * .9, .38, z); const ty = cyl(.38, .38, .28, dark, 0, 0, 0, w, 24); ty.rotation.z = Math.PI / 2; const r = cyl(.23, .23, .3, chrome, 0, 0, 0, w, 5); r.rotation.z = Math.PI / 2; wheels.push(w); }
  return { g, body, wheels, lights };
}
function drive(c, x, z, ry, dist, t, o = {}) { c.g.visible = true; c.g.position.set(x, 0, z); c.g.rotation.set(0, ry, 0); c.wheels.forEach(w => w.rotation.x = dist / .38); c.body.rotation.set((o.pitch || 0) + Math.sin(t * 23) * .004, 0, o.roll || 0); c.body.position.y = Math.sin(t * 31) * .008 + (o.y || 0); }
function flash(c, t, k = 1) { const a = Math.sin(t * 22) > 0, b = Math.floor(t * 14) % 2; c.lights[0].emissiveIntensity = a && b ? 9 * k : .3; c.lights[1].emissiveIntensity = !a && b ? 9 * k : .3; c.lights[2].intensity = a && b ? 60 * k : 0; c.lights[3].intensity = !a && b ? 60 * k : 0; }

// ---------- people ----------
const faces = new Map();
function face(skin, expr, blink, glasses) {
  const key = skin + expr + blink + glasses; if (faces.has(key)) return faces.get(key);
  const open = expr.endsWith('~'); if (open) expr = expr.slice(0, -1);
  const c = mk(256, 256), g = c.getContext('2d'); g.fillStyle = skin; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,90,70,.18)'; g.beginPath(); g.arc(45, 165, 24, 0, 7); g.arc(211, 165, 24, 0, 7); g.fill();
  const wide = expr === 'scared', eye = x => {
    if (glasses) return; if (blink || expr === 'happy') { g.strokeStyle = '#2b1a12'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); blink ? (g.moveTo(x - 22, 118), g.lineTo(x + 22, 118)) : g.arc(x, 128, 22, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); return; }
    if (expr === 'dizzy') { g.strokeStyle = '#2b1a12'; g.lineWidth = 11; g.beginPath(); g.moveTo(x - 18, 100); g.lineTo(x + 18, 136); g.moveTo(x + 18, 100); g.lineTo(x - 18, 136); g.stroke(); return; }
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 116, wide ? 31 : 25, wide ? 36 : 27, 0, 0, 7); g.fill(); g.fillStyle = '#23180f'; g.beginPath(); g.arc(x, 118, wide ? 10 : 15, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 5, 112, 5, 0, 7); g.fill(); };
  eye(76); eye(180); g.strokeStyle = '#3a2314'; g.lineWidth = 13; g.lineCap = 'round'; const bi = wide || expr === 'sad' ? -14 : expr === 'angry' ? 16 : 0, by = wide ? 58 : 74;
  if (!glasses) { g.beginPath(); g.moveTo(48, by - bi * .6); g.lineTo(100, by + bi); g.moveTo(156, by + bi); g.lineTo(208, by - bi * .6); g.stroke(); }
  if (glasses) { g.fillStyle = '#111318'; g.beginPath(); g.roundRect(28, 82, 92, 62, 20); g.roundRect(136, 82, 92, 62, 20); g.fill(); g.fillRect(110, 92, 36, 12); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(44, 130); g.lineTo(74, 90); g.lineTo(90, 90); g.lineTo(58, 134); g.moveTo(152, 130); g.lineTo(182, 90); g.lineTo(198, 90); g.lineTo(166, 134); g.fill(); }
  g.fillStyle = '#5b1d1b'; g.strokeStyle = '#5b2a1f'; g.lineWidth = 10; g.beginPath();
  if (open) { g.ellipse(128, 200, 34, 25, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(106, 178, 44, 9); }
  else if (wide) { g.ellipse(128, 200, 30, 34, 0, 0, 7); g.fill(); g.fillStyle = '#e8736d'; g.beginPath(); g.ellipse(128, 220, 18, 11, 0, 0, 7); g.fill(); }
  else if (expr === 'happy' || expr === 'grin') { g.moveTo(80, 176); g.quadraticCurveTo(128, 250, 176, 176); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(92, 177, 72, 13); }
  else if (expr === 'sad' || expr === 'dizzy') { g.arc(128, 222, 28, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); } else { g.moveTo(100, 196); g.quadraticCurveTo(128, 208, 158, 194); g.stroke(); }
  const t = tex(c); faces.set(key, t); return t;
}
function human(o) {
  const g = G(), root = G(g), sk = mat(o.skin), hair = mat(o.hair), sh = mat(o.shirt), pa = mat(o.pants), hips = G(root); hips.position.y = .78;
  box(.56, .66, .34, sh, 0, .33, 0, hips); box(.58, .1, .36, '#2b2018', 0, .03, 0, hips);
  if (o.jacket) for (const s of [-1, 1]) box(.17, .67, .04, o.jacket, s * .205, .33, .18, hips); if (o.badge) box(.1, .12, .03, mat('#ffd34d', { emissive: '#a87800', emissiveIntensity: .4 }), .15, .48, .18, hips); if (o.tie) box(.09, .42, .03, o.tie, 0, .4, .18, hips);
  const head = G(hips); head.position.y = .7; const fm = mat('#fff', { map: face(o.skin, 'normal', false, o.glasses) }), hm = new THREE.Mesh(new THREE.BoxGeometry(.58, .56, .54), [sk, sk, sk, sk, fm, sk]); hm.position.y = .28; hm.castShadow = true; head.add(hm);
  if (o.hat) { box(.62, .2, .58, o.hat, 0, .56, 0, head); box(.6, .05, .3, o.hat, 0, .48, .38, head); box(.61, .16, .3, hair, 0, .36, -.14, head); } else { box(.62, .17, .59, hair, 0, .56, -.01, head); box(.62, .38, .16, hair, 0, .36, -.22, head); box(.4, .1, .1, hair, -.08, .52, .27, head); }
  for (const s of [-1, 1]) box(.06, .13, .13, sk, s * .31, .25, .02, head);
  const arm = s => { const a = G(hips); a.position.set(s * .38, .6, 0); box(.19, .3, .22, sh, 0, -.1, 0, a); const e = G(a); e.position.y = -.27; box(.16, .3, .18, sk, 0, -.12, 0, e); box(.18, .14, .2, sk, 0, -.3, 0, e); return [a, e]; };
  const leg = s => { const l = G(root); l.position.set(s * .15, .8, 0); box(.24, .42, .27, pa, 0, -.2, 0, l); const k = G(l); k.position.y = -.4; box(.22, .36, .25, pa, 0, -.16, 0, k); box(.24, .13, .38, o.shoes || '#f2f2f2', 0, -.33, .06, k); return [l, k]; };
  const [aR, eR] = arm(-1), [aL, eL] = arm(1), [lR, kR] = leg(-1), [lL, kL] = leg(1);
  return { o, g, root, hips, head, fm, aR, eR, aL, eL, lR, kR, lL, kL };
}
function pose(p, t, P = {}) {
  p.g.visible = true; p.root.position.y = P.pivot ? -.95 : 0; p.g.position.set(P.x || 0, P.y || 0, P.z || 0); p.g.rotation.set(P.rx || 0, P.ry || 0, P.rz || 0, 'YXZ'); const br = Math.sin(t * 3) * .02;
  p.fm.map = face(p.o.skin, P.face || 'normal', (t * .37 + p.o.skin.length * .1) % 1 < .045, p.o.glasses);
  p.head.rotation.set(P.hx || 0, P.hy || 0, P.hz || 0); p.hips.rotation.set(P.bx || 0, P.by || 0, P.bz || 0); p.hips.scale.y = 1 + br * .5;
  const A = (a, e, v, s) => { v = v || [0, .06, -.15]; a.rotation.set(v[0], 0, s * v[1]); e.rotation.x = v[2] || 0; }; A(p.aR, p.eR, P.aR, -1); A(p.aL, p.eL, P.aL, 1);
  const Q = (l, k, v) => { v = v || [0, 0]; l.rotation.x = v[0]; k.rotation.x = v[1] || 0; }; Q(p.lR, p.kR, P.lR); Q(p.lL, p.kL, P.lL);
}
const SIT = { lR: [-1.45, 1.2], lL: [-1.45, 1.2] };
const petr = human({ skin: '#f1bd94', hair: '#6b4226', shirt: '#ff8a1e', pants: '#2f56a8' });
const racer = human({ skin: '#d9996c', hair: '#1d1714', shirt: '#f4f4f4', jacket: '#d81f4a', pants: '#22252d', hat: '#d81f4a', glasses: true });
const cop = human({ skin: '#e8b48e', hair: '#3b2a1c', shirt: '#24407e', pants: '#17233f', hat: '#17233f', badge: true, tie: '#101828', shoes: '#111' });
const muscle = car('#e8203f', 'cabrio'), cops = [car('#17191f', 'police'), car('#17191f', 'police')], dream = car('#ffc21a', 'sedan'); dream.g.scale.setScalar(.2);
const HIDE = [petr, racer, cop, muscle, ...cops, dream];
const cols = ['#4d86c6', '#e9e6df', '#3f8f63', '#8b8f97', '#c96f3a']; for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, z = -14 - i * 24 - rnd(i, 3) * 6; const c = car(cols[i % 5]); c.g.position.set(s * 5.55, 0, z); c.g.rotation.y = s > 0 ? Math.PI : 0; }
for (let i = 0; i < 26; i++) { const p = human({ skin: ['#f1bd94', '#b97a50', '#7d4f33'][i % 3], hair: ['#2a1b12', '#c08a3e', '#5c3a22'][i % 3], shirt: AW[i % 5], pants: ['#39404d', '#6b5a45'][i % 2] }); const s = i % 2 ? 1 : -1; pose(p, i, { x: s * (8.8 + rnd(i) * 1.6), y: .19, z: 14 - i * 9, ry: i % 3 * 2 - 1, lR: [.4, .2], lL: [-.4, .2], aR: [-.4, .06, -.3], aL: [.4, .06, -.3] }); }

// ---------- props that get knocked over ----------
const suitcase = G(); box(.75, .5, .26, '#8a5a34', 0, .25, 0, suitcase); box(.77, .06, .28, '#5b3a20', 0, .38, 0, suitcase); box(.24, .08, .06, '#33241a', 0, .54, 0, suitcase); HIDE.push({ g: suitcase });
const trash = G(); cyl(.36, .3, .9, '#2f7d4f', 0, .45, 0, trash); cyl(.4, .4, .12, '#25613e', 0, .95, 0, trash);
const tlight = G(); cyl(.08, .1, 3.2, '#3a4049', 0, 1.6, 0, tlight); box(.42, 1.1, .3, '#20242b', 0, 3.4, 0, tlight); ['#ff3b30', '#ffcc33', '#35d45a'].forEach((c, i) => { const m = mesh(new THREE.SphereGeometry(.13, 14, 10), mat(c, { emissive: c, emissiveIntensity: i ? .5 : 2 }), 0, 3.75 - i * .34, .14, tlight); });
const stand = G(); box(1.7, .9, .9, '#f2f0ea', 0, .75, 0, stand); box(1.72, .22, .92, '#e6312f', 0, 1.0, 0, stand); for (const s of [-.6, .6]) cyl(.22, .22, .1, '#222', s, .22, .48, stand).rotation.x = Math.PI / 2; cyl(.03, .03, 1.7, '#ccc', 0, 1.9, 0, stand, 8);
for (let i = 0; i < 8; i++) { const m = mesh(new THREE.ConeGeometry(1.25, .55, 4, 1, false, i * Math.PI / 4, Math.PI / 4), mat(i % 2 ? '#fff' : '#e6312f', { side: THREE.DoubleSide }), 0, 2.85, 0, stand); }
const dog = () => { const g = G(), b = m => m; const bun = mesh(new THREE.CapsuleGeometry(.1, .34, 4, 10), mat('#e0a65a'), 0, 0, 0, g); bun.rotation.z = Math.PI / 2; const s = mesh(new THREE.CapsuleGeometry(.055, .46, 4, 10), mat('#b8402a'), 0, .08, 0, g); s.rotation.z = Math.PI / 2; box(.4, .02, .03, '#ffd21f', 0, .14, 0, g); return g; };
const dogs = [...Array(12)].map(dog), junk = [...Array(16)].map((_, i) => { const g = G(); box(.16, .12, .14, ['#f4f4f0', '#ffcf3a', '#58a6e8', '#8fce5a'][i % 4], 0, 0, 0, g); return g; });
const bits = [...Array(60)].map((_, i) => { const g = G(); mesh(new THREE.BoxGeometry(.09, .09, .09), mat('#ffd76a', { emissive: '#ff9a2e', emissiveIntensity: 1.5 }), 0, 0, 0, g, false); return g; });
const smoke = [...Array(26)].map(() => { const g = G(); mesh(new THREE.IcosahedronGeometry(.5, 1), new THREE.MeshLambertMaterial({ color: '#fff', transparent: true, opacity: .4, depthWrite: false }), 0, 0, 0, g, false).receiveShadow = false; return g; });
[trash, tlight, stand, ...dogs, ...junk, ...bits, ...smoke].forEach(g => HIDE.push({ g }));
function toss(g, t, x, y, z, vx, vy, vz, spin, floor = .1) { g.visible = true; const Y = y + vy * t - 7 * t * t; g.position.set(x + vx * t, Math.max(floor, Y), z + vz * t); g.rotation.set(spin * t * 1.1, spin * t * .6, spin * t * .8); }
function burst(list, t, t0, x, y, z, sp, seed, vz = 0, life = 1.3) { const d = t - t0; if (d < 0 || d > life) return; list.forEach((g, i) => { const a = rnd(i, seed) * 6.283, s = sp * (.4 + rnd(i, seed, 2)); toss(g, d, x, y, z, Math.cos(a) * s, 2 + rnd(i, seed, 3) * sp * 1.1, Math.sin(a) * s * .7 + vz, 6 + rnd(i, seed, 4) * 8, .06); g.scale.setScalar(1 - prog(d, life * .7, life) * .95); }); }
function puff(t, x, z, dz, k = 1) { smoke.forEach((g, i) => { const n = i / smoke.length, ph = (t * 1.6 + n) % 1; g.visible = true; g.position.set(x + (i % 2 ? .85 : -.85) + (rnd(i) - .5) * ph, .25 + ph * 1.1, z + dz * (1.6 + ph * 4)); g.scale.setScalar((.2 + ph * .9) * k); g.children[0].material.opacity = .3 * (1 - ph); }); }

// ---------- 2D layer ----------
const F = (s, w = 900) => ctx.font = `${w} ${s}px Rubik`;
function rr(x, y, w, h, r, fill, stroke, lw = 6) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
function txt(s, x, y, size, col = '#fff', o = 10, al = 'center', w = 900) { F(size, w); ctx.textAlign = al; ctx.textBaseline = 'alphabetic'; if (o) { ctx.lineJoin = 'round'; ctx.strokeStyle = '#11131c'; ctx.lineWidth = o * 2; ctx.strokeText(s, x, y); } ctx.fillStyle = col; ctx.fillText(s, x, y); }
const pop = (x, y, k, fn, rot = 0) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(back(k), back(k)); ctx.rotate(rot); fn(); ctx.restore(); };
function wipeLine(x, k) { if (k <= .001 || k >= .999) return; ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 40; ctx.fillRect(x - 5, 0, 10, H); ctx.shadowBlur = 0; }
const HOT = /штраф|моргнул|уставу|правила|гонщик|уезжает|наручники|адвокат|графика|сбили|Пётр|ноль|машина|стоп|бота|каталог|настройки|ПК|больницы|мусорку|светофор|хот-догами|Тормозов|редукс|боте|профиле|полиция|модов|Закат|Неон|Лето|Один|Два|бежать|остаться|один|два|комменты|ты/i;
const CHUNKS = L.map(l => { const words = l.text.split(' '), out = []; let cur = []; const len = () => cur.join(' ').length; for (const w of words) { if (cur.length && (len() + w.length > 19 || /[.!?:]$/.test(cur[cur.length - 1]))) { out.push(cur); cur = []; } cur.push(w); } out.push(cur); const tot = l.text.length; let n = 0; return out.map(c => { const r = { w: c.map(w => { const q = { w, a: l.s ? ct(l, n) : lerp(l.a, l.b, n / tot) }; n += w.length + 1; return q; }) }; r.a = r.w[0].a; r.b = l.s ? ct(l, n) : lerp(l.a, l.b, Math.min(1, n / tot)); return r; }); });
function subs(t) {
  let c; CHUNKS.forEach((q, i) => q.forEach((r, j) => { const end = j < q.length - 1 ? r.b : r.b + .25; if (t >= r.a - .03 && t < end) c = r; })); if (!c) return;
  const y = 1440; let z = 74; F(z); const s = c.w.map(q => q.w).join(' '); while (ctx.measureText(s).width > 900) F(--z); const sp = ctx.measureText(' ').width, tw = ctx.measureText(s).width; let x = W / 2 - tw / 2; const k = back(prog(t, c.a - .03, c.a + .12));
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(.85 + .15 * k, .85 + .15 * k); ctx.translate(-W / 2, -y);
  for (const q of c.w) { F(z); const w = ctx.measureText(q.w).width; txt(q.w, x, y, z, t >= q.a - .03 ? (HOT.test(q.w) ? '#ffd23c' : '#fff') : 'rgba(255,255,255,.62)', 11, 'left'); x += w + sp; } ctx.restore();
}

export { THREE, AW, CHUNKS, F, G, GL, H, HIDE, HOT, L, MOODS, SHOPS, SIT, W, Z0, Z1, at, back, bits, bloom, box, burst, cam, camera, car, clamp, cols, composer, cop, cops, ct, ctx, cv, cyl, dog, dogs, dream, drive, facades, face, faces, flash, focus, hemi, human, junk, lampMats, lerp, mat, mesh, mk, mood, muscle, out3, petr, pop, pose, profile, prog, puff, racer, renderer, rnd, rr, scene, sized, sky, smoke, smooth, stand, subs, suitcase, sun, tex, tlight, toss, trash, txt, winMats, wipeLine };
