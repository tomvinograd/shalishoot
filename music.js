// ---------- 🎵 ציר השירים (Tom 7 Dec 2026: "a game like Hitster, with music from Spotify") ----------
// A music timeline game: a song plays, everyone places it on their OWN timeline of songs (older above, newer below);
// right = the card stays, wrong = it is gone. The first to reach the target (10, or 6 in a short game) wins.
// Music: Spotify's 30-second clips (music-q.js: the track id + the clip's id), played by an <audio> on the phone that
// opened the room (the host) - one phone plays, every other phone holds a timeline (Tom's choice). Others can play it
// too (🔊 also here) for friends who are not in the same room. After each song: its name, singer, year + a Spotify link.
// Room /t/shms-<code>: host {ty:'host', n}; players {ty:'join', n}; host {ty:'start', players: [{u, n, c: start card}],
// deck: [song...], win, pk}; host {ty:'r', i: round, s: song} (again for the same i = another song, its placements
// drop); players {ty:'p', i, pos} (the first per round counts); host {ty:'v', i} = reveal (anyone, 15 s after the
// deadline, if the host is gone); {ty:'next', code} = a rematch room; {ty:'bye'} = left. Everything is worked out from
// Bonus (28 Dec 2026, asked by a player): with the lock a player may also send b: [title, singer, year] - every right one is a
// ⭐, and 3 ⭐ save one wrong placement by themselves (the song still goes in). Only when every phone in the room knows it
// (join carries b: 1, start carries bn: 1), so all phones always work out the same timelines. A bonus game has 60 s a song.
// the messages in key (server time) order, so every phone gets the same timelines. Practice alone = the same engine on
// this phone, no network, no timer.
'use strict';
const msIc = (f, big) => `<img class="uic" src="ui/${f}.webp" alt=""${big ? ' style="width:1.9em;height:1.9em;vertical-align:-.6em"' : ''}>`;   // painted icons (Tom's sheet-music)
const MS_SEC = 40, MS_SEC_BN = 60, MS_SAVE = 3, MS_MAX = 20, MS_CLIP = 'https://p.scdn.co/mp3-preview/', MS_SP = 'https://open.spotify.com/track/';
const MSX = { pack: 'mix', win: 10 };
let MS = null;
const msNow = () => Date.now() + (CLK.off || 0);
// v2.31 (Tom: 'next song sometimes stays on the results and plays another song'): a phone's request can hang with no
// answer (screen locked, network switch) - every send and every read now gives up after a few seconds and tries again
const msRace = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r(false), ms))]);
const msName = () => (S.name || '').trim() || 'שחקן ' + (S.fb.u || 'xyz').slice(-3).toUpperCase();
const msSong = (i) => { const x = MS_SONGS[i]; return x ? { i, id: x[0], clip: x[1], y: x[2], t: x[3], a: x[4], il: !!x[5] } : null; };
const msY = (i) => (MS_SONGS[i] ? MS_SONGS[i][2] : 0);
const msSt = () => { if (!S.ms || typeof S.ms !== 'object') S.ms = { pack: 'mix', win: 10, best: {}, games: 0 }; return S.ms; };
const PACKS = { mix: 'הכול', il: 'ישראלי', int: 'לועזי' };

