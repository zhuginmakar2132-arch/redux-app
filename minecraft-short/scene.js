// "Я попал в Майнкрафт" — 30s vertical short, deterministic 2D renderer.
// renderAt(t) draws the frame at time t (seconds). SFX holds the sound cue list for audio.py.
'use strict';
const W = 1080, H = 1920;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const OUT = '#1d1a2b';

// ---------- math helpers ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
const easeIn = k => Math.pow(clamp(k), 2);
const backOut = k => { k = clamp(k); const c = 2.2; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
function hash(a, b = 0, c = 0) {
  let h = (a * 374761393 + b * 668265263 + c * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
// pop envelope: scale in with overshoot, hold, shrink out
function popScale(t, t0, dur) {
  const a = t - t0;
  if (a < 0 || a > dur) return 0;
  if (a < 0.22) return backOut(a / 0.22);
  if (a > dur - 0.14) return easeOut((dur - a) / 0.14);
  return 1;
}

// ---------- drawing helpers ----------
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function fs(fill, lw = 6, stroke = OUT) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw > 0) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
function ellipse(x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); }

// ---------- blocks (flat vector, chunky 4x4 texture) ----------
const BLOCK = {
  grass: { base: '#a86b3c', spots: ['#8a5530', '#c1854f'] },
  dirt: { base: '#a86b3c', spots: ['#8a5530', '#c1854f'] },
  stone: { base: '#9ba4ae', spots: ['#7f8893', '#b8c0c9'] },
  cobble: { base: '#8a929c', spots: ['#b4bcc5', '#6c737c'] },
  coal: { base: '#9ba4ae', spots: ['#7f8893', '#b8c0c9'] },
  log: { base: '#8f5c2c', spots: ['#6f4320', '#a86f3a'] },
  leaves: { base: '#3fbf3c', spots: ['#2f9a2e', '#72de58'] },
  planks: { base: '#e0a85c', spots: ['#c98d45', '#eebd78'] },
  darkstone: { base: '#5c6470', spots: ['#4c5360', '#6a7380'] },
};
const blockCache = new Map();
function blockCanvas(type, s, v) {
  const key = type + '|' + s + '|' + v;
  if (blockCache.has(key)) return blockCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d');
  const d = BLOCK[type] || BLOCK.stone;
  const p = s / 4;
  g.fillStyle = d.base; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 16; i++) {
    const r = hash(i, v, type.length * 7 + 3);
    if (r < 0.55) continue;
    g.fillStyle = d.spots[r < 0.78 ? 0 : 1];
    g.fillRect((i % 4) * p, Math.floor(i / 4) * p, p, p);
  }
  if (type === 'grass') {
    g.fillStyle = '#5fd43c'; g.fillRect(0, 0, s, p * 1.1);
    for (let i = 0; i < 4; i++) if (hash(i, v, 91) > 0.45) g.fillRect(i * p, p, p, p * (hash(i, v, 5) > 0.6 ? 1 : 0.55));
    g.fillStyle = '#8ef36a'; g.fillRect(0, 0, s, p * 0.35);
  }
  if (type === 'log') {
    g.fillStyle = '#6f4320';
    for (let i = 0; i < 4; i++) g.fillRect(i * p + p * 0.42, 0, p * 0.16, s);
  }
  if (type === 'planks') {
    g.fillStyle = '#b47a38';
    for (let i = 1; i < 4; i++) g.fillRect(0, i * p - 2, s, 4);
    for (let i = 0; i < 4; i++) g.fillRect(((i * 3 + v) % 4) * p, i * p, 4, p);
  }
  if (type === 'cobble') {
    g.fillStyle = '#6c737c'; g.fillRect(0, 0, s, s);
    const pts = [[0.1, 0.1, 0.4, 0.35], [0.55, 0.05, 0.4, 0.3], [0.05, 0.5, 0.35, 0.42], [0.45, 0.4, 0.5, 0.25], [0.45, 0.7, 0.5, 0.26]];
    pts.forEach((q, i) => {
      g.fillStyle = hash(i, v, 33) > 0.5 ? '#a3abb4' : '#8f979f';
      g.beginPath(); g.roundRect(q[0] * s, q[1] * s, q[2] * s, q[3] * s, s * 0.08); g.fill();
      g.fillStyle = '#c2c9d0'; g.fillRect(q[0] * s + s * 0.05, q[1] * s + s * 0.04, q[2] * s * 0.4, s * 0.05);
    });
  }
  if (type === 'coal') {
    g.fillStyle = '#25252d';
    [[0, 0], [1, 1], [3, 0], [2, 2], [0, 3], [3, 3]].forEach(([a, b]) => g.fillRect(a * p + p * 0.1, b * p + p * 0.1, p * 0.85, p * 0.85));
  }
  // bevel
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, 0, s, 5); g.fillRect(0, 0, 5, s);
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, s - 5, s, 5); g.fillRect(s - 5, 0, 5, s);
  blockCache.set(key, c);
  return c;
}
function drawBlock(type, x, y, s, v = 0, alpha = 1) {
  if (type === 'furnace') return drawFurnace(x, y, s, 0, 0);
  if (type === 'table') return drawTable(x, y, s);
  ctx.globalAlpha = alpha;
  ctx.drawImage(blockCanvas(type, Math.round(s), ((v % 4) + 4) % 4), x, y, s, s);
  ctx.globalAlpha = 1;
}
function drawCracks(x, y, s, stage) {
  if (stage <= 0) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(20,15,30,0.85)'; ctx.lineWidth = s * 0.05; ctx.lineCap = 'round';
  const cx = x + s / 2, cy = y + s / 2;
  for (let i = 0; i < Math.min(stage, 6); i++) {
    ctx.beginPath(); ctx.moveTo(cx, cy);
    let px = cx, py = cy;
    const ang = i * 1.05 + 0.3;
    for (let k = 1; k <= 3; k++) {
      px += Math.cos(ang + (hash(i, k) - 0.5) * 1.2) * s * 0.15;
      py += Math.sin(ang + (hash(k, i) - 0.5) * 1.2) * s * 0.15;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}
function drawFurnace(x, y, s, fire, t) {
  ctx.drawImage(blockCanvas('stone', Math.round(s), 1), x, y, s, s);
  ctx.fillStyle = '#7f8893'; ctx.fillRect(x, y, s, s * 0.14);
  // opening
  rr(x + s * 0.22, y + s * 0.5, s * 0.56, s * 0.34, s * 0.04); fs('#1f1c26', s * 0.035);
  rr(x + s * 0.3, y + s * 0.2, s * 0.4, s * 0.12, s * 0.03); fs('#3a3d47', s * 0.025);
  if (fire > 0) {
    ctx.save();
    ctx.globalAlpha = fire;
    for (let i = 0; i < 5; i++) {
      const fx = x + s * (0.28 + i * 0.11);
      const fh = s * (0.16 + 0.1 * Math.sin(t * 18 + i * 2.1) + 0.06 * hash(i, Math.floor(t * 12)));
      ctx.fillStyle = i % 2 ? '#ffd23f' : '#ff7a1a';
      ctx.beginPath();
      ctx.moveTo(fx - s * 0.06, y + s * 0.82); ctx.quadraticCurveTo(fx, y + s * 0.82 - fh * 1.6, fx + s * 0.06, y + s * 0.82);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.strokeRect(x, y, s, s);
}
function drawTable(x, y, s) {
  ctx.drawImage(blockCanvas('planks', Math.round(s), 2), x, y, s, s);
  ctx.fillStyle = '#9a6a33'; ctx.fillRect(x, y, s, s * 0.2);
  ctx.fillStyle = '#5b3a1c';
  ctx.fillRect(x + s * 0.18, y + s * 0.38, s * 0.1, s * 0.38);
  ctx.fillRect(x + s * 0.1, y + s * 0.38, s * 0.26, s * 0.1);
  ctx.fillStyle = '#c9ced6'; ctx.fillRect(x + s * 0.6, y + s * 0.36, s * 0.24, s * 0.12);
  ctx.fillStyle = '#5b3a1c'; ctx.fillRect(x + s * 0.68, y + s * 0.48, s * 0.08, s * 0.3);
  ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.strokeRect(x, y, s, s);
}

// ---------- items (icons) ----------
function drawPickaxe(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s / 100, s / 100);
  // handle from (0,0) up
  rr(-8, -90, 16, 100, 6); fs('#8f5c2c', 5);
  ctx.beginPath();
  ctx.moveTo(-55, -70); ctx.quadraticCurveTo(0, -112, 55, -70);
  ctx.lineTo(48, -58); ctx.quadraticCurveTo(0, -92, -48, -58); ctx.closePath();
  fs('#e0a85c', 5);
  ctx.restore();
}
function drawTorch(x, y, s, t = 0, lit = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100);
  rr(-9, -40, 18, 90, 4); fs('#8f5c2c', 5);
  rr(-12, -62, 24, 26, 4); fs('#3a2a1a', 5);
  if (lit) {
    const f = 1 + 0.15 * Math.sin(t * 20);
    ctx.fillStyle = '#ff8a1f';
    ctx.beginPath(); ctx.moveTo(-14, -60); ctx.quadraticCurveTo(0, -60 - 60 * f, 14, -60); ctx.fill();
    ctx.fillStyle = '#ffe14d';
    ctx.beginPath(); ctx.moveTo(-7, -60); ctx.quadraticCurveTo(0, -60 - 34 * f, 7, -60); ctx.fill();
  }
  ctx.restore();
}
function drawSword(x, y, s, rot = 0, blade = '#dfe7ef', edge = '#a9b6c4') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s / 100, s / 100);
  ctx.beginPath(); ctx.moveTo(-12, -20); ctx.lineTo(-12, -100); ctx.lineTo(0, -120); ctx.lineTo(12, -100); ctx.lineTo(12, -20); ctx.closePath();
  fs(blade, 5);
  ctx.fillStyle = edge; ctx.fillRect(0, -100, 8, 78);
  rr(-34, -24, 68, 16, 5); fs('#7a4b22', 5);
  rr(-8, -10, 16, 42, 5); fs('#5b3a1c', 5);
  ctx.restore();
}
function drawMeat(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100);
  rr(14, 10, 40, 14, 7); fs('#f3eee3', 5);
  ellipse(-8, -4, 40, 30, -0.4); fs('#d8572a', 5);
  ellipse(-14, -12, 16, 9, -0.4); ctx.fillStyle = '#f08a5d'; ctx.fill();
  ctx.restore();
}
function drawHouse(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100);
  ctx.beginPath(); ctx.moveTo(-50, -5); ctx.lineTo(0, -50); ctx.lineTo(50, -5); ctx.closePath(); fs('#e8463a', 5);
  rr(-38, -8, 76, 58, 4); fs('#ffe0a6', 5);
  rr(-12, 16, 24, 34, 3); fs('#8f5c2c', 4);
  ctx.restore();
}
function drawCross(x, y, s, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100 * k, s / 100 * k);
  ctx.lineCap = 'round';
  ctx.strokeStyle = OUT; ctx.lineWidth = 30;
  ctx.beginPath(); ctx.moveTo(-40, -40); ctx.lineTo(40, 40); ctx.moveTo(40, -40); ctx.lineTo(-40, 40); ctx.stroke();
  ctx.strokeStyle = '#ff2d3d'; ctx.lineWidth = 18; ctx.stroke();
  ctx.restore();
}
function drawItemIcon(name, x, y, s, t) {
  // centered icon
  if (name === 'log') drawBlock('log', x - s / 2, y - s / 2, s, 1);
  else if (name === 'cobble') drawBlock('cobble', x - s / 2, y - s / 2, s, 2);
  else if (name === 'coal') { ellipse(x, y, s * 0.42, s * 0.34, 0.3); fs('#2a2a33', 4); ctx.fillStyle = '#4a4a58'; ctx.fillRect(x - s * 0.15, y - s * 0.18, s * 0.14, s * 0.1); }
  else if (name === 'pickaxe') drawPickaxe(x - s * 0.15, y + s * 0.4, s * 0.8, 0.7);
  else if (name === 'torch') drawTorch(x, y + s * 0.15, s * 0.6, t);
}

