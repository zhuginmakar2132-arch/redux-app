// «Кто угнал тачку босса»: 15 short episodes in one file, window.EPN picks one. Every ad is part of the plot and shows real screens of the bot (brand/app).
import * as D from './director.js';
import { A, BX, CX, G, GL, H, HIDE, JX, L, LOOK, ST, THREE, V3, W, admin, at, back, bars, beam, bill, bits, book, box, boss, burst, cap, car, clamp, cop, cops, ctx, cuffs, cyl, drive, eye, fit, flash, flashW, foes, friend, gavel, judge, keys, kick, lawyer, lerp, look, mat, mesh, muscle, F, out3, paint, passport, petr, phone, planks, play, police, pop, prog, racer, ride, rnd, room, rr, run, show, smooth, stand, suitcase, tag, toss, tw, txt, vika, wall, wipeLine, wob, word, human } from './director.js';
const E = window.EPN;

const lk = i => D.ct(L[i], L[i].text.replace(/\*/g, '').indexOf('Ссылка')); // the capital one is the call to action

// ---------- new props ----------
const gold = car('#ffb400', 'cabrio'); HIDE.push(gold);
const hid = g => (HIDE.push({ g }), g), P1 = f => hid((g => (f(g), g))(G()));
const agent = human({ skin: '#f1bd94', hair: '#6b4226', shirt: '#22252d', pants: '#22252d', hat: '#e9e6df', glasses: true }); HIDE.push(agent);
const skid = P1(g => { const m = new THREE.MeshBasicMaterial({ color: '#111', transparent: true, opacity: .75, depthWrite: false }); for (const s of [-.8, .8]) for (let i = 0; i < 9; i++) { const p = mesh(new THREE.PlaneGeometry(.3, 2.1), m, s + Math.sin(i * .5) * .5, .03, -i * 2, g, false); p.rotation.x = -Math.PI / 2; p.rotation.z = -Math.cos(i * .5) * .12; } });
const GX = 900, garage = room(GX, paint(512, 512, g => { g.fillStyle = '#c9d2d6'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#2f9c92'; g.fillRect(0, 330, 512, 182); g.fillStyle = '#ffd23c'; g.fillRect(0, 318, 512, 14); }), paint(256, 256, g => { g.fillStyle = '#8b9299'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#777e86'; g.lineWidth = 6; g.strokeRect(0, 0, 256, 256); }), 5.2, -5);
{ box(4.4, 3.1, .12, '#dfe5e8', 0, 1.55, -4.8, garage, false); for (let i = 1; i < 6; i++) box(4.4, .05, .04, '#9aa5ab', 0, i * .52, -4.72, garage, false); for (let i = 0; i < 4; i++) { const t = cyl(.42, .42, .28, '#1a1c20', -4.2, .16 + i * .29, -3.6, garage, 20); t.castShadow = true; } box(1.3, 1.1, .7, '#d8303f', 4.2, .55, -3.8, garage); for (let i = 0; i < 4; i++) box(1.1, .04, .03, '#f0f0f0', 4.2, .25 + i * .24, -3.44, garage, false); }
const PX = 1000, port = hid(G()); port.position.set(PX, 0, 0); mesh(new THREE.PlaneGeometry(40, 50), mat('#3b4048', { roughness: .4 }), 0, .02, 0, port, false).rotation.x = -Math.PI / 2;
[[-4, -7, '#b8452f'], [3.6, -8, '#2f6f9c'], [-3.8, -7, '#c98a2a', 1], [0, -12, '#3f8f63'], [.3, -12, '#8a3550', 1], [6.5, -3, '#7c848c'], [-7, -2, '#3f5f9c']].forEach(([x, z, c, up]) => { box(5.6, 2.5, 2.4, c, x, 1.27 + (up ? 2.52 : 0), z, port); for (let i = 0; i < 13; i++) box(.1, 2.3, .06, 'rgb(20,20,24)', x - 2.5 + i * .42, 1.27 + (up ? 2.52 : 0), z + 1.2, port, false); });
const bombT = paint(256, 110, g => { g.fillStyle = '#1a0507'; g.fillRect(0, 0, 256, 110); g.fillStyle = '#ff2a3a'; g.font = '900 84px Rubik'; g.textAlign = 'center'; g.fillText('00:30', 128, 84); });
const bomb = P1(g => { for (const s of [-1, 0, 1]) { const c = cyl(.11, .11, .8, '#d8242f', 0, .12, s * .23, g, 16); c.rotation.z = Math.PI / 2; } box(.42, .14, .5, '#23262d', 0, .26, 0, g); const p = mesh(new THREE.PlaneGeometry(.38, .17), mat('#fff', { map: bombT, emissive: '#ff2a3a', emissiveIntensity: .25 }), 0, .34, .1, g, false); p.rotation.x = -Math.PI / 2; for (const [s, c] of [[-1, '#ff3340'], [1, '#2f7bff']]) { const t = mesh(new THREE.TorusGeometry(.2, .022, 8, 20, Math.PI), mat(c), s * .3, .22, .1, g); t.rotation.y = .5 * s; } });
const sheet = (h, c, l) => P1(g => mesh(new THREE.PlaneGeometry(.4, .52), mat('#fff', { map: paint(256, 340, q => { q.fillStyle = '#fffdf2'; q.fillRect(0, 0, 256, 340); q.fillStyle = c; q.fillRect(0, 0, 256, 74); q.fillStyle = '#fff'; q.font = '900 40px Rubik'; q.textAlign = 'center'; q.fillText(h, 128, 52); q.fillStyle = '#9aa0a8'; for (let i = 0; i < l; i++) q.fillRect(28, 108 + i * 32, i % 2 ? 150 : 200, 9); }), side: THREE.DoubleSide }), 0, 0, 0, g));
const note = sheet('ПЁТРУ', '#24407e', 4), summons = sheet('ПОВЕСТКА', '#3b2a63', 6);
const price = P1(g => mesh(new THREE.PlaneGeometry(.34, .2), mat('#fff', { map: paint(256, 150, q => { q.fillStyle = '#fff'; q.fillRect(0, 0, 256, 150); q.fillStyle = '#d81f4a'; q.font = '900 60px Rubik'; q.textAlign = 'center'; q.fillText('ЦЕНА', 128, 62); q.fillText('299 $', 128, 128); }), side: THREE.DoubleSide }), 0, 0, 0, g));

// ---------- the phone: real screens, taps, slides between screens ----------
const IMG = {}, load = n => IMG[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[n] = i; ok(); }; i.onerror = no; i.src = `brand/app/${n}.jpg`; });
function paintScreen(g, w, h, t, a, steps) { // steps: [time, screen, x, y]; the tap lands on the previous screen just before the slide
  let n = -1; while (n + 1 < steps.length && t >= steps[n + 1][0]) n++; const cur = n < 0 ? 'home' : steps[n][1], prev = n < 1 ? 'home' : steps[n - 1][1], k = n < 0 || cur === prev ? 1 : out3(prog(t, steps[n][0], steps[n][0] + .28));
  const im = (i, x) => g.drawImage(IMG[i], x, 0, w, h); g.fillStyle = '#0d2b1e'; g.fillRect(0, 0, w, h); if (k < 1) im(prev, -w * .35 * k); im(cur, w * (1 - k));
  const nx = steps[n + 1]; if (nx && nx[2] != null) { const d = t - (nx[0] - .42); if (d > -.35) { const X = nx[2] * w, Y = nx[3] * h, q = smooth(prog(d, -.35, 0)), u = w / 516; if (d > 0) { g.globalAlpha = Math.max(0, 1 - d / .42); g.strokeStyle = '#ffd23c'; g.lineWidth = 12 * u; g.beginPath(); g.arc(X, Y, (30 + d * 260) * u, 0, 7); g.stroke(); g.globalAlpha = 1; } g.fillStyle = 'rgba(255,255,255,.92)'; g.strokeStyle = '#11131c'; g.lineWidth = 5 * u; g.beginPath(); g.arc(lerp(w * .8, X, q), lerp(h * 1.05, Y, q), (d > 0 && d < .14 ? 20 : 28) * u, 0, 7); g.fill(); g.stroke(); } }
}
const SW = 516, SH = 1006; // the screen keeps the proportions of the real one (780x1520)
function hand(x, y, sc, rot, t, a, steps) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 70; ctx.shadowOffsetY = 26; rr(-SW / 2 - 17, -SH / 2 - 17, SW + 34, SH + 34, 74, '#0b0b0f'); ctx.shadowColor = 'transparent'; rr(-SW / 2 - 15, -SH / 2 - 15, SW + 30, SH + 30, 72, null, '#a3a9b8', 5);
  ctx.beginPath(); ctx.roundRect(-SW / 2, -SH / 2, SW, SH, 56); ctx.clip(); ctx.translate(-SW / 2, -SH / 2); paintScreen(ctx, SW, SH, t, a, steps);
  const s = (t - a) * 620 % 2600 - 500; const g = ctx.createLinearGradient(s, 0, s + 260, 120); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, SW, SH); ctx.restore(); }
const scrC = document.createElement('canvas'); scrC.width = 520; scrC.height = 1013; const scrX = scrC.getContext('2d'), scrT = new THREE.CanvasTexture(scrC); scrT.colorSpace = THREE.SRGBColorSpace; scrT.generateMipmaps = false; scrT.minFilter = THREE.LinearFilter;
const giant = P1(g => { box(3.5, 6.6, .32, '#0b0b0f', 0, 3.4, 0, g); box(3.58, 6.68, .22, mat('#aeb4c2', { metalness: .6, roughness: .3 }), 0, 3.4, 0, g); mesh(new THREE.PlaneGeometry(3.3, 6.43), new THREE.MeshBasicMaterial({ map: scrT, fog: false, color: '#fff' }), 0, 3.4, .175, g, false); });

