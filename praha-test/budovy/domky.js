// menší domy (skupina C): tvar je z modelu města, tady se kreslí okna, přízemí, římsa a jeden až dva poznávací znaky.
// Domy jedné dlaždice jsou spojené do jedné sítě, aby mapa neměla stovky dalších objektů.
import { Dily } from './dily.js';
import { stit } from './spolecne.js';
import { cel, vikyr, veza } from './dilna.js';
import S from './domky-steny.js';
import { DOMY } from './domky-data.js';
import { SOCHY } from './domky-sochy.js';
const { max, min, abs, round, floor, cos, sin, PI, hypot } = Math, SKLO = '#36424d', Z = '#e0b04a', TM = '#4a3a30', CR = '#c65b3c';
// znamení na průčelí; r = poloměr, kreslí se o něco větší než ve skutečnosti, aby bylo vidět
const ZN = {
  hv: (F, q, y, r, c = Z) => { for (let i = 0; i < 8; i++) { const a = i * PI / 4; F.pl(q, [[cos(a + 1.57) * r * .3, y + sin(a + 1.57) * r * .3], [cos(a) * r, y + sin(a) * r], [cos(a - 1.57) * r * .3, y + sin(a - 1.57) * r * .3]], .3, c, 3) } },
  kr: (F, q, y, r, c = Z) => { F.kr(q, y, r, .24, c, 3); F.kr(q, y, r * .55, .32, '#7a4a30', 0) },
  sl: (F, q, y, r, c = Z) => { ZN.hv(F, q, y, r * 1.25, c); F.kr(q, y, r * .7, .4, c, 3) },
  zv: (F, q, y, r, c = Z) => { const P = (a, o = .28) => F.pl(q, a.map(([u, v]) => [u * r, y + v * r]), o, c, c === Z ? 3 : 0); P([[-.8, -.1], [.6, -.1], [.7, .45], [-.8, .4]]); P([[.45, .3], [.8, .2], [1.15, .55], [1.05, .95], [.6, .95]]); for (const u of [-.75, -.45, .2, .45]) P([[u, -.8], [u + .2, -.8], [u + .22, 0], [u, 0]]); P([[-.8, .3], [-.95, .9], [-1.15, .85], [-.95, .1]]) },
  je: (F, q, y, r, c = Z) => { ZN.zv(F, q, y, r, c); for (const k of [-1, 1]) F.pl(q, [[.75 * r, y + .9 * r], [.85 * r, y + .9 * r], [(.8 + k * .5) * r, y + 1.7 * r]], .3, c, 0) },
  pt: (F, q, y, r, c = Z) => { const P = a => F.pl(q, a.map(([u, v]) => [u * r, y + v * r]), .28, c, c === Z ? 3 : 0); P([[0, -.7], [.35, 0], [0, .7], [-.35, 0]]); P([[0, .3], [-1.1, .75], [-1, -.1], [-.2, -.2]]); P([[0, .3], [.2, -.2], [1, -.1], [1.1, .75]]); P([[-.2, .6], [.2, .6], [.25, 1], [-.05, 1.05]]) },
  ob: (F, q, y, r, c = '#8fa9b8') => { F.ob(q, y - r * 1.15, r * 1.8, r * 2.3, .14, Z, 3); F.ob(q, y - r, r * 1.5, r * 2, .2, c, 0); F.kr(q, y + r * .35, r * .32, .26, '#f0d2b0', 0); F.pl(q, [[-r * .5, y - r * .9], [r * .5, y - r * .9], [0, y + r * .2]], .25, '#a8483c', 0) },
  so: (F, q, y, r, c = '#e9e0cc') => { F.ob(q, y - r * 1.2, r * 1.3, r * 2.5, .12, '#6d6152', 0); const [x, z] = F.b(q, .4); F.s.rot(x, z, 5, [[r * .42, y - r * 1.1], [r * .3, y + r * .2], [r * .12, y + r * .5]], c, 0); F.s.rot(x, z, 5, [[0, y + r * .45], [r * .22, y + r * .7], [0, y + r]], c, 0) },
  hr: (F, q, y, r, c = '#6d4a86') => { for (const [u, v] of [[-.5, .4], [0, .45], [.5, .4], [-.25, 0], [.25, 0], [0, -.45]]) F.kr(q - u * r, y + v * r, r * .32, .26, c, 0); F.pl(q, [[-.5 * r, y + .7 * r], [.5 * r, y + .7 * r], [0, y + 1.1 * r]], .28, '#5f8a4a', 0) },
  zo: (F, q, y, r, c = Z) => { F.pl(q, [[-.5 * r, y + .3 * r], [.5 * r, y + .3 * r], [.75 * r, y - .6 * r], [-.75 * r, y - .6 * r]], .3, c, 3); F.kr(q, y + .3 * r, r * .5, .29, c, 3); F.kr(q, y - .75 * r, r * .2, .32, c, 3) },
  ki: (F, q, y, r, c = '#3a3a3a') => { F.ob(q, y - r, r * .45, r * 2, .3, c, 0); F.ob(q, y - .05 * r, r * 1.3, r * .45, .3, c, 0) },
  lv: (F, q, y, r, c = Z) => { ZN.zv(F, q, y, r, c); F.kr(q - .85 * r, y + .65 * r, r * .5, .34, c, c === Z ? 3 : 0) }
};
// kreslítko v rovině stěny: q = vodorovně od středu stěny, kladné vlevo při pohledu na dům
const kres = (s, [x, z, nx, nz]) => ({ s, x, z, nx, nz, b: (q, o = 0) => [x - nz * q + nx * o, z + nx * q + nz * o],
  pl(q, P, o, c, f = 0) { const [a, b] = this.b(q); s.naStene(a, b, nx, nz, P, o, c, f) },
  ob(q, y, w, h, o, c, f = 0) { this.pl(q, [[-w / 2, y], [w / 2, y], [w / 2, y + h], [-w / 2, y + h]], o, c, f) },
  kr(q, y, r, o, c, f = 0) { const [a, b] = this.b(q); s.kruh(a, y, b, nx, nz, r, 8, o, c, f) },
  // vystouplý pás nebo deska: čelo, vršek a spodek
  pas(q, y, w, h, v, c, cv = c, fv = 0) { this.ob(q, y, w, h, v, c); const B = (u, yy, o) => { const [a, b] = this.b(q + u, o); return [a, yy, b] }; s.ctyr(B(-w / 2, y + h, 0), B(w / 2, y + h, 0), B(w / 2, y + h, v), B(-w / 2, y + h, v), cv, fv); s.ctyr(B(-w / 2, y, 0), B(w / 2, y, 0), B(w / 2, y, v), B(-w / 2, y, v), c, 0); if (v > .7) for (const e of [-w / 2, w / 2]) s.ctyr(B(e, y, 0), B(e, y, v), B(e, y + h, v), B(e, y + h, 0), c, 0) },
  // obloukový tvar (okno, brána)
  lo(q, y, w, h, o, c, f = 0) { const a = w / 2, k = h - a; this.pl(q, [[-a, y], [a, y], [a, y + k], [a * .7, y + k + a * .7], [0, y + h], [-a * .7, y + k + a * .7], [-a, y + k]], o, c, f) } });
