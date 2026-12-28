// ---------- ש.ג: the gates of the base (Tom, 6 Dec 2026) ----------
// The app's home page (#base) has two panels: ש.ג and משחקים (the games hub). ש.ג = the gates בן גוריון and קריניצי + the
// day's reports. On a gate page anyone can press מצ (the gate becomes מלוכלך; back to נקי after 15 minutes with no מצ
// report), סגור, פתוח, נקי - the rules: sgStatus (Tom 6 Dec night). Reports are anonymous: /t/shsg {ty:'r', g, k}
// (k: 'm' = מצ, 'c' = סגור, 'o' = פתוח). Statuses: נקי / מלוכלך / סגור / פתוח (פתוח added by Tom later on 6 Dec). A report that changes a status is
// pushed to every phone that turned notifications on: the app calls the Cloudflare Worker (shalishoot-push, its own
// folder D:/Tom'sStuff/OrGames/shalishoot-push), which reads /t/shsg itself and sends the pushes. The status rules below
// are the same code as the worker's sgStatus - change both together.
const SG_GATES = { bg: 'בן גוריון', kr: 'קריניצי' };
const SG_PUSH = 'https://shalishoot-push.shalishoot-push.workers.dev';
const SG_VAPID = 'BO0VTrdxMUmAvWn6drQVmks7BqaVsNSyjS41WkARkBjOF_PVqhjxyEgawWOTdWeeB2KWCOjqwAxPQcUjxIxqCps';
const SG_DIRTY_MS = 15 * 60000;
const SG = { reps: [], keys: new Set(), last: '', from: 0, gate: 'bg', filt: '', loading: null, timer: 0 };
const SG_SCREENS = new Set(['base', 'sg', 'sgGate', 'sgRep']);

const SG_IL = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
function sgParts(ms) { const o = {}; for (const p of SG_IL.formatToParts(new Date(ms))) o[p.type] = +p.value; return o; }
function sgIlAt(y, mo, d, h) {   // the moment it is h:00 in Israel on that date
  const guess = Date.UTC(y, mo - 1, d, h) - 2 * 3600000, p = sgParts(guess);
  const off = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - guess;
  return Date.UTC(y, mo - 1, d, h) - off;
}
function sgLastSix(ms) { const p = sgParts(ms); let six = sgIlAt(p.year, p.month, p.day, 6); if (six > ms) { const q = sgParts(ms - 86400000); six = sgIlAt(q.year, q.month, q.day, 6); } return six; }
const sgNextSix = (ms) => sgLastSix(ms + 86400000);
function sgMidnight(ms) { const p = sgParts(ms); return sgIlAt(p.year, p.month, p.day, 0); }
const sgNow = () => Date.now() + CLK.off;   // server time
const sgHM = (ms) => { const p = sgParts(ms); return String(p.hour).padStart(2, '0') + ':' + String(p.minute).padStart(2, '0'); };
function sgStatus(reps, g, now) {
  // Tom 6 Dec night - a state machine over the reports since the last 06:00 (everything goes back to נקי at 06:00):
  // נקי/פתוח: מצ -> מלוכלך, סגור -> סגור. מלוכלך: נקי report -> נקי, סגור -> סגור (stays מלוכלך otherwise).
  // סגור: only a פתוח report ends it -> פתוח for 15 minutes, then נקי. Buttons follow (sgButtons), other kinds are ignored.
  const six = sgLastSix(now);
  let s = 'n', since = 0;
  for (const r of reps) {
    if (r.g !== g || r.t < six || r.t > now + 60000) continue;   // a phone's clock may run a little behind the server's
    if (s === 'o' && r.t - since >= SG_DIRTY_MS) s = 'n';
    if (s === 'c') { if (r.k === 'o') { s = 'o'; since = r.t; } continue; }
    if (r.k === 'c') { s = 'c'; since = r.t; } else if (r.k === 'm') { if (s !== 'm') { s = 'm'; since = r.t; } } else if (r.k === 'n' && s !== 'n') { s = 'n'; since = r.t; }
  }
  if (s === 'o' && now - since >= SG_DIRTY_MS) s = 'n';
  if (s === 'c' || s === 'm') return { s, since, until: sgNextSix(since) };
  if (s === 'o') return { s, since, until: since + SG_DIRTY_MS };
  return { s: 'n' };
}
const sgIc = (f) => '<img class="sgic" src="ui/' + f + '.webp" alt="">';   // v1.85: the sheet-sg pictures (were emoji)
const SG_ST = { n: [sgIc('sg-l-n'), 'נקי'], m: [sgIc('sg-l-m'), 'מלוכלך'], c: [sgIc('sg-l-c'), 'סגור'], o: [sgIc('sg-l-o'), 'פתוח'] };
const SG_K = { m: sgIc('sg-mp') + 'מצ', c: sgIc('sg-closed') + 'סגור', o: sgIc('sg-open') + 'פתוח', n: sgIc('sg-l-n') + 'נקי' };   // what a report says (HTML)
function sgKeyAt(ms) { let o = ''; for (let i = 0; i < 8; i++) { o = PUSHC[ms % 64] + o; ms = Math.floor(ms / 64); } return o; }

