// Night drive behind the stream's start, break and end scenes. node obs/src/bg_render.js makes the loop.
import * as D from './director.js';
const { ctx, GL, look, ride, muscle, petr, vika, show, composer, cam, wob, HIDE } = D;
window.renderAt = t => { HIDE.forEach(h => { h.g.visible = false; }); const v = 11, z = -420 + v * t; look('night', 0, z + 3); ride(muscle, t, 0, z, wob(t, .8, .03), v * t, [petr, { face: 'happy', hz: wob(t, 3, .06) }], [vika, { face: 'happy', hz: wob(t + 1, 3.4, .08) }], {}); D.police(t, z - 26, .5);
  const Y = -.42 + wob(t, .45, .08), d = 8.2; cam(-2.1 + d * Math.sin(Y), 1.75, z + d * Math.cos(Y), -2.1, 1.35, z, 40, t, 0); show(); composer.render(); ctx.drawImage(GL, 0, 0); return true; };
window.READY = true;
