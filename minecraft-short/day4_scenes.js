// День 4 scenes in the voxel world. Times are final-timeline seconds (see S4, PLAN4 and the event constants in day4.js).
import './day4_vox.js';
const V = window.VOX, TH = V.THREE;
const { hero, kubik, pigs, run } = V;
const PI = Math.PI;
const rnd = (a, b = 0, c = 0) => hash(a | 0, b | 0, c | 0);
const _w = new TH.Vector3();

V.plan(PLAN4); V.chopTree(CHOPS, FELL); V.finalizeHouse();
const HC = [V.HX0 + V.HW / 2, 0, (V.HZF + V.HZB) / 2 + 0.5];  // house centre (6.5, 0, -5.5)

// ---------- helpers ----------
function orbit(cx, cy, cz, r, ang, h, fov = 46, ty = cy) { V.cam(cx + Math.sin(ang) * r, h, cz + Math.cos(ang) * r, cx, ty, cz, fov); }
function sunRays(t, a, col = '255,200,120', glow = 0) {
  const d = V.MOOD.sunAt; if (!d) return; const c = V.camera.position, [x, y, ok] = V.toScreen(c.x + d.x * 300, c.y + d.y * 300, c.z + d.z * 300);
  if (!ok) return; godRays(x, y, t, a, col, 11); if (glow) sunGlow(x, y, 520, col, glow);
}
function walkTo(A, Bp, k) { return [lerp(A[0], Bp[0], k), lerp(A[1], Bp[1], k)]; }
const faceTo = (dx, dz) => Math.atan2(dx, dz);
function buildArm(t, rate = 3.2) { const ph = (t * rate) % 1; return -1.25 - Math.sin(ph * PI) * 0.75; }
function blocksPlaced(t) { let n = 0; for (const d of V.DYN) if (d.tIn >= 25 && d.tIn <= t && !d.water && d.type !== 'farmw' && d.type !== 'grass') n++; return n; }
function lights(t) {  // night lights: lanterns, windows and the fire
  const on = t >= 64.0; V.setLit(on);
  if (!on) return;
  const k = smooth(seg(t, 64.0, 64.6)), fl = 1 + 0.06 * Math.sin(t * 17) + 0.04 * Math.sin(t * 29);
  V.addLight(V.DOORX + 0.5, 2.6, V.HZF + 1.9, '#ffb060', 3.2 * k * fl, 9);
  V.addLight(HC[0], 2.6, HC[2], '#ffc070', 2.4 * k, 10);
  V.addLight(HC[0], 6.6, HC[2], '#ffc070', 2.0 * k, 10);
  V.addLight(V.HX0 - 0.4, 4.4, V.HZF + 1.5, '#ffb060', 1.6 * k, 7);
  V.addLight(V.HX0 + V.HW + 0.4, 4.4, V.HZF + 1.5, '#ffb060', 1.6 * k, 7);
}
function campfire(t, k = 1) {
  const [fx, , fz] = V.FIRE;
  V.fire(fx, 0.05, fz, 0.7, 1.05, t, 1.1 * k, 7);
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.4; V.cube(fx + Math.cos(a) * 0.32, 0.12, fz + Math.sin(a) * 0.32, [0.62, 0.16, 0.16], '#5a3a1e', true, 0); }
  for (let i = 0; i < 6; i++) { const ph = (t * 0.6 + rnd(i, 81) ) % 1; V.cube(fx + (rnd(i, 82) - 0.5) * 0.6 + Math.sin(t * 3 + i) * 0.1, 0.4 + ph * 3.2, fz + (rnd(i, 83) - 0.5) * 0.6, 0.035, '#ffd070'); }
  V.addLight(fx, 1.2, fz, '#ff9a40', 5.0 * k * (1 + 0.1 * Math.sin(t * 21) + 0.07 * Math.sin(t * 33)), 14);
}
function pigsIdle(t, inPen) {
  const spots = inPen ? [[-6.8, -6.2, 0.6], [-4.0, -7.4, -0.9], [-5.2, -4.6, 2.6]] : [[-3, 6, 0.4], [-1.5, 7.3, -0.6], [-4.4, 7.6, 1.2]];
  pigs.forEach((p, i) => { const [x, z, ry] = spots[i]; V.pigPose(p, { x: x + Math.sin(t * 0.3 + i) * 0.15, z, ry: ry + Math.sin(t * 0.5 + i * 2) * 0.2, headX: Math.sin(t * 2 + i) > 0.6 ? 0.5 : 0, headY: Math.sin(t * 0.7 + i) * 0.3 }, t); });
}
function heroBuild(t, x, z, ry, look = 0) { V.heroPose({ x, z, ry, armR: buildArm(t), armL: -0.1, head: look, headX: -0.15, expr: 'happy' }, t); }