// ---------- reading the reports: the day's first, then only new ones ----------
function sgLoad(full) {
  if (SG.loading) return SG.loading;
  SG.loading = (async () => {
    const now = sgNow(), from = Math.min(sgMidnight(now), sgLastSix(now), now - SG_DIRTY_MS);
    if (full || from !== SG.from || !SG.last) { SG.reps = []; SG.keys = new Set(); SG.last = ''; SG.from = from; }
    try {
      const start = SG.last || sgKeyAt(from);
      const r = await fbCall('/t/shsg.json?orderBy=%22%24key%22&startAt=%22' + encodeURIComponent(start) + '%22&limitToFirst=1000');
      if (!r.ok) return false;
      const j = (await r.json()) || {};
      for (const k of Object.keys(j).sort()) {
        if (SG.keys.has(k)) continue;
        SG.keys.add(k);
        try { const o = JSON.parse(j[k].m); if (o && o.ty === 'r' && SG_GATES[o.g] && SG_K[o.k] && +j[k].t) SG.reps.push({ key: k, g: o.g, k: o.k, t: +j[k].t }); } catch (e) { /* skip */ }
        if (k > SG.last) SG.last = k;
      }
      SG.reps = SG.reps.filter((x) => !x.local || !SG.reps.some((y) => !y.local && y.g === x.g && y.k === x.k && Math.abs(y.t - x.t) < 60000));
      SG.reps.sort((a, b) => a.t - b.t);
      return true;
    } catch (e) { return false; }
  })().finally(() => { SG.loading = null; });
  return SG.loading;
}
const sgOn = () => { const s = document.querySelector('section.screen:not([hidden])'); return s && SG_SCREENS.has(s.id) ? s.id : ''; };
async function sgTick() { const id = sgOn(); if (!id || document.visibilityState !== 'visible') return; await sgLoad(); sgRender(sgOn()); }
function sgRender(id) {
  id = id || sgOn();
  if (!id) return;
  if (!SG.timer) { SG.timer = setInterval(sgTick, 15000); document.addEventListener('visibilitychange', sgTick); }
  if (id === 'base') sgRenderBase();
  if (id === 'sg') sgRenderSg();
  if (id === 'sgGate') sgRenderGate();
  if (id === 'sgRep') sgRenderRep();
}
function sgStLine(g) {
  const o = sgStatus(SG.reps, g, sgNow()), [ic, w] = SG_ST[o.s];
  return { o, ic, w, sub: o.s === 'm' ? 'מאז ' + sgHM(o.since) + ' · עד שמדווחים נקי (לכל היותר עד 06:00)' : o.s === 'o' ? 'מאז ' + sgHM(o.since) + ' · חוזר לנקי ב-' + sgHM(o.until) : o.s === 'c' ? 'מאז ' + sgHM(o.since) + ' · עד שמדווחים פתוח (לכל היותר עד 06:00)' : '' };
}
function sgRenderBase() {
  $('bSgSub').innerHTML = Object.keys(SG_GATES).map((g) => { const L = sgStLine(g); return '<span class="sgmini sg-' + L.o.s + '">' + esc(SG_GATES[g]) + ': ' + L.ic + ' ' + L.w + '</span>'; }).join('');
}
function sgRenderSg() {
  for (const g of Object.keys(SG_GATES)) { const L = sgStLine(g), el = $('sgSt-' + g); el.className = 'sgst sg-' + L.o.s; el.innerHTML = L.ic + ' <b>' + L.w + '</b>' + (L.sub ? '<small>' + esc(L.sub) + '</small>' : ''); }
  const d0 = sgMidnight(sgNow()), n = SG.reps.filter((r) => r.t >= d0).length;
  $('sgRepSub').textContent = n ? 'היום: ' + n + (n === 1 ? ' דיווח' : ' דיווחים') : 'היום: אין דיווחים';
  sgPushUi();
}
function sgRenderGate() {
  const g = SG.gate, L = sgStLine(g);
  $('sgGName').innerHTML = '<img src="ui/sg-gate-' + g + '.webp" alt="">' + esc(SG_GATES[g]);
  // the buttons follow the status (Tom): סגור -> only פתוח; מלוכלך -> נקי + סגור; נקי / פתוח -> מצ + סגור
  const show = { c: ['sgO'], m: ['sgN', 'sgC'], n: ['sgM', 'sgC'], o: ['sgM', 'sgC'] }[L.o.s];
  for (const id of ['sgM', 'sgC', 'sgO', 'sgN']) $(id).hidden = !show.includes(id);
  const box = $('sgGSt'); box.className = 'sgbig sg-' + L.o.s; box.innerHTML = '<div class="w">' + L.ic + ' ' + L.w + '</div>' + (L.sub ? '<small>' + esc(L.sub) + '</small>' : '<small>אין דיווחים פעילים</small>');
}
function sgRenderRep() {
  const now = sgNow(), d0 = sgMidnight(now), p = sgParts(now);
  $('sgRDate').textContent = p.day + '/' + p.month;
  document.querySelectorAll('[data-sgf]').forEach((b) => b.classList.toggle('on', b.dataset.sgf === SG.filt));
  const rows = SG.reps.filter((r) => r.t >= d0 && (!SG.filt || r.g === SG.filt)).sort((a, b) => b.t - a.t);
  $('sgRList').innerHTML = rows.length ? rows.map((r) => '<div class="lbrow sgrow"><span class="v">' + sgHM(r.t) + '</span><span class="t">' + esc(SG_GATES[r.g]) + '</span><span class="sgkind sgk-' + r.k + '">' + SG_K[r.k] + '</span></div>').join('')
    : '<div class="lbrow"><span class="t" style="text-align:center">' + (SG.filt ? 'אין דיווחים היום על ' + esc(SG_GATES[SG.filt]) : 'אין דיווחים היום') + '</span></div>';
}

