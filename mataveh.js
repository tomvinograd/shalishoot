// ---------- 🎯 מטווח: guess the number with a range ----------
// Loaded after index.html's main script and uses its shared helpers (S, save, $, esc, toast, go, show, todayNo, fbCall,
// fbTok, post, flush, lbRead, MEDAL, nm16, afterGameAd, isAdmin, ADMQ, admqSend, admqUnlock, signedChanges, signedFetch,
// CLK, clockFrom, chatOpen, DBOFF). Rules (Tom, 30 Nov 2026, like batvach.com / rangesqueeze.com): every question has a
// number as its answer; the player types a range FROM - TO. Answer inside: 100 x (1 - ln(hi/lo) / ln 10) points for a
// quantity (2x wide ~ 70, 10x = 0, the exact number = 100), 100 x (1 - (hi - lo) / 33) for a year; outside, even by 1: 0.
// 7 questions, 45 s each. Daily: the same 7 for everyone (day 1 = 30 Nov 2026), boards for the day and all time; free
// practice; archive of past days; online duel (quick match, rooms with friends 2-20).
// Topics: questions' ranges /t/shmtq-<id> {lo, hi, p, d}; boards /t/shmt-d<day> {s, n}, /t/shmt-all {d, s, n},
// /t/shmt-vs {r: w|l|d, n}; admin changes /t/shmtadm (signed, like the trivia ones); rooms /t/shmv-<code>; quick-match
// list /t/shmlobby.
'use strict';
const MT_PER = 7, MT_SEC = 45, MT_REV = 6000, MT_GRACE = 3000;
const MT = { qs: {}, order: [], adm: {}, stats: {}, tab: 'day', aq: null };
const mtDay = () => todayNo() - 1;   // Shalishoot's day 1 = 29 Nov; מטווח started a day later
const mtNum = (s) => { const t = String(s == null ? '' : s).replace(/[,\s'׳]/g, ''); return /^-?\d*\.?\d+$/.test(t) ? +t : NaN; };
const mtFmt = (q, x) => (!Number.isFinite(x) ? '?' : q && q.t === 'y' ? String(Math.round(x)) : Number(x).toLocaleString('en-US', { maximumFractionDigits: 3 }));
function mtPts(q, lo, hi) {
  if (!q || !Number.isFinite(lo) || !Number.isFinite(hi)) return 0;
  if (lo > hi) [lo, hi] = [hi, lo];
  if (q.a < lo || q.a > hi) return 0;
  if (q.t === 'y') return Math.max(0, Math.round(100 * (1 - (hi - lo) / 33)));
  if (lo <= 0) return 0;   // a range that starts at 0 is endlessly wide
  return Math.max(0, Math.round(100 * (1 - Math.log(hi / lo) / Math.LN10)));
}
const mtEmoji = (p) => (p >= 80 ? '🎯' : p >= 50 ? '🟢' : p > 0 ? '🟡' : '❌');
function mtSt() {
  if (!S.mt || typeof S.mt !== 'object') S.mt = {};
  const x = S.mt;
  for (const k of ['days', 'arch', 'seen', 'lb']) if (!x[k] || typeof x[k] !== 'object') x[k] = {};
  if (!x.vs || typeof x.vs !== 'object') x.vs = { w: 0, l: 0, d: 0 };
  return x;
}

// ---------- questions: built-in (mataveh-q.js) + admin changes ----------
const MT_ID = /^[a-z0-9][a-z0-9-]{1,40}$/;
function mtBuild() {
  MT.qs = {}; MT.order = [];
  for (const r of window.MTQ || []) { const [id, q, a, u, t] = r; MT.qs[id] = { id, q, a: +a, u: u || '', t: t === 'y' ? 'y' : 'n' }; MT.order.push(id); }
  const adds = [];
  for (const [id, x] of Object.entries(MT.adm)) {
    if (x.c) { if (!MT.qs[id]) adds.push([x.first, id]); MT.qs[id] = { id, q: String(x.c.q).slice(0, 140), a: +x.c.a, u: String(x.c.u || '').slice(0, 20), t: x.c.t === 'y' ? 'y' : 'n', adm: 1, by: x.c.by || '' }; }
    if (MT.qs[id]) MT.qs[id].off = !!x.del;
  }
  adds.sort((a, b) => a[0] - b[0]).forEach(([, id]) => MT.order.push(id));
}
async function mtAdmLoad() {
  const st = {};
  for (const c of await signedChanges(await signedFetch('shmtadm', 'shalishoot-mtadm'))) {
    if (!MT_ID.test(String(c.id))) continue;
    const x = st[c.id] || (st[c.id] = { c: null, del: false, first: c.at || 0 });
    if (c.op === 'set' && typeof c.q === 'string' && Number.isFinite(+c.a)) { x.c = c; x.del = false; }
    else if (c.op === 'del') x.del = true;
    else if (c.op === 'undel') x.del = false;
  }
  MT.adm = st;
  mtBuild();
}
mtBuild();
function mtDailyIds(d) {   // day d: numbers 7(d-1).. of the order; a deleted one is skipped
  const L = MT.order, n = L.length, out = [];
  for (let k = MT_PER * (d - 1), tries = 0; n && out.length < MT_PER && tries < 2 * n; k++, tries++) {
    const id = L[((k % n) + n) % n];
    if (!MT.qs[id].off && !out.includes(id)) out.push(id);
  }
  return out;
}
function mtFresh(n) {   // practice and duels: not today's or the next two days', unseen first, then seen longest ago
  const keep = new Set([0, 1, 2].flatMap((k) => mtDailyIds(mtDay() + k))), seen = mtSt().seen;
  let pool = MT.order.filter((id) => !MT.qs[id].off && !keep.has(id));
  if (pool.length < n) pool = MT.order.filter((id) => !MT.qs[id].off);
  const mix = (a) => { for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  const fresh = mix(pool.filter((id) => !seen[id])), old = pool.filter((id) => seen[id]).sort((a, b) => seen[a] - seen[b]);
  return fresh.concat(mix(old.slice(0, Math.max(n, Math.ceil(old.length / 2)))), old).slice(0, n);
}
const mtQ = (id) => MT.qs[id];

// ---------- screens ----------
document.head.insertAdjacentHTML('beforeend', `<style>
.mtin { display: flex; gap: 8px; align-items: flex-end; direction: rtl; }
.mtin label { flex: 1; font-size: 13px; color: var(--dim); text-align: right; }
.mtin .ans { direction: ltr; text-align: center; font-size: 24px; padding: 12px 8px; margin-top: 4px; }
.mtdash { font-size: 24px; padding-bottom: 14px; color: var(--dim); }
.mtlive { text-align: center; font-weight: 800; min-height: 1.6em; margin: 8px 0; font-size: 17px; }
.mtlive.hi { color: var(--good); } .mtlive.lo { color: var(--gold); } .mtlive.z { color: var(--dim); }
.mttbar { height: 8px; background: rgba(255,255,255,.08); border-radius: 4px; overflow: hidden; margin: 6px 0 12px; }
.mttbar i { display: block; height: 100%; background: linear-gradient(90deg, #c0392b, var(--gold)); transition: width .25s linear; }
.mttime { font-variant-numeric: tabular-nums; font-weight: 800; }
.mttime.low { color: #ff8a7a; border-color: #c0392b; }
.mtq { font-size: 22px; font-weight: 800; line-height: 1.35; text-align: center; margin: 12px 0 16px; }
.mtunit { text-align: center; color: var(--dim); font-size: 13px; margin-top: -8px; margin-bottom: 8px; }
.mtl { position: relative; direction: ltr; height: 74px; margin: 18px 6px 6px; }
.mtl .ax { position: absolute; left: 0; right: 0; top: 46px; height: 2px; background: var(--line); }
.mtl .o { position: absolute; height: 4px; background: rgba(231, 217, 168, .28); border-radius: 2px; }
.mtl .me { position: absolute; top: 36px; height: 22px; border-radius: 6px; border: 2px solid var(--good); background: rgba(107, 143, 60, .45); }
.mtl .me.miss { border-color: var(--bad); background: rgba(192, 57, 43, .35); }
.mtl .pin { position: absolute; top: 6px; width: 0; }
.mtl .pin i { position: absolute; left: -2px; top: 18px; width: 4px; height: 40px; background: #e74c3c; border-radius: 2px; }
.mtl .pin b { position: absolute; transform: translateX(-50%); top: -4px; white-space: nowrap; font-size: 13px; color: #ffb4a8; }
.mtl .lab { position: absolute; top: 62px; font-size: 11px; color: var(--dim); white-space: nowrap; }
.mtbig { font-size: 46px; font-weight: 900; text-align: center; }
.mtbig.z { color: var(--bad); } .mtbig.g { color: var(--good); }
.mtrows .it .p { min-width: 3em; text-align: left; font-weight: 800; }
.mtgrid { font-size: 24px; letter-spacing: 3px; text-align: center; margin: 8px 0; }
</style>`);
const MT_TOP = (back, pill) => `<div class="top"><button class="small" data-go="${back}">→ ${back === 'hub' ? 'כל המשחקים' : 'למטווח'}</button>${pill || ''}</div>`;
document.body.insertAdjacentHTML('beforeend', `
<section id="mtv" class="screen" hidden>
  ${MT_TOP('hub', '<span class="pill" id="mtStreak"></span>')}
  <h1 class="homeh1">🎯 מטווח</h1>
  <p class="tag hometag">7 שאלות שהתשובה עליהן מספר · התשובה בתוך הטווח: צר יותר = יותר נקודות · בחוץ: 0</p>
  <div class="card daily" id="mtDailyCard"></div>
  <button class="big" id="mtVsBtn">⚔️ דו-קרב אונליין</button>
  <div class="row3"><button id="mtBoardBtn">🏆 טבלה</button><button id="mtFreeBtn">♾️ אימון</button><button id="mtArchBtn">📚 ארכיון</button></div>
  <div class="note" id="mtFreeBest" style="text-align:center"></div>
  <details class="card fmt" style="text-align:right"><summary style="text-align:center;cursor:pointer;font-weight:800">🎖️ איך מחושבות הנקודות?</summary>
    <p>התשובה בתוך הטווח שלכם: ככל שהטווח צר יותר - יותר נקודות. בשאלות של כמויות הרוחב נמדד ביחס: טווח של פי 2 (למשל 100 עד 200) שווה כ-70 נקודות, ופי 10 (100 עד 1,000) כבר 0. 10–20 ו-1,000–2,000 נחשבים אותו רוחב. המספר המדויק = 100.</p>
    <p>בשאלות של שנים הרוחב נמדד בשנים: טווח של 10 שנים שווה 70 נקודות, ו-33 שנים ומעלה - 0.</p>
    <p>התשובה מחוץ לטווח, אפילו באחד: 0. 45 שניות לכל שאלה. אחרי כל שאלה רואים איפה עמדתם מול כל השחקנים.</p>
  </details>
</section>
<section id="mtvPlay" class="screen" hidden>
  <div class="top"><span class="pill" id="mtNo"></span><span class="pill mttime" id="mtTime">⏱ 45</span><span class="pill">נקודות: <b id="mtScore">0</b></span><button class="small xexit" id="mtExit" title="יציאה">✕</button></div>
  <div class="mttbar"><i id="mtBar"></i></div>
  <div class="vchips" id="mtVsBoard" hidden></div>
  <div class="mtq" id="mtQ"></div>
  <div class="mtunit" id="mtUnit"></div>
  <div class="mtin"><label>מ־<input class="ans" id="mtLo" inputmode="decimal" autocomplete="off" enterkeyhint="next"></label><span class="mtdash">–</span><label>עד<input class="ans" id="mtHi" inputmode="decimal" autocomplete="off" enterkeyhint="done"></label></div>
  <div class="mtlive z" id="mtLive">כתבו טווח</div>
  <button class="big" id="mtLock">🎯 נועלים טווח</button>
  <button id="mtSkip">לא יודע/ת (0 נק׳)</button>
  <p class="note" id="mtWaitNote" style="text-align:center"></p>
</section>
<section id="mtvRev" class="screen" hidden>
  <div class="top"><span class="pill" id="mtRNo"></span><span class="pill">נקודות: <b id="mtRScore">0</b></span><button class="small xexit" id="mtRExit" title="יציאה">✕</button></div>
  <div class="mtq" id="mtRQ" style="font-size:18px"></div>
  <div class="mtbig" id="mtRAns"></div>
  <div class="mtl" id="mtRLine"></div>
  <div class="mtbig" id="mtRPts"></div>
  <p style="text-align:center" id="mtRMine"></p>
  <p class="note" style="text-align:center" id="mtRStats"></p>
  <div class="list mtrows" id="mtRPlayers" hidden></div>
  <button class="big" id="mtRNext"></button>
</section>
<section id="mtvEnd" class="screen" hidden>
  ${MT_TOP('mtv')}
  <h2 id="mtEMode"></h2>
  <div class="mtbig" id="mtETotal"></div>
  <div class="mtgrid" id="mtEGrid"></div>
  <p style="text-align:center" id="mtENote"></p>
  <button class="big" id="mtEShare">📤 שיתוף התוצאה</button>
  <div class="row3"><button id="mtEAgain"></button><button id="mtERep" hidden>🔁 לשחק שוב</button><button id="mtEBoard">🏆 לטבלה</button></div>
  <div class="list mtrows" id="mtEList"></div>
</section>
<section id="mtvBoard" class="screen" hidden>
  ${MT_TOP('mtv', '<span class="pill" id="mtbMe"></span>')}
  <h2>🏆 טבלת מטווח</h2>
  <div class="tabs2"><button id="mtbTab-day" class="on">היום</button><button id="mtbTab-all">כל הזמנים</button><button id="mtbTab-vs">דו-קרבות</button></div>
  <p class="note" id="mtbNote"></p>
  <div class="list" id="mtbList"></div>
</section>
<section id="mtvArch" class="screen" hidden>
  ${MT_TOP('mtv')}
  <h2>📚 ארכיון המטווח</h2>
  <p class="note">משחקים ימים קודמים - לא נכנס לטבלה</p>
  <div class="list" id="mtArchList"></div>
</section>
<section id="mtvVs" class="screen" hidden>
  ${MT_TOP('mtv', '<span class="pill" id="mtVsStats"></span>')}
  <h2>⚔️ מטווח - דו-קרב אונליין</h2>
  <p class="note" style="text-align:center;margin:0 0 8px">אותן 7 שאלות לכולם באותו זמן, 45 שניות לשאלה. יותר נקודות = ניצחון.</p>
  <input class="ans" id="mtVsName" maxlength="16" dir="auto" placeholder="השם שלכם במשחק">
  <p class="fb" id="mtVsMsg"></p>
  <button class="big" id="mtQuickBtn">🎲 חיפוש יריב</button>
  <p class="note" id="mtVsWaitN" style="text-align:center"></p>
  <div class="row3"><button id="mtInvOnBtn">🟢 חבר מחובר</button><button id="mtRoomBtn">👥 חדר (עד 20)</button></div>
  <div class="row"><input class="ans" id="mtCode" maxlength="5" placeholder="קוד חדר" style="direction:ltr;text-transform:uppercase;flex:1;min-width:0"><button id="mtJoinBtn">הצטרפות</button></div>
  <details class="card h2h"><summary>📊 היריבים שלי</summary><div class="list" id="mtH2H"></div></details>
</section>
<section id="mtvWait" class="screen" hidden>
  <div class="top"><button class="small" id="mtwBack">✖ ביטול</button></div>
  <h2 id="mtwTitle" style="text-align:center"></h2>
  <p id="mtwText" style="text-align:center"></p>
  <div class="code" id="mtwCode" hidden></div>
  <button id="mtwShare" hidden>📤 שליחת קישור</button>
  <button class="big" id="mtwInv" hidden>📨 הזמנת חברים שמחוברים עכשיו</button>
  <div class="list" id="mtwPlayers" hidden></div>
  <button class="big" id="mtwStart" hidden></button>
</section>
<section id="mtvAdm" class="screen" hidden>
  <div class="top"><button class="small" id="maBack">→ לניהול</button><span class="pill" id="maN"></span></div>
  <h2>🎯 שאלות מטווח</h2>
  <div id="maLock" hidden><p class="sub">כדי לערוך צריך להקליד שוב את הסיסמה שלך (פעם אחת בטלפון הזה)</p><input class="ans" id="maPass" type="password" dir="ltr" placeholder="סיסמה"><p class="fb" id="maLockFb"></p><button class="big" id="maUnlock">פתיחה</button></div>
  <div id="maMain"><button class="big" id="maNew">➕ שאלה חדשה</button><input class="ans" id="maFind" dir="auto" placeholder="🔎 חיפוש שאלה..." style="margin-top:10px"><div class="list" id="maList"></div></div>
  <div id="maEd" hidden>
    <p class="sub" style="text-align:right;margin-bottom:4px"><b>השאלה</b> (התשובה עליה היא מספר)</p>
    <input class="ans" id="maQ" dir="auto" maxlength="140" placeholder="למשל: כמה ביצים יש בתריסר?">
    <p class="sub" style="text-align:right;margin-bottom:4px"><b>התשובה המדויקת</b></p>
    <input class="ans" id="maA" inputmode="decimal" dir="ltr" placeholder="12">
    <p class="sub" style="text-align:right;margin-bottom:4px"><b>יחידה</b> (לא חובה: מטרים, שנים, ק״מ...)</p>
    <input class="ans" id="maU" dir="auto" maxlength="20">
    <p class="sub" style="text-align:right;margin-bottom:4px"><b>סוג</b></p>
    <select class="ans" id="maT"><option value="n">כמות (רוחב הטווח נמדד ביחס)</option><option value="y">שנה (רוחב הטווח נמדד בשנים)</option></select>
    <p class="fb" id="maFb"></p>
    <button class="big" id="maSave">💾 שמירה - עולה לכולם מיד</button>
    <button id="maDel" hidden>🗑️ מחיקת השאלה</button>
    <button id="maCancel">ביטול</button>
  </div>
</section>`);
document.querySelectorAll('#mtv [data-go], #mtvEnd [data-go], #mtvBoard [data-go], #mtvArch [data-go], #mtvVs [data-go]').forEach((b) => { b.onclick = () => go(b.dataset.go); });

// ---------- the games page, the game's home ----------
function mtStreak() { const D = mtSt().days; let d = mtDay(), n = 0; if (!D[d]) d--; while (D[d]) { n++; d--; } return n; }
function mtHubSub() {
  const d = mtDay(), done = mtSt().days[d];
  $('gMtvSub').textContent = 'כמה שניות יש ביממה? כוונו טווח - צר ופגע = הרבה נקודות. משימה יומית ודו-קרב' + (done ? ' · היום: ' + done.score + ' נק׳ ✔' : ' · המטווח היומי מחכה');
}
function mtRenderHome() {
  const x = mtSt(), d = mtDay(), done = x.days[d], st = mtStreak(), cur = x.cur;
  $('mtStreak').textContent = st > 0 ? '🔥 רצף ' + st : '🎯';
  $('mtDailyCard').innerHTML = done
    ? `<div class="num">המטווח היומי #${d} ✔</div><div class="score">${done.score} נק׳</div><div class="mtgrid">${done.res.map((r) => mtEmoji(r.p)).join('')}</div><button id="mtDShare">📤 שיתוף</button><div class="sub">מטווח חדש בעוד ${untilTomorrow()} שעות</div>`
    : `<div class="num">המטווח היומי #${d}</div><div class="sub">אותן 7 שאלות לכולם היום</div><button class="big" id="mtDGo">${cur && cur.kind === 'day' && cur.day === d ? '▶ המשך' : '▶ למטווח היומי'}</button>`;
  if (done) $('mtDShare').onclick = () => mtShare(done, 'day', d); else $('mtDGo').onclick = () => mtStart('day', d);
  $('mtFreeBest').textContent = x.best ? 'השיא שלך באימון: ' + x.best + ' נק׳' : '';
}
$('mtFreeBtn').onclick = () => mtStart('pr');
$('mtBoardBtn').onclick = () => go('mtvBoard');
$('mtArchBtn').onclick = () => go('mtvArch');
$('mtVsBtn').onclick = () => go('mtvVs');
function mtRender(id) {   // go() calls this before showing a מטווח screen
  if (id === 'mtv') mtRenderHome();
  if (id === 'mtvBoard') mtRenderBoard();
  if (id === 'mtvArch') mtRenderArch();
  if (id === 'mtvVs') mtRenderVs();
  if (id === 'mtvAdm') { MT.aq = null; mtRenderAdm(); }
}

// ---------- one solo game: daily / practice / archive ----------
let MTG = null;   // { kind, day, ids, i, res: [{id, lo, hi, p}], qEnd }
function mtStart(kind, day) {
  const x = mtSt();
  if (kind === 'day' && x.days[day]) return go('mtv');
  if (x.cur && x.cur.kind === kind && (kind === 'pr' || x.cur.day === day) && x.cur.i < x.cur.ids.length && x.cur.ids.every((id) => MT.qs[id])) MTG = x.cur;
  else {
    const ids = kind === 'pr' ? mtFresh(MT_PER) : mtDailyIds(day);
    MTG = x.cur = { kind, day: kind === 'pr' ? 0 : day, ids, i: 0, res: [] };
  }
  save();
  mtShowQ();
}
function mtShowQ() {
  const g = MTG, q = mtQ(g.ids[g.i]);
  if (!q) { g.i++; return g.i < g.ids.length ? mtShowQ() : mtEnd(); }
  $('mtVsBoard').hidden = true; $('mtWaitNote').textContent = '';
  $('mtNo').textContent = (g.kind === 'day' ? 'יומי #' + g.day + ' · ' : g.kind === 'arch' ? 'ארכיון #' + g.day + ' · ' : g.kind === 'rep' ? '🔁 שוב #' + g.day + ' · ' : 'אימון · ') + 'שאלה ' + (g.i + 1) + '/' + g.ids.length;
  $('mtScore').textContent = g.res.reduce((s, r) => s + r.p, 0);
  mtAsk(q, Date.now() + MT_SEC * 1000, (lo, hi) => mtSolo(lo, hi));
  show('mtvPlay');
}
let MTA = null;   // the question on the screen: { q, end, done, onLock, t }
function mtAsk(q, end, onLock) {
  clearInterval(MTA && MTA.t);
  MTA = { q, end, done: false, onLock };
  $('mtQ').textContent = q.q; $('mtUnit').textContent = q.u ? 'התשובה ב' + q.u : q.t === 'y' ? 'התשובה היא שנה' : '';
  $('mtLo').value = ''; $('mtHi').value = '';
  $('mtLo').disabled = $('mtHi').disabled = $('mtLock').disabled = $('mtSkip').disabled = false;
  $('mtLock').hidden = $('mtSkip').hidden = false;
  mtLive();
  const a = MTA;
  const tick = () => {
    const left = Math.max(0, a.end - Date.now());
    mtClock(left);
    $('mtBar').style.width = (100 * left / (MT_SEC * 1000)) + '%';
    if (left <= 0 && !a.done) mtLockNow(true);
  };
  tick(); a.t = setInterval(tick, 250);
  setTimeout(() => { if (MTA === a && !a.done) $('mtLo').focus(); }, 300);
}
function mtClock(left) {   // the seconds left, on the play screen
  const sec = Math.max(0, Math.ceil(left / 1000));
  $('mtTime').textContent = '⏱ ' + sec;
  $('mtTime').classList.toggle('low', sec <= 10);
}
function mtRange() {
  let lo = mtNum($('mtLo').value), hi = mtNum($('mtHi').value);
  if (Number.isFinite(lo) && !Number.isFinite(hi) && $('mtHi').value.trim() === '') hi = lo;   // one number = exactly that
  if (Number.isFinite(lo) && Number.isFinite(hi) && lo > hi) [lo, hi] = [hi, lo];
  return [lo, hi];
}
function mtLive() {
  if (!MTA) return;
  const [lo, hi] = mtRange(), el = $('mtLive');
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) { el.className = 'mtlive z'; el.textContent = 'כתבו טווח: מ־ ועד'; return; }
  const q = MTA.q, p = mtPts({ ...q, a: q.t === 'y' ? lo : Math.max(lo, 1e-9) }, lo, hi);   // the points if the answer is inside
  el.className = 'mtlive ' + (p >= 60 ? 'hi' : p > 0 ? 'lo' : 'z');
  const w = q.t === 'y' ? 'טווח של ' + Math.round(hi - lo) + ' שנים' : lo > 0 ? 'טווח של פי ' + (hi / lo).toFixed(hi / lo < 10 ? 2 : 0) : 'טווח שמתחיל ב-0';
  el.textContent = (p > 0 ? 'אם התשובה בטווח: ' + p + ' נק׳' : 'רחב מדי - 0 נק׳ גם אם התשובה בפנים') + ' · ' + w + (p > 0 && p < 100 ? ' · צר יותר = יותר נקודות' : '');
}
['mtLo', 'mtHi'].forEach((id) => $(id).addEventListener('input', mtLive));
$('mtLo').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('mtHi').focus(); } });
$('mtHi').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); mtLockNow(false); } });
$('mtLock').onclick = () => mtLockNow(false);
// ✕ (v59): a duel - confirm, the others go on; practice - leave at once; daily/archive in the middle of a question -
// it counts as no answer (0), continue later from the next one
function mtExit() {
  if (MV && MV.st && MV.st.start && !MV.over) {
    if (!confirm('לצאת מהדו-קרב? השאר ימשיכו בלעדיך.')) return;
    mvStop(); go('mtvVs'); return;
  }
  const g = MTG, a = MTA, onQ = !$('mtvPlay').hidden && a && !a.done;
  if (g && onQ && g.kind !== 'pr' && g.kind !== 'rep') {
    if (!confirm('לצאת? השאלה הזאת תיחשב כלא נענתה (0 נקודות). אפשר להמשיך אחר כך מהשאלה הבאה.')) return;
    a.done = true; clearInterval(a.t);
    g.res.push({ id: g.ids[g.i], lo: null, hi: null, p: 0 }); g.i++; save();
    if (g.i >= g.ids.length) return mtEnd();
  } else if (a && !a.done) { a.done = true; clearInterval(a.t); }
  go('mtv');
}
$('mtExit').onclick = mtExit;
$('mtRExit').onclick = mtExit;
$('mtSkip').onclick = () => { $('mtLo').value = ''; $('mtHi').value = ''; mtLockNow(true); };
function mtLockNow(force) {
  const a = MTA;
  if (!a || a.done) return;
  let [lo, hi] = mtRange();
  if (!force && (!Number.isFinite(lo) || !Number.isFinite(hi))) { toast('כתבו שני מספרים'); return; }
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) lo = hi = null;
  a.done = true; clearInterval(a.t);
  $('mtLo').disabled = $('mtHi').disabled = $('mtLock').disabled = $('mtSkip').disabled = true;
  a.onLock(lo, hi);
}
function mtStatPost(q, lo, hi, p, d) { S.pend.push({ tp: 'shmtq-' + q.id, m: { lo, hi, p, d: d || 0 } }); save(); flush(); }
function mtSolo(lo, hi) {
  const g = MTG, q = mtQ(g.ids[g.i]), p = lo == null ? 0 : mtPts(q, lo, hi);
  g.res.push({ id: q.id, lo, hi, p });
  mtSt().seen[q.id] = Date.now();
  if (g.kind !== 'arch' && g.kind !== 'rep') mtStatPost(q, lo, hi, p, g.kind === 'day' ? g.day : 0);
  g.i++; save();
  mtReveal(q, { lo, hi, p }, null, g.res.reduce((s, r) => s + r.p, 0), (g.kind === 'day' ? 'יומי #' + g.day + ' · ' : '') + 'שאלה ' + g.i + '/' + g.ids.length);
  $('mtRNext').hidden = false;
  $('mtRNext').textContent = g.i < g.ids.length ? '▶ לשאלה הבאה' : '🏁 לתוצאה';
  $('mtRNext').onclick = () => (g.i < g.ids.length ? mtShowQ() : mtEnd());
}
async function mtStatsOf(q) {   // the other players' ranges for this question (cached for 2 minutes)
  const c = MT.stats[q.id];
  if (c && Date.now() - c.at < 120000) return c.list;
  const msgs = await lbRead('shmtq-' + q.id), seen = new Set(), list = [];
  for (const o of msgs || []) {
    if (o.u === S.fb.u || seen.has(o.u)) continue;
    seen.add(o.u);
    const lo = o.lo == null ? null : +o.lo, hi = o.hi == null ? null : +o.hi;
    list.push({ lo, hi, p: lo == null ? 0 : mtPts(q, lo, hi) });
  }
  MT.stats[q.id] = { at: Date.now(), list };
  return list;
}
function mtLine(q, ranges, mine) {   // a number line: the answer (pin), my range, others' ranges (thin)
  const vals = [q.a];
  for (const r of ranges.concat(mine ? [mine] : [])) if (r && r.lo != null && Number.isFinite(r.lo)) vals.push(r.lo, r.hi);
  const log = q.t !== 'y' && vals.every((v) => v > 0);
  const f = log ? Math.log : (v) => v;
  let lo = Math.min(...vals), hi = Math.max(...vals);
  if (log) { const cap = 1000; lo = Math.max(lo, q.a / cap); hi = Math.min(hi, q.a * cap); lo /= 1.25; hi *= 1.25; }
  else { const pad = Math.max(q.t === 'y' ? 3 : Math.abs(q.a) * 0.1 || 1, (hi - lo) * 0.08); lo -= pad; hi += pad; }
  const A = f(lo), B = f(hi), X = (v) => Math.max(0, Math.min(100, 100 * (f(Math.max(v, lo)) - A) / ((B - A) || 1)));
  let h = '<div class="ax"></div>';
  ranges.slice(0, 24).forEach((r, k) => { if (r.lo != null && Number.isFinite(r.lo)) h += `<div class="o" style="left:${X(r.lo)}%;width:${Math.max(0.8, X(r.hi) - X(r.lo))}%;top:${10 + (k % 8) * 3.2}px"></div>`; });
  if (mine && mine.lo != null) h += `<div class="me ${mine.p > 0 ? '' : 'miss'}" style="left:${X(mine.lo)}%;width:${Math.max(1.2, X(mine.hi) - X(mine.lo))}%"></div>`;
  h += `<div class="pin" style="left:${X(q.a)}%"><i></i><b>${esc(mtFmt(q, q.a))}</b></div>`;
  const lab = (v) => mtFmt(q, q.t === 'y' ? v : +Number(v).toPrecision(3));   // the ends of the line: 3 digits are enough
  h += `<span class="lab" style="left:0">${esc(lab(lo))}</span><span class="lab" style="right:0">${esc(lab(hi))}</span>`;
  return h;
}
function mtReveal(q, mine, players, total, no) {
  $('mtRNo').textContent = no; $('mtRScore').textContent = total;
  $('mtRQ').textContent = q.q;
  $('mtRAns').textContent = mtFmt(q, q.a) + (q.u ? ' ' + q.u : '');
  $('mtRPts').className = 'mtbig ' + (mine.p > 0 ? 'g' : 'z');
  $('mtRPts').textContent = mine.lo == null ? 'לא נענתה · 0' : mine.p > 0 ? '+' + mine.p : 'פספוס · 0';
  $('mtRMine').textContent = mine.lo == null ? '' : 'הטווח שלכם: ' + mtFmt(q, mine.lo) + ' – ' + mtFmt(q, mine.hi);
  $('mtRPlayers').hidden = !players;
  if (players) {
    $('mtRPlayers').innerHTML = players.map((x) => `<div class="it"><span class="t">${esc(x.n)}${x.me ? ' (אתם)' : ''}<small>${x.lo == null ? 'לא ענה/תה' : esc(mtFmt(q, x.lo) + ' – ' + mtFmt(q, x.hi))}</small></span><span class="p">${mtEmoji(x.p)} +${x.p}</span></div>`).join('');
    $('mtRLine').innerHTML = mtLine(q, players.filter((x) => !x.me), mine);
    $('mtRStats').textContent = '';
  } else {
    $('mtRLine').innerHTML = mtLine(q, [], mine);
    $('mtRStats').textContent = 'בודקים איך הלך לשאר השחקנים...';
    mtStatsOf(q).then((list) => {
      if ($('mtRQ').textContent !== q.q) return;
      $('mtRLine').innerHTML = mtLine(q, list, mine);
      if (!list.length) { $('mtRStats').textContent = 'אתם הראשונים לענות על השאלה הזאת 🥇'; return; }
      const hit = list.filter((x) => x.p > 0).length, beat = list.filter((x) => x.p < mine.p).length;
      $('mtRStats').textContent = `מתוך ${list.length} שחקנים: ${Math.round(100 * hit / list.length)}% פגעו · ממוצע ${Math.round(list.reduce((s, x) => s + x.p, 0) / list.length)} נק׳` + (mine.p > 0 ? ` · עקפתם ${Math.round(100 * beat / list.length)}%` : '');
    });
  }
  show('mtvRev');
}
function mtEnd() {
  const g = MTG, x = mtSt(), score = g.res.reduce((s, r) => s + r.p, 0), done = { score, res: g.res.slice(), at: Date.now() };
  x.cur = null;
  if (g.kind === 'day' && !x.days[g.day]) {
    x.days[g.day] = done;
    const n = S.name || '';
    S.pend.push({ tp: 'shmt-d' + g.day, m: { s: score, n } }, { tp: 'shmt-all', m: { d: g.day, s: score, n } });
    flush();
  }
  if (g.kind === 'arch') x.arch[g.day] = done;
  if (g.kind === 'pr' && score > (x.best || 0)) x.best = score;
  save();
  mtShowEnd(done, g.kind, g.day);
  if (typeof afterGameAd === 'function') afterGameAd();
}
function mtShowEnd(done, kind, day) {
  $('mtEMode').textContent = kind === 'day' ? 'המטווח היומי #' + day : kind === 'arch' ? 'ארכיון: יום #' + day : kind === 'rep' ? '🔁 שוב: יום #' + day : '♾️ אימון';
  $('mtETotal').textContent = done.score + ' / ' + MT_PER * 100;
  $('mtEGrid').textContent = done.res.map((r) => mtEmoji(r.p)).join('');
  const hits = done.res.filter((r) => r.p > 0).length;
  $('mtENote').textContent = `פגעתם ב-${hits} מתוך ${done.res.length}` + (kind === 'day' && mtStreak() > 1 ? ' · 🔥 רצף ' + mtStreak() + ' ימים' : '');
  $('mtEList').innerHTML = done.res.map((r) => { const q = mtQ(r.id) || { q: '?', t: 'n', a: NaN }; return `<div class="it"><span class="t">${esc(q.q)}<small>תשובה: ${esc(mtFmt(q, q.a))}${q.u ? ' ' + esc(q.u) : ''} · ${r.lo == null ? 'לא נענתה' : 'הטווח שלכם: ' + esc(mtFmt(q, r.lo) + ' – ' + mtFmt(q, r.hi))}</small></span><span class="p">${mtEmoji(r.p)} +${r.p}</span></div>`; }).join('');
  $('mtEShare').hidden = kind === 'pr';
  $('mtEShare').onclick = () => mtShare(done, kind === 'rep' ? 'arch' : kind, day);
  $('mtEAgain').textContent = kind === 'pr' ? '♾️ עוד אימון' : kind === 'arch' || kind === 'rep' ? '📚 לארכיון' : '♾️ לאימון חופשי';
  $('mtEAgain').onclick = () => (kind === 'arch' || kind === 'rep' ? go('mtvArch') : mtStart('pr'));
  $('mtERep').hidden = kind === 'pr' || !(day < mtDay());   // v118 (Tom): replay an archive day - the same questions, nothing saved, the first result stays
  $('mtERep').onclick = () => mtStart('rep', day);
  $('mtEBoard').onclick = () => { MT.tab = kind === 'day' ? 'day' : 'all'; go('mtvBoard'); };
  show('mtvEnd');
}
async function mtShare(done, kind, day) {
  const text = `🎯 מטווח ${kind === 'day' ? '#' + day : 'ארכיון #' + day}\n${done.res.map((r) => mtEmoji(r.p)).join('')} ${done.score}/${MT_PER * 100}\n${location.origin + location.pathname}#mtv`;
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('התוצאה הועתקה'); } catch (e) { prompt('העתיקו:', text); }
}

