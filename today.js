// The daily games together (28 Dec 2026): which of them this phone played on a day, the streak over all of them, and the
// daily reminder - one notification at 19:00, only to phones that asked for it and have not played that day.
// Loaded after sg.js (uses its push helpers sgPushOk, sgB64, SG_VAPID, SG_PUSH, sgIos) and index.html's shared helpers.
// The sending side is the Cloudflare Worker shalishoot-push (routes /rem and /unrem, cron).

const tdWd = (m, d) => { const x = S.wd && S.wd[m] && S.wd[m].days && S.wd[m].days[d]; return !!(x && x.st); };
const tdHas = (st, day, d) => { try { return !!st().days[day() + d - todayNo()]; } catch (e) { return false; } };   // each game counts its days from its own first day
function tdPlayed(d) {   // any daily game finished on day d
  return !!S.daily[d] || tdWd('r', d) || tdWd('h', d) || ksPts(d) !== null || tdHas(mtSt, mtDay, d) || tdHas(amSt, amDay, d) || tdHas(mzSt, mzDay, d);
}
function tdStreak() { let d = todayNo(), n = 0; if (!tdPlayed(d)) d--; while (d > 0 && tdPlayed(d)) { n++; d--; } return n; }

// ---------- the reminder ----------
// S.rem = the push address that was told to the worker ('' = off), S.remD = the last played day it was told about,
// S.remAsk = the day the offer was shown (it is shown once; later the switch is in the settings page)
const remOn = () => !!S.rem && sgPushOk() && Notification.permission === 'granted';
function remLast() { const d = todayNo(); for (let k = d; k > Math.max(0, d - 30); k--) if (tdPlayed(k)) return k; return 0; }
async function remTell() {   // save this phone at the worker, with the last day played and the streak
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: sgB64(SG_VAPID) });
  const day = remLast(), r = await fetch(SG_PUSH + '/rem', { method: 'POST', body: JSON.stringify(Object.assign(sub.toJSON(), { day, streak: tdStreak() })) });
  if (!r.ok) throw new Error('rem ' + r.status);
  S.rem = sub.endpoint; S.remD = day; save();
}
let remBusy = false;
async function remSet(on) {
  if (remBusy) return; remBusy = true;
  try {
    if (on) {
      if (await Notification.requestPermission() !== 'granted') { toast('לא אישרתם התראות'); return; }
      await remTell();
      toast('🔔 נזכיר לכם ב-19:00');
    } else {
      const was = S.rem; S.rem = ''; save();
      const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
      fetch(SG_PUSH + '/unrem', { method: 'POST', body: JSON.stringify({ endpoint: (sub && sub.endpoint) || was }) }).catch(() => {});
      if (sub && !S.sgPush) await sub.unsubscribe();   // the gate alerts use the same address
      toast('🔕 התזכורת כובתה');
    }
  } catch (e) { toast('זה לא הצליח - נסו שוב'); } finally { remBusy = false; remUi(); }
}
function remUi() {
  const ios = sgIos && !standalone && !sgPushOk(), ok = sgPushOk() && Notification.permission !== 'denied';
  $('remSw').checked = remOn(); $('remSw').disabled = !ok;
  $('remNote').textContent = ios ? 'באייפון: מוסיפים קודם את האפליקציה למסך הבית' : !sgPushOk() ? 'הדפדפן הזה לא תומך בהתראות'
    : !ok ? 'ההתראות חסומות - מאשרים אותן בהגדרות הדפדפן' : 'פעם ביום, ב-19:00, ורק אם עוד לא שיחקתם';
}
$('remSw').onchange = () => remSet($('remSw').checked);
document.querySelectorAll('[data-go="settings"]').forEach((b) => b.addEventListener('click', remUi));
$('remYes').onclick = () => { $('remOv').hidden = true; remSet(true); };
$('remNo').onclick = () => { $('remOv').hidden = true; };

