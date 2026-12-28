// node brand.js -> brand/avatar.png, brand/banner.png
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => { fs.mkdirSync(path.join(__dirname, 'brand'), { recursive: true }); const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await b.newPage(); p.on('pageerror', e => console.error(e.message));
  await p.goto('file://' + path.join(__dirname, 'ep1.html') + '?render'); await p.waitForFunction(() => window.READY);
  for (const k of ['avatar', 'banner']) fs.writeFileSync(path.join(__dirname, 'brand', k + '.png'), Buffer.from(await p.evaluate(k => { renderBrand(k); return document.getElementById('c').toDataURL('image/png').split(',')[1]; }, k), 'base64')); await b.close(); })();