document.head.insertAdjacentHTML('beforeend', `<style>
.msopts { display: flex; gap: 6px; justify-content: center; flex-wrap: wrap; margin: 4px 0; }
.msopts span { color: var(--dim); font-size: 13px; width: 100%; text-align: center; }
.msopts button { width: auto; margin: 0; padding: 7px 12px; font-size: 15px; }
.msopts button.on { background: linear-gradient(#6b7a33, #4e5a24); border-color: #d9e08f; color: #fff; }
.msfoes { display: flex; flex-wrap: wrap; gap: 5px; justify-content: center; margin: 0 0 6px; }
.msfoe { background: var(--card); border: 1px solid var(--line); border-radius: 99px; padding: 3px 10px; font-size: 13px; color: var(--dim); white-space: nowrap; max-width: 47%; overflow: hidden; text-overflow: ellipsis; }
.msfoes.many { max-height: 84px; overflow-y: auto; overscroll-behavior: contain; gap: 4px; } .msfoes.many .msfoe { font-size: 12px; padding: 2px 8px; max-width: 31%; }
#mseList { max-height: 40vh; max-height: 40dvh; overflow-y: auto; overscroll-behavior: contain; }
body:has(#msvPlay:not([hidden])) .kickbtn, body:has(#msvWait:not([hidden])) .kickbtn { bottom: calc(78px + env(safe-area-inset-bottom)); }   /* the admin's 🥾 above the lock / start button */
.mslob { display: flex; flex-wrap: wrap; gap: 4px; justify-content: center; padding: 6px 4px 4px; } .mslob .msfoe { font-size: 12.5px; padding: 2px 9px; max-width: 48%; }
.msfoe b { color: var(--khaki); } .msfoe.me { border-color: var(--gold); } .msfoe.done { color: var(--good); } .msfoe.ok b { color: var(--good); } .msfoe.no b { color: var(--bad); } .msfoe.gone { opacity: .45; }
.msbox { background: var(--card); border: 2px solid var(--line); border-radius: 16px; padding: 10px 12px; margin: 0 0 8px; text-align: center; }
.msbox .row { align-items: center; }
.msbox button { margin: 4px 0; }
.msbar { height: 8px; border-radius: 99px; background: rgba(0, 0, 0, .3); overflow: hidden; margin: 6px 0 2px; }
.msbar i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #3f6b23, #8fcf6a); }
.msrev { font-size: 15px; line-height: 1.35; }
.msrev .y { font-size: 34px; font-weight: 900; color: var(--gold); direction: ltr; display: block; line-height: 1.1; }
.msrev .tt { font-weight: 800; font-size: 17px; color: var(--text); unicode-bidi: plaintext; }
.msrev .aa { color: var(--dim); unicode-bidi: plaintext; }
.msrev .res { font-weight: 900; margin-top: 4px; } .msrev .res.ok { color: var(--good); } .msrev .res.no { color: var(--bad); }
.msrev a { color: var(--dim); font-size: 13px; }
.mstl { display: flex; flex-direction: column; gap: 0; margin: 0 0 8px; }
.mstl .end { text-align: center; color: var(--dim); font-size: 12px; margin: 2px 0; }
.mscard { display: flex; align-items: center; gap: 10px; background: var(--card2); border: 2px solid var(--line); border-radius: 12px; padding: 5px 10px; min-height: 40px; }
.mscard .y { flex: none; width: 52px; font-size: 20px; font-weight: 900; color: var(--gold); direction: ltr; text-align: center; }
.mscard .w { flex: 1; min-width: 0; font-size: 13px; line-height: 1.25; text-align: right; }
.mscard .w b { display: block; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; unicode-bidi: plaintext; text-align: right; }
.mscard .w span { color: var(--dim); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; unicode-bidi: plaintext; text-align: right; }
.mscard.new { border-color: var(--good); box-shadow: 0 0 12px rgba(143, 207, 106, .45); }
.mscard.ghost { border: 2px dashed var(--gold); background: rgba(232, 195, 90, .12); justify-content: center; font-weight: 900; color: var(--gold); }
.mscard.bad { border: 2px dashed var(--bad); background: rgba(224, 112, 90, .12); }
#msTl .msslot { margin: 3px 0; padding: 2px 8px; font-size: 13px; font-weight: 700; border: 1px dashed var(--line); border-image: none; background: none; box-shadow: none; color: var(--dim); border-radius: 10px; min-height: 26px; }
#msTl .msslot:active { background: rgba(232, 195, 90, .15); }
/* v1.99 (Tom): with many songs only the timeline scrolls - the song, the players and the lock button stay put */
#msvWait:not([hidden]) { display: flex; flex-direction: column; box-sizing: border-box; height: 100vh; height: 100dvh; padding-bottom: calc(10px + env(safe-area-inset-bottom)); }
#msvWait > * { flex: none; } #msvWait > #mswPlayers { flex: 0 1 auto; min-height: 90px; overflow-y: auto; overscroll-behavior: contain; }   /* a room of 20: only the names list scrolls, Start stays on screen */
#msvPlay:not([hidden]) { display: flex; flex-direction: column; box-sizing: border-box; height: 100vh; height: 100dvh; padding-bottom: calc(10px + env(safe-area-inset-bottom)); }
#msvPlay > * { flex: none; }
#msvPlay > #msTl { flex: 1 1 auto; min-height: 110px; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; position: relative; margin-bottom: 0; padding: 4px 2px;
  -webkit-mask-image: linear-gradient(transparent, #000 10px, #000 calc(100% - 10px), transparent); mask-image: linear-gradient(transparent, #000 10px, #000 calc(100% - 10px), transparent); }
#msLock { margin: 0; flex: 1; min-width: 0; }
.msgo { display: flex; gap: 8px; margin-top: 8px; } #msBon { width: auto; margin: 0; flex: none; padding: 8px 12px; }
#msBonOv .ngbox::before { background-image: url(ui/p-medal.webp); } #msBonOv .ans { margin: 0 0 8px; text-align: center; } #msB2::placeholder { direction: rtl; }
.msb3 { display: flex; gap: 10px; justify-content: center; font-size: 14px; font-weight: 800; margin-top: 2px; } .msb3 .ok { color: var(--gold); } .msb3 .no { color: var(--dim); }
.msrules { text-align: right; font-size: 14px; line-height: 1.55; color: var(--dim); }
.msrules b { color: var(--text); }
</style>`);
document.body.insertAdjacentHTML('beforeend', `
<section id="msv" class="screen" hidden>
  <div class="top"><button class="small" data-go="hub">→ למשחקים</button><span class="pill" id="msStats"></span></div>
  <h2 style="text-align:center">🎵 ציר השירים</h2>
  <p class="note" style="margin:0 0 8px">שיר מתנגן - ואתם מנחשים איפה הוא נכנס בציר הזמן שלכם: לפני, אחרי או בין השירים שכבר יש לכם. צדקתם = השיר נשאר. הראשון שמגיע ל-<b id="msWinTxt">10</b> שירים מנצח!</p>
  <input class="ans" id="msName" maxlength="16" dir="auto" placeholder="השם שלכם במשחק">
  <div class="msopts" id="msPackRow"><span>אילו שירים?</span><button data-pk="mix">🎶 הכול</button><button data-pk="il">🇮🇱 ישראלי</button><button data-pk="int">🌍 לועזי</button></div>
  <div class="msopts" id="msWinRow"><span>אורך המשחק</span><button data-w="6">⚡ קצר (6)</button><button data-w="10">🎯 רגיל (10)</button></div>
  <p class="fb" id="msMsg"></p>
  <button class="big" id="msRoomBtn">👥 פתיחת חדר - הטלפון שלי משמיע</button>
  <div class="row"><input class="ans" id="msCode" maxlength="5" placeholder="קוד חדר" style="direction:ltr;text-transform:uppercase;flex:1;min-width:0"><button id="msJoinBtn">הצטרפות</button></div>
  <button id="msSoloBtn">🎧 תרגול לבד</button>
  <button id="msBoardBtn">🏆 טבלת ניצחונות</button>
  <details class="card"><summary>איך משחקים?</summary><div class="msrules">
    <p>• טלפון אחד <b>פותח חדר ומשמיע את השירים</b> (מומלץ להגביר!). כל השאר מצטרפים עם הקוד - ולכל אחד יש ציר זמן משלו בטלפון.</p>
    <p>• כל אחד מתחיל עם שיר אחד בציר, עם השנה שלו.</p>
    <p>• בכל סיבוב מתנגן קטע של 30 שניות. לוחצים על המקום בציר שבו השיר נכנס (שירים ישנים למעלה, חדשים למטה) ונועלים. יש ${MS_SEC_BN} שניות.</p>
    <p>• <b>⭐ בונוס</b> (לא חובה): לפני הנעילה אפשר לכתוב את שם השיר, את הזמר/ת או את השנה המדויקת. כל תשובה נכונה = כוכב, ו-3 כוכבים מצילים אוטומטית טעות אחת. בדואט מספיק שם אחד, ואפשר לכתוב שמות באנגלית באותיות עבריות.</p>
    <p>• אחרי שכולם נעלו - רואים את השיר, הזמר והשנה. צדקתם? השיר נכנס לציר שלכם. טעיתם? הוא הולך.</p>
    <p>• שנה זהה לשיר שכבר יש בציר - נחשב נכון משני הצדדים שלו.</p>
    <p>• השירים מספוטיפיי. אחרי כל שיר יש קישור לשמוע אותו עד הסוף.</p>
  </div></details>
</section>
<section id="msvWait" class="screen" hidden>
  <div class="top"><button class="small" id="mswBack">✖ ביטול</button></div>
  <h2 id="mswTitle" style="text-align:center"></h2>
  <p id="mswText" style="text-align:center"></p>
  <div class="code" id="mswCode" hidden></div>
  <button id="mswShare" hidden>📤 שליחת קישור</button>
  <button class="big" id="mswInv" hidden>📨 הזמנת חברים שמחוברים עכשיו</button>
  <div class="list" id="mswPlayers" hidden></div>
  <button class="big" id="mswStart" hidden></button>
</section>
<section id="msvPlay" class="screen" hidden>
  <div class="top"><button class="small xexit" id="msExit">✕</button><b id="msRound" style="color:var(--khaki)"></b><span class="pill" id="msTimer"></span></div>
  <div class="msfoes" id="msFoes"></div>
  <div class="msbox" id="msMusic"></div>
  <div class="msbox msrev" id="msRev" hidden></div>
  <div class="mstl" id="msTl"></div>
  <div class="msgo"><button id="msBon" hidden></button><button class="big" id="msLock" hidden></button></div>
</section>
<div class="ngov" id="msBonOv" hidden><div class="ngbox"><h2>⭐ מה עוד ידוע לך?</h2><p>כל תשובה נכונה = כוכב. 3 כוכבים מצילים טעות אחת בציר.</p>
  <input class="ans" id="msB0" maxlength="60" dir="auto" autocomplete="off" placeholder="שם השיר" enterkeyhint="next">
  <input class="ans" id="msB1" maxlength="60" dir="auto" autocomplete="off" placeholder="הזמר/ת או הלהקה" enterkeyhint="next">
  <input class="ans" id="msB2" maxlength="4" dir="ltr" inputmode="numeric" autocomplete="off" placeholder="השנה המדויקת" enterkeyhint="done">
  <button class="big" id="msBonOk">שמירה</button></div></div>
<section id="msvBoard" class="screen" hidden>
  <div class="top"><button class="small" data-go="msv">→ לציר השירים</button><span class="pill" id="msbMe"></span></div>
  <h2>🏆 טבלת ציר השירים</h2>
  <p class="note">כמה משחקים עם אחרים כל אחד ניצח (תרגול לבד לא נכנס; תיקו בצמרת לא נחשב ניצחון)</p>
  <div class="list" id="msbList"></div>
</section>
<section id="msvEnd" class="screen" hidden>
  <h2 id="mseTitle" style="text-align:center;font-size:26px"></h2>
  <p class="note" id="mseSub"></p>
  <div class="list" id="mseList"></div>
  <button class="big" id="mseAgain">🔁 משחק חוזר</button>
  <div class="row"><button id="mseBoard" style="flex:1">🏆 טבלת ניצחונות</button><button id="mseBack" style="flex:1">→ לדף המשחק</button></div>
  <h2 style="font-size:16px;text-align:center">הציר שלי</h2>
  <div class="mstl" id="mseTl"></div>
</section>`);
document.querySelectorAll('#msvBoard [data-go]').forEach((b) => { b.onclick = () => go(b.dataset.go); });
document.querySelectorAll('#msv [data-go]').forEach((b) => { b.onclick = () => { msStop(); go(b.dataset.go); }; });

