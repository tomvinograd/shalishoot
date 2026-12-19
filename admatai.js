// ---------- ⏳ עד מתי (וכמה עוד): hold, and let go before the answer ----------
// Loaded after mataveh.js and uses index.html's shared helpers (S, save, $, esc, toast, go, show, todayNo, fbCall, fbTok,
// post, flush, lbRead, MEDAL, nm16, afterGameAd, isAdmin, ADMQ, admqSend, admqUnlock, signedChanges, signedFetch, CLK,
// clockFrom, chatOpen, DBOFF, h2hResults, h2hList, kickOk, namesLoad, boardName, setName, rid, norm). Rules (Tom, 30 Nov
// 2026): every question has a number as its answer. The player presses and holds: a counter climbs from a starting number,
// and letting go locks the number on the counter. The closer to the answer, the more points (Tom 30 Nov: v53 a little
// over still scores, v55 gentler - too many zeros): a year - exact = 120 "בול", short by d: 100 x (1 - d/40) but at
// least 5, over by d: 100 x (1 - d/10) (10+ years over = 0 💥); a quantity - 98%..101% of the answer = 120, below:
// 100 x (1 + ln(r) / ln 10) but at least 5 (90% = 95, half = 70, a quarter = 40), above: 100 x (1 - ln(r) / ln 1.5)
// (10% over = 76, 20% = 55, 1.5x+ = 0 💥). Stopping before the answer always scores; only far over = 0. The counter (v56, Tom: a bit slower): a year climbs 6 a
// second, a quantity x10 every 4 seconds; it starts (the same for everyone: a hash of the question) 5-64 years or 2x-500x below the
// answer, so the start does not give the answer away. 25 s to press, up to 20 s of holding. 7 questions.
// Daily (day 1 = 30 Nov 2026, the same 7 for everyone), free practice, archive, boards, online duel (quick match, rooms
// with friends 2-8), admin editor. Topics: stops /t/shamq-<id> {v, p, d}; boards /t/sham-d<day> {s, n},
// /t/sham-all {d, s, n}, /t/sham-vs {r: w|l|d, n}; admin changes /t/shamadm (signed); rooms /t/shav-<code>; quick-match
// list /t/shalobby.
'use strict';
const AM_YPS = 6, AM_NSEC = 4;   // the climb: years per second / seconds per x10
const AM_PER = 7, AM_SEC = 25, AM_HOLD = 15,   // AM_HOLD (v57, Tom): never hold more than 15 s; the answer comes within ~12.5 s
     AM_REV = 6000, AM_GRACE = 3000, AM_BUL = 120, AM_MAX = AM_PER * AM_BUL;
