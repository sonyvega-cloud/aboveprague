// Otevírací doby ve tvaru z OpenStreetMap: co je otevřené teď, do kdy, a kdy se otevře. Všechno v pražském čase, i když je telefon jinde.
// Čemu nerozumí, to vrátí jako neznámé (null), nikdy nehádá. Porovnání s knihovnou opening_hours: zkoušky hodiny.mjs.
const D = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'], MS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DEN = 864e5;
const PRG = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Prague', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
// pražský čas jako číslo, se kterým se počítá jako s UTC
export const praha = (d = new Date()) => { const p = {}; for (const x of PRG.formatToParts(d)) p[x.type] = +x.value; return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) };
const velNed = r => { const a = r % 19, b = r / 100 | 0, c = r % 100, d = b >> 2, e = b % 4, g = (8 * b + 13) / 25 | 0, h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, n = h + l - 7 * m + 114; return Date.UTC(r, (n / 31 | 0) - 1, n % 31 + 1) };
const klic = t => new Date(t).toISOString().slice(5, 10), SV = new Set(['01-01', '05-01', '05-08', '07-05', '07-06', '09-28', '10-28', '11-17', '12-24', '12-25', '12-26']);
export const svatek = t => { const d = Math.floor(t / DEN) * DEN, v = velNed(new Date(d).getUTCFullYear()); return SV.has(klic(d)) || d === v - 2 * DEN || d === v + DEN };
// dny, kdy musí mít obchody nad 200 m² zavřeno (zákon 223/2016 Sb.); 24. prosince od poledne
const ZAK = new Set(['01-01', '05-08', '09-28', '10-28', '12-25', '12-26']);
export const zakaz = t => { const d = Math.floor(t / DEN) * DEN, k = klic(d); return ZAK.has(k) || d === velNed(new Date(d).getUTCFullYear()) + DEN || k === '12-24' && t - d >= 432e5 };

const dny = s => { const o = { d: new Set, ph: false }; for (const q of s.split(',')) { if (q === 'PH') { o.ph = true; continue } const [a, b = a] = q.split('-'), i = D.indexOf(a), j = D.indexOf(b); if (i < 0 || j < 0) return null; for (let k = i; ; k = (k + 1) % 7) { o.d.add(k); if (k === j) break } } return o };
const mesice = s => { const o = []; let po = null; for (const q of s.split(',')) { const m = q.match(/^([A-Z][a-z]{2})(?: (\d\d?))?(?:-(?:([A-Z][a-z]{2})(?: (\d\d?))?|(\d\d?)))?$/); if (!m) return null; const a = MS.indexOf(m[1]); po = m[3] ? MS.indexOf(m[3]) : a; if (a < 0 || po < 0) return null; const od = a * 100 + +(m[2] || 1), d = po * 100 + +(m[3] ? m[4] || 31 : m[5] || m[2] || 31); o.push([od, d]) } return o };
const casy = s => { const o = []; for (const q of s.split(',')) { const m = q.match(/^(\d\d?):(\d\d)-(\d\d?):(\d\d)$/); if (!m) return null; const a = +m[1] * 60 + +m[2]; let b = +m[3] * 60 + +m[4]; if (a >= 1440 || b > 2880) return null; if (b <= a) b += 1440; o.push([a, b]) } return o };
const MR = '[A-Z][a-z]{2}(?: \\d\\d?(?![\\d:]))?(?:-(?:[A-Z][a-z]{2}(?: \\d\\d?(?![\\d:]))?|\\d\\d?))?', DR = '(?:Mo|Tu|We|Th|Fr|Sa|Su|PH)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?', RE = new RegExp(`^(?:((?!Mo|Tu|We|Th|Fr|Sa|Su)${MR}(?:,(?!Mo|Tu|We|Th|Fr|Sa|Su)${MR})*):? ?)?(${DR}(?:,${DR})*)?:? ?(off|closed|[\\d:,-]+)?$`), mez = new Map;
export const pravidla = s => {
  if (mez.has(s)) return mez.get(s); let v = [];
  const c = s.trim().replace(/[–—]/g, '-').replace(/\bOff\b/g, 'off').replace(/\s*-\s*/g, '-').replace(/\s*,\s*/g, ',').replace(/\s+/g, ' ').replace(/ open\b/g, '');
  if (c === '24/7') v = [{ c: [[0, 1440]] }]; else if (!c || /["|[\]+()]/.test(c)) v = null; else for (const cast of c.split(/\s*;\s*/)) { if (!cast) continue;
    let prvni = true; for (const q of cast.replace(/(\d:\d\d|off),(?=[A-Z])/g, '$1#').split('#')) { const m = q.trim().match(RE); if (!m || !m[3]) { v = null; break } const o = { dal: !prvni && !/off|closed/.test(m[3]) }; prvni = false; if (m[1] && !(o.m = mesice(m[1])) || m[2] && !(o.d = dny(m[2])) || !(o.c = /off|closed/.test(m[3]) ? [] : casy(m[3]))) { v = null; break } const z = v.at(-1); if (!m[1] && !m[2] && z?.c.length) Object.assign(o, { m: z.m, d: z.d, dal: true }); v.push(o) } if (!v) break }
  mez.set(s, v); return v };
// intervaly jednoho dne v minutách od půlnoci; ph = o svátku mluví výslovně
const den = (P, t) => { const d = new Date(t), w = d.getUTCDay(), md = d.getUTCMonth() * 100 + d.getUTCDate(), sv = svatek(t); let o = [], ph = false; for (const r of P) { if (r.m && !r.m.some(([a, b]) => a <= b ? md >= a && md <= b : md >= a || md <= b)) continue; const naPh = sv && r.d?.ph; if (r.d && !r.d.d.has(w) && !naPh) continue; if (naPh) ph = true; o = r.dal ? o.concat(r.c) : r.c } return { o, ph } };
// stav v čase t (číslo z praha()): { s: 'o' otevřeno | 'z' zavřeno, do, od (čísla jako t), non: nonstop, sv: svátek bez výslovné doby }
export const stav = (s, t) => {
  const P = pravidla(s); if (!P) return null; const d0 = Math.floor(t / DEN) * DEN, I = []; let sv = false;
  for (let i = -1; i < 9; i++) { const d = d0 + i * DEN, { o, ph } = den(P, d); if (i === 0) sv = svatek(d) && !ph; const q = svatek(d) && !ph; for (const [a, b] of o) I.push([d + a * 6e4, d + b * 6e4, q]) } I.sort((a, b) => a[0] - b[0]);
  let e = 0; for (const [a, b] of I) { if (a <= t && b > t) e = Math.max(e, b); else if (e && a <= e) e = Math.max(e, b) }
  if (e) return { s: 'o', do: e, non: e - t > 3 * DEN, sv }; const n = I.find(q => q[0] > t); return { s: 'z', od: n?.[0], odSv: n?.[2], sv } };
