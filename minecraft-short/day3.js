// День 3 — «Спасти Кубика»: timeline, sound cues and the 2D layer (post, HUD, subtitles, map, poll cards).
// The 3D voxel scenes live in day3_vox.js (engine) and day3_scenes.js.
'use strict';

const SUBS3 = [
  [0.41, 3.75, 'Вы выбрали ДВА! Держись, Кубик, я иду!', ['ДВА!']],
  [3.86, 6.5, 'Бегу через ночной лес... лай всё ближе!', ['ближе!']],
  [6.6, 8.75, 'Скелет натягивает лук...', ['лук...']],
  [8.86, 10.42, 'Время замедляется...', ['замедляется...']],
  [10.47, 12.4, 'Отбил стрелу мечом!', ['Отбил']],
  [12.51, 13.7, 'Ещё две стрелы...', ['две']],
  [13.73, 14.5, 'уворот...', ['уворот...']],
  [14.53, 15.85, 'удар!', ['удар!']],
  [15.94, 17.9, 'Скелет рассыпался!', ['рассыпался!']],
  [17.92, 20.6, 'А Кубику — целая гора косточек!', ['косточек!']],
  [20.7, 21.6, 'Но малыш!', ['малыш!']],
  [21.63, 23.3, 'Бегу в деревню...', ['деревню...']],
  [23.35, 24.5, 'Дверь выбита...', ['выбита...']],
  [24.52, 26.1, 'а внутри никого.', ['никого.']],
  [26.18, 27.6, 'И тут — голем!', ['голем!']],
  [27.64, 29.05, 'Малыш сидит у него на плече,', ['плече,']],
  [29.08, 31.3, 'а зомби снова удирает!', ['удирает!']],
  [31.39, 32.9, 'Кузнец больше не смеётся.', ['смеётся.']],
  [32.93, 35.3, 'Он дарит мне железный меч!', ['железный', 'меч!']],
  [35.37, 37.5, 'Малыш протягивает старую карту...', ['карту...']],
  [37.55, 39.9, 'а Кубик взял след зомби.', ['след']],
  [39.97, 40.85, 'Куда идём?', ['идём?']],
  [40.89, 42.98, 'Один — за сокровищем по карте.', ['Один']],
  [43.02, 45.6, 'Два — по следу зомби в пещеру.', ['Два']],
];
const S3 = { A: 0, B: 3.8, C: 6.55, D: 8.8, E: 12.45, F: 15.9, G: 20.65, H: 23.3, I: 26.12, J: 31.3, K: 35.3, K2: 37.5, L: 39.9, M: 45.6 };
const SLOW0 = 8.86, SLOW1 = 10.47, PARRY = 10.52;
const ARROWS = [12.7, 13.2];
const ROLL = [13.73, 14.25], STRIKE = 14.55;
const BONES_T = [18.1, 20.1];
const ROAR = 26.2, FLING = 29.1;
const ITEM = 32.95;
const PRESS3 = 46.35;
const FLASH3 = [S3.B, S3.C, S3.E, S3.F, S3.G, S3.H, S3.I, S3.J, S3.K, S3.K2, S3.L, S3.M];

