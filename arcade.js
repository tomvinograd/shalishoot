// ---------- 🕹️ משחקי ארקייד (Tom, 1 Dec 2026): 7 classic arcade games, one panel on the games page ----------
// Snake, Pong (vs the computer or 2 players on one phone), waves shooter, tap-to-fly, merge ranks, cross the road,
// minefield. Each one: a canvas, the same touch handling (tap / swipe / drag / long press), score, personal best,
// a leaderboard per game (today / all time). Scores: /t/sharc-<game> {s, n, d: day}. Screens arcd, arcdPlay, arcdBoard
// (not 'arc...' - 'archive' starts with that). Uses index.html's S, save, $, esc, toast, go, show, post, flush, lbRead,
// MEDAL, namesLoad, boardName, todayNo, afterGameAd.

const AR = { g: null, run: false, raf: 0, last: 0, score: 0, mode: '', tab: 'day', board: '' };
const arRnd = (n) => Math.floor(Math.random() * n);
function arSt() { if (!S.arc || typeof S.arc !== 'object') S.arc = {}; if (!S.arc.best || typeof S.arc.best !== 'object') S.arc.best = {}; return S.arc; }
let arAC = null;
function arTone(f, d = 0.08, type = 'square', vol = 0.05) {   // a tiny beep
  try {
    arAC = arAC || new (window.AudioContext || window.webkitAudioContext)();
    const o = arAC.createOscillator(), g = arAC.createGain();
    o.type = type; o.frequency.value = f; g.gain.value = vol;
    g.gain.exponentialRampToValueAtTime(0.0001, arAC.currentTime + d);
    o.connect(g); g.connect(arAC.destination); o.start(); o.stop(arAC.currentTime + d);
  } catch (e) { /* no sound */ }
}
function arRR(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function arEmoji(g, e, x, y, size) { g.fillStyle = '#000'; g.globalAlpha = 1; g.font = size + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, x, y); }
function arText(g, t, x, y, size, color, weight = 800) { g.font = weight + ' ' + size + 'px Rubik, Arial, sans-serif'; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); }

// v2.05 (Tom 7 Dec): painted pieces from Tom's Gemini sheets sheet-arc1 (pieces) and sheet-arc2 (boards and tiles), cut by
// the scratch cutarc1.py / cutarc2.py into two pictures. [x, y, w, h] in the picture. Until a picture loads the games draw in code.
const AR_SP = {shead: [0, 0, 82, 128], sbody: [84, 0, 128, 128], stail: [214, 0, 43, 128], apple: [259, 0, 118, 128], padg: [379, 0, 128, 36], padr: [509, 0, 128, 36], ball: [639, 0, 75, 74], plane: [716, 0, 128, 114], plane2: [846, 0, 128, 114], drone1: [0, 130, 128, 128], drone2: [130, 130, 128, 119], bomb: [260, 130, 93, 99], boom: [355, 130, 128, 125], heli: [485, 130, 128, 57], soldier: [615, 130, 79, 128], shot: [696, 130, 34, 123], heart: [732, 130, 111, 99], jeep: [845, 130, 128, 79], truck: [0, 260, 256, 118], car: [258, 260, 128, 70], log: [388, 260, 185, 80], mine: [575, 260, 118, 118], flag: [695, 260, 88, 125]};
const AR_SP2 = {grass: [0, 0, 127, 128], plate: [129, 0, 128, 128], dirt: [259, 0, 128, 126], canvas: [389, 0, 127, 128], bronze: [518, 0, 128, 128], silver: [648, 0, 128, 128], gold: [778, 0, 128, 128], laurel: [0, 130, 128, 120], tray: [130, 130, 127, 128], sand: [259, 130, 128, 127], road: [389, 130, 512, 77], river: [0, 260, 512, 78], grass2: [0, 340, 512, 77], mast: [514, 340, 62, 368], mast2: [578, 340, 176, 368]};
const AR_PIC = {};
function arPic(f) { let i = AR_PIC[f]; if (!i) { i = AR_PIC[f] = new Image(); i.decoding = 'async'; i.onload = () => { try { if (AR.g && !AR.run && !$('arcdPlay').hidden) arDraw(); } catch (e) {} }; i.src = f; } return i.complete && i.naturalWidth ? i : null; }
const arArt = () => !!(arPic('ui/arc1.webp') && arPic('ui/arc2.webp'));
// a painted background (Tom's bg-arc-*.jpg, made 720x1200) over the whole game
function arBg(g, f, w, h) { const im = arPic(f); if (!im) return false; g.drawImage(im, 0, 0, w, h); return true; }
// a piece with its centre at x, y, w x h (h left out = keeps the shape), turned by rot, mirrored when fx
function arSpr(g, n, x, y, w, h, rot = 0, fx = false) {
  const r = AR_SP[n] || AR_SP2[n], im = arPic(AR_SP[n] ? 'ui/arc1.webp' : 'ui/arc2.webp'); if (!r || !im) return false;
  if (h == null) h = w * r[3] / r[2];
  if (!rot && !fx) { g.drawImage(im, r[0], r[1], r[2], r[3], x - w / 2, y - h / 2, w, h); return true; }
  g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (fx) g.scale(-1, 1); g.drawImage(im, r[0], r[1], r[2], r[3], -w / 2, -h / 2, w, h); g.restore(); return true;
}
// a part of a piece (sx, sy, sw, sh inside it) into a box
function arSprPart(g, n, sx, sy, sw, sh, x, y, w, h) { const r = AR_SP[n] || AR_SP2[n], im = arPic(AR_SP[n] ? 'ui/arc1.webp' : 'ui/arc2.webp'); if (r && im) g.drawImage(im, r[0] + sx, r[1] + sy, sw, sh, x, y, w, h); }
// a long strip repeated across a lane, keeping its shape
function arStrip(g, n, y, h, W, off = 0) { const r = AR_SP2[n], tw = h * r[2] / r[3]; for (let x = -((off % tw) + tw) % tw; x < W; x += tw - 1) arSprPart(g, n, 0, 0, r[2], r[3], x, y, tw, h); }
// a tile's inside (its painted edge cut off by inset of its size) repeated over a box
function arTile(g, n, x0, y0, w, h, size, inset = 0.12) {
  const r = AR_SP2[n]; if (!r) return; const ix = r[2] * inset, iy = r[3] * inset, sw = r[2] - 2 * ix, sh = r[3] - 2 * iy;
  for (let y = y0; y < y0 + h; y += size) for (let x = x0; x < x0 + w; x += size) { const cw = Math.min(size, x0 + w - x), ch = Math.min(size, y0 + h - y); arSprPart(g, n, ix, iy, sw * cw / size, sh * ch / size, x, y, cw + 0.5, ch + 0.5); }
}
// the snake's skin as a repeating pattern (the middle of the round body piece)
const AR_PAT = {};
function arSkin(g, size) {
  if (AR_PAT[size]) return AR_PAT[size];
  const im = arPic('ui/arc1.webp'), r = AR_SP.sbody; if (!im) return null;
  const cv = document.createElement('canvas'); cv.width = cv.height = Math.round(size * 2); const x = cv.getContext('2d');
  // a 2x2 mirror of the skin's middle, so the pattern joins without seams
  const sx = r[0] + r[2] * 0.22, sy = r[1] + r[3] * 0.22, sw = r[2] * 0.28, sh = r[3] * 0.28, q = cv.width / 2;
  for (const [mx, my] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { x.save(); x.translate(q, q); x.scale(mx, my); x.drawImage(im, sx, sy, sw, sh, 0, 0, q, q); x.restore(); }
  return (AR_PAT[size] = g.createPattern(cv, 'repeat'));
}
// the snake's path: through the cell centres C, every turn a curve (a quadratic from the middle of the edge in, through the
// cell, to the middle of the edge out); points every 1/8 cell from u0 to u1 (u = 0 at C[0], 1 at C[1]...)
function arSnakePath(C, u0, u1, c) {
  const N = C.length, h = c / 2;
  if (N < 2) return [C[0], C[0]];
  const dir = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return l < 0.01 ? null : [dx / l, dy / l]; };
  const K = C.map((p, k) => {
    if (k <= 0 || k >= N - 1) return null;
    const a = dir(C[k - 1], p), b = dir(p, C[k + 1]);
    if (!a || !b || (Math.abs(a[0] - b[0]) < 0.01 && Math.abs(a[1] - b[1]) < 0.01)) return null;
    return [[p[0] - a[0] * h, p[1] - a[1] * h], p, [p[0] + b[0] * h, p[1] + b[1] * h]];
  });
  const Q = (q, t) => { const m = 1 - t; return [m * m * q[0][0] + 2 * m * t * q[1][0] + t * t * q[2][0], m * m * q[0][1] + 2 * m * t * q[1][1] + t * t * q[2][1]]; };
  const L = (a, b, s) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
  const at = (u) => {
    const k = Math.min(N - 2, Math.max(0, Math.floor(u))), s = u - k;
    if (s < 0.5) return K[k] ? Q(K[k], 0.5 + s) : L(C[k], C[k + 1], s);
    return K[k + 1] ? Q(K[k + 1], s - 0.5) : L(C[k], C[k + 1], s);
  };
  const pts = []; for (let u = u0; u < u1 - 1e-6; u += 0.125) pts.push(at(u)); pts.push(at(u1));
  if (pts.length < 2) pts.push(pts[0]);
  return pts;
}
function arHearts(g, n, x, y, s = 14) { for (let i = 0; i < n; i++) arSpr(g, 'heart', x + i * (s + 3), y, s); }

// ---------- the games ----------
const AR_GAMES = [];