// jedno patro oken na stěně; v noci svítí asi tři okna z pěti, pokaždé stejná
const sviti = (F, q, y) => { const h = sin(F.x * 12.99 + F.z * 78.23 + q * 37.7 + y * 4.1) * 43758.5; return h - floor(h) < .6 };
function patro(F, l, m, y, w, h, T, d, t, fl, volne) { const r = l / m; for (let j = 0; j < m; j++) { const q = (j - (m - 1) / 2) * r; if (volne && !volne(q, y, w, h)) continue; const tv = t === 'obl' ? 'lo' : 'ob'; F[tv](q, y - .22, w + .5, h + .47, .1, T); F[tv](q, y, w, h, .18, SKLO, fl === 2 && !sviti(F, q, y) ? 0 : fl); if (d) F.ob(q, y + h + .42, w + .8, .24, .3, T) } }
export function dum(s, n, X, Zz) {
  const D = DOMY[n], B = S[n]; if (!B) return; const [K, R, T = '#fbf3df', o = {}] = D, e = B.f[o.f || 0].slice(), po = a => [X + B.x + a[0], Zz + B.z + a[1], a[2], a[3], ...a.slice(4)], [fx, fz, fnx, fnz, fl, fg, fy] = e;
  const p = o.p || max(1, round((fy - fg) / 3.9)), pat = (fy - fg - .4) / p, W = o.w || 1.25, H = pat * (o.h || .5), tmod = o.sk, pr = o.P, r = o.r || max(1, round(fl / 3.1));
  const celni = a => a[2] * fnx + a[3] * fnz > .97 && abs((a[0] - fx) * fnx + (a[1] - fz) * fnz) < 1.8;
  const at = q => -q * fl / 2, yp = i => fy - .4 - (p - i) * pat; // znaky zadávají místo od -1 (vlevo) do 1 (vpravo); yp(i) = podlaha i-tého patra, 0 je přízemí
  const posun = a => (a[0] - fx) * -fnz + (a[1] - fz) * fnx, hloub = a => (a[0] - fx) * fnx + (a[1] - fz) * fnz;
  // místa, kde je portál, znamení, deska nebo arkýř: okna se tam vynechají
  const OB = []; for (const [q, , w = 2.2, h = 3.3] of o.por || []) OB.push([at(q), w / 2 + .45, fg - 1, fg + h + .5]); for (const [q, w, y0, y1] of o.g || []) OB.push([at(q), w / 2 + .2, yp(y0), yp(y1) + .3]); for (const [q, w, y0, y1] of o.a || []) OB.push([at(q), w / 2, yp(y0), yp(y1) + 1]); for (const [q, w, y0, y1] of o.lo || []) OB.push([at(q), w / 2 + .2, yp(y0), yp(y1) + .1]); for (const [q, y, , , k = 1] of o.z || []) OB.push([at(q), .75 * k, yp(y) - .8 * k, yp(y) + .8 * k]); for (const [q, y, w, , k = .9] of o.nap || []) OB.push([at(q), w / 2, yp(y), yp(y) + k + .5]); if (o.hod) OB.push([at(o.hod[0]), o.hod[2] * 1.1, yp(o.hod[1]) - o.hod[2], yp(o.hod[1]) + o.hod[2] * 1.9]);
  const volne = d => (q, y, w, h) => !OB.some(([c, v, a, b]) => { const sx = min(c + v, d + q + w / 2) - max(c - v, d + q - w / 2), sy = min(b, y + h) - max(a, y); return sx > 0 && sy > 0 && sx * sy > .1 * w * h });
  for (const a of B.w) {
    const [, , , , l, g, y, v, vrch] = a, c = celni(a), F = kres(s, po(a)), ulice = c || v > 5 && g < fg + 5 && l > 3, hh = y - g;
    if (o.jen && !c) continue; if (!ulice && (l < 4 || hh * l < 22)) continue;
    if (o.kry && c) { F.ob(0, g - .4, l, hh + .4, .06, K); F.ob(0, y - .1, l, 2.9, .05, K) }
    if (o.sk) { // prosklený nebo pásový moderní dům
      const n2 = max(1, round(hh / (o.pv || 3.6))), pp = hh / n2; if (o.sk === 2) { const m = max(1, round(l / 4.5)); F.ob(0, g + .2, l - .3, hh - .6, .12, o.C || '#8fb0c0', 4); for (let i = 1; i < n2; i++) F.ob(0, g + i * pp - .2, l - .3, .4, .2, K); for (let j = 0; j <= m; j++) F.ob((j - m / 2) * (l - .5) / m, g, .28, hh - .3, .2, K) } else for (let i = 0; i < n2; i++) { F.ob(0, g + i * pp + pp * .34, l - .8, pp * .46, .14, o.C || '#4b6070', 2); if (c || v > 5) { const m = floor(l / 3.2); for (let j = 1; j < m; j++) F.ob((j - m / 2) * l / m, g + i * pp + pp * .34, .25, pp * .46, .2, T) } } continue
    }
    const N = ulice ? max(1, round((y - g) / pat)) : max(1, round(hh / 4.1)), ph = (y - g - .4) / N, m = max(1, ulice ? round(l * r / fl) : floor(l / (o.velky ? 5 : 3.9))), w = min(W, l / m * .62), hv = min(H, ph * .68), pz = ulice && g < fg + 3 && N > 1 && !o.vil;
    if (ulice) { F.pas(0, y - .55, l + .3, .5, .45, o.rim || T, R, 1); if (pr && pz) F.ob(0, g - .4, l, ph + .3, .07, pr); else if (o.so !== 0) F.ob(0, g - .4, l, 1, .07, o.so || '#b8aa90'); if (pz && o.mp !== 0) F.ob(0, g + ph + .05, l, .28, .22, T); if (o.pil && l > 5) for (let j = 0; j <= m; j += o.pil > 1 ? o.pil : 1) F.ob((j - m / 2) * (l - .7) / m, g + (pz ? ph + .3 : 0), .5, hh - (pz ? ph : 0) - .9, .16, T); if (o.bos) for (let i = 1; i < (pz ? N - 1 : N) * 2; i++) F.ob(0, g + ph * i / 2, l, .12, .16, T) }
    if (vrch && ulice && !(c && (o.s || o.x))) for (let k = 0; y + .9 + k * 3 + 1.5 < vrch - .9; k++) { const q = l * (1 - (k * 3 + 2.4) / (vrch - y)) * .8, n3 = max(1, floor(q / 2.6)); if (q < 1) break; for (let j = 0; j < n3; j++) { F.ob((j - (n3 - 1) / 2) * 2.5, y + .7 + k * 3, 1.3, 1.9, .1, T); F.ob((j - (n3 - 1) / 2) * 2.5, y + .9 + k * 3, .9, 1.5, .16, SKLO, 2) } } // okna ve štítu
    for (let i = 0; i < N; i++) { const y0 = y - .4 - (i + 1) * ph + (ph - hv) * .45, dole = pz && i === N - 1;
      if (dole && o.c === 'v' && (c || v > 7)) { const k = max(1, round(l / 4)); for (let j = 0; j < k; j++) F.ob((j - (k - 1) / 2) * l / k, g + .5, l / k * .78, min(3.1, ph * .78), .16, j % 2 ? '#3f4f58' : '#51646c', 2); F.pas(0, g + min(3.7, ph * .9), l - .4, .5, .35, o.vy || TM); continue }
      if (dole && o.c === 'a' && c) { const k = max(1, round(o.ak ? o.ak * l / fl : l / 4.2)); if (l < 2.6) continue; for (let j = 0; j < k; j++) { const q = (j - (k - 1) / 2) * l / k; F.lo(q, g, l / k * .82, min(ph * .95, 4.3), .12, T); F.lo(q, g, l / k * .66, min(ph * .95, 4.3) - .4, .2, '#4b3f37') } continue }
      patro(F, l, m, y0, w, dole ? min(hv, 2) : hv, T, c && !dole && o.n !== 0 && (i > 0 || N < 3), o.t, ulice ? 2 : 4, c && OB.length && volne(posun(a))) }
  }
  // úzké stěny na nárožích a ve výklencích: sloupec oken ve stejném rytmu pater, bez dalších ozdob
  for (const a of B.u || []) { const [, , , , l, g, y] = a, F = kres(s, po(a)), N = max(1, round((y - g) / pat)), ph = (y - g - .4) / N, hv = min(H, ph * .68), m = max(1, round(l / 3.1)), w = min(W, l / m * .5);
    F.pas(0, y - .55, l, .5, .4, o.rim || T, R, 1); if (o.jen) continue;
    if (o.sk) { for (let i = 0; i < N; i++) F.ob(0, g + i * ph + ph * .3, l - .5, ph * .5, .14, o.C || '#4b6070', o.sk === 2 ? 4 : 2); continue }
    for (let i = 0; i < N; i++) patro(F, l, m, y - .4 - (i + 1) * ph + (ph - hv) * .45, w, o.c && i === N - 1 ? min(hv, 2) : hv, T, false, o.t, 2) }
  const F = kres(s, po(e)), F0 = F;
  // stěna, na které znak opravdu je: průčelí mívá rizality, ustoupené části a různě vysoké římsy
  const stena = k => B.w.filter(a => celni(a) && abs(posun(a) - k) < a[4] / 2 + .2).sort((a, b) => b[4] * (b[6] - b[5]) - a[4] * (a[6] - a[5]))[0];
  const lF = k => { const a = stena(k); return a && abs(hloub(a)) > .08 ? kres(s, [...F0.b(0, hloub(a)), F0.nx, F0.nz]) : F0 }, lY = k => { const a = stena(k); return a && abs(a[6] - fy) < 7 ? a[6] : fy };
  for (const [q, t = 'obl', w = 2.2, h = 3.3, c = TM] of o.por || []) { const F = lF(at(q)); F[t === 'obl' ? 'lo' : 'ob'](at(q), fg - .1, w + .9, h + .55, .24, T); F[t === 'obl' ? 'lo' : 'ob'](at(q), fg - .1, w, h, .32, c); }
  for (const [q, y, t, c, k = 1] of o.z || []) ZN[t](lF(at(q)), at(q), yp(y), .95 * k, c);
  for (const [q, w, y0, y1, c, l = 1] of o.g || []) { const F = lF(at(q)); if (l) F.ob(at(q), yp(y0), w + .4, (y1 - y0) * pat + .4, .11, T); F.ob(at(q), yp(y0) + .2, w, (y1 - y0) * pat, .15, c); }
  for (const [q, w, y] of o.b || []) { const F = lF(at(q)); F.pas(at(q), yp(y) - .1, w, .3, 1.3, T); const A = F.b(at(q) - w / 2, 1.2), C = F.b(at(q) + w / 2, 1.2), E = F.b(at(q) - w / 2, 0), G = F.b(at(q) + w / 2, 0), y1 = yp(y) + 1.1; for (const [a, b] of [[A, C], [A, E], [C, G]]) s.ctyr([a[0], y1 - .9, a[1]], [b[0], y1 - .9, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], o.bz || '#4a4a48') }
  for (const [q, w, y0, y1, h = 0, c] of o.a || []) { const F = lF(at(q)), v = 1.3, P = [F.b(at(q) - w / 2, 0), F.b(at(q) - w * .36, v), F.b(at(q) + w * .36, v), F.b(at(q) + w / 2, 0)], a = yp(y0), b = yp(y1), vr = F.b(at(q), 0); s.hranol(P, a, b, c || K, { vrch: false, spod: true }); for (let i = 0; i < 4; i++) { const [u, t] = P[i], [u2, t2] = P[(i + 1) % 4]; s.tri([u, b, t], [u2, b, t2], [vr[0], b + (h || 1.4), vr[1]], o.aC || R, 1) } const G = kres(s, [...F.b(at(q), v), F.nx, F.nz]); for (let i = 0; i < round(y1 - y0); i++) { G.ob(0, a + i * pat + pat * .22, w * .55, pat * .55, .08, T); G.ob(0, a + i * pat + pat * .27, w * .45, pat * .47, .14, SKLO, 2) } }
  for (const [q, w, h, t = 'bar', c, sk = T] of o.s || []) { const F = lF(at(q)), fy = lY(at(q)), [x, z] = F.b(at(q), -.1); if (t === 'sch') { const k = o.sn || 4, P = [[-w / 2, fy - .1], [w / 2, fy - .1]]; for (let i = 0; i < k; i++) { const a = w / 2 * (1 - i / k), y = fy + h * (i + 1) / k; P.push([a, y], [a - w / 2 / k * (i < k - 1 ? 1 : .6), y]) } for (let i = k - 1; i >= 0; i--) { const a = w / 2 * (1 - i / k), y = fy + h * (i + 1) / k; P.push([-a + w / 2 / k * (i < k - 1 ? 1 : .6), y], [-a, y]) } stit(s, x, z, F.nx, F.nz, P, c || K, .7, null); for (let i = 0; i < 2; i++) F.ob(at(q) + (i - .5) * w * .3, fy + h * .15, w * .12, h * .3, .2, SKLO, 2) } else if (t === 'obl') { const P = [[w / 2, fy - .1]]; for (let i = 0; i <= 6; i++) P.push([cos(i * PI / 6) * w / 2, fy + sin(i * PI / 6) * h]); P.push([-w / 2, fy - .1]); stit(s, x, z, F.nx, F.nz, P.slice(1, -1), c || K, .7, null); F.kr(at(q), fy + h * .42, h * .2, .3, SKLO, 2) } else if (t === 'atk') { F.pas(at(q), fy - .1, w, h, .25, c || K, R, 1); F.pas(at(q), fy + h - .1, w + .4, .35, .5, sk) } else cel(s, [x, z, F.nx, F.nz, w / 2, fy - .1, h, t, { v: .8, er: 0 }], c || K, sk) }
  for (const [k, w = 1.5, dy = .5, ro = 1] of o.v || []) for (let j = 0; j < k; j++) { const [x, z] = F.b((j - (k - 1) / 2) * fl * ro / k, -1.4); vikyr(s, x, z, F.nx, F.nz, fy + dy, w, K, R) }
  for (const [q, d, r1, y1, typ, h, C, c] of o.t2 || []) { const [x, z] = F.b(at(q), d); veza(s, [x, z, r1, o.ty ?? fg, fy + y1, typ, h, { a: Math.atan2(F.nz, F.nx), C, K: c || K, T, pil: 0, rim: [], n: o.tn || 4 }], K, T) }
  if (o.nap) for (const [q, y, w, c = TM, k = .9] of o.nap) { const F = lF(at(q)); F.ob(at(q), yp(y), w, k + .5, .26, c); const m = floor(w / .85); for (let i = 1; i < m; i++) F.ob(at(q) + (i - m / 2) * .85, yp(y) + .28, .45, k * (i % 3 ? .9 : .7), .34, '#f3e6c0', 4) }
  // sgrafita: pásy pod okny a svislé pruhy mezi nimi, ve stejném rytmu jako okna každé stěny
  if (o.sg) for (const a of B.w) if (celni(a) && a[5] < fg + 4) { const F = kres(s, po(a)), l = a[4], y = a[6], N = max(1, round((y - a[5]) / pat)), ph = (y - a[5] - .4) / N, m = max(1, round(l * r / fl)), d = l / m, v = volne(posun(a)); for (let i = 0; i < N - (o.c || p > 2 ? 1 : 0); i++) { const y0 = y - .4 - (i + 1) * ph, h = min(.9, ph * .2); for (let j = 0; j <= m; j++) { const q = (j - m / 2) * d * .96, w = min(.6, d * .2); if (v(q, y0 + ph * .3, w, ph * .5)) { F.ob(q, y0 + ph * .32, w, ph * .36, .13, o.sg); if (p > 2) F.kr(q, y0 + ph * .78, w * .55, .13, o.sg) } } if (i < N - 1 || p < 3) for (let j = 0; j < m * 2; j++) { const q = (j - m + .5) * d / 2; if (!v(q, y0, d * .3, h)) continue; if (j % 2) F.ob(q, y0 - .1, d * .3, h * .8, .13, o.sg); else F.pl(q, [[-d * .17, y0 - .1 + h / 2], [0, y0 - .1], [d * .17, y0 - .1 + h / 2], [0, y0 - .1 + h]], .13, o.sg) } } }
  for (const [n, c = '#cfc4a8'] of o.soch ? [o.soch] : []) for (let j = 0; j < n; j++) { const k = (j - (n - 1) / 2) * fl * .94 / max(1, n - (n > 1)), [x, z] = lF(k).b(k, -.4), st = stena(k); if (!st) continue; const fy = st[6]; s.ctverec(x, z, [[.4, fy - .4], [.4, fy + .8], [0, fy + .8]], T); s.socha(x, fy + .8, z, 2.1, c, { a: Math.atan2(F.nz, F.nx), paze: false }) }
  if (o.cim) for (const a of B.w) if (a[4] > 2.5 && a[6] > fy - 1.5) { const G = kres(s, po(a)), m = max(2, round(a[4] / 1.9)); for (let j = 0; j < m; j++) G.pas((j - (m - 1) / 2) * a[4] / m, a[6] - .1, a[4] / m * .55, 1.1, .3, K, R, 1) }
  for (const [q, w, y0, y1, n] of o.lo || []) { const F = lF(at(q)), a = yp(y0), b = yp(y1) + pat * .0; F.ob(at(q), a, w, b - a, .2, '#7a6c5a'); F.pas(at(q), b - .1, w + .6, .6, .9, T, R, 1); F.pas(at(q), a - .2, w + .5, .3, .9, T); for (let j = 0; j < n; j++) { const [x, z] = F.b(at(q) + (j - (n - 1) / 2) * (w - .5) / (n - 1), .65); s.rot(x, z, 5, [[.38, a], [.26, a + .3], [.24, b - .4], [.4, b - .1]], T) } }
  if (o.hod) { const [q, y, k] = o.hod, [x, z] = F.b(at(q), .3); s.hodiny(x, yp(y), z, F.nx, F.nz, k, 0); F.pl(at(q), [[-k, yp(y) + k * 1.1], [k, yp(y) + k * 1.1], [0, yp(y) + k * 1.9]], .35, '#3a3632') }
  if (o.kub) for (let j = 0; j < r; j++) { const q = (j - (r - 1) / 2) * fl / r, w = fl / r / 2, A = F.b(q - w, .1), C = F.b(q + w, .1), E = F.b(q, .9), y = fy; s.tri([A[0], y - .1, A[1]], [C[0], y - .1, C[1]], [E[0], y - .1, E[1]], T); s.tri([A[0], y - 1.3, A[1]], [E[0], y - .1, E[1]], [A[0], y - .1, A[1]], T); s.tri([C[0], y - 1.3, C[1]], [E[0], y - .1, E[1]], [C[0], y - .1, C[1]], T); for (let i = 1; i < p; i++) F.pl(q, [[-w * .5, yp(i) + .15], [0, yp(i) - .25], [w * .5, yp(i) + .15], [0, yp(i) + .5]], .2, T) }
  if (o.zel) for (const a of B.w) if (a[7] > 5 && a[4] > 4) { const G = kres(s, po(a)), n2 = max(1, round((a[6] - a[5]) / 3.6)); for (let i = Math.ceil(n2 * .4); i < n2; i++) G.pas(0, a[5] + i * (a[6] - a[5]) / n2 - .2, a[4], .8, .7, '#7fa860') }
  if (o.roub) for (const a of B.w) { const G = kres(s, po(a)), m = floor((a[6] - a[5]) / .55); for (let i = 1; i < m; i++) G.ob(0, a[5] + i * .55, a[4], .12, .05, '#efe6d2') }
  if (o.x) o.x(s, F, { l: fl, g: fg, y: fy, yp, at, pat, K, R, T, max: B.max })
}
// po dlaždicích: { dlaždice: [síť zblízka, síť zdálky] }
export function domky(dl, TL, NTX, SX, SZ) {
  const M = new Map, vloz = (t, k, v) => { if (!M.has(t)) M.set(t, { d: [], s: [] }); M.get(t)[k].push(v) };
  for (const n in DOMY) { const b = S[n]; if (b) vloz(dl(b.x, b.z), 'd', n) } for (const a of SOCHY) vloz(dl(a.x, a.z), 's', a);
  return [...M].map(([t, { d, s }]) => { const cx = (t % NTX + .5) * TL - SX / 2, cz = (floor(t / NTX) + .5) * TL - SZ / 2; return { t, cx, cz, d, s, postav(det) { const q = new Dily(det); if (det) for (const n of d) dum(q, n, -cx, -cz); for (const a of s) if (det || a.dal) a.f(q, a.x - cx, a.z - cz, a.y); return q } } })
}
