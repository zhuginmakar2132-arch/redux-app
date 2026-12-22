// День 5 scenes in the voxel world. Times are final-timeline seconds (S5, EV5, L and E in day5.js).
import './day5_vox.js';
const V = window.VOX, TH = V.THREE;
const { hero, kubik, pigs, run } = V;
const PI = Math.PI;
const rnd = (a, b = 0, c = 0) => hash(a | 0, b | 0, c | 0);

// ---------- the world as day 4 left it: the house, farm and pen are finished ----------
{
  const P = {}; ['found0', 'found1', 'walls0', 'walls1', 'floor0', 'floor1', 'walls2', 'roof0', 'roof1', 'win0', 'win1', 'door', 'lamp0', 'pier0', 'pier1',
    'hoe0', 'hoe1', 'water', 'seed0', 'seed1', 'grow0', 'grow1', 'ripe', 'pen0', 'pen1', 'gate'].forEach((k, i) => { P[k] = -60 + i * 0.5; });
  V.plan(P); V.finalizeHouse();
}
const HC = [V.HX0 + V.HW / 2, 0, (V.HZF + V.HZB) / 2 + 0.5];
// ---------- the island: the cherry tree grows, flowers and lamp posts appear ----------
const TX = V.IX, TZ = V.IZ;  // trunk cell
const TREE = { logs: [], leaves: [] };
V.crop(TX, 0, TZ, 'sapling', null, EV5.plant + 0.25, EV5.plant + 0.25, EV5.plant + 0.7, Infinity);
const SAPLING = V.CROPS[V.CROPS.length - 1];
{
  const g0 = EV5.grow0, g1 = EV5.grow1;
  for (let y = 0; y <= 4; y++) V.dyn(TX, y, TZ, 'cherry', lerp(g0, g0 + 0.9, y / 4), Infinity, { pop: 0.25, drop: 0 });
  V.dyn(TX + 1, 4, TZ, 'cherry', g0 + 1.0, Infinity, { pop: 0.25, drop: 0 }); V.dyn(TX - 1, 5, TZ - 1, 'cherry', g0 + 1.1, Infinity, { pop: 0.25, drop: 0 });
  const L5 = [];
  for (let dy = 3; dy <= 7; dy++) {
    const r = dy === 3 ? 2 : dy <= 5 ? 3 : dy === 6 ? 2 : 1;
    for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
      if (dx === 0 && dz === 0 && dy <= 4) continue;
      const cr = Math.hypot(dx, dz); if (cr > r + 0.3) continue;
      if (cr > r - 0.6 && rnd(dx + 9, dy, dz + 9) > 0.62) continue;
      L5.push([TX + dx, dy, TZ + dz, Math.hypot(dx, (dy - 4.5) * 1.3, dz)]);
    }
  }
  // drooping petals at the rim
  for (const [dx, dz] of [[3, 0], [-3, 1], [0, 3], [1, -3], [-2, -2], [2, 2], [-3, -1], [2, -2]]) if (rnd(dx + 20, dz + 20) > 0.25) L5.push([TX + dx, 2, TZ + dz, 4.6]);
  L5.sort((a, b) => a[3] - b[3]);
  L5.forEach(([x, y, z], i) => TREE.leaves.push(V.dyn(x, y, z, 'cleaves', lerp(g0 + 0.8, g1, i / (L5.length - 1)), Infinity, { pop: 0.3, drop: 0 })));
}
const FLOWERS = [];
{
  const cells = [];
  for (let x = TX - 5; x <= TX + 5; x++) for (let z = TZ - 4; z <= TZ + 4; z++) { const d = V.islD(x, z); if (d < 0.74 && d > 0.22 && !(x === TX && z === TZ) && rnd(x, z, 33) > 0.35) cells.push([x, z]); }
  cells.sort((a, b) => rnd(a[0], a[1], 34) - rnd(b[0], b[1], 34));
  const tiles = ['poppy', 'allium', 'dandelion', 'cornflower', 'allium', 'poppy'];
  cells.slice(0, 16).forEach(([x, z], i) => { const t0 = lerp(EV5.flowers0, EV5.flowers1, i / 15); V.crop(x, 0, z, tiles[i % tiles.length], null, t0, t0, t0 + 0.35, Infinity); FLOWERS.push([x, z]); });
}
const LAMPS = [[TX - 3, TZ + 1], [TX + 3, TZ - 1], [TX + 1, TZ + 2]];
LAMPS.forEach(([x, z], i) => { const t0 = EV5.lamps0 + i * 0.3; V.fenceRing([[x, z]], t0, t0); V.lantern(x + 0.5, 1.25, z + 0.5, t0 + 0.1); });