let remSeen = tdPlayed(todayNo());
function remTick() {   // did a daily game end since the last look?
  const now = tdPlayed(todayNo());
  if (now && !remSeen) setTimeout(() => remOffer(30), 1600);
  remSeen = now;
  if (remOn() && !remBusy && navigator.onLine !== false && remLast() !== (S.remD || 0)) { remBusy = true; remTell().catch(() => {}).finally(() => { remBusy = false; }); }
}
function remOffer(left) {
  if (S.remAsk || remOn() || !sgPushOk() || Notification.permission === 'denied') return;
  const scr = document.querySelector('section.screen:not([hidden])');
  if (TD.run || ['ngOv', 'instOv', 'adOv', 'invBar'].some((x) => $(x) && !$(x).hidden) || !$('chatP').hidden || (scr && PLAY_SCREENS.has(scr.id))) {
    if (left !== 0) setTimeout(() => remOffer((left || 30) - 1), 3000);   // something is open or a game is on: a little later
    return;
  }
  const st = tdStreak(); S.remAsk = todayNo(); save();
  $('remT').textContent = st > 1 ? 'רצף של ' + st + ' ימים!' : 'להזכיר לך מחר?';
  $('remOv').hidden = false;
}
setInterval(remTick, 4000); setTimeout(remTick, 2500);
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.go === 'today') tdOpen(); });
function tdOpen() { if (S.name) go('tday'); else $('bGames').click(); }

// ---------- the "today" page (29 Dec 2026): all the daily games in a row, one total ----------
// Every game gives 0-100. A new daily game: one more line here. pts(d) = its points on day d (null = not played),
// go() = open today's game, end = the screens on which "next" may show.
const td100 = (x) => Math.max(0, Math.min(100, Math.round(x)));
const tdOf = (st, day, d) => { try { return st().days[day() + d - todayNo()] || null; } catch (e) { return null; } };
const TD_WP = [100, 100, 90, 80, 70, 60];
const TDG = [
  { id: 'quiz', n: 'שלישות', e: '🎖️', im: 'e-trivia', end: ['end'], pts: (d) => (S.daily[d] ? td100(S.daily[d].score / 7) : null), go: () => (S.cur && S.cur.mode === 'daily' && S.cur.day === todayNo() ? resume() : startGame('daily')) },
  { id: 'wordle', n: 'וורדל', e: '🟩', im: 'e-wordle', end: ['wordle'], pts: (d) => { const L = ['r', 'h'].map((m) => S.wd && S.wd[m] && S.wd[m].days && S.wd[m].days[d]).filter((x) => x && x.st).map((x) => (x.st === 'win' ? TD_WP[x.g.length - 1] : 20)); return L.length ? Math.max(...L) : null; }, go: () => { S.wdTab = 'day'; go('wordle'); wOpen('day'); } },
  { id: 'ksh', n: 'קשרים', e: '🔗', im: 'e-kesh', end: ['ksh'], pts: (d) => ksPts(d), go: () => ksOpen(todayNo()) },
  { id: 'mtv', n: 'מטווח', e: '🎯', im: 'e-range', end: ['mtvEnd'], pts: (d) => { const x = tdOf(mtSt, mtDay, d); return x ? td100(x.score / 7) : null; }, go: () => mtStart('day', mtDay()) },
  { id: 'amv', n: 'עד מתי', e: '⏳', im: 'e-until', end: ['amvEnd'], pts: (d) => { const x = tdOf(amSt, amDay, d); return x ? td100(x.score / 7) : null; }, go: () => amStart('day', amDay()) },
  { id: 'mzv', n: 'מצא את המצ', e: '🔍', im: 'e-matz', end: ['mzvEnd'], pts: (d) => { const x = tdOf(mzSt, mzDay, d); return x ? td100(100 * x.score / (x.res.reduce((t, r) => t + (r.n || 0) * 10, 0) + 90)) : null; }, go: () => { mzSt().tab = 't'; mzStart('day', mzDay()); } },
];
const TD = { run: false, cur: '' };
function tdSum(d) { let s = 0, k = 0; for (const g of TDG) { const p = g.pts(d); if (p !== null) { s += p; k++; } } return { s, k, n: TDG.length }; }
const tdNextG = () => TDG.find((g) => g.pts(todayNo()) === null);
function tdPlay(g) { TD.run = true; TD.cur = g.id; $('tdNext').hidden = true; g.go(); }

