'use strict';
// המסתנן (29 Dec 2026): everyone sees the same secret word, one player - the infiltrator - sees only its subject.
// Each says one word that fits; then a vote. Caught = one try to pick the word out of six. 5 rounds, points.
// Two ways with a phone each (talking in one room / writing from anywhere), and one phone passed around (no internet).
// Points: a right vote +1. The infiltrator: not caught +3, caught but found the word +2.
const INF_ROUNDS = 5, INF_CLUE = 45, INF_VOTE = 45, INF_GUESS = 25, INF_LATE = 14;
const INF_W = window.INF_Q.map((x) => x[2].split('|'));
const infSt = () => { if (!S.inf || typeof S.inf !== 'object') S.inf = { md: 't', seen: [], games: 0, n: 5 }; if (!Array.isArray(S.inf.seen)) S.inf.seen = []; return S.inf; };
const infMix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function infPick() {   // a word this phone has not dealt lately, not from the last subjects
  const st = infSt(), all = [];
  const lastC = st.seen.slice(-6).map((k) => +k.split('.')[0]);
  INF_W.forEach((ws, c) => { if (!lastC.includes(c)) ws.forEach((_, w) => { if (!st.seen.includes(c + '.' + w)) all.push([c, w]); }); });
  const [c, w] = all[Math.floor(Math.random() * all.length)] || [0, 0];
  st.seen.push(c + '.' + w); st.seen = st.seen.slice(-260); save();
  const op = infMix(INF_W[c].map((_, k) => k).filter((k) => k !== w)).slice(0, 5); op.push(w);
  return { c, w, op: infMix(op) };
}

