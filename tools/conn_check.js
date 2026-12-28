// node tools/conn_check.js : the form of the קשרים puzzles (4 groups of 4, 16 different words, how long the stock lasts)
const fs = require('fs'), path = require('path');
const { KS_Q, KS_FIRST } = new Function(fs.readFileSync(path.join(__dirname, '..', 'conn-q.js'), 'utf8') + '; return { KS_Q, KS_FIRST };')();
let bad = 0; const say = (i, t) => { bad++; console.log('puzzle', i + 1, 'day', KS_FIRST + i, t); };
const seen = new Map();
KS_Q.forEach((p, i) => {
  if (p.length !== 4 || p.some((g) => g.length !== 5)) say(i, 'not 4 groups of a title + 4 words');
  const w = p.flatMap((g) => g.slice(1)); if (new Set(w).size !== 16) say(i, 'a word twice');
  for (const g of p) { if (g.slice(1).some((x) => g[0].split(' ').includes(x))) say(i, 'the title gives a word away: ' + g[0]); const k = g.slice(1).sort().join(); if (seen.has(k)) say(i, 'the same group as in puzzle ' + (seen.get(k) + 1)); seen.set(k, i); }
  for (const x of w) if (x.split(' ').some((t) => t.length > 9)) say(i, 'too long for a tile: ' + x);
});
console.log(KS_Q.length + ' puzzles, days ' + KS_FIRST + '-' + (KS_FIRST + KS_Q.length - 1) + ', problems: ' + bad); process.exit(bad ? 1 : 0);