// ---------- the music (only the phone that plays) ----------
const MSA = { el: null, s: -1, bad: false };
function msAudio() {
  if (MSA.el) return MSA.el;
  const a = MSA.el = new Audio();
  a.preload = 'auto';
  a.addEventListener('timeupdate', () => { const b = document.querySelector('#msMusic .msbar i'); if (b && a.duration) b.style.width = Math.min(100, (a.currentTime / a.duration) * 100) + '%'; });
  a.addEventListener('play', () => msMusicUi());
  a.addEventListener('pause', () => msMusicUi());
  a.addEventListener('ended', () => msMusicUi());
  a.addEventListener('error', () => { if (MSA.s >= 0) { MSA.bad = true; msMusicUi(); } });
  return a;
}
function msPlay(s, from) {   // call from a tap (phones allow sound only then)
  const a = msAudio(), x = msSong(s);
  if (!x) return;
  MSA.bad = false;
  if (MSA.s !== s) { MSA.s = s; a.src = MS_CLIP + x.clip; }
  try { a.currentTime = Math.max(0, Math.min(29, from || 0)); } catch (e) { /* not loaded yet */ }
  const p = a.play();
  if (p && p.catch) p.catch(() => { if (!MSA.bad) toast('לחצו ▶ כדי לשמוע'); msMusicUi(); });
}
function msPause() { if (MSA.el) MSA.el.pause(); }
function msSilence() { if (MSA.el) { MSA.el.pause(); MSA.el.removeAttribute('src'); try { MSA.el.load(); } catch (e) { /* fine */ } } MSA.s = -1; MSA.bad = false; }
const msPlaying = () => !!(MSA.el && !MSA.el.paused && !MSA.el.ended && MSA.s >= 0);

