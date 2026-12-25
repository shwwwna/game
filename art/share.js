// Draws the icons and the link preview from the game's own pictures. Run it again after changing them.
const { launch, serve, open } = require('../test/lib');
const path = require('path');
const out = (f) => path.join(__dirname, '../public', f);
const LAND = ['num', 'wor', 'puz', 'wld'];

(async () => {
  const server = await serve(), browser = await launch();
  const page = await open(browser, server.url, null, { colorScheme: 'light' });
  await page.evaluate(() => document.fonts.ready);
  const shoot = async (width, height, file, html) => {
    await page.setViewportSize({ width, height });
    await page.evaluate((h) => (document.body.innerHTML = h), html);
    await page.waitForTimeout(150);
    await page.screenshot({ path: out(file), ...(file.endsWith('jpg') ? { type: 'jpeg', quality: 88 } : {}) });
  };
  const art = await page.evaluate(() => ({ hills: [0, 1, 2, 3].map(hill), pics: ['scale', 'read', 'snail', 'clock'].map((k) => svg(ART[k], 200, 170)), snail: svg(SNAIL) }));
  await shoot(1200, 630, 'share.jpg',
    `<div style="height:630px;background:var(--sky);position:relative;overflow:hidden">
      <i class="sun" style="left:930px;top:70px;width:150px;height:150px"></i>
      <h1 style="position:absolute;left:70px;top:70px;font-size:112px">Four Fields</h1>
      <p style="position:absolute;left:76px;top:200px;font-size:38px">Eight calm learning games, ages 5 to 12</p>
      ${LAND.map((f, i) => `<div class="field f-${f}" style="position:absolute;left:${i * 300}px;top:330px;width:301px;height:300px;margin:0;padding:0">${art.hills[i]}<div style="width:250px;margin:-30px auto 0">${art.pics[i]}</div></div>`).join('')}
    </div>`);
  for (const [size, file] of [[180, 'touch-icon.png'], [64, 'icon.png']])
    await shoot(size, size, file,
      `<div style="width:${size}px;height:${size}px;background:#b3a7e8;overflow:hidden"><div style="width:${size * 0.92}px;margin:${size * 0.02}px auto">${art.snail}</div></div>`);
  await browser.close();
  server.close();
})();
