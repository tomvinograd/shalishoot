// מה יותר? (29 Dec 2026): two things, one question (which is bigger / older / further...), tap the right one.
// Alone: until the first mistake, 12 seconds a question, with a table of records (/t/shmrw {s, n, d: day}).
// In a room (room.js, topics shmr-CODE): the same questions for all, three hearts each, the last one standing wins.
// Facts: more-q.js, made by shalishoot-work/more/build.py after its numbers were compared with Wikidata. Room messages hold
// [category, item, item] as numbers: new categories and items only at the END of their lists.
const MOR_SEC = 12, MOR_REV = 3300, MOR_N = 20, MOR_HP = 3;
const morSt = () => { if (!S.mor || typeof S.mor !== 'object') S.mor = {}; const m = S.mor; m.best = m.best || 0; m.seen = m.seen || []; return m; };
const morC = (q) => MOR_Q[q[0]], morV = (q, k) => morC(q).L[q[1 + k]][1];
const morRight = (q) => (morC(q).k === 'y' ? morV(q, 0) < morV(q, 1) : morV(q, 0) > morV(q, 1)) ? 0 : 1;   // y = years: the earlier one
function morFmt(c, v) {
  if (c.k === 'y') return String(v);
  const f = (x) => (Math.round(x * 10) / 10).toLocaleString('en-US');
  return (v >= 1e9 ? '\u2066' + (Math.round(v / 1e7) / 100) + '\u2069 מיליארד' : v >= 1e6 ? '\u2066' + f(v / 1e6) + '\u2069 מיליון' : '\u2066' + (v < 10 ? String(v) : f(v)) + '\u2069') + (c.u ? ' ' + c.u : '');
}
function morOk(c, a, b, n) {   // far enough apart: a lot at the start, close later on; never closer than the numbers are sure
  const x = c.L[a][1], y = c.L[b][1], e = Math.exp(-n / 7);
  return c.k === 'y' ? Math.abs(x - y) >= c.r + 30 * e : Math.max(x, y) / Math.min(x, y) >= c.r * (1 + 1.2 * e);
}
function morPick(n, last, seen) {   // question number n (0, 1, ...): another category than the last two, a pair that was not asked lately
  for (let t = 0; t < 400; t++) {
    const k = Math.floor(Math.random() * MOR_Q.length); if (last.includes(k)) continue;
    const L = MOR_Q[k].L, a = Math.floor(Math.random() * L.length), b = Math.floor(Math.random() * L.length); if (a === b) continue;
    const key = k + '.' + Math.min(a, b) + '.' + Math.max(a, b);
    if ((t < 300 && seen.includes(key)) || !morOk(MOR_Q[k], a, b, t < 200 ? n : 99)) continue;
    seen.push(key); return [k, a, b];
  }
  return [0, 0, 5];
}