// ---------- a game: messages -> state ----------
function msNew(code, solo) {
  msStop();
  return (MS = { code, topic: 'shms-' + code, solo: !!solo, me: S.fb.u || 'me', grp: true, msgs: new Map(), pk: '', n: 0, dead: false, over: false, st: { host: null, joins: [], start: null }, g: null, sel: -1, view: '', here: false, lastI: -1, kicked: new Set() });
}
function msStop() {
  if (!MS) return;
  const v = MS;
  v.dead = true; clearTimeout(v.poll); clearInterval(v.iv);
  MS = null;
  msSilence();
}
function msBusy() { return !!(MS && !MS.solo && MS.g && !MS.over && MS.g.players.some((p) => p.u === MS.me)); }
function msTake(v, k, m) {
  if (v !== MS || v.msgs.has(k) || !m || typeof m.m !== 'string') return false;
  let o; try { o = JSON.parse(m.m); } catch (e) { return false; }
  if (!o || typeof o !== 'object' || Array.isArray(o)) return false;
  o.u = m.u; o.t = +m.t || 0;
  v.msgs.set(k, o);
  if (o.ty === 'kick' && !v.solo) kickOk(v.topic, o).then((ok) => {   // an admin removed a player (Tom 18 Dec): out of this room for good
    if (!ok || MS !== v || v.kicked.has(o.who)) return;
    v.kicked.add(o.who); v.lobbySig = ''; msCalc(v); msShow();
  });
  return true;
}
const msFits = (tl, s, pos) => { const y = msY(s), a = tl[pos - 1], b = tl[pos]; return (a === undefined || msY(a) <= y) && (b === undefined || y <= msY(b)); };
// [title, singer, year] as typed -> [1 right, 0 wrong, -1 not answered] for each
const MS_BM = new Map();
function msBonus(s, b) {
  const k = s + '|' + b.join('|'); if (MS_BM.has(k)) return MS_BM.get(k);
  const x = msSong(s), f = (t, fn) => (String(t || '').trim() ? (fn() ? 1 : 0) : -1);
  const r = [f(b[0], () => mgTitle(b[0], x.t)), f(b[1], () => mgArtist(b[1], x.a)), f(b[2], () => mgYear(b[2], x.y))];
  MS_BM.set(k, r); return r;
}
function msCalc(v) {   // the whole game from the messages, in key order
  const st = { host: null, joins: [], start: null, next: '' };
  let g = null;
  for (const k of [...v.msgs.keys()].sort()) {
    const o = v.msgs.get(k);
    if (o.ty === 'host' && !st.host) st.host = o;
    else if (o.ty === 'join' && st.host && !st.start && o.u !== st.host.u && !st.joins.some((x) => x.u === o.u) && st.joins.length < MS_MAX - 1 && !v.kicked.has(o.u)) st.joins.push(o);
    else if (o.ty === 'start' && !st.start && st.host && o.u === st.host.u && Array.isArray(o.players) && Array.isArray(o.deck)) {
      const players = o.players.slice(0, MS_MAX).map((p) => ({ u: String(p && p.u || ''), n: nm16(p && p.n), c: +(p && p.c) })).filter((p) => p.u && MS_SONGS[p.c] && (!v.kicked.has(p.u) || p.u === v.me));   // a kicked player leaves the game: nobody waits for them
      if (!players.length) continue;
      st.start = o;
      g = { players, tl: {}, rounds: [], win: o.win === 6 ? 6 : 10, deck: o.deck.filter((s) => Number.isInteger(s) && MS_SONGS[s]), pk: PACKS[o.pk] ? o.pk : 'mix', over: false, gone: new Set(), at0: o.t, bn: !!o.bn, st: {}, got: {} };
      for (const p of players) g.tl[p.u] = [p.c];
    } else if (!g) continue;
    else if (o.ty === 'r' && o.u === st.host.u && !g.over && Number.isInteger(o.i) && Number.isInteger(o.s) && MS_SONGS[o.s]) {
      const last = g.rounds[g.rounds.length - 1];
      if (o.i === g.rounds.length && (!last || last.rev)) g.rounds.push({ i: o.i, s: o.s, at: o.t, pl: {}, b: {}, res: null, rev: false });
      else if (last && o.i === last.i && !last.rev && o.s !== last.s) { last.s = o.s; last.at = o.t; last.pl = {}; last.b = {}; }   // (the same song sent twice = a retry: nothing changes)   // another song (this one did not load)
    } else if (o.ty === 'p' && Number.isInteger(o.i) && Number.isInteger(o.pos)) {
      const r = g.rounds[g.rounds.length - 1], tl = g.tl[o.u];
      if (!r || r.rev || r.i !== o.i || !tl || r.pl[o.u] !== undefined || o.pos < 0 || o.pos > tl.length) continue;
      if (!v.solo && o.t > r.at + (msSec(g) + 3) * 1000) continue;   // too late
      r.pl[o.u] = o.pos;
      if (g.bn && Array.isArray(o.b)) r.b[o.u] = o.b.slice(0, 3).map((x) => String(x || '').slice(0, 60));
    } else if (o.ty === 'v' && Number.isInteger(o.i)) {
      const r = g.rounds[g.rounds.length - 1];
      if (!r || r.rev || r.i !== o.i) continue;
      if (o.u !== st.host.u && !(g.players.some((p) => p.u === o.u) && o.t >= r.at + (msSec(g) + 15) * 1000)) continue;
      r.rev = true; r.res = {};
      for (const p of g.players) {
        const tl = g.tl[p.u], pos = r.pl[p.u];
        const ok = pos !== undefined && msFits(tl, r.s, pos), x = r.res[p.u] = { pos, ok };
        if (ok) tl.splice(pos, 0, r.s);
        if (r.b[p.u]) {   // the bonus: a star for each right answer
          x.b = msBonus(r.s, r.b[p.u]); x.st = x.b.filter((q) => q === 1).length;
          g.st[p.u] = (g.st[p.u] || 0) + x.st; g.got[p.u] = (g.got[p.u] || 0) + x.st;
        }
        if (!ok && pos !== undefined && (g.st[p.u] || 0) >= MS_SAVE) {   // 3 stars save a wrong placement
          g.st[p.u] -= MS_SAVE; x.save = true;
          let k = 0; while (k < tl.length && msY(tl[k]) <= msY(r.s)) k++;
          tl.splice(k, 0, r.s);
        }
      }
      if (g.players.some((p) => g.tl[p.u].length >= g.win) || r.i >= 120) g.over = true;
    } else if (o.ty === 'next' && o.u === st.host.u && /^[A-Z0-9]{5}$/.test(String(o.code))) st.next = o.code;
    else if (o.ty === 'bye') g.gone.add(o.u);
  }
  v.st = st; v.g = g; v.over = !!(g && g.over);
}
async function msSend(o) {
  const v = MS;
  if (!v || v.dead) return false;
  if (v.solo) {   // practice: the same messages, kept on this phone
    const k = 'L' + String(++v.n).padStart(6, '0');
    msTake(v, k, { u: v.me, t: Date.now(), m: JSON.stringify(o) });
    msCalc(v); msShow();
    return true;
  }
  for (let k = 0; k < 4 && v && !v.dead; k++) {
    const t0 = Date.now(), key = await msRace(post(v.topic, o), 6000);
    if (key) { if (typeof key === 'string') { clockFrom(key, t0, Date.now()); if (msTake(v, key, { u: v.me, t: keyTime(key), m: JSON.stringify(o) })) { msCalc(v); msShow(); } } return true; }
    await new Promise((r) => setTimeout(r, 600));
  }
  return false;
}
function msOpen(code) {
  const v = msNew(code, false);
  const poll = async () => {
    if (v.dead) return;
    try {
      const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 8000);
      const r = await fbCall('/t/' + v.topic + '.json?orderBy=%22%24key%22' + (v.pk ? '&startAt=%22' + encodeURIComponent(v.pk) + '%22' : ''), { cache: 'no-store', signal: ac.signal });
      clearTimeout(tm);
      if (r.ok) {
        const j = (await r.json()) || {};
        let ch = false;
        for (const k of Object.keys(j).sort()) { if (msTake(v, k, j[k])) ch = true; if (k > v.pk) v.pk = k; }
        if (ch && MS === v) { msCalc(v); msShow(); }
      }
    } catch (e) { /* next round */ }
    v.poll = setTimeout(poll, window.SHAL_FETCH ? 250 : 800);
  };
  poll();
  v.iv = setInterval(msTick, 300);
  return v;
}

// ---------- the deck ----------
function msDeck(pk) {
  const all = [];
  MS_SONGS.forEach((x, i) => { if (pk === 'mix' || (pk === 'il') === !!x[5]) all.push(i); });
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return all;
}
function msNextSong(v) {   // the host: the next song of the deck that nobody has seen in this game
  const g = v.g, used = new Set(g.players.map((p) => p.c));
  for (const r of g.rounds) used.add(r.s);
  if (MSA.s >= 0) used.add(MSA.s);
  return g.deck.find((s) => !used.has(s));
}
const msSec = (g) => (g && g.bn ? MS_SEC_BN : MS_SEC);
const msIsHost = (v) => !!(v && v.st.host && v.st.host.u === v.me);