// ---------- characters ----------
// hero: front-facing cartoon block guy. (x, y) = feet center.
function drawHero(x, y, sc, o = {}) {
  const t = o.t || 0;
  ctx.save();
  if (o.filter) ctx.filter = o.filter;
  ctx.translate(x + (o.shake ? (hash(Math.floor(t * 40), 7) - 0.5) * o.shake : 0), y);
  ctx.rotate(o.rot || 0);
  ctx.scale(sc * (o.sqx || 1), sc * (o.sqy || 1));
  const lw = 7;
  // shadow
  ellipse(0, 4, 120, 18); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill();
  // legs
  if (o.legs) { // walk/run cycle: [left, right] hip angles
    o.legs.forEach((ang, i) => {
      ctx.save(); ctx.translate(i ? 31 : -31, -172); ctx.rotate(ang);
      rr(-27, -3, 54, 160, 14); fs('#2b3f9e', lw);
      rr(i ? -29 : -37, 125, 66, 32, 14); fs('#f4f4f4', lw);
      ctx.restore();
    });
  } else {
    rr(-58, -175, 54, 160, 14); fs('#2b3f9e', lw);
    rr(4, -175, 54, 160, 14); fs('#2b3f9e', lw);
    rr(-68, -30, 66, 32, 14); fs('#f4f4f4', lw);
    rr(2, -30, 66, 32, 14); fs('#f4f4f4', lw);
  }
  const by = o.bob || 0;
  ctx.translate(0, by);
  // arms (behind body edges)
  const arm = (side, ang, item) => {
    ctx.save();
    ctx.translate(side * 82, -372);
    ctx.rotate(ang * side);
    rr(-27, -10, 54, 190, 26); fs('#ff7a1a', lw);
    rr(-27, 120, 54, 18, 6); ctx.fillStyle = '#e8650d'; ctx.fill();
    circle(0, 168, 32); fs('#ffcf9e', lw);
    if (item === 'pickaxe') { ctx.save(); ctx.translate(0, 168); ctx.rotate(-side * 0.4 + Math.PI); drawPickaxe(0, 30, 170, 0); ctx.restore(); }
    if (item === 'sword') { ctx.save(); ctx.translate(0, 168); ctx.rotate(Math.PI - side * 0.25); drawSword(0, 24, 210, 0, '#e0a85c', '#c98d45'); ctx.restore(); }
    if (item === 'meat') { ctx.save(); ctx.translate(0, 178); ctx.rotate(-side * 0.3); drawMeat(0, 0, 120); ctx.restore(); }
    if (item === 'ironsword') { ctx.save(); ctx.translate(0, 168); ctx.rotate(Math.PI - side * 0.25); drawSword(0, 24, 235, 0); ctx.restore(); }
    if (item === 'bone' && typeof drawBone === 'function') { ctx.save(); ctx.translate(0, 178); ctx.rotate(-side * 0.5); drawBone(0, 0, 120); ctx.restore(); }
    if (item === 'flower' && typeof drawPoppy === 'function') { ctx.save(); ctx.translate(0, 170); ctx.rotate(Math.PI - side * 0.2); drawPoppy(0, -40, 120); ctx.restore(); }
    if (item === 'torch') { ctx.save(); ctx.translate(0, 168); ctx.rotate(Math.PI - side * ang); drawTorch(0, -10, 110, t); ctx.restore(); }
    ctx.restore();
  };
  arm(-1, o.armL ?? 0.12, o.itemL);
  // body (hoodie)
  rr(-88, -395, 176, 235, 34); fs('#ff8a1f', lw);
  rr(-52, -265, 104, 62, 16); fs('#ff9d3f', 5);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-22, -385); ctx.lineTo(-26, -322); ctx.moveTo(22, -385); ctx.lineTo(26, -322); ctx.stroke();
  arm(1, o.armR ?? 0.12, o.itemR);
  // head
  ctx.save();
  ctx.translate(0, -400);
  ctx.rotate(o.headTilt || 0);
  rr(-104, -205, 208, 205, 30); fs('#ffcf9e', lw);
  // hair
  ctx.beginPath();
  ctx.moveTo(-108, -120); ctx.lineTo(-108, -180); ctx.quadraticCurveTo(-108, -212, -76, -212);
  ctx.lineTo(76, -212); ctx.quadraticCurveTo(108, -212, 108, -180); ctx.lineTo(108, -130);
  ctx.lineTo(80, -150); ctx.lineTo(60, -160); ctx.lineTo(30, -150); ctx.lineTo(0, -164); ctx.lineTo(-40, -150); ctx.lineTo(-80, -156); ctx.closePath();
  fs('#5a3418', lw);
  face(o.expr || 'neutral', o.lookX || 0, o.lookY || 0, t, o.blink);
  if (o.sweat) {
    ctx.save(); ctx.translate(112, -150 + Math.sin(t * 6) * 6);
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.quadraticCurveTo(18, 0, 0, 12); ctx.quadraticCurveTo(-18, 0, 0, -26); fs('#7fd4ff', 5);
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}
function face(expr, lx, ly, t, blink) {
  const eyeY = -100;
  const big = expr === 'surprised' || expr === 'scared';
  const happy = expr === 'happy';
  // cheeks
  ctx.fillStyle = 'rgba(255,110,110,0.45)';
  ellipse(-66, -48, 18, 11); ctx.fill(); ellipse(66, -48, 18, 11); ctx.fill();
  if (blink || happy) {
    ctx.strokeStyle = OUT; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath();
    if (happy) { ctx.arc(-42, eyeY + 6, 20, Math.PI * 1.1, Math.PI * 1.9); ctx.moveTo(62, eyeY - 2); ctx.arc(42, eyeY + 6, 20, Math.PI * 1.1, Math.PI * 1.9); }
    else { ctx.moveTo(-62, eyeY); ctx.lineTo(-22, eyeY); ctx.moveTo(22, eyeY); ctx.lineTo(62, eyeY); }
    ctx.stroke();
  } else {
    const ry = big ? 40 : 32, rx = big ? 32 : 27;
    const jit = expr === 'scared' ? (hash(Math.floor(t * 30)) - 0.5) * 6 : 0;
    for (const s of [-1, 1]) {
      ellipse(s * 42, eyeY, rx, ry); fs('#fff', 6);
      circle(s * 42 + lx * 12 + jit, eyeY + ly * 10, big ? 11 : 15); ctx.fillStyle = OUT; ctx.fill();
      circle(s * 42 + lx * 12 + jit + 5, eyeY + ly * 10 - 5, 4); ctx.fillStyle = '#fff'; ctx.fill();
    }
  }
  // brows
  ctx.strokeStyle = '#5a3418'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath();
  if (expr === 'determined') { ctx.moveTo(-66, -150); ctx.lineTo(-22, -136); ctx.moveTo(66, -150); ctx.lineTo(22, -136); }
  else if (expr === 'worried' || expr === 'scared') { ctx.moveTo(-64, -146); ctx.lineTo(-24, -160); ctx.moveTo(64, -146); ctx.lineTo(24, -160); }
  else if (expr === 'surprised') { ctx.moveTo(-64, -162); ctx.lineTo(-24, -166); ctx.moveTo(64, -162); ctx.lineTo(24, -166); }
  else { ctx.moveTo(-62, -146); ctx.lineTo(-24, -148); ctx.moveTo(62, -146); ctx.lineTo(24, -148); }
  ctx.stroke();
  // mouth
  ctx.lineWidth = 7; ctx.strokeStyle = OUT;
  if (expr === 'surprised') { ellipse(0, -38, 18, 24); fs('#7a1e2c', 6); }
  else if (expr === 'scared') {
    rr(-34, -52, 68, 30, 10); fs('#7a1e2c', 6);
    ctx.fillStyle = '#fff'; ctx.fillRect(-28, -49, 56, 8);
  }
  else if (happy) { ctx.beginPath(); ctx.moveTo(-40, -50); ctx.quadraticCurveTo(0, 0, 40, -50); ctx.closePath(); fs('#7a1e2c', 6); }
  else if (expr === 'worried') { ctx.beginPath(); ctx.moveTo(-26, -32); ctx.quadraticCurveTo(0, -52, 26, -32); ctx.stroke(); }
  else if (expr === 'determined') { ctx.beginPath(); ctx.moveTo(-30, -40); ctx.quadraticCurveTo(0, -30, 34, -46); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(-26, -42); ctx.quadraticCurveTo(0, -28, 26, -42); ctx.stroke(); }
}
// zombie: front-facing, facing right towards the door; armHit 0..1 swings right arm
function drawZombie(x, y, sc, t, hit, filter) {
  ctx.save(); if (filter) ctx.filter = filter; ctx.translate(x, y); ctx.scale(sc, sc);
  const lw = 7;
  ellipse(0, 4, 120, 18); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fill();
  rr(-58, -175, 54, 160, 10); fs('#5b4632', lw);
  rr(4, -175, 54, 160, 10); fs('#5b4632', lw);
  rr(-66, -28, 62, 28, 8); fs('#3b3b45', lw);
  rr(2, -28, 62, 28, 8); fs('#3b3b45', lw);
  const lean = hit * 18;
  ctx.translate(lean, Math.sin(t * 3) * 4);
  const arm = (side, ang) => {
    ctx.save(); ctx.translate(side * 82, -372); ctx.rotate(ang);
    rr(-25, -10, 50, 190, 14); fs('#6fbf4a', lw);
    rr(-25, -10, 50, 70, 10); fs('#7a5aa8', lw);
    ctx.fillStyle = '#4f9a35'; ctx.fillRect(-12, 100, 20, 22);
    ctx.restore();
  };
  arm(-1, -2.2 + Math.sin(t * 4) * 0.08);
  // torn shirt
  ctx.beginPath();
  ctx.moveTo(-88, -395); ctx.lineTo(88, -395); ctx.lineTo(88, -175); ctx.lineTo(60, -190); ctx.lineTo(36, -170); ctx.lineTo(8, -192);
  ctx.lineTo(-20, -168); ctx.lineTo(-48, -190); ctx.lineTo(-88, -172); ctx.closePath();
  fs('#7a5aa8', lw);
  ctx.fillStyle = '#6fbf4a'; ctx.beginPath(); ctx.moveTo(-40, -300); ctx.lineTo(-10, -280); ctx.lineTo(-34, -250); ctx.closePath(); ctx.fill();
  arm(1, -1.75 + hit * 0.55);
  // head
  ctx.save(); ctx.translate(10, -400); ctx.rotate(0.12 + hit * 0.1);
  rr(-100, -200, 200, 200, 16); fs('#6fbf4a', lw);
  ctx.fillStyle = '#4f9a35'; ctx.fillRect(-70, -180, 40, 30); ctx.fillRect(40, -60, 34, 28); ctx.fillRect(-20, -200, 50, 22);
  // glowing eyes
  ctx.save();
  ctx.shadowColor = '#ff2020'; ctx.shadowBlur = 40;
  ctx.fillStyle = '#ff3030';
  ctx.fillRect(-66, -120, 44, 30); ctx.fillRect(22, -120, 44, 30);
  ctx.fillStyle = '#ffd0d0'; ctx.fillRect(-52, -114, 14, 12); ctx.fillRect(36, -114, 14, 12);
  ctx.restore();
  ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.strokeRect(-66, -120, 44, 30); ctx.strokeRect(22, -120, 44, 30);
  // mouth
  ctx.beginPath(); ctx.moveTo(-44, -46); ctx.lineTo(-24, -62); ctx.lineTo(-4, -44); ctx.lineTo(16, -62); ctx.lineTo(36, -44); ctx.lineTo(44, -30); ctx.lineTo(-44, -30); ctx.closePath();
  fs('#2a0f14', 6);
  ctx.restore();
  ctx.restore();
}

