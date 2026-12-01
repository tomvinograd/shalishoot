// ---------- 🖼️ מצא את מצי: the picture mode of מצא את המצ ----------
// Tom 1 Dec 2026: find "מצי" - a military police soldier (מ"צ): blue beret, round glasses, white belt - in a crowded
// picture, like "Where's Waldo". Gemini drew the pieces (4 sheets: tools/matzi_cut.py + tools/matzi_atlas.py ->
// matzi-atlas.webp, matzi-ground.webp, matzi-data.js); this file builds every scene itself from a number (seed), so
// the same seed = the same picture on every phone (only our own random numbers decide where things go - no Math.random,
// no trigonometry in decisions). Look-alikes: other soldiers with glasses and other berets, and Matzi himself with the
// beret recoloured. Daily: 3 pictures (easy, medium, hard), the same for everyone; practice: endless.
// Points: found = 50 + every second left; a wrong tap = -5 seconds; not found = 0.
// Topics: boards /t/shmzp-d<day> {s, n}, /t/shmzp-all {d, s, n}; per picture /t/shmzpq-d<day>-<i> {f, t, s}.

const MZP_LW = 1080, MZP_LH = 1440, MZP_R = 1.5;   // the scene's size (logical px) and the canvas sharpness
const MZP_LV = {
  e: { n: 34, props: 8, decoys: 2, ph: 100, sec: 60, cover: 0.1 },
  m: { n: 70, props: 12, decoys: 4, ph: 84, sec: 75, cover: 0.3 },
  h: { n: 125, props: 15, decoys: 7, ph: 70, sec: 90, cover: 0.45 },
};
const MZP_PLACES = {
  beach: { name: 'בחוף הים', people: { beach: 6, kids: 3, city: 1, soldier: 1 }, props: { umbrella: 6, palm: 2, tower: 1, ball: 2, bags: 1, dog: 1, puppy: 1, cone: 0.3 } },
  park: { name: 'בפארק', people: { kids: 4, city: 3, soldier: 1, party: 1 }, props: { tree: 4, bush: 4, bench: 3, picnic: 2, fountain: 1, pot: 1, ducks: 1, dog: 2, puppy: 1, cat: 1, balloons: 1, bike: 1, lamp: 2, trash: 1 } },
  market: { name: 'בשוק', people: { city: 5, soldier: 2, kids: 1 }, props: { stall: 6, kiosk: 1, crates: 4, cart: 2, trash: 1, pigeons: 2, cat: 2, pot: 1, cone: 1, bike: 1 } },
  station: { name: 'בתחנה המרכזית', people: { soldier: 6, city: 3, kids: 1 }, props: { bus: 3, bench: 3, kiosk: 1, trash: 2, suitcase: 2, bags: 3, cone: 2, lamp: 2, pigeons: 1 } },
  festival: { name: 'בפסטיבל', people: { party: 5, purim: 1, kids: 2, city: 2, soldier: 1 }, props: { balloons: 3, cart: 2, kiosk: 1, lamp: 3, pot: 2, trash: 1 } },
  purim: { name: 'בעדלאידע', people: { purim: 6, kids: 2, party: 2, city: 1 }, props: { balloons: 3, lamp: 2, tree: 2, cart: 1 } },
  camp: { name: 'במחנה', people: { soldier: 6, city: 1 }, props: { tent: 5, jeep: 2, crates: 3, bags: 3, tree: 2, bush: 2, trash: 1 } },
};
const MZP_PLACE_IDS = Object.keys(MZP_PLACES);
const MZP_OCC = ['crates', 'kiosk', 'stall', 'cart', 'car', 'jeep', 'bush', 'trash', 'fountain', 'tent'];   // can hide a peeking Matzi
const MZP_TRAP = [[0, 0.78, 0.45], [125, 0.6, 0.38], [28, 0.75, 0.42], [0, 0, 0.16], [20, 0.5, 0.3], [280, 0.55, 0.42]];   // beret colours of the look-alikes: red, green, orange, black, brown, purple (hard only) [hue, sat, light]