document.head.insertAdjacentHTML('beforeend', `<style>
#morPlay:not([hidden]) { display: flex; flex-direction: column; box-sizing: border-box; height: 100vh; height: 100dvh; padding-bottom: calc(12px + env(safe-area-inset-bottom)); }
#morBar { height: 8px; border-radius: 6px; background: var(--card2); overflow: hidden; margin: 0 0 8px; flex: none; } #morBar i { display: block; height: 100%; width: 100%; background: var(--gold); border-radius: 6px; } #morBar.low i { background: var(--bad); }
#morQ { text-align: center; font-size: 25px; font-weight: 900; margin: 4px 0 10px; line-height: 1.2; flex: none; min-height: 60px; display: flex; align-items: center; justify-content: center; }
#morCs { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 12px; max-height: 420px; }
#morPlay .morc { flex: 1; min-height: 0; margin: 0; width: 100%; border: 3px solid var(--line); border-image: none; border-radius: 20px; background: var(--card); color: var(--text); font-size: 28px; font-weight: 900; line-height: 1.15; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 8px 12px; box-shadow: 0 4px 0 rgba(0,0,0,.35); }
#morPlay .morc em { font-style: normal; font-size: 20px; font-weight: 800; color: var(--gold); min-height: 26px; } #morPlay .morc.my { border-color: var(--gold); }
#morPlay .morc.ok { border-color: var(--good); background: rgba(143, 207, 106, .2); } #morPlay .morc.bad { border-color: var(--bad); background: rgba(220, 80, 60, .18); } #morPlay .morc:disabled { opacity: 1; }
#morSay { text-align: center; font-weight: 800; font-size: 17px; min-height: 26px; margin: 10px 0 0; flex: none; }
#morFoes { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 8px 0 0; flex: none; } #morFoes span { background: var(--card2); border: 2px solid var(--line); border-radius: 10px; padding: 4px 9px; font-size: 14px; white-space: nowrap; } #morFoes span.in { border-color: var(--good); } #morFoes span.out { opacity: .45; }
.morbig { text-align: center; font-size: 76px; font-weight: 900; color: var(--gold); line-height: 1; margin: 8px 0 0; }
</style>`);
document.body.insertAdjacentHTML('beforeend', `
<section id="mor" class="screen" hidden>
  <div class="top"><button class="small" id="morHub">→ למשחקים</button></div>
  <h2 style="text-align:center">מה יותר?</h2>
  <p class="note" style="margin:0 0 10px;text-align:center">עונים ברצף, עד הטעות הראשונה</p>
  <p class="fb" id="morMsg"></p>
  <button class="big" id="morSolo">▶ לבד</button>
  <button class="big" id="morFr">👥 נגד חברים</button>
  <div class="tabs2" style="margin-top:14px"><button id="morTD" class="on">היום</button><button id="morTA">כל הזמנים</button></div>
  <div class="lb" id="morL"></div>
</section>
<section id="morVs" class="screen" hidden>
  <div class="top"><button class="small" id="morVsX">→ מה יותר?</button></div>
  <h2 style="text-align:center">👥 נגד חברים</h2>
  <p class="note" style="margin:0 0 10px;text-align:center">אותן שאלות לכולם, 3 לבבות לכל אחד. האחרון שנשאר מנצח</p>
  <input class="ans" id="morName" maxlength="16" dir="auto" placeholder="השם שלכם במשחק">
  <button class="big" id="morRoom">פתיחת חדר</button>
  <div class="row"><input class="ans" id="morCode" maxlength="5" placeholder="קוד חדר" style="direction:ltr;text-transform:uppercase;flex:1;min-width:0"><button id="morJoin">הצטרפות</button></div>
</section>
<section id="morPlay" class="screen" hidden>
  <div class="top"><button class="small xexit" id="morX">✕</button><span class="pill" id="morT"></span></div>
  <div id="morBar"><i></i></div><div id="morQ"></div>
  <div id="morCs"><button class="morc" data-k="0"></button><button class="morc" data-k="1"></button></div>
  <div id="morSay"></div><div id="morFoes"></div>
</section>
<section id="morEnd" class="screen" hidden>
  <h2 id="morET" style="text-align:center;font-size:26px"></h2>
  <div class="morbig" id="morEN"></div><p class="note" id="morEP" style="text-align:center"></p>
  <div class="list" id="morEL"></div>
  <button class="big" id="morAgain"></button>
  <button id="morBack">→ לדף המשחק</button>
</section>`);

const MORC = [...document.querySelectorAll('#morCs .morc')];
function morCards(q, my, open) {   // open = the answer shows
  const c = morC(q), r = morRight(q); $('morQ').textContent = c.q;
  MORC.forEach((b, k) => {
    b.innerHTML = '<span>' + esc(c.L[q[1 + k]][0]) + '</span><em>' + (open ? morFmt(c, morV(q, k)) : '') + '</em>';
    b.className = 'morc' + (open ? (k === r ? ' ok' : my === k ? ' bad' : '') : my === k ? ' my' : ''); b.disabled = open || my === 0 || my === 1;
  });
}
function morTime(left) { const p = Math.max(0, Math.min(1, left / MOR_SEC)), b = $('morBar'); b.firstElementChild.style.width = p * 100 + '%'; b.classList.toggle('low', p < .3); }

