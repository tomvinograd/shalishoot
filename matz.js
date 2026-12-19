// ---------- 🔍 מצא את המצ: find every מצ in a short text ----------
// Loaded after admatai.js and uses index.html's shared helpers (S, save, $, esc, toast, go, show, todayNo, fbCall, post,
// flush, lbRead, MEDAL, afterGameAd, isAdmin, ADMQ, admqSend, admqUnlock, signedChanges, signedFetch, DBOFF, namesLoad,
// boardName, untilTomorrow, norm). Rules (Tom, 1 Dec 2026): a מצ = a מ or ם whose next letter is צ or ץ - inside a word
// (מצא, חמץ) or across two words (a word ending in ם + the next word starting with צ: "עם צבא"), also with punctuation
// between them ("עם, צבא"). The player taps the word (either word of a מצ across two words). The top shows how many
// there are. A find = 10 points; a tap on a word with no מצ = -3 points and -3 seconds; all found = +1 point for every
// second left. 60 seconds a text. Daily: 3 texts (easy, medium, hard), the same for everyone (day 1 = 1 Dec 2026);
// practice (endless, one text at a time), archive, boards, a first-time practice text, admin text editor.
// Topics: per-text results /t/shmzq-<id> {f, n, w, s, d}; boards /t/shmz-d<day> {s, n}, /t/shmz-all {d, s, n};
// admin changes /t/shmzadm (signed). Built-in texts: matz-q.js (tools/matz_texts.py). Duel: later (Tom 1 Dec).

const MZ_SEC = 60, MZ_HIT = 10, MZ_MISS = 3, MZ_PEN = 3;   // seconds a text, points a find, minus a wrong tap, seconds lost a wrong tap
const MZ_LV = { e: 'קל', m: 'בינוני', h: 'קשה' }, MZ_LVS = ['e', 'm', 'h'];
const MZ = { qs: {}, order: { e: [], m: [], h: [] }, adm: {}, stats: {}, tab: 'day', aq: null };
const mzDay = () => todayNo() - 2;   // Shalishoot's day 1 = 29 Nov; this game's day 1 = 1 Dec
const MZ_HEB = /[א-ת]/, mzAl = (c) => !!c && (MZ_HEB.test(c) || /[A-Za-z0-9]/.test(c));
function mzScan(s) {   // { tg: the מצ's [[i, j]], tr: the traps [[i, j]] } - the same as scan() in tools/matz_texts.py
  const nxt = (i) => { for (let j = i + 1; j < s.length; j++) if (mzAl(s[j])) return j; return -1; };
  const tg = [], tr = [];
  for (let i = 0; i < s.length; i++) if (s[i] === 'מ' || s[i] === 'ם') { const j = nxt(i); if (j > 0 && (s[j] === 'צ' || s[j] === 'ץ')) tg.push([i, j]); }
  const used = new Set(tg.flat()), isZ = (c) => c === 'צ' || c === 'ץ';
  for (let i = 0; i < s.length; i++) {
    const c = s[i], j = nxt(i);
    if (j < 0) continue;
    let k = null;
    if (c === 'ס' && j > i + 1 && isZ(s[j])) k = [i, j];   // "כוס צהובה": ס looks like ם
    else if (c === 'צ' && j === i + 1 && (s[j] === 'מ' || s[j] === 'ם')) k = [i, j];   // צמ - the wrong order
    else if (c === 'מ' && j === i + 1 && !isZ(s[j]) && isZ(s[i + 2])) k = [i, i + 2];   // מבצע: one letter between
    if (k && !k.some((x) => used.has(x))) tr.push(k);
  }
  return { tg, tr };
}
function mzHtml(s, sc) {   // the text as tappable words; the letters of a מצ / a trap get their own <i>
  const mark = {};
  sc.tr.forEach(([i, j]) => { mark[i] = mark[j] = 'x'; });
  sc.tg.forEach(([i, j], k) => { mark[i] = mark[j] = k; });
  const wOf = []; let w = -1, inW = false, h = '';
  for (let i = 0; i < s.length; i++) {
    const sp = /\s/.test(s[i]);
    if (!sp && !inW) { w++; h += `<span class="mzw" data-w="${w}">`; inW = true; }
    if (sp) { if (inW) { h += '</span>'; inW = false; } h += ' '; continue; }
    wOf[i] = w;
    const m = mark[i];
    h += m === undefined ? esc(s[i]) : m === 'x' ? `<i class="mzx">${esc(s[i])}</i>` : `<i class="mzt" data-k="${m}">${esc(s[i])}</i>`;
  }
  if (inW) h += '</span>';
  return { h, wOf, n: w + 1 };
}
function mzSt() {
  if (!S.mz || typeof S.mz !== 'object') S.mz = {};
  const x = S.mz;
  for (const k of ['days', 'arch', 'seen']) if (!x[k] || typeof x[k] !== 'object') x[k] = {};
  return x;
}
const mzEmo = (r) => (r.f >= r.n ? '✅' : r.f > 0 ? '🟨' : '⬜');

// ---------- texts: built-in (matz-q.js) + admin changes ----------
const MZ_ID = /^[a-z0-9][a-z0-9-]{1,40}$/;
function mzBuild() {
  MZ.qs = {}; MZ.order = { e: [], m: [], h: [] };
  for (const [id, l, x] of window.MZQ || []) { MZ.qs[id] = { id, l, x }; MZ.order[l].push(id); }
  const adds = [];
  for (const [id, a] of Object.entries(MZ.adm)) {
    if (a.c) {
      const old = MZ.qs[id], l = old ? old.l : MZ_LV[a.c.l] ? a.c.l : 'm';   // a built-in text keeps its level (the daily order)
      if (!old) adds.push([a.first, id, l]);
      MZ.qs[id] = { id, l, x: String(a.c.x).slice(0, 700), adm: 1, by: a.c.by || '' };
    }
    if (MZ.qs[id]) MZ.qs[id].off = !!a.del;
  }
  adds.sort((p, q) => p[0] - q[0]).forEach(([, id, l]) => MZ.order[l].push(id));
}
async function mzAdmLoad() {
  const st = {};
  for (const c of await signedChanges(await signedFetch('shmzadm', 'shalishoot-mzadm'))) {
    if (!MZ_ID.test(String(c.id))) continue;
    const x = st[c.id] || (st[c.id] = { c: null, del: false, first: c.at || 0 });
    if (c.op === 'set' && typeof c.x === 'string') { x.c = c; x.del = false; }
    else if (c.op === 'del') x.del = true;
    else if (c.op === 'undel') x.del = false;
  }
  MZ.adm = st;
  mzBuild();
}
mzBuild();
function mzDailyIds(d) {   // day d: one easy, one medium, one hard - the (d-1)th of each list (a deleted one: the next)
  return MZ_LVS.map((l) => {
    const L = MZ.order[l], n = L.length;
    for (let k = d - 1, t = 0; n && t < n; k++, t++) { const id = L[((k % n) + n) % n]; if (!MZ.qs[id].off) return id; }
    return null;
  }).filter(Boolean);
}
function mzFresh() {   // practice: not today's or the next two days', never seen first, then seen longest ago
  const keep = new Set([0, 1, 2].flatMap((k) => mzDailyIds(mzDay() + k))), seen = mzSt().seen;
  const all = Object.keys(MZ.qs).filter((id) => !MZ.qs[id].off);
  let pool = all.filter((id) => !keep.has(id));
  if (!pool.length) pool = all;
  const fresh = pool.filter((id) => !seen[id]);
  if (fresh.length) return fresh[Math.floor(Math.random() * fresh.length)];
  const old = pool.slice().sort((a, b) => seen[a] - seen[b]);
  return old[Math.floor(Math.random() * Math.max(1, Math.ceil(old.length / 3)))];
}