// ---------- sound cues (final time) ----------
const SFX3 = [];
(function () {
  const add = (t, type, v = 1) => SFX3.push({ t: +t.toFixed(3), type, v });
  add(0.3, 'fanfare'); add(0.3, 'confetti'); add(1.2, 'select'); add(2.8, 'whoosh');
  add(S3.B, 'run'); add(4.9, 'run'); add(5.7, 'bark', 0.6); add(6.0, 'bark', 0.7);
  add(6.7, 'creak'); add(7.6, 'bark'); add(8.3, 'run', 0.7);
  add(SLOW0, 'slowmo'); add(SLOW0 + 0.05, 'arrow', 0.8); [9.2, 9.6, 10.0].forEach(x => add(x, 'tick', 0.8));
  add(PARRY, 'dzin'); add(PARRY, 'swoosh');
  ARROWS.forEach(a => add(a, 'arrow')); add(13.95, 'thunk'); add(14.3, 'thunk', 0.8);
  add(ROLL[0], 'swoosh'); add(ROLL[1], 'thud', 0.6);
  add(STRIKE - 0.05, 'swoosh'); add(STRIKE, 'crit'); add(STRIKE + 0.05, 'shatter');
  add(15.95, 'tada'); add(16.3, 'bark'); add(16.8, 'bark', 0.8);
  for (let i = 0; i < 12; i++) add(BONES_T[0] + i * (BONES_T[1] - BONES_T[0]) / 12, 'pop', 0.5);
  add(20.7, 'sting_low'); add(21.65, 'run'); add(22.5, 'run');
  add(S3.H, 'door_slam', 0.5); add(24.5, 'hmm', 0.0); add(24.55, 'heartbeat');
  add(ROAR, 'rumble'); add(ROAR + 0.1, 'thud'); add(27.0, 'thud'); add(27.8, 'kid', 0.8);
  add(FLING - 0.1, 'swoosh'); add(FLING, 'hit'); add(FLING + 0.1, 'groan'); add(29.7, 'ignite'); add(29.9, 'run');
  add(31.4, 'clink', 0.6); add(ITEM, 'item'); add(ITEM + 0.2, 'sparkle'); add(34.1, 'unsheathe');
  add(35.45, 'paper'); add(36.4, 'sparkle', 0.6); add(37.6, 'sniff'); add(38.3, 'sniff', 0.8); add(38.9, 'sting_low', 0.8);
  add(S3.L, 'ding'); add(40.89, 'select'); add(43.02, 'select'); add(44.7, 'ding', 0.7);
  add(S3.M, 'whoosh'); add(PRESS3, 'press'); add(PRESS3 + 0.1, 'bellring'); add(46.75, 'pop'); add(46.9, 'eat'); add(47.0, 'heal');
  FLASH3.forEach(f => add(f, 'swish'));
})();

// ---------- caches and post-processing ----------
const LAYERS = new Map();
function layer(key, w, h, draw) {
  if (!LAYERS.has(key)) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); LAYERS.set(key, c); }
  return LAYERS.get(key);
}

