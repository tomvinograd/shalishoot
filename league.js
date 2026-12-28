'use strict';
// ליגת היחידות (29 Dec 2026): every player picks a unit; the daily totals (today.js, /t/shtd-d<day> {s, k, n, un}) of all its
// players add up. A week is Sunday to Saturday (day 1 of the game was a Sunday). Only names from this list - no free text.
const LGU = [
  ['gol', '🌳', 'גולני'], ['giv', '🦊', 'גבעתי'], ['tzn', '🪂', 'צנחנים'], ['nah', '🌾', 'נח״ל'], ['kfi', '🦁', 'כפיר'], ['shi', '🛡️', 'שריון'],
  ['tot', '💥', 'תותחנים'], ['han', '🧨', 'הנדסה קרבית'], ['iis', '🔭', 'איסוף קרבי'], ['mgv', '🟢', 'מג״ב'], ['avi', '✈️', 'חיל האוויר'], ['yam', '⚓', 'חיל הים'],
  ['mod', '🧠', 'מודיעין'], ['tik', '💻', 'תקשוב'], ['log', '📦', 'לוגיסטיקה'], ['him', '🔧', 'חימוש'], ['ref', '🩺', 'רפואה'], ['hil', '🚨', 'פיקוד העורף'],
  ['hin', '📚', 'חינוך ונוער'], ['aka', '🎖️', 'משאבי אנוש ושלישות'], ['mtz', '🚓', 'משטרה צבאית'], ['mil', '🎒', 'מילואים'], ['gyu', '⏳', 'לפני גיוס'], ['yes', '🕍', 'בני ישיבות'], ['ezr', '🏖️', 'אזרחים'],
];
const lgU = (id) => LGU.find((x) => x[0] === id) || null;
const lgWeek = (d) => Math.floor((d - 1) / 7), lgFrom = (w) => w * 7 + 1;   // week 0 = days 1-7
const LG_FIRST = 31;   // the first day with totals

document.head.insertAdjacentHTML('beforeend', `<style>
.lgg { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } .lgg button { margin: 0; padding: 9px 6px; font-size: 15px; min-width: 0; } .lgg button.on { filter: brightness(1.5) saturate(1.3); }
.lgw { text-align: center; font-weight: 800; color: var(--gold); margin: 4px 0 10px; } .lgw:empty { display: none; }
.lgr { position: relative; display: flex; align-items: center; gap: 9px; border: 2px solid var(--line); border-radius: 12px; background: var(--card); padding: 6px 12px; margin: 0 0 6px; overflow: hidden; } .lgr u { position: absolute; inset: 0 0 0 auto; background: rgba(232, 195, 90, .16); text-decoration: none; } .lgr > * { position: relative; } .lgr u { position: absolute; }
.lgr i { font-style: normal; min-width: 24px; text-align: center; font-weight: 900; color: var(--dim); } .lgr b { flex: 1; font-size: 16px; } .lgr b small { display: block; color: var(--dim); font-weight: 500; font-size: 12px; } .lgr em { font-style: normal; font-weight: 900; color: var(--gold); font-size: 17px; } .lgr.me { border-color: var(--gold); }
</style>`);
document.body.insertAdjacentHTML('beforeend', `
<section id="lig" class="screen" hidden>
  <div class="top"><button class="small" id="lgBack">→ חזרה</button><span class="pill" id="lgLeft"></span></div>
  <h2 style="text-align:center">🏆 ליגת היחידות</h2>
  <div class="lgw" id="lgWin"></div>
  <p class="note" id="lgNote" style="text-align:center;margin:0 0 8px"></p>
  <div id="lgL"></div>
  <button class="big" id="lgPick"></button>
</section>
<section id="ligU" class="screen" hidden>
  <div class="top"><button class="small" id="lgUBack">→ חזרה</button></div>
  <h2 style="text-align:center">🪖 באיזו יחידה אתם?</h2>
  <p class="note" style="text-align:center;margin:0 0 8px">הנקודות היומיות שלכם נוספות ליחידה. בחרו גם אם השתחררתם</p>
  <div class="lgg" id="lgG"></div>
</section>`);