document.head.insertAdjacentHTML('beforeend', `<style>
#infPlay:not([hidden]) { display: flex; flex-direction: column; box-sizing: border-box; height: 100vh; height: 100dvh; padding-bottom: calc(10px + env(safe-area-inset-bottom)); }
#infPlay > * { flex: none; } #infB { flex: 1 1 auto !important; min-height: 0; overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column; gap: 10px; }
.infcard { border: 3px solid var(--gold); border-radius: 18px; background: var(--card); text-align: center; padding: 16px 12px; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; touch-action: none; cursor: pointer; min-height: 104px; display: flex; flex-direction: column; justify-content: center; gap: 4px; flex: none; }
.infcard b { font-size: 30px; font-weight: 900; color: var(--gold); line-height: 1.15; } .infcard span { color: var(--dim); font-size: 15px; } .infcard.spy b { color: var(--bad); }
.infcard.shut { border-style: dashed; } .infcard.shut b { font-size: 20px; color: var(--text); }
.infsay { text-align: center; font-size: 17px; font-weight: 800; line-height: 1.4; margin: 0; } .infsay small { display: block; color: var(--dim); font-weight: 500; font-size: 14px; }
.infl { display: flex; flex-direction: column; gap: 6px; } .infl.two { display: grid; grid-template-columns: 1fr 1fr; }
.infr { display: flex; align-items: center; gap: 8px; background: var(--card2); border: 2px solid var(--line); border-radius: 12px; padding: 7px 10px; font-size: 16px; min-height: 40px; box-sizing: border-box; min-width: 0; }
.infr i { font-style: normal; color: var(--gold); font-weight: 900; min-width: 18px; text-align: center; } .infr b { flex: 0 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .infr em { font-style: normal; margin-inline-start: auto; font-weight: 800; color: var(--khaki); unicode-bidi: plaintext; }
.infr.now { border-color: var(--gold); background: rgba(232, 195, 90, .14); } .infr.gone { opacity: .45; } .infr.on { border-color: var(--good); box-shadow: 0 0 10px rgba(143, 207, 106, .4); } button.infr { width: 100%; margin: 0; text-align: right; } .infr.spy { border-color: var(--bad); } button.infr.on { filter: brightness(1.5) saturate(1.3); } button.infr.on b { color: var(--gold); }
.infrow { display: flex; gap: 8px; } .infrow input { flex: 1; min-width: 0; margin: 0; } .infrow button { width: auto; margin: 0; }
#infGo { margin: 8px 0 0; } #infModeOv .ngbox button { margin: 0 0 10px; } #infModeOv .ngbox button small { display: block; font-weight: 500; opacity: .85; }
.infn { display: flex; align-items: center; justify-content: center; gap: 18px; margin: 8px 0; } .infn button { width: 64px; margin: 0; font-size: 26px; } .infn b { font-size: 44px; color: var(--gold); min-width: 60px; text-align: center; }
</style>`);
document.body.insertAdjacentHTML('beforeend', `
<section id="inf" class="screen" hidden>
  <div class="top"><button class="small" id="infHub">→ למשחקים</button></div>
  <h2 style="text-align:center">🕵️ המסתנן</h2>
  <p class="note" style="margin:0 0 10px;text-align:center">כולם מקבלים אותה מילה סודית - חוץ מאחד. מי מעמיד פנים שהוא יודע?</p>
  <input class="ans" id="infName" maxlength="16" dir="auto" placeholder="השם שלכם במשחק">
  <p class="fb" id="infMsg"></p>
  <button class="big" id="infRoom">👥 פתיחת חדר - לכל אחד טלפון</button>
  <div class="row"><input class="ans" id="infCode" maxlength="5" placeholder="קוד חדר" style="direction:ltr;text-transform:uppercase;flex:1;min-width:0"><button id="infJoin">הצטרפות</button></div>
  <button class="big" id="infOne">📱 טלפון אחד לכולם</button>
  <details class="card"><summary>איך משחקים?</summary><div class="msrules">
    <p>• צריך <b>3 שחקנים לפחות</b>. בכל סיבוב כולם רואים מילה סודית, למשל "פיצה". <b>המסתנן</b> רואה רק את הנושא: "אוכל".</p>
    <p>• כל אחד בתורו אומר (או כותב) <b>מילה אחת</b> שקשורה למילה. לא ברור מדי - שהמסתנן לא יבין. לא מוזר מדי - שלא יחשדו בכם.</p>
    <p>• מצביעים: מי המסתנן? הוא נתפס רק אם קיבל יותר קולות מכל אחד אחר.</p>
    <p>• נתפס? יש לו ניסיון אחד לבחור את המילה מתוך שש.</p>
    <p>• <b>ניקוד:</b> הצבעתם נכון = נקודה. מסתנן שלא נתפס = 3 נקודות. נתפס אבל מצא את המילה = 2. משחק = ${INF_ROUNDS} סיבובים.</p>
  </div></details>
</section>
<section id="infPlay" class="screen" hidden>
  <div class="top"><button class="small xexit" id="infExit">✕</button><b id="infR" style="color:var(--khaki)"></b><span class="pill" id="infT" hidden></span></div>
  <div id="infB"></div>
  <button class="big" id="infGo" hidden></button>
</section>
<section id="infEnd" class="screen" hidden>
  <h2 id="infET" style="text-align:center;font-size:26px"></h2>
  <div class="list" id="infEL"></div>
  <button class="big" id="infAgain">🔁 משחק חוזר</button>
  <button id="infBack">→ לדף המשחק</button>
</section>
<div class="ngov" id="infModeOv" hidden><div class="ngbox"><h2>איפה כולם?</h2>
  <button class="big" id="infMT">🗣️ באותו חדר<small>אומרים את המילים בקול</small></button>
  <button class="big" id="infMW">✍️ כל אחד במקום אחר<small>כותבים את המילים בטלפון</small></button>
  <button class="link" id="infMX">ביטול</button></div></div>`);

