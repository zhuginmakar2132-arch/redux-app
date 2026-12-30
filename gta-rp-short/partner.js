// Ролик про партнёрку бота: условия обсуждаются в личке, поэтому цифр здесь нет.
import { A, V3, at, back, bits, black, boss, burst, ctx, drive, eye, kick, lawyer, look, muscle, petr, phoneUI, play, pop, prog, racer, ride, rr, smooth, suitcase, tag, tw, txt, wob, word } from './director.js';
const Z = -340, set = (m = 'eve') => { look(m, 0, Z); }, P = (t, o) => A(petr, t, { x: 0, z: Z, face: 'happy', talk: 1, ...o });
const car = t => drive(muscle, 1.6, Z - 4, -.5, 0, t), a2 = at(2, 0) - .1, b2 = at(3, 0) - .1, dm = at(7, 0), W1 = tw(7, '«партнёр');
const chips = [['509 модов', tw(2, 'пятисот')], ['Свой редукс', tw(2, 'свой')], ['Настройки под ПК', tw(2, 'настройки')]];
const phone = t => { phoneUI(540, 1900 - 1000 * back(prog(t, a2, a2 + .4)) + 1400 * prog(t, b2 - .25, b2) ** 2, 1, -.03 + Math.sin(t * 2) * .012, .7 * smooth(prog(t, a2 + .5, b2 - .8)), 0);
  chips.forEach(([s, a], i) => { if (t > a && t < b2 - .2 && (i === 2 || t < chips[i + 1][1])) pop(540, 410, prog(t, a, a + .2), () => { rr(-400, -92, 800, 150, 46, '#e0213c', '#fff', 9); txt(s, 0, 14, i === 2 ? 76 : 98, '#fff', 0); }, i % 2 ? .03 : -.03); }); };
// a private chat: the word is typed, sent and answered
const chatUI = t => { pop(540, 760, prog(t, dm, dm + .3), () => {
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 50; rr(-440, -330, 880, 640, 54, '#15131b', '#ffffff', 7); ctx.shadowBlur = 0; txt('ЛИЧНЫЕ СООБЩЕНИЯ', 0, -246, 54, '#fff', 0); rr(-400, -212, 800, 4, 2, 'rgba(255,255,255,.2)');
  const s = prog(t, W1 + .55, W1 + .75), r = prog(t, W1 + 1.0, W1 + 1.2), n = Math.floor(7 * prog(t, W1 - .1, W1 + .45));
  if (s > 0) pop(170, -110, s, () => { rr(-220, -62, 440, 124, 44, '#e0213c'); txt('партнёр', 0, 20, 70, '#fff', 0); });
  if (r > 0) pop(-120, 50, r, () => { rr(-290, -62, 580, 124, 44, '#2d2a38'); txt('Давай обсудим!', 0, 18, 58, '#fff', 0); });
  rr(-400, 170, 800, 104, 52, '#2d2a38'); txt(s > 0 ? 'Сообщение...' : n ? 'партнёр'.slice(0, n) : 'Сообщение...', -350, 240, 54, s > 0 || !n ? '#8b8798' : '#fff', 0, 'left', 800); ctx.beginPath(); ctx.arc(340, 222, 42, 0, 7); ctx.fillStyle = '#e0213c'; ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(322, 200); ctx.lineTo(366, 222); ctx.lineTo(322, 244); ctx.lineTo(330, 222); ctx.fill(); });
  pop(540, 1230, prog(t, dm + .3, dm + .5), () => { const p = 1 + Math.sin(t * 10) * .035; ctx.scale(p, p); ctx.shadowColor = '#ffd23c'; ctx.shadowBlur = 50; rr(-400, -70, 800, 140, 70, '#ffd23c', '#11131c', 10); ctx.shadowBlur = 0; txt('ПИШИ В ЛИЧКУ', 0, 30, 88, '#11131c', 0); }); };