// ---------- screens ----------
document.head.insertAdjacentHTML('beforeend', `<style>
#mzvPlay:not([hidden]) { display: flex; flex-direction: column; height: 100vh; height: 100dvh; box-sizing: border-box; padding-bottom: calc(10px + env(safe-area-inset-bottom)); }
#mzvPlay .top { flex: none; }
.mztbar { flex: none; height: 7px; background: rgba(255,255,255,.08); border-radius: 4px; overflow: hidden; margin: 0 0 6px; }
.mztbar i { display: block; height: 100%; background: linear-gradient(90deg, #c0392b, var(--gold)); transition: width .2s linear; }
.mztime { font-variant-numeric: tabular-nums; font-weight: 800; }
.mztime.low { color: #ff8a7a; border-color: #c0392b; }
.mzhint { flex: none; text-align: center; color: var(--dim); font-size: 13px; margin: 0 0 6px; line-height: 1.4; }
.mzhint.tut { color: var(--text); background: rgba(232,195,90,.14); border: 2px dashed var(--gold); border-radius: 12px; padding: 6px 10px; font-size: 14px; }
.mztext { flex: 1 1 auto; min-height: 0; overflow: hidden; background: var(--card); border: 2px solid var(--line); border-radius: 14px; padding: 10px 12px; line-height: 1.85; font-weight: 600; text-align: right;
  -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
.mztext i, .mzprev i { font-style: normal; }   /* the marked letters must look like all the others until the end */
.mzw { cursor: pointer; border-radius: 6px; padding: 2px 1px; }
.mzw:active { background: rgba(232,195,90,.2); }
.mzt.on { background: var(--good); color: #13200b; border-radius: 4px; }
.mzt.miss { background: var(--bad); color: #fff; border-radius: 4px; }
.mztext.end .mzx { color: #ffc27a; box-shadow: inset 0 -3px 0 #e8963a; }
.mzw.wr { text-decoration: underline wavy rgba(224,112,90,.9); text-underline-offset: 5px; }
@keyframes mzbad { from { background: rgba(224,112,90,.8); } to { background: transparent; } }
.mzw.bad { animation: mzbad .7s ease-out; }
@keyframes mzshake { 0%, 100% { transform: none; } 25% { transform: translateX(-3px); } 75% { transform: translateX(3px); } }
.mztext.shake { animation: mzshake .25s; }
.mzfly { position: fixed; z-index: 60; font-weight: 900; font-size: 22px; pointer-events: none; transform: translate(-50%, -100%); animation: mzfly .85s ease-out forwards; text-shadow: 0 2px 4px #000; }
.mzfly.g { color: var(--good); } .mzfly.r { color: #ff8a7a; } .mzfly.d { color: var(--dim); font-size: 16px; }
@keyframes mzfly { from { opacity: 1; margin-top: 0; } to { opacity: 0; margin-top: -40px; } }
#mzRes { flex: none; padding-top: 6px; }
#mzRes button { margin: 4px 0; }
#mzRes .row3 button { margin: 4px 0; }
.mzbig { font-size: 30px; font-weight: 900; text-align: center; line-height: 1.2; }
.mzbig.g { color: var(--good); } .mzbig.y { color: var(--gold); } .mzbig.z { color: var(--bad); }
.mzline { text-align: center; margin: 2px 0; font-size: 15px; }
.mzleg { text-align: center; font-size: 12px; color: var(--dim); margin: 2px 0; }
.mzleg i { font-style: normal; padding: 0 4px; border-radius: 4px; }
.mzgrid { font-size: 26px; letter-spacing: 4px; text-align: center; margin: 8px 0; }
.mzbig2 { font-size: 44px; font-weight: 900; text-align: center; color: var(--gold); }
.mzprev { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 8px 10px; line-height: 1.8; font-size: 17px; margin: 6px 0; }
.mzprev .mzt { background: var(--good); color: #13200b; border-radius: 4px; }
.mzprev .mzx { color: #ffc27a; box-shadow: inset 0 -3px 0 #e8963a; }
#zaX { width: 100%; box-sizing: border-box; min-height: 130px; font: inherit; font-size: 16px; line-height: 1.6; }
</style>`);
const MZ_TOP = (back, pill) => `<div class="top"><button class="small" data-go="${back}">→ ${back === 'hub' ? 'כל המשחקים' : 'למצא את המצ'}</button>${pill || ''}</div>`;
document.body.insertAdjacentHTML('beforeend', `
<section id="mzv" class="screen" hidden>
  ${MZ_TOP('hub', '<span class="pill" id="mzStreak"></span>')}
  <h1 class="homeh1" style="font-size:36px;white-space:nowrap">🔍 מצא את המצ</h1>
  <div class="tabs2" id="mzTabs" style="margin:4px 0 8px"><button id="mzTab-t">📝 טקסטים</button><button id="mzTab-p">🖼️ תמונות</button></div>
  <p class="tag hometag" id="mzTag">מוצאים בטקסט כל <b>מ</b> שאחריה <b>צ</b> - גם <b>ם</b> בסוף מילה ו-<b>צ</b> בתחילת הבאה. מהר, ובלי ליפול במלכודות!</p>
  <div class="card daily" id="mzDailyCard"></div>
  <div class="row3"><button id="mzVsBtn">⚔️ דו-קרב</button><button id="mzBoardBtn">🏆 טבלה</button><button id="mzArchBtn">📚 ארכיון</button></div>
  <div class="note" id="mzFreeN" style="text-align:center"></div>
  <details class="card fmt" style="text-align:right"><summary style="text-align:center;cursor:pointer;font-weight:800">🎖️ איך משחקים ואיך מחושבות הנקודות?</summary>
    <p>כל יום 3 טקסטים: קל, בינוני וקשה - אותם טקסטים לכולם. דקה לכל טקסט.</p>
    <p>לוחצים על כל מילה שיש בה <b>מצ</b>: מ ואחריה צ או ץ (מצא, באמצע, חמץ), או מילה שנגמרת ב-<b>ם</b> כשהמילה שאחריה מתחילה ב-<b>צ</b> (עם צבא - גם כשיש ביניהן פסיק או נקודה). מצ שעובר בין שתי מילים - לוחצים על אחת מהן.</p>
    <p>למעלה רואים כמה מצ יש בטקסט וכמה כבר מצאתם.</p>
    <p>כל מצ = 10 נקודות. לחיצה על מילה בלי מצ = 3- נקודות ו-3 שניות פחות. מצאתם את כולם? כל שנייה שנשארה = נקודת בונוס.</p>
    <p>🟧 <b>מלכודות:</b> ס שנראית כמו ם (כוס צהובה), צמ הפוך (צמח), מ ו-צ עם אות ביניהן (מבצע). הן לא נחשבות.</p>
    <p>🖼️ <b>מצא את מצי:</b> בכל יום 3 תמונות עמוסות (קל, בינוני וקשה) - מוצאים את מצי, המ״צ עם הכומתה הכחולה, המשקפיים העגולים והחגורה הלבנה, ולוחצים עליו. נמצא = 50 נקודות + נקודה לכל שנייה שנשארה. לחיצה לא נכונה = 5 שניות פחות. זהירות מחיילים דומים עם כומתה בצבע אחר!</p>
    <p>⚔️ <b>דו-קרב:</b> 4 סיבובים - טקסט, תמונה, טקסט קשה ותמונה קשה. כולם משחקים באותו זמן, ומי שצובר הכי הרבה נקודות מנצח. אחד על אחד או חדר עם חברים (עד 20).</p>
    <button id="mzTutBtn">🎓 טקסט אימון (בלי נקודות)</button>
  </details>
</section>
<section id="mzvPlay" class="screen" hidden>
  <div class="top"><span class="pill" id="mzNo"></span><span class="pill mztime" id="mzTime">⏱ 60</span><span class="pill">🔍 <b id="mzFound">0/0</b></span><button class="small xexit" id="mzExit" title="חזרה">→ חזרה</button></div>
  <div class="mztbar"><i id="mzBar"></i></div>
  <div class="mzhint" id="mzHint"></div>
  <div class="mztext" id="mzText"></div>
  <div id="mzRes" hidden>
    <div class="mzbig" id="mzPts"></div>
    <p class="mzline" id="mzLine"></p>
    <p class="mzleg" id="mzLeg"><i style="background:var(--good);color:#13200b">מצאתם</i> <i style="background:var(--bad);color:#fff">פספסתם</i> <i style="color:#ffc27a;box-shadow:inset 0 -3px 0 #e8963a">מלכודת</i></p>
    <p class="note" id="mzStats"></p>
    <button class="big" id="mzNext"></button>
    <button id="mzAlt" hidden></button>
  </div>
</section>
<section id="mzvEnd" class="screen" hidden>
  ${MZ_TOP('mzv')}
  <h2 id="mzEMode"></h2>
  <div class="mzbig2" id="mzETotal"></div>
  <div class="mzgrid" id="mzEGrid"></div>
  <p style="text-align:center" id="mzENote"></p>
  <button class="big" id="mzEShare">📤 שיתוף התוצאה</button>
  <div class="row3"><button id="mzEAgain"></button><button id="mzERep" hidden>🔁 לשחק שוב</button><button id="mzEBoard">🏆 לטבלה</button></div>
  <div class="list" id="mzEList"></div>
</section>
<section id="mzvBoard" class="screen" hidden>
  ${MZ_TOP('mzv', '<span class="pill" id="mzbMe"></span>')}
  <h2>🏆 טבלת מצא את המצ</h2>
  <div class="tabs2"><button id="mzbTab-day" class="on">היום</button><button id="mzbTab-all">כל הזמנים</button><button id="mzbTab-pic">🖼️ מצי</button><button id="mzbTab-vs">⚔️ דו-קרב</button></div>
  <p class="note" id="mzbNote"></p>
  <div class="list" id="mzbList"></div>
</section>
<section id="mzvArch" class="screen" hidden>
  ${MZ_TOP('mzv')}
  <h2 id="mzArchT">📚 ארכיון מצא את המצ</h2>
  <p class="note">משחקים ימים קודמים - לא נכנס לטבלה</p>
  <div class="list" id="mzArchList"></div>
</section>
<section id="mzvAdm" class="screen" hidden>
  <div class="top"><button class="small" id="zaBack">→ לניהול</button><span class="pill" id="zaN"></span></div>
  <h2>🔍 טקסטים של מצא את המצ</h2>
  <div id="zaLock" hidden><p class="sub">כדי לערוך צריך להקליד שוב את הסיסמה שלך (פעם אחת בטלפון הזה)</p><input class="ans" id="zaPass" type="password" dir="ltr" placeholder="סיסמה"><p class="fb" id="zaLockFb"></p><button class="big" id="zaUnlock">פתיחה</button></div>
  <div id="zaMain"><button class="big" id="zaNew">➕ טקסט חדש</button><input class="ans" id="zaFind" dir="auto" placeholder="🔎 חיפוש טקסט..." style="margin-top:10px"><div class="list" id="zaList"></div></div>
  <div id="zaEd" hidden>
    <p class="sub" style="text-align:right;margin-bottom:4px"><b>הטקסט</b> (עד 700 תווים - קצר יותר נוח יותר בטלפון; קל בערך 20 מילים, קשה עד 50). המשחק סופר את המצ לבד.</p>
    <textarea class="ans" id="zaX" dir="rtl" maxlength="700"></textarea>
    <p class="sub" style="text-align:right;margin-bottom:4px"><b>רמה</b></p>
    <select class="ans" id="zaL"><option value="e">קל</option><option value="m">בינוני</option><option value="h">קשה</option></select>
    <p class="note" id="zaCnt" style="text-align:right"></p>
    <div class="mzprev" id="zaPrev"></div>
    <p class="fb" id="zaFb"></p>
    <button class="big" id="zaSave">💾 שמירה - עולה לכולם מיד</button>
    <button id="zaDel" hidden>🗑️ מחיקת הטקסט</button>
    <button id="zaCancel">ביטול</button>
  </div>
</section>`);
document.querySelectorAll('#mzv [data-go], #mzvEnd [data-go], #mzvBoard [data-go], #mzvArch [data-go]').forEach((b) => { b.onclick = () => go(b.dataset.go); });

