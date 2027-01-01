// haly s ostrovním nástupištěm (linky A, B i C) a stanice s bočními nástupišti (linka C)
import { X, N, BILA, mix, nah, ton, desky, cela, jamaEsk, lavicka, kos } from './obklad.js';
const obd = (y0, y1, z0, z1) => [[y0, z0], [y0, z1], [y1, z1], [y1, z0]];
// hrana nástupiště v z = k; sm = směr od koleje dovnitř nástupiště
export function okraj(s, k, sm, podlaha) {
  s.ctyr([-X, -.4, k], [X, -.4, k], [X, N, k], [-X, N, k], '#5d5a54', 0); s.ctyr([-X, N, k + sm * .9], [X, N, k + sm * .9], [X, N, k], [-X, N, k], mix(podlaha, '#000000', .12), 0);
  for (let i = 0; i < 52; i++) s.ctyr([-X + i * 2 + .1, N + .012, k + sm * .76], [-X + i * 2 + 1.1, N + .012, k + sm * .76], [-X + i * 2 + 1.1, N + .012, k + sm], [-X + i * 2 + .1, N + .012, k + sm], '#efe7d2', 0); s.ctyr([-X, N + .012, k], [X, N + .012, k], [X, N + .012, k + sm * .12], [-X, N + .012, k + sm * .12], '#f4efe0', 0);
}
// lamelový strop mezi x0 a x1 ve výšce h: n pruhů podél x ('x') nebo napříč ('z')
export const lamely = (s, x0, x1, z0, z1, h, n, col, os = 'x', v = .12) => { for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, c = ton(col, i, 5, v); if (os === 'x') s.ctyr([x0, h, z0 + (z1 - z0) * a], [x1, h, z0 + (z1 - z0) * a], [x1, h, z0 + (z1 - z0) * b], [x0, h, z0 + (z1 - z0) * b], c, 3); else s.ctyr([x0 + (x1 - x0) * a, h, z0], [x0 + (x1 - x0) * b, h, z0], [x0 + (x1 - x0) * b, h, z1], [x0 + (x1 - x0) * a, h, z1], c, 3) } };
// řada zářivek podél x; krok 0 = souvislá
export const zarivky = (s, z, y, o = {}) => { const d = o.d || 3.2, k = o.krok || 3.4; for (let x = -X + .4; x + d < X; x += k) s.kvadr(x, x + d, y, y + .1, z - (o.w || .15), z + (o.w || .15), BILA, { fl: 2, flv: 2, spod: BILA }) };
export const pricne = (s, y, zs, krok, w = 2, x0 = -X + 2) => { for (let x = x0; x < X - 1; x += krok) for (const z of zs) s.kvadr(x, x + .22, y, y + .1, z - w / 2, z + w / 2, BILA, { fl: 2, flv: 2, spod: BILA }) };
// dřevěná lavička bez opěradla uprostřed nástupiště
export const lavice = (s, x, z = 0, col = '#a8723f') => { s.kvadr(x - 1.1, x + 1.1, N + .4, N + .5, z - .3, z + .3, col, { flv: 0, spod: true }); for (const d of [-.8, .8]) s.kvadr(x + d - .06, x + d + .06, N, N + .4, z - .22, z + .22, '#4d5054', { vrch: false, fl: 3 }) };

/* hala. o: C (hranatý tunel linky C), H výška stropu, Hk výška čel, W půlka šířky, levy šířka haly na straně -z (galerie), stena(s, q, P), strop(s), podlaha, celo, jama, lavice: [x…], kose */
export function hala(s, o) {
  const W = o.W || 9.1, H = o.H || 5, kr = 5.05, j = o.jama || 0, WL = o.levy || W, Hk = o.Hk || H;
  s.ctyr([-X, -.4, -WL], [X, -.4, -WL], [X, -.4, W], [-X, -.4, W], '#4b4a47', 0); for (const q of [1, -1]) { okraj(s, q * kr, -q, o.podlaha); desky(s, [-X, N, q * 1.5], [X, N, q * 1.5], [X, N, q * (kr - .9)], [-X, N, q * (kr - .9)], 26, 2, o.podlaha, .07); for (const [a, b] of j ? [[-X, -j], [j, X]] : [[-X, 0], [0, X]]) s.ctyr([a, N, 0], [b, N, 0], [b, N, q * 1.5], [a, N, q * 1.5], ton(o.podlaha, q, a, .05), 0); o.stena(s, q, (x, y, k = 0) => [x, y, q * ((q > 0 ? W : WL) - k)]) }
  for (const e of [-X, X]) s.ctyr([e, -.4, -kr], [e, -.4, kr], [e, N, kr], [e, N, -kr], '#5d5a54', 0);
  if (j) jamaEsk(s, j); o.strop(s);
  if (o.C) for (const e of [-X, X]) cela(s, e, obd(-.9, typeof Hk === 'function' ? Hk(e) : Hk, -WL - .01, W + .01), obd(-.41, 4.5, -8.85, 8.85), [2, 0], o.celo);
  else for (const e of [-X, X]) for (const q of [1, -1]) { const K = r => Array.from({ length: 24 }, (_, i) => [1.75 + Math.sin(i * Math.PI / 12) * r, q * (6.5 + Math.cos(i * Math.PI / 12) * r)]), w = q * ((q > 0 ? W : WL) + .01); cela(s, e, [[-.9, 0], [-.9, w], [Hk, w], [Hk, 0]], K(2.6), [1.75, q * 6.5], o.celo); cela(s, e - Math.sign(e) * .03, K(2.9), K(2.6), [1.75, q * 6.5], '#3b3935') }
  for (const x of o.lavice || []) lavice(s, x, 0, o.drevo); for (const x of o.kose || []) kos(s, x, 0);
}
/* boční nástupiště, koleje uprostřed. o: H, W, stena(s, q, P), strop(s), podlaha, celo */
export function bocni(s, o) {
  const W = o.W || 9.4, H = o.H || 5, k = 3.55; s.ctyr([-X, -.4, -k], [X, -.4, -k], [X, -.4, k], [-X, -.4, k], '#4b4a47', 0);
  for (const q of [1, -1]) { okraj(s, q * k, q, o.podlaha); desky(s, [-X, N, q * (k + .9)], [X, N, q * (k + .9)], [X, N, q * W], [-X, N, q * W], 26, 3, o.podlaha, .07); o.stena(s, q, (x, y, d = 0) => [x, y, q * (W - d)]); for (const e of [-X, X]) s.ctyr([e, -.4, q * k], [e, -.4, q * W], [e, N, q * W], [e, N, q * k], '#5d5a54', 0) }
  o.strop(s); for (const e of [-X, X]) cela(s, e, obd(-.9, H, -W - .01, W + .01), obd(-.41, 4.5, -4.45, 4.45), [2, 0], o.celo);
}