function mzpRng(seed) {   // mulberry32: the same numbers on every phone
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function mzpSeed(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const mzpPick = (rnd, w) => { const ks = Object.keys(w).filter((k) => w[k] > 0); let t = ks.reduce((s, k) => s + w[k], 0) * rnd(); for (const k of ks) { t -= w[k]; if (t < 0) return k; } return ks[ks.length - 1]; };
const mzpSc = (y) => 0.8 + 0.4 * y / MZP_LH;   // further back = smaller

// ---------- one scene: where everything goes ----------
// { place, lv, seaY, path, items: [{ s: piece, x, y (feet), w, h, flip, k: 'p'|'x'|'m'|'d', t: trap colour }], m: Matzi's item }
function mzpBuild(seed, lv) {
  const D = window.MZPD, L = MZP_LV[lv], rnd = mzpRng(seed), placeId = MZP_PLACE_IDS[Math.floor(rnd() * MZP_PLACE_IDS.length)], P = MZP_PLACES[placeId];
  const sc = { place: placeId, lv, items: [], ground: {} };
  // the ground's shapes (drawn later from these numbers)
  if (placeId === 'beach') { sc.seaY = 240 + rnd() * 80; sc.waves = Array.from({ length: 14 }, () => rnd() * 36 - 18); }
  if (placeId === 'park') sc.path = [rnd() * MZP_LW, rnd() * MZP_LW, rnd() * MZP_LW, rnd() * MZP_LW];
  if (placeId === 'camp') sc.patches = Array.from({ length: 4 }, () => [rnd() * MZP_LW, 200 + rnd() * (MZP_LH - 300), 120 + rnd() * 140]);
  const top = placeId === 'beach' ? sc.seaY + 40 : placeId === 'festival' ? 70 : 40;
  const fits = (it, loose) => {   // feet areas must not overlap (a crowd may overlap a little)
    if (it.x - it.w / 2 < 4 || it.x + it.w / 2 > MZP_LW - 4 || it.y > MZP_LH - 6 || it.y < top) return false;
    const rx = it.w * 0.38, ry = Math.max(6, it.h * 0.11);
    for (const o of sc.items) {
      const nx = (it.x - o.x) / (rx + o.w * 0.38), ny = (it.y - o.y) / (ry + Math.max(6, o.h * 0.11));
      if (nx * nx + ny * ny < loose * loose) return false;
    }
    return true;
  };
  const make = (s, k, y, hMul) => { const r = D.r[s], h = L.ph * hMul * mzpSc(y); return { s, k, y, h, w: h * r[2] / r[3], x: 0, flip: rnd() < 0.5 }; };
  const place = (s, k, hMul, loose, tries, xPick) => {
    for (let t = 0; t < (tries || 40); t++) {
      const y = top + rnd() * (MZP_LH - 6 - top), it = make(s, k, y, hMul);
      it.x = xPick ? xPick(it) : it.w / 2 + 4 + rnd() * (MZP_LW - it.w - 8);
      if (fits(it, loose)) { sc.items.push(it); return it; }
    }
    return null;
  };
  // props
  for (let n = 0; n < L.props; n++) {
    const name = mzpPick(rnd, P.props), [s, hp] = D.props[name];
    const side = placeId === 'market' && ['stall', 'kiosk', 'crates'].includes(name) && rnd() < 0.7;
    const it = place(s, 'x', hp, 1, 40, side ? (it) => (rnd() < 0.5 ? it.w / 2 + 4 + rnd() * 90 : MZP_LW - it.w / 2 - 4 - rnd() * 90) : null);
    if (it) it.name = name;
  }
  // Matzi: hard - sometimes peeking from behind something; easy - never near the edges
  let m = null;
  const occ = sc.items.filter((o) => MZP_OCC.includes(o.name) && o.y - o.h > top + 40);
  if (lv === 'h' && occ.length && rnd() < 0.45) {
    const o = occ[Math.floor(rnd() * occ.length)];
    m = make(D.peek, 'm', o.y, D.hrel[D.peek]);
    m.y = o.y - o.h * 0.32 - 2; m.x = o.x + (rnd() - 0.5) * o.w * 0.4; m.flip = false; m.occ = o;
    sc.items.push(m);
  }
  if (!m) {
    const poses = D.matzi.filter((s) => s !== D.peek);
    for (let t = 0; t < 200 && !m; t++) {
      const s = poses[Math.floor(rnd() * poses.length)], y = (lv === 'e' ? 260 : top) + rnd() * (MZP_LH - 60 - (lv === 'e' ? 260 : top)), it = make(s, 'm', y, D.hrel[s]);
      const mg = lv === 'e' ? 90 : 10;
      it.x = it.w / 2 + mg + rnd() * (MZP_LW - it.w - 2 * mg);
      if (fits(it, 1)) { sc.items.push(it); m = it; }
    }
  }
  sc.m = m;
  // look-alikes: Matzi with another beret colour (purple only in hard)
  const traps = MZP_TRAP.filter((c, i) => i < 5 || lv === 'h');
  for (let n = 0; n < L.decoys; n++) {
    const poses = lv === 'h' ? D.matzi : D.matzi.filter((s) => s !== D.peek), s = poses[Math.floor(rnd() * poses.length)];
    const it = place(s, 'd', D.hrel[s], 1, 40);
    if (it) it.t = Math.floor(rnd() * traps.length) % traps.length, it.tc = traps[it.t];
  }
  // the crowd
  const loose = lv === 'h' ? 0.7 : lv === 'm' ? 0.85 : 1;
  for (let n = 0; n < L.n; n++) {
    const theme = mzpPick(rnd, P.people), L2 = D.people[theme], s = L2[Math.floor(rnd() * L2.length)];
    place(s, 'p', D.hrel[s], loose, 25);
  }
  // Matzi's head (the beret) is always visible, and not too much of him is hidden
  if (m) {
    const R = (o) => ({ x0: o.x - o.w / 2, x1: o.x + o.w / 2, y0: o.y - o.h, y1: o.y });
    const inter = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
    const M = R(m), head = { x0: M.x0 + m.w * 0.1, x1: M.x1 - m.w * 0.1, y0: M.y0, y1: M.y0 + m.h * (m.s === D.peek ? 0.55 : 0.4) };
    sc.items = sc.items.filter((o) => o === m || o === m.occ || o.y <= m.y || inter(R(o), head) === 0);
    const front = () => sc.items.filter((o) => o !== m && o !== m.occ && o.y > m.y && inter(R(o), M) > 0).sort((a, b) => inter(R(b), M) - inter(R(a), M));
    for (let f = front(), area = (M.x1 - M.x0) * (M.y1 - M.y0); f.length && f.reduce((s, o) => s + 0.6 * inter(R(o), M), 0) > L.cover * area; f = front()) sc.items.splice(sc.items.indexOf(f[0]), 1);
  }
  sc.items.forEach((o, i) => { o.i = i; });
  sc.items.sort((a, b) => a.y - b.y || a.i - b.i);
  return sc;
}

// ---------- drawing ----------
const MZPI = { atlas: null, ground: null, ready: null, pat: {}, rec: {} };
function mzpLoad() {   // the two pictures, once
  if (MZPI.ready) return MZPI.ready;
  const load = (src) => new Promise((ok, bad) => { const im = new Image(); im.onload = () => ok(im); im.onerror = bad; im.src = src; });
  MZPI.ready = Promise.all([load('matzi-atlas.webp'), load('matzi-ground.webp')]).then(([a, g]) => { MZPI.atlas = a; MZPI.ground = g; }).catch((e) => { MZPI.ready = null; throw e; });
  return MZPI.ready;
}
function mzpTile(k, size) {   // ground square k (0 grass, 1 sand, 2 sea, 3 asphalt, 4 stone, 5 wood), mirrored 2 x 2 = no seams
  const key = k + '/' + size;
  if (MZPI.pat[key]) return MZPI.pat[key];
  const c = document.createElement('canvas'); c.width = c.height = size * 2;
  const x = c.getContext('2d'), sx = (k % 3) * 384, sy = Math.floor(k / 3) * 384;
  for (const [fx, fy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {   // the flipped copies meet edge to edge
    const tx = fx < 0 ? size : 0, ty = fy < 0 ? size : 0;
    x.setTransform(fx, 0, 0, fy, fx < 0 ? tx + size : tx, fy < 0 ? ty + size : ty);
    x.drawImage(MZPI.ground, sx, sy, 384, 384, 0, 0, size, size);
  }
  return (MZPI.pat[key] = c);
}
function mzpTrapSprite(s, tc) {   // Matzi with the beret recoloured (the blue pixels only)
  const key = s + '/' + tc.join(',');
  if (MZPI.rec[key]) return MZPI.rec[key];
  const r = window.MZPD.r[s], c = document.createElement('canvas'); c.width = r[2]; c.height = r[3];
  const x = c.getContext('2d'); x.drawImage(MZPI.atlas, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
  const d = x.getImageData(0, 0, r[2], r[3]), p = d.data;
  const hsl2rgb = (h, s2, l) => { const k = (n) => (n + h / 30) % 12, a = s2 * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return [f(0) * 255, f(8) * 255, f(4) * 255]; };
  for (let i = 0; i < p.length; i += 4) {
    const R = p[i], G = p[i + 1], B = p[i + 2];
    if (p[i + 3] < 20 || !(B > 90 && B > R * 1.35 && B > G * 1.2)) continue;
    const l = Math.min(0.9, tc[2] * B / 200), [nr, ng, nb] = hsl2rgb(tc[0], tc[1], l);
    p[i] = nr; p[i + 1] = ng; p[i + 2] = nb;
  }
  x.putImageData(d, 0, 0);
  return (MZPI.rec[key] = c);
}
function mzpDraw(cv, sc) {
  cv.width = MZP_LW * MZP_R; cv.height = MZP_LH * MZP_R;
  const x = cv.getContext('2d'), W = MZP_LW, H = MZP_LH, fill = (k, size) => x.createPattern(mzpTile(k, size), 'repeat');
  x.setTransform(MZP_R, 0, 0, MZP_R, 0, 0);
  const g = { beach: 1, park: 0, market: 4, station: 3, festival: 4, purim: 4, camp: 0 }[sc.place];
  x.fillStyle = fill(g, 240); x.fillRect(0, 0, W, H);
  if (sc.place === 'beach') {   // the sea at the top, a wavy shore with foam
    x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0);
    const n = sc.waves.length, step = W / (n - 1);
    x.lineTo(W, sc.seaY + sc.waves[n - 1]);
    for (let i = n - 2; i >= 0; i--) { const px = i * step, py = sc.seaY + sc.waves[i]; x.quadraticCurveTo(px + step / 2, py + sc.waves[i + 1] * 0.5, px, py); }
    x.closePath(); x.fillStyle = fill(2, 260); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 9; x.stroke();
  }
  if (sc.place === 'park') {   // a stone path through the grass
    const [a, b, c, d] = sc.path;
    x.beginPath(); x.moveTo(a, -60); x.bezierCurveTo(b, H * 0.33, c, H * 0.66, d, H + 60);
    x.lineCap = 'round'; x.strokeStyle = 'rgba(40,50,20,.35)'; x.lineWidth = 150; x.stroke();
    x.strokeStyle = fill(4, 170); x.lineWidth = 136; x.stroke();
  }
  if (sc.place === 'market') { x.fillStyle = 'rgba(60,40,20,.13)'; x.fillRect(0, 0, 200, H); x.fillRect(W - 200, 0, 200, H); }
  if (sc.place === 'station') {   // stone platforms between the asphalt lanes
    for (const py of [0.24, 0.55, 0.86]) { x.fillStyle = fill(4, 170); x.fillRect(0, H * py - 60, W, 120); x.fillStyle = 'rgba(240,200,60,.9)'; x.fillRect(0, H * py + 56, W, 7); x.fillRect(0, H * py - 63, W, 7); }
  }
  if (sc.place === 'festival') {   // a wooden stage at the top
    x.fillStyle = fill(5, 200); x.fillRect(W * 0.12, 0, W * 0.76, 150);
    x.fillStyle = '#5a3418'; x.fillRect(W * 0.12, 150, W * 0.76, 26);
  }
  if (sc.place === 'purim') {   // a road down the middle, a dashed line
    x.fillStyle = fill(3, 220); x.fillRect(W * 0.24, 0, W * 0.52, H);
    x.fillStyle = 'rgba(255,255,255,.85)'; for (let y = 20; y < H; y += 110) x.fillRect(W / 2 - 6, y, 12, 55);
  }
  if (sc.place === 'camp') for (const [px, py, r] of sc.patches) { x.beginPath(); x.ellipse(px, py, r * 1.4, r * 0.8, 0, 0, Math.PI * 2); x.fillStyle = fill(1, 220); x.fill(); }
  // everything, back to front; a soft shadow under each one
  const D = window.MZPD;
  for (const o of sc.items) {
    x.fillStyle = 'rgba(0,0,0,.16)'; x.beginPath(); x.ellipse(o.x, o.y - 2, o.w * 0.34, Math.max(4, o.h * 0.06), 0, 0, Math.PI * 2); x.fill();
    const r = D.r[o.s], src = o.k === 'd' ? mzpTrapSprite(o.s, o.tc) : MZPI.atlas, sx = o.k === 'd' ? 0 : r[0], sy = o.k === 'd' ? 0 : r[1];
    x.save(); x.translate(o.x, o.y); if (o.flip) x.scale(-1, 1);
    x.drawImage(src, sx, sy, r[2], r[3], -o.w / 2, -o.h, o.w, o.h);
    x.restore();
  }
}
// where a tap lands: Matzi, a look-alike, or nothing
function mzpHit(sc, lx, ly) {
  const inR = (o, pad) => lx > o.x - o.w / 2 - pad && lx < o.x + o.w / 2 + pad && ly > o.y - o.h - pad && ly < o.y + pad;
  if (sc.m && inR(sc.m, 14)) return 'm';
  return sc.items.some((o) => o.k === 'd' && inR(o, 4)) ? 'd' : '';
}

// ---------- the game: 3 pictures a day + practice ----------
const MZP_LVS = ['e', 'm', 'h'], MZP_PEN = 5;   // seconds lost on a wrong tap
document.head.insertAdjacentHTML('beforeend', `<style>
#mzvPic:not([hidden]) { display: flex; flex-direction: column; height: 100vh; height: 100dvh; box-sizing: border-box; padding-bottom: calc(10px + env(safe-area-inset-bottom)); }
#mzvPic .top { flex: none; }
.mzpv { position: relative; flex: 1 1 auto; min-height: 0; overflow: hidden; border-radius: 14px; border: 2px solid var(--line); background: #222; touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
#mzpCv { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
.mzpzoom { position: absolute; left: 8px; bottom: 8px; display: flex; flex-direction: column; gap: 6px; z-index: 2; }
.mzpzoom button { width: 42px; height: 42px; margin: 0; padding: 0; font-size: 22px; border-radius: 50%; background: rgba(30,36,16,.85); }
.mzpmsg { position: absolute; left: 50%; top: 10px; transform: translateX(-50%); z-index: 3; background: rgba(20,24,10,.92); border: 2px solid var(--bad); border-radius: 12px; padding: 6px 12px; font-weight: 800; white-space: nowrap; font-size: 15px; pointer-events: none; }
.mzpmsg.g { border-color: var(--good); }
.mzpintro { position: absolute; inset: 0; z-index: 4; background: rgba(10,12,6,.9); display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 16px; gap: 6px; }
.mzpintro canvas { width: 96px; height: 120px; }
.mzpintro b { color: var(--gold); }
.mzpintro button { width: auto; padding: 12px 28px; }
.mzpme { display: inline-flex; align-items: center; gap: 4px; padding: 2px 10px 2px 4px; }
.mzpme canvas { width: 26px; height: 26px; }
.mzpload { position: absolute; inset: 0; display: grid; place-items: center; color: var(--dim); }
#mzpRes { flex: none; padding-top: 6px; }
#mzpRes button { margin: 4px 0; }
</style>`);
document.body.insertAdjacentHTML('beforeend', `
<section id="mzvPic" class="screen" hidden>
  <div class="top"><span class="pill" id="mzpNo"></span><span class="pill mztime" id="mzpTime">⏱ 60</span><span class="pill mzpme"><canvas id="mzpMe" width="52" height="52"></canvas>מצי</span><button class="small xexit" id="mzpExit" title="יציאה">✕</button></div>
  <div class="mztbar"><i id="mzpBar"></i></div>
  <div class="mzpv" id="mzpV"><canvas id="mzpCv"></canvas><div class="mzpload" id="mzpLoad">טוענים את התמונה...</div>
    <div class="mzpzoom"><button id="mzpIn" aria-label="הגדלה">＋</button><button id="mzpOut" aria-label="הקטנה">－</button></div>
    <div class="mzpmsg" id="mzpMsg" hidden></div>
    <div class="mzpintro" id="mzpIntro" hidden><canvas id="mzpBig" width="200" height="250"></canvas><div style="font-size:20px;font-weight:900">👮 זה מצי - המ״צ!</div>
      <div><b>כומתה כחולה</b> · משקפיים עגולים · חגורה לבנה</div><div>מצאו אותו בתמונה ולחצו עליו. מהר יותר = יותר נקודות.</div>
      <div style="color:var(--dim)">⚠️ יש חיילים דומים עם כומתה בצבע אחר - הם לא מצי!<br>🤏 שתי אצבעות = הגדלה, גוררים כדי לזוז. לחיצה לא נכונה = 5 שניות פחות.</div>
      <button class="big" id="mzpGoBtn">▶ יאללה!</button></div>
  </div>
  <div id="mzpRes" hidden>
    <div class="mzbig" id="mzpPts"></div>
    <p class="mzline" id="mzpLine"></p>
    <p class="note" id="mzpStats"></p>
    <button class="big" id="mzpNext"></button>
    <button id="mzpAlt" hidden></button>
  </div>
</section>`);
// the home card (inside מצא את המצ's home)
$('mzDailyCard').insertAdjacentHTML('afterend', '<div class="card daily" id="mzpCard"></div>');
function mzpSt() { const x = mzSt(); if (!x.pdays || typeof x.pdays !== 'object') x.pdays = {}; return x; }
const mzpEmo = (r) => (r.f ? '✅' : '❌');
function mzpCardRender() {
  const x = mzpSt(), d = mzDay(), done = x.pdays[d], cur = x.pcur;
  $('mzpCard').innerHTML = done
    ? `<div class="num">🖼️ מצא את מצי #${d} ✔</div><div class="score">${done.score} נק׳</div><div class="mzgrid">${done.res.map(mzpEmo).join('')}</div><div class="row3"><button id="mzpDShare">📤 שיתוף</button><button id="mzpFree">♾️ אימון תמונות</button></div>`
    : `<div class="num">🖼️ מצא את מצי #${d}</div><div class="sub">איפה המ״צ? 3 תמונות - קל, בינוני וקשה</div><button class="big" id="mzpDGo">${cur && cur.day === d && cur.i > 0 ? '▶ המשך' : '▶ לתמונות של היום'}</button><button id="mzpFree" style="margin-top:0">♾️ אימון תמונות</button>`;
  if (done) $('mzpDShare').onclick = () => mzpShare(done, d); else $('mzpDGo').onclick = () => mzpStart('day', d);
  $('mzpFree').onclick = () => mzpStart('pr');
}
function mzpMeDraw(cv, crop) {   // Matzi's picture: the head for the top bar, all of him for the first-time card
  const r = window.MZPD.r[window.MZPD.matzi[0]], x = cv.getContext('2d'), h = crop ? r[3] * 0.42 : r[3], s = Math.min(cv.width / r[2], cv.height / h);
  x.clearRect(0, 0, cv.width, cv.height);
  x.drawImage(MZPI.atlas, r[0], r[1], r[2], h, (cv.width - r[2] * s) / 2, (cv.height - h * s) / 2, r[2] * s, h * s);
}

// ---------- zoom and pan ----------
const MZV = { s: 1, x: 0, y: 0, bw: 300, vw: 300, vh: 400 };
function mzpFitView() {
  const v = $('mzpV'), cv = $('mzpCv');
  MZV.vw = v.clientWidth; MZV.vh = v.clientHeight; MZV.bw = MZV.vw;
  if (MZV.bw * MZP_LH / MZP_LW < MZV.vh) MZV.bw = MZV.vh * MZP_LW / MZP_LH;   // always cover the box
  cv.style.width = MZV.bw + 'px'; cv.style.height = MZV.bw * MZP_LH / MZP_LW + 'px';
  mzpApply();
}
function mzpApply() {
  const cw = MZV.bw * MZV.s, ch = cw * MZP_LH / MZP_LW;
  MZV.x = cw <= MZV.vw ? (MZV.vw - cw) / 2 : Math.min(0, Math.max(MZV.vw - cw, MZV.x));
  MZV.y = ch <= MZV.vh ? (MZV.vh - ch) / 2 : Math.min(0, Math.max(MZV.vh - ch, MZV.y));
  $('mzpCv').style.transform = `translate(${MZV.x}px, ${MZV.y}px) scale(${MZV.s})`;
}
function mzpZoomAt(ns, px, py) {
  ns = Math.max(1, Math.min(5, ns));
  MZV.x = px - (px - MZV.x) * ns / MZV.s; MZV.y = py - (py - MZV.y) * ns / MZV.s; MZV.s = ns;
  mzpApply();
}
function mzpLook(o, s) {   // zoom to a spot of the scene (logical px)
  MZV.s = Math.max(MZV.s, s); const k = MZV.bw * MZV.s / MZP_LW;
  MZV.x = MZV.vw / 2 - o.x * k; MZV.y = MZV.vh / 2 - (o.y - o.h / 2) * k; mzpApply();
}
(() => {
  const v = $('mzpV'), PT = new Map();
  let G = null;
  const rel = (e) => { const r = v.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  v.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button') || !$('mzpIntro').hidden) return;
    try { v.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
    PT.set(e.pointerId, rel(e));
    if (PT.size === 1) { const p = rel(e); G = { t: Date.now(), x0: p.x, y0: p.y, vx: MZV.x, vy: MZV.y, moved: 0 }; }
    if (PT.size === 2) { const [a, b] = [...PT.values()]; G = { pinch: { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, s: MZV.s, vx: MZV.x, vy: MZV.y }, moved: 99 }; }
  });
  v.addEventListener('pointermove', (e) => {
    if (!PT.has(e.pointerId) || !G) return;
    PT.set(e.pointerId, rel(e));
    if (G.pinch && PT.size >= 2) {
      const [a, b] = [...PT.values()], P = G.pinch, d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const ns = Math.max(1, Math.min(5, P.s * d / P.d));
      MZV.s = ns; MZV.x = mx - (P.mx - P.vx) * ns / P.s; MZV.y = my - (P.my - P.vy) * ns / P.s; mzpApply();
    } else if (!G.pinch) {
      const p = rel(e), dx = p.x - G.x0, dy = p.y - G.y0;
      G.moved = Math.max(G.moved, Math.hypot(dx, dy));
      MZV.x = G.vx + dx; MZV.y = G.vy + dy; mzpApply();
    }
  });
  const up = (e) => {
    if (!PT.has(e.pointerId)) return;
    PT.delete(e.pointerId);
    if (PT.size === 1 && G && G.pinch) { const p = [...PT.values()][0]; G = { t: 0, x0: p.x, y0: p.y, vx: MZV.x, vy: MZV.y, moved: 99 }; return; }
    if (PT.size === 0) {
      if (e.type === 'pointerup' && G && !G.pinch && G.moved < 10 && Date.now() - G.t < 700) mzpTap(e.clientX, e.clientY);
      G = null;
    }
  };
  v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
  v.addEventListener('wheel', (e) => { e.preventDefault(); const p = rel(e); mzpZoomAt(MZV.s * Math.exp(-e.deltaY * 0.002), p.x, p.y); }, { passive: false });
  $('mzpIn').onclick = () => mzpZoomAt(MZV.s * 1.6, MZV.vw / 2, MZV.vh / 2);
  $('mzpOut').onclick = () => mzpZoomAt(MZV.s / 1.6, MZV.vw / 2, MZV.vh / 2);
  addEventListener('resize', () => { if (!$('mzvPic').hidden) mzpFitView(); });
})();

// ---------- one picture on the screen ----------
// MZPA = { seed, lv, sc, o: {no, live, onLive, onEnd}, left (ms), w: wrong taps, done }
let MZPA = null;
function mzpStopClock() { if (MZPA && MZPA.t) { clearInterval(MZPA.t); MZPA.t = 0; } }
function mzpMsg(t, good) {
  const m = $('mzpMsg'); m.textContent = t; m.className = 'mzpmsg' + (good ? ' g' : ''); m.hidden = false;
  clearTimeout(mzpMsg.t); mzpMsg.t = setTimeout(() => { m.hidden = true; }, 1800);
}
async function mzpPlay(seed, lv, o) {
  mzpStopClock();
  const L = MZP_LV[lv], live = o.live || {};
  MZPA = { seed, lv, o, sc: null, left: live.left > 0 ? +live.left : L.sec * 1000, w: +live.w || 0, done: false, last: 0, saved: 0 };
  const a = MZPA;
  $('mzpNo').textContent = o.no; $('mzpRes').hidden = true; $('mzpIntro').hidden = true; $('mzpMsg').hidden = true;
  $('mzpLoad').hidden = false; $('mzpLoad').textContent = 'טוענים את התמונה...'; $('mzpCv').style.visibility = 'hidden';
  mzpClock(); show('mzvPic');
  try { await mzpLoad(); } catch (e) { $('mzpLoad').textContent = 'לא הצלחנו לטעון את התמונה - בדקו את האינטרנט'; return; }
  if (MZPA !== a) return;
  a.sc = mzpBuild(seed, lv);
  mzpDraw($('mzpCv'), a.sc);
  mzpMeDraw($('mzpMe'), true);
  MZV.s = 1; MZV.x = 0; MZV.y = 0; mzpFitView();
  $('mzpLoad').hidden = true; $('mzpCv').style.visibility = '';
  const start = () => { $('mzpIntro').hidden = true; a.last = performance.now(); a.t = setInterval(mzpTick, 200); };
  if (!mzpSt().ptut) { mzpMeDraw($('mzpBig'), false); $('mzpIntro').hidden = false; $('mzpGoBtn').onclick = () => { mzpSt().ptut = 1; save(); start(); }; }
  else start();
}
function mzpClock() {
  const a = MZPA, L = MZP_LV[a.lv], sec = Math.max(0, Math.ceil(a.left / 1000));
  $('mzpTime').textContent = '⏱ ' + sec; $('mzpTime').classList.toggle('low', sec <= 10);
  $('mzpBar').style.width = Math.max(0, 100 * a.left / (L.sec * 1000)) + '%';
}
function mzpLive() { const a = MZPA; if (a && !a.done && a.o.onLive) a.o.onLive({ left: Math.round(a.left), w: a.w }); }
function mzpTick() {
  const a = MZPA;
  if (!a || a.done) return;
  if ($('mzvPic').hidden) { mzpStopClock(); return; }   // left another way: the saved state continues later
  const now = performance.now();
  if (document.visibilityState === 'visible') a.left -= now - a.last;
  a.last = now; mzpClock();
  if (now - a.saved > 1000) { a.saved = now; mzpLive(); }
  if (a.left <= 0) mzpFinish(false);
}
function mzpMark(lx, ly, ring) {   // a red ✗ where a wrong tap landed; a ring around Matzi (1 gold = found, 2 red = missed)
  const x = $('mzpCv').getContext('2d'); x.setTransform(MZP_R, 0, 0, MZP_R, 0, 0);
  if (ring) { const m = MZPA.sc.m; x.strokeStyle = ring === 2 ? '#e74c3c' : '#ffd84a'; x.lineWidth = 7; x.beginPath(); x.ellipse(m.x, m.y - m.h / 2, m.w * 0.85 + 14, m.h * 0.7 + 14, 0, 0, Math.PI * 2); x.stroke(); return; }
  x.strokeStyle = '#e74c3c'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(lx - 12, ly - 12); x.lineTo(lx + 12, ly + 12); x.moveTo(lx + 12, ly - 12); x.lineTo(lx - 12, ly + 12); x.stroke();
}
function mzpTap(cx, cy) {
  const a = MZPA;
  if (!a || a.done || !a.sc || !a.t || !$('mzpIntro').hidden) return;
  const r = $('mzpCv').getBoundingClientRect(), lx = (cx - r.left) / r.width * MZP_LW, ly = (cy - r.top) / r.height * MZP_LH;
  const h = mzpHit(a.sc, lx, ly);
  if (h === 'm') { mzpFinish(true); return; }
  a.w++; a.left -= MZP_PEN * 1000;
  mzpMark(lx, ly, 0); mzpClock(); mzpLive();
  try { if (navigator.vibrate) navigator.vibrate([40, 30, 40]); } catch (e) { /* none */ }
  mzpMsg(h === 'd' ? '❌ זה לא מצי - הכומתה לא כחולה! (−5 שנ׳)' : '❌ לא כאן (−5 שנ׳)');
  if (a.left <= 0) mzpFinish(false);
}
function mzpFinish(found) {
  const a = MZPA;
  if (!a || a.done) return;
  a.done = true; mzpStopClock();
  const L = MZP_LV[a.lv], left = Math.max(0, a.left), t = Math.round((L.sec * 1000 - left) / 1000), p = found ? 50 + Math.ceil(left / 1000) : 0;
  if (a.sc && a.sc.m) { mzpMark(0, 0, found ? 1 : 2); mzpLook(a.sc.m, 2.2); }
  if (found) { mzpMsg('🎉 מצאתם את מצי!', true); try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) { /* none */ } }
  else mzpMsg(a.quit ? 'הנה הוא היה 👆' : '⏱ נגמר הזמן - הנה מצי');
  a.o.onEnd({ lv: a.lv, f: found ? 1 : 0, t: found ? t : null, w: a.w, p }, a);
}
function mzpPanel(r, o) {
  if ($('mzvPic').hidden || !MZPA || MZPA !== o.a || MZPA.quit) return;   // not over another picture that started since
  $('mzpPts').className = 'mzbig ' + (r.f ? 'g' : 'z');
  $('mzpPts').textContent = r.f ? '✅ +' + r.p + ' נק׳' : 'לא נמצא · 0';
  $('mzpLine').textContent = (r.f ? `מצאתם תוך ${r.t} שניות` : 'מצי ניצח הפעם 😅') + (r.w ? ` · ${r.w === 1 ? 'טעות אחת' : r.w + ' טעויות'}` : '') + (o.total != null ? ` · סה״כ ${o.total}` : '');
  $('mzpStats').textContent = o.stat ? 'בודקים איך הלך לשאר השחקנים...' : '';
  $('mzpNext').textContent = o.next; $('mzpNext').onclick = o.onNext;
  $('mzpAlt').hidden = !o.alt; if (o.alt) { $('mzpAlt').textContent = o.alt; $('mzpAlt').onclick = o.onAlt; }
  $('mzpRes').hidden = false;
  mzpFitView(); if (MZPA.sc && MZPA.sc.m) mzpLook(MZPA.sc.m, 2.2);
  if (o.stat) mzpStatsOf(o.stat, r).then((t) => { if (!$('mzpRes').hidden) $('mzpStats').textContent = t; });
}
async function mzpStatsOf(topic, r) {
  const msgs = await lbRead(topic), seen = new Set(), L = [];
  for (const o of msgs || []) { if (o.u === S.fb.u || seen.has(o.u)) continue; seen.add(o.u); L.push({ f: +o.f ? 1 : 0, t: +o.t || 0, s: +o.s || 0 }); }
  if (!L.length) return 'אתם הראשונים לשחק בתמונה הזאת 🥇';
  const fd = L.filter((x) => x.f), avg = fd.length ? Math.round(fd.reduce((s, x) => s + x.t, 0) / fd.length) : 0;
  return `מתוך ${L.length === 1 ? 'שחקן אחד' : L.length + ' שחקנים'}: ${Math.round(100 * fd.length / L.length)}% מצאו` + (fd.length ? ` · בממוצע תוך ${avg} שנ׳` : '') + ` · עקפתם ${Math.round(100 * L.filter((x) => x.s < r.p).length / L.length)}%`;
}
// ✕: practice - leave at once; the daily in the middle of a picture - it counts as not found, continue later
function mzpExit() {
  const a = MZPA, g = MZPG;
  if (a && !a.done && a.sc && g && g.kind === 'day') {
    if (!confirm('לצאת? התמונה הזאת תיחשב כלא נמצאה (0 נקודות). אפשר להמשיך אחר כך מהתמונה הבאה.')) return;
    a.quit = true; mzpFinish(false);
    if (g.i >= 3) return mzpEnd();
    return go('mzv');
  }
  if (a && !a.done) { a.quit = true; a.done = true; mzpStopClock(); }
  go('mzv');
}
$('mzpExit').onclick = mzpExit;

// ---------- daily / practice ----------
let MZPG = null;   // { kind: day|pr, day, i, res: [{lv, f, t, w, p}], live: {i, left, w} }
const mzpDaySeed = (d, i) => mzpSeed('mzp|' + d + '|' + i);
function mzpStart(kind, day) {
  const x = mzpSt();
  if (kind === 'pr') { MZPG = { kind: 'pr', i: x.pprN || 0 }; return mzpPractice(); }
  if (x.pdays[day]) return go('mzv');
  MZPG = x.pcur && x.pcur.day === day && x.pcur.i < 3 ? x.pcur : (x.pcur = { kind: 'day', day, i: 0, res: [], live: null });
  save(); mzpNext();
}
function mzpNext() {
  const g = MZPG;
  if (g.i >= 3) return mzpEnd();
  const i = g.i, lv = MZP_LVS[i];
  mzpPlay(mzpDaySeed(g.day, i), lv, {
    no: '🖼️ #' + g.day + ' · ' + MZ_LV[lv] + ' ' + (i + 1) + '/3',
    live: g.live && g.live.i === i ? g.live : null,
    onLive: (st) => { g.live = Object.assign({ i }, st); save(); },
    onEnd: (r, a) => {
      g.res.push(r); g.i++; g.live = null; save();
      const tp = 'shmzpq-d' + g.day + '-' + i;
      S.pend.push({ tp, m: { f: r.f, t: r.t, s: r.p } }); flush();
      const total = g.res.reduce((s, x) => s + x.p, 0);
      setTimeout(() => mzpPanel(r, { a, total, stat: tp, next: g.i < 3 ? '▶ לתמונה הבאה (' + MZ_LV[MZP_LVS[g.i]] + ')' : '🏁 לתוצאה', onNext: mzpNext }), 900);
    },
  });
}
function mzpPractice() {
  const g = MZPG, lv = MZP_LVS[g.i % 3], seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
  mzpPlay(seed, lv, {
    no: '♾️ אימון · ' + MZ_LV[lv],
    onEnd: (r, a) => {
      const x = mzpSt(); x.pprN = (+x.pprN || 0) + 1; g.i = x.pprN; save();
      setTimeout(() => mzpPanel(r, { a, next: '▶ עוד תמונה', onNext: mzpPractice, alt: '🏠 סיום', onAlt: () => go('mzv') }), 900);
      if (typeof afterGameAd === 'function') afterGameAd();
    },
  });
}
function mzpEnd() {
  const g = MZPG, x = mzpSt(), score = g.res.reduce((s, r) => s + r.p, 0), done = { score, res: g.res.slice(), at: Date.now() };
  x.pcur = null;
  if (!x.pdays[g.day]) {
    x.pdays[g.day] = done;
    const n = S.name || '';
    S.pend.push({ tp: 'shmzp-d' + g.day, m: { s: score, n } }, { tp: 'shmzp-all', m: { d: g.day, s: score, n } });
    flush();
  }
  save();
  $('mzEMode').textContent = '🖼️ מצא את מצי #' + g.day;
  $('mzETotal').textContent = score + ' נק׳';
  $('mzEGrid').textContent = done.res.map(mzpEmo).join('');
  $('mzENote').textContent = `מצאתם את מצי ב-${done.res.filter((r) => r.f).length} מתוך 3 תמונות`;
  $('mzEList').innerHTML = done.res.map((r) => `<div class="it"><span class="t">${MZ_LV[r.lv]}<small>${r.f ? 'נמצא תוך ' + r.t + ' שניות' : 'לא נמצא'}${r.w ? ' · ' + (r.w === 1 ? 'טעות אחת' : r.w + ' טעויות') : ''}</small></span><span class="p">${mzpEmo(r)} +${r.p}</span></div>`).join('');
  $('mzEShare').onclick = () => mzpShare(done, g.day);
  $('mzEAgain').textContent = '♾️ אימון תמונות'; $('mzEAgain').onclick = () => mzpStart('pr');
  $('mzEBoard').onclick = () => { MZ.tab = 'pic'; go('mzvBoard'); };
  show('mzvEnd');
  if (typeof afterGameAd === 'function') afterGameAd();
}
async function mzpShare(done, day) {
  const text = `🖼️ מצא את מצי #${day}\n${done.res.map((r) => (r.f ? '✅' + r.t + 'ש׳' : '❌')).join(' ')} · ${done.score} נק׳\n${location.origin + location.pathname}#mzv`;
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('התוצאה הועתקה'); } catch (e) { prompt('העתיקו:', text); }
}
if (!$('mzv').hidden) mzpCardRender();