// ---------- helpers ----------
function orbit(cx, cy, cz, r, ang, h, fov = 46, ty = cy) { V.cam(cx + Math.sin(ang) * r, h, cz + Math.cos(ang) * r, cx, ty, cz, fov); }
function sunRays(t, a, col = '255,200,120', glow = 0) {
  const d = V.MOOD.sunAt; if (!d) return; const c = V.camera.position, [x, y, ok] = V.toScreen(c.x + d.x * 300, c.y + d.y * 300, c.z + d.z * 300);
  if (!ok) return; godRays(x, y, t, a, col, 11); if (glow) sunGlow(x, y, 520, col, glow);
}
const faceTo = (dx, dz) => Math.atan2(dx, dz);
function sitHero(t, x, z, ry, o = {}) { V.heroPose({ x, z, ry, legR: -1.45, legL: -1.4, armR: o.armR ?? -0.7, armL: o.armL ?? -0.6, armRz: o.armRz ?? 0, headX: o.headX ?? 0, head: o.head ?? 0, item: o.item, itemX: o.itemX, expr: o.expr || 'happy' }, t); V.hero.root.position.y = (o.y ?? 1) - 0.75; }
function pigsIdle(t) {
  const spots = [[-6.8, -6.2, 0.6], [-4.0, -7.4, -0.9], [-5.2, -4.6, 2.6]];
  pigs.forEach((p, i) => { const [x, z, ry] = spots[i]; V.pigPose(p, { x: x + Math.sin(t * 0.3 + i) * 0.15, z, ry: ry + Math.sin(t * 0.5 + i * 2) * 0.2, headX: Math.sin(t * 2 + i) > 0.6 ? 0.5 : 0, headY: Math.sin(t * 0.7 + i) * 0.3 }, t); });
}
function houseLights(t, k = 1) {
  V.setLit(k > 0); if (k <= 0) return;
  V.addLight(V.DOORX + 0.5, 2.6, V.HZF + 1.9, '#ffb060', 3.0 * k, 9);
  V.addLight(HC[0], 2.6, HC[2], '#ffc070', 2.2 * k, 10);
}
function islandLights(t, k = 1) { if (k <= 0) return; LAMPS.forEach(([x, z], i) => V.addLight(x + 0.5, 1.5, z + 0.5, '#ffc070', 2.6 * k * (1 + 0.05 * Math.sin(t * 9 + i)), 7)); }
function petals(t, n = 26, k = 1) {  // pink petals drifting down from the canopy
  for (let i = 0; i < n * k; i++) {
    const ph = (t * 0.22 + rnd(i, 501) ) % 1, a = rnd(i, 502) * PI * 2, r = 0.5 + rnd(i, 503) * 3.2;
    const x = TX + 0.5 + Math.cos(a) * r + ph * 2.2 + Math.sin(t * 1.3 + i) * 0.25, z = TZ + 0.5 + Math.sin(a) * r + Math.cos(t * 1.1 + i) * 0.2, y = 5.6 - ph * 5.8;
    if (y > 0.05) V.cube(x, y, z, [0.07, 0.015, 0.07], rnd(i, 504) > 0.5 ? '#ffc0dc' : '#f4a0c4', true, t * 2 + i);
  }
}
function treeVisible(t) {  // the sapling hides once the trunk starts
  if (t >= EV5.grow0 + 0.15) SAPLING.m.visible = false;
}
// boat route: from the pier to the island's south shore
const B0 = [10.2, -17.0], B1 = [V.IX - 1.4, V.IZ + 4.3], BRY = faceTo(B1[0] - B0[0], B1[1] - B0[1]);
function boatAt(k) { return [lerp(B0[0], B1[0], k), lerp(B0[1], B1[1], k)]; }
function local(bx, bz, ry, lx, lz) { return [bx + Math.sin(ry) * lz + Math.cos(ry) * lx, bz + Math.cos(ry) * lz - Math.sin(ry) * lx]; }
function riders(t, bx, bz, row) {
  const [hx, hz] = local(bx, bz, BRY, 0, -0.45), [kx, kz] = local(bx, bz, BRY, 0, 0.95), by = V.WATER_Y - 0.05 + Math.sin(t * 1.7) * 0.03;
  const ph = t * 3.2, pull = row ? Math.sin(ph) : 0;
  sitHero(t, hx, hz, BRY, { y: by + 0.42, armR: row ? -1.2 - pull * 0.5 : -0.5, armL: row ? -1.2 - pull * 0.5 : -0.5, head: Math.sin(t * 0.5) * 0.2 });
  V.wolfPose({ x: kx, z: kz, ry: BRY, y: by + 0.12, sit: 1, tail: 2.3, wag: 1, expr: 'happy', tongue: 1, headY: Math.sin(t * 0.8) * 0.3 }, t);
}

