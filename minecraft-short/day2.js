// День 2 — «Голод». Uses the drawing helpers from scene.js. Scene time t (0..30);
// the final timeline is mapped onto it by WARP2 (day2_warp.js, generated from the voiceover).
'use strict';

const SUBS2 = [
  [0.20, 2.40, 'Вы выбрали ДВА! Открываю дверь...', ['ДВА!']],
  [2.60, 5.20, 'Деревянный меч против зомби! Вжух! Вжух!', ['Вжух!']],
  [5.40, 7.60, 'Он бьёт в ответ... минус сердце, минус два!', ['минус']],
  [7.80, 9.80, 'Последний удар... и тут встаёт солнце!', ['солнце!']],
  [9.80, 11.40, 'Он горит и убегает в лес!', ['горит']],
  [11.60, 13.20, 'Кажется, мы ещё встретимся...', ['встретимся...']],
  [13.40, 14.10, 'Победа!', ['Победа!']],
  [14.10, 16.00, 'Но живот урчит. Еды — ноль.', ['ноль.']],
  [16.20, 17.30, 'Корова! Стой!', ['Корова!']],
  [17.30, 18.25, 'Я в яме.', ['яме.']],
  [18.40, 20.00, 'Зато жарю стейк. Ммм!', ['стейк.']],
  [20.20, 21.80, 'А за спиной кто-то шипит...', ['шипит...']],
  [21.80, 22.70, 'Это КРИПЕР!', ['КРИПЕР!']],
  [22.80, 24.20, 'Бежать в землянку?', ['Бежать']],
  [24.20, 25.70, 'Или ударить крипера?', ['ударить']],
  [25.90, 30.00, 'Пиши: один или два!', ['один', 'два!']],
];
const S2 = { A: 0, B: 2.6, C: 7.8, C2: 11.6, D: 13.4, E: 16.2, F: 18.4, G: 20.2, H: 22.8 };
const D2_BANGS = [0.45, 0.95, 1.45];
const DOOR_BREAK = 2.15;
const SLASH = [3.5, 4.3, 4.75];
const ZHIT = [6.3, 7.05];
const CRIT = 8.25;
const FIRE = 9.7;
const FALL = 17.35;
const EAT = [19.25, 19.6];
const HISS = 21.0;
const TURN = 21.8;
const FLASH2 = [S2.B, S2.C2, S2.D, S2.E, S2.F, S2.G, S2.H];
const GY = 1380, GS = 135;

// ---------- sound cues ----------
const SFX2 = [];
(function () {
  const add = (t, type, v = 1) => SFX2.push({ t: +t.toFixed(3), type, v });
  D2_BANGS.forEach(b => add(b, 'bang', 0.8));
  add(0.25, 'fanfare'); add(0.25, 'confetti');
  add(1.3, 'unsheathe'); add(DOOR_BREAK, 'door_break');
  SLASH.forEach(s => { add(s - 0.06, 'swoosh'); add(s, 'hit'); });
  ZHIT.forEach(z => { add(z - 0.1, 'groan_short'); add(z, 'hurt'); });
  add(CRIT - 0.06, 'swoosh'); add(CRIT, 'crit');
  add(8.9, 'sunrise'); add(FIRE, 'ignite'); add(9.9, 'run');
  add(12.1, 'groan'); add(S2.D, 'tada'); add(S2.D, 'confetti');
  add(14.35, 'growl'); add(15.15, 'growl');
  add(16.3, 'moo'); add(16.25, 'run'); add(FALL, 'fall'); add(17.6, 'moo');
  add(18.5, 'sizzle'); EAT.forEach(e => add(e, 'eat')); add(19.7, 'heal');
  add(HISS, 'hiss'); add(TURN, 'sting_low');
  add(S2.H, 'ding'); add(22.85, 'select'); add(24.25, 'select'); add(25.9, 'ding');
  FLASH2.forEach(f => add(f, 'swish'));
})();

