// День 4 «Свой дом»: timeline, sound cues and the 2D layer (post, HUD, subtitles, poll cards).
// The 3D voxel scenes live in day4_vox.js (engine) and day4_scenes.js. All times are final-timeline seconds.
'use strict';

const SUBS4 = [
  [1.2, 3.9, 'Так, вы выбрали пещеру...', ['пещеру...']],
  [3.95, 6.3, 'но, честно, ну её пока.', ['пока.']],
  [6.35, 8.1, 'Сначала дом.', ['дом.']],
  [8.25, 10.6, 'О, смотрите, какое место!', ['место!']],
  [10.65, 13.6, 'Озеро, горы... и закат.', ['закат.']],
  [15.7, 17.1, 'Вот тут и построим.', ['построим.']],
  [17.15, 19.2, 'Кубик, тащи доски!', ['доски!']],
  [19.7, 20.95, 'Сначала дерево.', ['дерево.']],
  [21.0, 22.8, 'Тук, тук, тук...', ['Тук,']],
  [22.85, 24.7, 'обожаю этот звук.', ['звук.']],
  [25.5, 26.98, 'Фундамент из камня,', ['камня,']],
  [27.0, 28.45, 'стены из досок...', ['досок...']],
  [28.5, 30.6, 'растёт прямо на глазах.', ['глазах.']],
  [33.6, 34.75, 'Второй этаж!', ['этаж!']],
  [34.8, 37.6, 'Тут будет спальня с видом на озеро.', ['спальня', 'озеро.']],
  [40.4, 42.95, 'Крыша, окна, дверь...', ['Крыша,', 'окна,', 'дверь...']],
  [42.97, 45.6, 'и фонарики, чтобы ночью было уютно.', ['фонарики,', 'уютно.']],
  [47.7, 49.0, 'А теперь огород.', ['огород.']],
  [49.05, 51.6, 'Морковка, пшеница...', ['Морковка,', 'пшеница...']],
  [51.65, 53.9, 'Кубик, не копай грядку!', ['копай']],
  [56.3, 57.6, 'И загон для свинок.', ['свинок.']],
  [57.65, 60.3, 'Ну-ка, идите сюда... морковка!', ['морковка!']],
  [62.95, 63.75, 'Вот он.', ['он.']],
  [63.78, 66.4, 'Наш первый настоящий дом.', ['дом.']],
  [69.95, 72.82, 'Ночь, сверчки, костёр...', ['костёр...']],
  [72.84, 74.1, 'и никаких зомби.', ['зомби.']],
  [74.15, 75.9, 'Хотя бы сегодня.', ['сегодня.']],
  [76.85, 77.98, 'Скажите честно:', ['честно:']],
  [78.0, 80.1, 'нравится вам спокойный майнкрафт?', ['спокойный']],
  [80.15, 82.05, 'Если да, жмите подписку.', ['да,', 'подписку.']],
  [82.08, 83.9, 'Если нет, ставьте лайк.', ['нет,', 'лайк.']],
  [84.15, 86.4, 'Я всё равно увижу.', ['увижу.']],
];
const S4 = { A: 0, B: 8.0, B2: 11.7, C: 15.5, D: 19.5, E: 25.3, F: 33.5, G: 40.2, G2: 44.9, H: 47.5, I: 55.9, J: 62.7, J2: 66.6, K: 69.8, K2: 74.1, L: 76.8, END: 87.3 };
// the build timeline (see plan() in day4_vox.js)
const PLAN4 = {
  found0: 25.5, found1: 27.0, walls0: 27.0, walls1: 32.6, floor0: 33.6, floor1: 35.0, walls2: 38.2,
  roof0: 40.3, roof1: 41.9, win0: 41.3, win1: 42.3, door: 42.35, lamp0: 43.05, pier0: 45.3, pier1: 46.8,
  hoe0: 47.8, hoe1: 48.9, water: 48.95, seed0: 49.1, seed1: 50.2, grow0: 50.2, grow1: 53.0, ripe: 52.7,
  pen0: 55.95, pen1: 57.3, gate: 61.3,
};
const CHOPS = [20.2, 20.62, 21.1, 21.5, 21.8], FELL = 22.15;
const DIG4 = [51.4, 53.6];
const YES4 = [80.2, 81.96], NO4 = [82.12, 83.64];
const CUTS4 = [S4.B, S4.B2, S4.C, S4.D, S4.E, 29.0, S4.F, 36.3, S4.G, 42.9, S4.G2, S4.H, 53.9, S4.I, S4.J, S4.J2, S4.K, S4.K2, S4.L];

