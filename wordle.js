// ---------- 🟩 military Wordle (Haredi mode: a Haredi Wordle) ----------
// Loaded after index.html's main script and uses its shared helpers (S, save, $, esc, toast, go, show, isH, todayNo,
// untilTomorrow, fbCall, flush, MEDAL, afterGameAd). Words: wordle-words.js (WD). A daily word (the same for everyone,
// day 1 = 29 Nov 2026 like the trivia game) and unlimited practice. 6 guesses of 5 letters; a guess must be a word.
// Leaderboard topics (append-only, like the trivia boards): /t/shwl-d<day> { g: guesses (7 = not solved), s: seconds, n }
// and /t/shwl-all { d, g, n } (Haredi mode: shwlh-). All-time points per daily word: 7 - guesses (0 if not solved).
'use strict';
const WL = (() => {
  const LET = 'אבגדהוזחטיכלמנסעפצקרשת', FIN = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' };
  const TO_REG = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  const dec = (c) => [...c].map((x) => LET[x.charCodeAt(0) - 97]).join('');
  const W = window.WD || { mil: '', har: '', dict: '' };
  const ANS = { r: W.mil.split(',').filter(Boolean).map(dec), h: W.har.split(',').filter(Boolean).map(dec) };
  const DICT = new Set();
  for (let k = 0; k + 5 <= W.dict.length; k += 5) DICT.add(W.dict.slice(k, k + 5));
  const code = (w) => [...w].map((c) => String.fromCharCode(97 + LET.indexOf(c))).join('');
  const show5 = (w) => (w.length === 5 && FIN[w[4]] ? w.slice(0, 4) + FIN[w[4]] : w);   // final letter at the end
  return { LET, FIN, TO_REG, ANS, DICT, code, show5 };
})();
const wm = () => (isH() ? 'h' : 'r');
const WTP = (x) => (isH() ? 'shwlh-' : 'shwl-') + x;
const wName = () => (isH() ? 'וורדל חרדי' : 'וורדל צבאי');
function wState() {
  if (!S.wd || typeof S.wd !== 'object') S.wd = {};
  const m = wm();
  if (!S.wd[m] || typeof S.wd[m] !== 'object') S.wd[m] = {};
  const x = S.wd[m];
  if (!x.days || typeof x.days !== 'object') x.days = {};
  if (!x.lb || typeof x.lb !== 'object') x.lb = {};
  if (!Array.isArray(x.recent)) x.recent = [];
  return x;
}
const wDailyWord = (d) => { const L = WL.ANS[wm()]; return L.length ? L[((d - 1) % L.length + L.length) % L.length] : ''; };
let WG = null;   // the open game: { kind: 'day'|'pr', day, ans, g: [guesses], st: ''|'win'|'lose', t0, t1, cur }