// 🐍 נחש
AR_GAMES.push({
  id: 'snake', ico: '🐍', name: 'נחש', w: 360, h: 528, swipeLive: true, desc: 'אוכלים תפוחים וגדלים. לא נתקעים בקיר ולא בעצמכם. מחליקים כדי לפנות - אפשר גם בלי להרים את האצבע (או לוחצים ליד הראש).',
  init(api) {
    this.api = api; this.C = 15; this.R = 22; this.cell = 24;
    const m = 11; this.s = [{ x: 6, y: m }, { x: 5, y: m }, { x: 4, y: m }];
    this.dir = { x: 1, y: 0 }; this.q = []; this.t = 0; this.step = 0.16; this.score = 0; this.food = this.place(); this.go = false;   // waits for the first swipe / tap
    this.moved = false; this.oldTail = this.s[2]; this.eaten = null;   // v2.01 (Tom): drawn sliding between the cells (the game itself still moves cell by cell)
  },
  place() { for (;;) { const f = { x: 1 + arRnd(this.C - 2), y: 1 + arRnd(this.R - 2) }; /* never on the edge row or column */ if (!this.s.some((p) => p.x === f.x && p.y === f.y)) return f; } },
  turn(v) {
    const last = this.q.length ? this.q[this.q.length - 1] : this.dir;
    if ((v.x !== -last.x || v.y !== -last.y) && (v.x !== last.x || v.y !== last.y) && this.q.length < 3) this.q.push(v);
  },
  onSwipe(d) { this.go = true; this.turn({ l: { x: -1, y: 0 }, r: { x: 1, y: 0 }, u: { x: 0, y: -1 }, d: { x: 0, y: 1 } }[d]); },
  onTap(x, y) {
    if (!this.go) { this.go = true; return; }
    const h = this.s[0], hx = (h.x + 0.5) * this.cell, hy = (h.y + 0.5) * this.cell, cur = this.q.length ? this.q[this.q.length - 1] : this.dir;
    if (cur.x) this.turn({ x: 0, y: y < hy ? -1 : 1 }); else this.turn({ x: x < hx ? -1 : 1, y: 0 });
  },
  update(dt) {
    if (!this.go) return;
    this.t += dt;
    while (this.t >= this.step) {
      this.t -= this.step;
      if (this.q.length) this.dir = this.q.shift();
      const h = { x: this.s[0].x + this.dir.x, y: this.s[0].y + this.dir.y };
      if (h.x < 0 || h.y < 0 || h.x >= this.C || h.y >= this.R || this.s.some((p, i) => i < this.s.length - 1 && p.x === h.x && p.y === h.y)) { arTone(110, 0.4, 'sawtooth'); return this.api.end(this.score); }
      this.s.unshift(h); this.moved = true; this.eaten = null;
      if (h.x === this.food.x && h.y === this.food.y) { this.score += 10; this.api.setScore(this.score); this.eaten = this.food; this.step = Math.max(0.065, this.step - 0.003); this.food = this.place(); arTone(880, 0.06); this.oldTail = this.s[this.s.length - 1]; }
      else this.oldTail = this.s.pop();
    }
  },
  draw(g) {
    const c = this.cell, art = arArt();
    if (art) {   // painted grass, a soft checker on top so the cells still show
      arTile(g, 'grass', 0, 0, this.w, this.h, 96, 0.1);
      g.fillStyle = 'rgba(16,22,8,.32)'; g.fillRect(0, 0, this.w, this.h);
      g.fillStyle = 'rgba(0,0,0,.09)';
    } else { g.fillStyle = '#1e2410'; g.fillRect(0, 0, this.w, this.h); g.fillStyle = 'rgba(255,255,255,.035)'; }
    for (let y = 0; y < this.R; y++) for (let x = 0; x < this.C; x++) if ((x + y) % 2) g.fillRect(x * c, y * c, c, c);
    const apple = (x, y, sz) => (art ? arSpr(g, 'apple', x, y - 1, sz) : arEmoji(g, '🍎', x, y, sz));
    apple((this.food.x + 0.5) * c, (this.food.y + 0.55) * c, 21);
    // smooth: the head slides from the cell before into its cell and the tail end slides after it, over one step
    const f = this.moved ? Math.min(1, this.t / this.step) : 1, S2 = this.s, n = S2.length;
    const P = (q) => [(q.x + 0.5) * c, (q.y + 0.5) * c], L = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    if (this.eaten && f < 0.5) apple((this.eaten.x + 0.5) * c, (this.eaten.y + 0.55) * c, 21 * (1 - f * 1.6));   // eaten as the head gets there
    // v2.07 (Tom): round turns - the path goes through the cell centres, each turn is a curve inside its cell; the head and
    // the tail end slide along that path (u = how many cells from the head cell)
    const C = S2.map(P); if (this.moved && this.oldTail) C.push(P(this.oldTail));
    const pts = arSnakePath(C, this.moved ? 1 - f : 0, this.moved && this.oldTail ? n - f : n - 1, c);
    if (art) { this.drawArt(g, pts, c); if (!this.go) arText(g, '👆 מחליקים או לוחצים כדי להתחיל', this.w / 2, this.h / 2 + 60, 18, '#fff'); return; }
    const line = (w, col) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
    line(c - 2, '#4f7a2c'); line(c - 7, '#7fb24a');
    g.setLineDash([3, 9]); line(c - 16, '#6c9b3c'); g.setLineDash([]);   // a few stripes along the back
    const [cx, cy] = pts[0]; this.hp = pts[0]; g.fillStyle = '#a6d466'; g.beginPath(); g.arc(cx, cy, (c - 3) / 2, 0, 7); g.fill();
    const ex = S2[0].x - S2[1].x, ey = S2[0].y - S2[1].y; g.fillStyle = '#1b2010';
    for (const sd of [-1, 1]) { g.beginPath(); g.arc(cx + ex * 5 + ey * sd * 5, cy + ey * 5 + ex * sd * 5, 2.7, 0, 7); g.fill(); }
    if (!this.go) arText(g, '👆 מחליקים או לוחצים כדי להתחיל', this.w / 2, this.h / 2 + 60, 18, '#fff');
  },
  drawArt(g, pts, c) {   // the painted snake: the body in the painted skin, thinning to a pointed tail, then the head piece
    const W = c - 6, d = [0]; for (let i = pts.length - 1; i > 0; i--) d.unshift(d[0] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));   // d[i] = distance to the tail end
    const tl = Math.min(c * 1.6, d[0] * 0.6); let j = pts.length - 1; while (j > 0 && d[j] < tl) j--;   // the tail = the last tl px
    const skin = arSkin(g, Math.round(c * 0.7)) || '#7fb24a';
    const main = (w, st) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i <= j; i++) g.lineTo(pts[i][0], pts[i][1]); g.lineWidth = w; g.strokeStyle = st; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
    const tail = (extra, st) => { g.lineCap = 'round'; g.strokeStyle = st; for (let i = j; i < pts.length - 1; i++) { const k = Math.pow(d[i + 1] / tl, 0.75); g.lineWidth = Math.max(1.5, W * k) + extra; g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i + 1][0], pts[i + 1][1]); g.stroke(); } };
    main(W + 3, '#2e4214'); tail(3, '#2e4214'); main(W, skin); tail(0, skin);
    g.setLineDash([2, 6]); main(W - 10, 'rgba(40,60,18,.35)'); g.setLineDash([]);
    const H = pts[0], S2 = this.s, P2 = pts[Math.min(3, pts.length - 1)]; let ex = S2[0].x - S2[1].x, ey = S2[0].y - S2[1].y;
    const hd = Math.hypot(H[0] - P2[0], H[1] - P2[1]); if (hd > 2) { ex = (H[0] - P2[0]) / hd; ey = (H[1] - P2[1]) / hd; }
    const hw = c * 1.2, hh = hw * 128 / 82;
    arSpr(g, 'shead', H[0] + ex * c * 0.12, H[1] + ey * c * 0.12, hw, hh, Math.atan2(ey, ex) + Math.PI / 2);
    this.hp = H;
  },
});

// 🏓 פונג
AR_GAMES.push({
  id: 'pong', ico: '🏓', name: 'פונג', w: 360, h: 600, modes: [['cpu', '🤖 נגד המחשב'], ['two', '👥 שניים בטלפון אחד']],
  desc: 'גוררים את המחבט שלכם ומחזירים את הכדור. נגד המחשב: 3 פסילות ונגמר, כל נקודה שלכם = נקודה בטבלה. שניים: כל אחד מחזיק צד, הראשון ל-7.',
  init(api, mode) {
    this.api = api; this.mode = mode; this.pw = 74; this.bot = { x: 180 }; this.top = { x: 180 }; this.lives = 3; this.score = 0; this.pa = 0; this.pb = 0;
    this.serve(1);
  },
  serve(towards) { this.b = { x: 180, y: 300, vx: (Math.random() < 0.5 ? -1 : 1) * 110, vy: 240 * towards }; this.wait = 0.8; },
  onDown(x, y) { this.onMove(x, y); },
  onMove(x, y) { const p = this.mode === 'two' && y < this.h / 2 ? this.top : this.bot; p.x = Math.max(22 + this.pw / 2, Math.min(this.w - 22 - this.pw / 2, x)); },   // 22 = the table's wooden frame
  update(dt) {
    if (this.wait > 0) { this.wait -= dt; return; }
    const b = this.b;
    if (this.mode === 'cpu') {   // the computer follows the ball, faster as you score
      const spd = Math.min(430, 170 + this.score * 16), aim = b.vy < 0 ? b.x : 180;
      this.top.x += Math.max(-spd * dt, Math.min(spd * dt, aim - this.top.x));
    }
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.x < 30) { b.x = 30; b.vx = Math.abs(b.vx); arTone(300, 0.03); }
    if (b.x > this.w - 30) { b.x = this.w - 30; b.vx = -Math.abs(b.vx); arTone(300, 0.03); }
    const hit = (p, py, dirUp) => {
      if (Math.abs(b.x - p.x) <= this.pw / 2 + 7 && Math.abs(b.y - py) < 12 && (dirUp ? b.vy > 0 : b.vy < 0)) {
        const off = (b.x - p.x) / (this.pw / 2), sp = Math.min(720, Math.hypot(b.vx, b.vy) * 1.06);
        const ang = off * 1.05;
        b.vx = Math.sin(ang) * sp; b.vy = (dirUp ? -1 : 1) * Math.cos(ang) * sp; arTone(520, 0.04);
      }
    };
    hit(this.bot, this.h - 34, true); hit(this.top, 34, false);
    if (b.y > this.h + 10) {   // past my paddle
      if (this.mode === 'cpu') { this.lives--; arTone(140, 0.3, 'sawtooth'); if (this.lives <= 0) return this.api.end(this.score); this.serve(-1); }
      else { this.pb++; if (this.pb >= 7) return this.api.end(null, '🏆 השחקן למעלה ניצח! ' + this.pb + ':' + this.pa); this.serve(1); }
    } else if (b.y < -10) {
      if (this.mode === 'cpu') { this.score++; this.api.setScore(this.score); arTone(880, 0.08); this.serve(1); }
      else { this.pa++; if (this.pa >= 7) return this.api.end(null, '🏆 השחקן למטה ניצח! ' + this.pa + ':' + this.pb); this.serve(-1); }
    }
  },
  draw(g) {
    const art = arArt() && arBg(g, 'bg-arc-pong.webp', this.w, this.h);   // v2.05: Tom's painted table + pieces
    if (!art) {
      g.fillStyle = '#16200f'; g.fillRect(0, 0, this.w, this.h);
      g.strokeStyle = 'rgba(231,217,168,.25)'; g.setLineDash([8, 10]); g.lineWidth = 2; g.beginPath(); g.moveTo(0, this.h / 2); g.lineTo(this.w, this.h / 2); g.stroke(); g.setLineDash([]);
    }
    if (this.mode === 'cpu') { if (art) arHearts(g, this.lives, 40, this.h / 2 + 22, 14); else arText(g, '❤️'.repeat(this.lives), 50, this.h / 2 + 22, 14, '#fff'); arText(g, '🤖', this.w - 40, this.h / 2 - 22, 18, '#fff'); }
    else { arText(g, String(this.pb), this.w / 2, this.h / 2 - 40, 44, 'rgba(231,217,168,.35)'); arText(g, String(this.pa), this.w / 2, this.h / 2 + 40, 44, 'rgba(231,217,168,.35)'); }
    if (art) { arSpr(g, 'padg', this.bot.x, this.h - 34, this.pw + 6, 22); arSpr(g, 'padr', this.top.x, 34, this.pw + 6, 22); arSpr(g, 'ball', this.b.x, this.b.y, 17, 17); return; }
    g.fillStyle = '#e8c35a'; arRR(g, this.bot.x - this.pw / 2, this.h - 40, this.pw, 12, 6); g.fill();
    g.fillStyle = this.mode === 'cpu' ? '#e0705a' : '#6fb7e8'; arRR(g, this.top.x - this.pw / 2, 28, this.pw, 12, 6); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(this.b.x, this.b.y, 7, 0, 7); g.fill();
  },
});

