// EP=ep2 selects the episode (default ep1)
// node render.js preview 0.5 3 ...  -> ep1/preview/*.png
// node render.js video              -> ep1/out/video.mp4 (4 workers, finished chunks are kept)
// node render.js cues               -> ep1/out/cues.json (sound cues for audio.py)
const { chromium } = require('playwright'), { spawn, execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const EP = process.env.EP || 'ep1', FPS = 30, OUT = path.join(__dirname, EP, 'out'), PRE = path.join(__dirname, EP, 'preview'), SEG = path.join(OUT, 'seg');
async function open(br) {
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); });
  await p.goto('file://' + path.join(__dirname, EP + '.html') + '?render');
  await p.waitForFunction(() => window.READY, null, { timeout: 120000 });
  return p;
}
const shot = async (p, t) => Buffer.from(await p.evaluate(t => { renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', .95).split(',')[1]; }, t), 'base64');
(async () => {
  const [mode, ...args] = process.argv.slice(2), br = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  [OUT, PRE, SEG].forEach(d => fs.mkdirSync(d, { recursive: true }));
  if (mode === 'preview') {
    const N = Math.min(4, args.length);
    await Promise.all([...Array(N).keys()].map(async i => { const p = await open(br); for (let k = i; k < args.length; k += N) fs.writeFileSync(path.join(PRE, `f_${(+args[k]).toFixed(2).padStart(5, '0')}.jpg`), await shot(p, +args[k])); }));
  } else {
    const p0 = await open(br), dur = await p0.evaluate(() => DUR);
    fs.writeFileSync(path.join(OUT, 'cues.json'), JSON.stringify({ dur, cues: await p0.evaluate(() => CUES), music: await p0.evaluate(() => MUSIC) }));
    if (mode === 'video') {
      const F = Math.round(dur * FPS), jobs = []; for (let f = 0; f < F; f += 30) jobs.push(f);
      const file = f => path.join(SEG, `s_${String(f).padStart(5, '0')}.mp4`), all = [...jobs];
      await p0.close();
      await Promise.all([...Array(+process.env.WORKERS || 4).keys()].map(async () => { // one browser each: pages of one browser share a single GL process
        const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await open(b);
        for (let f; (f = jobs.shift()) !== undefined;) {
          if (fs.existsSync(file(f))) continue;
          const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', FPS, '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', file(f) + '.tmp.mp4']);
          const done = new Promise(r => ff.on('close', r));
          for (let k = f; k < Math.min(F, f + 30); k++) if (!ff.stdin.write(await shot(p, k / FPS))) await new Promise(r => ff.stdin.once('drain', r));
          ff.stdin.end(); await done; fs.renameSync(file(f) + '.tmp.mp4', file(f)); console.log('chunk', f, '/', F);
        }
        await b.close();
      }));
      fs.writeFileSync(path.join(OUT, 'list.txt'), all.map(f => `file '${file(f)}'`).join('\n'));
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(OUT, 'list.txt'), '-c', 'copy', path.join(OUT, 'video.mp4')]);
    }
  }
  await br.close();
})();
