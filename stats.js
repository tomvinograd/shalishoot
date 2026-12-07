// ---------- v120 (Tom): 📊 the admins' activity page - who plays, what, when, and what to learn from it ----------
// Reads only what the site already keeps (admins only, when the page is opened; 2 minutes cache):
//   /t/shact        hourly summaries the DB guard writes before it deletes the who-is-online beats (from 1 Dec 2026)
//   daily boards    shlb(h)-d<d>, shwl(h)-d<d>, shmt-d, sham-d, shmz-d, shmzp-d  (one first result per player)
//   duel results    shlb-vs, shlbh-vs, shwlvs, shmt-vs, sham-vs, shmz-vs, shmsw  (one line per player per duel)
//   arcade scores   sharc-<game>;  names shnames;  chat shchat / shchath;  ideas shidea;  unaccepted answers (not here)
document.querySelector('#admin').insertAdjacentHTML('afterend', `
<section id="stats" class="screen" hidden>
  <div class="top"><button class="small" data-go="admin">→ לניהול</button><button class="small" id="stRefresh">🔄 רענון</button></div>
  <h2>📊 מעקב פעילות</h2>
  <p class="note" id="stNote" style="text-align:right">טוענים...</p>
  <div id="stBody"></div>
</section>`);
document.querySelectorAll('#stats [data-go]').forEach((b) => { b.onclick = () => go(b.dataset.go); });
document.head.insertAdjacentHTML('beforeend', `<style>
#stBody .card { text-align: right; }
#stBody h3 { margin: 0 0 8px; color: var(--khaki); font-size: 17px; }
.stk { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 4px 0 8px; }
.stk div { background: rgba(0,0,0,.25); border-radius: 10px; padding: 6px 4px; text-align: center; }
.stk b { display: block; font-size: 22px; color: var(--gold); } .stk small { color: var(--dim); font-size: 12px; }
.stb { display: grid; grid-template-columns: 74px 1fr 46px; align-items: center; gap: 6px; font-size: 13px; margin: 3px 0; }
.stb i { display: block; height: 12px; border-radius: 6px; background: linear-gradient(270deg, #c9a227, #8fcf6a); min-width: 2px; }
.stb span:last-child { text-align: left; color: var(--khaki); font-weight: 700; }
.stt { width: 100%; border-collapse: collapse; font-size: 12px; }
.stt th, .stt td { padding: 4px 2px; text-align: center; border-bottom: 1px solid #3a4325; }
.stt th:first-child, .stt td:first-child { text-align: right; }
.stt th { color: var(--dim); font-weight: 400; }
.sth { display: grid; grid-template-columns: repeat(24, 1fr); gap: 1px; align-items: end; height: 70px; margin-top: 6px; direction: ltr; }
.sth i { background: #8fcf6a; border-radius: 2px 2px 0 0; min-height: 1px; }
.sthl { display: grid; grid-template-columns: repeat(4, 1fr); direction: ltr; font-size: 10px; color: var(--dim); }
.stl { font-size: 13px; color: var(--text); margin: 4px 0; } .stl small { color: var(--dim); }
</style>`);

const ST = { at: 0, data: null };
const stGame = { quiz: 'שלישות', wordle: 'וורדל', range: 'מטווח', until: 'עד מתי', matz: 'מצא את המצ', arcade: 'ארקייד', think: 'חשיבה',
  blocks: 'בלוקים', bricks: 'שוברים', hub: 'דף המשחקים', other: 'אחר' };