// ---------- alone ----------
let MOS = null;   // { n: right answers, q, last: [categories], at, done }
function morStart() { MR.drop(); MOS = { n: 0, last: [], q: null, at: 0, wait: false }; $('morFoes').innerHTML = ''; go('morPlay'); morNext(); }
function morNext() {
  const g = MOS; if (!g) return; const st = morSt();
  g.q = morPick(g.n, g.last, st.seen); g.last = [g.q[0], ...g.last].slice(0, 2); st.seen = st.seen.slice(-250); save();
  g.at = Date.now(); g.wait = false; $('morT').textContent = '✔ ' + g.n; $('morSay').textContent = ''; morCards(g.q, -1, false); morTime(MOR_SEC);
}
function morAns(k) {   // k = the card, -1 = time is up
  const g = MOS; if (!g || g.wait) return;
  g.wait = true; const ok = k === morRight(g.q); morCards(g.q, k, true);
  if (ok) { g.n++; $('morT').textContent = '✔ ' + g.n; } else $('morSay').textContent = k < 0 ? '⏰ נגמר הזמן' : '';
  setTimeout(() => { if (MOS !== g || $('morPlay').hidden) return; if (ok) morNext(); else morOver(g); }, ok ? 1300 : 2600);
}
function morOver(g) {
  MOS = null; const st = morSt(), d = todayNo(), prev = st.best, day = st.d === d ? st.db || 0 : 0, rec = g.n > prev;
  if (rec) st.best = g.n;
  if (g.n > day) { st.d = d; st.db = g.n; }
  save();
  if (g.n > day && g.n > 0 && S.name) { S.pend.push({ tp: 'shmrw', m: { s: g.n, n: S.name, d } }); save(); flush(); if (rec && prev && typeof recCheck === 'function') recCheck('shmrw', g.n, prev, '⚖️ מה יותר?', S.name); }
  $('morET').textContent = rec && g.n > 0 ? '🏆 שיא חדש!' : g.n >= 10 ? 'כל הכבוד!' : 'סוף המשחק';
  $('morEN').textContent = g.n; $('morEN').hidden = false;
  $('morEP').textContent = (g.n === 1 ? 'תשובה נכונה אחת ברצף' : 'תשובות נכונות ברצף') + (rec ? '' : ' · השיא שלך: ' + st.best); $('morEP').hidden = false;
  $('morEL').hidden = true; $('morAgain').hidden = false; $('morAgain').textContent = '🔁 עוד משחק'; go('morEnd');
}
setInterval(() => {
  const g = MOS; if (!g) return;
  if ($('morPlay').hidden) { MOS = null; return; }
  if (!g.wait) { const left = MOR_SEC - (Date.now() - g.at) / 1000; morTime(left); if (left <= 0) morAns(-1); }
}, 200);