// 🚀 קרב יריות (id waves). v92 (Tom): also together online - two planes against the same waves, each on his own phone.
// In co-op the host's phone decides the formation, the bombs, the next wave and the end; each phone sends 5 times a
// second {ty:'p', x, y, l, ks:[killed ids], kw: their wave} (+ the host: w, ox, oy, dx, bs:[[x, y] new bombs], end).
AR_GAMES.push({
  id: 'waves', ico: '🚀', name: 'קרב יריות', w: 360, h: 600, modes: [['', '▶ לבד'], ['coop', '🤝 ביחד אונליין']],
  desc: 'מחליקים את האצבע בכל מקום על המסך - המטוס זז איתה לכל הכיוונים ויורה לבד. מפילים את כל הגל לפני שהוא יורד אליכם, ולא נתקלים בהם. 3 פגיעות ונגמר. אפשר גם ביחד עם חבר אונליין.',
  init(api, mode) {
    this.api = api; this.x = 180; this.y = this.h - 50; this.lives = 3; this.score = 0; this.wave = 0; this.shots = []; this.bombs = []; this.fire = 0; this.inv = 0; this.boom = []; this.ended = false;
    this.co = null;
    if (mode === 'coop' && AC && AC.mate) {
      this.x = AC.host ? 240 : 120;
      const mx = AC.host ? 120 : 240;
      this.co = { host: AC.host, out: false, ks: [], bs: [], sendT: 0, busy: false, mate: { n: AC.mate.n, x: mx, y: this.h - 50, tx: mx, ty: this.h - 50, l: 3, seen: performance.now(), gone: false, fire: 0.17, shots: [] } };
    }
    this.next();
  },
  next() {
    this.wave++; const rows = Math.min(5, 2 + Math.floor(this.wave / 2)), cols = 6;
    this.en = []; for (let id = 0; id < rows * 6; id++) this.en.push(this.foe(id));
    this.killedAt = {};
    this.F = { ox: 0, oy: 0, dx: 1 }; this.place(); this.bombT = 1.5; this.api.flash('גל ' + this.wave);
  },
  foe(id) { const r = Math.floor(id / 6), c = id % 6; return { id, bx: 50 + c * 48, by: 70 + r * 38, k: r, x: 0, y: 0 }; },
  place() { const oy = this.F.cy == null ? this.F.oy : this.F.cy; for (const e of this.en) { e.x = e.bx + this.F.ox; e.y = e.by + oy; } },   // cy = the drawn height, easing to oy
  boss() { return !this.co || this.co.host; },   // this phone decides the waves, the bombs and the end
  sp() { return 26 + this.wave * 9; },
  onDown(x, y, id) { this.drag = { x, y, id }; },   // touching only grabs: the plane moves with the finger's movement, from where it is (no jump)
  onMove(x, y, id) {
    const d = this.drag; if (!d || (d.id != null && id != null && d.id !== id)) return;
    this.mv(x - d.x, y - d.y); d.x = x; d.y = y;
  },
  onUp() { this.drag = null; },
  mv(dx, dy) { this.x = Math.max(18, Math.min(this.w - 18, this.x + dx)); this.y = Math.max(this.h * 0.42, Math.min(this.h - 28, this.y + dy)); },
  nudge(d) { this.mv(d === 'l' ? -30 : d === 'r' ? 30 : 0, d === 'u' ? -30 : d === 'd' ? 30 : 0); },   // the arrow keys (a computer)
  kill(e, mine) {
    e.dead = true; this.score += 10 * this.wave; this.api.setScore(this.score); this.boom.push({ x: e.x, y: e.y, t: 0.3 }); arTone(220, 0.06, 'triangle');
    this.killedAt[e.id] = performance.now();
    if (mine && this.co) this.co.ks.push(this.wave * 100 + e.id);   // the kill with its own wave (a send may happen after the next wave began)
  },
  hurt() {
    this.lives--; this.inv = 1.5; arTone(90, 0.4, 'sawtooth');
    if (this.lives > 0) return false;
    if (!this.co) { this.finish(); return true; }
    this.co.out = true; this.api.flash('👀 נפגעתם - ' + this.co.mate.n + ' ממשיך/ה');
    return false;
  },
  finish(net) {
    if (this.ended) return; this.ended = true;
    const co = this.co;
    if (co && !net) scSend({ ty: 'p', x: Math.round(this.x), y: Math.round(this.y), l: Math.max(0, this.lives), ks: co.ks, end: 1, sc: this.score });
    this.api.end(this.score, co ? '🤝 ' + scMe() + ' + ' + co.mate.n : undefined);
  },
  update(dt) {
    const co = this.co, F = this.F, sp = this.sp();
    // v2.09 (Tom: "enemies move forward smoothly, not in jumps"): at a wall the formation turns and slides the 16 px down
    // over about a quarter second (cy follows oy) instead of jumping; it turns only when heading into that wall
    F.ox += F.dx * sp * dt;
    if (F.cy == null) F.cy = F.oy;
    F.cy += Math.sign(F.oy - F.cy) * Math.min(Math.abs(F.oy - F.cy), Math.max(64, sp * 1.5) * dt);
    this.place();
    if (F.dx < 0 && this.en.some((e) => e.x < 18)) { F.dx = 1; F.oy += 16; } else if (F.dx > 0 && this.en.some((e) => e.x > this.w - 18)) { F.dx = -1; F.oy += 16; }
    if (this.boss() && this.en.some((e) => e.y > this.h - 80)) { arTone(110, 0.5, 'sawtooth'); return this.finish(); }
    const alive = !(co && co.out);
    if (alive) { this.fire -= dt; if (this.fire <= 0) { this.fire = 0.34; this.shots.push({ x: this.x, y: this.y - 10 }); arTone(1200, 0.02, 'square', 0.02); } }
    for (const s of this.shots) s.y -= 440 * dt;
    this.shots = this.shots.filter((s) => s.y > -10);
    if (this.boss()) {
      this.bombT -= dt;
      if (this.bombT <= 0 && this.en.length) {
        const e = this.en[arRnd(this.en.length)]; this.bombs.push({ x: e.x, y: e.y + 10 }); this.bombT = Math.max(0.45, 1.4 - this.wave * 0.09);
        if (co) co.bs.push([Math.round(e.x), Math.round(e.y + 10)]);
      }
    }
    for (const b of this.bombs) b.y += (170 + this.wave * 12) * dt;
    this.bombs = this.bombs.filter((b) => b.y < this.h + 10);
    for (const s of this.shots) for (const e of this.en) if (!s.hit && !e.dead && Math.abs(s.x - e.x) < 17 && Math.abs(s.y - e.y) < 14) { s.hit = true; this.kill(e, true); }
    this.shots = this.shots.filter((s) => !s.hit); this.en = this.en.filter((e) => !e.dead);
    this.inv -= dt;
    if (alive && this.inv <= 0) for (const b of this.bombs) if (Math.abs(b.x - this.x) < 18 && Math.abs(b.y - this.y) < 16) { b.y = this.h + 99; if (this.hurt()) return; break; }
    if (alive && !(co && co.out) && this.inv <= 0) for (const e of this.en) if (!e.dead && Math.abs(e.x - this.x) < 28 && Math.abs(e.y - this.y) < 24) { this.kill(e, true); if (this.hurt()) return; break; }   // flew into one
    this.en = this.en.filter((e) => !e.dead);
    for (const b of this.boom) b.t -= dt; this.boom = this.boom.filter((b) => b.t > 0);
    if (co) {
      const m = co.mate;
      m.x += (m.tx - m.x) * Math.min(1, dt * 10); m.y += (m.ty - m.y) * Math.min(1, dt * 10);
      if (!m.gone && m.l > 0) { m.fire -= dt; if (m.fire <= 0) { m.fire = 0.34; m.shots.push({ x: m.x, y: m.y - 10 }); } }   // the partner's shots: only a picture - his phone tells which ones hit
      for (const s of m.shots) { s.y -= 440 * dt; if (this.en.some((e) => Math.abs(s.x - e.x) < 17 && Math.abs(s.y - e.y) < 14)) s.y = -99; }
      m.shots = m.shots.filter((s) => s.y > -10);
      if (!m.gone && performance.now() - m.seen > 8000) { m.gone = true; m.l = 0; co.host = true; this.api.flash(m.n + ' התנתק/ה'); }   // no news for 8 s: carry on alone (and decide the waves)
      if (co.out && m.l <= 0 && co.host) return this.finish();   // both out: the host ends it (with the team score), the guest waits for that
      co.sendT -= dt;
      if (co.sendT <= 0 && !co.busy && !m.gone) {
        co.sendT = 0.2;
        const o = { ty: 'p', x: Math.round(this.x), y: Math.round(this.y), l: Math.max(0, this.lives) };
        if (co.ks.length) o.ks = co.ks;
        if (co.host) { o.w = this.wave; o.ox = Math.round(F.ox * 10) / 10; o.oy = F.oy; o.dx = F.dx; o.sc = this.score; o.al = this.en.reduce((a, e) => a | (1 << e.id), 0); if (co.bs.length) o.bs = co.bs; }
        const ks = co.ks, bs = co.bs; co.ks = []; co.bs = []; co.busy = true;
        scSend(o).then((ok) => { co.busy = false; if (!ok) { co.ks = ks.concat(co.ks); co.bs = bs.concat(co.bs); } });
      }
    }
    if (!this.en.length && this.boss()) this.next();
  },
  onNet(o, age) {   // the partner's news (age = ms since it was sent)
    const co = this.co; if (!co || this.ended) return;
    const m = co.mate, F = this.F, k = Math.min(0.6, age / 1000);
    m.seen = performance.now();
    if (Number.isFinite(+o.x) && Number.isFinite(+o.y)) { m.tx = Math.max(0, Math.min(this.w, +o.x)); m.ty = Math.max(0, Math.min(this.h, +o.y)); }
    if (Number.isFinite(+o.l)) m.l = Math.max(0, Math.min(3, +o.l));
    if (!co.host && Number.isInteger(o.w)) {   // the host's world
      if (o.w > this.wave && o.w < this.wave + 5) { while (this.wave < o.w) this.next(); this.shots = []; }
      if (o.w === this.wave && Number.isFinite(+o.ox) && Number.isFinite(+o.oy)) {
        const tx = +o.ox + (o.dx > 0 ? 1 : -1) * this.sp() * k;
        F.ox = Math.abs(tx - F.ox) > 40 ? tx : F.ox + (tx - F.ox) * 0.5; F.oy = +o.oy; F.dx = o.dx > 0 ? 1 : -1; this.place();
      }
      if (Array.isArray(o.bs)) for (const b of o.bs.slice(0, 20)) if (Array.isArray(b) && Number.isFinite(+b[0])) this.bombs.push({ x: +b[0], y: +b[1] + (170 + this.wave * 12) * k });
    }
    if (Array.isArray(o.ks)) for (const v of o.ks.slice(0, 60)) {
      const old = Number.isInteger(o.kw), w = old ? o.kw : Math.floor(v / 100), id = old ? v : v % 100;   // old = a phone before v96
      const e = w === this.wave && this.en.find((x) => x.id === id && !x.dead); if (e) this.kill(e, false);
    }
    this.en = this.en.filter((e) => !e.dead);
    if (!co.host && o.w === this.wave && Number.isInteger(o.al)) {   // the host's alive set: drop extra enemies, bring back missing ones (killed here 1.5+ s ago or never)
      this.en = this.en.filter((e) => o.al & (1 << e.id));
      const now = performance.now();
      for (let id = 0; id < 30; id++) if ((o.al & (1 << id)) && !this.en.some((e) => e.id === id) && !(now - (this.killedAt[id] || 0) < 1500)) this.en.push(this.foe(id));
      this.place();
    }
    if (!co.host && Number.isFinite(+o.sc)) { this.score = o.end ? +o.sc : Math.max(this.score, +o.sc); this.api.setScore(this.score); }   // the team score = the host's
    if (o.end && !co.host) return this.finish(true);   // the host ended it (the waves reached the bottom, or both are out)
    if (o.end && co.out) return this.finish(true);
  },
  draw(g) {
    const co = this.co;
    const art = arArt() && arBg(g, 'bg-arc-space.webp', this.w, this.h);   // v2.05: Tom's painted night sky + pieces
    if (!art) { g.fillStyle = '#0d1208'; g.fillRect(0, 0, this.w, this.h); }
    g.fillStyle = art ? 'rgba(255,255,255,.3)' : 'rgba(255,255,255,.5)'; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % this.w, (i * 53 + performance.now() / 40) % this.h, 1.5, 1.5);
    const C = ['#e0705a', '#e8a33a', '#e8c35a', '#8fcf6a', '#6fb7e8'];
    if (art) for (const e of this.en) arSpr(g, e.k % 2 ? 'drone2' : 'drone1', e.x, e.y, e.k % 2 ? 36 : 30);
    else for (const e of this.en) { g.fillStyle = C[e.k % 5]; arRR(g, e.x - 15, e.y - 10, 30, 20, 6); g.fill(); g.fillStyle = '#0d1208'; g.fillRect(e.x - 8, e.y - 3, 4, 4); g.fillRect(e.x + 4, e.y - 3, 4, 4); }
    if (art) for (const s of this.shots) arSpr(g, 'shot', s.x, s.y - 3, 5, 16);
    else { g.fillStyle = '#ffe680'; for (const s of this.shots) g.fillRect(s.x - 1.5, s.y - 8, 3, 10); }
    const plane = (x, y, col) => { if (art && arSpr(g, col === '#6fb7e8' ? 'plane2' : 'plane', x, y, 40)) return; g.fillStyle = col; g.beginPath(); g.moveTo(x, y - 18); g.lineTo(x + 16, y + 12); g.lineTo(x, y + 6); g.lineTo(x - 16, y + 12); g.closePath(); g.fill(); };
    if (co) {
      const m = co.mate;
      if (art) for (const s of m.shots) arSpr(g, 'shot', s.x, s.y - 3, 5, 16); else { g.fillStyle = '#9fd4ff'; for (const s of m.shots) g.fillRect(s.x - 1.5, s.y - 8, 3, 10); }
      if (!m.gone && m.l > 0) { plane(m.x, m.y, '#6fb7e8'); arText(g, m.n, m.x, m.y + 24, 11, '#9fd4ff', 700); }
      arText(g, m.n + ' ' + (m.gone ? '📴' : '❤️'.repeat(m.l) || '💀'), this.w - 70, this.h - 14, 12, '#9fd4ff', 700);
    }
    if (art) { for (const b of this.bombs) arSpr(g, 'bomb', b.x, b.y, 12); for (const b of this.boom) arSpr(g, 'boom', b.x, b.y, 34); }
    else { g.fillStyle = '#ff6b5a'; for (const b of this.bombs) { g.beginPath(); g.arc(b.x, b.y, 4, 0, 7); g.fill(); } for (const b of this.boom) arEmoji(g, '💥', b.x, b.y, 26); }
    if (!(co && co.out) && (this.inv <= 0 || Math.floor(this.inv * 10) % 2)) plane(this.x, this.y, '#c9d6a3');   // my plane (blinks after a hit)
    if (co && co.out) arText(g, '👀 צופים ב' + co.mate.n, this.w / 2, this.h - 40, 16, '#fff');
    if (art) arHearts(g, Math.max(0, this.lives), 14, this.h - 14, 13); else arText(g, '❤️'.repeat(Math.max(0, this.lives)), 46, this.h - 14, 13, '#fff');
  },
});

