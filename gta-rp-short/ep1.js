// «Типы игроков RP», серия 1 «Гонщик без тормозов»: scenes and overlays. Everything is a pure function of time.
import { ST, GL, H, HIDE, L, W, at, back, bits, burst, cam, camera, car, clamp, composer, cop, cops, ctx, cv, dog, dogs, dream, drive, face, flash, focus, hemi, junk, lerp, mood, muscle, out3, petr, pop, pose, prog, puff, racer, renderer, rr, smooth, stand, subs, suitcase, tlight, toss, trash, txt, wipeLine } from './city.js';

// ---------- timeline ----------
const T = { hit: at(0, .56), s2: L[1].a - .2, s3: L[2].a - .15, s4: L[3].a - .2, trash: at(3, .44), light: at(3, .6), stand: at(3, .88), s5: L[4].a - .3, wipe: at(4, .55), s7: L[5].a - .4, ad: L[6].a - .3, s8: L[8].a - .5, one: at(8, .26), two: at(8, .5), s9: L[9].a - .15 };
const HITS = [[T.trash, 3.2], [T.light, -3.6], [T.stand, 3.0]], V = 17;
const carZ = t => -30 - (t - T.s4) * V;
const kx = [[T.s4 - 1, 0], [T.trash, 3.2], [T.light, -3.6], [T.stand, 3.0], [T.stand + 1, 0], [99, 0]];
function carX(t) { for (let i = 1; i < kx.length; i++) if (t < kx[i][0]) return lerp(kx[i - 1][1], kx[i][1], smooth(prog(t, kx[i - 1][0], kx[i][0]))); return 0; }
const weave = t => carX(t) + (t > T.stand + .8 ? Math.sin(t * 1.9) * .7 * prog(t, T.stand + .8, T.stand + 2) * (1 - prog(t, T.s8 - .2, T.s8)) : 0);
window.CUES = [
  { t: 0, k: 'engine_far', d: T.hit }, { t: T.hit - .5, k: 'screech' }, { t: T.hit, k: 'crash' }, { t: T.hit + .05, k: 'boing' }, { t: T.hit + 1.0, k: 'thud' }, { t: T.s2 + .1, k: 'birdies' }, { t: at(1, .55), k: 'sparkle' },
  { t: T.s3, k: 'whoosh' }, { t: T.s3 + .35, k: 'stamp' }, { t: T.s4, k: 'engine', d: T.s7 - T.s4 }, { t: T.s4, k: 'screech' }, { t: T.trash, k: 'crash' }, { t: T.trash + .15, k: 'coin' }, { t: T.light, k: 'crash' }, { t: T.light + .15, k: 'coin' }, { t: T.stand, k: 'crash' }, { t: T.stand + .05, k: 'splat' }, { t: T.stand + .15, k: 'coin' },
  { t: T.s5, k: 'whoosh' }, { t: T.wipe, k: 'sparkle' }, { t: T.s7, k: 'siren', d: T.ad - T.s7 }, { t: T.s7, k: 'engine', d: T.ad - T.s7 }, { t: T.ad, k: 'scratch' }, { t: T.ad + .55, k: 'whoosh' }, { t: T.ad + .9, k: 'pop' }, { t: at(7, .1), k: 'pop' }, { t: at(7, .4), k: 'pop' }, { t: at(7, .72), k: 'stamp' }, { t: T.s8 - .15, k: 'whoosh' }, { t: T.s8, k: 'siren', d: 2.2 }, { t: T.s8, k: 'screech' }, { t: T.one, k: 'stamp' }, { t: T.two, k: 'stamp' }, { t: at(9, .42), k: 'pop' }, { t: at(9, .62), k: 'pop' }, { t: T.s9 + .1, k: 'whoosh' },
];

