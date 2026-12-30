// «Типы игроков RP», серия 5 «Босс семьи» (вариант «сесть в машину»).
import { A, BX, V3, promo, admin, at, back, bits, black, boss, burst, chat, ctx, eye, face, flashW, foes, friend, hq, human, HIDE, kick, lawyer, lerp, look, out3, petr, pizza, play, prog, puff, racer, ride, run, rnd, smooth, tag, table, title, toss, txt, wob, word } from './director.js';
const Z = -300, X = BX, room = () => { look('hq', X, 0); hq.visible = true; }, street = (m = 'eve') => look(m, 0, Z);
const mate = o => { const h = human({ skin: '#e8b48e', hair: '#3b2a1c', shirt: '#23252d', pants: '#17181d', ...o }); HIDE.push(h); return h; };
const m1 = mate({}), m2 = mate({ hair: '#c08a3e', hat: '#e6483d' }), m3 = mate({ skin: '#b97a50', hair: '#17130f' });
const B = (t, o) => A(boss, t, { x: X, z: 0, ...o }), P = (t, o) => A(petr, t, { x: X - .62, z: 1, ry: .2, ...o });
// the other family, three rows of seven
const gang = (t, z, o) => foes.forEach((f, i) => { const c = i % 7, r = Math.floor(i / 7), q = o(i); A(f, t, { x: (c - 3) * .95 + (r % 2) * .4, z: z - r * 1.3 - rnd(i) * .3, face: 'angry', ...q, x: (c - 3) * .95 + (r % 2) * .4 + (q.dx || 0), z: z - r * 1.3 - rnd(i) * .3 + (q.dz || 0) }); });
const line = (t, z = Z + 1.6, o = {}) => { A(petr, t, { x: -.75, z, ry: Math.PI, ...o.p }); A(boss, t, { x: .75, z, ry: Math.PI, ...o.b }); V3(table, 0, 0, z); V3(pizza, 0, 1.12, z, .5, 0, 0, .85); };
const pz = at(4, .3), scare = at(13, .82), slow = t => Math.floor(t * 2.6) / 2.6;
const battle = (t, u) => { gang(u, Z - 3.2 + Math.sin(u * 2) * .8, i => ({ ...run(u + i * .13, 12), aR: [-2.4 + Math.sin(u * 9 + i) * .5, .2, -.3] })); A(petr, u, { x: -.8, z: Z + 1.6, ry: Math.PI + Math.sin(u * 3) * .5, ...run(u, 10, .5) }); A(boss, u, { x: .8, z: Z + 1.6, ry: Math.PI - Math.sin(u * 3) * .5, aR: 'up' }); };
const final = (t, d, k) => { room(); A(boss, t, { x: X, y: .12, z: -.1, face: 'normal', aR: 'cross', aL: 'cross', hy: wob(t, 1.5, .3) }); A(racer, t, { x: X - .95, z: .8, ry: .25, face: 'grin', aR: 'open', aL: [-1.5, .1, 0], hz: wob(t, 5, .05) }); A(lawyer, t, { x: X + .95, z: .8, ry: -.25, face: 'grin', aR: [-1.5, .1, 0], aL: 'open', hz: wob(t + 1, 5, .05) }); eye(t, X, .85, .4, 7.5, wob(t, .5, .05), .1, { push: .05 }); };
const fps = (a, b, s, col) => [a, b, t => { ctx.save(); txt(s, 540, 380, 110, col, 14); ctx.restore(); }];
const PR = promo({ i: 12, before: 'dull', names: ['ЗАКАТ', 'НЕОН', 'ЛЕТО'], tap: 'жму', out: 'ссылка' });
play({
  ep: 5, money: -50000, one: .42, two: .78, pick: ['ГОНЩИК', 'АДВОКАТ'],
  bills: [[at(15, .4), 'долг списан', 50000], [at(16, .2), 'первая зарплата', 5000]],
  cues: [{ t: 0, k: 'engine', d: at(0, .42) }, { t: at(2, .1), k: 'stamp' }, { t: at(3, .85), k: 'boing' }, { t: pz, k: 'pop' }, { t: at(5, 0), k: 'scratch' }, { t: at(6, .1), k: 'crash' }, { t: at(6, .5), k: 'siren', d: 2 }, { t: at(8, 0), k: 'pop' }, { t: at(8, .19), k: 'pop' }, { t: at(8, .46), k: 'pop' }, { t: at(9, .6), k: 'thud' }, { t: at(10, .4), k: 'boing' }, { t: at(11, .5), k: 'scratch' }, ...PR.cues, { t: scare, k: 'sparkle' }, { t: at(14, .3), k: 'screech' }, { t: at(16, .92), k: 'thud' }, { t: at(17, .75), k: 'crash' }, { t: at(18, .5), k: 'thud' }, { t: at(18, .78), k: 'thud' }, { t: at(20, .55), k: 'scratch' }],
  music: { mute: [[at(4, .45), at(5, 0)], [at(11, .45), at(12, .05)], [at(20, .55), at(21, 0)]], tense: [[at(5, 0), at(6, 0)], [at(16, .6), at(22, 0)]] },
  over: [tag('1 — СЕСТЬ', 0, at(0, .4), '#ff3d5a'), title(2, 5, 'БОСС СЕМЬИ', '#7a1626'), word('ЗАДАНИЕ №1', at(3, 0), at(3, .55), '#fff'), word('ПИЦЦА', at(3, .8), at(3, 1) + .2, '#ffd23c', 160), word('...', at(4, .5), at(4, 1) + .2, '#fff', 200), word('АНАНАСЫ?!', at(5, .05), at(5, .55), '#ff5a5a', 140), word('КАПТ!', at(6, .55), at(6, 1) + .2, '#ff5a5a', 190), word('ГДЕ ВСЕ?!', at(7, .6), at(7, 1) + .2, '#fff', 140), word('Z-Z-Z...', at(8, 0) - .1, at(8, .18), '#8fd0ff', 150), word('НА РАБОТЕ', at(8, .2), at(8, .45), '#ffd23c', 140), word('МАМА: «УЖИНАТЬ!»', at(8, .47), at(8, 1) + .2, '#ff8fb3', 120), word('3 ПРОТИВ 21', at(9, .55), at(9, 1) + .2, '#ff5a5a', 140), fps(at(11, .4), at(12, 0) - .1, '3 FPS', '#ff5a5a'), PR.over, chat('/try напугать всех', at(13, 0), at(13, 1) + .25, 'УДАЧНО', scare), word('А-А-А!', at(14, .3), at(14, 1) + .2, '#fff', 160), word('ДВЕРЬ ЗАКРЫТА', at(16, .9), at(16, 1) + .3, '#ff5a5a'), word('КРЫСА', at(17, .72), at(17, 1) + .25, '#ff5a5a', 190), word('НИКОГО!', at(20, .75), at(20, 1) + .2, '#ffd23c'), word('КТО ИЗ НИХ?', at(21, .3), at(22, .3), '#ffd23c', 130), word('КТО КРЫСА?', at(22, .3), at(23, 0) - .1, '#ff5a5a', 130, .02), flashW(at(17, .72), .3, '255,40,60')],
  shots: [
    [0, 0, t => { street('night'); const z = Z + t * 10; look('night', 0, z); ride(black, t, 0, z, 0, z, [boss, { face: 'normal' }], [petr, { face: 'happy', aR: 'rest', hy: .3 }]); eye(t, 0, 1.4, z, 5.2, .3, .1, { orbit: -.4 }); }],
    [0, .42, t => { room(); B(t, { x: X + .5, z: .6, face: 'normal', aR: [-.6, .9, -.3] }); P(t, { x: X - .45, face: t > at(0, .85) ? 'scared' : 'happy' }); A(m1, t, { x: X - 1.3, z: 0 }); A(m2, t, { x: X + 1.4, z: 0 }); eye(t, X, 1.5, .6, 5.6); }],
    [1, 0, t => { room(); B(t, { z: -1.75, aR: [-1.2, -.3, -.6], aL: [-1.2, -.3, -.6], face: 'normal' }); eye(t, X, 1.7, -1.6, 4.6, .12, .02, { push: .18 }); }],
    [2, 0, t => { room(); B(t, { z: 1, aR: 'cross', aL: 'cross' }); eye(t, X, 1.35, 1, 5.1, 0, -.12, { orbit: .5 }); }],
    [2, .5, t => { room(); B(t, { x: X + .5, z: 1, ry: -.4, bx: .12, aR: [-1.3, -.2, -1.6] }); P(t, { x: X - .5, hy: .5, face: 'scared' }); eye(t, X, 1.55, 1, 4.6, .1); }],
    [3, 0, t => { room(); const w = t > at(3, .75); B(t, { z: 1, bx: .1, aR: w ? 'open' : [-1.7, -.2, -1.4], aL: 'hips' }); eye(t, X, 1.62, 1, 3.4, wob(t, .8, .1), 0, { push: .25 }); }],
    [4, 0, t => { room(); const k = back(prog(t, pz, pz + .25)); P(t, { x: X - .75, z: .4, ry: .5, face: 'happy', aL: [-1.4, .1, -.2] }); B(t, { x: X + .75, z: .2, ry: -.4, hx: .3 }); V3(table, X, 0, 1.1); V3(pizza, X, lerp(1.6, 1.02, prog(t, pz, pz + .15)), 1.1, .15, 0, 0, Math.max(.01, k)); eye(t, X, 1.4, .8, 5.2, 0, .14); }],
    [4, .5, t => { room(); B(t, { z: .2, hx: .16, bx: .1 }); V3(table, X, 0, 1.1); V3(pizza, X, 1.02, 1.1, .3); eye(t, X, 1.55, .6, 4.4, 0, .02, { push: .3 }); }],
    [5, 0, t => { room(); B(t, { z: .6, aR: [-2.5, .1, 0], aL: 'hips' }); eye(t, X, 1.65, .6, 3.5, -.12, -.12); }],
    [6, 0, t => { street(); const z = Z - 8 + (t - at(6, 0)) * 1.6; gang(t, z, i => ({ lR: [wob(t * 1 + i, 9, .5), .2], lL: [-wob(t + i, 9, .5), .2] })); kick(t, at(6, .55), .3); eye(t, 0, 1.55, Z - 3, 6.6, .1, .06); }],
    [7, 0, t => { street(); A(boss, t, { x: .3, z: Z, hy: Math.sin(t * 3) * .9, aR: 'open', aL: 'open' }); A(petr, t, { x: -.95, z: Z - .5, face: 'scared', hy: -Math.sin(t * 3) * .7 }); eye(t, 0, 1.55, Z, 5); }],
    [8, 0, t => { room(); A(m1, t, { x: X, z: .6, hz: .35 + wob(t, 2.5, .08), hx: .12, bz: wob(t, 2.5, .05) }); m1.fm.map = face(m1.o.skin, 'normal', true, false); eye(t, X, 1.6, .6, 4.1); }],
    [8, .19, t => { street('day'); A(m2, t, { x: 0, z: Z, face: 'normal', aR: [-1.2 + wob(t, 14, .4), -.1, -.5], aL: [-1.2 - wob(t, 14, .4), -.1, -.5] }); V3(pizza, 0, 1.15, Z + .75, .5, 0, 0, .6); eye(t, 0, 1.5, Z, 4.2, .1); }],
    [8, .46, t => { street(); const r = prog(t, at(8, .72), at(8, 1) + .2); A(m3, t, { x: .1, z: Z - r * 7, ry: r > 0 ? Math.PI : 0, face: 'happy', ...(r > 0 ? run(t) : { aR: [-2, .2, -1.7] }) }); eye(t, 0, 1.5, Z - 1, 5.6); }],
    [9, 0, t => { street(); const z = Z; A(petr, t, { x: -.85, z, face: 'scared' }); A(boss, t, { x: .85, z, aR: 'cross', aL: 'cross' }); V3(table, 0, 0, z); V3(pizza, 0, 1.22, z + .1, .9, 0, 0, .85); eye(t, 0, 1.35, z, 5.6); }],
    [9, .5, t => { street(); gang(t, Z - 4, i => ({ aR: [-2.5 + wob(t + i, 8, .3), .2, -.2] })); line(t); eye(t, 0, 1.65, Z - .5, 8.2, 0, .14); }],
    [10, 0, t => { street(); A(boss, t, { x: .35, z: Z, ry: -.2, aR: [-1.6, .3, 0], aL: 'hips' }); V3(table, -.65, 0, Z + .3); V3(pizza, -.65, 1.25, Z + .4, 1.0, 0, wob(t, 6, .1), .8); eye(t, -.05, 1.55, Z, 4.7, .05); }],
    [11, 0, t => { street(); battle(t, t > at(11, .4) ? slow(t) : t); eye(t > at(11, .4) ? slow(t) : t, 0, 1.6, Z - .5, 8, 0, .16); }],
    [12, 0, PR.scene],
    [13, 0, t => { street(); const s = back(prog(t, scare - .3, scare)); A(petr, t, { x: 0, z: Z, face: t > scare ? 'happy' : 'angry', aR: [-1.0 - s * .35, .05, -.25], aL: [-1.0 - s * .35, .05, -.25] }); V3(pizza, 0, lerp(.95, 1.12, s), Z + lerp(.8, 1.25, s), lerp(.3, 1.35, s), 0, wob(t, 10, .08), .85); burst(bits, t, scare, 0, 2.2, Z, 4, 7, .5); eye(t, 0, 1.65, Z, 5.2, -.1); }],
    [14, 0, t => { street(); const g = prog(t, at(14, .3), at(14, 1) + .3), r = t > at(14, .3); gang(t, Z - 3.4, i => r ? { ...run(t + i * .1, 17), ry: Math.PI + (rnd(i) - .5) * .6, dz: -g * (9 + rnd(i, 2) * 6), dx: (rnd(i, 3) - .5) * g * 3, aR: 'up', aL: 'up' } : { face: 'scared', aR: 'up', aL: 'up' }); line(t, Z + 1.6, { p: { aR: 'up', aL: 'up' }, b: { aR: 'hips' } }); eye(t, 0, 1.6, Z - .5, 8, 0, .13); }],
    [15, 0, t => { street(); A(boss, t, { x: .5, z: Z, ry: -.35, aR: [-1.5, .7, 0], aL: 'hips' }); A(petr, t, { x: -.6, z: Z, ry: .3, face: 'happy' }); eye(t, 0, 1.5, Z, 4.9); }],
    [16, 0, t => { street(); A(petr, t, { x: 0, z: Z, y: Math.abs(Math.sin(t * 9)) * .35, face: 'happy', aR: 'up', aL: 'up' }); burst(bits, t, at(16, .2), 0, 1.8, Z, 4, 9, .5); eye(t, 0, 1.65, Z, 4.7, .1); }],
    [16, .55, t => { room(); B(t, { z: .2, ry: lerp(Math.PI, 0, smooth(prog(t, at(16, .8), at(16, .95)))) }); P(t, { x: X - 1.0, z: 1.2, ry: 2.4, face: 'scared' }); kick(t, at(16, .92), .3); eye(t, X, 1.5, .2, 6); }],
    [17, 0, t => { room(); B(t, { z: .8, bx: .08, aR: 'cross', aL: 'cross' }); kick(t, at(17, .72), .5); eye(t, X, 1.65, .8, 3.8, .1, -.04, { push: .3 }); }],
    [18, 0, t => { room(); P(t, { x: X, z: 1, ry: 0, hy: Math.sin((t - at(18, 0)) * 4) * .7, face: 'scared', aR: 'think', aL: 'cross' }); eye(t, X, 1.65, 1, 3.6); }],
    [18, .44, t => { room(); A(racer, t, { x: X, z: .8, face: 'grin', aR: 'hips', aL: [-2.5, .2 + wob(t, 11, .2), -.2] }); eye(t, X, 1.6, .8, 3.8, -.2); }],
    [18, .72, t => { room(); A(lawyer, t, { x: X, z: .8, face: 'grin', aR: [-2.5, .2 + wob(t, 11, .2), -.2], aL: 'hips' }); eye(t, X, 1.6, .8, 3.8, .2); }],
    [19, 0, t => { room(); A(racer, t, { x: X, z: .8, face: 'scared', aR: 'open', aL: 'open' }); eye(t, X, 1.62, .8, 3.5, .12, -.04); }],
    [20, 0, t => { room(); const o = t > at(20, .55); A(lawyer, t, { x: X, z: .8, face: o ? 'scared' : 'grin', aR: o ? 'up' : [-2.4, .1, 0], aL: o ? 'up' : 'hips' }); eye(t, X, 1.62, .8, 3.6, -.12, -.04); }],
    [21, 0, t => { room(); B(t, { x: X + .45, z: .4, ry: -.35, aR: [-1.6, .1, 0], aL: 'hips' }); P(t, { x: X - .6, z: 1, hy: .4, face: 'scared' }); eye(t, X, 1.6, .7, 4.7); }],
    [22, 0, final],
  ],
});
