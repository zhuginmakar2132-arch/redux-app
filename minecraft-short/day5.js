// День 5 «Рыбалка и остров»: timeline, sound cues and the 2D layer (post, HUD, subtitles, the format question, poll cards).
// The 3D scenes live in day5_vox.js (engine) and day5_scenes.js. Times come from LINES5 (day5_warp.js): every scene and
// event is placed relative to the start (L) and end (E) of its voice line, so a new voice take re-times the whole video.
'use strict';

const TEXT5 = [
  ['Доброе утро! Подождите, сначала вопрос.', ['утро!', 'вопрос.']],
  ['Вам нравится такой формат, с красивой графикой? Если да, напишите в комментах «да»!', ['графикой?', '«да»!']],
  ['Так. Сегодня у нас рыбалка. Закидываю...', ['рыбалка.']],
  ['Клюёт! Есть! Первая рыба!', ['Клюёт!', 'рыба!']],
  ['Кубик, лапой рыбу не поймаешь... Погоди. Поймал?!', ['Поймал?!']],
  ['Видите тот островок? Делаем лодку.', ['островок?', 'лодку.']],
  ['Тихо... только вёсла и вода.', ['вода.']],
  ['Посажу тут сакуру. Расти, маленькая.', ['сакуру.']],
  ['Цветы, фонарики... вот теперь красиво.', ['красиво.']],
  ['Ой, дождь! Ничего, переждём под деревом.', ['дождь!']],
  ['Смотрите... радуга.', ['радуга.']],
  ['Вечером жарим рыбу. Кубику самый большой кусок.', ['рыбу.', 'кусок.']],
  ['А пещера всё ещё ждёт...', ['пещера', 'ждёт...']],
  ['Что делаем завтра? Идём в пещеру, жмите подписку. Строим маяк на острове, ставьте лайк.', ['завтра?', 'пещеру,', 'подписку.', 'маяк', 'лайк.']],
];
const L = LINES5.map(l => l[0]), E = LINES5.map(l => l[1]);
// subtitles: each line split at sentence ends, timed by its share of the letters
const SUBS5 = [];
TEXT5.forEach(([text, hl], i) => {
  const parts = text.match(/[^.!?…]+[.!?…»]*(\s|$)/g).map(s => s.trim()).filter(Boolean);
  const chunks = []; let cur = '';
  for (const p of parts) { if ((cur + ' ' + p).trim().length <= 34 || !cur) cur = (cur + ' ' + p).trim(); else { chunks.push(cur); cur = p; } }
  if (cur) chunks.push(cur);
  const total = chunks.reduce((a, c) => a + c.length, 0), span = E[i] - L[i];
  let t = L[i];
  chunks.forEach((c, k) => { const d = span * c.length / total; SUBS5.push([t + 0.05, k === chunks.length - 1 ? E[i] + 0.25 : t + d, c, hl]); t += d; });
});
// scenes
const S5 = {
  A: 0, A2: L[1] - 0.25, B: L[2] - 0.5, B2: L[3] - 0.7, C: L[4] - 0.4, D: L[5] - 0.3, D2: L[5] + 1.5, E: L[6] - 0.4, E2: L[6] + 2.4,
  F: L[7] - 0.6, G: L[8] - 0.3, H: L[9] - 0.3, I: L[10] - 0.5, J: L[11] - 0.6, K: L[12] - 0.3, L: L[13] - 0.4, END: DUR5,
};
const EV5 = {
  stretch: 0.9, card0: L[1] + 0.1, card1: E[1] + 0.9,
  cast: L[2] + (E[2] - L[2]) * 0.7, land: L[2] + (E[2] - L[2]) * 0.7 + 0.75, bite: L[3] - 0.35, catch: L[3] + (E[3] - L[3]) * 0.33,
  swipe: L[4] + (E[4] - L[4]) * 0.45, gotit: L[4] + (E[4] - L[4]) * 0.68, point: L[5] + 0.2, boat0: S5.D2 + 0.1, boat1: S5.E - 0.3,
  plant: L[7] + 0.5, grow0: L[7] + (E[7] - L[7]) * 0.55, grow1: S5.G + 0.6, flowers0: S5.G + 0.1, flowers1: E[8] - 0.2, lamps0: L[8] + (E[8] - L[8]) * 0.4,
  rain0: S5.H + 0.1, rainbow0: L[10] - 0.1, give: L[11] + (E[11] - L[11]) * 0.62, poll0: S5.L + 0.1,
};
const YES5 = [L[13] + (E[13] - L[13]) * 0.22, L[13] + (E[13] - L[13]) * 0.58], NO5 = [L[13] + (E[13] - L[13]) * 0.6, E[13]];
const CUTS5 = [S5.A2, S5.B, S5.B2, S5.C, S5.D, S5.D2, S5.E, S5.E2, S5.F, S5.G, S5.H, S5.I, S5.J, S5.K, S5.L];

