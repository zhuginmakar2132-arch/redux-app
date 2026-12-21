// День 3 scenes in the voxel world. Times are final-timeline seconds (see S3 and the event constants in day3.js).
import './day3_vox.js';
const V = window.VOX, TH = V.THREE;
const { hero, kubik, gena, zomb2, zomb3, skel, kid, smith, golem } = V;
const PI = Math.PI;
const _d = new TH.Vector3(), X1 = new TH.Vector3(1, 0, 0), _w = new TH.Vector3();
const rnd = (a, b = 0, c = 0) => hash(a | 0, b | 0, c | 0);

// ---------- helpers ----------
function arrowFly(i, A, B, p, arc = 0) {
  const g = V.ARROWS3[i]; g.visible = true; g.scale.setScalar(1);
  const x = lerp(A[0], B[0], p), y = lerp(A[1], B[1], p) + arc * 4 * p * (1 - p), z = lerp(A[2], B[2], p);
  _d.set(B[0] - A[0], (B[1] - A[1]) + arc * 4 * (1 - 2 * p), B[2] - A[2]).normalize();
  g.position.set(x, y, z); g.quaternion.setFromUnitVectors(X1, _d); return [x, y, z];
}
function ballistic(t, t0, p0, v, floor, g = 16) {
  const a = Math.max(0, t - t0), vy = v[1], disc = vy * vy + 2 * g * (p0[1] - floor), tl = (vy + Math.sqrt(Math.max(0, disc))) / g;
  if (a < tl) return { x: p0[0] + v[0] * a, y: p0[1] + vy * a - 0.5 * g * a * a, z: p0[2] + v[2] * a, k: a };
  const b = a - tl, v2 = -(vy - g * tl) * 0.3, slide = Math.min(b, 0.45);
  return { x: p0[0] + v[0] * (tl + slide * 0.5), y: Math.max(floor, floor + v2 * b - 0.5 * g * b * b), z: p0[2] + v[2] * (tl + slide * 0.5), k: tl + slide * 0.5 };
}
function handWorld(a, which = 'R') { return (which === 'R' ? a.handR : a.handL).getWorldPosition(_w).clone(); }
function scr(v) { return V.toScreen(v.x, v.y, v.z); }
function shakeAmt(t) {
  let s = 0; for (const [t0, amp, dur] of [[PARRY, 0.18, 0.35], [STRIKE, 0.3, 0.5], [ROAR, 0.3, 0.8], [26.75, 0.16, 0.3], [27.35, 0.16, 0.3], [FLING, 0.22, 0.4], [ITEM, 0.08, 0.3], [PRESS3, 0.06, 0.3]]) { const a = t - t0; if (a >= 0 && a < dur) s = Math.max(s, amp * (1 - a / dur)); }
  return s;
}
function leafFall(t, cx, n = 22, seed = 5) {
  for (let i = 0; i < n; i++) {
    const ph = (t * 0.25 + rnd(i, seed)) % 1, x = cx - 3 + rnd(i, seed, 2) * 9 + Math.sin(t * 2 + i) * 0.4, y = 5.5 - ph * 5.6, z = -0.5 + rnd(i, seed, 3) * 4;
    V.cube(x, y, z, 0.07, i % 3 ? '#3e7d2b' : '#57a03b', true, t * 3 + i);
  }
}
function grade(col, a, mode = 'soft-light') { ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function desat(a) { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = a; ctx.fillStyle = 'hsl(0,0%,50%)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function sunRays(t, a, col = '255,200,120') { const d = V.MOOD.sunAt; if (!d) return; const c = V.camera.position, [x, y, ok] = V.toScreen(c.x + d.x * 300, c.y + d.y * 300, c.z + d.z * 300); if (ok) godRays(x, y, t, a, col, 11); }
function blink(t, period = 3.3, off = 0) { return ((t + off) % period) < 0.12; }

// ---------- places ----------
const CX = V.CLEAR, WX = CX - 1.4, WZ = -0.25, SKX = CX + 4.6, SKZ = 0.4;
const KX = V.KIDX + 3.5, SX = V.SMITHX;
const TREE_FACE = CX - 2 + 0.02;  // +x face of the big trunk at x = CX - 3
function skelPose(t, draw, o = {}) {
  V.pose(skel, { x: o.x ?? SKX, z: SKZ, ry: -PI / 2 + (o.turn || 0), armL: -PI / 2 + (o.recoil || 0), armR: -PI / 2 + 0.08 - draw * 0.25, armRz: -0.35 + draw * 0.15, head: o.head || 0, headZ: o.headZ || 0, lean: o.lean || 0 });
  V.skelBow.visible = true; V.skelBow.rotation.set(PI / 2, -PI / 2, 0);
}
const NOCK = () => [SKX - 0.75, 1.42, SKZ + 0.1];

// ---------- A: the vote, night forest ----------
function voteCard(t) {
  const vk = popScale(t, 0.3, 2.3);
  if (vk > 0) {
    ctx.save(); ctx.translate(540, 720); ctx.scale(vk, vk);
    starBurst(0, 0, 440, t, 18, 'rgba(255,255,255,0)', 'rgba(255,220,80,0.4)');
    outlinedText('ВЫ ВЫБРАЛИ', 0, -200, 88, '#ffffff');
    ctx.rotate(Math.sin(t * 10) * 0.06); rr(-130, -110, 260, 260, 24); fs('#ff2d3d', 12);
    outlinedText('2', 0, 22, 230, '#ffffff', { stroke: 34 });
    ctx.restore();
    const sk = backOut(seg(t, 1.2, 1.45));
    if (sk > 0) { ctx.save(); ctx.translate(540, 1040); ctx.scale(sk, sk); ctx.rotate(-0.05); rr(-340, -62, 680, 124, 14); fs('rgba(255,45,61,0.95)', 9); outlinedText('СПАСАЕМ КУБИКА!', 0, 4, 66, '#ffffff', { stroke: 14 }); ctx.restore(); }
  }
  confetti(t, 0.3, 21);
}
function sA(t) {
  V.mood('night');
  const k = smooth(seg(t, 0, 3.3)), turn = smooth(seg(t, 2.4, 2.9)), go = seg(t, 3.0, 3.8), hx = 2.5 + easeIn(go) * 2.4;
  const r = go > 0 ? V.run(t, 13) : {};
  V.heroPose({ x: hx, z: 0.5, ry: lerp(0.2, PI / 2, turn), item: 'sword', torch: 1, expr: 'determined', head: lerp(-0.2, 0, turn), ...r, armL: -0.9 }, t);
  V.focus(hx, 0, 0);
  V.camL([8, 11, 13.5, 3, 2.5, -9], [5.6, 1.6, 6.8, 3.3, 1.15, 0.5], k, 58, 48);
  V.fireflies(t, 5, 0, 36, 11);
  V.render3D(); V.blit();
  return { grade: 'rgba(60,90,220,0.25)', after: () => voteCard(t) };
}
// ---------- B: running through the night forest ----------
function sB(t) {
  V.mood('night');
  const hx = 4.9 + (t - S3.B) * 7, r = V.run(t, 14);
  V.heroPose({ x: hx, z: 0.5, ry: PI / 2, item: 'sword', torch: 1, expr: 'determined', ...r, armL: -1.0 + r.armL * 0.15 }, t);
  V.focus(hx, 0, 0);
  V.cam(hx + 2.6, 1.4 + Math.sin(t * 28) * 0.03, 7.4, hx + 0.7, 1.0, 0.5, 50);
  V.fireflies(t, hx + 4, 0, 40, 12); leafFall(t, hx + 2);
  V.render3D(); V.blit(); speedLines(t, 0.28);
  return { grade: 'rgba(60,90,220,0.3)', after: () => { popWord(t, 5.7, 0.5, 'ГАВ!', 860, 760, 80, '#ffffff', 0.1); popWord(t, 6.0, 0.5, 'ГАВ-ГАВ!', 800, 640, 90, '#ffffff', -0.08); } };
}
// ---------- C: the skeleton aims at Kubik ----------
function sC(t) {
  V.mood('night');
  const dr = smooth(seg(t, 6.7, 8.4));
  V.wolfPose({ x: WX, z: WZ, ry: PI / 2, crouch: 1, tail: 0.5, expr: 'sad', headX: 0.15 + Math.sin(t * 9) * 0.04 }, t);
  skelPose(t, dr, { head: Math.sin(t * 2) * 0.05 });
  const nk = NOCK(), A = [nk[0] + dr * 0.18, nk[1], nk[2]];
  arrowFly(0, A, [WX + 0.3, 0.8, WZ], 0);
  if (dr > 0.35) for (let i = 1; i < 18; i++) { const q = i / 18; if ((i + Math.floor(t * 12)) % 3 === 0) continue; V.cube(lerp(A[0] - 0.4, WX + 0.35, q), lerp(A[1], 0.85, q), lerp(A[2], WZ, q), 0.035, '#ff2a2a'); }
  const run1 = seg(t, 8.25, 8.8);
  if (run1 > 0) V.heroPose({ x: lerp(32.5, 35.4, run1), z: 0.6, ry: PI / 2, item: 'sword', torch: 1, expr: 'determined', ...V.run(t, 14), armL: -1.0 }, t);
  V.addLight(WX + 0.6, 1.8, WZ + 1.6, '#c8d4ff', 1.0, 6);
  V.focus(CX + 1, 0, 0);
  if (t < 7.35) V.cam(WX + 2.9, 1.05, WZ + 1.9, WX + 0.4, 0.62, WZ, 44);
  else { const k = seg(t, 7.35, 8.8); V.camL([35.9, 1.45, 0.35, 44.6, 1.15, 0.3], [36.3, 1.5, 0.3, 44.6, 1.2, 0.3], k, 54, 52); }
  V.fireflies(t, CX, 0, 30, 13);
  V.render3D(); V.blit();
  const [sx, sy] = scr(new TH.Vector3(SKX, 2.4, SKZ));
  return { grade: 'rgba(60,90,220,0.32)', after: () => popWord(t, 7.4, 0.9, 'СКРИП...', Math.min(900, sx), sy, 76, '#c8e6ff', 0.06) };
}
// ---------- D: bullet time and the parry ----------
const U = t => t < SLOW1 ? (t - SLOW0) * 0.25 : 0.4025 + (t - SLOW1), UP = U(PARRY);
const HJ0 = [35.6, 0.6], HJ1 = [40.5, 0.35];
function heroLeap(t) {
  const u = U(Math.max(t, SLOW0)), q = Math.min(1, u / UP), after = t >= PARRY;
  const land = seg(t, PARRY, PARRY + 0.22), x = lerp(HJ0[0], HJ1[0], q), z = lerp(HJ0[1], HJ1[1], q);
  const y = after ? lerp(0.62, 0, easeIn(land)) : Math.sin(Math.min(q, 1) * PI * 0.82) * 1.15;
  const sw = seg(t, PARRY - 0.04, PARRY + 0.06);
  const air = !after || land < 1;
  return { x, y, z, ry: PI / 2, item: 'sword', torch: 1, expr: 'determined', armL: -0.7, legR: air ? 0.7 : 0, legL: air ? -0.9 : 0, armR: lerp(-2.8, -0.6, sw), itemX: lerp(0, 1.2, sw), lean: air ? 0.25 : 0 };
}
function sD(t) {
  V.mood('night');
  const u = U(Math.max(t, SLOW0)), after = t >= PARRY, slow = t < SLOW1;
  const happy = t > 11.3;
  V.wolfPose({ x: WX, z: WZ, ry: PI / 2, crouch: !happy, tail: happy ? 2.4 : 0.5, wag: happy, expr: happy ? 'happy' : 'sad', tongue: happy }, t);
  const rec = after ? Math.exp(-(t - PARRY) * 3) * 0.5 : 0;
  skelPose(t, 0, { recoil: -rec, head: after ? -0.25 : 0, headZ: after && t > 10.9 ? 0.25 : 0, lean: -rec * 0.4 });
  const nk = NOCK(), B = [WX + 0.3, 0.8, WZ];
  const pAr = Math.min(1, u / UP) * 0.55;
  const parryP = [lerp(nk[0], B[0], 0.55), lerp(nk[1], B[1], 0.55), lerp(nk[2], B[2], 0.55)];
  let ap;
  if (!after) { ap = arrowFly(0, nk, B, pAr); if (slow) V.ARROWS3[0].scale.setScalar(1.8); }
  else {
    const a = t - PARRY;
    [[1, 2.5, 6, 1.5, 9], [2, -1.8, 5, -1.2, -11]].forEach(([i, vx, vy, vz, sp]) => {
      const b = ballistic(t, PARRY, parryP, [vx, vy, vz], 0.05); const g = V.ARROWS3[i]; g.visible = true; g.position.set(b.x, b.y, b.z); g.rotation.set(0, 0, b.k * sp); g.scale.setScalar(0.6);
    });
  }
  const P = heroLeap(t); V.heroPose(P, t);
  V.spray(t, PARRY, parryP[0], parryP[1], parryP[2], 40, 31, { cols: ['#fff6a0', '#ffd23a', '#ffffff', '#ff9a20'], speed: 6, up: 3, life: 0.55, size: 0.07 });
  if (after && t < PARRY + 0.4) V.addLight(parryP[0], parryP[1], parryP[2] + 0.5, '#ffe08a', 14 * (1 - (t - PARRY) / 0.4), 8);
  V.focus(CX + 1, 0, 0);
  if (slow) {
    const k = smooth(seg(t, SLOW0, SLOW1)), ox = lerp(1.3, 0.6, k), oy = lerp(1.7, 1.3, k), oz = lerp(0.5, 1.6, k);
    const mx = lerp(ap[0], WX + 0.3, 0.5), my = lerp(ap[1], 0.7, 0.5), mz = lerp(ap[2], WZ, 0.5);
    V.cam(ap[0] + ox, ap[1] + oy, ap[2] + oz, mx, my, mz, 50);
    for (let i = 1; i < 12; i++) V.cube(ap[0] + i * 0.09, ap[1] + i * 0.004, ap[2] + i * 0.012, 0.05 * (1 - i / 12), '#e8f0ff');
  } else { const k = seg(t, SLOW1, S3.E); V.camL([47.4, 1.75, 1.8, 40.0, 1.0, 0.0], [47.6, 1.7, 1.7, 40.4, 1.0, 0.05], k, 52, 52); }
  V.fireflies(t, CX, 0, 30, 13);
  V.render3D(); V.blit();
  const sk = slow ? smooth(seg(t, SLOW0, SLOW0 + 0.2)) : 1 - seg(t, SLOW1, SLOW1 + 0.12);
  if (sk > 0) {
    desat(0.65 * sk); grade('#3a6dff', 0.45 * sk);
    const ra = t - SLOW0; if (ra > 0 && ra < 0.9) { ctx.strokeStyle = `rgba(200,220,255,${0.6 * (1 - ra / 0.9)})`; ctx.lineWidth = 14; circle(540, 980, 100 + ra * 1400); ctx.stroke(); }
  }
  const hw = handWorld(hero), [hx, hy] = scr(hw), [px, py] = scr(new TH.Vector3(...parryP)), [sx, sy] = scr(new TH.Vector3(SKX, 2.3, SKZ));
  if (after) slashArc(hx + 40, hy - 60, 260, t, PARRY - 0.04, 1);
  return {
    grade: 'rgba(60,90,220,0.3)',
    after: () => { popWord(t, PARRY, 0.75, 'ДЗЫНЬ!', clamp(px, 300, 780), py - 200, 140, '#ffe14d', -0.08); if (t > 10.9) popWord(t, 10.9, 1.0, '?!', Math.min(940, sx), sy - 40, 110, '#ffffff', 0.1); },
  };
}
// ---------- E: two arrows, dodge, roll, strike ----------
const STUCK = [[TREE_FACE + 0.3, 1.62, -1.35], [TREE_FACE + 0.3, 1.32, -1.25]];
function sE(t) {
  V.mood('night');
  const tt = t > STRIKE && t < STRIKE + 0.1 ? STRIKE : t;  // hit-stop
  const broken = tt >= STRIKE + 0.05;
  V.wolfPose({ x: WX, z: WZ, ry: PI / 2, tail: 2.3, wag: 1, expr: broken ? 'happy' : 'angry', headX: Math.sin(tt * 10) * 0.08, tongue: broken }, tt);
  if (!broken) { const d1 = seg(tt, 12.48, 12.68) * (tt < 12.72 ? 1 : 0), d2 = seg(tt, 12.85, 13.15) * (tt < 13.22 ? 1 : 0); skelPose(tt, Math.max(d1, d2)); }
  const nk = NOCK();
  [[12.7, 13.95, STUCK[0], 0.25], [13.2, 14.3, STUCK[1], 0.1]].forEach(([a0, a1, B, arc], i) => {
    const p = seg(tt, a0, a1);
    if (tt < a0) return;
    if (p < 1) arrowFly(i, nk, B, p, arc);
    else { const g = V.ARROWS3[i], w = Math.sin((tt - a1) * 40) * 0.12 * Math.exp(-(tt - a1) * 5); arrowFly(i, [B[0] + 1, B[1] + 0.05, B[2] + 0.2], B, 1); g.rotateZ(w); }
  });
  // hero: guard walk, lean-back dodge, roll, strike
  let x = lerp(40.5, 41.6, seg(tt, 12.45, 13.3)), y = 0, roll = 0, P = {};
  const dodge = Math.sin(PI * seg(tt, 13.28, 13.62));
  const rl = seg(tt, ROLL[0], ROLL[1]);
  if (rl > 0) { x = lerp(41.6, 42.6, smooth(rl)); roll = -2 * PI * smooth(rl); y = -0.3 * Math.sin(PI * rl); }
  const sw = seg(tt, STRIKE - 0.08, STRIKE + 0.04);
  if (rl > 0 && rl < 1) P = { legR: -1.4, legL: -1.4, armR: -1.6, armL: -1.6 };
  else if (tt > ROLL[1]) P = { armR: lerp(-2.8, -0.6, sw), itemX: lerp(0, 1.2, sw), armL: -0.6, legR: sw > 0 ? -0.4 : 0, legL: sw > 0 ? 0.3 : 0, lean: 0.2 * sw };
  else P = { armR: -1.0, itemX: 0.4, armL: -0.7, lean: -0.5 * dodge, ...(tt < 13.3 ? { legR: Math.sin(tt * 9) * 0.35, legL: -Math.sin(tt * 9) * 0.35 } : {}) };
  V.heroPose({ x, y, z: 0.45, ry: PI / 2, item: 'sword', torch: 1, expr: broken ? 'happy' : 'determined', roll, ...P }, tt);
  // skeleton bursts apart
  if (broken) {
    const base = [SKX, 0, SKZ];
    const parts = [[1.75, 2.5, 7, 0.8, 7], [1.1, 3.5, 3, -0.6, -5], [1.2, 1.5, 5, 1.6, 9], [1.2, 4.0, 4, -1.4, -8], [0.4, 2.8, 2.5, 1.1, 6], [0.4, 3.8, 2, -0.9, -7]];
    parts.forEach(([hy, vx, vy, vz, sp], i) => { const b = ballistic(tt, STRIKE + 0.05, [base[0], hy, base[2]], [vx, vy, vz], 0.2); const d = V.DEBRIS[i]; d.visible = true; d.position.set(b.x, b.y, b.z); d.rotation.set(b.k * sp * 0.5, b.k * sp, b.k * sp * 0.3); });
    for (let i = 0; i < 6; i++) { const b = ballistic(tt, STRIKE + 0.05, [base[0], 1.2, base[2]], [1 + rnd(i, 3) * 4, 3 + rnd(i, 4) * 5, (rnd(i, 5) - 0.5) * 3], 0.04); const g = V.BONES3[i]; g.visible = true; g.position.set(b.x, b.y, b.z); g.rotation.set(-PI / 2 + b.k * 9, b.k * 7, 0); }
    V.spray(tt, STRIKE + 0.05, SKX, 1.3, SKZ, 50, 41, { cols: ['#e3e3e3', '#cfcfcf', '#ffffff'], speed: 5, up: 4, life: 0.9, size: 0.09, lit: true, floor: 0.04 });
    V.spray(tt, STRIKE, SKX - 0.4, 1.3, SKZ, 30, 42, { cols: ['#fff6a0', '#ffffff'], speed: 7, up: 2, life: 0.35, size: 0.07 });
  }
  V.focus(CX + 1, 0, 0);
  const push = smooth(seg(t, 14.3, STRIKE)) * (1 - smooth(seg(t, 15.0, 15.8)));
  V.camL([47.6, 1.7, 1.7, 40.4, 1.0, 0.05], [47.8, 1.65, 1.9, 40.8, 1.0, 0.1], seg(t, S3.E, 14.3), 52, 52);
  if (push > 0) V.camL([47.8, 1.65, 1.9, 40.8, 1.0, 0.1], [47.6, 1.6, 2.3, 42.4, 1.1, 0.2], push, 52, 48);
  V.fireflies(t, CX, 0, 30, 13);
  V.render3D(); V.blit();
  const hs = t > STRIKE && t < STRIKE + 0.1;
  if (hs) { ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(0, 0, W, H); }
  const [hx, hy] = scr(handWorld(hero)), [sx, sy] = scr(new TH.Vector3(SKX, 1.6, SKZ));
  if (tt > ROLL[1]) slashArc(hx + 40, hy - 40, 280, t, STRIKE - 0.08, 1);
  return { grade: 'rgba(60,90,220,0.3)', after: () => { popWord(t, 13.75, 0.5, 'ВЖУХ!', 520, 900, 90, '#ffffff', -0.1); popWord(t, STRIKE, 0.9, 'БАЦ!', clamp(sx, 300, 800), sy - 260, 160, '#ffe14d', 0.08); } };
}
// ---------- F: a mountain of bones ----------
const PILE = Array.from({ length: 14 }, (_, i) => [SKX + 0.3 + (rnd(i, 51) - 0.5) * 1.3, 0.04 + Math.floor(i / 6) * 0.07, SKZ + (rnd(i, 52) - 0.5) * 1.1, rnd(i, 53) * PI * 2]);
function sF(t) {
  V.mood('night');
  const bt = BONES_T, step = (bt[1] - bt[0]) / 12;
  const onPile = t > 16.7, runK = seg(t, 16.05, 16.6), hop = onPile ? Math.abs(Math.sin(t * 7)) * 0.12 : 0;
  V.wolfPose({ x: lerp(WX, SKX + 0.3, smooth(runK)), y: (onPile ? 0.18 : runK > 0.8 ? 0.18 * (runK - 0.8) / 0.2 : 0) + hop, z: lerp(WZ, SKZ, runK), ry: onPile ? 0.6 : PI / 2, run: runK > 0 && runK < 1, tail: 2.4, wag: 1, expr: 'happy', tongue: 1, headX: -0.2 }, t);
  const vic = smooth(seg(t, 16.2, 16.5)) * (1 - smooth(seg(t, 18.0, 18.4)));
  V.heroPose({ x: 42.6, z: 0.45, ry: lerp(PI / 2, 0.5, smooth(seg(t, 15.9, 16.4))), item: 'sword', torch: 1, expr: 'happy', armR: lerp(-0.3, -2.9, vic), itemX: lerp(0, 2.3, vic), armL: -0.5, head: 0.2 }, t);
  PILE.forEach(([x, y, z, r], i) => {
    const b = V.BONES3[i]; b.visible = true;
    const t0 = bt[0] + Math.min(i, 11) * step, q = i < 12 ? seg(t, t0 - 0.4, t0) : 0;
    if (i < 12 && q >= 1) { b.visible = false; return; }
    if (q > 0) {
      const c = V.camera.position, f = new TH.Vector3(); V.camera.getWorldDirection(f);
      const tx = c.x + f.x * 1.4, ty = c.y + 0.9, tz = c.z + f.z * 1.4, e = easeIn(q);
      b.position.set(lerp(x, tx, e), lerp(y, ty, e) + Math.sin(q * PI) * 0.8, lerp(z, tz, e)); b.rotation.set(q * 8, q * 6, 0);
    } else { b.position.set(x, y, z); b.rotation.set(-PI / 2, 0, r); }
  });
  const sk = V.DEBRIS[0]; sk.visible = true; sk.position.set(SKX + 1.2, 0.25, SKZ + 0.7); sk.rotation.set(0, -0.6, 0.15);
  V.focus(CX + 3, 0, 0);
  V.cam(43.3, 1.7, 6.6, 43.9, 0.95, 0.2, 52);
  V.fireflies(t, CX + 3, 0, 34, 14);
  V.addLight(SKX + 0.4, 1.2, SKZ + 1.5, '#a8b8ff', 3, 6);
  V.render3D(); V.blit();
  return {
    grade: 'rgba(60,90,220,0.25)',
    after: () => { popWord(t, 15.95, 0.95, 'РАССЫПАЛСЯ!', 540, 620, 104, '#ffffff', -0.05); popWord(t, 18.0, 1.1, 'ГОРА КОСТОЧЕК!', 540, 620, 104, '#ffe14d', 0.04); for (let i = 0; i < 12; i++) popWord(t, bt[0] + i * step, 0.35, '+1', 680 + (i % 3) * 40, 400, 60, '#5fe43c', 0); },
  };
}
// ---------- G: "the kid!" and the run at dawn ----------
function flashback(t) {
  V.hideAll(); V.mood('night');
  const dx = KX;
  [[gena, dx - 0.9, 0.0], [zomb2, dx + 0.1, -0.2], [zomb3, dx + 1.1, 0.1]].forEach(([z, x, zz], i) => { const hit = Math.sin(t * 9 + i * 2); V.pose(z, { x, z: zz, ry: PI, armR: -1.6 + hit * 0.3, armL: -1.6 - hit * 0.3, lean: 0.1 * hit }); });
  const d = V.doorSlab; d.visible = true; d.position.set(KX, 1, -2.95); d.rotation.set(0, 0, 0);
  V.addLight(KX, 2.6, 2.5, '#ffb070', 9, 9); V.addLight(KX - 2.5, 2.5, 0.5, '#8090ff', 5, 8);
  V.focus(KX, 0, -2);
  V.cam(KX + 0.3, 1.5, 3.8, KX, 1.2, -2.6, 50);
  V.render3D();
}
function sG(t) {
  if (t < 21.6) {
    V.mood('night');
    V.heroPose({ x: 42.6, z: 0.45, ry: lerp(0.5, 0.05, smooth(seg(t, S3.G, S3.G + 0.25))), item: 'sword', torch: 1, expr: 'scared', armR: -0.2, armL: -0.6, head: 0.1 }, t);
    V.wolfPose({ x: SKX + 0.3, y: 0.18, z: SKZ, ry: -0.4, tail: 1.6, expr: 'normal', headZ: 0.3 }, t);
    for (let i = 0; i < 14; i++) { const b = V.BONES3[i]; if (i >= 12) { b.visible = true; b.position.set(PILE[i][0], PILE[i][1], PILE[i][2]); b.rotation.set(-PI / 2, 0, PILE[i][3]); } }
    V.focus(43, 0, 0);
    V.cam(43.4, 1.6, 4.4, 43.2, 1.15, 0.4, 48);
    V.render3D(); V.blit();
    grade('rgba(60,90,220,0.3)', 1);
    const fk = backOut(seg(t, 20.75, 21.0));
    if (fk > 0) {
      flashback(t);
      ctx.save(); ctx.translate(560, 700); ctx.scale(fk, fk);
      ctx.save(); rr(-300, -300, 600, 600, 30); ctx.clip(); ctx.filter = 'sepia(0.55) saturate(1.3) contrast(1.1)'; ctx.drawImage(V.GL, 540 - 380, 760 - 380, 760, 760, -300, -300, 600, 600); ctx.filter = 'none'; ctx.restore();
      rr(-300, -300, 600, 600, 30); fs(null, 12, '#ffffff');
      ctx.restore();
      [[300, 1020, 30], [250, 1110, 20]].forEach(([x, y, r]) => { circle(x, y, r * fk); fs('#ffffff', 8); });
    }
    return { after: () => { if (fk > 0) popWord(t, 20.9, 0.7, 'БУМ!', 700, 520, 90, '#ffffff', 0.1); } };
  }
  const k = seg(t, 21.6, 23.3), hx = 122 + (t - 21.6) * 7;
  V.mood('night', 'dawn', 0.45 + 0.4 * k);
  const r = V.run(t, 15);
  V.heroPose({ x: hx, z: 0.9, ry: PI / 2, item: 'sword', expr: 'worried', ...r }, t);
  V.wolfPose({ x: hx + 1.6, z: -0.2, ry: PI / 2, run: 1, tail: 2.0, expr: 'normal', tongue: 1 }, t);
  V.focus(hx + 2, 0, 0);
  V.cam(hx + 2.8, 1.45 + Math.sin(t * 30) * 0.03, 7.6, hx + 0.9, 1.05, 0.4, 50);
  V.render3D(); V.blit(); sunRays(t, 0.22); speedLines(t, 0.25);
  return { grade: 'rgba(255,140,90,0.25)' };
}
// ---------- H: the broken door, nobody inside ----------
function sH(t) {
  V.mood('dawn');
  const k = smooth(seg(t, 23.4, 25.9));
  V.heroPose({ x: KX - 1.2, z: -1.5, ry: PI + 0.15, item: 'sword', expr: t > 24.5 ? 'worried' : 'scared', armR: -0.3, armL: -0.1 }, t);
  V.wolfPose({ x: KX + 1.6, z: -0.7, ry: PI - 0.4, tail: 0.5, expr: 'sad', headX: 0.2 }, t);
  const d = V.doorSlab; d.visible = true; d.position.set(KX + 0.2, 0.09, -0.55); d.rotation.set(-PI / 2, 0, 0.35);
  V.spray(t, S3.H, KX, 0.2, -1.6, 16, 61, { cols: ['#8f6234', '#a8763f', '#6a4626'], speed: 2, up: 2, life: 0.8, size: 0.08, lit: true, floor: 0.04 });
  V.addLight(V.KIDX + 1.6, 2.3, -7.2, '#ff9a4a', 3.2 * (1 + 0.1 * Math.sin(t * 19)), 6);
  V.focus(KX, 0, -3);
  V.camL([KX + 0.05, 1.65, 4.4, KX, 1.2, -6], [KX + 0.05, 1.3, -1.9, KX, 1.0, -7.5], k, 46, 50);
  V.render3D(); V.blit();
  grade('rgba(70,100,210,1)', 0.35 * k);
  motes(t, 300, 700, 480, 700, 30, 5);
  const [dx, dy] = scr(new TH.Vector3(KX, 0.4, -0.5));
  return { grade: 'rgba(255,160,110,0.18)', after: () => popWord(t, 23.4, 0.7, 'ХРУСТ', clamp(dx, 200, 880), dy - 120, 70, '#ffffff', 0.08) };
}
// ---------- I: the golem with the kid, Gena flies ----------
function sI(t) {
  V.mood('dawn', 'day', smooth(seg(t, S3.I, 31.3)) * 0.7);
  const shot2 = t >= 29.7;
  const walk = seg(t, ROAR, 27.7), gx = lerp(198.6, 197.0, smooth(walk)), gz = lerp(-6.0, -0.7, smooth(walk));
  const turn = smooth(seg(t, 28.2, 28.9)), sw = seg(t, FLING - 0.18, FLING + 0.08), back = seg(t, FLING + 0.4, FLING + 0.9);
  const step = walk > 0 && walk < 1 ? Math.sin(t * 7) : 0;
  V.pose(golem, { x: gx, z: gz, ry: lerp(-0.25, -PI / 2 + 0.25, turn), legR: step * 0.5, legL: -step * 0.5, armR: -step * 0.3, armL: lerp(lerp(step * 0.3, 0, turn), -2.3, sw) * (1 - back), bob: Math.abs(step) * 0.04 });
  golem.hips.add(kid.root);
  const wave = t > 27.6;
  V.pose(kid, { x: 0.47, y: 0.42, z: 0, ry: 0, legR: -1.5, legL: -1.5, armR: wave ? -2.6 + Math.sin(t * 9) * 0.35 : -0.3, armL: -0.4 });
  kid.root.scale.setScalar(0.62);
  if (!shot2) {
    if (t < FLING) { const sc = t > ROAR + 0.2; V.pose(gena, { x: 195.3, z: -1.6, ry: sc ? 1.0 : 0.3, armR: sc ? -2.6 : -1.5, armL: sc ? -2.6 : -1.5, legR: sc ? Math.sin(t * 15) * 0.2 : 0, legL: sc ? -Math.sin(t * 15) * 0.2 : 0 }); }
    else { const a = t - FLING; V.pose(gena, { x: 195.3 - a * 7, y: a * 9 - a * a * 2, z: -1.6 - a * 2, ry: 1, roll: a * 9, rollX: a * 4, armR: -2.6, armL: -2.4, legR: 0.6, legL: -0.6 }); }
    V.heroPose({ x: 192.4, z: 1.4, ry: 2.3, item: 'sword', expr: t < 27.6 ? 'surprised' : 'happy', armR: t < 27.6 ? -0.4 : -2.9, itemX: t < 27.6 ? 0 : 2.3, armL: -0.2, head: 0.2, headX: -0.25 }, t);
    V.wolfPose({ x: 193.4, z: 0.9, ry: 2.2, tail: t > 27.6 ? 2.4 : 1.2, wag: t > 27.6, expr: t > 27.6 ? 'happy' : 'normal', headX: -0.3 }, t);
    V.spray(t, ROAR, gx, 0.1, gz, 30, 71, { cols: ['#8b5e3c', '#7c5233', '#9a9a9a'], speed: 3, up: 2.5, life: 0.9, size: 0.12, lit: true, floor: 0.05 });
    V.spray(t, 27.35, gx, 0.1, gz, 16, 72, { cols: ['#8b5e3c', '#9a9a9a'], speed: 2.5, up: 2, life: 0.7, size: 0.1, lit: true, floor: 0.05 });
    V.focus(195, 0, -2);
    const k = seg(t, S3.I, 29.7);
    V.camL([190.0, 1.0, 6.5, 196.5, 2.2, -2.5], [190.3, 1.1, 6.2, 196.4, 2.1, -2.3], k, 52, 50);
    V.render3D(); V.blit(); sunRays(t, 0.22);
    if (t < ROAR + 0.4) { ctx.fillStyle = `rgba(20,10,40,${0.5 * (1 - seg(t, ROAR, ROAR + 0.4))})`; ctx.fillRect(0, 0, W, H); }
    const [kx, ky] = scr(new TH.Vector3(gx, 3.6, gz));
    return { grade: 'rgba(255,170,110,0.2)', after: () => { popWord(t, ROAR + 0.25, 0.95, 'ГОЛЕМ!', 420, 520, 140, '#ffffff', -0.05); if (t > 27.7) heartsUp(t, 27.7, kx, ky, 7, 31); popWord(t, FLING, 0.6, 'БДЫЩ!', 520, 700, 120, '#ffe14d', 0.08); } };
  }
  // shot 2: Gena lands far away, catches fire in the sun and runs
  const a = t - 29.7, zx = a < 0.25 ? 183.2 : 183.2 - (a - 0.25) * 3.6, zy = a < 0.25 ? 3 * (1 - a / 0.25) : 0, r = V.run(t, 16);
  V.pose(gena, { x: zx, y: zy, z: 0.4, ry: -PI / 2, ...(a > 0.25 ? r : {}), armR: -2.8 + Math.sin(t * 20) * 0.3, armL: -2.8 - Math.sin(t * 20) * 0.3 });
  if (a > 0.2) { V.fire(zx, 1.5, 0.4, 0.6, 0.9, t, 1, 3); V.fire(zx, 0.7, 0.4, 0.5, 0.6, t + 0.3, 0.7, 4); V.addLight(zx, 1.6, 1.2, '#ff8a2a', 6 * (1 + 0.15 * Math.sin(t * 21)), 7); }
  V.spray(t, 29.95, 183.2, 0.1, 0.4, 24, 73, { cols: ['#8b5e3c', '#7c5233'], speed: 3, up: 3, life: 0.8, size: 0.12, lit: true, floor: 0.05 });
  V.pose(golem, { x: 197.0, z: -0.7, ry: -PI / 2 + 0.25, armL: -0.3 }); golem.hips.add(kid.root);
  V.pose(kid, { x: 0.47, y: 0.42, z: 0, ry: 0, legR: -1.5, legL: -1.5, armR: -2.6 + Math.sin(t * 9) * 0.35, armL: -0.4 }); kid.root.scale.setScalar(0.62);
  V.heroPose({ x: 191.4, z: 1.0, ry: -1.4, item: 'sword', expr: 'happy', armR: -0.4, armL: -0.2 }, t);
  V.wolfPose({ x: 192.2, z: 2.0, ry: -1.3, tail: 2.4, wag: 1, expr: 'happy', tongue: 1 }, t);
  V.focus(188, 0, 0);
  V.cam(194.5, 2.2, 5.6, 183.5, 1.0, 0.2, 46);
  V.render3D(); V.blit(); sunRays(t, 0.2);
  const [zsx, zsy] = scr(new TH.Vector3(zx, 2.4, 0.4));
  return { grade: 'rgba(255,190,120,0.2)', after: () => { if (t > 29.9) bubble(t, 29.9, clamp(zsx + 120, 300, 820), zsy - 120, 'ОПЯТЬ?!', '#4f9a35', 380, 1); } };
}
// ---------- J: the blacksmith gives the iron sword ----------
const SMX = SX + 5.6, SMZ = -1.6;
function sJ(t) {
  V.mood('day');
  const got = t > 34.1, rev = t >= ITEM - 0.05 && t < 34.15;
  V.pose(smith, { x: SMX, z: SMZ, ry: -1.19, armR: t < ITEM ? -1.2 : -0.3, armL: -1.0, armRz: 0.4, armLz: -0.4, headX: 0.05 });
  const an = V.anvil; an.visible = true; an.position.set(SX + 3.6, 0, -1.3); an.rotation.y = 0.2;
  V.heroPose({ x: SX + 2.6, z: -0.4, ry: 1.5, item: got ? 'iron' : 'sword', expr: t > ITEM ? 'happy' : 'normal', armR: got ? -2.9 : -0.2, itemX: got ? 2.3 : 0, armL: -0.1, head: -0.2 }, t);
  V.wolfPose({ x: SX + 1.7, z: -1.7, ry: 1.2, tail: 2.3, wag: 1, expr: got ? 'happy' : 'normal', tongue: got }, t);
  V.addLight(SX + 5.5, 1.0, -5.8, '#ff7a20', 9 * (1 + 0.06 * Math.sin(t * 13)), 9);
  V.addLight(SX + 2, 0.8, -6.2, '#ff9a40', 4, 6);
  V.focus(SX + 3, 0, -1);
  const k = seg(t, S3.J, 35.3);
  V.camL([SX + 0.2, 1.6, 3.4, SX + 5.0, 1.25, -2.0], [SX + 0.6, 1.6, 3.0, SX + 5.0, 1.3, -2.0], k, 50, 47);
  V.render3D(); V.blit();
  if (got) { const [sx, sy] = scr(handWorld(hero)); const g = (t * 1.2) % 1; ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(sx, sy - 220, 140, `rgba(220,240,255,${0.3 + 0.3 * Math.sin(g * PI)})`); ctx.restore(); sparkleAt(sx + 10, sy - 160 - g * 140, 40, t * 2); }
  let after = () => popWord(t, 31.45, 0.8, 'СЕРЬЁЗНО?', 760, 560, 80, '#ffffff', 0.06);
  if (rev) {
    const rk = seg(t, ITEM - 0.05, ITEM + 0.4), out = seg(t, 33.9, 34.15);
    after = () => {
      ctx.fillStyle = `rgba(8,6,24,${0.6 * rk * (1 - out)})`; ctx.fillRect(0, 0, W, H);
      const bg = ctx.createLinearGradient(380, 0, 700, 0); bg.addColorStop(0, 'rgba(220,240,255,0)'); bg.addColorStop(0.5, `rgba(220,240,255,${0.45 * rk * (1 - out)})`); bg.addColorStop(1, 'rgba(220,240,255,0)');
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = bg; ctx.fillRect(380, 0, 320, 1300); ctx.restore();
      godRays(540, 820, t * 3, 0.35 * rk * (1 - out), '220,240,255', 12);
      const c = V.camera.position, f = new TH.Vector3(); V.camera.getWorldDirection(f);
      const rs = V.revealSword; rs.visible = true; const up = lerp(-0.5, 0.15, easeOut(rk)) + out * 0.9;
      rs.position.set(c.x + f.x * 2.2, c.y + f.y * 2.2 + up, c.z + f.z * 2.2); rs.lookAt(c); rs.rotateY(Math.sin(t * 2.2) * 0.7); rs.rotateZ(PI / 4); rs.scale.setScalar(0.62);
      V.hideAll(); rs.visible = true; V.renderLayer1(); V.blit();
      const [px, py] = scr(rs.position);
      for (let i = 0; i < 5; i++) sparkleAt(px + Math.cos(t * 2 + i * 1.3) * 250, py + Math.sin(t * 2 + i * 1.3) * 200, 32, t + i);
      const bk = backOut(seg(t, ITEM + 0.15, ITEM + 0.45));
      if (bk > 0 && out < 1) {
        ctx.save(); ctx.translate(540, 1180); ctx.scale(bk * (1 - out), bk * (1 - out));
        rr(-380, -80, 760, 170, 14); fs('rgba(18,22,44,0.95)', 7, '#9ad8ff');
        outlinedText('ЖЕЛЕЗНЫЙ МЕЧ', 0, -20, 74, '#9ad8ff', { stroke: 14 });
        ctx.font = '400 34px PS2P'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff'; ctx.fillText('УРОН 4 > 6', 0, 50);
        ctx.restore();
      }
    };
  }
  return { grade: 'rgba(255,200,130,0.18)', after };
}
// ---------- K: the old map ----------
function sK(t) {
  V.mood('day');
  V.pose(kid, { x: SX + 1.6, z: 0.9, ry: 1.9, armR: -1.3, armL: -0.3 }); V.mapItem.visible = true;
  V.heroPose({ x: SX + 3.2, z: 0.1, ry: -1.2, item: 'iron', expr: 'surprised', armR: -0.2, armL: -0.2 }, t);
  V.wolfPose({ x: SX + 2.4, z: 1.6, ry: -0.4, tail: 2.3, wag: 1, expr: 'normal' }, t);
  V.pose(golem, { x: SX - 0.6, z: -0.8, ry: 0.7 });
  V.focus(SX + 2, 0, 0);
  V.cam(SX + 2.4, 1.4, 4.6, SX + 2.4, 1.0, 0.4, 46);
  V.render3D();
  ctx.filter = 'blur(10px)'; V.blit(-20, -20, W + 40, H + 40); ctx.filter = 'none';
  ctx.fillStyle = 'rgba(30,15,10,0.45)'; ctx.fillRect(0, 0, W, H);
  const k = easeOut(seg(t, S3.K + 0.05, S3.K + 0.5));
  ctx.save(); ctx.translate(540, 900); ctx.rotate(-0.04 + Math.sin(t * 1.2) * 0.01); ctx.translate(-540, -900);
  drawMap(540, 900, 900, 660, Math.max(0.02, k), t);
  ctx.restore();
  motes(t, 100, 500, 880, 800, 20, 12);
  return { grade: null, after: () => popWord(t, 37.0, 0.8, 'СОКРОВИЩЕ?', 620, 520, 100, '#ffe14d', -0.05) };
}
// ---------- K2: Kubik picks up the zombie's trail ----------
const CAVE = V.CAVEX + 1.5;
function caveSetup(t, eyes = true) {
  for (let i = 0; i < 16; i++) { const x = 239.6 + i * 0.85; if (x > CAVE - 0.2) break; if (t < 37.6 + i * 0.07) continue; V.cube(x, 0.02, 0.5 + (i % 2 ? 0.16 : -0.16), [0.24, 0.03, 0.13], '#7dff5a'); }
  for (let i = 0; i < 6; i++) { if (t < 38.6 + i * 0.07) continue; if (i > 2) break; V.cube(CAVE + (i % 2 ? 0.16 : -0.16), 0.02, -0.4 - i * 0.8, [0.13, 0.03, 0.24], '#7dff5a'); }
  const bl = Math.floor(t * 1.7) % 5 === 0;
  if (eyes && t > 38.4 && !bl) { V.cube(CAVE - 0.2, 1.45, -1.85, [0.16, 0.09, 0.04], '#ff2020'); V.cube(CAVE + 0.2, 1.45, -1.85, [0.16, 0.09, 0.04], '#ff2020'); V.addLight(CAVE, 1.45, -1.2, '#ff2020', 1.2, 3); }
}
function sK2(t) {
  V.mood('day', 'dusk', 0.5);
  const k = smooth(seg(t, 37.9, 39.6)), wx = lerp(240.0, 242.6, seg(t, S3.K2, 39.9));
  V.wolfPose({ x: wx, z: 0.55, ry: PI / 2, run: 0, tail: 2.2, wag: 1, expr: 'angry', headX: 0.5 + Math.sin(t * 14) * 0.08, pitch: 0.12 }, t);
  for (const l of kubik.legs) l.rotation.x = Math.sin(t * 9 + l.position.z * 40) * 0.35;
  V.heroPose({ x: wx - 1.6, z: 0.9, ry: PI / 2, item: 'iron', expr: 'determined', armR: -0.5, itemX: 0.4, armL: -0.1, ...(t > 38 ? {} : {}) }, t);
  caveSetup(t);
  V.focus(246, 0, 0, 16);
  V.camL([wx + 3.3, 0.85, 2.7, wx + 0.4, 0.5, 0.5], [wx - 0.6, 2.4, 6.6, CAVE, 1.4, -2.2], k, 44, 46);
  V.render3D(); V.blit();
  ctx.fillStyle = `rgba(10,30,10,${0.25 * seg(t, 38.5, 39.9)})`; ctx.fillRect(0, 0, W, H);
  return { grade: 'rgba(120,200,100,0.15)', after: () => { popWord(t, 37.65, 0.5, 'НЮХ!', 420, 1020, 70, '#ffffff', 0.06); popWord(t, 38.35, 0.5, 'НЮХ-НЮХ!', 470, 960, 70, '#ffffff', -0.06); } };
}
// ---------- L: poll ----------
function viewPyramid(t) { V.hideAll(); V.mood('day'); V.focus(V.PYRX, 0, V.PYRZ, 22); V.cam(V.PYRX - 8 + t * 0.05, 3.4, 11, V.PYRX, 4.6, V.PYRZ, 50); V.render3D(); }
function viewCave(t) { V.hideAll(); V.mood('day', 'dusk', 0.5); caveSetup(Math.max(t, 39.0)); V.wolfPose({ x: 242.6, z: 0.55, ry: PI / 2, tail: 2.2, wag: 1, expr: 'angry' }, t); V.heroPose({ x: 241.0, z: 0.9, ry: PI / 2, item: 'iron', expr: 'determined', armR: -0.5, itemX: 0.4 }, t); V.focus(246, 0, 0, 16); V.cam(242.0, 2.4, 6.6, CAVE, 1.4, -2.2, 46); V.render3D(); }
function pollBack(t) {
  viewPyramid(t);
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 760); ctx.lineTo(0, 1160); ctx.closePath(); ctx.clip(); V.blit(0, -380); ctx.restore();
  viewCave(t);
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, 1160); ctx.lineTo(W, 760); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip(); V.blit(0, 240); ctx.restore();
  ctx.strokeStyle = '#ffe14d'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(0, 1160); ctx.lineTo(W, 760); ctx.stroke();
}
function pollCards(t, sub) {
  const k = smooth(seg(t, S3.L, S3.L + 0.25));
  ctx.fillStyle = `rgba(8,6,24,${0.55 * k})`; ctx.fillRect(0, 0, W, H);
  const tk = backOut(seg(t, S3.L, S3.L + 0.3));
  ctx.save(); ctx.translate(540, 450); ctx.scale(tk, tk); ctx.rotate(Math.sin(t * 3) * 0.02); outlinedText('КУДА ИДЁМ?', 0, 0, 116, '#ffe14d'); ctx.restore();
  const bl = Math.floor(t * 2.5) % 2;
  const a1 = (t >= 40.89 && t < 43.02) || (t >= 45.0 && bl === 0), a2 = (t >= 43.02 && t < 45.0) || (t >= 45.0 && bl === 1);
  pollCard3(t, 1, sub ? 700 : 780, '#e0a020', 'ЗА СОКРОВИЩЕМ', 'по старой карте', S3.L + 0.05, a1, () => { ctx.save(); ctx.translate(350, 0); ctx.rotate(0.1); drawMap(0, 0, 120, 96, 1, 40); ctx.restore(); });
  pollCard3(t, 2, sub ? 990 : 1100, '#3f8f2a', 'В ПЕЩЕРУ', 'по следу зомби', S3.L + 0.25, a2, () => { ctx.save(); ctx.translate(350, 10); rr(-60, -60, 120, 120, [60, 60, 8, 8]); fs('#06050c', 6); ctx.fillStyle = '#ff3b3b'; ctx.fillRect(-36, -10, 24, 16); ctx.fillRect(12, -10, 24, 16); ctx.restore(); });
  if (!sub) { const fk = backOut(seg(t, 44.7, 45.0)); if (fk > 0) { ctx.save(); ctx.translate(540, 1370); ctx.scale(fk, fk); rr(-400, -60, 800, 120, 14); fs('#5fe43c', 9); outlinedText('ПИШИ 1 ИЛИ 2', 0, 4, 66, '#ffffff', { stroke: 16 }); ctx.restore(); } }
}
function sL(t) { pollBack(t); return { grade: null, bloom: 0.25, vig: 0.35, after: () => pollCards(t, false) }; }
// ---------- M: subscribe = a bone in Kubik's bowl ----------
function sM(t) {
  V.mood('day');
  const eat = t > 46.85, pressed = t >= PRESS3;
  const KBX = 224.6, KBZ = 0.9;
  V.wolfPose({ x: KBX, z: KBZ, ry: 0.35, sit: !eat, tail: 2.4, wag: 1, expr: eat ? 'happy' : 'normal', tongue: !eat, headX: eat ? 0.5 + Math.abs(Math.sin(t * 14)) * 0.15 : -0.15, headY: eat ? 0.35 : 0 }, t);
  const bw = V.bowl; bw.visible = true; bw.position.set(KBX + 0.95, 0, KBZ + 0.75);
  const fall = seg(t, PRESS3 + 0.1, 46.75), b = V.BONES3[0];
  if (fall > 0 && t < 47.6) { b.visible = true; b.position.set(KBX + 0.95, lerp(2.4, 0.2, easeIn(fall)), KBZ + 0.75); b.rotation.set(fall < 1 ? fall * 8 : -PI / 2, 0, 0.3); if (eat) b.scale.setScalar(Math.max(0.01, 1 - (t - 46.85) * 1.3)); } else b.scale.setScalar(1);
  V.heroPose({ x: KBX - 1.6, z: -0.4, ry: 0.5, item: 'iron', expr: 'happy', armR: -0.3, armL: -0.2 }, t);
  V.focus(KBX, 0, 0);
  V.cam(KBX + 0.55, 1.05, 5.0, KBX + 0.5, 0.75, 0.6, 42);
  V.render3D();
  ctx.save(); ctx.beginPath(); ctx.rect(0, 1160, W, H - 1160); ctx.clip(); V.blit(0, 520); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1160); ctx.clip();
  viewPyramid(t); ctx.globalAlpha = 0.9; V.blit(0, -300); ctx.globalAlpha = 1; ctx.restore();
  ctx.strokeStyle = '#ffe14d'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 1160); ctx.lineTo(W, 1160); ctx.stroke();
  return {
    grade: null, bloom: 0.25, vig: 0.35,
    after: () => {
      pollCards(t, true);
      const py = lerp(2250, 1250, easeOut(seg(t, S3.M, S3.M + 0.35)));
      const sq = pressed ? 1 - 0.12 * Math.exp(-(t - PRESS3) * 9) * Math.cos((t - PRESS3) * 30) : 1;
      ctx.save(); ctx.translate(540, py); ctx.scale(1 / sq, sq);
      if (!pressed) { ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 10); rr(-400, -95, 800, 190, 20); fs(null, 10, '#ffffff'); ctx.restore(); }
      rr(-380, -80, 760, 160, 14); fs(pressed ? '#3a3a4a' : '#ff1a3c', 9);
      rr(-380, -80, 760, 60, [14, 14, 0, 0]); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
      outlinedText(pressed ? 'ТЫ С НАМИ!' : 'ПОДПИСАТЬСЯ', 0, 6, 70, '#ffffff', { stroke: 14 });
      ctx.restore();
      if (pressed) { burst(t, PRESS3, 540, py, 22, ['#ffe14d', '#ff1a3c', '#ffffff', '#5fe43c'], 330, 1.2, 24, 0.8); confetti(t, PRESS3, 23, 1.8); }
      heartsUp(t, 46.95, 600, 1500, 6, 41);
      popWord(t, 46.9, 0.6, 'ХРУМ!', 820, 1480, 90, '#ffffff', 0.08);
      const ck = backOut(seg(t, S3.M + 0.3, S3.M + 0.6)); if (ck > 0) { ctx.save(); ctx.translate(560, 1840); ctx.scale(ck, ck); outlinedText('ПОДПИСКА = КОСТОЧКА', 0, 0, 52, '#ffe14d', { stroke: 13 }); ctx.restore(); }
      if (t > 47.0) { const bob = Math.abs(Math.sin(t * 7)) * 26; ctx.save(); ctx.translate(110 - bob * 0.6, 1760 + bob); ctx.rotate(0.6); ctx.scale(0.8, 0.8); ctx.beginPath(); ctx.moveTo(-34, -110); ctx.lineTo(34, -110); ctx.lineTo(34, -30); ctx.lineTo(74, -30); ctx.lineTo(0, 50); ctx.lineTo(-74, -30); ctx.lineTo(-34, -30); ctx.closePath(); fs('#ffe14d', 8); ctx.restore(); }
    },
  };
}