// ---------- screens ----------
function msShow() {   // after every change: the right screen for this game's state
  const v = MS;
  if (!v || v.dead) return;
  if (v.kicked.has(v.me)) { msMsg('🥾 מנהל/ת הוציא/ה אותך מהמשחק'); return; }
  if (!v.g) { if (!v.solo) msLobby(); return; }
  const g = v.g;
  if (!g.players.some((p) => p.u === v.me)) { msMsg('המשחק בחדר ' + v.code + ' כבר התחיל בלעדיך'); return; }
  if (g.over) { msEnd(); return; }
  if (v.view !== 'play') { v.view = 'play'; go('msvPlay'); }
  msDraw();
}
function msMsg(t) { msStop(); go('msv'); $('msMsg').textContent = t; }
function msWait(title, text, code) {
  $('mswTitle').textContent = title; $('mswText').textContent = text;
  $('mswCode').hidden = !code; $('mswCode').textContent = code || '';
  $('mswShare').hidden = !code; $('mswInv').hidden = true; $('mswPlayers').hidden = true; $('mswStart').hidden = true;
  show('msvWait');
}
function msLobby() {
  const v = MS, st = v.st;
  if (!st.host) return;
  const lobby = [st.host].concat(st.joins), host = msIsHost(v);
  if (!host && lobby.length >= MS_MAX && !lobby.some((m) => m.u === v.me)) { msMsg('החדר ' + v.code + ' מלא (' + MS_MAX + ' שחקנים)'); return; }   // came in after the room filled up
  const sig = lobby.map((m) => m.u).join() + host;
  if (v.view === 'lobby' && v.lobbySig === sig) return;
  v.view = 'lobby'; v.lobbySig = sig;
  const pk = host ? MSX.pack : st.host.pk, win = host ? MSX.win : st.host.w;
  msWait('🎵 חדר ציר השירים', host ? 'הטלפון שלך משמיע את השירים - הגבירו! שלחו לחברים את הקוד או את הקישור, וכשכולם בפנים - מתחילים.' : 'אתם בחדר! השירים יתנגנו בטלפון של ' + nm16(st.host.n) + '. ממתינים שיתחיל.', v.code);
  $('mswInv').hidden = !host || lobby.length >= MS_MAX;
  $('mswPlayers').hidden = false;
  $('mswPlayers').innerHTML = `<div class="it"><span class="t"><b>בחדר: ${lobby.length}/${MS_MAX}</b><small>שירים: ${PACKS[pk] || 'הכול'} · עד ${win === 6 ? 6 : 10} שירים בציר</small></span></div>` + (lobby.length > 6   // a big room (up to 20): small name chips, so most names show without scrolling
    ? `<div class="mslob">${lobby.map((m, k) => `<span class="msfoe${m.u === v.me ? ' me' : ''}">${k ? '' : '🔊 '}${esc(nm16(m.n))}${m.u === v.me ? ' (אתם)' : ''}</span>`).join('')}</div>`
    : lobby.map((m, k) => `<div class="it"><span class="t">${msIc(k ? 'i-phones' : 'i-speaker', 1)}${esc(nm16(m.n))}${m.u === v.me ? ' (אתם)' : ''}${k ? '' : ' · משמיע/ה'}</span></div>`).join(''));
  $('mswStart').hidden = !host;
  $('mswStart').disabled = lobby.length < 2;
  $('mswStart').textContent = lobby.length < 2 ? 'ממתינים לשחקן נוסף...' : '▶ התחלת המשחק (' + lobby.length + ' שחקנים)';
}
function msStartMsg(players) {
  const deck = msDeck(MSX.pack);
  if (deck.length < players.length + 30) return null;
  // the start cards: one song each, at least 3 years apart from each other so nobody starts with a near twin.
  // A big room (up to 20, Tom 18 Dec) may not have enough years for that: then 2 years apart, then 1, then any other song.
  const st = [];
  for (const gap of [3, 2, 1, 0]) for (const s of deck) { if (st.length >= players.length) break; if (!st.includes(s) && st.every((x) => Math.abs(msY(x) - msY(s)) >= gap)) st.push(s); }
  return { ty: 'start', pk: MSX.pack, win: MSX.win, bn: players.every((m) => m.b) ? 1 : 0, players: players.map((m, k) => ({ u: m.u, n: nm16(m.n), c: st[k] })), deck: deck.filter((s) => !st.includes(s)).slice(0, 150) };
}
$('mswStart').onclick = () => {
  const v = MS;
  if (!v || v.starting || !msIsHost(v)) return;
  const lobby = [v.st.host].concat(v.st.joins).slice(0, MS_MAX);
  if (lobby.length < 2) return;
  const m = msStartMsg(lobby);
  if (!m) return toast('אין מספיק שירים');
  v.starting = true; $('mswStart').disabled = true;
  msSend(m);
};
$('mswInv').onclick = () => { if (!S.name) return toast('קודם בוחרים שם'); chatOpen('on'); };
$('mswShare').onclick = async () => {
  const code = $('mswCode').textContent, link = location.origin + location.pathname + '#ms=' + code;
  const text = '🎵 בואו לשחק ציר השירים! קוד החדר: ' + code + '\n' + link;
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('הקישור הועתק'); } catch (e) { prompt('העתיקו:', text); }
};
$('mswBack').onclick = () => { if (MS && !MS.solo) post(MS.topic, { ty: 'bye' }); msStop(); go('msv'); };

async function msHost(code) {
  try { await fbTok(); } catch (e) { msMsg('אין חיבור לאינטרנט'); return null; }
  code = code || rid(5);
  const v = msOpen(code);
  v.isHost = true;
  msWait('🎵 חדר ציר השירים', 'פותחים חדר...', code);
  await msSend({ ty: 'host', n: msName(), pk: MSX.pack, w: MSX.win, b: 1 });
  return MS === v ? v : null;
}
function msTryJoin(code) {
  return new Promise(async (res) => {
    try { await fbTok(); } catch (e) { return res(false); }
    const v = msOpen(code), t0 = Date.now();
    let sent = false, done = false;
    const end = (ok) => { if (done) return; done = true; clearInterval(chk); res(ok); };
    const chk = setInterval(() => {
      if (MS !== v || v.dead) return end(false);
      const st = v.st;
      if (st.host && st.host.u === v.me) return end(true);
      if (v.g) return end(v.g.players.some((p) => p.u === v.me));
      if (st.host && !sent) { sent = true; msSend({ ty: 'join', n: msName(), b: 1 }); }
      if (sent && st.joins.some((m) => m.u === v.me)) return end(true);
      if (Date.now() - t0 > 8000) { msStop(); end(false); }
    }, 150);
  });
}
async function msJoinCode(code) {
  code = String(code || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{5}$/.test(code)) { go('msv'); $('msMsg').textContent = 'הקוד הוא 5 תווים'; return; }
  msWait('🎵 מצטרפים...', 'מתחברים לחדר ' + code, '');
  if (!(await msTryJoin(code))) msMsg('החדר ' + code + ' לא נמצא, כבר מלא, או שהמשחק כבר התחיל');
}
function msSolo() {
  const v = msNew('SOLO', true);
  v.view = '';
  msSend({ ty: 'host', n: msName() });
  const m = msStartMsg([{ u: v.me, n: msName(), b: 1 }]);
  if (!m) { msMsg('אין מספיק שירים'); return; }
  msSend(m);
}

