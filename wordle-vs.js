// ---------- ⚔️ Wordle duel (v61, Tom: "a vs mode in the Wordle") ----------
// Loaded after wordle.js. Everyone in the room gets the same secret word at the same moment (server time) and plays
// on the normal Wordle board; the first to crack it wins (1-on-1: the game ends at once; a room of up to 8 plays on
// for the places). Rivals' boards show only their colors (no letters), live, above mine. 3 minutes; when time runs
// out, nobody who cracked it is ranked by the best row (green = 10, yellow = 1).
// A room is /t/shwv-<code>: host {ty:'host', n, grp}; players {ty:'join', n}; host {ty:'start', w: the word in WL.code
// letters, m: the host's mode, players: [{u, n}]} (1-on-1: at the first join; a room: when the host presses start);
// every guess {ty:'g', i: row, c: '20110' colors, win}; {ty:'next', code} = a rematch room; {ty:'kick'} like the other
// games. Quick match list /t/shwvlobby. Results /t/shwlvs {r: w|l|d, n} (the Wordle board's duel tab).
'use strict';
const WV_SEC = 180, WV_GO = 3500;
const WVX = { qtok: 0 };
let WV = null;
const wvNow = () => Date.now() + (CLK.off || 0);
const wvName = () => (S.name || '').trim() || 'שחקן ' + (S.fb.u || 'xyz').slice(-3).toUpperCase();
const wvDec = (c) => [...String(c || '')].map((x) => WL.LET[x.charCodeAt(0) - 97] || '').join('');
const wvRec = () => { if (!S.wdvs || typeof S.wdvs !== 'object') S.wdvs = { w: 0, l: 0, d: 0 }; return S.wdvs; };

