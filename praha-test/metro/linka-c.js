// linka C: mělké stanice s hranatým tunelem; barvy a rozložení podle fotek (odkazy ve STAV.md)
import { desky, mix, ton, nah, N, X, BILA } from './obklad.js';
import { hala, bocni, lamely, zarivky, pricne, lavice } from './haly.js';
// obdélník na stěně od y0 do y1, odsazený o k
const pas = (s, P, y0, y1, k, c, d = 0) => s.ctyr(P(-X, y0, k), P(X, y0, k), P(X, y1, k), P(-X, y1, k), c, d);
const obklad = (s, P, y0, y1, k, nu, nv, col, v = .07) => desky(s, P(-X, y0, k), P(X, y0, k), P(X, y1, k), P(-X, y1, k), nu, nv, col, v);

export const C = {
  'vltavska-c': { stav(s) {
    const KE = ['#a07a3c', '#8a6430', '#b48e4c', '#7c5628', '#a8803e', '#94703a'];
    hala(s, { C: 1, H: 5, podlaha: '#a59f92', celo: '#6b5334', lavice: [-28, -10, 8, 26], kose: [-19, 17],
      stena: (s, q, P) => { pas(s, P, -.4, .7, 0, '#33302c'); desky(s, P(-X, .7), P(X, .7), P(X, 4.3), P(-X, 4.3), 104, 9, KE, 0, 0, q * 7); pas(s, P, 4.3, 5, 0, '#1f1f20');
        for (let i = 0; i < 104; i += 2) { const x = -X + i; s.ctyr(P(x - .06, .7, .06), P(x + .06, .7, .06), P(x + .06, 4.3, .06), P(x - .06, 4.3, .06), '#3b3026', 3) } },
      strop: s => { lamely(s, -X, X, -9.1, 9.1, 5, 40, '#a8a49a'); for (const q of [1, -1]) zarivky(s, q * 8.3, 4.78, { d: 7.9, krok: 8 }); pricne(s, 4.86, [-3.4, 0, 3.4], 4.6, 2.2) } }) } },
  'florenc-c': { stav(s) {
    hala(s, { C: 1, H: 5, jama: 7, podlaha: '#b5ada0', celo: '#a59d8f', lavice: [-33, -22, 21, 34], kose: [-27, 28],
      stena: (s, q, P) => { pas(s, P, -.4, .6, 0, '#57524b'); obklad(s, P, .6, 4.1, 0, 87, 5, '#cdc3b1', .09); pas(s, P, 4.1, 5, 0, '#201f20');
        // tmavé plastické pruhy mimo místa pro název
        for (const x of [-42, -13, 13, 42]) for (let i = 0; i < 9; i++) { const u = x - 1.8 + i * .4, k = .05 + nah(i, x) * .09; s.ctyr(P(u, .9, k), P(u + .32, .9, k), P(u + .32, 3.8, k), P(u, 3.8, k), ton('#5f5347', i, x, .15), 0) } },
      strop: s => { lamely(s, -X, X, -9.1, 9.1, 5, 44, '#c3c1ba'); for (const z of [-4.2, 4.2]) zarivky(s, z, 4.84); for (const q of [1, -1]) zarivky(s, q * 8.2, 4.8) } }) } },
  'hlavni-nadrazi-c': { stav(s) {
    bocni(s, { H: 5, podlaha: '#c6c0b4', celo: '#a8a49b',
      stena: (s, q, P) => { desky(s, P(-X, -.4), P(X, -.4), P(X, 5), P(-X, 5), 70, 5, '#e3ddcf', .07) },
      strop: s => { s.ctyr([-X, 5, -9.4], [X, 5, -9.4], [X, 5, 9.4], [-X, 5, 9.4], '#6f6d69', 0); for (let x = -X + 1; x < X; x += 2.2) s.kvadr(x, x + .7, 4.6, 5, -9.4, 9.4, '#9b9891', { spod: '#a8a59d', vrch: false }); for (const q of [1, -1]) zarivky(s, q * 5.1, 4.45, { d: 7.9, krok: 8 }) } });
    // tmavé sloupy mezi kolejemi
    for (let x = -48; x < 49; x += 4) s.kvadr(x - .45, x + .45, -.4, 4.6, -.33, .33, '#2b2724', { flv: 0 });
    for (const q of [1, -1]) for (const x of [-30, -12, 12, 30]) lavice(s, x, q * 8.7, '#3a322c') } },
  'muzeum-c': { stav(s) {
    // strop se k Hlavnímu nádraží po stupních snižuje
    const ST = [[-X, -40, 4.6], [-40, -28, 4.8], [-28, X, 5]];
    hala(s, { C: 1, H: 5, Hk: e => e < 0 ? 4.6 : 5, jama: 7, podlaha: '#a3a19b', celo: '#c9c5bb', lavice: [-24, 20, 33], kose: [-18, 26],
      stena: (s, q, P) => { pas(s, P, -.4, .6, 0, '#5c5954'); obklad(s, P, .6, 1.7, 0, 80, 2, '#e8e3d6'); obklad(s, P, 3.1, 5, 0, 80, 3, '#ece8dd');
        desky(s, P(-X, 1.7, .05), P(X, 1.7, .05), P(X, 3.1, .05), P(-X, 3.1, .05), 52, 1, ['#3a3b3e', '#46484b', '#313235', '#52545a'], 0, 0, q); for (const y of [1.7, 3.1]) s.ctyr(P(-X, y), P(X, y), P(X, y, .05), P(-X, y, .05), '#232427', 0);
        for (let x = -50; x < 50; x += 8) for (const [a, b] of [[x, x + 2.6]]) { s.ctyr(P(a, 3.1, .05), P(b, 3.1, .05), P(b, 3.4, .05), P(a, 3.4, .05), '#3f4144', 0); s.ctyr(P(a + 4, 1.4, .05), P(b + 4, 1.4, .05), P(b + 4, 1.7, .05), P(a + 4, 1.7, .05), '#3f4144', 0) } },
      strop: s => { ST.forEach(([a, b, h], i) => { lamely(s, a, b, -9.1, 9.1, h, 40, '#d6d3ca'); if (i) s.ctyr([a, ST[i - 1][2], -9.1], [a, ST[i - 1][2], 9.1], [a, h, 9.1], [a, h, -9.1], '#bdb9af', 0); for (let x = a + 1.5; x < b - .5; x += 3) for (const z of [-7.6, -4.4, -1.6, 1.6, 4.4, 7.6]) s.rot(x, z, 6, [[.2, h - .06], [.2, h - .01]], BILA, 2), s.plocha(Array.from({ length: 6 }, (_, i) => [x + Math.cos(i * Math.PI / 3) * .2, h - .06, z + Math.sin(i * Math.PI / 3) * .2]), BILA, 2) }) } }) } },
  'i-p-pavlova-c': { stav(s) {
    hala(s, { C: 1, H: 5, podlaha: '#9a9892', celo: '#a8a59c', lavice: [-33, -22, -11, 0, 11, 22, 33], kose: [-16.5, 16.5],
      stena: (s, q, P) => { pas(s, P, -.4, .6, 0, '#54514c'); obklad(s, P, .6, 4.1, 0, 78, 4, '#e2dccd', .06); pas(s, P, 4.1, 5, 0, '#1e1e1f'); for (let x = -48; x < 50; x += 4) { if ([-26, 0, 26].some(v => Math.abs(v - x) < 3)) continue; s.ctyr(P(x - .2, .6, .04), P(x + .2, .6, .04), P(x + .2, 4.1, .04), P(x - .2, 4.1, .04), '#8b8c8c', 0) } },
      strop: s => { lamely(s, -X, X, -9.1, 9.1, 5, 42, '#bdb9ae'); for (const z of [-5.2, 0, 5.2]) zarivky(s, z, 4.84) } });
    // šestiboké sloupy a světlejší příčné pruhy v dlažbě
    for (let x = -45; x < 46; x += 6) { for (const z of [-3.3, 3.3]) { s.rot(x, z, 6, [[.46, N], [.46, 5]], '#27302c', 0); s.rot(x, z, 6, [[.52, N], [.52, N + .14]], '#55595a', 3) } s.ctyr([x - .3, N + .012, -4.1], [x + .3, N + .012, -4.1], [x + .3, N + .012, 4.1], [x - .3, N + .012, 4.1], '#b9b6ae', 0) } } },
  'vysehrad-c': { stav(s) {
    bocni(s, { H: 5, podlaha: '#cfc2a8', celo: '#8f8b82',
      stena: (s, q, P) => { obklad(s, P, -.4, 1.9, 0, 52, 2, '#b9ad97'); pas(s, P, 1.9, 2.85, 0, '#dcd8ce');
        for (let x = -X; x < X; x += 2) { s.ctyr(P(x, 2.85), P(x + 2, 2.85), P(x + 2, 3.7), P(x, 3.7), '#a9c4d2', 4); s.ctyr(P(x, 3.7), P(x + 2, 3.7), P(x + 2, 4.6), P(x, 4.6), '#c4dbe6', 4); s.ctyr(P(x - (x > -X ? .07 : 0), 2.85, .05), P(x + .07, 2.85, .05), P(x + .07, 4.6, .05), P(x - (x > -X ? .07 : 0), 4.6, .05), '#2f2d2b', 3) }
        pas(s, P, 2.85, 2.95, .05, '#2f2d2b', 3); pas(s, P, 3.68, 3.75, .05, '#2f2d2b', 3); pas(s, P, 4.6, 5, 0, '#3a3733') },
      strop: s => { lamely(s, -X, X, -9.4, 9.4, 5, 44, '#b8b1a2'); for (const q of [1, -1]) { zarivky(s, q * 4.3, 4.84); zarivky(s, q * 7.4, 4.84) } } });
    for (const q of [1, -1]) { for (let x = -45; x < 46; x += 6) { s.rot(x, q * 5.2, 10, [[.34, N], [.34, 4.1]], '#35312e', 0); s.rot(x, q * 5.2, 10, [[.37, 4.1], [.37, 5]], '#b3342c', 3) } for (const x of [-30, -12, 12, 30]) lavice(s, x, q * 8.6) } } }
};