// ---------- extra art ----------
function drawZombieL(x, y, sc, t, hit, filter) {
  ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); drawZombie(0, 0, sc, t, hit, filter); ctx.restore();
}
function flames(x, y, w, h, t, k = 1) {
  ctx.save(); ctx.globalAlpha = clamp(k);
  for (let i = 0; i < 7; i++) {
    const fx = x - w / 2 + (i + 0.5) * w / 7;
    const fh = h * (0.55 + 0.35 * Math.sin(t * 17 + i * 1.9) + 0.2 * hash(i, Math.floor(t * 14)));
    ctx.fillStyle = i % 2 ? '#ffd23f' : '#ff6a1a';
    ctx.beginPath(); ctx.moveTo(fx - w / 9, y); ctx.quadraticCurveTo(fx, y - fh * 1.5, fx + w / 9, y); ctx.fill();
  }
  ctx.restore();
}
function smokeTrail(t, t0, x0, y0, vx, seed, n = 10) {
  for (let i = 0; i < n; i++) {
    const born = t0 + i * 0.12, a = t - born;
    if (a < 0 || a > 1.2) continue;
    const px = x0 + vx * (born - t0) - 40 + hash(seed, i) * 80, py = y0 - a * 220;
    circle(px, py, 30 + a * 60); ctx.fillStyle = `rgba(80,80,90,${0.5 * (1 - a / 1.2)})`; ctx.fill();
  }
}
function confetti(t, t0, seed, dur = 1.6) {
  const a = t - t0; if (a < 0 || a > dur) return;
  const cols = ['#ff3b3b', '#ffd23f', '#5fe43c', '#2b7bff', '#ff4d9a', '#ffffff'];
  for (let i = 0; i < 70; i++) {
    const x = 540 + (hash(seed, i, 1) - 0.5) * 1300 * (0.3 + a);
    const y = 700 + (hash(seed, i, 2) - 0.75) * 900 + a * a * 900;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a * 8 + i);
    ctx.globalAlpha = 1 - a / dur; ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(-12, -7, 24, 14); ctx.restore();
  }
}
function slashArc(cx, cy, r, t, t0, dir = 1) {
  const a = t - t0; if (a < 0 || a > 0.2) return;
  const k = a / 0.2;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(dir, 1);
  ctx.lineCap = 'round';
  ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 46 * (1 - k * 0.6);
  ctx.beginPath(); ctx.arc(0, 0, r, -2.0 + k * 0.6, 0.7 + k * 0.4); ctx.stroke();
  ctx.strokeStyle = `rgba(255,230,120,${0.8 * (1 - k)})`; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.arc(0, 0, r - 30, -1.8 + k * 0.6, 0.6 + k * 0.4); ctx.stroke();
  ctx.restore();
}
function speedLines(t, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha;
  for (let i = 0; i < 18; i++) {
    const y = 300 + hash(i, 9) * 1100;
    const x = W - ((t * 2600 + hash(i, 8) * 2000) % (W + 600));
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(x, y, 260 + hash(i, 7) * 200, 8);
  }
  ctx.restore();
}
function drawCow(x, y, sc, t, run, face = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * face, sc);
  const lw = 7, leg = run ? Math.sin(t * 28) * 22 : 0;
  ellipse(0, 4, 190, 20); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill();
  [[-130, leg], [-70, -leg], [70, leg], [130, -leg]].forEach(([lx, d]) => { rr(lx - 24 + d * 0.5, -120, 48, 120, 10); fs('#f4f1ea', lw); rr(lx - 24 + d * 0.5, -26, 48, 26, 6); fs('#3a2a1a', lw); });
  const bob = run ? Math.abs(Math.sin(t * 28)) * -10 : 0;
  ctx.translate(0, bob);
  rr(-180, -300, 360, 200, 40); fs('#f4f1ea', lw);
  ctx.fillStyle = '#5a3418';
  rr(-140, -280, 110, 80, 30); ctx.fill(); rr(40, -240, 90, 90, 30); ctx.fill(); rr(-20, -170, 70, 50, 20); ctx.fill();
  rr(-180, -300, 360, 200, 40); fs(null, lw);
  // head (front, facing +x)
  ctx.save(); ctx.translate(200, -290);
  rr(-70, -60, 150, 150, 30); fs('#f4f1ea', lw);
  rr(-40, 40, 130, 70, 24); fs('#ffb3c1', lw);
  circle(-5, 75, 9); ctx.fillStyle = OUT; ctx.fill(); circle(45, 75, 9); ctx.fill();
  ellipse(-25, -5, 16, 20); fs('#fff', 5); circle(-22, -2, 8); ctx.fillStyle = OUT; ctx.fill();
  ellipse(40, -5, 16, 20); fs('#fff', 5); circle(43, -2, 8); ctx.fillStyle = OUT; ctx.fill();
  rr(-80, -90, 30, 40, 8); fs('#e8e0c8', 5); rr(60, -90, 30, 40, 8); fs('#e8e0c8', 5);
  ctx.restore();
  ctx.restore();
}
function drawCreeper(x, y, sc, t, flash, swell = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * swell, sc * (1 + (swell - 1) * 0.6));
  const lw = 7;
  ellipse(0, 4, 120, 18); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fill();
  const g = (i) => ['#4fbf3a', '#3a9a2c', '#7fe05f', '#2f7d24'][i % 4];
  [[-70, 0], [20, 0]].forEach(([fx]) => { rr(fx, -90, 60, 90, 10); fs('#4fbf3a', lw); });
  rr(-70, -400, 140, 320, 20); fs('#4fbf3a', lw);
  for (let i = 0; i < 14; i++) { ctx.fillStyle = g(i + 1); ctx.fillRect(-60 + (i % 4) * 32, -390 + Math.floor(i / 4) * 78 + (i % 3) * 8, 26, 26); }
  rr(-70, -400, 140, 320, 20); fs(null, lw);
  // head
  rr(-95, -600, 190, 200, 22); fs('#4fbf3a', lw);
  for (let i = 0; i < 12; i++) { ctx.fillStyle = g(i + 2); ctx.fillRect(-85 + (i % 4) * 44, -590 + Math.floor(i / 4) * 62, 30, 30); }
  rr(-95, -600, 190, 200, 22); fs(null, lw);
  ctx.fillStyle = '#1d1a2b';
  ctx.fillRect(-62, -550, 44, 44); ctx.fillRect(18, -550, 44, 44);
  ctx.fillRect(-18, -506, 36, 40); ctx.fillRect(-40, -476, 80, 36); ctx.fillRect(-40, -446, 22, 26); ctx.fillRect(18, -446, 22, 26);
  if (flash > 0) {
    ctx.globalCompositeOperation = 'source-atop';
  }
  ctx.restore();
  if (flash > 0) {
    // white flash overlay in the creeper's silhouette area
    ctx.save(); ctx.globalAlpha = flash * 0.85; ctx.fillStyle = '#ffffff';
    ctx.translate(x, y); ctx.scale(sc * swell, sc * (1 + (swell - 1) * 0.6));
    rr(-95, -600, 190, 200, 22); ctx.fill(); rr(-70, -400, 140, 320, 20); ctx.fill(); rr(-70, -90, 60, 90, 10); ctx.fill(); rr(20, -90, 60, 90, 10); ctx.fill();
    ctx.restore();
  }
}
function heartIcon(x, y, s, fill) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100);
  ctx.beginPath();
  ctx.moveTo(0, 35); ctx.bezierCurveTo(-60, -5, -50, -55, 0, -25); ctx.bezierCurveTo(50, -55, 60, -5, 0, 35);
  fs(fill === 1 ? '#ff3b4f' : fill === 0.5 ? '#ff9aa6' : '#3a3550', 7);
  if (fill === 1) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(-28, -24, 12, 10); }
  ctx.restore();
}
function hpAt(t) {
  let hp = 10;
  if (t >= ZHIT[0]) hp = 8;
  if (t >= ZHIT[1]) hp = 6;
  if (t >= 19.7) hp = 6 + Math.min(2, Math.floor((t - 19.7) / 0.25) + 1);
  return hp;
}
function hungerAt(t) {
  if (t < 14.1) return 5;
  if (t < EAT[0]) return 1;
  return Math.min(5, 1 + Math.floor((t - EAT[0]) / 0.15) + 1);
}
function hud2(t) {
  const night = t < 8.9;
  const hp = hpAt(t);
  ctx.save();
  const label = 'ДЕНЬ 2';
  ctx.font = '400 40px PS2P';
  const lw = ctx.measureText(label).width;
  const w = 110 + lw + 40 + 5 * 64 + 20;
  const x = 540 - w / 2, y = 150;
  const k = backOut(seg(t, 0.05, 0.35));
  ctx.translate(540, y); ctx.scale(k, k); ctx.translate(-540, -y);
  let hurt = 0; ZHIT.forEach(z => { const a = t - z; if (a >= 0 && a < 0.5) hurt = Math.max(hurt, 1 - a / 0.5); });
  rr(x, y - 52, w, 104, 52); fs('rgba(18,22,44,0.92)', 6, hurt > 0.1 ? '#ff3b3b' : '#5fe43c');
  rr(x + 32, y - 28, 56, 56, 10); fs(night ? '#f4f1d0' : '#ffe14d', 4);
  ctx.font = '400 40px PS2P'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
  ctx.fillText(label, x + 110, y + 4);
  for (let i = 0; i < 5; i++) {
    const v = hp >= (i + 1) * 2 ? 1 : hp === i * 2 + 1 ? 0.5 : 0;
    const jig = hurt > 0 ? (hash(i, Math.floor(t * 30)) - 0.5) * 16 * hurt : 0;
    heartIcon(x + 110 + lw + 60 + i * 64, y + 2 + jig, 60, v);
  }
  ctx.restore();
  // hunger bar
  if (t >= 14.1) {
    const hk = backOut(seg(t, 14.1, 14.4));
    const hu = hungerAt(t);
    const shake = hu <= 1 ? Math.sin(t * 40) * 6 : 0;
    ctx.save(); ctx.translate(540 + shake, 270); ctx.scale(hk, hk);
    rr(-210, -42, 420, 84, 42); fs('rgba(18,22,44,0.92)', 6, hu <= 1 ? '#ff8a1f' : '#5fe43c');
    for (let i = 0; i < 5; i++) {
      ctx.save(); ctx.globalAlpha = i < hu ? 1 : 0.25; drawMeat(-150 + i * 75, 0, 60); ctx.restore();
    }
    ctx.restore();
  }
}
function subtitle2(t) {
  const s = SUBS2.find(s => t >= s[0] && t < s[1]);
  if (!s) return;
  const [t0, t1, text, hl] = s;
  const k = backOut(seg(t, t0, t0 + 0.16));
  ctx.save();
  ctx.font = '800 58px Rubik';
  const lines = []; let cur = [];
  text.split(' ').forEach(w => { const test = [...cur, w].join(' '); if (ctx.measureText(test).width > 900 && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w); });
  lines.push(cur);
  const lh = 74, boxH = lines.length * lh + 40, y0 = 1640 - boxH / 2;
  const maxW = Math.max(...lines.map(l => ctx.measureText(l.join(' ')).width));
  ctx.translate(540, 1640); ctx.scale(k, k); ctx.translate(-540, -1640);
  rr(540 - maxW / 2 - 34, y0, maxW + 68, boxH, 26); fs('rgba(18,16,34,0.82)', 0);
  const spoken = seg(t, t0, t1 - 0.15) * text.length;
  let cc = 0;
  lines.forEach((l, li) => {
    let x = 540 - ctx.measureText(l.join(' ')).width / 2;
    const y = y0 + 20 + lh / 2 + li * lh + 3;
    l.forEach(w => {
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineWidth = 10; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
      ctx.strokeText(w, x, y);
      ctx.fillStyle = hl.includes(w) ? '#ffe14d' : cc <= spoken ? '#ffffff' : 'rgba(255,255,255,0.55)';
      ctx.fillText(w, x, y);
      x += ctx.measureText(w + ' ').width; cc += w.length + 1;
    });
  });
  ctx.restore();
}

