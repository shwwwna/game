// Everything around the games: adding a child, hints, planting, the daily limit and the grown-ups' page.
const { launch, serve, open } = require('./lib');
let failed = 0;
const ok = (yes, what) => {
  if (!yes) failed++;
  console.log(yes ? 'ok  ' : 'FAIL', what);
};

(async () => {
  const server = await serve(), browser = await launch();
  const page = await open(browser, server.url, null, { viewport: { width: 760, height: 900 } });
  const get = (f) => page.evaluate(f), text = (s) => page.textContent(s);
  const tap = (a, v) => page.click(`#app [data-a="${a}"]${v == null ? '' : `[data-v="${v}"]`}`);
  const right = async () => {
    await tap('p', await get(() => __t.S.q.a));
    await page.click('#check');
    await tap('next');
  };

  await tap('make');
  ok((await text('.note')).includes('Type a name'), 'asks for a name');
  await page.fill('#nm', '<b>Zo</b>é');
  await tap('age', 5);
  ok((await page.inputValue('#nm')) === '<b>Zo</b>é', 'keeps the name when an age is tapped');
  await tap('make');
  ok((await text('h1')).includes('<b>Zo</b>é'), 'shows a name as plain text');
  ok((await get(() => __t.kid().mins)) === 15, 'a 5-year-old starts with 15 minutes');

  await tap('play', 'read');
  for (let i = 0; i < 3; i++) {
    await tap('p', await get(() => (__t.S.q.a + 1) % 4));
    await page.click('#check');
    if (!i) ok(await page.isDisabled('#check'), 'pauses after a wrong answer');
    await page.waitForSelector('#check:not([disabled])');
  }
  await tap('show');
  ok(await get(() => __t.S.done && __t.S.w.p === __t.S.q.a), 'shows the answer after three tries');
  await tap('next');
  ok(await get(() => !__t.S.first && __t.S.i === 1), 'does not count an answer that was shown');
  ok((await get(() => __t.kid().miss.length)) === 1, 'lists the hard question for the grown-up');
  for (let i = 0; i < 3; i++) await right();
  await tap('plant', 'Tulip');
  await tap('home');
  ok((await get(() => __t.kid().plants.join())) === 'Tulip', 'plants what the child chose');

  await tap('play', 'snail');
  const bump = await get(() => {
    for (const d of ['0', '1', '2', '3']) for (let n = 1; n < 5; n++) {
      const p = Array(n).fill(d), r = __t.G.snail.sim(__t.S.q, p);
      if (r.end === 'bump' && n <= __t.S.q.slots) return p;
      if (r.end === 'home') break;
    }
  });
  for (const d of bump) await tap('step', d);
  await page.click('#check');
  await page.waitForFunction((n) => document.querySelector('.say2').textContent.includes(`step ${n}`), bump.length);
  ok(true, 'says which step the snail bumped at');
  await tap('clr');
  await page.waitForSelector('#check:not([disabled])');
  for (const m of await get(() => __t.S.q.sol)) await tap('step', m);
  await page.click('#check');
  await page.waitForTimeout(200);
  await tap('home');
  await tap('play', 'tiles');
  await page.waitForTimeout(1500);
  ok(await get(() => __t.S.g === 'tiles' && !__t.S.done && !__t.S.msg), 'leaving while the snail walks changes nothing else');
  ok(!(await page.isDisabled('#check')), 'and the next game can be checked');

  await get(() => (__t.kid().days[__t.day()] = 16 * 60));
  ok(await get(() => __t.S.view === 'game'), 'does not cut off a question when time runs out');
  await right();
  ok((await get(() => __t.S.view)) === 'night', 'closes after that question');
  await tap('who');
  await tap('kid');
  ok((await get(() => __t.S.view)) === 'night', 'stays closed after changing player');
  await page.reload();
  ok((await get(() => __t.S.view)) === 'night', 'stays closed after a reload');

  await tap('gate');
  await page.fill('#code', '12');
  await tap('code');
  ok((await text('.note')).includes('four digits'), 'wants a four-digit code');
  await page.fill('#code', '4821');
  await tap('code');
  await tap('more');
  await page.selectOption('#lv-scale', '2');
  await tap('leave');
  ok((await get(() => __t.S.view)) === 'home', 'a grown-up can add ten minutes');
  await tap('gate');
  await page.fill('#code', '0000');
  await tap('code');
  ok((await text('.card')).includes('not the code'), 'refuses a wrong code');
  await tap('leave');
  await tap('play', 'scale');
  ok((await get(() => __t.S.l)) === 2, 'uses the level a grown-up picked');
  await page.reload();
  ok(await get(() => __t.kid().plants.length === 1 && __t.kid().lv.scale === 2), 'keeps progress after a reload');

  for (let s = 0; s < 2; s++) {
    await tap('play', 'tiles');
    for (let i = 0; i < 5; i++) await right();
    if (s) await tap('up', 'yes');
    await tap('home');
  }
  ok((await get(() => __t.kid().lv.tiles)) === 1, 'offers a harder level after two good sets');

  const used = () => get(() => __t.kid().days[__t.day()]);
  const before = await used();
  await page.waitForTimeout(5200);
  ok((await used()) === before, 'does not count time on the map');
  await tap('play', 'read');
  await page.waitForTimeout(5400);
  ok((await used()) > before, 'counts time on a question');
  for (let i = 0; i < 4; i++) await right();
  await tap('stop');
  ok((await get(() => __t.S.view)) === 'night', 'closes when the child is finished for today');

  await tap('gate');
  await page.fill('#code', '4821');
  await page.press('#code', 'Enter');
  await tap('del', 'ask');
  await tap('del', 'yes');
  ok((await get(() => __t.DB.kids.length)) === 0, 'can remove a child');
  page.bad.forEach((b) => ok(false, b));
  console.log(failed ? `${failed} failed` : 'all good');
  await browser.close();
  server.close();
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.log('FAIL', e.message.slice(0, 400));
  process.exit(1);
});