// 🚁 טיסה
AR_GAMES.push({
  id: 'fly', ico: '🚁', name: 'טיסה', w: 360, h: 600, desc: 'מחזיקים את האצבע על המסך כדי לעלות, עוזבים כדי לרדת. עוברים בין האנטנות בלי להיתקע. כל מעבר = נקודה.',
  // v2.09 (Tom): the helicopter climbs while the finger is held and sinks when it lets go (it was a jump per tap);
  // the rotor turns while held and stops when let go
  init(api) { this.api = api; this.y = 280; this.vy = 0; this.score = 0; this.pipes = []; this.dist = 0; this.started = false; this.hold = false; this.rot = 0; this.spin = 0; },
  onDown() { if (!this.started) arTone(660, 0.04, 'triangle'); this.started = true; this.hold = true; },
  onUp() { this.hold = false; },
  update(dt) {
    this.spin += ((this.hold ? 34 : 0) - this.spin) * Math.min(1, dt * (this.hold ? 6 : 9)); if (this.spin < 1 && !this.hold) this.spin = 0;
    this.rot += this.spin * dt;
    if (!this.started) { this.y = 280 + Math.sin(performance.now() / 300) * 8; return; }
    this.vy += (this.hold ? -1500 : 1100) * dt; this.vy = Math.max(-320, Math.min(430, this.vy)); this.y += this.vy * dt;
    const sp = Math.min(250, 145 + this.score * 3), gap = Math.max(128, 185 - this.score * 2);
    this.dist += sp * dt;
    if (!this.pipes.length || this.pipes[this.pipes.length - 1].x < this.w - 210) this.pipes.push({ x: this.w + 30, top: 70 + Math.random() * (this.h - 200 - gap), gap, done: false });
    for (const p of this.pipes) {
      p.x -= sp * dt;
      if (!p.done && p.x + 30 < 90) { p.done = true; this.score++; this.api.setScore(this.score); arTone(880, 0.05); }
      if (90 + 16 > p.x - 30 && 90 - 16 < p.x + 30 && (this.y - 12 < p.top || this.y + 12 > p.top + p.gap)) { arTone(110, 0.4, 'sawtooth'); return this.api.end(this.score); }
    }
    this.pipes = this.pipes.filter((p) => p.x > -50);
    if (this.y > this.h - 30 || this.y < 0) { arTone(110, 0.4, 'sawtooth'); return this.api.end(this.score); }
  },
  draw(g) {
    const art = arArt() && arBg(g, 'bg-arc-sky.webp', this.w, this.h);   // v2.05: Tom's painted sky over the base + the masts and the helicopter
    if (art) {
      const m = AR_SP2.mast, lat = [6, 70, m[2] - 12, m[3] - 72], cap = AR_SP2.mast2;   // the lattice part of the thin mast, the wide cap of the other one
      const mastPart = (x, y0, y1) => { const tw = 56, th = tw * lat[3] / lat[2]; g.save(); g.beginPath(); g.rect(x - 30, y0, 60, y1 - y0); g.clip(); for (let y = y0; y < y1; y += th - 1) arSprPart(g, 'mast', lat[0], lat[1], lat[2], lat[3], x - tw / 2, y, tw, th); g.restore(); };
      for (const p of this.pipes) {
        mastPart(p.x, -2, p.top - 12); mastPart(p.x, p.top + p.gap + 12, this.h);
        g.save(); g.translate(p.x, p.top - 8); g.scale(1, -1); arSprPart(g, 'mast2', 0, 0, cap[2], 74, -36, -8, 72, 30); g.restore();
        arSprPart(g, 'mast2', 0, 0, cap[2], 74, p.x - 36, p.top + p.gap, 72, 30);
      }
      g.save(); g.translate(90, this.y); g.rotate(Math.max(-0.4, Math.min(0.6, this.vy / 800))); arSpr(g, 'heli', 0, 0, 62);
      // the main rotor (side view: a blade turning round the mast looks like a line growing and shrinking), a blur disc while fast
      const mx = 5.5, my = -12.5, L = 27, k = Math.cos(this.rot);
      if (this.spin > 8) { g.fillStyle = `rgba(40,44,30,${Math.min(0.28, this.spin / 120)})`; g.beginPath(); g.ellipse(mx, my, L, 2.6, 0, 0, 7); g.fill(); }
      g.strokeStyle = '#2b2f22'; g.lineCap = 'round'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(mx - L * k, my); g.lineTo(mx + L * k, my); g.stroke();
      g.fillStyle = '#4a4f38'; g.beginPath(); g.arc(mx, my, 2.4, 0, 7); g.fill();
      g.restore();
      if (!this.started) arText(g, '👆 מחזיקים כדי לעוף', this.w / 2, this.h / 2 + 80, 20, '#fff');
      return;
    }
    const sky = g.createLinearGradient(0, 0, 0, this.h); sky.addColorStop(0, '#3a5a7a'); sky.addColorStop(1, '#9fb7a0'); g.fillStyle = sky; g.fillRect(0, 0, this.w, this.h);
    for (const p of this.pipes) {
      g.fillStyle = '#5b6b35'; g.fillRect(p.x - 30, 0, 60, p.top); g.fillRect(p.x - 30, p.top + p.gap, 60, this.h);
      g.fillStyle = '#3e4a24'; g.fillRect(p.x - 34, p.top - 14, 68, 14); g.fillRect(p.x - 34, p.top + p.gap, 68, 14);
    }
    g.fillStyle = '#6b5a3a'; g.fillRect(0, this.h - 30, this.w, 30);
    g.save(); g.translate(90, this.y); g.rotate(Math.max(-0.4, Math.min(0.6, this.vy / 800))); g.scale(-1, 1); arEmoji(g, '🚁', 0, 0, 34); g.restore();
    if (!this.started) arText(g, '👆 מחזיקים כדי לעוף', this.w / 2, this.h / 2 + 80, 20, '#fff');
  },
});

