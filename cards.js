// ---------- 🃏 משחקי קלפים (Tom 8 Dec 2026: "I want to add card games" - Yaniv, Durak, Solitaire; נסיך שחור was built in v2.34 and removed by Tom in v2.38) ----------
// The shared engine for the turn games: a room of up to 5 seats, people and computer players (Tom: "friends +
// computer" - the computer fills empty seats so you can always play). Each game is a rules object in CARD_GAMES
// (yaniv.js, ...) with: id, name, ico, min, max, turnMs, botMs, autoMs(s), opts, init(seats, o, seed) -> state,
// turn(s) -> seat to move (-1 = an automatic step, e.g. the next round), apply(s, seat, move, t) -> bool,
// bot(s, seat) -> move, result(s) -> {order: [seat...], win: [seat...]}, draw(v), tap(v, el), rules (html).
// Move fields u, t, ty, k, s are the engine's (t = server time) - a game's own move fields must use other names.
// Room /t/shcr-<code>: host {ty:'host', g, n, o, b: computer players}; players {ty:'join', n}; host {ty:'start', g,
// seed, o, seats: [{u, n, b}]}; moves {ty:'m', k: move number, s: seat, ...} - the first valid one for each k counts;
// {ty:'bye'} = left (the computer plays for them); {ty:'next', code} = the rematch room. Every phone works the whole
// game out from the messages in key (server time) order, so everyone sees the same deal. A computer player's move (or
// the move of someone whose time ran out) is sent by the first person in the seat order, the others step in 4 s
// later; it is the same move on every phone. Playing alone = the same engine on this phone, no network, no timers.
'use strict';
const CR_MAX = 5, CARD_GAMES = {}, CR_BOTS = ['שוקי', 'מזל', 'אבי', 'רותי'];
const CRX = { g: 'yaniv', o: {}, b: 2 };
let CR = null;
const crSt = () => { if (!S.cr || typeof S.cr !== 'object') S.cr = { g: {} }; if (!S.cr.g) S.cr.g = {}; return S.cr; };
const crGs = (g) => { const c = crSt(); if (!c.g[g]) c.g[g] = { games: 0, wins: 0, o: {}, b: 2 }; return c.g[g]; };
const crName = () => (S.name || '').trim() || 'שחקן ' + (S.fb.u || 'xyz').slice(-3).toUpperCase();
const crRace = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r(false), ms))]);   // a hung request gives up (see music.js v2.31)
const crT = (v) => (v && v.solo ? Date.now() : Date.now() + (CLK.off || 0));