function wOpen(kind) {
  const x = wState(), d = todayNo();
  if (kind === 'day') {
    if (!x.days[d]) x.days[d] = { g: [], st: '' };
    WG = { kind, m: wm(), day: d, ans: wDailyWord(d), rec: x.days[d], cur: '' };
  } else {
    if (!x.pr || x.pr.st) {   // a new practice word: not today's, not one of the last 30
      const L = WL.ANS[wm()].filter((w) => w !== wDailyWord(d) && !x.recent.includes(w));
      const ans = (L.length ? L : WL.ANS[wm()])[Math.floor(Math.random() * (L.length || WL.ANS[wm()].length))];
      x.pr = { ans, g: [], st: '' };
      x.recent = x.recent.concat(ans).slice(-30);
    }
    WG = { kind, m: wm(), ans: x.pr.ans, rec: x.pr, cur: '' };
  }
  save();
  wRender();
}
function wColors(guess, ans) {   // 2 = right place, 1 = in the word, 0 = not in it (repeated letters counted right)
  const g = [...guess], a = [...ans], out = [0, 0, 0, 0, 0], left = {};
  for (let k = 0; k < 5; k++) if (g[k] === a[k]) out[k] = 2; else left[a[k]] = (left[a[k]] || 0) + 1;
  for (let k = 0; k < 5; k++) if (out[k] !== 2 && left[g[k]]) { out[k] = 1; left[g[k]]--; }
  return out;
}
function wRender() {
  if (!WG || (WG.kind !== 'vs' && (WG.m !== wm() || (WG.kind === 'day' && WG.day !== todayNo())))) return wOpen(WG && WG.m === wm() ? WG.kind : S.wdTab === 'pr' ? 'pr' : 'day');
  const r = WG.rec;
  if (WG.kind !== 'vs') $('wdTitle').textContent = WG.kind === 'day' ? wName() + ' #' + WG.day : wName() + ' · תרגול';
  $('wdTabDay').parentElement.hidden = WG.kind === 'vs'; $('wdH').hidden = WG.kind === 'vs';   // a duel (wordle-vs.js): rivals' boards in their place
  if (WG.kind !== 'vs' && $('wvFoes')) { $('wvFoes').hidden = true; $('wvEnd').hidden = true; }
  $('wdTabDay').classList.toggle('on', WG.kind === 'day'); $('wdTabPr').classList.toggle('on', WG.kind === 'pr');
  $('wdH').textContent = isH() ? '🕍 וורדל חרדי' : '🟩 וורדל צבאי';
  // the flip plays once for the row just sent and the pop once for the letter just typed - a redraw does not replay them
  const flipRow = WG.flipRow ?? -1, popAt = WG.popAt ?? -1;
  WG.flipRow = -1; WG.popAt = -1;
  let html = '';
  for (let row = 0; row < 6; row++) {
    const done = row < r.g.length, w = done ? r.g[row] : row === r.g.length && !r.st ? WG.cur : '';
    const cols = done ? wColors(r.g[row], WG.ans) : null, shown = done || w.length === 5 ? WL.show5(w) : w;
    html += '<div class="wrow' + (row === r.g.length && !r.st ? ' now' : '') + '">';
    for (let k = 0; k < 5; k++) {
      const ch = [...shown][k] || '';
      const flip = cols && row === flipRow, pop = !cols && ch && row === r.g.length && k === popAt;
      const typing = !cols && row === r.g.length && !r.st, sel = typing && ch && k === WG.sel;   // v63: a typed letter can be picked and changed
      html += `<div class="wc ${cols ? ['x', 'y', 'g'][cols[k]] : ch ? 'f' : ''}${flip ? ' flip' : ''}${pop ? ' pop' : ''}${sel ? ' sel' : ''}"${typing && ch ? ' data-c="' + k + '"' : ''} style="${flip ? 'animation-delay:' + k * 0.08 + 's' : ''}">${esc(ch)}</div>`;
    }
    html += '</div>';
  }
  $('wdGrid').innerHTML = html;
  const best = {};   // the keyboard: best color seen for each letter
  for (const w of r.g) wColors(w, WG.ans).forEach((c, k) => { best[w[k]] = Math.max(best[w[k]] ?? -1, c); });
  const rows = ['קראטופ', 'שדגכעיחל', 'זסבהנמצת'];
  // שלח and ⌫ in the top row (it has only 6 letters), so no row has more than 8 keys and every key can be wide
  $('wdKb').innerHTML = rows.map((row, i) => '<div class="kr">' + (i === 0 ? '<button class="k act" data-k="enter">שלח</button>' : '') +
    [...row].map((c) => `<button class="k ${best[c] === 2 ? 'g' : best[c] === 1 ? 'y' : best[c] === 0 ? 'x' : ''}" data-k="${c}">${c}</button>`).join('') +
    (i === 0 ? '<button class="k act" data-k="del">⌫</button>' : '') + '</div>').join('');
  $('wdKb').hidden = !!r.st;
  wEnd();
}
function wKey(k) {
  if (!WG || WG.rec.st || $('wordle').hidden) return;
  const L = [...WG.cur], sel = WG.sel != null && WG.sel >= 0 && WG.sel < L.length ? WG.sel : -1;
  if (k === 'del') {
    if (sel >= 0) L.splice(sel, 1); else L.pop();   // a picked letter: delete just it
    WG.cur = L.join(''); WG.sel = -1; $('wdMsg').textContent = ''; return wRender();
  }
  if (k === 'enter') { WG.sel = -1; return wGuess(); }
  k = WL.TO_REG[k] || k;
  if (!WL.LET.includes(k)) return;
  if (sel >= 0) { L[sel] = k; WG.cur = L.join(''); WG.sel = -1; WG.popAt = sel; $('wdMsg').textContent = ''; return wRender(); }   // replace the picked letter
  if (L.length >= 5) return;
  WG.cur += k; WG.popAt = [...WG.cur].length - 1; wRender();
}
function wShake(t) {
  $('wdMsg').textContent = t; $('wdMsg').style.color = '';
  const row = $('wdGrid').querySelector('.wrow.now');
  if (row) { row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake'); }
}
function wGuess() {
  const w = WG.cur, r = WG.rec;
  if ([...w].length < 5) return wShake('צריך 5 אותיות');
  if (!WL.DICT.has(WL.code(w)) && w !== WG.ans) return wShake('"' + WL.show5(w) + '" לא במילון - נסו מילה אחרת');
  $('wdMsg').textContent = '';
  if (!r.t0) r.t0 = Date.now();
  r.g.push(w); WG.cur = ''; WG.flipRow = r.g.length - 1;
  if (WG.kind === 'vs' && typeof wvGuess === 'function') wvGuess(r.g.length - 1, w);
  if (w === WG.ans) r.st = 'win'; else if (r.g.length >= 6) r.st = 'lose';
  if (r.st) { r.t1 = Date.now(); wFinish(); }
  save(); wRender();
}
function wFinish() {
  const r = WG.rec;
  if (WG.kind === 'vs') return;   // a duel: wordle-vs.js shows the result
  if (WG.kind === 'day') {
    const x = wState(), d = WG.day;
    if (!x.lb[d] && S.name) {
      x.lb[d] = 1;
      const g = r.st === 'win' ? r.g.length : 7, s = Math.max(1, Math.round((r.t1 - r.t0) / 1000));
      S.pend.push({ tp: WTP('d' + d), m: { g, s, n: S.name } }, { tp: WTP('all'), m: { d, g, n: S.name } });
      flush();
    }
  }
  setTimeout(() => toast(r.st === 'win' ? ['גאוני! 🎖️', 'מרשים!', 'יפה מאוד!', 'כל הכבוד!', 'יפה!', 'בדיוק בזמן!'][r.g.length - 1] : 'המילה הייתה: ' + WL.show5(WG.ans)), 400);
  afterGameAd();
}
function wStats() {   // daily words of this mode
  const x = wState(), dist = [0, 0, 0, 0, 0, 0];
  let played = 0, wins = 0, cur = 0, best = 0, run = 0;
  const days = Object.keys(x.days).map(Number).filter((d) => x.days[d].st).sort((a, b) => a - b);
  let prev = null;
  for (const d of days) {
    const r = x.days[d]; played++;
    if (r.st === 'win') { wins++; dist[r.g.length - 1]++; run = prev === d - 1 ? run + 1 : 1; } else run = 0;
    best = Math.max(best, run); prev = d;
  }
  const last = days[days.length - 1];
  cur = last !== undefined && last >= todayNo() - 1 && x.days[last].st === 'win' ? run : 0;
  return { played, wins, cur, best, dist };
}
function wEnd() {
  const r = WG.rec;
  if (WG.kind === 'vs') { $('wdEnd').hidden = true; return; }
  $('wdEnd').hidden = !r.st;
  if (!r.st) return;
  const st = wStats(), mx = Math.max(1, ...st.dist);
  $('wdEndTitle').textContent = r.st === 'win' ? '🎖️ ' + (WG.kind === 'day' ? 'פיצחתם את המילה היומית!' : 'פיצחתם!') + ' (' + r.g.length + '/6)' : '😅 לא הפעם';
  $('wdEndWord').textContent = 'המילה: ' + WL.show5(WG.ans);
  $('wdStats').innerHTML = WG.kind === 'day'
    ? `<div class="wst"><b>${st.played}</b><span>שוחקו</span></div><div class="wst"><b>${st.played ? Math.round((100 * st.wins) / st.played) : 0}%</b><span>הצלחות</span></div><div class="wst"><b>${st.cur}</b><span>רצף</span></div><div class="wst"><b>${st.best}</b><span>שיא רצף</span></div>` +
      '<div class="wdist">' + st.dist.map((n, k) => `<div class="wdr"><span>${k + 1}</span><i style="width:${Math.max(8, (100 * n) / mx)}%" class="${r.st === 'win' && r.g.length === k + 1 ? 'on' : ''}">${n}</i></div>`).join('') + '</div>'
    : '';
  $('wdNext').textContent = WG.kind === 'day' ? 'מילה חדשה בעוד ' + untilTomorrow() + ' שעות' : '';
  $('wdShare').hidden = WG.kind !== 'day';
  $('wdMore').textContent = WG.kind === 'day' ? '♾️ לתרגול' : '♾️ עוד מילה';
}
function wShare() {
  const r = WG.rec;
  const rows = r.g.map((w) => wColors(w, WG.ans).map((c) => ['⬛', '🟨', '🟩'][c]).join('')).join('\n');
  const text = wName() + ' #' + WG.day + ' ' + (r.st === 'win' ? r.g.length : 'X') + '/6\n' + rows + '\n' + location.origin + location.pathname + '#wordle';
  (async () => {
    try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); toast('התוצאה הועתקה'); } catch (e) { prompt('העתיקו:', text); }
  })();
}
$('wdKb').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) wKey(b.dataset.k); });
$('wdGrid').addEventListener('click', (e) => {   // pick a typed letter to change it (a second tap cancels)
  const c = e.target.closest('.wc[data-c]');
  if (!c || !WG || WG.rec.st) return;
  const k = +c.dataset.c;
  WG.sel = WG.sel === k ? -1 : k;
  $('wdMsg').textContent = WG.sel >= 0 ? 'בחרו אות במקלדת כדי להחליף אותה (⌫ מוחק רק אותה)' : '';
  $('wdMsg').style.color = WG.sel >= 0 ? 'var(--gold)' : '';
  wRender();
});
document.addEventListener('keydown', (e) => {
  if ($('wordle').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape' && WG && WG.sel >= 0) { WG.sel = -1; $('wdMsg').textContent = ''; wRender(); return; }
  if (e.key === 'Enter') { e.preventDefault(); wKey('enter'); } else if (e.key === 'Backspace') { e.preventDefault(); wKey('del'); } else if (e.key.length === 1) wKey(e.key);
});
$('wdShare').onclick = wShare;
$('wdMore').onclick = () => { S.wdTab = 'pr'; save(); wOpen('pr'); };

// ---------- Wordle leaderboard ----------
let wbTab = 'day';
async function wbRender() {
  ['Day', 'All', 'Vs'].forEach((t) => $('wbTab' + t).classList.toggle('on', wbTab === t.toLowerCase()));
  $('wbTitle').textContent = '🏆 טבלת ' + wName();
  $('wbList').innerHTML = '<div class="lbrow"><span class="t">טוענים...</span></div>';
  const tab = wbTab, d = todayNo();
  await namesLoad();
  const msgs = await lbRead(tab === 'day' ? WTP('d' + d) : tab === 'vs' ? 'shwlvs' : WTP('all'));
  if (tab !== wbTab) return;
  if (!msgs) { $('wbList').innerHTML = '<div class="lbrow"><span class="t">אין חיבור לאינטרנט</span></div>'; return; }
  const P = new Map(), nm = (o) => String(o.n || '').slice(0, 16) || 'שחקן';
  if (tab === 'day') {
    for (const o of msgs) if (!P.has(o.u) && +o.g >= 1 && +o.g <= 7) P.set(o.u, { n: nm(o), g: +o.g, s: Math.max(1, Math.min(86400, +o.s || 0)) });
    $('wbNote').textContent = wName() + ' #' + d + ' - פחות ניסיונות קודם, ואז מי שהיה מהיר יותר';
  } else if (tab === 'vs') {   // duel wins (wordle-vs.js), both modes together
    for (const o of msgs) {
      const x = P.get(o.u) || { v: 0, games: 0 };
      if (o.r === 'w') x.v++;
      if (['w', 'l', 'd'].includes(o.r)) x.games++;
      x.n = nm(o); P.set(o.u, x);
    }
    $('wbNote').textContent = 'ניצחונות בדו-קרבות וורדל';
  } else {
    const seen = new Set();
    for (const o of msgs) {
      const k = o.u + '/' + o.d;
      if (!(+o.d > 0) || !(+o.g >= 1 && +o.g <= 7) || seen.has(k)) continue;
      seen.add(k);
      const x = P.get(o.u) || { v: 0, days: 0, wins: 0 };
      x.v += 7 - +o.g; x.days++; if (+o.g <= 6) x.wins++; x.n = nm(o); P.set(o.u, x);
    }
    $('wbNote').textContent = 'נקודות מכל המילים היומיות: ניחוש ראשון = 6, שישי = 1, לא פוצחה = 0';
  }
  const rows = [...P.entries()].map(([u, x]) => ({ u, ...x })).filter((x) => tab !== 'vs' || x.games)
    .sort(tab === 'day' ? (a, b) => a.g - b.g || a.s - b.s : tab === 'vs' ? (a, b) => b.v - a.v || a.games - b.games : (a, b) => b.v - a.v || a.days - b.days);
  const meI = rows.findIndex((x) => x.u === S.fb.u);
  $('wbMe').textContent = meI >= 0 ? 'המקום שלך: ' + (meI + 1) + ' מתוך ' + rows.length : rows.length + ' שחקנים';
  const tm = (s) => (s >= 3600 ? Math.floor(s / 3600) + ':' + String(Math.floor((s % 3600) / 60)).padStart(2, '0') + ' ש׳' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'));
  const row = (x, i) => `<div class="lbrow ${x.u === S.fb.u ? 'me' : ''}"><span class="n">${MEDAL[i] || i + 1}</span><span class="t">${esc(boardName(x))}${x.u === S.fb.u ? ' (אתם)' : ''}` +
    (tab === 'day' ? ` <small style="color:var(--dim)">· ${tm(x.s)}</small>` : tab === 'vs' ? ` <small style="color:var(--dim)">· ${x.games} משחקים</small>` : ` <small style="color:var(--dim)">· ${x.days} ימים</small>`) + '</span>' +
    `<span class="v">${tab === 'day' ? (x.g <= 6 ? x.g + '/6' : 'X/6') : tab === 'vs' ? x.v + ' 🏆' : x.v + ' נק׳'}</span></div>`;
  let html = rows.slice(0, 50).map(row).join('');
  if (meI >= 50) html += '<div class="lbrow"><span class="t" style="text-align:center">...</span></div>' + row(rows[meI], meI);
  $('wbList').innerHTML = html || '<div class="lbrow"><span class="t">עוד אין תוצאות - היו הראשונים!</span></div>';
  $('wbName').textContent = S.name ? 'משחקים בשם: ' + S.name + ' (שינוי שם בטבלת הטריוויה)' : '';
}
$('wbTabDay').onclick = () => { wbTab = 'day'; wbRender(); };
$('wbTabAll').onclick = () => { wbTab = 'all'; wbRender(); };
$('wbTabVs').onclick = () => { wbTab = 'vs'; wbRender(); };

// opened straight from a #wordle link before this file loaded: draw it now
if (!$('wordle').hidden) wRender();