// ---------- the rules: messages -> game ----------
const infCur = (g) => g.rounds[g.rounds.length - 1];
function infOpenTurn(g, r, t) {   // skip whoever left; after the last one - the vote
  while (r.k < r.ord.length && g.gone.has(r.ord[r.k])) r.k++;
  r.at = t; if (r.k >= r.ord.length) { r.ph = 'vote'; }
}
function infClose(g, r, t) {   // the votes are in
  const n = {}; for (const u of Object.values(r.vt)) n[u] = (n[u] || 0) + 1;
  const top = Math.max(0, ...Object.values(n)), who = Object.keys(n).filter((u) => n[u] === top);
  r.cnt = n; r.caught = who.length === 1 && who[0] === r.x; r.at = t;
  if (r.caught) r.ph = 'guess'; else infEndRound(g, r, t);
}
function infEndRound(g, r, t) {
  r.ph = 'rev'; r.at = t; r.pt = {};
  if (!r.left) {
    for (const [u, w] of Object.entries(r.vt)) if (w === r.x && u !== r.x) r.pt[u] = 1;
    if (!r.caught) r.pt[r.x] = 3; else if (r.g === r.w) r.pt[r.x] = 2;
    for (const u of Object.keys(r.pt)) g.sc[u] = (g.sc[u] || 0) + r.pt[u];
  }
  if (r.i + 1 >= g.n || rgHere(g).length < 3) g.over = true;
}
const IG = roomGame({
  gm: 'if', scr: 'inf', key: 'infil', name: 'המסתנן', ic: '🕵️', tp: 'shif-', min: 3, max: 12, inv: 'חדר עם חברים - לכולם אותה מילה סודית, חוץ מאחד',
  note: (h) => (h.md === 'w' ? '✍️ כותבים את המילים בטלפון' : '🗣️ יושבים יחד ואומרים בקול') + ' · ' + INF_ROUNDS + ' סיבובים',
  host: () => ({ md: infSt().md === 'w' ? 'w' : 't' }),
  start: () => ({ md: infSt().md === 'w' ? 'w' : 't', n: INF_ROUNDS }),
  init: (m, pl) => (pl.length < 3 ? null : { md: m.md === 'w' ? 'w' : 't', n: Math.max(1, Math.min(10, +m.n || INF_ROUNDS)), rounds: [], sc: {}, over: false, at0: m.t }),
  take(g, m) {
    const r = infCur(g), lead = m.u === rgLead(g), late = (s) => r && m.t >= r.at + (s + INF_LATE) * 1000;
    if (m.ty === 'gone') {
      if (!r || r.ph === 'rev') { if (rgHere(g).length < 3) g.over = true; return; }
      if (m.u === r.x) { r.left = true; r.vt = {}; r.cnt = {}; return infEndRound(g, r, m.t); }
      if (rgHere(g).length < 3) { r.left = true; r.few = true; return infEndRound(g, r, m.t); }
      if (r.ph === 'clue' && g.md === 'w' && r.ord[r.k] === m.u) infOpenTurn(g, r, m.t);
      if (r.ph === 'vote' && rgHere(g).every((p) => r.vt[p.u])) infClose(g, r, m.t);
      return;
    }
    if (g.over || g.gone.has(m.u)) return;
    if (m.ty === 'r') {
      if (m.i !== g.rounds.length || (r && r.ph !== 'rev') || !(lead || (m.t >= (r ? r.at : g.at0) + 45000))) return;
      const ws = INF_W[m.c]; if (!ws || !ws[m.w] || !Array.isArray(m.op) || !m.op.includes(m.w) || !m.op.every((k) => ws[k])) return;
      const x = String(m.x), ord = Array.isArray(m.ord) ? m.ord.map(String).filter((u) => rgHere(g).some((p) => p.u === u)) : [];
      if (g.gone.has(x) || !g.players.some((p) => p.u === x)) return;
      const q = { i: m.i, c: m.c, w: m.w, op: m.op.slice(0, 6), x, ord, k: 0, cl: [], vt: {}, ph: 'clue', at: m.t };
      g.rounds.push(q); infOpenTurn(g, q, m.t); return;
    }
    if (!r || m.i !== r.i) return;
    if (m.ty === 'c' && r.ph === 'clue' && g.md === 'w' && r.ord[r.k] === m.u) { r.cl.push({ u: m.u, x: String(m.x || '').trim().slice(0, 24) }); r.k++; infOpenTurn(g, r, m.t); }
    else if (m.ty === 'sk' && r.ph === 'clue' && g.md === 'w' && m.k === r.k && (lead || late(INF_CLUE))) { r.cl.push({ u: r.ord[r.k], x: '' }); r.k++; infOpenTurn(g, r, m.t); }
    else if (m.ty === 'tv' && r.ph === 'clue' && g.md === 't' && (lead || late(180))) { r.ph = 'vote'; r.at = m.t; }
    else if (m.ty === 'vt' && r.ph === 'vote' && !r.vt[m.u] && m.x !== m.u && g.players.some((p) => p.u === m.x)) { r.vt[m.u] = m.x; if (rgHere(g).every((p) => r.vt[p.u])) infClose(g, r, m.t); }
    else if (m.ty === 'vc' && r.ph === 'vote' && (lead || late(INF_VOTE))) infClose(g, r, m.t);
    else if (m.ty === 'g' && r.ph === 'guess' && m.u === r.x && r.op.includes(m.x)) { r.g = m.x; infEndRound(g, r, m.t); }
    else if (m.ty === 'gx' && r.ph === 'guess' && (lead || late(INF_GUESS))) infEndRound(g, r, m.t);
  },
  show: () => infShow(),
  tick: (v) => infTick(v),
  render(id) {
    if (id !== 'inf') return;
    $('infName').value = S.name || ''; $('infMsg').textContent = '';
  },
});
function infNextMsg(g) {   // the next round: another infiltrator than last time, never the first to speak
  const here = rgHere(g).map((p) => p.u), last = infCur(g), q = infPick(), pool = last && here.length > 3 ? here.filter((u) => u !== last.x) : here;
  const x = pool[Math.floor(Math.random() * pool.length)]; let ord = infMix(here);
  if (ord[0] === x) ord = ord.slice(1).concat(x).sort(() => 0);
  if (ord[ord.length - 1] === x && Math.random() < .6) { ord.pop(); ord.splice(1 + Math.floor(Math.random() * (ord.length - 1)), 0, x); }
  return { ty: 'r', i: g.rounds.length, c: q.c, w: q.w, op: q.op, x, ord };
}

