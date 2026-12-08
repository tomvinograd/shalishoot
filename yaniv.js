// ---------- 🃏 יניב (Tom 8 Dec 2026, the first card game) - the rules on top of cards.js ----------
// Israeli rules (he.wikipedia יניב (משחק) + Israeli rule pages): 5 cards each; A = 1, 2-10 as numbered, J/Q/K = 10,
// joker = 0. A turn = throw one card, a set of the same rank (2+), or a run of 3+ in a row of one suit (jokers fill
// any card), then take one card: the closed deck, or an end card of what the previous player threw. At the start of
// a turn, with 7 points or less in hand, you may call Yaniv: if someone has the same or less = Assaf - the caller
// gets their hand + 30 and the Assaf player(s) 0; else the caller gets 0 and everyone else their hand. Exactly 100
// drops to 50, exactly 200 to 100. The game ends when someone passes the limit (100 or 200); the lowest score wins.
// The next round starts with the round's winner (the caller, or the first Assaf after them).
// State: {lim, sc, r, deck, hands, last (the latest throw, laid out), dead, turn, phase play|rev, rev, starter, log}
// Moves: {a:'d', c:[cards], f:'k' (deck) | card} · {a:'y'} (Yaniv) · {a:'n'} (the next round, automatic).
'use strict';
const YN_CALL = 7, YN_HAND = 5;
const ynVal = (c) => (cJoker(c) ? 0 : Math.min(10, cRank(c) + 1));
const ynSum = (h) => h.reduce((a, c) => a + ynVal(c), 0);
function ynCombo(c) {   // a legal throw laid out in order (run ends = the cards the next player may take), or null
  const n = c.length;
  if (!n || new Set(c).size !== n) return null;
  if (n === 1) return c.slice();
  const J = c.filter(cJoker), R = c.filter((x) => !cJoker(x));
  if (R.every((x) => cRank(x) === cRank(R[0]))) return R.slice().sort((a, b) => a - b).concat(J);   // a set (jokers join)
  if (n < 3 || !R.every((x) => cSuit(x) === cSuit(R[0]))) return null;
  const rs = R.map(cRank).sort((a, b) => a - b);
  if (new Set(rs).size !== rs.length) return null;
  let lo = rs[0], hi = rs[rs.length - 1], extra = J.length - (hi - lo + 1 - rs.length);
  if (extra < 0) return null;
  while (extra > 0 && hi < 12) { hi++; extra--; }
  while (extra > 0 && lo > 0) { lo--; extra--; }
  if (extra > 0) return null;
  const out = []; let ji = 0;
  for (let r = lo; r <= hi; r++) { const x = R.find((y) => cRank(y) === r); out.push(x !== undefined ? x : J[ji++]); }
  return out;
}
const ynEnds = (last) => (last.length ? [...new Set([last[0], last[last.length - 1]])] : []);
function ynDeal(s) {
  s.deck = crShuffle(Array.from({ length: 54 }, (x, i) => i), s.seed + '|r' + s.r);
  s.hands = s.seats.map(() => s.deck.splice(-YN_HAND));
  s.last = [s.deck.pop()]; s.dead = []; s.lastBy = -1;
  s.phase = 'play'; s.rev = null; s.turn = s.starter; s.rt = 0;
  s.log = 'סיבוב ' + (s.r + 1) + ' - ' + s.seats[s.turn].n + ' פותח/ת';
}
const ynCombos = (h) => ynMaxThrow(h) - (h.length ? Math.max(...h.map(ynVal)) : 0);   // what a multi-card throw adds over the best single card
function ynMaxThrow(h) {   // the most points one legal throw could drop from this hand
  let best = 0;
  for (let m = 1; m < 1 << h.length; m++) {
    const c = h.filter((x, i) => m & (1 << i));
    const v = ynSum(c);
    if (v > best && ynCombo(c)) best = v;
  }
  return best;
}
const YANIV = {
  id: 'yaniv', name: 'יניב', ico: '🃏', img: 'ui/e-yaniv.webp', min: 2, max: 5, turnMs: 35000, botMs: 1500,
  short: 'המשחק הישראלי: מורידים את הסכום ביד לשבע וקוראים יניב - רק שלא יתפסו אתכם באסף',
  desc: 'מורידים את סכום הקלפים ביד. 7 או פחות? קוראים "יניב!" - אבל אם למישהו יש פחות או אותו דבר, זה "אסף" ואתם חוטפים 30.',
  opts: [{ k: 'lim', label: 'אורך המשחק', def: 200, ch: [[100, '⚡ קצר (עד 100)'], [200, '🎯 רגיל (עד 200)']] }],
  optText: (o) => 'עד ' + (o.lim === 100 ? 100 : 200) + ' נקודות',
  rules: `<p>• כל אחד מקבל <b>5 קלפים</b>. המטרה: סכום נמוך ביד. <b>A = 1</b>, 2-10 לפי המספר, <b>J Q K = 10</b>, <b>ג׳וקר = 0</b>.</p>
    <p>• בתור: בוחרים מה <b>לזרוק</b> - קלף אחד, כמה קלפים מאותו מספר (זוג, שלישייה...), או <b>רצף של 3+ באותה צורה</b> (למשל 5♥ 6♥ 7♥). ג׳וקר משלים כל קלף.</p>
    <p>• ואז <b>לוקחים קלף</b>: מהקופה הסגורה, או את הקלף הראשון / האחרון מהזריקה של השחקן שלפניכם (מסומנים בירוק).</p>
    <p>• יש לכם <b>7 נקודות או פחות</b>? בתחילת התור אפשר לקרוא <b>"יניב!"</b>. כולם חושפים קלפים.</p>
    <p>• אם למישהו יש <b>אותו סכום או פחות</b> - זה <b>"אסף!"</b>: מי שקרא יניב מקבל את הסכום שלו <b>+30</b>, ומי שעשה אסף מקבל 0. אחרת - מי שקרא מקבל 0 וכל השאר את הסכום שביד.</p>
    <p>• מגיעים <b>בדיוק ל-100</b>? יורדים ל-50. <b>בדיוק 200</b>? יורדים ל-100.</p>
    <p>• המשחק נגמר כשמישהו עובר את הגבול (100 או 200). <b>מנצח מי שיש לו הכי מעט נקודות.</b></p>
    <p>• עם חברים - 35 שניות לתור, ומי שלא שיחק בזמן, המחשב משחק בשבילו. מקומות ריקים ממלאים שחקני מחשב.</p>`,
  init(seats, o, seed) {
    const s = { seats, seed, lim: o.lim === 100 ? 100 : 200, sc: seats.map(() => 0), r: 0, starter: 0 };
    s.starter = Math.floor(crRng(seed + '|first')() * seats.length);
    ynDeal(s);
    return s;
  },
  turn: (s) => (s.phase === 'rev' ? -1 : s.turn),
  autoMs: (s) => 7000,
  apply(s, i, m, t) {
    if (s.phase === 'rev') {
      if (m.a !== 'n') return false;
      s.r++; s.starter = s.rev.next; ynDeal(s);
      return true;
    }
    const h = s.hands[i], n = s.seats.length;
    if (m.a === 'y') {
      const tot = s.hands.map(ynSum), ct = tot[i];
      if (ct > YN_CALL) return false;
      const order = Array.from({ length: n - 1 }, (x, k) => (i + 1 + k) % n), assaf = order.filter((j) => tot[j] <= ct);
      const add = tot.slice();
      if (assaf.length) { add[i] = ct + 30; for (const j of assaf) add[j] = 0; } else add[i] = 0;
      const before = s.sc.slice();
      s.sc = s.sc.map((x, j) => { let y = x + add[j]; if (add[j] && y === 100) y = 50; else if (add[j] && y === 200) y = 100; return y; });
      s.rev = { by: i, tot, add, before, assaf, hands: s.hands.map((x) => x.slice()), next: assaf.length ? assaf[0] : i };
      s.phase = 'rev';
      s.log = assaf.length ? s.seats[assaf[0]].n + ' תפס/ה את ' + s.seats[i].n + ' באסף!' : s.seats[i].n + ' קרא/ה יניב!';
      if (s.sc.some((x) => x > s.lim)) s.over = true;
      return true;
    }
    if (m.a !== 'd' || !Array.isArray(m.c) || !m.c.every((c) => Number.isInteger(c) && h.includes(c))) return false;
    const lay = ynCombo(m.c);
    if (!lay) return false;
    const prev = s.last, ends = ynEnds(prev);
    if (m.f !== 'k' && !ends.includes(m.f)) return false;
    for (const c of m.c) h.splice(h.indexOf(c), 1);
    let took;
    if (m.f === 'k') {
      s.dead.push(...prev);
      if (!s.deck.length) { s.deck = crShuffle(s.dead, s.seed + '|r' + s.r + '|k' + s.k); s.dead = []; }
      took = s.deck.pop();
    } else { took = m.f; s.dead.push(...prev.filter((c) => c !== m.f)); }
    if (took !== undefined) h.push(took);
    s.last = lay; s.lastBy = i; s.lastTook = m.f === 'k' ? -1 : took;
    s.turn = (i + 1) % n; s.rt++;
    s.log = s.seats[i].n + ' זרק/ה ' + lay.map(cName).join(' ') + ' · לקח/ה ' + (m.f === 'k' ? 'מהקופה' : cName(took));
    return true;
  },
  bot(s, i) {   // the computer (and anyone whose time ran out): the same move on every phone
    if (i < 0) return { a: 'n' };
    const h = s.hands[i], tot = ynSum(h), n = s.seats.length;
    if (tot <= YN_CALL) {
      const fewest = Math.min(...s.hands.filter((x, j) => j !== i).map((x) => x.length));
      if (tot <= 2 || (tot <= 4 && fewest >= 2) || fewest >= 3 || (tot <= 5 && s.rt >= 4 * n) || s.rt >= 7 * n) return { a: 'y' };   // waiting longer = more risk
    }
    const ends = ynEnds(s.last);
    let best = null;
    for (let m = 1; m < 1 << h.length; m++) {
      const c = h.filter((x, k) => m & (1 << k));
      if (!ynCombo(c)) continue;
      const R = h.filter((x, k) => !(m & (1 << k))), drop = ynSum(c);
      const opts = [['k', ynSum(R) + 5 - 0.7 * ynCombos(R)]].concat(ends.map((e) => { const H = R.concat([e]); return [e, ynSum(H) - 0.7 * ynCombos(H)]; }));
      for (const [f, est] of opts) {
        const sc = est - drop * 0.01;
        if (!best || sc < best.sc - 1e-9) best = { sc, c, f };
      }
    }
    void n;
    return { a: 'd', c: best.c, f: best.f };
  },
  result(s) {
    const order = s.seats.map((x, i) => i).sort((a, b) => s.sc[a] - s.sc[b] || a - b), lo = s.sc[order[0]];
    return { order, win: order.filter((i) => s.sc[i] === lo) };
  },
  scoreText: (s, i) => s.sc[i] + ' נק׳',
  endText: (s) => (s.r + 1) + ' סיבובים · עד ' + s.lim,
  draw(v) {
    const s = v.s, me = v.mi, n = s.seats.length, myTurn = s.phase === 'play' && s.turn === me, h = s.hands[me];
    v.sel = (v.sel || []).filter((c) => h.includes(c));
    const lay = v.sel.length ? ynCombo(v.sel) : null, ends = ynEnds(s.last);
    $('crRound').textContent = '🃏 סיבוב ' + (s.r + 1) + ' · עד ' + s.lim;
    $('crFoes').innerHTML = Array.from({ length: n - 1 }, (x, k) => (me + 1 + k) % n).map((j) => {
      const p = s.seats[j], c = s.hands[j].length;
      return `<div class="crfoe ${s.phase === 'play' && s.turn === j ? 'on' : ''} ${p.gone ? 'gone' : ''}"><b>${p.b ? '🤖 ' : ''}${esc(p.n)}</b><div class="bk">${Array.from({ length: c }, () => cardHtml(null, 'xs')).join('')}</div><small>${s.sc[j]} נק׳</small></div>`;
    }).join('');
    const can = myTurn && !!lay;
    $('crTable').innerHTML = `<div class="crlog">${esc(s.log || '')}</div><div class="crrow"><div class="crdeck">${cardHtml(null, can ? 'pick' : '', 'data-take="k"')}<span>קופה · ${s.deck.length}</span></div>
      <div class="crpile">${s.last.map((c) => cardHtml(c, can && ends.includes(c) ? 'pick' : myTurn && !ends.includes(c) ? 'dim' : '', ends.includes(c) ? `data-take="${c}"` : '')).join('')}</div></div>`;
    const sorted = h.slice().sort((a, b) => ynVal(a) - ynVal(b) || cRank(a) - cRank(b) || a - b), tot = ynSum(h);
    $('crHand').innerHTML = sorted.map((c) => cardHtml(c, v.sel.includes(c) ? 'sel' : '', 'data-mine="1"')).join('');
    $('crSum').innerHTML = 'הסכום שלך: <b>' + tot + '</b> · הניקוד: ' + s.sc[me];
    let msg = '';
    if (s.phase === 'rev') msg = '';
    else if (!myTurn) msg = 'התור של <b>' + esc(s.seats[s.turn].n) + '</b>' + (s.seats[s.turn].b ? ' 🤖' : '');
    else if (!v.sel.length) msg = '<b>התור שלך!</b> בחרו מה לזרוק';
    else if (!lay) msg = 'אי אפשר לזרוק ככה - קלף אחד, אותו מספר, או רצף 3+ באותה צורה';
    else msg = 'עכשיו לוקחים: <b>מהקופה</b> או קלף <b>ירוק</b> מהזריקה';
    $('crMsg').innerHTML = msg;
    if (v.ynArm !== s.k) v.ynArm = -1;
    $('crAct').innerHTML = myTurn && tot <= YN_CALL ? `<button class="big" id="ynCall">${v.ynArm === s.k ? '✔ בטוח? יניב עם ' + tot + ' (אם למישהו יש ' + tot + ' או פחות - אסף)' : '📣 יניב! (' + tot + ')'}</button>` : '';
    const b = document.getElementById('ynCall');
    if (b) b.onclick = () => { if (v.ynArm !== s.k) { v.ynArm = s.k; this.draw(v); return; } crMove({ a: 'y' }); };   // two taps, no browser dialog
    this.drawRev(v);
  },
  drawRev(v) {
    const s = v.s, box = $('crRev');
    if (s.phase !== 'rev' || !s.rev) { box.hidden = true; return; }
    const R = s.rev, n = s.seats.length;
    const order = [R.by].concat(Array.from({ length: n - 1 }, (x, k) => (R.by + 1 + k) % n));
    const sig = s.r + ':' + s.k;
    if (box.dataset.sig !== sig) {
      box.dataset.sig = sig;
      box.innerHTML = `<h3>${R.assaf.length ? '🫵 אסף!' : '📣 יניב!'}</h3><p class="note" style="margin:0 0 4px;text-align:center">${esc(s.log)}</p>`
        + order.map((j) => {
          const p = s.seats[j], cl = j === R.by ? 'y' : R.assaf.includes(j) ? 'a' : '';
          const half = s.sc[j] !== R.before[j] + R.add[j];
          return `<div class="rr ${cl}"><span class="nm">${p.b ? '🤖' : ''}${esc(p.n)}</span><span class="cs">${R.hands[j].map((c) => cardHtml(c, 'sm')).join('')}</span><span class="pt">${R.tot[j]} → <b>+${R.add[j]}</b><small>${s.sc[j]}${half ? ' (בדיוק ' + (R.before[j] + R.add[j]) + '!)' : ''} / ${s.lim}</small></span></div>`;
        }).join('') + '<div class="ft" id="ynRevT"></div>';
    }
    box.hidden = false;
    this.tick(v);
  },
  tick(v) {
    const s = v.s, el = document.getElementById('ynRevT');
    if (!el || s.phase !== 'rev') return;
    const left = Math.max(0, Math.ceil(((s.over ? 5500 : 7000) + s.at - crT(v)) / 1000));
    el.textContent = s.over ? 'המשחק נגמר! התוצאות בעוד ' + left + '...' : 'הסיבוב הבא בעוד ' + left + '...';
  },
  tap(v, el) {
    const s = v.s;
    if (!el || s.phase !== 'play') return;
    const card = el.closest('.pc');
    if (!card) return;
    const myTurn = s.turn === v.mi;
    if (card.dataset.mine) {
      const c = +card.dataset.card;
      v.sel = v.sel.includes(c) ? v.sel.filter((x) => x !== c) : v.sel.concat([c]);
      this.draw(v);
      return;
    }
    if (card.dataset.take === undefined) { if (myTurn) toast('אפשר לקחת רק את הקלף הראשון או האחרון בזריקה'); return; }
    if (!myTurn) return toast('עוד לא התור שלך');
    if (!v.sel.length) return toast('קודם בוחרים מה לזרוק (לוחצים על קלפים ביד)');
    if (!ynCombo(v.sel)) return toast('אי אפשר לזרוק את הקלפים האלה ביחד');
    const f = card.dataset.take === 'k' ? 'k' : +card.dataset.take;
    const c = v.sel.slice();
    v.sel = [];
    crMove({ a: 'd', c, f });
  },
};
CARD_GAMES.yaniv = YANIV;