// ---------- playing ----------
function msCur(v) { const g = v.g; return g && g.rounds[g.rounds.length - 1]; }
function msLeft(v, r) { return Math.max(0, Math.ceil((r.at + msSec(v.g) * 1000 - msNow()) / 1000)); }
function msMusicUi() {
  const v = MS;
  if (!v || !v.g || $('msvPlay').hidden) return;
  const r = msCur(v), host = msIsHost(v), box = $('msMusic');
  let h = '';
  if (host || v.here) {
    const can = r && !r.rev && !MSA.bad;
    if (v.goBusy) h = `<button class="big" id="msGo" disabled>⏳ עוברים לשיר${r ? ' הבא' : ''}...</button>`;
    else if (!r) h = `<button class="big" id="msGo">▶ השיר הראשון</button><div class="note">${v.solo ? 'הגבירו את הסאונד ' + msIc('i-speaker') : 'כולם מוכנים? הגבירו את הסאונד ' + msIc('i-speaker') + ' - הטלפון שלך משמיע'}</div>`;
    else if (r.rev) h = host ? `<button class="big" id="msGo">▶ השיר הבא</button>` : `<div class="note">ממתינים ל${esc(nm16(v.st.host.n))} שיעביר/תעביר לשיר הבא</div>`;
    else if (MSA.bad && host) h = `<div class="fb">השיר לא נטען 😕</div><button class="big" id="msSkip">⏭ שיר אחר</button>`;
    else h = `<div class="row"><button id="msPP">${msPlaying() && MSA.s === r.s ? '⏸ עצירה' : '▶ השמעה'}</button><button id="msAgain">⏮ מההתחלה</button></div><div class="msbar"><i></i></div>`;
    if (!host && r && !r.rev) h += `<button class="link" id="msHere">🔇 לא להשמיע אצלי</button>`;
    if (!can && !host && !r) h = '';
  } else {
    h = r && !r.rev ? `<div>${msIc('i-phones')}השיר מתנגן אצל <b>${esc(nm16(v.st.host.n))}</b></div><button class="link" id="msHere">🔊 להשמיע גם אצלי (מי שלא באותו חדר)</button>`
      : r ? `<div class="note">ממתינים ל${esc(nm16(v.st.host.n))} שיעביר/תעביר לשיר הבא</div>` : `<div>${msIc('i-phones')}ממתינים ש<b>${esc(nm16(v.st.host.n))}</b> ישמיע/תשמיע את השיר הראשון</div>`;
  }
  box.innerHTML = h;
  const b = (id, f) => { const e = document.getElementById(id); if (e) e.onclick = f; };
  b('msGo', async () => {
    if (v.goBusy) return;
    const i = v.g.rounds.length, s = v.goI === i && v.goS !== undefined ? v.goS : msNextSong(v);   // a retry sends the same song
    if (s === undefined) return toast('נגמרו השירים');
    v.goBusy = true; v.goI = i; v.goS = s;
    msPlay(s, 0);
    v.sel = -1;
    msMusicUi();
    const ok = await msSend({ ty: 'r', i, s });
    v.goBusy = false;
    if (MS !== v) return;
    if (!ok) { msPause(); toast('אין חיבור לאינטרנט - לא עברנו לשיר הבא. נסו שוב'); }
    msMusicUi();
  });
  b('msSkip', () => { const s = msNextSong(v); if (s === undefined) return toast('נגמרו השירים'); msPlay(s, 0); msSend({ ty: 'r', i: r.i, s }); });
  b('msPP', () => { if (msPlaying() && MSA.s === r.s) msPause(); else msPlay(r.s, MSA.s === r.s && MSA.el ? MSA.el.currentTime : host ? 0 : (msNow() - r.at) / 1000); });
  b('msAgain', () => msPlay(r.s, 0));
  b('msHere', () => { v.here = !v.here; if (v.here && r && !r.rev) msPlay(r.s, (msNow() - r.at) / 1000); else msSilence(); msMusicUi(); });
  if (r && MSA.el && MSA.s === r.s && MSA.el.duration) { const bar = document.querySelector('#msMusic .msbar i'); if (bar) bar.style.width = Math.min(100, (MSA.el.currentTime / MSA.el.duration) * 100) + '%'; }
}
function msCardHtml(s, cls) { const x = msSong(s); return `<div class="mscard ${cls || ''}"><span class="y">${x.y}</span><span class="w"><b>${esc(x.t)}</b><span>${esc(x.a)}</span></span></div>`; }
function msDraw() {
  const v = MS, g = v.g, r = msCur(v), me = v.me, tl = g.tl[me];
  if (r && (r.i !== v.lastI || r.s !== v.lastS)) { v.lastI = r.i; v.lastS = r.s; v.sel = -1; v.bon = ['', '', '']; msBonClose(); if (!msIsHost(v) && v.here && !r.rev) msPlay(r.s, (msNow() - r.at) / 1000); }
  if (r && r.rev && v.revShown !== r.i) { v.revShown = r.i; msBonClose(); if (!msIsHost(v) && v.here) msPause(); v.tlJump = 1; }
  $('msRound').textContent = r ? '🎵 שיר ' + (r.i + 1) : '🎵 ציר השירים';
  $('msFoes').classList.toggle('many', g.players.length > 8);
  $('msFoes').innerHTML = g.players.map((p) => {
    const res = r && r.rev ? r.res[p.u] : null, placed = r && !r.rev && r.pl[p.u] !== undefined;
    const cls = (p.u === me ? ' me' : '') + (placed ? ' done' : '') + (res ? (res.ok || res.save ? ' ok' : ' no') : '') + (g.gone.has(p.u) ? ' gone' : '');
    return `<span class="msfoe${cls}">${res ? (res.ok || res.save ? '✔ ' : '✖ ') : placed ? '🔒 ' : ''}${esc(p.u === me ? 'אני' : p.n)} <b>${g.tl[p.u].length}</b>/${g.win}${g.st[p.u] ? ' ⭐' + g.st[p.u] : ''}</span>`;
  }).join('');
  msMusicUi();
  // the reveal
  const rv = $('msRev');
  if (r && r.rev) {
    const x = msSong(r.s), mine = r.res[me];
    rv.hidden = false;
    rv.innerHTML = `<span class="y">${x.y}</span><div class="tt">${esc(x.t)}</div><div class="aa">${esc(x.a)}</div>`
      + `<div class="res ${mine && (mine.ok || mine.save) ? 'ok' : 'no'}">${mine && mine.ok ? '✔ צדקת! השיר נכנס לציר שלך' : mine && mine.save ? '⭐⭐⭐ הכוכבים הצילו אותך - השיר נכנס!' : mine && mine.pos !== undefined ? '✖ לא במקום - השיר הולך' : '⏱ לא נעלת מקום בזמן'}</div>`
      + (mine && mine.b ? `<div class="msb3">${['השיר', 'הזמר/ת', 'השנה'].map((t, k) => (mine.b[k] < 0 ? '' : `<span class="${mine.b[k] ? 'ok' : 'no'}">${mine.b[k] ? '⭐' : '✖'} ${t}</span>`)).join('')}</div>` : '')
      + `<a href="${MS_SP + x.id}" target="_blank" rel="noopener">${msIc('i-phones')}לשמוע את כל השיר בספוטיפיי</a>`;
  } else rv.hidden = true;
  // my timeline
  const placing = r && !r.rev, myPos = placing ? r.pl[me] : undefined, locked = myPos !== undefined;
  const newS = r && r.rev && r.res[me] && (r.res[me].ok || r.res[me].save) ? r.s : -1;
  let h = '<div class="end">⬆ ישן יותר</div>';
  const slot = (k) => {
    if (!placing) return '';
    if (locked) return k === myPos ? '<div class="mscard ghost">🔒 🎵 ? - נעלת כאן</div>' : '';
    if (v.sel === k) return '<div class="mscard ghost" data-k="' + k + '">🎵 ? - כאן</div>';
    return `<button class="msslot" data-k="${k}">${k === 0 ? '⬆ לפני כולם' : k === tl.length ? '⬇ אחרי כולם' : '➕ כאן'}</button>`;
  };
  tl.forEach((s, k) => { h += slot(k) + msCardHtml(s, s === newS ? 'new' : ''); });
  h += slot(tl.length);
  if (r && r.rev && r.res[me] && !r.res[me].ok && r.res[me].pos !== undefined) h += '';
  h += '<div class="end">⬇ חדש יותר</div>';
  $('msTl').innerHTML = h;
  if (v.tlJump) {   // the reveal: the list shows the song that just went in (or stays where it was)
    v.tlJump = 0; const L = $('msTl'), c = L.querySelector('.mscard.new');
    if (c) L.scrollTop = Math.max(0, c.offsetTop - (L.clientHeight - c.offsetHeight) / 2);
  }
  $('msTl').querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { v.sel = +b.dataset.k; msDraw(); }; });
  const lk = $('msLock');
  lk.hidden = !placing;
  const bb = $('msBon'), nb = (v.bon || []).filter((x) => x.trim()).length;
  bb.hidden = !placing || locked || !g.bn; bb.textContent = nb ? '⭐ ' + nb + '/3' : '⭐ בונוס';
  if (placing) {
    const wait = g.players.filter((p) => r.pl[p.u] === undefined && !g.gone.has(p.u)).length;
    lk.disabled = locked || v.sel < 0;
    lk.textContent = locked ? (v.solo ? 'בודקים...' : wait ? '⏳ ממתינים ל-' + wait + (wait === 1 ? ' שחקן' : ' שחקנים') : '⏳ חושפים...') : v.sel < 0 ? 'בחרו מקום בציר 👆' : '🔒 נעילה - כאן!';
  }
  msTimer();
}
$('msLock').onclick = () => {
  const v = MS, r = v && msCur(v);
  if (!r || r.rev || v.sel < 0 || r.pl[v.me] !== undefined) return;
  $('msLock').disabled = true; $('msBon').hidden = true;
  const b = (v.bon || []).map((x) => x.trim());
  msSend(Object.assign({ ty: 'p', i: r.i, pos: v.sel }, v.g.bn && b.some(Boolean) ? { b } : {})).then(() => { if (MS === v && v.solo) msSend({ ty: 'v', i: r.i }); });
};
// ---------- the bonus: do you also know the song, the singer, the year? ----------
function msBonClose() { $('msBonOv').hidden = true; }
$('msBon').onclick = () => {
  const v = MS, r = v && msCur(v); if (!r || r.rev || r.pl[v.me] !== undefined) return;
  const b = v.bon || (v.bon = ['', '', '']);
  ['msB0', 'msB1', 'msB2'].forEach((id, k) => { $(id).value = b[k]; });
  $('msBonOv').hidden = false; $('msB0').focus();
};
['msB0', 'msB1', 'msB2'].forEach((id, k) => {
  $(id).oninput = () => { if (MS && MS.bon) MS.bon[k] = $(id).value; };
  $(id).onkeydown = (e) => { if (e.key === 'Enter') { if (k < 2) $('msB' + (k + 1)).focus(); else $('msBonOk').click(); } };
});
$('msBonOk').onclick = () => { msBonClose(); if (MS && MS.g) msDraw(); };
function msTimer() {
  const v = MS, r = v && v.g && msCur(v);
  const t = !r || r.rev || v.solo ? '' : '⏱ ' + msLeft(v, r);
  $('msTimer').textContent = t; $('msTimer').hidden = !t;
}
function msTick() {   // online: the clock, and the host reveals when everyone placed or the time is up
  const v = MS;
  if (!v || v.dead || !v.g || v.solo) return;
  if (!$('msvPlay').hidden) msTimer();
  const g = v.g, r = msCur(v);
  if (!r || r.rev || g.over || v.revSent === r.i + ':' + r.at) return;
  const all = g.players.every((p) => r.pl[p.u] !== undefined || g.gone.has(p.u)), late = msNow() > r.at + msSec(g) * 1000 + 1500;
  const backup = g.players.find((p) => p.u !== v.st.host.u && !g.gone.has(p.u));   // if the host vanished: one other phone reveals
  if ((msIsHost(v) && (all || late)) || (backup && backup.u === v.me && msNow() > r.at + (msSec(g) + 16) * 1000)) { v.revSent = r.i + ':' + r.at; msSend({ ty: 'v', i: r.i }); }
}
$('msExit').onclick = () => {
  const v = MS;
  if (v && !v.solo && !v.over && !confirm(msIsHost(v) ? 'לצאת? השירים מתנגנים אצלך - בלעדיך המשחק ייעצר.' : 'לצאת מהמשחק? השאר ימשיכו בלעדיך.')) return;
  if (v && !v.solo) post(v.topic, { ty: 'bye' });
  msStop(); go('msv');
};