// ---------- pressing מצ / סגור ----------
let sgBusy = false;
async function sgReport(k) {
  if (sgBusy) return;
  sgBusy = true; $('sgM').disabled = $('sgC').disabled = $('sgO').disabled = $('sgN').disabled = true;
  const g = SG.gate;
  try {
    const key = await post('shsg', { ty: 'r', g, k });
    if (!key) { toast('אין חיבור - הדיווח לא נשלח, נסו שוב'); return; }
    // shown at once as this gate's newest report (the phone's clock may run behind the server's); the real one replaces it
    if (typeof key === 'string' && !SG.keys.has(key)) SG.reps.push({ key, g, k, t: Math.max(sgNow(), ...SG.reps.filter((r) => r.g === g).map((r) => r.t + 1)), local: true });
    sgRenderGate();
    toast(k === 'm' ? '✔ דווח: מצ ב' + SG_GATES[g] : '✔ דווח: ' + SG_GATES[g] + (k === 'o' ? ' פתוח' : k === 'n' ? ' נקי' : ' סגור'));
    fetch(SG_PUSH + '/sync', { method: 'POST' }).catch(() => {});   // the worker pushes it; no need to wait for it
    await sgLoad(); sgRender(sgOn());
  } finally { sgBusy = false; $('sgM').disabled = $('sgC').disabled = $('sgO').disabled = $('sgN').disabled = false; }
}

