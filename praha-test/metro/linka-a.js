// linka A: stanice s hliníkovým obkladem; barvy a rozložení podle fotek (odkazy ve STAV.md)
import { trojlodni, desky, mix, nah, N, NAPISY } from './obklad.js';
import { hala, lamely, zarivky, pricne } from './haly.js';
const posun = (P, n, k) => P.map((v, i) => v + n[i] * k);
// svislý pruh přes stěnu pilíře mezi díly u0 a u1 šířky
const pruh = (s, [a, b, c, d], n, u0, u1, col, k = .025, dr = 3) => { const B = (A, E, t) => posun(A.map((v, i) => v + (E[i] - v) * t), n, k); s.ctyr(B(a, b, u0), B(a, b, u1), B(d, c, u1), B(d, c, u0), col, dr) };

export const A = {
  'staromestska-a': { stav(s) {
    const ZL = '#c4a654', ZS = '#d3bb70', OL = '#b89a48';
    trojlodni(s, { vystup: [-1], pary: 8, lod: 62, otvor: 4.5, nx: 112, strop: '#b0954a', hladky: ZL,
      rady: [[.62, 'p', '#b8a258'], [.62, 'p', ZS], [.74, 'd', '#e2a183', ZS], [.74, 'd', '#dd4a2c', ZS], [.74, 'd', '#b81722', '#cdbb6c'], [.74, 'd', '#d22a22'], [.8, 'v', OL], [.8, 'v', ZL], [.8, 'v', OL], [.8, 'v', ZL], [.8, 'v', OL]],
      pilir: (s, a, b, c, d, nu, st) => desky(s, a, b, c, d, nu, 3, st === 'b' ? '#d9ceae' : '#e6dcc0', .09),
      celo: '#b0954a', podlaha: '#b7aa92', tram: '#7e2423', podhled: '#8c5a35', prostup: '#9a5a34', rimsa: '#c8ae62', pas: '#7e2423', klenba: '#a8834a', sten: '#d9ceb0', kose: [-22, 9] }) } },
  'mustek-a': { stav(s) {
    const SA = '#b9ab96', KAM = ['#6b5344', '#755c4b', '#644d3f', '#7c6452', '#6f5848', '#5e483b'];
    trojlodni(s, { pary: 24, lod: 92, otvor: 2.5, nx: 116, strop: '#9b8f7d', hladky: SA, napis: 5.6, vystup: [-1, 1], jama: 6,
      rady: [[.5, 'p', '#a99c88'], [.5, 'p', SA], [.45, 'p', '#c3b6a1'], [.72, 'd', '#dccb72', SA], [.72, 'd', '#dba413', SA], [.72, 'd', '#e0a90f', '#d3c6ac'], [.72, 'd', '#b98a17', SA], [.72, 'd', '#c6ae35', SA], [.8, 'p', '#a79a86'], [.8, 'v', '#b3a792'], [.8, 'v', '#a79b87'], [.8, 'v', '#b3a792']],
      // nahoře jen skupinky vypouklých plechů nad nápisy
      mezera: (x, j) => j > 8 && !(Math.abs(Math.abs(x) - 26) < 3.2 || Math.abs(x) < 3.2 || Math.abs(Math.abs(x) - 46) < 2.5),
      pilir: (s, a, b, c, d, nu, st, n) => { desky(s, a, b, c, d, Math.max(2, nu), st === 's' || st === 'b' ? 3 : 4, KAM, 0, 0); if (st === 'n' || st === 'l') pruh(s, [a, b, c, d], n, .42, .58, '#c8b77c'); },
      celo: '#9b8f7d', podlaha: '#aba59b', tram: '#8f8069', podhled: '#8d7f69', prostup: '#9b8c73', rimsa: '#cbb275', pas: '#5b4b2c', klenba: '#b9a22c', sten: '#a89b86' }) } },
  'namesti-miru-a': { stav(s) {
    const ZL = '#b08d3f', ZS = '#bd9a49';
    trojlodni(s, { vystup: [-1], pary: 7, lod: 69, otvor: 4.6, nx: 108, strop: '#94793a', hladky: ZL,
      rady: [[.48, 'p', '#a58a45'], [.46, 'p', ZS], [.74, 'd', '#cfd0cc'], [.74, 'd', '#2e8fc4'], [.82, 'd', '#33369a', '#33369a'], [.74, 'd', '#2f93b8'], [.8, 'v', ZS], [.8, 'v', ZL], [.8, 'v', ZS], [.8, 'v', ZL], [.8, 'v', ZS]],
      // zlaté plechy jsou ve skupinách, mezi nimi hladké pruhy
      mezera: (x, j) => j > 5 && ((x + 52) % 13 + 13) % 13 < 2.6,
      pilir: (s, a, b, c, d, nu, st, n) => { if (st === 'n' || st === 's') return desky(s, a, b, c, d, nu, 3, '#e4e1d8', .07); desky(s, a, b, c, d, nu, 3, '#4c5054', .16); if (st === 'l') { const l = Math.hypot(b[0] - a[0], b[2] - a[2]), m = Math.round(l / .36); for (let i = 0; i < m; i++) pruh(s, [a, b, c, d], n, (i + .16) / m, (i + .84) / m, i % 2 ? '#9a958c' : '#c4beb2', .05) } },
      celo: '#8f7638', podlaha: '#bdb29c', tram: '#a98742', podhled: '#8a6f38', prostup: '#9b7c3d', rimsa: '#c39c4c', pas: '#2a3c4c', klenba: '#1f6b9c', sten: '#54585c', kose: [-20, 12] });
    // tmavé pruhy v podlaze střední lodi
    for (let x = -32; x < 33; x += 4.6) for (const [o, w] of [[0, .5], [.9, .25]]) s.ctyr([x + o, 1.112, -3.1], [x + o + w, 1.112, -3.1], [x + o + w, 1.112, 3.1], [x + o, 1.112, 3.1], '#8b8377', 0);
  } },
  'hradcanska-a': { stav(s) {
    const ST = '#b9b398', SV = '#c6c1a8';
    trojlodni(s, { pary: 9, lod: 66, otvor: 4.3, nx: 108, strop: '#8d8875', hladky: ST,
      rady: [[.5, 'p', '#a9a68c'], [.46, 'p', '#bab69b'], [.74, 'v', '#d6a72a'], [.73, 'v', '#dc8424'], [.82, 'v', '#d9701c', '#d9701c'], [.74, 'v', '#d8a526'], [.8, 'd', SV], [.8, 'd', ST], [.8, 'd', SV], [.8, 'd', ST]],
      pilir: (s, a, b, c, d, nu, st) => desky(s, a, b, c, d, nu, 3, st === 'b' ? '#d3d1c9' : '#dfddd5', .06),
      celo: '#8d8875', podlaha: '#8f8d88', tram: '#a8a28a', podhled: '#8f8a75', prostup: '#a39d86', rimsa: '#bdb594', pas: '#5d4a30', klenba: '#9a6a34', sten: '#d3d1c9', kose: [-18, 11] }) } },
  'malostranska-a': { stav(s) {
    const ZL = '#b39a55', ZS = '#c0a863', KAM = ['#80868a', '#8d9396', '#747a7e', '#979c9e'];
    trojlodni(s, { pary: 4, lod: 46, otvor: 4.4, napis: 6.2, nx: 100, strop: '#8d7a45', hladky: ZL,
      rady: [[.33, 'p', '#8b7b4c'], [.7, 'd', ZS], [.7, 'v', '#b9bdb9'], [.7, 'v', '#3f8f5c'], [.82, 'v', '#1f5a3c', '#1f5a3c'], [.74, 'v', '#3a8a58'], [.8, 'd', ZL], [.8, 'd', ZS], [.8, 'd', ZL], [.8, 'd', ZS]],
      pilir: (s, a, b, c, d, nu) => desky(s, a, b, c, d, nu, 3, KAM, 0, 0, a[1]),
      celo: '#8d7a45', podlaha: '#9b9c98', tram: '#c0a850', podhled: '#83784f', prostup: '#8f845a', rimsa: '#c9b152', pas: '#4a4636', klenba: '#6f726c', sten: '#868c8f', kose: [-9, 9] });
    for (let x = -21; x < 22; x += 3.4) s.ctyr([x, 1.112, -3.1], [x + .7, 1.112, -3.1], [x + .7, 1.112, 3.1], [x, 1.112, 3.1], '#7f817e', 0) } },
  'muzeum-a': { stav(s) {
    const OL = '#a59a5e', OS = '#b3a86b';
    trojlodni(s, { vystup: [-1], pary: 9, lod: 69, otvor: 4.3, napis: 6.2, nx: 98, strop: '#857c52', hladky: OL,
      rady: [[.33, 'p', '#6c6548'], [.7, 'd', '#bdb878'], [.7, 'v', '#cf9a4a'], [.7, 'v', '#96502c'], [.82, 'v', '#7c3f26', '#6b3823'], [.74, 'v', '#d1a24c'], [.8, 'd', OS], [.8, 'd', OL], [.8, 'd', OS], [.8, 'd', OL]],
      pilir: (s, a, b, c, d, nu, st, n) => { desky(s, a, b, c, d, nu, 3, '#e9e6dd', .06); if (st !== 'b') { const B = (A, E, t) => posun(A.map((v, i) => v + (E[i] - v) * t), n, .02); s.ctyr(B(a, d, .36), B(b, c, .36), B(b, c, .48), B(a, d, .48), '#4a4c50', 0) } },
      celo: '#857c52', podlaha: '#a5a49e', tram: '#6f5636', podhled: '#7b6a4c', prostup: '#86745a', rimsa: '#8f7a54', pas: '#3f3225', klenba: '#8a5a34', sten: '#e4e1d8', kose: [-15, 15] }) } },
  'jiriho-z-podebrad-a': { stav(s) {
    const ZL = '#c9ab5e', ZS = '#d6ba70', TY = '#2e8f86';
    trojlodni(s, { vystup: [-1], pary: 7, lod: 54, otvor: 4.6, nx: 106, strop: '#a88c4c', hladky: ZL, napis: 6.2, profil: [[N, 0], [2.4, .05], [3.1, .2], [3.6, .45]],
      rady: [[.5, 'p', '#b99c55'], [.46, 'p', ZS], [.74, 'v', '#1c6a72'], [.73, 'v', '#1f7f86'], [.82, 'v', '#1a5f78', '#2d86a6'], [.74, 'v', '#1b6872'], [.8, 'd', ZS], [.8, 'd', ZL], [.8, 'd', ZS], [.8, 'd', ZL]],
      pilir: (s, a, b, c, d, nu, st, n, nv) => desky(s, a, b, c, d, nu, nv, '#dcc396', .07),
      celo: '#a88c4c', podlaha: '#b3aea3', tram: TY, podhled: '#3f9a90', prostup: '#57a89c', rimsa: '#2b4a5a', pas: TY, klenba: '#24485c', sten: '#e3e0d8', kose: [-12, 12] });
    // vypouklé čtvercové zářivky po rekonstrukci
    for (let x = -26; x < 26; x += 2.6) for (const q of [1, -1]) s.ctyr([x, 4.98, q * 2.56], [x + 1.7, 4.98, q * 2.56], [x + 1.7, 5.4, q * 2.16], [x, 5.4, q * 2.16], '#fbfdff', 2) } },
  'dejvicka-a': { stav(s) {
    const K = ['#c9bd6a', '#4d7a3a', '#5a3a26', '#8d3f26', '#a58a3a', '#eeeae0', '#d3c67c', '#4a2f20', '#8a6a34', '#6b4a2c', '#e2ddcf'];
    hala(s, { H: 4.8, podlaha: '#b3a795', celo: '#8f8a78', lavice: [-30, -27, 20, 23, 36], kose: [-24, 17, 40],
      stena: (s, q, P) => { s.ctyr(P(-52, -.4), P(52, -.4), P(52, 4.8), P(-52, 4.8), '#3a342c', 0); const n = 216, d = 104 / n; for (let i = 0; i < n; i++) { const x = -52 + i * d, c = K[Math.floor(nah(i, q) * K.length)], k = NAPISY.some(v => Math.abs(v - x - d / 2) < 3) ? .06 : .05 + nah(i, 7) * .09, e = .02; s.ctyr(P(x + e, .35, k), P(x + d - e, .35, k), P(x + d - e, 3.8, k), P(x + e, 3.8, k), c, 0); for (const u of [x + e, x + d - e]) s.ctyr(P(u, .35), P(u, .35, k), P(u, 3.8, k), P(u, 3.8), mix(c, '#000000', .35), 0) }
        // šikmý bílý nosník nad kolejí
        s.ctyr(P(-52, 4.05, .25), P(52, 4.05, .25), P(52, 4.8, 2.1), P(-52, 4.8, 2.1), '#e6e2d8', 0); s.ctyr(P(-52, 4.05), P(52, 4.05), P(52, 4.05, .25), P(-52, 4.05, .25), '#cfcabd', 0) },
      strop: s => { lamely(s, -52, 52, -9.1, 9.1, 4.8, 46, '#b5b0a6'); for (const q of [1, -1]) zarivky(s, q * 5.3, 4.55); pricne(s, 4.68, [0], 5.2, 3) } });
    // obložené stanoviště uprostřed nástupiště
    s.kvadr(-16, -11, N, 3.5, -1.3, 1.3, '#4c4843', { flv: 0 }); s.kvadr(-16.02, -10.98, 2.1, 3.1, -1.32, 1.32, '#9fb4b8', { fl: 4, flv: 0 }) } }
};