// 🎖️ דרגות (merge)
const AR_RANKS = ['טוראי', 'רב״ט', 'סמל', 'סמ״ר', 'רס״ל', 'רס״ר', 'סג״ם', 'סגן', 'סרן', 'רס״ן', 'סא״ל', 'אל״ם', 'תא״ל', 'אלוף', 'רא״ל', 'רא״ל⭐'];
const AR_PLATE = ['canvas', 'canvas', 'canvas', 'plate', 'plate', 'plate', 'bronze', 'bronze', 'bronze', 'silver', 'silver', 'silver', 'gold', 'gold', 'gold', 'laurel'];   // each 3 ranks a better plate
const AR_RCOL = ['#c9b97a', '#b9c46a', '#8fcf6a', '#6fbf8a', '#5fb0b0', '#6f9fe8', '#8f86e8', '#b07ae0', '#d06ec0', '#e06a8a', '#e8803a', '#e8a33a', '#e8c35a', '#ffd84a', '#fff07a', '#ffffff'];
AR_GAMES.push({
  id: 'merge', ico: '🎖️', name: 'דרגות', w: 360, h: 380, desc: 'מחליקים - כל האריחים זזים. שתי דרגות זהות מתאחדות לדרגה הבאה: טוראי + טוראי = רב״ט... עד כמה גבוה תגיעו?',
  init(api) { this.api = api; this.b = Array.from({ length: 4 }, () => Array(4).fill(0)); this.score = 0; this.add(); this.add(); this.pop = {}; },
  add() {
    const e = []; this.b.forEach((r, y) => r.forEach((v, x) => { if (!v) e.push([x, y]); }));
    if (!e.length) return; const [x, y] = e[arRnd(e.length)]; this.b[y][x] = Math.random() < 0.9 ? 1 : 2; this.pop = { [x + ',' + y]: 0.15 };
  },
  slide(line) {   // one row toward index 0; returns [new row, points]
    const v = line.filter(Boolean), out = []; let pts = 0;
    for (let i = 0; i < v.length; i++) { if (v[i] === v[i + 1]) { out.push(v[i] + 1); pts += 2 ** (v[i] + 1); i++; } else out.push(v[i]); }
    while (out.length < 4) out.push(0); return [out, pts];
  },
  onSwipe(d) {
    const B = this.b, get = (i, j) => (d === 'l' ? B[i][j] : d === 'r' ? B[i][3 - j] : d === 'u' ? B[j][i] : B[3 - j][i]);
    const set = (i, j, v) => { if (d === 'l') B[i][j] = v; else if (d === 'r') B[i][3 - j] = v; else if (d === 'u') B[j][i] = v; else B[3 - j][i] = v; };
    let moved = false, pts = 0;
    for (let i = 0; i < 4; i++) {
      const line = [0, 1, 2, 3].map((j) => get(i, j)), [nl, p] = this.slide(line);
      if (nl.some((v, j) => v !== line[j])) moved = true;
      nl.forEach((v, j) => set(i, j, v)); pts += p;
    }
    if (!moved) return;
    this.score += pts; this.api.setScore(this.score); arTone(pts ? 700 : 400, 0.04, 'triangle');
    this.add();
    const can = B.some((r, y) => r.some((v, x) => !v || (x < 3 && v === r[x + 1]) || (y < 3 && v === B[y + 1][x])));
    if (!can) { const top = Math.max(...B.flat()); this.api.end(this.score, 'הגעתם ל' + AR_RANKS[top - 1] + '!'); }
  },
  update(dt) { for (const k in this.pop) { this.pop[k] -= dt; if (this.pop[k] <= 0) delete this.pop[k]; } },
  draw(g) {
    g.fillStyle = '#1e2410'; g.fillRect(0, 0, this.w, this.h);
    const art = arArt();   // v2.05: Tom's painted plates
    const s = 82, gap = 6, ox = (this.w - (4 * s + 3 * gap)) / 2, oy = 14;
    g.fillStyle = '#2a3219'; arRR(g, ox - 6, oy - 6, 4 * s + 3 * gap + 12, 4 * s + 3 * gap + 12, 12); g.fill();
    this.b.forEach((r, y) => r.forEach((v, x) => {
      const px = ox + x * (s + gap), py = oy + y * (s + gap), k = this.pop[x + ',' + y] ? 0.85 : 1;
      const vv = Math.min(v, 16), pl = art && v ? AR_PLATE[vv - 1] : '';
      const rk = v && arPic('ui/arc3.webp');   // v2.06: Tom's sheet-ranks - a painted badge per rank, the name on its bottom band
      if (rk) {
        const i = vv - 1, z = s * k + 2, row = Math.floor(i / 4), t = AR_RANKS[i];
        g.drawImage(rk, (i % 4) * 130, row * 130, 128, 128, px + s / 2 - z / 2, py + s / 2 - z / 2, z, z);
        const fs = t.length > 4 ? 12 : 14, ty = py + s / 2 + z * 0.365, dark = row === 0 || row === 3;
        g.font = '900 ' + fs + 'px Rubik, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
        g.lineWidth = 3.5; g.strokeStyle = dark ? 'rgba(255,248,220,.85)' : 'rgba(18,16,8,.9)'; g.strokeText(t, px + s / 2, ty);
        g.fillStyle = dark ? '#2e2508' : '#f6ecc4'; g.fillText(t, px + s / 2, ty);
        return;
      }
      if (pl) arSpr(g, pl, px + s / 2, py + s / 2, s * k + 2, s * k + 2);
      else if (art && !v) { g.globalAlpha = 0.45; arSpr(g, 'dirt', px + s / 2, py + s / 2, s, s); g.globalAlpha = 1; }
      else { g.fillStyle = v ? AR_RCOL[vv - 1] : 'rgba(255,255,255,.06)'; arRR(g, px + s * (1 - k) / 2, py + s * (1 - k) / 2, s * k, s * k, 10); g.fill(); }
      if (v) {
        const t = AR_RANKS[vv - 1], light = pl === 'plate' || pl === 'bronze', fs = t.length > 4 ? 17 : 21;
        if (pl) { g.font = '900 ' + fs + 'px Rubik, Arial, sans-serif'; g.lineWidth = 4; g.strokeStyle = light ? 'rgba(20,24,10,.8)' : 'rgba(255,250,225,.75)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText(t, px + s / 2, py + s / 2 - 4); }
        arText(g, t, px + s / 2, py + s / 2 - 4, fs, pl && light ? '#f6ecc4' : '#1b2010', 900); arText(g, String(2 ** v), px + s / 2, py + s - 13, 11, pl && light ? 'rgba(246,236,196,.75)' : 'rgba(27,32,16,.6)', 700);
      }
    }));
  },
});

// 🪖 חצייה (cross the road)
AR_GAMES.push({
  id: 'cross', ico: '🚶', name: 'חצייה', w: 360, h: 560, swipeLive: true, desc: 'חוצים כבישים ונהרות. לוחצים = צעד קדימה, מחליקים = לצדדים או אחורה. בנהר עולים על בולי העץ. כל שורה חדשה = נקודה.',
  init(api) { this.api = api; this.cell = 40; this.rows = {}; this.px = 180; this.row = 0; this.best = 0; this.score = 0; this.cam = 0; this.hop = 0; this.dead = false; },
  lane(r) {   // the lane of world row r (made once)
    if (this.rows[r]) return this.rows[r];
    let t = 'grass';
    if (r > 2) { const prev = this.lane(r - 1).t, x = Math.random(); t = prev === 'grass' ? (x < 0.6 ? 'road' : 'river') : x < 0.25 ? 'grass' : prev; if (t === prev && this.lane(r - 1).run >= 3) t = 'grass'; }
    const L = { t, run: r > 0 && this.rows[r - 1] && this.rows[r - 1].t === t ? this.rows[r - 1].run + 1 : 1, dir: Math.random() < 0.5 ? -1 : 1, sp: (t === 'road' ? 45 : 32) + Math.min(110, r * 2.2) + Math.random() * 35, obj: [] };
    if (t !== 'grass') {
      const len = t === 'road' ? 1 + arRnd(2) : 2 + arRnd(2), space = t === 'road' ? 150 + Math.random() * 90 : 115 + Math.random() * 60;
      for (let x = Math.random() * space - 60; x < this.w + 100; x += space + len * 40) L.obj.push({ x, len });
      L.col = ['#e0705a', '#6fb7e8', '#e8c35a', '#b07ae0'][arRnd(4)];
    }
    return (this.rows[r] = L);
  },
  move(dx, dr) {
    if (this.dead || this.hop > 0) return;
    const nx = this.px + dx * this.cell;
    if (nx < 20 || nx > this.w - 20) return;
    if (this.row + dr < 0) return;
    this.px = nx; this.row += dr; this.hop = 0.09; arTone(500, 0.03, 'triangle');
    if (this.row > this.best) { this.best = this.row; this.score = this.best; this.api.setScore(this.score); }
  },
  onTap() { this.move(0, 1); },
  onSwipe(d) { if (d === 'u') this.move(0, 1); else if (d === 'd') this.move(0, -1); else this.move(d === 'r' ? 1 : -1, 0); },
  update(dt) {
    if (this.dead) return;
    this.hop = Math.max(0, this.hop - dt);
    for (let r = this.row - 4; r < this.row + 16; r++) {
      const L = this.lane(r);
      for (const o of L.obj) { o.x += L.dir * L.sp * dt; const span = this.w + 220; if (o.x > this.w + 110) o.x -= span + o.len * 40; if (o.x < -110 - o.len * 40) o.x += span + o.len * 40; }
    }
    const L = this.lane(this.row), half = 13;
    if (L.t === 'road' && L.obj.some((o) => this.px + half > o.x && this.px - half < o.x + o.len * 40)) return this.die('🚗 נדרסתם!');
    if (L.t === 'river' && this.hop <= 0) {
      const log = L.obj.find((o) => this.px > o.x - 6 && this.px < o.x + o.len * 40 + 6);
      if (!log) return this.die('🌊 נפלתם למים!');
      this.px += L.dir * L.sp * dt;
      if (this.px < 0 || this.px > this.w) return this.die('🌊 נסחפתם!');
    }
    const want = Math.max(0, this.row - 3); this.cam += (want - this.cam) * Math.min(1, dt * 6);
  },
  die(t) { this.dead = true; arTone(110, 0.4, 'sawtooth'); this.api.end(this.score, t); },
  draw(g) {
    const c = this.cell, H = this.h, yOf = (r) => H - (r - this.cam + 1) * c, art = arArt();   // v2.05: Tom's painted lanes, cars, logs and soldier
    for (let r = Math.floor(this.cam) - 1; r < this.cam + H / c + 1; r++) {
      const L = this.lane(r), y = yOf(r);
      if (art) {
        arStrip(g, L.t === 'grass' ? 'grass2' : L.t, y, c + 0.5, this.w, r * 97);
        if (L.t === 'grass' && r % 2) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, y, this.w, c); }
        for (const o of L.obj) {
          const bw = o.len * 40;
          if (L.t === 'road') { const n = o.len > 1 ? 'truck' : L.col === '#6fb7e8' || L.col === '#b07ae0' ? 'car' : 'jeep', r2 = AR_SP[n], h2 = Math.min(c - 6, (bw - 2) * r2[3] / r2[2]); arSpr(g, n, o.x + bw / 2, y + c / 2, h2 * r2[2] / r2[3], h2, 0, L.dir < 0); }
          else arSpr(g, 'log', o.x + bw / 2, y + c / 2, bw + 4, c - 10, 0, (o.len + r) % 2 === 1);
        }
        continue;
      }
      g.fillStyle = L.t === 'grass' ? (r % 2 ? '#4f6b2a' : '#557330') : L.t === 'road' ? '#3b3b3b' : '#2f6f9f';
      g.fillRect(0, y, this.w, c);
      if (L.t === 'road') { g.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 0; x < this.w; x += 40) g.fillRect(x, y + c / 2 - 1, 20, 2); }
      for (const o of L.obj) {
        if (L.t === 'road') { g.fillStyle = L.col; arRR(g, o.x + 2, y + 6, o.len * 40 - 4, c - 12, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(o.x + (L.dir > 0 ? o.len * 40 - 12 : 6), y + 10, 6, c - 20); }
        else { g.fillStyle = '#7a5530'; arRR(g, o.x, y + 7, o.len * 40, c - 14, 9); g.fill(); g.fillStyle = '#5e4024'; for (let k = 1; k < o.len; k++) g.fillRect(o.x + k * 40 - 1, y + 9, 2, c - 18); }
      }
    }
    const jump = this.hop > 0 ? Math.sin((this.hop / 0.09) * Math.PI) * 6 : 0;
    if (!(art && arSpr(g, 'soldier', this.px, yOf(this.row) + c / 2 - jump, 24))) arEmoji(g, '🚶', this.px, yOf(this.row) + c / 2 - jump, 28);
  },
});