// ---------- an ad inside the story ----------
// o: i line, big (phone as tall as a house), steps [[word, screen, x, y]], turns [[word, look]], base(t, mood, n) draws the world behind, extra(t), from = first mood
function adv(o) {
  const i = o.i, a = L[i].a - .12, b = L[i].b + .18, link = o.noLink ? 1e9 : lk(i), steps = o.steps.map(([w, s, x, y]) => [tw(i, w) + .12, s, x, y]), N = (o.turns || []).map(([w]) => tw(i, w)), moods = [o.from || 'day', ...(o.turns || []).map(q => q[1])], z = o.z ?? -340;
  const world = (t, m, n) => { const s = n ? N[n - 1] : a, e = N[n] ?? b; if (o.base) return o.base(t, m, n, s, e);
    look(m, 0, z); const hop = Math.abs(Math.sin(t * 7)) * .12;
    if (o.big && t < (N[0] ?? 1e9) + .28 && n === 0) { scrX.setTransform(1, 0, 0, 1, 0, 0); paintScreen(scrX, 520, 1013, t, a, steps); scrT.needsUpdate = true; giant.children[2].material.color.setScalar({ dull: 1.7, night: .72 }[m] ?? 1); const near = Math.min(...steps.map(q => Math.abs(t - q[0] + .3))), up = back(prog(t, a, a + .45)); V3(giant, .35, lerp(-7, 0, up), z - 1.2, 0, -.14 + Math.sin(t * 1.4) * .05, 0, 1 + .025 * Math.max(0, 1 - near * 6)); steps.forEach((q, j) => burst(bits, t, q[0] - .28, .3, 3, z - .7, 4, 31 + j, 3, .7)); const J = Math.max(0, 1 - near * 3.2); A(petr, t, { x: -1.45, z: z + 1.1, ry: .5 + .9 * J, y: J * .9, face: 'happy', aR: [-2.7 * J - .2, .2, -.2], aL: 'hips' }); cameraBig(t, a, b); kick(t, a + .2, .35); return; }
    const c = o.car || muscle; drive(c, -.15, z, 0, 0, t); A(petr, t, { x: 1.2, z: z + 1.5, ry: -.25, face: n ? 'happy' : 'sad', aR: n ? [-2.5 + wob(t, 11, .15), .2, -.2] : 'phone', aL: n ? 'hips' : 'rest', y: n ? hop : 0 });
    if (o.pal) A(o.pal, t, { x: -1.9, z: z + 1.3, ry: .3, face: n ? 'happy' : 'normal', aR: n ? [-2.5 + wob(t, 9, .15), .2, -.2] : 'cross', aL: n ? 'hips' : 'cross', y: n ? hop : 0 });
    if (n) { burst(bits, t, s + .05, -.1, .6, z - 2.5, 7, 11 + n, -1, .8); kick(t, s + .1, .28); } const Y = [.45, -.5, .42, -.3][n] + prog(t, s, e) * (n % 2 ? .35 : -.35), d = 9.6 - 1.1 * Math.exp(-Math.max(0, t - s) * 4) - prog(t, s, e) * .5; D.cam(.1 + d * Math.sin(Y), 1.5, z + d * Math.cos(Y), .1, 1.25, z, 42, t, .04 * Math.sin(Y)); };
  const cameraBig = (t, a, b) => { const k = smooth(prog(t, a, b)), Y = lerp(-.32, .22, k), d = lerp(13.2, 11.6, k); D.cam(d * Math.sin(Y), 2.2, z + d * Math.cos(Y), 0, 2.75, z, 42, t, 0); };
  const scene = t => { let n = 0; while (n < N.length && t >= N[n]) n++; const k = n ? smooth(prog(t, N[n - 1], N[n - 1] + .3)) : 1; if (k < 1) { world(t, moods[n - 1], n - 1); show(); } HIDE.forEach(h => { if (k < 1) h.g.visible = false; }); world(t, moods[n], n); D.composer.render();
    if (k < 1) { const x = (W + 500) * k - 500; ctx.save(); ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(x + 500, 0); ctx.lineTo(x, H); ctx.lineTo(-10, H); ctx.clip(); ctx.drawImage(GL, 0, 0); ctx.restore(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x + 500, 0); ctx.lineTo(x, H); ctx.stroke(); } else ctx.drawImage(GL, 0, 0); return true; };
  const ui = t => { let n = 0; while (n < N.length && t >= N[n]) n++; const first = N[0] ?? 1e9, end = [[0, steps.length ? steps[steps.length - 1][1] : 'home']];
    if (!o.big && t < first + .15) { const near = Math.min(9, ...steps.map(q => Math.abs(t - q[0] + .3))), fly = prog(t, first - .15, first + .12) ** 2; const Zm = o.zoom ? smooth(prog(t, steps[o.zoom][0] + .1, steps[o.zoom][0] + .5)) : 0; hand(540, lerp(2100, lerp(825, 500, Zm), back(prog(t, a, a + .42))) + fly * 1700, .99 + .76 * Zm + .04 * Math.max(0, 1 - near * 5), (o.tilt ?? -.035) + Math.sin(t * 2) * .012 - fly * .5, t, a, steps); }
    if (o.extra) o.extra(t, { a, b, N, steps, link });
    if (n && t < link) { const [w, m] = o.turns[n - 1], lab = (o.turns[n - 1][2] || w).toUpperCase(), c = Object.values(LOOK).find(q => q[0] === m) || ['', '#23c4ff', '#ff3d8f'], s = N[n - 1]; pop(540, 440, prog(t, s + .05, s + .22), () => { const p = fit(lab, 130, 760), w = (F(p), ctx.measureText(lab).width) + 110, g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, c[1]); g.addColorStop(1, c[2]); rr(-w / 2, -115, w, 180, 58, g, '#fff', 10); txt(lab, 0, 22, p, '#fff', 8); }, n % 2 ? -.04 : .04); }
    if (t >= link && N.length) { const k = back(prog(t, link - .05, link + .35)); hand(765, lerp(2100, 850, k), .72, .07 + Math.sin(t * 2.4) * .015, t, a, end); pop(285, 620, prog(t, link, link + .25), () => { txt('MAJ|5RP', 0, 0, 104, '#fff', 13); txt('REDUX', 0, 96, 112, '#ff3d5a', 14); txt('594 мода', 0, 176, 60, '#ffd23c', 9); }, -.05); }
    if (t >= link - .05) pop(540, 1235, prog(t, link - .05, link + .15), () => { const p = 1 + Math.sin(t * 11) * .04; ctx.scale(p, p); ctx.shadowColor = '#ffd23c'; ctx.shadowBlur = 50; rr(-440, -66, 880, 132, 66, '#ffd23c', '#11131c', 10); ctx.shadowBlur = 0; txt('ССЫЛКА В ПРОФИЛЕ', 0, 26, 76, '#11131c', 0); });
    if (o.noLink) return; rr(60, 256, 260, 66, 33, 'rgba(14,16,26,.9)'); txt('РЕКЛАМА', 190, 303, 40, '#ffd23c', 0); if (!(t >= link && N.length)) { rr(700, 150, 330, 84, 42, '#e0213c', '#fff', 5); txt('MAJ|5RP REDUX', 865, 207, 38, '#fff', 0); } };
  return { scene, ui: [a, b, ui], a, b, cues: [{ t: a + .05, k: 'whoosh' }, ...steps.flatMap(q => [{ t: q[0] - .3, k: 'pop' }, { t: q[0], k: 'whoosh', g: .4 }]), ...(N.length ? [{ t: N[0] - .65, k: 'riser' }] : []), ...N.map(t => ({ t: t + .05, k: 'impact' })), ...(o.noLink ? [] : [{ t: link, k: 'sparkle' }])] };
}

