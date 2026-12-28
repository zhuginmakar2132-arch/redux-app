// «Типы игроков RP», серия 2 «Коп по уставу» (зрители выбрали «остаться»). Everything is a pure function of time.
import { THREE, ST, GL, H, HIDE, L, W, G, at, back, bits, box, burst, cam, clamp, composer, cop, cops, ctx, drive, flash, focus, hemi, human, lerp, mat, mesh, mk, mood, muscle, out3, petr, pop, pose, prog, puff, racer, rnd, rr, smooth, subs, suitcase, tex, toss, txt, wipeLine } from './city.js';

const Z = -300, wob = (t, s = 9, a = .06) => Math.sin(t * s) * a;
const lawyer = human({ skin: '#eec09a', hair: '#c9c4bb', shirt: '#ffffff', jacket: '#3d4a63', pants: '#2c3547', tie: '#e8b321', shoes: '#15171c' }); HIDE.push(lawyer);
// paper tickets, the rule book and handcuffs
const ticketTex = (() => { const c = mk(256, 340), g = c.getContext('2d'); g.fillStyle = '#fffdf2'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#d81f4a'; g.fillRect(0, 0, 256, 84); g.fillStyle = '#fff'; g.font = '900 54px Rubik'; g.textAlign = 'center'; g.fillText('ШТРАФ', 128, 62); g.fillStyle = '#9aa0a8'; for (let i = 0; i < 6; i++) g.fillRect(28, 112 + i * 28, i % 2 ? 150 : 200, 10); g.fillStyle = '#d81f4a'; g.font = '900 48px Rubik'; g.fillText('$$$', 128, 322); return tex(c); })();
const ticket = () => { const g = G(); mesh(new THREE.PlaneGeometry(.34, .45), mat('#fff', { map: ticketTex, side: THREE.DoubleSide }), 0, 0, 0, g); HIDE.push({ g }); return g; };
const tickets = [...Array(16)].map(ticket), pad = ticket();
const book = G(); HIDE.push({ g: book }); { const c = mk(256, 340), g = c.getContext('2d'); g.fillStyle = '#1b2f66'; g.fillRect(0, 0, 256, 340); g.strokeStyle = '#ffd34d'; g.lineWidth = 10; g.strokeRect(16, 16, 224, 308); g.fillStyle = '#ffd34d'; g.font = '900 60px Rubik'; g.textAlign = 'center'; g.fillText('УСТАВ', 128, 150); g.font = '800 30px Rubik'; g.fillText('том 48', 128, 210); const p = mat('#f5efdf'), f = mat('#fff', { map: tex(c) }), b = mat('#1b2f66'); mesh(new THREE.BoxGeometry(.62, .82, .3), [p, b, p, p, f, b], 0, 0, 0, book); }
const cuffs = G(); HIDE.push({ g: cuffs }); { const m = mat('#dfe4ea', { roughness: .2, metalness: .7 }); for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.12, .028, 8, 24), m, s * .19, 0, 0, cuffs); box(.16, .03, .03, m, 0, 0, 0, cuffs); }

const T = { s2: L[1].a - .2, s3: L[2].a - .2, f1: at(2, .2), k2: at(2, .34), f2: at(2, .55), k3: at(2, .67), f3: at(2, .84), s4: L[3].a - .2, f4: at(3, .33), wipe: at(3, .42), s5: L[4].a - .25, s6: L[5].a - .2, cuffs: at(5, .62), s7: L[6].a - .2, law: at(6, .5), s8: L[7].a - .15, one: at(7, .24), two: at(7, .6), s9: L[8].a - .15 };
const F0 = at(0, .62);
const BILLS = [[F0, 'моргнул', 300], [T.f1, 'стоит криво', 400], [T.f2, 'громко дышит', 500], [T.f3, 'чихнул', 1000], [T.f3 + .32, 'чихнул ещё раз', 1000], [T.f4, 'скучная графика', 100]];
window.CUES = [...BILLS.flatMap(([t]) => [{ t, k: 'stamp' }, { t: t + .12, k: 'coin' }]), { t: 0, k: 'siren', d: 2 }, { t: T.s2, k: 'whoosh' }, { t: T.s2 + .3, k: 'stamp' }, { t: at(1, .62), k: 'sparkle' }, { t: T.k2, k: 'whoosh' }, { t: T.k3, k: 'whoosh' }, { t: T.f3 - .18, k: 'sneeze' }, { t: T.wipe, k: 'sparkle' }, { t: at(3, .5), k: 'pop' }, { t: at(3, .76), k: 'pop' },
  { t: T.s5 - .02, k: 'scratch' }, { t: at(4, .5), k: 'engine_far', d: 2.2 }, { t: T.s6, k: 'whoosh' }, { t: T.cuffs, k: 'cuffs' }, { t: T.cuffs + .5, k: 'cuffs' }, { t: T.s7, k: 'whoosh' }, { t: T.law, k: 'screech' }, { t: T.law + .1, k: 'boing' }, { t: T.one, k: 'stamp' }, { t: T.two, k: 'stamp' }, { t: T.s9 + .1, k: 'whoosh' }, { t: at(8, .42), k: 'pop' }, { t: at(8, .62), k: 'pop' }];