// ---------- text ----------
function outlinedText(text, x, y, size, fill, opts = {}) {
  ctx.save();
  ctx.font = `${opts.weight || 900} ${size}px ${opts.font || 'Rubik'}`;
  ctx.textAlign = opts.align || 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  const sw = opts.stroke ?? size * 0.22;
  if (opts.shadow !== false) { ctx.fillStyle = OUT; ctx.strokeStyle = OUT; ctx.lineWidth = sw; ctx.strokeText(text, x + size * 0.06, y + size * 0.09); }
  ctx.strokeStyle = OUT; ctx.lineWidth = sw; ctx.strokeText(text, x, y);
  ctx.fillStyle = fill; ctx.fillText(text, x, y);
  if (opts.shine) {
    ctx.save(); ctx.globalCompositeOperation = 'source-atop';
    ctx.restore();
  }
  ctx.restore();
}
function popWord(t, t0, dur, text, x, y, size, fill, rot = 0) {
  const k = popScale(t, t0, dur);
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot + Math.sin((t - t0) * 30) * 0.02); ctx.scale(k, k);
  outlinedText(text, 0, 0, size, fill);
  ctx.restore();
}
function starBurst(x, y, r, t, n, c1, c2) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.4);
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i % 2 ? c1 : c2;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, (i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// ---------- particles ----------
function burst(t, t0, x, y, n, colors, seed, power = 1, size = 22, life = 0.7) {
  const a = t - t0; if (a < 0 || a > life) return;
  for (let i = 0; i < n; i++) {
    const vx = (hash(seed, i, 1) - 0.5) * 900 * power;
    const vy = -(250 + hash(seed, i, 2) * 650) * power;
    const px = x + vx * a, py = y + vy * a + 0.5 * 2600 * a * a;
    const s = size * (0.6 + hash(seed, i, 3) * 0.8) * (1 - a / life);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(px - s / 2, py - s / 2, s, s);
    ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.strokeRect(px - s / 2, py - s / 2, s, s);
  }
}
function dust(t, t0, x, y, n, seed) {
  const a = t - t0; if (a < 0 || a > 0.6) return;
  for (let i = 0; i < n; i++) {
    const ang = Math.PI + (i / (n - 1)) * Math.PI;
    const d = 60 + easeOut(a / 0.6) * (140 + hash(seed, i) * 80);
    circle(x + Math.cos(ang) * d * 1.6, y + Math.sin(ang) * d * 0.4, (34 + hash(i, seed) * 20) * (1 - a / 0.6));
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
  }
}

// ---------- timeline ----------
const SUBS = [
  [0.30, 1.30, 'Я открыл глаза...', []],
  [1.30, 2.55, 'и я в Майнкрафте!', ['Майнкрафте!']],
  [2.80, 4.08, 'До ночи десять минут.', ['десять', 'минут.']],
  [4.08, 5.30, 'Ни дома, ни еды.', ['дома,', 'еды.']],
  [5.50, 7.30, 'Бью дерево. Прямо кулаком.', ['кулаком.']],
  [7.70, 8.72, 'Верстак, кирка.', ['Верстак,', 'кирка.']],
  [8.72, 10.05, 'Я почти профи!', ['профи!']],
  [10.30, 11.62, 'Строить дом долго.', []],
  [11.62, 13.30, 'Вкапываюсь прямо в гору!', ['в', 'гору!']],
  [14.10, 15.36, 'Из булыжника — печка.', ['печка.']],
  [15.36, 16.40, 'Огонь есть!', ['Огонь']],
  [16.60, 17.55, 'Факел, дверь...', ['Факел,', 'дверь...']],
  [17.55, 19.00, 'а солнце уже садится.', ['садится.']],
  [19.50, 21.80, 'И тут кто-то начинает ломиться в дверь!', ['ломиться']],
  [24.30, 25.41, 'Что мне делать?', []],
  [25.41, 26.75, 'Сидеть тихо до утра?', ['Сидеть', 'тихо']],
  [26.75, 28.10, 'Или выйти и убить зомби?', ['убить', 'зомби?']],
  [28.15, 30.00, 'Пиши в комментах: один или два!', ['один', 'два!']],
];
const SC = { A: 0, B: 5.3, C: 7.6, D: 10.2, E: 14.0, F: 16.4, G: 19.4, H: 24.2 };
const TREE_HITS = [5.65, 5.95, 6.25, 6.55, 6.85];
const TREE_BREAK = 7.05;
// digging: 5 columns x 3 rows inside the mountain
const DIG = [];
(function () {
  let t = 10.45;
  for (let c = 0; c < 5; c++) for (const r of [1, 0, 2]) { DIG.push({ c, r, t0: t, t1: t + 0.22 }); t += 0.22; }
})();
const COAL_CELL = { c: 2, r: 2 };
const BANGS = [20.55, 21.15, 21.75, 22.25, 22.75, 23.15, 23.55, 23.9, 24.6, 25.4, 26.2, 27.0, 27.8, 28.6, 29.4];
const FLASHES = [SC.B, SC.C, SC.D, SC.E, SC.G, SC.H];

function invAt(t) {
  const inv = { log: 0, pickaxe: 0, cobble: 0, coal: 0, torch: 0 };
  if (t >= TREE_BREAK + 0.45 && t < 7.8) inv.log = 1;
  if (t >= 9.3) inv.pickaxe = 1;
  for (const d of DIG) if (t >= d.t1 + 0.3) { if (d.c === COAL_CELL.c && d.r === COAL_CELL.r) inv.coal++; else inv.cobble++; }
  if (t >= 14.15) inv.cobble -= 8;
  if (t >= 16.7) { inv.coal -= 1; }
  return inv;
}

// ---------- sound cues (read by audio.py) ----------
const SFX = [];
(function () {
  const add = (t, type, v = 1) => SFX.push({ t: +t.toFixed(3), type, v });
  add(0.0, 'whoosh'); add(0.55, 'land');
  add(1.6, 'sting');
  add(3.0, 'clock'); add(4.1, 'boing'); add(4.5, 'boing');
  TREE_HITS.forEach(h => add(h, 'punch'));
  add(TREE_BREAK, 'break_wood'); add(TREE_BREAK + 0.45, 'pop');
  add(7.75, 'pop'); add(7.75, 'sparkle'); add(8.3, 'pop'); add(8.3, 'sparkle'); add(8.9, 'tada');
  DIG.forEach((d, i) => { add(d.t0 + 0.07, 'pick', 0.9); add(d.t1, 'break_stone', 0.8); });
  add(DIG[3 * COAL_CELL.c + 2].t1, 'sparkle');
  add(14.15, 'whoosh_small'); add(14.75, 'place'); add(14.75, 'pop'); add(15.35, 'ignite');
  add(16.7, 'place'); add(16.7, 'ignite_small'); add(17.25, 'door');
  add(19.4, 'night');
  add(20.1, 'groan'); add(22.4, 'groan'); add(25.0, 'groan'); add(27.4, 'groan');
  BANGS.forEach((b, i) => add(b, 'bang', i < 8 ? 1 : 0.55));
  add(24.25, 'ding'); add(25.41, 'select'); add(26.75, 'select'); add(28.15, 'ding');
  FLASHES.forEach(f => add(f, 'swish'));
})();

// ---------- shared scenery ----------
function sky(top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
}
function sun(x, y, r, t, col = '#ffe14d', rays = '#fff3a0') {
  ctx.save();
  ctx.globalAlpha = 0.55; starBurst(x, y, r * 2.6, t, 16, 'rgba(255,255,255,0)', '#ffffff'); ctx.globalAlpha = 1;
  ctx.restore();
  rr(x - r, y - r, r * 2, r * 2, r * 0.25); fs(col, 7);
  rr(x - r * 0.6, y - r * 0.6, r * 1.2, r * 1.2, r * 0.15); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
}
function cloud(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  ctx.rect(-120, -30, 240, 60); ctx.rect(-70, -70, 120, 50); ctx.rect(-20, -90, 70, 30);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.fillStyle = 'rgba(160,200,255,0.35)'; ctx.fillRect(-120, 14, 240, 16);
  ctx.restore();
}
function clouds(t, alpha = 1) {
  ctx.globalAlpha = alpha;
  cloud(((200 + t * 30) % 1500) - 200, 330, 1.1);
  cloud(((900 + t * 18) % 1500) - 200, 560, 0.8);
  cloud(((500 + t * 24) % 1500) - 200, 820, 0.6);
  ctx.globalAlpha = 1;
}
function hills(y) {
  ctx.fillStyle = '#b7f08f';
  const hs = [3, 4, 2, 5, 3, 2, 4, 6, 4, 3];
  hs.forEach((h, i) => ctx.fillRect(i * 120 - 60, y - h * 60, 122, h * 60 + 10));
  ctx.fillStyle = '#86dc5c';
  const hs2 = [2, 1, 3, 2, 1, 2, 3, 2, 1, 2];
  hs2.forEach((h, i) => ctx.fillRect(i * 120, y - h * 50, 122, h * 50 + 10));
}
function ground(y, s, cols, v0 = 0, stoneFrom = 3) {
  for (let c = -1; c < cols + 1; c++) {
    for (let r = 0; r * s + y < H + s; r++) {
      const type = r === 0 ? 'grass' : r >= stoneFrom ? 'stone' : 'dirt';
      drawBlock(type, c * s, y + r * s, s, c * 3 + r + v0);
    }
  }
}
function flower(x, y, c, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2 + x) * 0.08);
  ctx.fillStyle = '#2f9a2e'; ctx.fillRect(-4, -40, 8, 40);
  ctx.fillStyle = c; ctx.fillRect(-14, -60, 28, 22);
  ctx.fillStyle = '#ffe14d'; ctx.fillRect(-5, -54, 10, 10);
  ctx.restore();
}

