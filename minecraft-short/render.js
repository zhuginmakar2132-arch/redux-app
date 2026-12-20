// Usage:
//   node render.js preview 0.5 3 6 ...   -> preview/frame_<t>.png
//   node render.js video                 -> out/video_noaudio.mp4 (4 parallel workers)
//   node render.js sfx                   -> out/sfx.json
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const FPS = 30, DUR = 30, FRAMES = FPS * DUR;
const url = 'file://' + path.join(__dirname, 'index.html') + '?render';

async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto(url);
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

async function worker(browser, from, to, file) {
  const page = await openPage(browser);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', file]);
  for (let f = from; f < to; f++) {
    const buf = await frameJpeg(page, f / FPS);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 60 === 0) console.log(`frame ${f}/${FRAMES}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
}

(async () => {
  const mode = process.argv[2];
  const browser = await chromium.launch();
  fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
  if (mode === 'preview') {
    fs.mkdirSync(path.join(__dirname, 'preview'), { recursive: true });
    const page = await openPage(browser);
    for (const ts of process.argv.slice(3)) {
      const t = parseFloat(ts);
      await page.evaluate(t => renderAt(t), t);
      await page.locator('#c').screenshot({ path: path.join(__dirname, 'preview', `frame_${t.toFixed(2)}.png`) });
    }
  } else if (mode === 'sfx') {
    const page = await openPage(browser);
    const sfx = await page.evaluate(() => window.SFX);
    fs.writeFileSync(path.join(__dirname, 'out', 'sfx.json'), JSON.stringify(sfx, null, 1));
  } else if (mode === 'video') {
    const N = 4, per = Math.ceil(FRAMES / N), parts = [];
    const jobs = [];
    for (let i = 0; i < N; i++) {
      const file = path.join(__dirname, 'out', `part${i}.mp4`); parts.push(file);
      jobs.push(worker(browser, i * per, Math.min(FRAMES, (i + 1) * per), file));
    }
    await Promise.all(jobs);
    fs.writeFileSync(path.join(__dirname, 'out', 'parts.txt'), parts.map(p => `file '${p}'`).join('\n'));
    await new Promise(r => spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(__dirname, 'out', 'parts.txt'), '-c', 'copy', path.join(__dirname, 'out', 'video_noaudio.mp4')], { stdio: 'inherit' }).on('close', r));
  }
  await browser.close();
})();