// ---------- frame ----------
function renderDay3(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  V.setT(t); V.hideAll(); V.setShake(shakeAmt(t));
  let zoom = 1; for (const f of FLASH3) { const a = t - f; if (a >= 0 && a < 0.35) zoom = Math.max(zoom, 1 + 0.06 * (1 - easeOut(a / 0.35))); }
  ctx.translate(540, 960); ctx.scale(zoom, zoom); ctx.translate(-540, -960);
  const o = t < S3.B ? sA(t) : t < S3.C ? sB(t) : t < S3.D ? sC(t) : t < S3.E ? sD(t) : t < S3.F ? sE(t) : t < S3.G ? sF(t) : t < S3.H ? sG(t) : t < S3.I ? sH(t) : t < S3.J ? sI(t) : t < S3.K ? sJ(t) : t < S3.K2 ? sK(t) : t < S3.L ? sK2(t) : t < S3.M ? sL(t) : sM(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  post(t, { grade: o.grade, bloom: o.bloom ?? 0.32, vig: o.vig ?? 0.5 });
  for (const f of FLASH3) { const a = t - f; if (a >= 0 && a < 0.16) { ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - a / 0.16)})`; ctx.fillRect(0, 0, W, H); } }
  { const a = t - PARRY; if (a >= 0 && a < 0.12) { ctx.fillStyle = `rgba(255,255,230,${0.8 * (1 - a / 0.12)})`; ctx.fillRect(0, 0, W, H); } }
  if (o.after) o.after();
  hud3(t);
  if (t < S3.M) subtitle3(t);
}
window.renderAt = T => renderDay3(Math.min(T, (typeof WARP3 !== 'undefined' ? WARP3[WARP3.length - 1][0] : 49.5) - 0.001));
window.READY = true;