// ---------- the screen ----------
let INFL = null;   // one phone for everyone: { n, k, ph, c, w, x, first }
let infPeek = false;
const infName = (g, u) => { const p = g.players.find((x) => x.u === u); return p ? p.n : '?'; };
function infCard(spy, c, w) {   // the secret word: shown only while a finger holds the card
  const Q = window.INF_Q[c];
  return `<div class="infcard shut" id="infC" data-spy="${spy ? 1 : ''}" data-h="${esc(spy ? '<b>🕵️ המסתנן זה אתם!</b><span>הנושא: ' + Q[0] + ' ' + Q[1] + '</span>' : '<span>' + Q[0] + ' ' + Q[1] + '</span><b>' + INF_W[c][w] + '</b>')}"><b>👆 לחצו והחזיקו</b><span>כדי לראות את המילה</span></div>`;
}
function infBindCard() {
  const c = $('infC'); if (!c) return;
  const shut = c.innerHTML, set = (on) => { infPeek = on; c.classList.toggle('shut', !on); c.classList.toggle('spy', on && !!c.dataset.spy); c.innerHTML = on ? c.dataset.h : shut; if (on) c.dataset.seen = 1; };
  c.onpointerdown = (e) => { e.preventDefault(); set(true); };
  c.onpointerup = c.onpointercancel = c.onpointerleave = () => { if (infPeek) set(false); };
  c.oncontextmenu = (e) => e.preventDefault();
}
function infShow() {
  const v = IG.v, g = v.g, r = infCur(g);
  if (g.over && (v.view === 'end' || !r || r.ph !== 'rev' || r.few)) return infEnd();
  if (v.view !== 'play') { v.view = 'play'; go('infPlay'); }
  infDraw();
}
function infDraw() {
  const v = IG.v, g = v.g, r = infCur(g), me = v.me, lead = rgLead(g) === me;
  $('infR').textContent = r ? 'סיבוב ' + (r.i + 1) + ' מתוך ' + g.n : '🕵️ המסתנן';
  const sig = JSON.stringify([r && [r.i, r.ph, r.k, r.cl.length, Object.keys(r.vt).length, r.vt[me]], [...g.gone], v.pick, v.late, g.over]);
  if (v.dsig === sig) return; v.dsig = sig;
  const B = $('infB'), go1 = $('infGo'), act = (t, f, dis) => { go1.hidden = !t; go1.textContent = t || ''; go1.disabled = !!dis; go1.onclick = f || null; };
  const nm = (u) => (u === me ? 'אני' : infName(g, u));
  if (!r) {
    B.innerHTML = `<p class="infsay" style="margin-top:20vh">${lead ? 'כולם מוכנים?' : 'ממתינים ש' + esc(infName(g, rgLead(g))) + ' יתחיל/תתחיל את הסיבוב'}</p>`;
    return act(lead || v.late ? '▶ לסיבוב הראשון' : '', () => infDeal(v));
  }
  const spy = r.x === me, card = infCard(spy, r.c, r.w), clueOf = (u) => { const c = r.cl.find((q) => q.u === u); return c ? (c.x ? `<em>${esc(banned(c.x) ? '***' : c.x)}</em>` : '<em>⏱ -</em>') : ''; };
  const input = $('infIn') ? $('infIn').value : '';
  if (r.ph === 'clue') {
    const talk = g.md === 't', turn = r.ord[r.k], mine = !talk && turn === me;
    B.innerHTML = card + `<p class="infsay">${talk ? 'כל אחד אומר בקול מילה אחת שקשורה, לפי הסדר<small>אפשר לעשות סיבוב או שניים</small>' : mine ? 'תורך! מילה אחת שקשורה' : 'עכשיו כותב/ת: ' + esc(nm(turn))}</p>`
      + (mine ? `<div class="infrow"><input class="ans" id="infIn" maxlength="24" dir="auto" autocomplete="off" enterkeyhint="send" placeholder="מילה אחת"><button id="infSend">שליחה</button></div>` : '')
      + `<div class="infl${r.ord.length > 6 && talk ? ' two' : ''}">${r.ord.map((u, k) => `<div class="infr${!talk && k === r.k ? ' now' : ''}${g.gone.has(u) ? ' gone' : ''}"><i>${k + 1}</i><b>${esc(nm(u))}</b>${clueOf(u)}</div>`).join('')}</div>`;
    infBindCard();
    if (mine) {
      const i = $('infIn'); i.value = input;
      const snd = () => { const x = i.value.trim(); if (!x) return i.focus(); if (!spy && infSame(x, INF_W[r.c][r.w])) return toast('זאת המילה עצמה - כתבו משהו שקשור אליה'); $('infSend').disabled = true; IG.send({ ty: 'c', i: r.i, x }).then((ok) => { if (!ok && $('infSend')) $('infSend').disabled = false; }); };
      $('infSend').onclick = snd; i.onkeydown = (e) => { if (e.key === 'Enter') snd(); };
    }
    if (talk && (lead || v.late)) return act('🗳️ סיימנו - להצבעה', () => { go1.disabled = true; IG.send({ ty: 'tv', i: r.i }).then(() => { go1.disabled = false; }); });
    return act('');
  }
  if (r.ph === 'vote') {
    const voted = r.vt[me], wait = rgHere(g).filter((p) => !r.vt[p.u]).length;
    B.innerHTML = `<p class="infsay">🗳️ מי המסתנן?${voted ? '<small>' + (wait ? 'ממתינים ל-' + wait + (wait === 1 ? ' שחקן' : ' שחקנים') : '') + '</small>' : ''}</p><div class="infl${g.players.length > 7 ? ' two' : ''}">${g.players.filter((p) => p.u !== me).map((p) => `<button class="infr${(voted || v.pick) === p.u ? ' on' : ''}${g.gone.has(p.u) ? ' gone' : ''}" data-u="${esc(p.u)}" ${voted ? 'disabled' : ''}><b>${(voted || v.pick) === p.u ? '🎯 ' : ''}${esc(p.n)}</b>${clueOf(p.u)}</button>`).join('')}</div>`;
    B.querySelectorAll('[data-u]').forEach((b) => { b.onclick = () => { v.pick = b.dataset.u; infDraw(); }; });
    return act(voted ? '' : v.pick ? '🔒 זה ' + infName(g, v.pick) + '!' : 'בחרו שחקן 👆', () => { go1.disabled = true; IG.send({ ty: 'vt', i: r.i, x: v.pick }).then((ok) => { if (!ok) go1.disabled = false; }); }, !v.pick);
  }
  if (r.ph === 'guess') {
    B.innerHTML = `<p class="infsay" style="margin-top:6vh">${spy ? '😱 תפסו אותך!<small>יש לך ניסיון אחד: מה הייתה המילה?</small>' : '🎯 תפסתם! המסתנן: ' + esc(infName(g, r.x)) + '<small>יש לו/לה ניסיון אחד למצוא את המילה...</small>'}</p>`
      + (spy ? `<div class="infl two">${r.op.map((k) => `<button class="infr" data-w="${k}" style="justify-content:center;min-height:58px"><b>${esc(INF_W[r.c][k])}</b></button>`).join('')}</div>` : '');
    B.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => { B.querySelectorAll('[data-w]').forEach((x) => { x.disabled = true; }); b.classList.add('on'); IG.send({ ty: 'g', i: r.i, x: +b.dataset.w }); }; });
    return act('');
  }
  // the end of a round
  const found = r.g === r.w, res = r.left ? '🚪 ' + (r.x === me ? 'יצאת' : 'המסתנן יצא/ה מהמשחק') + ' - אין ניקוד בסיבוב הזה' : !r.caught ? '🕵️ המסתנן ניצח - לא נתפס/ה!' : found ? '🕵️ נתפס/ה, אבל מצא/ה את המילה!' : '🎯 תפסתם את המסתנן!';
  const rows = g.players.slice().sort((a, b) => (g.sc[b.u] || 0) - (g.sc[a.u] || 0));
  B.innerHTML = `<div class="infcard spy" style="cursor:default;touch-action:auto"><span>המסתנן:</span><b>${esc(nm(r.x))}</b><span>המילה: <b style="font-size:20px;color:var(--gold)">${esc(INF_W[r.c][r.w])}</b>${r.g !== undefined && !found ? ' · ניחוש: ' + esc(INF_W[r.c][r.g]) : ''}</span></div><p class="infsay">${res}</p>
    <div class="infl${rows.length > 6 ? ' two' : ''}">${rows.map((p) => `<div class="infr${p.u === r.x ? ' spy' : ''}${g.gone.has(p.u) ? ' gone' : ''}"><i>${g.sc[p.u] || 0}</i><b>${esc(nm(p.u))}</b><em>${r.pt[p.u] ? '+' + r.pt[p.u] : ''}</em></div>`).join('')}</div>`;
  if (g.over) return act('🏁 לתוצאות', () => infEnd());
  act(lead || v.late ? '▶ הסיבוב הבא' : '', () => infDeal(v));
}
function infSame(a, b) { const f = (x) => norm(x).replace(/[^א-תa-z0-9]/g, ''); return f(a) === f(b); }
async function infDeal(v) {
  if (v.dealing || IG.v !== v) return; v.dealing = true; $('infGo').disabled = true; v.pick = '';
  await IG.send(infNextMsg(v.g)); v.dealing = false; if (IG.v === v) { v.dsig = ''; infShow(); }
}
function infTick(v) {
  const g = v.g, r = infCur(g), T = $('infT'), now = rgNow();
  const sec = !r || g.over ? 0 : r.ph === 'vote' ? INF_VOTE : r.ph === 'guess' ? INF_GUESS : r.ph === 'clue' && g.md === 'w' ? INF_CLUE : 0;
  if (r && v.ri !== r.i) { v.ri = r.i; v.pick = ''; }
  T.hidden = !sec; if (sec) T.textContent = '⏱ ' + Math.max(0, Math.ceil((r.at + sec * 1000 - now) / 1000));
  const lead = rgLead(g) === v.me, here = rgHere(g), backup = here[1] && here[1].u === v.me;
  if (sec && !g.gone.has(v.me) && ((lead && now > r.at + (sec + 1.5) * 1000) || (backup && now > r.at + (sec + INF_LATE + 1) * 1000))) {
    const k = r.i + r.ph + r.k; if (v.tsent !== k) { v.tsent = k; IG.send(r.ph === 'clue' ? { ty: 'sk', i: r.i, k: r.k } : { ty: r.ph === 'vote' ? 'vc' : 'gx', i: r.i }).then((ok) => { if (!ok) v.tsent = ''; }); }
  }
  // the leader's phone is gone without a word: after a while anyone may go on
  const wait = !g.over && !lead && (!r ? 45 : r.ph === 'rev' ? 45 : r.ph === 'clue' && g.md === 't' ? 180 + INF_LATE : 0), lt = !!wait && now > (r ? r.at : g.at0) + (wait + 1) * 1000;
  if (!!v.late !== lt) { v.late = lt; if (v.view === 'play') infDraw(); }
}
function infEnd() {
  const v = IG.v, g = v.g, me = v.me;
  if (v.view !== 'end') { v.view = 'end'; infSt().games++; save(); go('infEnd'); }
  const R = g.players.slice().sort((a, b) => (g.sc[b.u] || 0) - (g.sc[a.u] || 0)), top = g.sc[R[0].u] || 0, W = R.filter((p) => (g.sc[p.u] || 0) === top);
  $('infET').textContent = !top ? 'המשחק נגמר' : W.some((p) => p.u === me) ? (W.length > 1 ? '🤝 תיקו בצמרת!' : '🏆 ניצחת!') : '🏆 ' + W.map((p) => p.n).join(' + ') + (W.length > 1 ? ' ניצחו' : ' ניצח/ה');
  $('infEL').innerHTML = R.map((p, k) => `<div class="it"><span class="t">${(g.sc[p.u] || 0) === top && top ? '🏆' : k + 1 + '.'} ${esc(p.n)}${p.u === me ? ' (אני)' : ''}</span><span class="p">${g.sc[p.u] || 0}</span></div>`).join('');
  const lead = rgLead(g) === me || IG.isHost(v);
  $('infAgain').hidden = !lead && !v.st.next; $('infAgain').textContent = v.st.next && !lead ? '🔁 להצטרף למשחק החוזר' : '🔁 משחק חוזר';
}