// ---------- boards and the archive ----------
async function mtRenderBoard() {
  ['day', 'all', 'vs'].forEach((t) => $('mtbTab-' + t).classList.toggle('on', MT.tab === t));
  $('mtbList').innerHTML = '<div class="lbrow"><span class="t">טוענים...</span></div>';
  const tab = MT.tab, d = mtDay();
  await namesLoad();
  const msgs = await lbRead(tab === 'day' ? 'shmt-d' + d : tab === 'all' ? 'shmt-all' : 'shmt-vs');
  if (tab !== MT.tab) return;
  if (!msgs) { $('mtbList').innerHTML = '<div class="lbrow"><span class="t">אין חיבור לאינטרנט</span></div>'; return; }
  const P = new Map(), nm = (o) => String(o.n || '').slice(0, 16);
  if (tab === 'day') {
    for (const o of msgs) if (!P.has(o.u) && +o.s >= 0 && +o.s <= 700) P.set(o.u, { n: nm(o), v: +o.s });
    $('mtbNote').textContent = 'המטווח היומי #' + d + ' - הניקוד של המשחק הראשון של כל שחקן';
  } else if (tab === 'all') {
    const seen = new Set();
    for (const o of msgs) {
      const k = o.u + '/' + o.d;
      if (!(+o.d > 0) || !(+o.s >= 0 && +o.s <= 700) || seen.has(k)) continue;
      seen.add(k);
      const x = P.get(o.u) || { v: 0, days: 0 };
      x.v += +o.s; x.days++; if (o.n) x.n = nm(o); P.set(o.u, x);
    }
    $('mtbNote').textContent = 'כל הנקודות מכל המטווחים היומיים';
  } else {
    for (const o of msgs) {
      const x = P.get(o.u) || { v: 0, games: 0 };
      if (o.r === 'w') x.v++;
      if (['w', 'l', 'd'].includes(o.r)) x.games++;
      if (o.n) x.n = nm(o); P.set(o.u, x);
    }
    $('mtbNote').textContent = 'ניצחונות בדו-קרבות מטווח';
  }
  const rows = [...P.entries()].map(([u, x]) => ({ u, ...x, n: x.n || 'שחקן' })).filter((x) => tab !== 'vs' || x.games).sort((a, b) => b.v - a.v);
  const meI = rows.findIndex((x) => x.u === S.fb.u);
  $('mtbMe').textContent = meI >= 0 ? 'המקום שלך: ' + (meI + 1) + ' מתוך ' + rows.length : rows.length + ' שחקנים';
  const row = (x, i) => `<div class="lbrow ${x.u === S.fb.u ? 'me' : ''}"><span class="n">${MEDAL[i] || i + 1}</span><span class="t">${esc(boardName(x))}${x.u === S.fb.u ? ' (אתם)' : ''}` +
    (tab === 'all' ? ` <small style="color:var(--dim)">· ${x.days} ימים</small>` : tab === 'vs' ? ` <small style="color:var(--dim)">· ${x.games} משחקים</small>` : '') +
    `</span><span class="v">${x.v}${tab === 'vs' ? ' 🏆' : ' נק׳'}</span></div>`;
  let html = rows.slice(0, 50).map(row).join('');
  if (meI >= 50) html += '<div class="lbrow"><span class="t" style="text-align:center">...</span></div>' + row(rows[meI], meI);
  $('mtbList').innerHTML = html || '<div class="lbrow"><span class="t">עוד אין תוצאות - היו הראשונים!</span></div>';
}
['day', 'all', 'vs'].forEach((t) => { $('mtbTab-' + t).onclick = () => { MT.tab = t; mtRenderBoard(); }; });
function mtRenderArch() {
  const x = mtSt(), today = mtDay(), rows = [];
  for (let d = today - 1; d >= 1; d--) {
    const own = x.days[d] || x.arch[d], cur = x.cur && x.cur.kind === 'arch' && x.cur.day === d;
    rows.push(`<button class="it" data-d="${d}"><span class="t">יום #${d}<small>${esc(mtDailyIds(d).slice(0, 2).map((id) => mtQ(id).q).join(' · '))}...</small></span>` +
      `<span class="st" style="color:${own ? 'var(--good)' : 'var(--gold)'}">${own ? own.score + ' נק׳' + (x.days[d] ? '' : ' 📚') : cur ? '▶ המשך' : '▶ לשחק'}</span></button>`);
  }
  $('mtArchList').innerHTML = rows.join('') || '<div class="it">עוד אין ימים קודמים - המטווח התחיל היום</div>';
  $('mtArchList').querySelectorAll('button[data-d]').forEach((b) => {
    const d = +b.dataset.d;
    b.onclick = () => { const own = x.days[d] || x.arch[d]; if (own) mtShowEnd(own, x.days[d] ? 'day' : 'arch', d); else mtStart('arch', d); };
  });
}