// ---------- notifications ----------
const sgIos = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const sgPushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const sgB64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
function sgPushUi() {
  const b = $('sgPushBtn'), n = $('sgPushNote');
  const st = !sgPushOk() ? (sgIos && !standalone ? 'ios' : 'no') : Notification.permission === 'denied' ? 'denied' : Notification.permission === 'granted' && S.sgPush ? 'on' : 'off';
  b.hidden = st !== 'off'; $('sgPushOff').hidden = st !== 'on';
  n.textContent = st === 'ios' ? '📲 התראות באייפון: מוסיפים את האפליקציה למסך הבית (שיתוף ← הוספה למסך הבית) ופותחים אותה משם'
    : st === 'no' ? 'הדפדפן הזה לא תומך בהתראות' : st === 'denied' ? 'ההתראות חסומות - מאשרים אותן בהגדרות הדפדפן לאתר הזה' : st === 'on' ? 'ההתראות פועלות בטלפון הזה' : 'קבלו התראה בכל פעם שמצב של שער משתנה';
  if (st === 'on' || st === 'denied') n.insertAdjacentHTML('afterbegin', sgIc(st === 'on' ? 'sg-bell' : 'sg-bell-off'));
}
async function sgSubscribe(test) {
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: sgB64(SG_VAPID) });
  const r = await fetch(SG_PUSH + '/sub', { method: 'POST', body: JSON.stringify(Object.assign(sub.toJSON(), { test: test ? 1 : 0 })) });
  if (!r.ok) throw new Error('sub ' + r.status);
  S.sgPush = sub.endpoint; save();
}
async function sgPushOn() {
  if (!sgPushOk()) { sgPushUi(); return; }
  $('sgPushBtn').disabled = true;
  try {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { toast('לא אישרתם התראות'); return; }
    await sgSubscribe(true);
    toast('🔔 ההתראות הופעלו - שלחנו התראת בדיקה');
  } catch (e) { toast('ההפעלה נכשלה - נסו שוב'); } finally { $('sgPushBtn').disabled = false; sgPushUi(); }
}
async function sgPushOff() {
  try {
    const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
    if (sub) { fetch(SG_PUSH + '/unsub', { method: 'POST', body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(() => {}); if (!S.rem) await sub.unsubscribe(); }   // the daily reminder uses the same address
  } catch (e) { /* off anyway */ }
  S.sgPush = ''; save(); toast('🔕 ההתראות כובו'); sgPushUi();
}
// a phone that has notifications on: if the browser renewed its push address, tell the worker (no test push)
(async () => {
  try {
    if (!sgPushOk() || Notification.permission !== 'granted' || !S.sgPush) return;
    const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
    if (!sub || sub.endpoint !== S.sgPush) await sgSubscribe(false);
  } catch (e) { /* next time */ }
})();
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.sg) { go('sg'); sgLoad().then(() => sgRender(sgOn())); } });

// ---------- wiring ----------
$('bSg').onclick = () => go('sg');
$('bGames').onclick = () => {   // Tom 6 Dec: the name popup comes with the first visit to the games, not on entering the app
  if (S.name) { go('hub'); return; }
  askName(() => { $('wBack').hidden = true; go('hub'); });
  $('wBack').hidden = false;
};
$('wBack').onclick = () => { $('wBack').hidden = true; go('base'); };
document.querySelectorAll('[data-gate]').forEach((el) => { el.onclick = () => { SG.gate = el.dataset.gate; go('sgGate'); }; });
$('sgRepBtn').onclick = () => go('sgRep');
document.querySelectorAll('[data-sgf]').forEach((b) => { b.onclick = () => { SG.filt = b.dataset.sgf; sgRenderRep(); }; });
$('sgM').onclick = () => sgReport('m');
$('sgC').onclick = () => sgReport('c');
$('sgO').onclick = () => sgReport('o');
$('sgN').onclick = () => sgReport('n');
$('sgPushBtn').onclick = sgPushOn;
$('sgPushOff').onclick = sgPushOff;
$('sgBack').onclick = () => { if (PRES.blocked) siteGate(startApp0); else go('base'); };   // came in from the "site full" page
$('fullSg').onclick = () => { clearTimeout(fullT); go('sg'); };
if (SG_SCREENS.has(sgOn())) sgLoad().then(() => sgRender(sgOn()));
function sgGo(id) { sgRender(id); sgLoad().then(() => sgRender(sgOn())); }
