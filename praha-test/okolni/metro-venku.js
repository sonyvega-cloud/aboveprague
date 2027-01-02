// Metro zvenku: kryté mosty (tubusy) u Lužin, Černého Mostu a Kačerova a dvě stanice od kolegy (venku(s) v metro/linka-*-2.js).
// Luka tu chybí schválně: v datech dlaždic už na tom místě dům stojí a model by se s ním prolínal.
// Polohy a výšky skládá zdroj-metro/trate.py do metro-trasa.js. Části pod terénem zakryje zem.
import { TUBUSY, STANICE_V } from './metro-trasa.js';
import { A2 } from '../metro/linka-a-2.js';
import { B2 } from '../metro/linka-b-2.js';
const MOD = { ...A2, ...B2 };
const tubus = (s, P, cx, cz) => {
  const n = P.length, B = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: p[0] - cx, z: p[1] - cz, y: p[2], g: p[3], w: p[4] + 2.9, nx: -(b[1] - a[1]) / l, nz: (b[0] - a[0]) / l } }), W = (b, z, y) => [b.x + b.nx * z, b.y + y, b.z + b.nz * z];
  // průřez se zkosenými hranami: [podíl šířky, výška, barva, druh]
  const R = [[-.9, -1.3], [-1, -.6], [-1, 1.5], [-1, 3.1], [-1, 4.5], [-.86, 5.3], [.86, 5.3], [1, 4.5], [1, 3.1], [1, 1.5], [1, -.6], [.9, -1.3]], C = [['#a9a79f', 0], ['#c9c8c2', 0], ['#8fb0bf', 2], ['#c9c8c2', 0], ['#b4bcc0', 1], ['#b4bcc0', 1], ['#b4bcc0', 1], ['#c9c8c2', 0], ['#8fb0bf', 2], ['#c9c8c2', 0], ['#a9a79f', 0], ['#8d8b85', 0]];
  for (let i = 0; i + 1 < n; i++) { const a = B[i], b = B[i + 1]; if (a.y + 5.3 < a.g && b.y + 5.3 < b.g) continue; for (let j = 0; j < 12; j++) { const [u, y] = R[j], [v, h] = R[(j + 1) % 12]; let [c, d] = C[j]; if (d === 2 && i % 2) c = '#c9c8c2', d = 0; s.ctyr(W(a, u * a.w, y), W(b, u * b.w, y), W(b, v * b.w, h), W(a, v * a.w, h), c, d) }
    // žebra mezi díly
    if (s.det) for (const q of [-1, 1]) s.tram(W(a, q * a.w * 1.005, -.6), W(a, q * a.w * 1.005, 4.5), .35, '#b3b1a9');
    // pilíře
    const sv = a.y - 1.3 - a.g; if (i % 3 === 1 && sv > .6) { const k = (z, w2, y0, y1) => { const t = [a.nz, -a.nx], q = [[-.6, -w2], [.6, -w2], [.6, w2], [-.6, w2]].map(([e, f]) => [a.x + t[0] * e + a.nx * (z + f), a.z + t[1] * e + a.nz * (z + f)]); s.hranol(q, y0, y1, '#b9b7b0') }; k(0, a.w * .8, a.y - 2.1, a.y - 1.3); for (const q of [-1, 1]) k(q * a.w * .5, .8, a.g - 1.5, a.y - 2.1) } }
  // čela
  for (const b of [B[0], B[n - 1]]) s.plocha(R.map(([u, y]) => W(b, u * b.w, y)), '#55544f', 0)
};
export const METRO_VEN = [
  ...TUBUSY.map(([l, P], i) => { const m = P[P.length >> 1]; return { id: 'metro-tubus-' + l.toLowerCase() + i, x: m[0], z: m[1], uhel: 0, stav: s => tubus(s, P, m[0], m[1]) } }),
  ...Object.entries(STANICE_V).filter(([id]) => MOD[id]?.venku && id !== 'luka-b').map(([id, [x, z, uhel, y]]) => ({ id: 'metro-' + id, x, z, uhel, stav: s => { const n = s.p.length; MOD[id].venku(s); for (let i = n + 1; i < s.p.length; i += 3) s.p[i] += y } }))
];