// ---------- outdoor set: dugout on the left, meadow, sky from night to day ----------
function outdoor(t, day, o = {}) {
  const top = mixCol('#0b1033', '#36b8ff', day), bot = mixCol('#2a2f66', '#c9f3ff', day);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  if (o.dawn > 0) { // warm horizon
    const dg = ctx.createRadialGradient(900, 1350, 50, 900, 1350, 1100);
    dg.addColorStop(0, `rgba(255,170,60,${0.85 * o.dawn})`); dg.addColorStop(1, 'rgba(255,120,60,0)');
    ctx.fillStyle = dg; ctx.fillRect(0, 0, W, H);
  }
  if (day < 0.7) {
    for (let i = 0; i < 50; i++) { ctx.fillStyle = `rgba(255,255,255,${(0.7 - day) * (0.5 + 0.5 * Math.sin(t * 3 + i))})`; ctx.fillRect(hash(i, 1) * W, hash(i, 2) * 1000, 6, 6); }
    ctx.globalAlpha = clamp(1 - day * 1.6); rr(820, 380, 120, 120, 16); fs('#f4f1d0', 7); ctx.globalAlpha = 1;
  }
  if (o.sunY !== undefined) sun(880, o.sunY, 85, t, mixCol('#ff8a1f', '#ffe14d', day), '#fff3a0');
  if (day > 0.6) clouds(t, (day - 0.6) / 0.4);
  hills(GY);
  if (day < 1) { ctx.fillStyle = `rgba(10,14,50,${0.45 * (1 - day)})`; ctx.fillRect(0, 900, W, GY - 900); }
  // ground
  const off = o.scroll || 0;
  const c0 = Math.floor(off / GS) - 1;
  for (let c = c0; c < c0 + 10; c++) {
    const x = c * GS - off;
    const pit = o.pitCol !== undefined && c === o.pitCol;
    for (let r = 0; GY + r * GS < H + GS; r++) {
      if (pit && r < 2) { drawBlock('darkstone', x, GY + r * GS, GS, r); continue; }
      drawBlock(r === 0 ? 'grass' : r >= 3 ? 'stone' : 'dirt', x, GY + r * GS, GS, ((c % 7) + 7) * 3 + r);
    }
  }
  if (!o.noMountain) {
    // mountain + dugout entrance at the left edge
    const tops = [7, 6];
    for (let c = 0; c < 2; c++) for (let r = 0; r < tops[c]; r++) {
      const x = c * GS - 60 - off, y = GY - (r + 1) * GS;
      if (c === 1 && r < 2) { drawBlock('darkstone', x, y, GS, r); continue; }
      drawBlock(r === tops[c] - 1 ? 'grass' : r >= tops[c] - 3 ? 'dirt' : 'stone', x, y, GS, c * 7 + r);
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(GS * 1.5 - 60 - off, GY - GS, 200, 'rgba(255,160,60,0.35)'); ctx.restore();
  }
  if (day < 1) { ctx.fillStyle = `rgba(10,14,50,${0.35 * (1 - day)})`; ctx.fillRect(0, GY, W, H - GY); }
}
function nightTint(day) { if (day < 1) { ctx.fillStyle = `rgba(10,14,50,${0.18 * (1 - day)})`; ctx.fillRect(0, 0, W, H); } }

// ---------- scenes ----------
function d2A(t) { // inside, the vote result, grab the sword, break the door
  let b = 0; D2_BANGS.forEach(h => { const a = t - h; if (a >= 0 && a < 0.3) b = Math.max(b, Math.exp(-a * 14) * Math.cos(a * 50)); });
  const doorOn = t < DOOR_BREAK ? 1 : 0;
  interior(t, { day: 0, sunset: 0, door: doorOn, torch: 1, furnace: 1, fire: 1, zombie: 1, bang: Math.abs(b), cracks: 3 + D2_BANGS.filter(h => t >= h).length, dark: 0.45 });
  if (t >= DOOR_BREAK) { // door flies off
    const a = t - DOOR_BREAK;
    ctx.save(); ctx.translate(DOORX + IS * 0.5 - a * 700, IY - IS - a * 900 + a * a * 2200); ctx.rotate(-a * 9);
    rr(-IS * 0.38, -IS, IS * 0.76, IS * 2, 8); fs('#c98d45', 7); ctx.restore();
    burst(t, DOOR_BREAK, DOORX + IS * 0.5, IY - IS, 16, ['#c98d45', '#8f5c2c', '#e0a85c'], 55, 1.1, 26, 0.7);
  }
  const armed = t >= 1.3;
  drawHero(DOORX + IS * 2.5, IY, 0.82, { t, expr: armed ? 'determined' : 'surprised', lookX: -1, armR: armed ? -2.7 + Math.sin(t * 8) * 0.06 : 0.2, armL: 0.3, itemR: armed ? 'sword' : null });
  // vote result
  const vk = popScale(t, 0.25, 1.7);
  if (vk > 0) {
    ctx.save(); ctx.translate(540, 620); ctx.scale(vk, vk);
    starBurst(0, 0, 420, t, 18, 'rgba(255,255,255,0)', 'rgba(255,220,80,0.45)');
    outlinedText('ВЫ ВЫБРАЛИ', 0, -190, 88, '#ffffff');
    ctx.rotate(Math.sin(t * 10) * 0.06);
    rr(-130, -110, 260, 260, 50); fs('#ff2d3d', 12);
    outlinedText('2', 0, 22, 230, '#ffffff', { stroke: 34 });
    ctx.restore();
  }
  confetti(t, 0.25, 3);
  popWord(t, 1.35, 0.7, 'МЕЧ!', 820, 820, 100, '#e0a85c', 0.08);
  popWord(t, DOOR_BREAK, 0.45, 'ХРЯСЬ!', 330, 900, 110, '#ffffff', -0.1);
}
function d2B(t) { // night fight
  outdoor(t, 0, {});
  // hero hits
  let heroArm = -2.75, heroLean = 0, zKnock = 0, zFilter = null;
  [...SLASH, CRIT].forEach(s => {
    const a = t - s + 0.08;
    if (a >= 0 && a < 0.22) { const k = Math.sin(clamp(a / 0.22) * Math.PI); heroArm = lerp(-2.9, -0.9, clamp(a / 0.16)); heroLean = k; }
    const h = t - s;
    if (h >= 0 && h < 0.45) { zKnock = Math.max(zKnock, (s === CRIT ? 110 : 55) * Math.exp(-h * 7)); if (h < 0.14) zFilter = 'brightness(1.6) sepia(1) saturate(5) hue-rotate(-30deg)'; }
  });
  // zombie hits back
  let zLunge = 0, zArm = 0, hKnock = 0, hFilter = null;
  ZHIT.forEach(z => {
    const a = t - z + 0.15;
    if (a >= 0 && a < 0.35) { const k = Math.sin(clamp(a / 0.35) * Math.PI); zLunge = k * 120; zArm = k; }
    const h = t - z;
    if (h >= 0 && h < 0.5) { hKnock = Math.max(hKnock, 60 * Math.exp(-h * 7)); if (h < 0.16) hFilter = 'brightness(1.4) sepia(1) saturate(6) hue-rotate(-35deg)'; }
  });
  const zx = 800 + zKnock - zLunge, hx = 420 - hKnock + heroLean * 30;
  drawZombieL(zx, GY, 0.85, t, zArm, zFilter);
  drawHero(hx, GY, 0.85, { t, expr: t > ZHIT[0] && t < ZHIT[1] + 0.6 ? 'scared' : 'determined', lookX: 1, armR: heroArm, armL: 0.3, itemR: 'sword', filter: hFilter, headTilt: heroLean * 0.06 });
  nightTint(0);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(zx - 10, GY - 0.85 * 500, 160, 'rgba(255,40,40,0.4)'); ctx.restore();
  // fx
  SLASH.forEach((s, i) => {
    slashArc(hx + 82 * 0.85, GY - 380 * 0.85, 250, t, s - 0.08, 1);
    burst(t, s, zx - 60, GY - 330, 9, ['#6fbf4a', '#4f9a35', '#ffffff'], 70 + i, 0.6, 20, 0.5);
    popWord(t, s, 0.42, 'ВЖУХ!', 620 + (i % 2) * 60, 760 - i * 70, 104 + i * 8, i === 2 ? '#ffe14d' : '#ffffff', (i % 2 ? 0.12 : -0.1));
    popWord(t, s + 0.05, 0.5, 'x' + (i + 1), 900, 640, 90, '#ff8a1f', 0.1);
  });
  ZHIT.forEach((z, i) => {
    burst(t, z, hx + 40, GY - 380, 10, ['#ff3b4f', '#ff9aa6'], 90 + i, 0.6, 22, 0.6);
    popWord(t, z + 0.02, 0.6, '-1 ♥', hx, 620 - i * 60, 96, '#ff3b4f', -0.08);
  });
  popWord(t, 5.9, 0.4, 'АРРР!', 860, 700, 90, '#6fbf4a', 0.1);
  let red = 0; ZHIT.forEach(z => { const a = t - z; if (a >= 0 && a < 0.4) red = Math.max(red, 1 - a / 0.4); });
  if (red > 0) { const g = ctx.createRadialGradient(540, 960, 400, 540, 960, 1200); g.addColorStop(0, 'rgba(255,0,0,0)'); g.addColorStop(1, `rgba(255,20,30,${0.6 * red})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
}
function d2C(t) { // crit, sunrise, zombie burns and runs
  const day = smooth(seg(t, 8.8, 10.2));
  const dawn = Math.sin(clamp(seg(t, 8.6, 11.4)) * Math.PI);
  outdoor(t, day, { dawn, sunY: lerp(1480, 1060, smooth(seg(t, 8.7, 11.0))) });
  let zKnock = 0, heroArm = -2.75, lean = 0, zFilter = null;
  const ca = t - CRIT;
  if (ca >= -0.08 && ca < 0.14) { heroArm = lerp(-2.9, -0.8, clamp((ca + 0.08) / 0.16)); lean = 1; }
  else if (t > CRIT + 0.14) heroArm = -1.0;
  if (ca >= 0) zKnock = 160 * (1 - Math.exp(-ca * 6));
  if (ca >= 0 && ca < 0.14) zFilter = 'brightness(1.8) sepia(1) saturate(5) hue-rotate(-30deg)';
  // run away to the right
  const run = smooth(seg(t, 9.9, 11.4));
  const zx = 800 + zKnock + run * 700;
  const panic = t > FIRE ? (hash(Math.floor(t * 30), 3) - 0.5) * 20 : 0;
  smokeTrail(t, 9.9, 960, GY - 420, 470, 12);
  drawZombieL(zx + panic, GY, 0.85, t, t > FIRE ? 0.6 + Math.sin(t * 20) * 0.4 : 0, zFilter);
  if (t > FIRE) flames(zx + panic, GY - 0.85 * 590, 200, 150, t, seg(t, FIRE, FIRE + 0.3));
  const cheer = t > 10.0;
  drawHero(420 + lean * 30, GY, 0.85, { t, expr: cheer ? 'happy' : 'determined', lookX: 1, armR: cheer ? -2.9 + Math.sin(t * 9) * 0.15 : heroArm, armL: cheer ? 0.4 : 0.3, itemR: 'sword' });
  nightTint(day);
  slashArc(420 + 82 * 0.85, GY - 380 * 0.85, 280, t, CRIT - 0.08, 1);
  if (ca >= 0 && ca < 0.5) { ctx.save(); ctx.globalAlpha = 1 - ca / 0.5; starBurst(800, 1000, 500, t * 4, 16, 'rgba(255,255,255,0)', 'rgba(255,240,150,0.7)'); ctx.restore(); }
  burst(t, CRIT, 820, GY - 330, 18, ['#6fbf4a', '#ffe14d', '#ffffff'], 120, 1.1, 26, 0.7);
  popWord(t, CRIT, 0.8, 'КРИТ!', 640, 700, 150, '#ffe14d', -0.08);
  popWord(t, 9.2, 0.75, 'СОЛНЦЕ!', 540, 520, 110, '#ff8a1f', 0.05);
  popWord(t, 10.0, 1.2, 'ОН ГОРИТ!', 600, 680, 116, '#ff6a1a', -0.06);
}
function d2C2(t) { // forest edge: he will be back
  const lt = t - S2.C2;
  const z = 1 + lt * 0.04;
  ctx.save(); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000);
  outdoor(t, 1, { noMountain: true, sunY: 900 });
  // trees
  [[60, 5], [380, 6], [760, 5], [1020, 6]].forEach(([x, h], i) => {
    for (let r = 0; r < h - 2; r++) drawBlock('log', x, GY - (r + 1) * GS, GS, r + i);
    for (let dx = -1; dx <= 1; dx++) for (let r = h - 2; r < h + 1; r++) drawBlock('leaves', x + dx * GS, GY - (r + 1) * GS, GS, dx + r + i * 3);
  });
  // forest shade
  ctx.fillStyle = 'rgba(20,40,20,0.25)'; ctx.fillRect(0, 0, W, H);
  // zombie peeking from the bush
  const peek = smooth(seg(t, 11.7, 12.1));
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, GY - 120); ctx.clip();
  drawZombieL(600, GY + lerp(330, 120, peek), 0.9, t, 0);
  ctx.restore();
  smokeTrail(t, 11.6, 610, GY - 520, 0, 33, 14);
  // bushes in front
  for (let i = 0; i < 6; i++) drawBlock('leaves', 300 + i * GS * 0.95, GY - GS * (i % 2 ? 1.1 : 0.95), GS * 1.15, i + 5);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(600, GY + lerp(330, 120, peek) - 0.9 * 500, 200, 'rgba(255,30,30,0.5)'); ctx.restore();
  // speech bubble
  const bk = popScale(t, 12.3, 1.05);
  if (bk > 0) {
    ctx.save(); ctx.translate(700, 640); ctx.scale(bk, bk);
    rr(-260, -80, 520, 160, 50); fs('#ffffff', 8);
    ctx.beginPath(); ctx.moveTo(-60, 76); ctx.lineTo(-120, 170); ctx.lineTo(20, 76); ctx.closePath(); fs('#ffffff', 8);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-70, 66, 100, 14);
    outlinedText('Я ВЕРНУСЬ...', 0, 4, 64, '#4f9a35', { stroke: 12, shadow: false });
    ctx.restore();
  }
  ctx.restore();
}
function d2D(t) { // victory + hunger
  outdoor(t, 1, { sunY: 900 });
  const hungry = t >= 14.1;
  const jump = !hungry ? Math.abs(Math.sin((t - S2.D) * 8)) * 50 : 0;
  const bellyArm = 0.75 + Math.sin(t * 6) * 0.05;
  drawHero(560, GY - jump, 1.0, { t, expr: hungry ? 'worried' : 'happy', lookY: hungry ? 1 : 0, armR: hungry ? bellyArm : -2.8, armL: hungry ? bellyArm : -2.8, itemR: hungry ? null : 'sword', sweat: hungry, shake: hungry ? 4 : 0 });
  confetti(t, S2.D, 9);
  popWord(t, S2.D, 0.75, 'ПОБЕДА!', 540, 560, 140, '#ffe14d', -0.05);
  popWord(t, 14.35, 0.75, 'УРРРР...', 760, 1000, 96, '#ff8a1f', 0.1);
  popWord(t, 15.15, 0.85, 'УРРРРР!', 330, 920, 110, '#ff8a1f', -0.1);
  popWord(t, 15.2, 0.8, 'ЕДЫ: 0', 540, 560, 110, '#ff3b3b', 0.04);
}
function d2E(t) { // cow chase, fall in a pit
  const lt = t - S2.E;
  const scroll = Math.min(lt, FALL - S2.E) * 700;
  const pitCol = Math.round((380 + (FALL - S2.E) * 700 - GS / 2) / GS);
  outdoor(t, 1, { sunY: 860, scroll, noMountain: true, pitCol });
  if (t < FALL) speedLines(t, 0.9);
  // cow keeps running, then stops and turns
  const cowX = t < FALL ? 820 : 820 + Math.min(1, (t - FALL) / 0.3) * 120;
  drawCow(cowX, GY, 0.75, t, t < FALL + 0.3, t < 17.55 ? 1 : -1);
  // hero
  if (t < FALL) {
    drawHero(380, GY - Math.abs(Math.sin(t * 22)) * 26, 0.8, { t, expr: 'determined', lookX: 1, armR: -1.4 + Math.sin(t * 22) * 0.5, armL: -1.4 - Math.sin(t * 22) * 0.5, rot: 0.08 });
  } else {
    const fk = easeIn(seg(t, FALL, FALL + 0.18));
    const px = pitCol * GS - scroll + GS / 2;
    drawHero(px, GY + fk * 2 * GS, 0.8, { t, expr: 'surprised', lookX: 1, armR: -2.8, armL: -2.8, sqy: t < FALL + 0.3 ? 0.9 : 1 });
    dust(t, FALL + 0.18, px, GY, 6, 21);
  }
  popWord(t, 16.3, 0.6, 'МУУ!', 860, 880, 100, '#ffffff', 0.1);
  popWord(t, FALL + 0.1, 0.6, 'БУХ!', 420, 900, 130, '#ffffff', -0.08);
  popWord(t, 17.65, 0.65, 'МУ-ХА-ХА', 820, 840, 80, '#ffb3c1', 0.06);
}
function d2F(t) { // steak in the furnace, eat
  ctx.fillStyle = '#3a3f4a'; ctx.fillRect(0, 0, W, H);
  for (let c = 0; c < 6; c++) for (let r = 0; r < 12; r++) drawBlock('darkstone', c * 190, r * 190 - 60, 190, c * 5 + r);
  for (let c = 0; c < 6; c++) drawBlock('stone', c * 190, GY, 190, c), drawBlock('stone', c * 190, GY + 190, 190, c + 3), drawBlock('stone', c * 190, GY + 380, 190, c + 6);
  drawFurnace(120, GY - 380, 380, 1, t);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(310, GY - 140, 700, `rgba(255,120,30,${0.5 * (0.9 + 0.1 * Math.sin(t * 17))})`); ctx.restore();
  // steak sizzling on top, then flies to the hero
  const fly = seg(t, EAT[0] - 0.25, EAT[0]);
  const sx = lerp(310, 760, easeIn(fly)), sy = lerp(GY - 470, GY - 560, fly) - Math.sin(fly * Math.PI) * 120;
  if (t < EAT[0]) {
    ctx.save(); ctx.translate(sx, sy + Math.sin(t * 30) * 3); ctx.rotate(Math.sin(t * 7) * 0.08); drawMeat(0, 0, 220); ctx.restore();
    for (let i = 0; i < 4; i++) { const a = ((t * 1.4 + i * 0.25) % 1); ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - a)})`; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); const x = 230 + i * 50; ctx.moveTo(x, GY - 540 - a * 200); ctx.quadraticCurveTo(x + 30, GY - 590 - a * 200, x, GY - 640 - a * 200); ctx.stroke(); }
  }
  const eating = t >= EAT[0];
  drawHero(780, GY, 0.95, { t, expr: eating ? 'happy' : 'surprised', lookX: -1, armR: eating ? -2.2 + Math.sin(t * 14) * 0.15 : 0.2, armL: 0.3, itemR: eating && t < 19.9 ? 'meat' : null });
  EAT.forEach((e, i) => { burst(t, e, 780, GY - 470, 8, ['#d8572a', '#f08a5d'], 150 + i, 0.4, 16, 0.5); popWord(t, e, 0.4, 'НЯМ!', 640 + i * 200, 720 - i * 60, 100, '#ffffff', i ? 0.12 : -0.1); });
  popWord(t, 18.5, 0.8, 'ПШШШ!', 330, 640, 110, '#ffffff', -0.06);
  popWord(t, 19.7, 0.5, '+СЫТОСТЬ', 540, 520, 96, '#5fe43c', 0.04);
}
function d2G(t, freeze) { // creeper behind
  outdoor(t, 1, { sunY: 860 });
  const cin = smooth(seg(t, 20.35, 21.0));
  const fuse = seg(t, HISS, 22.8);
  const flashRate = 3 + fuse * 9;
  const flash = t >= HISS ? (Math.sin(t * flashRate * Math.PI) > 0.2 ? 1 : 0) * (0.5 + 0.5 * fuse) : 0;
  const swell = 1 + (t >= HISS ? 0.12 * fuse + 0.04 * Math.sin(t * 30) * fuse : 0);
  drawCreeper(lerp(-150, 300, cin), GY, 0.85, t, flash, swell);
  const turned = t >= TURN;
  drawHero(700, GY, 0.95, { t, expr: turned ? 'scared' : 'happy', lookX: turned ? -1 : 0.5, armR: turned ? -2.6 : -2.0 + Math.sin(t * 10) * 0.1, armL: turned ? -2.6 : 0.3, itemR: turned ? null : 'meat', shake: turned ? 10 : 0, sweat: turned });
  if (t >= HISS) {
    const g = ctx.createRadialGradient(540, 960, 400, 540, 960, 1200);
    g.addColorStop(0, 'rgba(0,255,0,0)'); g.addColorStop(1, `rgba(60,255,60,${0.35 * fuse * (0.6 + 0.4 * Math.sin(t * 12))})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  if (!freeze) {
    popWord(t, HISS, 1.0, 'ТССССС...', 330, 700, 104, '#c8ffb0', -0.05);
    popWord(t, TURN, 0.95, 'КРИПЕР!!!', 560, 560, 140, '#5fe43c', 0.06);
  }
}
function d2H(t) { // poll
  d2G(t, true);
  const k = smooth(seg(t, S2.H, S2.H + 0.25));
  ctx.fillStyle = `rgba(8,6,24,${0.6 * k})`; ctx.fillRect(0, 0, W, H);
  const tk = backOut(seg(t, S2.H, S2.H + 0.3));
  ctx.save(); ctx.translate(540, 470); ctx.scale(tk, tk); outlinedText('ЧТО ДЕЛАТЬ?', 0, 0, 116, '#ffe14d'); ctx.restore();
  const opt = (i, y, col, l1, l2, t0, active) => {
    const kk = backOut(seg(t, t0, t0 + 0.3)); if (kk <= 0) return;
    const pulse = active ? 1 + 0.05 * Math.sin(t * 12) : 1;
    ctx.save(); ctx.translate(540, y); ctx.scale(kk * pulse, kk * pulse); ctx.rotate(i === 1 ? -0.015 : 0.015);
    if (active) { ctx.save(); starBurst(0, 0, 480, t, 18, 'rgba(255,255,255,0)', 'rgba(255,255,255,0.18)'); ctx.restore(); }
    rr(-430, -130, 860, 260, 40); fs(col, 10);
    rr(-430, -130, 860, 70, [40, 40, 0, 0]); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
    rr(-400, -95, 190, 190, 30); fs('#ffffff', 8);
    outlinedText(String(i), -305, 4, 130, i === 1 ? '#2b7bff' : '#ff2d3d', { stroke: 18 });
    outlinedText(l1, 90, -42, 62, '#ffffff', { stroke: 16 });
    outlinedText(l2, 90, 44, 62, '#ffffff', { stroke: 16 });
    ctx.restore();
    if (i === 2) drawSword(540 + 390, y + 30, 150 * kk, 0.5, '#e0a85c', '#c98d45');
    else { ctx.save(); ctx.translate(540 + 400, y - 100); ctx.scale(kk, kk); rr(-40, -60, 80, 120, 8); fs('#c98d45', 6); ctx.restore(); }
  };
  const blink = Math.floor(t * 2.5) % 2;
  const a1 = (t >= 22.8 && t < 24.2) || (t >= 25.9 && blink === 0);
  const a2 = (t >= 24.2 && t < 25.7) || (t >= 25.9 && blink === 1);
  opt(1, 820, '#2b7bff', 'БЕЖАТЬ', 'В ЗЕМЛЯНКУ', 22.85, a1);
  opt(2, 1140, '#ff2d3d', 'УДАРИТЬ', 'КРИПЕРА', 23.05, a2);
  const fk = backOut(seg(t, 25.9, 26.2));
  if (fk > 0) {
    ctx.save(); ctx.translate(540, 1400); ctx.scale(fk, fk);
    rr(-400, -60, 800, 120, 60); fs('#5fe43c', 9);
    outlinedText('ПИШИ 1 ИЛИ 2', 0, 4, 66, '#ffffff', { stroke: 16 });
    ctx.restore();
    const by = 1500 + Math.abs(Math.sin(t * 7)) * 30;
    ctx.beginPath(); ctx.moveTo(500, by); ctx.lineTo(580, by); ctx.lineTo(580, by + 40); ctx.lineTo(620, by + 40); ctx.lineTo(540, by + 100); ctx.lineTo(460, by + 40); ctx.lineTo(500, by + 40); ctx.closePath();
    fs('#ffe14d', 8);
  }
  const nk = backOut(seg(t, 27.8, 28.1));
  if (nk > 0) { ctx.save(); ctx.translate(540, 300); ctx.scale(nk, nk); rr(-260, -40, 520, 80, 40); fs('#ff2d3d', 6); outlinedText('ДЕНЬ 3 — ЗАВТРА', 0, 3, 44, '#ffffff', { stroke: 10, shadow: false }); ctx.restore(); }
}

function renderDay2(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  let zoom = 1;
  for (const f of FLASH2) { const a = t - f; if (a >= 0 && a < 0.35) zoom = Math.max(zoom, 1 + 0.07 * (1 - easeOut(a / 0.35))); }
  if (t >= S2.B && t < S2.C2) zoom *= 1 + 0.05 * seg(t, S2.B, S2.C2); // slow push during the fight
  let shx = 0, shy = 0;
  const shakeAt = (t0, amp, dur = 0.3) => { const a = t - t0; if (a >= 0 && a < dur) { const e = amp * (1 - a / dur); shx += (hash(Math.floor(t * 60), 1) - 0.5) * e; shy += (hash(Math.floor(t * 60), 2) - 0.5) * e; } };
  D2_BANGS.forEach(b => shakeAt(b, 30));
  shakeAt(DOOR_BREAK, 40); SLASH.forEach(s => shakeAt(s, 22, 0.2)); ZHIT.forEach(z => shakeAt(z, 44, 0.35));
  shakeAt(CRIT, 60, 0.45); shakeAt(FALL + 0.18, 40); shakeAt(TURN, 40, 0.4);
  if (t > HISS && t < S2.H) shakeAt(t - 0.01, 6 + 14 * seg(t, HISS, S2.H), 0.3);
  ctx.translate(540 + shx, 960 + shy); ctx.scale(zoom, zoom); ctx.translate(-540, -960);
  if (t < S2.B) d2A(t);
  else if (t < S2.C) d2B(t);
  else if (t < S2.C2) d2C(t);
  else if (t < S2.D) d2C2(t);
  else if (t < S2.E) d2D(t);
  else if (t < S2.F) d2E(t);
  else if (t < S2.G) d2F(t);
  else if (t < S2.H) d2G(t);
  else d2H(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const f of FLASH2) { const a = t - f; if (a >= 0 && a < 0.18) { ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - a / 0.18)})`; ctx.fillRect(0, 0, W, H); } }
  { const a = t - CRIT; if (a >= 0 && a < 0.12) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - a / 0.12)})`; ctx.fillRect(0, 0, W, H); } }
  hud2(t);
  subtitle2(t);
}
function warp2(T) {
  const A = (typeof WARP2 !== 'undefined') ? WARP2 : [[0, 0], [30, 30]];
  for (let i = 0; i < A.length - 1; i++) { const [n0, o0] = A[i], [n1, o1] = A[i + 1]; if (T <= n1) return o0 + (o1 - o0) * clamp((T - n0) / (n1 - n0)); }
  return T;
}
window.renderAt = T => renderDay2(warp2(T));
window.SFX = SFX2;
