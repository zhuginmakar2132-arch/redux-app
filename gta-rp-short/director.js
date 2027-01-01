// Shared by episodes 2 and later: cast, rooms, moods, camera moves, dialogue, overlays.
// An episode gives play() a list of shots [line, fraction, draw(t, d, k)], overlays, money events and sound cues.
export * from './city.js';
import { THREE, ST, GL, H, HIDE, L, MOODS, W, F, G, at, back, bits, box, burst, cam, car, clamp, composer, cop, cops, ct, ctx, cyl, drive, flash, focus, hemi, human, lerp, mat, mesh, mk, mood, muscle, out3, petr, pop, pose, prog, puff, racer, rnd, rr, scene, smooth, suitcase, tex, toss, txt, wipeLine } from './city.js';

// ---------- cast ----------
const H2 = o => { const h = human(o); HIDE.push(h); return h; };
export const lawyer = H2({ skin: '#eec09a', hair: '#c9c4bb', shirt: '#ffffff', jacket: '#3d4a63', pants: '#2c3547', tie: '#e8b321', shoes: '#15171c' });
export const judge = H2({ skin: '#dfa680', hair: '#f1efe8', shirt: '#1d1b22', pants: '#1d1b22', tie: '#ffffff', shoes: '#111' });
export const friend = H2({ skin: '#f3c9a5', hair: '#d98a2b', shirt: '#8d4fc2', pants: '#3a3f4b', hat: '#35d45a' });
export const admin = H2({ skin: '#f1c7a0', hair: '#fff1c4', shirt: '#ffffff', jacket: '#ffc928', pants: '#f4f4f4', tie: '#ff3d5a', shoes: '#ffc928' });
export const boss = H2({ skin: '#c98d62', hair: '#17130f', shirt: '#15161b', jacket: '#2a2c35', pants: '#121318', tie: '#d81f3a', hat: '#101116', glasses: true, shoes: '#0b0b0d' });
export const vika = H2({ skin: '#f6cba6', hair: '#d8432f', shirt: '#1fb5a8', pants: '#2d3550', shoes: '#ffffff' }); box(.64, .62, .16, '#d8432f', 0, .14, -.27, vika.head); for (const s of [-1, 1]) box(.07, .5, .3, '#d8432f', s * .33, .22, -.12, vika.head);
export const foes = [...Array(21)].map((_, i) => H2({ skin: ['#f1bd94', '#b97a50', '#7d4f33'][i % 3], hair: ['#2a1b12', '#c08a3e', '#5c3a22'][i % 3], shirt: '#7a2bbd', pants: ['#2b2140', '#39404d'][i % 2], ...(i % 4 === 1 ? { hat: '#4a1880' } : {}), ...(i % 5 === 2 ? { glasses: true } : {}) }));
const WHO = { P: ['ПЁТР', '#ff9a3d', petr], C: ['КОП', '#6fa8ff', cop], L: ['АДВОКАТ', '#ffd23c', lawyer], R: ['ГОНЩИК', '#ff5a73', racer], J: ['СУДЬЯ', '#d9d3ff', judge], F: ['ДРУГ АДМИНА', '#7dea92', friend], A: ['АДМИН', '#ffdf6b', admin], V: ['ВИКА', '#5fe3d6', vika], B: ['БОСС', '#ff7d7d', boss] };

// ---------- moods ----------
Object.assign(MOODS, {
  eve: { ...MOODS.sunset, hs: '#ffe9dc', hi: 3.9 },
  court: { ...MOODS.day, sun: '#ffe9c9', I: 2.0, dir: [.35, .9, .9], hs: '#fff0dc', hg: '#a07a58', hi: 2.5, ex: 1.05, bl: .08 },
  cell: { ...MOODS.day, sun: '#a9c4ff', I: 1.5, dir: [.45, .9, .7], hs: '#b4c4ea', hg: '#5a6278', hi: 2.7, ex: 1.15, bl: .2 },
  hq: { ...MOODS.day, sun: '#ffdcb4', I: 2.3, dir: [-.3, .8, 1], hs: '#ffe6d0', hg: '#9a6a58', hi: 3.1, ex: 1.1, bl: .1 },
  night: { top: '#0a1036', mid: '#2a2f86', bot: '#b0489e', sun: '#a9b8ff', sk: .3, I: 1.9, dir: [.35, .7, .6], hs: '#a7a4ff', hg: '#7c4a86', hi: 2.6, fog: '#4a3a86', near: 40, far: 330, win: 1.0, ex: 1.25, bl: .38 },
  murk: { top: '#0b0c0e', mid: '#121315', bot: '#1b1c1e', sun: '#8f959b', sk: 0, I: .35, dir: [.35, .7, .6], hs: '#8d949a', hg: '#4a4b4c', hi: 2.1, fog: '#1c1d20', near: 3, far: 26, win: 0, ex: 1, bl: 0 },
});

