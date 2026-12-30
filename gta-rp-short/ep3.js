// «Типы игроков RP», серия 3 «Адвокат всех подряд» (вариант «взять адвоката»).
import { A, CX, JX, V3, promo, at, back, bars, bill, bits, burst, chat, cop, court, cuffs, ctx, drive, eye, flashW, friend, gavel, jail, judge, kick, lawyer, lerp, look, muscle, petr, play, police, prog, puff, racer, ride, rr, sandwich, show, smooth, stuck, suitcase, tag, title, toss, trash, txt, wob, word } from './director.js';
const Z = -300, X = CX, room = (m = 'court') => { look(m, X, 0); court.visible = true; };
const La = (t, o) => A(lawyer, t, { x: X, z: 1.2, face: 'grin', ...o }), P = (t, o) => A(petr, t, { x: X - 1, z: 1.2, ry: .2, face: 'sad', ...o }), C = (t, o) => A(cop, t, { x: X + 1, z: 1.2, ry: -.2, face: 'angry', ...o });
const J = (t, o) => A(judge, t, { x: X, y: .7, z: -2.6, face: 'angry', ...o });
const bang = (t, a) => { const d = t - a, h = d < -.25 ? 0 : d < 0 ? Math.sin((d + .25) / .25 * Math.PI / 2) : Math.max(0, 1 - d * 14); J(t, { aR: [-1.35 - h * .9, 0, -.3], aL: [-1, .3, -.6] }); V3(gavel, X - .4, 1.86 + h * .6, -1.5, -h * .8, 0, 0, 1.3); kick(t, a, .35); };
const footage = (t, close) => { const z = Z - (t - at(15, 0)) * 9; ride(muscle, t, 0, z, Math.PI, -z, [racer, { face: 'grin' }], [petr, { face: 'scared', aR: [-2.75 + wob(t, 21, .15), .25, -.25], aL: [-2.75 + wob(t, 19, .15), .1, -.25] }]); return z; };
const rec = (a, b) => [a, b, t => { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 7; for (const [x, y, sx, sy] of [[60, 350, 1, 1], [1020, 350, -1, 1], [60, 1340, 1, -1], [1020, 1340, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x + 90 * sx, y); ctx.lineTo(x, y); ctx.lineTo(x, y + 90 * sy); ctx.stroke(); } if (t % 1 < .6) { ctx.fillStyle = '#ff2a3d'; ctx.beginPath(); ctx.arc(820, 392, 17, 0, 7); ctx.fill(); } txt('REC', 850, 410, 50, '#fff', 6, 'left'); }];
const cell = (t, o = {}) => { look('cell', JX, 0); jail.visible = true; };
const duo = (t, d, k) => { cell(t); A(petr, t, { x: JX - .55, z: .3, ry: .35, hy: .4, face: 'normal', aR: 'think', aL: 'cross' }); A(friend, t, { x: JX + .6, z: .3, ry: -.25, face: 'grin', aR: [-1.1, .3 + wob(t, 6, .1), -1.2], aL: 'hips' }); eye(t, JX, .85, 0, 7.4, wob(t, .5, .05), .1, { push: .05 }); };
const cs = at(12, .72), sw = at(13, .72), g1 = at(3, 0) + .15, g2 = at(11, .3), g3 = at(20, .38);
const PR = promo({ i: 17, before: 'dull', names: ['ЗАКАТ', 'НЕОН', 'ЛЕТО'], tap: 'жмёшь', out: 'можно' });
play({
  ep: 3, money: -10000, one: .3, two: .68, pick: ['ПОВЕРИТЬ', 'ОТСИДЕТЬ'],
  bills: [[at(21, .75), 'услуги адвоката', -50000, 'СЧЁТ ']],
  cues: [{ t: at(0, .6), k: 'scratch' }, { t: at(2, .1), k: 'stamp' }, ...[g1, g1 + .3, at(5, 0) + .05, g2, g3].map(t => ({ t, k: 'thud' })), { t: at(4, 0), k: 'boing' }, { t: at(6, 0), k: 'boing' }, { t: at(8, .5), k: 'coin' }, { t: cs, k: 'sparkle' }, { t: sw, k: 'boing' }, { t: at(14, .6), k: 'splat' }, { t: at(15, .3), k: 'engine', d: at(16, 0) - at(15, .3) }, ...PR.cues, { t: at(18, .45), k: 'sparkle' }, { t: at(19, .5), k: 'scratch' }, { t: at(20, .5), k: 'crash' }, { t: at(24, 0), k: 'cuffs' }, { t: at(24, .75), k: 'thud' }],
  music: { mute: [[at(13, .55), sw + .4], [at(19, .5), at(20, 0)]], tense: [[at(20, 0), at(21, 0)], [at(24, 0), at(26, 0)]] },
  over: [tag('1 — АДВОКАТ', 0, at(0, .45), '#ff3d5a'), title(2, 3, 'АДВОКАТ ВСЕХ ПОДРЯД', '#7a5312'), word('ТОЖЕ Я!', at(6, 0), at(6, 1) + .2), word('ОТКЛОНЁН!', at(10, .5), at(10, .72), '#ff5a5a'), word('САМ ТАКОЙ!', at(10, .74), at(10, 1) + .2, '#ffd23c'), chat('/try найти доказательства', at(12, .2), at(12, 1) + .2, 'УДАЧНО', cs), word('БУТЕРБРОД?!', sw, at(13, 1) + .3), rec(at(15, .3), at(16, 0) - .1), PR.over, word('СПАСЁН!', at(18, .75), at(18, 1) + .2, '#54e07a'), word('ВИНОВЕН!', at(20, .2), at(20, .5), '#ff5a5a', 150), word('30 МИНУТ', at(20, .55), at(20, 1) + .2, '#ff5a5a', 140), word('−60 000 $', at(22, .4), at(22, 1), '#ff5a5a', 150), word('КТО ЗДЕСЬ?', at(24, .72), at(24, 1) + .2, '#fff'), word('ЧТО ДЕЛАТЬ?', at(26, 0), at(27, 0) - .1, '#ffd23c', 120, .02), flashW(at(20, .5) - .05)],
  shots: [
    [0, 0, t => { look('eve', 0, Z); police(t, Z - 4.8); A(petr, t, { x: -.6, z: Z, ry: .5, face: 'happy', aL: [-1.3, -.1, -.3] }); A(lawyer, t, { x: .6, z: Z, ry: -.5, face: 'grin', aR: [-1.3 + wob(t, 14, .15), -.1, -.3], aL: 'hips' }); eye(t, 0, 1.45, Z, 5.9); }],
    [0, .56, t => { look('eve', 0, Z); police(t, Z - 4.8); A(petr, t, { x: -1.05, z: Z, ry: .5, hy: .4, face: 'scared', aR: 'open', aL: 'open' }); A(lawyer, t, { x: 0, z: Z + .1, ry: .6, face: 'grin', aL: [-1.3 + wob(t, 14, .15), -.1, -.3] }); A(cop, t, { x: 1, z: Z, ry: -.6, face: 'happy', aR: [-1.3 + wob(t, 14, .15), -.1, -.3] }); eye(t, 0, 1.45, Z, 6.6, .08); }],
    [1, 0, t => { look('eve', 0, Z); police(t, Z - 4.8); A(lawyer, t, { x: 0, z: Z, face: t > at(1, .5) ? 'normal' : 'grin', hy: t > at(1, .5) ? wob(t, 4, .5) : 0, aR: t > at(1, .5) ? 'think' : [-2.4, .1, 0], aL: 'hips' }); eye(t, 0, 1.6, Z, 3.8, -.15, -.1); }],
    [2, 0, t => { room(); La(t, { ry: 0, aR: 'hips', aL: 'rest' }); V3(suitcase, X + .45, .55, 1.2, 0, 1.4, 0, .85); eye(t, X, 1.35, 1.2, 5.1, 0, -.1, { orbit: .5 }); }],
    [2, .6, t => { room(); La(t, { z: 1.4, aR: [-.3, 1.2, 0], aL: [-.3, 1.2, 0] }); P(t, { z: .9 }); C(t, { z: .9 }); V3(trash, X + .45, 0, 2.3); eye(t, X, 1.4, 1.2, 6.8); }],
    [3, 0, t => { room(); bang(t, t < g1 + .15 ? g1 : g1 + .3); eye(t, X, 2.2, -2.2, 4.6, .1, .02); }],
    [4, 0, (t, d) => { room(); P(t, { x: X - .6, face: 'happy' }); La(t, { x: X + .45, y: Math.max(0, .9 * Math.sin(Math.min(1, d / .4) * Math.PI)), aR: 'up' }); eye(t, X, 1.5, 1.2, 5); }],
    [5, 0, t => { room(); bang(t, at(5, 0) + .05); eye(t, X, 2.25, -2.3, 4.2, -.15, .02); }],
    [6, 0, (t, d) => { room(); C(t, { x: X + .6, face: 'happy' }); La(t, { x: X - .45, y: Math.max(0, .9 * Math.sin(Math.min(1, d / .4) * Math.PI)), aL: 'up' }); eye(t, X, 1.5, 1.2, 4.8); }],
    [7, 0, t => { room(); V3(trash, X, 0, 1.4, 0, t * .6, 0, 1.15); P(t, { x: X - 1.15, z: .3, hy: .5, face: 'normal' }); C(t, { x: X + 1.15, z: .3, hy: -.5, face: 'normal' }); eye(t, X, .95, 1, 5.6, 0, .1, { push: .25 }); }],
    [8, 0, t => { room(); La(t, { x: X - .3, ry: .3, face: 'happy', aL: [-.7, .5, -.4], bz: -.1 }); V3(trash, X + .55, 0, 1.4, 0, 0, wob(t, 9, .05), 1.15); eye(t, X + .05, 1.35, 1.2, 4.6, .1); }],
    [9, 0, t => { room(); const s = Math.sin(t * 5), sd = s > 0 ? 1 : -1; La(t, { x: X + s * .8, y: Math.abs(Math.cos(t * 5)) * .25, ry: -sd * .8, face: sd > 0 ? 'angry' : 'grin', aR: [-1.6, .1, 0], aL: 'hips' }); J(t, { face: 'scared', hy: s * .5 }); P(t, { x: X - 1.6, z: .4, hy: .5 + s * .3 }); C(t, { x: X + 1.6, z: .4, hy: -.5 + s * .3, face: 'scared' }); eye(t, X, 1.6, 0, 8); }],
    [10, 0, t => { room(); const s = t < at(10, .3) ? 1 : t < at(10, .72) ? -1 : 1; La(t, { x: X + s * .12, ry: s * .75, face: s > 0 ? 'angry' : 'grin', aR: s > 0 ? [-1.8, .1, 0] : 'hips', aL: s < 0 ? [-1.8, .1, 0] : 'hips' }); eye(t, X, 1.6, 1.2, 3.6, 0, 0, { roll: s * .04 }); }],
    [11, 0, t => { room(); bang(t, g2); eye(t, X, 2.25, -2.3, 3.9, .15, -.02); }],
    [12, 0, t => { room(); P(t, { x: X - .65, aR: 'pray', aL: 'pray', face: t > cs ? 'happy' : 'scared' }); La(t, { x: X + .55, ry: -.2, aR: [-1.1, -.1, -.4], aL: [-1.1, -.1, -.4] }); V3(suitcase, X + .5, .95, 1.85, 0, -.2, wob(t, 20, .08), .9); eye(t, X, 1.45, 1.2, 5.2); }],
    [13, 0, t => { room(); const k = back(prog(t, sw, sw + .3)), o = t > sw; La(t, { x: X, z: .9, face: o ? 'happy' : 'grin', aR: [-1.1, .1, -.4], aL: [-1.1, .1, -.4], hx: .2 }); V3(suitcase, X, .7, 1.7, -.9, 0, 0, 1.05); if (o) { V3(sandwich, X, 1.35 + wob(t, 4, .04), 1.95, .35, t * 1.5, 0, Math.max(.01, k)); burst(bits, t, sw, X, 1.3, 1.9, 2, 4, .5, .8); } eye(t, X, 1.45, 1.4, 4, .1, .12, { push: .15 }); }],
    [14, 0, t => { room(); const e = t > at(14, .6); La(t, { face: 'happy', aR: [-1.7, -.35, -.9], aL: 'hips' }); V3(sandwich, X - .12, e ? 1.52 : 1.42, 1.85, .3, .3, wob(t, 12, .08), e ? .6 : .85); eye(t, X, 1.6, 1.2, 3.5, .1); }],
    [15, 0, t => { room(); P(t, { x: X - .5, face: 'normal', hx: -.2 }); La(t, { x: X + .55, face: 'normal', hx: -.2, aR: [-2, .2, 0] }); eye(t, X, 1.5, 1.2, 4.8, -.1); }],
    [15, .3, t => { look('dull', 0, Z); const z = footage(t); look('dull', 0, z); eye(t, 0, 1.2, z, 6.2, Math.PI + .2, .12); }],
    [16, 0, t => { room(); La(t, { aR: [-2.7, .1, 0], aL: 'hips' }); eye(t, X, 1.65, 1.2, 3.5, -.15, -.12); }],
    [17, 0, PR.scene],
    [18, 0, t => { const z = footage(t); look('eve', 0, z); eye(t, -.42, 1.35, z + .4, 3.6, Math.PI + .12, .05, { push: .2 }); }],
    [18, .4, t => { room(); P(t, { x: X - .1, ry: 0, y: Math.abs(Math.sin(t * 8)) * .35, face: 'happy', aR: 'up', aL: 'up' }); burst(bits, t, at(18, .7), X, 1.6, 1, 3, 8, .5, 1.2); eye(t, X, 1.6, 1.2, 4.7); }],
    [19, 0, t => { room(); La(t, { x: X - .35, ry: .2, aL: [-.6, 1.0, -.3] }); A(racer, t, { x: X + .6, z: 1.1, ry: -.2, face: 'grin', aL: [-2.7, .2, -1.5] }); if (t > at(19, .5)) P(t, { x: X - 1.3, z: 1, hy: .6, face: 'scared' }); eye(t, X - (t > at(19, .5) ? .2 : 0), 1.5, 1.2, t > at(19, .5) ? 5.8 : 4.4); }],
    [20, 0, t => { room(); bang(t, g3); eye(t, X, 2.25, -2.3, 3.8, 0, -.1, { push: .2 }); }],
    [20, .5, t => { room('cell'); P(t, { x: X, ry: 0, face: 'scared', aR: [-2.3, .5, -.4], aL: [-2.3, .5, -.4] }); kick(t, at(20, .5), .5); eye(t, X, 1.65, 1.2, 3.8, .1, .05, { push: .25 }); }],
    [21, 0, t => { room(); P(t, { x: X - .7, hy: .4, face: 'sad' }); La(t, { x: X + .5, ry: -.4, aR: [-1.5, -.1, 0], aL: 'hips' }); const k = prog(t, at(21, .5), at(21, .7)); if (k > 0) V3(bill, X - .05, 1.55, 1.95, 0, 0, wob(t, 6, .06), 1.5 * back(k)); eye(t, X, 1.5, 1.2, 4.9); }],
    [22, 0, t => { room(); P(t, { x: X, ry: 0, face: 'scared', aR: 'open', aL: 'open', hz: wob(t, 9, .06), talk: 1 }); eye(t, X, 1.6, 1.2, 3.9, .12); }],
    [23, 0, t => { room(); La(t, { aR: [-1.1, .3, -1.2], aL: 'hips', hz: .1 }); eye(t, X, 1.65, 1.2, 3.4, -.1, 0, { push: .16 }); }],
    [24, 0, t => { cell(t); A(petr, t, { x: JX, z: 0, face: 'sad', aR: [-1.3, -.05, -.4], aL: [-1.3, -.05, -.4] }); V3(bars, JX, 0, .75); eye(t, JX, 1.4, 0, 6.2, .1); }],
    [24, .55, t => { cell(t); const b = smooth(prog(t, at(24, .72), at(24, .85))); A(petr, t, { x: JX - .35, z: 1.2, ry: .1, hy: b * 1.1, face: b > .3 ? 'scared' : 'sad' }); A(friend, t, { x: JX + .75, z: lerp(-2.2, -1.2, b), ry: -.3, face: 'grin', aL: 'hips' }); eye(t, JX, 1.55, .5, 5.4, -.05, 0, { push: .14 }); }],
    [25, 0, t => { cell(t); A(friend, t, { x: JX, z: 0, face: 'grin', aR: [-1.6, -.1, -.4], aL: 'hips' }); eye(t, JX, 1.6, 0, 3.7, .1, -.06); }],
    [26, 0, duo],
  ],
});