let small, grain;
function post(t, o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (!small) { small = document.createElement('canvas'); small.width = 270; small.height = 480; }
  const s = small.getContext('2d');
  s.filter = 'brightness(0.85) contrast(2.4) blur(5px)'; s.clearRect(0, 0, 270, 480); s.drawImage(cv, 0, 0, 270, 480); s.filter = 'none';
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = o.bloom ?? 0.45; ctx.drawImage(small, 0, 0, W, H); ctx.restore();
  if (o.grade) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = o.grade; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  const v = ctx.createRadialGradient(540, 900, 500, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,10,${o.vig ?? 0.55})`);
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  if (!grain) {
    grain = document.createElement('canvas'); grain.width = grain.height = 256;
    const g = grain.getContext('2d'), im = g.createImageData(256, 256);
    for (let i = 0; i < 256 * 256; i++) { const n = hash(i, 77) * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = n; im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
  }
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.07;
  const f = Math.floor(t * 24), ox = -hash(f, 1) * 256, oy = -hash(f, 2) * 256;
  for (let y = oy; y < H; y += 256) for (let x = ox; x < W; x += 256) ctx.drawImage(grain, x, y);
  ctx.restore();
}
function godRays(x, y, t, a = 0.25, col = '255,210,120', n = 9) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const ang = Math.PI * 0.55 + (i / n) * Math.PI * 0.9 + Math.sin(t * 0.4 + i) * 0.03, wdt = 0.035 + hash(i, 5) * 0.05;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 1900); g.addColorStop(0, `rgba(${col},${a * (0.5 + hash(i, 6) * 0.5)})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang - wdt) * 2000, y + Math.sin(ang - wdt) * 2000); ctx.lineTo(x + Math.cos(ang + wdt) * 2000, y + Math.sin(ang + wdt) * 2000); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function motes(t, x0, y0, w, h, n, seed) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const x = x0 + ((hash(seed, i) * w + t * 14 * (hash(seed, i, 4) - 0.3)) % w), y = y0 + ((hash(seed, i, 2) * h + t * 10) % h); circle(x, y, 2 + hash(seed, i, 3) * 2.5); ctx.fillStyle = `rgba(255,240,200,${0.25 + 0.25 * Math.sin(t * 2 + i)})`; ctx.fill(); }
  ctx.restore();
}
function hud3(t) {
  ctx.save();
  const label = 'ДЕНЬ 3';
  ctx.font = '400 40px PS2P';
  const lw = ctx.measureText(label).width, w = 110 + lw + 40 + 5 * 64 + 20, x = 540 - w / 2, y = 150;
  const k = backOut(seg(t, 0.05, 0.35));
  ctx.translate(540, y); ctx.scale(k, k); ctx.translate(-540, -y);
  rr(x, y - 52, w, 104, 52); fs('rgba(18,22,44,0.92)', 6, '#5fe43c');
  const day = t >= S3.G + 1;
  rr(x + 32, y - 28, 56, 56, 10); fs(day ? '#ffe14d' : '#f4f1d0', 4);
  ctx.font = '400 40px PS2P'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(label, x + 110, y + 4);
  for (let i = 0; i < 5; i++) heartIcon(x + 110 + lw + 60 + i * 64, y + 2, 60, 1);
  ctx.restore();
  // Kubik's bones
  const n = t < BONES_T[0] ? 0 : Math.min(12, Math.floor((t - BONES_T[0]) / ((BONES_T[1] - BONES_T[0]) / 12)) + 1);
  const bk = backOut(seg(t, S3.F, S3.F + 0.3));
  if (bk > 0) {
    let bump = 0; for (let i = 0; i < n; i++) { const a = t - (BONES_T[0] + i * (BONES_T[1] - BONES_T[0]) / 12); if (a < 0.2) bump = Math.max(bump, 1 - a / 0.2); }
    ctx.save(); ctx.translate(540, 272); ctx.scale(bk * (1 + 0.12 * bump), bk * (1 + 0.12 * bump));
    rr(-190, -42, 380, 84, 42); fs('rgba(18,22,44,0.92)', 6, '#ffe14d');
    drawWolf(-110, 32, 0.22, t, { face: 1, happy: true, collar: 1, wag: true });
    drawBone(10, 0, 70, -0.3);
    ctx.font = '400 38px PS2P'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffe14d'; ctx.fillText('×' + n, 60, 4);
    ctx.restore();
  }
}
function subtitle3(t) {
  const s = SUBS3.find(s => t >= s[0] && t < s[1]); if (!s) return;
  const [t0, t1, text, hl] = s, k = backOut(seg(t, t0, t0 + 0.16));
  ctx.save(); ctx.font = '800 58px Rubik';
  const lines = []; let cur = [];
  text.split(' ').forEach(w => { const test = [...cur, w].join(' '); if (ctx.measureText(test).width > 900 && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w); });
  lines.push(cur);
  const lh = 74, boxH = lines.length * lh + 40, y0 = 1640 - boxH / 2, maxW = Math.max(...lines.map(l => ctx.measureText(l.join(' ')).width));
  ctx.translate(540, 1640); ctx.scale(k, k); ctx.translate(-540, -1640);
  rr(540 - maxW / 2 - 34, y0, maxW + 68, boxH, 26); fs('rgba(18,16,34,0.82)', 0);
  const spoken = seg(t, t0, t1 - 0.15) * text.length; let cc = 0;
  lines.forEach((l, li) => {
    let x = 540 - ctx.measureText(l.join(' ')).width / 2; const y = y0 + 20 + lh / 2 + li * lh + 3;
    l.forEach(w => { ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineWidth = 10; ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.strokeText(w, x, y); ctx.fillStyle = hl.includes(w) ? '#ffe14d' : cc <= spoken ? '#ffffff' : 'rgba(255,255,255,0.55)'; ctx.fillText(w, x, y); x += ctx.measureText(w + ' ').width; cc += w.length + 1; });
  });
  ctx.restore();
}

