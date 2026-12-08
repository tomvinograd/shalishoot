// ---------- ♠️ סוליטר (Tom 8 Dec 2026, the third card game: "Solitaire / quick solo" with a daily deal) ----------
// Klondike: 7 columns (1..7 cards, the top one face up), the rest is the stock. Build the four foundations by suit from
// A to K; on the columns, a card goes on one rank higher of the other colour, a K (or a run from a K) into an empty
// column. Tap the stock to turn a card (1, or 3 in practice), tap an empty stock to turn the pile over again (no limit).
// Tap a card = it moves by itself to the best place (a foundation first, else a column); tap the gold ✓ to finish.
// The daily deal is the same for everyone (seed from the day) and is checked solvable before it is dealt: seeds
// 'sol|<day>|0', '|1', ... - the first one a simple player-like solver (slGreedy) finishes. Practice deals the same way.
// Board /t/shsol-d<day> {s: seconds, mv: moves, n}: solved daily deals, fastest first. Progress is saved (S.sol.cur).
'use strict';
const SL_W = 49;   // a column's width on a 375 px phone
const slSt = () => { if (!S.sol || typeof S.sol !== 'object') S.sol = { days: {}, wins: 0, games: 0, best: 0, draw: 1 }; if (!S.sol.days) S.sol.days = {}; return S.sol; };
const slRed = (c) => cSuit(c) === 1 || cSuit(c) === 2;
function slDeal(seed) {
  const d = crShuffle(Array.from({ length: 52 }, (x, i) => i), seed), tab = [];
  for (let i = 0; i < 7; i++) { tab.push(d.splice(-(i + 1)).map((c, k) => ({ c, up: k === i }))); }
  return { tab, stock: d, waste: [], fnd: [[], [], [], []] };
}
const slFits = (g, c) => g.fnd[cSuit(c)].length === cRank(c);   // a foundation takes the next rank of its suit
const slOn = (col, c) => (col.length ? col[col.length - 1].up && slRed(col[col.length - 1].c) !== slRed(c) && cRank(col[col.length - 1].c) === cRank(c) + 1 : cRank(c) === 12);
function slFlip(g) { for (const col of g.tab) if (col.length && !col[col.length - 1].up) col[col.length - 1].up = true; }
function slDraw(g, n) {
  if (!g.stock.length) { if (!g.waste.length) return false; g.stock = g.waste.reverse(); g.waste = []; return true; }
  for (let k = 0; k < n && g.stock.length; k++) g.waste.push(g.stock.pop());
  return true;
}
function slGreedy(g0, draw) {   // can a simple player finish this deal? (decides which seed the day gets)
  const g = JSON.parse(JSON.stringify(g0));
  let idle = 0;
  for (let it = 0; it < 3000; it++) {
    if (g.fnd.every((f) => f.length === 13)) return true;
    let moved = false;
    const tops = g.tab.map((col, i) => [i, col[col.length - 1]]).filter((x) => x[1]);
    for (const [i, t] of tops) if (slFits(g, t.c)) { g.fnd[cSuit(t.c)].push(g.tab[i].pop().c); moved = true; break; }
    if (!moved && g.waste.length && slFits(g, g.waste[g.waste.length - 1])) { const c = g.waste.pop(); g.fnd[cSuit(c)].push(c); moved = true; }
    if (!moved) {   // a run that uncovers a face-down card (or empties a column for no K)
      for (let i = 0; i < 7 && !moved; i++) {
        const col = g.tab[i], k = col.findIndex((x) => x.up);
        if (k < 0 || (k === 0 && cRank(col[0].c) === 12)) continue;
        for (let j = 0; j < 7; j++) if (j !== i && slOn(g.tab[j], col[k].c) && (g.tab[j].length || k > 0)) { g.tab[j].push(...col.splice(k)); moved = true; break; }
      }
    }
    if (!moved && g.waste.length) { const c = g.waste[g.waste.length - 1]; for (let j = 0; j < 7; j++) if (slOn(g.tab[j], c)) { g.tab[j].push({ c: g.waste.pop(), up: true }); moved = true; break; } }
    if (moved) { slFlip(g); idle = 0; continue; }
    if (!g.stock.length && !g.waste.length) return false;
    slDraw(g, draw); idle++;
    if (idle > g.stock.length + g.waste.length + 2) return false;   // a whole pass through the stock with nothing to do
  }
  return false;
}
function slSeed(base, draw) { for (let k = 0; k < 400; k++) { const sd = base + '|' + k; if (slGreedy(slDeal(sd), draw)) return sd; } return base + '|0'; }
const slDay = () => todayNo();