document.head.insertAdjacentHTML('beforeend', `<style>
.tdtop { text-align: center; margin: 2px 0 8px; } .tdtop b { display: block; font-size: 46px; line-height: 1; font-weight: 900; color: var(--gold); direction: ltr; } .tdtop b small { font-size: 20px; color: var(--dim); font-weight: 700; } .tdtop span { color: var(--dim); font-size: 14px; }
.tdr { display: flex; align-items: center; gap: 10px; background: var(--card); border: 2px solid var(--line); border-radius: 14px; padding: 5px 12px 5px 14px; margin: 0 0 6px; cursor: pointer; min-height: 46px; box-sizing: border-box; } .tdr img { width: 38px; height: 38px; flex: none; } .tdr b { flex: 1; font-size: 18px; } .tdr i { font-style: normal; font-weight: 900; font-size: 19px; color: var(--good); } .tdr.wait i { color: var(--gold); } .tdr.now { border-color: var(--gold); }
#tdNext { position: fixed; left: 0; right: 0; bottom: 0; z-index: 30; padding: 10px 14px calc(12px + env(safe-area-inset-bottom)); background: linear-gradient(transparent, #10150a 32%); } #tdNext button { margin: 0 auto; max-width: 520px; display: block; }
body.tdrun .screen { padding-bottom: 104px; } body.tdrun .kickbtn, body.tdrun #chatB { bottom: 96px; }
</style>`);
document.body.insertAdjacentHTML('beforeend', `
<section id="tday" class="screen" hidden>
  <div class="top"><button class="small" id="tdHub">→ למשחקים</button><span class="pill" id="tdSt"></span></div>
  <div class="tdtop"><b id="tdTot"></b><span id="tdSub"></span></div>
  <div id="tdL"></div>
  <button class="big" id="tdGo"></button>
  <div class="tdr wait" id="tdLg" style="margin-top:10px"><img src="ui/i-trophy.webp" alt=""><b></b><i style="font-size:15px"></i></div>
  <div class="tdr wait" id="tdRun"><img src="ui/e-run.webp" alt=""><b>הריצה היומית</b><i style="font-size:15px"></i></div>
  <div class="card hmore"><div class="hsec">🏆 המובילים היום</div><div id="tdTop"></div></div>
</section>
<div id="tdNext" hidden><button class="big" id="tdNextB"></button></div>`);
$('tdHub').onclick = () => go('hub');
function tdRender() {
  const d = todayNo(), t = tdSum(d), nx = tdNextG(), st = tdStreak();
  $('tdSt').textContent = st > 0 ? '🔥 רצף ' + st : '☀️ היום'; $('tdTot').innerHTML = t.s + '<small> / ' + t.n * 100 + '</small>';
  $('tdSub').textContent = !t.k ? t.n + ' משחקים קצרים, אותם לכולם היום' : nx ? 'שיחקתם ' + t.k + ' מתוך ' + t.n : 'סיימתם את היום! משחקים חדשים בעוד ' + untilTomorrow() + ' שעות';
  $('tdL').innerHTML = TDG.map((g) => { const p = g.pts(d); return `<div class="tdr${p === null ? ' wait' : ''}${g === nx ? ' now' : ''}" data-g="${g.id}"><img src="ui/${g.im}.webp" alt=""><b>${g.n}</b><i>${p === null ? '▶' : p}</i></div>`; }).join('');
  $('tdL').querySelectorAll('[data-g]').forEach((b) => { b.onclick = () => { const g = TDG.find((x) => x.id === b.dataset.g); if (g.pts(todayNo()) === null) tdPlay(g); else { TD.run = false; go(g.id === 'quiz' ? 'home' : g.id); } }; });
  $('tdGo').textContent = !nx ? '📤 שיתוף הציון' : t.k ? '▶ הבא: ' + nx.n : '▶ מתחילים';
  $('tdGo').onclick = () => (nx ? tdPlay(nx) : tdShare());
  tdPost(true); tdTop(d); lgCard();
  let run = ''; try { const [x, y] = (localStorage.getItem('soldierrun.dbest') || '').split(':'); if (x === new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' })) run = y; } catch (e) { /* no storage */ }   // the runner is on the same site; not part of the total: it can be run again and again
  $('tdRun').querySelector('i').textContent = run || '▶'; $('tdRun').onclick = () => openExt('run');
}
async function tdShare() {
  const d = todayNo(), t = tdSum(d), st = tdStreak();
  const text = '☀️ היום בשלישות #' + d + ': ' + t.s + '/' + t.n * 100 + (st > 1 ? ' · 🔥 ' + st : '') + '\n' + TDG.map((g) => { const p = g.pts(d); return g.e + ' ' + g.n + ': ' + (p === null ? '-' : p); }).join('\n') + '\nמי עוקף אותי?\n' + location.origin + location.pathname + '#today';
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('הציון הועתק'); } catch (e) { prompt('העתיקו:', text); }
}
// /t/shtd-d<day> {s, k, n, un: unit}: the total so far, sent again after more daily games (the last one of a player counts).
// Not after every game: at the end of the row, on the pages between games, or two quiet minutes later - fewer messages.
let tdT = 0, tdK = -1;
function tdPost(now) {
  const d = todayNo(), t = tdSum(d), p = S.tdP && S.tdP.d === d ? S.tdP : { k: 0, un: '' }, un = S.un || '';
  if (t.k !== tdK) { tdK = t.k; tdT = Date.now(); }
  if (!S.name || !t.k || (t.k <= p.k && (p.un || '') === un)) return;
  if (!now && t.k < t.n && Date.now() - tdT < 120000) return;
  S.tdP = { d, k: t.k, un }; S.pend.push({ tp: 'shtd-d' + d, m: { s: t.s, k: t.k, n: S.name, un } }); save(); flush();
}
async function tdTop(d) {
  const el = $('tdTop'); if (!el.innerHTML) el.innerHTML = '<div class="note">טוענים...</div>';
  await namesLoad(); const msgs = await lbRead('shtd-d' + d); if ($('tday').hidden) return;
  if (!msgs) { el.innerHTML = '<div class="note">אין חיבור לאינטרנט</div>'; return; }
  const P = new Map(); for (const o of msgs) if (Number.isFinite(+o.s)) P.set(o.u, { u: o.u, n: String(o.n || '').slice(0, 16), v: Math.max(0, Math.min(TDG.length * 100, Math.round(+o.s))) });
  const R = [...P.values()].sort((a, b) => b.v - a.v), me = R.findIndex((x) => x.u === S.fb.u);
  const row = (x, i) => `<div class="lbrow ${x.u === S.fb.u ? 'me' : ''}"><span class="n">${MEDAL[i] || i + 1}</span><span class="t">${esc(boardName(x))}${x.u === S.fb.u ? ' (אתם)' : ''}</span><span class="v">${x.v}</span></div>`;
  el.innerHTML = R.length ? R.slice(0, 5).map(row).join('') + (me >= 5 ? row(R[me], me) : '') : '<div class="note">עוד אין תוצאות היום - היו הראשונים!</div>';
}
function tdHubCard() {
  const day = todayNo(); for (const [g, c] of [['quiz', 'gQuiz'], ['wordle', 'gWordle'], ['ksh', 'gKs'], ['mtv', 'gMtv'], ['amv', 'gAm'], ['mzv', 'gMz']]) $(c).querySelector('.gok').hidden = TDG.find((x) => x.id === g).pts(day) === null;   // ✔ on a daily game that is done
  const t = tdSum(todayNo()); $('gTdSub').textContent = !t.k ? t.n + ' משחקים קצרים, ציון אחד' : t.k < t.n ? 'שיחקתם ' + t.k + ' מתוך ' + t.n + ' · ' + t.s + ' נק׳' : '✔ סיימתם · ' + t.s + ' מתוך ' + t.n * 100;
}
$('gToday').onclick = () => go('tday');
$('tdNextB').onclick = () => { const nx = tdNextG(); $('tdNext').hidden = true; if (nx) tdPlay(nx); else { TD.run = false; go('tday'); } };
setInterval(() => {   // in a row: when today's game of this turn is over, its results page gets a "next" button
  if (tdSum(todayNo()).k) tdPost();
  const scr = (document.querySelector('section.screen:not([hidden])') || {}).id, g = TD.run && TDG.find((x) => x.id === TD.cur);
  let on = false;
  if (g) { if (g.end.includes(scr)) on = g.pts(todayNo()) !== null; else if (scr === 'hub' || scr === 'base' || scr === 'tday') TD.run = false; }
  if (on) { const nx = tdNextG(), t = tdSum(todayNo()); $('tdNextB').textContent = nx ? '▶ הבא: ' + nx.n + ' (' + (t.k + 1) + '/' + t.n + ')' : '🏁 לסיכום היום'; }
  if ($('tdNext').hidden === on) { $('tdNext').hidden = !on; document.body.classList.toggle('tdrun', on); }
}, 500);