// ---------- rooms, built far from the avenue ----------
export const paint = (w, h, fn, rep) => { const c = mk(w, h); fn(c.getContext('2d')); return tex(c, rep); };
export const sign = (s, w, h, bg, fg, px = 110) => mat('#fff', { map: paint(1024, Math.round(1024 * h / w), g => { const Hh = Math.round(1024 * h / w); g.fillStyle = bg; g.fillRect(0, 0, 1024, Hh); g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(20, 20, 984, Hh - 40); g.fillStyle = fg; g.font = `900 ${px}px Rubik`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 512, Hh / 2 + 6); }) });
export function room(x, wall, floor, hw = 4.6, back_ = -4) {
  const g = G(); g.position.set(x, 0, 0); const wm = mat('#fff', { map: wall }), fm = mat('#fff', { map: floor, roughness: .5 });
  box(hw * 2, 9, .3, wm, 0, 4.5, back_, g, false); for (const s of [-1, 1]) box(.3, 9, 16, wm, s * hw, 4.5, back_ + 8, g, false);
  mesh(new THREE.PlaneGeometry(hw * 2, 18), fm, 0, .02, back_ + 9, g, false).rotation.x = -Math.PI / 2; HIDE.push({ g }); return g;
}
const wood = (a, b) => paint(512, 512, g => { g.fillStyle = a; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) { g.fillStyle = b; g.fillRect(i * 128, 0, 6, 512); g.strokeStyle = b; g.lineWidth = 5; g.strokeRect(i * 128 + 22, 30, 88, 200); g.strokeRect(i * 128 + 22, 270, 88, 210); } });
export const planks = (a, b) => paint(512, 512, g => { g.fillStyle = a; g.fillRect(0, 0, 512, 512); g.fillStyle = b; for (let i = 0; i < 8; i++) { g.fillRect(i * 64, 0, 3, 512); g.fillRect(i * 64, rnd(i, 4) * 480, 64, 3); } });
export const bricks = paint(512, 512, g => { g.fillStyle = '#59606e'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { const v = 118 + rnd(x, y) * 26; g.fillStyle = `rgb(${v},${v + 6},${v + 18})`; g.fillRect(x * 128 + (y % 2) * 64 + 4, y * 64 + 4, 120, 56); } });
export const CX = 600, JX = 700, BX = 800;
export const court = room(CX, wood('#a9703f', '#7d4d28'), planks('#c99a63', '#a87b48'));
box(3.6, 1.5, 1, '#7a4a27', 0, .75, -1.6, court); box(3.8, .14, 1.2, '#94602f', 0, 1.55, -1.6, court); box(3, .7, 1.2, '#6b4022', 0, .35, -2.7, court);
{ const m = mesh(new THREE.CircleGeometry(.85, 40), sign('СУД', 1, 1, '#1b2f66', '#ffd34d', 330), 0, 4.15, -3.82, court, false); m.castShadow = false; for (const s of [-1, 1]) { cyl(.04, .04, 3.6, '#e2b74a', s * 2.5, 1.8, -3.3, court, 8); box(.9, 1.3, .06, s < 0 ? '#c22f45' : '#2f55b8', s * 2.5 + .1, 2.9, -3.25, court); } }
export const jail = room(JX, bricks, paint(256, 256, g => { g.fillStyle = '#6d7480'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#59606b'; g.lineWidth = 5; g.strokeRect(0, 0, 256, 256); }), 3.4, -3);
{ const st = mat('#8d97a6', { metalness: .5, roughness: .4 }), bl = mat('#4c6fa8'), pl = mat('#e8e6df'); for (const y of [.55, 1.95]) { box(1.35, .1, 2.6, st, -2.45, y, -1.3, jail); box(1.25, .2, 2.5, bl, -2.45, y + .14, -1.3, jail); box(1.0, .16, .5, pl, -2.45, y + .3, -2.2, jail); } for (const z of [-2.55, -.05]) for (const x of [-3.1, -1.8]) box(.09, 2.7, .09, st, x, 1.35, z, jail);
  const moon = new THREE.MeshBasicMaterial({ fog: false, map: paint(256, 256, g => { g.fillStyle = '#2b3f86'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(150, 110, 46, 0, 7); g.fill(); }) }); mesh(new THREE.PlaneGeometry(1.5, 1.2), moon, .9, 3.3, -2.83, jail, false); for (let i = 0; i < 5; i++) cyl(.035, .035, 1.2, st, .3 + i * .3, 3.3, -2.78, jail, 8);
  for (let i = 0; i < 6; i++) box(.05, .3, .02, '#e9ecf2', 2.2 + (i % 5) * .13 - (i > 4 ? .3 : 0), 1.7, -2.83, jail, false).rotation.z = i > 4 ? 1.1 : 0; }
export const bars = G(); HIDE.push({ g: bars }); { const m = mat('#3b424e', { metalness: .5, roughness: .4 }); for (let i = 0; i < 15; i++) cyl(.045, .045, 5, m, -3.2 + i * .457, 2.5, 0, bars, 8); for (const y of [.25, 2.6]) box(6.8, .12, .1, m, 0, y, 0, bars); }
export const hq = room(BX, paint(512, 512, g => { g.fillStyle = '#7c2430'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#8f3340'; for (let i = 0; i < 8; i += 2) g.fillRect(i * 64, 0, 64, 512); g.fillStyle = '#3d2017'; g.fillRect(0, 372, 512, 140); g.fillStyle = '#c99a3f'; g.fillRect(0, 366, 512, 8); }), planks('#6b3f26', '#4c2a17'));
{ box(2.9, .12, 1.2, '#4a2818', 0, 1.0, -1.0, hq); box(2.6, .95, 1.0, '#3a1e12', 0, .5, -1.0, hq); box(1.3, 2.5, .3, '#1a1a20', 0, 1.35, -2.5, hq); mesh(new THREE.PlaneGeometry(2.6, 1.3), sign('СЕМЬЯ', 2, 1, '#17181d', '#e2b74a', 210), 0, 4.05, -3.82, hq, false);
  const lm = mat('#ffe2a8', { emissive: '#ffb45c', emissiveIntensity: 1.6 }); for (const s of [-1, 1]) { cyl(.05, .05, 2.4, '#c99a3f', s * 2.6, 1.2, -3, hq, 8); cyl(.25, .42, .5, lm, s * 2.6, 2.6, -3, hq); } }

// ---------- props ----------
const P1 = f => { const g = G(); f(g); HIDE.push({ g }); return g; };
const paper = (head, sum) => paint(256, 340, g => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#d81f4a'; g.fillRect(0, 0, 256, 84); g.fillStyle = '#fff'; g.font = '900 54px Rubik'; g.textAlign = 'center'; g.fillText(head, 128, 62); g.fillStyle = '#9aa0a8'; for (let i = 0; i < 6; i++) g.fillRect(28, 112 + i * 28, i % 2 ? 150 : 200, 10); g.fillStyle = '#d81f4a'; g.font = '900 48px Rubik'; g.fillText(sum, 128, 322); }), ticketTex = paper('ШТРАФ', '$$$');
const card = (map, w, h) => P1(g => mesh(new THREE.PlaneGeometry(w, h), mat('#fff', { map, side: THREE.DoubleSide }), 0, 0, 0, g));
export const tickets = [...Array(18)].map(() => card(ticketTex, .34, .45)), pad = card(ticketTex, .34, .45), bill = card(paper('СЧЁТ', '50 000 $'), .34, .45);
export const passport = card(paint(256, 340, g => { g.fillStyle = '#f6ecd9'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#8f2436'; g.fillRect(0, 0, 256, 60); g.fillStyle = '#fff'; g.font = '900 34px Rubik'; g.textAlign = 'center'; g.fillText('ПАСПОРТ', 128, 43); g.fillStyle = '#f1bd94'; g.fillRect(68, 84, 120, 120); g.fillStyle = '#6b4226'; g.fillRect(62, 76, 132, 30); g.strokeStyle = '#2b1a12'; g.lineWidth = 7; g.beginPath(); g.arc(103, 142, 10, 3.4, 6); g.moveTo(163, 138); g.arc(153, 142, 10, 3.4, 6); g.moveTo(154, 166); g.arc(128, 162, 26, .2, 2.9); g.stroke(); g.fillStyle = '#222'; g.fillText('ПЁТР', 128, 250); g.fillStyle = '#9aa0a8'; g.fillRect(50, 274, 156, 9); g.fillRect(50, 298, 110, 9); }), .5, .66);
export const book = P1(g => { const p = mat('#f5efdf'), b = mat('#1b2f66'), f = mat('#fff', { map: paint(256, 340, q => { q.fillStyle = '#1b2f66'; q.fillRect(0, 0, 256, 340); q.strokeStyle = '#ffd34d'; q.lineWidth = 10; q.strokeRect(16, 16, 224, 308); q.fillStyle = '#ffd34d'; q.font = '900 60px Rubik'; q.textAlign = 'center'; q.fillText('УСТАВ', 128, 150); q.font = '800 30px Rubik'; q.fillText('том 48', 128, 210); }) }); mesh(new THREE.BoxGeometry(.62, .82, .3), [p, b, p, p, f, b], 0, 0, 0, g); });
export const cuffs = P1(g => { const m = mat('#dfe4ea', { roughness: .2, metalness: .5 }); for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.12, .028, 8, 24), m, s * .19, 0, 0, g); box(.16, .03, .03, m, 0, 0, 0, g); });
export const gavel = P1(g => { const m = '#5b3218'; cyl(.13, .13, .4, m, 0, 0, 0, g).rotation.z = Math.PI / 2; cyl(.035, .035, .6, '#8a5a34', 0, 0, .3, g, 8).rotation.x = Math.PI / 2; });
export const sandwich = P1(g => { box(.5, .1, .4, '#e8b46c', 0, 0, 0, g); box(.54, .04, .44, '#6fbf4a', 0, .07, 0, g); box(.5, .05, .4, '#e0473c', 0, .11, 0, g); box(.52, .04, .42, '#ffd23c', 0, .15, 0, g); box(.5, .12, .4, '#e8b46c', 0, .23, 0, g); });
export const phone = P1(g => { box(.16, .32, .04, '#111318', 0, 0, 0, g); box(.13, .27, .01, mat('#8fd0ff', { emissive: '#4aa8ff', emissiveIntensity: .8 }), 0, 0, -.025, g); });
export const keys = P1(g => { const m = mat('#ffd34d', { metalness: .4, roughness: .3, emissive: '#8a5c00', emissiveIntensity: .5 }); mesh(new THREE.TorusGeometry(.12, .022, 8, 24), m, 0, 0, 0, g); for (const s of [-1, 0, 1]) { const k = G(g); k.rotation.z = s * .5; box(.05, .3, .02, m, 0, -.27, 0, k); box(.1, .05, .02, m, .04, -.38, 0, k); } });
export const cap = P1(g => { box(.62, .2, .58, '#35d45a', 0, .1, 0, g); box(.6, .05, .3, '#35d45a', 0, .03, .38, g); });
export const pizza = P1(g => { cyl(.62, .62, .07, '#d99a4a', 0, 0, 0, g, 28); cyl(.54, .54, .08, '#ffc93c', 0, .012, 0, g, 28); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .14 + (i % 3) * .14; i % 2 ? cyl(.09, .09, .1, '#c8372d', Math.cos(a) * r, .02, Math.sin(a) * r, g, 12) : box(.13, .1, .09, '#fff176', Math.cos(a) * r, .03, Math.sin(a) * r, g); } });
export const table = P1(g => { box(.9, .08, .9, '#8a5a34', 0, .9, 0, g); box(.1, .9, .1, '#5b3a20', 0, .45, 0, g); });
export const wall = P1(g => { box(13, 5, .5, mat('#fff', { map: bricks }), 0, 2.5, 0, g); mesh(new THREE.PlaneGeometry(4.4, 1.3), sign('ТУПИК', 4.4, 1.3, '#ffcc22', '#15161b', 200), 0, 3.4, .27, g, false); for (let i = 0; i < 8; i++) box(.8, .5, .06, i % 2 ? '#15161b' : '#ffcc22', -2.8 + i * .8, 2.35, .28, g, false); });
export const beam = P1(g => { const m = new THREE.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: .13, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, fog: false }); mesh(new THREE.CylinderGeometry(.8, 1.7, 16, 32, 1, true), m, 0, 8, 0, g, false).receiveShadow = false; });
export const black = car('#14161c', 'cabrio'); HIDE.push(black);
export const V3 = (g, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { g.visible = true; g.position.set(x, y, z); g.rotation.set(rx, ry, rz); g.scale.setScalar(s); };

// ---------- acting ----------
export const wob = (t, s = 9, a = .06) => Math.sin(t * s) * a;
export const ARM = { rest: [0, .1, -.1], hips: [-.4, .35, -1.6], cross: [-1.3, -.5, -.6], up: [-2.6, .4, -.3], front: [-1.5, -.1, 0], hold: [-1.05, -.3, -.75], think: [-1.1, -.35, -1.5], phone: [-1.0, .35, -1.9], open: [-.7, .7, -.7], pray: [-1.2, -.35, -.9] };
export const LN = t => { for (let i = 0; i < L.length; i++) if (t >= L[i].a && t < L[i].b) return L[i]; };
export function A(p, t, o = {}) { // pose; whoever has the current line moves the mouth and nods
  const l = LN(t), me = l && WHO[l.v]?.[2] === p && (l.v !== 'P' || o.talk), q = { ...o }; for (const k of ['aR', 'aL']) if (typeof q[k] === 'string') q[k] = ARM[q[k]];
  if (me) { if (Math.sin(t * 27) + Math.sin(t * 17.3) > -.2) q.face = (q.face || 'normal') + '~'; q.hz = (q.hz || 0) + wob(t, 8, .05); q.hx = (q.hx || 0) + wob(t, 11, .05); }
  pose(p, t, q);
}
export const run = (t, s = 15, a = .95) => { const w = Math.sin(t * s); return { y: Math.abs(w) * .1, bx: .18, lR: [w * a, .5 + Math.max(0, -w) * .7], lL: [-w * a, .5 + Math.max(0, w) * .7], aR: [-w * a, .12, -1.2], aL: [w * a, .12, -1.2] }; };
export function ride(c, t, x, z, ry, d, P0, P2, o) { drive(c, x, z, ry, d, t, o); const C = Math.cos(ry), S = Math.sin(ry); [[P0, .42], [P2, -.42]].forEach(([q, lx]) => q && A(q[0], t, { x: x + lx * C - .5 * S, z: z - lx * S - .5 * C, ry, lR: [-1.45, 1.2], lL: [-1.45, 1.2], ...(lx > 0 ? { aR: [-1.25, -.25, -.2], aL: [-1.25, .1, -.2] } : {}), ...q[1] })); }
export const police = (t, z, k = 1, w = 3.3) => cops.forEach((c, i) => { drive(c, i ? w : -w, z - i * .8, i ? -.45 : .45, 0, t); flash(c, t + i * .3, k); });
export const stuck = (n, x, z) => { for (let i = 0; i < n; i++) V3(tickets[i], x + [.02, -.17, .18, -.02, .15, -.15][i % 6], [1.2, 1.0, 1.02, .72, 1.32, 1.36][i % 6], z + .21 + i * .008, 0, 0, [.1, -.25, .3, -.08, .4, -.35][i % 6], .62); };
// camera on an orbit around a target; every cut starts with a small punch and then pushes in
let shotD = 0, shotK = 0;
export function eye(t, x, y, z, dist, yaw = 0, pitch = .03, o = {}) { const q = dist * (1 - (o.push ?? .09) * shotK), Y = yaw + (o.orbit || 0) * (shotK - .5); cam(x + q * Math.sin(Y) * Math.cos(pitch), y + q * Math.sin(pitch), z + q * Math.cos(Y) * Math.cos(pitch), x, y, z, (o.fov || 42) * (1 + .07 * Math.exp(-shotD * 9)), t, o.roll || 0); }
export const kick = (t, a, s = .4) => { if (t >= a) ST.shake = Math.max(ST.shake, s * Math.exp(-(t - a) * 6)); };
export function look(m, x, z) { mood(m); focus(x, z); }
export const show = () => { composer.render(); ctx.drawImage(GL, 0, 0); };
export function wipe(t, a, m0, m1, draw) { // left to right change of the graphics; draw(mood, k)
  const k = smooth(prog(t, a, a + .55)); if (k < 1) { draw(m0, 0); show(); } if (k > 0) { draw(m1, k); composer.render(); const w = Math.ceil(W * k); ctx.drawImage(GL, 0, 0, w, H, 0, 0, w, H); wipeLine(W * k, k); } return true;
}

// ---------- overlays: each is [from, to, draw(t, progress)] ----------
export const fit = (s, px, w) => { F(px); const q = ctx.measureText(s).width; return q > w ? Math.floor(px * w / q) : px; };
export const title = (i, n, s, col = '#24407e') => [L[i].a - .1, L[i].b - .1, t => pop(540, 400, prog(t, L[i].a, L[i].a + .25), () => { rr(-430, -112, 860, 204, 36, col, '#fff', 9); txt('ТИП №' + n, 0, -34, 56, '#ffd23c', 0); txt(s, 0, 48, fit(s, 80, 790), '#fff', 0); }, -.025)];
export const word = (s, a, b, col = '#ffd23c', px = 124, rot = -.04, y = 420) => [a, b, t => pop(540, y, prog(t, a, a + .2), () => txt(s, 0, 0, fit(s, px, 940), col, 16), rot)];
export const tag = (s, a, b, bg = '#2f7bff', y = 400) => [a, b, t => pop(540, y, prog(t, a, a + .2), () => { const p = fit(s, 80, 820), w = ctx.measureText(s).width * (p / 80 === 1 ? 1 : p / 80) + 90; rr(-w / 2, -76, w, 126, 40, bg, '#fff', 9); txt(s, 0, 16, p, '#fff', 0); }, -.02)];
export const chat = (cmd, a, b, res, ra) => [a, b, t => pop(540, 420, prog(t, a, a + .2), () => { rr(-470, -120, 940, res ? 236 : 150, 28, 'rgba(12,14,24,.88)', 'rgba(255,255,255,.35)', 4); const n = Math.floor(cmd.length * prog(t, a + .1, a + Math.min(1.1, (b - a) * .55))); txt('Пётр:', -436, -62, 40, '#ff9a3d', 0, 'left', 800); txt(cmd.slice(0, n) + (Math.floor(t * 5) % 2 ? '|' : ''), -436, -4, fit(cmd, 56, 860), '#d9b3ff', 0, 'left', 800); if (res && t > ra) { const good = res === 'УДАЧНО'; txt(res + '!', -436, 80, 66, good ? '#54e07a' : '#ff5a5a', 0, 'left'); } })];
export const ad = (a, b, s1 = 'СОБЕРИ СВОЙ РЕДУКС', s2 = 'в нашем Telegram-боте') => [a, b, t => { rr(60, 256, 260, 66, 33, 'rgba(14,16,26,.85)'); txt('РЕКЛАМА', 190, 303, 40, '#ffd23c', 0); pop(540, 1160, prog(t, a + .5, a + .75), () => { rr(-420, -110, 840, 200, 46, '#fff', '#11131c', 8); txt(s1, 0, -22, fit(s1, 66, 770), '#11131c', 0); txt(s2, 0, 48, fit(s2, 52, 770), '#1d7fe0', 0); }); pop(540, 1620, prog(t, a + 1.1, a + 1.3), () => { const p = 1 + Math.sin(t * 10) * .035; ctx.scale(p, p); rr(-390, -62, 780, 124, 62, '#ffd23c', '#11131c', 10); txt('ССЫЛКА В ПРОФИЛЕ', 0, 23, 66, '#11131c', 0); }); }];
export const flashW = (a, d = .35, col = '255,255,255') => [a, a + d, t => { ctx.fillStyle = `rgba(${col},${1 - prog(t, a, a + d)})`; ctx.fillRect(0, 0, W, H); }];
// ---------- the ad: the real app on a phone, a tap, and the city changes its look ----------
const APP = new Image(); APP.src = 'brand/app.jpg'; await APP.decode();
MOODS.neon = { ...MOODS.night, top: '#12083a', mid: '#5a1f9e', bot: '#ff3fa4', sun: '#ff9ae0', hs: '#c9a8ff', hg: '#a03f9a', hi: 3, I: 2.2, win: 1.5, ex: 1.25, bl: .42 };
MOODS.summer = { ...MOODS.day, top: '#0a63e6', mid: '#35a8ff', bot: '#bdf0ff', sun: '#ffe7ae', I: 4.2, hs: '#dff1ff', ex: 1.35, fog: '#a8e0fb', bl: .2 };
const under = (() => { const g = G(), m = new THREE.MeshBasicMaterial({ map: paint(256, 256, q => { const r = q.createRadialGradient(128, 128, 20, 128, 128, 126); r.addColorStop(0, '#ff4fd0'); r.addColorStop(.55, '#7a2bff'); r.addColorStop(1, '#000'); q.fillStyle = '#000'; q.fillRect(0, 0, 256, 256); q.fillStyle = r; q.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); const p = mesh(new THREE.PlaneGeometry(4.6, 7.4), m, 0, .03, 0, g, false); p.rotation.x = -Math.PI / 2; p.receiveShadow = false; HIDE.push({ g }); return g; })();
export const LOOK = { 'ЗАКАТ': ['eve', '#ff8a3d', '#ff3f7f'], 'НЕОН': ['neon', '#ff4fd0', '#6a35ff'], 'ЛЕТО': ['summer', '#23c4ff', '#1f7bff'] };
export const tw = (i, w) => { const s = L[i].text.replace(/\*/g, ''), n = s.toLowerCase().indexOf(w.toLowerCase()); if (n < 0) throw Error('no word ' + w); return ct(L[i], n); };
export function phoneUI(x, y, sc, rot, scroll, tap) { // screen 516x776 in a 540x800 body
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24; rr(-274, -404, 548, 808, 66, '#0b0b0f'); ctx.shadowColor = 'transparent'; rr(-272, -402, 544, 804, 64, null, '#8d93a3', 5);
  ctx.beginPath(); ctx.roundRect(-258, -388, 516, 776, 52); ctx.clip(); const k = 516 / 924, hh = 160 * k, nh = 120, win = 776 - hh - nh, sy = 206 + scroll * (1470 - win / k);
  ctx.drawImage(APP, 0, sy, 924, win / k, -258, -388 + hh, 516, win);
  if (tap > 0) { const cx = -258 + 243 * k, cy = -388 + hh + (751 - sy) * k; ctx.lineWidth = 8; ctx.strokeStyle = '#ffd23c'; ctx.beginPath(); ctx.roundRect(cx - 118, cy - 88, 236, 176, 18); ctx.stroke(); ctx.globalAlpha = Math.max(0, 1 - tap); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 30 + tap * 130, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.drawImage(APP, 0, 0, 924, 160, -258, -388, 516, hh); ctx.drawImage(APP, 0, 1678, 770, 179, -258, 388 - nh, 516, nh); ctx.restore();
}
export function promo({ i, a = L[i].a - .1, b = L[i].b + .15, before = 'dull', names, tap, out, z = -340 }) {
  const N = names.map(n => tw(i, n)), tp = tw(i, tap), tb = tw(i, out), link = tw(i, 'ссылка'), cnt = tw(i, 'пятисот') - .35, moods = [before, ...names.map(n => LOOK[n][0])], yaw = [.5, -.55, .42, -.3];
  const draw = (t, m, n) => { look(m, 0, z); drive(muscle, -.15, z, 0, 0, t); if (m === 'neon') V3(under, -.15, 0, z, 0, 0, 0, 1 + Math.sin(t * 12) * .04); A(petr, t, { x: 1.35, z: z + 1.2, ry: -.25, face: n ? 'happy' : 'sad', aR: n ? [-2.5 + wob(t, 11, .15), .2, -.2] : 'rest', aL: n ? 'hips' : 'rest', y: n ? Math.abs(Math.sin(t * 7)) * .12 : 0 });
    const s = n ? N[n - 1] : a, d = t - s, e = n < N.length ? N[n] : b; if (n) { burst(bits, t, s + .05, -.1, .6, z - 2.5, 7, 11 + n, -1, .8); kick(t, s + .1, .28); } const Y = yaw[n] + prog(t, s, e) * (n % 2 ? .35 : -.35), D = 8.2 - 1.1 * Math.exp(-Math.max(0, d) * 4) - prog(t, s, e) * .5; cam(.1 + D * Math.sin(Y), 1.5, z + D * Math.cos(Y), .1, 1.25, z, 42, t, .04 * Math.sin(Y)); };
  const scene_ = t => { let n = 0; while (n < N.length && t >= N[n]) n++; const k = n ? smooth(prog(t, N[n - 1], N[n - 1] + .28)) : 1; if (k < 1) { draw(t, moods[n - 1], n - 1); show(); } draw(t, moods[n], n); composer.render();
    if (k < 1) { const x = (W + 500) * k - 500; ctx.save(); ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(x + 500, 0); ctx.lineTo(x, H); ctx.lineTo(-10, H); ctx.clip(); ctx.drawImage(GL, 0, 0); ctx.restore(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 16; ctx.shadowColor = '#fff'; ctx.shadowBlur = 50; ctx.beginPath(); ctx.moveTo(x + 500, 0); ctx.lineTo(x, H); ctx.stroke(); ctx.shadowBlur = 0; } else ctx.drawImage(GL, 0, 0); return true; };
  const ui = t => {
    rr(60, 256, 260, 66, 33, 'rgba(14,16,26,.85)'); txt('РЕКЛАМА', 190, 303, 40, '#ffd23c', 0);
    let n = 0; while (n < N.length && t >= N[n]) n++;
    // the phone: slides in, scrolls, gets tapped, flies off; comes back for the link
    const in1 = back(prog(t, a + .1, a + .5)), fly = prog(t, N[0] - .18, N[0] + .1) ** 2, in2 = back(prog(t, tb, tb + .4));
    if (t < N[0] + .1) phoneUI(540, lerp(1900, 880, in1) + fly * 1500, 1 + .07 * Math.max(0, Math.sin(prog(t, tp, tp + .3) * Math.PI)), -.03 + Math.sin(t * 2) * .012 - fly * .5, .62 * smooth(prog(t, a + .6, tp - .35)) * (1 - 0), prog(t, tp, tp + .45));
    if (t < N[0] - .05) pop(540, 420, prog(t, cnt, cnt + .22), () => { rr(-330, -92, 660, 150, 46, '#e0213c', '#fff', 9); txt(Math.round(509 * out3(prog(t, cnt, cnt + .7))) + ' МОДОВ', 0, 14, 98, '#fff', 0); }, -.03);
    if (n && t < tb) { const [, c1, c2] = LOOK[names[n - 1]], s = N[n - 1]; pop(540, 440, prog(t, s + .05, s + .22), () => { const g = ctx.createLinearGradient(-300, 0, 300, 0); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.shadowColor = c1; ctx.shadowBlur = 50; rr(-330, -120, 660, 190, 60, g, '#fff', 10); ctx.shadowBlur = 0; txt(names[n - 1], 0, 24, 150, '#fff', 8); }, n % 2 ? -.04 : .04);
      names.forEach((s2, j) => { const on = j < n; rr(150 + j * 270, 1235, 240, 76, 38, on ? LOOK[s2][1] : 'rgba(14,16,26,.75)', j === n - 1 ? '#fff' : null, 7); txt(s2, 270 + j * 270, 1287, 42, '#fff', 0); }); }
    if (t >= tb) { phoneUI(760, lerp(1900, 850, in2), .86, .07 + Math.sin(t * 2.4) * .015, .15 + .5 * smooth(prog(t, tb + .3, b)), 0);
      pop(290, 480, prog(t, tb + .15, tb + .4), () => { txt('MAJ|5RP', 0, 0, 104, '#fff', 13); txt('REDUX', 0, 96, 112, '#ff3d5a', 14); }, -.05);
      [['509 модов', 0], ['Свой редукс', .15], ['Настройки под ПК', .3]].forEach(([s, d], j) => pop(255, 720 + j * 112, prog(t, tb + .3 + d, tb + .5 + d), () => { rr(-225, -46, 450, 92, 30, 'rgba(14,12,20,.9)', '#ff3d5a', 5); txt(s, 0, 15, fit(s, 46, 400), '#fff', 0); }));
      pop(540, 1290, prog(t, link - .1, link + .1), () => { const p = 1 + Math.sin(t * 11) * .04; ctx.scale(p, p); ctx.shadowColor = '#ffd23c'; ctx.shadowBlur = 50; rr(-440, -66, 880, 132, 66, '#ffd23c', '#11131c', 10); ctx.shadowBlur = 0; txt('ССЫЛКА В ПРОФИЛЕ', 0, 26, 76, '#11131c', 0); }); }
  };
  const cues = [{ t: a + .1, k: 'whoosh' }, { t: cnt, k: 'pop' }, { t: tp, k: 'coin' }, { t: N[0] - .65, k: 'riser' }, ...N.map(t => ({ t: t + .05, k: 'impact' })), { t: tb, k: 'whoosh' }, { t: tb + .35, k: 'pop' }, { t: tb + .5, k: 'pop' }, { t: link - .05, k: 'sparkle' }];
  return { scene: scene_, ui, over: [a, b, ui], cues, a, b };
}
function choice(t, one, two, q0, s1, s2) {
  const q = t >= q0, pulse = i => q ? Math.max(0, Math.sin((t - q0) * 5 + i * Math.PI)) * .04 : 0;
  [['1', s1, '#ff3d5a', '#a50f30', one], ['2', s2, '#2f7bff', '#103f9e', two]].forEach(([n, s, a, b, ta], i) => pop(300 + i * 480, 1140, prog(t, ta - .05, ta + .22), () => { ctx.scale(1 + pulse(i), 1 + pulse(i)); const g = ctx.createLinearGradient(0, -160, 0, 160); g.addColorStop(0, a); g.addColorStop(1, b); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 30; rr(-222, -165, 444, 330, 44, g); ctx.shadowBlur = 0; rr(-222, -165, 444, 330, 44, null, '#fff', 9); txt(n, 0, 42, 200, '#fff', 9); txt(s, 0, 128, fit(s, 62, 390), '#fff', 0); }, (i ? 1 : -1) * .025));
  pop(540, 1140, prog(t, two + .3, two + .5), () => { ctx.beginPath(); ctx.arc(0, 0, 50, 0, 7); ctx.fillStyle = '#11131c'; ctx.fill(); txt('или', 0, 12, 38, '#fff', 0); });
  if (q) pop(540, 1610, prog(t, q0 + .1, q0 + .35), () => { rr(-400, -56, 800, 112, 56, '#fff'); const s = ['1', '1', '2', '2'][Math.floor((t - q0) / .55) % 4]; txt('Твой комментарий:', -350, 17, 46, '#7b8190', 0, 'left', 800); txt(s, 175, 24, 68, '#11131c', 0, 'left'); if (Math.floor(t * 4) % 2) { ctx.fillStyle = '#2f7bff'; ctx.fillRect(228, -32, 6, 64); } ctx.beginPath(); ctx.arc(342, 0, 44, 0, 7); ctx.fillStyle = '#2f7bff'; ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(324, -22); ctx.lineTo(368, 0); ctx.lineTo(324, 22); ctx.lineTo(332, 0); ctx.fill(); });
}
// subtitles: *starred* words are yellow, other speakers get a name tag
const CH = L.map(l => { let hot = false; const ws = l.text.split(' ').map(w => { const h = hot || w.startsWith('*'); if (w.startsWith('*')) hot = true; if (/\*[^\s]*$/.test(w.slice(1))) hot = false; return { w: w.replace(/\*/g, ''), h }; }); const out = []; let cur = []; const len = () => cur.map(q => q.w).join(' ').length; for (const w of ws) { if (cur.length && (len() + w.w.length > 19 || /[.!?:]$/.test(cur[cur.length - 1].w))) { out.push(cur); cur = []; } cur.push(w); } out.push(cur); const tot = ws.reduce((s, q) => s + q.w.length + 1, 0); let n = 0; return out.map(c => { const r = { v: l.v, w: c.map(q => { const o = { ...q, a: l.s ? ct(l, n) : lerp(l.a, l.b, n / tot) }; n += q.w.length + 1; return o; }) }; r.a = r.w[0].a; r.b = l.s ? ct(l, n) : lerp(l.a, l.b, Math.min(1, n / tot)); return r; }); });
function subs(t) {
  let c; CH.forEach(q => q.forEach((r, j) => { if (t >= r.a - .03 && t < (j < q.length - 1 ? r.b : r.b + .25)) c = r; })); if (!c) return;
  const y = 1440, s = c.w.map(q => q.w).join(' '), z = fit(s, 76, 900); F(z); const sp = ctx.measureText(' ').width, tw = ctx.measureText(s).width, k = back(prog(t, c.a - .03, c.a + .12)); let x = W / 2 - tw / 2;
  if (c.v !== 'P') { const [n, col] = WHO[c.v]; F(38); const w = ctx.measureText(n).width + 44; rr(W / 2 - w / 2, y - 134, w, 54, 27, col); txt(n, W / 2, y - 94, 38, '#11131c', 0); }
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(.85 + .15 * k, .85 + .15 * k); ctx.translate(-W / 2, -y);
  for (const q of c.w) { F(z); const w = ctx.measureText(q.w).width; txt(q.w, x, y, z, t >= q.a - .03 ? (q.h ? '#ffd23c' : '#fff') : 'rgba(255,255,255,.62)', 11, 'left'); x += w + sp; } ctx.restore();
}

// ---------- the episode ----------
const usd = v => (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('ru-RU') + ' $';
export function play({ ep, money, shots, over = [], bills = [], cues = [], music = {}, one, two, pick, plain, label, ask = ['РЕШАЕШЬ ТЫ', 'от этого зависит серия ' + (ep + 1)] }) {
  const S = shots.map(([i, f, fn]) => [f ? at(i, f) : i ? L[i].a - .1 : 0, fn]), n = L.length, T1 = plain ? 1e3 : at(n - 2, one), T2 = plain ? 1e3 : at(n - 2, two), Q = plain ? 1e3 : L[n - 1].a - .1; // plain: no score, no question at the end
  window.CUES = [...S.slice(1).filter((_, i) => i % 2 === 0).map(([t]) => ({ t: t - .12, k: 'whoosh', g: .35 })), ...bills.flatMap(([t, , v]) => v < 0 ? [{ t, k: 'stamp' }, { t: t + .12, k: 'coin' }] : [{ t, k: 'sparkle' }]), ...cues, { t: T1, k: 'stamp' }, { t: T2, k: 'stamp' }, { t: Q + .1, k: 'whoosh' }, { t: at(n - 1, .3), k: 'pop' }, { t: at(n - 1, .4), k: 'pop' }].filter(c => c.t < DUR);
  window.MUSIC = { start: .05, stop: T1 - 1.2, mute: [], hit: 0, tense: [], ...music };
  const cuts = window.CUTS = S.map(q => q[0]);
  window.renderAt = t => {
    t = clamp(t, 0, DUR - .001); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; HIDE.forEach(h => h.g.visible = false); ST.shake = 0; [suitcase, ...tickets].forEach(g => g.scale.setScalar(1));
    let i = 0; while (i < S.length - 1 && t >= cuts[i + 1]) i++; const end = cuts[i + 1] ?? DUR; shotD = t - cuts[i]; shotK = prog(t, cuts[i], end);
    if (!S[i][1](t, shotD, shotK)) show();
    const g = ctx.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, 'rgba(5,8,20,.45)'); g.addColorStop(1, 'rgba(5,8,20,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 360);
    over.forEach(([a, b, fn]) => { if (t >= a && t < b) fn(t); });
    if (t >= Q) pop(540, 400, prog(t, Q + .1, Q + .35), () => { txt(ask[0], 0, -20, fit(ask[0], 112, 940), '#ffd23c', 15); txt(ask[1], 0, 46, 50, '#fff', 9); }, -.02);
    if (t >= T1 - .1) choice(t, T1, T2, Q, ...pick);
    if (!plain) {
    let m = money; bills.forEach(([a, , v]) => m += v * smooth(prog(t, a + .1, a + .4))); const bump = Math.max(0, ...bills.map(([a]) => t > a + .1 ? Math.exp(-(t - a - .1) * 6) : 0)); m = Math.round(m);
    rr(60, 150, 330, 84, 42, 'rgba(14,16,26,.94)'); txt('СЕРИЯ ' + ep, 225, 208, 46, '#fff', 0); if (!label) { ctx.save(); ctx.translate(850, 192); ctx.scale(1 + bump * .18, 1 + bump * .18); rr(-170, -42, 340, 84, 42, m < 0 ? 'rgba(150,18,38,.9)' : 'rgba(22,130,62,.92)', m < 0 ? '#ff6b78' : '#8af0a8', 5); txt(usd(m), 0, 17, 50, '#fff', 0); ctx.restore(); } }
    bills.forEach(([a, s, v, pre], i) => { const d = t - a, life = Math.min(1.25, (bills[i + 1] || [999])[0] - a), c = v < 0 ? '#d81f4a' : '#16823e'; if (s && d > 0 && d < life) { ctx.globalAlpha = 1 - prog(d, life - .1, life); pop(540, 440 - d * 26, d / .16, () => { rr(-360, -120, 720, 210, 30, 'rgba(255,253,242,.96)', c, 12); const h = (pre ?? (v < 0 ? 'ШТРАФ ' : '+')) + usd(v); txt(h, 0, -22, fit(h, 76, 660), c, 0); txt(s, 0, 54, fit(s, 54, 660), '#11131c', 0); }, i % 2 ? .05 : -.05); ctx.globalAlpha = 1; } });
    if (label) { rr(60, 150, 400, 84, 42, 'rgba(14,16,26,.94)'); txt(label, 260, 208, 44, '#fff', 0); }
    subs(t);
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(0, 0, W, 10); ctx.fillStyle = '#ffd23c'; ctx.fillRect(0, 0, W * t / DUR, 10);
  };
  window.READY = true;
}
