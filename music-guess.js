// ציר השירים, the bonus (28 Dec 2026, a player's request): is a typed guess the song's name / one of its singers / its year?
// English names may be typed in Hebrew letters (Queen = קווין): both are turned into the same consonant code and compared.
// Pure functions (no page needed); every phone in the room runs them on the same text and gets the same answer.
'use strict';
const mgClean = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05c7]/g, '')
  .replace(/[׳'`’‘]/g, "'").replace(/[״"“”„]/g, '').replace(/ß/g, 'ss').replace(/ø/g, 'o').replace(/\$/g, 's').replace(/&/g, ' and ')
  .replace(/[ךםןףץ]/g, (c) => ({ ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' })[c]);
const mgFlat = (s) => mgClean(s).replace(/'/g, '').replace(/[^a-z0-9א-ת\u0400-\u04ff]+/g, ' ').trim().replace(/^the /, '');
function mgCode(s) {   // consonants only: classes K G T S B P L M N R, digits stay
  let t = ' ' + mgClean(s).replace(/[^a-z0-9א-ת' ]+/g, ' ') + ' ';
  t = t.replace(/ the /g, ' ').replace(/ דה (?=.)/g, ' ');
  // Hebrew
  t = t.replace(/[גז]'/g, 'G').replace(/צ'/g, 'S').replace(/ת'/g, 'T').replace(/ד'/g, 'T')
    .replace(/[כקח]/g, 'K').replace(/ג/g, 'G').replace(/[דטת]/g, 'T').replace(/[סשצז]/g, 'S').replace(/ב/g, 'B').replace(/פ/g, 'P')
    .replace(/ל/g, 'L').replace(/מ/g, 'M').replace(/נ/g, 'N').replace(/ר/g, 'R').replace(/[אהוע]/g, '').replace(/י/g, '');
  // English
  t = t.replace(/'/g, '').replace(/ kn/g, ' n').replace(/ wr/g, ' r').replace(/ps(?=y)/g, 's').replace(/tion/g, 'sn').replace(/sch/g, 's').replace(/tch/g, 's').replace(/ck/g, 'k').replace(/ch(?=r)/g, 'k').replace(/ch/g, 's').replace(/sh/g, 's').replace(/ph/g, 'p')
    .replace(/igh/g, 'i').replace(/gh(?=t)/g, '').replace(/th/g, 't').replace(/wh/g, 'w').replace(/qu/g, 'k').replace(/x/g, 'ks').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/q/g, 'k')
    .replace(/dg/g, 'g').replace(/j/g, 'g').replace(/k/g, 'K').replace(/g/g, 'G').replace(/[dt]/g, 'T').replace(/[sz]/g, 'S').replace(/[bv]/g, 'B').replace(/[pf]/g, 'P')
    .replace(/l/g, 'L').replace(/m/g, 'M').replace(/n/g, 'N').replace(/r/g, 'R').replace(/[aeiouywh]/g, '');
  return t.replace(/\s+/g, '').replace(/([A-Z])\1+/g, '$1');
}
function mgLev(a, b) {
  let p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
  return p[b.length];
}
// short names whose consonants say too little (as mgFlat writes them)
const MG_AKA = { abba: ['אבבא', 'אבא'], oasis: ['אואזיס', 'אואסיס'], 'ac dc': ['איי סי די סי', 'אי סי די סי', 'אייסי דיסי'], u2: ['יו 2', 'יו טו', 'יוטו'], netta: ['נטע ברזילי', 'נטע'],
  'elvis presley': ['אלביס'], 'a ha': ['אהה', 'אה הא', 'א הא'], sia: ['סיה', 'סיאה'], dido: ['דידו'], 'jay z': ['גיי זי', 'גיי זד'], eve: ['איב'], muse: ['מיוז'], rem: ['אר אי אם'], 'r e m': ['אר אי אם'], inxs: ['אינקסס', 'אין אקסס'], bts: ['בי טי אס'], doja: ['דוגה'],
  ymca: ['ווי אם סי איי', 'וואי אם סי איי'], hello: ['הלו'], hey: ['היי'], ya: ['יה'], halo: ['היילו'], yeah: ['יה', 'יאה'], aha: ['אהה'], him: ['הים'], who: ['הו'], toto: ['טוטו'], yes: ['יס'], aqua: ['אקווה', 'אקוה'],
  avicii: ['אביצי', 'אביציי'], 'ne yo': ['ני יו', 'נייו'], willow: ['ווילו', 'וילו'], daya: ['דאיה'], sza: ['סיזה', 'סזה'], raye: ['ריי'], layla: ['ליילה', 'לילה'], 'mamma mia': ['מאמא מיה', 'ממה מיה', 'מאמה מיה'],
  rio: ['ריו'], one: ['וואן'], yellow: ['ילו', 'ייאלו'], 'hey ya': ['היי יה', 'היי יא'], low: ['לואו', 'לאו'], baby: ['בייבי'], toy: ['טוי'], 'i wish': ['איי וויש', 'אי וויש'] };
const mgHeb = (s) => /[א-ת]/.test(s), mgLat = (s) => /[a-z]/i.test(s);
function mgSame(guess, name) {   // the same name? small typos are fine; Hebrew letters for an English name (or the other way) too
  const g = mgFlat(guess), n = mgFlat(name);
  if (!g || !n) return false;
  if (g === n) return true;
  const gj = g.replace(/ /g, ''), nj = n.replace(/ /g, '');
  if (gj === nj) return true;
  if (Math.min(gj.length, nj.length) >= 4 && mgLev(gj, nj) <= (nj.length >= 12 ? 3 : nj.length >= 7 ? 2 : 1)) return true;
  if (mgHeb(g) && mgHeb(n)) { const v = (x) => x.replace(/[וי]/g, ''); return v(gj).length >= 3 && v(gj) === v(nj); }
  if (mgHeb(g) === mgHeb(n) && mgLat(g) === mgLat(n)) return false;
  if ((MG_AKA[n] || []).includes(g)) return true;
  const b = mgCode(name);
  for (const x of [guess, String(guess).replace(/(^|\s)ו(?!ו)/g, '$1ב').replace(/([א-ת])וו/g, '$1ב')]) {   // ויוה = Viva, נירוונה = Nirvana: such a ו may be a V
    const a = mgCode(x);
    if (!a || !b) continue;
    if (a === b && a.length >= 2) return true;
    if (Math.min(a.length, b.length) >= 4 && mgLev(a, b) <= (b.length >= 9 ? 2 : b.length >= 5 ? 1 : 0)) return true;
  }
  return false;
}
function mgTitles(t) {   // the ways to say a title: without the brackets, only the brackets, before " - "
  const out = [t], base = t.replace(/\s*[([][^)\]]*[)\]]\s*/g, ' ').trim();
  if (base) out.push(base);
  for (const m of t.matchAll(/[([]([^)\]]*)[)\]]/g)) if (m[1].length > 5 && !/feat|ft\.|with |remaster|version|mix|mono|live|from |edit/i.test(m[1])) out.push(m[1]);
  for (const x of out.slice()) { const i = x.search(/\s[-–]\s|\.\.\.\//); if (i > 2) out.push(x.slice(0, i)); const j = x.search(/,\s*pt\.?\s|\s*\/\s*/i); if (j > 2) out.push(x.slice(0, j)); }
  return [...new Set(out)];
}
function mgTitle(guess, title) {
  const g = mgFlat(guess); if (g.length < 1) return false;
  for (const t of mgTitles(title)) {
    if (mgSame(guess, t)) return true;
    const n = mgFlat(t);   // most of a long name is enough: "another brick in the" ...
    if (g.length >= 8 && g.split(' ').length >= 2 && n.startsWith(g) && g.length >= n.length * 0.55) return true;
    const a = mgCode(guess), b = mgCode(t);
    if (mgHeb(g) !== mgHeb(n) && a.length >= 6 && b.startsWith(a) && a.length >= b.length * 0.6) return true;
  }
  return false;
}
function mgArtists(a) {   // every singer of the song (one of a duet is enough)
  const out = [a];
  for (const p of a.split(/\s*,\s*|\s+(?:&|feat\.?|ft\.?|x|with|and)\s+|\s+ו(?=[א-תA-Z])|\s+עם\s+/i)) if (p && p.trim().length > 1) out.push(p.trim());
  return [...new Set(out)];
}
function mgArtist(guess, artist) {
  if (mgFlat(guess).length < 2) return false;
  for (const a of mgArtists(artist)) {
    if (mgSame(guess, a)) return true;
    const w = a.split(/\s+/);   // the family name alone: ג׳קסון, Presley, איינשטיין
    if (w.length === 2 && mgFlat(w[1]).length >= 4 && (mgFlat(guess).length >= 4) && mgSame(guess, w[1])) return true;
  }
  return false;
}
const mgYear = (guess, y) => { const m = String(guess || '').match(/\d{4}/); return !!m && +m[0] === y; };
if (typeof module !== 'undefined') module.exports = { mgTitle, mgArtist, mgYear, mgCode, mgArtists, mgTitles, mgSame };