// ---------- 3D scenes ----------
function render3D() { composer.render(); }
function blit(x0 = 0, w = W) { ctx.drawImage(GL, x0, 0, w, H, x0, 0, w, H); }
const wob = (t, s = 9, a = .06) => Math.sin(t * s) * a;
function rideCrew(t, x, z, ry, roll, P1 = {}, P2 = {}) { // people in the seats: racer at the wheel (car's left = +x), Petr beside
  const c = Math.cos(ry), s = Math.sin(ry), seat = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
  let [a, b] = seat(.42, -.5); pose(racer, t, { x: a, z: b, y: .0, ry, rz: roll, ...SIT, aR: [-1.25, -.25, -.2], aL: [-1.25, .1, -.2], face: 'grin', hz: wob(t, 6, .08), ...P1 });
  [a, b] = seat(-.42, -.5); pose(petr, t, { x: a, z: b, y: .0, ry, rz: roll, ...SIT, aR: [-2.75 + wob(t, 21, .15), .25, -.25], aL: [-2.75 + wob(t, 19, .15), .1, -.25], face: 'scared', hz: wob(t, 17, .06), ...P2 });
}
function scene3D(t) {
  HIDE.forEach(h => h.g.visible = false); petr.g.scale.setScalar(1); ST.shake = 0;
  if (t < T.s2) { // 1. the newcomer on the crossing gets hit
    mood('day'); focus(0, 0); const d = t - T.hit, cz = d < 0 ? -2.1 + d * 21 : -2.1 + 4.2 * (1 - Math.exp(-d * 3.2));
    drive(muscle, 0, cz, 0, cz, t, { pitch: d < 0 ? 0 : .09 * Math.exp(-d * 3) }); if (d > -.3 && d < 1.4) puff(t, 0, cz - 1.5, -.5, .9);
    pose(racer, t, { x: .42, z: cz - .5, ...SIT, aR: [-1.25, -.25, -.2], aL: [-1.25, .1, -.2], face: d < 0 ? 'grin' : 'scared' });
    if (d < 0) { const lk = prog(d, -.35, -.1); pose(petr, t, { x: 0, z: .2, ry: .12, face: lk > .5 ? 'scared' : 'happy', aL: [-2.6, .35 + wob(t, 13, .3), -.4], aR: [0, .1, -.1], hy: lk * 1.0 }); suitcase.visible = true; suitcase.position.set(-.5, .02, .2); suitcase.rotation.set(0, 0, 0); }
    else { const f = prog(d, 0, 1.05), y = Math.max(.25, .95 + 5.2 * d - 5.6 * d * d); pose(petr, t, { pivot: 1, x: .1 - f * .5, y, z: .5 + 5.6 * f, rx: -f * (Math.PI * 2.5), rz: f < 1 ? wob(t, 8, .35) : .25, face: 'scared', aR: [-2.5, .8, -.3], aL: [-2.2, .9, -.3], lR: [-.6 + wob(t, 14, .5), .6], lL: [.4 - wob(t, 14, .5), .7] }); toss(suitcase, d, -.5, .3, .3, -1.6, 6, 1.4, 6, .05); burst(bits, t, T.hit, 0, 1, .2, 4.5, 3); ST.shake = .5 * Math.exp(-d * 5); }
    const k = smooth(prog(d, -.05, .6)); cam(lerp(1.2, .9, k), lerp(1.25, 1.7, k), lerp(5.2, 11.4, k), 0, lerp(1.35, 1.5, k), lerp(0, 3, k), 48, t, d > 0 ? -.05 * k : 0);
  } else if (t < T.s3) { // 2. Petr sits on the road dreaming of a car
    mood('day'); focus(0, 2); const d = t - T.s2, dr = back(prog(t, at(1, .5), at(1, .5) + .35)); drive(muscle, .6, -3.4, .25, 0, t); const happy = t > at(1, .45);
    pose(petr, t, { x: 0, z: 2.2, y: -.62, bx: -.08, lR: [-1.45, .12], lL: [-1.5, .1], face: d < 1.1 ? 'dizzy' : happy ? 'happy' : 'sad', hz: d < 1.1 ? wob(t, 7, .2) : 0, hx: happy ? -.28 : .05, aR: [-.5, .3, -.5], aL: happy ? [-2.4, .25, -.5] : [-.5, .3, -.5] });
    pose(racer, t, { x: 2.3, z: -2.2, ry: -.5, face: 'grin', aR: [-.2, .1, -2.2], aL: [-2.7, .1, -1.5], hy: -.2 });
    suitcase.visible = true; suitcase.position.set(-1.1, .15, 2.6); suitcase.rotation.set(1.5, .5, 0);
    if (dr > .01) { dream.g.visible = true; dream.g.position.set(.05, 1.68 + wob(t, 3, .04), 2.3); dream.g.rotation.set(0, t * 1.7, 0); dream.g.scale.setScalar(.27 * dr); }
    cam(-.35, 1.05, lerp(6.6, 6.1, prog(d, 0, 4)), 0, 1.02, 2, 42, t);
  } else if (t < T.s4) { // 3. the racer apologises and offers a ride
    mood('day'); focus(0, 1); const d = t - T.s3, pt = prog(t, at(2, .42), at(2, .55)); drive(muscle, .5, -1.6, 1.25, 0, t);
    pose(racer, t, { x: .55, z: 1.5, ry: -.12, bx: pt < 1 ? .12 + wob(t, 8, .06) : 0, face: 'grin', aR: pt < .5 ? [-1.2, -.35, -.9] : [-1.0 + wob(t, 6, .1), .9, -.2], aL: pt < .5 ? [-1.2, -.35, -.9] : [-.5, .3, -1.6], hy: pt > .5 ? -.35 : 0, hz: wob(t, 7, .07) });
    pose(petr, t, { x: -.72, z: 1.7, ry: .45, face: pt > .5 ? 'normal' : 'sad', hy: .25, bz: .06, aR: [-.1, .08, -.1], aL: [-.5, .15, -1.2] });
    cam(lerp(-.3, .1, prog(d, 0, 3)), 1.5, lerp(8.4, 7.8, prog(d, 0, 3)), -.05, 1.35, 1.4, 42, t);
  } else if (t < T.s5) { // 4. the ride: bin, traffic light, hot dog stand
    mood('day'); const z = carZ(t), x = carX(t), v = (carX(t + .05) - carX(t - .05)) / .1, ry = Math.PI - v * .045; focus(x, z - 3); drive(muscle, x, z, ry, -z, t, { roll: v * .012 }); rideCrew(t, x, z, ry, v * .008); puff(t, x, z, .5, .55);
    [[trash, 0], [tlight, 1], [stand, 2]].forEach(([g, i]) => { const [th, hx] = HITS[i], hz = carZ(th) - 2.6, d = t - th; if (d < 0) { g.visible = true; g.position.set(hx, 0, hz); g.rotation.set(0, i === 1 ? 0 : .2, 0); } else toss(g, d, hx, .2, hz, [2.4, -2.6, 2.2][i], [8, 6.5, 6.5][i], -V * .75, [7, 4, 4.5][i], .3);
      if (d >= 0) { ST.shake += .45 * Math.exp(-d * 6); if (d < 1.2) burst(i === 0 ? junk : i === 1 ? bits : dogs, t, th, hx, 1.2, hz, i === 2 ? 5 : 4, i, -V * .8, 1.2); } });
    if (t < T.light - .32) cam(x * .75 - .9, 3.0, z + 7.6, x * .85, 1.2, z - 4, 52, t); // chase
    else if (t < T.stand - .55) cam(x + 2.6, 1.6, z - 9.5, x - .1, 1.75, z - .5, 46, t, -.05); // in front, looking back
    else cam(x * .6 + 1.2, 1.9, z + 6.6, x * .8, 1.3, z - 4, 54, t, .04);
  } else if (t < T.s7) { // 5. through the windscreen; at «редукс» the grey world becomes beautiful
    const k = smooth(prog(t, T.wipe, T.wipe + .55)), z = carZ(t), x = weave(t); const go = m => { mood(m); focus(x, z); drive(muscle, x, z, Math.PI, -z, t); rideCrew(t, x, z, Math.PI, 0, { hy: t > T.wipe ? 0 : wob(t, 4, .3), aL: t > T.wipe ? [-2.5, .25, -.3] : [-1.25, .1, -.2] }, { face: t > T.wipe + .45 ? 'normal' : 'scared' }); ST.shake = .03; cam(x + .15, 2.15, z - 5.5, x, 1.3, z + .5, 38, t); render3D(); };
    go('dull'); blit(); if (k > 0) { go('sunset'); blit(0, Math.ceil(W * k)); wipeLine(W * k, k); } if (t > T.wipe + .5) pop(540, 400, prog(t, T.wipe + .5, T.wipe + .7), () => { rr(-230, -58, 460, 92, 30, '#ff4f8b', '#fff', 7); txt('С РЕДУКСОМ', 0, 10, 60, '#fff', 0); }, -.03); return true;
  } else if (t < T.ad + .55) { // 7. the police; the frame freezes when the ad cuts in
    const fz = t; t = Math.min(t, T.ad);
    mood('sunset'); const z = carZ(t), x = weave(t); focus(x, z + 3); drive(muscle, x, z, Math.PI, -z, t); rideCrew(t, x, z, Math.PI, 0, { face: 'scared', hy: wob(t, 5, .5) }, { hy: .55 + wob(t, 12, .1) });
    cops.forEach((c, i) => { const cx = (i ? 2.7 : -2.6) + wob(t + i, 3, .4), cz = z + lerp(16, 6.2 + i * 2.2, smooth(prog(t, T.s7, T.s7 + 1))); drive(c, cx, cz, Math.PI, -cz, t); flash(c, t); }); ST.shake = .06; cam(x + .3, 2.7, z - 6.4, x, 1.25, z + 3.2, 46 - 9 * smooth(prog(t, T.ad - .5, T.ad)), t, wob(t, 2, .03)); render3D(); const z2 = 1 + .12 * out3(prog(fz, T.ad, T.ad + .5)); if (fz > T.ad) ctx.filter = 'grayscale(1) brightness(.75)'; ctx.drawImage(GL, W / 2 - W * z2 / 2, H * .5 - H * z2 / 2, W * z2, H * z2); ctx.filter = 'none'; return true;
  } else if (t < T.s8) { // the ad: Petr presents the bot
    mood('day'); focus(0, 0); const pt = t > L[6].b; pose(petr, t, { x: 0, z: 0, ry: .25, face: 'happy', hy: .15, hz: wob(t, 5, .06), y: Math.abs(Math.sin(t * 7)) * .03, aL: [-1.5 + wob(t, 7, .1), .25, -.1], aR: pt ? [-.4, .3, -1.6] : [-2.6, .4 + wob(t, 13, .3), -.3] });
    cam(.78, 1.35, 6.3, .78, 1.05, 0, 42, t);
  } else { // 8-9. stopped: run or stay?
    mood('sunset'); const z = carZ(T.s8) - 4 * (1 - Math.exp(-(t - T.s8) * 3)), d = t - T.s8; focus(0, z); drive(muscle, 0, z, Math.PI, -z, t, { pitch: .07 * Math.exp(-d * 3) }); const q = t > T.s9, s1 = t > T.one && t < T.two;
    rideCrew(t, 0, z, Math.PI, 0, { face: q ? 'grin' : 'scared', hy: s1 ? 0 : -.5, aR: q ? [-1.25, -.25, -.2] : [-1.0, .7, -1.2], aL: q ? [-2.6, .2 + wob(t, 9, .2), -.3] : [-1.0, .7, -1.2] }, { hy: s1 ? .5 : 0, aR: [-2.0, -.3, -1.9], aL: [-2.0, -.3, -1.9], face: 'scared' });
    cops.forEach((c, i) => { drive(c, i ? 2.9 : -2.9, z + 5 + i, Math.PI + (i ? .22 : -.22), 0, t); flash(c, t, .8); }); const w = prog(d, .3, 1.6); pose(cop, t, { x: lerp(-3.2, -1.62, w), z: lerp(z + 4, z + .5, w), ry: Math.PI - .35, face: 'angry', aL: [-1.5, .1, -.1], aR: [-.3, .1, -1.6], lR: w < 1 ? [wob(t, 11, .6), .2] : [0, 0], lL: w < 1 ? [-wob(t, 11, .6), .2] : [0, 0] });
    if (d < 1) puff(t, 0, z, 1, .8 * (1 - d)); cam(-.25, 2.25, z - lerp(7.4, 6.6, prog(d, 0, 9)), -.22, 1.2, z + .4, 42, t);
  }
  render3D(); blit();
}

