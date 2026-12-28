// The daily games together (28 Dec 2026): which of them this phone played on a day, the streak over all of them, and the
// daily reminder - one notification at 19:00, only to phones that asked for it and have not played that day.
// Loaded after sg.js (uses its push helpers sgPushOk, sgB64, SG_VAPID, SG_PUSH, sgIos) and index.html's shared helpers.
// The sending side is the Cloudflare Worker shalishoot-push (routes /rem and /unrem, cron).

const tdWd = (m, d) => { const x = S.wd && S.wd[m] && S.wd[m].days && S.wd[m].days[d]; return !!(x && x.st); };
const tdHas = (st, day, d) => { try { return !!st().days[day() + d - todayNo()]; } catch (e) { return false; } };   // each game counts its days from its own first day
function tdPlayed(d) {   // any daily game finished on day d
  return !!S.daily[d] || tdWd('r', d) || tdWd('h', d) || tdHas(mtSt, mtDay, d) || tdHas(amSt, amDay, d) || tdHas(mzSt, mzDay, d);
}
function tdStreak() { let d = todayNo(), n = 0; if (!tdPlayed(d)) d--; while (d > 0 && tdPlayed(d)) { n++; d--; } return n; }

// ---------- the reminder ----------
// S.rem = the push address that was told to the worker ('' = off), S.remD = the last played day it was told about,
// S.remAsk = the day the offer was shown (it is shown once; later the switch is in the settings page)
const remOn = () => !!S.rem && sgPushOk() && Notification.permission === 'granted';
function remLast() { const d = todayNo(); for (let k = d; k > Math.max(0, d - 30); k--) if (tdPlayed(k)) return k; return 0; }
async function remTell() {   // save this phone at the worker, with the last day played and the streak
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: sgB64(SG_VAPID) });
  const day = remLast(), r = await fetch(SG_PUSH + '/rem', { method: 'POST', body: JSON.stringify(Object.assign(sub.toJSON(), { day, streak: tdStreak() })) });
  if (!r.ok) throw new Error('rem ' + r.status);
  S.rem = sub.endpoint; S.remD = day; save();
}
let remBusy = false;
async function remSet(on) {
  if (remBusy) return; remBusy = true;
  try {
    if (on) {
      if (await Notification.requestPermission() !== 'granted') { toast('לא אישרתם התראות'); return; }
      await remTell();
      toast('🔔 נזכיר לכם ב-19:00');
    } else {
      const was = S.rem; S.rem = ''; save();
      const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
      fetch(SG_PUSH + '/unrem', { method: 'POST', body: JSON.stringify({ endpoint: (sub && sub.endpoint) || was }) }).catch(() => {});
      if (sub && !S.sgPush) await sub.unsubscribe();   // the gate alerts use the same address
      toast('🔕 התזכורת כובתה');
    }
  } catch (e) { toast('זה לא הצליח - נסו שוב'); } finally { remBusy = false; remUi(); }
}
function remUi() {
  const ios = sgIos && !standalone && !sgPushOk(), ok = sgPushOk() && Notification.permission !== 'denied';
  $('remSw').checked = remOn(); $('remSw').disabled = !ok;
  $('remNote').textContent = ios ? 'באייפון: מוסיפים קודם את האפליקציה למסך הבית' : !sgPushOk() ? 'הדפדפן הזה לא תומך בהתראות'
    : !ok ? 'ההתראות חסומות - מאשרים אותן בהגדרות הדפדפן' : 'פעם ביום, ב-19:00, ורק אם עוד לא שיחקתם';
}
$('remSw').onchange = () => remSet($('remSw').checked);
document.querySelectorAll('[data-go="settings"]').forEach((b) => b.addEventListener('click', remUi));
$('remYes').onclick = () => { $('remOv').hidden = true; remSet(true); };
$('remNo').onclick = () => { $('remOv').hidden = true; };

let remSeen = tdPlayed(todayNo());
function remTick() {   // did a daily game end since the last look?
  const now = tdPlayed(todayNo());
  if (now && !remSeen) setTimeout(() => remOffer(30), 1600);
  remSeen = now;
  if (remOn() && !remBusy && navigator.onLine !== false && remLast() !== (S.remD || 0)) { remBusy = true; remTell().catch(() => {}).finally(() => { remBusy = false; }); }
}
function remOffer(left) {
  if (S.remAsk || remOn() || !sgPushOk() || Notification.permission === 'denied') return;
  const scr = document.querySelector('section.screen:not([hidden])');
  if (['ngOv', 'instOv', 'adOv', 'invBar'].some((x) => $(x) && !$(x).hidden) || !$('chatP').hidden || (scr && PLAY_SCREENS.has(scr.id))) {
    if (left !== 0) setTimeout(() => remOffer((left || 30) - 1), 3000);   // something is open or a game is on: a little later
    return;
  }
  const st = tdStreak(); S.remAsk = todayNo(); save();
  $('remT').textContent = st > 1 ? 'רצף של ' + st + ' ימים!' : 'להזכיר לך מחר?';
  $('remOv').hidden = false;
}
setInterval(remTick, 4000); setTimeout(remTick, 2500);
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.go === 'today') tdOpen(); });
function tdOpen() { if (S.name) go('hub'); else $('bGames').click(); }