function drawMap(x, y, w, h, k, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, k);
  ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2);
  for (let i = 0; i <= 10; i++) ctx.lineTo(-w / 2 + i * w / 10, -h / 2 + (hash(i, 61) - 0.5) * 18);
  for (let i = 0; i <= 10; i++) ctx.lineTo(w / 2 + (hash(i, 62) - 0.5) * 18, -h / 2 + i * h / 10);
  for (let i = 10; i >= 0; i--) ctx.lineTo(-w / 2 + i * w / 10, h / 2 + (hash(i, 63) - 0.5) * 18);
  for (let i = 10; i >= 0; i--) ctx.lineTo(-w / 2 + (hash(i, 64) - 0.5) * 18, -h / 2 + i * h / 10);
  ctx.closePath(); fs('#e9cf98', 8);
  ctx.save(); ctx.clip();
  const g = ctx.createRadialGradient(0, 0, w * 0.2, 0, 0, w * 0.7); g.addColorStop(0, 'rgba(120,70,20,0)'); g.addColorStop(1, 'rgba(120,70,20,0.45)'); ctx.fillStyle = g; ctx.fillRect(-w, -h, w * 2, h * 2);
  // sea and land
  ctx.fillStyle = '#9cc7c2'; ctx.beginPath(); ctx.ellipse(-w * 0.38, h * 0.32, w * 0.3, h * 0.25, 0.3, 0, Math.PI * 2); ctx.fill();
  // mountains
  ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 6; ctx.lineJoin = 'round';
  [[-0.3, -0.25], [-0.18, -0.3], [-0.06, -0.24]].forEach(([mx, my]) => { ctx.beginPath(); ctx.moveTo(w * mx - 40, h * my + 30); ctx.lineTo(w * mx, h * my - 30); ctx.lineTo(w * mx + 40, h * my + 30); ctx.stroke(); });
  // village
  ctx.fillStyle = '#9c4f2a'; [[-0.32, 0.02], [-0.26, 0.05]].forEach(([vx, vy]) => { ctx.fillRect(w * vx - 18, h * vy - 14, 36, 28); });
  // desert and pyramid
  ctx.fillStyle = 'rgba(240,200,110,0.9)'; ctx.beginPath(); ctx.ellipse(w * 0.26, h * 0.12, w * 0.22, h * 0.28, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(w * 0.2, h * 0.05); ctx.lineTo(w * 0.28, -h * 0.12); ctx.lineTo(w * 0.36, h * 0.05); ctx.closePath(); fs('#e0a855', 5, '#6b4a2a');
  // palm
  ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(w * 0.12, h * 0.22); ctx.quadraticCurveTo(w * 0.1, h * 0.12, w * 0.13, h * 0.06); ctx.stroke();
  ctx.fillStyle = '#4f7f2e'; for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(w * 0.13, h * 0.06); ctx.rotate(i * 1.6 + 0.4); ctx.beginPath(); ctx.ellipse(18, 0, 22, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  // dashed path to the X
  const path = [[-0.29, 0.06], [-0.18, 0.18], [-0.02, 0.1], [0.1, 0.28], [0.24, 0.3], [0.3, 0.2]];
  const draw = seg(t, 35.7, 36.9);
  ctx.save(); ctx.setLineDash([16, 14]); ctx.strokeStyle = '#c1121f'; ctx.lineWidth = 7; ctx.beginPath();
  path.forEach(([px, py], i) => { if (i / (path.length - 1) <= draw + 0.01) i ? ctx.lineTo(w * px, h * py) : ctx.moveTo(w * px, h * py); }); ctx.stroke(); ctx.restore();
  if (draw >= 1) { const xk = backOut(seg(t, 36.9, 37.2)); ctx.save(); ctx.translate(w * 0.3, h * 0.2); ctx.scale(xk, xk); ctx.strokeStyle = '#c1121f'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-30, -30); ctx.lineTo(30, 30); ctx.moveTo(30, -30); ctx.lineTo(-30, 30); ctx.stroke(); ctx.restore(); }
  // compass
  ctx.save(); ctx.translate(w * 0.36, -h * 0.32); ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 5; circle(0, 0, 44); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(12, 0); ctx.lineTo(0, 60); ctx.lineTo(-12, 0); ctx.closePath(); ctx.fillStyle = '#6b4a2a'; ctx.fill(); ctx.restore();
  ctx.restore();
  ctx.restore();
}
function pollCard3(t, i, y, col, l1, l2, t0, active, icon) {
  const kk = backOut(seg(t, t0, t0 + 0.3)); if (kk <= 0) return;
  const pulse = active ? 1 + 0.05 * Math.sin(t * 12) : 1;
  ctx.save(); ctx.translate(540, y); ctx.scale(kk * pulse, kk * pulse); ctx.rotate(i === 1 ? -0.015 : 0.015);
  if (active) starBurst(0, 0, 480, t, 18, 'rgba(255,255,255,0)', 'rgba(255,255,255,0.18)');
  rr(-430, -130, 860, 260, 40); fs(col, 10);
  rr(-430, -130, 860, 70, [40, 40, 0, 0]); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
  rr(-400, -95, 190, 190, 30); fs('#ffffff', 8);
  outlinedText(String(i), -305, 4, 130, col, { stroke: 18 });
  outlinedText(l1, 20, -42, 52, '#ffffff', { stroke: 15 });
  outlinedText(l2, 20, 44, 44, '#ffffff', { stroke: 13 });
  icon();
  ctx.restore();
}
window.SFX = SFX3;
