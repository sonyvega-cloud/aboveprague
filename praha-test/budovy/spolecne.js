// společné kusy skládačky pro stavby skupiny B
export const Z = '#e0b04a', G = '#36424d', M = '#5f9c88', DV = '#54402f', CR = '#c65b3c', SO = '#a89a7c', strany = [[0, -1], [1, 0], [0, 1], [-1, 0]];
// hranolová věž s nárožními pilastry, římsou a stejnými okny ze čtyř stran; o: ok [okna], hod [výška, poloměr], rim [výšky]
export function vez(s, x, z, r, y0, y1, K, T, o = {}) {
  s.ctverec(x, z, [[r, y0], [r, y1], [r + .55, y1 + .3], [r + .55, y1 + 1], [r - .4, y1 + 1.3]], K, 0); if (!s.det) return;
  for (const [nx, nz] of strany) { const X = x + nx * r, Y = z + nz * r; for (const w of o.ok || []) s.okno(X, w.y, Y, nx, nz, w.w, w.h, { t: 'obl', kam: T, sklo: DV, fl: 0, ...w }); if (o.hod) s.hodiny(X, o.hod[0], Y, nx, nz, o.hod[1], .05); if (o.pil !== 0) for (const q of [-1, 1]) s.tram([X - nz * q * (r - .5) + nx * .12, y0, Y + nx * q * (r - .5) + nz * .12], [X - nz * q * (r - .5) + nx * .12, y1, Y + nx * q * (r - .5) + nz * .12], .8, T, 0, .35); for (const y of o.rim || []) s.naStene(X, Y, nx, nz, [[-r - .3, y], [r + .3, y], [r + .3, y + .6], [-r - .3, y + .6]], .32, T, 0) }
}
// štít s tloušťkou: P = [[vodorovně, výška],…] po obvodu
export function stit(s, x, z, nx, nz, P, col, t = 1, lem) {
  const q = (a, y, o) => [x - nz * a + nx * o, y, z + nx * a + nz * o]; s.naStene(x, z, nx, nz, P, .2, col, 0); s.naStene(x, z, nx, nz, P, .2 - t, col, 0);
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s.ctyr(q(a[0], a[1], .2), q(b[0], b[1], .2), q(b[0], b[1], .2 - t), q(a[0], a[1], .2 - t), lem || col, 0); if (lem && s.det && i) s.tram(q(a[0], a[1], .25), q(b[0], b[1], .25), .5, lem) }
}
// baňatá lucerna na kupoli
export function lucerna(s, x, z, r, y, h, K, C) { s.rot(x, z, 8, [[r * 1.3, y - .5], [r * 1.3, y], [r, y, K, 0], [r, y + h * .42], [r * 1.35, y + h * .45, C, 1], [r * .9, y + h * .62], [r * .35, y + h * .72], [r * .45, y + h * .78], [.12, y + h * .86], [.06, y + h, Z, 3]], C, 1, Math.PI / 8); if (s.det) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = r * .924; s.okno(x + Math.cos(a) * q, y + h * .06, z + Math.sin(a) * q, Math.cos(a), Math.sin(a), r * .45, h * .3, { t: 'obl', ram: 0, sklo: DV, fl: 0 }) } }
// okna po obvodu mnohostěnu
export const kolem = (s, x, z, n, r, na, f) => { for (let i = 0; i < n; i++) { const a = na + i * 2 * Math.PI / n; f(x + Math.cos(a) * r, z + Math.sin(a) * r, Math.cos(a), Math.sin(a), i) } };
// průčelí v ose: řady oken a pilastrů na rovné stěně (x, z = střed paty)
export function rada(s, x, z, nx, nz, Q, y, w, h, o) { for (const q of Q) s.okno(x - nz * q, y, z + nx * q, nx, nz, w, h, o) }
export function pilastry(s, x, z, nx, nz, Q, y0, y1, w, col) { for (const q of Q) { s.tram([x - nz * q + nx * .15, y0, z + nx * q + nz * .15], [x - nz * q + nx * .15, y1, z + nx * q + nz * .15], w, col, 0, .5); for (const y of [y0 + .3, y1 - .3]) s.tram([x - nz * q + nx * .2, y - .3, z + nx * q + nz * .2], [x - nz * q + nx * .2, y + .3, z + nx * q + nz * .2], w * 1.35, col, 0, .7) } }
export function rimsa(s, x, z, nx, nz, w, y, h, v, col) { s.tram([x + nz * w + nx * v / 2, y, z - nx * w + nz * v / 2], [x - nz * w + nx * v / 2, y, z + nx * w + nz * v / 2], v, col, 0, h) }
// zvonové patro s opravdovými otvory: P = půdorys, mezi y0 a y1; o: Q středy otvorů na stěně, w šířka, y parapet, ys pata oblouku, ya vrchol, hl tloušťka zdi, lom, kam ostění
export function zvonPatro(s, P, y0, y1, col, o) {
  const n = P.length, T = '#3a3029', T2 = '#2c2420', { w, y, ys, ya, hl = .9 } = o, Q = o.Q || [0]; let A = 0; for (let i = 0; i < n; i++) { const [a, b] = P[i], [c, d] = P[(i + 1) % n]; A += a * d - c * b } const sg = Math.sign(A);
  for (let i = 0; i < n; i++) { const [a, b] = P[i], [c, d] = P[(i + 1) % n], l = Math.hypot(c - a, d - b), nx = sg * (d - b) / l, nz = -sg * (c - a) / l, x = (a + c) / 2, z = (b + d) / 2, li = l - 2 * hl * Math.tan(Math.PI / n), q = (u, h, v) => [x - nz * u + nx * v, h, z + nx * u + nz * v];
    for (const [L, v, k] of [[l, 0, col], [li, -hl, T]]) { s.naStene(x, z, nx, nz, [[-L / 2, y0], [L / 2, y0], [L / 2, y], [-L / 2, y]], v, k, 0); let u = -L / 2; for (const e of [...Q.flatMap(m => [m - w / 2, m + w / 2]), L / 2].reduce((r, v, j) => (j % 2 ? r : r.push(v), r), [])) { s.naStene(x, z, nx, nz, [[u, y], [e, y], [e, y1], [u, y1]], v, k, 0); u = e + w } for (const m of Q) s.oblouk(x - nz * m + nx * v, z + nx * m + nz * v, nx, nz, w, ys, ya, y1, v ? 0 : hl, k, { lom: o.lom, rub: o.kam, ram: v ? 0 : o.kam, rw: o.rw || .35 }) }
    for (const m of Q) { for (const e of [-1, 1]) { const u = m + e * w / 2; s.ctyr(q(u, y, 0), q(u, ys, 0), q(u, ys, -hl), q(u, y, -hl), o.kam, 0); s.tram(q(u, y, .1), q(u, ys, .1), o.rw || .35, o.kam) } s.ctyr(q(m - w / 2, y, 0), q(m + w / 2, y, 0), q(m + w / 2, y, -hl), q(m - w / 2, y, -hl), o.kam, 5); s.tram(q(m - w / 2 - .3, y - .15, .15), q(m + w / 2 + .3, y - .15, .15), .5, o.kam, 0, .3) } }
  s.plocha(P.map(([a, b]) => [a, y0 + .02, b]), T2, 5); s.plocha(P.map(([a, b]) => [a, y1 - .02, b]), T2, 5)
}
export const ctvPudorys = (x, z, a, b = a) => [[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]];
