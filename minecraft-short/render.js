// Usage:
//   node render.js preview 0.5 3 6 ...   -> preview/frame_<t>.png
//   node render.js video                 -> out/video_noaudio.mp4 (4 parallel workers)
//   node render.js sfx                   -> out/sfx.json
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const EP = process.env.EP || '';  // e.g. EP=day2 renders day2.html into day2/out
// an episode's length comes from its warp.json (written by timeline.py), else 30 s
const DUR = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, EP, 'out', 'warp.json'))).dur || 30; } catch (e) { return 30; } })();
const FPS = +(process.env.FPS || 30), FRAMES = Math.round(FPS * DUR);  // day4 renders at 60 fps
const url = 'file://' + path.join(__dirname, EP ? EP + '.html' : 'index.html') + '?render';
const OUTDIR = EP ? path.join(__dirname, EP, 'out') : path.join(__dirname, 'out');
const PREVDIR = EP ? path.join(__dirname, EP, 'preview') : path.join(__dirname, 'preview');

async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  await page.goto(url);
  await page.waitForFunction(() => window.READY !== false, null, { timeout: 180000 });
  await page.evaluate(async () => {
    await Promise.all([
      document.fonts.load('900 60px Rubik', 'ЯZ'), document.fonts.load('800 60px Rubik', 'ЯZ'),
      document.fonts.load('40px PS2P', 'ДZ0'),
    ]);
    await document.fonts.ready;
  });
  return page;
}
async function frameJpeg(page, t) {
  const b64 = await page.evaluate(t => { renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', 0.95).split(',')[1]; }, t);
  return Buffer.from(b64, 'base64');
}

async function worker(browser, from, to, file, page) {
  page = page || await openPage(browser);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', file]);
  for (let f = from; f < to; f++) {
    const buf = await frameJpeg(page, f / FPS);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 120 === 0) console.log(`frame ${f}/${FRAMES}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
}

(async () => {
  const mode = process.argv[2];
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });  // day3 loads ES modules from file://
  fs.mkdirSync(OUTDIR, { recursive: true });
  if (mode === 'preview') {
    fs.mkdirSync(PREVDIR, { recursive: true });
    const page = await openPage(browser);
    for (const ts of process.argv.slice(3)) {
      const t = parseFloat(ts);
      await page.evaluate(t => renderAt(t), t);
      await page.locator('#c').screenshot({ path: path.join(PREVDIR, `frame_${t.toFixed(2)}.png`) });
    }
  } else if (mode === 'sfx') {
    const page = await openPage(browser);
    const sfx = await page.evaluate(() => window.SFX);
    fs.writeFileSync(path.join(OUTDIR, 'sfx.json'), JSON.stringify(sfx, null, 1));
  } else if (mode === 'segments') {
    // resumable: node render.js segments from:to ... -> OUTDIR/seg/s_<frame>.mp4 in 60-frame chunks, existing chunks are skipped
    const SEG = path.join(OUTDIR, 'seg'); fs.mkdirSync(SEG, { recursive: true });
    await Promise.all(process.argv.slice(3).map(async r => {
      const [a, b] = r.split(':').map(Number); let page = null;
      for (let f = a; f < b; f += 60) {
        const file = path.join(SEG, `s_${String(f).padStart(5, '0')}.mp4`);
        if (fs.existsSync(file)) continue;
        page = page || await openPage(browser);
        await worker(browser, f, Math.min(b, f + 60), file + '.tmp.mp4', page);
        fs.renameSync(file + '.tmp.mp4', file);
      }
    }));
  } else if (mode === 'video') {
    const N = 4, per = Math.ceil(FRAMES / N), parts = [];
    const jobs = [];
    for (let i = 0; i < N; i++) {
      const file = path.join(OUTDIR, `part${i}.mp4`); parts.push(file);
      jobs.push(worker(browser, i * per, Math.min(FRAMES, (i + 1) * per), file));
    }
    await Promise.all(jobs);
    fs.writeFileSync(path.join(OUTDIR, 'parts.txt'), parts.map(p => `file '${p}'`).join('\n'));
    await new Promise(r => spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(OUTDIR, 'parts.txt'), '-c', 'copy', path.join(OUTDIR, 'video_noaudio.mp4')], { stdio: 'inherit' }).on('close', r));
  }
  await browser.close();
})();
