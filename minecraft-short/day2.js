// День 2 — «Голод» (минутная версия). Uses the drawing helpers from scene.js. Scene time t (0..57.4);
// the final timeline (59.7 s) is mapped onto it by WARP2 (day2_warp.js, generated from the voiceover by timeline.py day2).
'use strict';

const SUBS2 = [
  [0.20, 2.45, 'Вы выбрали ДВА! Открываю дверь...', ['ДВА!']],
  [2.60, 5.25, 'Деревянный меч против зомби! Вжух! Вжух!', ['Вжух!']],
  [5.40, 7.65, 'Он бьёт в ответ... минус сердце!', ['минус', 'сердце!']],
  [7.80, 9.75, 'Последний удар... и встаёт солнце!', ['солнце!']],
  [9.80, 11.45, 'Зомби горит и удирает в лес!', ['горит']],
  [11.60, 13.25, 'Кажется, мы ещё встретимся...', ['встретимся...']],
  [13.40, 14.05, 'Победа!', ['Победа!']],
  [14.10, 16.05, 'Но живот урчит.', ['урчит.']],
  [16.20, 17.20, 'Корова, стой!', ['Корова,']],
  [17.30, 18.30, 'Я в яме.', ['яме.']],
  [18.40, 20.45, 'А на дне... косточка? Зачем мне кость?', ['косточка?']],
  [20.60, 22.25, 'Зато жарю стейк. Ммм!', ['стейк.']],
  [22.40, 23.75, 'В лесу кто-то скулит...', ['скулит...']],
  [23.80, 24.50, 'Это волк!', ['волк!']],
  [24.60, 26.25, 'Держи косточку, дружок...', ['косточку,']],
  [26.40, 27.95, 'Он мой! Назову тебя...', ['мой!']],
  [28.00, 29.10, 'КУБИК!', ['КУБИК!']],
  [29.20, 30.90, 'А за лесом — деревня!', ['деревня!']],
  [31.00, 31.90, 'Всем привет!', ['привет!']],
  [32.00, 34.50, 'Он сказал «хмм» и закрыл дверь.', ['«хмм»']],
  [34.60, 36.70, 'Кузнец смеётся над моим мечом.', ['смеётся']],
  [36.80, 38.90, 'А малыш сразу подружился с Кубиком.', ['Кубиком.']],
  [39.00, 40.70, 'Ко мне идёт железный голем...', ['голем...']],
  [40.80, 42.10, '...и дарит цветок!', ['цветок!']],
  [42.20, 43.90, 'Но ночью звонит колокол.', ['колокол.']],
  [44.00, 46.30, 'Зомби вернулся. И привёл армию!', ['армию!']],
  [46.40, 47.90, 'Они ломятся к малышу...', ['малышу...']],
  [48.00, 49.90, '...а Кубик убежал за скелетом!', ['скелетом!']],
  [50.00, 51.10, 'Кого спасать?', ['спасать?']],
  [51.20, 52.50, 'Один — малыша.', ['Один']],
  [52.60, 54.10, 'Два — Кубика.', ['Два']],
];
const S2 = { A: 0, B: 2.6, C: 7.8, C2: 11.6, D: 13.4, E: 16.2, P: 18.4, F: 20.6, W1: 22.4, W2: 24.6, W3: 26.4,
  V0: 29.2, V1: 31.0, V2: 34.6, V3: 36.8, V4: 39.0, N1: 42.2, N1b: 44.0, N2: 46.4, H: 50.0, SUB: 54.2, END: 57.4 };
const D2_BANGS = [0.45, 0.95, 1.45];
const DOOR_BREAK = 2.15;
const SLASH = [3.5, 4.3, 4.75];
const ZHIT = [6.3];
const CRIT = 8.25;
const FIRE = 9.7;
const FALL = 17.35;
const F_SHIFT = 2.2;               // the steak scene is the old one, played 2.2 s later
const EAT_OLD = [19.25, 19.6];
const HEAL = 19.7 + F_SHIFT;
const PICK = 19.35;                // picks the bone up
const WOLF_UP = 23.85, BONE_EAT = 25.9, COLLAR = 26.45, NAME = 28.0;
const SLAM = 34.0;
const STEPS = [39.0, 39.45, 39.9, 40.35];
const OFFER = 40.8;
const DONGS = [42.4, 43.1, 43.8];
const DOOR_BANGS = [46.6, 47.0, 47.4, 47.8, 48.3, 48.8, 49.3, 49.8, 50.4, 51.0, 51.6, 52.2, 52.8, 53.4];
const PRESS = 54.8;
const FLASH2 = [S2.B, S2.C2, S2.D, S2.E, S2.P, S2.F, S2.W1, S2.V0, S2.V1, S2.V2, S2.V3, S2.V4, S2.N1, S2.N1b, S2.N2, S2.H];
const GY = 1380, GS = 135;

// ---------- sound cues (scene time) ----------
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
  add(18.6, 'sparkle'); add(PICK, 'pick'); add(19.8, 'boing', 0.7);
  add(18.5 + F_SHIFT, 'sizzle'); EAT_OLD.forEach(e => add(e + F_SHIFT, 'eat')); add(HEAL, 'heal');
  add(22.85, 'whine'); add(23.35, 'whine', 0.8); add(WOLF_UP, 'pop');
  add(25.45, 'sniff'); add(BONE_EAT, 'eat'); add(BONE_EAT + 0.15, 'eat'); add(BONE_EAT + 0.2, 'heal');
  add(COLLAR, 'tada'); add(COLLAR, 'sparkle'); add(NAME, 'fanfare'); add(NAME, 'confetti'); add(28.6, 'bark'); add(28.9, 'bark', 0.8);
  add(29.7, 'sparkle'); add(30.3, 'bark', 0.6);
  add(31.1, 'ding', 0.7); add(32.75, 'hmm'); add(SLAM, 'door_slam');
  add(34.65, 'laugh'); add(35.3, 'laugh', 0.8); add(34.7, 'clink'); add(35.6, 'clink', 0.7); add(35.95, 'boing', 0.6);
  add(37.0, 'bark'); add(37.7, 'bark', 0.8); add(38.3, 'sparkle'); add(38.5, 'bark', 0.9);
  STEPS.forEach(s => add(s, 'thud')); add(OFFER + 0.1, 'pop'); add(OFFER + 0.25, 'heal'); add(41.5, 'sparkle');
  DONGS.forEach(d => add(d, 'bell')); add(S2.N1b, 'sting_low'); add(44.3, 'groan'); add(44.9, 'groan', 0.8); add(45.45, 'growl'); add(45.0, 'bark', 0.7);
  DOOR_BANGS.forEach((b, i) => add(b, 'bang', i < 4 ? 0.7 : 0.35)); add(46.9, 'kid'); add(48.2, 'bark'); add(48.5, 'bark', 0.8); add(48.95, 'twang');
  add(S2.H, 'ding'); add(51.2, 'select'); add(52.6, 'select'); add(53.3, 'ding', 0.7);
  add(S2.SUB, 'whoosh'); add(PRESS, 'press'); add(PRESS + 0.1, 'bellring'); add(PRESS + 0.1, 'sparkle'); add(PRESS + 0.2, 'tada');
  FLASH2.forEach(f => add(f, 'swish'));
})();