const BILLS = [[T.trash, 'мусорка', 500], [T.light, 'светофор', 5000], [T.stand, 'хот-доги', 1200]];
function hud(t) {
  let m = 0; BILLS.forEach(([a, , v]) => m -= v * smooth(prog(t, a + .1, a + .5))); m = Math.round(m); const bump = Math.max(0, ...BILLS.map(([a]) => t > a + .1 ? Math.exp(-(t - a - .1) * 6) : 0));
  rr(60, 150, 330, 84, 42, 'rgba(14,16,26,.82)'); txt('СЕРИЯ 1', 225, 208, 46, '#fff', 0);
  ctx.save(); ctx.translate(850, 192); ctx.scale(1 + bump * .18, 1 + bump * .18); rr(-170, -42, 340, 84, 42, m < 0 ? 'rgba(150,18,38,.9)' : 'rgba(14,16,26,.82)', m < 0 ? '#ff6b78' : '#58d68d', 5); txt((m < 0 ? '−' : '') + Math.abs(m).toLocaleString('ru-RU') + ' $', 0, 17, 50, m < 0 ? '#fff' : '#7df0a9', 0); ctx.restore();
  BILLS.forEach(([a, n, v], i) => { const d = t - a, life = Math.min(1, (BILLS[i + 1] || [99])[0] - a); if (d > 0 && d < life) { ctx.globalAlpha = 1 - prog(d, life - .12, life); pop(540, 480 - d * 70, d / .2, () => { txt('−' + v.toLocaleString('ru-RU') + ' $', 0, 0, 110, '#ff4b5c', 14); txt(n, 0, 62, 52, '#fff', 9); }, (i - 1) * .06); ctx.globalAlpha = 1; } });
}
function choice(t) {
  const q = t >= T.s9, pulse = i => q ? Math.max(0, Math.sin((t - T.s9) * 5 + i * Math.PI)) * .04 : 0;
  [['1', 'БЕЖАТЬ', '#ff3d5a', '#a50f30', T.one], ['2', 'ОСТАТЬСЯ', '#2f7bff', '#103f9e', T.two]].forEach(([n, s, a, b, ta], i) => pop(300 + i * 480, 1140, prog(t, ta - .05, ta + .22), () => { ctx.scale(1 + pulse(i), 1 + pulse(i)); const g = ctx.createLinearGradient(0, -160, 0, 160); g.addColorStop(0, a); g.addColorStop(1, b); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 30; rr(-222, -165, 444, 330, 44, g); ctx.shadowBlur = 0; rr(-222, -165, 444, 330, 44, null, '#fff', 9); txt(n, 0, 42, 200, '#fff', 9); txt(s, 0, 128, 62, '#fff', 0); }, (i ? 1 : -1) * .025));
  if (t > T.one && t < T.s9 + 9) pop(540, 1140, prog(t, T.two + .3, T.two + .5), () => { ctx.beginPath(); ctx.arc(0, 0, 50, 0, 7); ctx.fillStyle = '#11131c'; ctx.fill(); txt('или', 0, 12, 38, '#fff', 0); });
  if (q) pop(540, 1580, prog(t, T.s9 + .1, T.s9 + .35), () => { rr(-400, -56, 800, 112, 56, '#fff'); const c = Math.floor((t - T.s9) / .55) % 4, s = ['1', '1', '2', '2'][c]; txt('Твой комментарий:', -350, 17, 46, '#7b8190', 0, 'left', 800); txt(s, 175, 24, 68, '#11131c', 0, 'left'); if (Math.floor(t * 4) % 2) { ctx.fillStyle = '#2f7bff'; ctx.fillRect(228, -32, 6, 64); } ctx.beginPath(); ctx.arc(342, 0, 44, 0, 7); ctx.fillStyle = '#2f7bff'; ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(324, -22); ctx.lineTo(368, 0); ctx.lineTo(324, 22); ctx.lineTo(332, 0); ctx.fill(); });
}
function advert(t) {
  const d = t - T.ad, end = T.s8 - T.ad;
  if (d < .55) { pop(540, 760, d / .16, () => { rr(-330, -150, 660, 250, 50, '#ff3d5a', '#fff', 12); txt('СТОП!', 0, 32, 190, '#fff', 0); }, -.05); return; }
  // honest label and a countdown, so viewers know the story comes back
  rr(60, 150, 290, 76, 38, 'rgba(14,16,26,.85)'); txt('РЕКЛАМА', 205, 205, 44, '#ffd23c', 0);
  rr(380, 150, 640, 76, 38, 'rgba(14,16,26,.85)'); txt('погоня через ' + Math.max(1, Math.ceil(end - d)), 700, 205, 44, '#fff', 0); rr(60, 246, 960, 14, 7, 'rgba(255,255,255,.3)'); rr(60, 246, 960 * prog(d, .55, end), 14, 7, '#ffd23c');
  const k = out3(prog(d, .55, .95)), hi = t < L[7].a ? -1 : t < at(7, .34) ? 0 : t < at(7, .66) ? 2 : -1;
  ctx.save(); ctx.translate(720 + (1 - k) * 700, 820 + Math.sin(t * 2) * 6); ctx.rotate(.03 + (1 - k) * .3); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 50; rr(-305, -500, 610, 1010, 66, '#11131c'); ctx.shadowBlur = 0;
  ctx.save(); ctx.beginPath(); ctx.roundRect(-285, -480, 570, 970, 50); ctx.clip(); ctx.fillStyle = '#b9d7ea'; ctx.fillRect(-285, -480, 570, 970); ctx.fillStyle = '#fff'; ctx.fillRect(-285, -480, 570, 130);
  ctx.beginPath(); ctx.arc(-215, -413, 42, 0, 7); ctx.fillStyle = '#ff4f8b'; ctx.fill(); txt('Р', -215, -396, 50, '#fff', 0); txt('Бот с редуксами', -155, -415, 40, '#11131c', 0, 'left'); txt('бот', -155, -374, 30, '#7b8190', 0, 'left', 800);
  pop(0, -185, prog(d, .9, 1.1), () => { rr(-262, -130, 524, 262, 28, '#fff'); ['🎮 Редуксы Majestic RP', 'Скачай из каталога,', 'собери свой и подбери', 'настройки под свой ПК'].forEach((s, i) => txt(s, -236, -72 + i * 54, i ? 36 : 38, '#11131c', 0, 'left', i ? 800 : 900)); });
  ['📦 Каталог редуксов', '🛠 Собрать свой 🔒', '🎯 Настройки под ПК 🔒', '💎 Премиум · 100 ⭐'].forEach((s, i) => pop(0, 20 + i * 112, prog(d, 1.05 + i * .1, 1.25 + i * .1), () => { const on = hi === i; if (on) ctx.scale(1.05, 1.05); rr(-262, -48, 524, 96, 24, on ? '#ffd23c' : '#4d8fc0', on ? '#11131c' : null, 6); txt(s, 0, 14, 40, on ? '#11131c' : '#fff', 0); }));
  if (hi >= 0) { const y = 48 + hi * 112 + Math.abs(Math.sin(t * 7)) * 12; ctx.font = '90px "Noto Color Emoji",sans-serif'; ctx.textAlign = 'center'; ctx.fillText('👆', 190, y + 70); }
  ctx.restore(); ctx.restore();
  pop(540, 1600, prog(t, at(7, .7), at(7, .7) + .2), () => { const p = 1 + Math.sin(t * 10) * .035; ctx.scale(p, p); rr(-390, -62, 780, 124, 62, '#ffd23c', '#11131c', 10); txt('ССЫЛКА В ПРОФИЛЕ', 0, 23, 66, '#11131c', 0); });
}
window.renderAt = t => {
  t = clamp(t, 0, DUR - .001); ctx.setTransform(1, 0, 0, 1, 0, 0); scene3D(t);
  const g = ctx.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, 'rgba(5,8,20,.45)'); g.addColorStop(1, 'rgba(5,8,20,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 360);
  const fl = t - T.hit; if (fl >= 0 && fl < .12) { ctx.fillStyle = `rgba(255,255,255,${.75 * (1 - fl / .12)})`; ctx.fillRect(0, 0, W, H); }
  if (t < T.s2) { const s = Math.min(10, 8 + (t / T.hit) * 2); pop(540, 400, 1, () => { rr(-190, -78, 380, 130, 40, '#ffd23c', '#11131c', 10); txt('0:' + s.toFixed(0).padStart(2, '0'), 0, 22, 100, '#11131c', 0); }, -.03); if (fl > 0) pop(540, 640, fl / .18, () => txt('БАМ!', 0, 0, 190, '#ff4b5c', 18), -.12); }
  if (t >= T.s2 && t < at(1, .5)) { pop(540, 390, prog(t, T.s2 + .15, T.s2 + .4) * (1 - prog(t, at(1, .5) - .12, at(1, .5))), () => { txt('ПЁТР', 0, 0, 150, '#fff', 16); txt('в городе 10 секунд', 0, 72, 54, '#ffd23c', 9); }, -.02); }
  if (t >= T.s3 && t < T.s4) pop(540, 400, prog(t, T.s3 + .25, T.s3 + .5), () => { rr(-440, -110, 880, 200, 36, '#d81f4a', '#fff', 9); txt('ТИП №1', 0, -34, 56, '#ffd23c', 0); txt('ГОНЩИК БЕЗ ТОРМОЗОВ', 0, 44, 62, '#fff', 0); }, -.025);
  if (t >= T.ad && t < T.s8) advert(t);
  if (t >= T.s8) choice(t); if (t >= T.s2 && (t < T.ad || t >= T.s8)) hud(t); if (t >= T.s8 && t < T.one) pop(540, 420, prog(t, T.s8 + .2, T.s8 + .4), () => txt('ЧТО ДЕЛАТЬ?', 0, 0, 120, '#ffd23c', 15), .02);
  if (t >= T.s9) pop(540, 400, prog(t, T.s9 + .1, T.s9 + .35), () => { txt('РЕШАЕШЬ ТЫ', 0, -20, 112, '#ffd23c', 15); txt('от этого зависит серия 2', 0, 46, 50, '#fff', 9); }, -.02);
  subs(t);
};
window.MUSIC = { start: T.s2, stop: T.one - 1.1, mute: [T.ad - .02, T.ad + .55], hit: T.hit };
window.READY = true;

