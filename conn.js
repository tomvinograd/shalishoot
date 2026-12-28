// קשרים (29 Dec 2026): sixteen words, four hidden groups of four; the same puzzle for everyone each day, up to four mistakes.
// Puzzles: conn-q.js. The day's result is one of the games of the "today" page (today.js) - no table of its own.
// S.ks = { days: { <day>: { o: order of the 16 words, g: guesses (each 4 word numbers), f: groups found, m: mistakes, st: 'win' | 'lose', late: played on another day } } }
// a word's number = group * 4 + its place in the group
const KS_MISS = 4, KS_EMO = ['🟩', '🟨', '🟦', '🟪'];
const ksSt = () => { if (!S.ks || typeof S.ks !== 'object') S.ks = {}; if (!S.ks.days) S.ks.days = {}; return S.ks; };
const ksP = (d) => KS_Q[(((d - KS_FIRST) % KS_Q.length) + KS_Q.length) % KS_Q.length];
const ksW = (d, k) => ksP(d)[k >> 2][1 + (k & 3)];
const ksMix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function ksPts(d) {   // for the "today" page: 100, 15 less for each mistake; not solved: 15 for each group found
  const x = S.ks && S.ks.days && S.ks.days[d]; if (!x || !x.st || x.late) return null;
  return x.st === 'win' ? 100 - 15 * x.m : 15 * x.f.length;
}
const KS = { d: 0, sel: [], busy: false };
function ksOpen(d) { KS.d = d; KS.sel = []; KS.busy = false; KS.keep = true; go('ksh'); }
function ksRender(id) {
  if (id === 'kshL') return ksList();
  if (!KS.keep || !KS.d) KS.d = todayNo();   // from the games page: always today's
  KS.keep = false;
  const x = ksDay(); $('ksDay').textContent = KS.d === todayNo() ? 'החידה של היום' : 'חידה ' + (KS.d - KS_FIRST + 1);
  KS.sel = []; ksDraw(x);
}
function ksDay() { const A = ksSt().days; if (!A[KS.d]) { A[KS.d] = { o: ksMix([...Array(16).keys()]), g: [], f: [], m: 0, st: '' }; } if (KS.d !== todayNo() && !A[KS.d].st) A[KS.d].late = 1; return A[KS.d]; }
const ksBar = (d, g) => `<div class="ksbar g${g}"><b>${esc(ksP(d)[g][0])}</b><span>${ksP(d)[g].slice(1).map(esc).join(' · ')}</span></div>`;
function ksDraw(x) {
  const d = KS.d, left = x.o.filter((k) => !x.f.includes(k >> 2)), over = !!x.st;
  $('ksF').innerHTML = x.f.map((g) => ksBar(d, g)).join('') + (over ? [0, 1, 2, 3].filter((g) => !x.f.includes(g)).map((g) => ksBar(d, g).replace('ksbar', 'ksbar miss')).join('') : '');
  $('ksG').hidden = over; $('ksPlay').hidden = over; $('ksEnd').hidden = !over;
  if (over) {
    const p = x.st === 'win' ? 100 - 15 * x.m : 15 * x.f.length;
    $('ksRes').textContent = x.st === 'win' ? ['מושלם! בלי אף טעות', 'מעולה!', 'יפה מאוד!', 'ברגע האחרון!'][x.m] : 'לא נורא, מחר חידה חדשה';
    $('ksPts').textContent = (x.late ? '' : p + ' נק׳ · ') + (KS.d === todayNo() ? 'החידה הבאה בעוד ' + untilTomorrow() + ' שעות' : 'חידה מיום קודם, לא נספרת בציון');
    $('ksEmo').innerHTML = ksEmo(x).split('\n').join('<br>');
    $('ksOld').hidden = todayNo() <= KS_FIRST;
    return;
  }
  $('ksG').innerHTML = left.map((k) => { const w = ksW(d, k), n = Math.max(...w.split(' ').map((t) => t.length)); return `<button data-k="${k}" class="${KS.sel.includes(k) ? 'on' : ''}" style="font-size:${n <= 5 ? 18 : n <= 7 ? 15.5 : n <= 8 ? 14 : 12.5}px">${esc(w)}</button>`; }).join('');
  $('ksG').querySelectorAll('button').forEach((b) => { b.onclick = () => ksTap(+b.dataset.k, b); });
  ksBtns(x);
}
function ksBtns(x) {
  $('ksM').innerHTML = 'טעויות שנשארו: ' + '<i></i>'.repeat(KS_MISS - x.m) + '<i class="off"></i>'.repeat(x.m);
  $('ksGo').disabled = KS.sel.length !== 4; $('ksClr').disabled = !KS.sel.length;
}
function ksTap(k, b) {
  if (KS.busy) return;
  const i = KS.sel.indexOf(k);
  if (i >= 0) KS.sel.splice(i, 1); else if (KS.sel.length < 4) KS.sel.push(k); else return;
  b.classList.toggle('on', i < 0); $('ksSay').textContent = ''; ksBtns(ksDay());
}
function ksCheck() {
  const x = ksDay(); if (KS.busy || x.st || KS.sel.length !== 4) return;
  const a = KS.sel.slice().sort((p, q) => p - q), say = (t) => { $('ksSay').textContent = t; };
  if (x.g.some((h) => h.join() === a.join())) return say('כבר ניסיתם את זה');
  x.g.push(a);
  const c = [0, 0, 0, 0]; a.forEach((k) => c[k >> 2]++); const best = Math.max(...c);
  if (best === 4) {
    x.f.push(a[0] >> 2); if (x.f.length === 3) x.f.push([0, 1, 2, 3].find((g) => !x.f.includes(g)));   // the last four are clear
    KS.sel = []; if (x.f.length === 4) x.st = 'win';
    save(); say(x.st ? '' : 'קשר!'); ksDraw(x); const n = $('ksF').children; if (n.length) n[n.length - 1].classList.add('pop');
    return;
  }
  x.m++; if (x.m >= KS_MISS) x.st = 'lose';
  save(); KS.busy = true; say(best === 3 ? 'כמעט! 3 מתוך 4' : 'לא הפעם'); ksBtns(x);
  $('ksG').querySelectorAll('.on').forEach((b) => b.classList.add('no'));
  setTimeout(() => { KS.busy = false; if (KS.sel.length && !$('ksh').hidden) { if (x.st) ksDraw(x); else $('ksG').querySelectorAll('.no').forEach((b) => b.classList.remove('no')); } }, x.st ? 1100 : 500);
}
const ksEmo = (x) => x.g.map((h) => h.map((k) => KS_EMO[k >> 2]).join('')).join('\n');
async function ksShare() {
  const x = ksDay(), text = 'קשרים #' + (KS.d - KS_FIRST + 1) + ' ' + (x.st === 'win' ? (x.m ? 'עם ' + (x.m === 1 ? 'טעות אחת' : x.m + ' טעויות') : 'בלי טעויות!') : 'לא הצלחתי') + '\n' + ksEmo(x) + '\n' + location.origin + location.pathname + '#ksh';
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('התוצאה הועתקה'); } catch (e) { prompt('העתיקו:', text); }
}
function ksList() {
  const A = ksSt().days, L = []; for (let d = todayNo() - 1; d >= Math.max(KS_FIRST, todayNo() - 30); d--) L.push(d);
  $('ksLL').innerHTML = L.map((d) => { const x = A[d]; return `<div class="tdr${x && x.st ? '' : ' wait'}" data-d="${d}"><b>חידה ${d - KS_FIRST + 1}</b><i style="font-size:16px">${!x || !x.st ? '▶' : x.st === 'win' ? '✔' : '✕'}</i></div>`; }).join('') || '<p class="note" style="text-align:center">מחר תהיה כאן החידה של היום</p>';
  $('ksLL').querySelectorAll('[data-d]').forEach((b) => { b.onclick = () => ksOpen(+b.dataset.d); });
}
document.head.insertAdjacentHTML('beforeend', `<style>
#ksG { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; } #ksG[hidden] { display: none; }
#ksG button { margin: 0; width: auto; height: 68px; padding: 2px; border: 2px solid var(--line); border-radius: 12px; background: var(--card2); color: var(--text); font-weight: 800; line-height: 1.12; box-shadow: 0 2px 0 rgba(0,0,0,.35); overflow-wrap: normal; }
#ksG button.on { background: var(--gold); border-color: #fff0b8; color: #22260f; transform: translateY(1px); } #ksG button.no { animation: ksno .45s; }
@keyframes ksno { 20% { transform: translateX(-6px); } 40% { transform: translateX(6px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(4px); } }
.ksbar { border-radius: 12px; padding: 9px 8px; margin: 0 0 7px; min-height: 50px; text-align: center; color: #1a1d10; box-sizing: border-box; } .ksbar b { display: block; font-size: 17px; font-weight: 900; } .ksbar span { font-size: 15px; font-weight: 600; } .ksbar.miss { opacity: .72; } .ksbar.pop { animation: kspop .35s; }
@keyframes kspop { 0% { transform: scale(.9); } 60% { transform: scale(1.04); } }
.ksbar.g0 { background: #9cc56b; } .ksbar.g1 { background: #f0cd5c; } .ksbar.g2 { background: #83b4e6; } .ksbar.g3 { background: #c39ae0; }
#ksPlay button:disabled { opacity: .45; }
#ksSay { text-align: center; font-weight: 800; min-height: 24px; margin: 8px 0 4px; font-size: 17px; color: var(--gold); }
#ksM { text-align: center; color: var(--dim); font-size: 15px; margin: 0 0 10px; } #ksM i { display: inline-block; width: 13px; height: 13px; border-radius: 50%; background: var(--gold); margin: 0 3px -1px; } #ksM i.off { background: none; box-shadow: inset 0 0 0 2px var(--line); }
#ksEmo { text-align: center; font-size: 24px; line-height: 1.25; letter-spacing: 2px; margin: 8px 0 12px; } #ksRes { text-align: center; margin: 10px 0 2px; font-size: 24px; } #ksPts { text-align: center; margin: 0; }
</style>`);
document.body.insertAdjacentHTML('beforeend', `
<section id="ksh" class="screen" hidden>
  <div class="top"><button class="small xexit" id="ksX">✕</button><b style="font-size:20px">קשרים</b><span class="pill" id="ksDay"></span></div>
  <div id="ksF"></div><div id="ksG"></div>
  <div id="ksPlay"><div id="ksSay">בוחרים 4 מילים עם משהו משותף</div><div id="ksM"></div>
    <button class="big" id="ksGo">בדיקה</button>
    <div class="row"><button id="ksMixB">🔀 ערבוב</button><button id="ksClr">ניקוי</button></div></div>
  <div id="ksEnd" hidden><h2 id="ksRes"></h2><p class="note" id="ksPts"></p><div id="ksEmo"></div>
    <button class="big" id="ksSh">📤 שיתוף</button><button id="ksOld">חידות קודמות</button></div>
</section>
<section id="kshL" class="screen" hidden>
  <div class="top"><button class="small" id="ksLX">→ קשרים</button><b style="font-size:20px">חידות קודמות</b></div>
  <div id="ksLL"></div>
</section>`);
$('ksX').onclick = () => go('hub'); $('ksLX').onclick = () => go('ksh');
$('ksGo').onclick = ksCheck; $('ksSh').onclick = ksShare; $('ksOld').onclick = () => go('kshL');
$('ksClr').onclick = () => { if (KS.busy) return; KS.sel = []; ksDraw(ksDay()); };
$('ksMixB').onclick = () => { if (KS.busy) return; const x = ksDay(); x.o = ksMix(x.o); save(); ksDraw(x); };