// ---------- online duel ----------
// A room is /t/shmv-<code>. host {ty:'host', n, grp}; players {ty:'join', n}; host {ty:'start', qs: the 7 questions
// themselves [{id, q, a, u, t}], players: [{u, n}]} (1-on-1: on the first join; a room with friends: when the host
// presses start, 2-20 players). Answers {ty:'ans', i, lo, hi} (lo null = no answer); points are counted from lo/hi on
// every phone. Question i: starts MT_REV after question i-1 ended (or 3.5 s after the start); it ends when everyone
// answered, or MT_SEC + 3 s after it started (a silent player gets 0) - all by server time, so every phone runs the
// same schedule. {ty:'next', code} = a rematch room. Quick match: the list /t/shmlobby, like Block Duel's.
let MV = null;
const mvNow = () => Date.now() + (CLK.off || 0);
const mvName = () => (S.name || '').trim() || 'שחקן ' + (S.fb.u || 'xyz').slice(-3).toUpperCase();
function mtBusy() { return !!(MV && MV.st.start && !MV.over && MV.st.start.players.some((p) => p.u === MV.me)); }
function mtGroupCode() { return MV && MV.grp && !MV.over && !MV.dead && !MV.st.start && MV.st.host ? MV.code : ''; }
function mvStop() {
  if (!MV) return;
  const v = MV;
  v.dead = true; clearTimeout(v.poll); clearInterval(v.iv); clearInterval(v.lobbyT);
  if (v.lobbyT && !v.st.start) post('shmlobby', { ty: 'gone', code: v.code });
  if (MTA && MTA.duel === v) clearInterval(MTA.t);
  MV = null;
}
function mvOpen(code, host, grp) {
  mvStop();
  const v = MV = { code, topic: 'shmv-' + code, host, grp: !!grp, me: S.fb.u, msgs: new Set(), pk: '', st: { host: null, joins: [], start: null, ans: {}, next: '' }, view: '', dead: false, over: false, sent: {}, kicked: new Set() };
  const poll = async () => {
    if (v.dead) return;
    try {
      const r = await fbCall('/t/' + v.topic + '.json?orderBy=%22%24key%22' + (v.pk ? '&startAt=%22' + encodeURIComponent(v.pk) + '%22' : ''));
      if (r.ok) { const j = (await r.json()) || {}; for (const k of Object.keys(j).sort()) { mvTake(v, k, j[k]); if (k > v.pk) v.pk = k; } v.loaded = true; }
    } catch (e) { /* next round */ }
    v.poll = setTimeout(poll, window.SHAL_FETCH ? 250 : 800);
  };
  poll();
  v.iv = setInterval(mvTick, 250);
  return v;
}
function mvTake(v, k, m) {
  if (v !== MV || v.msgs.has(k) || !m || typeof m.m !== 'string') return;
  v.msgs.add(k);
  let o; try { o = JSON.parse(m.m); } catch (e) { return; }
  if (!o || typeof o !== 'object') return;
  o.u = m.u; o.t = +m.t || 0; o.k = k;
  const st = v.st;
  if (o.ty === 'host' && !st.host) st.host = o;
  else if (o.ty === 'join' && st.host && o.u !== st.host.u && !st.joins.some((x) => x.u === o.u) && !v.kicked.has(o.u)) st.joins.push(o);
  else if (o.ty === 'start' && !st.start && st.host && o.u === st.host.u && Array.isArray(o.qs) && Array.isArray(o.players)) {
    o.qs = o.qs.slice(0, MT_PER).filter((q) => q && typeof q.q === 'string' && Number.isFinite(+q.a)).map((q) => ({ id: String(q.id), q: q.q.slice(0, 140), a: +q.a, u: String(q.u || '').slice(0, 20), t: q.t === 'y' ? 'y' : 'n' }));
    o.players = o.players.slice(0, ROOM_MAX).map((p) => ({ u: String(p && p.u || ''), n: nm16(p && p.n) })).filter((p) => p.u);
    st.start = o;
  } else if (o.ty === 'ans' && Number.isInteger(o.i) && o.i >= 0 && o.i < MT_PER) {
    const a = st.ans[o.i] || (st.ans[o.i] = {});
    if (!a[o.u]) a[o.u] = o;
  } else if (o.ty === 'next' && /^[A-Z0-9]{5}$/.test(o.code) && o.u !== v.me) st.next = o.code;
  else if (o.ty === 'kick') kickOk(v.topic, o).then((ok) => {   // an admin removed a player: out of every list of this room
    if (!ok || MV !== v) return;
    v.kicked.add(o.who);
    st.joins = st.joins.filter((x) => x.u !== o.who);
    if (st.start) st.start.players = st.start.players.filter((x) => x.u !== o.who || x.u === v.me);
    v.lobbySig = ''; mvTick();
  });
}
async function mvSend(o) {
  const v = MV;
  for (let k = 0; k < 4 && v && !v.dead; k++) {
    const t0 = Date.now(), key = await post(v.topic, o);
    if (key) { if (typeof key === 'string') clockFrom(key, t0, Date.now()); return true; }
    await new Promise((r) => setTimeout(r, 700));
  }
  return false;
}
const mvPts = (q, a) => (a && a.lo != null ? mtPts(q, +a.lo, +a.hi) : 0);
function mvScores(upto) {   // { uid: points } over questions 0..upto-1
  const st = MV.st, out = {};
  for (const p of st.start.players) { out[p.u] = 0; for (let i = 0; i < upto; i++) out[p.u] += mvPts(st.start.qs[i], (st.ans[i] || {})[p.u]); }
  return out;
}
function mvTick() {
  const v = MV;
  if (!v || v.dead) return;
  const st = v.st;
  if (['mtvWait', 'mtvPlay', 'mtvRev', 'mtvEnd'].every((id) => $(id).hidden)) { mvStop(); return; }   // the player left the duel screens
  if (v.kicked.has(v.me) && !v.over) { v.over = true; mvMsg('🥾 מנהל/ת הוציא/ה אותך מהמשחק'); return; }
  if (!st.start) {   // before the game
    if (st.host && v.host && !v.grp && st.joins.length && !v.starting) {   // 1-on-1: start with the first player who joins
      v.starting = true;
      const qs = mtFresh(MT_PER).map((id) => { const q = mtQ(id); return { id: q.id, q: q.q, a: q.a, u: q.u, t: q.t }; });
      mvSend({ ty: 'start', qs, players: [{ u: v.me, n: mvName() }, { u: st.joins[0].u, n: nm16(st.joins[0].n) }] });
    }
    if (v.grp && st.host) mvLobby();
    return;
  }
  const S0 = st.start;
  if (!S0.players.some((p) => p.u === v.me)) { if (!v.over) { v.over = true; if (v.onFull) v.onFull(); else mvMsg('המשחק בחדר הזה כבר התחיל'); } return; }
  if (v.onStart) { const f = v.onStart; v.onStart = null; f(); }
  if (v.lobbyT) { clearInterval(v.lobbyT); v.lobbyT = 0; post('shmlobby', { ty: 'gone', code: v.code }); }
  const now = mvNow(), P = S0.players.map((p) => p.u), n = S0.qs.length;
  let at = S0.t + 3500;
  for (let i = 0; i < n; i++) {
    const a = st.ans[i] || {}, all = P.every((u) => a[u]);
    if (now < at) return i === 0 ? mvCount(at) : mvShowRev(i - 1, at);
    const end = all ? Math.max(at, ...P.map((u) => a[u].t)) : at + MT_SEC * 1000 + MT_GRACE;
    if (!all && now < end) return mvShowQ(i, at);
    at = end + MT_REV;
    if (i === n - 1 && now < at) return mvShowRev(i, at);
  }
  mvEnd();
}
function mvCount(at) {
  if (MV.view !== 'c') {
    MV.view = 'c';
    const P = MV.st.start.players;
    mvWait(P.length === 2 ? '⚔️ ' + P[0].n + ' נגד ' + P[1].n : '👥 ' + P.length + ' שחקנים', P.map((p) => p.n).join(' · '), '');
  }
  $('mtwText').textContent = 'מתחילים בעוד ' + Math.max(1, Math.ceil((at - mvNow()) / 1000)) + '...';
}
function mvBoardChips(upto) {
  const sc = mvScores(upto), P = MV.st.start.players.slice().sort((a, b) => sc[b.u] - sc[a.u]);
  return P.map((p) => `<span class="vchip ${p.u === MV.me ? 'me' : ''}">${esc(p.n)} <b>${sc[p.u]}</b></span>`).join('');
}
function mvShowQ(i, at) {
  const v = MV, q = v.st.start.qs[i], mine = (v.st.ans[i] || {})[v.me];
  if (v.view !== 'q' + i) {
    v.view = 'q' + i;
    $('mtNo').textContent = '⚔️ שאלה ' + (i + 1) + '/' + v.st.start.qs.length;
    $('mtScore').textContent = mvScores(i)[v.me];
    $('mtVsBoard').hidden = false; $('mtVsBoard').innerHTML = mvBoardChips(i);
    const end = at + MT_SEC * 1000 - (CLK.off || 0);   // the deadline on this phone's clock
    mtAsk(q, end, (lo, hi) => { if (!v.sent[i]) { v.sent[i] = true; mvSend({ ty: 'ans', i, lo, hi }); } });
    MTA.duel = v;
    show('mtvPlay');
    if (mine) { MTA.done = true; clearInterval(MTA.t); $('mtLo').disabled = $('mtHi').disabled = $('mtLock').disabled = $('mtSkip').disabled = true; }
  }
  if (MTA && MTA.done) {
    const a = v.st.ans[i] || {}, left = v.st.start.players.filter((p) => !a[p.u] && p.u !== v.me).map((p) => p.n);
    const lefts = (at + MT_SEC * 1000 - mvNow());
    mtClock(lefts);
    $('mtWaitNote').textContent = left.length ? '⏳ ממתינים ל' + left.join(', ') + ' · עוד ' + Math.max(0, Math.ceil(lefts / 1000)) + ' שנ׳' : '';
    $('mtLock').hidden = $('mtSkip').hidden = true;
  }
}
function mvShowRev(i, until) {
  const v = MV, st = v.st, q = st.start.qs[i];
  if (v.view !== 'r' + i) {
    v.view = 'r' + i;
    clearInterval(MTA && MTA.t);
    const a = st.ans[i] || {}, rows = st.start.players.map((p) => { const x = a[p.u]; return { n: p.n, me: p.u === v.me, lo: x && x.lo != null ? +x.lo : null, hi: x && x.lo != null ? +x.hi : null, p: mvPts(q, x) }; })
      .sort((x, y) => y.p - x.p);
    const mine = rows.find((x) => x.me) || { lo: null, hi: null, p: 0 };
    mtReveal(q, mine, rows, mvScores(i + 1)[v.me], '⚔️ שאלה ' + (i + 1) + '/' + st.start.qs.length);
    if (mine.lo != null) mtSt().seen[q.id] = Date.now();
  }
  $('mtRNext').hidden = false;
  $('mtRNext').onclick = null;
  $('mtRNext').textContent = (i + 1 < st.start.qs.length ? 'השאלה הבאה בעוד ' : 'התוצאה בעוד ') + Math.max(1, Math.ceil((until - mvNow()) / 1000)) + '...';
}
function mvEnd() {
  const v = MV;
  if (v.view === 'end') return;
  v.view = 'end'; v.over = true;
  const st = v.st, sc = mvScores(st.start.qs.length), P = st.start.players.slice().sort((a, b) => sc[b.u] - sc[a.u]);
  const top = sc[P[0].u], firsts = P.filter((p) => sc[p.u] === top).length, mineS = sc[v.me];
  const res = mineS === top ? (firsts === 1 ? 'w' : 'd') : 'l';
  const x = mtSt(); x.vs[res]++; save();
  S.pend.push({ tp: 'shmt-vs', m: { r: res, n: S.name || '' } }); flush();
  $('mtEMode').textContent = res === 'w' ? '🏆 ניצחתם!' : res === 'd' ? '🤝 תיקו!' : '😅 הפסדתם הפעם';
  $('mtETotal').textContent = mineS + ' נק׳';
  $('mtEGrid').textContent = st.start.qs.map((q, i) => mtEmoji(mvPts(q, (st.ans[i] || {})[v.me]))).join('');
  $('mtENote').textContent = '';
  $('mtENote').innerHTML = '<div class="list">' + h2hResults('mtv', mineS, st.start.players.filter((p) => p.u !== v.me).map((p) => ({ u: p.u, n: p.n, s: sc[p.u] }))) + '</div>';
  let place = 0;
  $('mtEList').innerHTML = P.map((p, k) => { if (k === 0 || sc[p.u] !== sc[P[k - 1].u]) place = k; return `<div class="it"><span class="t">${MEDAL[place] || place + 1 + '.'} ${esc(p.n)}${p.u === v.me ? ' (אתם)' : ''}</span><span class="p">${sc[p.u]}</span></div>`; }).join('');
  $('mtEShare').hidden = true;
  $('mtEAgain').textContent = '🔁 משחק חוזר';
  $('mtEAgain').onclick = mvRematch;
  $('mtEBoard').onclick = () => { MT.tab = 'vs'; mvStop(); go('mtvBoard'); };
  show('mtvEnd');
  const watchNext = setInterval(() => {   // someone opened a rematch room: say so on the button
    if (MV !== v || $('mtvEnd').hidden) { clearInterval(watchNext); return; }
    if (st.next) $('mtEAgain').textContent = '🔁 הצטרפו למשחק החוזר!';
  }, 500);
  if (typeof afterGameAd === 'function') afterGameAd();
}
async function mvRematch() {
  const v = MV;
  if (v && v.st.next) { const c = v.st.next; return mtJoinCode(c); }
  const code = rid(5), grp = v ? v.grp : false;
  if (v) await mvSend({ ty: 'next', code });
  await mvHost(grp, code);
}
function mvMsg(t) { mvStop(); go('mtvVs'); $('mtVsMsg').textContent = t; }
function mvWait(title, text, code) {
  $('mtwTitle').textContent = title; $('mtwText').textContent = text;
  $('mtwCode').hidden = !code; $('mtwCode').textContent = code || '';
  $('mtwShare').hidden = !code; $('mtwInv').hidden = true; $('mtwPlayers').hidden = true; $('mtwStart').hidden = true;
  show('mtvWait');
}
function mvLobby() {   // a room with friends before the start
  const v = MV, st = v.st, lobby = [st.host].concat(st.joins).slice(0, ROOM_MAX), host = st.host.u === v.me;
  if (!host && !lobby.some((m) => m.u === v.me) && st.joins.some((m) => m.u === v.me)) { mvMsg('החדר ' + v.code + ' מלא (' + ROOM_MAX + ' שחקנים)'); return; }   // came in after the room filled up
  const sig = lobby.map((m) => m.u).join() + host;
  if (v.view === 'lobby' && v.lobbySig === sig) return;
  v.view = 'lobby'; v.lobbySig = sig;
  mvWait('👥 חדר מטווח', host ? 'שלחו את הקישור או את הקוד לחברים, או הזמינו מי שמחובר. כשכולם בפנים - מתחילים.' : 'אתם בחדר! ממתינים שהמארח/ת יתחיל/תתחיל.', v.code);
  $('mtwInv').hidden = lobby.length >= ROOM_MAX;
  $('mtwPlayers').hidden = false;
  $('mtwPlayers').innerHTML = roomPlayersHtml(lobby, v.me, (m) => nm16(m.n));
  $('mtwStart').hidden = !host;
  $('mtwStart').disabled = lobby.length < 2;
  $('mtwStart').textContent = lobby.length < 2 ? 'ממתינים לשחקן נוסף...' : '▶ התחלת המשחק (' + lobby.length + ' שחקנים)';
}
$('mtwStart').onclick = () => {
  const v = MV;
  if (!v || v.starting || !v.st.host || v.st.host.u !== v.me) return;
  const lobby = [v.st.host].concat(v.st.joins).slice(0, ROOM_MAX);
  if (lobby.length < 2) return;
  v.starting = true; $('mtwStart').disabled = true;
  const qs = mtFresh(MT_PER).map((id) => { const q = mtQ(id); return { id: q.id, q: q.q, a: q.a, u: q.u, t: q.t }; });
  mvSend({ ty: 'start', qs, players: lobby.map((m) => ({ u: m.u, n: nm16(m.n) })) });
};
$('mtwInv').onclick = () => { if (!S.name) return toast('קודם בוחרים שם'); chatOpen('on'); };
$('mtwShare').onclick = async () => {
  const code = $('mtwCode').textContent, link = location.origin + location.pathname + '#mtv=' + code;
  const text = '🎯 בואו למטווח! קוד החדר: ' + code + '\n' + link;
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('הקישור הועתק'); } catch (e) { prompt('העתיקו:', text); }
};
$('mtwBack').onclick = () => { MT.qtok++; mvStop(); go('mtvVs'); };
async function mvHost(grp, code) {
  try { await fbTok(); } catch (e) { mvMsg('אין חיבור לאינטרנט'); return null; }
  code = code || rid(5);
  const v = mvOpen(code, true, grp);
  await mvSend({ ty: 'host', n: mvName(), grp: grp ? 1 : 0 });
  if (MV !== v) return null;
  if (grp) { if (v.st.host) mvLobby(); else mvWait('👥 חדר מטווח', 'פותחים חדר...', code); }   // the lobby comes with the room's first message
  else mvWait('⚔️ חדר מטווח', 'ממתינים ליריב. שלחו לחבר את הקוד או את הקישור:', code);
  return v;
}
function mvTryJoin(code) {   // true when this player is in: a game started with them, or a room's lobby
  return new Promise(async (res) => {
    try { await fbTok(); } catch (e) { return res(false); }
    const v = mvOpen(code, false, false), t0 = Date.now();
    let sent = false, done = false;
    const end = (ok) => { if (done) return; done = true; clearInterval(chk); res(ok); };
    v.onStart = () => end(true);
    v.onFull = () => end(false);
    const chk = setInterval(() => {
      if (MV !== v || v.dead) return end(false);
      const st = v.st;
      if (st.host && st.host.u === v.me) return end(false);
      if (st.host && !sent && !st.start) { sent = true; v.grp = !!st.host.grp; mvSend({ ty: 'join', n: mvName() }); }
      if (sent && v.grp && !st.start && st.joins.some((m) => m.u === v.me)) return end(true);
      if (Date.now() - t0 > 7000 && !st.start) { mvStop(); end(false); }
    }, 150);
  });
}
async function mtJoinCode(code) {
  code = String(code || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{5}$/.test(code)) { go('mtvVs'); $('mtVsMsg').textContent = 'הקוד הוא 5 תווים'; return; }
  MT.qtok++;
  mvWait('🎯 מצטרפים...', 'מתחברים לחדר ' + code, '');
  if (!(await mvTryJoin(code))) mvMsg('החדר ' + code + ' לא נמצא, כבר מלא, או שהמשחק כבר התחיל');
}
// quick match (the list /t/shmlobby): join whoever has waited longest, or open a room and wait in the list
MT.qtok = 0;
async function mtLobbyWaits() {
  try {
    const r = await fbCall('/t/shmlobby.json?orderBy=%22%24key%22&limitToLast=30');
    if (!r.ok) return [];
    const j = (await r.json()) || {}, last = {};
    for (const k of Object.keys(j).sort()) { try { const o = JSON.parse(j[k].m); if (o && j[k].u) { o.u = j[k].u; o.t = +j[k].t || 0; last[o.u] = o; } } catch (e) { /* skip */ } }
    return Object.values(last).filter((o) => o.ty === 'wait' && o.u !== S.fb.u && /^[A-Z0-9]{5}$/.test(o.code) && Math.abs(mvNow() - o.t) < 70000).sort((a, b) => (a.s || a.t) - (b.s || b.t));
  } catch (e) { return []; }
}
async function mtQuick() {
  const tok = ++MT.qtok;
  mvWait('🎲 מחפשים יריב...', 'בודקים מי מחכה עכשיו', '');
  try { await fbTok(); } catch (e) { return mvMsg('אין חיבור לאינטרנט'); }
  const tried = new Set();
  for (const w of await mtLobbyWaits()) {
    if (tok !== MT.qtok) return;
    if (tried.has(w.code)) continue;
    tried.add(w.code);
    $('mtwText').textContent = 'מצטרפים ל' + nm16(w.n) + '...';
    if (await mvTryJoin(w.code)) return;
  }
  if (tok !== MT.qtok) return;
  const v = await mvHost(false);
  if (!v || tok !== MT.qtok) return;
  const since = mvNow();
  const postWait = () => { if (MV === v && !v.st.start && tok === MT.qtok) post('shmlobby', { ty: 'wait', code: v.code, n: mvName(), s: since }); };
  const look = async () => {   // every 5 s: someone who started waiting before me? the newer one moves
    if (MV !== v || v.st.start || tok !== MT.qtok) return;
    const older = (await mtLobbyWaits()).find((w) => ((w.s || w.t) < since || ((w.s || w.t) === since && w.u < S.fb.u)) && !tried.has(w.code));
    if (older && MV === v && !v.st.start && tok === MT.qtok) {
      tried.add(older.code);
      mvStop();
      mvWait('🎲 מחפשים יריב...', 'מצטרפים ל' + nm16(older.n) + '...', '');
      if (!(await mvTryJoin(older.code)) && tok === MT.qtok) mtQuick();
    }
  };
  let n = 0;
  v.lobbyT = setInterval(() => { if (++n % 4 === 0) postWait(); look(); }, 5000);
  postWait(); setTimeout(look, 1200);
  mvWait('🎲 מחפשים יריב...', 'ממתינים לשחקן נוסף. אפשר גם להזמין חבר עם הקוד:', v.code);
}
async function mtWaitCount() {
  if ($('mtvVs').hidden) return;
  try { await fbTok(); } catch (e) { return; }
  const n = (await mtLobbyWaits()).length;
  $('mtVsWaitN').textContent = n ? '🟢 ' + (n === 1 ? 'שחקן/ית אחד/ת מחפש/ת יריב עכשיו' : n + ' מחפשים יריב עכשיו') : 'אף אחד לא מחפש יריב כרגע';
}
setInterval(() => { if (!$('mtvVs').hidden && document.visibilityState === 'visible' && !DBOFF) mtWaitCount(); }, 20000);
function mtRenderVs() {
  const x = mtSt();
  $('mtVsName').value = S.name || '';
  $('mtVsStats').textContent = '🏆 ' + x.vs.w + ' · ✖ ' + x.vs.l + ' · 🤝 ' + x.vs.d;
  $('mtH2H').innerHTML = h2hList('mtv');
  $('mtVsMsg').textContent = '';
  mtWaitCount();
}
$('mtVsName').onchange = () => { const err = setName($('mtVsName').value); if (err) { toast(err); $('mtVsName').value = S.name || ''; } };
// a duel with a friend who is online: the invite shows up inside their game (inbox { ty: 'inv', gm: 'mtv', code })
async function mtInvite(u, n) {
  if (!S.name) return toast('קודם בוחרים שם');
  if (typeof chatClose === 'function') chatClose();
  MT.qtok++;
  mvWait('🎯 הזמנה לדו-קרב', 'יוצרים חדר...', '');
  const v = await mvHost(false);
  if (!v) return;
  const ok = await post('shin-' + u, { ty: 'inv', gm: 'mtv', n: S.name, code: v.code });
  if (MV !== v) return;
  mvWait('🎯 הזמנת את ' + nm16(n), ok ? 'ההזמנה הופיעה אצלו/ה במשחק. ממתינים לתשובה...' : 'ההזמנה לא נשלחה - אפשר לשלוח את הקוד', v.code);
  setTimeout(() => { if (MV === v && !v.st.start) $('mtwText').textContent = nm16(n) + ' לא ענה/תה. אפשר לחכות, או לשלוח את הקוד למישהו אחר.'; }, 120000);
}
$('mtInvOnBtn').onclick = () => { if (!S.name) return toast('קודם כותבים שם'); chatOpen('on'); };
$('mtQuickBtn').onclick = () => { if (!S.name) return toast('קודם כותבים שם'); mtQuick(); };
$('mtRoomBtn').onclick = () => { if (!S.name) return toast('קודם כותבים שם'); MT.qtok++; mvWait('👥 חדר מטווח', 'פותחים חדר...', ''); mvHost(true); };
$('mtJoinBtn').onclick = () => { if (!S.name) return toast('קודם כותבים שם'); mtJoinCode($('mtCode').value); };
$('mtCode').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('mtJoinBtn').click(); });