// ---------- the games page, the game's home ----------
function mzStreak() { const D = mzSt().days; let d = mzDay(), n = 0; if (!D[d]) d--; while (D[d]) { n++; d--; } return n; }
function mzHubSub() {
  const done = mzSt().days[mzDay()];
  $('gMzSub').textContent = '📝 טקסטים + 🖼️ תמונות: מוצאים את המ״צ' +   // v116 (Tom): say there are texts AND pictures
     (done ? ' · היום: ' + done.score + ' נק׳ ✔' : ' · האתגר היומי מחכה');
}
function mzRenderHome() {
  const x = mzSt(), d = mzDay(), done = x.days[d], st = mzStreak(), cur = x.cur;
  $('mzStreak').textContent = st > 0 ? '🔥 רצף ' + st : '🔍';
  $('mzDailyCard').innerHTML = done
    ? `<div class="num">האתגר היומי #${d} ✔</div><div class="score">${done.score} נק׳</div><div class="mzgrid">${done.res.map(mzEmo).join('')}</div><div class="row3"><button id="mzDShare">📤 שיתוף</button><button id="mzFreeBtn">♾️ אימון טקסטים</button></div><div class="sub">אתגר חדש בעוד ${untilTomorrow()} שעות</div>`
    : `<div class="num">האתגר היומי #${d}</div><div class="sub">3 טקסטים - קל, בינוני וקשה - אותם לכולם היום</div><button class="big" id="mzDGo">${cur && cur.kind === 'day' && cur.day === d && cur.i > 0 ? '▶ המשך' : '▶ לאתגר היומי'}</button><button id="mzFreeBtn" style="margin-top:0">♾️ אימון טקסטים</button>`;
  if (done) $('mzDShare').onclick = () => mzShare(done, 'day', d); else $('mzDGo').onclick = () => mzStart('day', d);
  $('mzFreeBtn').onclick = () => mzStart('pr');
  $('mzFreeN').textContent = x.prN ? 'שיחקתם באימון ' + x.prN + ' טקסטים' : '';
  if (typeof mzpCardRender === 'function') mzpCardRender();   // the picture mode's card (matzi.js)
  const tab = x.tab === 'p' && $('mzpCard') ? 'p' : 't';   // v74 (Tom): tabs - the text game or the picture game
  ['t', 'p'].forEach((k) => $('mzTab-' + k).classList.toggle('on', k === tab));
  $('mzDailyCard').hidden = $('mzFreeN').hidden = tab !== 't'; if ($('mzpCard')) $('mzpCard').hidden = tab !== 'p';
  $('mzTag').innerHTML = tab === 't' ? 'מוצאים בטקסט כל <b>מ</b> שאחריה <b>צ</b> - גם <b>ם</b> בסוף מילה ו-<b>צ</b> בתחילת הבאה. מהר, ובלי ליפול במלכודות!' : 'מוצאים בתמונה עמוסה את <b>מצי</b> - המ״צ עם <b>הכומתה הכחולה</b>, המשקפיים העגולים והחגורה הלבנה. זהירות מחיילים דומים!';
}
['t', 'p'].forEach((k) => { $('mzTab-' + k).onclick = () => { mzSt().tab = k; save(); mzRenderHome(); }; });
$('mzBoardBtn').onclick = () => { MZ.tab = mzSt().tab === 'p' ? 'pic' : 'day'; go('mzvBoard'); };
$('mzArchBtn').onclick = () => { MZ.arch = mzSt().tab === 'p' ? 'p' : 't'; go('mzvArch'); };
function mzRender(id) {   // go() calls this before showing a screen of this game
  if (id === 'mzv') mzRenderHome();
  if (id === 'mzvBoard') mzRenderBoard();
  if (id === 'mzvArch') mzRenderArch();
  if (id === 'mzvAdm') { MZ.aq = null; mzRenderAdm(); }
  if (id === 'mzvVs' && typeof zvRenderVs === 'function') zvRenderVs();
}