// one day: { unit: [points, players] }. A day that is over is kept on the phone, so it is downloaded once.
async function lgDay(d) {
  const t = todayNo(); if (d < LG_FIRST || d > t) return {};
  if (!S.lgC || typeof S.lgC !== 'object') S.lgC = {};
  if (S.lgC[d]) return S.lgC[d];
  const msgs = await lbRead('shtd-d' + d); if (!msgs) return null;
  const P = new Map(), out = {};
  for (const o of msgs) if (Number.isFinite(+o.s)) P.set(o.u, o);
  for (const o of P.values()) { if (!lgU(o.un)) continue; const x = out[o.un] || (out[o.un] = [0, 0]); x[0] += Math.max(0, Math.min(TDG.length * 100, Math.round(+o.s))); x[1]++; }
  if (d < t - 1) { S.lgC[d] = out; for (const k of Object.keys(S.lgC)) if (+k < t - 16) delete S.lgC[k]; save(); }   // yesterday may still get a late result
  return out;
}
async function lgTable(w) {   // [{ id, s, n }] of a week, best first; null = no network
  const D = await Promise.all([0, 1, 2, 3, 4, 5, 6].map((k) => lgDay(lgFrom(w) + k)));
  if (D.some((x) => !x)) return null;
  const T = {};
  for (const x of D) for (const [u, [s, n]] of Object.entries(x)) { const q = T[u] || (T[u] = { id: u, s: 0, n: 0 }); q.s += s; q.n = Math.max(q.n, n); }
  return Object.values(T).filter((x) => x.s > 0).sort((a, b) => b.s - a.s);
}
async function lgRender() {
  const d = todayNo(), w = lgWeek(d), left = lgFrom(w + 1) - d, me = lgU(S.un);
  $('lgLeft').textContent = left === 1 ? '⏳ היום האחרון!' : '⏳ עוד ' + left + ' ימים';
  $('lgNote').textContent = 'כל נקודה במשחקים של היום נוספת ליחידה שלכם. השבוע נגמר בשבת בלילה.';
  $('lgPick').textContent = me ? me[1] + ' ' + me[2] + ' - להחלפה' : '🪖 בחירת יחידה';
  if (!$('lgL').innerHTML) $('lgL').innerHTML = '<div class="note" style="text-align:center">טוענים...</div>';
  const [T, L] = await Promise.all([lgTable(w), w > lgWeek(LG_FIRST) ? lgTable(w - 1) : []]);
  if ($('lig').hidden) return;
  $('lgWin').textContent = L && L.length ? '👑 בשבוע שעבר ניצחו: ' + lgU(L[0].id)[2] : '';
  if (!T) { $('lgL').innerHTML = '<div class="note" style="text-align:center">אין חיבור לאינטרנט</div>'; return; }
  $('lgL').innerHTML = T.length ? T.map((x, i) => `<div class="lgr${x.id === S.un ? ' me' : ''}"><u style="width:${Math.round(100 * x.s / T[0].s)}%"></u><i>${MEDAL[i] || i + 1}</i><b>${lgU(x.id)[1]} ${esc(lgU(x.id)[2])}<small>${x.n === 1 ? 'שחקן אחד ביום' : 'עד ' + x.n + ' שחקנים ביום'}</small></b><em>${x.s.toLocaleString('en')}</em></div>`).join('')
    : '<div class="note" style="text-align:center">השבוע רק התחיל - היחידה הראשונה שמשחקת מובילה!</div>';
}
function lgPickRender() {
  $('lgG').innerHTML = LGU.filter((x) => isH() || x[0] !== 'yes' || S.un === 'yes').map((x) => `<button data-un="${x[0]}" class="${S.un === x[0] ? 'on' : ''}">${x[1]} ${esc(x[2])}</button>`).join('');
  $('lgG').querySelectorAll('[data-un]').forEach((b) => { b.onclick = () => { S.un = b.dataset.un; save(); tdPost(true); delete LBC['shtd-d' + todayNo()]; toast(lgU(S.un)[1] + ' הנקודות שלכם הולכות ל' + lgU(S.un)[2]); go('lig'); }; });
}
function lgCard() {   // the line on the "today" page
  const me = lgU(S.un), el = $('tdLg'); el.querySelector('b').textContent = me ? 'ליגת היחידות · ' + me[2] : 'ליגת היחידות'; el.querySelector('i').textContent = me ? '◀' : 'בחירת יחידה ◀';
  if (me) lgTable(lgWeek(todayNo())).then((T) => { const k = T ? T.findIndex((x) => x.id === S.un) : -1; if (k >= 0) el.querySelector('i').textContent = 'מקום ' + (k + 1) + ' ◀'; });
}
$('lgBack').onclick = () => go('tday'); $('lgUBack').onclick = () => go('lig'); $('lgPick').onclick = () => go('ligU');
$('tdLg').onclick = () => go(lgU(S.un) ? 'lig' : 'ligU');