// ---------- A: dawn on the balcony ----------
function sA(t) {
  V.mood('dawn');
  const st = seg(t, EV5.stretch, EV5.stretch + 0.5) * (1 - seg(t, EV5.stretch + 1.3, EV5.stretch + 1.8)), wv = seg(t, 2.3, 2.5) * (1 - seg(t, 3.3, 3.6));
  V.heroPose({ x: 6.5, z: -9.5, ry: PI, armR: -st * 2.9 - wv * 2.4 - Math.sin(t * 12) * 0.3 * wv, armL: -st * 2.9, armRz: wv * 0.3, headX: -st * 0.3, expr: 'happy' }, t); hero.root.position.y = 6;
  V.wolfPose({ x: 5.0, z: -10.6, ry: PI + 0.2, y: 6, sit: 1, tail: 2.3, wag: 1, expr: 'happy', tongue: 1 }, t);
  pigsIdle(t);
  V.focus(6.5, 4, -10, 14);
  if (ST < S5.A2) { const k = smooth(seg(t, 0, S5.A2 + 0.5)); V.cam(lerp(1.5, 4.5, k), lerp(1.4, 4.6, k), lerp(-33, -22, k), lerp(6.5, 6.5, k), lerp(5.5, 6.6, k), -9.5, lerp(40, 38, k)); V.fx({ aperture: 0.00012 }); }
  else { const k = smooth(seg(t, S5.A2, S5.B)); V.cam(lerp(8.2, 7.9, k), lerp(7.1, 7.0, k), lerp(-14.6, -14.0, k), 6.6, 8.3, -9.5, 42); }
  V.render3D(); V.blit();
  return { bloom: 0.5, vig: 0.45, grade: '#ffa070', gradeA: 0.3, after: () => { sunRays(t, 0.12, '255,190,130', 0.2); formatCard(t); } };
}
// ---------- B: fishing off the pier ----------
const BOB = [8.4, V.WATER_Y + 0.02, -24.6];
function fishing(t) {
  const cast = t - EV5.cast, landed = t >= EV5.land, caught = t >= EV5.catch;
  let arm = -0.9;
  if (cast > -0.5 && cast < 0) arm = lerp(-0.9, -2.7, smooth(seg(cast, -0.5, -0.15))); else if (cast >= 0 && cast < 0.25) arm = lerp(-2.7, -0.7, easeOut(cast / 0.25));
  const yank = seg(t, EV5.catch - 0.05, EV5.catch + 0.2); if (caught) arm = lerp(-0.8, -2.3, easeOut(yank)) + seg(t, EV5.catch + 0.5, EV5.catch + 0.9) * 0.6;
  const holdUp = seg(t, EV5.catch + 0.65, EV5.catch + 0.9);
  const expr = t > EV5.bite && t < EV5.catch ? 'surprised' : t >= EV5.catch ? 'happy' : 'normal';
  V.heroPose({ x: 8.0, z: -18.5, ry: PI, armR: holdUp > 0 ? lerp(arm, -2.8, holdUp) : arm, armL: holdUp > 0 ? -0.2 : -0.6, item: holdUp > 0.5 ? 'fish' : 'rod', itemX: -0.35, lean: t > EV5.bite && !caught ? 0.1 : 0, expr }, t);
  // the bobber: hangs by the tip, flies, floats, dips on the bite, then the fish comes out
  if (holdUp < 0.5) {
    let bx = BOB[0], by = BOB[1] + Math.sin(t * 2.4) * 0.02, bz = BOB[2];
    if (!landed) {
      const k = seg(t, EV5.cast, EV5.land);
      if (k <= 0) {  bx = 8.0; by = 1.6; bz = -19.6; }
      else { bx = lerp(8.0, BOB[0], k); bz = lerp(-19.6, BOB[2], k); by = lerp(1.9, BOB[1], k) + Math.sin(k * PI) * 2.2; }
    }
    if (t > EV5.bite && !caught) by -= Math.abs(Math.sin((t - EV5.bite) * 11)) * 0.12;
    if (caught) { const k = seg(t, EV5.catch, EV5.catch + 0.6); bx = lerp(BOB[0], 8.1, k); bz = lerp(BOB[2], -19.0, k); by = BOB[1] + Math.sin(k * PI) * 2.6 + k * 1.2; }
    V.line(bx, by, bz, 0.2);
    if (caught) { const f = V.FISHES[0]; f.visible = true; f.position.set(bx, by - 0.25, bz); f.rotation.set(Math.sin(t * 20) * 0.5, PI / 2, Math.sin(t * 17) * 0.6); }
  }
  V.spray(t, EV5.land, BOB[0], BOB[1], BOB[2], 10, 31, { cols: ['#d8ecff', '#ffffff', '#a8d0f0'], size: 0.06, speed: 0.8, up: 1.6, g: 9, life: 0.6, floor: V.WATER_Y });
  V.spray(t, EV5.catch, BOB[0], BOB[1], BOB[2], 26, 32, { cols: ['#d8ecff', '#ffffff', '#a8d0f0'], size: 0.08, speed: 1.6, up: 3.2, g: 9, life: 0.9, floor: V.WATER_Y });
}
function sB(t) {
  V.mood('morning', 'dawn', 0.35);
  fishing(t);
  V.wolfPose({ x: 7.0, z: -18.3, ry: PI + 0.1, sit: 1, tail: 2.3, wag: t > EV5.catch, expr: 'happy', tongue: t > EV5.catch, headY: t > EV5.bite ? 0.2 : 0 }, t);
  V.focus(8, 0, -21, 12);
  if (ST < S5.B2) { const k = smooth(seg(t, S5.B, S5.B2 + 0.4)); V.cam(lerp(10.4, 10.0, k), lerp(3.4, 3.0, k), lerp(-12.0, -12.8, k), 8.3, lerp(0.4, 0.3, k), -24.6, 44); }
  else { const k = smooth(seg(t, S5.B2, S5.C)); V.cam(lerp(9.9, 9.7, k), lerp(2.3, 2.0, k), lerp(-13.4, -14.0, k), 8.25, lerp(0.9, 1.1, k), -23.0, 50); }
  V.render3D(); V.blit();
  return { bloom: 0.42, vig: 0.42, grade: '#ffc090', gradeA: 0.22, after: () => {
    sunRays(t, 0.1, '255,205,150', 0.15);
    if (t > EV5.catch && t < EV5.catch + 1.4) popWord(t, EV5.catch + 0.05, 1.2, 'ЕСТЬ!', 560, 700, 96, '#ffe14d', -0.06);
  } };
}
// ---------- C: Kubik fishes with his paw ----------
function sC(t) {
  V.mood('morning', 'dawn', 0.3);
  const sw = t - EV5.swipe, got = t >= EV5.gotit;
  const paw = sw < -0.6 ? 0 : sw < 0 ? lerp(0, 1.5, smooth(seg(sw, -0.6, -0.15))) : sw < 0.15 ? lerp(1.5, -0.3, sw / 0.15) : 0;
  V.wolfPose({ x: 7.3, z: -18.8, ry: PI, pitch: got ? 0 : 0.3, headX: got ? -0.25 : 0.55, tail: 2.4, wag: got, expr: 'happy', fish: got ? 'raw' : null, paw, tongue: !got }, t);
  if (got) { kubik.headG.rotation.z = Math.sin(t * 9) * 0.12; }
  const surprised = t > EV5.gotit - 0.7 && t < EV5.gotit + 0.6;
  V.heroPose({ x: 8.6, z: -18.2, ry: PI - 0.5, armR: surprised ? -0.4 : -0.3, armL: -0.2, item: 'fish', itemX: -0.3, head: -0.4, headX: 0.25, expr: surprised ? 'surprised' : 'happy' }, t);
  V.spray(t, EV5.swipe, 7.35, V.WATER_Y, -19.5, 30, 41, { cols: ['#d8ecff', '#ffffff', '#a8d0f0'], size: 0.08, speed: 1.4, up: 3.4, g: 10, life: 0.9, floor: V.WATER_Y });
  V.focus(7.5, 0, -19, 10);
  const k = smooth(seg(t, S5.C, S5.D));
  V.cam(lerp(6.7, 7.1, k), lerp(0.6, 0.8, k), lerp(-23.6, -22.9, k), 7.8, lerp(0.8, 0.9, k), -18.6, 46);
  V.render3D(); V.blit();
  return { bloom: 0.4, vig: 0.42, grade: '#ffc8a0', gradeA: 0.18, after: () => { if (got && t < EV5.gotit + 1.4) popWord(t, EV5.gotit + 0.05, 1.2, 'ПОЙМАЛ!', 540, 640, 92, '#8ad0ff', 0.06); } };
}
// ---------- D: the island in the distance, then the boat ----------
function sD(t) {
  V.mood('morning');
  V.focus(10, 0, -18, 14);
  if (ST < S5.D2) {
    const pt = seg(t, EV5.point, EV5.point + 0.3);
    V.heroPose({ x: 8.2, z: -15.2, ry: BRY - 0.15, armR: -1.55 * pt, armL: -0.1, expr: 'happy', head: 0.1 }, t);
    V.wolfPose({ x: 7.3, z: -15.0, ry: BRY + 0.2, sit: 1, tail: 2.3, wag: 1, expr: 'happy', tongue: 1 }, t);
    const k = smooth(seg(t, S5.D, S5.D2 + 0.3)); V.cam(lerp(6.0, 6.4, k), lerp(3.4, 3.0, k), lerp(-10.2, -11.0, k), lerp(15, 17.5, k), 0.6, -28, lerp(44, 40, k));
  } else {
    const bk = seg(t, EV5.boat0, EV5.boat1);
    V.heroPose({ x: 8.8, z: -16.6, ry: PI / 2 + 0.2, armR: bk < 1 ? -1.25 - Math.sin(((t * 3.2) % 1) * PI) * 0.75 : -0.3, armL: -0.1, expr: 'happy', headX: 0.25 }, t);
    V.wolfPose({ x: 7.6, z: -15.4, ry: PI / 2, sit: 1, tail: 2.3, wag: 1, expr: 'happy', tongue: 1 }, t);
    V.boatPose(B0[0], B0[1], BRY, t, bk, 0);
    const k = smooth(seg(t, S5.D2, S5.E)); V.cam(lerp(14.8, 14.0, k), lerp(3.8, 3.3, k), lerp(-11.4, -12.0, k), 9.6, 0.5, -16.9, 42);
  }
  V.render3D(); V.blit();
  return { bloom: 0.38, vig: 0.42, after: () => sunRays(t, 0.08, '255,225,170') };
}
// ---------- E: rowing to the island ----------
function sE(t) {
  V.mood('morning', 'day', seg(t, S5.E, S5.F) * 0.6);
  const k = smooth(seg(t, S5.E - 0.1, S5.F + 0.2)), [bx, bz] = boatAt(k);
  V.boatPose(bx, bz, BRY, t, 1, k < 0.98); riders(t, bx, bz, k < 0.98);
  // a faint wake behind the boat
  for (let i = 0; i < 14; i++) { const a = (t * 0.9 + i / 14) % 1, [wx, wz] = local(bx, bz, BRY, (i % 2 ? 1 : -1) * (0.5 + a * 1.2), -1.6 - a * 3.5); V.cube(wx, V.WATER_Y + 0.02, wz, [0.18 * (1 - a), 0.01, 0.4 * (1 - a)], '#e8f4ff'); }
  pigsIdle(t);
  V.focus(bx, 0, bz, 12);
  if (ST < S5.E2) { const a = smooth(seg(t, S5.E, S5.E2 + 0.4)); V.cam(lerp(3.5, 5.5, a), lerp(11, 9, a), lerp(-8.5, -10.5, a), lerp(12, 15, a), 0, lerp(-21, -24, a), 50); V.fx({ aperture: 0.0001 }); }
  else { const [cx, cz] = local(bx, bz, BRY, 2.6, 0.8); V.cam(cx, 0.55, cz, bx, 0.6, bz, 44); }
  V.render3D(); V.blit();
  return { bloom: 0.36, vig: 0.42, after: () => sunRays(t, 0.08, '255,230,180') };
}
// ---------- F: planting the cherry tree, the timelapse ----------
function sF(t) {
  const tl = seg(t, EV5.grow0, EV5.grow1);
  V.mood('day', 'gold', Math.sin(tl * PI) * 0.45);
  treeVisible(t);
  V.boatPose(B1[0], B1[1], BRY, t, 1, 0);
  const pl = seg(t, EV5.plant - 0.3, EV5.plant) * (1 - seg(t, EV5.plant + 0.6, EV5.plant + 0.9));
  const back = seg(t, EV5.plant + 0.9, EV5.plant + 1.6);
  V.heroPose({ x: lerp(TX + 0.5, TX - 1.2, back), z: lerp(TZ + 1.7, TZ + 2.6, back), ry: back > 0 && back < 1 ? 0.3 : PI + 0.2, armR: -pl * 1.2, armL: -0.15, lean: pl * 0.5, headX: pl * 0.4 - back * 0.25, expr: 'happy', ...(back > 0 && back < 1 ? run(t, 9, 0.5) : {}) }, t);
  if (back >= 1) V.heroPose({ x: TX - 1.2, z: TZ + 2.6, ry: PI + 0.35, armR: -0.15, armL: -0.15, headX: -0.35 * tl - 0.05, expr: 'happy' }, t);
  V.wolfPose({ x: TX + 1.4, z: TZ + 2.7, ry: PI - 0.3, sit: 1, tail: 2.3, wag: 1, expr: 'happy', tongue: 1, headX: -0.3 * tl }, t);
  if (t > EV5.grow1 - 0.4) petals(t, 22, seg(t, EV5.grow1 - 0.4, EV5.grow1 + 0.4));
  for (let i = 0; i < 16; i++) { const ph = (t * 0.6 + rnd(i, 71)) % 1; if (tl > 0) V.cube(TX + 0.5 + (rnd(i, 72) - 0.5) * 6, 0.3 + ph * 6, TZ + 0.5 + (rnd(i, 73) - 0.5) * 6, 0.06 * (1 - ph), '#fff2f8'); }
  V.focus(TX, 2, TZ, 12);
  const a = smooth(seg(t, S5.F, S5.G + 0.4));
  orbit(TX + 0.5, 2, TZ + 0.5, lerp(11.5, 13.5, a), lerp(0.25, -0.3, a), lerp(2.6, 4.6, a), 44, lerp(2.0, 3.6, a));
  V.render3D(); V.blit();
  return { bloom: 0.38, vig: 0.42, after: () => sunRays(t, 0.1, '255,215,170') };
}
// ---------- G: flowers and lanterns ----------
function sG(t) {
  V.mood('gold', 'day', 0.4);
  treeVisible(t);
  V.boatPose(B1[0], B1[1], BRY, t, 1, 0);
  V.heroPose({ x: TX - 1.2, z: TZ + 2.6, ry: 0.9, armR: -0.15, armL: -0.15, head: Math.sin(t * 0.7) * 0.3, expr: 'happy' }, t);
  V.wolfPose({ x: TX + 0.6, z: TZ + 2.9, ry: -0.6, sit: 1, tail: 2.3, wag: 1, expr: 'happy', tongue: 1 }, t);
  petals(t, 26);
  V.focus(TX, 2, TZ, 12);
  const a = smooth(seg(t, S5.G, S5.H + 0.3));
  V.cam(lerp(9.6, 10.8, a), lerp(1.0, 1.3, a), lerp(-14.4, -13.8, a), TX + 0.5, lerp(3.4, 3.6, a), TZ + 0.5, 48);
  V.render3D(); V.blit();
  return { bloom: 0.45, vig: 0.42, grade: '#ffc0a0', gradeA: 0.2, after: () => sunRays(t, 0.12, '255,200,150', 0.2) };
}
// ---------- H: a summer shower under the tree ----------
function sH(t) {
  const rk = smooth(seg(t, EV5.rain0, EV5.rain0 + 1.2));
  V.mood('gold', 'rain', rk);
  treeVisible(t);
  V.water.material.uniforms.distortionScale.value = 0.18 + rk * 0.6;
  V.boatPose(B1[0], B1[1], BRY, t, 1, 0);
  const sit = seg(t, EV5.rain0 + 0.6, EV5.rain0 + 1.2);
  if (sit < 1) V.heroPose({ x: lerp(TX - 1.2, TX + 0.5, sit), z: lerp(TZ + 2.6, TZ + 1.5, sit), ry: PI, armR: -2.6 * (1 - sit), armL: -2.6 * (1 - sit), expr: 'surprised', ...(sit > 0 ? run(t, 10, 0.6) : {}) }, t);
  else sitHero(t, TX + 0.5, TZ + 1.45, 0, { y: 0.25, armR: -0.4, armL: -0.4, head: Math.sin(t * 0.6) * 0.25, headX: -0.1 });
  V.wolfPose({ x: TX + 1.5, z: TZ + 1.7, ry: -0.3, sit: 1, tail: 1.6, expr: sit < 1 ? 'sad' : 'happy', headX: 0.1 }, t);
  V.rain(t, TX, 0, TZ + 3, 700, rk);
  petals(t, 12, 1 - rk * 0.6);
  V.focus(TX, 2, TZ, 12);
  const a = smooth(seg(t, S5.H, S5.I + 0.3));
  V.cam(TX + 0.5 + lerp(1.6, 0.6, a), lerp(1.9, 1.5, a), TZ + lerp(12.0, 10.2, a), TX + 0.5, lerp(2.8, 2.2, a), TZ, 44);
  V.render3D(); V.blit();
  V.water.material.uniforms.distortionScale.value = 0.18;
  return { bloom: 0.25, vig: 0.5, grade: '#7a90b0', gradeA: 0.25 * rk };
}
// ---------- I: the rainbow ----------
function sI(t) {
  const fresh = smooth(seg(t, S5.I - 0.2, S5.I + 1.2));
  V.mood('rain', 'day', fresh * 0.78);
  treeVisible(t);
  V.rainbow.visible = true; V.rainbow.material.uniforms.a.value = smooth(seg(t, EV5.rainbow0, EV5.rainbow0 + 1.8));
  V.rain(t, TX, 0, TZ, 500, 1 - fresh);
  const pt = seg(t, EV5.rainbow0 + 0.3, EV5.rainbow0 + 0.6), a = smooth(seg(t, S5.I, S5.J + 0.3));
  // hero and Kubik in the beached boat, looking at the rainbow over the meadow; the camera sits behind them
  const lx = V.HX0 + 16, lz = 30, dl = Math.hypot(lx - B1[0], lz - B1[1]), dx = (lx - B1[0]) / dl, dz = (lz - B1[1]) / dl;
  V.boatPose(B1[0], B1[1], BRY, t, 1, 0);
  const [hx, hz] = local(B1[0], B1[1], BRY, 0, -0.45), [kx, kz] = local(B1[0], B1[1], BRY, 0, 0.95), by = V.WATER_Y - 0.05;
  sitHero(t, hx, hz, Math.atan2(dx, dz) + 0.2, { y: by + 0.42, armR: -0.5 - pt * 1.8, armL: -0.5, headX: -0.3, expr: 'happy' });
  V.wolfPose({ x: kx, z: kz, ry: Math.atan2(dx, dz) - 0.2, y: by + 0.12, sit: 1, tail: 2.3, wag: 1, expr: 'happy', tongue: 1, headX: -0.3 }, t);
  petals(t, 20, fresh);
  V.focus(B1[0], 1, B1[1], 12);
  const cd = lerp(4.2, 3.7, a), cx = B1[0] - dx * cd + dz * 0.35, cz = B1[1] - dz * cd - dx * 0.35, cy = lerp(2.5, 2.3, a);
  V.cam(cx, cy, cz, lx, lerp(8.0, 9.0, a), lz, 52);
  V.fx({ focus: cd + 0.5, aperture: 0.00012 });
  V.rainbow.position.set(cx + dx * 180, cy - 20, cz + dz * 180); V.rainbow.lookAt(cx, cy - 20, cz);
  V.render3D(); V.blit();
  return { bloom: 0.4, vig: 0.42, after: () => sunRays(t, 0.1 * fresh, '255,235,190') };
}
// ---------- J: dusk, grilling the fish ----------
function campfire(t, k = 1) {
  const [fx, , fz] = V.FIRE;
  V.fire(fx, 0.05, fz, 0.7, 1.05, t, 1.1 * k, 7);
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.4; V.cube(fx + Math.cos(a) * 0.32, 0.12, fz + Math.sin(a) * 0.32, [0.62, 0.16, 0.16], '#5a3a1e', true, 0); }
  for (let i = 0; i < 6; i++) { const ph = (t * 0.6 + rnd(i, 81)) % 1; V.cube(fx + (rnd(i, 82) - 0.5) * 0.6 + Math.sin(t * 3 + i) * 0.1, 0.4 + ph * 3.2, fz + (rnd(i, 83) - 0.5) * 0.6, 0.035, '#ffd070'); }
  V.addLight(fx, 1.2, fz, '#ff9a40', 5.0 * k * (1 + 0.1 * Math.sin(t * 21) + 0.07 * Math.sin(t * 33)), 14);
}
function sJ(t) {
  V.mood('dusk');
  treeVisible(t);
  const [fx, , fz] = V.FIRE, a = smooth(seg(t, S5.J, S5.K + 0.3));
  const v = [-0.75, -0.66], pp = [0.66, -0.75];  // view direction and its right-hand side
  campfire(t); houseLights(t, 1); islandLights(t, 1);
  const hx = fx - 2, hz = fz, kx = fx + v[0] * 0.7 + pp[0] * 1.05, kz = fz + v[1] * 0.7 + pp[1] * 1.05;
  // two fish on sticks over the fire, turning slowly
  for (let i = 1; i <= 2; i++) {
    const f = V.FISHES[i]; if (i === 2 && t > EV5.give) continue; f.visible = true;
    const o = (i - 1.5) * 0.45; f.position.set(fx + pp[0] * o, 0.95 + Math.sin(t * 2 + i) * 0.02, fz + pp[1] * o); f.rotation.set(0.15, Math.atan2(v[0], v[1]) + PI / 2, Math.sin(t * 1.5 + i) * 0.08);
  }
  const give = seg(t, EV5.give - 0.4, EV5.give) * (1 - seg(t, EV5.give + 0.6, EV5.give + 1.0));
  sitHero(t, hx, hz, Math.atan2(fx - hx, fz - hz) + 0.25, { y: 1.0, armR: -0.7 - give * 0.8, armRz: give * -0.4, head: give * -0.5 + Math.sin(t * 0.5) * 0.1 });
  V.wolfPose({ x: kx, z: kz, ry: Math.atan2(fx - kx, fz - kz) - 0.3, sit: 1, tail: 2.3, wag: 1, expr: 'happy', tongue: t < EV5.give, fish: t > EV5.give ? 'cooked' : null, headX: t < EV5.give ? -0.2 : 0 }, t);
  pigsIdle(t);
  V.fireflies(t, fx - 2, fz - 4, 18, 9);
  for (let i = 0; i < 10; i++) { const ph = (t * 0.7 + rnd(i, 91)) % 1; V.cube(fx + Math.sin(t + i) * 0.1, 1.2 + ph * 1.6, fz, 0.06 * (1 - ph) + 0.02, '#cfcfcf'); }
  V.focus(fx, 0, fz, 10);
  const d = lerp(5.4, 4.6, a);
  V.cam(fx - v[0] * d + pp[0] * 0.2, lerp(1.9, 1.6, a), fz - v[1] * d + pp[1] * 0.2, fx + v[0] * 6, lerp(1.0, 1.1, a), fz + v[1] * 6, 46);
  V.render3D(); V.blit();
  return { bloom: 0.55, vig: 0.5, grade: '#ff9a6a', gradeA: 0.28, bth: 0.74, after: () => sunRays(t, 0.1, '255,160,110', 0.25) };
}
// ---------- K: the cave at night ----------
function sK(t) {
  V.mood('night');
  const cx = V.CAVEX + 1.5;
  V.eyes.visible = !((t % 1.9) > 1.75); V.eyes.position.x = cx + Math.sin(t * 0.9) * 0.2;
  V.focus(cx, 0, 0, 10);
  const a = smooth(seg(t, S5.K, S5.L));
  V.cam(cx + 0.6, lerp(1.6, 1.5, a), lerp(10, 6.5, a), cx, 1.5, -2, 40);
  V.render3D(); V.blit();
  return { bloom: 0.4, vig: 0.65, bth: 0.75, grade: '#4050a0', gradeA: 0.3 };
}
// ---------- L: the poll, night on the pier ----------
function sL(t) {
  V.mood('night');
  treeVisible(t);
  houseLights(t, 1); islandLights(t, 1.3);
  const wave = seg(t, E[13] + 0.2, E[13] + 0.5) * (1 - seg(t, E[13] + 1.4, E[13] + 1.8));
  const hx = 8.4, hz = -18.6, dl = Math.hypot(TX + 0.5 - hx, TZ + 0.5 - hz), dx = (TX + 0.5 - hx) / dl, dz = (TZ + 0.5 - hz) / dl, ry = Math.atan2(dx, dz);
  sitHero(t, hx, hz, ry, { y: 0.06, armR: -0.4 - wave * 2.2 - Math.sin(t * 12) * 0.25 * wave, armL: -0.4, head: wave * -0.6, expr: 'happy' });
  V.wolfPose({ x: hx - dz * 0.9 + dx * 0.1, z: hz + dx * 0.9 + dz * 0.1, ry: ry - 0.2, sit: 1, tail: 2.3, wag: 1, expr: 'happy' }, t);
  V.fireflies(t, TX, TZ + 2, 22, 13);
  petals(t, 14);
  V.focus(12, 0, -22, 14);
  const a = smooth(seg(t, S5.L, S5.END));
  V.cam(hx - dx * lerp(4.6, 4.2, a), lerp(1.7, 1.8, a), hz - dz * lerp(4.6, 4.2, a), TX + 0.5, lerp(1.8, 2.2, a), TZ + 0.5, 50);
  V.render3D(); V.blit();
  return { bloom: 0.5, vig: 0.55, bth: 0.72, after: () => pollCards5(t) };
}

// ---------- frame ----------
const DISSOLVE = 0.5;
let mixC, ST = 0;
function scene(t) {
  return t < S5.B ? sA : t < S5.C ? sB : t < S5.D ? sC : t < S5.E ? sD : t < S5.F ? sE : t < S5.G ? sF : t < S5.H ? sG
    : t < S5.I ? sH : t < S5.J ? sI : t < S5.K ? sJ : t < S5.L ? sK : sL;
}
function fishCount(t) { return t < EV5.catch + 0.7 ? 1 : t < EV5.gotit + 0.2 ? 1 : 2; }
function renderDay5(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  V.setT(t); V.hideAll(); V.setShake(0); V.update(t);
  ST = t; const o = scene(t)(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  post(t, { grade: o.grade, gradeA: o.gradeA, bloom: (o.bloom ?? 0.32) * 0.5, vig: o.vig ?? 0.5, bth: o.bth });
  for (const f of CUTS5) {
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
  hud5(t, fishCount(t));
  subtitle5(t);
  { const a = seg(t, S5.END - 0.6, S5.END); if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, W, H); } }
}
window.renderAt = T => renderDay5(Math.min(T, S5.END - 0.001));
window.READY = true;