// ---------- cards: 0-51 = suit * 13 + rank (rank 0 = A ... 12 = K; suits ♠ ♥ ♦ ♣), 52, 53 = jokers ----------
const CSUIT = ['♠︎', '♥︎', '♦︎', '♣︎'], CRANK = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const cJoker = (c) => c >= 52, cRank = (c) => c % 13, cSuit = (c) => Math.floor(c / 13), cRed = (c) => c < 52 && (cSuit(c) === 1 || cSuit(c) === 2);
const cName = (c) => (cJoker(c) ? 'ג׳וקר' : CRANK[cRank(c)] + CSUIT[cSuit(c)]);
function cardHtml(c, cls, attrs) {
  if (c === null || c === undefined) return `<div class="pc back ${cls || ''}" ${attrs || ''}></div>`;
  const inner = cJoker(c) ? '<b>★</b><i class="jk">ג׳וקר</i>' : `<b>${CRANK[cRank(c)]}</b><i>${CSUIT[cSuit(c)]}</i>`;
  return `<div class="pc ${cJoker(c) ? 'joker' : cRed(c) ? 'red' : ''} ${cls || ''}" data-card="${c}" ${attrs || ''}>${inner}</div>`;
}
function crRng(seed) {   // a seeded random: the same seed gives the same deal on every phone
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function crShuffle(arr, seed) { const a = arr.slice(), r = crRng(seed); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

document.head.insertAdjacentHTML('beforeend', `<style>
.pc { flex: none; width: 50px; height: 72px; border-radius: 8px; background: linear-gradient(#fffdf4, #efe7cf); color: #1d1d1d; border: 1px solid #8f876a; box-shadow: 0 2px 4px rgba(0, 0, 0, .45);
  display: inline-flex; flex-direction: column; align-items: center; justify-content: center; font-weight: 900; position: relative; user-select: none; -webkit-user-select: none; transition: transform .12s; direction: ltr; }
.pc b { font-size: 21px; line-height: 1; } .pc i { font-style: normal; font-size: 24px; line-height: 1; }
.pc i.jk { font-size: 10px; font-weight: 800; } .pc.joker { color: #7b3fa6; } .pc.red { color: #c3271f; }
.pc.back { background: #56632a url(ui/card-back.webp) center / 100% 100% no-repeat; border: none; }   /* Tom's Gemini card back (sheet-cards, 8 Dec) */
.pc.sel { transform: translateY(-13px); box-shadow: 0 0 0 3px var(--gold), 0 4px 8px rgba(0, 0, 0, .5); }
.pc.pick { box-shadow: 0 0 0 3px var(--good), 0 0 14px rgba(143, 207, 106, .8); cursor: pointer; }
.pc.dim { opacity: .55; }
.pc.sm { width: 27px; height: 38px; border-radius: 5px; } .pc.sm b { font-size: 12px; } .pc.sm i { font-size: 13px; } .pc.sm i.jk { font-size: 6px; }
.pc.xs { width: 13px; height: 19px; border-radius: 3px; border-width: 1px; box-shadow: none; }
.crlist .card { cursor: pointer; display: flex; align-items: center; gap: 12px; }
.crlist .card .ci { font-size: 38px; flex: none; } .crlist .card .ci img { width: 64px; height: 64px; display: block; }
.crti { width: 40px; height: 40px; vertical-align: middle; margin-left: 6px; }   /* Tom's painted game icons (sheet-card-icons, 8 Dec) */ .crlist .card b { font-size: 18px; } .crlist .card small { display: block; color: var(--dim); font-size: 13px; }
.cropts { display: flex; gap: 6px; justify-content: center; flex-wrap: wrap; margin: 4px 0; }
.cropts span { color: var(--dim); font-size: 13px; width: 100%; text-align: center; }
.cropts button { width: auto; margin: 0; padding: 6px 12px; font-size: 15px; }
.cropts button.on { background: linear-gradient(#6b7a33, #4e5a24); border-color: #d9e08f; color: #fff; }
#crdPlay:not([hidden]) { display: flex; flex-direction: column; box-sizing: border-box; height: 100vh; height: 100dvh; padding-bottom: calc(8px + env(safe-area-inset-bottom)); position: relative; }
#crdPlay > * { flex: none; }
.crfoes { display: flex; flex-wrap: wrap; gap: 5px; justify-content: center; margin: 2px 0 4px; }
.crfoe { background: var(--card); border: 2px solid var(--line); border-radius: 12px; padding: 3px 8px; font-size: 13px; text-align: center; min-width: 72px; max-width: 31%; }
.crfoe b { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--khaki); font-size: 13px; }
.crfoe .bk { display: flex; justify-content: center; gap: 1px; margin: 2px 0; min-height: 19px; }
.crfoe small { color: var(--dim); } .crfoe.on { border-color: var(--gold); box-shadow: 0 0 10px rgba(232, 195, 90, .5); } .crfoe.gone { opacity: .45; }
.crtable { flex: 1 1 auto !important; min-height: 150px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
  background: radial-gradient(ellipse at center, rgba(61, 90, 42, .78) 0%, rgba(42, 61, 28, .82) 70%, rgba(34, 48, 26, .88) 100%); border: 3px solid #6b5a2e; border-radius: 22px; margin: 2px 0 6px; padding: 8px; box-shadow: inset 0 0 22px rgba(0, 0, 0, .5); }
.crrow { display: flex; align-items: center; justify-content: center; gap: 16px; }
.crdeck { display: flex; flex-direction: column; align-items: center; gap: 3px; color: var(--khaki); font-size: 12px; }
.crpile { display: flex; gap: 3px; align-items: center; min-height: 72px; flex-wrap: wrap; justify-content: center; max-width: 230px; }
.crlog { color: var(--khaki); font-size: 13px; text-align: center; min-height: 17px; unicode-bidi: plaintext; }
.crmsg { text-align: center; font-size: 14px; color: var(--text); margin: 2px 0 4px; min-height: 20px; }
.crmsg b { color: var(--gold); }
.crhand { display: flex; justify-content: center; gap: 4px; padding-top: 14px; min-height: 90px; flex-wrap: nowrap; }
.crhand .pc { cursor: pointer; width: 58px; height: 84px; } .crhand .pc b { font-size: 24px; } .crhand .pc i { font-size: 27px; }
.crsum { text-align: center; font-size: 14px; color: var(--dim); margin: 2px 0; } .crsum b { color: var(--gold); font-size: 17px; }
#crAct button { margin: 4px 0 0; }
.crrev { position: absolute; inset: 52px 8px auto 8px; z-index: 6; background: rgba(27, 32, 16, .97); border: 3px solid var(--gold); border-radius: 18px; padding: 10px 12px; box-shadow: 0 10px 30px rgba(0, 0, 0, .7); }
.crrev h3 { margin: 0 0 6px; text-align: center; font-size: 21px; color: var(--gold); }
.crrev .rr { display: flex; align-items: center; gap: 6px; padding: 4px 0; border-top: 1px solid var(--line); font-size: 14px; }
.crrev .rr .nm { width: 78px; flex: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 800; }
.crrev .rr .cs { flex: 1; display: flex; gap: 2px; flex-wrap: wrap; }
.crrev .rr .pt { flex: none; text-align: left; min-width: 74px; direction: ltr; } .crrev .rr .pt small { color: var(--dim); display: block; }
.crrev .rr.y .nm { color: var(--gold); } .crrev .rr.a .nm { color: var(--good); }
.crrev .ft { text-align: center; color: var(--dim); font-size: 13px; margin-top: 6px; }
.crrules { text-align: right; font-size: 14px; line-height: 1.55; color: var(--dim); } .crrules b { color: var(--text); }
</style>`);
document.body.insertAdjacentHTML('beforeend', `
<section id="crd" class="screen" hidden>
  <div class="top"><button class="small" data-go="hub">→ למשחקים</button></div>
  <h2 style="text-align:center"><img class="crti" src="ui/e-cards.webp" alt="">משחקי קלפים</h2>
  <p class="note">עם חברים או נגד המחשב - שחקני המחשב ממלאים מקומות ריקים, אז תמיד אפשר לשחק.</p>
  <div class="crlist" id="crList"></div>
</section>
<section id="crdGame" class="screen" hidden>
  <div class="top"><button class="small" data-go="crd">→ משחקי קלפים</button><span class="pill" id="crStats"></span></div>
  <h2 style="text-align:center" id="crgTitle"></h2>
  <p class="note" id="crgDesc" style="margin:0 0 8px"></p>
  <input class="ans" id="crName" maxlength="16" dir="auto" placeholder="השם שלכם במשחק">
  <div id="crOpts"></div>
  <p class="fb" id="crgMsg"></p>
  <button class="big" id="crSoloBtn">🤖 משחק נגד המחשב</button>
  <button id="crRoomBtn">👥 חדר עם חברים</button>
  <div class="row"><input class="ans" id="crCode" maxlength="5" placeholder="קוד חדר" style="direction:ltr;text-transform:uppercase;flex:1;min-width:0"><button id="crJoinBtn">הצטרפות</button></div>
  <button id="crBoardBtn">🏆 טבלת ניצחונות</button>
  <details class="card"><summary>איך משחקים?</summary><div class="crrules" id="crRules"></div></details>
</section>
<section id="crdWait" class="screen" hidden>
  <div class="top"><button class="small" id="crwBack">✖ ביטול</button></div>
  <h2 id="crwTitle" style="text-align:center"></h2>
  <p id="crwText" style="text-align:center"></p>
  <div class="code" id="crwCode" hidden></div>
  <button id="crwShare" hidden>📤 שליחת קישור</button>
  <button class="big" id="crwInv" hidden>📨 הזמנת חברים שמחוברים עכשיו</button>
  <div class="cropts" id="crwBots" hidden></div>
  <button class="big" id="crwStart" hidden></button>
  <div class="list" id="crwPlayers" hidden></div>
</section>
<section id="crdPlay" class="screen" hidden>
  <div class="top"><button class="small xexit" id="crExit">✕</button><b id="crRound" style="color:var(--khaki)"></b><span class="pill" id="crTimer"></span></div>
  <div class="crfoes" id="crFoes"></div>
  <div class="crtable" id="crTable"></div>
  <p class="crmsg" id="crMsg"></p>
  <div class="crhand" id="crHand"></div>
  <div class="crsum" id="crSum"></div>
  <div id="crAct"></div>
  <div class="crrev" id="crRev" hidden></div>
</section>
<section id="crdEnd" class="screen" hidden>
  <h2 id="creTitle" style="text-align:center;font-size:26px"></h2>
  <p class="note" id="creSub"></p>
  <div class="list" id="creList"></div>
  <button class="big" id="creAgain">🔁 משחק חוזר</button>
  <div class="row"><button id="creBoard" style="flex:1">🏆 טבלת ניצחונות</button><button id="creBack" style="flex:1">→ לדף המשחק</button></div>
</section>
<section id="crdBoard" class="screen" hidden>
  <div class="top"><button class="small" data-go="crdGame">→ חזרה</button><span class="pill" id="crbMe"></span></div>
  <h2 id="crbTitle"></h2>
  <p class="note">כמה משחקים עם אנשים אחרים כל אחד ניצח (משחק נגד המחשב בלבד לא נכנס)</p>
  <div class="list" id="crbList"></div>
</section>`);
document.querySelectorAll('#crd [data-go], #crdGame [data-go], #crdBoard [data-go]').forEach((b) => { b.onclick = () => { if (b.closest('#crdGame')) crStop(); go(b.dataset.go); }; });

// ---------- a room: messages -> state ----------
function crNew(code, solo) {
  crStop();
  return (CR = { code, topic: 'shcr-' + code, solo: !!solo, grp: true, me: S.fb.u || 'me', msgs: new Map(), pk: '', n: 0, dead: false, over: false, st: { host: null, joins: [], start: null, next: '' }, s: null, G: null, mi: -1, sel: [], view: '', sentK: -1, sentAt: 0 });
}
function crStop() {
  if (!CR) return;
  const v = CR;
  v.dead = true; clearTimeout(v.poll); clearInterval(v.iv);
  CR = null;
}
function crBusy() { return !!(CR && !CR.dead && !CR.solo && CR.s && !CR.s.over && CR.mi >= 0); }
function crTake(v, k, m) {
  if (v !== CR || v.msgs.has(k) || !m || typeof m.m !== 'string') return false;
  let o; try { o = JSON.parse(m.m); } catch (e) { return false; }
  if (!o || typeof o !== 'object' || Array.isArray(o)) return false;
  o.u = m.u; o.t = +m.t || 0;
  v.msgs.set(k, o);
  return true;
}
function crCalc(v) {   // the whole game from the messages, in key order
  const st = { host: null, joins: [], start: null, next: '' };
  let s = null, G = null;
  for (const k of [...v.msgs.keys()].sort()) {
    const o = v.msgs.get(k);
    if (o.ty === 'host' && !st.host) { if (CARD_GAMES[o.g]) st.host = o; continue; }
    if (!st.host) continue;
    if (!st.start) {
      if (o.ty === 'join' && o.u !== st.host.u && !st.joins.some((x) => x.u === o.u) && st.joins.length < CR_MAX - 1) st.joins.push(o);
      else if (o.ty === 'bye') st.joins = st.joins.filter((x) => x.u !== o.u);
      else if (o.ty === 'cfg' && o.u === st.host.u && Number.isInteger(o.b)) st.host = Object.assign({}, st.host, { b: o.b });   // the host changed the computer players
      else if (o.ty === 'start' && o.u === st.host.u && Array.isArray(o.seats) && typeof o.seed === 'string') {
        G = CARD_GAMES[st.host.g];
        const seats = o.seats.slice(0, G.max).map((p) => ({ u: String((p && p.u) || ''), n: nm16(p && p.n), b: !!(p && p.b), gone: false })).filter((p) => p.u);
        if (seats.length < G.min || !seats.some((p) => !p.b)) continue;
        st.start = o;
        s = G.init(seats, o.o && typeof o.o === 'object' ? o.o : {}, o.seed);
        s.seats = seats; s.k = 0; s.at = o.t; s.over = false;
      }
      continue;
    }
    if (o.ty === 'm' && o.k === s.k && !s.over && Number.isInteger(o.s)) {
      const turn = G.turn(s);
      if (o.s !== turn) continue;
      const sender = s.seats.findIndex((p) => p.u === o.u && !p.b);
      if (sender < 0) continue;
      if (turn >= 0 && sender !== turn) { const p = s.seats[turn]; if (!p.b && !p.gone && !(G.forced && G.forced(s)) && (v.solo || o.t < s.at + G.turnMs)) continue; }   // forced = only one move possible (e.g. a pass): anyone may send it
      if (G.apply(s, o.s, o, o.t)) { s.k++; s.at = o.t; }
    } else if (o.ty === 'bye') { const p = s.seats.find((x) => x.u === o.u && !x.b); if (p) p.gone = true; }
    else if (o.ty === 'next' && o.u === st.host.u && /^[A-Z0-9]{5}$/.test(String(o.code))) st.next = o.code;
  }
  v.st = st; v.s = s; v.G = G || (st.host ? CARD_GAMES[st.host.g] : null);
  v.mi = s ? s.seats.findIndex((p) => p.u === v.me && !p.b) : -1;
  v.over = !!(s && s.over);
}
async function crSend(o) {
  const v = CR;
  if (!v || v.dead) return false;
  if (v.solo) {   // alone: the same messages, kept on this phone
    const k = 'L' + String(++v.n).padStart(6, '0');
    crTake(v, k, { u: v.me, t: Date.now(), m: JSON.stringify(o) });
    crCalc(v); crShow();
    return true;
  }
  for (let k = 0; k < 4 && v && !v.dead; k++) {
    const t0 = Date.now(), key = await crRace(post(v.topic, o), 6000);
    if (key) { if (typeof key === 'string') { clockFrom(key, t0, Date.now()); if (crTake(v, key, { u: v.me, t: keyTime(key), m: JSON.stringify(o) })) { crCalc(v); crShow(); } } return true; }
    await new Promise((r) => setTimeout(r, 600));
  }
  return false;
}
function crOpen(code) {
  const v = crNew(code, false);
  const poll = async () => {
    if (v.dead) return;
    try {
      const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 8000);
      const r = await fbCall('/t/' + v.topic + '.json?orderBy=%22%24key%22' + (v.pk ? '&startAt=%22' + encodeURIComponent(v.pk) + '%22' : ''), { cache: 'no-store', signal: ac.signal });
      clearTimeout(tm);
      if (r.ok) {
        const j = (await r.json()) || {};
        let ch = false;
        for (const k of Object.keys(j).sort()) { if (crTake(v, k, j[k])) ch = true; if (k > v.pk) v.pk = k; }
        if (ch && CR === v) { crCalc(v); crShow(); }
      }
    } catch (e) { /* next round */ }
    v.poll = setTimeout(poll, window.SHAL_FETCH ? 250 : 700);
  };
  poll();
  v.iv = setInterval(crTick, 250);
  return v;
}

// ---------- the clock: computer players, time-outs and automatic steps ----------
function crTick() {
  const v = CR;
  if (!v || v.dead || !v.s) return;
  const s = v.s, G = v.G, now = crT(v);
  if (!$('crdPlay').hidden) crTimer();
  if (s.over) { if (v.view !== 'end' && now >= s.at + 5500) crShow(); return; }
  const turn = G.turn(s), humans = s.seats.filter((p) => !p.b && !p.gone);
  const mine = turn >= 0 && turn === v.mi;
  let due;
  if (turn >= 0 && G.forced && G.forced(s)) due = s.at + (G.forcedMs || 400);
  else if (turn < 0) due = s.at + G.autoMs(s);
  else { const p = s.seats[turn]; if (mine) { if (v.solo) return; due = s.at + G.turnMs; } else if (p.b || p.gone) due = s.at + (G.botDelay ? G.botDelay(s) : G.botMs); else { if (v.solo) return; due = s.at + G.turnMs + 1500; } }
  if (!mine && !(humans[0] && humans[0].u === v.me)) due += 4000;   // the first person in the seat order sends; others step in later
  if (now < due || (v.sentK === s.k && now < v.sentAt + 6000)) return;
  v.sentK = s.k; v.sentAt = now;
  const m = G.bot(s, turn);
  if (m) crSend(Object.assign({}, m, { ty: 'm', k: s.k, s: turn }));
}
function crTimer() {
  const v = CR, s = v && v.s;
  let t = '';
  if (s && !s.over && !v.solo) { const turn = v.G.turn(s); if (turn >= 0 && !s.seats[turn].b && !s.seats[turn].gone) t = '⏱ ' + Math.max(0, Math.ceil((s.at + v.G.turnMs - crT(v)) / 1000)); }
  $('crTimer').textContent = t; $('crTimer').hidden = !t;
  if (s && v.G.tick) v.G.tick(v);
}
function crMove(m) {   // my move
  const v = CR;
  if (!v || !v.s || v.s.over) return;
  if (v.sentK === v.s.k && crT(v) < v.sentAt + 6000) return;
  v.sentK = v.s.k; v.sentAt = crT(v);
  crSend(Object.assign({}, m, { ty: 'm', k: v.s.k, s: v.mi }));
}

// ---------- screens ----------
function crShow() {   // after every change: the right screen for this game's state
  const v = CR;
  if (!v || v.dead) return;
  if (!v.s) { if (!v.solo) crLobby(); return; }
  if (v.mi < 0) { crMsg('המשחק בחדר ' + v.code + ' כבר התחיל בלעדיך'); return; }
  if (v.s.over && crT(v) >= v.s.at + 5500) { crEnd(); return; }
  if (v.view !== 'play') { v.view = 'play'; v.sel = []; go('crdPlay'); }
  $('crHand').className = 'crhand'; $('crHand').style.removeProperty('--ov');
  v.G.draw(v);
}
function crMsg(t) { crStop(); go('crdGame'); $('crgMsg').textContent = t; }
function crWait(title, text, code) {
  $('crwTitle').textContent = title; $('crwText').textContent = text;
  $('crwCode').hidden = !code; $('crwCode').textContent = code || '';
  $('crwShare').hidden = !code; $('crwInv').hidden = true; $('crwPlayers').hidden = true; $('crwStart').hidden = true; $('crwBots').hidden = true;
  show('crdWait');
}
const crIsHost = (v) => !!(v && v.st.host && v.st.host.u === v.me);
function crLobby() {
  const v = CR, st = v.st;
  if (!st.host) return;
  const G = CARD_GAMES[st.host.g], lobby = [st.host].concat(st.joins), host = crIsHost(v);
  const bots = Math.max(0, Math.min(host ? CRX.b : +st.host.b || 0, G.max - lobby.length));
  const sig = lobby.map((m) => m.u).join() + host + bots;
  if (v.view === 'lobby' && v.lobbySig === sig) return;
  v.view = 'lobby'; v.lobbySig = sig;
  crWait(G.ico + ' חדר ' + G.name, host ? 'שלחו לחברים את הקוד או את הקישור. מקומות ריקים - שחקני מחשב ממלאים.' : 'אתם בחדר! ממתינים ש' + nm16(st.host.n) + ' יתחיל/תתחיל.', v.code);
  $('crwInv').hidden = !host || lobby.length >= G.max;
  $('crwPlayers').hidden = false;
  $('crwPlayers').innerHTML = `<div class="it"><span class="t"><b>בחדר: ${lobby.length} ${lobby.length === 1 ? 'שחקן' : 'שחקנים'}${bots ? ' + ' + bots + ' מחשב' : ''}</b><small>${esc(G.optText ? G.optText(host ? CRX.o : st.host.o || {}) : '')}</small></span></div>`
    + lobby.map((m) => `<div class="it"><span class="t">👤 ${esc(nm16(m.n))}${m.u === v.me ? ' (אתם)' : ''}</span></div>`).join('')
    + Array.from({ length: bots }, (x, k) => `<div class="it"><span class="t">🤖 ${CR_BOTS[k]} (מחשב)</span></div>`).join('');
  if (host) {
    const room = G.max - lobby.length;
    $('crwBots').hidden = room <= 0;
    $('crwBots').innerHTML = '<span>שחקני מחשב</span>' + Array.from({ length: Math.min(room, 4) + 1 }, (x, k) => `<button class="${k === bots ? 'on' : ''}" data-b="${k}">${k ? '🤖 ' + k : 'בלי'}</button>`).join('');
    $('crwBots').querySelectorAll('button').forEach((b) => { b.onclick = () => { CRX.b = +b.dataset.b; crGs(st.host.g).b = CRX.b; save(); v.lobbySig = ''; crLobby(); crSend({ ty: 'cfg', b: CRX.b }); }; });
  }
  $('crwStart').hidden = !host;
  const n = lobby.length + bots;
  $('crwStart').disabled = n < G.min;
  $('crwStart').textContent = n < G.min ? 'ממתינים לשחקן נוסף (או שחקן מחשב)...' : '▶ התחלת המשחק (' + n + ' שחקנים)';
}
function crSeats(people, bots, G) {
  const seats = people.slice(0, G.max).map((m) => ({ u: m.u, n: nm16(m.n) }));
  for (let k = 0; k < bots && seats.length < G.max; k++) seats.push({ u: 'bot' + k, n: CR_BOTS[k], b: 1 });
  return seats;
}
$('crwStart').onclick = () => {
  const v = CR;
  if (!v || v.starting || !crIsHost(v)) return;
  const G = CARD_GAMES[v.st.host.g], lobby = [v.st.host].concat(v.st.joins).slice(0, G.max);
  const seats = crSeats(lobby, CRX.b, G);
  if (seats.length < G.min) return;
  v.starting = true; $('crwStart').disabled = true;
  crSend({ ty: 'start', g: G.id, seed: rid(10) + Date.now(), o: CRX.o, seats });
};
$('crwInv').onclick = () => { if (!S.name) return toast('קודם בוחרים שם'); chatOpen('on'); };
$('crwShare').onclick = async () => {
  const code = $('crwCode').textContent, link = location.origin + location.pathname + '#cr=' + code, G = CARD_GAMES[CRX.g];
  const text = G.ico + ' בואו לשחק ' + G.name + '! קוד החדר: ' + code + '\n' + link;
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('הקישור הועתק'); } catch (e) { prompt('העתיקו:', text); }
};
$('crwBack').onclick = () => { if (CR && !CR.solo) post(CR.topic, { ty: 'bye' }); crStop(); go('crdGame'); };