// ---------- one text on the screen ----------
// MZA = { q, sc, tw: the מצ's of each word, o: options {no, hint, tut, live, onLive, onEnd}, found, wrong, wrongW, left (ms), done }
let MZA = null;
function mzStopClock() { if (MZA && MZA.t) { clearInterval(MZA.t); MZA.t = 0; } }
function mzPlay(q, o) {
  mzStopClock();
  const sc = mzScan(q.x), R = mzHtml(q.x, sc), tw = Array.from({ length: R.n }, () => []), L = o.live || {};
  sc.tg.forEach(([i, j], k) => { const a = R.wOf[i], b = R.wOf[j]; tw[a].push(k); if (b !== a) tw[b].push(k); });
  const a = MZA = { q, sc, tw, o, found: new Set((L.f || []).filter((k) => k < sc.tg.length)), wrong: +L.w || 0, wrongW: new Set(L.ww || []), left: o.until ? o.until - Date.now() : L.left > 0 ? +L.left : MZ_SEC * 1000, pen: 0, done: false, last: performance.now(), bad: {}, saved: 0 };
  $('mzText').className = 'mztext'; $('mzText').innerHTML = R.h; $('mzText').style.fontSize = '';
  a.found.forEach((k) => mzMark(k, 'on'));
  a.wrongW.forEach((w) => { const el = $('mzText').querySelector(`[data-w="${w}"]`); if (el) el.classList.add('wr'); });
  $('mzNo').textContent = o.no;
  $('mzHint').className = 'mzhint' + (o.tut ? ' tut' : '');
  $('mzHint').innerHTML = o.hint || '👆 לוחצים על כל מילה שיש בה <b>מצ</b> · גם <b>ם</b> בסוף מילה + <b>צ</b> בתחילת הבאה';
  $('mzRes').hidden = true; $('mzHint').hidden = false; $('mzExit').hidden = false;
  mzCount(); mzClock();
  show('mzvPlay'); mzFit();
  if (!o.tut) a.t = setInterval(mzTick, 200);
  if (!sc.tg.length) mzFinish();
}
function mzMark(k, cls) { $('mzText').querySelectorAll(`.mzt[data-k="${k}"]`).forEach((el) => el.classList.add(cls)); }
function mzCount() { const a = MZA; $('mzFound').textContent = a.found.size + '/' + a.sc.tg.length; }
function mzClock() {
  const a = MZA;
  if (a.o.tut) { $('mzTime').textContent = '⏱ ∞'; $('mzTime').classList.remove('low'); $('mzBar').style.width = '100%'; return; }
  const sec = Math.max(0, Math.ceil(a.left / 1000));
  $('mzTime').textContent = '⏱ ' + sec; $('mzTime').classList.toggle('low', sec <= 10);
  $('mzBar').style.width = Math.max(0, 100 * a.left / (MZ_SEC * 1000)) + '%';
}
function mzFit() {   // the biggest letters that fit the text box (no scrolling)
  const b = $('mzText');
  if (!b || $('mzvPlay').hidden) return;
  let f = 26;
  b.style.fontSize = f + 'px';
  while (f > 12 && b.scrollHeight > b.clientHeight + 1) { f--; b.style.fontSize = f + 'px'; }
}
addEventListener('resize', () => { if (!$('mzvPlay').hidden) mzFit(); });
function mzLive() { const a = MZA; if (a && !a.done && a.o.onLive) a.o.onLive({ f: [...a.found], w: a.wrong, ww: [...a.wrongW], left: Math.round(a.left) }); }
function mzTick() {
  const a = MZA;
  if (!a || a.done) return;
  if ($('mzvPlay').hidden) { mzStopClock(); return; }   // left the screen another way: the saved state continues later
  const now = performance.now();
  if (a.o.until) a.left = a.o.until - Date.now() - a.pen;   // a duel: everyone's clock is the server's
  else if (document.visibilityState === 'visible') a.left -= now - a.last;
  a.last = now;
  mzClock();
  if (now - a.saved > 1000) { a.saved = now; mzLive(); }
  if (a.left <= 0) mzFinish();
}
function mzFly(el, text, c) {
  const r = el.getBoundingClientRect(), f = document.createElement('div');
  f.className = 'mzfly ' + c; f.textContent = text;
  f.style.left = (r.left + r.width / 2) + 'px'; f.style.top = r.top + 'px';
  document.body.append(f); setTimeout(() => f.remove(), 900);
}
const mzVib = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* no vibration */ } };
function mzNearWord(x, y) {   // v83: a tap between words / lines = the nearest word, up to 28 px away
  let best = null, bd = 28;
  for (const w of $('mzText').querySelectorAll('.mzw')) {
    for (const r of w.getClientRects()) {
      const dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), d = Math.hypot(dx, dy);
      if (d < bd) { bd = d; best = w; }
    }
  }
  return best;
}
$('mzText').addEventListener('click', (e) => {
  const a = MZA, el = (e.target.closest && e.target.closest('.mzw')) || mzNearWord(e.clientX, e.clientY);
  if (!a || a.done || !el) return;
  const w = +el.dataset.w, all = a.tw[w] || [], open = all.filter((k) => !a.found.has(k));
  if (open.length) {
    a.found.add(open[0]); mzMark(open[0], 'on');
    mzFly(el, a.o.tut ? '✔' : '+' + MZ_HIT, 'g'); mzVib(20);
    mzCount(); mzLive();
    if (a.found.size >= a.sc.tg.length) mzFinish();
  } else if (all.length) mzFly(el, 'כבר נמצא', 'd');
  else {
    const now = Date.now();
    if (now - (a.bad[w] || 0) < 700) return;   // a double tap = one mistake
    a.bad[w] = now; a.wrong++; a.wrongW.add(w);
    if (!a.o.tut) { a.left -= MZ_PEN * 1000; a.pen += MZ_PEN * 1000; }
    el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad', 'wr');
    $('mzText').classList.remove('shake'); void $('mzText').offsetWidth; $('mzText').classList.add('shake');
    mzFly(el, a.o.tut ? '✗' : '−' + MZ_MISS, 'r'); mzVib([40, 30, 40]);
    mzClock(); mzLive();
    if (a.left <= 0) mzFinish();
  }
});
function mzFinish() {   // time is up, all found, or ✕: the result, the missed ones in red, the traps in orange
  const a = MZA;
  if (!a || a.done) return;
  a.done = true; mzStopClock();
  const n = a.sc.tg.length, f = a.found.size, left = Math.max(0, a.left);
  const b = f >= n && !a.o.tut ? Math.ceil(left / 1000) : 0;
  const p = a.o.tut ? 0 : Math.max(0, f * MZ_HIT - a.wrong * MZ_MISS + b);
  a.sc.tg.forEach((_, k) => { if (!a.found.has(k)) mzMark(k, 'miss'); });
  $('mzText').classList.add('end');
  mzClock();
  a.o.onEnd({ id: a.q.id, l: a.q.l, f, n, w: a.wrong, b, p });
}
function mzPanel(r, o) {   // under the text: the points, the line, the others, the next button
  if ($('mzvPlay').hidden || !MZA || MZA.quit || MZA.q.id !== r.id) return;   // not over another text that started since
  $('mzPts').className = 'mzbig ' + (r.f >= r.n ? 'g' : r.f ? 'y' : 'z');
  $('mzPts').textContent = o.tut ? (r.f >= r.n ? '🎉 מצאתם את כולם!' : 'מצאתם ' + r.f + ' מתוך ' + r.n) : (r.f >= r.n ? '✅ כולם! +' + r.p : '+' + r.p + ' נק׳');
  $('mzLine').innerHTML = o.line || (`מצאתם ${r.f}/${r.n}` + (r.w ? ` · ${r.w === 1 ? 'טעות אחת' : r.w + ' טעויות'} (−${r.w * MZ_MISS})` : ' · בלי טעויות') + (r.b ? ` · בונוס זמן +${r.b}` : '') + (o.total != null ? ` · סה״כ ${o.total}` : ''));
  $('mzStats').textContent = o.stats ? 'בודקים איך הלך לשאר השחקנים...' : '';
  $('mzNext').textContent = o.next; $('mzNext').onclick = o.onNext;
  $('mzAlt').hidden = !o.alt; if (o.alt) { $('mzAlt').textContent = o.alt; $('mzAlt').onclick = o.onAlt; }
  $('mzRes').hidden = false; $('mzHint').hidden = true;
  mzFit();
  if (o.stats) mzStatsOf(r).then((t) => { if (MZA && MZA.q.id === r.id && !$('mzRes').hidden) { $('mzStats').textContent = t; mzFit(); } });
}
function mzStatPost(r, d) { S.pend.push({ tp: 'shmzq-' + r.id, m: { f: r.f, n: r.n, w: r.w, s: r.p, d: d || 0 } }); save(); flush(); }
async function mzStatsOf(r) {   // the other players on this text (cached for 2 minutes)
  let c = MZ.stats[r.id];
  if (!c || Date.now() - c.at > 120000) {
    const msgs = await lbRead('shmzq-' + r.id), seen = new Set(), list = [];
    for (const o of msgs || []) {
      if (o.u === S.fb.u || seen.has(o.u) || !(+o.n > 0)) continue;
      seen.add(o.u); list.push({ f: Math.min(+o.f || 0, +o.n), n: +o.n, s: +o.s || 0 });
    }
    c = MZ.stats[r.id] = { at: Date.now(), list };
  }
  const L = c.list;
  if (!L.length) return 'אתם הראשונים לשחק בטקסט הזה 🥇';
  const avg = Math.round(100 * L.reduce((s, x) => s + x.f / x.n, 0) / L.length), beat = L.filter((x) => x.s < r.p).length;
  return `מתוך ${L.length === 1 ? 'שחקן אחד' : L.length + ' שחקנים'}: בממוצע מצאו ${avg}% · עקפתם ${Math.round(100 * beat / L.length)}%`;
}
// ✕: practice / the practice text - leave at once; daily/archive in the middle of a text - it ends with what was found
// so far, continue later from the next text
function mzExit() {
  const a = MZA, g = MZG;
  if (a && a.o.duel) { if (!confirm('לצאת מהדו-קרב? השאר ימשיכו בלעדיך.')) return; a.quit = true; a.done = true; mzStopClock(); if (typeof zvStop === 'function') zvStop(); return go('mzvVs'); }
  if (a && !a.done && a.o.tut) { const x = mzSt(); if (!x.tut) { x.tut = 1; save(); } a.done = true; return go('mzv'); }
  if (a && !a.done && g && a.o.daily) {
    if (!confirm('לצאת? הטקסט הזה ייגמר עם מה שמצאתם עד עכשיו. אפשר להמשיך אחר כך מהטקסט הבא.')) return;
    a.quit = true; mzFinish();
    if (g.i >= g.ids.length) return mzEnd();
    return go('mzv');
  }
  if (a && a.done && g && a.o.daily && g.i >= g.ids.length && mzSt().cur === g) return mzEnd();   // the last text was done: the result
  if (a && !a.done) { a.quit = true; a.done = true; mzStopClock(); }
  go('mzv');
}
$('mzExit').onclick = mzExit;