async function stRead(topic, lim) {   // [{ ...message, u, t }] oldest first
  try {
    const r = await fbCall('/t/' + topic + '.json?orderBy=%22%24key%22&limitToLast=' + (lim || 3000));
    if (!r.ok) return [];
    const j = (await r.json()) || {};
    return Object.keys(j).sort().map((k) => { let m = {}; try { m = JSON.parse(j[k].m) || {}; } catch (e) { /* skip */ } return Object.assign(m, { u: j[k].u, t: +j[k].t || 0 }); });
  } catch (e) { return []; }
}
const stDay = (t) => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' });   // YYYY-MM-DD in Israel
const stHour = (t) => +new Date(t).toLocaleString('en-GB', { timeZone: 'Asia/Jerusalem', hour: '2-digit', hour12: false });
const stDL = (iso) => { const [y, m, d] = iso.split('-'); return +d + '.' + +m; };
function stBars(rows, unit) {   // [[label, value]] -> bars
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return rows.map(([l, v]) => `<div class="stb"><span>${esc(l)}</span><i style="width:${Math.round((v / max) * 100)}%"></i><span>${v}${unit || ''}</span></div>`).join('');
}

async function stLoad() {
  const t0 = todayNo(), days = [];
  for (let k = 6; k >= 0; k--) days.push(t0 - k);   // trivia day numbers, oldest first
  const dateOf = (d) => stDay(LAUNCH + (d - 1) * 86400000 + 12 * 3600000);
  const daily = [   // [name, topic of day n (by calendar day = trivia day d), day offset]
    ['שלישות', (d) => ['shlb-d' + d, 'shlbh-d' + d]], ['וורדל', (d) => ['shwl-d' + d, 'shwlh-d' + d]],
    ['מטווח', (d) => ['shmt-d' + (d - 1)]], ['עד מתי', (d) => ['sham-d' + (d - 1)]],
    ['מצא את המצ', (d) => ['shmz-d' + (d - 2)]], ['מצי בתמונות', (d) => ['shmzp-d' + (d - 2)]]];
  const jobs = {};
  for (const [name, tp] of daily) for (const d of days) for (const t of tp(d)) jobs['d|' + name + '|' + d + '|' + t] = stRead(t, 3000);
  const VS = [['שלישות', ['shlb-vs', 'shlbh-vs']], ['וורדל', ['shwlvs']], ['מטווח', ['shmt-vs']], ['עד מתי', ['sham-vs']], ['מצא את המצ', ['shmz-vs']], ['ציר השירים', ['shmsw']]];
  for (const [, ts] of VS) for (const t of ts) jobs['v|' + t] = stRead(t, 3000);
  const ARC = (typeof AR_GAMES !== 'undefined' ? AR_GAMES : []).map((g) => [g.ico + ' ' + g.name, 'sharc-' + g.id]).concat([['🤝 קרב יריות ביחד', 'sharc-wavesco']]);
  for (const [, t] of ARC) jobs['a|' + t] = stRead(t, 3000);
  for (const t of ['shact', 'shnames', 'shchat', 'shchath', 'shidea']) jobs[t] = stRead(t, t === 'shact' ? 24 * 30 : 5000);
  const keys = Object.keys(jobs), vals = await Promise.all(keys.map((k) => jobs[k]));
  const R = {}; keys.forEach((k, i) => { R[k] = vals[i]; });
  await presRead().catch(() => {});
  return { R, days, dateOf, daily, VS, ARC, now: (PRES.people || []).slice() };
}