const brand = [0, 99, () => { rr(60, 150, 470, 84, 42, 'rgba(14,16,26,.94)'); txt('MAJ|5RP REDUX', 295, 208, 48, '#fff', 0); rr(760, 150, 260, 84, 42, 'rgba(14,16,26,.94)'); txt('РЕКЛАМА', 890, 207, 42, '#ffd23c', 0); }];
play({
  plain: true, money: 0, ep: 0, one: 0, two: 0, pick: [],
  cues: [{ t: 0, k: 'impact' }, { t: at(0, .5), k: 'stamp' }, { t: at(1, 0), k: 'whoosh' }, { t: a2 + .1, k: 'whoosh' }, ...chips.map(([, t]) => ({ t, k: 'stamp' })), { t: at(3, 0), k: 'boing' }, { t: at(5, 0), k: 'screech' }, { t: at(6, 0), k: 'sparkle' }, { t: dm, k: 'whoosh' }, { t: W1 + .55, k: 'pop' }, { t: W1 + 1, k: 'sparkle' }],
  music: { mute: [[at(3, 0), at(3, .45)]], stop: 99 },
  over: [brand, word('СТОП!', 0, at(0, .4), '#ff5a5a', 190), word('НУЖНЫ ПАРТНЁРЫ', at(0, .45), at(0, 1) + .25, '#ffd23c', 130), [a2, b2, phone], word('УСЛОВИЯ?', at(3, .45), at(3, 1) + .25, '#fff', 140), word('ОБСУЖДАЕМ ЛИЧНО', at(4, .05), at(4, 1) + .25, '#ffd23c', 130), word('ПОДОЙДЁТ?', at(5, .72), at(5, 1) + .25, '#fff', 140), tag('РАБОТАЕМ ВМЕСТЕ', at(6, .5), at(6, 1) + .3, '#e0213c'), [dm, 99, chatUI]],
  shots: [
    [0, 0, t => { set(); car(t); P(t, { aR: [-1.55, .05, 0], aL: 'hips', face: 'angry' }); kick(t, 0, .4); eye(t, 0, 1.6, Z, 3.6, .1, -.04); }],
    [0, .45, t => { set(); car(t); P(t, { aR: 'up', aL: 'up', y: Math.abs(Math.sin(t * 8)) * .15 }); eye(t, 0, 1.5, Z, 5, -.15); }],
    [1, 0, t => { set(); ride(muscle, t, 0, Z, .4, 0, [racer, { face: 'grin', aL: [-1.3, .5, -1.2] }]); eye(t, .2, 1.4, Z - .3, 4.3, .25, .08); }],
    [2, 0, t => { set('neon'); drive(muscle, -.2, Z, .4, 0, t); P(t, { x: 1.2, z: Z + 1 }); eye(t, 0, 1.4, Z, 7.4, .2, .05); }],
    [3, 0, t => { set(); A(lawyer, t, { x: 0, z: Z, face: 'grin', aR: 'think', aL: 'hips' }); V3(suitcase, .75, 0, Z + .2); eye(t, 0, 1.6, Z, 3.7, -.15, -.05); }],
    [4, 0, t => { set(); P(t, { x: -.62, ry: .4, aL: [-1.3 + wob(t, 14, .12), -.1, -.3] }); A(lawyer, t, { x: .62, z: Z, ry: -.4, face: 'happy', aR: [-1.3 + wob(t, 14, .12), -.1, -.3] }); eye(t, 0, 1.5, Z, 5.3); }],
    [5, 0, t => { set('night'); ride(black, t, 0, Z, .35, 0, [boss, { face: 'normal', aL: 'cross' }]); eye(t, .2, 1.45, Z - .3, 4.2, .2, .08); }],
    [6, 0, t => { set('summer'); A(petr, t, { x: 0, z: Z + .4, face: 'happy', talk: 1, y: Math.abs(Math.sin(t * 8)) * .15, aR: 'up', aL: 'up' }); A(racer, t, { x: -1.05, z: Z - .5, ry: .2, face: 'grin', aR: 'up' }); A(boss, t, { x: 1.05, z: Z - .5, ry: -.2, aR: 'cross', aL: 'cross' }); A(lawyer, t, { x: .1, z: Z - 1.6, y: .5, face: 'happy', aR: 'up', aL: 'up' }); burst(bits, t, at(6, .5), 0, 1, Z - 1.5, 6, 5, 0, 1.2); eye(t, 0, 1.55, Z, 6.6, 0, .03); }],
    [7, 0, t => { set('neon'); drive(muscle, 0, Z - 3, .4, 0, t); P(t, { ry: 0, aR: 'up' }); eye(t, 0, .9, Z, 7.6, wob(t, .5, .06), .08, { push: .04 }); }],
  ],
});