async function crHost(code) {
  try { await fbTok(); } catch (e) { crMsg('אין חיבור לאינטרנט'); return null; }
  code = code || rid(5);
  const v = crOpen(code);
  crWait(CARD_GAMES[CRX.g].ico + ' חדר ' + CARD_GAMES[CRX.g].name, 'פותחים חדר...', code);
  await crSend({ ty: 'host', g: CRX.g, n: crName(), o: CRX.o, b: CRX.b });
  return CR === v ? v : null;
}
function crTryJoin(code) {
  return new Promise(async (res) => {
    try { await fbTok(); } catch (e) { return res(false); }
    const v = crOpen(code), t0 = Date.now();
    let sent = false, done = false;
    const end = (ok) => { if (done) return; done = true; clearInterval(chk); res(ok); };
    const chk = setInterval(() => {
      if (CR !== v || v.dead) return end(false);
      const st = v.st;
      if (st.host && st.host.u === v.me) return end(true);
      if (v.s) return end(v.mi >= 0);
      if (st.host && !sent) { sent = true; CRX.g = st.host.g; crSend({ ty: 'join', n: crName() }); }
      if (sent && st.joins.some((m) => m.u === v.me)) return end(true);
      if (Date.now() - t0 > 8000) { crStop(); end(false); }
    }, 150);
  });
}
async function crJoinCode(code) {
  code = String(code || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{5}$/.test(code)) { go('crdGame'); $('crgMsg').textContent = 'הקוד הוא 5 תווים'; return; }
  crWait('🃏 מצטרפים...', 'מתחברים לחדר ' + code, '');
  if (!(await crTryJoin(code))) crMsg('החדר ' + code + ' לא נמצא, כבר מלא, או שהמשחק כבר התחיל');
}
function crSolo() {
  const G = CARD_GAMES[CRX.g], v = crNew('SOLO', true);
  v.iv = setInterval(crTick, 250);
  crSend({ ty: 'host', g: G.id, n: crName(), o: CRX.o, b: CRX.b });
  crSend({ ty: 'start', g: G.id, seed: rid(10) + Date.now(), o: CRX.o, seats: crSeats([{ u: v.me, n: crName() }], Math.max(G.min - 1, CRX.b || 1), G) });
}
$('crExit').onclick = () => {
  const v = CR;
  if (v && !v.solo && !v.over && !confirm('לצאת מהמשחק? המחשב ישחק במקומך.')) return;
  if (v && !v.solo) post(v.topic, { ty: 'bye' });
  crStop(); go('crdGame');
};
document.getElementById('crdPlay').addEventListener('click', (e) => { const v = CR; if (v && v.s && v.G && v.G.tap) v.G.tap(v, e.target); });