function stRender(D) {
  const { R, days, dateOf, daily, VS, ARC, now } = D, today = stDay(Date.now()), dates = days.map(dateOf);
  const week0 = dates[0], out = [];
  // --- now
  const byG = {}; for (const p of now) { const g = stGame[p.g] ? p.g : (p.w ? 'quiz' : 'other'); byG[g] = (byG[g] || 0) + 1; }
  out.push(`<div class="card"><h3>🟢 עכשיו באתר: ${now.length}</h3>${now.length ? stBars(Object.entries(byG).sort((a, b) => b[1] - a[1]).map(([g, n]) => [stGame[g] || g, n])) : '<p class="sub">אף אחד כרגע</p>'}</div>`);
  // --- hourly history (the guard's summaries)
  const act = R.shact.filter((a) => a.h > 0), dayU = {}, dayB = {}, hourU = Array(24).fill(0), hourN = Array(24).fill(0), gameB = {};
  for (const a of act) {
    const t = a.h * 3600000, d = stDay(t);
    if (d >= week0) {
      (dayU[d] = dayU[d] || new Set()); (a.us || []).forEach((u) => dayU[d].add(u));
      dayB[d] = (dayB[d] || 0) + Object.values(a.g || {}).reduce((s, x) => s + x, 0);
      const hr = stHour(t); hourU[hr] += a.n || 0; hourN[hr]++;
      for (const [g, b] of Object.entries(a.g || {})) gameB[g] = (gameB[g] || 0) + b;
    }
  }
  if (act.length) {
    const allU = new Set(), seenDays = {};
    for (const d of Object.keys(dayU)) for (const u of dayU[d]) { allU.add(u); seenDays[u] = (seenDays[u] || 0) + 1; }
    const back = Object.values(seenDays).filter((n) => n >= 2).length, hrs = Object.values(dayB).reduce((s, x) => s + x, 0) * 80 / 3600;
    const hAvg = hourU.map((u, i) => (hourN[i] ? u / hourN[i] : 0)), hMax = Math.max(1, ...hAvg);
    const peak = hAvg.indexOf(Math.max(...hAvg));
    out.push(`<div class="card"><h3>📈 פעילות - 7 הימים האחרונים</h3>
      <div class="stk"><div><b>${allU.size}</b><small>שחקנים שונים</small></div><div><b>${back}</b><small>חזרו ביומיים+</small></div><div><b>${hrs.toFixed(1)}</b><small>שעות משחק</small></div></div>
      ${stBars(dates.filter((d) => dayU[d]).map((d) => [(d === today ? 'היום ' : '') + stDL(d), dayU[d].size]), '')}
      <p class="sub">שחקנים לפי שעה ביום (ממוצע, שעון ישראל) - השיא בשעה ${peak}:00</p>
      <div class="sth">${hAvg.map((v) => `<i style="height:${Math.round((v / hMax) * 100)}%" title="${v.toFixed(1)}"></i>`).join('')}</div>
      <div class="sthl"><span>0</span><span>6</span><span>12</span><span>18</span></div>
      <p class="sub" style="margin-top:10px">איפה מבלים את הזמן (שעות)</p>
      ${stBars(Object.entries(gameB).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([g, b]) => [stGame[g] || g, +(b * 80 / 3600).toFixed(1)]))}</div>`);
  } else out.push('<div class="card"><h3>📈 פעילות לפי שעות</h3><p class="sub">ההיסטוריה נאספת מעכשיו - פעם בשעה (שומר המסד מסכם כל שעה לפני שהוא מוחק את סימני ה״מחובר״). חזרו מחר.</p></div>');
  // --- daily games
  const rowsD = daily.map(([name, tp]) => {
    const cells = days.map((d) => { const us = new Set(); let sum = 0, n = 0; for (const t of tp(d)) for (const m of R['d|' + name + '|' + d + '|' + t] || []) { if (us.has(m.u)) continue; us.add(m.u); if (Number.isFinite(+m.s)) { sum += +m.s; n++; } } return { n: us.size, avg: n ? Math.round(sum / n) : 0 }; });
    return { name, cells };
  });
  out.push(`<div class="card"><h3>🗓️ משחקים יומיים - כמה שיחקו</h3><table class="stt"><tr><th></th>${dates.map((d) => `<th>${d === today ? 'היום' : stDL(d)}</th>`).join('')}</tr>
    ${rowsD.map((r) => `<tr><td>${esc(r.name)}</td>${r.cells.map((c) => `<td>${c.n || '·'}</td>`).join('')}</tr>`).join('')}</table>
    <p class="sub">כל משחק יומי סופר את מי ששלח תוצאה (שחקן אחד פעם אחת). בשלישות ובוורדל - גם מוד חרדים.</p></div>`);
  // --- players
  const first = {}; for (const m of R.shnames) if (m.u && !(m.u in first)) first[m.u] = m.t;
  const newBy = {}; for (const t of Object.values(first)) { const d = stDay(t); if (d >= week0) newBy[d] = (newBy[d] || 0) + 1; }
  out.push(`<div class="card"><h3>👥 שחקנים עם שם</h3><div class="stk"><div><b>${Object.keys(first).length}</b><small>בסך הכול</small></div><div><b>${newBy[today] || 0}</b><small>חדשים היום</small></div><div><b>${Object.values(newBy).reduce((s, x) => s + x, 0)}</b><small>חדשים השבוע</small></div></div>
    ${stBars(dates.map((d) => [(d === today ? 'היום ' : '') + stDL(d), newBy[d] || 0]))}</div>`);
  // --- duels
  const vsRows = VS.map(([name, ts]) => { let week = 0, td = 0; for (const t of ts) for (const m of R['v|' + t] || []) { const d = stDay(m.t); if (d >= week0) week++; if (d === today) td++; } return [name, week, td]; });
  out.push(`<div class="card"><h3>⚔️ דו-קרבות (תוצאות של שחקנים)</h3><table class="stt"><tr><th></th><th>השבוע</th><th>היום</th></tr>${vsRows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table>
    <p class="sub">כל דו-קרב נספר פעם אחת לכל שחקן שסיים אותו.</p></div>`);
  // --- arcade
  const arRows = ARC.map(([name, t]) => { const L = R['a|' + t] || []; return [name, L.filter((m) => stDay(m.t) >= week0).length, L.filter((m) => stDay(m.t) === today).length, new Set(L.map((m) => m.u)).size]; }).sort((a, b) => b[1] - a[1]);
  out.push(`<div class="card"><h3>🕹️ ארקייד - משחקים שהסתיימו בניקוד</h3><table class="stt"><tr><th></th><th>השבוע</th><th>היום</th><th>שחקנים</th></tr>${arRows.map((r) => `<tr><td>${esc(r[0])}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</table></div>`);
  // --- chat and ideas
  const chat = R.shchat.concat(R.shchath).filter((m) => m.ty === 'msg'), chBy = {};
  for (const m of chat) { const d = stDay(m.t); if (d >= week0) chBy[d] = (chBy[d] || 0) + 1; }
  const ideas = R.shidea.filter((m) => typeof m.x === 'string'), kinds = { game: '🎮 משחקים', fix: '🔧 שיפורים', bug: '🐞 באגים' }, kc = {};
  for (const m of ideas) if (stDay(m.t) >= week0) kc[m.k] = (kc[m.k] || 0) + 1;
  out.push(`<div class="card"><h3>💬 צ׳אט ורעיונות</h3><p class="sub">הודעות בצ׳אט הכללי לפי יום</p>${stBars(dates.map((d) => [(d === today ? 'היום ' : '') + stDL(d), chBy[d] || 0]))}
    <p class="sub" style="margin-top:8px">רעיונות ודיווחים השבוע: ${Object.keys(kinds).map((k) => kinds[k] + ' ' + (kc[k] || 0)).join(' · ')}</p>
    ${ideas.slice(-5).reverse().map((m) => `<div class="stl">${kinds[m.k] ? kinds[m.k].split(' ')[0] : '💡'} ${esc(String(m.x).slice(0, 120))}<small> - ${esc(nm16(m.n) || 'שחקן')}, ${stDL(stDay(m.t))}</small></div>`).join('')}</div>`);
  $('stBody').innerHTML = out.join('');
  $('stNote').textContent = 'עודכן ב-' + new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' }) + ' · רק מנהלים רואים את הדף';
}

async function renderStats(force) {
  if (!isAdmin()) return go('hub');
  if (!force && ST.data && Date.now() - ST.at < 120000) return stRender(ST.data);
  $('stNote').textContent = 'טוענים...';
  try { ST.data = await stLoad(); ST.at = Date.now(); stRender(ST.data); }
  catch (e) { $('stNote').textContent = 'לא הצלחנו לטעון - בדקו את האינטרנט'; }
}
$('stRefresh').onclick = () => renderStats(true);