// ---------- A: the cave, and no ----------
function sA(t) {
  V.mood('day');
  const cx = V.CAVEX + 1.5, turn = smooth(seg(t, 3.4, 4.3)), leave = seg(t, 6.3, 8.0);
  // eyes in the dark
  V.eyes.visible = !((t % 2.7) > 2.55) && t < 6.6; V.eyes.position.x = cx + Math.sin(t * 0.7) * 0.25;
  const hx = cx - 0.2 - leave * 4.5, ry = leave > 0 ? -PI / 2 : lerp(PI, 0.3, turn);
  const w = leave > 0 ? run(t, 10, 0.7) : {};
  const shrug = seg(t, 4.4, 5.0) * (1 - seg(t, 5.6, 6.0));
  V.heroPose({ x: hx, z: 3.4, ry, ...w, lean: leave > 0 ? 0.08 : 0, armR: w.armR ?? -0.15 - shrug * 0.6, armL: w.armL ?? -0.15 - shrug * 0.6, armRz: shrug * 0.5, armLz: -shrug * 0.5, head: leave > 0 ? 0 : Math.sin(t * 9) * 0.25 * seg(t, 4.3, 4.5) * (1 - seg(t, 5.2, 5.5)), expr: t < 3.4 ? 'worried' : 'happy' }, t);
  const kw = leave > 0 ? 1 : 0;
  V.wolfPose({ x: cx + 1.3 - Math.max(0, leave - 0.08) * 4.6, z: 3.2, ry: kw ? -PI / 2 : PI + 0.3, run: kw, sit: !kw && t < 6.3, tail: kw ? 2.2 : 1.5, wag: kw, expr: t < 3.4 ? 'sad' : 'happy', headX: kw ? 0 : -0.2 }, t);
  V.focus(cx, 0, 1, 12);
  const k = smooth(seg(t, 0, 7.0)), k2 = smooth(seg(t, 5.8, 8.0));
  V.cam(lerp(cx + 1.0, cx + 0.5, k) - k2 * 2.8, lerp(2.4, 1.8, k), lerp(11.5, 9.0, k), lerp(cx + 0.2, cx - 1.6, k2), lerp(1.6, 1.4, k), lerp(-1, 0.6, k2), 46);
  V.render3D(); V.blit();
  return { bloom: 0.3, vig: 0.5 };
}
// ---------- B: the valley, golden hour ----------
function sB(t) {
  V.mood('gold');
  const k = smooth(seg(t, S4.B, S4.B2));
  // hero and Kubik walk the path toward the plot
  const hx = lerp(26, 20, seg(t, S4.B, S4.B2)), w = run(t, 9, 0.6);
  V.heroPose({ x: hx, z: 6.5, ry: -PI / 2, ...w, lean: 0.06, expr: 'happy' }, t);
  V.wolfPose({ x: hx - 1.5, z: 7.3, ry: -PI / 2, run: 1, tail: 2.3, wag: 1, expr: 'happy', tongue: 1 }, t);
  V.focus(16, 0, -4, 26); V.fx({ aperture: 0.00012 });
  V.cam(lerp(27, 21, k), lerp(9, 6.0, k), lerp(14, 10.5, k), lerp(8, 6, k), lerp(2.5, 3.5, k), -42, 52);
  V.render3D(); V.blit();
  return { bloom: 0.45, vig: 0.45, grade: '#ffb060', gradeA: 0.35, after: () => sunRays(t, 0.14, '255,200,130', 0.22) };
}
function sB2(t) {
  V.mood('gold');
  const k = smooth(seg(t, S4.B2, S4.C));
  V.focus(8, 0, -26, 28); V.fx({ aperture: 0.0001 });
  V.cam(lerp(4, 14, k), lerp(5.5, 6.5, k), lerp(-6, -9, k), lerp(-12, -4, k), lerp(6.5, 7.5, k), -64, 58);
  V.render3D(); V.blit();
  return { bloom: 0.5, vig: 0.45, grade: '#ffa050', gradeA: 0.4, after: () => sunRays(t, 0.16, '255,195,120', 0.25) };
}
// ---------- C: the plot, Kubik fetches planks ----------
function sC(t) {
  V.mood('morning');
  const g = seg(t, 15.8, 16.5) * (1 - seg(t, 17.0, 17.4));
  V.heroPose({ x: 6.5, z: 1.4, ry: g > 0 ? PI + 0.3 : PI, armR: -0.2 - g * 1.6, armRz: g * 0.4, armL: -0.1, head: g * 0.3, expr: 'happy' }, t);
  // Kubik runs off left and comes back with a plank
  const out = seg(t, 17.6, 18.25), back = seg(t, 18.35, 19.3);
  let kx = 8.2, kz = 2.0, kry = PI, kr = 0;
  if (t >= 17.6 && t < 18.35) { kx = lerp(8.2, -4, out); kz = lerp(2.0, 3.5, out); kry = -PI / 2; kr = 1; }
  else if (t >= 18.35) { kx = lerp(-4, 7.8, back); kz = lerp(3.5, 2.2, back); kry = back < 1 ? PI / 2 : PI; kr = back < 1 ? 1 : 0; }
  V.wolfPose({ x: kx, z: kz, ry: kry, run: kr, sit: !kr && t < 17.6, tail: 2.3, wag: 1, expr: 'happy', tongue: t < 17.6 }, t);
  V.kubikPlank.visible = t >= 18.35;
  V.focus(5, 0, -6, 18);
  const k = smooth(seg(t, S4.C, S4.D));
  V.cam(lerp(7.6, 7.3, k), lerp(3.0, 2.6, k), lerp(7.8, 6.8, k), lerp(6.0, 6.2, k), lerp(1.6, 1.5, k), -12, 52);
  V.render3D(); V.blit();
  return { bloom: 0.35, vig: 0.45, grade: '#ffd0a0', gradeA: 0.25, after: () => sunRays(t, 0.12, '255,225,170') };
}
// ---------- D: chopping the first tree ----------
function sD(t) {
  V.mood('morning');
  const [tx, tz] = V.CHOP, cx = tx + 0.5, cz = tz + 0.5;
  // axe swings land on the chop times
  let arm = -0.7, hit = 99;
  for (const c of CHOPS) { const a = t - c; if (a > -0.32 && a < 0.12) { arm = a < 0 ? lerp(-0.9, -2.9, seg(a, -0.32, -0.18)) - (a > -0.18 ? lerp(0, -2.2, seg(a, -0.18, 0)) : 0) : -0.7; } if (a >= 0) hit = Math.min(hit, a); }
  if (t < CHOPS[0] - 0.32) arm = -0.6;
  const done = t > FELL + 0.4;
  V.heroPose({ x: cx + 0.15, z: cz + 1.35, ry: PI + 0.08, armR: done ? -0.3 : arm, armL: -0.25, item: 'axe', itemX: -0.4, lean: hit < 0.1 ? 0.12 : 0, expr: done ? 'happy' : 'determined' }, t);
  V.wolfPose({ x: cx + 2.2, z: cz + 1.4, ry: -PI / 2 - 0.5, sit: 1, tail: 2.3, wag: t > FELL, expr: 'happy', tongue: t > FELL }, t);
  V.kubikPlank.visible = false;
  // chips at each hit, then the tree bursts into drops
  CHOPS.forEach((c, i) => V.spray(t, c, cx, 0.6, cz + 0.55, 8, 40 + i, { cols: ['#7a5230', '#b8945a', '#5f4126'], size: 0.09, speed: 2.5, up: 2.5, life: 0.5, floor: 0.05, lit: 1 }));
  V.spray(t, FELL, cx, 4.4, cz, 60, 51, { cols: ['#3e7d2b', '#57a03b', '#4b9033', '#2f6424'], size: 0.12, speed: 3.2, up: 2, g: 5, life: 1.4, floor: 0.05, lit: 1 });
  V.spray(t, FELL, cx, 1.8, cz, 22, 52, { cols: ['#7a5230', '#b8945a'], size: 0.12, speed: 2.2, up: 1.5, g: 9, life: 0.9, floor: 0.05, lit: 1 });
  for (let i = 0; i < 5; i++) {
    const d = V.DROPS[i], a = t - FELL - 0.05 * i; if (a < 0 || a > 1.6) continue;
    d.visible = true; const sx = cx + (rnd(i, 91) - 0.5) * 1.2, sy = 0.6 + i * 0.8, sz = cz + (rnd(i, 92) - 0.5) * 1.2;
    const fly = seg(a, 0.9, 1.5), bob = Math.sin(t * 4 + i) * 0.06;
    const hx = cx + 0.15, hy = 1.0, hz = cz + 1.35;
    const py = a < 0.9 ? Math.max(0.2 + bob, sy - 8 * a * a) : lerp(0.2, hy, easeIn(fly));
    d.position.set(lerp(sx, hx, easeIn(fly)), py, lerp(sz, hz, easeIn(fly))); d.rotation.set(0, t * 2 + i, 0); d.scale.setScalar(0.28 * (1 - fly * 0.7));
  }
  V.focus(cx, 0, cz, 12);
  const k = smooth(seg(t, S4.D, S4.E)), sh = hit < 0.12 ? (0.12 - hit) * 0.4 : 0;
  V.setShake(sh);
  V.cam(lerp(cx + 5.6, cx + 4.6, k), lerp(1.9, 1.7, k), lerp(cz + 7.4, cz + 6.4, k), cx + 0.3, lerp(2.6, 2.2, k), cz + 0.8, 54);
  V.render3D(); V.blit();
  return { bloom: 0.35, vig: 0.45, grade: '#ffd8a8', gradeA: 0.2, after: () => {
    CHOPS.slice(2).forEach((c, i) => popWord(t, c, 0.45, 'ТУК!', 760 - i * 40, 760 + i * 70, 84, '#ffe14d', 0.08 - i * 0.06));
  } };
}
// ---------- E: foundation and walls ----------
function sE(t) {
  V.mood('day');
  const k = seg(t, S4.E, S4.F);
  heroBuild(t, 1.2, -1.2, faceTo(HC[0] - 1.2, HC[2] + 1.2), 0.2);
  V.wolfPose({ x: 0.2, z: 0.4, ry: 0.9, sit: 1, tail: 2.3, wag: 1, expr: 'happy', tongue: 1 }, t);
  pigsIdle(t, false);
  V.focus(HC[0], 0, HC[2], 14);
  if (ST < 29.0) { const a = smooth(seg(t, S4.E, 29.0)); V.cam(lerp(14.5, 13.0, a), lerp(3.2, 4.2, a), lerp(4.5, 3.0, a), HC[0], 0.9, HC[2], 50); }
  else { const a = smooth(seg(t, 29.0, S4.F)); orbit(HC[0], 2, HC[2], lerp(15.5, 16.5, a), lerp(0.85, 0.2, a), lerp(6, 8.5, a), 48, lerp(1.8, 2.8, a)); }
  V.render3D(); V.blit();
  return { bloom: 0.32, vig: 0.42, after: () => sunRays(t, 0.08, '255,235,190') };
}
// ---------- F: the second floor, a bedroom with a lake view ----------
function sF(t) {
  V.mood('day');
  pigsIdle(t, false);
  V.focus(HC[0], 4, HC[2], 14);
  if (ST < 36.3) {
    heroBuild(t, 4.5, -6.0, faceTo(0, -1), 0);
    V.hero.root.position.y = 6;  // standing on the new floor
    const a = smooth(seg(t, S4.F, 36.3)); orbit(HC[0], 5, HC[2], 17, lerp(-0.5, -0.15, a), lerp(10.5, 12.5, a), 48, lerp(4.5, 5.0, a));
  } else {
    // inside the bedroom: the hero looks out over the lake
    V.heroPose({ x: 6.0, z: -7.2, ry: PI + 0.15, armR: -0.1, armL: -0.1, headX: -0.1, expr: 'happy' }, t); V.hero.root.position.y = 6;
    const a = smooth(seg(t, 36.3, S4.G)); V.cam(lerp(8.6, 7.4, a), lerp(8.6, 8.0, a), lerp(-3.4, -4.2, a), lerp(6.2, 6.6, a), lerp(5.4, 5.8, a), -26, 62);
  }
  V.render3D(); V.blit();
  return { bloom: 0.36, vig: 0.42, after: () => sunRays(t, 0.08, '255,235,190') };
}
// ---------- G: roof, windows, door and lanterns ----------
function sG(t) {
  V.mood('day');
  pigsIdle(t, false);
  V.wolfPose({ x: 4.6, z: 0.2, ry: PI * 0.9, sit: 1, tail: 2.3, wag: 1, expr: 'happy', tongue: 1 }, t);
  if (ST < 42.9) {
    heroBuild(t, 8.5, -0.6, faceTo(-2, -5), 0);
    V.focus(HC[0], 4, HC[2], 15);
    const a = smooth(seg(t, S4.G, 42.9)); orbit(HC[0], 5, HC[2], lerp(19, 17, a), lerp(0.75, 0.45, a), lerp(13, 9.5, a), 50, lerp(6, 5, a));
  } else {
    V.heroPose({ x: 8.6, z: -0.4, ry: faceTo(-2, -1), armR: buildArm(t, 2.2), armL: -0.1, head: 0.3, expr: 'happy' }, t);
    V.focus(V.DOORX, 2, V.HZF, 10);
    const a = smooth(seg(t, 42.9, S4.G2)); V.cam(lerp(10.0, 9.2, a), lerp(2.6, 2.9, a), lerp(4.2, 3.6, a), V.DOORX + 0.6, 2.6, V.HZF, 46);
  }
  V.render3D(); V.blit();
  return { bloom: 0.36, vig: 0.42 };
}
function sG2(t) {
  V.mood('day');
  const a = smooth(seg(t, S4.G2, S4.H));
  V.heroPose({ x: V.DOORX + 0.5, z: 1.0, ry: PI, armR: -2.6 * seg(t, 45.0, 45.4) * (1 - seg(t, 46.3, 46.8)), armL: -2.6 * seg(t, 45.0, 45.4) * (1 - seg(t, 46.3, 46.8)), expr: 'happy' }, t);
  V.wolfPose({ x: V.DOORX + 2.0, z: 1.6, ry: PI, sit: 1, tail: 2.3, wag: 1, expr: 'happy', tongue: 1 }, t);
  pigsIdle(t, false);
  V.focus(HC[0], 2, HC[2] - 4, 20);
  V.cam(HC[0] + lerp(1.5, 3, a), lerp(3.5, 10.5, a), lerp(10, 20, a), HC[0], lerp(4, 3.5, a), lerp(-6, -10, a), 50);
  V.render3D(); V.blit();
  return { bloom: 0.36, vig: 0.42, after: () => sunRays(t, 0.08, '255,235,190') };
}
// ---------- H: the farm ----------
function sH(t) {
  const tl = seg(t, 50.2, 53.0);  // growth timelapse: the light breathes a little
  V.mood('day', 'morning', Math.sin(tl * PI) * 0.6);
  const fx = (V.FX0 + V.FX1 + 1) / 2, fz = (V.FZ0 + V.FZ1 + 1) / 2;
  const hoeing = t < PLAN4.hoe1 + 0.1, seeding = t >= PLAN4.seed0 - 0.1 && t < PLAN4.seed1 + 0.2;
  const dig = t >= DIG4[0] && t < DIG4[1];
  const scold = seg(t, 51.8, 52.1) * (1 - seg(t, 53.2, 53.5));
  const hxm = lerp(V.FX1 + 1.4, V.FX1 + 1.2, seg(t, S4.H, 50));
  V.heroPose({ x: hxm, z: lerp(V.FZ0 + 1, V.FZ1 - 0.5, seg(t, PLAN4.hoe0, PLAN4.hoe1)), ry: -PI / 2 + (dig ? 0.6 : 0),
    armR: hoeing ? -1.0 - Math.abs(Math.sin(t * 13)) * 0.9 : seeding ? buildArm(t, 4) : -0.3 - scold * 2.2, armL: -0.15, item: hoeing ? 'hoe' : null, itemX: -0.6,
    head: dig ? 0.5 : 0, expr: dig ? (t < 52.4 ? 'surprised' : 'happy') : 'happy' }, t);
  // Kubik digs in the front row
  const kx = V.FX0 + 4.5, kz = V.FZ1 + 0.4;
  if (dig) {
    V.wolfPose({ x: kx, z: kz + 0.4, ry: PI + 0.2, pitch: 0.35, headX: 0.5, tail: 2.5, wag: 1, expr: 'happy' }, t);
    kubik.legs[0].rotation.x = Math.sin(t * 26) * 1.0; kubik.legs[1].rotation.x = -Math.sin(t * 26) * 1.0;
    for (let i = 0; i < 6; i++) V.spray(t, DIG4[0] + i * 0.36, kx, 0.2, kz + 0.2, 10, 60 + i, { cols: ['#6e4a2e', '#4e3220', '#8b5e3c'], size: 0.08, speed: 1.6, up: 3.2, g: 12, life: 0.6, vz: 1.8, floor: 0.02, lit: 1 });
  } else V.wolfPose({ x: kx - 1.8, z: kz + 1.4, ry: PI / 2, sit: 1, tail: 2.3, wag: 1, expr: 'happy', tongue: 1 }, t);
  // seeds and growth sparkle
  if (t > PLAN4.ripe) for (let i = 0; i < 14; i++) { const ph = (t * 0.5 + rnd(i, 71)) % 1; V.cube(V.FX0 + rnd(i, 72) * 7, 0.3 + ph * 1.6, V.FZ0 + rnd(i, 73) * 7, 0.05 * (1 - ph), '#fff6a0'); }
  pigsIdle(t, false);
  V.focus(fx, 0, fz, 10);
  if (ST < 53.9) { const a = smooth(seg(t, S4.H, 53.9)); V.cam(lerp(23.5, 22.5, a), lerp(5.2, 4.0, a), lerp(2.8, 2.0, a), fx, 0.3, fz - 0.6, 48); }
  else { const a = smooth(seg(t, 53.9, S4.I)); V.cam(lerp(V.FX1 + 2.6, V.FX1 + 1.2, a), 0.95, lerp(V.FZ1 + 2.6, V.FZ1 + 2.2, a), fx - 1, 0.55, fz - 1, 44); }
  V.render3D(); V.blit();
  return { bloom: 0.36, vig: 0.42, after: () => { if (t > 49.4 && t < 50.8) popWord(t, 49.5, 1.2, '+ МОРКОВКА', 300, 640, 70, '#ff9a2a', -0.05); if (t > 50.2 && t < 51.6) popWord(t, 50.3, 1.2, '+ ПШЕНИЦА', 760, 760, 70, '#ffe14d', 0.05); } };
}
// ---------- I: the pig pen ----------
const PIG_PATH = i => [[-3 - i * 1.4, 6.5 + i * 0.6], [-5.5 + i * 0.3, 1.4 + i * 1.0], [-5.5, -2.0], [[-6.8, -6.2], [-4.0, -7.4], [-5.2, -4.6]][i]];
function along(P, k) { const n = P.length - 1, s = Math.min(n - 1e-6, Math.max(0, k * n)), i = Math.floor(s), f = s - i; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f), Math.atan2(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])]; }
function sI(t) {
  V.mood('day');
  // the hero leans over the back fence with a carrot
  const callk = seg(t, 57.7, 58.1);
  V.heroPose({ x: -5.5, z: V.PZ0 - 1.1, ry: 0, armR: -1.2 * callk - Math.sin(t * 6) * 0.15 * callk, armL: -0.2, item: t > 57.6 ? 'carrot' : null, itemX: -0.4, expr: 'happy', head: Math.sin(t * 1.3) * 0.2 }, t);
  V.wolfPose({ x: -3.0, z: V.PZ0 - 1.6, ry: -0.3, sit: 1, tail: 2.3, wag: 1, expr: 'happy', tongue: 1 }, t);
  pigs.forEach((p, i) => {
    const k = seg(t, 57.9 + i * 0.35, 60.9 + i * 0.3);
    if (k <= 0) { const [x, z] = PIG_PATH(i)[0]; V.pigPose(p, { x, z, ry: 0.4 * i, headX: 0.4 * (Math.sin(t * 2 + i) > 0.5 ? 1 : 0) }, t); return; }
    const [x, z, ry] = along(PIG_PATH(i), easeOut(k));
    const eat = k >= 1 && t > 61.6;
    V.pigPose(p, { x, z, ry: k >= 1 ? PI : ry, walk: k < 1, ph: i * 2, headX: eat ? 0.45 + Math.abs(Math.sin(t * 10 + i)) * 0.2 : -0.1 }, t);
  });
  V.focus(-5.5, 0, -5, 12);
  const a = smooth(seg(t, S4.I, S4.J));
  V.cam(lerp(-0.5, -2.5, a), lerp(6.5, 5.0, a), lerp(7.5, 6.0, a), -5.5, 0.6, lerp(-4.5, -5.5, a), 48);
  V.render3D(); V.blit();
  return { bloom: 0.34, vig: 0.42, after: () => {
    if (t > 61.7) heartsUp(t, 61.8, 470, 1090, 5, 44);
    const k = backOut(seg(t, 57.7, 58.0)) * (1 - seg(t, 60.6, 60.9)); if (k > 0) { const [x, y, ok] = V.toScreen(-5.5, 2.7, V.PZ0 - 1.1); if (ok) { ctx.save(); ctx.translate(x, y - 30); ctx.scale(k, k); rr(-30, -30, 60, 60, 14); fs('rgba(18,22,44,0.85)', 5, '#ff9a2a'); outlinedText('!', 0, 3, 44, '#ff9a2a', { stroke: 8 }); ctx.restore(); } }
  } };
}
// ---------- J: the reveal at sunset ----------
function sJ(t) {
  V.mood('dusk');
  lights(t);
  V.heroPose({ x: V.DOORX + 0.2, z: 2.0, ry: PI + 0.2, armR: -0.15, armL: -0.15, head: Math.sin(t * 0.6) * 0.2, expr: 'happy' }, t);
  V.wolfPose({ x: V.DOORX + 1.6, z: 2.5, ry: PI - 0.2, sit: 1, tail: 2.3, wag: 1, expr: 'happy' }, t);
  pigsIdle(t, true);
  V.focus(HC[0], 2, HC[2], 16);
  const a = smooth(seg(t, S4.J, S4.J2));
  orbit(HC[0], 3, HC[2], lerp(25, 21, a), lerp(-0.38, 0.3, a), lerp(2.6, 8.0, a), 46, lerp(5.6, 4.8, a));
  V.render3D(); V.blit();
  return { bloom: 0.5, vig: 0.5, grade: '#ff9a6a', gradeA: 0.3, bth: 0.75, after: () => sunRays(t, 0.14, '255,160,110', 0.35) };
}
function sJ2(t) {
  V.mood('dusk', 'night', seg(t, S4.J2, S4.K) * 0.45);
  lights(t);
  pigsIdle(t, true);
  V.heroPose({ x: V.PIER[0] + 1, z: V.PZE + 0.6, ry: 0.1, armR: -0.1, armL: -0.1, expr: 'happy' }, t); V.hero.root.position.y = 0;
  V.wolfPose({ x: V.PIER[0] + 0.1, z: V.PZE + 1.0, ry: 0.2, sit: 1, tail: 2.3, wag: 1, expr: 'happy' }, t);
  V.focus(HC[0], 2, HC[2] - 6, 18);
  const a = smooth(seg(t, S4.J2, S4.K));
  V.cam(lerp(14, 4, a), lerp(1.2, 1.6, a), lerp(-30, -28, a), HC[0], lerp(4.2, 3.8, a), HC[2], 48);
  V.render3D(); V.blit();
  return { bloom: 0.55, vig: 0.5, grade: '#ff8a6a', gradeA: 0.25, bth: 0.72 };
}
// ---------- K: night by the fire ----------
function sitHero(t, x, z, ry, o = {}) { V.heroPose({ x, z, ry, legR: -1.45, legL: -1.4, armR: o.armR ?? -0.7, armL: o.armL ?? -0.6, headX: o.headX ?? 0, head: o.head ?? 0, expr: o.expr || 'happy' }, t); V.hero.root.position.y = (o.y ?? 1) - 0.75; }
function sK(t) {
  V.mood('night');
  lights(t); campfire(t);
  const [fx, , fz] = V.FIRE;
  sitHero(t, fx - 1.6, fz - 0.6, PI / 2 + 0.25, { head: Math.sin(t * 0.5) * 0.15 });
  V.wolfPose({ x: fx + 0.2, z: fz + 1.6, ry: PI + 0.4, sit: 1, tail: 2.0, expr: 'happy' }, t);
  pigsIdle(t, true);
  V.fireflies(t, fx - 3, fz + 3, 26, 9);
  V.focus(fx, 0, fz, 10);
  const a = smooth(seg(t, S4.K, S4.K2));
  V.cam(lerp(fx + 4.6, fx + 3.6, a), lerp(2.0, 1.6, a), lerp(fz + 5.0, fz + 4.0, a), fx - 1.5, lerp(1.6, 1.3, a), fz - 2.5, 50);
  V.render3D(); V.blit();
  return { bloom: 0.55, vig: 0.55, bth: 0.7, grade: '#6a7ad8', gradeA: 0.2 };
}
function sK2(t) {
  V.mood('night');
  const cx = V.CAVEX + 1.5;
  V.eyes.visible = !((t % 1.9) > 1.75); V.eyes.position.x = cx + Math.sin(t * 0.9) * 0.2;
  V.focus(cx, 0, 0, 10);
  const a = smooth(seg(t, S4.K2, S4.L));
  V.cam(cx + 0.6, lerp(1.6, 1.5, a), lerp(10, 6.5, a), cx, 1.5, -2, 40);
  V.render3D(); V.blit();
  return { bloom: 0.4, vig: 0.65, bth: 0.75, grade: '#4050a0', gradeA: 0.3 };
}
// ---------- L: the poll ----------
function sL(t) {
  V.mood('night');
  lights(t); campfire(t, 0.95);
  const [fx, , fz] = V.FIRE, wave = seg(t, 84.2, 84.5) * (1 - seg(t, 85.4, 85.8));
  sitHero(t, fx - 1.6, fz - 0.6, PI / 2 + 0.6, { head: 0.35, armR: -0.7 - wave * 1.6 - Math.sin(t * 12) * 0.25 * wave });
  V.wolfPose({ x: fx + 0.2, z: fz + 1.6, ry: PI + 0.4, sit: 1, tail: 2.3, wag: 1, expr: 'happy', tongue: 1 }, t);
  pigsIdle(t, true);
  V.fireflies(t, fx - 2, fz - 2, 24, 13);
  V.focus(fx - 2, 0, fz + 2, 14);
  const a = smooth(seg(t, S4.L, S4.END));
  V.cam(lerp(fx + 5.5, fx + 3.0, a), lerp(2.6, 2.2, a), lerp(fz - 7.5, fz - 6.8, a), lerp(fx - 3.5, fx - 3.0, a), lerp(5.6, 5.2, a), fz + 5, 52);
  V.render3D(); V.blit();
  return { bloom: 0.5, vig: 0.55, bth: 0.72, after: () => pollCards(t) };
}
function pollCards(t) {
  ctx.fillStyle = `rgba(8,8,28,${0.35 * seg(t, S4.L, S4.L + 0.4)})`; ctx.fillRect(0, 0, W, 1200);
  const tk = backOut(seg(t, S4.L + 0.05, S4.L + 0.4));
  if (tk > 0) {
    ctx.save(); ctx.translate(540, 380); ctx.scale(tk, tk); ctx.rotate(Math.sin(t * 2.4) * 0.015);
    outlinedText('НРАВИТСЯ', 0, -70, 104, '#ffffff');
    outlinedText('СПОКОЙНЫЙ', 0, 40, 84, '#ffe14d');
    outlinedText('МАЙНКРАФТ?', 0, 135, 84, '#ffe14d');
    ctx.restore();
  }
  const bl = Math.floor(t * 2.5) % 2;
  const a1 = (t >= YES4[0] && t < YES4[1] + 0.1) || (t >= 84.2 && bl === 0), a2 = (t >= NO4[0] && t < NO4[1] + 0.1) || (t >= 84.2 && bl === 1);
  pollCard4(t, 760, '#2f9a3a', 'ДА', 'ПОДПИСКА', 77.15, a1, () => bellIcon(330, 4, 0.95, t, a1), 0.015);
  pollCard4(t, 1050, '#d8343c', 'НЕТ', 'ЛАЙК', 77.45, a2, () => thumbIcon(330, 4, 0.95), -0.015);
}