// ---------- channel art: renderBrand('avatar' | 'banner') draws one still into the canvas ----------
window.renderBrand = kind => {
  const av = kind === 'avatar', w = av ? 1080 : 2560, h = av ? 1080 : 1440; cv.width = w; cv.height = h; renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h;
  HIDE.forEach(o => o.g.visible = false); ST.shake = 0; ctx.setTransform(1, 0, 0, 1, 0, 0); mood('sunset'); hemi.color.set('#ffe9dc'); hemi.intensity = 4.2;
  if (av) {
    focus(0, -30); pose(petr, 1, { x: 0, z: -30, ry: -.16, face: 'scared', aR: [-2.7, .5, -.3], aL: [-2.7, .5, -.3], hz: .07 });
    cops.forEach((c, i) => { drive(c, i ? 2.4 : -2.4, -35.5, i ? -.25 : .25, 0, 1); flash(c, i ? .05 : .3); }); cam(0, 1.85, -27.2, 0, 1.68, -30, 38, 0); composer.render(); ctx.drawImage(GL, 0, 0);
  } else {
    const z = -30; focus(0, z); drive(muscle, 0, z, Math.PI + .5, 0, 1); rideCrew(1, 0, z, Math.PI + .5, 0);
    cops.forEach((c, i) => { drive(c, i ? 4.6 : -3.9, z + 6 + i * 1.5, Math.PI + .3, 0, 1); flash(c, i ? .05 : .3); }); cam(-1.2, 2.2, z - 10, -.2, 2.0, z, 36, 0); composer.render(); ctx.drawImage(GL, 0, 0);
    ctx.save(); ctx.translate(w / 2, 655); ctx.rotate(-.015); txt('СУДЬБА ПЕТРА', 0, 0, 150, '#ffd23c', 18); ctx.restore(); // phones show only the central 1546x423 area (y 508-931)
  }
};