// ---------- in a room ----------
// g = { qs, i, at: when question i opens (server time), ans: {u: 0/1}, hp: {u}, ok: {u: right answers}, last: the closed question { i, ans, at } }
const morLive = (g) => g.players.filter((p) => !g.gone.has(p.u) && g.hp[p.u] > 0);
function morClose(g, t) {
  const q = g.qs[g.i], r = morRight(q), was = morLive(g).map((p) => p.u);
  for (const u of was) if (g.ans[u] === r) g.ok[u]++; else g.hp[u]--;
  g.last = { i: g.i, ans: g.ans, at: t, was }; g.ans = {};
  if (morLive(g).length < 2 || g.i + 1 >= g.qs.length) g.over = true; else { g.i++; g.at = t + MOR_REV; }
}
function morAll(g, t) { const L = morLive(g); if (L.length < 2) { g.over = true; return; } if (L.every((p) => g.ans[p.u] !== undefined)) morClose(g, t); }
const MR = roomGame({
  gm: 'mr', scr: 'mor', key: 'more', name: 'מה יותר?', ic: '⚖️', tp: 'shmr-', min: 2, max: 8, inv: 'אותן שאלות לכולם, האחרון שנשאר מנצח',
  note: () => '3 לבבות לכל אחד · ' + MOR_SEC + ' שניות לשאלה',
  start: () => { const qs = [], seen = []; for (let k = 0; k < MOR_N; k++) qs.push(morPick(k, qs.slice(-2).map((q) => q[0]), seen)); return { qs }; },
  init(m, pl) {
    const qs = (Array.isArray(m.qs) ? m.qs : []).filter((q) => Array.isArray(q) && MOR_Q[q[0]] && MOR_Q[q[0]].L[q[1]] && MOR_Q[q[0]].L[q[2]] && q[1] !== q[2]).slice(0, 40);
    if (pl.length < 2 || !qs.length) return null;
    const hp = {}, ok = {}; for (const p of pl) { hp[p.u] = MOR_HP; ok[p.u] = 0; }
    return { qs, i: 0, at: m.t + 2500, ans: {}, hp, ok, last: null, over: false };
  },
  take(g, m) {
    if (g.over) return;
    if (m.ty === 'gone') return morAll(g, m.t);
    if (g.gone.has(m.u)) return;
    if (m.ty === 'a' && m.i === g.i && (m.c === 0 || m.c === 1) && g.hp[m.u] > 0 && g.ans[m.u] === undefined) { g.ans[m.u] = m.c; morAll(g, m.t); }
    else if (m.ty === 'to' && m.i === g.i && m.t > g.at + (MOR_SEC + .5) * 1000) morClose(g, m.t);
  },
  show: () => morShow(), tick: (v) => morTick(v), render: (id) => morRender(id),
});
function morShow() {
  const v = MR.v, g = v.g; MOS = null;
  if (g.over && (v.view === 'end' || rgNow() > (g.last ? g.last.at + MOR_REV : 0))) return morVsEnd();
  if (v.view !== 'play') { v.view = 'play'; go('morPlay'); }
  const now = rgNow(), rev = g.last && (g.over || now < g.at), wait0 = !g.last && now < g.at, me = v.me, my = v.my && v.my.i === g.i ? v.my.c : g.ans[me];
  const sig = JSON.stringify([g.i, !!rev, wait0, my, g.ans, g.hp, [...g.gone]]); if (v.dsig === sig) return; v.dsig = sig;
  const alive = g.hp[me] > 0, i = rev ? g.last.i : g.i;
  $('morT').textContent = alive || rev ? '❤️'.repeat(Math.max(0, g.hp[me])) || '💔' : '👀 צופים';
  if (wait0) { $('morQ').textContent = 'מתחילים!'; MORC.forEach((b) => { b.innerHTML = ''; b.className = 'morc'; b.disabled = true; }); }
  else { morCards(g.qs[i], rev ? g.last.ans[me] : my, !!rev); if (!alive && !rev) MORC.forEach((b) => { b.disabled = true; }); }
  const lost = rev && g.last.was.includes(me) && g.last.ans[me] !== morRight(g.qs[i]);
  $('morSay').textContent = rev ? (lost ? (g.last.ans[me] === undefined ? '⏰ לא עניתם בזמן. ' : '') + (g.hp[me] ? 'ירד לב' : 'נגמרו הלבבות') : '') : my !== undefined && alive ? 'ממתינים לשאר...' : '';
  $('morFoes').innerHTML = g.players.filter((p) => p.u !== me).map((p) => `<span class="${g.gone.has(p.u) || !g.hp[p.u] ? 'out' : !rev && g.ans[p.u] !== undefined ? 'in' : ''}">${esc(p.n)} ${g.gone.has(p.u) ? '🚪' : '❤️'.repeat(g.hp[p.u]) || '💔'}</span>`).join('');
}
function morTick(v) {
  const g = v.g, now = rgNow(); if (v.view === 'end') return;
  if (v.view === 'play' && $('morPlay').hidden) return;
  morShow(); if (g.over || MR.v !== v) return;
  morTime(now < g.at ? MOR_SEC : MOR_SEC - (now - g.at) / 1000);
  const here = rgHere(g), lead = rgLead(g) === v.me, backup = here[1] && here[1].u === v.me;   // the leader ends a question that someone did not answer; the next in line if the leader is silent
  if (now > g.at + (MOR_SEC + (lead ? 1.3 : 5)) * 1000 && (lead || backup) && Date.now() - (v.tsent || 0) > 2500) { v.tsent = Date.now(); MR.send({ ty: 'to', i: g.i }); }   // again after a while if it was not taken (a clock that is off)
}
function morTap(k) {
  if (MOS) return morAns(k);
  const v = MR.v, g = v && v.g; if (!g || g.over || rgNow() < g.at || !(g.hp[v.me] > 0) || g.ans[v.me] !== undefined || (v.my && v.my.i === g.i)) return;
  const my = v.my = { i: g.i, c: k }; morShow();
  MR.send({ ty: 'a', i: my.i, c: k }).then((ok) => { if (!ok && v.my === my) { v.my = null; v.dsig = ''; } });
}
function morVsEnd() {
  const v = MR.v, g = v.g, me = v.me;
  if (v.view !== 'end') { v.view = 'end'; const st = morSt(); st.vs = (st.vs || 0) + 1; save(); go('morEnd'); }
  const alive = morLive(g), sc = (p) => (g.gone.has(p.u) ? -1 : g.hp[p.u] * 100 + g.ok[p.u]), R = g.players.slice().sort((a, b) => sc(b) - sc(a));
  const W = alive.length === 1 ? alive : R.filter((p) => sc(p) === sc(R[0]) && sc(p) >= 0), won = W.some((p) => p.u === me);
  $('morET').textContent = won ? (W.length > 1 ? '🤝 תיקו בצמרת!' : '🏆 ניצחת!') : W.length ? '🏆 ' + W.map((p) => p.n).join(' + ') + (W.length > 1 ? ' ניצחו' : ' ניצח/ה') : 'המשחק נגמר';
  $('morEN').hidden = $('morEP').hidden = true; $('morEL').hidden = false;
  $('morEL').innerHTML = R.map((p, k) => `<div class="it"><span class="t">${W.includes(p) ? '🏆' : k + 1 + '.'} ${esc(p.n)}${p.u === me ? ' (אני)' : ''}</span><span class="p">${g.gone.has(p.u) ? 'יצא/ה' : '✔ ' + g.ok[p.u]}</span></div>`).join('');
  const lead = rgLead(g) === me || MR.isHost(v);
  $('morAgain').hidden = !lead && !v.st.next; $('morAgain').textContent = v.st.next && !lead ? '🔁 להצטרף למשחק החוזר' : '🔁 משחק חוזר';
}