// ---------- scene A: spawn ----------
function sceneA(t) {
  sky('#36b8ff', '#c9f3ff');
  sun(860, 470, 80, t);
  clouds(t);
  hills(1380);
  const S = 135;
  ground(1380, S, 8);
  flower(120, 1380, '#ff4d6d', t); flower(960, 1380, '#ffd23f', t); flower(230, 1380, '#b46bff', t);
  // hero falls in
  const fallK = seg(t, 0, 0.55);
  let y = lerp(-250, 1380, easeIn(fallK));
  let sqx = 1, sqy = 1;
  const la = t - 0.55;
  if (fallK < 1) { sqy = 1.12; sqx = 0.9; }
  else if (la < 0.35) { const k = la / 0.35; sqy = 1 - 0.28 * Math.sin(k * Math.PI) ; sqx = 1 + 0.2 * Math.sin(k * Math.PI); }
  dust(t, 0.55, 540, 1380, 7, 3);
  let expr = 'neutral', blink = false, lookX = 0;
  if (t < 1.25) blink = true;
  else if (t < 2.75) { expr = 'surprised'; lookX = Math.sin((t - 1.25) * 5); }
  else { expr = 'worried'; lookX = Math.sin(t * 2) * 0.5; }
  const armUp = t > 1.5 && t < 2.7 ? -2.6 : 0.15;
  drawHero(540, y, 1.0, { t, expr, blink, lookX, sqx, sqy, armL: armUp, armR: armUp, sweat: t > 4.5 });
  // "?!" pop
  popWord(t, 1.55, 1.15, 'МАЙНКРАФТ?!', 540, 650, 112, '#5fe43c', -0.06);
  // alarm clock
  const ck = popScale(t, 2.95, 1.05);
  if (ck > 0) {
    ctx.save(); ctx.translate(540 + Math.sin(t * 60) * 6, 590); ctx.scale(ck, ck); ctx.rotate(Math.sin(t * 40) * 0.08);
    circle(-80, -110, 36); fs('#ff3b3b', 7); circle(80, -110, 36); fs('#ff3b3b', 7);
    circle(0, 0, 150); fs('#ff3b3b', 8); circle(0, 0, 118); fs('#fff8e6', 7);
    ctx.font = '900 68px Rubik'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = OUT; ctx.fillText('10:00', 0, 6);
    ctx.restore();
    popWord(t, 3.05, 0.95, 'ДО НОЧИ', 540, 360, 96, '#ffe14d', 0.04);
  }
  // no house / no food
  const hk = popScale(t, 4.1, 1.2), fk = popScale(t, 4.5, 0.8);
  if (hk > 0) { ctx.save(); ctx.translate(290, 700); ctx.scale(hk, hk); circle(0, 0, 120); fs('#fff', 7); drawHouse(0, 0, 150); drawCross(70, 70, 70, 1); ctx.restore(); }
  if (fk > 0) { ctx.save(); ctx.translate(790, 700); ctx.scale(fk, fk); circle(0, 0, 120); fs('#fff', 7); drawMeat(0, 0, 150); drawCross(70, 70, 70, 1); ctx.restore(); }
}