document.head.insertAdjacentHTML('beforeend', `<style>
#crdSolPlay:not([hidden]) { display: flex; flex-direction: column; box-sizing: border-box; height: 100vh; height: 100dvh; padding: 10px 6px calc(8px + env(safe-area-inset-bottom)); }
#crdSolPlay > * { flex: none; }
.slbar { display: flex; gap: 6px; align-items: center; justify-content: space-between; margin-bottom: 6px; }
.slbar .pill { font-size: 14px; }
#slBoard { position: relative; flex: 1 1 auto !important; direction: ltr; width: 363px; max-width: 100%; margin: 0 auto; overflow: hidden; }
#slBoard .pc { position: absolute; width: 47px; height: 66px; border-radius: 6px; justify-content: flex-start; padding-top: 1px; transition: top .12s, left .12s; }
#slBoard .pc b { font-size: 15px; line-height: 1.05; } #slBoard .pc i { font-size: 15px; }
#slBoard .pc .big { font-size: 26px; font-style: normal; line-height: 1; margin-top: 3px; }
#slBoard .slot { position: absolute; width: 47px; height: 66px; border-radius: 6px; border: 2px dashed rgba(231, 217, 168, .3); box-sizing: border-box; display: flex; align-items: center; justify-content: center; color: rgba(231, 217, 168, .45); font-size: 22px; }
#slBoard .pc.slhint { box-shadow: 0 0 0 3px var(--gold); }
#slBoard .pc.shake { animation: slsh .3s; }
@keyframes slsh { 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
.slwin { position: absolute; inset: 70px 16px auto 16px; z-index: 6; background: rgba(27, 32, 16, .97); border: 3px solid var(--gold); border-radius: 18px; padding: 14px; text-align: center; box-shadow: 0 10px 30px rgba(0, 0, 0, .7); }
.slwin h3 { margin: 0 0 6px; color: var(--gold); font-size: 24px; }
.sldaily { text-align: center; } .sldaily b { color: var(--gold); }
</style>`);
document.body.insertAdjacentHTML('beforeend', `
<section id="crdSol" class="screen" hidden>
  <div class="top"><button class="small" data-sgo="crd">→ משחקי קלפים</button><span class="pill" id="slStats"></span></div>
  <h2 style="text-align:center"><img class="crti" src="ui/e-sol.webp" alt="">סוליטר</h2>
  <p class="note" style="margin:0 0 8px">מסדרים את כל הקלפים בארבע ערימות לפי צורה, מ-A עד K. לוחצים על קלף - והוא זז לבד למקום הכי טוב.</p>
  <div class="card sldaily" id="slDaily"></div>
  <button class="big" id="slDailyBtn"></button>
  <div class="cropts" id="slDrawRow"><span>תרגול: כמה קלפים הופכים מהקופה?</span><button data-dr="1">1 - קל</button><button data-dr="3">3 - קשה</button></div>
  <button id="slPracBtn">🎴 משחק תרגול חדש</button>
  <button id="slBoardBtn">🏆 טבלת הסוליטר היומי</button>
  <details class="card"><summary>איך משחקים?</summary><div class="crrules">
    <p>• בשורה העליונה: <b>הקופה</b> (משמאל), הקלפים שהפכתם, ו<b>ארבע ערימות היעד</b> (מימין).</p>
    <p>• בטורים: קלף נכנס על קלף <b>גבוה ממנו באחד ובצבע השני</b> (אדום על שחור, שחור על אדום). לטור ריק נכנס רק <b>K</b>.</p>
    <p>• בערימות היעד בונים <b>לפי צורה מ-A עד K</b>. כל 52 הקלפים בערימות = ניצחון!</p>
    <p>• לוחצים על קלף (או על קלף באמצע טור - הוא זז עם כל מה שמעליו) והוא זז למקום הכי טוב. לחיצה על הקופה הופכת קלף; קופה ריקה - הופכים שוב את כל הקלפים.</p>
    <p>• <b>הסוליטר היומי</b> זהה לכולם, תמיד אפשר לפתור אותו, והטבלה מסדרת לפי הזמן. ↩ מבטל מהלך.</p>
  </div></details>
</section>
<section id="crdSolPlay" class="screen" hidden>
  <div class="slbar"><button class="small xexit" id="slExit">✕</button><span class="pill" id="slTime">0:00</span><span class="pill" id="slMv">0 מהלכים</span><button class="small" id="slUndo" style="width:auto">↩ ביטול</button><button class="small" id="slAuto" style="width:auto" hidden>✓ לסיים</button></div>
  <div id="slBoard"></div>
  <div class="slwin" id="slWin" hidden></div>
</section>
<section id="crdSolBoard" class="screen" hidden>
  <div class="top"><button class="small" data-sgo="crdSol">→ סוליטר</button><span class="pill" id="slbMe"></span></div>
  <h2>🏆 הסוליטר היומי</h2>
  <p class="note" id="slbNote"></p>
  <div class="list" id="slbList"></div>
</section>`);
document.querySelectorAll('[data-sgo]').forEach((b) => { b.onclick = () => go(b.dataset.sgo); });

