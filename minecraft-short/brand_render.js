// node brand_render.js -> brand/avatar.png, brand/banner.png, brand/banner_check.png (safe-area overlay)
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 2560, height: 1440 } });
  await page.goto('file://' + path.join(__dirname, 'brand.html'));
  await page.evaluate(async () => { await document.fonts.load('900 60px Rubik', 'ЯZ'); await document.fonts.load('40px PS2P', 'Д'); await document.fonts.ready; });
  fs.mkdirSync(path.join(__dirname, 'brand'), { recursive: true });
  for (const w of ['avatar', 'banner']) {
    await page.evaluate(w => drawBrand(w), w);
    await page.locator('#c').screenshot({ path: path.join(__dirname, 'brand', w + '.png') });
  }
  // check overlay: mobile safe area (1546x423) and desktop strip (2560x423)
  await page.evaluate(() => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.strokeStyle = '#ff00ff'; ctx.lineWidth = 6; ctx.strokeRect(507, 508, 1546, 423);
    ctx.strokeStyle = '#00ffff'; ctx.strokeRect(3, 508, 2554, 423);
  });
  await page.locator('#c').screenshot({ path: path.join(__dirname, 'out', 'banner_check.png') });
  await b.close();
})();