// ---------- art and scenes shared with the 30 s cut ----------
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
  const fly = seg(t, EAT_OLD[0] - 0.25, EAT_OLD[0]);
  const sx = lerp(310, 760, easeIn(fly)), sy = lerp(GY - 470, GY - 560, fly) - Math.sin(fly * Math.PI) * 120;
  if (t < EAT_OLD[0]) {
    ctx.save(); ctx.translate(sx, sy + Math.sin(t * 30) * 3); ctx.rotate(Math.sin(t * 7) * 0.08); drawMeat(0, 0, 220); ctx.restore();
    for (let i = 0; i < 4; i++) { const a = ((t * 1.4 + i * 0.25) % 1); ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - a)})`; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); const x = 230 + i * 50; ctx.moveTo(x, GY - 540 - a * 200); ctx.quadraticCurveTo(x + 30, GY - 590 - a * 200, x, GY - 640 - a * 200); ctx.stroke(); }
  }
  const eating = t >= EAT_OLD[0];
  drawHero(780, GY, 0.95, { t, expr: eating ? 'happy' : 'surprised', lookX: -1, armR: eating ? -2.2 + Math.sin(t * 14) * 0.15 : 0.2, armL: 0.3, itemR: eating && t < 19.9 ? 'meat' : null });
  EAT_OLD.forEach((e, i) => { burst(t, e, 780, GY - 470, 8, ['#d8572a', '#f08a5d'], 150 + i, 0.4, 16, 0.5); popWord(t, e, 0.4, 'НЯМ!', 640 + i * 200, 720 - i * 60, 100, '#ffffff', i ? 0.12 : -0.1); });
  popWord(t, 18.5, 0.8, 'ПШШШ!', 330, 640, 110, '#ffffff', -0.06);
  popWord(t, 19.7, 0.5, '+СЫТОСТЬ', 540, 520, 96, '#5fe43c', 0.04);
}
// ---------- new art: bone, poppy, wolf, villagers, golem, skeleton, houses, bell ----------
function drawBone(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s / 100, s / 100);
  [[-40, -13], [-40, 13], [40, -13], [40, 13]].forEach(([bx, by]) => { circle(bx, by, 16); fs('#f6f2e4', 6); });
  rr(-42, -11, 84, 22, 8); fs('#f6f2e4', 6);
  [[-40, -13], [-40, 13], [40, -13], [40, 13]].forEach(([bx, by]) => { circle(bx, by, 12.5); ctx.fillStyle = '#f6f2e4'; ctx.fill(); });
  ctx.fillStyle = '#f6f2e4'; ctx.fillRect(-46, -8, 92, 16);
  ctx.restore();
}
function drawPoppy(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100);
  ctx.lineCap = 'round';
  ctx.strokeStyle = OUT; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(0, 70); ctx.lineTo(0, -20); ctx.stroke();
  ctx.strokeStyle = '#3f9a2f'; ctx.lineWidth = 8; ctx.stroke();
  rr(2, 20, 34, 16, 6); fs('#4fbf3a', 5);
  [[-34, -66], [2, -66], [-34, -32], [2, -32]].forEach(([px, py]) => { rr(px, py, 32, 32, 7); fs('#ff2d3d', 5); });
  rr(-10, -44, 20, 20, 4); ctx.fillStyle = '#1d1a2b'; ctx.fill();
  ctx.restore();
}
function drawWolf(x, y, sc, t, o = {}) {
  const f = o.face || 1, lw = 7;
  const body = '#f0f0f2', shade = '#c4c4cc', chest = '#dcdce2';
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * f, sc);
  ellipse(0, 4, 160, 16); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill();
  const leg = o.run ? Math.sin(t * 26) * 22 : 0;
  ctx.translate(0, -(o.hop || 0));
  // tail
  ctx.save(); ctx.translate(-130, -215);
  const wag = o.wag ? Math.sin(t * 24) * 0.5 : 0;
  ctx.rotate(o.tailDown ? -2.4 : -0.8 + wag);
  rr(-20, -125, 40, 132, 18); fs(body, lw);
  rr(-20, -125, 40, 36, [18, 18, 0, 0]); ctx.fillStyle = shade; ctx.fill();
  ctx.restore();
  // legs
  [[-110, leg], [-60, -leg], [50, -leg], [100, leg]].forEach(([lx, d], i) => { rr(lx - 18 + d * 0.5, -122, 36, 122, 10); fs(i % 2 ? shade : body, lw); });
  // body
  rr(-150, -268, 262, 162, 34); fs(body, lw);
  rr(-128, -270, 170, 44, 20); ctx.fillStyle = shade; ctx.fill();
  rr(-150, -268, 262, 162, 34); fs(null, lw);
  rr(50, -308, 112, 204, 34); fs(chest, lw);
  if (o.collar) { const ck = o.collar; ctx.save(); ctx.translate(106, -250); ctx.scale(ck, ck); rr(-56, -16, 112, 32, 10); fs('#ff2d3d', 5); circle(0, 30, 13); fs('#ffd23f', 4); ctx.restore(); }
  // head
  ctx.save(); ctx.translate(150, -300); ctx.rotate(o.tilt || 0);
  [-50, 10].forEach((ex, i) => {
    ctx.save(); ctx.translate(ex + 22, -88); ctx.rotate(o.sad ? (i ? 1.0 : -1.0) : 0);
    rr(-22, -54, 44, 58, 8); fs(body, lw); rr(-10, -42, 20, 30, 5); ctx.fillStyle = '#ffb3c1'; ctx.fill(); ctx.restore();
  });
  rr(-72, -96, 152, 136, 26); fs(body, lw);
  rr(55, -36, 88, 72, 18); fs(chest, lw);
  rr(120, -40, 30, 26, 8); fs(OUT, 3);
  if (o.happy) {
    ctx.strokeStyle = OUT; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.arc(-18, -40, 15, Math.PI * 1.1, Math.PI * 1.9); ctx.moveTo(52, -48); ctx.arc(37, -40, 15, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  } else {
    [-18, 36].forEach(ex => { circle(ex, -42, 15); fs('#fff', 5); circle(ex + 4, -40, 9); ctx.fillStyle = OUT; ctx.fill(); circle(ex + 7, -44, 3.5); ctx.fillStyle = '#fff'; ctx.fill(); });
    if (o.sad) { ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-36, -60); ctx.lineTo(-6, -72); ctx.moveTo(54, -60); ctx.lineTo(24, -72); ctx.stroke(); }
  }
  if (o.bark) { rr(72, 20, 72, 30, 10); fs('#7a2030', 5); }
  else if (o.happy) { rr(94, 26, 24, 34, 10); fs('#ff7a9a', 4); }
  ctx.restore();
  ctx.restore();
}
function villagerHead(x, y, s, o = {}) { // y = bottom of the head
  const skin = '#c99a74';
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.face || 1), s);
  rr(-78, -190, 156, 190, 24); fs(skin, 7);
  ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(-74, -186, 148, 30);
  ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath();
  if (o.expr === 'hmm') { ctx.moveTo(-58, -152); ctx.lineTo(0, -128); ctx.lineTo(58, -152); }
  else if (o.expr === 'scared') { ctx.moveTo(-58, -132); ctx.lineTo(0, -152); ctx.lineTo(58, -132); }
  else { ctx.moveTo(-58, -142); ctx.lineTo(58, -142); }
  ctx.stroke();
  if (o.expr === 'laugh' || o.expr === 'happy') {
    ctx.strokeStyle = OUT; ctx.lineWidth = 8; ctx.beginPath();
    ctx.arc(-36, -98, 14, Math.PI * 1.1, Math.PI * 1.9); ctx.moveTo(50, -106); ctx.arc(36, -98, 14, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  } else {
    const big = o.expr === 'scared';
    [-36, 36].forEach(ex => { ellipse(ex, -104, big ? 20 : 17, big ? 22 : 14); fs('#fff', 5); circle(ex + (o.lookX || 0) * 5, -102, 8); ctx.fillStyle = '#2f8f3f'; ctx.fill(); });
  }
  if (o.expr === 'laugh' || o.expr === 'scared') { ellipse(0, -16, 30, 17); fs('#5a1f1f', 5); }
  rr(-22, -114, 44, 94, 18); fs('#b8835c', 7);
  if (o.tears) {
    const k = (o.t || 0) * 2 % 1;
    [-1, 1].forEach(sd => { ctx.beginPath(); const tx = sd * 48, ty = -82 + k * 60; ctx.moveTo(tx, ty - 16); ctx.quadraticCurveTo(tx + 12, ty, tx, ty + 9); ctx.quadraticCurveTo(tx - 12, ty, tx, ty - 16); fs('#7fd4ff', 4); });
  }
  ctx.restore();
}
function drawVillager(x, y, sc, t, o = {}) {
  const robe = o.robe || '#8b5a3c', skin = '#c99a74', lw = 7, f = o.face || 1;
  ctx.save(); ctx.translate(x + (o.shake ? (hash(Math.floor(t * 40), 5) - 0.5) * o.shake : 0), y - (o.hop || 0)); ctx.scale(sc * f, sc);
  ellipse(0, 4, 100, 16); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill();
  rr(-80, -392, 160, 392, 22); fs(robe, lw);
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-76, -110, 152, 106);
  if (o.apron) { rr(-56, -322, 112, 300, 14); fs(o.apron, 5); }
  if (o.point) {
    ctx.save(); ctx.translate(60, -330); ctx.rotate(-1.35 + Math.sin(t * 18) * 0.1); rr(-24, -10, 48, 170, 20); fs(robe, lw); rr(-22, 140, 44, 40, 12); fs(skin, lw); ctx.restore();
    rr(-96, -302, 112, 62, 26); fs(robe, lw);
  } else { rr(-100, -302, 200, 66, 30); fs(robe, lw); rr(-34, -298, 68, 58, 14); fs(skin, 5); }
  ctx.restore();
  villagerHead(x + (o.shake ? (hash(Math.floor(t * 40), 5) - 0.5) * o.shake : 0), y - (o.hop || 0) - 390 * sc, sc * (o.kid ? 1.3 : 1), { expr: o.expr, lookX: (o.lookX || 0) * f, face: f, tears: o.tears, t });
}
function drawGolem(x, y, sc, t, o = {}) {
  const c = '#ddd6c6', d = '#bcb3a1', lw = 7;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * (o.face || 1), sc);
  ellipse(0, 4, 170, 22); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fill();
  const st = o.step || 0;
  rr(-92, -280 + Math.max(0, st) * 30, 76, 280 - Math.max(0, st) * 30, 14); fs(c, lw);
  rr(16, -280 + Math.max(0, -st) * 30, 76, 280 - Math.max(0, -st) * 30, 14); fs(c, lw);
  ctx.translate(0, -Math.abs(st) * 12);
  ctx.save(); ctx.translate(-168, -650); ctx.rotate(0.05 + st * 0.15); rr(-36, 0, 72, 470, 26); fs(c, lw); rr(-36, 380, 72, 90, 26); fs(d, lw); ctx.restore();
  rr(-170, -690, 340, 430, 44); fs(c, lw);
  ctx.fillStyle = d; ctx.fillRect(-130, -400, 260, 26);
  ctx.strokeStyle = '#4f9a35'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath();
  ctx.moveTo(-120, -690); ctx.quadraticCurveTo(-70, -560, -110, -440); ctx.moveTo(90, -690); ctx.quadraticCurveTo(140, -600, 100, -520); ctx.stroke();
  rr(-170, -690, 340, 430, 44); fs(null, lw);
  rr(-72, -846, 144, 164, 22); fs(c, lw);
  ctx.fillStyle = '#5a4a3a'; ctx.fillRect(-58, -806, 116, 16);
  ctx.fillStyle = '#b01e1e'; ctx.fillRect(-48, -782, 24, 18); ctx.fillRect(24, -782, 24, 18);
  rr(-17, -784, 34, 84, 12); fs(d, 5);
  const off = o.offer || 0;
  ctx.save(); ctx.translate(168, -650); ctx.rotate(-off * 1.0 - st * 0.15);
  rr(-36, 0, 72, 470, 26); fs(c, lw); rr(-36, 380, 72, 90, 26); fs(d, lw);
  if (o.flower) { ctx.save(); ctx.translate(0, 440); ctx.rotate(off * 1.0 + Math.PI); drawPoppy(0, 10, 170); ctx.restore(); }
  ctx.restore();
  ctx.restore();
}
function drawSkeleton(x, y, sc, t, o = {}) {
  const b = '#e9e9ec', d = '#9ea0a8', lw = 6;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * (o.face || 1), sc);
  ellipse(0, 4, 100, 14); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fill();
  rr(-42, -280, 26, 280, 8); fs(b, lw); rr(16, -280, 26, 280, 8); fs(b, lw);
  rr(-62, -524, 124, 252, 14); fs(d, lw);
  for (let i = 0; i < 4; i++) { rr(-58, -504 + i * 56, 116, 22, 8); fs(b, 4); }
  rr(-12, -524, 24, 252, 6); fs(b, 4);
  rr(-92, -514, 26, 220, 8); fs(b, lw);
  rr(-82, -706, 164, 174, 18); fs(b, lw);
  ctx.fillStyle = OUT; ctx.fillRect(-58, -656, 42, 36); ctx.fillRect(16, -656, 42, 36); ctx.fillRect(-12, -610, 24, 22);
  for (let i = 0; i < 5; i++) ctx.fillRect(-52 + i * 22, -572, 12, 22);
  const dr = o.draw || 0;
  ctx.save(); ctx.translate(62, -484); ctx.rotate(-1.5);
  rr(-13, 0, 26, 210, 8); fs(b, lw);
  ctx.translate(0, 214); ctx.rotate(1.5);
  ctx.lineCap = 'round';
  ctx.strokeStyle = OUT; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(-30, 0, 124, -1.1, 1.1); ctx.stroke();
  ctx.strokeStyle = '#8f5c2c'; ctx.lineWidth = 9; ctx.stroke();
  const ex = -30 + 124 * Math.cos(1.1), ey = 124 * Math.sin(1.1), px = ex - 30 - dr * 90;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ex, -ey); ctx.lineTo(px, 0); ctx.lineTo(ex, ey); ctx.stroke();
  if (dr > 0) {
    ctx.strokeStyle = OUT; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px + 230, 0); ctx.stroke();
    ctx.strokeStyle = '#c98d45'; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px + 230, -20); ctx.lineTo(px + 270, 0); ctx.lineTo(px + 230, 20); ctx.closePath(); fs('#cfd6de', 5);
  }
  ctx.restore();
  ctx.restore();
}
function drawVHouse(x, y, cols, rows, bs, o = {}) {
  const w = cols * bs, h = rows * bs;
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    const edge = c === 0 || c === cols - 1;
    drawBlock(r === 0 ? 'cobble' : edge ? 'log' : 'planks', x + c * bs, y - (r + 1) * bs, bs, c * 3 + r + (o.seed || 0));
  }
  ctx.beginPath(); ctx.moveTo(x - bs * 0.4, y - h); ctx.lineTo(x + w / 2, y - h - bs * 1.6); ctx.lineTo(x + w + bs * 0.4, y - h); ctx.closePath(); fs('#9c4f2a', 7);
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 6;
  for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x - bs, y - h - i * bs * 0.3); ctx.lineTo(x + w + bs, y - h - i * bs * 0.3); ctx.stroke(); }
  ctx.restore();
  if (o.door !== undefined) {
    const dx = x + o.door * bs + bs * 0.12, dw = bs * 0.76, dh = bs * 1.9;
    rr(dx, y - dh, dw, dh, 6); fs(o.doorOpen ? '#1a1420' : '#8f5c2c', 6);
    if (!o.doorOpen) { ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(dx + dw * 0.15, y - dh + bs * 0.15, dw * 0.7, dh * 0.35); circle(dx + dw * 0.8, y - dh * 0.45, bs * 0.06); ctx.fillStyle = '#3a2a1a'; ctx.fill(); }
  }
  if (o.win !== undefined) {
    const wx = x + o.win * bs + bs * 0.12, wy = y - bs * 2.88, ws = bs * 0.76;
    rr(wx, wy, ws, ws, 6); fs(o.lit ? '#ffd97a' : '#9ad8ff', 6);
    if (o.lit) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(wx + ws / 2, wy + ws / 2, bs * 1.6, 'rgba(255,190,80,0.35)'); ctx.restore(); }
    ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(wx + ws / 2, wy); ctx.lineTo(wx + ws / 2, wy + ws); ctx.moveTo(wx, wy + ws / 2); ctx.lineTo(wx + ws, wy + ws / 2); ctx.stroke();
  }
}
function drawBell(x, y, s, swing) {
  ctx.save(); ctx.translate(x, y);
  rr(-s * 0.9, -s * 2.6, s * 0.22, s * 2.6, 6); fs('#8f5c2c', 6); rr(s * 0.68, -s * 2.6, s * 0.22, s * 2.6, 6); fs('#8f5c2c', 6);
  rr(-s, -s * 2.8, s * 2, s * 0.26, 6); fs('#6b4423', 6);
  ctx.translate(0, -s * 2.55); ctx.rotate(swing);
  ctx.beginPath(); ctx.moveTo(-s * 0.3, 0); ctx.lineTo(s * 0.3, 0); ctx.lineTo(s * 0.52, s * 0.95); ctx.lineTo(-s * 0.52, s * 0.95); ctx.closePath(); fs('#ffd23f', 7);
  ctx.fillStyle = '#e0a800'; ctx.fillRect(-s * 0.48, s * 0.72, s * 0.96, s * 0.12);
  circle(0, s * 1.02, s * 0.12); fs('#c98d00', 5);
  ctx.restore();
}
function heartsUp(t, t0, x, y, n = 6, seed = 1, life = 1.4) {
  const a = t - t0; if (a < 0 || a > life + n * 0.1) return;
  for (let i = 0; i < n; i++) {
    const b = a - i * 0.1; if (b < 0 || b > life) continue;
    const k = b / life;
    ctx.save(); ctx.globalAlpha = 1 - k;
    heartIcon(x + (hash(seed, i) - 0.5) * 260 + Math.sin(b * 6 + i) * 20, y - b * 280, 54 * (1 - k * 0.3), 1);
    ctx.restore();
  }
}
function bubble(t, t0, x, y, text, col, w = 520, tail = -1) {
  const bk = popScale(t, t0, 99);
  if (bk <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(bk, bk);
  rr(-w / 2, -80, w, 160, 50); fs('#ffffff', 8);
  ctx.beginPath(); ctx.moveTo(tail * 30 - 30, 76); ctx.lineTo(tail * 90, 170); ctx.lineTo(tail * 30 + 50, 76); ctx.closePath(); fs('#ffffff', 8);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(tail * 30 - 40, 66, 100, 14);
  outlinedText(text, 0, 4, 64, col, { stroke: 12, shadow: false });
  ctx.restore();
}
function sparkleAt(x, y, s, t, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2); ctx.globalAlpha = k * (0.6 + 0.4 * Math.sin(t * 9));
  ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.25 : s; const a = i * Math.PI / 4; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  ctx.closePath(); ctx.fillStyle = '#fff7b0'; ctx.fill(); ctx.restore();
}
function forest(t, night = 0) {
  outdoor(t, 1 - night, { noMountain: true, sunY: night ? undefined : 900 });
  [[60, 5], [380, 6], [760, 5], [1020, 6]].forEach(([x, h], i) => {
    for (let r = 0; r < h - 2; r++) drawBlock('log', x, GY - (r + 1) * GS, GS, r + i);
    for (let dx = -1; dx <= 1; dx++) for (let r = h - 2; r < h + 1; r++) drawBlock('leaves', x + dx * GS, GY - (r + 1) * GS, GS, dx + r + i * 3);
  });
  ctx.fillStyle = night ? 'rgba(5,10,35,0.5)' : 'rgba(20,40,20,0.25)'; ctx.fillRect(0, 0, W, H);
}
function farVillage(t, night = 0) {
  outdoor(t, 1 - night, { noMountain: true, sunY: night ? undefined : 820 });
  drawVHouse(330, GY, 4, 3, 62, { door: 1, win: 2, seed: 1, lit: night });
  drawVHouse(650, GY, 3, 4, 62, { door: 1, seed: 2 });
  drawVHouse(880, GY, 4, 3, 62, { door: 2, win: 1, seed: 3, lit: night });
  drawBell(590, GY, 34, Math.sin(t * 2) * 0.08);
  if (!night) {
    drawVillager(560 + Math.sin(t * 1.3) * 40, GY, 0.25, t, { robe: '#6b8e23', face: Math.cos(t * 1.3) > 0 ? 1 : -1 });
    drawVillager(820 + Math.sin(t * 1.1 + 2) * 50, GY, 0.25, t, { robe: '#7b4fa0', face: Math.cos(t * 1.1 + 2) > 0 ? 1 : -1 });
  }
  if (night) { ctx.fillStyle = 'rgba(10,14,50,0.25)'; ctx.fillRect(0, 0, W, H); }
}

// ---------- HUD ----------
function hpAt(t) { let hp = 10; if (t >= ZHIT[0]) hp = 8; if (t >= HEAL) hp = 8 + Math.min(2, Math.floor((t - HEAL) / 0.25) + 1); return hp; }
function hungerAt(t) { if (t < 14.1) return 5; const e = EAT_OLD[0] + F_SHIFT; if (t < e) return 1; return Math.min(5, 1 + Math.floor((t - e) / 0.15) + 1); }
function hud2(t) {
  const night = t < 8.9 || t >= S2.N1;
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
  if (t >= 14.1) {
    const hk = backOut(seg(t, 14.1, 14.4));
    const hu = hungerAt(t);
    const shake = hu <= 1 ? Math.sin(t * 40) * 6 : 0;
    const pet = t >= COLLAR;
    const bw = pet ? 560 : 420;
    ctx.save(); ctx.translate(540 + shake, 270); ctx.scale(hk, hk);
    rr(-bw / 2, -42, bw, 84, 42); fs('rgba(18,22,44,0.92)', 6, hu <= 1 ? '#ff8a1f' : '#5fe43c');
    const x0 = -bw / 2 + 60;
    for (let i = 0; i < 5; i++) { ctx.save(); ctx.globalAlpha = i < hu ? 1 : 0.25; drawMeat(x0 + i * 75, 0, 60); ctx.restore(); }
    if (pet) { const pk = backOut(seg(t, COLLAR, COLLAR + 0.3)); ctx.save(); ctx.translate(bw / 2 - 70, 30); ctx.scale(pk, pk); drawWolf(0, 0, 0.2, t, { face: -1, happy: true, collar: 1, wag: true }); ctx.restore(); }
    ctx.restore();
  }
}

// ---------- new scenes ----------
function d2P(t) { // at the bottom of the pit: a bone
  const g = ctx.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#36b8ff'); g.addColorStop(1, '#c9f3ff');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  clouds(t, 1);
  const B = 170, top = 600;
  for (let c = 0; c < 7; c++) for (let r = 0; r < 6; r++) drawBlock(r < 2 ? 'dirt' : 'stone', c * B - 50, top + r * B, B, c * 5 + r);
  ctx.fillStyle = 'rgba(10,10,30,0.5)'; ctx.fillRect(0, top, W, H - top);
  for (const c of [0, 1, 5, 6]) for (let r = 0; r < 6; r++) drawBlock(r === 0 ? 'grass' : r < 3 ? 'dirt' : 'stone', c * B - 70 + (c >= 5 ? 40 : 0), top + r * B, B, c * 7 + r);
  for (let c = 0; c < 7; c++) drawBlock('stone', c * B - 50, GY, B, c + 40);
  const sh = ctx.createLinearGradient(0, top, 0, H); sh.addColorStop(0, 'rgba(0,0,20,0)'); sh.addColorStop(1, 'rgba(0,0,20,0.45)');
  ctx.fillStyle = sh; ctx.fillRect(0, top, W, H - top);
  // the cow laughs from the edge
  drawCow(1090, top, 0.6, t, false, -1);
  popWord(t, 18.6, 0.7, 'ХИ-ХИ', 900, 360, 70, '#ffb3c1', 0.08);
  const picked = t >= PICK;
  if (!picked) {
    drawBone(650, GY - 20, 120, 0.25);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(650, GY - 30, 160, 'rgba(255,240,170,0.35)'); ctx.restore();
    sparkleAt(700, GY - 70, 34, t); sparkleAt(600, GY - 40, 22, t + 1.3);
  }
  const reach = seg(t, PICK - 0.25, PICK);
  drawHero(470, GY, 0.92, { t, expr: t > 19.8 ? 'worried' : picked ? 'neutral' : 'surprised', lookX: 1, lookY: picked ? -0.3 : 1,
    armR: picked ? -2.5 + Math.sin(t * 5) * 0.05 : lerp(0.2, -0.6, reach), armL: 0.2, itemR: picked ? 'bone' : null, headTilt: t > 19.8 ? 0.12 : 0, sqy: !picked && reach > 0 ? 0.96 : 1 });
  popWord(t, 19.1, 0.9, 'КОСТОЧКА?', 540, 520, 108, '#ffffff', -0.05);
  const ik = popScale(t, PICK + 0.05, 1.1);
  if (ik > 0) { ctx.save(); ctx.translate(780, 760); ctx.scale(ik, ik); outlinedText('+1', -70, 0, 90, '#5fe43c'); drawBone(70, 0, 120, -0.3); ctx.restore(); }
  if (t > 19.8) for (let i = 0; i < 3; i++) { const k = backOut(seg(t, 19.8 + i * 0.12, 20.1 + i * 0.12)); if (k > 0) { ctx.save(); ctx.translate(330 + i * 120, 700 - Math.sin(t * 6 + i) * 14); ctx.scale(k, k); outlinedText('?', 0, 0, 110, '#ffe14d'); ctx.restore(); } }
}
function d2W1(t) { // a whine in the forest
  forest(t);
  const wk = smooth(seg(t, 22.4, 23.3)), walking = t < 23.3;
  const hx = lerp(-120, 300, wk);
  const up = easeOut(seg(t, WOLF_UP - 0.1, WOLF_UP + 0.15));
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, GY); ctx.clip();
  drawWolf(790, GY + (1 - up) * 170, 0.72, t, { face: -1, sad: true, tailDown: true, tilt: Math.sin(t * 3) * 0.05 });
  ctx.restore();
  for (let i = 0; i < 4; i++) drawBlock('leaves', 600 + i * GS * 0.95, GY - GS * (i % 2 ? 1.05 : 0.9), GS * 1.1, i + 9);
  drawHero(hx, GY - (walking ? Math.abs(Math.sin(t * 16)) * 18 : 0), 0.85, { t, expr: t > 22.85 ? 'surprised' : 'neutral', lookX: 1,
    armR: walking ? -0.4 + Math.sin(t * 16) * 0.4 : 0.2, armL: walking ? -Math.sin(t * 16) * 0.4 : 0.2, itemR: 'bone' });
  popWord(t, 22.85, 0.6, 'У-У-У...', 800, 1050, 74, '#c8e6ff', 0.05);
  popWord(t, 23.35, 0.5, 'СКУЛЬ...', 740, 960, 70, '#c8e6ff', -0.06);
  const vk = popScale(t, WOLF_UP, 0.8);
  if (vk > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, vk); starBurst(790, 1100, 360, t, 16, 'rgba(255,255,255,0)', 'rgba(200,230,255,0.4)'); ctx.restore(); }
  popWord(t, WOLF_UP, 0.75, 'ВОЛК!', 760, 720, 140, '#ffffff', 0.06);
}
function d2W2(t) { // offer the bone
  forest(t);
  const ap = smooth(seg(t, 24.75, 25.6));
  const wx = lerp(820, 610, ap);
  const ate = t >= BONE_EAT;
  drawWolf(wx, GY, 0.72, t, { face: -1, sad: t < 25.3, tailDown: t < 25.3, wag: t >= 25.3, happy: ate, run: ap > 0 && ap < 1,
    tilt: !ate && t > 25.35 ? Math.sin(t * 16) * 0.1 : 0 });
  drawHero(330, GY, 0.85, { t, expr: 'happy', lookX: 1, armR: -1.45 + Math.sin(t * 4) * 0.04, armL: 0.2, itemR: ate ? null : 'bone' });
  popWord(t, 25.45, 0.5, 'НЮХ-НЮХ', 760, 1020, 64, '#ffffff', 0.05);
  popWord(t, BONE_EAT, 0.6, 'ХРУМ!', 640, 900, 120, '#ffffff', -0.08);
  burst(t, BONE_EAT, wx - 120, GY - 230, 10, ['#f6f2e4', '#ffffff'], 210, 0.6, 18, 0.5);
  heartsUp(t, BONE_EAT + 0.05, wx - 60, GY - 280, 7, 5);
}
function d2W3(t) { // tamed! name it
  forest(t);
  const ck = backOut(seg(t, COLLAR, COLLAR + 0.3));
  const hop = Math.abs(Math.sin((t - 26.4) * 7)) * (t < NAME ? 55 : 25);
  const bark = (t > 28.55 && t < 28.78) || (t > 28.85 && t < 29.08);
  drawWolf(620, GY, 0.75, t, { face: -1, collar: ck, happy: !bark, wag: true, hop, bark });
  drawHero(320, GY, 0.85, { t, expr: 'happy', lookX: 1, armR: -2.8 + Math.sin(t * 9) * 0.15, armL: -2.6 - Math.sin(t * 9) * 0.15 });
  if (t >= COLLAR && t < COLLAR + 0.6) sparkleAt(620 - 106 * 0.75, GY - 250 * 0.75 - hop, 60 * (1 - (t - COLLAR) / 0.6), t * 3);
  heartsUp(t, COLLAR, 620, GY - 320, 9, 3);
  popWord(t, COLLAR + 0.05, 1.1, 'ПРИРУЧЁН!', 540, 640, 110, '#5fe43c', -0.05);
  const nk = backOut(seg(t, NAME, NAME + 0.3));
  if (nk > 0) {
    ctx.save(); ctx.translate(540, 640); ctx.scale(nk, nk); ctx.rotate(Math.sin(t * 5) * 0.04);
    starBurst(0, 0, 470, t, 18, 'rgba(255,255,255,0)', 'rgba(255,220,80,0.45)');
    outlinedText('ЗНАКОМЬТЕСЬ:', 0, -160, 62, '#ffffff');
    rr(-310, -95, 620, 190, 44); fs('#fff7e0', 12);
    circle(-250, 0, 22); fs('#c98d45', 6);
    outlinedText('КУБИК', 30, 8, 140, '#ff8a1f', { stroke: 22 });
    ctx.restore();
  }
  confetti(t, NAME, 11);
  popWord(t, 28.6, 0.5, 'ГАВ!', 830, 1000, 96, '#ffffff', 0.1);
}
function d2V0(t) { // the village
  farVillage(t);
  const wk = smooth(seg(t, 29.2, 30.3)), walking = t < 30.3;
  const hx = lerp(-160, 230, wk);
  drawWolf(hx + 190, GY, 0.6, t, { face: 1, happy: true, wag: true, run: walking, collar: 1, hop: walking ? Math.abs(Math.sin(t * 14)) * 20 : 0 });
  drawHero(hx, GY - (walking ? Math.abs(Math.sin(t * 16)) * 18 : 0), 0.95, { t, expr: walking ? 'happy' : 'surprised', lookX: 1,
    armR: walking ? -0.4 + Math.sin(t * 16) * 0.4 : -2.6, armL: walking ? -Math.sin(t * 16) * 0.4 : 0.2, itemR: 'sword' });
  popWord(t, 29.8, 1.1, 'ДЕРЕВНЯ!', 620, 560, 140, '#ffe14d', -0.04);
}
function d2V1(t) { // "hello!" — "hmm" — slam
  outdoor(t, 1, { noMountain: true, sunY: 820 });
  const bs = 260, hx0 = 380;
  const closed = t >= SLAM;
  drawVHouse(hx0, GY, 3, 3, bs, { door: 1, doorOpen: !closed, seed: 4 });
  const dx = hx0 + bs + bs * 0.12, dw = bs * 0.76, dh = bs * 1.9;
  if (!closed) {
    ctx.save(); ctx.beginPath(); ctx.rect(dx, GY - dh, dw, dh); ctx.clip();
    drawVillager(dx + dw / 2, GY, 0.8, t, { robe: '#8b5a3c', expr: t > 32.45 ? 'hmm' : 'neutral', lookX: -1 });
    ctx.restore();
  } else {
    const a = t - SLAM;
    if (a < 0.4) { ctx.save(); ctx.translate(dx + dw / 2, GY); ctx.rotate(Math.sin(a * 60) * 0.02 * (1 - a / 0.4)); ctx.translate(-(dx + dw / 2), -GY); rr(dx, GY - dh, dw, dh, 6); fs('#8f5c2c', 6); ctx.restore(); }
    dust(t, SLAM, dx + dw / 2, GY, 6, 31);
  }
  const waving = t < 32.2;
  drawWolf(110, GY, 0.55, t, { face: 1, collar: 1, happy: t < SLAM, wag: t < SLAM, tilt: t > SLAM + 0.2 ? 0.3 : 0 });
  drawHero(260, GY, 0.85, { t, expr: t > SLAM ? 'worried' : waving ? 'happy' : 'neutral', lookX: 1, sweat: t > SLAM + 0.15,
    armR: waving ? -2.7 + Math.sin(t * 14) * 0.35 : 0.2, armL: 0.2 });
  popWord(t, 31.05, 0.9, 'ПРИВЕТ!', 330, 720, 104, '#ffffff', -0.06);
  if (t > 32.7 && t < SLAM) bubble(t, 32.7, 780, 560, 'ХММ.', '#8b5a3c', 360, -1);
  popWord(t, SLAM, 0.6, 'БАМ!', 760, 880, 140, '#ffffff', 0.08);
}
function d2V2(t) { // the blacksmith laughs at the wooden sword
  outdoor(t, 1, { noMountain: true, sunY: 820 });
  const bs = 150;
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) drawBlock(r === 3 ? 'darkstone' : 'cobble', 500 + c * bs, GY - (r + 1) * bs, bs, c * 4 + r + 50);
  rr(470, GY - 4 * bs - 40, 4 * bs + 60, 50, 10); fs('#6b4423', 7);
  drawSword(620, GY - 470, 190, 0.7); drawSword(780, GY - 470, 190, 0.7, '#f0f4f8', '#b6c2ce'); drawSword(940, GY - 470, 190, 0.7);
  // lava glow
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(1000, GY - 120, 260, `rgba(255,110,30,${0.35 + 0.05 * Math.sin(t * 13)})`); ctx.restore();
  // anvil
  ctx.save(); ctx.translate(640, GY);
  rr(-70, -60, 140, 60, 8); fs('#4a4d57', 7); rr(-40, -110, 80, 56, 6); fs('#4a4d57', 7); rr(-110, -160, 220, 56, 10); fs('#5b5f6b', 7);
  ctx.restore();
  burst(t, 34.7, 640, GY - 165, 10, ['#ffd23f', '#ff8a1f', '#ffffff'], 230, 0.6, 14, 0.5);
  burst(t, 35.6, 640, GY - 165, 8, ['#ffd23f', '#ff8a1f', '#ffffff'], 231, 0.5, 14, 0.5);
  const laugh = t < 36.6;
  drawVillager(880, GY, 0.85, t, { robe: '#6d4c3d', apron: '#2b2b33', expr: laugh ? 'laugh' : 'neutral', shake: laugh ? 10 : 0, point: true, face: -1, hop: laugh ? Math.abs(Math.sin(t * 16)) * 10 : 0 });
  drawHero(300, GY, 0.85, { t, expr: 'worried', lookX: 1, lookY: -0.5, armR: -2.0 + Math.sin(t * 3) * 0.05, armL: 0.2, itemR: 'sword', sweat: true });
  popWord(t, 34.65, 0.8, 'ХА-ХА-ХА!', 830, 620, 100, '#ffffff', 0.06);
  popWord(t, 35.3, 0.7, 'ХА-ХА!', 920, 780, 80, '#ffe14d', -0.08);
  popWord(t, 35.95, 0.8, 'ДЕРЕВЯННЫЙ?!', 540, 520, 96, '#e0a85c', -0.04);
}
function d2V3(t) { // the kid befriends Kubik
  farVillage(t);
  const ph = (t - 36.8) * 2.6;
  const wx = 620 + 270 * Math.sin(ph), kx = 620 + 270 * Math.sin(ph - 0.8);
  const wf = Math.cos(ph) > 0 ? 1 : -1, kf = Math.cos(ph - 0.8) > 0 ? 1 : -1;
  drawHero(160, GY, 0.85, { t, expr: 'happy', lookX: 1, armR: -2.6 + Math.sin(t * 8) * 0.1, armL: 0.3 });
  drawVillager(kx, GY, 0.55, t, { robe: '#3a7bd5', kid: true, expr: 'happy', face: kf, hop: Math.abs(Math.sin(t * 12 + 1)) * 34 });
  drawWolf(wx, GY, 0.6, t, { face: wf, happy: true, wag: true, run: true, collar: 1, hop: Math.abs(Math.sin(t * 12)) * 40 });
  heartsUp(t, 37.5, 620, GY - 380, 6, 8); heartsUp(t, 38.35, 620, GY - 380, 7, 9);
  popWord(t, 38.3, 0.9, 'ДРУЗЬЯ!', 600, 600, 120, '#ff4d9a', 0.05);
}
function d2V4(t) { // the iron golem... gives a flower
  farVillage(t);
  const wk = seg(t, STEPS[0], STEPS[STEPS.length - 1] + 0.3);
  const gx = lerp(1320, 840, wk);
  const walking = t < STEPS[STEPS.length - 1] + 0.3;
  const offer = smooth(seg(t, OFFER - 0.2, OFFER + 0.15)) * (1 - smooth(seg(t, 41.5, 41.8)));
  const got = t >= 41.6;
  drawGolem(gx, GY, 0.72, t, { face: -1, step: walking ? Math.sin((t - STEPS[0]) / 0.45 * Math.PI) : 0, offer, flower: !got });
  const scared = t < OFFER + 0.1;
  drawWolf(140, GY, 0.55, t, { face: 1, sad: scared, tailDown: scared, wag: !scared, happy: !scared, collar: 1 });
  drawHero(330, GY, 0.85, { t, expr: scared ? 'scared' : 'happy', lookX: 1, shake: scared ? 6 : 0, sweat: scared,
    armR: got ? -2.4 + Math.sin(t * 6) * 0.08 : scared ? -2.7 : -1.2, armL: scared ? -2.7 : 0.2, itemR: got ? 'flower' : null });
  STEPS.forEach((s, i) => popWord(t, s, 0.4, 'ТОП!', gx - 40 + (i % 2) * 80, 1180 - i * 20, 70, '#ffffff', i % 2 ? 0.1 : -0.1));
  popWord(t, OFFER + 0.1, 1.0, 'ЦВЕТОЧЕК?!', 560, 600, 110, '#ff4d9a', -0.05);
  heartsUp(t, OFFER + 0.3, 560, GY - 600, 7, 12);
}
function bellSwing(t) { let s = 0; DONGS.forEach(d => { const a = t - d; if (a >= 0) s += Math.sin(a * 11) * 0.45 * Math.exp(-a * 2.5); }); return s; }
function d2N1(t) { // night: the bell rings
  farVillage(t, 1);
  drawBell(330, GY, 150, bellSwing(t));
  let red = 0; DONGS.forEach(d => { const a = t - d; if (a >= 0 && a < 0.5) red = Math.max(red, 1 - a / 0.5); });
  drawHero(740, GY, 0.85, { t, expr: 'scared', lookX: -1, lookY: -1, armR: -2.6, armL: 0.2, itemR: 'sword', shake: 4 });
  const bark = Math.sin(t * 9) > 0.3;
  drawWolf(940, GY, 0.55, t, { face: -1, collar: 1, bark, tilt: -0.15 });
  DONGS.forEach((d, i) => popWord(t, d, 0.55, 'ДОН!', 330 + (i - 1) * 90, 760 - i * 50, 116, '#ffd23f', (i - 1) * 0.1));
  if (red > 0) { ctx.fillStyle = `rgba(255,40,40,${0.25 * red})`; ctx.fillRect(0, 0, W, H); }
}
function d2N1b(t) { // he is back, with an army
  outdoor(t, 0, { noMountain: true });
  ctx.fillStyle = 'rgba(80,0,20,0.25)'; ctx.fillRect(0, 0, W, H);
  const adv = seg(t, S2.N1b, S2.N2);
  const army = smooth(seg(t, 45.3, 45.7));
  // army in the back, rising over the hill
  ctx.save(); ctx.beginPath(); ctx.rect(-200, -200, W + 400, GY + 200); ctx.clip();
  for (let i = 0; i < 6; i++) {
    const ax = 1000 + i * 95 - adv * 240 + (i % 2) * 40, sc = 0.5 + (i % 3) * 0.05;
    const ay = GY + (1 - army) * 500;
    drawZombieL(ax, ay, sc, t + i, Math.sin(t * 6 + i) * 0.5 + 0.5, 'brightness(0.6)');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ax - 10, ay - sc * 500, 90, 'rgba(255,30,30,0.45)'); ctx.restore();
  }
  ctx.restore();
  // the burnt zombie in front, still smoking
  const gx = lerp(1100, 800, smooth(seg(t, S2.N1b, 45.0)));
  smokeTrail(t, S2.N1b, gx, GY - 520, 0, 44, 30);
  drawZombieL(gx, GY, 0.88, t, 0.6 + Math.sin(t * 6) * 0.4);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(gx - 10, GY - 0.88 * 500, 160, 'rgba(255,40,40,0.5)'); ctx.restore();
  drawWolf(110, GY, 0.55, t, { face: 1, collar: 1, bark: Math.sin(t * 9) > 0.3 });
  drawHero(300, GY, 0.85, { t, expr: 'scared', lookX: 1, armR: -2.6, armL: 0.2, itemR: 'sword', shake: 6, sweat: true });
  nightTint(0);
  bubble(t, 44.5, 700, 620, 'Я ЖЕ ГОВОРИЛ!', '#4f9a35', 600, 1);
  popWord(t, S2.N1b + 0.05, 0.9, 'ОН ВЕРНУЛСЯ!', 540, 480, 104, '#ff3b3b', -0.05);
  popWord(t, 45.45, 0.9, 'АРМИЯ!!!', 640, 860, 140, '#ff3b3b', 0.06);
  const g = ctx.createRadialGradient(540, 960, 400, 540, 960, 1200); g.addColorStop(0, 'rgba(255,0,0,0)'); g.addColorStop(1, `rgba(200,0,20,${0.35 + 0.1 * Math.sin(t * 8)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function kidScene(t) {
  outdoor(t, 0, { noMountain: true });
  const bs = 120, x0 = 240;
  drawVHouse(x0, GY, 5, 4, bs, { door: 1, seed: 7 });
  // the kid's window
  const wx = 600, wy = GY - 3.75 * bs, ws = 1.5 * bs;
  rr(wx, wy, ws, ws, 8); fs('#ffd97a', 7);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(wx + ws / 2, wy + ws / 2, 260, 'rgba(255,190,80,0.4)'); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ws, ws); ctx.clip();
  villagerHead(wx + ws / 2 + Math.sin(t * 20) * 3, wy + ws + 10, 0.62, { expr: 'scared', tears: true, t });
  ctx.restore();
  ctx.strokeStyle = OUT; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(wx + ws / 2, wy); ctx.lineTo(wx + ws / 2, wy + ws); ctx.stroke();
  // door with cracks
  let b = 0; DOOR_BANGS.forEach(h => { const a = t - h; if (a >= 0 && a < 0.25) b = Math.max(b, Math.exp(-a * 14)); });
  const dx = x0 + bs + bs * 0.12, dw = bs * 0.76, dh = bs * 1.9;
  const stage = Math.min(4, Math.floor(DOOR_BANGS.filter(h => t >= h).length / 2));
  ctx.save(); ctx.translate(Math.sin(t * 70) * 6 * b, 0);
  drawCracks(dx, GY - dh, dw, stage); drawCracks(dx, GY - dh / 2, dw, stage);
  ctx.restore();
  const bang = Math.abs(Math.sin(t * 7));
  drawZombie(dx - 70, GY, 0.62, t, bang);
  drawZombie(dx - 230, GY, 0.55, t + 1, Math.abs(Math.sin(t * 7 + 1)), 'brightness(0.75)');
  drawZombieL(dx + dw + 330, GY, 0.58, t + 2, Math.abs(Math.sin(t * 7 + 2)), 'brightness(0.85)');
  nightTint(0);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(dx - 70, GY - 0.62 * 500, 120, 'rgba(255,40,40,0.4)'); ctx.restore();
  DOOR_BANGS.slice(0, 4).forEach((h, i) => popWord(t, h, 0.35, 'БУМ!', dx + dw / 2 + (i % 2 ? 60 : -60), GY - dh - 40 - i * 30, 84, '#ffffff', i % 2 ? 0.1 : -0.1));
  if (t > 46.85) bubble(t, 46.85, wx + ws / 2, wy - 120, 'ПОМОГИТЕ!', '#3a7bd5', 480, -1);
}
function skelScene(t) {
  forest(t, 1);
  const dr = smooth(seg(t, 48.5, 49.1));
  drawSkeleton(830, GY, 0.82, t, { face: -1, draw: dr });
  const bark = Math.sin(t * 10) > 0.2;
  drawWolf(380 + Math.sin(t * 3) * 20, GY, 0.68, t, { face: 1, collar: 1, bark, sad: false });
  if (dr > 0.5) { ctx.save(); ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 20); outlinedText('!', 380, GY - 330, 120, '#ff3b3b'); ctx.restore(); }
  popWord(t, 48.2, 0.5, 'ГАВ!', 300, GY - 420, 90, '#ffffff', -0.1);
  popWord(t, 48.55, 0.5, 'ГАВ-ГАВ!', 460, GY - 470, 80, '#ffffff', 0.08);
}
function splitView(t) {
  if (t < 48.0) { kidScene(t); return; }
  const k = easeOut(seg(t, 48.0, 48.4)), split = 960 + (1 - k) * 960;
  ctx.save(); ctx.beginPath(); ctx.rect(-200, -200, W + 400, split + 200); ctx.clip(); ctx.translate(0, -420 * k); kidScene(t); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(-200, split, W + 400, H - split + 200); ctx.clip(); ctx.translate(0, 180 + (1 - k) * 960); skelScene(t); ctx.restore();
  rr(-20, split - 14, W + 40, 28, 0); fs('#ffe14d', 6);
  const bk = backOut(seg(t, 48.2, 48.5));
  if (bk > 0) { ctx.save(); ctx.translate(540, split); ctx.scale(bk, bk); circle(0, 0, 80); fs('#ff2d3d', 9); outlinedText('ИЛИ', 0, 4, 58, '#ffffff', { stroke: 12, shadow: false }); ctx.restore(); }
}
function pollCard(t, i, y, col, l1, l2, t0, active) {
  const kk = backOut(seg(t, t0, t0 + 0.3)); if (kk <= 0) return;
  const pulse = active ? 1 + 0.05 * Math.sin(t * 12) : 1;
  ctx.save(); ctx.translate(540, y); ctx.scale(kk * pulse, kk * pulse); ctx.rotate(i === 1 ? -0.015 : 0.015);
  if (active) starBurst(0, 0, 480, t, 18, 'rgba(255,255,255,0)', 'rgba(255,255,255,0.18)');
  rr(-430, -130, 860, 260, 40); fs(col, 10);
  rr(-430, -130, 860, 70, [40, 40, 0, 0]); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
  rr(-400, -95, 190, 190, 30); fs('#ffffff', 8);
  outlinedText(String(i), -305, 4, 130, i === 1 ? '#2b7bff' : '#ff2d3d', { stroke: 18 });
  outlinedText(l1, 40, -42, 62, '#ffffff', { stroke: 16 });
  outlinedText(l2, 40, 44, 66, '#ffffff', { stroke: 16 });
  if (i === 1) villagerHead(330, 95, 0.62, { expr: 'scared', tears: true, t });
  else drawWolf(330, 105, 0.42, t, { face: -1, collar: 1, happy: true, wag: true });
  ctx.restore();
}
function d2H(t, sub) { // poll: who to save
  splitView(t);
  const k = smooth(seg(t, S2.H, S2.H + 0.25));
  ctx.fillStyle = `rgba(8,6,24,${0.62 * k})`; ctx.fillRect(0, 0, W, H);
  const tk = backOut(seg(t, S2.H, S2.H + 0.3));
  ctx.save(); ctx.translate(540, 450); ctx.scale(tk, tk); ctx.rotate(Math.sin(t * 3) * 0.02); outlinedText('КОГО СПАСАТЬ?', 0, 0, 108, '#ffe14d'); ctx.restore();
  const blink = Math.floor(t * 2.5) % 2;
  const a1 = (t >= 51.2 && t < 52.6) || (t >= 53.3 && blink === 0);
  const a2 = (t >= 52.6 && t < 53.3) || (t >= 53.3 && blink === 1);
  pollCard(t, 1, sub ? 720 : 780, '#2b7bff', 'СПАСТИ', 'МАЛЫША', S2.H + 0.05, a1);
  pollCard(t, 2, sub ? 1010 : 1100, '#ff2d3d', 'СПАСТИ', 'КУБИКА', S2.H + 0.25, a2);
  if (!sub) {
    const fk = backOut(seg(t, 53.3, 53.6));
    if (fk > 0) { ctx.save(); ctx.translate(540, 1370); ctx.scale(fk, fk); rr(-400, -60, 800, 120, 60); fs('#5fe43c', 9); outlinedText('ПИШИ 1 ИЛИ 2', 0, 4, 66, '#ffffff', { stroke: 16 }); ctx.restore(); }
  }
}
function d2SUB(t) { // subscribe = a bone for Kubik
  d2H(t, true);
  const py = lerp(2250, 1480, easeOut(seg(t, S2.SUB, S2.SUB + 0.35)));
  const pressed = t >= PRESS;
  const sq = pressed ? 1 - 0.12 * Math.exp(-(t - PRESS) * 9) * Math.cos((t - PRESS) * 30) : 1;
  // caption
  const ck = backOut(seg(t, S2.SUB + 0.1, S2.SUB + 0.4));
  if (ck > 0) {
    ctx.save(); ctx.translate(540, py + 168); ctx.scale(ck, ck);
    rr(-470, -58, 940, 116, 58); fs('rgba(18,16,34,0.9)', 7, '#ffe14d');
    outlinedText('ПОДПИСКА =', 20, 4, 58, '#ffffff', { stroke: 12, shadow: false, align: 'right' });
    drawBone(110, 0, 110, -0.2);
    outlinedText('КУБИКУ', 190, 4, 58, '#ffe14d', { stroke: 12, shadow: false, align: 'left' });
    ctx.restore();
  }
  // the button
  ctx.save(); ctx.translate(540, py); ctx.scale(1 / sq, sq);
  if (!pressed) { ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 10); rr(-400, -95, 800, 190, 95); fs(null, 10, '#ffffff'); ctx.restore(); }
  rr(-380, -80, 760, 160, 80); fs(pressed ? '#3a3a4a' : '#ff1a3c', 9);
  rr(-380, -80, 760, 60, [80, 80, 0, 0]); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
  // bell icon
  ctx.save(); ctx.translate(-270, 6); ctx.rotate(pressed ? Math.sin((t - PRESS) * 22) * 0.4 * Math.exp(-(t - PRESS) * 2) : 0);
  ctx.beginPath(); ctx.moveTo(-26, 26); ctx.quadraticCurveTo(-26, -34, 0, -38); ctx.quadraticCurveTo(26, -34, 26, 26); ctx.closePath(); fs('#ffffff', 6);
  circle(0, 34, 9); fs('#ffffff', 5); ctx.restore();
  outlinedText(pressed ? 'ТЫ С НАМИ!' : 'ПОДПИСАТЬСЯ', 20, 6, 70, '#ffffff', { stroke: 14 });
  ctx.restore();
  if (pressed) { burst(t, PRESS, 540, py, 22, ['#ffe14d', '#ff1a3c', '#ffffff', '#5fe43c'], 300, 1.2, 24, 0.8); confetti(t, PRESS, 19, 1.8); }
  // the hero jumps on the button
  const jk = seg(t, S2.SUB + 0.15, PRESS);
  const hx = lerp(-120, 870, jk), hy = lerp(py + 200, py - 80, jk) - Math.sin(jk * Math.PI) * 420;
  const landed = t >= PRESS;
  drawHero(landed ? 870 : hx, landed ? py - 80 * sq : hy, 0.5, { t, expr: 'happy', lookX: -1, armR: landed ? -2.8 + Math.sin(t * 9) * 0.15 : -2.4, armL: landed ? -2.8 : -2.0, itemR: 'sword', rot: landed ? 0 : -0.3 + jk * 0.3, sqy: landed ? 1 - 0.15 * Math.exp(-(t - PRESS) * 10) : 1 });
  // bones fly to Kubik's card
  if (pressed) for (let i = 0; i < 4; i++) {
    const a = seg(t, PRESS + 0.15 + i * 0.12, PRESS + 0.75 + i * 0.12); if (a <= 0 || a >= 1) continue;
    const bx = lerp(540, 870, easeIn(a)), by = lerp(py, 1100, a) - Math.sin(a * Math.PI) * 300;
    drawBone(bx, by, 80, a * 8 + i);
  }
  // pointer to the real button
  if (t > PRESS + 0.3) {
    const bob = Math.abs(Math.sin(t * 7)) * 26;
    ctx.save(); ctx.translate(120 - bob * 0.6, 1780 + bob); ctx.rotate(0.6); ctx.scale(0.8, 0.8);
    ctx.beginPath(); ctx.moveTo(-34, -110); ctx.lineTo(34, -110); ctx.lineTo(34, -30); ctx.lineTo(74, -30); ctx.lineTo(0, 50); ctx.lineTo(-74, -30); ctx.lineTo(-34, -30); ctx.closePath();
    fs('#ffe14d', 8); ctx.restore();
  }
}