// ---------- one phone for everyone ----------
function infLocal(ph) {
  const L = INFL, B = $('infB'), go1 = $('infGo'), act = (t, f, dis) => { go1.hidden = !t; go1.textContent = t || ''; go1.disabled = !!dis; go1.onclick = f || null; };
  L.ph = ph; $('infT').hidden = true; $('infR').textContent = '🕵️ המסתנן';
  if (ph === 'n') {
    B.innerHTML = `<p class="infsay" style="margin-top:16vh">כמה שחקנים?</p><div class="infn"><button id="infMinus">-</button><b>${L.n}</b><button id="infPlus">+</button></div>`;
    $('infMinus').onclick = () => { L.n = Math.max(3, L.n - 1); infLocal('n'); }; $('infPlus').onclick = () => { L.n = Math.min(12, L.n + 1); infLocal('n'); };
    return act('▶ מתחילים', () => { infSt().n = L.n; const q = infPick(); Object.assign(L, { c: q.c, w: q.w, k: 0, x: Math.floor(Math.random() * L.n) }); do { L.first = Math.floor(Math.random() * L.n); } while (L.first === L.x); infLocal('word'); });
  }
  if (ph === 'word') {
    B.innerHTML = `<p class="infsay" style="margin-top:8vh;font-size:22px">שחקן ${L.k + 1}<small>קחו את הטלפון, שאף אחד לא יראה</small></p>` + infCard(L.x === L.k, L.c, L.w);
    infBindCard();
    return act(L.k + 1 < L.n ? 'ראיתי - להעביר לשחקן ' + (L.k + 2) : 'ראיתי - אפשר להתחיל', () => { if (!$('infC').dataset.seen) return toast('קודם מחזיקים את הכרטיס ורואים את המילה'); L.k++; infLocal(L.k < L.n ? 'word' : 'talk'); });
  }
  if (ph === 'talk') {
    B.innerHTML = `<p class="infsay" style="margin-top:16vh;font-size:22px">🗣️ מתחיל/ה: שחקן ${L.first + 1}<small>כל אחד אומר מילה אחת שקשורה למילה הסודית. אחרי סיבוב או שניים סופרים עד שלוש וכולם מצביעים על המסתנן.</small></p>`;
    return act('🕵️ מי המסתנן?', () => infLocal('rev'));
  }
  B.innerHTML = `<div class="infcard spy" style="cursor:default;margin-top:12vh"><span>המסתנן:</span><b>שחקן ${L.x + 1}</b></div><p class="infsay">נתפס? יש לו ניסיון אחד להגיד את המילה</p><button id="infWord">👁️ להראות את המילה</button>`;
  $('infWord').onclick = () => { $('infWord').outerHTML = `<div class="infcard" style="cursor:default"><span>המילה:</span><b>${esc(INF_W[L.c][L.w])}</b></div>`; };
  act('🔁 סיבוב נוסף', () => infLocal('n'));
}