// 💣 שדה מוקשים
AR_GAMES.push({
  id: 'mines', ico: '💣', name: 'שדה מוקשים', w: 360, h: 540, desc: 'פותחים משבצות בלי לעלות על מוקש. מספר = כמה מוקשים מסביב. לחיצה ארוכה (או מצב 🚩) = דגל. מהר יותר = יותר נקודות.',
  init(api) { this.api = api; this.C = 9; this.R = 12; this.cell = 40; this.N = 18; this.cells = null; this.flagMode = false; this.t = 0; this.over = false; this.opened = 0; },
  at(x, y) { return x >= 0 && y >= 0 && x < this.C && y < this.R ? this.cells[y][x] : null; },
  make(sx, sy) {   // the mines, never on the first tap or around it
    this.cells = Array.from({ length: this.R }, (_, y) => Array.from({ length: this.C }, (_, x) => ({ x, y, m: false, o: false, f: false, n: 0 })));
    let k = 0;
    while (k < this.N) { const x = arRnd(this.C), y = arRnd(this.R); if (Math.abs(x - sx) <= 1 && Math.abs(y - sy) <= 1) continue; const c = this.cells[y][x]; if (!c.m) { c.m = true; k++; } }
    for (const row of this.cells) for (const c of row) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const n = this.at(c.x + dx, c.y + dy); if (n && n.m) c.n++; }
  },
  cellAt(x, y) { const cx = Math.floor(x / this.cell), cy = Math.floor(y / this.cell); return cy < this.R && cx >= 0 && cx < this.C && cy >= 0 ? [cx, cy] : null; },
  open(x, y) {
    if (!this.cells) this.make(x, y);
    const c = this.at(x, y);
    if (!c || c.o || c.f) return;
    if (c.m) { this.over = true; this.boom = c; arTone(90, 0.6, 'sawtooth'); return this.api.end(0, '💥 עליתם על מוקש!'); }
    const st = [c];
    while (st.length) { const q = st.pop(); if (q.o || q.f) continue; q.o = true; this.opened++; if (!q.n) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const n = this.at(q.x + dx, q.y + dy); if (n && !n.o && !n.m) st.push(n); } }
    arTone(600, 0.03, 'triangle');
    if (this.opened === this.C * this.R - this.N) {
      this.over = true; const sec = Math.round(this.t), pts = Math.max(50, 1000 - sec * 4);
      this.api.setScore(pts); arTone(1000, 0.2); this.api.end(pts, '🎉 ניקיתם את השדה תוך ' + sec + ' שניות!');
    }
  },
  flag(x, y) { const c = this.cells && this.at(x, y); if (c && !c.o) { c.f = !c.f; arTone(300, 0.04); } },
  onTap(x, y) {
    if (y > this.R * this.cell) { this.flagMode = !this.flagMode; return; }
    const p = this.cellAt(x, y); if (!p || this.over) return;
    if (this.flagMode && this.cells) this.flag(p[0], p[1]); else this.open(p[0], p[1]);
  },
  onLong(x, y) { const p = this.cellAt(x, y); if (p && !this.over) this.flag(p[0], p[1]); },
  update(dt) { if (this.cells && !this.over) { const before = Math.floor(this.t); this.t += dt; if (Math.floor(this.t) !== before) this.api.setScore(Math.max(50, 1000 - Math.floor(this.t) * 4)); } },
  draw(g) {
    const c = this.cell;
    g.fillStyle = '#1e2410'; g.fillRect(0, 0, this.w, this.h);
    const NC = ['', '#6fb7e8', '#8fcf6a', '#e0705a', '#b07ae0', '#e8a33a', '#5fb0b0', '#fff', '#aaa'], art = arArt();   // v2.05: Tom's painted plates, earth, flag and mine
    for (let y = 0; y < this.R; y++) for (let x = 0; x < this.C; x++) {
      const q = this.cells ? this.cells[y][x] : null, px = x * c, py = y * c;
      if (art) { arSpr(g, q && q.o ? 'dirt' : 'plate', px + c / 2, py + c / 2, c, c); if ((x + y) % 2 && !(q && q.o)) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(px, py, c, c); } }
      else { g.fillStyle = q && q.o ? '#2a3219' : (x + y) % 2 ? '#5b6b35' : '#66773c'; g.fillRect(px + 1, py + 1, c - 2, c - 2); }
      if (!q) continue;
      if (q.o && q.n) { if (art) { g.font = '900 20px Rubik, Arial, sans-serif'; g.lineWidth = 4; g.strokeStyle = 'rgba(10,8,4,.85)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText(String(q.n), px + c / 2, py + c / 2 + 1); } arText(g, String(q.n), px + c / 2, py + c / 2 + 1, 20, NC[q.n], 900); }
      if (!q.o && q.f && !(art && arSpr(g, 'flag', px + c / 2 + 2, py + c / 2, 22))) arEmoji(g, '🚩', px + c / 2, py + c / 2 + 1, 20);
      if (this.over && q.m) { const bm = q === this.boom; if (!(art && arSpr(g, bm ? 'boom' : 'mine', px + c / 2, py + c / 2, bm ? 38 : 28))) arEmoji(g, bm ? '💥' : '💣', px + c / 2, py + c / 2 + 1, 20); }
    }
    const by = this.R * c;
    g.fillStyle = this.flagMode ? '#e8c35a' : '#343d20'; arRR(g, 70, by + 10, this.w - 140, 40, 12); g.fill();
    arText(g, this.flagMode ? '🚩 מצב דגל: פועל (לחיצה = דגל)' : '🚩 מצב דגל: כבוי', this.w / 2, by + 30, 15, this.flagMode ? '#1b2010' : '#f1ead0');
    arText(g, '⏱ ' + Math.floor(this.t), 34, by + 30, 15, '#f1ead0');
  },
});

// ---------- screens ----------
document.head.insertAdjacentHTML('beforeend', `<style>
.argrid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 10px 0; }
.argame { position: relative; margin: 0; padding: 14px 8px 10px; display: flex; flex-direction: column; align-items: center; gap: 2px; border-radius: 16px; }
.argame .e { font-size: 38px; line-height: 1.1; }
.argame b { font-size: 18px; }
.argame small { color: var(--dim); font-size: 12px; font-weight: 600; }
.argame .arpl { position: absolute; top: 8px; right: 8px; margin: 0; font-size: 13px; padding: 1px 8px; direction: ltr; }
.argame .arpl.zero { display: none; }   /* like the games list: only games someone plays now */
.argame .tr { position: absolute; top: 6px; left: 6px; font-size: 15px; padding: 2px 6px; border-radius: 8px; background: rgba(0,0,0,.25); }
#arcdPlay:not([hidden]) { display: flex; flex-direction: column; height: 100vh; height: 100dvh; box-sizing: border-box; padding-bottom: calc(10px + env(safe-area-inset-bottom)); }
#arcdPlay .top { flex: none; }
.arbox { position: relative; flex: 1 1 auto; min-height: 0; display: flex; align-items: center; justify-content: center; }
#arCv { border-radius: 14px; border: 2px solid var(--line); touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; background: #1e2410; }
.arov { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 6px; padding: 16px; background: rgba(10,12,6,.86); border-radius: 14px; }
.arov h2 { margin: 0; font-size: 26px; }
.arov .big2 { font-size: 40px; font-weight: 900; color: var(--gold); }
.arov p { margin: 2px 0; color: var(--dim); max-width: 330px; line-height: 1.5; }
.arov button { width: min(100%, 300px); margin: 4px 0; }
.arflash { position: absolute; top: 40%; left: 0; right: 0; text-align: center; font-size: 30px; font-weight: 900; color: var(--gold); text-shadow: 0 2px 6px #000; pointer-events: none; }
</style>`);
document.body.insertAdjacentHTML('beforeend', `
<section id="arcd" class="screen" hidden>
  <div class="top"><button class="small" data-go="hub">→ כל המשחקים</button></div>
  <h1 class="homeh1" style="font-size:34px">🕹️ משחקי ארקייד</h1>
  <p class="tag hometag">משחקים קלאסיים קצרים - שוברים שיאים ומטפסים בטבלה</p>
  <div class="argrid" id="arList"></div>
</section>
<section id="arcdPlay" class="screen" hidden>
  <div class="top"><button class="small xexit" id="arExit">→ חזרה</button><span class="pill" id="arName"></span><span class="pill">נקודות: <b id="arScore">0</b></span><span class="pill">שיא: <b id="arBest">0</b></span></div>
  <div class="arbox" id="arBox"><canvas id="arCv"></canvas><div class="arflash" id="arFlash" hidden></div><div class="arov" id="arOv"></div></div>
</section>
<section id="arcdBoard" class="screen" hidden>
  <div class="top"><button class="small" data-go="arcd">→ לארקייד</button><span class="pill" id="arbMe"></span></div>
  <h2 id="arbT"></h2>
  <div class="tabs2"><button id="arbTab-day" class="on">היום</button><button id="arbTab-all">כל הזמנים</button><button id="arbTab-co" hidden>🤝 ביחד</button></div>
  <p class="note" id="arbNote"></p>
  <div class="list" id="arbList"></div>
</section>`);
document.querySelectorAll('#arcd [data-go], #arcdBoard [data-go]').forEach((b) => { b.onclick = () => go(b.dataset.go); });
const arGame = (id) => AR_GAMES.find((x) => x.id === id);
// v2.08 (Tom): painted game icons (sheet-arcicons, cut by scratch cutarcicons.py) instead of the emoji
const arIco = (x, px) => `<img class="arico" src="ui/a-${x.id}.webp" alt="" style="width:${px}px;height:${px}px;vertical-align:middle;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))">`;
function arRenderList() {
  const B = arSt().best;
  $('arList').innerHTML = AR_GAMES.map((x) => `<button class="argame" data-ar="${x.id}"><span class="tr" data-arb="${x.id}" title="טבלה"><img src="ui/i-trophy.webp" alt="🏆" style="width:20px;height:20px;vertical-align:-4px"></span><span class="e">${arIco(x, 56)}</span><span class="gon zero arpl" data-on="arc:${x.id}" title="משחקים עכשיו" hidden><i></i><span>0</span></span><b>${x.name}</b><small>${B[x.id] ? 'השיא שלך: ' + B[x.id] : 'עוד לא שיחקתם'}</small></button>`).join('');
  if (typeof presPaint === 'function') presPaint();   // v2.10: how many play each game now (from the presence beats)
}
$('arList').addEventListener('click', (e) => {
  const tb = e.target.closest('[data-arb]'); if (tb) { AR.board = tb.dataset.arb; go('arcdBoard'); return; }
  const b = e.target.closest('[data-ar]'); if (b) arOpen(b.dataset.ar);
});
function arRender(id) {
  if (id === 'arcd') { arStop(); if (typeof scStop === 'function') scStop(); arRenderList(); }
  if (id === 'arcdBoard') arRenderBoard();
  if (id === 'arcdCo') { arStop(); scStop(); $('scName').value = S.name || ''; $('scName').hidden = !!S.name; $('scMsgT').textContent = ''; }
}

