// Serves the games to a test browser. They keep their state private, so the served copy
// (never the file) also puts it on window.__t for the checks to use.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '../public');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};
const HOOK = 'window.__t={get S(){return S},G,DB,kid,day};';

exports.ROOT = ROOT;
exports.OUT = path.join(__dirname, 'shots/');
fs.mkdirSync(exports.OUT, { recursive: true });
exports.launch = () => chromium.launch();
exports.serve = () =>
  new Promise((ready) => {
    const server = http.createServer((req, res) => {
      const name = req.url.split('?')[0] === '/' ? 'index.html' : path.basename(req.url);
      const file = path.join(ROOT, name);
      if (!fs.existsSync(file)) return res.writeHead(404).end();
      let body = fs.readFileSync(file);
      if (name === 'app.js') body = String(body).replace('// ---------- begin ----------', HOOK);
      res.writeHead(200, { 'content-type': TYPES[path.extname(name)] || 'text/plain' }).end(body);
    });
    server.listen(0, () => ready({ url: `http://localhost:${server.address().port}/`, close: () => server.close() }));
  });

// A saved child, so that a check can start on the map.
exports.child = (age, more = {}) => ({
  kids: [
    { id: 'k1', name: 'Mia', age, mins: 20, voice: false, lv: {}, ok: {}, sets: {}, last: {}, plants: [], miss: [], days: {}, ...more },
  ],
  cur: 'k1',
  code: '',
  money: 'PHP',
});

// Opens the page, and notes script errors, missing files and any request to another site.
exports.open = async (browser, url, saved, options = {}) => {
  const context = await browser.newContext({ viewport: { width: 900, height: 900 }, ...options });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  page.bad = [];
  page.on('pageerror', (e) => page.bad.push(e.stack.slice(0, 300)));
  page.on('response', (r) => r.status() >= 400 && page.bad.push(`${r.status()} ${r.url()}`));
  page.on('request', (r) => /^https?:/.test(r.url()) && !r.url().startsWith(url) && page.bad.push(`outside request: ${r.url()}`));
  if (saved)
    await page.addInitScript((d) => {
      if (!localStorage.getItem('fourfields.v1')) localStorage.setItem('fourfields.v1', JSON.stringify(d));
    }, saved);
  await page.goto(url);
  return page;
};
