// linka A: stanice s hliníkovým obkladem; barvy a rozložení podle fotek (odkazy ve STAV.md)
import { trojlodni, desky, mix } from './obklad.js';
const posun = (P, n, k) => P.map((v, i) => v + n[i] * k);
// svislý pruh přes stěnu pilíře mezi díly u0 a u1 šířky
const pruh = (s, [a, b, c, d], n, u0, u1, col, k = .025, dr = 3) => { const B = (A, E, t) => posun(A.map((v, i) => v + (E[i] - v) * t), n, k); s.ctyr(B(a, b, u0), B(a, b, u1), B(d, c, u1), B(d, c, u0), col, dr) };

export const A = {
  'staromestska-a': { stav(s) {
    const ZL = '#c4a654', ZS = '#d3bb70', OL = '#b89a48';
    trojlodni(s, { pary: 8, lod: 62, otvor: 4.5, nx: 112, strop: '#b0954a', hladky: ZL,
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
    trojlodni(s, { pary: 7, lod: 69, otvor: 4.6, nx: 108, strop: '#94793a', hladky: ZL,
      rady: [[.48, 'p', '#a58a45'], [.46, 'p', ZS], [.74, 'd', '#cfd0cc'], [.74, 'd', '#2e8fc4'], [.82, 'd', '#33369a', '#33369a'], [.74, 'd', '#2f93b8'], [.8, 'v', ZS], [.8, 'v', ZL], [.8, 'v', ZS], [.8, 'v', ZL], [.8, 'v', ZS]],
      // zlaté plechy jsou ve skupinách, mezi nimi hladké pruhy
      mezera: (x, j) => j > 5 && ((x + 52) % 13 + 13) % 13 < 2.6,
      pilir: (s, a, b, c, d, nu, st, n) => { if (st === 'n' || st === 's') return desky(s, a, b, c, d, nu, 3, '#e4e1d8', .07); desky(s, a, b, c, d, nu, 3, '#4c5054', .16); if (st === 'l') { const l = Math.hypot(b[0] - a[0], b[2] - a[2]), m = Math.round(l / .36); for (let i = 0; i < m; i++) pruh(s, [a, b, c, d], n, (i + .16) / m, (i + .84) / m, i % 2 ? '#9a958c' : '#c4beb2', .05) } },
      celo: '#8f7638', podlaha: '#bdb29c', tram: '#a98742', podhled: '#8a6f38', prostup: '#9b7c3d', rimsa: '#c39c4c', pas: '#2a3c4c', klenba: '#1f6b9c', sten: '#54585c', kose: [-20, 12] });
    // tmavé pruhy v podlaze střední lodi
    for (let x = -32; x < 33; x += 4.6) for (const [o, w] of [[0, .5], [.9, .25]]) s.ctyr([x + o, 1.112, -3.1], [x + o + w, 1.112, -3.1], [x + o + w, 1.112, 3.1], [x + o, 1.112, 3.1], '#8b8377', 0);
  } }
};