// ---------- one game on the screen ----------
function arFit() {
  const g = AR.g, box = $('arBox'), cv = $('arCv');
  if (!g || !box.clientWidth) return;
  const k = Math.min((box.clientWidth - 4) / g.w, (box.clientHeight - 4) / g.h), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.style.width = g.w * k + 'px'; cv.style.height = g.h * k + 'px';
  cv.width = Math.round(g.w * k * dpr); cv.height = Math.round(g.h * k * dpr);
  AR.k = k; AR.dpr = dpr;
}
addEventListener('resize', () => { if (!$('arcdPlay').hidden) { arFit(); arDraw(); } });
function arOverlay(html) { $('arOv').innerHTML = html; $('arOv').hidden = !html; }
function arOpen(id) {
  const g = arGame(id); if (!g) return;
  arStop(); AR.g = g; AR.score = 0; AR.mode = '';
  arArt(); ['ui/arc3.webp', 'bg-arc-pong.webp', 'bg-arc-space.webp', 'bg-arc-sky.webp'].forEach(arPic);   // load the painted pieces early
  $('arName').innerHTML = arIco(g, 24); $('arName').title = g.name; $('arScore').textContent = '0'; $('arBest').textContent = arSt().best[id] || 0;
  show('arcdPlay'); arFit();
  g.init(arApi(), (g.modes && g.modes[0][0]) || ''); arDraw();
  const btns = g.modes ? g.modes.map(([m, t]) => `<button class="big" data-arm="${m}">${t}</button>`).join('') : '<button class="big" data-arm="">▶ התחלה</button>';
  arOverlay(`<div>${arIco(g, 84)}</div><h2>${g.name}</h2><p>${g.desc}</p>${btns}<button data-arboard>🏆 טבלת שיאים</button>`);
}
$('arOv').addEventListener('click', (e) => {
  const m = e.target.closest('[data-arm]'); if (m) { if (m.dataset.arm === 'coop') { if (!S.name) toast('קודם כותבים שם'); go('arcdCo'); return; } return arStart(m.dataset.arm); }
  if (e.target.closest('[data-scre]')) { scRematch(); return; }
  const bb = e.target.closest('[data-arboard]'); if (bb) { AR.board = AR.g.id; if (bb.dataset.arboard === 'co') AR.tab = 'co'; arStop(); go('arcdBoard'); return; }
  if (e.target.closest('[data-arback]')) { go('arcd'); return; }
});
function arApi() {
  return {
    setScore: (s) => { AR.score = s; $('arScore').textContent = s; },
    end: (s, text) => arEnd(s, text),
    flash: (t) => { const f = $('arFlash'); f.textContent = t; f.hidden = false; clearTimeout(f.t); f.t = setTimeout(() => { f.hidden = true; }, 1100); },
  };
}
function arStart(mode) {
  const g = AR.g; AR.mode = mode; AR.score = 0; $('arScore').textContent = '0';
  g.init(arApi(), mode); arOverlay('');
  AR.run = true; AR.last = performance.now();
  cancelAnimationFrame(AR.raf); AR.raf = requestAnimationFrame(arLoop);
}
function arStop() { AR.run = false; cancelAnimationFrame(AR.raf); }
function arLoop(now) {
  if (!AR.run) return;
  if ($('arcdPlay').hidden) { arStop(); return; }
  const dt = Math.min(0.05, (now - AR.last) / 1000); AR.last = now;
  if (document.visibilityState === 'visible') AR.g.update(dt);
  arDraw();
  if (AR.run) AR.raf = requestAnimationFrame(arLoop);
}
function arDraw() {
  const g = AR.g, cv = $('arCv'); if (!g || !cv.width) return;
  const x = cv.getContext('2d'); x.setTransform(AR.k * AR.dpr, 0, 0, AR.k * AR.dpr, 0, 0); g.draw(x);
}
function arEnd(score, text) {
  if (!AR.run) return;
  arStop(); arDraw();
  const g = AR.g, st = arSt(), co = AR.mode === 'coop', key = g.id + (co ? 'co' : ''), ranked = score != null && AR.mode !== 'two';
  let rec = false, prev = 0;
  if (ranked && score > 0) {
    prev = st.best[key] || 0; rec = score > prev;
    if (rec) st.best[key] = score;
    save();
    const m = { s: score, n: S.name || '', d: todayNo() };
    if (co && AC && AC.mate) { m.n = nm16(scMe()) + ' + ' + AC.mate.n; m.p = [S.fb.u, AC.mate.u].sort().join('|'); }
    S.pend.push({ tp: 'sharc-' + key, m }); flush();
    // v99: a personal best may break another player's record -> a system message to them (co-op: one phone of the pair sends)
    if (rec && (!co || (m.p && m.p.split('|')[0] === S.fb.u))) recCheck('sharc-' + key, score, prev, g.ico + ' ' + g.name + (co ? ' (ביחד)' : ''), m.n, co);
  }
  $('arBest').textContent = st.best[key] || 0;
  const again = co ? '<button class="big" data-scre>🤝 עוד משחק ביחד</button><button data-arm="">▶ לבד</button>'
    : g.modes ? g.modes.map(([m, t]) => `<button class="${m === AR.mode ? 'big' : ''}" data-arm="${m}">🔁 ${t}</button>`).join('') : '<button class="big" data-arm="">🔁 עוד משחק</button>';
  arOverlay((rec && score > 0 ? '<img src="ui/p-victory.webp" alt="" style="height:90px">' : '') + `<h2>${text ? esc(text) : 'נגמר!'}</h2>` + (ranked ? `<div class="big2">${score}</div><p>${rec && score > 0 ? '🏆 שיא חדש' + (co ? ' לזוג!' : '!') : (co ? 'השיא שלך ביחד: ' : 'השיא שלך: ') + (st.best[key] || 0)}</p>` : '') +
    again + (ranked ? `<button data-arboard${co ? '="co"' : ''}>🏆 טבלת שיאים</button>` : '') + '<button data-arback>→ לכל משחקי הארקייד</button>');
  if (typeof afterGameAd === 'function') afterGameAd();
}
$('arExit').onclick = () => { arStop(); go('arcd'); };
// touch / mouse: tap, swipe, drag, long press (one handler for every game)
(() => {
  const cv = $('arCv'), P = new Map();
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / AR.k, y: (e.clientY - r.top) / AR.k }; };
  cv.addEventListener('pointerdown', (e) => {
    if (!AR.run) return;
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
    const p = pos(e), g = AR.g; P.set(e.pointerId, { x0: p.x, y0: p.y, t: Date.now(), long: false });
    if (g.onDown) g.onDown(p.x, p.y, e.pointerId);
    const me = P.get(e.pointerId);
    me.lt = setTimeout(() => { if (P.get(e.pointerId) === me && g.onLong && AR.run) { me.long = true; g.onLong(me.x0, me.y0); try { if (navigator.vibrate) navigator.vibrate(25); } catch (x) { /* ok */ } } }, 450);
  });
  cv.addEventListener('pointermove', (e) => {
    const me = P.get(e.pointerId); if (!me || !AR.run) return;
    const p = pos(e); if (Math.hypot(p.x - me.x0, p.y - me.y0) > 12) clearTimeout(me.lt);
    if (AR.g.onMove) AR.g.onMove(p.x, p.y, e.pointerId);
    if (AR.g.swipeLive && AR.g.onSwipe) {   // steer while dragging, finger down (snake, cross): every 22 px = one swipe
      const ax = me.ax ?? me.x0, ay = me.ay ?? me.y0, dx = p.x - ax, dy = p.y - ay;
      if (Math.hypot(dx, dy) > 22) { me.sw = true; me.ax = p.x; me.ay = p.y; AR.g.onSwipe(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u')); }
    }
  });
  const up = (e) => {
    const me = P.get(e.pointerId); if (!me) return;
    P.delete(e.pointerId); clearTimeout(me.lt);
    if (AR.g && AR.g.onUp) AR.g.onUp(e.pointerId);   // every lift (also a cancel or a long press)
    if (!AR.run || e.type !== 'pointerup' || me.long || me.sw) return;
    const p = pos(e), dx = p.x - me.x0, dy = p.y - me.y0, g = AR.g;
    if (Math.hypot(dx, dy) > 24 && g.onSwipe) g.onSwipe(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u'));
    else if (Math.hypot(dx, dy) <= 24 && g.onTap) g.onTap(me.x0, me.y0);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (e) => {
    if ($('arcdPlay').hidden || !AR.run) return;
    const d = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd' }[e.key], g = AR.g;
    if (d && g.onSwipe) { e.preventDefault(); g.onSwipe(d); }
    else if (d && g.nudge) { e.preventDefault(); g.nudge(d); }
    else if (d && g.onMove && (d === 'l' || d === 'r')) { e.preventDefault(); const p = g.id === 'pong' ? g.bot : g; const nx = (p.x || 180) + (d === 'r' ? 30 : -30); g.onMove(nx, g.h - 10); }
    else if (e.key === ' ' && (g.onTap || g.onDown)) { e.preventDefault(); (g.onTap || g.onDown).call(g, g.w / 2, g.h / 2); }
  });
})();

// ---------- leaderboards ----------
async function arRenderBoard() {
  const g = arGame(AR.board) || AR_GAMES[0];
  if (AR.tab === 'co' && g.id !== 'waves') AR.tab = 'day';
  $('arbTab-co').hidden = g.id !== 'waves';
  ['day', 'all', 'co'].forEach((t) => $('arbTab-' + t).classList.toggle('on', AR.tab === t));
  $('arbT').textContent = '🏆 ' + g.ico + ' ' + g.name;
  $('arbList').innerHTML = '<div class="lbrow"><span class="t">טוענים...</span></div>';
  const tab = AR.tab, d = todayNo(), co = tab === 'co';
  await namesLoad();
  const msgs = await lbRead('sharc-' + g.id + (co ? 'co' : ''));
  if (tab !== AR.tab || g !== (arGame(AR.board) || AR_GAMES[0])) return;
  if (!msgs) { $('arbList').innerHTML = '<div class="lbrow"><span class="t">אין חיבור לאינטרנט</span></div>'; return; }
  const P = new Map();
  for (const o of msgs) {
    if (!(+o.s > 0 && +o.s < 1e7) || (tab === 'day' && +o.d !== d)) continue;
    const id = co ? String(o.p || o.u) : o.u, x = P.get(id);
    if (!x || +o.s > x.v) P.set(id, { u: o.u, id, v: +o.s, n: String(o.n || '').slice(0, co ? 40 : 16) });
  }
  const mine = (x) => (co ? x.id.split('|').includes(S.fb.u) : x.u === S.fb.u);
  const rows = [...P.values()].map((x) => ({ ...x, n: x.n || 'שחקן' })).sort((a, b) => b.v - a.v), meI = rows.findIndex(mine);
  $('arbMe').textContent = meI >= 0 ? 'המקום שלך: ' + (meI + 1) + ' מתוך ' + rows.length : rows.length + (co ? ' זוגות' : ' שחקנים');
  $('arbNote').textContent = co ? 'השיא של כל זוג ששיחק ביחד אונליין' : tab === 'day' ? 'השיא של כל שחקן היום' : 'השיא של כל שחקן מכל הזמנים';
  const row = (x, i) => `<div class="lbrow ${mine(x) ? 'me' : ''}"><span class="n">${MEDAL[i] || i + 1}</span><span class="t">${esc(co ? x.n : boardName(x))}${mine(x) ? ' (אתם)' : ''}</span><span class="v">${x.v}</span></div>`;
  $('arbList').innerHTML = rows.slice(0, 50).map(row).join('') + (meI >= 50 ? row(rows[meI], meI) : '') || '<div class="lbrow"><span class="t">עוד אין תוצאות - היו הראשונים!</span></div>';
}
['day', 'all', 'co'].forEach((t) => { $('arbTab-' + t).onclick = () => { AR.tab = t; arRenderBoard(); }; });

// ---------- 🤝 קרב יריות ביחד (v92): the room ----------
// Two topics per room so each phone downloads only the other one's news: /t/shsc-<code>a (the host writes),
// /t/shsc-<code>b (the guest writes). a: {ty:'host', n} then {ty:'start', g: guest u, at: server ms}; b: {ty:'join', n}.
// Then both: {ty:'p', ...} 5 times a second (see the game). Live stream (EventSource), a slow poll as a backup.
// Invite gm 'sc' (inbox), link #sc=CODE. Scores /t/sharc-wavesco {s, n: 'A + B', p: the pair, d}.
let AC = null;
const scNow = () => Date.now() + (CLK.off || 0);
const scMe = () => nm16((S.name || '').trim() || 'שחקן');
function scRoom() { return AC && AC.host && AC.st === 'wait' && !AC.dead ? { code: AC.code, gm: 'sc', g: 0 } : null; }
function scBusy() { return !!(AC && !AC.dead && AC.st === 'play' && AR.run); }
function scStop() {
  if (!AC) return;
  const a = AC; a.dead = true; AC = null;
  clearTimeout(a.poll); clearTimeout(a.to); clearInterval(a.cnt); if (a.es) try { a.es.close(); } catch (e) { /* ok */ }
}
async function scSend(o) { const a = AC; if (!a || a.dead) return false; return !!(await post(a.mine, o)); }
function scListen(a) {
  const take = (k, m) => {
    if (a.dead || AC !== a || !m || typeof m.m !== 'string' || a.seen.has(k)) return;
    a.seen.add(k); if (k > a.pk) a.pk = k;
    let o; try { o = JSON.parse(m.m); } catch (e) { return; }
    if (!o || typeof o !== 'object' || m.u === a.me) return;
    o.u = String(m.u || ''); scTake(a, o, Math.max(0, scNow() - (+m.t || scNow())));
  };
  const poll = async (ms) => {   // only what came after the newest message this phone has
    if (a.dead) return;
    try {
      const r = await fbCall('/t/' + a.theirs + '.json?orderBy=%22%24key%22' + (a.pk ? '&startAt=%22' + encodeURIComponent(a.pk) + '%22' : ''));
      if (r.ok) { const j = (await r.json()) || {}; Object.keys(j).sort().forEach((k) => take(k, j[k])); }
    } catch (e) { /* next round */ }
    a.poll = setTimeout(() => poll(ms), ms);
  };
  if (!window.EventSource || window.SHAL_FETCH) { poll(window.SHAL_FETCH ? 150 : 400); return; }
  a.poll = setTimeout(() => poll(4000), 4000);   // a backup next to the live stream
  fbTok().then((tok) => {
    if (a.dead) return;
    const es = a.es = new EventSource(FB.db + '/t/' + a.theirs + '.json?auth=' + encodeURIComponent(tok));
    const on = (e) => {
      try {
        const d = JSON.parse(e.data);
        if (!d || !d.data) return;
        if (d.path === '/') Object.keys(d.data).sort().forEach((k) => take(k, d.data[k]));
        else take(d.path.slice(1).split('/')[0], d.data);
      } catch (x) { /* skip */ }
    };
    es.addEventListener('put', on); es.addEventListener('patch', on);
    es.addEventListener('auth_revoked', () => { es.close(); a.es = null; fbTok(true).then(() => { if (!a.dead) scListen(a); }); });
  }).catch(() => poll(400));
}
function scTake(a, o, age) {
  if (o.ty === 'host' && !a.host && !a.hostSeen) {
    a.hostSeen = o; clearTimeout(a.to);
    post(a.mine, { ty: 'join', n: scMe() });
    scWait('⏳ מצטרפים ל' + nm16(o.n), 'עוד רגע מתחילים...', '');
  } else if (o.ty === 'join' && a.host && a.st === 'wait') {
    a.st = 'starting'; a.mate = { u: o.u, n: nm16(o.n) };
    const at = scNow() + 3500;
    post(a.mine, { ty: 'start', g: o.u, at });
    scBegin(a, at);
  } else if (o.ty === 'start' && !a.host && a.st === 'wait') {
    if (o.g !== a.me) { scMsg('מישהו אחר כבר הצטרף לחדר הזה'); return; }
    a.st = 'starting'; a.mate = { u: o.u, n: nm16(a.hostSeen ? a.hostSeen.n : 'שותף') };
    scBegin(a, +o.at || scNow() + 2000);
  } else if (o.ty === 'p' && a.st === 'play' && AR.run && AR.mode === 'coop' && AR.g && AR.g.onNet) AR.g.onNet(o, age);
}
function scBegin(a, at) {
  if (AC !== a) return;
  arOpen('waves');
  arOverlay(`<div style="font-size:50px">🤝</div><h2>${esc(scMe())} + ${esc(a.mate.n)}</h2><p>מפילים את הגלים ביחד - הניקוד משותף. לכל אחד 3 פגיעות, וממשיכים עד ששניכם בחוץ.</p><p style="font-size:22px">מתחילים בעוד <b id="scCnt">3</b></p>`);
  a.cnt = setInterval(() => {
    if (AC !== a) { clearInterval(a.cnt); return; }
    const s = Math.ceil((at - scNow()) / 1000);
    if ($('scCnt')) $('scCnt').textContent = Math.max(1, s);
    if (s <= 0) { clearInterval(a.cnt); a.st = 'play'; arStart('coop'); }
  }, 100);
}
async function scHost(code, title, text) {
  scStop();
  const a = AC = { code: code || rid(5), host: true, me: S.fb.u, st: 'wait', seen: new Set(), pk: '', dead: false };
  a.mine = 'shsc-' + a.code + 'a'; a.theirs = 'shsc-' + a.code + 'b';
  scWait(title || '🤝 חדר קרב יריות', text || 'שלחו לחבר את הקוד או את הקישור, או הזמינו מי שמחובר עכשיו. מתחילים ברגע שהוא נכנס.', a.code);
  const ok = await post(a.mine, { ty: 'host', n: scMe() });
  if (AC !== a) return null;
  if (!ok) { scMsg('אין חיבור לאינטרנט - נסו שוב'); return null; }
  scListen(a);
  return a;
}
function scJoinCode(code, ms, title) {
  code = String(code || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{5}$/.test(code)) { scMsg('הקוד הוא 5 תווים'); return; }
  if (!S.name) { scMsg('קודם כותבים שם'); return; }
  scStop();
  const a = AC = { code, host: false, me: S.fb.u, st: 'wait', seen: new Set(), pk: '', dead: false, mine: 'shsc-' + code + 'b', theirs: 'shsc-' + code + 'a' };
  scWait(title || '⏳ מצטרפים...', 'מתחברים לחדר ' + code, '');
  scListen(a);
  a.to = setTimeout(() => { if (AC === a && !a.hostSeen) scMsg(ms ? 'השותף לא חזר למשחק נוסף' : 'החדר ' + code + ' לא נמצא או שכבר נסגר'); }, ms || 9000);
}
const scNext = (code) => code.split('').map((c, i) => VS.ABC[(VS.ABC.indexOf(c) + 7 + i) % VS.ABC.length]).join('');   // the rematch room: the same on both phones
function scRematch() {
  const a = AC;
  if (!a || !a.mate) { go('arcdCo'); return; }
  const code = scNext(a.code), n = a.mate.n, host = a.host;
  if (host) scHost(code, '⏳ מחכים ל' + n + '...', 'עוד משחק ביחד - מתחילים כש' + n + ' לוחץ/ת גם');
  else scJoinCode(code, 60000, '⏳ מחכים ל' + n + '...');
}
async function scInvite(u, n) {
  if (!S.name) return toast('קודם בוחרים שם');
  if (typeof chatClose === 'function') chatClose();
  const a = await scHost('', '⏳ הזמנה לקרב יריות ביחד', 'יוצרים חדר...');
  if (!a) return;
  const ok = await post('shin-' + u, { ty: 'inv', gm: 'sc', n: S.name, code: a.code });
  if (AC !== a) return;
  scWait('⏳ הזמנת את ' + nm16(n), ok ? 'ההזמנה הופיעה אצלו/ה במשחק. ממתינים לתשובה...' : 'ההזמנה לא נשלחה - אפשר לשלוח את הקוד', a.code);
}
document.body.insertAdjacentHTML('beforeend', `
<section id="arcdCo" class="screen" hidden>
  <div class="top"><button class="small" id="scBack">→ לקרב יריות</button></div>
  <h2>🤝 קרב יריות ביחד</h2>
  <p class="note">שני מטוסים נגד אותם גלים, כל אחד בטלפון שלו. הניקוד משותף, ויש טבלת שיאים לזוגות.</p>
  <input class="ans" id="scName" maxlength="16" dir="auto" placeholder="השם שלכם במשחק">
  <p class="fb" id="scMsgT"></p>
  <button class="big" id="scInvOn">🟢 הזמנת חבר שמחובר עכשיו</button>
  <button id="scRoom">🔗 פתיחת חדר עם קוד</button>
  <div class="row"><input class="ans" id="scCode" maxlength="5" placeholder="קוד חדר" style="direction:ltr;text-transform:uppercase;flex:1;min-width:0"><button id="scJoin">הצטרפות</button></div>
</section>
<section id="arcdWait" class="screen" hidden>
  <div class="top"><button class="small" id="scwBack">✖ ביטול</button></div>
  <h2 id="scwTitle" style="text-align:center"></h2>
  <p id="scwText" style="text-align:center"></p>
  <div class="code" id="scwCode" hidden></div>
  <button id="scwShare" hidden>📤 שליחת קישור</button>
  <button class="big" id="scwInv" hidden>📨 הזמנת חבר שמחובר עכשיו</button>
</section>`);
function scWait(title, text, code) {
  $('scwTitle').textContent = title; $('scwText').textContent = text;
  $('scwCode').textContent = code; $('scwCode').hidden = !code; $('scwShare').hidden = !code; $('scwInv').hidden = !code;
  if ($('arcdWait').hidden) go('arcdWait');
}
function scMsg(t) { scStop(); go('arcdCo'); $('scMsgT').textContent = t; }
$('scBack').onclick = () => arOpen('waves');
$('scName').onchange = () => { const err = setName($('scName').value); if (err) { toast(err); $('scName').value = S.name || ''; } };
$('scInvOn').onclick = () => { if (!S.name) return toast('קודם כותבים שם'); chatOpen('on'); };
$('scRoom').onclick = () => { if (!S.name) return toast('קודם כותבים שם'); scHost(); };
$('scJoin').onclick = () => scJoinCode($('scCode').value);
$('scCode').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('scJoin').click(); });
$('scwBack').onclick = () => { scStop(); go('arcdCo'); };
$('scwInv').onclick = () => chatOpen('on');
$('scwShare').onclick = async () => {
  const code = $('scwCode').textContent, link = location.origin + location.pathname + '#sc=' + code;
  const text = '🚀 בואו לשחק איתי קרב יריות ביחד! קוד החדר: ' + code + '\n' + link;
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('הקישור הועתק'); } catch (e) { prompt('העתיקו:', text); }
};
setInterval(() => { if (AC && $('arcdWait').hidden && $('arcdPlay').hidden) scStop(); }, 2000);   // left the room some other way