// ---------- the end ----------
function msEnd() {
  const v = MS, g = v.g;
  if (v.view !== 'end') {
    v.view = 'end';
    const m = msSt(); m.games = (m.games || 0) + 1;
    if (v.solo) { const n = g.rounds.length, key = g.pk + g.win; if (!m.best[key] || n < m.best[key]) m.best[key] = n; }
    else if (g.players.length > 1 && g.players.some((p) => p.u === v.me)) {
      // v2.13 (Tom: "a leaderboard of how many games with others each one won"): each player posts their own result once
      const R0 = g.players.map((p) => ({ u: p.u, n: g.tl[p.u].length })), top0 = Math.max(...R0.map((x) => x.n)), w0 = R0.filter((x) => x.n === top0 && x.n >= g.win);
      if (w0.length) { const r = w0.some((x) => x.u === v.me) ? (w0.length > 1 ? 'd' : 'w') : 'l'; S.pend.push({ tp: 'shmsw', m: { r, n: S.name || '', p: g.players.length } }); flush(); if (LBC.shmsw) delete LBC.shmsw; }
    }
    save();
    go('msvEnd');
  }
  const R = g.players.map((p) => ({ p, n: g.tl[p.u].length })).sort((a, b) => b.n - a.n);
  const top = R[0].n, winners = R.filter((x) => x.n === top && x.n >= g.win);
  if (v.solo) {
    $('mseTitle').textContent = '🏆 ' + g.win + ' שירים בציר!';
    const best = msSt().best[g.pk + g.win];
    $('mseSub').textContent = 'הגעת ב-' + g.rounds.length + ' שירים (' + PACKS[g.pk] + '). השיא שלך: ' + best + ' שירים.' + (g.got[v.me] ? ' ⭐ ' + g.got[v.me] : '');
    $('mseList').hidden = true;
  } else {
    const iWon = winners.some((x) => x.p.u === v.me);
    $('mseTitle').textContent = iWon ? (winners.length > 1 ? '🤝 תיקו בצמרת!' : '🏆 ניצחת!') : (winners.length > 3 ? '🎵 תיקו בצמרת בין ' + winners.length + ' שחקנים' : '🎵 ' + winners.map((x) => x.p.n).join(' + ') + ' ' + (winners.length > 1 ? 'ניצחו' : 'ניצח/ה'));
    $('mseSub').textContent = g.rounds.length + ' שירים במשחק · ' + PACKS[g.pk];
    $('mseList').hidden = false;
    $('mseList').innerHTML = R.map((x, k) => `<div class="it"><span class="t">${x.n === top ? '🏆' : k + 1 + '.'} ${esc(x.p.u === v.me ? x.p.n + ' (אני)' : x.p.n)}${g.got[x.p.u] ? ' <small>⭐ ' + g.got[x.p.u] + '</small>' : ''}</span><span class="p">${x.n}</span></div>`).join('');
  }
  $('mseTl').innerHTML = g.tl[v.me].map((s) => msCardHtml(s)).join('');
  const host = msIsHost(v);
  $('mseAgain').hidden = !v.solo && !host && !v.st.next;
  $('mseAgain').textContent = v.solo || host ? '🔁 משחק חוזר' : '🔁 להצטרף למשחק החוזר';
  if (!v.solo && !host && !v.st.next) $('mseSub').textContent += ' · ממתינים למשחק חוזר של ' + nm16(v.st.host.n);
}
$('mseAgain').onclick = async () => {
  const v = MS;
  if (!v) return msSolo();
  if (v.solo) return msSolo();
  if (msIsHost(v)) { const code = rid(5); await msSend({ ty: 'next', code }); msHost(code); return; }
  if (v.st.next) msJoinCode(v.st.next);
};
$('mseBoard').onclick = () => { if (MS && !MS.solo) post(MS.topic, { ty: 'bye' }); msStop(); go('msvBoard'); };
$('msBoardBtn').onclick = () => go('msvBoard');
// ---------- the wins board: /t/shmsw {r: w|l|d, n, p: players}, one line per player per game with others ----------
async function msRenderBoard() {
  $('msbList').innerHTML = '<div class="lbrow"><span class="t">טוענים...</span></div>'; $('msbMe').textContent = '';
  await namesLoad();
  const msgs = await lbRead('shmsw');
  if ($('msvBoard').hidden && !msgs) return;
  if (!msgs) { $('msbList').innerHTML = '<div class="lbrow"><span class="t">אין חיבור לאינטרנט</span></div>'; return; }
  const P = new Map();
  for (const o of msgs) {
    if (!['w', 'l', 'd'].includes(o.r)) continue;
    const x = P.get(o.u) || { v: 0, games: 0 };
    if (o.r === 'w') x.v++; x.games++;
    if (o.n) x.n = String(o.n).slice(0, 16); P.set(o.u, x);
  }
  const rows = [...P.entries()].map(([u, x]) => ({ u, ...x, n: x.n || 'שחקן' })).sort((a, b) => b.v - a.v || a.games - b.games);
  const meI = rows.findIndex((x) => x.u === S.fb.u);
  $('msbMe').textContent = meI >= 0 ? 'המקום שלך: ' + (meI + 1) + ' מתוך ' + rows.length : rows.length + ' שחקנים';
  const row = (x, i) => `<div class="lbrow ${x.u === S.fb.u ? 'me' : ''}"><span class="n">${MEDAL[i] || i + 1}</span><span class="t">${esc(boardName(x))}${x.u === S.fb.u ? ' (אתם)' : ''} <small style="color:var(--dim)">· ${x.games === 1 ? 'משחק אחד' : x.games + ' משחקים'}</small></span><span class="v">${x.v} 🏆</span></div>`;
  let html = rows.slice(0, 50).map(row).join('');
  if (meI >= 50) html += '<div class="lbrow"><span class="t" style="text-align:center">...</span></div>' + row(rows[meI], meI);
  $('msbList').innerHTML = html || '<div class="lbrow"><span class="t">עוד אין ניצחונות - שחקו עם חברים והיו הראשונים!</span></div>';
}
$('mseBack').onclick = () => { if (MS && !MS.solo) post(MS.topic, { ty: 'bye' }); msStop(); go('msv'); };