// ---------- admin: the questions (signed changes in /t/shmtadm) ----------
function mtRenderAdm() {
  const locked = !ADMQ.key, ed = MT.aq !== null;
  $('maLock').hidden = !locked; $('maMain').hidden = locked || ed; $('maEd').hidden = locked || !ed;
  const all = MT.order.map((id) => MT.qs[id]);
  $('maN').textContent = all.filter((q) => !q.off).length + ' שאלות';
  if (locked || ed) return;
  const f = norm($('maFind').value || '');
  const list = all.filter((q) => !f || norm(q.q).includes(f) || q.id.includes(f)).slice().reverse().slice(0, 100);
  $('maList').innerHTML = list.map((q) => `<div class="it" style="${q.off ? 'opacity:.55' : ''}"><span class="t">${esc(q.q)}<small>תשובה: ${esc(mtFmt(q, q.a))}${q.u ? ' ' + esc(q.u) : ''} · ${q.t === 'y' ? 'שנה' : 'כמות'}${q.adm ? ' · ✏️ ' + esc(q.by || 'מנהל') : ''}${q.off ? ' · 🗑️ נמחקה' : ''}</small></span>` +
    (q.off ? `<button class="small" data-maun="${esc(q.id)}">↩️ החזרה</button>` : `<button class="small" data-maed="${esc(q.id)}">✏️</button>`) + '</div>').join('') || '<div class="it"><span class="t">לא נמצאו שאלות</span></div>';
}
function mtAdmOpen(id) {
  MT.aq = id || '';
  const q = id && MT.qs[id];
  $('maQ').value = q ? q.q : ''; $('maA').value = q ? String(q.a) : ''; $('maU').value = q ? q.u : ''; $('maT').value = q ? q.t : 'n';
  $('maDel').hidden = !q; $('maFb').textContent = '';
  mtRenderAdm(); scrollTo(0, 0);
}
$('adMtBtn').onclick = () => { mtAdmLoad().then(() => { if (!$('mtvAdm').hidden) mtRenderAdm(); }); go('mtvAdm'); };
$('maBack').onclick = () => { if (MT.aq !== null) { MT.aq = null; mtRenderAdm(); } else go('admin'); };
$('maFind').oninput = mtRenderAdm;
$('maNew').onclick = () => mtAdmOpen('');
$('maCancel').onclick = () => { MT.aq = null; mtRenderAdm(); };
$('maUnlock').onclick = async () => {
  $('maLockFb').textContent = '...';
  const ok = await admqUnlock(S.admin || '', $('maPass').value);
  $('maPass').value = ''; $('maLockFb').textContent = ok ? '' : 'הסיסמה לא נכונה';
  mtRenderAdm();
};
$('maList').addEventListener('click', async (e) => {
  const ed = e.target.closest('[data-maed]'), un = e.target.closest('[data-maun]');
  if (ed) mtAdmOpen(ed.dataset.maed);
  if (un) { un.disabled = true; const ok = await admqSend({ op: 'undel', id: un.dataset.maun }, 'shmtadm'); toast(ok ? '↩️ השאלה חזרה למשחק' : 'לא נשמר - בדקו את האינטרנט'); mtRenderAdm(); }
});
$('maSave').onclick = async () => {
  const q = $('maQ').value.replace(/\s+/g, ' ').trim(), a = mtNum($('maA').value), u = $('maU').value.trim(), t = $('maT').value;
  if (q.length < 5) { $('maFb').textContent = 'חסרה השאלה'; return; }
  if (!Number.isFinite(a)) { $('maFb').textContent = 'התשובה צריכה להיות מספר'; return; }
  if (t === 'n' && a <= 0) { $('maFb').textContent = 'בשאלת כמות התשובה צריכה להיות גדולה מ-0 (לשנים בחרו "שנה")'; return; }
  const id = MT.aq || 'm-' + Array.from({ length: 6 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 32)]).join('');
  $('maSave').disabled = true; $('maFb').textContent = 'שומרים...';
  const ok = await admqSend({ op: 'set', id, q, a, u, t }, 'shmtadm');
  $('maSave').disabled = false;
  if (!ok) { $('maFb').textContent = 'לא נשמר - בדקו את האינטרנט'; return; }
  toast(MT.aq ? '✔ השאלה עודכנה לכולם' : '✔ השאלה נוספה למטווח'); MT.aq = null; mtRenderAdm();
};
$('maDel').onclick = async () => {
  const id = MT.aq;
  if (!id || !confirm('למחוק את השאלה "' + MT.qs[id].q + '"? (אפשר להחזיר אותה אחר כך)')) return;
  const ok = await admqSend({ op: 'del', id }, 'shmtadm');
  if (!ok) { $('maFb').textContent = 'לא נמחק - בדקו את האינטרנט'; return; }
  toast('🗑️ השאלה נמחקה'); MT.aq = null; mtRenderAdm();
};

// read the admin changes when the site opens and every 20 minutes
mtAdmLoad().then(() => { if (!$('mtv').hidden) mtRenderHome(); });
setInterval(() => { if (document.visibilityState === 'visible' && !DBOFF) mtAdmLoad(); }, 20 * 60000);
if (typeof renderHub === 'function' && $('gMtvSub')) mtHubSub();