// ---------- pages ----------
let morTab = 'd';
function morRender(id) {
  if (id === 'morVs') $('morName').value = S.name || '';
  if (id === 'mor') { $('morMsg').textContent = ''; morTable(); }
}
async function morTable() {
  const el = $('morL'), tab = morTab, d = todayNo(); $('morTD').classList.toggle('on', tab === 'd'); $('morTA').classList.toggle('on', tab === 'a');
  if (!el.innerHTML) el.innerHTML = '<div class="note">טוענים...</div>';
  await namesLoad(); const msgs = await lbRead('shmrw'); if ($('mor').hidden || tab !== morTab) return;
  if (!msgs) { el.innerHTML = '<div class="note">אין חיבור לאינטרנט</div>'; return; }
  const P = new Map(); for (const o of msgs) { const s = Math.round(+o.s); if (!(s > 0 && s < 1000) || (tab === 'd' && +o.d !== d)) continue; const x = P.get(o.u); if (!x || s > x.v) P.set(o.u, { u: o.u, n: String(o.n || '').slice(0, 16), v: s }); }
  const R = [...P.values()].sort((a, b) => b.v - a.v), me = R.findIndex((x) => x.u === S.fb.u);
  const row = (x, i) => `<div class="lbrow ${x.u === S.fb.u ? 'me' : ''}"><span class="n">${MEDAL[i] || i + 1}</span><span class="t">${esc(boardName(x))}${x.u === S.fb.u ? ' (אתם)' : ''}</span><span class="v">${x.v}</span></div>`;
  el.innerHTML = R.length ? R.slice(0, 20).map(row).join('') + (me >= 20 ? row(R[me], me) : '') : '<div class="note" style="text-align:center">עוד אין תוצאות - היו הראשונים!</div>';
}
$('morTD').onclick = () => { morTab = 'd'; morTable(); }; $('morTA').onclick = () => { morTab = 'a'; morTable(); };
$('morHub').onclick = () => go('hub'); $('morVsX').onclick = () => go('mor');
$('morSolo').onclick = morStart; $('morFr').onclick = () => go('morVs');
$('morName').onchange = () => { const err = setName($('morName').value); if (err) { toast(err); $('morName').value = S.name || ''; } };
$('morRoom').onclick = () => { if (!MR.needName($('morName'))) MR.host1(); };
$('morJoin').onclick = () => { if (!MR.needName($('morName'))) MR.join($('morCode').value); };
$('morCode').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('morJoin').click(); });
MORC.forEach((b) => { b.onclick = () => morTap(+b.dataset.k); });
$('morX').onclick = () => { const v = MR.v; if (MOS) { MOS = null; return go('mor'); } if (v && v.g && !v.over && !confirm('לצאת מהמשחק? השאר ימשיכו בלעדיכם.')) return; MR.leave(); go('mor'); };
$('morAgain').onclick = () => { if (MR.v) MR.again(); else morStart(); };
$('morBack').onclick = () => { MR.leave(); go('mor'); };