// ---------- sound cues ----------
const SFX4 = [];
(function () {
  const add = (t, type, v = 1) => SFX4.push({ t: +t.toFixed(3), type, v });
  // A: cave
  add(0.2, 'cave_wind', 0.8); add(2.3, 'growl', 0.35); add(3.45, 'hmm', 0.0); add(5.6, 'step', 0.6); add(6.0, 'step', 0.6); add(6.4, 'step', 0.6); add(6.8, 'step', 0.6);
  // B: the valley
  add(S4.B, 'swoosh', 0.35); add(8.5, 'birds'); add(11.0, 'birds', 0.8); add(S4.B2, 'water_lap'); add(13.0, 'chime', 0.6);
  // C: Kubik fetches planks
  add(16.0, 'birds', 0.6); add(17.6, 'bark', 0.7); add(17.9, 'run', 0.6); add(18.9, 'pop', 0.6);
  // D: chopping
  CHOPS.forEach((c, i) => add(c, 'chop', i > 1 ? 1 : 0.8));
  add(FELL, 'break_wood'); add(FELL + 0.05, 'leaves'); for (let i = 0; i < 4; i++) add(FELL + 0.5 + i * 0.12, 'pick', 0.6);
  // E-G: building
  const placeRun = (a, b, n, v = 0.55) => { for (let i = 0; i < n; i++) add(a + (b - a) * i / n, 'place', v * (0.8 + 0.2 * (i % 2))); };
  placeRun(PLAN4.found0, PLAN4.found1, 9); placeRun(PLAN4.walls0, PLAN4.walls1, 26, 0.5);
  placeRun(PLAN4.floor0, PLAN4.floor1, 8); placeRun(PLAN4.floor1, PLAN4.walls2, 16, 0.5);
  placeRun(PLAN4.roof0, PLAN4.roof1, 10, 0.5); add(PLAN4.win0, 'glass', 0.6); add(PLAN4.win0 + 0.4, 'glass', 0.5); add(PLAN4.win1 - 0.2, 'glass', 0.5);
  add(PLAN4.door, 'door', 0.8); [0, 0.25, 0.45, 0.6].forEach((d, i) => add(PLAN4.lamp0 + d, 'clink', 0.5 + i * 0.05));
  add(44.6, 'sparkle', 0.5); add(S4.G2, 'tada', 0.45); placeRun(PLAN4.pier0, PLAN4.pier1, 6, 0.4); add(46.0, 'water_lap', 0.7);
  // H: farm
  for (let i = 0; i < 5; i++) add(PLAN4.hoe0 + i * 0.24, 'hoe', 0.7); add(PLAN4.water, 'splash', 0.7);
  for (let i = 0; i < 6; i++) add(PLAN4.seed0 + i * 0.18, 'seed', 0.5); add(PLAN4.grow0 + 0.3, 'grow'); add(PLAN4.ripe, 'sparkle', 0.6);
  for (let i = 0; i < 8; i++) add(DIG4[0] + 0.1 + i * 0.26, 'dig', 0.6); add(51.2, 'bark', 0.5); add(53.3, 'whine', 0.5);
  // I: pigs
  placeRun(PLAN4.pen0, PLAN4.pen1, 8, 0.45); add(57.9, 'oink'); add(58.7, 'oink', 0.8); add(59.6, 'oink'); add(60.5, 'oink', 0.7); add(PLAN4.gate, 'gate', 0.8); add(61.8, 'eat', 0.6); add(62.1, 'heal', 0.5);
  // J: reveal
  add(S4.J, 'swoosh', 0.3); add(63.1, 'chime', 0.8); add(64.0, 'lamp_on', 0.5); add(S4.J2, 'water_lap', 0.7);
  // K: night
  add(S4.K, 'crickets'); add(71.5, 'fire_crackle'); add(S4.K2, 'growl', 0.25); add(75.4, 'hmm', 0.0);
  // L: poll
  add(S4.L, 'chime', 0.6); add(77.2, 'pop', 0.6); add(77.5, 'pop', 0.6); add(YES4[0], 'select', 0.7); add(NO4[0], 'select', 0.7); add(84.3, 'ding', 0.6);
})();
window.SFX = SFX4;