// ---------- shots ----------
const ROOM = { [BX]: D.hq, [CX]: D.court, [JX]: D.jail, [GX]: garage, [PX]: port };
// a shot: mood, place, fn(t, seconds since the cut, 0..1, put(person, dx, dz, pose)), camera [dx, y, dz, distance, yaw, pitch, options]
const sh = (m, x, z, fn, c) => (t, d, k) => { look(m, x, z); const C = typeof c === 'function' ? c(t, d, k) : c; ROOM[x] && (ROOM[x].visible = true); fn(t, d, k, (p, px, pz, o = {}) => A(p, t, { ...o, x: x + px, z: z + pz })); eye(t, x + C[0], C[1], z + C[2], C[3] * (C[3] < 4 ? 1.3 : C[3] < 6.6 ? 1.18 : 1), C[4] || 0, C[5] ?? .03, C[6]); };
const go = (m, v, z0, fn, c) => (t, d, k) => { const z = z0 + v * d; look(m, 0, z + 4); fn(t, d, k, z, v * d); const C = typeof c === 'function' ? c(t, d, k) : c; eye(t, C[0], C[1], z + C[2], C[3] * 1.12, C[4] || 0, C[5] ?? .05, { push: 0, ...C[6] }); };
const ask = (m, x, z, o = {}, more) => sh(m, x, z, (t, d, k, put) => { put(petr, 0, 0, { face: o.face || 'normal', aR: 'think', aL: 'cross', hy: Math.sin(t * 2.6) * .25, hz: .08, talk: 0, ...o }); more && more(t, d, k, put); }, [0, 1.42, 0, 3.3, .1, .02, { push: .05 }]);
const f = (i, w) => (tw(i, w) - L[i].a) / (L[i].b - L[i].a);
const head = (s, col) => word(s, .05, 2.3, col, 110, -.03, 430);
const cue = (i, fr, k, g) => ({ t: at(i, fr), k, ...(g ? { g } : {}) });
const talker = (face, o = {}) => ({ face, aR: 'open', aL: 'rest', talk: 1, ...o });
const callP = (m, x, z, face = 'scared') => sh(m, x, z, (t, d, k, put) => { put(petr, 0, 0, { face, aR: 'phone', hz: -.1 }); V3(phone, x - .44, 1.72, z + .12, 0, 1.4, .2); }, [0, 1.35, 0, 2.5, .15]);
const bossHQ = (face, c) => sh('hq', BX, -1.9, (t, d, k, put) => { put(boss, 0, 0, { face, aR: [-1.2 + wob(t, 9, .2), .1, -.6], aL: 'front', bx: .1 }); }, c);
const camOver = (a, b) => [a, b, t => { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#777'; ctx.fillRect(0, 0, W, H); ctx.restore(); ctx.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < H; y += 9) ctx.fillRect(0, y, W, 4); const y = (t * 500) % (H + 300) - 150; ctx.fillStyle = 'rgba(255,255,255,.09)'; ctx.fillRect(0, y, W, 90); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 6; for (const [x, yy, sx, sy] of [[70, 280, 1, 1], [1010, 280, -1, 1], [70, 1340, 1, -1], [1010, 1340, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, yy + 90 * sy); ctx.lineTo(x, yy); ctx.lineTo(x + 90 * sx, yy); ctx.stroke(); } if (Math.floor(t * 2) % 2) { ctx.fillStyle = '#ff2a3a'; ctx.beginPath(); ctx.arc(120, 345, 20, 0, 7); ctx.fill(); } txt('REC  КАМЕРА 3', 160, 362, 46, '#fff', 6, 'left'); txt('02:47:' + String(Math.floor(t * 1.0) % 60).padStart(2, '0'), 980, 1300, 46, '#fff', 6, 'right'); }];
const label = (s, i, a = 0, b = 1, col = '#ffd23c', px = 120) => word(s, at(i, a), at(i, b) + .1, col, px);
const timer = (a, b, from) => [a, b, t => { const s = Math.max(0, from - (t - a)), r = s < 10; pop(540, 400, prog(t, a, a + .2), () => { rr(-210, -100, 420, 170, 30, '#170406', '#ff2a3a', 8); txt('00:' + String(Math.ceil(s)).padStart(2, '0'), 0, 24, 130, r && Math.floor(t * 6) % 2 ? '#fff' : '#ff2a3a', 0); }); }];

const EPS = {
  1: () => { const ad = adv({ i: 5, big: 1, from: 'dull', steps: [['наш', 'feed', null], ['случайный', 'rndm', .26, .3]], turns: [['Другое', 'summer', 'ДРУГОЕ ДЕЛО']] }), z = -150;
    return { shots: [
      [0, 0, sh('day', 0, z, (t, d, k, put) => { put(petr, 0, 0, { rx: -1.5, y: .3, face: 'dizzy', aR: [-.2, 1.1, -.2], aL: [.1, .9, -.3], lR: [.1, .2], lL: [-.1, .1] }); drive(muscle, 2.2, z - 5 + d * 1.2, 0, d * 3, t); }, [0, .5, -.6, 5.2, .5, .75, { orbit: .6 }])],
      [0, f(0, 'Вчерашний'), sh('day', 0, z, (t, d, k, put) => { put(petr, 0, 0, { face: d > .8 ? 'scared' : 'dizzy', aR: [-2.5, .25, -2.1], aL: [-2.5, .25, -2.1], hz: wob(t, 4, .12) }); }, [0, 1.35, 0, 2.5, -.15])],
      [1, 0, sh('day', 0, z, (t, d, k, put) => { put(petr, 0, 0, { face: 'scared', aR: [-1.6, -.1, -.9], hx: .2 }); V3(phone, -.3 + wob(t, 50, .03), 1.45, z + .72, -.3, Math.PI, wob(t, 60, .15), 1.6); }, [-.1, 1.35, .2, 2.7, .3])],
      [2, 0, bossHQ('angry', [0, 1.5, 0, 3.6, .12])],
      [2, f(2, 'Найди'), bossHQ('angry', [0, 1.65, 0, 2.2, -.2])],
      [3, 0, callP('day', 0, z)],
      [4, 0, bossHQ('grin', [0, 1.72, 0, 1.75, .05, -.02, { push: .2 }])],
      [5, 0, ad.scene],
      [6, 0, sh('summer', 0, -190, (t, d, k, put) => { V3(skid, 0, 0, -183); put(petr, .9, 3 - d * 2.2, { ry: Math.PI - .2, ...run(t, 12, .6), bx: .3 }); police(t, -204, .8); }, [.2, 1.0, -2, 8.5, .2, .22])],
      [7, 0, ask('summer', 0, -195, {}, t => police(t, -200, .6, 2.6))], [8, 0, ask('summer', 0, -195, { aR: 'hips', aL: 'hips', face: 'happy' }, t => police(t, -200, .6, 2.6))]],
      over: [head('ДЕНЬ, КОТОРОГО НЕТ', '#fff'), label('БУДЕШЬ ТЫ', 4, .45, 1, '#ff4a5a')], cues: [cue(0, .05, 'birdies'), { t: L[1].a, k: 'dial' }, cue(4, .5, 'impact'), cue(6, .6, 'siren')], ad, pick: ['КОП', 'БОСС'], ask: ['КТО УГНАЛ?', 'пиши цифру в комментарии'] }; },

  2: () => { const ad = adv({ i: 4, from: 'day', tilt: .04, steps: [['подбираю', 'q1', .735, .687], ['стиль', 'q2', .5, .865], ['нужен', 'q3', .5, .865], ['показывает', 'q4', .5, .863]] }), z = -200; const desk = t => { V3(D.table, .1, 0, z + .75); };
    return { shots: [
      [0, 0, sh('day', 0, z, (t, d, k, put) => { police(t, z - 2.5, 1); put(cop, .55, .3, { face: 'angry', aR: [-1.5, 0, -.1], ry: -.35 }); put(petr, -.75, 0, { face: 'scared', aR: 'up', aL: 'up', ry: .3 }); }, [-.1, 1.25, 0, 4.3, .15])],
      [1, 0, sh('day', 0, z, (t, d, k, put) => { police(t, z - 2.5, 1); put(petr, 0, 0, talker('sad', { aL: 'open' })); }, [0, 1.35, 0, 2.5, -.2])],
      [2, 0, sh('day', 0, z, (t, d, k, put) => { police(t, z - 3, 1); put(cop, 0, 0, { face: 'angry', aR: 'hold', aL: 'hold' }); V3(book, .1, 1.18, z + .5, -.5, Math.PI, 0, .6); }, [0, 1.4, 0, 2.7, .2])],
      [2, f(2, 'Где'), sh('day', 0, z, (t, d, k, put) => { put(cop, 0, 0, { face: 'angry', bx: .25, aR: 'hips', aL: 'hips' }); }, [0, 1.6, .1, 1.7, .1])],
      [3, 0, sh('day', 0, z, (t, d, k, put) => { police(t, z - 3, .6); put(petr, 0, 0, { face: 'scared', hy: Math.sin(t * 5) * .3 }); }, [0, 1.5, 0, 2.0, 0, 0, { push: .25 }])],
      [4, 0, ad.scene],
      [5, 0, sh('summer', 0, z, (t, d, k, put) => { police(t, z - 3, .6); put(cop, 0, 0, { face: 'angry', bx: .15, hy: -.3, aR: 'hips', aL: 'hips' }); }, [0, 1.45, 0, 2.4, -.15])],
      [6, 0, sh('summer', 0, z, (t, d, k, put) => { police(t, z - 3, .6); put(petr, 0, 0, { face: 'grin', aR: 'phone' }); V3(phone, -.42, 1.72, z + .15, 0, 1.3, .2); }, [0, 1.45, 0, 2.3, .2])],
      [7, 0, sh('summer', 0, z, (t, d, k, put) => { police(t, z - 3, .3); put(cop, 0, 0, { face: 'happy', aR: 'pray', aL: 'pray', hz: .15 }); }, [0, 1.55, 0, 1.8, .1, 0, { push: .2 }])],
      [8, 0, sh('summer', 0, z, (t, d, k, put) => { police(t, z - 3, .3); put(cop, -.9, .2, { face: 'happy', aR: 'hold', aL: 'hold', hx: .35, ry: -.4 }); V3(phone, -.98, 1.25, z + .68, .8, Math.PI, 0, 1.3); put(petr, .7, .1, { face: 'scared', aR: 'hold', aL: 'hold', hx: .35 }); V3(book, .7, 1.12, z + .62, .7, 0, 0, .7); }, [0, 1.25, 0, 3.5, .05])],
      [8, f(8, 'На фото'), sh('eve', 0, -240, (t, d, k, put) => { drive(gold, 0, -240, .5, 0, t); put(racer, 1.7, .9, { face: 'grin', aR: 'up', aL: 'hips' }); }, [.5, 1.1, 0, 5.4, .2])],
      [9, 0, sh('summer', 0, z, (t, d, k, put) => { put(petr, 0, 0, { face: 'angry', aR: 'think', aL: 'cross' }); }, [0, 1.45, 0, 2.3, -.1, 0, { push: .2 }])],
      [9, f(9, 'один'), sh('eve', 0, -240, (t, d, k, put) => { put(racer, 0, 0, { face: 'grin', aR: 'cross', aL: 'cross', ry: Math.PI - Math.min(1, d * 2.2) * Math.PI }); drive(gold, .6, -243, 1.2, 0, t); }, [0, 1.5, 0, 2.5, 0, .02, { push: .2 }])]],
      over: [head('ПОДОЗРЕВАЕМЫЙ'), [at(8, f(8, 'На фото')), L[8].b + .15, t => { ctx.strokeStyle = '#fff'; ctx.lineWidth = 46; ctx.strokeRect(23, 23, W - 46, H - 46); txt('ВЕЩДОК №1', 540, 430, 92, '#ffd23c', 12); }]], cues: [cue(0, 0, 'siren'), cue(8, f(8, 'На фото'), 'stamp'), cue(9, f(9, 'один'), 'impact')], ad }; },

  3: () => { const ad = adv({ i: 4, big: 1, from: 'day', steps: [['настройки', 'pc', .735, .762]], turns: [['на максимум', 'day', 'МАКСИМУМ ФПС'], ['на красоту', 'neon', 'КРАСИВО']] }), chase = (o = {}) => (t, d, k, z, s) => { ride(muscle, t, -1.1, z - 7, wob(t, 2, .05), s, [petr, { face: o.pf || 'angry' }], null, { roll: wob(t, 3, .03) }); ride(D.black, t, 1.1, z + 1, wob(t, 2.3, .07), s, [racer, { face: o.rf || 'grin' }], null, { roll: wob(t, 2.6, .05) }); D.puff(t, 1.1, z + 1, -1, .8); };
    return { shots: [
      [0, 0, sh('day', 0, -200, (t, d, k, put) => { const g = prog(d, .8, 2.6) ** 2 * 30; ride(D.black, t, .9, -200 - g, Math.PI - (1 - prog(d, .5, .9)) * 2.4, g, [racer, { face: d < .7 ? 'scared' : 'grin' }], null, { pitch: d > .6 && d < 1.4 ? -.06 : 0 }); if (d > .5) D.puff(t, .9, -198 - g, 1, 1.1); put(petr, -1.1, 2.2, { face: 'scared', ry: d < .8 ? .9 : 2.6, aR: [-1.5, .2, 0] }); }, [.1, 1.3, .5, 6.4, -.1, .1])],
      [1, 0, go('day', 24, -400, chase(), [0, 1.3, -6, 6, .5, .1])],
      [2, 0, go('day', 24, -330, chase(), [1.1, 1.35, 1, 4.4, -.35, .1])],
      [3, 0, (t, d, k) => go('dull', 14, -300, chase({ pf: 'sad' }), [-1, 1.35, -7, 4.2, .3, .1])(t, Math.floor(d * 2.6) / 2.6, k)],
      [4, 0, ad.scene],
      [5, 0, sh('neon', 0, -260, (t, d, k, put) => { const g = (1 - out3(prog(d, 0, .7))) * 9; drive(D.black, 1.6, -260, .3, 0, t); drive(muscle, -1.7, -262 - g, .5, g, t, { roll: .05 * prog(g, 0, 3) }); put(racer, .9, 2.2, { face: 'scared', aR: 'up', aL: 'up', ry: -.4 }); put(petr, -.5, 2.0, talker('angry', { ry: .6, aR: [-1.5, -.1, 0] })); }, [.1, 1.25, 1.5, 4.2, .1])],
      [6, 0, sh('neon', 0, -260, (t, d, k, put) => { drive(D.black, 1.6, -263, .3, 0, t); put(racer, 0, 0, { face: 'scared', aR: 'pray', aL: 'pray' }); }, [0, 1.4, 0, 2.3, .15])],
      [6, f(6, 'сфоткался'), sh('eve', 0, -240, (t, d, k, put) => { drive(gold, 0, -240, .5, 0, t); put(racer, 1.6, 1.2, { face: 'grin', aR: 'up', aL: 'hips', hz: .2 }); }, [.6, 1.2, 0, 4.6, .2])],
      [7, 0, sh('neon', 0, -260, (t, d, k, put) => { drive(D.black, 1.6, -263, .3, 0, t); put(racer, .35, 0, { face: 'normal', aR: 'open', ry: -.3 }); put(petr, -.7, -.1, { face: 'scared', ry: .5, aR: 'think', aL: 'cross' }); }, [-.1, 1.35, 0, 3.1, -.1])],
      [8, 0, ask('neon', 0, -260, {}, (t, d, k, put) => put(racer, 1.1, -1.6, { face: 'scared', aR: 'pray', aL: 'pray' }))], [9, 0, ask('neon', 0, -260, { face: 'happy', aR: 'hips', aL: 'hips' }, (t, d, k, put) => put(racer, 1.1, -1.6, { face: 'happy', aR: [-2.6 + wob(t, 9, .3), .3, 0] }))]],
      over: [head('НЕВИНОВНЫЕ НЕ БЕГУТ'), word('3 КАДРА В СЕКУНДУ', L[3].a + .4, L[3].b + .05, '#ff5a5a', 96), [at(6, f(6, 'сфоткался')), L[6].b + .1, t => { ctx.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - (t - at(6, f(6, 'сфоткался'))) * 4)})`; ctx.fillRect(0, 0, W, H); }]], cues: [{ t: .5, k: 'engine' }, cue(0, .5, 'screech'), cue(1, .1, 'engine'), cue(5, 0, 'screech'), cue(6, f(6, 'сфоткался'), 'pop')], ad, pick: ['ВРЁТ', 'НЕ ВРЁТ'], ask: ['ВЕРИШЬ ГОНЩИКУ?', 'пиши цифру в комментарии'] }; },

  4: () => { const i = 5, t0 = tw(i, 'Двигаю'), was = tw(i, 'Было'), now = tw(i, 'Стало'), all = tw(i, 'Свет'), z = -300;
    const car_ = t => { drive(gold, -.1, z, .55, 0, t); A(petr, t, { x: 1.5, z: z + 1.4, ry: -.3, face: t > now ? 'happy' : 'normal', aR: t > now ? 'up' : [-1.5, .1, 0], aL: 'hips' }); eye(t, .1, 1.35, z, 7.6 - prog(t, t0, L[i].b) * .8, .15 + prog(t, t0, L[i].b) * .3, .04, { push: 0 }); };
    const X = t => t < was ? lerp(.5, .5, 0) + .1 * Math.sin((t - t0) * 7) : t < now ? lerp(.5, .9, smooth(prog(t, was, was + .3))) : lerp(.9, .0, smooth(prog(t, now, now + .45)));
    const ad = adv({ i, from: 'dull', steps: [['свой', 'make', .26, .762], ['Двигаю', 'kino', null]] }), sc0 = ad.scene, ui0 = ad.ui[2];
    ad.scene = t => { if (t < t0 + .35) return sc0(t); const x = X(t) * W; const M = t < all ? 'summer' : ['eve', 'neon', 'summer'][Math.min(2, Math.floor((t - all) / .5))]; look('dull', 0, z); car_(t); show(); look(M, 0, z); car_(t); D.composer.render(); if (x < W) ctx.drawImage(GL, x, 0, W - x, H, x, 0, W - x, H); if (x > 2 && x < W) { ctx.fillStyle = '#fff'; ctx.fillRect(x - 6, 0, 12, H); ctx.beginPath(); ctx.arc(x, 900, 56, 0, 7); ctx.fill(); ctx.fillStyle = '#11131c'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 14, 872); ctx.lineTo(x + s * 38, 900); ctx.lineTo(x + s * 14, 928); ctx.fill(); } } return true; };
    ad.ui[2] = t => { if (t < t0 + .5) { ctx.save(); if (t > t0 + .25) hand(540, 825 + 2000 * prog(t, t0 + .25, t0 + .5) ** 2, .99, -.035, t, ad.a, [[0, 'kino']]); else ui0(t); ctx.restore(); if (t < t0 + .25) return; } if (t > t0 + .4) { const x = X(t) * W; if (x > 260) pop(Math.min(200, x / 2), 440, prog(t, t0 + .4, t0 + .55), () => { rr(-130, -60, 260, 100, 34, '#11131c', '#fff', 6); txt('БЫЛО', 0, 16, 64, '#fff', 0); }); if (x < W - 200) pop(Math.max(860, (x + W) / 2), 440, prog(t, t0 + .4, t0 + .55), () => { rr(-150, -60, 300, 100, 34, '#ff3d5a', '#fff', 6); txt('СТАЛО', 0, 16, 64, '#fff', 0); }); }
      if (t > ad.link) ui0(t); else { rr(60, 256, 260, 66, 33, 'rgba(14,16,26,.9)'); txt('РЕКЛАМА', 190, 303, 40, '#ffd23c', 0); } };
    ad.link = lk(i) - .05; const u = ad.ui[2]; ad.ui[2] = t => { if (t > ad.link) { pop(540, 620, prog(t, ad.link, ad.link + .25), () => { txt('MAJ|5RP', 0, 0, 130, '#fff', 14); txt('REDUX', 0, 116, 140, '#ff3d5a', 15); }, -.04); pop(540, 1270, prog(t, ad.link, ad.link + .2), () => { const p = 1 + Math.sin(t * 11) * .04; ctx.scale(p, p); rr(-440, -66, 880, 132, 66, '#ffd23c', '#11131c', 10); txt('ССЫЛКА В ПРОФИЛЕ', 0, 26, 76, '#11131c', 0); }); rr(60, 256, 260, 66, 33, 'rgba(14,16,26,.9)'); txt('РЕКЛАМА', 190, 303, 40, '#ffd23c', 0); } else u(t); };
    ad.cues.push({ t: was, k: 'whoosh' }, { t: now + .05, k: 'impact' }, { t: now - .6, k: 'riser' });
    const law = (face, o = {}, c = [0, 1.45, 0, 2.5, .15]) => sh('hq', BX, -1.9, (t, d, k, put) => { put(lawyer, 0, 0, { face, aR: 'open', aL: 'front', ...o }); D.tickets.slice(0, 5).forEach((g, j) => V3(g, BX - .9 + j * .13, 1.1 + j * .012, -.95, -1.45, 0, j * .3, .8)); }, c);
    return { shots: [
      [0, 0, law('grin', {}, [0, 1.35, 0, 3.4, .25])],
      [1, 0, sh('hq', BX, .8, (t, d, k, put) => { put(petr, 0, 0, talker('scared', { aL: 'open' })); }, [0, 1.35, 0, 2.5, -.2])],
      [2, 0, law('grin', { aR: [-1.3, -.2, -1.2], hx: .1 }, [0, 1.6, 0, 1.9, -.1])],
      [3, 0, sh('hq', BX, .8, (t, d, k, put) => { put(petr, 0, 0, talker('angry', { aL: 'hips' })); D.tickets.slice(0, 6).forEach((g, j) => toss(g, Math.max(0, d - j * .12), BX - .6 + j * .25, 2.6, 1.3, 0, 0, 0, 2, .05)); }, [0, 1.35, 0, 2.6, .2])],
      [4, 0, law('normal', { aR: 'front' })],
      [4, f(4, 'фото'), sh('murk', 0, z, t => { drive(gold, 0, z, .5, 0, t); }, [0, 1, 0, 7.5, .2])],
      [5, 0, ad.scene],
      [6, 0, sh('summer', 0, z, (t, d) => { drive(gold, 0, z, .5, 0, t); A(friend, t, { x: 1.55, z: z + .9, ry: -.35, face: d > 1.4 ? 'scared' : 'grin', hy: d > 1.4 ? -.5 : 0, aR: 'hips', aL: d > 1.4 ? 'up' : 'rest' }); }, [.5, 1.3, .4, 6.0, .1, .05, { push: .35 }])],
      [7, 0, law('grin', { aR: [-1.4, .2, -.9], aL: 'hips' }, [0, 1.6, 0, 1.9, .1, 0, { push: .2 }])]],
      bills: [[at(0, .45), 'КОНСУЛЬТАЦИЯ', -50000, 'СЧЁТ '], [at(2, .6), 'ЗА ВОПРОС', -50000, 'СЧЁТ '], [at(4, .85), 'ЗА ПРОСМОТР', -50000, 'СЧЁТ '], [at(7, .6), 'ЗА ЗЕЛЁНУЮ КЕПКУ', -100000, 'СЧЁТ ']], over: [[.05, at(0, .42), t => pop(540, 430, prog(t, .05, .3), () => txt('ДОРОГОЙ АДВОКАТ', 0, 0, 104, '#fff', 15), -.03)]], cues: [cue(6, .7, 'riser')], ad }; },

  5: () => { const ad = adv({ i: 5, from: 'eve', tilt: .05, pal: friend, steps: [['топ недели', 'top', .5, .955]], extra: (t, { a, steps }) => { const s = tw(5, 'накидали'); for (let j = 0; j < 9; j++) { const d = t - s - j * .13; if (d > 0 && d < 1.3) { ctx.globalAlpha = 1 - prog(d, .9, 1.3); pop(210 + (j * 271) % 700, 1150 - d * 560, d / .15, () => { ctx.fillStyle = '#ff3d5a'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, 42); ctx.bezierCurveTo(-80, -10, -50, -70, 0, -30); ctx.bezierCurveTo(50, -70, 80, -10, 0, 42); ctx.stroke(); ctx.fill(); }, Math.sin(j) * .3); ctx.globalAlpha = 1; } } } }), z = -120;
    const two = (fa, pa, c) => sh('eve', 0, z, (t, d, k, put) => { put(friend, .65, 0, { ry: -.4, ...fa }); put(petr, -.7, 0, { ry: .45, ...pa }); }, c);
    return { shots: [
      [0, 0, sh('eve', 0, z, (t, d, k, put) => put(friend, 0, 0, { face: 'grin', aR: 'hips', aL: [-2.0, .5, -.5 + wob(t, 9, .2)] }), [0, 1.35, 0, 2.7, .2, -.04])],
      [1, 0, two({ face: 'normal', aR: 'cross', aL: 'cross' }, talker('normal', { aR: 'hips' }), [0, 1.3, 0, 3.6, -.1])],
      [1, f(1, 'фото'), sh('eve', 0, -240, (t, d, k, put) => { drive(gold, 0, -240, .5, 0, t); put(friend, 1.6, 1.2, { face: 'grin', aR: 'up', aL: 'up' }); }, [.6, 1.2, 0, 4.8, .2])],
      [2, 0, sh('eve', 0, z, (t, d, k, put) => put(friend, 0, 0, { face: 'scared', aR: 'front', aL: 'front', hy: wob(t, 16, .3) }), [0, 1.5, 0, 2.0, 0])],
      [3, 0, sh('eve', 0, z, (t, d, k, put) => { put(petr, 0, 0, talker('grin', { aR: [-1.5, 0, -.3], aL: 'hips' })); V3(passport, -.36, 1.2, z + .78, 0, wob(t, 3, .25), 0, .9); }, [-.15, 1.45, 0, 2.5, .1])],
      [4, 0, sh('eve', 0, z, (t, d, k, put) => { put(friend, 0, 0, { face: 'angry', aR: 'hold', aL: 'hold', hx: .3, y: Math.abs(Math.sin(t * 9)) * .06 }); V3(phone, 0, 1.25, z + .66, .8, Math.PI, 0, 1.4); }, [0, 1.4, 0, 2.4, -.15])],
      [5, 0, ad.scene],
      [6, 0, sh('eve', 0, z, (t, d, k, put) => { put(friend, 0, 0, { face: 'happy', aR: 'hold', aL: 'hold', hx: d < 1.5 ? .35 : 0 }); V3(phone, 0, 1.25, z + .66, .8, Math.PI, 0, 1.4); }, [0, 1.4, 0, 2.4, .2])],
      [7, 0, sh('eve', GX, 0, (t, d) => { garage.visible = true; drive(gold, GX, lerp(3, -1.4, smooth(prog(d, 0, 1.6))), Math.PI, d * 3, t); A(vika, t, { x: GX + 1.6, z: .4, face: 'scared', ry: -.5, aR: 'up', aL: 'hips' }); }, [.1, 1.3, -1, 9.6, .05, .1])],
      [8, 0, sh('eve', 0, z, (t, d, k, put) => put(petr, 0, 0, { face: 'sad', aR: 'think', aL: 'cross' }), [0, 1.5, 0, 2.2, .1, 0, { push: .2 }])],
      [9, 0, ask('eve', 0, z, {}, (t, d, k, put) => put(friend, 1.3, -1.6, { face: 'happy', hx: .35, aR: 'hold', aL: 'hold' }))], [10, 0, ask('eve', 0, z, { face: 'angry', aR: 'hips', aL: 'hips' }, t => drive(muscle, -1.2, z - 3, .4, 0, t))]],
      over: [head('ДРУГ АДМИНА')], cues: [cue(2, 0, 'boing'), cue(3, .3, 'stamp'), cue(8, .3, 'impact'), cue(10, .4, 'engine')], ad, pick: ['К ВИКЕ', 'СДАТЬ БОССУ'], ask: ['ВИКА ВОРОВКА?', 'пиши цифру в комментарии'] }; },

  6: () => { const ad = adv({ i: 5, big: 1, from: 'day', steps: [['ганпаки', 'guns', null], ['Тыкай', 'motd', .28, .3]], base: null }), gar = (fn, c) => sh('day', GX, 0, (t, d, k, put) => { garage.visible = true; fn(t, d, k, put); }, c);
    return { shots: [
      [0, 0, gar((t, d, k, put) => put(vika, 0, -2.6, { face: 'scared', aR: [-1.4, 1.2, 0], aL: [-1.4, 1.2, 0] }), [0, 1.35, -2.6, 4.3, .15])],
      [1, 0, gar((t, d, k, put) => put(petr, 0, 0, { face: 'grin', aR: 'hips', aL: 'hips', bx: .1 }), [0, 1.4, 0, 2.4, -.2])],
      [2, 0, gar((t, d, k, put) => { put(vika, .5, -1, { face: 'angry', aR: 'open', aL: 'hips', ry: -.3 }); put(petr, -.9, -.6, { ry: 2.2, face: 'normal' }); }, [0, 1.35, -1, 3.5, .1])],
      [3, 0, gar((t, d, k, put) => put(petr, 0, 0, talker('scared', { hz: .2 })), [0, 1.5, 0, 2.0, .1])],
      [4, 0, gar((t, d, k, put) => put(vika, 0, -1, { face: 'sad', aR: 'rest', aL: 'rest', hx: .1 }), [0, 1.55, -1, 1.7, 0, 0, { push: .25 }])],
      [5, 0, ad.scene],
      [6, 0, gar((t, d, k, put) => { put(petr, 0, .6, { face: d < 1.7 ? 'happy' : 'scared', aR: 'hold', aL: 'hold', hx: d < 1.7 ? .4 : 0, hy: d < 1.7 ? 0 : -.8 }); V3(phone, GX, 1.25, 1.26, .8, Math.PI, 0, 1.4); }, [0, 1.35, .6, 2.9, .2])],
      [7, 0, gar((t, d, k, put) => { put(petr, 0, 1.5, { ry: Math.PI, face: 'scared', aR: 'up', aL: 'up' }); D.puff(t, GX, -2, 1, .8); }, [0, 1.3, -1, 7.4, .1, .12])],
      [8, 0, gar((t, d, k, put) => { put(petr, 0, 0, { face: 'scared', aR: 'hold', aL: 'hold', hx: .3, bx: .15 }); V3(note, GX, 1.2, .62, -.9, 0, .05, 1.1); }, [0, 1.35, .2, 2.5, .1, .15])],
      [8, f(8, 'мой'), gar((t, d, k, put) => put(petr, 0, 0, { face: 'scared', hy: wob(t, 20, .06) }), [0, 1.6, 0, 1.6, 0, 0, { push: .3 }])]],
      over: [head('НЕ ОТКРЫВАЙ', '#ff5a5a'), [at(4, .05), L[4].b + .55, t => { ctx.fillStyle = `rgba(0,0,0,${.45 * prog(t, at(4, .05), at(4, .9))})`; ctx.fillRect(0, 0, W, H); }], [at(8, 0), at(8, f(8, 'мой')), t => pop(540, 1060, prog(t, at(8, .1), at(8, .25)), () => { rr(-340, -190, 680, 340, 16, '#fffdf2', '#d6cfae', 6); for (let j = 0; j < 4; j++) { ctx.fillStyle = '#b9d3ea'; ctx.fillRect(-310, -100 + j * 70, 620, 4); } txt('Не ищи вора.', 0, -60, 82, '#24407e', 0); txt('Тебе не', 0, 30, 82, '#24407e', 0); txt('понравится.', 0, 115, 82, '#24407e', 0); }, -.05)]], cues: [cue(0, .3, 'riser'), cue(4, .1, 'impact'), cue(6, .7, 'engine'), cue(7, .7, 'scratch'), cue(8, f(8, 'мой'), 'impact')], ad }; },

  7: () => { const ad = adv({ i: 4, from: 'night', tilt: -.05, steps: [['поиске', 'search', .5, .44]], turns: [['Смотрите', 'neon', 'НЕОН']], base: (t, m, n, s, e) => { const z = -80; look(m, 0, z); V3(stand, 0, 0, z - 1.2); A(petr, t, { x: 0, z, face: n ? 'happy' : 'scared', aR: n ? [-2.7, .25, 0] : 'hold', aL: n ? [-2.7, .25, 0] : 'hold', y: n ? Math.abs(Math.sin(t * 8)) * .15 : 0 }); if (n) { neonGun(0, 2.55 + Math.abs(Math.sin(t * 8)) * .15, z, wob(t, 6, .2)); burst(bits, t, s + .05, 0, 2.6, z, 7, 5, 1, 1.1); } eye(t, 0, n ? 2.0 : 1.3, z, n ? 6.8 : 4.4, n ? lerp(-.3, .3, prog(t, s, e)) : .2, .03, { push: 0 }); } }), z = -80;
    const crowd = (t, dz, fc, mv) => foes.slice(0, 20).forEach((p, j) => A(p, t + j * .37, { x: (j % 5 - 2) * 1.15 + rnd(j) * .3, z: z + dz - Math.floor(j / 5) * 1.5, face: fc, ...(mv ? run(t + j, 15, .8) : { aR: j % 2 ? 'cross' : 'hips', aL: j % 2 ? 'cross' : 'hips' }), ry: mv ?? 0 }));
    return { shots: [
      [0, 0, sh('night', 0, z, (t, d) => crowd(t, -3 + d * .6, 'angry'), [0, 1.5, -3, 7.5, .25, .16, { orbit: .3 }])],
      [1, 0, sh('night', 0, z, (t, d, k, put) => { V3(stand, 0, 0, z); put(petr, 0, 1.0, { face: 'scared', y: -.35, lR: [-1.2, 1.9], lL: [-1.2, 1.9], aR: 'hold', aL: 'hold', hy: Math.sin(t * 4) * .5 }); }, [0, 1.25, .6, 4.2, .2])],
      [2, 0, bossHQ('angry', [0, 1.6, 0, 1.9, .1, 0, { push: .25 }])],
      [3, 0, sh('night', 0, z, (t, d, k, put) => { V3(stand, 0, 0, z + 2); crowd(t, -3, 'angry'); put(petr, 0, 3.0, { face: 'scared', y: -.35, lR: [-1.2, 1.9], lL: [-1.2, 1.9], aR: 'phone' }); }, [0, 1.5, 1, 6.5, .1, .15])],
      [4, 0, ad.scene],
      [5, 0, go('neon', -7, -60, (t, d, k, zz) => { foes.slice(0, 14).forEach((p, j) => A(p, t + j, { x: (j % 5 - 2) * 1.1, z: zz - 2 - Math.floor(j / 5) * 1.6, face: 'happy', ...run(t + j), ry: Math.PI })); A(petr, t, { x: 1.9, z: zz + 2 + d * 9, face: 'scared', ...run(t, 17, 1.1) }); }, [.4, 1.3, 0, 7.5, .2, .12])],
      [6, 0, sh('neon', 0, -40, (t, d, k, put) => { const hit = d > .35; put(petr, hit ? -.45 : -2 + d * 4, .3, { ry: hit ? .9 : 1.5, face: hit ? 'dizzy' : 'scared', ...(hit ? { aR: 'up' } : run(t)) }); put(judge, .55, 0, { face: 'angry', ry: -.4, bz: hit ? .08 * Math.exp(-(d - .35) * 4) : 0 }); if (hit) burst(bits, t, t - d + .35, 0, 1.2, -39.8, 4, 9, 0, .6); kick(t, t - d + .35, d > .35 ? .5 : 0); }, [0, 1.3, 0, 3.6, 0])],
      [7, 0, sh('neon', 0, -40, (t, d, k, put) => { put(judge, 0, 0, { face: 'normal', aR: [-1.4, .1, -.2], aL: 'rest' }); V3(summons, -.2, 1.12, -39.25, 0, .1, 0, 1.2); }, [0, 1.45, 0, 2.4, .1])],
      [8, 0, ask('neon', 0, -40, { face: 'sad' }, (t, d, k, put) => put(judge, .85, -.35, { face: 'angry', aR: [-1.3, .5, 0], ry: -.5 }))], [9, 0, ask('neon', 0, -40, { face: 'scared', aR: 'up' }, (t, d, k, put) => put(judge, .85, -.35, { face: 'grin', aR: [-1.3, .5, 0], ry: -.5 }))]],
      over: [head('ОДИН ПРОТИВ 20'), label('ТИХО', 1, f(1, 'сидеть'), 1, '#fff', 90)], cues: [cue(2, 0, 'dial'), cue(3, .2, 'scratch'), cue(6, .3, 'thud'), cue(7, .4, 'stamp')], ad, pick: ['В СУД', 'БЕЖАТЬ'], ask: ['ЧТО ДЕЛАТЬ ПЕТРУ?', 'пиши цифру в комментарии'] }; },

  8: () => { const ad = adv({ i: 6, big: 1, from: 'day', steps: [['персонаж', 'pers', .54, .3]], turns: [['Восемьдесят', 'summer', '80 МОДОВ']] }), ct = (fn, c) => sh('court', CX, 0, (t, d, k, put) => { fn(t, d, k, put); }, c), jd = (face, c, o = {}) => ct((t, d, k, put) => { put(judge, 0, -2.5, { y: .72, face, aR: [-1.5 - Math.abs(wob(t, 9, .4)), 0, -.3], aL: 'front', ...o }); V3(gavel, CX - .62, 2.0 + Math.abs(wob(t, 9, .15)), -1.75, .2, 0, 0); }, c);
    return { shots: [
      [0, 0, jd('angry', [0, 2.0, -2.5, 4.6, .15])],
      [1, 0, ct((t, d, k, put) => put(petr, 0, .5, talker('sad', { aL: 'open' })), [0, 1.35, .5, 2.5, -.2])],
      [2, 0, jd('normal', [0, 2.2, -2.5, 2.9, -.1], { aL: 'hold' })],
      [2, f(2, 'оранжевой'), ct((t, d, k, put) => put(petr, 0, .5, { face: 'scared', hx: .55, aR: 'rest' }), [0, 1.15, .5, 1.9, 0, 0, { push: .25 }])],
      [3, 0, ct((t, d, k, put) => put(petr, 0, .5, talker('angry', { aR: 'up', aL: 'open' })), [0, 1.4, .5, 2.4, .2])],
      [4, 0, jd('angry', [0, 2.2, -2.5, 2.4, .1])],
      [5, 0, ct((t, d, k, put) => { [lawyer, friend, cop, racer].forEach((p, j) => put(p, [-2.1, -1.2, 1.2, 2.1][j], -.2, { face: 'normal', ry: [.6, .5, -.5, -.6][j], aR: 'cross', aL: 'cross' })); put(petr, 0, .5, { face: 'sad', aR: [lerp(0, -3, back(prog(d, .2, .6))), .12, 0] }); }, [0, 1.35, 0, 5.2, 0, .06])],
      [6, 0, ad.scene],
      [7, 0, jd('angry', [0, 2.2, -2.5, 2.7, -.15], { hy: .35 })],
      [8, 0, ct((t, d, k, put) => put(agent, 0, .5, { face: (Math.sin(t * 24) > 0 ? 'normal~' : 'normal'), aR: 'hips', aL: 'hips' }), [0, 1.35, .5, 2.6, .15])],
      [8, f(8, 'вышел'), jd('normal', [0, 2.25, -2.5, 2.0, 0], { aR: 'think' })],
      [9, 0, ct((t, d, k, put) => { put(cop, .95, .3, { face: 'grin', ry: -.6, aR: 'front' }); put(agent, 0, .5, { ry: Math.PI - .35, face: 'scared' }); V3(price, CX - .09, 1.2, .5 + .24, 0, -.35, .12, 1.15); }, [0, 1.35, .4, 3.0, .05])]],
      over: [head('СУД НАД ПЕТРОМ')], bills: [[at(6, f(6, 'С тебя')), 'ЗА СОВЕТ', -50000, 'СЧЁТ ']], cues: [cue(0, .05, 'stamp'), cue(0, .2, 'stamp'), cue(4, .1, 'stamp'), cue(5, .4, 'boing'), cue(9, .6, 'impact')], ad }; },

  9: () => { const ad = adv({ i: 4, from: 'day', steps: [['Открываю', 'card', null], ['отправить', 'revs', null], ['Мод улетает', 'revs', .5, .83]], extra: (t, { link }) => { const s = tw(4, 'улетает') + .25, d = t - s; if (d > 0) { const k = smooth(prog(d, 0, .9)), x = lerp(540, 860, k), y = lerp(860, 420, k) - Math.sin(k * 3.14) * 160; ctx.save(); ctx.translate(x, y); ctx.rotate(lerp(0, .12, k)); ctx.scale(lerp(.9, .62, k), lerp(.9, .62, k)); rr(-250, -210, 500, 400, 36, '#1d6f4a', '#fff', 8); ctx.beginPath(); ctx.roundRect(-226, -186, 452, 282, 22); ctx.save(); ctx.clip(); ctx.drawImage(IMG.card, 32, 152, 620, 386, -226, -186, 452, 282); ctx.restore(); txt('Лови мод!', -220, 158, 54, '#fff', 0, 'left'); ctx.restore(); } } }), cl = (fn, c, m = 'cell') => sh(m, JX, 0, (t, d, k, put) => fn(t, d, k, put), c);
    return { shots: [
      [0, 0, cl((t, d, k, put) => { V3(bars, JX, 0, 1.4); put(petr, 0, .9, { face: 'sad', aR: [-1.6, .2, -.6], aL: [-1.6, .2, -.6] }); }, [0, 1.35, .9, 3.8, .1])],
      [1, 0, cl((t, d, k, put) => put(friend, -1.6, -.3, { face: 'happy', ...D.SIT, y: -.05, aR: [-2.4 + wob(t, 9, .3), .3, 0] }), [-1.5, 1.0, -.3, 2.9, .25])],
      [2, 0, cl((t, d, k, put) => put(petr, .3, 0, talker('sad', { ry: -.3 })), [.3, 1.4, 0, 2.3, -.1])],
      [3, 0, cl((t, d, k, put) => { put(friend, -.6, 0, { face: 'grin', ry: .4, aR: [-1.9, .2, -1.7] }); put(petr, .7, 0, { face: 'normal', ry: -.5, aR: 'think', aL: 'cross' }); }, [0, 1.35, 0, 3.2, 0])],
      [4, 0, ad.scene],
      [5, 0, sh('day', 0, -200, (t, d, k, put) => { police(t, -203, .4); put(cop, 0, 0, { face: d < 1.2 ? 'normal' : 'happy', aR: 'hold', aL: 'hold', hx: .3 }); V3(phone, 0, 1.25, -199.34, .8, Math.PI, 0, 1.4); }, [0, 1.45, 0, 2.2, .1, 0, { push: .2 }])],
      [6, 0, cl((t, d, k, put) => { V3(bars, JX - prog(d, .9, 1.6) * 2.6, 0, 1.0); put(cop, .9, 1.5, { face: 'happy', ry: -.4, aR: [-1.3, .6, 0] }); put(petr, -.5, .1, { face: d > 1.2 ? 'scared' : 'normal' }); }, [.1, 1.35, .6, 4.0, .1])],
      [7, 0, sh('night', 0, -210, (t, d, k, put) => { police(t, -214, .6); put(petr, 0, 0, { face: 'scared', aR: 'hold', aL: 'hold', hx: .3 }); V3(phone, 0, 1.25, -209.34, .8, Math.PI, 0, 1.4); }, [0, 1.4, 0, 2.5, .15])],
      [8, 0, sh('murk', PX, 0, (t, d) => { port.visible = true; A(vika, t, { x: PX + .2, z: -3.4, face: 'normal', ry: Math.PI - d * .5 }); }, [0, 1.5, -3, 7.5, .1, .06, { push: .3 }])]],
      over: [head('ДВЕРЬ ЗАПЕРТА'), [L[8].a, L[8].b + .8, t => pop(540, 470, prog(t, L[8].a, L[8].a + .2), () => { rr(-420, -120, 840, 220, 44, '#1c2430', '#5fe3d6', 7); txt('Вика', -380, -50, 52, '#5fe3d6', 0, 'left'); txt('Приходи один', -380, 46, 84, '#fff', 0, 'left'); })]], cues: [cue(0, .1, 'cuffs'), cue(4, f(4, 'улетает') + .1, 'whoosh'), cue(5, .1, 'sparkle'), cue(6, .5, 'scratch'), cue(7, .6, 'dial'), cue(8, .2, 'riser')], ad }; },

  10: () => { const ad = adv({ i: 6, big: 1, from: 'night', steps: [['мод дня', 'motd', .5, .56]], turns: [['Завтра', 'neon', 'КАЖДЫЙ ДЕНЬ НОВЫЙ'], ['страшно', 'summer', 'НЕ СТРАШНО']] }), pt = (fn, c, m = 'murk') => sh(m, PX, 0, (t, d, k, put) => { port.visible = true; fn(t, d, k, put); }, c);
    return { shots: [
      [0, 0, pt((t, d, k, put) => put(petr, 0, -1, { ry: Math.PI + .2, face: 'scared' }), [0, 1.5, -2, 8, .15, .1, { push: .2 }])],
      [1, 0, pt((t, d, k, put) => { put(petr, 0, 0, { face: 'scared', hy: Math.sin(t * 3) * .5, aR: 'pray', aL: 'pray' }); A(admin, t, { x: PX + .9, z: -2.6, face: 'normal' }); }, [0, 1.45, 0, 2.6, -.1])],
      [2, 0, pt((t, d, k, put) => { const w = Math.sin(d * 4); put(petr, 0, -1 + d * .6, { face: 'scared', lR: [w * .5, .3], lL: [-w * .5, .3], aR: 'hold', aL: 'hold' }); A(admin, t, { x: PX + .5, z: -2.3 + d * .6, face: 'grin' }); }, [0, 1.3, 0, 3.7, .1, .03, { push: .25 }])],
      [3, 0, pt((t, d, k, put) => { put(admin, 0, 0, { face: 'scared', aR: 'up', aL: 'up', y: .1 }); kick(t, t - d, .7 * Math.exp(-d * 5)); }, [0, 1.6, 0, 1.55, 0, 0, { push: -.1 }], 'night')],
      [4, 0, pt((t, d, k, put) => { put(petr, 0, 0, { face: 'scared', y: Math.max(0, Math.sin(prog(d, 0, .5) * Math.PI)) * .6, aR: 'up', aL: 'up' }); }, [0, 1.5, 0, 2.9, .1], 'night')],
      [5, 0, pt((t, d, k, put) => { put(admin, .5, 0, { face: 'normal', ry: -.3, aR: 'open', aL: 'hips' }); put(petr, -.7, 0, { face: 'sad', ry: .5, aR: 'pray', aL: 'pray' }); }, [0, 1.35, 0, 3.5, .1], 'night')],
      [6, 0, ad.scene],
      [7, 0, pt((t, d, k, put) => { put(admin, 0, 0, { face: 'normal', aR: [-1.9, .9, 0], aL: 'hips' }); box_cam(PX - 1.7, 3.0, -.3, t); }, [-.5, 1.9, 0, 4.0, .1], 'night')],
      [8, 0, pt((t, d, k, put) => { put(petr, -.35, 0, { face: d < 1.1 ? 'normal' : 'scared', aR: 'think', aL: 'cross' }); put(admin, .6, -.2, { face: 'normal', ry: -.4, aR: 'hold', aL: 'hold' }); V3(phone, PX + .5, 1.25, .45, .8, Math.PI - .4, 0, 1.5); }, [0, 1.45, 0, 3.0, 0, 0, { push: .25 }], 'night')],
      [9, 0, ask('night', 0, -160, { face: 'scared' })], [10, 0, ask('night', 0, -160, { face: 'scared', aR: 'up', aL: 'up' })]],
      over: [head('ПОЛНОЧЬ В ПОРТУ', '#fff'), label('БУ', 3, 0, 1.6, '#fff', 260)], cues: [cue(1, .6, 'riser'), cue(3, 0, 'crash'), cue(4, .1, 'boing'), cue(8, .7, 'impact')], ad, pick: ['ВИКА', 'САМ ПЁТР'], ask: ['КТО НА ЗАПИСИ?', 'пиши цифру в комментарии'] }; },

  11: () => { const ad = adv({ i: 5, from: 'night', tilt: .035, steps: [['соберу', 'make', .26, .762], ['добавляю', 'mix', null]], extra: (t, { a, link }) => { [['ганпак', 'ГАНПАК', -1, 560, '#ff3d5a'], ['небо', 'НЕБО', 1, 720, '#2f7bff'], ['трассеры', 'ТРАССЕРЫ', -1, 880, '#8d4fc2']].forEach(([w, s, sd, y, c]) => { const s0 = tw(5, w); if (t < s0) return; const k = back(prog(t, s0, s0 + .35)); pop(540 + sd * lerp(900, 300, k), y, 1, () => { const p = fit(s, 72, 420), q = ctx.measureText(s).width + 120; rr(-q / 2, -60, q, 108, 54, c, '#fff', 7); txt('+ ' + s, 0, 18, p, '#fff', 0); }, sd * .05); }); } }), q = -240, rec = (fn, c) => sh('night', 0, q, fn, c), pt = (fn, c) => sh('night', PX, 0, (t, d, k, put) => { port.visible = true; fn(t, d, k, put); }, c);
    return { shots: [
      [0, 0, rec((t, d, k, put) => { drive(gold, 0, q, .5, 0, t); put(petr, 1.6, 1.1, { face: 'normal', ry: -.5 - d * .2, hy: .3 }); }, [.7, 1.3, 0, 6.2, .1, .35, { push: .1 }])],
      [1, 0, rec((t, d, k, put) => { drive(gold, 0, q, .5, 0, t); put(petr, 1.5 - prog(d, 0, .9) * .25, .9 - prog(d, 0, .9) * .4, { face: 'grin', ry: -1.6, aR: [-1.4, .1, 0] }); }, [.4, 1.3, 0, 4.6, .3, .4])],
      [1, f(1, 'Сажусь'), rec((t, d) => ride(gold, t, 0, q, .25, 0, [petr, { face: 'grin' }], null, {}), [0, 1.2, 0, 4.8, .1, .35])],
      [1, f(1, 'машу'), rec((t, d) => ride(gold, t, 0, q, .25, 0, [petr, { face: 'happy', aR: [-2.7, .3 + wob(t, 14, .4), 0], ry: .1 }], null, {}), [.3, 1.4, 0, 3.2, .1, .3, { push: .2 }])],
      [2, 0, pt((t, d, k, put) => put(admin, 0, 0, { face: 'grin', aR: [-2.5, .3 + wob(t, 12, .3), -.2] }), [0, 1.45, 0, 2.5, .1])],
      [3, 0, pt((t, d, k, put) => put(petr, 0, 0, talker('scared', { aR: [-2.5, .25, -2.1], aL: [-2.5, .25, -2.1] })), [0, 1.45, 0, 2.3, -.1])],
      [4, 0, rec((t, d, k, put) => { const g = prog(d, .2, .9); ride(gold, t, 0, q - 4 + g * 2.5, 0, g * 9, g < .4 ? [petr, { face: 'scared' }] : null, null, { pitch: g > .9 ? .03 : 0 }); V3(wall, 0, 0, q + 1.6, 0, Math.PI); if (g >= .4) { const e = (d - .48); A(petr, t, { x: .3, z: q - 1 - e * 1.2, y: Math.max(.3, 1 + e * 4 - e * e * 6), rx: -e * 5 > -1.5 ? -e * 5 : -1.5, face: 'dizzy', aR: 'up', aL: 'up' }); } kick(t, t - d + .8, d > .8 ? .7 : 0); }, [0, 1.5, -1.5, 8.5, 2.5, .2])],
      [4, f(4, 'По правилам'), pt((t, d, k, put) => { put(admin, .5, 0, { face: 'normal', ry: -.35, aR: 'open', aL: 'hips' }); put(petr, -.7, .1, { face: 'sad', ry: .5 }); }, [0, 1.35, 0, 3.4, .05])],
      [5, 0, ad.scene],
      [6, 0, pt((t, d, k, put) => put(petr, 0, 0, { face: 'scared', aR: 'think', aL: 'cross' }), [0, 1.5, 0, 2.1, .1, 0, { push: .2 }])],
      [7, 0, ask('night', 0, -160, { face: 'sad' }, t => drive(gold, -1.4, -164, .5, 0, t))], [8, 0, ask('night', 0, -160, { face: 'scared', aR: 'phone', aL: 'rest' }, t => drive(gold, -1.4, -164, .5, 0, t))]],
      over: [camOver(0, L[1].b + .1), word('ЭТО Я?!', .05, 2, '#ff4a5a', 130, -.03, 540), label('НОВАЯ ЖИЗНЬ', 4, f(4, 'новая'), 1, '#fff', 104)], cues: [cue(0, .2, 'impact'), cue(4, .25, 'engine'), cue(4, .38, 'crash'), cue(8, .3, 'dial')], ad, pick: ['ЗАСТАВИЛИ', 'СПАСАЛ'], ask: ['ЗАЧЕМ УГНАЛ?', 'пиши цифру в комментарии'] }; },

  12: () => { const gar = (fn, c, m = 'day') => sh(m, GX, 0, (t, d, k, put) => { garage.visible = true; fn(t, d, k, put); }, c), ad = adv({ i: 5, from: 'night', tilt: -.04, steps: [['избранное', 'fav', null]], turns: [], extra: t => { const s = tw(5, 'всё красное'), d = t - s; if (d > 0) { const g = ctx.createRadialGradient(540, 860, 300, 540, 860, 1150); g.addColorStop(0, 'rgba(255,0,40,0)'); g.addColorStop(1, `rgba(255,0,40,${.55 + .25 * Math.sin(t * 9)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); if (t < tw(5, 'ссылка') - .1) pop(540, 1180, prog(d, 0, .2), () => txt('ВСЁ КРАСНОЕ', 0, 0, 126, '#ff3348', 16), -.05); } } });
    ad.cues.push({ t: tw(5, 'всё красное'), k: 'impact' });
    return { shots: [
      [0, 0, gar((t, d, k, put) => put(petr, 0, 0, talker('sad', { aR: 'rest' })), [0, 1.45, 0, 2.3, .1])],
      [1, 0, gar((t, d, k, put) => { put(vika, 0, -.6, { face: 'happy', aR: 'open', aL: 'open' }); drive(gold, -1.6, -2.6, .7, 0, t); }, [0, 1.35, -.6, 3.3, .15])],
      [2, 0, gar((t, d, k, put) => { drive(gold, -.4, -2, .55, 0, t); gold.g.position.x = GX - .4; V3(bomb, GX + .55, .1, .75, .35, .2, 0, 1.0); put(vika, 1.7, -.8, { face: 'scared', ry: -.5, aR: [-.9, .2, 0] }); }, [.35, .9, -.4, 5.6, .1, .16])],
      [2, f(2, 'Ты угнал'), sh('night', 0, -240, (t, d) => { const g = d * 3.5; ride(gold, t, 0, -240 + g, 0, g, [petr, { face: 'angry' }], null, {}); A(boss, t, { x: 1.7, z: -242 + g * .75, face: 'angry', ry: -.1, ...run(t), aR: 'up', aL: 'up' }); }, (t, d) => [.5, 1.3, d * 3.5, 6.4, .2, .1, { push: 0 }])],
      [3, 0, gar((t, d, k, put) => put(petr, 0, 0, talker('scared')), [0, 1.5, 0, 2.0, -.1])],
      [4, 0, gar((t, d, k, put) => { put(vika, .5, 0, { face: 'normal', ry: -.35, aR: [-1.4, .1, -.1] }); put(petr, -.7, 0, { face: 'normal', ry: .5, aR: 'think', aL: 'cross' }); }, [0, 1.35, 0, 3.2, .1])],
      [4, f(4, 'И сказал'), gar((t, d, k, put) => put(vika, 0, 0, { face: 'normal', aR: [-1.9, -.1, -1.2], aL: 'hips' }), [0, 1.45, 0, 2.3, -.15, .02, { push: .2 }])],
      [5, 0, ad.scene],
      [6, 0, gar((t, d, k, put) => { put(petr, -.5, 0, talker('scared', { aR: 'think', aL: 'cross', ry: .2 })); put(vika, .6, -.2, { face: 'scared', ry: -.3, aR: 'hips', aL: 'hips' }); }, [0, 1.35, 0, 3.0, -.05, .03, { push: .2 }])],
      [7, 0, gar((t, d, k, put) => { put(racer, -1.0, -.6, { face: 'grin', aR: 'cross', aL: 'cross', ry: .25 }); put(boss, 1.0, -.6, { face: 'angry', aR: 'hips', aL: 'hips', ry: -.25 }); }, [0, 1.4, -.4, 4.9, 0, .02, { push: .05 }])], [8, 0, gar((t, d, k, put) => { put(petr, 0, 0, { face: 'scared', aR: 'hold', aL: 'hold' }); V3(bomb, GX, 1.22, .62, .9, 0, 0, .8); }, [0, 1.42, 0, 3.3, .1, .02, { push: .05 }])]],
      over: [head('БОМБА ПОД ТАЧКОЙ', '#ff5a5a')], cues: [cue(2, .2, 'riser'), cue(2, f(2, 'Ты угнал'), 'engine'), cue(8, .5, 'pop'), cue(8, .7, 'pop'), cue(8, .9, 'pop')], ad, pick: ['ГОНЩИК', 'БОСС'], ask: ['КТО ПОДЛОЖИЛ?', 'пиши цифру в комментарии'] }; },

  13: () => { const gar = (fn, c, m = 'day') => sh(m, GX, 0, (t, d, k, put) => { garage.visible = true; fn(t, d, k, put); }, c), T0 = .1, ad = adv({ i: 5, big: 1, from: 'day', steps: [['мод', 'card', null], ['отзыв', 'revs', null]], turns: [['про провода', 'night', 'КРАСНЫЙ ИЛИ СИНИЙ?']] }), cut = tw(6, 'Режу');
    const bm = (t, x = 0, z = 0, s = .95) => V3(bomb, GX + x, 1.08, z, .35, .2, 0, s), tb = z => V3(D.table, GX, 0, z, 0, 0, 0, 1.1);
    return { shots: [
      [0, 0, gar((t, d, k, put) => { tb(0); bm(t); put(petr, 0, -1, { face: 'scared', bx: .25, aR: 'hold', aL: 'hold' }); drive(gold, -2.6, -3, .8, 0, t); }, [0, 1.45, -.3, 3.0, .15, .2])],
      [1, 0, gar((t, d, k, put) => { tb(0); bm(t, 0, 0, 1.0); D.V3(D.phone, 0, -9, 0); }, [0, 1.15, 0, 1.45, -.2, .75, { orbit: .4 }])],
      [2, 0, gar((t, d, k, put) => put(racer, 0, 0, { face: 'angry', aR: [-1.5, 0, wob(t, 12, .2)], aL: 'hips' }), [0, 1.45, 0, 2.2, .15])],
      [3, 0, gar((t, d, k, put) => put(vika, 0, 0, { face: 'angry', aR: 'up', aL: 'up' }), [0, 1.45, 0, 2.2, -.15])],
      [4, 0, gar((t, d, k, put) => put(lawyer, 0, 0, { face: 'grin', aR: 'open', aL: 'hips' }), [0, 1.5, 0, 2.1, .05])],
      [5, 0, ad.scene],
      [6, 0, gar((t, d, k, put) => { tb(0); bm(t); put(petr, 0, -1, { face: 'scared', bx: .3, aR: [-1.3, -.2, -.3], aL: [-1.3, -.2, -.3], hz: wob(t, 20, .03) }); [racer, vika, lawyer].forEach((p, j) => put(p, [-1.9, 1.5, 2.3][j], -2.2, { face: 'scared', aR: 'up', aL: 'up' })); }, [0, 1.4, -.5, 3.7, 0, .1, { push: .3 }])],
      [6, f(6, 'Режу'), gar((t, d, k, put) => { tb(0); bm(t, 0, 0, 1.0); }, [0, 1.15, 0, 1.3, 0, .7, { push: -.2 }])],
      [7, 0, gar((t, d, k, put) => { tb(0); bm(t); put(petr, 0, -1, { face: d > 1 ? 'normal' : 'scared', bx: .2 }); V3(bill, GX + .35, Math.max(1.35, 2.3 - Math.max(0, d - .8) * 1.1), .35, -.2, Math.sin(d * 3) * .6, Math.sin(d * 4) * .3, 1.0); bill.visible = d > .7; }, [0, 1.45, -.2, 3.0, .1, .1])],
      [8, 0, gar((t, d, k, put) => { put(petr, 0, 0, { face: 'angry', aR: [-1.5, 0, -.3], aL: 'hips' }); V3(bill, GX - .36, 1.2, .78, 0, .1, 0, 1.05); put(lawyer, 1.2, -1.6, { face: 'scared', ry: -.3 }); }, [0, 1.45, 0, 2.7, .05, .02, { push: .15 }])],
      [8, f(8, 'пятьдесят'), gar((t, d, k, put) => put(lawyer, 0, 0, { face: 'scared', hy: wob(t, 18, .12), aR: 'pray', aL: 'pray' }), [0, 1.6, 0, 1.6, 0, 0, { push: .25 }])]],
      over: [timer(T0, ad.a, 30), timer(ad.b, cut, 3.2 + (cut - ad.b - 2.6)), flashW(cut, .8)], cues: [...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(j => ({ t: j, k: 'pop', g: .5 })).filter(q => q.t < ad.a), { t: cut - .5, k: 'riser' }, { t: cut, k: 'scratch' }, cue(8, .1, 'stamp'), cue(8, f(8, 'пятьдесят'), 'impact')], ad, music: { mute: [[cut - .05, L[8].a]] } }; },

  14: () => { const ad = adv({ i: 4, from: 'day', tilt: .03, pal: vika, steps: [['выкладываю', 'post', .7, .955]], turns: [['сразу', 'summer', 'УЖЕ В КАТАЛОГЕ']] }), gar = (fn, c, m = 'day') => sh(m, GX, 0, (t, d, k, put) => { garage.visible = true; fn(t, d, k, put); }, c), ch = (o = {}) => (t, d, k, z, s) => { ride(gold, t, -1.0, z - 6.5, wob(t, 2, .08), s, [vika, { face: 'angry', ...o.v }], [petr, { face: 'scared', aR: 'up', aL: 'up', ...o.p }], { roll: wob(t, 3, .05) }); ride(D.black, t, 1.0, z + 2, wob(t, 2.2, .1), s, [lawyer, { face: 'scared' }], null, {}); D.puff(t, 1, z + 2, -1, .7); [0, 1, 2, 3, 4, 5, 6, 7].forEach(j => { const e = (t * .9 + j / 8) % 1; toss(D.tickets[j], e * 1.1, 1 + (j % 3 - 1) * .5, 1.2, z + 1 - e * 9, (j % 3 - 1) * 1.5, 3, 0, 5, .1); }); };
    return { shots: [
      [0, 0, gar((t, d, k, put) => put(lawyer, 0, 0, { face: 'scared', aR: 'front', aL: 'front', hy: wob(t, 14, .25) }), [0, 1.45, 0, 2.4, .1])],
      [1, 0, gar((t, d, k, put) => { put(petr, 0, 0, talker('angry', { aR: [-1.5, 0, -.3], aL: 'hips' })); V3(bill, GX - .36, 1.2, .78, 0, .1, 0, 1.05); }, [0, 1.45, 0, 2.4, -.1])],
      [2, 0, gar((t, d, k, put) => put(lawyer, 0, 0, { face: 'grin', aR: 'open', aL: 'hips' }), [0, 1.6, 0, 1.8, .1])],
      [3, 0, sh('day', 0, -200, (t, d, k, put) => { const g = prog(d, .7, 2.6) ** 2 * 30; if (d < .6) { A(lawyer, t, { x: 2.6 - d * 2.6, z: -200, y: Math.sin(d / .6 * 3.14) * .9, ry: -1.3, face: 'scared', ...run(t) }); drive(D.black, .5, -200.5, Math.PI - .5, 0, t); } else ride(D.black, t, .5, -200.5 - g, Math.PI - .5 * (1 - prog(d, .7, 1.3)), g, [lawyer, { face: 'scared' }], null, { pitch: -.04 }); if (d > .6) D.puff(t, .5, -198.3 - g, 1, 1); }, [.5, 1.2, 0, 6.4, .2, .12])],
      [4, 0, ad.scene],
      [5, 0, go('summer', 26, -400, ch(), [-1, 1.4, -6.5, 4.6, .2, .1])],
      [6, 0, go('summer', 26, -360, ch({ p: { aR: 'up' } }), [-.9, 1.5, -6.8, 3.0, -.35, .1])],
      [6, .5, go('summer', 26, -320, ch(), [0, 1.6, -2, 9.5, 2.7, .16])],
      [7, 0, sh('summer', 0, -200, (t, d, k, put) => { V3(wall, 0, 0, -205.5); const g = (1 - out3(prog(d, 0, .7))) * 8; drive(D.black, .9, -202 - g * 0, .5, 0, t, { pitch: .03 }); D.puff(t, .9, -201, 1, .6); put(lawyer, -.9, .6, { face: 'scared', aR: 'up', aL: 'up' }); }, [0, 1.7, -1, 8.4, .05, .08])],
      [8, 0, sh('summer', 0, -200, (t, d, k, put) => { V3(wall, 0, 0, -203.5); put(lawyer, 0, 0, { face: 'sad', aR: 'up', aL: 'up' }); }, [0, 1.45, 0, 2.6, -.1, .02, { push: .2 }])],
      [9, 0, ask('summer', 0, -200, {}, (t, d, k, put) => { V3(wall, 0, 0, -205); put(lawyer, 1.1, -1.6, { face: 'scared', aR: 'up', aL: 'up' }); })], [10, 0, ask('summer', 0, -200, { face: 'angry', aR: 'hips', aL: 'hips' }, (t, d, k, put) => { V3(wall, 0, 0, -205); put(lawyer, 1.1, -1.6, { face: 'scared~', aR: 'front', aL: 'front' }); })]],
      over: [head('ЭТО НЕ МОЙ СЧЁТ', '#fff')], bills: [[at(2, .3), 'ЗА ПОДПИСЬ', -50000, 'СЧЁТ ']], cues: [cue(3, .2, 'boing'), cue(3, .45, 'screech'), cue(5, 0, 'engine'), cue(6, .5, 'screech'), cue(7, 0, 'screech'), cue(7, .3, 'crash')], ad, pick: ['АДМИН', 'БОСС'], ask: ['КТО ЗАКАЗАЛ?', 'пиши цифру в комментарии'] }; },

  15: () => { const ad = adv({ i: 5, big: 1, from: 'dull', car: gold, steps: [['бот', 'feed', null]], turns: [['Закат', 'eve'], ['Неон', 'neon'], ['Лето', 'summer']] }), office = (fn, c) => sh('hq', BX, 0, fn, c), z = -100;
    return { shots: [
      [0, 0, office((t, d, k, put) => put(petr, 0, .9, talker('angry', { aR: 'hips', aL: 'hips' })), [0, 1.4, .9, 2.5, .15])],
      [0, f(0, 'сам'), bossHQ('normal', [0, 1.65, 0, 1.9, 0, 0, { push: .25 }])],
      [1, 0, sh('hq', BX, -1.9, (t, d, k, put) => put(boss, 0, 0, { face: 'grin', aR: 'open', aL: 'open' }), [0, 1.5, 0, 2.8, -.15])],
      [2, 0, office((t, d, k, put) => put(petr, 0, .9, talker('scared', { aL: 'open' })), [0, 1.5, .9, 2.1, -.1])],
      [3, 0, bossHQ('angry', [0, 1.55, 0, 2.6, .2])], [3, f(3, 'Нет взрыва, нет'), bossHQ('sad', [0, 1.65, 0, 1.9, -.1])],
      [4, 0, office((t, d, k, put) => { put(cop, 0, .6, { face: 'normal', aR: 'hold', aL: 'hold', hx: .35, y: lerp(-1.2, 0, back(prog(d, 0, .4))) }); V3(book, BX, 1.12 + lerp(-1.2, 0, back(prog(d, 0, .4))), 1.1, .7, 0, 0, .7); }, [0, 1.35, .6, 2.8, .1])],
      [5, 0, ad.scene],
      [6, 0, sh('summer', 0, z, (t, d, k, put) => { drive(gold, -1.1, z - 1.6, .5, 0, t); put(vika, .6, .3, { face: 'happy', ry: -.3, aR: 'hips', aL: 'open' }); put(petr, -.7, .4, { face: 'happy', ry: .4, aR: 'hips', aL: 'hips' }); }, [0, 1.3, 0, 3.8, .1])],
      [7, 0, go('summer', 11, -100, (t, d, k, zz, s) => ride(gold, t, 0, zz, 0, s, [petr, { face: 'happy' }], [vika, { face: 'happy', aR: 'up', aL: 'up' }], {}), [0, 1.3, .3, 5, -.3, .1])],
      [8, 0, sh('eve', 0, z, (t, d, k, put) => { drive(gold, 0, z - 1, Math.PI + .25, 0, t, { y: Math.abs(Math.sin(t * 23)) * .03 }); put(admin, -1.45, .9, { face: 'normal', ry: .35, aR: 'hips', aL: [-1.2, -.1, 0] }); }, [-.3, 1.25, .3, 6.4, -.05, .1, { push: .2 }])],
      [9, 0, ask('eve', 0, z, { face: 'scared' }, t => drive(gold, 0, z - 3.4, Math.PI, 0, t, { y: Math.abs(Math.sin(t * 23)) * .04 }))], [10, 0, ask('eve', 0, z, { face: 'scared', aR: 'up', aL: 'up' }, t => { drive(gold, 0, z - 3.4, Math.PI, 0, t, { y: Math.abs(Math.sin(t * 23)) * .1 }); })]],
      over: [head('ЗАКАЗЧИК НАЙДЕН'), label('НЕТ ДЕНЕГ', 3, f(3, 'нет денег'), 1.1, '#54e07a')], cues: [cue(0, f(0, 'сам'), 'impact'), cue(4, 0, 'boing'), cue(6, 0, 'engine'), cue(7, .1, 'engine'), cue(8, .3, 'riser'), cue(10, .4, 'thud'), cue(10, .7, 'thud')], ad, pick: ['ОТКРЫТЬ', 'УЕХАТЬ'], ask: ['ЧТО В БАГАЖНИКЕ?', 'пиши цифру в комментарии'] }; },

  // a separate ad: the promo code WILDEZ, 20 % off one purchase (100 -> 80 stars, 30 -> 24). The pay screens are the real app.
  promo: () => { const z = -260, ad = adv({ i: 2, from: 'day', noLink: 1, zoom: 1, tilt: .02, steps: [['Собираю', 'make2', .28, .762], ['Под', 'pay0', null], ['WILDEZ', 'pay1', .35, .745], ['Было', 'pay2', .79, .745]] });
    const law = (face, o = {}, c = [0, 1.45, 0, 2.5, .15]) => sh('hq', BX, -1.9, (t, d, k, put) => { put(lawyer, 0, 0, { face, aR: 'open', aL: 'front', ...o }); D.tickets.slice(0, 5).forEach((g, j) => V3(g, BX - .9 + j * .13, 1.1 + j * .012, -.95, -1.45, 0, j * .3, .8)); }, c);
    const coupon = [L[9].a, DUR + 1, t => { pop(540, 560, prog(t, L[9].a, L[9].a + .28), () => { const p = 1 + Math.sin(t * 5) * .012; ctx.scale(p, p); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 60; rr(-460, -235, 920, 470, 54, '#e0213c', '#fff', 12); ctx.shadowBlur = 0; ctx.setLineDash([26, 18]); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-430, 92); ctx.lineTo(430, 92); ctx.stroke(); ctx.setLineDash([]); txt('ПРОМОКОД', 0, -150, 68, '#ffd6dc', 0); txt('WILDEZ', 0, 50, 208, '#fff', 0); txt('−20% на одну покупку', 0, 178, 68, '#ffd23c', 0); }, -.03);
      const l = lk(9); if (t > l) pop(540, 1235, prog(t, l, l + .2), () => { const p = 1 + Math.sin(t * 11) * .04; ctx.scale(p, p); rr(-440, -66, 880, 132, 66, '#ffd23c', '#11131c', 10); txt('ССЫЛКА В ПРОФИЛЕ', 0, 26, 76, '#11131c', 0); }); }];
    return { label: 'MAJ|5RP REDUX', shots: [
      [0, 0, sh('day', 0, z, (t, d, k, put) => { drive(muscle, 1.5, z - 4, -.5, 0, t); put(petr, 0, 0, talker('angry', { aR: [-1.55, .05, 0], aL: 'hips' })); }, [0, 1.5, 0, 2.5, .1])],
      [0, f(0, 'Я'), sh('summer', 0, z, (t, d, k, put) => { drive(muscle, 1.5, z - 4, -.5, 0, t); put(petr, 0, 0, { face: 'happy', aR: 'up', aL: 'hips', y: Math.abs(Math.sin(t * 8)) * .12 }); }, [0, 1.45, 0, 3.4, -.15])],
      [1, 0, law('grin', { aR: [-1.3, -.2, -1.2] }, [0, 1.5, 0, 2.7, .2])],
      [2, 0, ad.scene],
      [3, 0, go('neon', 12, -150, (t, d, k, zz, s) => ride(muscle, t, 0, zz, 0, s, [petr, { face: 'happy', aL: 'up' }], null, {}), [0, 1.25, .3, 5.2, -.3, .1])],
      [4, 0, law('happy', { aR: 'pray', aL: 'pray', hz: .15 }, [0, 1.6, 0, 1.9, -.1, 0, { push: .2 }])],
      [5, 0, sh('summer', 0, z, (t, d, k, put) => { drive(muscle, 1.5, z - 4, -.5, 0, t); put(petr, -.65, 0, talker('happy', { ry: .3, aL: 'hips' })); put(lawyer, .75, -.1, { face: 'happy', ry: -.35, aR: 'hold', aL: 'hold', hx: .25 }); V3(phone, .75, 1.22, z + .5, .8, Math.PI, 0, 1.3); }, [0, 1.35, 0, 4.6, .05])],
      [6, 0, law('grin', {}, [0, 1.6, 0, 2.0, .1])],
      [7, 0, sh('summer', 0, z, (t, d, k, put) => { put(petr, 0, 0, { face: 'grin', bx: .12, aR: 'hips', aL: 'hips' }); }, [0, 1.5, 0, 2.1, -.1, 0, { push: .25 }])],
      [8, 0, law('sad', { aR: 'rest', aL: 'rest', hx: .25 }, [0, 1.6, 0, 2.0, -.1, 0, { push: .2 }])],
      [9, 0, sh('summer', 0, z, (t, d, k, put) => { const h = q => Math.abs(Math.sin(t * 7 + q)) * .12; drive(muscle, 0, z - 3.2, .45, 0, t); put(petr, -.75, 0, { face: 'happy', ry: .15, aR: 'up', aL: 'hips', y: h(0) }); put(lawyer, .8, -.1, { face: 'grin', ry: -.15, aR: 'hips', aL: 'up', y: h(1) }); }, [0, 2.0, 0, 5.2, .05])]],
      bills: [[at(6, .6), 'ЗА ВОПРОС', -50000, 'СЧЁТ '], [at(8, f(8, 'Сорок')), 'ПО ПРОМОКОДУ', -40000, 'СЧЁТ ']],
      over: [[0, DUR + 1, t => { rr(770, 150, 260, 84, 42, 'rgba(14,16,26,.94)'); txt('РЕКЛАМА', 900, 207, 42, '#ffd23c', 0); }], word('НЕ ПЛАТИ 100', .02, at(0, f(0, 'Я')), '#ff5a5a', 120, -.03, 430), label('80 ЗВЁЗД', 0, f(0, 'Я'), 1, '#54e07a', 130), word('80 ВМЕСТО 100', tw(2, 'стало'), L[2].b + .15, '#54e07a', 120, -.03, 480), label('24 ВМЕСТО 30', 3, f(3, 'Двадцать'), 1, '#54e07a'), label('WILDEZ', 7, 0, 1.3, '#ffd23c', 190), coupon],
      cues: [{ t: 0, k: 'impact' }, cue(0, f(0, 'Я'), 'coin'), { t: tw(2, 'стало'), k: 'coin' }, cue(1, .4, 'boing'), cue(3, 0, 'engine'), cue(3, f(3, 'Двадцать'), 'coin'), cue(6, .6, 'stamp'), cue(7, .1, 'impact'), cue(8, .1, 'scratch'), cue(9, 0, 'impact'), { t: lk(9), k: 'sparkle' }], ad }; },
};