let SL = null;   // the game on screen: {g, seed, day (0 = practice), draw, mv, sec, hist, won}
const slTime = (x) => Math.floor(x / 60) + ':' + String(Math.floor(x % 60)).padStart(2, '0');
function slStart(day, draw) {
  const base = day ? 'sol|' + day : 'solp|' + Date.now() + rid(4);
  const seed = slSeed(base, draw);
  SL = { g: slDeal(seed), seed, day, draw, mv: 0, sec: 0, hist: [], won: false, run: false };
  slSave(); go('crdSolPlay');
}
function slSave() {
  const m = slSt();
  if (SL && !SL.won) m.cur = { g: SL.g, seed: SL.seed, day: SL.day, draw: SL.draw, mv: SL.mv, sec: Math.round(SL.sec) };
  else delete m.cur;
  save();
}
function slResume() { const c = slSt().cur; if (!c) return false; SL = { g: c.g, seed: c.seed, day: c.day, draw: c.draw, mv: c.mv, sec: c.sec, hist: [], won: false, run: false }; go('crdSolPlay'); return true; }
function slPush() { SL.hist.push(JSON.stringify(SL.g)); if (SL.hist.length > 300) SL.hist.shift(); }
function slDone(movedAny) {
  if (!movedAny) return;
  SL.mv++; SL.run = true; slFlip(SL.g);
  if (SL.g.fnd.every((f) => f.length === 13)) slWin();
  slSave(); slDraw2();
}
function slTap(z) {
  if (!SL || SL.won) return;
  const g = SL.g;
  if (z === 'stock') { if (!g.stock.length && !g.waste.length) return; slPush(); slDraw(g, SL.draw); slDone(true); return; }
  let cards, from;
  if (z === 'waste') { if (!g.waste.length) return; cards = [g.waste[g.waste.length - 1]]; from = 'w'; }
  else if (z[0] === 'f') { const f = g.fnd[+z[1]]; if (!f.length) return; cards = [f[f.length - 1]]; from = z; }
  else { const [i, k] = z.slice(1).split('-').map(Number), col = g.tab[i]; if (!col[k] || !col[k].up) return; cards = col.slice(k).map((x) => x.c); from = 't' + i; }
  const c = cards[0];
  let dest = null;
  if (cards.length === 1 && from[0] !== 'f' && slFits(g, c)) dest = 'f';
  else {
    const src = from[0] === 't' ? +from.slice(1) : -1, order = [0, 1, 2, 3, 4, 5, 6].map((k) => (src + 1 + k) % 7);
    const ok = order.filter((j) => j !== src && slOn(g.tab[j], c));
    const best = ok.find((j) => g.tab[j].length) ?? ok.find((j) => !(src >= 0 && g.tab[src].findIndex((x) => x.up) === 0 && g.tab[src].length === cards.length));   // no K hopping between empty columns
    if (best !== undefined) dest = 't' + best;
  }
  if (!dest) { const el = document.querySelector(`#slBoard [data-z="${z}"]`); if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); } return; }
  slPush();
  if (from === 'w') g.waste.pop(); else if (from[0] === 'f') g.fnd[+from[1]].pop(); else g.tab[+from.slice(1)].splice(-cards.length);
  if (dest === 'f') g.fnd[cSuit(c)].push(c); else g.tab[+dest.slice(1)].push(...cards.map((x) => ({ c: x, up: true })));
  slDone(true);
}
const slCanAuto = (g) => !g.stock.length && !g.waste.length && g.tab.every((col) => col.every((x) => x.up));
async function slAutoFinish() {
  if (!SL || SL.auto) return;
  SL.auto = true;
  while (SL && !SL.won) {
    const g = SL.g; let moved = false;
    for (let i = 0; i < 7 && !moved; i++) { const col = g.tab[i], t = col[col.length - 1]; if (t && slFits(g, t.c)) { slPush(); g.fnd[cSuit(t.c)].push(col.pop().c); moved = true; } }
    if (!moved) break;
    slDone(true);
    await new Promise((r) => setTimeout(r, 90));
  }
  if (SL) SL.auto = false;
}
function slWin() {
  SL.won = true;
  const m = slSt(), sec = Math.round(SL.sec);
  m.wins = (m.wins || 0) + 1; m.games = (m.games || 0) + 1;
  let txt = 'זמן: <b>' + slTime(sec) + '</b> · ' + SL.mv + ' מהלכים';
  if (SL.day && !m.days[SL.day]) {
    m.days[SL.day] = { sec, mv: SL.mv };
    S.pend.push({ tp: 'shsol-d' + SL.day, m: { s: sec, mv: SL.mv, n: S.name || '' } }); flush(); if (LBC['shsol-d' + SL.day]) delete LBC['shsol-d' + SL.day];
    txt += '<br>נכנסת לטבלה של היום!';
  } else if (!SL.day && (!m.best || sec < m.best)) { m.best = sec; txt += '<br>🎉 שיא אישי בתרגול!'; }
  delete m.cur; save();
  $('slWin').innerHTML = `<h3>🏆 סיימת!</h3><p>${txt}</p>${SL.day ? '<button class="big" id="slWinBoard">🏆 לטבלה של היום</button>' : '<button class="big" id="slWinNew">🎴 עוד משחק</button>'}<button id="slWinBack">→ לדף הסוליטר</button>`;
  $('slWin').hidden = false;
  const b = (id, f) => { const e = document.getElementById(id); if (e) e.onclick = f; };
  b('slWinBoard', () => { SL = null; go('crdSolBoard'); });
  b('slWinNew', () => slStart(0, slSt().draw === 3 ? 3 : 1));
  b('slWinBack', () => { SL = null; go('crdSol'); });
}
function slCard(c, up, x, y, z, extra) {
  if (!up) return cardHtml(null, extra || '', `data-z="${z}" style="left:${x}px;top:${y}px"`).replace('<div class="pc back', '<div class="pc back');
  const red = slRed(c);
  return `<div class="pc ${red ? 'red' : ''} ${extra || ''}" data-z="${z}" style="left:${x}px;top:${y}px"><b>${CRANK[cRank(c)]}<i>${CSUIT[cSuit(c)]}</i></b><span class="big">${CSUIT[cSuit(c)]}</span></div>`;
}
function slDraw2() {
  if (!SL || $('crdSolPlay').hidden) return;
  const g = SL.g, X = (i) => i * (SL_W + 3), B = $('slBoard'), H = B.clientHeight || 520;
  let h = '';
  h += g.stock.length ? slCard(0, false, X(0), 0, 'stock') : `<div class="slot" data-z="stock" style="left:${X(0)}px;top:0">↻</div>`;
  const wv = SL.draw === 3 ? g.waste.slice(-3) : g.waste.slice(-1);
  wv.forEach((c, k) => { h += slCard(c, true, X(1) + k * 14, 0, k === wv.length - 1 ? 'waste' : 'wx'); });
  if (!wv.length) h += `<div class="slot" style="left:${X(1)}px;top:0"></div>`;
  for (let f = 0; f < 4; f++) { const F = g.fnd[f]; h += F.length ? slCard(F[F.length - 1], true, X(3 + f), 0, 'f' + f) : `<div class="slot" style="left:${X(3 + f)}px;top:0">${CSUIT[f]}</div>`; }
  g.tab.forEach((col, i) => {
    const y0 = 78, downs = col.filter((x) => !x.up).length, ups = col.length - downs;
    let dd = 7, du = 20;
    const need = y0 + downs * dd + Math.max(0, ups - 1) * du + 66;
    if (need > H && ups > 1) du = Math.max(11, (H - y0 - downs * dd - 66) / (ups - 1));
    if (!col.length) h += `<div class="slot" style="left:${X(i)}px;top:${y0}px">K</div>`;
    let y = y0;
    col.forEach((x, k) => { h += slCard(x.c, x.up, X(i), y, 't' + i + '-' + k); y += x.up ? du : dd; });
  });
  B.innerHTML = h;
  $('slMv').textContent = SL.mv + ' מהלכים';
  $('slAuto').hidden = !slCanAuto(g) || SL.won;
  $('slUndo').disabled = !SL.hist.length || SL.won;
}
$('slBoard').addEventListener('click', (e) => { const el = e.target.closest('[data-z]'); if (el && el.dataset.z !== 'wx') slTap(el.dataset.z); });
$('slUndo').onclick = () => { if (!SL || !SL.hist.length || SL.won) return; SL.g = JSON.parse(SL.hist.pop()); SL.mv++; slSave(); slDraw2(); };
$('slAuto').onclick = () => slAutoFinish();
$('slExit').onclick = () => { slSave(); SL = null; go('crdSol'); };
setInterval(() => { if (SL && SL.run && !SL.won && !$('crdSolPlay').hidden && !document.hidden) { SL.sec += 1; $('slTime').textContent = slTime(SL.sec); if (SL.sec % 10 === 0) slSave(); } }, 1000);