document.head.insertAdjacentHTML('beforeend', `<style>
.wvfoes { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 12px; margin: 2px 0 6px; }
.wvfoe { text-align: center; font-size: 11px; color: var(--dim); line-height: 1.2; }
.wvfoe b { display: block; color: var(--text); font-size: 12px; max-width: 76px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wvmini { display: grid; grid-template-columns: repeat(5, 8px); gap: 2px; justify-content: center; margin: 2px 0; direction: rtl; }
.wvmini i { width: 8px; height: 8px; border-radius: 2px; background: #20270f; box-shadow: inset 0 0 0 1px var(--line); }
.wvmini i.g { background: #4f9a3a; box-shadow: none; } .wvmini i.y { background: #c79a1e; box-shadow: none; } .wvmini i.x { background: #3a3f33; box-shadow: none; }
.wvfoe.won b { color: var(--good); }
/* a big room (up to 20, Tom 19 Dec): each foe = a small chip with their last row, the box scrolls so the board and keys stay on screen */
#wvEndList:has(> .it:nth-child(5)) { max-height: 34vh; max-height: 34dvh; overflow-y: auto; overscroll-behavior: contain; }   /* the places of a big room scroll; the end box keeps its buttons on screen */
.wvfoes.many { max-height: 92px; overflow-y: auto; overscroll-behavior: contain; gap: 4px; }
.wvchip { display: inline-flex; align-items: center; gap: 4px; background: var(--card); border: 1px solid var(--line); border-radius: 99px; padding: 2px 8px; font-size: 11.5px; color: var(--dim); max-width: 48%; }
.wvchip b { color: var(--text); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 70px; } .wvchip.won { border-color: var(--good); } .wvchip.won b { color: var(--good); }
.wvchip .wvmini { grid-template-columns: repeat(5, 6px); gap: 1px; margin: 0; } .wvchip .wvmini i { width: 6px; height: 6px; }
</style>`);
document.body.insertAdjacentHTML('beforeend', `
<section id="wvHome" class="screen" hidden>
  <div class="top"><button class="small" data-go="wordle">→ לוורדל</button><span class="pill" id="wvStats"></span></div>
  <h2>⚔️ וורדל - דו-קרב</h2>
  <p class="note" style="text-align:center;margin:0 0 8px">אותה מילה לכולם, באותו רגע. מי שמפצח ראשון - מנצח! רואים את הצבעים של היריבים (בלי האותיות). 3 דקות.</p>
  <input class="ans" id="wvName" maxlength="16" dir="auto" placeholder="השם שלכם במשחק">
  <p class="fb" id="wvMsg"></p>
  <button class="big" id="wvQuickBtn">🎲 חיפוש יריב</button>
  <p class="note" id="wvWaitN" style="text-align:center"></p>
  <div class="row3"><button id="wvInvOnBtn">🟢 חבר מחובר</button><button id="wvRoomBtn">👥 חדר (עד 20)</button></div>
  <div class="row"><input class="ans" id="wvCode" maxlength="5" placeholder="קוד חדר" style="direction:ltr;text-transform:uppercase;flex:1;min-width:0"><button id="wvJoinBtn">הצטרפות</button></div>
  <details class="card h2h"><summary>📊 היריבים שלי</summary><div class="list" id="wvH2H"></div></details>
</section>
<section id="wvWait" class="screen" hidden>
  <div class="top"><button class="small" id="wvwBack">✖ ביטול</button></div>
  <h2 id="wvwTitle" style="text-align:center"></h2>
  <p id="wvwText" style="text-align:center"></p>
  <div class="code" id="wvwCode" hidden></div>
  <button id="wvwShare" hidden>📤 שליחת קישור</button>
  <button class="big" id="wvwInv" hidden>📨 הזמנת חברים שמחוברים עכשיו</button>
  <div class="list" id="wvwPlayers" hidden></div>
  <button class="big" id="wvwStart" hidden></button>
</section>`);
$('wdGrid').insertAdjacentHTML('beforebegin', '<div class="wvfoes" id="wvFoes" hidden></div>');
$('wdEnd').insertAdjacentHTML('afterend', `<div class="card" id="wvEnd" hidden>
  <div style="font-size:22px;font-weight:900" id="wvEndTitle"></div>
  <div class="sub" id="wvEndWord" style="font-size:17px"></div>
  <div class="list" id="wvEndList" style="margin-top:6px"></div>
  <div class="list" id="wvEndH2H"></div>
  <div class="row" style="margin-top:8px"><button class="big" id="wvAgain">🔁 משחק חוזר</button><button id="wvBackVs">⚔️ לדו-קרב</button></div>
</div>`);
document.querySelectorAll('#wvHome [data-go]').forEach((b) => { b.onclick = () => go(b.dataset.go); });

