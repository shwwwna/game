// Plays every game at every level with real taps and drags, from the map to the end of the set.
// node test/play.js            all of them
// node test/play.js snail,beds just these
const { launch, serve, open, child, OUT } = require('./lib');
const only = process.argv[2]?.split(',');

const answer = async (page, id) => {
  const { q, s } = await page.evaluate(() => ({ q: __t.S.q, s: __t.G[__t.S.g].solve(__t.S.q) }));
  const tap = (a, v) => page.click(`#app [data-a="${a}"][data-v="${v}"]`);
  const type = async (n) => {
    for (const d of String(n)) await tap('key', d);
  };
  const drag = async (points) => {
    await page.mouse.move(...points[0]);
    await page.mouse.down();
    for (const p of points.slice(1)) await page.mouse.move(...p);
    await page.mouse.up();
  };
  if (id === 'scale') {
    if (q.x) await type(s.n);
    else for (const i of s.on) await tap('tog', i);
  }
  if (id === 'beds') {
    const plant = async (r, c) => {
      const b = await page.locator('#grid').boundingBox();
      await drag([[b.x + 10, b.y + 10], [b.x + (b.width * (c - 0.5)) / q.cols, b.y + (b.height * (r - 0.5)) / q.rows]]);
    };
    for (const f of s.found) {
      await plant(...f);
      await page.click('#check');
    }
    await plant(s.r, s.c);
    if (s.n) await type(s.n);
  }
  if (id === 'word') for (const i of s.s) await tap('put', i);
  if (id === 'read' || id === 'tiles') await tap('p', s.p);
  if (id === 'snail') for (const m of s.p) await tap('step', m);
  if (id === 'shop') for (const v of s.c) await tap('coin', v);
  if (id === 'clock') {
    if (q.step < 60) {
      const b = await page.locator('#face').boundingBox(), R = b.width / 2, to = (s.t % 60) * 6;
      const at = (a) => [b.x + R + Math.sin((a * Math.PI) / 180) * R * 0.7, b.y + R - Math.cos((a * Math.PI) / 180) * R * 0.7];
      await drag([0, 1, 2, 3, 4, 5, 6].map((k) => at((to * k) / 6)));
    }
    const now = await page.evaluate(() => __t.S.w.t);
    for (let k = (Math.floor(s.t / 60) - Math.floor(now / 60) + 12) % 12; k > 0; k--) await tap('hr', 1);
  }
};

(async () => {
  const server = await serve(), browser = await launch();
  const jobs = [];
  for (const id of ['snail', 'beds', 'shop', 'scale', 'word', 'clock', 'tiles', 'read'])
    if (!only || only.includes(id)) [5, 7, 9, 12].forEach((age, level) => jobs.push([id, age, level]));
  const total = jobs.length;
  let failed = 0;
  const work = async () => {
    for (let job; (job = jobs.shift()); ) {
      const [id, age, level] = job;
      const page = await open(browser, server.url, child(age), { reducedMotion: 'reduce' });
      try {
        await page.click(`[data-a=play][data-v=${id}]`);
        const n = await page.evaluate(() => __t.G[__t.S.g].n);
        for (let i = 0; i < n; i++) {
          await answer(page, id);
          await page.click('#check');
          await page.waitForSelector('[data-a=next]', { timeout: 12000 });
          await page.click('[data-a=next]');
        }
        const end = await page.evaluate(() => [__t.S.view, __t.kid().last[__t.S.g].join('/')]);
        if (end[0] !== 'done' || end[1] !== `${n}/${n}`) throw Error(`ended at ${end}`);
        if (page.bad.length) throw Error(page.bad.join('; '));
      } catch (e) {
        failed++;
        console.log('FAIL', id, 'level', level, e.message.slice(0, 200));
        await page.screenshot({ path: `${OUT}fail-${id}-${level}.png` });
      }
      await page.context().close();
    }
  };
  await Promise.all([work(), work(), work(), work()]);
  console.log(`${total - failed} of ${total} sets played to the end`);
  await browser.close();
  server.close();
  process.exit(failed ? 1 : 0);
})();