// small helpers the episode table uses (hoisted)
const neonG = P1(g => { const m = mat('#ff4fd0', { emissive: '#ff2fc0', emissiveIntensity: 2.2 }), k = mat('#1a1030', { emissive: '#5a2bff', emissiveIntensity: 1 }); box(1.5, .12, .1, m, .1, 0, 0, g); box(.5, .22, .14, k, -.35, -.02, 0, g); box(.1, .34, .12, k, -.35, -.26, 0, g); box(.14, .4, .1, m, 0, -.25, 0, g); box(.4, .18, .1, k, -.85, -.04, 0, g); });
function neonGun(x, y, z, r) { V3(neonG, x, y, z, 0, r, .05, 1); }
const camP = P1(g => { box(.35, .22, .5, '#e9edf0', 0, 0, 0, g); cyl(.09, .09, .1, '#111', 0, 0, .28, g, 16).rotation.x = Math.PI / 2; box(.05, .05, .02, mat('#f22', { emissive: '#f00', emissiveIntensity: 4 }), .12, .07, .26, g, false); box(.06, 1.2, .06, '#8b9299', 0, .7, -.1, g); });
function box_cam(x, y, z, t) { V3(camP, x, y, z, .35, .6 + Math.sin(t * 1.5) * .4, 0, 1.3); }

const q = EPS[E](); await Promise.all(['home', 'card', 'feed', 'rndm', 'q1', 'q2', 'q3', 'q4', 'pc', 'make', 'kino', 'top', 'guns', 'motd', 'search', 'pers', 'revs', 'mix', 'fav', 'post', ...(E === 'promo' ? ['make2', 'pay0', 'pay1', 'pay2'] : [])].map(load));
const n = L.length, pick = q.pick, w1 = pick && f(n - 2, 'Один'), w2 = pick && f(n - 2, 'Два');
play({ ep: E, money: 0, plain: !pick, label: q.label || `СЕРИЯ ${E} ИЗ 15`, shots: q.shots, over: E === 'promo' ? [q.ad.ui, ...q.over] : [...q.over, q.ad.ui], bills: q.bills || [], cues: [...q.cues, ...q.ad.cues], music: { ...(pick ? {} : { stop: DUR - .1 }), ...(q.music || {}) }, one: w1, two: w2, pick, ask: q.ask });