// ---------- the end ----------
function crEnd() {
  const v = CR, s = v.s, G = v.G, R = G.result(s);
  if (v.view !== 'end') {
    v.view = 'end';
    const m = crGs(G.id), won = R.win.includes(v.mi);
    m.games = (m.games || 0) + 1; if (won) m.wins = (m.wins || 0) + 1;
    if (!v.solo && s.seats.filter((p) => !p.b).length > 1) {
      S.pend.push({ tp: 'shcrw', m: { g: G.id, r: won ? (R.win.length > 1 ? 'd' : 'w') : 'l', n: S.name || '', p: s.seats.length } }); flush(); if (LBC.shcrw) delete LBC.shcrw;
    }
    save();
    go('crdEnd');
  }
  const won = R.win.includes(v.mi), names = R.win.map((i) => s.seats[i].n);
  $('creTitle').textContent = G.title ? G.title(s, v.mi) : won ? (R.win.length > 1 ? '🤝 תיקו בצמרת!' : '🏆 ניצחת!') : G.ico + ' ' + names.join(' + ') + ' ' + (R.win.length > 1 ? 'ניצחו' : 'ניצח/ה');
  $('creSub').textContent = G.name + (G.endText ? ' · ' + G.endText(s) : '');
  $('creList').innerHTML = R.order.map((i, k) => { const p = s.seats[i]; return `<div class="it"><span class="t">${R.win.includes(i) ? '🏆' : k + 1 + '.'} ${p.b ? '🤖 ' : ''}${esc(i === v.mi ? p.n + ' (אני)' : p.n)}</span><span class="p">${esc(G.scoreText ? G.scoreText(s, i) : '')}</span></div>`; }).join('');
  const host = crIsHost(v);
  $('creAgain').hidden = !v.solo && !host && !v.st.next;
  $('creAgain').textContent = v.solo || host ? '🔁 משחק חוזר' : '🔁 להצטרף למשחק החוזר';
  if (!v.solo && !host && !v.st.next) $('creSub').textContent += ' · ממתינים למשחק חוזר של ' + nm16(v.st.host.n);
}
$('creAgain').onclick = async () => {
  const v = CR;
  if (!v || v.solo) return crSolo();
  if (crIsHost(v)) { const code = rid(5); await crSend({ ty: 'next', code }); crHost(code); return; }
  if (v.st.next) crJoinCode(v.st.next);
};
$('creBoard').onclick = () => { if (CR && !CR.solo) post(CR.topic, { ty: 'bye' }); crStop(); go('crdBoard'); };
$('creBack').onclick = () => { if (CR && !CR.solo) post(CR.topic, { ty: 'bye' }); crStop(); go('crdGame'); };