async function slRenderBoard() {
  const day = slDay();
  $('slbNote').textContent = 'מי פתר הכי מהר את הסוליטר של היום (יום ' + day + ')';
  $('slbList').innerHTML = '<div class="lbrow"><span class="t">טוענים...</span></div>'; $('slbMe').textContent = '';
  await namesLoad();
  const msgs = await lbRead('shsol-d' + day);
  if (!msgs) { $('slbList').innerHTML = '<div class="lbrow"><span class="t">אין חיבור לאינטרנט</span></div>'; return; }
  const P = new Map();
  for (const o of msgs) { if (!(+o.s > 0)) continue; const x = P.get(o.u); if (!x || +o.s < x.s) P.set(o.u, { s: +o.s, mv: +o.mv || 0, n: String(o.n || '').slice(0, 16) }); }
  const rows = [...P.entries()].map(([u, x]) => ({ u, ...x, n: x.n || 'שחקן' })).sort((a, b) => a.s - b.s || a.mv - b.mv);
  const meI = rows.findIndex((x) => x.u === S.fb.u);
  $('slbMe').textContent = meI >= 0 ? 'המקום שלך: ' + (meI + 1) + ' מתוך ' + rows.length : rows.length + ' פתרו היום';
  const row = (x, i) => `<div class="lbrow ${x.u === S.fb.u ? 'me' : ''}"><span class="n">${MEDAL[i] || i + 1}</span><span class="t">${esc(boardName(x))}${x.u === S.fb.u ? ' (אתם)' : ''} <small style="color:var(--dim)">· ${x.mv} מהלכים</small></span><span class="v">${slTime(x.s)}</span></div>`;
  let html = rows.slice(0, 50).map(row).join('');
  if (meI >= 50) html += '<div class="lbrow"><span class="t" style="text-align:center">...</span></div>' + row(rows[meI], meI);
  $('slbList').innerHTML = html || '<div class="lbrow"><span class="t">עוד אף אחד לא פתר היום - היו הראשונים!</span></div>';
}
function slRender(id) {
  if (id === 'crdSolBoard') { slRenderBoard(); return; }
  if (id === 'crdSolPlay') { $('slWin').hidden = !(SL && SL.won); $('slTime').textContent = slTime(SL ? SL.sec : 0); setTimeout(slDraw2, 0); return; }
  if (id !== 'crdSol') return;
  const m = slSt(), day = slDay(), d = m.days[day], cur = m.cur;
  $('slDaily').innerHTML = d ? '✔ פתרת את הסוליטר של היום ב-<b>' + slTime(d.sec) + '</b> (' + d.mv + ' מהלכים). מחר יש חדש!'
    : cur && cur.day === day ? 'הסוליטר של היום מחכה לך - <b>באמצע משחק</b>' : '<b>הסוליטר היומי</b> - אותו משחק לכולם, ומי שפותר הכי מהר בראש הטבלה';
  $('slDailyBtn').textContent = d ? '🏆 טבלת היום' : cur && cur.day === day ? '▶ להמשיך את הסוליטר היומי' : '▶ הסוליטר של היום';
  $('slPracBtn').textContent = cur && !cur.day ? '▶ להמשיך את משחק התרגול' : '🎴 משחק תרגול חדש';
  document.querySelectorAll('#slDrawRow button').forEach((b) => b.classList.toggle('on', +b.dataset.dr === (m.draw === 3 ? 3 : 1)));
  $('slStats').textContent = m.wins ? m.wins + ' ניצחונות' : ''; $('slStats').hidden = !m.wins;
}
$('slDailyBtn').onclick = () => {
  const m = slSt(), day = slDay();
  if (m.days[day]) return go('crdSolBoard');
  if (m.cur && m.cur.day === day) return slResume();
  m.games = (m.games || 0) + 1; slStart(day, 1);
};
$('slPracBtn').onclick = () => { const m = slSt(); if (m.cur && !m.cur.day) return slResume(); m.games = (m.games || 0) + 1; slStart(0, m.draw === 3 ? 3 : 1); };
document.querySelectorAll('#slDrawRow button').forEach((b) => { b.onclick = () => { const m = slSt(); m.draw = +b.dataset.dr; if (m.cur && !m.cur.day) delete m.cur; save(); slRender('crdSol'); }; });
$('slBoardBtn').onclick = () => go('crdSolBoard');
CARD_GAMES.sol = { id: 'sol', name: 'סוליטר', ico: '♠️', img: 'ui/e-sol.webp', solo: true, short: 'לבד: סוליטר יומי זהה לכולם עם טבלת זמנים, וגם משחקי תרגול', open: () => go('crdSol') };