// ---------- the practice text (first time), daily / archive / practice ----------
const MZ_TUT = 'הם צעדו באמצע השביל, ומצאו כוס צהובה ליד צמח קטן.';
function mzTutorial(then) {
  mzPlay({ id: 'tut', l: 'e', x: MZ_TUT }, {
    tut: 1, no: '🎓 אימון - בלי נקודות',
    hint: '🎓 יש כאן <b>3</b> מצ - לחצו על המילים שבהן הם נמצאים.<br>שימו לב: גם <b>ם</b> בסוף מילה + <b>צ</b> בתחילת המילה הבאה נחשב!',
    onEnd: (r) => { const x = mzSt(); if (!x.tut) { x.tut = 1; save(); } setTimeout(() => mzPanel(r, {
      tut: 1, next: '▶ הבנתי - למשחק!',
      line: '🟧 <b>מלכודות:</b> <b>כוס צהובה</b> - ס ולא ם · <b>צמח</b> - צמ הפוך.<br>לחיצה על מילה בלי מצ = 3- נקודות ו-3 שניות.',
      onNext: then,
    }), 500); },
  });
}
$('mzTutBtn').onclick = () => mzTutorial(() => go('mzv'));
let MZG = null;   // { kind: day|arch, day, ids, i, res: [{id, l, f, n, w, b, p}], live: the text in the middle {id, f, w, ww, left} }
function mzStart(kind, day) {
  const x = mzSt();
  if (!x.tut && !(kind === 'day' && x.days[day])) return mzTutorial(() => mzStart(kind, day));
  if (kind === 'pr') return mzPractice();
  if (kind === 'day' && x.days[day]) return go('mzv');
  if (x.cur && x.cur.kind === kind && x.cur.day === day && x.cur.i >= x.cur.ids.length) { MZG = x.cur; return mzEnd(); }   // all done, the result never shown
  if (x.cur && x.cur.kind === kind && x.cur.day === day && x.cur.i < x.cur.ids.length && x.cur.ids.every((id) => MZ.qs[id])) MZG = x.cur;
  else MZG = x.cur = { kind, day, ids: mzDailyIds(day), i: 0, res: [], live: null };
  save();
  mzNextT();
}
function mzNextT() {
  const g = MZG;
  if (g.i >= g.ids.length) return mzEnd();
  const q = MZ.qs[g.ids[g.i]];
  if (!q) { g.i++; return mzNextT(); }
  mzPlay(q, {
    daily: 1, no: (g.kind === 'day' ? '#' + g.day : g.kind === 'rep' ? '🔁 שוב #' + g.day : 'ארכיון #' + g.day) + ' · ' + MZ_LV[q.l] + ' ' + (g.i + 1) + '/' + g.ids.length,
    live: g.live && g.live.id === q.id ? g.live : null,
    onLive: (st) => { g.live = Object.assign({ id: q.id }, st); save(); },
    onEnd: (r) => {
      g.res.push(r); g.i++; g.live = null; mzSt().seen[q.id] = Date.now(); save();
      if (g.kind === 'day') mzStatPost(r, g.day);
      const total = g.res.reduce((s, x) => s + x.p, 0);
      setTimeout(() => mzPanel(r, { total, stats: g.kind === 'day', next: g.i < g.ids.length ? '▶ לטקסט הבא (' + MZ_LV[(MZ.qs[g.ids[g.i]] || {}).l] + ')' : '🏁 לתוצאה', onNext: () => mzNextT(), alt: g.i < g.ids.length ? '→ חזרה לדף המשחק' : '', onAlt: () => go('mzv') }), 500);
    },
  });
}
function mzPractice() {
  const id = mzFresh(), q = MZ.qs[id];
  if (!q) return go('mzv');
  MZG = null;
  mzPlay(q, {
    no: '♾️ אימון · ' + MZ_LV[q.l],
    onEnd: (r) => {
      const x = mzSt(); x.seen[id] = Date.now(); x.prN = (+x.prN || 0) + 1; save();
      if (!MZA.quit) mzStatPost(r, 0);
      setTimeout(() => mzPanel(r, { stats: 1, next: '▶ עוד טקסט', onNext: mzPractice, alt: '🏠 סיום', onAlt: () => go('mzv') }), 500);
      if (typeof afterGameAd === 'function') afterGameAd();
    },
  });
}
function mzEnd() {
  const g = MZG, x = mzSt(), score = g.res.reduce((s, r) => s + r.p, 0), done = { score, res: g.res.slice(), at: Date.now() };
  x.cur = null;
  if (g.kind === 'day' && !x.days[g.day]) {
    x.days[g.day] = done;
    const n = S.name || '';
    S.pend.push({ tp: 'shmz-d' + g.day, m: { s: score, n } }, { tp: 'shmz-all', m: { d: g.day, s: score, n } });
    flush();
  }
  if (g.kind === 'arch') x.arch[g.day] = done;
  save();
  mzShowEnd(done, g.kind, g.day);
  if (typeof afterGameAd === 'function') afterGameAd();
}
function mzShowEnd(done, kind, day) {
  $('mzEMode').textContent = kind === 'day' ? 'האתגר היומי #' + day : kind === 'rep' ? '🔁 שוב: יום #' + day : 'ארכיון: יום #' + day;
  $('mzETotal').textContent = done.score + ' נק׳';
  $('mzEGrid').textContent = done.res.map(mzEmo).join('');
  const all = done.res.filter((r) => r.f >= r.n).length, f = done.res.reduce((s, r) => s + r.f, 0), n = done.res.reduce((s, r) => s + r.n, 0);
  $('mzENote').textContent = `מצאתם ${f} מתוך ${n} מצ` + (all ? ' · ' + all + ' טקסטים מושלמים ✅' : '') + (kind === 'day' && mzStreak() > 1 ? ' · 🔥 רצף ' + mzStreak() + ' ימים' : '');
  $('mzEList').innerHTML = done.res.map((r) => { const q = MZ.qs[r.id]; return `<div class="it"><span class="t">${MZ_LV[r.l] || ''}: ${esc(q ? q.x.slice(0, 48) + '...' : '?')}<small>מצאתם ${r.f}/${r.n}${r.w ? ' · ' + (r.w === 1 ? 'טעות אחת' : r.w + ' טעויות') : ''}${r.b ? ' · בונוס ' + r.b : ''}</small></span><span class="p">${mzEmo(r)} +${r.p}</span></div>`; }).join('');
  $('mzEShare').hidden = false; $('mzEShare').onclick = () => mzShare(done, kind === 'rep' ? 'arch' : kind, day);
  $('mzEAgain').textContent = kind === 'arch' || kind === 'rep' ? '📚 לארכיון' : '♾️ לאימון';
  $('mzEAgain').onclick = () => (kind === 'arch' || kind === 'rep' ? (MZ.arch = 't', go('mzvArch')) : mzStart('pr'));
  $('mzERep').hidden = !(day < mzDay());   // v118 (Tom): replay an archive day - the same questions, nothing saved, the first result stays
  $('mzERep').onclick = () => mzStart('rep', day);
  $('mzEBoard').onclick = () => { MZ.tab = kind === 'day' ? 'day' : 'all'; go('mzvBoard'); };
  show('mzvEnd');
}
async function mzShare(done, kind, day) {
  const text = `🔍 מצא את המצ ${kind === 'day' ? '#' + day : 'ארכיון #' + day}\n${done.res.map(mzEmo).join('')} ${done.score} נק׳\n${location.origin + location.pathname}#mzv`;
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('התוצאה הועתקה'); } catch (e) { prompt('העתיקו:', text); }
}