const AM = { qs: {}, order: [], adm: {}, stats: {}, tab: 'day', aq: null };
const amDay = () => todayNo() - 1;   // Shalishoot's day 1 = 29 Nov; this game's day 1 = 30 Nov
const amNum = (s) => { const t = String(s == null ? '' : s).replace(/[,\s'׳]/g, ''); return /^-?\d*\.?\d+$/.test(t) ? +t : NaN; };
const amFmt = (q, x) => (!Number.isFinite(+x) ? '?' : q && q.t === 'y' ? String(Math.round(x)) : Number(x).toLocaleString('en-US', { maximumFractionDigits: 2 }));
function amHash(s) {   // 0..1, the same on every phone
  let h = 2166136261;
  for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
function amStartOf(q) {   // where the counter starts
  if (q.st != null && q.stA === q.a) return q.st;
  const r = amHash(q.id + '|' + q.a);
  let st;
  if (q.t === 'y') st = Math.max(q.a > 20 ? 0 : -Infinity, Math.floor((q.a - 5 - Math.floor(r * 60)) / 10) * 10);   // early years (70 CE): not below year 0
  else {
    const x = q.a / Math.pow(10, 0.3 + 2.4 * r), k = Math.pow(10, Math.floor(Math.log10(x))), m = x / k;
    st = (m >= 5 ? 5 : m >= 2 ? 2 : 1) * k;   // a round number: 1, 2 or 5 x 10^k
    if (Number.isInteger(q.a) && q.a >= 1) st = Math.max(1, Math.round(st));
    if (st >= q.a) st = q.a / 2;
  }
  q.st = st; q.stA = q.a;
  return st;
}
function amRound(q, x) {   // what the counter shows (and locks): whole numbers, 3 digits from 1,000 up
  if (x >= 1000) { const p = Math.pow(10, Math.floor(Math.log10(x)) - 2); return Math.floor(x / p) * p; }
  if (Number.isInteger(q.a) && x >= 1) return Math.floor(x);
  return x >= 10 ? Math.floor(x) : Math.floor(x * 10) / 10;
}
function amRaw(q, ms) {   // the exact value after holding ms milliseconds
  const s = Math.max(0, ms) / 1000, st = amStartOf(q);
  return q.t === 'y' ? st + AM_YPS * s : st * Math.pow(10, s / AM_NSEC);
}
function amVal(q, ms) {   // the counter after holding ms milliseconds (what it shows and locks)
  const x = amRaw(q, ms);
  return q.t === 'y' ? Math.floor(x) : amRound(q, x);
}
// ---------- the ruler (v54): marks slide past a fixed arrow at a steady pace ----------
// A quantity grows x10 every 4 s - fast-looking digits - but on a log ruler every mark comes at the same pace
// (1 -> 2 -> 5 -> 10: a mark every 1.2-1.6 s). Years: a mark every 10 years = every 1.7 s.
const AM_PXD = 180, AM_PXY = 6;   // ruler pixels per decade (quantities) / per year
const amRulPos = (q, x) => (q.t === 'y' ? x * AM_PXY : Math.log10(Math.max(x, 1e-9)) * AM_PXD);
function amRulLab(q, x) {
  if (q.t === 'y') return String(x);
  const f = (n) => String(+n.toPrecision(3));
  return x >= 1e9 ? f(x / 1e9) + ' מיליארד' : x >= 1e6 ? f(x / 1e6) + ' מיליון' : x >= 1e4 ? f(x / 1e3) + ' אלף' : x.toLocaleString('en-US', { maximumFractionDigits: 2 });
}
function amRulBuild(q) {
  const st = amStartOf(q), end = amRaw(q, AM_HOLD * 1000), base = amRulPos(q, st), h = [];
  const tick = (x, major) => {
    const px = (amRulPos(q, x) - base).toFixed(1);
    h.push(`<i class="${major ? 't' : 't m'}" style="left:${px}px"></i>` + (major ? `<b style="left:${px}px">${esc(amRulLab(q, x))}</b>` : ''));
  };
  if (q.t === 'y') { for (let y = Math.floor(st / 5) * 5 - 60; y <= end + 60; y += 5) tick(y, y % 10 === 0); }
  else {
    for (let k = Math.floor(Math.log10(st)) - 1; k <= Math.ceil(Math.log10(end)) + 1; k++) {
      for (const m of [1, 2, 3, 4, 5, 7]) { const x = m * Math.pow(10, k); if (x >= st / 30) tick(+x.toPrecision(3), m === 1 || m === 2 || m === 5); }
    }
  }
  $('amStrip').innerHTML = h.join('');
  return base;
}
function amRulAt(q, x) {   // move the ruler so that x is under the arrow
  const a = AMA;
  if (!a || a.rulBase == null) return;
  const W = $('amRul').clientWidth || 340;
  $('amStrip').style.transform = `translateX(${(W / 2 - (amRulPos(q, x) - a.rulBase)).toFixed(1)}px)`;
}
const AM_YU = 40, AM_YO = 10, AM_NU = 10, AM_NO = 1.5, AM_MIN = 5;   // the curves: years short / over, quantity ratio below / above; before the answer never under AM_MIN
function amPts(q, v) {
  if (!q || v == null || !Number.isFinite(+v)) return 0;
  v = +v;
  if (q.t === 'y') {
    const d = v - q.a;
    if (d === 0) return AM_BUL;
    return d < 0 ? Math.max(AM_MIN, Math.round(100 * (1 + d / AM_YU))) : Math.max(0, Math.round(100 * (1 - d / AM_YO)));
  }
  if (v <= 0 || !(q.a > 0)) return 0;
  const r = v / q.a;
  if (r >= 0.98 && r <= 1.01) return AM_BUL;
  return r < 1 ? Math.max(AM_MIN, Math.round(100 * (1 + Math.log(r) / Math.log(AM_NU)))) : Math.max(0, Math.round(100 * (1 - Math.log(r) / Math.log(AM_NO))));
}
const amOver = (q, v) => v != null && Number.isFinite(+v) && +v > q.a && amPts(q, v) === 0;   // 💥 = too far over: 0 points
const amEmoji = (p, o) => (o ? '💥' : p >= AM_BUL ? '🎯' : p >= 70 ? '🟩' : p > 0 ? '🟨' : '⬜');
function amSt() {
  if (!S.am || typeof S.am !== 'object') S.am = {};
  const x = S.am;
  for (const k of ['days', 'arch', 'seen', 'lb']) if (!x[k] || typeof x[k] !== 'object') x[k] = {};
  if (!x.vs || typeof x.vs !== 'object') x.vs = { w: 0, l: 0, d: 0 };
  return x;
}

// ---------- questions: built-in (admatai-q.js) + admin changes ----------
const AM_ID = /^[a-z0-9][a-z0-9-]{1,40}$/;
function amBuild() {
  AM.qs = {}; AM.order = [];
  for (const r of window.AMQ || []) { const [id, q, a, u, t] = r; AM.qs[id] = { id, q, a: +a, u: u || '', t: t === 'y' ? 'y' : 'n' }; AM.order.push(id); }
  const adds = [];
  for (const [id, x] of Object.entries(AM.adm)) {
    if (x.c) { if (!AM.qs[id]) adds.push([x.first, id]); AM.qs[id] = { id, q: String(x.c.q).slice(0, 140), a: +x.c.a, u: String(x.c.u || '').slice(0, 20), t: x.c.t === 'y' ? 'y' : 'n', adm: 1, by: x.c.by || '' }; }
    if (AM.qs[id]) AM.qs[id].off = !!x.del;
  }
  adds.sort((a, b) => a[0] - b[0]).forEach(([, id]) => AM.order.push(id));
}
async function amAdmLoad() {
  const st = {};
  for (const c of await signedChanges(await signedFetch('shamadm', 'shalishoot-amadm'))) {
    if (!AM_ID.test(String(c.id))) continue;
    const x = st[c.id] || (st[c.id] = { c: null, del: false, first: c.at || 0 });
    if (c.op === 'set' && typeof c.q === 'string' && Number.isFinite(+c.a)) { x.c = c; x.del = false; }
    else if (c.op === 'del') x.del = true;
    else if (c.op === 'undel') x.del = false;
  }
  AM.adm = st;
  amBuild();
}
amBuild();
function amDailyIds(d) {   // day d: numbers 7(d-1).. of the order; a deleted one is skipped
  const L = AM.order, n = L.length, out = [];
  for (let k = AM_PER * (d - 1), tries = 0; n && out.length < AM_PER && tries < 2 * n; k++, tries++) {
    const id = L[((k % n) + n) % n];
    if (!AM.qs[id].off && !out.includes(id)) out.push(id);
  }
  return out;
}
function amFresh(n) {   // practice and duels: not today's or the next two days', unseen first, then seen longest ago
  const keep = new Set([0, 1, 2].flatMap((k) => amDailyIds(amDay() + k))), seen = amSt().seen;
  let pool = AM.order.filter((id) => !AM.qs[id].off && !keep.has(id));
  if (pool.length < n) pool = AM.order.filter((id) => !AM.qs[id].off);
  const mix = (a) => { for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  const fresh = mix(pool.filter((id) => !seen[id])), old = pool.filter((id) => seen[id]).sort((a, b) => seen[a] - seen[b]);
  return fresh.concat(mix(old.slice(0, Math.max(n, Math.ceil(old.length / 2)))), old).slice(0, n);
}
const amQ = (id) => AM.qs[id];

// ---------- screens ----------
document.head.insertAdjacentHTML('beforeend', `<style>
.amcnt { text-align: center; font-size: 60px; font-weight: 900; font-variant-numeric: tabular-nums; direction: ltr; line-height: 1.1; margin: 4px 0 0; color: var(--dim); opacity: .75; }
.amcnt.on { color: var(--text); opacity: 1; }
.amcnt.lock { color: var(--gold); opacity: 1; }
.amhold { display: block; height: 130px; margin: 12px 0 8px; border-radius: 24px; border: 3px solid var(--gold); background: radial-gradient(circle at 50% 35%, #6b8f3c, #36481d); color: #fff; font-size: 25px; font-weight: 900;
  touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
#amvPlay { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }   /* v58: no text selection to start on a long press */
.amhold.on { background: radial-gradient(circle at 50% 35%, #d8b445, #86691a); transform: scale(.97); }
.amhold:disabled { opacity: .55; cursor: default; }
.amrul { position: relative; height: 42px; margin: 6px 0 0; overflow: hidden; direction: ltr; border-radius: 10px; background: rgba(0,0,0,.28); border: 1px solid var(--line);
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent); mask-image: linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent); }
.amstrip { position: absolute; left: 0; top: 0; height: 100%; will-change: transform; }
.amstrip i.t { position: absolute; bottom: 0; width: 2px; height: 13px; margin-left: -1px; background: var(--khaki); }
.amstrip i.t.m { height: 7px; opacity: .55; }
.amstrip b { position: absolute; top: 4px; transform: translateX(-50%); font-size: 12px; font-weight: 700; color: var(--text); white-space: nowrap; font-variant-numeric: tabular-nums; }
.amarrow { position: absolute; left: 50%; top: 0; bottom: 0; width: 3px; margin-left: -1.5px; background: #e74c3c; box-shadow: 0 0 6px #e74c3c; z-index: 1; }
.amarrow::before { content: ''; position: absolute; left: -5px; top: 0; border: 6.5px solid transparent; border-top-color: #e74c3c; }
.amtut { text-align: center; background: rgba(232,195,90,.14); border: 2px dashed var(--gold); border-radius: 12px; padding: 6px 10px; margin: 6px 0 0; font-weight: 700; }
.amhint { text-align: center; color: var(--dim); font-size: 14px; min-height: 1.4em; margin: 2px 0 0; }
.amtbar { height: 8px; background: rgba(255,255,255,.08); border-radius: 4px; overflow: hidden; margin: 6px 0 10px; }
.amtbar i { display: block; height: 100%; background: linear-gradient(90deg, #c0392b, var(--gold)); transition: width .25s linear; }
.amtime { font-variant-numeric: tabular-nums; font-weight: 800; }
.amtime.low { color: #ff8a7a; border-color: #c0392b; }
.amq { font-size: 22px; font-weight: 800; line-height: 1.35; text-align: center; margin: 10px 0 12px; }
.amunit { text-align: center; color: var(--dim); font-size: 13px; margin-top: -6px; }
.aml { position: relative; direction: ltr; height: 78px; margin: 18px 8px 6px; }
.aml .ax { position: absolute; left: 0; right: 0; top: 46px; height: 2px; background: var(--line); }
.aml .over { position: absolute; right: 0; top: 38px; height: 18px; background: repeating-linear-gradient(45deg, rgba(192,57,43,.35) 0 6px, rgba(192,57,43,.18) 6px 12px); border-radius: 0 6px 6px 0; }
.aml .o { position: absolute; width: 7px; height: 7px; margin-left: -3.5px; border-radius: 50%; background: rgba(231, 217, 168, .5); }
.aml .me { position: absolute; top: 32px; width: 0; }
.aml .me i { position: absolute; left: -8px; width: 16px; height: 28px; border-radius: 5px; background: var(--good); border: 2px solid #fff; }
.aml .me.miss i { background: var(--bad); }
.aml .pin { position: absolute; top: 6px; width: 0; }
.aml .pin i { position: absolute; left: -2px; top: 18px; width: 4px; height: 42px; background: #e74c3c; border-radius: 2px; }
.aml .pin b { position: absolute; transform: translateX(-50%); top: -4px; white-space: nowrap; font-size: 13px; color: #ffb4a8; }
.aml .lab { position: absolute; top: 64px; font-size: 11px; color: var(--dim); white-space: nowrap; }
.ambig { font-size: 44px; font-weight: 900; text-align: center; }
.ambig.z { color: var(--bad); } .ambig.g { color: var(--good); } .ambig.b { color: var(--gold); }
.amrows .it .p { min-width: 3em; text-align: left; font-weight: 800; }
.amgrid { font-size: 24px; letter-spacing: 3px; text-align: center; margin: 8px 0; }
@keyframes ambust { 0% { box-shadow: inset 0 0 0 100vmax rgba(192,57,43,.55); } 100% { box-shadow: inset 0 0 0 100vmax rgba(192,57,43,0); } }
.ambust { animation: ambust .9s ease-out; }
@media (max-height: 700px) { .amhold { height: 104px; } .amcnt { font-size: 46px; } .amrul { height: 38px; } .amq { font-size: 20px; margin: 6px 0 8px; } }
</style>`);
const AM_TOP = (back, pill) => `<div class="top"><button class="small" data-go="${back}">→ ${back === 'hub' ? 'כל המשחקים' : 'לעד מתי'}</button>${pill || ''}</div>`;
document.body.insertAdjacentHTML('beforeend', `
<section id="amv" class="screen" hidden>
  ${AM_TOP('hub', '<span class="pill" id="amStreak"></span>')}
  <h1 class="homeh1" style="font-size:36px;white-space:nowrap">⏳ עד מתי <span style="font-size:.6em">(וכמה עוד)</span></h1>
  <p class="tag hometag">מחזיקים - המספר עולה · עוזבים כמה שיותר קרוב לתשובה: קרוב יותר = יותר נקודות · עברתם בהרבה: 0 💥</p>
  <div class="card daily" id="amDailyCard"></div>
  <button class="big" id="amVsBtn">⚔️ דו-קרב אונליין</button>
  <div class="row3"><button id="amBoardBtn">🏆 טבלה</button><button id="amFreeBtn">♾️ אימון</button><button id="amArchBtn">📚 ארכיון</button></div>
  <div class="note" id="amFreeBest" style="text-align:center"></div>
  <details class="card fmt" style="text-align:right"><summary style="text-align:center;cursor:pointer;font-weight:800">🎖️ איך משחקים ואיך מחושבות הנקודות?</summary>
    <p>קוראים את השאלה בנחת (25 שניות), ואז לוחצים על הכפתור ומחזיקים: המספר מתחיל לעלות. עוזבים כשחושבים שהגעתם לתשובה - המספר ננעל. לוחצים רק פעם אחת.</p>
    <p>ככל שעוצרים קרוב יותר לתשובה - יותר נקודות. בול על התשובה = 120 נקודות 🎯 (בכמויות: עד 2% מתחת או 1% מעל).</p>
    <p>עצרתם לפני התשובה - תמיד מקבלים נקודות: בשנים - שנה לפני = 98, 5 שנים = 88, 10 שנים = 75, 20 שנים = 50, ורחוק יותר - לפחות 5. בכמויות - 90% מהתשובה = 95 נקודות, חצי = 70, רבע = 40, ורחוק יותר - לפחות 5.</p>
    <p>אפשר גם לעבור קצת: בשנים - שנה אחרי = 90, שנתיים = 80, 5 שנים = 50, 10 ומעלה = 0 💥. בכמויות - 10% מעל = 76, 20% = 55, פי 1.5 ומעלה = 0 💥. רק מי שעובר בהרבה מקבל 0.</p>
    <p>📏 מתחת למספר יש סרגל שזז בקצב קבוע: בערך שנתה כל שנייה וחצי. רואים מראש לאן המספר מגיע ומתי לעזוב. שנים עולות 6 בשנייה, כמויות פי 10 כל 4 שניות. אף פעם לא צריך להחזיק יותר מ-15 שניות.</p>
    <button id="amTutBtn">🎓 שאלת אימון (בלי נקודות)</button>
  </details>
</section>
<section id="amvPlay" class="screen" hidden>
  <div class="top"><span class="pill" id="amNo"></span><span class="pill amtime" id="amTime">⏱ 25</span><span class="pill">נקודות: <b id="amScore">0</b></span><button class="small xexit" id="amExit" title="יציאה">✕</button></div>
  <div class="amtbar"><i id="amBar"></i></div>
  <div class="vchips" id="amVsBoard" hidden></div>
  <div class="amq" id="amQ"></div>
  <div class="amunit" id="amUnit"></div>
  <div class="amtut" id="amTut" hidden></div>
  <div class="amcnt" id="amCnt"></div>
  <div class="amrul" id="amRul"><div class="amstrip" id="amStrip"></div><i class="amarrow"></i></div>
  <div class="amhint" id="amHint"></div>
  <button class="amhold" id="amHold">✋ לחצו והחזיקו</button>
  <button id="amSkip">לא יודע/ת (0 נק׳)</button>
  <p class="note" id="amWaitNote" style="text-align:center"></p>
</section>
<section id="amvRev" class="screen" hidden>
  <div class="top"><span class="pill" id="amRNo"></span><span class="pill">נקודות: <b id="amRScore">0</b></span><button class="small xexit" id="amRExit" title="יציאה">✕</button></div>
  <div class="amq" id="amRQ" style="font-size:18px"></div>
  <div class="ambig" id="amRAns"></div>
  <div class="aml" id="amRLine"></div>
  <div class="ambig" id="amRPts"></div>
  <p style="text-align:center" id="amRMine"></p>
  <p class="note" style="text-align:center" id="amRStats"></p>
  <div class="list amrows" id="amRPlayers" hidden></div>
  <button class="big" id="amRNext"></button>
</section>
<section id="amvEnd" class="screen" hidden>
  ${AM_TOP('amv')}
  <h2 id="amEMode"></h2>
  <div class="ambig" id="amETotal"></div>
  <div class="amgrid" id="amEGrid"></div>
  <p style="text-align:center" id="amENote"></p>
  <button class="big" id="amEShare">📤 שיתוף התוצאה</button>
  <div class="row3"><button id="amEAgain"></button><button id="amERep" hidden>🔁 לשחק שוב</button><button id="amEBoard">🏆 לטבלה</button></div>
  <div class="list amrows" id="amEList"></div>
</section>
<section id="amvBoard" class="screen" hidden>
  ${AM_TOP('amv', '<span class="pill" id="ambMe"></span>')}
  <h2>🏆 טבלת עד מתי</h2>
  <div class="tabs2"><button id="ambTab-day" class="on">היום</button><button id="ambTab-all">כל הזמנים</button><button id="ambTab-vs">דו-קרבות</button></div>
  <p class="note" id="ambNote"></p>
  <div class="list" id="ambList"></div>
</section>
<section id="amvArch" class="screen" hidden>
  ${AM_TOP('amv')}
  <h2>📚 ארכיון עד מתי</h2>
  <p class="note">משחקים ימים קודמים - לא נכנס לטבלה</p>
  <div class="list" id="amArchList"></div>
</section>
<section id="amvVs" class="screen" hidden>
  ${AM_TOP('amv', '<span class="pill" id="amVsStats"></span>')}
  <h2>⚔️ עד מתי - דו-קרב אונליין</h2>
  <p class="note" style="text-align:center;margin:0 0 8px">אותן 7 שאלות לכולם באותו זמן. כל אחד מחזיק בקצב שלו. יותר נקודות = ניצחון.</p>
  <input class="ans" id="amVsName" maxlength="16" dir="auto" placeholder="השם שלכם במשחק">
  <p class="fb" id="amVsMsg"></p>
  <button class="big" id="amQuickBtn">🎲 חיפוש יריב</button>
  <p class="note" id="amVsWaitN" style="text-align:center"></p>
  <div class="row3"><button id="amInvOnBtn">🟢 חבר מחובר</button><button id="amRoomBtn">👥 חדר (עד 20)</button></div>
  <div class="row"><input class="ans" id="amCode" maxlength="5" placeholder="קוד חדר" style="direction:ltr;text-transform:uppercase;flex:1;min-width:0"><button id="amJoinBtn">הצטרפות</button></div>
  <details class="card h2h"><summary>📊 היריבים שלי</summary><div class="list" id="amH2H"></div></details>
</section>
<section id="amvWait" class="screen" hidden>
  <div class="top"><button class="small" id="amwBack">✖ ביטול</button></div>
  <h2 id="amwTitle" style="text-align:center"></h2>
  <p id="amwText" style="text-align:center"></p>
  <div class="code" id="amwCode" hidden></div>
  <button id="amwShare" hidden>📤 שליחת קישור</button>
  <button class="big" id="amwInv" hidden>📨 הזמנת חברים שמחוברים עכשיו</button>
  <div class="list" id="amwPlayers" hidden></div>
  <button class="big" id="amwStart" hidden></button>
</section>
<section id="amvAdm" class="screen" hidden>
  <div class="top"><button class="small" id="aaBack">→ לניהול</button><span class="pill" id="aaN"></span></div>
  <h2>⏳ שאלות עד מתי (וכמה עוד)</h2>
  <div id="aaLock" hidden><p class="sub">כדי לערוך צריך להקליד שוב את הסיסמה שלך (פעם אחת בטלפון הזה)</p><input class="ans" id="aaPass" type="password" dir="ltr" placeholder="סיסמה"><p class="fb" id="aaLockFb"></p><button class="big" id="aaUnlock">פתיחה</button></div>
  <div id="aaMain"><button class="big" id="aaNew">➕ שאלה חדשה</button><input class="ans" id="aaFind" dir="auto" placeholder="🔎 חיפוש שאלה..." style="margin-top:10px"><div class="list" id="aaList"></div></div>
  <div id="aaEd" hidden>
    <p class="sub" style="text-align:right;margin-bottom:4px"><b>השאלה</b> (התשובה עליה היא מספר אחד ברור)</p>
    <input class="ans" id="aaQ" dir="auto" maxlength="140" placeholder="למשל: עד איזו שנה שלט המנדט הבריטי בארץ?">
    <p class="sub" style="text-align:right;margin-bottom:4px"><b>התשובה המדויקת</b></p>
    <input class="ans" id="aaA" inputmode="decimal" dir="ltr" placeholder="1948">
    <p class="sub" style="text-align:right;margin-bottom:4px"><b>יחידה</b> (לא חובה: מטרים, ימים, ק״מ...)</p>
    <input class="ans" id="aaU" dir="auto" maxlength="20">
    <p class="sub" style="text-align:right;margin-bottom:4px"><b>סוג</b></p>
    <select class="ans" id="aaT"><option value="n">כמות (המספר עולה פי 10 כל 4 שניות)</option><option value="y">שנה (המספר עולה 6 שנים בשנייה)</option></select>
    <p class="note" id="aaStart" style="text-align:right"></p>
    <p class="fb" id="aaFb"></p>
    <button class="big" id="aaSave">💾 שמירה - עולה לכולם מיד</button>
    <button id="aaDel" hidden>🗑️ מחיקת השאלה</button>
    <button id="aaCancel">ביטול</button>
  </div>
</section>`);
document.querySelectorAll('#amv [data-go], #amvEnd [data-go], #amvBoard [data-go], #amvArch [data-go], #amvVs [data-go]').forEach((b) => { b.onclick = () => go(b.dataset.go); });

// ---------- the games page, the game's home ----------
function amStreak() { const D = amSt().days; let d = amDay(), n = 0; if (!D[d]) d--; while (D[d]) { n++; d--; } return n; }
function amHubSub() {
  const d = amDay(), done = amSt().days[d];
  $('gAmSub').textContent = 'עד מתי שלט המנדט? מחזיקים, המספר עולה - ועוזבים כמה שיותר קרוב לתשובה. משימה יומית ודו-קרב' + (done ? ' · היום: ' + done.score + ' נק׳ ✔' : ' · האתגר היומי מחכה');
}
function amRenderHome() {
  const x = amSt(), d = amDay(), done = x.days[d], st = amStreak(), cur = x.cur;
  $('amStreak').textContent = st > 0 ? '🔥 רצף ' + st : '⏳';
  $('amDailyCard').innerHTML = done
    ? `<div class="num">האתגר היומי #${d} ✔</div><div class="score">${done.score} נק׳</div><div class="amgrid">${done.res.map((r) => amEmoji(r.p, r.o)).join('')}</div><button id="amDShare">📤 שיתוף</button><div class="sub">אתגר חדש בעוד ${untilTomorrow()} שעות</div>`
    : `<div class="num">האתגר היומי #${d}</div><div class="sub">אותן 7 שאלות לכולם היום</div><button class="big" id="amDGo">${cur && cur.kind === 'day' && cur.day === d ? '▶ המשך' : '▶ לאתגר היומי'}</button>`;
  if (done) $('amDShare').onclick = () => amShare(done, 'day', d); else $('amDGo').onclick = () => amStart('day', d);
  $('amFreeBest').textContent = x.best ? 'השיא שלך באימון: ' + x.best + ' נק׳' : '';
}
$('amFreeBtn').onclick = () => amStart('pr');
$('amBoardBtn').onclick = () => go('amvBoard');
$('amArchBtn').onclick = () => go('amvArch');
$('amVsBtn').onclick = () => go('amvVs');
function amRender(id) {   // go() calls this before showing a screen of this game
  if (id === 'amv') amRenderHome();
  if (id === 'amvBoard') amRenderBoard();
  if (id === 'amvArch') amRenderArch();
  if (id === 'amvVs') amRenderVs();
  if (id === 'amvAdm') { AM.aq = null; amRenderAdm(); }
}

// ---------- one solo game: daily / practice / archive ----------
let AMG = null;   // { kind, day, ids, i, res: [{id, v, p, o}] }
function amStart(kind, day) {
  if (!amSt().tut && !(kind === 'day' && amSt().days[day])) return amTutorial(() => amStart(kind, day));
  const x = amSt();
  if (kind === 'day' && x.days[day]) return go('amv');
  if (x.cur && x.cur.kind === kind && (kind === 'pr' || x.cur.day === day) && x.cur.i < x.cur.ids.length && x.cur.ids.every((id) => AM.qs[id])) AMG = x.cur;
  else {
    const ids = kind === 'pr' ? amFresh(AM_PER) : amDailyIds(day);
    AMG = x.cur = { kind, day: kind === 'pr' ? 0 : day, ids, i: 0, res: [] };
  }
  save();
  amShowQ();
}
function amShowQ() {
  const g = AMG, q = amQ(g.ids[g.i]);
  if (!q) { g.i++; return g.i < g.ids.length ? amShowQ() : amEnd(); }
  $('amVsBoard').hidden = true; $('amWaitNote').textContent = '';
  $('amNo').textContent = (g.kind === 'day' ? 'יומי #' + g.day + ' · ' : g.kind === 'arch' ? 'ארכיון #' + g.day + ' · ' : g.kind === 'rep' ? '🔁 שוב #' + g.day + ' · ' : 'אימון · ') + 'שאלה ' + (g.i + 1) + '/' + g.ids.length;
  $('amScore').textContent = g.res.reduce((s, r) => s + r.p, 0);
  amAsk(q, Date.now() + AM_SEC * 1000, (v) => amSolo(v));
  show('amvPlay');
}
// The question on the screen: { q, end: the time to press by, done, onLock, t: the timer, hold: when the press began, raf }
let AMA = null;
function amAsk(q, end, onLock) {
  if (AMA) { clearInterval(AMA.t); cancelAnimationFrame(AMA.raf); }
  AMA = { q, end, done: false, onLock, hold: 0, tut: !!q.tut };
  $('amQ').textContent = q.q; $('amUnit').textContent = q.u ? 'התשובה ב' + q.u : q.t === 'y' ? 'התשובה היא שנה' : '';
  $('amCnt').className = 'amcnt'; $('amCnt').textContent = amFmt(q, amStartOf(q));
  $('amHint').textContent = 'הסרגל זז בקצב קבוע - בערך שנתה כל שנייה וחצי. עזבו כמה שיותר קרוב לתשובה!';
  $('amTut').hidden = !q.tut; $('amTut').textContent = q.tut ? '🎓 לחצו על הכפתור הירוק והחזיקו אותו 👇' : '';
  $('amSkip').textContent = q.tut ? 'דילוג על האימון' : 'לא יודע/ת (0 נק׳)';
  AMA.rulBase = amRulBuild(q);
  { const st = amStartOf(q); amRulAt(q, st); requestAnimationFrame(() => amRulAt(q, st)); }   // now, and again once the screen has its width
  const H = $('amHold');
  H.disabled = $('amSkip').disabled = false; H.hidden = $('amSkip').hidden = false;
  H.classList.remove('on'); H.textContent = '✋ לחצו והחזיקו';
  const a = AMA;
  const tick = () => {
    if (a.hold || a.done) return;
    const left = Math.max(0, a.end - Date.now());
    amClock(left);
    $('amBar').style.width = (100 * left / (AM_SEC * 1000)) + '%';
    if (left <= 0) amLockNow(null);
  };
  tick(); a.t = setInterval(tick, 250);
}
function amClock(left) {   // the seconds left to press, on the play screen
  const sec = Math.max(0, Math.ceil(left / 1000));
  $('amTime').textContent = '⏱ ' + sec;
  $('amTime').classList.toggle('low', sec <= 5);
}
function amPress(e) {
  const a = AMA;
  if (!a || a.done || a.hold || $('amvPlay').hidden) return;
  if (e && e.pointerId != null) { try { $('amHold').setPointerCapture(e.pointerId); } catch (x) { /* the release still comes */ } }
  a.hold = performance.now();
  $('amHold').classList.add('on'); $('amHold').textContent = '🖐️ עוזבים = עוצרים';
  $('amCnt').className = 'amcnt on'; $('amSkip').disabled = true;
  $('amHint').textContent = 'עד מתי? כמה עוד?';
  if (a.tut) $('amTut').textContent = '📏 רואים איך הסרגל זז? עזבו כשהחץ האדום מגיע ל-' + amFmt(a.q, a.q.a) + '!';
  const step = () => {
    if (AMA !== a || a.done) return;
    const ms = performance.now() - a.hold;
    if (ms >= AM_HOLD * 1000) { amRelease(); return; }
    $('amCnt').textContent = amFmt(a.q, amVal(a.q, ms));
    amRulAt(a.q, amRaw(a.q, ms));
    a.raf = requestAnimationFrame(step);
  };
  step();
}
function amRelease() {
  const a = AMA;
  if (!a || a.done || !a.hold) return;
  const ms = Math.min(performance.now() - a.hold, AM_HOLD * 1000), v = amVal(a.q, ms);
  $('amCnt').textContent = amFmt(a.q, v); $('amCnt').className = 'amcnt lock';
  amRulAt(a.q, amRaw(a.q, ms));
  try { if (navigator.vibrate) navigator.vibrate(35); } catch (x) { /* no vibration */ }
  amLockNow(v);
}
function amLockNow(v) {
  const a = AMA;
  if (!a || a.done) return;
  a.done = true; clearInterval(a.t); cancelAnimationFrame(a.raf);
  $('amHold').disabled = $('amSkip').disabled = true; $('amHold').classList.remove('on');
  $('amHold').textContent = v == null ? '⏱ לא נענתה' : '🔒 ' + amFmt(a.q, v);
  $('amHint').textContent = '';
  if (a.tut) $('amTut').hidden = true;
  a.onLock(v);
}
(() => {
  const H = $('amHold');
  // Fingers (v58): touch events. preventDefault on touchstart/touchmove keeps the phone from starting its own long-press
  // gesture; the hold ends only when THIS finger lifts (anywhere on the screen) or the system cancels the touch
  // (a call, the notification shade). Pointer events from fingers are ignored - their pointercancel / lostpointercapture
  // used to end the hold by itself.
  let touchId = null;
  H.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (touchId != null || !e.changedTouches.length) return;
    touchId = e.changedTouches[0].identifier;
    amPress(null);
  }, { passive: false });
  H.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  const touchEnd = (e) => {
    if (touchId == null || ![...e.changedTouches].some((x) => x.identifier === touchId)) return;
    touchId = null;
    amRelease();
  };
  document.addEventListener('touchend', touchEnd);
  document.addEventListener('touchcancel', touchEnd);
  // mouse and pen: pointer events, captured so the release counts anywhere
  H.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') return; e.preventDefault(); amPress(e); });
  ['pointerup', 'pointercancel'].forEach((ev) => H.addEventListener(ev, (e) => { if (e.pointerType !== 'touch') amRelease(); }));
  H.addEventListener('contextmenu', (e) => e.preventDefault());
  const key = (e) => (e.key === ' ' || e.key === 'Enter') && !$('amvPlay').hidden && !(e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
  document.addEventListener('keydown', (e) => { if (key(e)) { e.preventDefault(); if (!e.repeat) amPress(null); } });
  document.addEventListener('keyup', (e) => { if (key(e)) { e.preventDefault(); amRelease(); } });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') amRelease(); });
  addEventListener('blur', () => { if (touchId == null) amRelease(); });   // a keyboard/mouse hold when the window loses focus
})();
$('amSkip').onclick = () => amLockNow(null);
// ✕ (v59): a duel - confirm, the others go on; practice / the practice question - leave at once; daily/archive in the
// middle of a question - it counts as no answer (0), continue later from the next one
function amExit() {
  const a = AMA, stop = () => { if (a && !a.done) { a.done = true; clearInterval(a.t); cancelAnimationFrame(a.raf); } };
  if (AV && AV.st && AV.st.start && !AV.over && !(a && a.tut)) {
    if (!confirm('לצאת מהדו-קרב? השאר ימשיכו בלעדיך.')) return;
    stop(); avStop(); go('amvVs'); return;
  }
  const g = AMG, onQ = !$('amvPlay').hidden && a && !a.done && !a.tut;
  if (g && onQ && g.kind !== 'pr' && g.kind !== 'rep') {
    if (!confirm('לצאת? השאלה הזאת תיחשב כלא נענתה (0 נקודות). אפשר להמשיך אחר כך מהשאלה הבאה.')) return;
    stop();
    g.res.push({ id: g.ids[g.i], v: null, p: 0, o: 0 }); g.i++; save();
    if (g.i >= g.ids.length) return amEnd();
  }
  stop(); go('amv');
}
$('amExit').onclick = amExit;
$('amRExit').onclick = amExit;
// The practice question (v54): the first time a player plays (a daily, practice, archive or any duel), one question
// with no points that shows the ruler; then the game they chose. Again any time: the rules' "🎓 שאלת אימון".
const AM_TUT = { id: 'tut', q: 'כמה ימים יש בשנה (לא מעוברת)?', a: 365, u: 'ימים', t: 'n', tut: 1, st: 10, stA: 365 };
function amTutorial(then) {
  const q = Object.assign({}, AM_TUT), done = () => { const x = amSt(); if (!x.tut) { x.tut = 1; save(); } then(); };
  $('amVsBoard').hidden = true; $('amWaitNote').textContent = '';
  $('amNo').textContent = '🎓 שאלת אימון - בלי נקודות'; $('amScore').textContent = '0';
  amAsk(q, Date.now() + 120000, (v) => {
    if (v == null) { done(); return; }
    setTimeout(() => {
      if ($('amvPlay').hidden) return;
      amReveal(q, { v, p: amPts(q, v), o: amOver(q, v) ? 1 : 0 }, null, 0, '🎓 שאלת אימון');
      $('amRNext').hidden = false; $('amRNext').textContent = '▶ הבנתי - למשחק!';
      $('amRNext').onclick = done;
    }, 650);
  });
  show('amvPlay');
}
const amFirst = (then) => (amSt().tut ? then() : amTutorial(then));
$('amTutBtn').onclick = () => amTutorial(() => go('amv'));
function amStatPost(q, v, p, d) { S.pend.push({ tp: 'shamq-' + q.id, m: { v, p, d: d || 0 } }); save(); flush(); }
function amSolo(v) {
  const g = AMG, q = amQ(g.ids[g.i]), p = amPts(q, v), o = amOver(q, v) ? 1 : 0;
  g.res.push({ id: q.id, v, p, o });
  amSt().seen[q.id] = Date.now();
  if (g.kind !== 'arch' && g.kind !== 'rep') amStatPost(q, v, p, g.kind === 'day' ? g.day : 0);
  g.i++; save();
  const no = (g.kind === 'day' ? 'יומי #' + g.day + ' · ' : '') + 'שאלה ' + g.i + '/' + g.ids.length, total = g.res.reduce((s, r) => s + r.p, 0);
  setTimeout(() => {   // a moment to see the locked number
    if (AMG !== g || $('amvPlay').hidden) return;
    amReveal(q, { v, p, o }, null, total, no);
    $('amRNext').hidden = false;
    $('amRNext').textContent = g.i < g.ids.length ? '▶ לשאלה הבאה' : '🏁 לתוצאה';
    $('amRNext').onclick = () => (g.i < g.ids.length ? amShowQ() : amEnd());
  }, 650);
}
async function amStatsOf(q) {   // the other players' stops on this question (cached for 2 minutes)
  const c = AM.stats[q.id];
  if (c && Date.now() - c.at < 120000) return c.list;
  const msgs = await lbRead('shamq-' + q.id), seen = new Set(), list = [];
  for (const o of msgs || []) {
    if (o.u === S.fb.u || seen.has(o.u)) continue;
    seen.add(o.u);
    const v = o.v == null || !Number.isFinite(+o.v) ? null : +o.v;
    list.push({ v, p: amPts(q, v), o: amOver(q, v) ? 1 : 0 });
  }
  AM.stats[q.id] = { at: Date.now(), list };
  return list;
}
function amLine(q, others, mine) {   // a number line: the answer (pin), the red zone past it, my stop, the others' stops (dots)
  const vals = [q.a, amStartOf(q)];
  for (const r of others.concat(mine ? [mine] : [])) if (r && r.v != null && Number.isFinite(r.v)) vals.push(r.v);
  const log = q.t !== 'y' && vals.every((v) => v > 0);
  const f = log ? Math.log : (v) => v;
  let lo = Math.min(...vals), hi = Math.max(...vals, q.t === 'y' ? q.a + 6 : q.a * 1.3);
  if (log) { lo = Math.max(lo, q.a / 10000); hi = Math.min(hi, q.a * 1000); lo /= 1.15; hi *= 1.1; }
  else { const pad = Math.max(2, (hi - lo) * 0.05); lo -= pad; hi += pad; }
  const A = f(lo), B = f(hi), X = (v) => Math.max(0, Math.min(100, 100 * (f(Math.min(Math.max(v, lo), hi)) - A) / ((B - A) || 1)));
  let h = '<div class="ax"></div>' + `<div class="over" style="left:${X(q.a)}%"></div>`;
  others.slice(0, 40).forEach((r, k) => { if (r.v != null && Number.isFinite(r.v)) h += `<div class="o" style="left:${X(r.v)}%;top:${10 + (k % 6) * 4}px"></div>`; });
  if (mine && mine.v != null) h += `<div class="me ${mine.o ? 'miss' : ''}" style="left:${X(mine.v)}%"><i></i></div>`;
  h += `<div class="pin" style="left:${X(q.a)}%"><i></i><b>${esc(amFmt(q, q.a))}</b></div>`;
  const lab = (v) => amFmt(q, q.t === 'y' || Number.isInteger(q.a) ? Math.max(0, Math.round(+Number(v).toPrecision(2))) : +Number(v).toPrecision(2));   // the ends of the line: 2 digits are enough
  h += `<span class="lab" style="left:0">${esc(lab(lo))}</span><span class="lab" style="right:0">${esc(lab(hi))}</span>`;
  return h;
}
function amStopText(q, r) {   // "stopped at 1940 · you could have held 8 more"
  if (r.v == null) return '';
  const d = q.a - r.v, yrs = Math.abs(Math.round(d)), gap = q.t === 'y' ? (yrs === 1 ? 'שנה אחת' : yrs === 2 ? 'שנתיים' : yrs + ' שנים') : amFmt(q, +Math.abs(d).toPrecision(4));
  return 'עצרתם על ' + amFmt(q, r.v) + (r.p >= AM_BUL ? (d ? ' · מספיק קרוב לבול!' : '') : r.o ? ' · עברתם ב-' + gap + ' - יותר מדי' : d < 0 ? ' · עברתם ב-' + gap + ' - עדיין קרוב' : ' · אפשר היה להחזיק עוד ' + gap);
}
function amReveal(q, mine, players, total, no) {
  $('amRNo').textContent = no; $('amRScore').textContent = total;
  $('amRQ').textContent = q.q;
  $('amRAns').textContent = amFmt(q, q.a) + (q.u ? ' ' + q.u : '');
  $('amRPts').className = 'ambig ' + (mine.o ? 'z' : mine.p >= AM_BUL ? 'b' : mine.p > 0 ? 'g' : 'z');
  $('amRPts').textContent = mine.v == null ? 'לא נענתה · 0' : mine.o ? '💥 עברתם · 0' : mine.p >= AM_BUL ? '🎯 בול! +' + mine.p : '+' + mine.p;
  $('amRMine').textContent = amStopText(q, mine);
  const sec = $('amvRev');
  sec.classList.remove('ambust');
  if (mine.o) { void sec.offsetWidth; sec.classList.add('ambust'); try { if (navigator.vibrate) navigator.vibrate([60, 40, 60]); } catch (x) { /* no vibration */ } }
  $('amRPlayers').hidden = !players;
  if (players) {
    $('amRPlayers').innerHTML = players.map((x) => `<div class="it"><span class="t">${esc(x.n)}${x.me ? ' (אתם)' : ''}<small>${x.v == null ? 'לא ענה/תה' : 'עצר/ה על ' + esc(amFmt(q, x.v))}</small></span><span class="p">${amEmoji(x.p, x.o)} +${x.p}</span></div>`).join('');
    $('amRLine').innerHTML = amLine(q, players.filter((x) => !x.me), mine);
    $('amRStats').textContent = '';
  } else {
    $('amRLine').innerHTML = amLine(q, [], mine);
    if (q.tut) { $('amRStats').textContent = 'ככה זה עובד בכל שאלה: הסרגל זז באותו קצב, ואתם מחליטים מתי לעזוב 🙂'; show('amvRev'); return; }
    $('amRStats').textContent = 'בודקים איך הלך לשאר השחקנים...';
    amStatsOf(q).then((list) => {
      if ($('amRQ').textContent !== q.q) return;
      $('amRLine').innerHTML = amLine(q, list, mine);
      if (!list.length) { $('amRStats').textContent = 'אתם הראשונים לענות על השאלה הזאת 🥇'; return; }
      const over = list.filter((x) => x.o).length, beat = list.filter((x) => x.p < mine.p).length;
      $('amRStats').textContent = `מתוך ${list.length} שחקנים: ${Math.round(100 * over / list.length)}% עברו בהרבה 💥 · ממוצע ${Math.round(list.reduce((s, x) => s + x.p, 0) / list.length)} נק׳` + (mine.p > 0 ? ` · עקפתם ${Math.round(100 * beat / list.length)}%` : '');
    });
  }
  show('amvRev');
}
function amEnd() {
  const g = AMG, x = amSt(), score = g.res.reduce((s, r) => s + r.p, 0), done = { score, res: g.res.slice(), at: Date.now() };
  x.cur = null;
  if (g.kind === 'day' && !x.days[g.day]) {
    x.days[g.day] = done;
    const n = S.name || '';
    S.pend.push({ tp: 'sham-d' + g.day, m: { s: score, n } }, { tp: 'sham-all', m: { d: g.day, s: score, n } });
    flush();
  }
  if (g.kind === 'arch') x.arch[g.day] = done;
  if (g.kind === 'pr' && score > (x.best || 0)) x.best = score;
  save();
  amShowEnd(done, g.kind, g.day);
  if (typeof afterGameAd === 'function') afterGameAd();
}
function amShowEnd(done, kind, day) {
  $('amEMode').textContent = kind === 'day' ? 'האתגר היומי #' + day : kind === 'arch' ? 'ארכיון: יום #' + day : kind === 'rep' ? '🔁 שוב: יום #' + day : '♾️ אימון';
  $('amETotal').textContent = done.score + ' / ' + AM_MAX;
  $('amEGrid').textContent = done.res.map((r) => amEmoji(r.p, r.o)).join('');
  const safe = done.res.filter((r) => r.p > 0).length, bul = done.res.filter((r) => r.p >= AM_BUL).length;
  $('amENote').textContent = `קיבלתם נקודות ב-${safe} מתוך ${done.res.length}` + (bul ? ' · 🎯 ' + bul + ' בול' : '') + (kind === 'day' && amStreak() > 1 ? ' · 🔥 רצף ' + amStreak() + ' ימים' : '');
  $('amEList').innerHTML = done.res.map((r) => { const q = amQ(r.id) || { q: '?', t: 'n', a: NaN }; return `<div class="it"><span class="t">${esc(q.q)}<small>תשובה: ${esc(amFmt(q, q.a))}${q.u ? ' ' + esc(q.u) : ''} · ${r.v == null ? 'לא נענתה' : 'עצרתם על ' + esc(amFmt(q, r.v))}</small></span><span class="p">${amEmoji(r.p, r.o)} +${r.p}</span></div>`; }).join('');
  $('amEShare').hidden = kind === 'pr';
  $('amEShare').onclick = () => amShare(done, kind === 'rep' ? 'arch' : kind, day);
  $('amEAgain').textContent = kind === 'pr' ? '♾️ עוד אימון' : kind === 'arch' || kind === 'rep' ? '📚 לארכיון' : '♾️ לאימון חופשי';
  $('amEAgain').onclick = () => (kind === 'arch' || kind === 'rep' ? go('amvArch') : amStart('pr'));
  $('amERep').hidden = kind === 'pr' || !(day < amDay());   // v118 (Tom): replay an archive day - the same questions, nothing saved, the first result stays
  $('amERep').onclick = () => amStart('rep', day);
  $('amEBoard').onclick = () => { AM.tab = kind === 'day' ? 'day' : 'all'; go('amvBoard'); };
  show('amvEnd');
}
async function amShare(done, kind, day) {
  const text = `⏳ עד מתי (וכמה עוד) ${kind === 'day' ? '#' + day : 'ארכיון #' + day}\n${done.res.map((r) => amEmoji(r.p, r.o)).join('')} ${done.score}/${AM_MAX}\n${location.origin + location.pathname}#amv`;
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('התוצאה הועתקה'); } catch (e) { prompt('העתיקו:', text); }
}

// ---------- boards and the archive ----------
async function amRenderBoard() {
  ['day', 'all', 'vs'].forEach((t) => $('ambTab-' + t).classList.toggle('on', AM.tab === t));
  $('ambList').innerHTML = '<div class="lbrow"><span class="t">טוענים...</span></div>';
  const tab = AM.tab, d = amDay();
  await namesLoad();
  const msgs = await lbRead(tab === 'day' ? 'sham-d' + d : tab === 'all' ? 'sham-all' : 'sham-vs');
  if (tab !== AM.tab) return;
  if (!msgs) { $('ambList').innerHTML = '<div class="lbrow"><span class="t">אין חיבור לאינטרנט</span></div>'; return; }
  const P = new Map(), nm = (o) => String(o.n || '').slice(0, 16);
  if (tab === 'day') {
    for (const o of msgs) if (!P.has(o.u) && +o.s >= 0 && +o.s <= AM_MAX) P.set(o.u, { n: nm(o), v: +o.s });
    $('ambNote').textContent = 'האתגר היומי #' + d + ' - הניקוד של המשחק הראשון של כל שחקן';
  } else if (tab === 'all') {
    const seen = new Set();
    for (const o of msgs) {
      const k = o.u + '/' + o.d;
      if (!(+o.d > 0) || !(+o.s >= 0 && +o.s <= AM_MAX) || seen.has(k)) continue;
      seen.add(k);
      const x = P.get(o.u) || { v: 0, days: 0 };
      x.v += +o.s; x.days++; if (o.n) x.n = nm(o); P.set(o.u, x);
    }
    $('ambNote').textContent = 'כל הנקודות מכל האתגרים היומיים';
  } else {
    for (const o of msgs) {
      const x = P.get(o.u) || { v: 0, games: 0 };
      if (o.r === 'w') x.v++;
      if (['w', 'l', 'd'].includes(o.r)) x.games++;
      if (o.n) x.n = nm(o); P.set(o.u, x);
    }
    $('ambNote').textContent = 'ניצחונות בדו-קרבות עד מתי';
  }
  const rows = [...P.entries()].map(([u, x]) => ({ u, ...x, n: x.n || 'שחקן' })).filter((x) => tab !== 'vs' || x.games).sort((a, b) => b.v - a.v);
  const meI = rows.findIndex((x) => x.u === S.fb.u);
  $('ambMe').textContent = meI >= 0 ? 'המקום שלך: ' + (meI + 1) + ' מתוך ' + rows.length : rows.length + ' שחקנים';
  const row = (x, i) => `<div class="lbrow ${x.u === S.fb.u ? 'me' : ''}"><span class="n">${MEDAL[i] || i + 1}</span><span class="t">${esc(boardName(x))}${x.u === S.fb.u ? ' (אתם)' : ''}` +
    (tab === 'all' ? ` <small style="color:var(--dim)">· ${x.days} ימים</small>` : tab === 'vs' ? ` <small style="color:var(--dim)">· ${x.games} משחקים</small>` : '') +
    `</span><span class="v">${x.v}${tab === 'vs' ? ' 🏆' : ' נק׳'}</span></div>`;
  let html = rows.slice(0, 50).map(row).join('');
  if (meI >= 50) html += '<div class="lbrow"><span class="t" style="text-align:center">...</span></div>' + row(rows[meI], meI);
  $('ambList').innerHTML = html || '<div class="lbrow"><span class="t">עוד אין תוצאות - היו הראשונים!</span></div>';
}
['day', 'all', 'vs'].forEach((t) => { $('ambTab-' + t).onclick = () => { AM.tab = t; amRenderBoard(); }; });
function amRenderArch() {
  const x = amSt(), today = amDay(), rows = [];
  for (let d = today - 1; d >= 1; d--) {
    const own = x.days[d] || x.arch[d], cur = x.cur && x.cur.kind === 'arch' && x.cur.day === d;
    rows.push(`<button class="it" data-d="${d}"><span class="t">יום #${d}<small>${esc(amDailyIds(d).slice(0, 2).map((id) => amQ(id).q).join(' · '))}...</small></span>` +
      `<span class="st" style="color:${own ? 'var(--good)' : 'var(--gold)'}">${own ? own.score + ' נק׳' + (x.days[d] ? '' : ' 📚') : cur ? '▶ המשך' : '▶ לשחק'}</span></button>`);
  }
  $('amArchList').innerHTML = rows.join('') || '<div class="it">עוד אין ימים קודמים - המשחק התחיל היום</div>';
  $('amArchList').querySelectorAll('button[data-d]').forEach((b) => {
    const d = +b.dataset.d;
    b.onclick = () => { const own = x.days[d] || x.arch[d]; if (own) amShowEnd(own, x.days[d] ? 'day' : 'arch', d); else amStart('arch', d); };
  });
}

// ---------- online duel ----------
// Copied from מטווח's duel (mataveh.js). A room is /t/shav-<code>. host {ty:'host', n, grp}; players {ty:'join', n}; host {ty:'start', qs: the 7 questions
// themselves [{id, q, a, u, t}], players: [{u, n}]} (1-on-1: on the first join; a room with friends: when the host
// presses start, 2-20 players). Answers {ty:'ans', i, v} (v = the locked number, null = no answer); points are counted
// from v on every phone. Question i: starts AM_REV after question i-1 ended (or 3.5 s after the start); it ends when everyone
// answered, or AM_SEC + AM_HOLD + 3 s after it started (a silent player gets 0) - all by server time, so every phone runs the
// same schedule. {ty:'next', code} = a rematch room. Quick match: the list /t/shalobby, like Block Duel's.
let AV = null;
const avNow = () => Date.now() + (CLK.off || 0);
const avName = () => (S.name || '').trim() || 'שחקן ' + (S.fb.u || 'xyz').slice(-3).toUpperCase();
function amBusy() { return !!(AV && AV.st.start && !AV.over && AV.st.start.players.some((p) => p.u === AV.me)); }
function amGroupCode() { return AV && AV.grp && !AV.over && !AV.dead && !AV.st.start && AV.st.host ? AV.code : ''; }
function avStop() {
  if (!AV) return;
  const v = AV;
  v.dead = true; clearTimeout(v.poll); clearInterval(v.iv); clearInterval(v.lobbyT);
  if (v.lobbyT && !v.st.start) post('shalobby', { ty: 'gone', code: v.code });
  if (AMA && AMA.duel === v) { clearInterval(AMA.t); cancelAnimationFrame(AMA.raf); }
  AV = null;
}
function avOpen(code, host, grp) {
  avStop();
  const v = AV = { code, topic: 'shav-' + code, host, grp: !!grp, me: S.fb.u, msgs: new Set(), pk: '', st: { host: null, joins: [], start: null, ans: {}, next: '' }, view: '', dead: false, over: false, sent: {}, kicked: new Set() };
  const poll = async () => {
    if (v.dead) return;
    try {
      const r = await fbCall('/t/' + v.topic + '.json?orderBy=%22%24key%22' + (v.pk ? '&startAt=%22' + encodeURIComponent(v.pk) + '%22' : ''));
      if (r.ok) { const j = (await r.json()) || {}; for (const k of Object.keys(j).sort()) { avTake(v, k, j[k]); if (k > v.pk) v.pk = k; } v.loaded = true; }
    } catch (e) { /* next round */ }
    v.poll = setTimeout(poll, window.SHAL_FETCH ? 250 : 800);
  };
  poll();
  v.iv = setInterval(avTick, 250);
  return v;
}
function avTake(v, k, m) {
  if (v !== AV || v.msgs.has(k) || !m || typeof m.m !== 'string') return;
  v.msgs.add(k);
  let o; try { o = JSON.parse(m.m); } catch (e) { return; }
  if (!o || typeof o !== 'object') return;
  o.u = m.u; o.t = +m.t || 0; o.k = k;
  const st = v.st;
  if (o.ty === 'host' && !st.host) st.host = o;
  else if (o.ty === 'join' && st.host && o.u !== st.host.u && !st.joins.some((x) => x.u === o.u) && !v.kicked.has(o.u)) st.joins.push(o);
  else if (o.ty === 'start' && !st.start && st.host && o.u === st.host.u && Array.isArray(o.qs) && Array.isArray(o.players)) {
    o.qs = o.qs.slice(0, AM_PER).filter((q) => q && typeof q.q === 'string' && Number.isFinite(+q.a)).map((q) => ({ id: String(q.id), q: q.q.slice(0, 140), a: +q.a, u: String(q.u || '').slice(0, 20), t: q.t === 'y' ? 'y' : 'n' }));
    o.players = o.players.slice(0, ROOM_MAX).map((p) => ({ u: String(p && p.u || ''), n: nm16(p && p.n) })).filter((p) => p.u);
    st.start = o;
  } else if (o.ty === 'ans' && Number.isInteger(o.i) && o.i >= 0 && o.i < AM_PER) {
    const a = st.ans[o.i] || (st.ans[o.i] = {});
    if (!a[o.u]) a[o.u] = o;
  } else if (o.ty === 'next' && /^[A-Z0-9]{5}$/.test(o.code) && o.u !== v.me) st.next = o.code;
  else if (o.ty === 'kick') kickOk(v.topic, o).then((ok) => {   // an admin removed a player: out of every list of this room
    if (!ok || AV !== v) return;
    v.kicked.add(o.who);
    st.joins = st.joins.filter((x) => x.u !== o.who);
    if (st.start) st.start.players = st.start.players.filter((x) => x.u !== o.who || x.u === v.me);
    v.lobbySig = ''; avTick();
  });
}
async function avSend(o) {
  const v = AV;
  for (let k = 0; k < 4 && v && !v.dead; k++) {
    const t0 = Date.now(), key = await post(v.topic, o);
    if (key) { if (typeof key === 'string') clockFrom(key, t0, Date.now()); return true; }
    await new Promise((r) => setTimeout(r, 700));
  }
  return false;
}
const avPts = (q, a) => (a && a.v != null ? amPts(q, +a.v) : 0);
const avOver = (q, a) => (a && a.v != null && amOver(q, +a.v) ? 1 : 0);
function avScores(upto) {   // { uid: points } over questions 0..upto-1
  const st = AV.st, out = {};
  for (const p of st.start.players) { out[p.u] = 0; for (let i = 0; i < upto; i++) out[p.u] += avPts(st.start.qs[i], (st.ans[i] || {})[p.u]); }
  return out;
}
function avTick() {
  const v = AV;
  if (!v || v.dead) return;
  const st = v.st;
  if (['amvWait', 'amvPlay', 'amvRev', 'amvEnd'].every((id) => $(id).hidden)) { avStop(); return; }   // the player left the duel screens
  if (v.kicked.has(v.me) && !v.over) { v.over = true; avMsg('🥾 מנהל/ת הוציא/ה אותך מהמשחק'); return; }
  if (!st.start) {   // before the game
    if (st.host && v.host && !v.grp && st.joins.length && !v.starting) {   // 1-on-1: start with the first player who joins
      v.starting = true;
      const qs = amFresh(AM_PER).map((id) => { const q = amQ(id); return { id: q.id, q: q.q, a: q.a, u: q.u, t: q.t }; });
      avSend({ ty: 'start', qs, players: [{ u: v.me, n: avName() }, { u: st.joins[0].u, n: nm16(st.joins[0].n) }] });
    }
    if (v.grp && st.host) avLobby();
    return;
  }
  const S0 = st.start;
  if (!S0.players.some((p) => p.u === v.me)) { if (!v.over) { v.over = true; if (v.onFull) v.onFull(); else avMsg('המשחק בחדר הזה כבר התחיל'); } return; }
  if (v.onStart) { const f = v.onStart; v.onStart = null; f(); }
  if (v.lobbyT) { clearInterval(v.lobbyT); v.lobbyT = 0; post('shalobby', { ty: 'gone', code: v.code }); }
  const now = avNow(), P = S0.players.map((p) => p.u), n = S0.qs.length;
  let at = S0.t + 3500;
  for (let i = 0; i < n; i++) {
    const a = st.ans[i] || {}, all = P.every((u) => a[u]);
    if (now < at) return i === 0 ? avCount(at) : avShowRev(i - 1, at);
    const end = all ? Math.max(at, ...P.map((u) => a[u].t)) : at + (AM_SEC + AM_HOLD) * 1000 + AM_GRACE;
    if (!all && now < end) return avShowQ(i, at);
    at = end + AM_REV;
    if (i === n - 1 && now < at) return avShowRev(i, at);
  }
  avEnd();
}
function avCount(at) {
  if (AV.view !== 'c') {
    AV.view = 'c';
    const P = AV.st.start.players;
    avWait(P.length === 2 ? '⚔️ ' + P[0].n + ' נגד ' + P[1].n : '👥 ' + P.length + ' שחקנים', P.map((p) => p.n).join(' · '), '');
  }
  $('amwText').textContent = 'מתחילים בעוד ' + Math.max(1, Math.ceil((at - avNow()) / 1000)) + '...';
}
function avBoardChips(upto) {
  const sc = avScores(upto), P = AV.st.start.players.slice().sort((a, b) => sc[b.u] - sc[a.u]);
  return P.map((p) => `<span class="vchip ${p.u === AV.me ? 'me' : ''}">${esc(p.n)} <b>${sc[p.u]}</b></span>`).join('');
}
function avShowQ(i, at) {
  const v = AV, q = v.st.start.qs[i], mine = (v.st.ans[i] || {})[v.me];
  if (v.view !== 'q' + i) {
    v.view = 'q' + i;
    $('amNo').textContent = '⚔️ שאלה ' + (i + 1) + '/' + v.st.start.qs.length;
    $('amScore').textContent = avScores(i)[v.me];
    $('amVsBoard').hidden = false; $('amVsBoard').innerHTML = avBoardChips(i);
    const end = at + AM_SEC * 1000 - (CLK.off || 0);   // the time to press by, on this phone's clock
    amAsk(q, end, (x) => { if (!v.sent[i]) { v.sent[i] = true; avSend({ ty: 'ans', i, v: x }); } });
    AMA.duel = v;
    show('amvPlay');
    if (mine) { AMA.done = true; clearInterval(AMA.t); $('amHold').disabled = $('amSkip').disabled = true; $('amHold').textContent = mine.v == null ? '⏱ לא נענתה' : '🔒 ' + amFmt(q, +mine.v); $('amHint').textContent = ''; }
  }
  if (AMA && AMA.done) {
    const a = v.st.ans[i] || {}, left = v.st.start.players.filter((p) => !a[p.u] && p.u !== v.me).map((p) => p.n);
    const lefts = (at + (AM_SEC + AM_HOLD) * 1000 - avNow());
    amClock(lefts);
    $('amWaitNote').textContent = left.length ? '⏳ ממתינים ל' + left.join(', ') + ' · עוד ' + Math.max(0, Math.ceil(lefts / 1000)) + ' שנ׳' : '';
    $('amSkip').hidden = true;
  }
}
function avShowRev(i, until) {
  const v = AV, st = v.st, q = st.start.qs[i];
  if (v.view !== 'r' + i) {
    v.view = 'r' + i;
    clearInterval(AMA && AMA.t);
    const a = st.ans[i] || {}, rows = st.start.players.map((p) => { const x = a[p.u], val = x && x.v != null && Number.isFinite(+x.v) ? +x.v : null; return { n: p.n, me: p.u === v.me, v: val, p: amPts(q, val), o: amOver(q, val) ? 1 : 0 }; })
      .sort((x, y) => y.p - x.p);
    const mine = rows.find((x) => x.me) || { v: null, p: 0, o: 0 };
    amReveal(q, mine, rows, avScores(i + 1)[v.me], '⚔️ שאלה ' + (i + 1) + '/' + st.start.qs.length);
    if (mine.v != null) amSt().seen[q.id] = Date.now();
  }
  $('amRNext').hidden = false;
  $('amRNext').onclick = null;
  $('amRNext').textContent = (i + 1 < st.start.qs.length ? 'השאלה הבאה בעוד ' : 'התוצאה בעוד ') + Math.max(1, Math.ceil((until - avNow()) / 1000)) + '...';
}
function avEnd() {
  const v = AV;
  if (v.view === 'end') return;
  v.view = 'end'; v.over = true;
  const st = v.st, sc = avScores(st.start.qs.length), P = st.start.players.slice().sort((a, b) => sc[b.u] - sc[a.u]);
  const top = sc[P[0].u], firsts = P.filter((p) => sc[p.u] === top).length, mineS = sc[v.me];
  const res = mineS === top ? (firsts === 1 ? 'w' : 'd') : 'l';
  const x = amSt(); x.vs[res]++; save();
  S.pend.push({ tp: 'sham-vs', m: { r: res, n: S.name || '' } }); flush();
  $('amEMode').textContent = res === 'w' ? '🏆 ניצחתם!' : res === 'd' ? '🤝 תיקו!' : '😅 הפסדתם הפעם';
  $('amETotal').textContent = mineS + ' נק׳';
  $('amEGrid').textContent = st.start.qs.map((q, i) => { const x = (st.ans[i] || {})[v.me]; return amEmoji(avPts(q, x), avOver(q, x)); }).join('');
  $('amENote').textContent = '';
  $('amENote').innerHTML = '<div class="list">' + h2hResults('amv', mineS, st.start.players.filter((p) => p.u !== v.me).map((p) => ({ u: p.u, n: p.n, s: sc[p.u] }))) + '</div>';
  let place = 0;
  $('amEList').innerHTML = P.map((p, k) => { if (k === 0 || sc[p.u] !== sc[P[k - 1].u]) place = k; return `<div class="it"><span class="t">${MEDAL[place] || place + 1 + '.'} ${esc(p.n)}${p.u === v.me ? ' (אתם)' : ''}</span><span class="p">${sc[p.u]}</span></div>`; }).join('');
  $('amEShare').hidden = true;
  $('amEAgain').textContent = '🔁 משחק חוזר';
  $('amEAgain').onclick = avRematch;
  $('amEBoard').onclick = () => { AM.tab = 'vs'; avStop(); go('amvBoard'); };
  show('amvEnd');
  const watchNext = setInterval(() => {   // someone opened a rematch room: say so on the button
    if (AV !== v || $('amvEnd').hidden) { clearInterval(watchNext); return; }
    if (st.next) $('amEAgain').textContent = '🔁 הצטרפו למשחק החוזר!';
  }, 500);
  if (typeof afterGameAd === 'function') afterGameAd();
}
async function avRematch() {
  const v = AV;
  if (v && v.st.next) { const c = v.st.next; return amJoinCode(c); }
  const code = rid(5), grp = v ? v.grp : false;
  if (v) await avSend({ ty: 'next', code });
  await avHost(grp, code);
}
function avMsg(t) { avStop(); go('amvVs'); $('amVsMsg').textContent = t; }
function avWait(title, text, code) {
  $('amwTitle').textContent = title; $('amwText').textContent = text;
  $('amwCode').hidden = !code; $('amwCode').textContent = code || '';
  $('amwShare').hidden = !code; $('amwInv').hidden = true; $('amwPlayers').hidden = true; $('amwStart').hidden = true;
  show('amvWait');
}
function avLobby() {   // a room with friends before the start
  const v = AV, st = v.st, lobby = [st.host].concat(st.joins).slice(0, ROOM_MAX), host = st.host.u === v.me;
  if (!host && !lobby.some((m) => m.u === v.me) && st.joins.some((m) => m.u === v.me)) { avMsg('החדר ' + v.code + ' מלא (' + ROOM_MAX + ' שחקנים)'); return; }   // came in after the room filled up
  const sig = lobby.map((m) => m.u).join() + host;
  if (v.view === 'lobby' && v.lobbySig === sig) return;
  v.view = 'lobby'; v.lobbySig = sig;
  avWait('👥 חדר עד מתי', host ? 'שלחו את הקישור או את הקוד לחברים, או הזמינו מי שמחובר. כשכולם בפנים - מתחילים.' : 'אתם בחדר! ממתינים שהמארח/ת יתחיל/תתחיל.', v.code);
  $('amwInv').hidden = lobby.length >= ROOM_MAX;
  $('amwPlayers').hidden = false;
  $('amwPlayers').innerHTML = roomPlayersHtml(lobby, v.me, (m) => nm16(m.n));
  $('amwStart').hidden = !host;
  $('amwStart').disabled = lobby.length < 2;
  $('amwStart').textContent = lobby.length < 2 ? 'ממתינים לשחקן נוסף...' : '▶ התחלת המשחק (' + lobby.length + ' שחקנים)';
}
$('amwStart').onclick = () => {
  const v = AV;
  if (!v || v.starting || !v.st.host || v.st.host.u !== v.me) return;
  const lobby = [v.st.host].concat(v.st.joins).slice(0, ROOM_MAX);
  if (lobby.length < 2) return;
  v.starting = true; $('amwStart').disabled = true;
  const qs = amFresh(AM_PER).map((id) => { const q = amQ(id); return { id: q.id, q: q.q, a: q.a, u: q.u, t: q.t }; });
  avSend({ ty: 'start', qs, players: lobby.map((m) => ({ u: m.u, n: nm16(m.n) })) });
};
$('amwInv').onclick = () => { if (!S.name) return toast('קודם בוחרים שם'); chatOpen('on'); };
$('amwShare').onclick = async () => {
  const code = $('amwCode').textContent, link = location.origin + location.pathname + '#amv=' + code;
  const text = '⏳ בואו לשחק עד מתי (וכמה עוד)! קוד החדר: ' + code + '\n' + link;
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('הקישור הועתק'); } catch (e) { prompt('העתיקו:', text); }
};
$('amwBack').onclick = () => { AM.qtok++; avStop(); go('amvVs'); };
async function avHost(grp, code) {
  try { await fbTok(); } catch (e) { avMsg('אין חיבור לאינטרנט'); return null; }
  code = code || rid(5);
  const v = avOpen(code, true, grp);
  await avSend({ ty: 'host', n: avName(), grp: grp ? 1 : 0 });
  if (AV !== v) return null;
  if (grp) { if (v.st.host) avLobby(); else avWait('👥 חדר עד מתי', 'פותחים חדר...', code); }   // the lobby comes with the room's first message
  else avWait('⚔️ חדר עד מתי', 'ממתינים ליריב. שלחו לחבר את הקוד או את הקישור:', code);
  return v;
}
function avTryJoin(code) {   // true when this player is in: a game started with them, or a room's lobby
  return new Promise(async (res) => {
    try { await fbTok(); } catch (e) { return res(false); }
    const v = avOpen(code, false, false), t0 = Date.now();
    let sent = false, done = false;
    const end = (ok) => { if (done) return; done = true; clearInterval(chk); res(ok); };
    v.onStart = () => end(true);
    v.onFull = () => end(false);
    const chk = setInterval(() => {
      if (AV !== v || v.dead) return end(false);
      const st = v.st;
      if (st.host && st.host.u === v.me) return end(false);
      if (st.host && !sent && !st.start) { sent = true; v.grp = !!st.host.grp; avSend({ ty: 'join', n: avName() }); }
      if (sent && v.grp && !st.start && st.joins.some((m) => m.u === v.me)) return end(true);
      if (Date.now() - t0 > 7000 && !st.start) { avStop(); end(false); }
    }, 150);
  });
}
async function amJoinCode(code) {
  if (!amSt().tut) return amTutorial(() => amJoinCode(code));   // links and accepted invites: the practice question first
  code = String(code || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{5}$/.test(code)) { go('amvVs'); $('amVsMsg').textContent = 'הקוד הוא 5 תווים'; return; }
  AM.qtok++;
  avWait('⏳ מצטרפים...', 'מתחברים לחדר ' + code, '');
  if (!(await avTryJoin(code))) avMsg('החדר ' + code + ' לא נמצא, כבר מלא, או שהמשחק כבר התחיל');
}
// quick match (the list /t/shalobby): join whoever has waited longest, or open a room and wait in the list
AM.qtok = 0;
async function amLobbyWaits() {
  try {
    const r = await fbCall('/t/shalobby.json?orderBy=%22%24key%22&limitToLast=30');
    if (!r.ok) return [];
    const j = (await r.json()) || {}, last = {};
    for (const k of Object.keys(j).sort()) { try { const o = JSON.parse(j[k].m); if (o && j[k].u) { o.u = j[k].u; o.t = +j[k].t || 0; last[o.u] = o; } } catch (e) { /* skip */ } }
    return Object.values(last).filter((o) => o.ty === 'wait' && o.u !== S.fb.u && /^[A-Z0-9]{5}$/.test(o.code) && Math.abs(avNow() - o.t) < 70000).sort((a, b) => (a.s || a.t) - (b.s || b.t));
  } catch (e) { return []; }
}
async function amQuick() {
  const tok = ++AM.qtok;
  avWait('🎲 מחפשים יריב...', 'בודקים מי מחכה עכשיו', '');
  try { await fbTok(); } catch (e) { return avMsg('אין חיבור לאינטרנט'); }
  const tried = new Set();
  for (const w of await amLobbyWaits()) {
    if (tok !== AM.qtok) return;
    if (tried.has(w.code)) continue;
    tried.add(w.code);
    $('amwText').textContent = 'מצטרפים ל' + nm16(w.n) + '...';
    if (await avTryJoin(w.code)) return;
  }
  if (tok !== AM.qtok) return;
  const v = await avHost(false);
  if (!v || tok !== AM.qtok) return;
  const since = avNow();
  const postWait = () => { if (AV === v && !v.st.start && tok === AM.qtok) post('shalobby', { ty: 'wait', code: v.code, n: avName(), s: since }); };
  const look = async () => {   // every 5 s: someone who started waiting before me? the newer one moves
    if (AV !== v || v.st.start || tok !== AM.qtok) return;
    const older = (await amLobbyWaits()).find((w) => ((w.s || w.t) < since || ((w.s || w.t) === since && w.u < S.fb.u)) && !tried.has(w.code));
    if (older && AV === v && !v.st.start && tok === AM.qtok) {
      tried.add(older.code);
      avStop();
      avWait('🎲 מחפשים יריב...', 'מצטרפים ל' + nm16(older.n) + '...', '');
      if (!(await avTryJoin(older.code)) && tok === AM.qtok) amQuick();
    }
  };
  let n = 0;
  v.lobbyT = setInterval(() => { if (++n % 4 === 0) postWait(); look(); }, 5000);
  postWait(); setTimeout(look, 1200);
  avWait('🎲 מחפשים יריב...', 'ממתינים לשחקן נוסף. אפשר גם להזמין חבר עם הקוד:', v.code);
}
async function amWaitCount() {
  if ($('amvVs').hidden) return;
  try { await fbTok(); } catch (e) { return; }
  const n = (await amLobbyWaits()).length;
  $('amVsWaitN').textContent = n ? '🟢 ' + (n === 1 ? 'שחקן/ית אחד/ת מחפש/ת יריב עכשיו' : n + ' מחפשים יריב עכשיו') : 'אף אחד לא מחפש יריב כרגע';
}
setInterval(() => { if (!$('amvVs').hidden && document.visibilityState === 'visible' && !DBOFF) amWaitCount(); }, 20000);
function amRenderVs() {
  const x = amSt();
  $('amVsName').value = S.name || '';
  $('amVsStats').textContent = '🏆 ' + x.vs.w + ' · ✖ ' + x.vs.l + ' · 🤝 ' + x.vs.d;
  $('amH2H').innerHTML = h2hList('amv');
  $('amVsMsg').textContent = '';
  amWaitCount();
}
$('amVsName').onchange = () => { const err = setName($('amVsName').value); if (err) { toast(err); $('amVsName').value = S.name || ''; } };
// a duel with a friend who is online: the invite shows up inside their game (inbox { ty: 'inv', gm: 'amv', code })
async function amInvite(u, n) {
  if (!amSt().tut) return amTutorial(() => amInvite(u, n));
  if (!S.name) return toast('קודם בוחרים שם');
  if (typeof chatClose === 'function') chatClose();
  AM.qtok++;
  avWait('⏳ הזמנה לדו-קרב', 'יוצרים חדר...', '');
  const v = await avHost(false);
  if (!v) return;
  const ok = await post('shin-' + u, { ty: 'inv', gm: 'amv', n: S.name, code: v.code });
  if (AV !== v) return;
  avWait('⏳ הזמנת את ' + nm16(n), ok ? 'ההזמנה הופיעה אצלו/ה במשחק. ממתינים לתשובה...' : 'ההזמנה לא נשלחה - אפשר לשלוח את הקוד', v.code);
  setTimeout(() => { if (AV === v && !v.st.start) $('amwText').textContent = nm16(n) + ' לא ענה/תה. אפשר לחכות, או לשלוח את הקוד למישהו אחר.'; }, 120000);
}
$('amInvOnBtn').onclick = () => { if (!S.name) return toast('קודם כותבים שם'); chatOpen('on'); };
$('amQuickBtn').onclick = () => { if (!S.name) return toast('קודם כותבים שם'); amFirst(() => amQuick()); };
$('amRoomBtn').onclick = () => { if (!S.name) return toast('קודם כותבים שם'); amFirst(() => { AM.qtok++; avWait('👥 חדר עד מתי', 'פותחים חדר...', ''); avHost(true); }); };
$('amJoinBtn').onclick = () => { if (!S.name) return toast('קודם כותבים שם'); amJoinCode($('amCode').value); };
$('amCode').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('amJoinBtn').click(); });

