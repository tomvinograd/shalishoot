// ---------- 🤡 דורק (Tom 8 Dec 2026, the second card game) - Podkidnoy Durak on top of cards.js ----------
// Rules (en.wikipedia Durak, pagat, catsatcards): 36 cards (6 to A), 6 each; the bottom card of the stock is shown and
// its suit is trump. The holder of the lowest trump attacks first, the next player defends. The attacker plays a card;
// the defender beats it with a higher card of its suit or any trump (a trump only by a higher trump). Then the
// attacker - and after them the other players in turn - may add cards of a rank already on the table (at most 6 in a
// bout and no more than the defender held at its start), one at a time; each must be beaten. When all pass, the beaten
// cards are discarded and the defender attacks next. A defender may take instead: the others may still add cards, then
// they take them all and lose their turn to attack. Everyone draws back to 6 (attackers first, defender last). When
// the stock is gone, a player with no cards is out (safe); the last one holding cards is the Durak (the fool).
// State: {deck (stock; deck[0] = the trump card, drawn last), trump, hands, table [{a, d}], att, def, offer [seats],
// oi, taking, dh0, out [seats in the order they went out], disc}. Moves: {a:'p', c} add/attack · {a:'b', c, ti} beat
// table pair t · {a:'t'} take · {a:'x'} pass. One card per move; the clock skips an attacker with nothing to add.
'use strict';
const dkStr = (c) => (cRank(c) === 0 ? 14 : cRank(c) + 1);   // 6 ... K = 13, A = 14
const dkBeats = (a, d, tr) => (cSuit(d) === cSuit(a) && dkStr(d) > dkStr(a)) || (cSuit(d) === tr && cSuit(a) !== tr);
const dkCost = (s, c) => dkStr(c) + (cSuit(c) === s.trump ? 20 : 0);
const dkIn = (s, i) => !s.out.includes(i);
function dkNext(s, i) { const n = s.seats.length; for (let k = 1; k <= n; k++) { const j = (i + k) % n; if (dkIn(s, j)) return j; } return i; }
const dkOpen = (s) => s.table.findIndex((x) => x.d === null);   // the pair still to beat (-1 = none)
function dkCanAdd(s, i, c) {
  const h = s.hands[i];
  if (!h.includes(c) || s.table.length >= Math.min(6, s.dh0)) return false;
  return !s.table.length || s.table.some((x) => cRank(x.a) === cRank(c) || (x.d !== null && cRank(x.d) === cRank(c)));
}
const dkAnyAdd = (s, i) => s.hands[i].some((c) => dkCanAdd(s, i, c));
function dkBout(s, att) {
  const n = s.seats.length;
  s.att = att; s.def = dkNext(s, att); s.table = []; s.taking = false; s.dh0 = s.hands[s.def].length; s.oi = 0;
  s.offer = [att];
  for (let k = 1; k < n; k++) { const j = (s.def + k) % n; if (j !== att && j !== s.def && dkIn(s, j)) s.offer.push(j); }
}
function dkEndBout(s) {
  const cards = [].concat(...s.table.map((x) => (x.d === null ? [x.a] : [x.a, x.d])));
  let next;
  if (s.taking) { s.hands[s.def].push(...cards); next = dkNext(s, s.def); s.log = s.seats[s.def].n + ' לקח/ה ' + cards.length + ' קלפים'; }
  else { s.disc += cards.length; next = s.def; s.log = s.seats[s.def].n + ' הדף/ה את ההתקפה!'; }
  for (const j of s.offer.concat([s.def])) while (s.hands[j].length < 6 && s.deck.length) s.hands[j].push(s.deck.pop());
  if (!s.deck.length) for (let j = 0; j < s.seats.length; j++) if (dkIn(s, j) && !s.hands[j].length) s.out.push(j);
  const ins = s.seats.map((x, j) => j).filter((j) => dkIn(s, j));
  if (ins.length <= 1) { s.over = true; s.durak = ins.length ? ins[0] : -1; s.table = []; return; }
  if (!dkIn(s, next)) next = dkNext(s, next);
  dkBout(s, next);
}
function dkAdvance(s) {   // after every move: who is next (an attacker with nothing to add is skipped)
  if (dkOpen(s) >= 0 && !s.taking) return;
  while (s.oi < s.offer.length && !(s.table.length === 0 && s.oi === 0 ? s.hands[s.offer[0]].length : dkAnyAdd(s, s.offer[s.oi]))) s.oi++;
  if (s.oi >= s.offer.length) dkEndBout(s);
}
const DURAK = {
  id: 'durak', name: 'דורק', ico: '🤡', img: 'ui/e-durak.webp', min: 2, max: 5, turnMs: 35000, botMs: 1300,
  botDelay: (s) => (s.table.length ? 1100 : 1500),
  short: 'תוקפים ומגינים עם קלף שליט - מי שנשאר אחרון עם קלפים ביד הוא הדורק',
  desc: 'תוקפים בקלפים, מגינים בקלף גבוה יותר או בשליט. מי שנשאר אחרון עם קלפים ביד - הוא הדורק!',
  opts: [],
  optText: () => '36 קלפים · 6 לכל אחד',
  rules: `<p>• משחקים ב-<b>36 קלפים</b> (6 עד A). כל אחד מקבל <b>6</b>. הקלף שבתחתית הקופה גלוי - הצורה שלו היא <b>השליט</b>.</p>
    <p>• מי שיש לו את השליט הכי נמוך <b>תוקף</b> ראשון, והשחקן אחריו <b>מגן</b>.</p>
    <p>• התוקף זורק קלף. המגן צריך <b>להכות</b> אותו: קלף גבוה יותר <b>מאותה צורה</b>, או <b>כל שליט</b> (שליט מכים רק בשליט גבוה יותר).</p>
    <p>• אחרי כל מכה אפשר <b>להוסיף</b> קלפים - רק מספרים שכבר על השולחן (קודם התוקף, אחריו השאר). עד 6 קלפים בהתקפה.</p>
    <p>• המגן הדף הכול? הקלפים יוצאים מהמשחק והוא <b>תוקף</b> עכשיו. לא יכול או לא רוצה? <b>לוקח</b> את כל הקלפים שעל השולחן ומפסיד את התור.</p>
    <p>• אחרי כל התקפה כולם משלימים ל-6 מהקופה. כשהקופה נגמרת - מי שנשאר בלי קלפים <b>יוצא</b>.</p>
    <p>• <b>מי שנשאר אחרון עם קלפים ביד הוא הדורק!</b> הראשון שיצא - מנצח.</p>
    <p>• עם חברים - 35 שניות לתור. מקומות ריקים ממלאים שחקני מחשב.</p>`,
  init(seats, o, seed) {
    const deck = crShuffle([0, 5, 6, 7, 8, 9, 10, 11, 12].flatMap((r) => [0, 1, 2, 3].map((st) => st * 13 + r)), seed + '|deck');
    const s = { seats, seed, deck, out: [], disc: 0, durak: -1 };
    s.hands = seats.map(() => s.deck.splice(-6));
    s.trumpCard = s.deck[0]; s.trump = cSuit(s.trumpCard);
    let first = -1, low = 99;
    s.hands.forEach((h, j) => { for (const c of h) if (cSuit(c) === s.trump && dkStr(c) < low) { low = dkStr(c); first = j; } });
    if (first < 0) first = Math.floor(crRng(seed + '|first')() * seats.length);
    dkBout(s, first);
    s.log = first >= 0 && low < 99 ? seats[first].n + ' פותח/ת (השליט הכי נמוך: ' + cName(s.hands[first].find((c) => cSuit(c) === s.trump && dkStr(c) === low)) + ')' : seats[first].n + ' פותח/ת';
    return s;
  },
  turn: (s) => (dkOpen(s) >= 0 && !s.taking ? s.def : s.offer[s.oi]),
  autoMs: () => 999999,
  apply(s, i, m) {
    const h = s.hands[i], open = dkOpen(s);
    if (m.a === 'p') {
      if (open >= 0 && !s.taking) return false;
      if (i !== s.offer[s.oi] || !Number.isInteger(m.c) || !dkCanAdd(s, i, m.c)) return false;
      h.splice(h.indexOf(m.c), 1); s.table.push({ a: m.c, d: null });
      s.log = s.seats[i].n + (s.table.length === 1 ? ' תוקף/ת: ' : ' מוסיף/ה: ') + cName(m.c);
    } else if (m.a === 'b') {
      const x = s.table[m.ti];
      if (i !== s.def || s.taking || !x || x.d !== null || !Number.isInteger(m.c) || !h.includes(m.c) || !dkBeats(x.a, m.c, s.trump)) return false;
      h.splice(h.indexOf(m.c), 1); x.d = m.c; s.oi = 0;
      s.log = s.seats[i].n + ' הכה/תה ' + cName(x.a) + ' ב-' + cName(m.c);
    } else if (m.a === 't') {
      if (i !== s.def || s.taking || open < 0) return false;
      s.taking = true; s.oi = 0;
      s.log = s.seats[i].n + ' לוקח/ת! אפשר עוד להוסיף לו/לה קלפים';
    } else if (m.a === 'x') {
      if (i !== s.offer[s.oi] || !s.table.length || (open >= 0 && !s.taking)) return false;
      s.oi++;
    } else return false;
    dkAdvance(s);
    return true;
  },
  bot(s, i) {   // the computer: cheap cards first, keep trumps
    const h = s.hands[i], open = dkOpen(s);
    if (i === s.def && open >= 0 && !s.taking) {
      const a = s.table[open].a, opts = h.filter((c) => dkBeats(a, c, s.trump)).sort((x, y) => dkCost(s, x) - dkCost(s, y));
      if (!opts.length) return { a: 't' };
      const c = opts[0], late = s.deck.length <= 4;
      if (dkCost(s, c) >= 31 && !late && cSuit(a) !== s.trump && dkStr(a) <= 10 && s.table.length <= 2) return { a: 't' };   // a high trump for a small card: take instead
      return { a: 'b', c, ti: open };
    }
    if (!s.table.length) {   // a new attack: the cheapest card, a pair's rank first
      const sorted = h.slice().sort((x, y) => dkCost(s, x) - dkCost(s, y) || x - y);
      const pair = sorted.find((c) => dkCost(s, c) < 20 && h.filter((y) => cRank(y) === cRank(c)).length > 1 && dkStr(c) <= 11);
      return { a: 'p', c: pair !== undefined ? pair : sorted[0] };
    }
    const adds = h.filter((c) => dkCanAdd(s, i, c)).sort((x, y) => dkCost(s, x) - dkCost(s, y) || x - y);
    const end = !s.deck.length;
    const c = adds.find((x) => (dkCost(s, x) < 20 && (dkStr(x) <= 11 || end)) || (end && h.length <= 2));
    return c !== undefined ? { a: 'p', c } : { a: 'x' };
  },
  result(s) {
    const rest = s.seats.map((x, i) => i).filter((i) => !s.out.includes(i));
    return { order: s.out.concat(rest), win: s.out.length ? [s.out[0]] : [] };
  },
  title(s, me) {
    if (s.durak < 0) return '🤝 אין דורק - כולם יצאו!';
    if (s.durak === me) return '🤡 נשארת עם קלפים - הדורק!';
    if (s.out[0] === me) return '🏆 יצאת ראשון/ה!';
    return '😅 לא דורק! הדורק: ' + s.seats[s.durak].n;
  },
  scoreText: (s, i) => (i === s.durak ? '🤡 דורק' : s.out.includes(i) ? 'יצא/ה ' + (s.out.indexOf(i) + 1) : ''),
  endText: () => '',
  draw(v) {
    const s = v.s, me = v.mi, n = s.seats.length, turn = DURAK.turn(s), myTurn = !s.over && turn === me, h = s.hands[me], open = dkOpen(s);
    $('crRound').textContent = '🤡 דורק · שליט ' + CSUIT[s.trump];
    $('crFoes').innerHTML = Array.from({ length: n - 1 }, (x, k) => (me + 1 + k) % n).map((j) => {
      const p = s.seats[j], c = s.hands[j].length, role = s.out.includes(j) ? '✔ יצא/ה' : j === s.att ? '⚔️ תוקף/ת' : j === s.def ? '🛡️ מגן/ה' : '';
      return `<div class="crfoe ${turn === j && !s.over ? 'on' : ''} ${p.gone ? 'gone' : ''}"><b>${p.b ? '🤖 ' : ''}${esc(p.n)}</b><div class="bk">${Array.from({ length: Math.min(c, 8) }, () => cardHtml(null, 'xs')).join('')}${c > 8 ? '<small>+' + (c - 8) + '</small>' : ''}</div><small>${role || c + ' קלפים'}</small></div>`;
    }).join('');
    const stock = s.deck.length ? `<div class="crdeck dkstock">${s.deck.length > 1 ? cardHtml(null) : ''}${cardHtml(s.trumpCard, 'dktrump')}<span>קופה · ${s.deck.length} · <b style="color:var(--gold)">שליט ${CSUIT[s.trump]}</b></span></div>` : `<div class="crdeck"><div class="dknotr">${CSUIT[s.trump]}</div><span>הקופה נגמרה</span></div>`;
    const pairs = s.table.map((x, t) => `<div class="dkpair">${cardHtml(x.a, t === open && myTurn && me === s.def && !s.taking ? 'pick' : '')}${x.d !== null ? cardHtml(x.d, 'dkd') : ''}</div>`).join('');
    $('crTable').innerHTML = `<div class="crlog">${esc(s.log || '')}</div><div class="crrow">${stock}<div class="dktable">${pairs || '<span class="note">השולחן ריק</span>'}</div></div>`;
    const tr = s.trump, sorted = h.slice().sort((a, b) => (cSuit(a) === tr) - (cSuit(b) === tr) || cSuit(a) - cSuit(b) || dkStr(a) - dkStr(b));
    const playable = (c) => (myTurn ? (me === s.def && open >= 0 && !s.taking ? dkBeats(s.table[open].a, c, tr) : dkCanAdd(s, me, c)) : true);
    $('crHand').innerHTML = sorted.map((c) => cardHtml(c, (myTurn && !playable(c) ? 'dim' : '') + (cSuit(c) === tr ? ' dktr' : ''), 'data-mine="1"')).join('');
    $('crHand').classList.toggle('dkmany', h.length > 6);
    if (h.length > 6) $('crHand').style.setProperty('--ov', Math.min(-2, Math.floor(290 / (h.length - 1)) - 50) + 'px');   // many cards: they overlap to fit the screen
    $('crSum').innerHTML = s.out.includes(me) ? '✔ יצאת! מחכים לסוף' : me === s.att ? '⚔️ אתם התוקפים' : me === s.def ? '🛡️ אתם המגינים' : h.length + ' קלפים ביד';
    let msg = '', act = '';
    if (s.over) msg = '';
    else if (!myTurn) msg = 'התור של <b>' + esc(s.seats[turn].n) + '</b>' + (s.seats[turn].b ? ' 🤖' : '') + (turn === s.def && !s.taking ? ' - מגן/ה' : '');
    else if (me === s.def && open >= 0 && !s.taking) {
      const can = h.some((c) => dkBeats(s.table[open].a, c, tr));
      msg = can ? '<b>הכו את ' + cName(s.table[open].a) + '</b> - לוחצים על קלף ביד' : '<b>אין במה להכות</b> - לוקחים את הקלפים';
      act = `<button class="big" id="dkTake">✋ לקחת את הקלפים (${s.table.reduce((a, x) => a + (x.d === null ? 1 : 2), 0)})</button>`;
    } else if (!s.table.length) msg = '<b>התור שלך לתקוף!</b> לוחצים על קלף';
    else { msg = s.taking ? s.seats[s.def].n + ' לוקח/ת - <b>רוצים להוסיף לו/לה?</b>' : '<b>להוסיף עוד קלף?</b> רק מספר שכבר על השולחן'; act = '<button class="big" id="dkPass">✔ זהו, לא מוסיפים</button>'; }
    $('crMsg').innerHTML = msg;
    $('crAct').innerHTML = act;
    const tk = document.getElementById('dkTake'), ps = document.getElementById('dkPass');
    if (tk) tk.onclick = () => crMove({ a: 't' });
    if (ps) ps.onclick = () => crMove({ a: 'x' });
    $('crRev').hidden = true;
  },
  tap(v, el) {
    const s = v.s, card = el && el.closest('.pc');
    if (!card || !card.dataset.mine || s.over) return;
    const c = +card.dataset.card, me = v.mi, open = dkOpen(s);
    if (DURAK.turn(s) !== me) return toast('עוד לא התור שלך');
    if (me === s.def && open >= 0 && !s.taking) {
      if (!dkBeats(s.table[open].a, c, s.trump)) return toast(cName(c) + ' לא מכה את ' + cName(s.table[open].a) + ' - צריך גבוה יותר מאותה צורה, או שליט');
      return crMove({ a: 'b', c, ti: open });
    }
    if (!dkCanAdd(s, me, c)) return toast(s.table.length >= Math.min(6, s.dh0) ? 'אי אפשר להוסיף עוד קלפים להתקפה הזאת' : 'אפשר להוסיף רק מספר שכבר על השולחן');
    crMove({ a: 'p', c });
  },
};
document.head.insertAdjacentHTML('beforeend', `<style>
.dktable { display: flex; flex-wrap: wrap; gap: 6px 4px; justify-content: center; max-width: 236px; min-height: 90px; align-items: flex-start; }
.dkpair { position: relative; width: 52px; height: 102px; }
.dkpair .pc { position: absolute; top: 0; right: 0; }
.dkpair .pc:first-child { justify-content: flex-start; padding-top: 3px; } .dkpair .pc:first-child b { font-size: 17px; } .dkpair .pc:first-child i { font-size: 17px; }
.dkpair .pc.dkd { top: 30px; right: -5px; transform: rotate(-6deg); }
.dkstock { display: flex; flex-direction: row-reverse; align-items: flex-start; gap: 4px; flex-wrap: wrap; width: 106px; justify-content: center; }
.dkstock > span { width: 100%; text-align: center; }
.dkstock .pc.dktrump { box-shadow: 0 0 0 2px var(--gold); }
.dktl { width: 100%; text-align: center; color: var(--gold); font-size: 11px; }
.dknotr { font-size: 40px; color: var(--gold); line-height: 72px; }
.crhand.dkmany { gap: 0; } .crhand.dkmany .pc { margin-left: var(--ov, -16px); width: 50px; height: 76px; } .crhand.dkmany .pc:last-child { margin-left: 0; }
.pc.dktr::after { content: ''; position: absolute; top: 3px; left: 3px; width: 7px; height: 7px; border-radius: 50%; background: var(--gold); }
</style>`);
CARD_GAMES.durak = DURAK;
