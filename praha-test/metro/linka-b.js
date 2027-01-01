// linka B: sklo, keramika a kámen; barvy a rozložení podle fotek (odkazy ve STAV.md)
import { trojlodni, desky, mix, ton, N, X, BILA } from './obklad.js';
import { hala, lavice } from './haly.js';
const posun = (P, n, k) => P.map((v, i) => v + n[i] * k), KR = '#efe3c6', BI = '#eeebe2', ZAR = '#ffe55c';
// svislé nerezové lišty na krajích stěny pilíře
const listy = (s, [a, b, c, d], n, col = '#c9ccce') => { const l = Math.hypot(b[0] - a[0], b[2] - a[2]), t = .07 / l, B = (A, E, u) => posun(A.map((v, i) => v + (E[i] - v) * u), n, .025); for (const u of [0, 1 - t]) s.ctyr(B(a, b, u), B(a, b, u + t), B(d, c, u + t), B(d, c, u), col, 3) };
const OBL = [[N, 0], [2.4, .05], [3.1, .18], [3.6, .36]];

export const B = {
  'andel-b': { stav(s) {
    const RU = ['#c98a72', '#bd7a66', '#d39a80', '#b87062', '#c48f78', '#cf8f74'];
    trojlodni(s, { pary: 27, lod: 94.5, otvor: 2.3, strop: '#efece4', zebra: '#cfcabf', vystup: [-1, 1], profil: OBL, ovaly: 1,
      rady: [[.48, 'm', '#4a362c', .6], [.47, 'm', '#54402f', .6], ...Array.from({ length: 6 }, () => [.55, 'm', RU, 1.9])],
      pilir: (s, a, b, c, d, nu, st, n, nv) => desky(s, a, b, c, d, Math.max(1, nu - 1), nv, '#e9e4d6', .05),
      celo: '#8a6a52', podlaha: '#c4bfb6', tram: '#d9d5ca', podhled: '#bdb9af', prostup: '#dcd8cd', rimsa: '#e9e6dd', pas: '#bdb9af', klenba: '#e6e3da', sten: '#ded9cc' });
    // bronzové reliéfy jen naznačené
    for (const q of [1, -1]) for (const x of [-39, -13, 13, 39]) { const W = (x, a, k) => [x, 2.3 + Math.sin(a) * (4.4 - k), q * (9.3 + Math.cos(a) * (4.4 - k))]; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const a = -.38 + i * .15, u = x - .9 + j * .6, k = .05 + ((i * 2 + j * 3) % 4) * .025; s.ctyr(W(u, a, .05), W(u + .6, a, k), W(u + .6, a + .15, .05), W(u, a + .15, k), ton('#6b5a3c', i, j, .18), 3) } }
    // dlažba: červené čtverce se šedým středem
    const ct = (x, z, r, c, y) => s.ctyr([x - r, y, z - r], [x + r, y, z - r], [x + r, y, z + r], [x - r, y, z + r], c, 0);
    for (let x = -50.5; x < 51; x += 3) { for (const q of [1, -1]) { ct(x, q * 6.8, 1, '#a5604e', 1.11); ct(x, q * 6.8, .5, '#cdc9c0', 1.12) } if (Math.abs(x) < 46) for (const z of [-1.5, 1.5]) { ct(x, z, 1, '#a5604e', 1.11); ct(x, z, .5, '#cdc9c0', 1.12) } } } },
  'karlovo-namesti-b': { stav(s) {
    const SK = '#b8ab92';
    trojlodni(s, { pary: 18, lod: 88, otvor: 3, strop: KR, zebra: '#cdbf9e', vystup: [-1, 1], profil: OBL, roura: '#8f6332',
      rady: [[.5, 'm', '#4a332a', .5], [.48, 'm', '#553c30', .5], [1.45, 't', SK, 4], [.9, 't', SK, 2], [1.2, 't', SK, 3]],
      pilir: (s, a, b, c, d, nu, st, n, nv) => { if (st === 'b') return desky(s, a, b, c, d, 1, nv, '#5f6b60', .05); desky(s, a, b, c, d, 1, nv > 1 ? 9 : 9, ['#c4b89f', '#a3967e', '#d6ccb6'], 0, 4); listy(s, [a, b, c, d], n) },
      celo: '#8a7a5c', podlaha: '#8b8a82', tram: '#8b8878', podhled: '#77766c', prostup: '#87877c', rimsa: '#e3d2a6', pas: '#b7a67c', klenba: '#ecd9a8', sten: '#d9ccab' }) } },
  'narodni-trida-b': { stav(s) {
    const HO = '#c48d1e';
    trojlodni(s, { pary: 15, lod: 88, otvor: 3.4, strop: KR, zebra: '#cfc19f', vystup: [-1, 1], profil: OBL, zare: ZAR,
      rady: [[.5, 'm', '#4a2a2a', .6], [.35, 'm', '#563232', .6], [1.56, 'l', HO, '#e6b93a'], [.84, 'p', '#edbd35'], [1.25, 'l', '#b9831c', '#e6b93a']],
      pilir: (s, a, b, c, d, nu, st, n, nv) => { desky(s, a, b, c, d, 1, nv, st === 'b' ? '#b9831c' : HO, .05); listy(s, [a, b, c, d], n) },
      celo: '#5a3a30', podlaha: '#a39f97', tram: '#cfc6ae', podhled: '#a89f8a', prostup: '#b5ac97', rimsa: '#efe2c2', pas: '#c9bb97', klenba: '#f0e2bd', sten: '#b9831c' }) } },
  'mustek-b': { stav(s) {
    const KE = ['#b89468', '#a8845c', '#c4a47a', '#9a7650', '#b08c62'], KA = ['#c9baa0', '#b8a88c', '#d6c9b2', '#a8977c', '#c2b296'];
    trojlodni(s, { pary: 22, lod: 88, otvor: 2.5, strop: BI, zebra: '#c9c6bd', vystup: [-1, 1], roura: '#a8642a', navRoura: '#b06a2a', oval: { kam: KA, pruh: '#3a3431' },
      rady: [[.45, 'm', '#3f3a38', 2], [1.55, 'l', '#f2f0ea', '#c9c6bd'], [.43, 'm', KE, .6], [.41, 'm', KE, .6], [.41, 'm', KE, .6], [.43, 'm', ['#8d6a46', '#a07a52', '#97724c'], .6]],
      pilir: (s, a, b, c, d, nu) => desky(s, a, b, c, d, nu * 2, 4, KA, 0),
      celo: '#6a625a', podlaha: '#9d958b', tram: '#c6c3bb', podhled: '#8f8c86', prostup: '#9a9790', rimsa: '#d6d4cc', pas: '#a5a29a', klenba: '#c9c8c2', sten: '#b8a88c' }); for (const x of [-34, -31, -12, 14, 17, 33]) lavice(s, x, 0, '#4a2e22') } },
  'namesti-republiky-b': { stav(s) {
    const SK = '#a5743a';
    trojlodni(s, { pary: 18, lod: 88, otvor: 3, nx: 130, napis: 6.4, strop: '#f0ebdd', zebra: '#d2cab6', vystup: [-1, 1], profil: OBL, zare: ZAR,
      rady: [[.35, 'm', '#2e211c', .6], [.35, 'm', '#37271f', .6], [.33, 'p', '#f3f1ea'], [.7, 'c', SK], [.7, 'c', SK], [.82, 'c', SK, '#4a2d24'], [.72, 'c', SK]],
      pilir: (s, a, b, c, d, nu, st, n, nv) => { desky(s, a, b, c, d, 1, nv, st === 'b' ? '#5a4a26' : '#4c3722', .08, 4); listy(s, [a, b, c, d], n, '#8f8a80') },
      celo: '#4a3a2e', podlaha: '#b5a88e', tram: '#d9d1bd', podhled: '#b3ab98', prostup: '#c6bea9', rimsa: '#efe6cb', pas: '#cfc4a6', klenba: '#f3e6bf', sten: '#8a867e' }) } },
  'florenc-b': { stav(s) {
    const KE = ['#a89a80', '#8d7452', '#c9c0ac', '#9a8460', '#b8ac94', '#7a6244', '#d3ccbb'], KA = ['#c2b294', '#a8926e', '#d6ccb6', '#8f7650', '#b9a888'];
    trojlodni(s, { pary: 23, lod: 90, otvor: 2.5, strop: '#ecebe6', zebra: '#c9c8c2', vystup: [-1, 1], oval: { kam: KA, pruh: '#b5563a' },
      rady: [[.45, 'm', '#33261f', .6], ...Array.from({ length: 8 }, (_, i) => [.46, 'm', KE, .55])],
      pilir: (s, a, b, c, d, nu) => desky(s, a, b, c, d, nu * 2, 5, KA, 0),
      celo: '#4a3a2e', podlaha: '#aaa093', tram: '#b5583a', podhled: '#a4684c', prostup: '#b07a5e', rimsa: '#e9e7e0', pas: '#c9c8c2', klenba: '#e6e5df', sten: '#b0a082', kose: [-20, 6, 24] }); for (const x of [-32, -8, 15, 35]) lavice(s, x) } },
  'krizikova-b': { stav(s) {
    const OR = '#c2501f';
    trojlodni(s, { pary: 7, lod: 56, otvor: 4.6, strop: KR, zebra: '#cfc19f', profil: OBL, roura: '#9a6430',
      rady: [[.5, 'm', '#45292c', .7], [.48, 'm', '#4f3033', .7], [1.43, 'l', OR, '#8d3a1a'], [.84, 'p', '#cfd0cd'], [1.15, 'l', '#b5481d', '#8d3a1a']],
      pilir: (s, a, b, c, d, nu, st, n, nv) => { desky(s, a, b, c, d, st === 'n' || st === 's' ? Math.max(1, nu >> 1) : 1, nv, st === 'b' ? '#a8431d' : '#b84a1e', .05); listy(s, [a, b, c, d], n) },
      celo: '#7a3a24', podlaha: '#bdae98', tram: '#cfc5ae', podhled: '#8d8375', prostup: '#a0968a', rimsa: '#e9d9b0', pas: '#c6b58c', klenba: '#f1e2ba', sten: '#b5481d', kose: [-14, 10] }) } },
  'smichovske-nadrazi-b': { stav(s) {
    const BE = '#a89a84', H = 8, G = 4.45, L = 11.6;
    hala(s, { H, levy: L, podlaha: '#b5b0a6', celo: '#9a9080', lavice: [-24, -21, -6, 9, 12], drevo: '#6f6a62', kose: [-14, 18],
      stena: (s, q, P) => { if (q > 0) { const n = 130, d = 104 / n; for (let i = 0; i < n; i++) { const x = -X + i * d, c = ton(BE, i, 3, .08); s.ctyr(P(x, -.4), P(x + d * .5, -.4), P(x + d * .5, H), P(x, H), mix(c, '#000000', .32), 0); s.ctyr(P(x + d * .5, -.4, .1), P(x + d, -.4, .1), P(x + d, H, .1), P(x + d * .5, H, .1), c, 0); for (const u of [x + d * .5, x + d]) s.ctyr(P(u, -.4), P(u, -.4, .1), P(u, H, .1), P(u, H), mix(c, '#000000', .2), 0) }
          // hladký pás pro nápis
          s.ctyr(P(-X, 2, .11), P(X, 2, .11), P(X, 2.8, .11), P(-X, 2.8, .11), mix(BE, '#ffffff', .08), 0); return }
        // strana s ochozem: stěna za kolejí, ochoz s bílým parapetem a sloupy
        const z = -9.1; desky(s, [-X, -.4, z], [X, -.4, z], [X, G, z], [-X, G, z], 65, 1, BE, .1); s.ctyr([-X, G, z], [X, G, z], [X, G, -7.3], [-X, G, -7.3], '#8f8a80', 0); desky(s, [-X, G + .25, -L], [X, G + .25, -L], [X, G + .25, -7.5], [-X, G + .25, -7.5], 26, 1, '#9a958b', .06);
        s.kvadr(-X, X, G, G + 1.35, -7.5, -7.25, '#e9e6df', { flv: 0, spod: true }); desky(s, P(-X, G + .25), P(X, G + .25), P(X, H), P(-X, H), 52, 2, '#c9b894', .1); for (let x = -46; x < 47; x += 6.5) s.rot(x, -8.1, 10, [[.26, G + .25], [.26, H]], '#b9bcc0', 3) },
      strop: s => { s.ctyr([-X, H, -L], [X, H, -L], [X, H, 9.1], [-X, H, 9.1], '#2d2c2b', 0); for (let x = -X + .8; x < X - .5; x += 1.9) { s.kvadr(x, x + .5, H - .95, H - .1, -L, 9.1, '#b5952c', { spod: '#c9a838', vrch: false }); s.kvadr(x + .78, x + 1, H - .75, H - .68, -6, 7.4, BILA, { fl: 2, flv: 2, spod: BILA }) } } });
    // schodiště na konci nástupiště k příčnému ochozu
    const y1 = G + .25, n = 20, x0 = 37, x1 = 46; for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n, ya = N + (y1 - N) * i / n, yb = N + (y1 - N) * (i + 1) / n; s.ctyr([a, ya, -2.2], [a, ya, 2.2], [a, yb, 2.2], [a, yb, -2.2], '#8f8a80', 0); s.ctyr([a, yb, -2.2], [a, yb, 2.2], [b, yb, 2.2], [b, yb, -2.2], '#b9b3a7', 0) }
    for (const z of [-2.2, 2.2]) { s.plocha([[x0, N, z], [x1, N, z], [x1, y1 + 1, z], [x0, N + 1, z]], '#cfc6b2', 0); s.tram([x0, N + 1.05, z], [x1, y1 + 1.05, z], .12, '#b9bcc0', 3) } s.ctyr([x1, N, -2.2], [x1, N, 2.2], [x1, y1, 2.2], [x1, y1, -2.2], '#8f8a80', 0);
    s.ctyr([x1, y1, -7.5], [X, y1, -7.5], [X, y1, 9.1], [x1, y1, 9.1], '#9a958b', 0); s.ctyr([x1, G - .05, -7.5], [X, G - .05, -7.5], [X, G - .05, 9.1], [x1, G - .05, 9.1], '#7d786f', 0); for (const [a, b] of [[-7.25, -2.2], [2.2, 9.1]]) s.kvadr(x1 - .15, x1 + .1, G - .05, y1 + 1.1, a, b, '#e9e6df', { flv: 0, spod: true }) } }
};