window.MUSIC = { start: .05, stop: T.one - 1, mute: [T.s5 - .02, T.s5 + .5], hit: 0 };

// evening light with a soft front fill, so faces stay readable against the sunset
function eve(n = 'sunset') { mood(n); if (n === 'sunset') { hemi.color.set('#ffe9dc'); hemi.intensity = 3.9; } }
const back2 = (t, k = 1) => cops.forEach((c, i) => { drive(c, i ? 3.3 : -3.3, Z - 4.8 - i * .8, i ? -.45 : .45, 0, t); flash(c, t + i * .3, k); });
const stuck = (n, x, z) => { for (let i = 0; i < n; i++) { const g = tickets[i]; g.visible = true; g.position.set(x + [.02, -.17, .18, -.02, .15, -.15][i % 6], [1.2, 1.0, 1.02, .72, 1.32, 1.36][i % 6], z + .21 + i * .008); g.rotation.set(0, 0, [.1, -.25, .3, -.08, .4, -.35][i % 6]); g.scale.setScalar(.62); } };
const writing = t => ({ aR: [-1.35 + wob(t, 26, .07), -.45, -.5], aL: [-1.25, -.35, -.6] });
function padAt(x, y, z, ry = 0) { pad.visible = true; pad.position.set(x, y, z); pad.rotation.set(-.5, ry, 0); pad.scale.setScalar(.8); }
function show() { composer.render(); ctx.drawImage(GL, 0, 0); }