// ---------- the game page ----------
function msOpts() {
  const m = msSt();
  MSX.pack = PACKS[m.pack] ? m.pack : 'mix'; MSX.win = m.win === 6 ? 6 : 10;
  document.querySelectorAll('#msPackRow button').forEach((b) => b.classList.toggle('on', b.dataset.pk === MSX.pack));
  document.querySelectorAll('#msWinRow button').forEach((b) => b.classList.toggle('on', +b.dataset.w === MSX.win));
  $('msWinTxt').textContent = MSX.win;
}
document.querySelectorAll('#msPackRow button').forEach((b) => { b.onclick = () => { msSt().pack = b.dataset.pk; save(); msOpts(); }; });
document.querySelectorAll('#msWinRow button').forEach((b) => { b.onclick = () => { msSt().win = +b.dataset.w; save(); msOpts(); }; });
function msRender(id) {   // go() calls this before showing a msv screen
  if (id === 'msvBoard') { msRenderBoard(); return; }
  if (id !== 'msv') return;
  if (MS && !MS.dead && !MS.solo && !MS.over && MS.g) return;   // a game is on - msShow decides
  msOpts();
  $('msName').value = S.name || '';
  const m = msSt();
  $('msStats').textContent = '🎵 ' + MS_SONGS.length + ' שירים' + (m.games ? ' · ' + m.games + ' משחקים' : '');
  $('msMsg').textContent = '';
}
$('msName').onchange = () => { const err = setName($('msName').value); if (err) { toast(err); $('msName').value = S.name || ''; } };
const msNeedName = () => { if (!S.name) { toast('קודם כותבים שם'); $('msName').focus(); return true; } return false; };
$('msRoomBtn').onclick = () => { if (!msNeedName()) msHost(); };
$('msJoinBtn').onclick = () => { if (!msNeedName()) msJoinCode($('msCode').value); };
$('msCode').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('msJoinBtn').click(); });
$('msSoloBtn').onclick = () => { msSolo(); };
async function msInvite(u, n) {   // from the online list: open a room and invite them
  if (!S.name) return toast('קודם בוחרים שם');
  if (typeof chatClose === 'function') chatClose();
  const v = await msHost();
  if (!v) return;
  const ok = await post('shin-' + u, { ty: 'inv', gm: 'ms', g: 1, n: S.name, code: v.code });
  toast(ok ? '📨 ההזמנה נשלחה ל' + nm16(n) : 'ההזמנה לא נשלחה - בדקו את האינטרנט');
}