// ---------- caches and post-processing ----------
const LAYERS = new Map();
function layer(key, w, h, draw) {
  if (!LAYERS.has(key)) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); LAYERS.set(key, c); }
  return LAYERS.get(key);
}
let small, grain;
let gradeC;
function post(t, o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (!gradeC) { gradeC = document.createElement('canvas'); gradeC.width = W; gradeC.height = H; }
  const gc = gradeC.getContext('2d'); gc.filter = 'saturate(1.18) contrast(1.06)'; gc.clearRect(0, 0, W, H); gc.drawImage(cv, 0, 0); gc.filter = 'none';
  ctx.drawImage(gradeC, 0, 0);
  { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,190,120,0.10)'); g.addColorStop(1, 'rgba(40,70,140,0.10)'); ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (!small) { small = document.createElement('canvas'); small.width = 270; small.height = 480; }
  const s = small.getContext('2d');
  s.filter = `brightness(${o.bth ?? 0.8}) contrast(2.6) blur(6px)`; s.clearRect(0, 0, 270, 480); s.drawImage(cv, 0, 0, 270, 480); s.filter = 'none';
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = o.bloom ?? 0.4; ctx.drawImage(small, 0, 0, W, H); ctx.restore();
  if (o.grade) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = o.gradeA ?? 1; ctx.fillStyle = o.grade; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  const v = ctx.createRadialGradient(540, 900, 520, 540, 960, 1260); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,10,${o.vig ?? 0.5})`);
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  if (!grain) {
    grain = document.createElement('canvas'); grain.width = grain.height = 256;
    const g = grain.getContext('2d'), im = g.createImageData(256, 256);
    for (let i = 0; i < 256 * 256; i++) { const n = hash(i, 77) * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = n; im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
  }
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.05;
  const f = Math.floor(t * 24), ox = -hash(f, 1) * 256, oy = -hash(f, 2) * 256;
  for (let y = oy; y < H; y += 256) for (let x = ox; x < W; x += 256) ctx.drawImage(grain, x, y);
  ctx.restore();
}
function godRays(x, y, t, a = 0.25, col = '255,210,120', n = 9) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const ang = Math.PI * 0.35 + (i / n) * Math.PI * 1.3 + Math.sin(t * 0.4 + i) * 0.03, wdt = 0.03 + hash(i, 5) * 0.05;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 1900); g.addColorStop(0, `rgba(${col},${a * (0.5 + hash(i, 6) * 0.5)})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang - wdt) * 2000, y + Math.sin(ang - wdt) * 2000); ctx.lineTo(x + Math.cos(ang + wdt) * 2000, y + Math.sin(ang + wdt) * 2000); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function sunGlow(x, y, r, col, a) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.25, `rgba(${col},${a * 0.35})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }
function motes(t, x0, y0, w, h, n, seed, col = '255,240,200') {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const x = x0 + ((hash(seed, i) * w + t * 14 * (hash(seed, i, 4) - 0.3)) % w), y = y0 + ((hash(seed, i, 2) * h + t * 10) % h); circle(x, y, 2 + hash(seed, i, 3) * 2.5); ctx.fillStyle = `rgba(${col},${0.22 + 0.22 * Math.sin(t * 2 + i)})`; ctx.fill(); }
  ctx.restore();
}
function letterbox(a) { if (a <= 0) return; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 120 * a); ctx.fillRect(0, H - 120 * a, W, 120 * a); }

// ---------- HUD ----------
function blockIcon(x, y, s) {  // a little planks block in 3/4 view
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, -s * 0.55); ctx.lineTo(s * 0.5, -s * 0.3); ctx.lineTo(0, -s * 0.05); ctx.lineTo(-s * 0.5, -s * 0.3); ctx.closePath(); ctx.fillStyle = '#d2a868'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.3); ctx.lineTo(0, -s * 0.05); ctx.lineTo(0, s * 0.5); ctx.lineTo(-s * 0.5, s * 0.25); ctx.closePath(); ctx.fillStyle = '#a77f4a'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(s * 0.5, -s * 0.3); ctx.lineTo(0, -s * 0.05); ctx.lineTo(0, s * 0.5); ctx.lineTo(s * 0.5, s * 0.25); ctx.closePath(); ctx.fillStyle = '#8a6438'; ctx.fill();
  ctx.strokeStyle = '#3a2614'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(0, -s * 0.55); ctx.lineTo(s * 0.5, -s * 0.3); ctx.lineTo(s * 0.5, s * 0.25); ctx.lineTo(0, s * 0.5); ctx.lineTo(-s * 0.5, s * 0.25); ctx.lineTo(-s * 0.5, -s * 0.3); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.3); ctx.lineTo(0, -s * 0.05); ctx.lineTo(s * 0.5, -s * 0.3); ctx.moveTo(0, -s * 0.05); ctx.lineTo(0, s * 0.5); ctx.stroke();
  ctx.restore();
}
function hud4(t, blocks) {
  ctx.save();
  const label = 'ДЕНЬ 4';
  ctx.font = '400 40px PS2P';
  const lw = ctx.measureText(label).width, w = 110 + lw + 40 + 5 * 64 + 20, x = 540 - w / 2, y = 150;
  const k = backOut(seg(t, 0.05, 0.35));
  ctx.translate(540, y); ctx.scale(k, k); ctx.translate(-540, -y);
  rr(x, y - 52, w, 104, 52); fs('rgba(18,22,44,0.88)', 6, '#5fe43c');
  const night = t >= S4.K;
  rr(x + 32, y - 28, 56, 56, 10); fs(night ? '#f4f1d0' : '#ffe14d', 4);
  ctx.font = '400 40px PS2P'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(label, x + 110, y + 4);
  for (let i = 0; i < 5; i++) heartIcon(x + 110 + lw + 60 + i * 64, y + 2, 60, 1);
  ctx.restore();
  // block counter while building
  const bk = backOut(seg(t, S4.E, S4.E + 0.3)) * (1 - seg(t, S4.H - 0.3, S4.H));
  if (bk > 0) {
    let bump = 0; for (const a of [0.05, 0.1]) bump = Math.max(bump, Math.sin(t * 40) * 0.0);  // steady, the number itself moves
    ctx.save(); ctx.translate(540, 272); ctx.scale(bk, bk);
    rr(-200, -42, 400, 84, 42); fs('rgba(18,22,44,0.88)', 6, '#ffe14d');
    blockIcon(-130, 2, 56);
    ctx.font = '400 38px PS2P'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffe14d'; ctx.fillText('×' + blocks, -80, 4);
    ctx.restore();
  }
}
function subtitle4(t) {
  const s = SUBS4.find(s => t >= s[0] && t < s[1]); if (!s) return;
  const [t0, t1, text, hl] = s, k = backOut(seg(t, t0, t0 + 0.16));
  ctx.save(); ctx.font = '800 58px Rubik';
  const lines = []; let cur = [];
  text.split(' ').forEach(w => { const test = [...cur, w].join(' '); if (ctx.measureText(test).width > 900 && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w); });
  lines.push(cur);
  const Y = 1640, lh = 74, boxH = lines.length * lh + 40, y0 = Y - boxH / 2, maxW = Math.max(...lines.map(l => ctx.measureText(l.join(' ')).width));
  ctx.translate(540, Y); ctx.scale(k, k); ctx.translate(-540, -Y);
  rr(540 - maxW / 2 - 34, y0, maxW + 68, boxH, 26); fs('rgba(18,16,34,0.78)', 0);
  const spoken = seg(t, t0, t1 - 0.15) * text.length; let cc = 0;
  lines.forEach((l, li) => {
    let x = 540 - ctx.measureText(l.join(' ')).width / 2; const y = y0 + 20 + lh / 2 + li * lh + 3;
    l.forEach(w => { ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineWidth = 10; ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.strokeText(w, x, y); ctx.fillStyle = hl.includes(w) ? '#ffe14d' : cc <= spoken ? '#ffffff' : 'rgba(255,255,255,0.55)'; ctx.fillText(w, x, y); x += ctx.measureText(w + ' ').width; cc += w.length + 1; });
  });
  ctx.restore();
}

// ---------- poll ----------
function bellIcon(x, y, s, t, ring) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ring ? Math.sin(t * 18) * 0.25 : 0); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-40, 30); ctx.quadraticCurveTo(-36, -44, 0, -46); ctx.quadraticCurveTo(36, -44, 40, 30); ctx.lineTo(48, 40); ctx.lineTo(-48, 40); ctx.closePath(); fs('#ffe14d', 7, '#3a2a10');
  circle(0, 50, 11); fs('#ffe14d', 6, '#3a2a10'); circle(0, -50, 7); fs('#ffe14d', 5, '#3a2a10');
  ctx.restore();
}
function thumbIcon(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-52, -6, 26, 56, 6); fs('#ffffff', 6, '#2a1010');
  ctx.beginPath(); ctx.moveTo(-20, -4); ctx.lineTo(-2, -24); ctx.lineTo(4, -56); ctx.quadraticCurveTo(22, -58, 18, -26); ctx.lineTo(16, -10); ctx.lineTo(46, -10); ctx.quadraticCurveTo(58, -6, 52, 8); ctx.lineTo(42, 46); ctx.quadraticCurveTo(38, 52, 28, 52); ctx.lineTo(-20, 52); ctx.closePath(); fs('#ffffff', 6, '#2a1010');
  ctx.restore();
}
function pollCard4(t, y, col, big, small_, t0, active, icon, tilt) {
  const kk = backOut(seg(t, t0, t0 + 0.32)); if (kk <= 0) return;
  const pulse = active ? 1 + 0.045 * Math.sin(t * 11) : 1;
  ctx.save(); ctx.translate(540, y); ctx.scale(kk * pulse, kk * pulse); ctx.rotate(tilt);
  if (active) starBurst(0, 0, 470, t, 18, 'rgba(255,255,255,0)', 'rgba(255,255,255,0.16)');
  ctx.globalAlpha = active ? 1 : 0.92;
  rr(-430, -125, 860, 250, 40); fs(col, 10);
  rr(-430, -125, 860, 66, [40, 40, 0, 0]); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
  outlinedText(big, -265, 4, 100, '#ffffff', { stroke: 20 });
  outlinedText(small_, 60, 4, 56, '#ffffff', { stroke: 14 });
  icon();
  ctx.restore();
}