// ---------- boards and the archive ----------
const MZ_MAX = 600;   // more than any day can give (a sanity check on the boards)
async function mzRenderBoard() {
  ['day', 'all', 'pic', 'vs'].forEach((t) => $('mzbTab-' + t).classList.toggle('on', MZ.tab === t));
  $('mzbList').innerHTML = '<div class="lbrow"><span class="t">טוענים...</span></div>';
  const tab = MZ.tab, d = mzDay();
  await namesLoad();
  const msgs = await lbRead(tab === 'day' ? 'shmz-d' + d : tab === 'pic' ? 'shmzp-d' + d : tab === 'vs' ? 'shmz-vs' : 'shmz-all');
  if (tab !== MZ.tab) return;
  if (!msgs) { $('mzbList').innerHTML = '<div class="lbrow"><span class="t">אין חיבור לאינטרנט</span></div>'; return; }
  const P = new Map(), nm = (o) => String(o.n || '').slice(0, 16);
  if (tab === 'day' || tab === 'pic') {
    for (const o of msgs) if (!P.has(o.u) && +o.s >= 0 && +o.s <= MZ_MAX) P.set(o.u, { n: nm(o), v: +o.s });
    $('mzbNote').textContent = (tab === 'pic' ? '🖼️ מצא את מצי #' : 'הטקסטים של היום #') + d + ' - הניקוד של המשחק הראשון של כל שחקן';
  } else if (tab === 'vs') {   // duel wins
    for (const o of msgs) {
      const x = P.get(o.u) || { v: 0, games: 0 };
      if (o.r === 'w') x.v++;
      if (['w', 'l', 'd'].includes(o.r)) x.games++;
      if (o.n) x.n = nm(o); P.set(o.u, x);
    }
    $('mzbNote').textContent = 'ניצחונות בדו-קרבות מצא את המצ';
  } else {
    const seen = new Set();
    for (const o of msgs) {
      const k = o.u + '/' + o.d;
      if (!(+o.d > 0) || !(+o.s >= 0 && +o.s <= MZ_MAX) || seen.has(k)) continue;
      seen.add(k);
      const x = P.get(o.u) || { v: 0, days: 0 };
      x.v += +o.s; x.days++; if (o.n) x.n = nm(o); P.set(o.u, x);
    }
    $('mzbNote').textContent = 'כל הנקודות מכל האתגרים היומיים';
  }
  const rows = [...P.entries()].map(([u, x]) => ({ u, ...x, n: x.n || 'שחקן' })).filter((x) => tab !== 'vs' || x.games).sort((a, b) => b.v - a.v);
  const meI = rows.findIndex((x) => x.u === S.fb.u);
  $('mzbMe').textContent = meI >= 0 ? 'המקום שלך: ' + (meI + 1) + ' מתוך ' + rows.length : rows.length + ' שחקנים';
  const row = (x, i) => `<div class="lbrow ${x.u === S.fb.u ? 'me' : ''}"><span class="n">${MEDAL[i] || i + 1}</span><span class="t">${esc(boardName(x))}${x.u === S.fb.u ? ' (אתם)' : ''}` +
    (tab === 'all' ? ` <small style="color:var(--dim)">· ${x.days} ימים</small>` : tab === 'vs' ? ` <small style="color:var(--dim)">· ${x.games} משחקים</small>` : '') + `</span><span class="v">${x.v}${tab === 'vs' ? ' 🏆' : ' נק׳'}</span></div>`;
  let html = rows.slice(0, 50).map(row).join('');
  if (meI >= 50) html += '<div class="lbrow"><span class="t" style="text-align:center">...</span></div>' + row(rows[meI], meI);
  $('mzbList').innerHTML = html || '<div class="lbrow"><span class="t">עוד אין תוצאות - היו הראשונים!</span></div>';
}
['day', 'all', 'pic', 'vs'].forEach((t) => { $('mzbTab-' + t).onclick = () => { MZ.tab = t; mzRenderBoard(); }; });
function mzRenderArch() {
  if (MZ.arch === 'p' && typeof mzpRenderArch === 'function') return mzpRenderArch();
  $('mzArchT').textContent = '📚 ארכיון מצא את המצ';
  const x = mzSt(), today = mzDay(), rows = [];
  for (let d = today - 1; d >= 1; d--) {
    const own = x.days[d] || x.arch[d], cur = x.cur && x.cur.kind === 'arch' && x.cur.day === d && x.cur.i > 0, q = MZ.qs[mzDailyIds(d)[0]];
    rows.push(`<button class="it" data-d="${d}"><span class="t">יום #${d}<small>${esc(q ? q.x.slice(0, 40) : '')}...</small></span>` +
      `<span class="st" style="color:${own ? 'var(--good)' : 'var(--gold)'}">${own ? own.score + ' נק׳' + (x.days[d] ? '' : ' 📚') : cur ? '▶ המשך' : '▶ לשחק'}</span></button>`);
  }
  $('mzArchList').innerHTML = rows.join('') || '<div class="it">עוד אין ימים קודמים - המשחק התחיל היום</div>';
  $('mzArchList').querySelectorAll('button[data-d]').forEach((b) => {
    const d = +b.dataset.d;
    b.onclick = () => { const own = x.days[d] || x.arch[d]; if (own) mzShowEnd(own, x.days[d] ? 'day' : 'arch', d); else mzStart('arch', d); };
  });
}

