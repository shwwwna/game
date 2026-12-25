// Makes thousands of questions, and checks that each can be solved and does not start out solved.
const fs = require('fs');
const path = require('path');
const read = (f) => fs.readFileSync(path.join(__dirname, '../public', f), 'utf8');

const check = `
const bad = [];
let n = 0;
const no = (...a) => bad.push(a.join(' '));
W0.concat(W1).forEach((p) => PIC[p] || no('no picture:', p));
W3.forEach(([w]) => w.split(' ').forEach((x) => PART[x] || no('no meaning:', x)));
READ.forEach((L, l) => L.forEach((p) => (p[1].length === 4 && p[1][p[2][1]] && p[1][p[3][1]]) || no('passage:', l, p[0])));
for (const m in MONEY) {
  DB.money = m;
  for (const id in G) {
    if (id !== 'shop' && m !== 'PHP') continue;
    const g = G[id];
    for (let l = 0; l < 4; l++) for (let i = 0; i < g.n; i++) for (let t = 0; t < 80; t++) {
      n++;
      const q = g.make(l, i, t), at = [id, 'level', l, 'question', i].join(' ');
      if (g.check(q, g.init(q)).ok) no(at, 'starts out solved');
      const w = g.solve(q), r = g.check(q, w);
      if (!r.ok) no(at, 'cannot be solved:', q.ask, r.msg);
      if (/undefined|NaN|null/.test(q.ask + r.msg + g.tell(q, w) + g.draw(q, w))) no(at, 'has a hole in its text');
      if (id === 'snail' && q.sol.length > q.slots) no(at, 'needs more steps than it allows');
      if (id === 'tiles' && q.opt.length !== [3, 4, 4, 6][l]) no(at, 'has', q.opt.length, 'choices');
    }
  }
}
return { n, bad };`;
const { n, bad } = new Function(`const DB = { money: 'PHP' }, UI = {};\n${read('content.js')}\n${read('games.js')}\n${check}`)();
bad.slice(0, 20).forEach((b) => console.log('FAIL', b));
console.log(`${n} questions, ${bad.length} problems`);
process.exit(bad.length ? 1 : 0);
