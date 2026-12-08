// ---------- 🤴 נסיך שחור (Tom 8 Dec 2026, the fourth card game: Old Maid where the loser holds the black jack) ----------
// Rules (Old Maid / Black Peter, pagat): the J♣ is taken out, so the J♠ - the black prince - has no partner. All 51
// cards are dealt. A pair = two cards of the same rank and the same colour (♠♣ / ♥♦); everyone throws their pairs out
// (done by itself). In turn, each player draws one card, unseen, from the hand of the next player who still has cards;
// a pair made is thrown out at once. A player with no cards left is out (safe). The last one holding the J♠ loses.
// The player who was drawn from plays next. Moves: {a:'d', p: position in the other hand}. Hands that are drawn from
// are mixed again after every draw (seeded), so a position says nothing about the card.
'use strict';
const PR_KING = 10;   // J♠ = 0 * 13 + 10
const prPair = (a, b) => a !== b && cRank(a) === cRank(b) && cRed(a) === cRed(b);
function prThrow(h) {   // take every pair out of a hand; returns the pairs thrown
  const out = [];
  for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) if (prPair(h[i], h[j])) { out.push([h[i], h[j]]); h.splice(j, 1); h.splice(i, 1); i = -1; break; }
  return out;
}
const prHas = (s, i) => s.hands[i].length > 0;
function prNextWith(s, i) { const n = s.seats.length; for (let k = 1; k < n; k++) { const j = (i + k) % n; if (prHas(s, j)) return j; } return -1; }
function prCheck(s) {
  for (let j = 0; j < s.seats.length; j++) if (!prHas(s, j) && !s.out.includes(j)) s.out.push(j);
  const left = s.seats.map((x, j) => j).filter((j) => prHas(s, j));
  if (left.length <= 1) { s.over = true; s.loser = left.length ? left[0] : -1; }
}
const PRINCE = {
  id: 'prince', name: 'נסיך שחור', ico: '🤴', img: 'ui/e-prince.webp', min: 2, max: 5, turnMs: 30000, botMs: 1200,
  short: 'מושכים קלף אחד מהשכן וזורקים זוגות - מי שנשאר עם הנסיך השחור מפסיד',
  desc: 'מושכים קלף מהיד של השכן וזורקים זוגות. מי שנשאר בסוף עם הנסיך השחור (J♠) - מפסיד!',
  opts: [],
  optText: () => '51 קלפים, בלי J♣',
  rules: `<p>• מוציאים מהחפיסה את <b>J♣</b> - ככה ל-<b>J♠, הנסיך השחור</b>, אין זוג. כל שאר הקלפים מחולקים לכולם.</p>
    <p>• <b>זוג</b> = שני קלפים מאותו מספר ומאותו צבע (♠ עם ♣, ♥ עם ♦). זוגות נזרקים לבד.</p>
    <p>• בתור שלכם <b>מושכים קלף אחד</b>, בלי לראות, מהיד של השחקן הבא שעוד יש לו קלפים. יצא זוג? הוא נזרק.</p>
    <p>• מי שנגמרו לו הקלפים - <b>יצא</b> וניצל. מי שמשכו ממנו - משחק אחרי.</p>
    <p>• <b>מי שנשאר אחרון עם הנסיך השחור - מפסיד!</b> הראשון שיצא - מנצח.</p>
    <p>• עם חברים - 30 שניות לתור. מקומות ריקים ממלאים שחקני מחשב.</p>`,
  init(seats, o, seed) {
    const deck = crShuffle(Array.from({ length: 52 }, (x, i) => i).filter((c) => c !== 3 * 13 + 10), seed + '|deck');
    const s = { seats, seed, hands: seats.map(() => []), out: [], loser: -1, thrown: 0 };
    deck.forEach((c, k) => s.hands[k % seats.length].push(c));
    for (const h of s.hands) s.thrown += prThrow(h).length;
    s.hands = s.hands.map((h, j) => crShuffle(h, seed + '|mix' + j));
    s.turn = Math.floor(crRng(seed + '|first')() * seats.length);
    prCheck(s);
    if (!prHas(s, s.turn)) s.turn = prNextWith(s, s.turn);
    s.log = 'כל אחד זרק את הזוגות שלו - ' + seats[s.turn].n + ' מושך/ת ראשון/ה';
    return s;
  },
  turn: (s) => s.turn,
  autoMs: () => 999999,
  apply(s, i, m, t) {
    if (m.a !== 'd' || i !== s.turn) return false;
    const j = prNextWith(s, i);
    if (j < 0 || !Number.isInteger(m.p) || m.p < 0 || m.p >= s.hands[j].length) return false;
    const c = s.hands[j].splice(m.p, 1)[0];
    s.hands[i].push(c);
    const pairs = prThrow(s.hands[i]);
    s.thrown += pairs.length;
    s.hands[j] = crShuffle(s.hands[j], s.seed + '|k' + s.k);
    s.last = { by: i, from: j, c, pair: pairs.length ? pairs[0] : null };
    s.log = s.seats[i].n + ' משך/ה מ' + s.seats[j].n + (pairs.length ? ' וזרק/ה זוג ' + pairs[0].map(cName).join(' ') : '');
    prCheck(s);
    if (!s.over) s.turn = prHas(s, j) ? j : prNextWith(s, j);
    return true;
  },
  bot(s, i) { const j = prNextWith(s, i); return { a: 'd', p: Math.floor(crRng(s.seed + '|bot' + s.k)() * s.hands[j].length) }; },
  result(s) {
    const rest = s.seats.map((x, i) => i).filter((i) => !s.out.includes(i));
    return { order: s.out.concat(rest), win: s.out.length ? [s.out[0]] : [] };
  },
  title(s, me) {
    if (s.loser === me) return '🖤 נשארת עם הנסיך השחור!';
    if (s.out[0] === me) return '🏆 יצאת ראשון/ה!';
    return s.loser >= 0 ? '😅 ניצלת! הנסיך נשאר אצל ' + s.seats[s.loser].n : '🤝 המשחק נגמר';
  },
  scoreText: (s, i) => (i === s.loser ? '🤴 הנסיך השחור' : s.out.includes(i) ? 'יצא/ה ' + (s.out.indexOf(i) + 1) : ''),
  endText: () => '',
  draw(v) {
    const s = v.s, me = v.mi, n = s.seats.length, myTurn = !s.over && s.turn === me, h = s.hands[me];
    const from = s.over ? -1 : prNextWith(s, s.turn);
    $('crRound').textContent = '🤴 נסיך שחור · זוגות שנזרקו: ' + s.thrown;
    $('crFoes').innerHTML = Array.from({ length: n - 1 }, (x, k) => (me + 1 + k) % n).map((j) => {
      const p = s.seats[j], c = s.hands[j].length;
      return `<div class="crfoe ${s.turn === j && !s.over ? 'on' : ''} ${p.gone ? 'gone' : ''}"><b>${p.b ? '🤖 ' : ''}${esc(p.n)}</b><div class="bk">${Array.from({ length: Math.min(c, 8) }, () => cardHtml(null, 'xs')).join('')}${c > 8 ? '<small>+' + (c - 8) + '</small>' : ''}</div><small>${c ? c + ' קלפים' : '✔ יצא/ה'}</small></div>`;
    }).join('');
    let mid = '';
    if (from >= 0) {
      const fc = s.hands[from].length, mine = from === me;
      mid = `<div class="prfrom">${mine ? 'מושכים ממך' : (myTurn ? 'בחרו קלף מ' : 'מושכים מ') + esc(s.seats[from].n)}</div><div class="prfan ${myTurn ? 'can' : ''}" style="--n:${fc}">${s.hands[from].map((c, p) => cardHtml(null, myTurn ? 'pick' : '', `data-p="${p}"`)).join('')}</div>`;
    }
    const L = s.last;
    $('crTable').innerHTML = `<div class="crlog">${esc(s.log || '')}</div>${L && L.pair ? `<div class="crrow">${L.pair.map((c) => cardHtml(c, 'sm')).join('')}</div>` : ''}${mid}`;
    const sorted = h.slice().sort((a, b) => cRank(a) - cRank(b) || cSuit(a) - cSuit(b));
    $('crHand').innerHTML = sorted.map((c) => cardHtml(c, (c === PR_KING ? 'prk' : '') + (L && L.by === me && L.c === c && !L.pair ? ' sel' : ''))).join('');
    $('crHand').classList.toggle('dkmany', h.length > 6);
    if (h.length > 6) $('crHand').style.setProperty('--ov', Math.min(-2, Math.floor(290 / (h.length - 1)) - 50) + 'px');
    $('crSum').innerHTML = !h.length ? '✔ יצאת! ניצלת מהנסיך' : h.includes(PR_KING) ? '🤴 הנסיך השחור אצלך - שימשכו אותו ממך!' : h.length + ' קלפים ביד';
    $('crMsg').innerHTML = s.over ? '' : myTurn ? '<b>התור שלך!</b> לוחצים על קלף אחד של ' + esc(s.seats[from].n) : 'התור של <b>' + esc(s.seats[s.turn].n) + '</b>' + (s.seats[s.turn].b ? ' 🤖' : '');
    $('crAct').innerHTML = ''; $('crRev').hidden = true;
  },
  tap(v, el) {
    const s = v.s, card = el && el.closest('[data-p]');
    if (!card || s.over) return;
    if (s.turn !== v.mi) return toast('עוד לא התור שלך');
    crMove({ a: 'd', p: +card.dataset.p });
  },
};
document.head.insertAdjacentHTML('beforeend', `<style>
.prfrom { color: var(--khaki); font-size: 14px; }
.prfan { display: flex; justify-content: center; max-width: 330px; }
.prfan .pc { margin-left: clamp(-38px, (290px - var(--n) * 50px) / max(1, var(--n) - 1), 4px); }
.prfan .pc:last-child { margin-left: 0; }
.prfan.can .pc { cursor: pointer; } .prfan.can .pc:active { transform: translateY(-8px); }
.pc.prk { box-shadow: 0 0 0 3px #111, 0 0 12px rgba(0, 0, 0, .9); }
.pc.prk::after { content: '🤴'; position: absolute; bottom: 2px; font-size: 14px; }
</style>`);
CARD_GAMES.prince = PRINCE;