// ---------- admin: the texts (signed changes in /t/shmzadm) ----------
function mzRenderAdm() {
  const locked = !ADMQ.key, ed = MZ.aq !== null;
  $('zaLock').hidden = !locked; $('zaMain').hidden = locked || ed; $('zaEd').hidden = locked || !ed;
  const all = MZ_LVS.flatMap((l) => MZ.order[l]).map((id) => MZ.qs[id]);
  $('zaN').textContent = all.filter((q) => !q.off).length + ' טקסטים';
  if (locked || ed) return;
  const f = norm($('zaFind').value || '');
  const list = all.filter((q) => !f || norm(q.x).includes(f) || q.id.includes(f)).slice().reverse().slice(0, 120);
  $('zaList').innerHTML = list.map((q) => `<div class="it" style="${q.off ? 'opacity:.55' : ''}"><span class="t">${esc(q.x.slice(0, 70))}...<small>${MZ_LV[q.l]} · ${mzScan(q.x).tg.length} מצ${q.adm ? ' · ✏️ ' + esc(q.by || 'מנהל') : ''}${q.off ? ' · 🗑️ נמחק' : ''}</small></span>` +
    (q.off ? `<button class="small" data-zaun="${esc(q.id)}">↩️ החזרה</button>` : `<button class="small" data-zaed="${esc(q.id)}">✏️</button>`) + '</div>').join('') || '<div class="it"><span class="t">לא נמצאו טקסטים</span></div>';
}
function mzAdmOpen(id) {
  MZ.aq = id || '';
  const q = id && MZ.qs[id];
  $('zaX').value = q ? q.x : ''; $('zaL').value = q ? q.l : 'm'; $('zaL').disabled = !!q;   // a text keeps its level (the daily order)
  $('zaDel').hidden = !q; $('zaFb').textContent = '';
  mzRenderAdm(); zaPreview(); scrollTo(0, 0);
}
function zaPreview() {
  const s = $('zaX').value.replace(/\s+/g, ' ').trim(), sc = mzScan(s);
  $('zaCnt').textContent = s ? `${sc.tg.length} מצ · ${sc.tr.length} מלכודות · ${s.split(' ').length} מילים` : '';
  $('zaPrev').innerHTML = s ? mzHtml(s, sc).h : '<span style="color:var(--dim)">כאן יופיע הטקסט, עם המצ מסומנים בירוק והמלכודות בכתום</span>';
}
$('zaX').addEventListener('input', zaPreview);
$('adMzBtn').onclick = () => { mzAdmLoad().then(() => { if (!$('mzvAdm').hidden) mzRenderAdm(); }); go('mzvAdm'); };
$('zaBack').onclick = () => { if (MZ.aq !== null) { MZ.aq = null; mzRenderAdm(); } else go('admin'); };
$('zaFind').oninput = mzRenderAdm;
$('zaNew').onclick = () => mzAdmOpen('');
$('zaCancel').onclick = () => { MZ.aq = null; mzRenderAdm(); };
$('zaUnlock').onclick = async () => {
  $('zaLockFb').textContent = '...';
  const ok = await admqUnlock(S.admin || '', $('zaPass').value);
  $('zaPass').value = ''; $('zaLockFb').textContent = ok ? '' : 'הסיסמה לא נכונה';
  mzRenderAdm();
};
$('zaList').addEventListener('click', async (e) => {
  const ed = e.target.closest('[data-zaed]'), un = e.target.closest('[data-zaun]');
  if (ed) mzAdmOpen(ed.dataset.zaed);
  if (un) { un.disabled = true; const ok = await admqSend({ op: 'undel', id: un.dataset.zaun }, 'shmzadm'); toast(ok ? '↩️ הטקסט חזר למשחק' : 'לא נשמר - בדקו את האינטרנט'); mzRenderAdm(); }
});
$('zaSave').onclick = async () => {
  const x = $('zaX').value.replace(/\s+/g, ' ').trim(), l = $('zaL').value, n = mzScan(x).tg.length;
  if (x.length < 40) { $('zaFb').textContent = 'הטקסט קצר מדי'; return; }
  if (n < 2) { $('zaFb').textContent = 'יש בטקסט רק ' + n + ' מצ - צריך לפחות 2'; return; }
  const id = MZ.aq || 'z-' + Array.from({ length: 6 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 32)]).join('');
  $('zaSave').disabled = true; $('zaFb').textContent = 'שומרים...';
  const ok = await admqSend({ op: 'set', id, x, l: MZ.aq ? MZ.qs[MZ.aq].l : l }, 'shmzadm');
  $('zaSave').disabled = false;
  if (!ok) { $('zaFb').textContent = 'לא נשמר - בדקו את האינטרנט'; return; }
  toast(MZ.aq ? '✔ הטקסט עודכן לכולם' : '✔ הטקסט נוסף למשחק'); MZ.aq = null; mzRenderAdm();
};
$('zaDel').onclick = async () => {
  const id = MZ.aq;
  if (!id || !MZ.qs[id] || !confirm('למחוק את הטקסט? (אפשר להחזיר אותו אחר כך)')) return;
  const ok = await admqSend({ op: 'del', id }, 'shmzadm');
  if (!ok) { $('zaFb').textContent = 'לא נמחק - בדקו את האינטרנט'; return; }
  toast('🗑️ הטקסט נמחק'); MZ.aq = null; mzRenderAdm();
};

// read the admin changes when the site opens and every 20 minutes
mzAdmLoad().then(() => { if (!$('mzv').hidden) mzRenderHome(); });
setInterval(() => { if (document.visibilityState === 'visible' && !DBOFF) mzAdmLoad(); }, 20 * 60000);
if (typeof renderHub === 'function' && $('gMzSub')) mzHubSub();