// ---------- frame ----------
const DISSOLVE = 0.5;
let mixC, ST = 0;  // ST picks the shot inside a scene, so the outgoing shot of a dissolve stays itself
function scene(t) {
  return t < S4.B ? sA : t < S4.B2 ? sB : t < S4.C ? sB2 : t < S4.D ? sC : t < S4.E ? sD : t < S4.F ? sE : t < S4.G ? sF : t < S4.G2 ? sG
    : t < S4.H ? sG2 : t < S4.I ? sH : t < S4.J ? sI : t < S4.J2 ? sJ : t < S4.K ? sJ2 : t < S4.K2 ? sK : t < S4.L ? sK2 : sL;
}
function renderDay4(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  V.setT(t); V.hideAll(); V.setShake(0); V.update(t);
  ST = t; const o = scene(t)(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  post(t, { grade: o.grade, gradeA: o.gradeA, bloom: (o.bloom ?? 0.32) * 0.5, vig: o.vig ?? 0.5, bth: o.bth });
  // dissolve: the outgoing shot keeps moving and fades out over the new one
  for (const f of CUTS4) {
    const a = t - f; if (a < 0 || a >= DISSOLVE) continue;
    if (!mixC) { mixC = document.createElement('canvas'); mixC.width = W; mixC.height = H; }
    mixC.getContext('2d').drawImage(cv, 0, 0);
    V.hideAll(); V.setShake(0); V.update(t);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ST = f - 0.001; const op = scene(ST)(t); ST = t; ctx.setTransform(1, 0, 0, 1, 0, 0);
    post(t, { grade: op.grade, gradeA: op.gradeA, bloom: (op.bloom ?? 0.32) * 0.5, vig: op.vig ?? 0.5, bth: op.bth });
    ctx.save(); ctx.globalAlpha = smooth(a / DISSOLVE); ctx.drawImage(mixC, 0, 0); ctx.restore();
  }
  { const a = seg(t, 0, 0.5); if (a < 1) { ctx.fillStyle = `rgba(0,0,0,${1 - a})`; ctx.fillRect(0, 0, W, H); } }
  if (o.after) o.after();
  hud4(t, blocksPlaced(t));
  subtitle4(t);
  { const a = seg(t, S4.END - 0.6, S4.END); if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, W, H); } }
}
window.renderAt = T => renderDay4(Math.min(T, (typeof WARP4 !== 'undefined' ? WARP4[WARP4.length - 1][0] : S4.END) - 0.001));
window.READY = true;