// ---------- sound cues ----------
const SFX5 = [];
(function () {
  const add = (t, type, v = 1) => SFX5.push({ t: +Math.max(0, t).toFixed(3), type, v });
  add(0.1, 'birds', 0.8); add(0.4, 'water_lap', 0.6); add(EV5.stretch, 'sunrise', 0.4); add(3.0, 'birds', 0.6);
  add(EV5.card0, 'pop', 0.7); add(EV5.card0 + 0.35, 'ding', 0.5);
  add(S5.B, 'water_lap', 0.7); add(EV5.cast - 0.15, 'swish', 0.8); add(EV5.cast, 'reel', 0.7); add(EV5.land, 'plop', 0.8);
  for (let i = 0; i < 3; i++) add(EV5.bite + i * 0.28, 'plop', 0.45); add(EV5.catch, 'splash', 0.8); add(EV5.catch + 0.05, 'reel', 0.8); add(EV5.catch + 0.6, 'flop', 0.7); add(EV5.catch + 0.75, 'tada', 0.4);
  add(EV5.swipe - 0.1, 'swish', 0.5); add(EV5.swipe, 'splash', 0.9); add(EV5.gotit, 'bark', 0.7); add(EV5.gotit + 0.15, 'sparkle', 0.5);
  add(EV5.point, 'birds', 0.6); for (let i = 0; i < 9; i++) add(lerp(EV5.boat0, EV5.boat1, i / 9), 'place', 0.5);
  add(S5.E, 'water_lap', 0.8); for (let t = S5.E + 0.5; t < S5.F - 0.3; t += 1.25) add(t, 'oar', 0.7); add(S5.E2, 'birds', 0.5);
  add(EV5.plant, 'dig', 0.7); add(EV5.plant + 0.3, 'seed', 0.6); add(EV5.grow0, 'grow', 1.0); add(EV5.grow0 + 1.4, 'grow', 0.8); add(EV5.grow1 - 0.2, 'sparkle', 0.7);
  for (let i = 0; i < 6; i++) add(lerp(EV5.flowers0, EV5.flowers1, i / 6), 'pop', 0.45); [0, 0.3, 0.6, 0.9].forEach(d => add(EV5.lamps0 + d, 'clink', 0.5));
  add(EV5.rain0, 'rain', 1.0); add(EV5.rain0 + 1.6, 'thunder', 0.5);
  add(EV5.rainbow0, 'chime', 0.8); add(EV5.rainbow0 + 0.6, 'sparkle', 0.5); add(EV5.rainbow0 + 1.0, 'birds', 0.6);
  add(S5.J, 'fire_crackle', 0.9); add(S5.J + 0.4, 'sizzle', 0.6); add(EV5.give, 'eat', 0.7); add(EV5.give + 0.4, 'bark', 0.6);
  add(S5.K, 'crickets', 0.8); add(S5.K + 0.4, 'growl', 0.25);
  add(S5.L, 'chime', 0.6); add(S5.L + 0.5, 'pop', 0.6); add(S5.L + 0.8, 'pop', 0.6); add(YES5[0], 'select', 0.7); add(NO5[0], 'select', 0.7); add(E[13] + 0.3, 'ding', 0.6);
})();
window.SFX = SFX5;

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
function hud4_unused(t, blocks) {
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

// ---------- day 5 HUD: day pill, hearts and a fish counter ----------
function fishIcon(x, y, s, cooked) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 60, s / 60);
  ctx.beginPath(); ctx.ellipse(4, 0, 24, 14, 0, 0, Math.PI * 2); fs(cooked ? '#b0703a' : '#8ab4d8', 5, '#1a2a3a');
  ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-32, -13); ctx.lineTo(-32, 13); ctx.closePath(); fs(cooked ? '#7a4220' : '#3a6a98', 5, '#1a2a3a');
  circle(16, -3, 3.5); ctx.fillStyle = '#111'; ctx.fill();
  ctx.restore();
}
function hud5(t, fish) {
  ctx.save();
  const label = 'ДЕНЬ 5';
  ctx.font = '400 40px PS2P';
  const lw = ctx.measureText(label).width, w = 110 + lw + 40 + 5 * 64 + 20, x = 540 - w / 2, y = 150;
  const k = backOut(seg(t, 0.05, 0.35));
  ctx.translate(540, y); ctx.scale(k, k); ctx.translate(-540, -y);
  rr(x, y - 52, w, 104, 52); fs('rgba(18,22,44,0.88)', 6, '#5fe43c');
  const night = t >= S5.K;
  rr(x + 32, y - 28, 56, 56, 10); fs(night ? '#f4f1d0' : '#ffe14d', 4);
  ctx.font = '400 40px PS2P'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(label, x + 110, y + 4);
  for (let i = 0; i < 5; i++) heartIcon(x + 110 + lw + 60 + i * 64, y + 2, 60, 1);
  ctx.restore();
  const fk = backOut(seg(t, EV5.catch + 0.7, EV5.catch + 1.0)) * (1 - seg(t, S5.L - 0.3, S5.L));
  if (fk > 0) {
    const bump = Math.max(0, 1 - Math.abs(t - EV5.gotit - 0.2) * 4) * 0.15;
    ctx.save(); ctx.translate(540, 272); ctx.scale(fk * (1 + bump), fk * (1 + bump));
    rr(-170, -42, 340, 84, 42); fs('rgba(18,22,44,0.88)', 6, '#8ad0ff');
    fishIcon(-95, 2, 64, t > S5.J + 0.6);
    ctx.font = '400 38px PS2P'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#8ad0ff'; ctx.fillText('×' + fish, -40, 4);
    ctx.restore();
  }
}
function subtitle5(t) {
  const s = SUBS5.find(s => t >= s[0] && t < s[1]); if (!s) return;
  const [t0, t1, text, hl] = s, k = backOut(seg(t, t0, t0 + 0.16));
  ctx.save(); ctx.font = '800 58px Rubik';
  const lines = []; let cur = [];
  text.split(' ').forEach(w => { const test = [...cur, w].join(' '); if (ctx.measureText(test).width > 900 && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w); });
  lines.push(cur);
  const Y = 1640, lh = 74, boxH = lines.length * lh + 40, y0 = Y - boxH / 2, maxW = Math.max(...lines.map(l => ctx.measureText(l.join(' ')).width));
  ctx.translate(540, Y); ctx.scale(k, k); ctx.translate(-540, -Y);
  rr(540 - maxW / 2 - 34, y0, maxW + 68, boxH, 26); fs('rgba(18,16,34,0.78)', 0);
  const spoken = seg(t, t0, t1 - 0.25) * text.length; let cc = 0;
  lines.forEach((l, li) => {
    let x = 540 - ctx.measureText(l.join(' ')).width / 2; const y = y0 + 20 + lh / 2 + li * lh + 3;
    l.forEach(w => { ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineWidth = 10; ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.strokeText(w, x, y); ctx.fillStyle = hl.includes(w) ? '#ffe14d' : cc <= spoken ? '#ffffff' : 'rgba(255,255,255,0.55)'; ctx.fillText(w, x, y); x += ctx.measureText(w + ' ').width; cc += w.length + 1; });
  });
  ctx.restore();
}
// ---------- the format question at the start ----------
function bubbleIcon(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 5) * 0.06);
  rr(-48, -40, 96, 70, 22); fs('#ffffff', 7, '#1a2440');
  ctx.beginPath(); ctx.moveTo(-18, 28); ctx.lineTo(-30, 52); ctx.lineTo(4, 28); ctx.closePath(); fs('#ffffff', 0); ctx.strokeStyle = '#1a2440'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-18, 30); ctx.lineTo(-30, 52); ctx.lineTo(4, 30); ctx.stroke();
  for (let i = 0; i < 3; i++) { circle(-24 + i * 24, -5, 7); ctx.fillStyle = '#3a8aff'; ctx.fill(); }
  ctx.restore();
}
function formatCard(t) {
  const k = backOut(seg(t, EV5.card0, EV5.card0 + 0.35)) * (1 - easeIn(seg(t, EV5.card1, EV5.card1 + 0.3)));
  if (k <= 0) return;
  ctx.save(); ctx.translate(540, 640); ctx.scale(k, k); ctx.rotate(Math.sin(t * 2.2) * 0.012);
  starBurst(0, 0, 560, t, 18, 'rgba(255,255,255,0)', 'rgba(255,230,140,0.12)');
  rr(-440, -210, 880, 420, 48); fs('rgba(18,22,48,0.9)', 10, '#ffe14d');
  outlinedText('НРАВИТСЯ', 0, -118, 88, '#ffffff', { stroke: 16 });
  outlinedText('ТАКАЯ ГРАФИКА?', 0, -28, 74, '#ffe14d', { stroke: 16 });
  rr(-380, 50, 760, 120, 60); fs('#2f9a3a', 8, '#123a16');
  bubbleIcon(-290, 104, 0.8, t);
  ctx.save(); ctx.font = '800 50px Rubik'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineWidth = 12; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
  const tx = -215; ctx.strokeText('ПИШИ «ДА» В КОММЕНТАХ', tx, 113); ctx.fillStyle = '#ffffff'; ctx.fillText('ПИШИ «ДА» В КОММЕНТАХ', tx, 113); ctx.restore();
  ctx.restore();
}
// ---------- the poll ----------
function pollCard5(t, y, col, big, small_, t0, active, icon, tilt) {
  const kk = backOut(seg(t, t0, t0 + 0.32)); if (kk <= 0) return;
  const pulse = active ? 1 + 0.045 * Math.sin(t * 11) : 1;
  ctx.save(); ctx.translate(540, y); ctx.scale(kk * pulse, kk * pulse); ctx.rotate(tilt);
  if (active) starBurst(0, 0, 470, t, 18, 'rgba(255,255,255,0)', 'rgba(255,255,255,0.16)');
  ctx.globalAlpha = active ? 1 : 0.92;
  rr(-430, -125, 860, 250, 40); fs(col, 10);
  rr(-430, -125, 860, 66, [40, 40, 0, 0]); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
  outlinedText(big, -205, -2, 78, '#ffffff', { stroke: 18 });
  outlinedText(small_, -205, 70, 40, '#ffffff', { stroke: 10 });
  icon();
  ctx.restore();
}
function pollCards5(t) {
  ctx.fillStyle = `rgba(8,8,28,${0.35 * seg(t, S5.L, S5.L + 0.4)})`; ctx.fillRect(0, 0, W, 1200);
  const tk = backOut(seg(t, S5.L + 0.05, S5.L + 0.4));
  if (tk > 0) {
    ctx.save(); ctx.translate(540, 400); ctx.scale(tk, tk); ctx.rotate(Math.sin(t * 2.4) * 0.015);
    outlinedText('ЧТО ДЕЛАЕМ', 0, -50, 100, '#ffffff');
    outlinedText('ЗАВТРА?', 0, 58, 100, '#ffe14d');
    ctx.restore();
  }
  const bl = Math.floor(t * 2.5) % 2, late = t >= E[13] + 0.2;
  const a1 = (t >= YES5[0] && t < YES5[1] + 0.1) || (late && bl === 0), a2 = (t >= NO5[0] && t < NO5[1] + 0.1) || (late && bl === 1);
  pollCard5(t, 760, '#6a4ab0', 'ПЕЩЕРА', 'ЖМИ ПОДПИСКУ', S5.L + 0.5, a1, () => bellIcon(300, 0, 1.0, t, a1), 0.015);
  pollCard5(t, 1050, '#2a8ad0', 'МАЯК', 'СТАВЬ ЛАЙК', S5.L + 0.8, a2, () => thumbIcon(300, 0, 1.0), -0.015);
}