// ---------- admin: the questions (signed changes in /t/shamadm) ----------
function amRenderAdm() {
  const locked = !ADMQ.key, ed = AM.aq !== null;
  $('aaLock').hidden = !locked; $('aaMain').hidden = locked || ed; $('aaEd').hidden = locked || !ed;
  const all = AM.order.map((id) => AM.qs[id]);
  $('aaN').textContent = all.filter((q) => !q.off).length + ' שאלות';
  if (locked || ed) return;
  const f = norm($('aaFind').value || '');
  const list = all.filter((q) => !f || norm(q.q).includes(f) || q.id.includes(f)).slice().reverse().slice(0, 100);
  $('aaList').innerHTML = list.map((q) => `<div class="it" style="${q.off ? 'opacity:.55' : ''}"><span class="t">${esc(q.q)}<small>תשובה: ${esc(amFmt(q, q.a))}${q.u ? ' ' + esc(q.u) : ''} · ${q.t === 'y' ? 'שנה' : 'כמות'} · מתחיל מ-${esc(amFmt(q, amStartOf(q)))}${q.adm ? ' · ✏️ ' + esc(q.by || 'מנהל') : ''}${q.off ? ' · 🗑️ נמחקה' : ''}</small></span>` +
    (q.off ? `<button class="small" data-aaun="${esc(q.id)}">↩️ החזרה</button>` : `<button class="small" data-aaed="${esc(q.id)}">✏️</button>`) + '</div>').join('') || '<div class="it"><span class="t">לא נמצאו שאלות</span></div>';
}
function amAdmOpen(id) {
  AM.aq = id || '';
  const q = id && AM.qs[id];
  $('aaQ').value = q ? q.q : ''; $('aaA').value = q ? String(q.a) : ''; $('aaU').value = q ? q.u : ''; $('aaT').value = q ? q.t : 'n';
  $('aaDel').hidden = !q; $('aaFb').textContent = ''; aaPreview();
  amRenderAdm(); scrollTo(0, 0);
}
$('adAmBtn').onclick = () => { amAdmLoad().then(() => { if (!$('amvAdm').hidden) amRenderAdm(); }); go('amvAdm'); };
function aaPreview() {   // where the counter will start, for the answer typed
  const a = amNum($('aaA').value), t = $('aaT').value;
  if (!Number.isFinite(a) || (t === 'n' && a <= 0)) { $('aaStart').textContent = ''; return; }
  const q = { id: AM.aq || 'new', a, t };
  $('aaStart').textContent = 'המונה יתחיל מ-' + amFmt(q, amStartOf(q)) + (t === 'y' ? ' ויעלה 6 שנים בשנייה' : ' ויעלה פי 10 כל 4 שניות') + (AM.aq ? '' : ' (המספר המדויק נקבע בשמירה)');
}
$('aaA').addEventListener('input', aaPreview); $('aaT').addEventListener('change', aaPreview);
$('aaBack').onclick = () => { if (AM.aq !== null) { AM.aq = null; amRenderAdm(); } else go('admin'); };
$('aaFind').oninput = amRenderAdm;
$('aaNew').onclick = () => amAdmOpen('');
$('aaCancel').onclick = () => { AM.aq = null; amRenderAdm(); };
$('aaUnlock').onclick = async () => {
  $('aaLockFb').textContent = '...';
  const ok = await admqUnlock(S.admin || '', $('aaPass').value);
  $('aaPass').value = ''; $('aaLockFb').textContent = ok ? '' : 'הסיסמה לא נכונה';
  amRenderAdm();
};
$('aaList').addEventListener('click', async (e) => {
  const ed = e.target.closest('[data-aaed]'), un = e.target.closest('[data-aaun]');
  if (ed) amAdmOpen(ed.dataset.aaed);
  if (un) { un.disabled = true; const ok = await admqSend({ op: 'undel', id: un.dataset.aaun }, 'shamadm'); toast(ok ? '↩️ השאלה חזרה למשחק' : 'לא נשמר - בדקו את האינטרנט'); amRenderAdm(); }
});
$('aaSave').onclick = async () => {
  const q = $('aaQ').value.replace(/\s+/g, ' ').trim(), a = amNum($('aaA').value), u = $('aaU').value.trim(), t = $('aaT').value;
  if (q.length < 5) { $('aaFb').textContent = 'חסרה השאלה'; return; }
  if (!Number.isFinite(a)) { $('aaFb').textContent = 'התשובה צריכה להיות מספר'; return; }
  if (t === 'y' && !Number.isInteger(a)) { $('aaFb').textContent = 'שנה צריכה להיות מספר שלם'; return; }
  if (t === 'n' && a <= 0) { $('aaFb').textContent = 'בשאלת כמות התשובה צריכה להיות גדולה מ-0 (לשנים בחרו "שנה")'; return; }
  const id = AM.aq || 'm-' + Array.from({ length: 6 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 32)]).join('');
  $('aaSave').disabled = true; $('aaFb').textContent = 'שומרים...';
  const ok = await admqSend({ op: 'set', id, q, a, u, t }, 'shamadm');
  $('aaSave').disabled = false;
  if (!ok) { $('aaFb').textContent = 'לא נשמר - בדקו את האינטרנט'; return; }
  toast(AM.aq ? '✔ השאלה עודכנה לכולם' : '✔ השאלה נוספה למשחק'); AM.aq = null; amRenderAdm();
};
$('aaDel').onclick = async () => {
  const id = AM.aq;
  if (!id || !AM.qs[id] || !confirm('למחוק את השאלה "' + AM.qs[id].q + '"? (אפשר להחזיר אותה אחר כך)')) return;
  const ok = await admqSend({ op: 'del', id }, 'shamadm');
  if (!ok) { $('aaFb').textContent = 'לא נמחק - בדקו את האינטרנט'; return; }
  toast('🗑️ השאלה נמחקה'); AM.aq = null; amRenderAdm();
};

// read the admin changes when the site opens and every 20 minutes
amAdmLoad().then(() => { if (!$('amv').hidden) amRenderHome(); });
setInterval(() => { if (document.visibilityState === 'visible' && !DBOFF) amAdmLoad(); }, 20 * 60000);
if (typeof renderHub === 'function' && $('gAmSub')) amHubSub();