function renderDay2(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  let zoom = 1;
  for (const f of FLASH2) { const a = t - f; if (a >= 0 && a < 0.35) zoom = Math.max(zoom, 1 + 0.07 * (1 - easeOut(a / 0.35))); }
  if (t >= S2.B && t < S2.C2) zoom *= 1 + 0.05 * seg(t, S2.B, S2.C2);
  if (t >= S2.V0 && t < S2.V1) zoom *= 1 + 0.04 * seg(t, S2.V0, S2.V1);
  if (t >= S2.N1b && t < S2.N2) zoom *= 1 + 0.06 * seg(t, S2.N1b, S2.N2);
  let shx = 0, shy = 0;
  const shakeAt = (t0, amp, dur = 0.3) => { const a = t - t0; if (a >= 0 && a < dur) { const e = amp * (1 - a / dur); shx += (hash(Math.floor(t * 60), 1) - 0.5) * e; shy += (hash(Math.floor(t * 60), 2) - 0.5) * e; } };
  D2_BANGS.forEach(b => shakeAt(b, 30));
  shakeAt(DOOR_BREAK, 40); SLASH.forEach(s => shakeAt(s, 22, 0.2)); ZHIT.forEach(z => shakeAt(z, 44, 0.35));
  shakeAt(CRIT, 60, 0.45); shakeAt(FALL + 0.18, 40); shakeAt(SLAM, 34, 0.3);
  STEPS.forEach(s => shakeAt(s, 36, 0.25)); DONGS.forEach(d => shakeAt(d, 26, 0.35)); shakeAt(S2.N1b, 30, 0.4); shakeAt(45.45, 40, 0.4);
  if (t < S2.H) DOOR_BANGS.forEach(b => shakeAt(b, 16, 0.2));
  shakeAt(PRESS, 30, 0.3);
  ctx.translate(540 + shx, 960 + shy); ctx.scale(zoom, zoom); ctx.translate(-540, -960);
  if (t < S2.B) d2A(t);
  else if (t < S2.C) d2B(t);
  else if (t < S2.C2) d2C(t);
  else if (t < S2.D) d2C2(t);
  else if (t < S2.E) d2D(t);
  else if (t < S2.P) d2E(t);
  else if (t < S2.F) d2P(t);
  else if (t < S2.W1) d2F(t - F_SHIFT);
  else if (t < S2.W2) d2W1(t);
  else if (t < S2.W3) d2W2(t);
  else if (t < S2.V0) d2W3(t);
  else if (t < S2.V1) d2V0(t);
  else if (t < S2.V2) d2V1(t);
  else if (t < S2.V3) d2V2(t);
  else if (t < S2.V4) d2V3(t);
  else if (t < S2.N1) d2V4(t);
  else if (t < S2.N1b) d2N1(t);
  else if (t < S2.N2) d2N1b(t);
  else if (t < S2.H) splitView(t);
  else if (t < S2.SUB) d2H(t, false);
  else d2SUB(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const f of FLASH2) { const a = t - f; if (a >= 0 && a < 0.18) { ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - a / 0.18)})`; ctx.fillRect(0, 0, W, H); } }
  { const a = t - CRIT; if (a >= 0 && a < 0.12) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - a / 0.12)})`; ctx.fillRect(0, 0, W, H); } }
  hud2(t);
  if (t < S2.SUB) subtitle2(t);
}
function warp2(T) {
  const A = (typeof WARP2 !== 'undefined') ? WARP2 : [[0, 0], [60, 60]];
  for (let i = 0; i < A.length - 1; i++) { const [n0, o0] = A[i], [n1, o1] = A[i + 1]; if (T <= n1) return o0 + (o1 - o0) * clamp((T - n0) / (n1 - n0)); }
  return A[A.length - 1][1];
}
window.renderAt = T => renderDay2(warp2(T));
window.renderScene2 = renderDay2;
window.SFX = SFX2;