// ---------- scene B: punch tree ----------
function sceneB(t) {
  sky('#36b8ff', '#c9f3ff');
  sun(900, 420, 80, t);
  clouds(t);
  hills(1380);
  const S = 135;
  ground(1380, S, 8, 2);
  flower(80, 1380, '#ff4d6d', t);
  // tree
  let shakeX = 0;
  for (const h of TREE_HITS) { const a = t - h; if (a >= 0 && a < 0.25) shakeX = Math.sin(a * 70) * 14 * (1 - a / 0.25); }
  const tx = 700 + shakeX;
  const broke = t >= TREE_BREAK;
  const floatY = broke ? -Math.sin(Math.min(1, (t - TREE_BREAK) * 2)) * 0 : 0;
  for (let r = 0; r < 4; r++) {
    if (r === 0 && broke) continue;
    drawBlock('log', tx, 1380 - S * (r + 1) + floatY, S, r);
  }
  const lv = [[-2, 4], [-1, 4], [0, 4], [1, 4], [2, 4], [-2, 5], [-1, 5], [0, 5], [1, 5], [2, 5], [-1, 6], [0, 6], [1, 6], [0, 7]];
  lv.forEach(([dx, r], i) => { if (!(dx === 0 && r === 4)) drawBlock('leaves', tx + dx * S, 1380 - S * (r + 1), S, i); });
  drawBlock('log', tx, 1380 - S * 5, S, 3);
  // cracks on bottom log
  const hitsDone = TREE_HITS.filter(h => t >= h).length;
  if (!broke) drawCracks(tx, 1380 - S, S, hitsDone + 1);
  // chips
  TREE_HITS.forEach((h, i) => burst(t, h, tx + 20, 1380 - S * 0.6, 6, ['#8f5c2c', '#c1854f'], 10 + i, 0.6, 18, 0.5));
  burst(t, TREE_BREAK, tx + S / 2, 1380 - S / 2, 14, ['#8f5c2c', '#6f4320', '#c1854f'], 99, 1.1, 28, 0.8);
  // dropped log flies to top badge
  if (broke && t < TREE_BREAK + 0.5) {
    const k = (t - TREE_BREAK) / 0.5;
    const bx = lerp(tx + S / 2, 700, easeIn(k)), by = lerp(1380 - S / 2, 150, easeIn(k)) - Math.sin(k * Math.PI) * 300;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(k * 6); drawBlock('log', -36, -36, 72, 1); ctx.restore();
  }
  // floating tree joke
  popWord(t, 7.15, 0.45, '+1', 820, 980, 110, '#5fe43c', 0.1);
  // hero punching
  let armR = 0.15, lean = 0;
  for (const h of TREE_HITS) { const a = t - h + 0.08; if (a >= 0 && a < 0.22) { const k = Math.sin(clamp(a / 0.22) * Math.PI); armR = lerp(-0.6, -1.62, k); lean = k; } }
  if (t < TREE_HITS[0] - 0.08) armR = -0.6;
  drawHero(400 + lean * 18, 1380, 0.95, { t, expr: t < TREE_BREAK ? 'determined' : 'happy', lookX: 1, armR, armL: 0.3, headTilt: lean * 0.05 });
  const words = ['ТУК!', 'ТУК!', 'ТУК!', 'ТУК!', 'ТУК!'];
  TREE_HITS.forEach((h, i) => popWord(t, h, 0.28, words[i], 760 + (i % 2 ? 90 : -40), 1020 - (i % 3) * 70, 92, '#ffe14d', i % 2 ? 0.15 : -0.12));
  popWord(t, 6.3, 0.75, 'КУЛАКОМ!', 540, 640, 104, '#ff8a1f', -0.05);
}

// ---------- scene C: crafting ----------
function sceneC(t) {
  const lt = t - SC.C;
  ctx.fillStyle = '#ffcf3f'; ctx.fillRect(0, 0, W, H);
  starBurst(540, 760, 1600, t, 22, '#ffcf3f', '#ffb627');
  const g = ctx.createRadialGradient(540, 760, 50, 540, 760, 700);
  g.addColorStop(0, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // floating island
  const S = 135;
  for (let c = 1; c < 7; c++) drawBlock('grass', c * S, 1400, S, c);
  for (let c = 2; c < 6; c++) drawBlock('dirt', c * S, 1400 + S, S, c + 5);
  for (let c = 3; c < 5; c++) drawBlock('stone', c * S, 1400 + 2 * S, S, c + 7);
  // crafting table lands on island
  const tableK = seg(t, 7.75, 8.05);
  if (t >= 7.75) {
    const y = lerp(380, 1400 - 170, easeIn(tableK));
    const sq = t > 8.05 && t < 8.25 ? 1 - 0.15 * Math.sin((t - 8.05) / 0.2 * Math.PI) : 1;
    ctx.save(); ctx.translate(800 + 85, y + 170); ctx.scale(1 / sq, sq); drawTable(-85, -170, 170); ctx.restore();
    if (t > 8.05) dust(t, 8.05, 885, 1400, 5, 8);
  }
  popWord(t, 7.75, 0.58, 'ВЕРСТАК!', 540, 420, 112, '#ff8a1f', -0.05);
  // pickaxe big spin then into hand
  const pk = popScale(t, 8.3, 1.0);
  if (pk > 0) {
    ctx.save(); ctx.translate(540, 760); ctx.scale(pk * 1.4, pk * 1.4); ctx.rotate(Math.sin((t - 8.3) * 6) * 0.25);
    starBurst(0, 0, 230, t * 3, 12, 'rgba(255,255,255,0.0)', 'rgba(255,255,255,0.8)');
    drawPickaxe(-40, 120, 300, 0.75);
    ctx.restore();
    popWord(t, 8.35, 0.95, 'КИРКА!', 540, 420, 120, '#5fe43c', 0.05);
  }
  const holding = t >= 9.3;
  popWord(t, 9.3, 0.8, 'ПОЧТИ ПРО!', 540, 520, 104, '#ff4d9a', -0.06);
  // sparkles
  for (let i = 0; i < 10; i++) {
    const a = ((t * 1.3 + i * 0.37) % 1);
    const x = 540 + Math.cos(i * 2.4) * (250 + 120 * a), y = 900 + Math.sin(i * 2.4) * (300 + 60 * a);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a * 3); ctx.globalAlpha = 1 - a;
    ctx.fillStyle = '#fff'; ctx.fillRect(-14, -4, 28, 8); ctx.fillRect(-4, -14, 8, 28); ctx.restore();
  }
  const jump = holding ? Math.abs(Math.sin((t - 9.3) * 7)) * 30 : 0;
  drawHero(400, 1400 - jump, 0.95, { t, expr: 'happy', armR: holding ? -2.8 : 0.2, armL: holding ? 0.4 : -0.3, itemR: holding ? 'pickaxe' : null });
}