// ---------- buttons ----------
$('infHub').onclick = () => go('hub');
$('infName').onchange = () => { const err = setName($('infName').value); if (err) { toast(err); $('infName').value = S.name || ''; } };
$('infRoom').onclick = () => { if (!IG.needName($('infName'))) $('infModeOv').hidden = false; };
const infOpen = (md) => { $('infModeOv').hidden = true; infSt().md = md; save(); IG.host1(); };
$('infMT').onclick = () => infOpen('t'); $('infMW').onclick = () => infOpen('w'); $('infMX').onclick = () => { $('infModeOv').hidden = true; };
$('infJoin').onclick = () => { if (!IG.needName($('infName'))) IG.join($('infCode').value); };
$('infCode').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('infJoin').click(); });
$('infOne').onclick = () => { INFL = { n: Math.max(3, Math.min(12, infSt().n || 5)) }; go('infPlay'); infLocal('n'); };
$('infExit').onclick = () => { const v = IG.v; if (INFL) { INFL = null; return go('inf'); } if (v && v.g && !v.over && !confirm('לצאת מהמשחק? השאר ימשיכו בלעדיך.')) return; IG.leave(); go('inf'); };
$('infAgain').onclick = () => IG.again();
$('infBack').onclick = () => { IG.leave(); go('inf'); };