function scene3D(t) {
  HIDE.forEach(h => h.g.visible = false); tickets.forEach(g => g.scale.setScalar(1)); ST.shake = 0;
  if (t < T.s2) { // 1. the blink that costs 300 $
    eve(); focus(0, Z); back2(t); const bl = t > F0 - .28 && t < F0 + .1, d = t - F0;
    pose(petr, t, { x: -.62, z: Z, ry: .25, face: d > .1 ? 'scared' : bl ? 'blink' : 'happy', aR: d > .1 ? [-2.3, .5, -.4] : [0, .1, -.1], aL: d > .1 ? [-2.3, .5, -.4] : [0, .1, -.1], hy: .3 }); if (bl) petr.fm.map = blinkFace();
    pose(cop, t, { x: .68, z: Z + .1, ry: -.3, face: 'angry', hx: bl ? .1 : 0, hy: -.45, ...(d < 0 ? writing(t) : { aR: [-1.7, -.2, 0], aL: [-.4, .3, -1.6] }) }); if (d < 0) padAt(.55, 1.28, Z + .62, -.3); else { const g = tickets[0], k = out3(prog(d, 0, .35)); g.visible = true; g.position.set(lerp(.6, -.1, k), lerp(1.4, 1.75, k), Z + lerp(.6, 3.2, k)); g.rotation.set(0, 0, lerp(2, -.1, k) + wob(t, 4, .05)); g.scale.setScalar(1.25); }
    ST.shake = d > 0 ? .25 * Math.exp(-d * 6) : 0; cam(lerp(.1, 0, prog(t, 0, 3)), 1.55, Z + lerp(6.6, 5.9, prog(t, 0, 3.5)), 0, 1.5, Z, 42, t);
  } else if (t < T.s3) { // 2. meet the cop by the book: hero shot from below
    eve(); focus(0, Z); back2(t); const d = t - T.s2, k = back(prog(t, at(1, .42), at(1, .42) + .3)), odd = t > at(1, .68);
    pose(cop, t, { x: 0, z: Z, face: odd ? 'grin' : 'angry', hx: -.08, hy: odd ? .25 : 0, aR: k > .05 ? [-1.35, -.38, -.25] : [-.5, .3, -1.6], aL: k > .05 ? [-1.35, -.38, -.25] : [-.5, .3, -1.6] });
    if (k > .02) { book.visible = true; book.position.set(0, 1.08, Z + .72); book.rotation.set(-.12, wob(t, 2, .15), 0); book.scale.setScalar(k * (odd ? 1.12 : 1)); }
    cam(lerp(-.5, .5, prog(d, 0, 4.2)), .75, Z + 5.4, 0, 1.42, Z, 42, t);
  } else if (t < T.s4) { // 3. fines in quick cuts
    eve(); focus(0, Z); back2(t); const s = t < T.k2 ? 0 : t < T.k3 ? 1 : 2, fx = [T.f1, T.f2, T.f3][s], d = t - fx, n = 1 + BILLS.slice(1, 5).filter(b => t > b[0] + .1).length; const lean = s === 0 ? .3 : 0, puffd = s === 1 ? Math.max(0, Math.sin(t * 7)) : 0, sn = s === 2 ? prog(t, fx - .45, fx - .12) - prog(t, fx - .1, fx + .02) * 1.9 + prog(t, fx + .1, fx + .4) * .9 : 0;
    pose(petr, t, { x: -.55, z: Z + .2, ry: .15, rz: lean, face: s === 1 ? 'scared' : s === 2 ? (d > -.12 ? 'dizzy' : 'sad') : 'normal', hx: -sn * .5, bx: -sn * .25, hy: d > 0 ? .5 : 0, aR: s === 0 ? [0, .15, 0] : [-.2, .2, -.4], aL: s === 0 ? [0, .5, 0] : [-.2, .2, -.4] }); petr.hips.scale.set(1 + puffd * .16, 1 + puffd * .05, 1 + puffd * .2); if (!lean) stuck(n, -.5, Z + .22);
    pose(cop, t, { x: .72, z: Z + .1, ry: -.35, face: 'angry', hy: -.4, ...(d < 0 ? writing(t) : { aR: [-1.55, -.75, 0], aL: [-1.25, -.3, -.6] }) }); if (d < 0) padAt(.6, 1.28, Z + .62, -.3); if (s === 2 && d > -.1) { burst(bits, t, fx - .08, -.45, 1.7, Z + .6, 2.2, 5, 2.5, .8); ST.shake = .2 * Math.exp(-(d + .1) * 6); }
    const kx = [.0, .12, -.2][s]; cam(kx, [1.45, 1.7, 1.5][s], Z + [6.4, 5.3, 5.0][s], .05, [1.4, 1.5, 1.5][s], Z, 42, t, [0, .04, -.05][s]);
  } else if (t < T.s5) { // 4. dull graphics are an offence too
    const k = smooth(prog(t, T.wipe, T.wipe + .5)), go = n => { eve(n); focus(0, Z); back2(t); pose(petr, t, { x: -.62, z: Z, ry: .15, face: k > .5 ? 'happy' : 'sad', hy: k > .5 ? 0 : .3, aR: k > .5 ? [-2.6, .4, -.3] : [0, .1, -.1], aL: k > .5 ? [-2.6, .4 + wob(t, 11, .2), -.3] : [0, .1, -.1] }); stuck(6, -.58, Z + .02);
      pose(cop, t, { x: .66, z: Z, ry: -.12, face: k > .5 ? 'grin' : 'angry', hx: k < .5 ? -.35 : 0, aR: k < .5 ? [-2.7, .1, -.1] : [-1.1, .3, -1.9], aL: k < .5 ? [-.4, .3, -1.6] : [-.4, .3, -1.6] }); cam(0, 1.6, Z + 7.6, 0, 1.0, Z, 44, t); composer.render(); };
    go('dull'); ctx.drawImage(GL, 0, 0); if (k > 0) { go('sunset'); const w = Math.ceil(W * k); ctx.drawImage(GL, 0, 0, w, H, 0, 0, w, H); wipeLine(W * k, k); } return;
  } else if (t < T.s6) { // 5. the racer sneaks away behind their backs
    eve(); focus(0, Z - 4); const d = t - T.s5, go = prog(t, at(4, .42), T.s6), dist = go * go * 15; cops.forEach((c, i) => { drive(c, i ? 5.4 : -4.2, Z - 8, i ? -.45 : .45, 0, t); flash(c, t + i * .3, .6); });
    const x = lerp(-1.6, .4, smooth(prog(go, 0, .5))), z = Z - 3.6 - dist, ry = Math.PI - lerp(.9, 0, smooth(prog(go, 0, .5))); drive(muscle, x, z, ry, dist, t); const c = Math.cos(ry), s = Math.sin(ry); pose(racer, t, { x: x + .42 * c - .5 * s, z: z - .42 * s - .5 * c, ry, lR: [-1.45, 1.2], lL: [-1.45, 1.2], face: 'grin', aR: [-1.25, -.25, -.2], aL: go > .3 ? [-2.7, .3 + wob(t, 12, .35), -.3] : [-1.3, -.2, -1.7], hy: 2.4 }); if (go > .05) puff(t, x, z, .5, .5);
    pose(petr, t, { x: -1.0, z: Z + .3, ry: .9, face: 'scared', hy: .75, aL: [-1.45, .9, 0], aR: [-.2, .1, -.3] }); stuck(0); pose(cop, t, { x: 1.05, z: Z + .3, ry: -.45, face: 'normal', hx: .25, ...writing(t) }); padAt(.92, 1.24, Z + .82, -.4);
    cam(0, 2.2, Z + 7.2, .05, 1.35, Z - 1, 43, t);
  } else if (t < T.s7) { // 6. handcuffs
    eve(); focus(0, Z); back2(t); const k = back(prog(t, T.cuffs, T.cuffs + .3)); pose(petr, t, { x: -.62, z: Z, ry: .2, face: 'scared', hy: .3, hz: wob(t, 22, .05), aR: [-2.6, .4, -.3], aL: [-2.6, .4, -.3] }); stuck(6, -.56, Z + .02);
    pose(cop, t, { x: .7, z: Z + .1, ry: -.25, face: k > .3 ? 'grin' : 'angry', hy: -.2, aR: k > .05 ? [-1.3, -.3, -.2] : [-.3, .1, -.2], aL: [-.4, .3, -1.6] }); if (k > .02) { cuffs.visible = true; cuffs.position.set(.12, 1.22, Z + 1.0); cuffs.rotation.set(.2, wob(t, 5, .5), wob(t, 7, .35)); cuffs.scale.setScalar(k * 1.25); }
    const z = smooth(prog(t, T.cuffs - .1, T.cuffs + .4)); cam(lerp(0, .12, z), 1.6, Z + lerp(6.6, 5.2, z), lerp(0, .08, z), 1.45, Z, 42, t);
  } else { // 7-9. the lawyer bursts in, then the question
    eve(); focus(0, Z); back2(t, t > T.s8 ? .6 : 1); const r = prog(t, T.s7, T.law), in_ = t < T.law, q = t > T.s9, one = t > T.one && t < T.two; const lz = lerp(Z - 13, Z + .15, r), run = Math.sin(t * 16);
    pose(lawyer, t, { x: lerp(.35, 0, r), z: lz, y: in_ ? Math.abs(run) * .1 : 0, face: 'grin', bx: in_ ? .2 : 0, lR: in_ ? [run * .9, .5] : [0, 0], lL: in_ ? [-run * .9, .5] : [0, 0], aR: in_ ? [-run * .9, .1, -.9] : [-1.0, .15 + wob(t, 6, .06), -1.5], aL: in_ ? [-2.6, .3, -.2] : [-.4, .35, -1.6], hz: in_ ? 0 : wob(t, 5, .06) });
    suitcase.visible = true; suitcase.position.set(in_ ? .35 - .5 : -.02, in_ ? .55 : 0, lz + (in_ ? 0 : .7)); suitcase.rotation.set(0, in_ ? 1.4 : .15, 0); suitcase.scale.setScalar(.8);
    for (let i = 6; i < 16; i++) { const a = T.s7 + .25 + i * .12, d = t - a; if (d > 0 && d < 1.5) toss(tickets[i], d, (rnd(i) - .5) * 1.2, 1.7, lerp(Z - 13, Z, prog(a, T.s7, T.law)), (rnd(i, 2) - .5) * 3, 5, 2, 3, .05); }
    pose(petr, t, { x: -1.0, z: Z, ry: .2, face: q ? 'normal' : in_ ? 'scared' : one ? 'happy' : 'sad', hy: in_ ? .7 : one ? .6 : 0, aR: q ? [-1.0, .4, -1.9] : [-.1, .1, -.1], aL: q ? [-1.0, .4, -1.9] : [-.1, .1, -.1] }); stuck(6, -.95, Z + .02);
    pose(cop, t, { x: 1.02, z: Z, ry: -.25, face: 'angry', hy: in_ ? -.8 : -.2, aR: [-1.3, -.5, -.6], aL: [-1.3, -.5, -.6] }); ST.shake = !in_ ? .2 * Math.exp(-(t - T.law) * 6) : 0;
    const k = smooth(prog(t, T.s8 - .1, T.s8 + .4)); cam(0, lerp(1.7, 1.75, k), Z + lerp(7.3, 7.9, k) - prog(t, T.s8, T.s8 + 9) * .5, 0, lerp(1.45, .82, k), Z, 42, t);
  }
  show();
}
let _blink; function blinkFace() { if (_blink) return _blink; const c = mk(256, 256), g = c.getContext('2d'); g.fillStyle = '#f1bd94'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#2b1a12'; g.lineWidth = 12; g.lineCap = 'round'; for (const x of [76, 180]) { g.beginPath(); g.moveTo(x - 26, 118); g.lineTo(x + 26, 118); g.moveTo(x - 26, 76); g.lineTo(x + 26, 76); g.stroke(); } g.beginPath(); g.moveTo(100, 196); g.quadraticCurveTo(128, 208, 158, 194); g.stroke(); return _blink = tex(c); }

// ---------- overlays ----------
function hud(t) {
  let m = -6700; BILLS.forEach(([a, , v]) => m -= v * smooth(prog(t, a + .1, a + .35))); m = Math.round(m); const bump = Math.max(0, ...BILLS.map(([a]) => t > a + .1 ? Math.exp(-(t - a - .1) * 6) : 0));
  rr(60, 150, 330, 84, 42, 'rgba(14,16,26,.82)'); txt('СЕРИЯ 2', 225, 208, 46, '#fff', 0);
  ctx.save(); ctx.translate(850, 192); ctx.scale(1 + bump * .18, 1 + bump * .18); rr(-170, -42, 340, 84, 42, 'rgba(150,18,38,.9)', '#ff6b78', 5); txt('−' + Math.abs(m).toLocaleString('ru-RU') + ' $', 0, 17, 50, '#fff', 0); ctx.restore();
  BILLS.forEach(([a, n, v], i) => { const d = t - a, life = Math.min(1.1, (BILLS[i + 1] || [99])[0] - a); if (d > 0 && d < life) { ctx.globalAlpha = 1 - prog(d, life - .1, life); pop(540, 440 - d * 30, d / .16, () => { rr(-330, -120, 660, 210, 30, 'rgba(255,253,242,.96)', '#d81f4a', 12); txt('ШТРАФ −' + v.toLocaleString('ru-RU') + ' $', 0, -22, 74, '#d81f4a', 0); txt(n, 0, 54, 54, '#11131c', 0); }, (i % 2 ? .05 : -.05)); ctx.globalAlpha = 1; } });
}
function choice(t) {
  const q = t >= T.s9, pulse = i => q ? Math.max(0, Math.sin((t - T.s9) * 5 + i * Math.PI)) * .04 : 0;
  [['1', 'АДВОКАТ', '#ff3d5a', '#a50f30', T.one], ['2', 'САМ', '#2f7bff', '#103f9e', T.two]].forEach(([n, s, a, b, ta], i) => pop(300 + i * 480, 1140, prog(t, ta - .05, ta + .22), () => { ctx.scale(1 + pulse(i), 1 + pulse(i)); const g = ctx.createLinearGradient(0, -160, 0, 160); g.addColorStop(0, a); g.addColorStop(1, b); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 30; rr(-222, -165, 444, 330, 44, g); ctx.shadowBlur = 0; rr(-222, -165, 444, 330, 44, null, '#fff', 9); txt(n, 0, 42, 200, '#fff', 9); txt(s, 0, 128, 62, '#fff', 0); }, (i ? 1 : -1) * .025));
  if (t > T.one) pop(540, 1140, prog(t, T.two + .3, T.two + .5), () => { ctx.beginPath(); ctx.arc(0, 0, 50, 0, 7); ctx.fillStyle = '#11131c'; ctx.fill(); txt('или', 0, 12, 38, '#fff', 0); });
  if (q) pop(540, 1580, prog(t, T.s9 + .1, T.s9 + .35), () => { rr(-400, -56, 800, 112, 56, '#fff'); const s = ['1', '1', '2', '2'][Math.floor((t - T.s9) / .55) % 4]; txt('Твой комментарий:', -350, 17, 46, '#7b8190', 0, 'left', 800); txt(s, 175, 24, 68, '#11131c', 0, 'left'); if (Math.floor(t * 4) % 2) { ctx.fillStyle = '#2f7bff'; ctx.fillRect(228, -32, 6, 64); } ctx.beginPath(); ctx.arc(342, 0, 44, 0, 7); ctx.fillStyle = '#2f7bff'; ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(324, -22); ctx.lineTo(368, 0); ctx.lineTo(324, 22); ctx.lineTo(332, 0); ctx.fill(); });
}
window.renderAt = t => {
  t = clamp(t, 0, DUR - .001); ctx.setTransform(1, 0, 0, 1, 0, 0); petr.hips.scale.set(1, 1, 1); suitcase.scale.setScalar(1); scene3D(t);
  const g = ctx.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, 'rgba(5,8,20,.45)'); g.addColorStop(1, 'rgba(5,8,20,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 360);
  if (t < F0 - .05) pop(540, 400, 1, () => { rr(-400, -84, 800, 136, 40, '#2f7bff', '#fff', 9); txt('2 — ОСТАТЬСЯ', 0, 14, 84, '#fff', 0); }, -.02);
  if (t >= T.s2 && t < T.s3) pop(540, 400, prog(t, T.s2 + .2, T.s2 + .45), () => { rr(-400, -110, 800, 200, 36, '#24407e', '#fff', 9); txt('ТИП №2', 0, -34, 56, '#ffd23c', 0); txt('КОП ПО УСТАВУ', 0, 46, 76, '#fff', 0); }, -.025);
  if (t >= T.wipe + .3 && t < T.s5) {
    rr(60, 256, 260, 66, 33, 'rgba(14,16,26,.85)'); txt('РЕКЛАМА', 190, 303, 40, '#ffd23c', 0);
    pop(540, 1180, prog(t, at(3, .5), at(3, .5) + .25), () => { rr(-400, -110, 800, 200, 46, '#fff', '#11131c', 8); txt('СОБЕРИ СВОЙ РЕДУКС', 0, -22, 62, '#11131c', 0); txt('в нашем Telegram-боте', 0, 44, 52, '#1d7fe0', 0); });
    pop(540, 1590, prog(t, at(3, .76), at(3, .76) + .2), () => { const p = 1 + Math.sin(t * 10) * .035; ctx.scale(p, p); rr(-390, -62, 780, 124, 62, '#ffd23c', '#11131c', 10); txt('ССЫЛКА В ПРОФИЛЕ', 0, 23, 66, '#11131c', 0); });
  }
  if (t >= T.s5 && t < T.s6) pop(540, 420, prog(t, at(4, .5), at(4, .5) + .2), () => txt('Т-С-С-С...', 0, 0, 120, '#fff', 15), -.04);
  if (t >= T.law && t < T.s8 + .1) pop(540, 420, prog(t, T.law, T.law + .2), () => { txt('ПРОТЕСТУЮ!', 0, 0, 130, '#ffd23c', 16); }, -.04);
  if (t >= T.s8 + .1 && t < T.s9) pop(540, 420, prog(t, T.s8 + .1, T.s8 + .3), () => txt('ЧТО ДЕЛАТЬ?', 0, 0, 120, '#ffd23c', 15), .02);
  if (t >= T.s8) choice(t); hud(t);
  if (t >= T.s9) pop(540, 400, prog(t, T.s9 + .1, T.s9 + .35), () => { txt('РЕШАЕШЬ ТЫ', 0, -20, 112, '#ffd23c', 15); txt('от этого зависит серия 3', 0, 46, 50, '#fff', 9); }, -.02);
  subs(t);
};
window.READY = true;