// ---------- the room ----------
function wvBusy() { return !!(WV && WV.st.start && !WV.over && WV.st.start.players.some((p) => p.u === WV.me)); }
function wvGroupCode() { return WV && WV.grp && !WV.over && !WV.dead && !WV.st.start && WV.st.host ? WV.code : ''; }
function wvStop() {
  if (!WV) return;
  const v = WV;
  v.dead = true; clearTimeout(v.poll); clearInterval(v.iv); clearInterval(v.lobbyT);
  if (v.lobbyT && !v.st.start) post('shwvlobby', { ty: 'gone', code: v.code });
  WV = null;
  if (WG && WG.kind === 'vs') WG = null;
  $('wvFoes').hidden = true; $('wvEnd').hidden = true;
}
function wvOpen(code, host, grp) {
  wvStop();
  const v = WV = { code, topic: 'shwv-' + code, host, grp: !!grp, me: S.fb.u, msgs: new Set(), pk: '', st: { host: null, joins: [], start: null, g: {}, next: '' }, view: '', dead: false, over: false, kicked: new Set() };
  const poll = async () => {
    if (v.dead) return;
    try {
      const r = await fbCall('/t/' + v.topic + '.json?orderBy=%22%24key%22' + (v.pk ? '&startAt=%22' + encodeURIComponent(v.pk) + '%22' : ''));
      if (r.ok) { const j = (await r.json()) || {}; for (const k of Object.keys(j).sort()) { wvTake(v, k, j[k]); if (k > v.pk) v.pk = k; } }
    } catch (e) { /* next round */ }
    v.poll = setTimeout(poll, window.SHAL_FETCH ? 250 : 700);
  };
  poll();
  v.iv = setInterval(wvTick, 250);
  return v;
}
function wvTake(v, k, m) {
  if (v !== WV || v.msgs.has(k) || !m || typeof m.m !== 'string') return;
  v.msgs.add(k);
  let o; try { o = JSON.parse(m.m); } catch (e) { return; }
  if (!o || typeof o !== 'object') return;
  o.u = m.u; o.t = +m.t || 0;
  const st = v.st;
  if (o.ty === 'host' && !st.host) st.host = o;
  else if (o.ty === 'join' && st.host && o.u !== st.host.u && !st.joins.some((x) => x.u === o.u) && !v.kicked.has(o.u)) st.joins.push(o);
  else if (o.ty === 'start' && !st.start && st.host && o.u === st.host.u && /^[a-v]{5}$/.test(String(o.w)) && Array.isArray(o.players)) {
    o.players = o.players.slice(0, ROOM_MAX).map((p) => ({ u: String(p && p.u || ''), n: nm16(p && p.n) })).filter((p) => p.u && !v.kicked.has(p.u));
    st.start = o;
  } else if (o.ty === 'g' && Number.isInteger(o.i) && o.i >= 0 && o.i < 6 && /^[012]{5}$/.test(String(o.c))) {
    const L = st.g[o.u] || (st.g[o.u] = {});
    if (!L[o.i]) L[o.i] = { i: o.i, c: o.c, win: !!o.win && o.c === '22222', t: o.t };
  } else if (o.ty === 'next' && /^[A-Z0-9]{5}$/.test(o.code) && o.u !== v.me) st.next = o.code;
  else if (o.ty === 'kick') kickOk(v.topic, o).then((ok) => {
    if (!ok || WV !== v) return;
    v.kicked.add(o.who);
    st.joins = st.joins.filter((x) => x.u !== o.who);
    if (st.start) st.start.players = st.start.players.filter((x) => x.u !== o.who || x.u === v.me);
    v.lobbySig = ''; wvTick();
  });
}
async function wvSend(o) {
  const v = WV;
  for (let k = 0; k < 4 && v && !v.dead; k++) {
    const t0 = Date.now(), key = await post(v.topic, o);
    if (key) { if (typeof key === 'string') clockFrom(key, t0, Date.now()); return true; }
    await new Promise((r) => setTimeout(r, 700));
  }
  return false;
}
function wvRank() {   // every player: rows of colors, cracked (and when), best row; sorted best first
  const v = WV, S0 = v.st.start, begin = S0.t + WV_GO;
  return S0.players.map((p) => {
    const L = Object.values(v.st.g[p.u] || {}).sort((a, b) => a.i - b.i), w = L.find((x) => x.win);
    const best = L.reduce((m, x) => Math.max(m, [...x.c].reduce((s, ch) => s + (ch === '2' ? 10 : ch === '1' ? 1 : 0), 0)), 0);
    return { u: p.u, n: p.n, me: p.u === v.me, rows: L.map((x) => x.c), win: !!w, sec: w ? Math.max(0, (w.t - begin) / 1000) : null, tries: w ? w.i + 1 : L.length,
      best, done: !!w || L.length >= 6, s: w ? 100000 - Math.round((w.t - begin) / 100) : best };
  }).sort((a, b) => b.s - a.s);
}
const wvClock = (sec) => Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0');
function wvTick() {
  const v = WV;
  if (!v || v.dead) return;
  const st = v.st;
  if (['wvWait', 'wordle'].every((id) => $(id).hidden)) { wvStop(); return; }   // the player left the duel screens
  if (v.kicked.has(v.me) && !v.over) { v.over = true; wvMsg('🥾 מנהל/ת הוציא/ה אותך מהמשחק'); return; }
  if (!st.start) {
    if (st.host && v.host && !v.grp && st.joins.length && !v.starting) {   // 1-on-1: start with the first player who joins
      v.starting = true;
      wvSend({ ty: 'start', w: wvPick(), m: wm(), players: [{ u: v.me, n: wvName() }, { u: st.joins[0].u, n: nm16(st.joins[0].n) }] });
    }
    if (v.grp && st.host) wvLobby();
    return;
  }
  const S0 = st.start;
  if (!S0.players.some((p) => p.u === v.me)) { if (!v.over) { v.over = true; if (v.onFull) v.onFull(); else wvMsg('המשחק בחדר הזה כבר התחיל'); } return; }
  if (v.onStart) { const f = v.onStart; v.onStart = null; f(); }
  if (v.lobbyT) { clearInterval(v.lobbyT); v.lobbyT = 0; post('shwvlobby', { ty: 'gone', code: v.code }); }
  if (v.over) return;
  const now = wvNow(), begin = S0.t + WV_GO, end = begin + WV_SEC * 1000;
  if (now < begin) return wvCount(begin);
  if (v.view !== 'play') wvPlay();
  const R = wvRank();
  if (now >= end + 1500 || R.every((x) => x.done) || (S0.players.length === 2 && R.some((x) => x.win))) return wvEnd(R);
  wvFoes(R);
  if (!$('wordle').hidden) {
    $('wdTitle').textContent = '⚔️ ' + wvClock(Math.max(0, (end - now) / 1000));
    if (WG && WG.kind === 'vs' && WG.rec.st) $('wdMsg').textContent = (WG.rec.st === 'win' ? '🎖️ פיצחתם!' : '😅 נגמרו הניסיונות.') + ' ממתינים לשאר השחקנים...';
  }
}
function wvPick() {   // a word from the host's list, not one of their recent ones
  const x = wState(), L0 = WL.ANS[wm()], L = L0.filter((w) => !(x.recent || []).includes(w));
  const w = (L.length ? L : L0)[Math.floor(Math.random() * (L.length || L0.length))];
  x.recent = (x.recent || []).concat(w).slice(-30); save();
  return WL.code(w);
}
function wvCount(begin) {
  if (WV.view !== 'c') {
    WV.view = 'c';
    const P = WV.st.start.players;
    wvWait(P.length === 2 ? '⚔️ ' + P[0].n + ' נגד ' + P[1].n : '👥 ' + P.length + ' שחקנים', '', '');
  }
  $('wvwText').textContent = 'מתחילים בעוד ' + Math.max(1, Math.ceil((begin - wvNow()) / 1000)) + '... מי שמפצח ראשון - מנצח!';
}
function wvPlay() {
  const v = WV;
  v.view = 'play';
  WG = { kind: 'vs', m: wm(), ans: wvDec(v.st.start.w), rec: { g: [], st: '' }, cur: '' };
  $('wvEnd').hidden = true; $('wvFoes').hidden = false; $('wdMsg').textContent = '';
  go('wordle');
}
function wvGuess(i, w) {   // wordle.js calls this for every guess in a duel
  const v = WV;
  if (!v || v.over || !WG || WG.kind !== 'vs') return;
  const c = wColors(w, WG.ans).join('');
  wvSend({ ty: 'g', i, c, win: c === '22222' ? 1 : 0 });
}
function wvFoes(R) {
  const foes = R.filter((x) => !x.me), many = foes.length > 5;
  $('wvFoes').classList.toggle('many', many);
  const html = many ? foes.map((x) => {   // a big room: name, the colours of their last row, status
    const last = x.rows[x.rows.length - 1] || '';
    let cells = ''; for (let k = 0; k < 5; k++) { const ch = last[k]; cells += `<i class="${ch === '2' ? 'g' : ch === '1' ? 'y' : ch === '0' ? 'x' : ''}"></i>`; }
    return `<span class="wvchip${x.win ? ' won' : ''}"><b>${esc(x.n)}</b><span class="wvmini">${cells}</span>${x.win ? '✅' : x.done ? '❌' : x.rows.length + '/6'}</span>`;
  }).join('') : foes.map((x) => {
    let cells = '';
    for (let r = 0; r < 6; r++) for (let k = 0; k < 5; k++) { const ch = (x.rows[r] || '')[k]; cells += `<i class="${ch === '2' ? 'g' : ch === '1' ? 'y' : ch === '0' ? 'x' : ''}"></i>`; }
    return `<div class="wvfoe${x.win ? ' won' : ''}"><b>${esc(x.n)}</b><div class="wvmini">${cells}</div>${x.win ? '✅ ' + wvClock(x.sec) : x.done ? '❌' : x.rows.length + '/6'}</div>`;
  }).join('');
  if ($('wvFoes').dataset.h !== html) { $('wvFoes').innerHTML = html; $('wvFoes').dataset.h = html; }
}
function wvEnd(R) {
  const v = WV;
  v.over = true; v.view = 'end';
  const S0 = v.st.start, ans = wvDec(S0.w);
  if (WG && WG.kind === 'vs') { if (!WG.rec.st) WG.rec.st = 'over'; if (!$('wordle').hidden) wRender(); }
  wvFoes(R);
  const me = R.find((x) => x.me) || { s: -1 }, top = R[0], firsts = R.filter((x) => x.s === top.s).length;
  const res = me.s === top.s ? (firsts === 1 ? 'w' : 'd') : 'l';
  wvRec()[res]++; save();
  S.pend.push({ tp: 'shwlvs', m: { r: res, n: S.name || '' } }); flush();
  $('wdMsg').textContent = '';
  $('wdTitle').textContent = '⚔️ דו-קרב';
  $('wvEndTitle').textContent = res === 'w' ? '🏆 ניצחתם!' : res === 'd' ? '🤝 תיקו!' : '😅 הפסדתם הפעם';
  $('wvEndWord').textContent = 'המילה: ' + WL.show5(ans);
  let place = 0;
  $('wvEndList').innerHTML = R.map((x, k) => {
    if (k === 0 || x.s !== R[k - 1].s) place = k;
    return `<div class="it"><span class="t">${MEDAL[place] || place + 1 + '.'} ${esc(x.n)}${x.me ? ' (אתם)' : ''}<small>${x.win ? 'פיצח/ה ' + (x.tries === 1 ? 'בניסיון הראשון' : 'ב-' + x.tries + ' ניסיונות') + ' · ' + wvClock(x.sec) : 'לא פיצח/ה' + (x.best ? ' · השורה הכי טובה: ' + Math.floor(x.best / 10) + '🟩 ' + (x.best % 10) + '🟨' : '')}</small></span></div>`;
  }).join('');
  $('wvEndH2H').innerHTML = h2hResults('wordle', me.s, R.filter((x) => !x.me).map((x) => ({ u: x.u, n: x.n, s: x.s })));
  $('wvAgain').textContent = '🔁 משחק חוזר';
  $('wvEnd').hidden = false;
  if (!$('wordle').hidden) setTimeout(() => { try { $('wvEnd').scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { /* old browser */ } }, 300);
  const watchNext = setInterval(() => {
    if (WV !== v || $('wvEnd').hidden) { clearInterval(watchNext); return; }
    if (v.st.next) $('wvAgain').textContent = '🔁 הצטרפו למשחק החוזר!';
  }, 500);
  afterGameAd();
}
async function wvRematch() {
  const v = WV;
  if (v && v.st.next) return wvJoinCode(v.st.next);
  const code = rid(5), grp = v ? v.grp : false;
  if (v) await wvSend({ ty: 'next', code });
  await wvHost(grp, code);
}
$('wvAgain').onclick = wvRematch;
$('wvBackVs').onclick = () => { wvStop(); go('wvHome'); };
function wvMsg(t) { wvStop(); go('wvHome'); $('wvMsg').textContent = t; }
function wvWait(title, text, code) {
  $('wvwTitle').textContent = title; $('wvwText').textContent = text;
  $('wvwCode').hidden = !code; $('wvwCode').textContent = code || '';
  $('wvwShare').hidden = !code; $('wvwInv').hidden = true; $('wvwPlayers').hidden = true; $('wvwStart').hidden = true;
  show('wvWait');
}
function wvLobby() {   // a room with friends before the start
  const v = WV, st = v.st, lobby = [st.host].concat(st.joins).slice(0, ROOM_MAX), host = st.host.u === v.me;
  if (!host && !lobby.some((m) => m.u === v.me) && st.joins.some((m) => m.u === v.me)) { wvMsg('החדר ' + v.code + ' מלא (' + ROOM_MAX + ' שחקנים)'); return; }   // came in after the room filled up
  const sig = lobby.map((m) => m.u).join() + host;
  if (v.view === 'lobby' && v.lobbySig === sig) return;
  v.view = 'lobby'; v.lobbySig = sig;
  wvWait('👥 חדר וורדל', host ? 'שלחו את הקישור או את הקוד לחברים, או הזמינו מי שמחובר. כשכולם בפנים - מתחילים.' : 'אתם בחדר! ממתינים שהמארח/ת יתחיל/תתחיל.', v.code);
  $('wvwInv').hidden = lobby.length >= ROOM_MAX;
  $('wvwPlayers').hidden = false;
  $('wvwPlayers').innerHTML = roomPlayersHtml(lobby, v.me, (m) => nm16(m.n));
  $('wvwStart').hidden = !host;
  $('wvwStart').disabled = lobby.length < 2;
  $('wvwStart').textContent = lobby.length < 2 ? 'ממתינים לשחקן נוסף...' : '▶ התחלת המשחק (' + lobby.length + ' שחקנים)';
}
$('wvwStart').onclick = () => {
  const v = WV;
  if (!v || v.starting || !v.st.host || v.st.host.u !== v.me) return;
  const lobby = [v.st.host].concat(v.st.joins).slice(0, ROOM_MAX);
  if (lobby.length < 2) return;
  v.starting = true; $('wvwStart').disabled = true;
  wvSend({ ty: 'start', w: wvPick(), m: wm(), players: lobby.map((m) => ({ u: m.u, n: nm16(m.n) })) });
};
$('wvwInv').onclick = () => { if (!S.name) return toast('קודם בוחרים שם'); chatOpen('on'); };
$('wvwShare').onclick = async () => {
  const code = $('wvwCode').textContent, link = location.origin + location.pathname + '#wv=' + code;
  const text = '🟩 בואו לדו-קרב וורדל! קוד החדר: ' + code + '\n' + link;
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('הקישור הועתק'); } catch (e) { prompt('העתיקו:', text); }
};
$('wvwBack').onclick = () => { WVX.qtok++; wvStop(); go('wvHome'); };
async function wvHost(grp, code) {
  try { await fbTok(); } catch (e) { wvMsg('אין חיבור לאינטרנט'); return null; }
  code = code || rid(5);
  const v = wvOpen(code, true, grp);
  await wvSend({ ty: 'host', n: wvName(), grp: grp ? 1 : 0 });
  if (WV !== v) return null;
  if (grp) { if (v.st.host) wvLobby(); else wvWait('👥 חדר וורדל', 'פותחים חדר...', code); }
  else wvWait('⚔️ דו-קרב וורדל', 'ממתינים ליריב. שלחו לחבר את הקוד או את הקישור:', code);
  return v;
}
function wvTryJoin(code) {   // true when this player is in: a game started with them, or a room's lobby
  return new Promise(async (res) => {
    try { await fbTok(); } catch (e) { return res(false); }
    const v = wvOpen(code, false, false), t0 = Date.now();
    let sent = false, done = false;
    const end = (ok) => { if (done) return; done = true; clearInterval(chk); res(ok); };
    v.onStart = () => end(true);
    v.onFull = () => end(false);
    const chk = setInterval(() => {
      if (WV !== v || v.dead) return end(false);
      const st = v.st;
      if (st.host && st.host.u === v.me) return end(false);
      if (st.host && !sent && !st.start) { sent = true; v.grp = !!st.host.grp; wvSend({ ty: 'join', n: wvName() }); }
      if (sent && v.grp && !st.start && st.joins.some((m) => m.u === v.me)) return end(true);
      if (Date.now() - t0 > 7000 && !st.start) { wvStop(); end(false); }
    }, 150);
  });
}
async function wvJoinCode(code) {
  code = String(code || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{5}$/.test(code)) { go('wvHome'); $('wvMsg').textContent = 'הקוד הוא 5 תווים'; return; }
  WVX.qtok++;
  wvWait('🟩 מצטרפים...', 'מתחברים לחדר ' + code, '');
  if (!(await wvTryJoin(code))) wvMsg('החדר ' + code + ' לא נמצא, כבר מלא, או שהמשחק כבר התחיל');
}
async function wvLobbyWaits() {
  try {
    const r = await fbCall('/t/shwvlobby.json?orderBy=%22%24key%22&limitToLast=30');
    if (!r.ok) return [];
    const j = (await r.json()) || {}, last = {};
    for (const k of Object.keys(j).sort()) { try { const o = JSON.parse(j[k].m); if (o && j[k].u) { o.u = j[k].u; o.t = +j[k].t || 0; last[o.u] = o; } } catch (e) { /* skip */ } }
    return Object.values(last).filter((o) => o.ty === 'wait' && o.u !== S.fb.u && /^[A-Z0-9]{5}$/.test(o.code) && Math.abs(wvNow() - o.t) < 70000).sort((a, b) => (a.s || a.t) - (b.s || b.t));
  } catch (e) { return []; }
}
async function wvQuick() {   // join whoever has waited longest, or open a room and wait in the list
  const tok = ++WVX.qtok;
  wvWait('🎲 מחפשים יריב...', 'בודקים מי מחכה עכשיו', '');
  try { await fbTok(); } catch (e) { return wvMsg('אין חיבור לאינטרנט'); }
  const tried = new Set();
  for (const w of await wvLobbyWaits()) {
    if (tok !== WVX.qtok) return;
    if (tried.has(w.code)) continue;
    tried.add(w.code);
    $('wvwText').textContent = 'מצטרפים ל' + nm16(w.n) + '...';
    if (await wvTryJoin(w.code)) return;
  }
  if (tok !== WVX.qtok) return;
  const v = await wvHost(false);
  if (!v || tok !== WVX.qtok) return;
  const since = wvNow();
  const postWait = () => { if (WV === v && !v.st.start && tok === WVX.qtok) post('shwvlobby', { ty: 'wait', code: v.code, n: wvName(), s: since }); };
  const look = async () => {   // every 5 s: someone who started waiting before me? the newer one moves
    if (WV !== v || v.st.start || tok !== WVX.qtok) return;
    const older = (await wvLobbyWaits()).find((w) => ((w.s || w.t) < since || ((w.s || w.t) === since && w.u < S.fb.u)) && !tried.has(w.code));
    if (older && WV === v && !v.st.start && tok === WVX.qtok) {
      tried.add(older.code);
      wvStop();
      wvWait('🎲 מחפשים יריב...', 'מצטרפים ל' + nm16(older.n) + '...', '');
      if (!(await wvTryJoin(older.code)) && tok === WVX.qtok) wvQuick();
    }
  };
  let n = 0;
  v.lobbyT = setInterval(() => { if (++n % 4 === 0) postWait(); look(); }, 5000);
  postWait(); setTimeout(look, 1200);
  wvWait('🎲 מחפשים יריב...', 'ממתינים לשחקן נוסף. אפשר גם להזמין חבר עם הקוד:', v.code);
}
async function wvWaitCount() {
  if ($('wvHome').hidden) return;
  try { await fbTok(); } catch (e) { return; }
  const n = (await wvLobbyWaits()).length;
  $('wvWaitN').textContent = n ? '🟢 ' + (n === 1 ? 'שחקן/ית אחד/ת מחפש/ת יריב עכשיו' : n + ' מחפשים יריב עכשיו') : 'אף אחד לא מחפש יריב כרגע';
}
setInterval(() => { if (!$('wvHome').hidden && document.visibilityState === 'visible' && !DBOFF) wvWaitCount(); }, 20000);
function wvRender(id) {   // go() calls this before showing wvHome
  if (id !== 'wvHome') return;
  const x = wvRec();
  $('wvName').value = S.name || '';
  $('wvStats').textContent = '🏆 ' + x.w + ' · ✖ ' + x.l + ' · 🤝 ' + x.d;
  $('wvH2H').innerHTML = h2hList('wordle');
  $('wvMsg').textContent = '';
  wvWaitCount();
}
$('wvName').onchange = () => { const err = setName($('wvName').value); if (err) { toast(err); $('wvName').value = S.name || ''; } };
async function wvInvite(u, n) {   // a duel with a friend who is online: the invite shows up inside their game
  if (!S.name) return toast('קודם בוחרים שם');
  if (typeof chatClose === 'function') chatClose();
  WVX.qtok++;
  wvWait('🟩 הזמנה לדו-קרב', 'יוצרים חדר...', '');
  const v = await wvHost(false);
  if (!v) return;
  const ok = await post('shin-' + u, { ty: 'inv', gm: 'wv', n: S.name, code: v.code });
  if (WV !== v) return;
  wvWait('🟩 הזמנת את ' + nm16(n), ok ? 'ההזמנה הופיעה אצלו/ה במשחק. ממתינים לתשובה...' : 'ההזמנה לא נשלחה - אפשר לשלוח את הקוד', v.code);
  setTimeout(() => { if (WV === v && !v.st.start) $('wvwText').textContent = nm16(n) + ' לא ענה/תה. אפשר לחכות, או לשלוח את הקוד למישהו אחר.'; }, 120000);
}
const wvNeedName = () => { if (!S.name) { toast('קודם כותבים שם'); return true; } return false; };
$('wvInvOnBtn').onclick = () => { if (!wvNeedName()) chatOpen('on'); };
$('wvQuickBtn').onclick = () => { if (!wvNeedName()) wvQuick(); };
$('wvRoomBtn').onclick = () => { if (wvNeedName()) return; WVX.qtok++; wvWait('👥 חדר וורדל', 'פותחים חדר...', ''); wvHost(true); };
$('wvJoinBtn').onclick = () => { if (!wvNeedName()) wvJoinCode($('wvCode').value); };
$('wvCode').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('wvJoinBtn').click(); });

// leaving the Wordle screen in the middle of a duel: ask first
function wvLeave(then) {
  if (wvBusy() && !confirm('לצאת מהדו-קרב? השאר ימשיכו בלעדיך.')) return;
  if (WV) wvStop();
  then();
}
document.querySelector('#wordle .top [data-go="hub"]').onclick = () => wvLeave(() => go('hub'));
$('wdBoardBtn').onclick = () => wvLeave(() => go('wboard'));
$('wdTabDay').onclick = () => wvLeave(() => { S.wdTab = 'day'; save(); wOpen('day'); });
$('wdTabPr').onclick = () => wvLeave(() => { S.wdTab = 'pr'; save(); wOpen('pr'); });
$('wdTabVs').onclick = () => go('wvHome');
