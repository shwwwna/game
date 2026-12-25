// Opens every page on five screen sizes, light and dark, looks for sideways scrolling, and saves pictures.
const { launch, serve, open, child, OUT } = require('./lib');
const SIZES = [[360, 640], [390, 844], [768, 1024], [1024, 768], [1366, 768]];

(async () => {
  const server = await serve(), browser = await launch(), jobs = [];
  for (const [w, h] of SIZES) for (const colorScheme of ['light', 'dark']) jobs.push([w, h, colorScheme]);
  let failed = 0, seen = 0;
  const work = async () => {
    for (let job; (job = jobs.shift()); ) {
      const [width, height, colorScheme] = job;
      const page = await open(browser, server.url, null, { viewport: { width, height }, colorScheme });
      const look = async (name) => {
        seen++;
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (wide > 0) failed++, console.log('FAIL', name, `${width}x${height}`, colorScheme, `is ${wide}px too wide`);
        if (width === 390 || width === 1024) await page.screenshot({ path: `${OUT}${name}-${width}-${colorScheme}.png`, fullPage: true });
      };
      await look('start');
      await page.evaluate((d) => localStorage.setItem('fourfields.v1', JSON.stringify(d)), child(7, { plants: ['Tulip', 'Fern', 'Pine'] }));
      await page.reload();
      await look('map');
      for (const id of await page.evaluate(() => Object.keys(__t.G)))
        for (const level of [0, 3]) {
          await page.evaluate(([id, level]) => (__t.kid().lv[id] = level), [id, level]);
          await page.click(`[data-a=play][data-v=${id}]`);
          await look(`${id}-${level}`);
          await page.click('[data-a=home]');
        }
      await page.click('[data-a=gate]');
      await page.fill('#code', '1234');
      await page.press('#code', 'Enter');
      await look('grown-ups');
      page.bad.forEach((b) => (failed++, console.log('FAIL', b)));
      await page.context().close();
    }
  };
  await Promise.all([work(), work(), work(), work()]);
  console.log(`${seen} pages looked at, ${failed} problems. Pictures are in test/shots.`);
  await browser.close();
  server.close();
  process.exit(failed ? 1 : 0);
})();