// ---------- the wins board: /t/shcrw {g: game, r: w|l|d, n, p: seats}, one line per person per game with others ----------
async function crRenderBoard() {
  const G = CARD_GAMES[CRX.g];
  $('crbTitle').textContent = '🏆 ' + G.name + ' - ניצחונות';
  $('crbList').innerHTML = '<div class="lbrow"><span class="t">טוענים...</span></div>'; $('crbMe').textContent = '';
  await namesLoad();
  const msgs = await lbRead('shcrw');
  if (!msgs) { $('crbList').innerHTML = '<div class="lbrow"><span class="t">אין חיבור לאינטרנט</span></div>'; return; }
  const P = new Map();
  for (const o of msgs) {
    if (o.g !== G.id || !['w', 'l', 'd'].includes(o.r)) continue;
    const x = P.get(o.u) || { v: 0, games: 0 };
    if (o.r === 'w') x.v++; x.games++;
    if (o.n) x.n = String(o.n).slice(0, 16); P.set(o.u, x);
  }
  const rows = [...P.entries()].map(([u, x]) => ({ u, ...x, n: x.n || 'שחקן' })).sort((a, b) => b.v - a.v || a.games - b.games);
  const meI = rows.findIndex((x) => x.u === S.fb.u);
  $('crbMe').textContent = meI >= 0 ? 'המקום שלך: ' + (meI + 1) + ' מתוך ' + rows.length : rows.length + ' שחקנים';
  const row = (x, i) => `<div class="lbrow ${x.u === S.fb.u ? 'me' : ''}"><span class="n">${MEDAL[i] || i + 1}</span><span class="t">${esc(boardName(x))}${x.u === S.fb.u ? ' (אתם)' : ''} <small style="color:var(--dim)">· ${x.games === 1 ? 'משחק אחד' : x.games + ' משחקים'}</small></span><span class="v">${x.v} 🏆</span></div>`;
  let html = rows.slice(0, 50).map(row).join('');
  if (meI >= 50) html += '<div class="lbrow"><span class="t" style="text-align:center">...</span></div>' + row(rows[meI], meI);
  $('crbList').innerHTML = html || '<div class="lbrow"><span class="t">עוד אין ניצחונות - שחקו עם חברים והיו הראשונים!</span></div>';
}