// ---------- scene D: dig into the mountain ----------
const DS = 130, DGY = 1400, DX0 = 390;
function mountainCellType(c, r, h) {
  if (c === COAL_CELL.c && r === COAL_CELL.r) return 'coal';
  if (r === h - 1) return 'grass';
  if (r >= h - 3) return 'dirt';
  return 'stone';
}
function sceneD(t) {
  const lt = t - SC.D;
  sky('#3fb0ff', '#ffe7b0');
  sun(220, 520, 72, t);
  clouds(t, 0.9);
  // outside ground
  for (let c = -1; c < 3; c++) for (let r = 0; DGY + r * DS < H + DS; r++) drawBlock(r === 0 ? 'grass' : r > 2 ? 'stone' : 'dirt', c * DS, DGY + r * DS, DS, c + r);
  flower(70, DGY, '#ff4d6d', t); flower(200, DGY, '#ffd23f', t);
  // mountain columns
  const heights = [7, 8, 9, 9, 10, 11];
  for (let c = 0; c < 6; c++) {
    const h = heights[c];
    const x = DX0 + c * DS;
    for (let r = -4; r < h; r++) {
      const y = DGY - (r + 1) * DS;
      const cell = DIG.find(d => d.c === c && d.r === r);
      if (cell && t >= cell.t1) { drawBlock('darkstone', x, y, DS, c + r); continue; }
      const type = r < 0 ? 'stone' : mountainCellType(c, r, h);
      drawBlock(type, x, y, DS, c * 5 + r);
      if (cell && t >= cell.t0) drawCracks(x, y, DS, 1 + Math.floor(seg(t, cell.t0, cell.t1) * 5));
    }
  }
  // cave shading
  ctx.fillStyle = 'rgba(20,10,40,0.18)';
  DIG.forEach(d => { if (t >= d.t1) ctx.fillRect(DX0 + d.c * DS, DGY - (d.r + 1) * DS, DS, DS); });
  // particles
  DIG.forEach((d, i) => {
    const coal = d.c === COAL_CELL.c && d.r === COAL_CELL.r;
    burst(t, d.t1, DX0 + d.c * DS + DS / 2, DGY - (d.r + 0.5) * DS, 9, coal ? ['#25252d', '#9ba4ae'] : ['#9ba4ae', '#7f8893', '#c2c9d0'], 200 + i, 0.6, 20, 0.55);
  });
  // hero walks deeper as columns open
  let col = -1;
  for (let c = 0; c < 5; c++) if (t >= DIG[c * 3 + 2].t1) col = c;
  const prevX = DX0 + col * DS + DS / 2 - 30;
  const lastDone = col >= 0 ? DIG[col * 3 + 2].t1 : 0;
  const hx = col < 0 ? DX0 - 80 : lerp(DX0 + (col - 1) * DS + DS / 2 - 30, prevX, smooth((t - lastDone) / 0.15));
  // swing
  let armR = -2.6;
  const cur = DIG.find(d => t >= d.t0 && t < d.t1);
  if (cur) { const k = (t - cur.t0) / (cur.t1 - cur.t0); armR = lerp(-2.9, -1.3, Math.sin(clamp(k * 1.4) * Math.PI)); }
  const curRow = cur ? cur.r : 1;
  drawHero(Math.max(hx, DX0 - 100), DGY, 0.55, { t, expr: 'determined', lookX: 1, lookY: curRow === 2 ? -1 : curRow === 0 ? 1 : 0, armR, armL: 0.25, itemR: 'pickaxe', bob: Math.abs(Math.sin(t * 14)) * -6 });
  // pops
  DIG.forEach((d, i) => {
    if (i % 2 === 0) popWord(t, d.t1, 0.3, i % 4 === 0 ? 'ДЫН!' : 'ТЮК!', DX0 + d.c * DS + DS / 2 + 40, DGY - (d.r + 1) * DS - 40, 64, '#ffffff', (i % 3 - 1) * 0.15);
  });
  const coalCell = DIG.find(d => d.c === COAL_CELL.c && d.r === COAL_CELL.r);
  popWord(t, coalCell.t1, 0.9, '+УГОЛЬ!', 700, 620, 96, '#ffe14d', -0.06);
  popWord(t, 11.35, 1.25, 'ЗЕМЛЯНКА', 540, 470, 112, '#ff8a1f', 0.04);
}

