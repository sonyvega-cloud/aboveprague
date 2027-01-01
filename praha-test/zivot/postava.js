// díly postaviček. Místní osy: +x dopředu, y nahoru, +z po pravé ruce, metry ve skutečné velikosti.
// druh 5 = látka a kůže: materiál z budovy/dily.js na něj nedává sníh ani noční světlo
const R = Math.PI / 180;
export const KUZE = '#e8b48c', ZL = '#e0b04a';
// nakreslí a vše, co by jinak v zimě zbělelo (druh 0 a 1), převede na látku
export const latka = f => ({ stav(s) { f(s); for (let i = 0; i < s.d.length; i++) if (s.d[i] < 2) s.d[i] = 5 } });
// posadí kresbu f na místo: x, y, z, měřítko m, natočení a ve stupních (jako uhel), náklon n (dopředu) a zploštění kx
export const umisti = (s, o, f) => { const i = s.p.length; f(s); const { x = 0, y = 0, z = 0, m = 1, a = 0, n = 0, kx = 1 } = o, c = Math.cos(a * R), t = Math.sin(a * R), e = Math.cos(n * R), g = Math.sin(n * R), p = s.p; for (let k = i; k < p.length; k += 3) { const u = p[k] * kx * m, v = p[k + 1] * m, w = p[k + 2] * m, q = u * e + v * g, h = v * e - u * g; p[k] = x + q * c - w * t; p[k + 1] = y + h; p[k + 2] = z + q * t + w * c } };
export const oval = (s, n, Q, c, kx = .68, o = {}) => umisti(s, { ...o, kx }, s => s.rot(0, 0, n, Q, c, 0, Math.PI / n));
export const koule = (s, x, y, z, r, c, n = 6, fl = 0) => s.rot(x, z, n, [[0, y - r], [r * .87, y - r * .5], [r * .87, y + r * .5], [0, y + r]], c, fl);
export const nohy = (s, c, b = '#3a2f2a', o = {}) => { for (const q of [-1, 1]) { const k = (o.krok || 0) * q, r = o.roz ?? .095; s.tram([0, .84, q * .09], [k * .5 + .02, .46, q * r], .16, c); s.tram([k * .5 + .02, .48, q * r], [k, .07, q * r], .125, c); s.tram([k - .07, .05, q * r], [k + .17, .04, q * r], .1, b, 0, .09) } };
export const sed = (s, c, b = '#3a2f2a', v = .46) => { for (const q of [-1, 1]) { s.tram([0, v + .06, q * .09], [.42, v + .07, q * .09], .15, c); s.tram([.42, v + .1, q * .09], [.44, .07, q * .1], .11, c); s.tram([.38, .05, q * .1], [.62, .04, q * .1], .09, b, 0, .09) } };
export const trup = (s, c, o = {}) => { const d = o.d || 1, v = o.v || 0; oval(s, 8, [[.16 * d, .8], [.185 * d, .92], [.17 * d, 1.1], [.215 * d, 1.36], [.12, 1.47], [.05, 1.5]], c, o.kx ?? .68, { y: v }); if (o.pas) oval(s, 8, [[.187 * d, .9], [.187 * d, .96]], o.pas, .7, { y: v }) };
// paže z kloubů P: rameno, loket, zápěstí
export const paze = (s, P, c, o = {}) => { const w = o.w || .095; s.tram(P[0], P[1], w, c); s.tram(P[1], P[2], w * .85, o.pred || c); koule(s, ...P[2], .05, o.kuze || KUZE, 4) };
// hlava od krku: o = vlasy, vous, klobouk [[r,y],…], culík
export const hlava = (s, o = {}) => { const k = o.kuze || KUZE; s.rot(0, 0, 6, [[.05, -.04], [.05, .09]], k); oval(s, 8, [[0, .03], [.065, .05], [.098, .13], [.1, .21], [.07, .29], [0, .31]], k, 1);
  s.tri([.092, .185, 0], [.122, .145, 0], [.09, .135, -.018], k); s.tri([.092, .185, 0], [.09, .135, .018], [.122, .145, 0], k); for (const q of [-1, 1]) s.ctyr([.0965, .185, q * .024], [.0935, .185, q * .046], [.0935, .207, q * .046], [.0965, .207, q * .024], '#2b2320', 5);
  if (o.vlasy) { oval(s, 8, [[.1, .09], [.116, .2], [.085, .3], [0, .335]], o.vlasy, 1, { x: -.03 }); if (o.dlouhe) s.tram([-.07, .2, 0], [-.1, -.16, 0], .19, o.vlasy, 0, .08); if (o.culik) s.tram([-.12, .24, 0], [-.19, .04, 0], .07, o.vlasy) }
  if (o.vous) { s.tri([.1, .135, -.06], [.1, .135, .06], [.11, .0 - (o.vdl || 0), 0], o.vous); s.tri([.1, .135, -.06], [.11, -(o.vdl || 0), 0], [.03, .05, -.09], o.vous); s.tri([.1, .135, .06], [.03, .05, .09], [.11, -(o.vdl || 0), 0], o.vous) }
  if (o.klobouk) s.rot(-.01, 0, 8, o.klobouk, o.kb || '#b8372c'); if (o.stuha) s.rot(-.01, 0, 8, [[.128, .235], [.128, .265]], o.stuha) };
export const KL = { slamak: [[.25, .225], [.25, .24], [.125, .235], [.115, .34], [0, .36]], ksilt: [[.115, .21], [.12, .27], [.07, .33], [0, .345]], baret: [[.11, .22], [.17, .27], [.13, .33], [0, .35]], kulich: [[.118, .17], [.122, .24], [.08, .32], [0, .35]] };
export const ksilt = (s, c) => s.tram([.08, .225, 0], [.22, .21, 0], .15, c, 0, .018);