// ---------- the pages ----------
function crOptsUi() {
  const G = CARD_GAMES[CRX.g], m = crGs(G.id);
  CRX.o = {}; for (const o of G.opts || []) CRX.o[o.k] = o.ch.some((c) => c[0] === (m.o || {})[o.k]) ? m.o[o.k] : o.def;
  CRX.b = Number.isInteger(m.b) ? Math.min(m.b, G.max - 1) : 2;
  let h = (G.opts || []).map((o) => `<div class="cropts"><span>${o.label}</span>${o.ch.map((c) => `<button data-ok="${o.k}" data-ov="${c[0]}" class="${CRX.o[o.k] === c[0] ? 'on' : ''}">${c[1]}</button>`).join('')}</div>`).join('');
  h += `<div class="cropts"><span>נגד כמה שחקני מחשב? (במשחק לבד)</span>${Array.from({ length: G.max - 1 }, (x, k) => `<button data-sb="${k + 1}" class="${Math.max(1, CRX.b) === k + 1 ? 'on' : ''}">🤖 ${k + 1}</button>`).join('')}</div>`;
  $('crOpts').innerHTML = h;
  $('crOpts').querySelectorAll('[data-ok]').forEach((b) => { b.onclick = () => { const o = G.opts.find((x) => x.k === b.dataset.ok); const val = o.ch.find((c) => String(c[0]) === b.dataset.ov)[0]; m.o = Object.assign({}, m.o, { [o.k]: val }); save(); crOptsUi(); }; });
  $('crOpts').querySelectorAll('[data-sb]').forEach((b) => { b.onclick = () => { m.b = +b.dataset.sb; save(); crOptsUi(); }; });
}
function crRender(id) {   // go() calls this before showing a crd screen
  if (id.startsWith('crdSol')) { if (typeof slRender === 'function') slRender(id); return; }
  if (id === 'crd') {
    $('crList').innerHTML = Object.values(CARD_GAMES).map((G) => `<div class="card" data-cg="${G.id}"><span class="ci">${G.img ? `<img src="${G.img}" alt="">` : G.ico}</span><span><b>${G.name}</b><small>${G.short}</small></span></div>`).join('');
    $('crList').querySelectorAll('[data-cg]').forEach((c) => { c.onclick = () => { const G = CARD_GAMES[c.dataset.cg]; if (G.solo) return G.open(); CRX.g = G.id; go('crdGame'); }; });
    return;
  }
  if (id === 'crdBoard') { crRenderBoard(); return; }
  if (id !== 'crdGame') return;
  if (CR && !CR.dead && !CR.solo && !CR.over && CR.s) return;
  const G = CARD_GAMES[CRX.g] && !CARD_GAMES[CRX.g].solo ? CARD_GAMES[CRX.g] : CARD_GAMES.yaniv; CRX.g = G.id;
  $('crgTitle').innerHTML = (G.img ? `<img class="crti" src="${G.img}" alt="">` : G.ico + ' ') + esc(G.name); $('crgDesc').textContent = G.desc; $('crRules').innerHTML = G.rules;
  crOptsUi();
  $('crName').value = S.name || ''; $('crName').hidden = !!S.name;   // the name is set already: more room for the buttons
  const m = crGs(G.id);
  $('crStats').textContent = m.games ? m.games + ' משחקים · ' + (m.wins || 0) + ' ניצחונות' : '';
  $('crStats').hidden = !m.games;
  $('crgMsg').textContent = '';
}
$('crName').onchange = () => { const err = setName($('crName').value); if (err) { toast(err); $('crName').value = S.name || ''; } };
const crNeedName = () => { if (!S.name) { toast('קודם כותבים שם'); $('crName').focus(); return true; } return false; };
$('crSoloBtn').onclick = () => { CRX.b = Math.max(1, crGs(CRX.g).b || 2); crSolo(); };
$('crRoomBtn').onclick = () => { if (!crNeedName()) { CRX.b = 0; crHost(); } };
$('crJoinBtn').onclick = () => { if (!crNeedName()) crJoinCode($('crCode').value); };
$('crCode').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('crJoinBtn').click(); });
$('crBoardBtn').onclick = () => go('crdBoard');
async function crInvite(u, n, g) {   // from the online list: open a room and invite them
  if (!S.name) return toast('קודם בוחרים שם');
  if (typeof chatClose === 'function') chatClose();
  CRX.g = CARD_GAMES[g] ? g : 'yaniv'; crGs(CRX.g); crOptsUi(); CRX.b = 0;
  const v = await crHost();
  if (!v) return;
  const ok = await post('shin-' + u, { ty: 'inv', gm: 'cr', g: 1, n: S.name, code: v.code, cg: CRX.g });
  toast(ok ? '📨 ההזמנה נשלחה ל' + nm16(n) : 'ההזמנה לא נשלחה - בדקו את האינטרנט');
}