// ---------- scenes E/F/G: inside the dugout (cross-section) ----------
const IS = 170, IY = 1420, DOORX = 340;
function interior(t, o) {
  // o.day 0..1 (1 day,0 night), o.sunset 0..1, o.door 0..1, o.torch, o.fire, o.zombie, o.bang
  // sky outside (left part + over mountain)
  const day = o.day, ss = o.sunset;
  const top = mixCol(mixCol('#0b1033', '#ff6a3d', ss * day + ss * (1 - day) * 0.2), '#36b8ff', day * (1 - ss));
  const bot = mixCol(mixCol('#1c2350', '#ffd27a', ss), '#c9f3ff', day * (1 - ss));
  sky(top, bot);
  if (day < 0.6) {
    // stars
    for (let i = 0; i < 40; i++) {
      const tw = 0.5 + 0.5 * Math.sin(t * 3 + i);
      ctx.fillStyle = `rgba(255,255,255,${(0.6 - day) * tw})`;
      ctx.fillRect(hash(i, 1) * W, hash(i, 2) * 900, 6, 6);
    }
    ctx.globalAlpha = clamp(1 - day * 2);
    rr(110, 380, 120, 120, 16); fs('#f4f1d0', 7); ctx.fillStyle = '#d9d4ae'; ctx.fillRect(140, 410, 30, 30); ctx.fillRect(185, 455, 22, 22);
    ctx.globalAlpha = 1;
  }
  if (day > 0) {
    const sy = lerp(520, 1350, ss);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, IY); ctx.clip();
    sun(170, sy, 70, t, mixCol('#ffe14d', '#ff7a1a', ss), mixCol('#fff3a0', '#ffb36b', ss));
    ctx.restore();
  }
  if (day > 0.5 && ss < 0.5) clouds(t, 1 - ss * 2);
  // outside ground
  for (let c = -1; c < 2; c++) for (let r = 0; IY + r * IS < H + IS; r++) drawBlock(r === 0 ? 'grass' : r > 1 ? 'stone' : 'dirt', c * IS, IY + r * IS, IS, c * 3 + r);
  // mountain: columns from DOORX
  const tops = [4, 5, 6, 7, 7];
  for (let c = 0; c < 5; c++) {
    const x = DOORX + c * IS;
    for (let r = -3; r < tops[c]; r++) {
      const y = IY - (r + 1) * IS;
      const isRoom = c >= 1 && r >= 0 && r <= 2;
      const isDoor = c === 0 && (r === 0 || r === 1);
      if (isRoom) { drawBlock('darkstone', x, y, IS, c + r * 3); continue; }
      if (isDoor) continue;
      drawBlock(r === tops[c] - 1 ? 'grass' : r >= tops[c] - 2 ? 'dirt' : 'stone', x, y, IS, c * 7 + r);
    }
  }
  // room props
  drawTable(DOORX + IS * 2.15, IY - IS * 0.75, IS * 0.75);
  if (o.furnace > 0) {
    const k = o.furnace;
    ctx.save(); ctx.translate(DOORX + IS * 4 - IS / 2 + 10, IY); ctx.scale(k, k);
    drawFurnace(-IS / 2 - 10, -IS - 20, IS + 20, o.fire, t);
    ctx.restore();
  }
  if (o.torch > 0) {
    ctx.save(); ctx.translate(DOORX + IS * 3.0, IY - IS * 2.1); ctx.scale(o.torch, o.torch);
    drawTorch(0, 0, 120, t, 1);
    ctx.restore();
  }
  // door
  if (o.door > 0) {
    const dx = DOORX + IS * 0.12 + (o.bang || 0) * 14;
    const dyOff = lerp(-IS * 2.2, 0, easeOut(o.door));
    ctx.save();
    ctx.beginPath(); ctx.rect(DOORX - 20, IY - IS * 2, IS + 40, IS * 2); ctx.clip();
    ctx.translate(dx + IS * 0.38, IY + dyOff);
    ctx.rotate((o.bang || 0) * 0.03);
    rr(-IS * 0.38, -IS * 2, IS * 0.76, IS * 2, 8); fs('#c98d45', 7);
    ctx.fillStyle = '#a8763a';
    for (let i = 1; i < 6; i++) ctx.fillRect(-IS * 0.38, -IS * 2 + i * IS * 0.33, IS * 0.76, 5);
    // window
    rr(-IS * 0.26, -IS * 1.8, IS * 0.52, IS * 0.42, 6); fs(o.day > 0.5 ? '#9fe0ff' : '#1a2048', 6);
    ctx.fillStyle = OUT; ctx.fillRect(-3, -IS * 1.8, 6, IS * 0.42);
    circle(IS * 0.2, -IS * 0.95, 10); fs('#5b3a1c', 4);
    drawCracks(-IS * 0.38, -IS * 1.4, IS * 0.76, o.cracks || 0);
    drawCracks(-IS * 0.38, -IS * 0.7, IS * 0.76, Math.max(0, (o.cracks || 0) - 2));
    ctx.restore();
  }
  // zombie outside
  if (o.zombie > 0) drawZombie(lerp(-200, 150, easeOut(o.zombie)), IY, 0.78, t, o.bang || 0);
  // lighting: darkness inside the room + glows
  const dark = o.dark;
  if (dark > 0) {
    ctx.fillStyle = `rgba(10,14,50,${dark})`;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (o.zombie > 0) { const zx = lerp(-200, 150, easeOut(o.zombie)) + (o.bang || 0) * 14; glow(zx + 10, IY - 0.78 * 500, 200, 'rgba(255,40,40,0.45)'); glow(DOORX - 40, IY - 260, 300, 'rgba(90,255,120,0.12)'); }
  if (o.fire > 0) glow(DOORX + IS * 3.5, IY - IS * 0.4, 520, `rgba(255,120,30,${0.42 * o.fire * (0.9 + 0.1 * Math.sin(t * 17))})`);
  if (o.torch > 0) glow(DOORX + IS * 3.0, IY - IS * 2.5, 560, `rgba(255,190,80,${0.4 * o.torch * (0.92 + 0.08 * Math.sin(t * 23))})`);
  ctx.restore();
}
function glow(x, y, r, col) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function mixCol(a, b, k) {
  k = clamp(k);
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (p, s) => (p >> s) & 255;
  const m = s => Math.round(lerp(ch(pa, s), ch(pb, s), k));
  return `rgb(${m(16)},${m(8)},${m(0)})`;
}
function bangAmount(t) {
  let b = 0;
  for (const h of BANGS) { const a = t - h; if (a >= 0 && a < 0.3) b = Math.max(b, Math.exp(-a * 14) * Math.cos(a * 50)); }
  return b;
}
function sceneE(t) {
  const fk = seg(t, 14.75, 14.95);
  interior(t, { day: 1, sunset: 0.05, door: 0, torch: 0, furnace: t >= 14.75 ? backOut(fk) : 0, fire: smooth(seg(t, 15.35, 15.6)), zombie: 0, dark: 0.12 });
  // cobble flying in from the badge
  for (let i = 0; i < 8; i++) {
    const k = seg(t, 14.15 + i * 0.05, 14.65 + i * 0.03);
    if (k <= 0 || k >= 1) continue;
    const x = lerp(760, DOORX + IS * 3.5, easeIn(k)) + Math.sin(i * 1.7) * 160 * (1 - k);
    const y = lerp(150, IY - IS * 0.6, easeIn(k)) - Math.sin(k * Math.PI) * 120;
    ctx.save(); ctx.translate(x, y); ctx.rotate(k * 5 + i); drawBlock('cobble', -32, -32, 64, i); ctx.restore();
  }
  burst(t, 15.35, DOORX + IS * 3.5, IY - IS * 0.4, 14, ['#ffd23f', '#ff7a1a', '#fff'], 77, 0.8, 18, 0.8);
  const warm = t > 15.45;
  drawHero(DOORX + IS * 1.7, IY, 0.82, { t, expr: warm ? 'happy' : 'neutral', lookX: 1, armR: warm ? -1.3 + Math.sin(t * 6) * 0.1 : 0.2, armL: warm ? -0.9 : 0.2 });
  popWord(t, 14.75, 1.05, '+ПЕЧКА', 680, 640, 112, '#ffe14d', -0.05);
  popWord(t, 15.4, 1.0, 'ОГОНЬ!', 540, 820, 140, '#ff7a1a', 0.06);
}
function sceneF(t) {
  const ss = smooth(seg(t, 17.3, 19.35));
  const day = 1 - smooth(seg(t, 18.6, 19.4));
  interior(t, { day, sunset: ss, door: seg(t, 17.25, 17.5), torch: t >= 16.7 ? backOut(seg(t, 16.7, 16.9)) : 0, furnace: 1, fire: 1, zombie: 0, dark: lerp(0.12, 0.45, smooth(seg(t, 17.6, 19.4))) });
  dust(t, 17.5, DOORX + IS / 2, IY, 5, 12);
  burst(t, 16.7, DOORX + IS * 3.0, IY - IS * 2.3, 10, ['#ffe14d', '#ff8a1f'], 31, 0.5, 14, 0.6);
  const lookDoor = t > 17.1;
  drawHero(DOORX + IS * 2.1, IY, 0.82, { t, expr: t > 18 ? 'worried' : 'neutral', lookX: lookDoor ? -1 : 1, armR: t < 16.9 ? -2.4 : 0.15, armL: 0.15 });
  popWord(t, 16.7, 0.65, 'ФАКЕЛ', 760, 600, 104, '#ffe14d', 0.05);
  popWord(t, 17.3, 0.75, 'ХЛОП!', 420, 860, 104, '#ffffff', -0.08);
  popWord(t, 18.1, 1.15, 'ЗАКАТ...', 540, 640, 112, '#ff8a5c', 0.03);
}
function sceneG(t) {
  const b = bangAmount(t);
  const nb = BANGS.filter(h => t >= h).length;
  interior(t, { day: 0, sunset: 0, door: 1, torch: 1, furnace: 1, fire: 1, zombie: seg(t, 19.9, 20.5), bang: Math.abs(b), cracks: Math.min(6, Math.floor(nb / 1.4)), dark: 0.5 });
  // dust from ceiling on bangs
  BANGS.forEach((h, i) => burst(t, h, DOORX + IS * 1.5 + (i % 3) * 140, IY - IS * 3, 6, ['#9ba4ae', '#c2c9d0'], 400 + i, 0.25, 14, 0.6));
  const scared = t > 20.5;
  drawHero(DOORX + IS * 2.55, IY, 0.82, { t, expr: scared ? 'scared' : 'neutral', lookX: -1, shake: scared ? 10 : 0, armL: scared ? -2.5 : 0.15, armR: scared ? -2.5 : 0.15, sweat: scared });
  // red vignette pulse
  const v = clamp(Math.abs(b) * 1.2);
  if (v > 0.02) {
    const g = ctx.createRadialGradient(540, 960, 400, 540, 960, 1200);
    g.addColorStop(0, 'rgba(255,0,0,0)'); g.addColorStop(1, `rgba(255,20,30,${0.55 * v})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  popWord(t, 20.0, 0.8, '...', 200, 760, 120, '#ff3b3b', 0);
  BANGS.slice(0, 8).forEach((h, i) => popWord(t, h, 0.4, i % 2 ? 'БАМ!' : 'БУМ!', 430 + (i % 2) * 140, 860 - (i % 3) * 90, 120 + i * 6, '#ff3b3b', (i % 2 ? 0.14 : -0.12)));
  popWord(t, 21.0, 1.3, 'КТО ТАМ?!', 760, 560, 96, '#ffffff', 0.05);
}

// ---------- scene H: poll ----------
function sceneH(t) {
  sceneG(t);
  const k = smooth(seg(t, SC.H, SC.H + 0.25));
  ctx.fillStyle = `rgba(8,6,24,${0.62 * k})`; ctx.fillRect(0, 0, W, H);
  const tk = backOut(seg(t, SC.H, SC.H + 0.3));
  ctx.save(); ctx.translate(540, 470); ctx.scale(tk, tk);
  outlinedText('ЧТО ДЕЛАТЬ?', 0, 0, 116, '#ffe14d');
  ctx.restore();
  const opt = (i, y, col, label1, label2, t0, active, icon) => {
    const kk = backOut(seg(t, t0, t0 + 0.3));
    if (kk <= 0) return;
    const pulse = active ? 1 + 0.05 * Math.sin(t * 12) : 1;
    ctx.save(); ctx.translate(540, y); ctx.scale(kk * pulse, kk * pulse); ctx.rotate(i === 1 ? -0.015 : 0.015);
    if (active) { ctx.save(); ctx.globalAlpha = 0.9; starBurst(0, 0, 480, t, 18, 'rgba(255,255,255,0)', 'rgba(255,255,255,0.18)'); ctx.restore(); }
    rr(-430, -130, 860, 260, 40); fs(col, 10);
    rr(-430, -130, 860, 70, [40, 40, 0, 0]); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
    rr(-400, -95, 190, 190, 30); fs('#ffffff', 8);
    outlinedText(String(i), -305, 4, 130, i === 1 ? '#2b7bff' : '#ff2d3d', { stroke: 18 });
    outlinedText(label1, 90, -42, 64, '#ffffff', { stroke: 16 });
    outlinedText(label2, 90, 44, 64, '#ffffff', { stroke: 16 });
    ctx.restore();
    if (icon === 'shh') {
      ctx.save(); ctx.translate(540 + 400 * kk, y - 120); ctx.rotate(0.2);
      outlinedText('Т-С-С', 0, 0, 48, '#bfe3ff', { stroke: 12 }); ctx.restore();
    } else {
      drawSword(540 + 390, y + 30, 150 * kk, 0.5);
    }
  };
  const a1 = t >= 25.41 && t < 26.75 || t >= 28.15 && Math.floor(t * 2.5) % 2 === 0;
  const a2 = t >= 26.75 && t < 28.1 || t >= 28.15 && Math.floor(t * 2.5) % 2 === 1;
  opt(1, 820, '#2b7bff', 'СИДЕТЬ ТИХО', 'ДО УТРА', 24.35, a1, 'shh');
  opt(2, 1140, '#ff2d3d', 'ВЫЙТИ И', 'УБИТЬ ЗОМБИ', 24.55, a2, 'sword');
  // footer
  const fk = backOut(seg(t, 28.15, 28.45));
  if (fk > 0) {
    ctx.save(); ctx.translate(540, 1400); ctx.scale(fk, fk);
    rr(-400, -60, 800, 120, 60); fs('#5fe43c', 9);
    outlinedText('ПИШИ 1 ИЛИ 2', 0, 4, 66, '#ffffff', { stroke: 16 });
    ctx.restore();
    const by = 1500 + Math.abs(Math.sin(t * 7)) * 30;
    ctx.beginPath(); ctx.moveTo(500, by); ctx.lineTo(580, by); ctx.lineTo(580, by + 40); ctx.lineTo(620, by + 40); ctx.lineTo(540, by + 100); ctx.lineTo(460, by + 40); ctx.lineTo(500, by + 40); ctx.closePath();
    fs('#ffe14d', 8);
  }
}

// ---------- HUD ----------
function badge(t) {
  const inv = invAt(t);
  const night = t >= SC.G;
  let label;
  if (t < 3.95) label = 'ДЕНЬ 1';
  else if (!night) {
    const rem = Math.max(0, 600 * (1 - (t - 3.95) / (SC.G - 3.95)));
    const m = Math.floor(rem / 60), s = Math.floor(rem % 60);
    label = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  } else label = 'НОЧЬ 1';
  const items = [];
  if (inv.log > 0) items.push(['log', inv.log]);
  if (inv.pickaxe > 0) items.push(['pickaxe', 0]);
  if (inv.cobble > 0) items.push(['cobble', inv.cobble]);
  if (inv.coal > 0) items.push(['coal', inv.coal]);
  ctx.save();
  ctx.font = '400 40px PS2P';
  const lw = ctx.measureText(label).width;
  ctx.font = '400 30px PS2P';
  let iw = 0; items.forEach(([n, c]) => { iw += 70 + (c ? ctx.measureText('x' + c).width + 10 : 0) + 16; });
  const w = 110 + lw + (items.length ? 30 + iw : 0) + 30;
  const x = 540 - w / 2, y = 150;
  const appear = backOut(seg(t, 0.15, 0.45));
  ctx.translate(540, y); ctx.scale(appear, appear); ctx.translate(-540, -y);
  const warn = !night && t > 15.5 ? (Math.floor(t * 4) % 2) : 0;
  const nightFlash = night && t < SC.G + 1 ? Math.floor(t * 8) % 2 : 0;
  rr(x, y - 52, w, 104, 52); fs('rgba(18,22,44,0.92)', 6, warn || nightFlash ? '#ff3b3b' : '#5fe43c');
  // icon
  if (night) { rr(x + 32, y - 28, 56, 56, 10); fs('#f4f1d0', 4); }
  else { rr(x + 32, y - 28, 56, 56, 10); fs('#ffe14d', 4); }
  ctx.font = '400 40px PS2P'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillStyle = night ? '#ff6b6b' : warn ? '#ff6b6b' : '#ffffff';
  ctx.fillText(label, x + 110, y + 4);
  let cx = x + 110 + lw + 30;
  if (items.length) { ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(cx - 16, y - 32, 4, 64); }
  items.forEach(([n, c]) => {
    drawItemIcon(n, cx + 30, y, 56, t);
    cx += 70;
    if (c) { ctx.font = '400 30px PS2P'; ctx.fillStyle = '#ffe14d'; ctx.textAlign = 'left'; ctx.fillText('x' + c, cx, y + 4); cx += ctx.measureText('x' + c).width + 10; }
    cx += 16;
  });
  ctx.restore();
}
function subtitle(t) {
  const s = SUBS.find(s => t >= s[0] && t < s[1]);
  if (!s) return;
  const [t0, t1, text, hl] = s;
  const k = backOut(seg(t, t0, t0 + 0.16));
  ctx.save();
  ctx.font = '800 58px Rubik';
  const words = text.split(' ');
  // wrap into lines (max 900px)
  const lines = []; let cur = [];
  words.forEach(w => { const test = [...cur, w].join(' '); if (ctx.measureText(test).width > 900 && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w); });
  lines.push(cur);
  const lh = 74, boxH = lines.length * lh + 40;
  const y0 = 1640 - boxH / 2;
  const maxW = Math.max(...lines.map(l => ctx.measureText(l.join(' ')).width));
  ctx.translate(540, 1640); ctx.scale(k, k); ctx.translate(-540, -1640);
  rr(540 - maxW / 2 - 34, y0, maxW + 68, boxH, 26); fs('rgba(18,16,34,0.82)', 0);
  // karaoke: words light up as they are spoken
  const totalChars = text.length;
  const spokenChars = seg(t, t0, t1 - 0.15) * totalChars;
  let charCount = 0;
  lines.forEach((l, li) => {
    const lineW = ctx.measureText(l.join(' ')).width;
    let x = 540 - lineW / 2;
    const y = y0 + 20 + lh / 2 + li * lh + 3;
    l.forEach(w => {
      const isHl = hl.includes(w);
      const spoken = charCount <= spokenChars;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 10; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
      ctx.strokeText(w, x, y);
      ctx.fillStyle = isHl ? '#ffe14d' : spoken ? '#ffffff' : 'rgba(255,255,255,0.55)';
      ctx.fillText(w, x, y);
      x += ctx.measureText(w + ' ').width;
      charCount += w.length + 1;
    });
  });
  ctx.restore();
}

// ---------- main ----------
function renderScene(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  // camera: punch-in at scene starts, slow push, shake on impacts
  let zoom = 1;
  for (const f of FLASHES) { const a = t - f; if (a >= 0 && a < 0.35) zoom = Math.max(zoom, 1 + 0.07 * (1 - easeOut(a / 0.35))); }
  zoom *= 1 + 0.03 * ((t * 0.5) % 1) * 0; // reserved
  let shx = 0, shy = 0;
  const shakeAt = (t0, amp, dur = 0.3) => { const a = t - t0; if (a >= 0 && a < dur) { const e = amp * (1 - a / dur); shx += (hash(Math.floor(t * 60), 1) - 0.5) * e; shy += (hash(Math.floor(t * 60), 2) - 0.5) * e; } };
  shakeAt(0.55, 40); shakeAt(TREE_BREAK, 20);
  TREE_HITS.forEach(h => shakeAt(h, 10, 0.15));
  DIG.forEach(d => shakeAt(d.t1, 8, 0.12));
  shakeAt(15.35, 18); shakeAt(17.3, 16); shakeAt(19.4, 24, 0.5);
  BANGS.forEach((b, i) => shakeAt(b, i < 8 ? 46 : 18, 0.35));
  ctx.translate(540 + shx, 960 + shy); ctx.scale(zoom, zoom); ctx.translate(-540, -960);

  if (t < SC.B) sceneA(t);
  else if (t < SC.C) sceneB(t);
  else if (t < SC.D) sceneC(t);
  else if (t < SC.E) sceneD(t);
  else if (t < SC.F) sceneE(t);
  else if (t < SC.G) sceneF(t);
  else if (t < SC.H) sceneG(t);
  else sceneH(t);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // flash on cuts
  for (const f of FLASHES) { const a = t - f; if (a >= 0 && a < 0.18) { ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - a / 0.18)})`; ctx.fillRect(0, 0, W, H); } }
  // night arrival: dark flash
  { const a = t - SC.G; if (a >= 0 && a < 0.4) { ctx.fillStyle = `rgba(0,0,0,${0.85 * (1 - a / 0.4)})`; ctx.fillRect(0, 0, W, H); } }
  badge(t);
  subtitle(t);
}
// final timeline -> scene timeline (piecewise linear, anchors from the voiceover timing)
function warpTime(T) {
  const A = (typeof WARP !== 'undefined') ? WARP : [[0, 0], [30, 30]];
  for (let i = 0; i < A.length - 1; i++) {
    const [n0, o0] = A[i], [n1, o1] = A[i + 1];
    if (T <= n1) return o0 + (o1 - o0) * clamp((T - n0) / (n1 - n0));
  }
  return T;
}
window.renderAt = T => renderScene(warpTime(T));
window.SFX = SFX;
