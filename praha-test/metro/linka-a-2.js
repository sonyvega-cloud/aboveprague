// linka A mimo centrum; barvy a rozložení podle fotek (odkazy ve STAV.md)
import { trojlodni, desky, mix, nah, ton, N, X, BILA, lavicka, kos } from './obklad.js';
import { hala, lamely, zarivky, pricne, lavice } from './haly.js';
import { pas, obklad, rimsa, tvarovky, svitidlo, sloupy, rada, schody, nahoru, svetla, klenba, bocni2, podklad } from './haly-2.js';
// zelené svítidlo nad hranou nástupiště u stanic otevřených v roce 2015
const zelene = (s, z, y = 4.35) => { svitidlo(s, z, y, '#1f9a4c', { w: .24, h: .26 }); for (const q of [1]) s.tram([-X, y + .5, z], [X, y + .5, z], .07, '#3a3d40', 3) };
// čelo ražené stanice s eskalátory (plochý portál s rameny v pozadí)
const portal = (s, e, o = {}) => { const q = Math.sign(e), x = e - q * .05, w = o.w || 3.3, h = o.h || 4.3; s.ctyr([x, N, -w], [x, N, w], [x, h, w], [x, h, -w], o.c || '#b3ada0', 0); for (let i = 0; i < 3; i++) { const z = (i - 1) * 1.35; s.ctyr([x - q * .03, N, z - .5], [x - q * .03, N, z + .5], [x - q * .03, h - .7, z + .42], [x - q * .03, h - .7, z - .42], '#34363a', 3); for (const d of [-.62, .62]) s.kvadr(Math.min(x, x - q * 1.6), Math.max(x, x - q * 1.6), N, N + .95, z + d - .1, z + d + .1, '#b9bcc0', { fl: 3, flv: 0, vrch: '#24262a' }) } s.ctyr([x - q * .04, h - .5, -w * .8], [x - q * .04, h - .5, w * .8], [x - q * .04, h - .3, w * .8], [x - q * .04, h - .3, -w * .8], BILA, 2) };

const posun = (P, n, k) => P.map((v, i) => v + n[i] * k), listy = (s, [a, b, c, d], n, col = '#c9ccce', w = .07) => { const l = Math.hypot(b[0] - a[0], b[2] - a[2]), t = w / l, B = (A, E, u) => posun(A.map((v, i) => v + (E[i] - v) * u), n, .025); for (const u of [0, 1 - t]) s.ctyr(B(a, b, u), B(a, b, u + t), B(d, c, u + t), B(d, c, u), col, 3) };
// stojan s lampami uprostřed nástupiště
const stojan = (s, u) => { s.tram([u, N, 0], [u, 4.2, 0], .1, '#a9adb1', 3); for (const q of [1, -1]) { s.tram([u, 4, 0], [u, 4.5, q * 1.1], .06, '#8b8f92', 3); s.kvadr(u - .6, u + .6, 4.42, 4.52, q * 1.1 - .14, q * 1.1 + .14, BILA, { fl: 2, flv: 2, spod: BILA }) } };

export const A2 = {
  // povrchová stanice v zářezu: boční nástupiště pod prosklenou klenbou na betonových žebrech
  'nemocnice-motol-a': { stav(s) {
    const W = 9.5, BE = '#d3cfc4', Y = t => 5.2 + Math.sin(t) * 4.5, Z = t => Math.cos(t) * W, n = 8, prof = []; for (let i = 0; i <= n; i++) prof.push([Y(i * Math.PI / 2 / n), Z(i * Math.PI / 2 / n)]);
    bocni2(s, { W, podlaha: '#b9b8b2', celo: '#8f8d86', prof,
      stena: (s, q, P) => { podklad(s, P, 5.2); obklad(s, P, -.4, 2.05, 0, 26, 1, BE, .05); obklad(s, P, 2.05, 2.8, .02, 52, 1, ['#3f7f68', '#478a70', '#387560', '#50937a'], 0); obklad(s, P, 2.8, 5.2, 0, 26, 1, BE, .05); rimsa(s, P, 4.9, 5.2, .45, '#c6c2b6');
        for (let i = 0; i < 26; i++) for (let j = 0; j < n; j++) { const x = -X + i * 4, a = j * Math.PI / 2 / n, b = (j + 1) * Math.PI / 2 / n; s.ctyr([x, Y(a), q * Z(a)], [x + 4, Y(a), q * Z(a)], [x + 4, Y(b), q * Z(b)], [x, Y(b), q * Z(b)], ton('#a5cfe2', i, j, .13), 4); const k = .985; s.tram([x, Y(a) * k, q * Z(a) * k], [x + 4, Y(a) * k, q * Z(a) * k], .08, '#dfe3e2', 3) }
        for (let i = 0; i <= 26; i += 2) { const x = Math.max(-X + .25, Math.min(X - .25, -X + i * 4)); for (let j = 0; j < n; j++) { const a = j * Math.PI / 2 / n, b = (j + 1) * Math.PI / 2 / n, r = .955; s.tram([x, 5.2 + Math.sin(a) * 4.5 * r, q * Z(a) * r], [x, 5.2 + Math.sin(b) * 4.5 * r, q * Z(b) * r], .42, '#c9c5b9', 0, .5) } s.kvadr(x - .25, x + .25, 4.6, 5.3, q > 0 ? 8.7 : -9.5, q > 0 ? 9.5 : -8.7, '#bdb9ad', { flv: 0, spod: true }) } for (const x of [-34, -14, 14, 34]) lavice(s, x, q * 8.9, '#a8723f') }, strop: s => { } });
    for (const q of [1, -1]) { zelene(s, q * 4, 4.6); for (const x of rada(-44, 44, 11)) s.tram([x, 5, q * 4], [x, 9.1, q * 4], .035, '#b9bcc0', 3) } for (const q of [1, -1]) { const x = -X + .05; s.ctyr([x, N, q * 5.6], [x, N, q * 8.8], [x, 3.7, q * 8.8], [x, 3.7, q * 5.6], '#55585a', 3) } },
   venku(s) { const G = 5, W = 9.8, n = 7, Y = t => G - .4 + Math.sin(t) * 5.65, Z = t => Math.cos(t) * W, x0 = -52.3, x1 = 78, m = 52, B = '#c9c6bb', R = '#e6e9e8';
    for (const q of [1, -1]) { for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = j * Math.PI / 2 / n, b = (j + 1) * Math.PI / 2 / n, x = x0 + i * (x1 - x0) / m, v = x + (x1 - x0) / m; s.ctyr([x, Y(a), q * Z(a)], [v, Y(a), q * Z(a)], [v, Y(b), q * Z(b)], [x, Y(b), q * Z(b)], ton('#5f8fae', i, j, .18), 4) }
      for (let i = 0; i <= m; i += 2) { const x = x0 + i * (x1 - x0) / m; for (let j = 0; j < n; j++) { const a = j * Math.PI / 2 / n, b = (j + 1) * Math.PI / 2 / n, k = 1.008; s.tram([x, Y(a) * k, q * Z(a) * k], [x, Y(b) * k, q * Z(b) * k], .2, R, 3) } } for (let j = 0; j <= n; j++) { const a = j * Math.PI / 2 / n; s.tram([x0, Y(a) + .05, q * Z(a) * 1.005], [x1, Y(a) + .05, q * Z(a) * 1.005], .12, R, 3) } s.kvadr(x0, x1, G - 1.5, G + .5, q > 0 ? W - .1 : -W - .5, q > 0 ? W + .5 : -W + .1, B, { flv: 0 }) }
    for (const x of [x0, x1]) s.plocha([...Array.from({ length: n + 1 }, (_, j) => [x, Y(j * Math.PI / 2 / n), Z(j * Math.PI / 2 / n)]), ...Array.from({ length: n }, (_, j) => [x, Y((n - 1 - j) * Math.PI / 2 / n), -Z((n - 1 - j) * Math.PI / 2 / n)])], '#a9a69b', 0);
    // vestibul: nízká betonová budova s plochou střechou a přesahem
    s.kvadr(-69, -52.4, G - 1, G + 4, -11, 13, B, { flv: 1, vrch: '#9a978d' }); s.kvadr(-71, -52.4, G + 3.9, G + 4.5, -17, 13.6, '#d6d3c8', { flv: 1, spod: true, vrch: '#a5a298' }); for (const x of [-69, -61, -53]) s.kvadr(x - .5, x + .5, G - 1, G + 3.9, -16.4, -15.6, '#a87a3f', { flv: 0 }); for (const [z, q] of [[13.04, 1], [-11.04, -1]]) for (let x = -67; x < -56; x += 5) { s.ctyr([x, G + .3, z], [x + 3.4, G + .3, z], [x + 3.4, G + 2.9, z], [x, G + 2.9, z], '#5f7f8c', 4); for (const u of [0, 1.7, 3.4]) s.tram([x + u, G + .3, z + q * .03], [x + u, G + 2.9, z + q * .03], .1, '#8f9698', 3) } } },
  'nadrazi-veleslavin-a': { stav(s) {
    const CE = '#a8242a', OC = '#a9adb1', PR = [[N, 0], [3.6, 0]];
    trojlodni(s, { pary: 13, lod: 92, otvor: 5.3, strop: '#eceae4', zebra: '#9a9a96', vystup: [-1], roura: '#1f8a48', profil: PR,
      rady: [[.5, 'm', '#2a2726', 2], ...[CE, '#9a1f26', CE].map(c => [.58, 'p', c]), [.74, 'p', '#175246'], [.58, 'p', CE], [.56, 'p', '#9a1f26']],
      pilir: (s, a, b, c, d, nu, st, n, nv) => desky(s, a, b, c, d, st === 's' ? nu : 1, 3, st === 's' ? '#dcd9d0' : OC, .08, 3),
      celo: '#55524e', podlaha: '#cfcabd', tram: '#e3e0d7', podhled: '#b5b2aa', prostup: '#c6c3ba', rimsa: '#ebe8df', pas: '#1f8a48', klenba: '#eceae4', sten: '#c9c5ba', kose: [-28, 0, 28] }) } },
  'borislavka-a': { stav(s) {
    const V = '#5a1a26', VT = '#4c1420', L = '#8d8a86';
    klenba(s, { podlaha: '#d9d3c6', celo: '#57565a', strop: '#eceae4', spara: '#8f918f', ns: 13, pasy: [[.84, '#262223', 0, 8], [.5, V, .03], [.03, L, 0, 8], [.5, VT, .03], [.03, L, 0, 8], [.45, V, .03], [.03, L, 0, 8], [.79, '#13553f', 0, 4], [.03, L, 0, 8], [.5, V, .03], [.03, L, 0, 8], [.5, VT, .03], [.03, L, 0, 8], [.4, V, .03]] });
    for (const q of [1, -1]) zelene(s, q * 5.2);
    for (let i = 0; i < 24; i++) { const x = -49 + i * 4.25, z = (i % 3 - 1) * 2.1, rx = .9 + nah(i, 2) * .5; s.plocha(Array.from({ length: 14 }, (_, k) => [x + Math.cos(k * Math.PI / 7) * rx, N + .013, z + Math.sin(k * Math.PI / 7) * .5]), i % 2 ? '#8a4a3c' : '#9c5c4a', 0) }
    for (const u of [-32, -16, 0, 16, 32]) { stojan(s, u); lavice(s, u + 2.6, 0) } kos(s, -8, 0); kos(s, 24, 0); s.kvadr(-49.5, -46.5, N, 4.2, -2, 2, '#4a4b4e', { flv: 0 }); for (const z of [-.95, .95]) s.ctyr([-46.45, N, z - .65], [-46.45, N, z + .65], [-46.45, 3.3, z + .65], [-46.45, 3.3, z - .65], '#a9adb1', 3); portal(s, X, { c: '#56575a' }) } },
  'flora-a': { stav(s) {
    const ZL = '#c9a24a', RU = '#9c2f38';
    trojlodni(s, { vystup: [-1], pary: 6, lod: 33, otvor: 2.7, nx: 100, strop: '#e6dccb', zebra: '#c4b8a4',
      rady: [[.5, 'p', '#3a3330'], [.44, 'p', ZL], [.44, 'p', '#bd9640'], ...Array.from({ length: 4 }, () => [.46, 'v', RU, '#a8434a']), [.46, 'v', ZL]], hladky: RU, mezera: (x, j) => j === 8 && Math.abs(x) > 46,
      profil: [[N, 0], [2.4, .06], [3.1, .2], [3.6, .42]], pilir: (s, a, b, c, d, nu, st, n, nv) => desky(s, a, b, c, d, Math.max(1, nu), nv > 1 ? 2 : nv + 1, ['#b9b5ae', '#cac6bf', '#a9a59e', '#d6d3cc'], 0),
      celo: '#6e4a44', podlaha: '#aaa298', tram: '#d6cdbd', podhled: '#a39a8c', prostup: '#b9b0a2', rimsa: '#e3d2c0', pas: '#c4b09c', klenba: '#e6cdbd', sten: '#b9b0a4', kose: [-9, 9] }) } },
  'zelivskeho-a': { stav(s) {
    const OL = '#8f8240', ME = '#b5562a', BR = '#3c2e24';
    trojlodni(s, { vystup: [-1], pary: 10, lod: 56, otvor: 3, strop: '#ddd3c0', zebra: '#b9ae98', profil: [[N, 0], [2.4, .05], [3.1, .18], [3.6, .38]],
      rady: [[.5, 'p', '#3a332c'], [.44, 'p', OL], [.44, 'p', '#9a8c48'], [.46, 'p', ME], [.46, 'p', '#c2622f'], [.46, 'p', ME], [.44, 'p', '#9a8c48'], [.44, 'p', OL]],
      pilir: (s, a, b, c, d, nu, st, n, nv) => { if (st === 'b') return desky(s, a, b, c, d, 1, 2, ['#a9a6a0', '#b9b6b0', '#9a9791'], 0); const l = b[0] - a[0], m = Math.min(40, Math.round(l / .3)); desky(s, a, b, c, d, m, nv, [BR, '#4a3a2d', '#33271f'], 0, 3) },
      celo: '#5a4632', podlaha: '#9a8672', tram: '#c9bda6', podhled: '#8f8472', prostup: '#a39782', rimsa: '#a8683c', pas: '#8a5230', klenba: '#b3744a', sten: '#a8927a', kose: [-16, 4, 20] });
    for (let x = -25; x < 26; x += 3.1) for (const z of [-1.1, 0, 1.1]) { const y = 4.62 + Math.sqrt(1 - z * z / 7.29) * 1.35 - .14; s.ctyr([x - .28, y, z - .28], [x + .28, y, z - .28], [x + .28, y, z + .28], [x - .28, y, z + .28], BILA, 2) } } },
  'strasnicka-a': { stav(s) {
    const H = 4.9, HN = ['#4a2f22', '#553729', '#41281d'];
    hala(s, { H, podlaha: '#bdb5a6', celo: '#4a4038', lavice: [-26, -12, 12, 26], kose: [-19, 5, 19],
      stena: (s, q, P) => { podklad(s, P); obklad(s, P, -.4, .9, 0, 26, 1, '#2b2522'); tvarovky(s, P, .9, 2, 260, .07, (x, i) => HN[i % 3]); obklad(s, P, 2, 2.8, .02, 40, 1, '#553729', .1); tvarovky(s, P, 2.8, 4, 260, .07, (x, i) => HN[(i + 1) % 3]); for (const x of [-26, 0, 26]) pas(s, P, 2, 2.8, .08, '#d9d2c2', 0, x - 2.8, x + 2.8); obklad(s, P, 4, H, 0, 26, 1, '#231f1d') },
      strop: s => { for (const q of [1, -1]) { lamely(s, -X, X, q * 5.6, q * 9.1, H, 6, '#2b2826'); s.ctyr([-X, 4.5, q * 5.6], [X, 4.5, q * 5.6], [X, H, q * 5.6], [-X, H, q * 5.6], '#8d8678', 3) } lamely(s, -X, X, -5.6, 5.6, 4.5, 30, '#b5ad9c'); pricne(s, 4.38, [-3.2, 3.2], 4, 2.6) } });
    sloupy(s, rada(-40, 32, 8), [0], .16, 4.5, '#5a5d60', { n: 10, fl: 3 }); schody(s, X, { w: 2.2, H: 4.5 }) } },
  'skalka-a': { stav(s) {
    const BI = '#e9e7df', SZ = '#4f5f57', HN = '#6a4a38';
    hala(s, { H: 5, podlaha: '#b3ada2', celo: '#8a8880', lavice: [-38, -24, 20, 34], drevo: '#6f6a62', kose: [-31, 27],
      stena: (s, q, P) => { podklad(s, P); obklad(s, P, -.4, .8, 0, 26, 1, '#3a3937'); obklad(s, P, .8, 1.5, 0, 104, 1, BI, .07, 3); obklad(s, P, 1.5, 1.72, .02, 52, 1, HN, .05, 3); obklad(s, P, 1.72, 2.02, 0, 104, 1, BI, .07, 3); obklad(s, P, 2.02, 2.8, .02, 52, 1, SZ, .05, 3); obklad(s, P, 2.8, 3.1, 0, 104, 1, BI, .07, 3); obklad(s, P, 3.1, 3.3, .02, 52, 1, HN, .05, 3); obklad(s, P, 3.3, 4, 0, 104, 1, BI, .07, 3); obklad(s, P, 4, 5, 0, 26, 1, '#2a2928') },
      strop: s => { for (const q of [1, -1]) { lamely(s, -X, X, q * 5.5, q * 9.1, 5, 6, '#2c2b2a'); s.ctyr([-X, 4.55, q * 5.5], [X, 4.55, q * 5.5], [X, 5, q * 5.5], [-X, 5, q * 5.5], '#b5b2aa', 3) } lamely(s, -X, X, -5.5, 5.5, 4.55, 24, '#c9c5bb'); pricne(s, 4.43, [-2.9, 2.9], 3.5, 3) } });
    for (const x of rada(-45, 45, 9)) for (const z of Math.abs(x) < 12 ? [-3.3, 3.3] : [-3.3, 3.3]) { s.rot(x, z, 14, [[.3, N], [.3, 4.55]], '#b9bdc1', 3); s.rot(x, z, 14, [[.42, N], [.42, N + .12], [.3, N + .14]], '#8d9195', 3) } nahoru(s, -11, 1, 4.55, { w: 1.9, bok: '#dcd9cf' }); nahoru(s, 18, -1, 4.55, { w: 1.9, bok: '#dcd9cf' }) } },
  // povrchová stanice: betonové rámy, světlé vlnité desky, oranžový pás
  'depo-hostivar-a': { stav(s) {
    const H = 5.7, OR = '#e59418', BE = '#a5a198';
    hala(s, { H, podlaha: '#bab4a6', celo: '#9a968c', lavice: [-22, -6, 10], kose: [-14, 2, 20],
      stena: (s, q, P) => { podklad(s, P, 5.7); obklad(s, P, -.4, .9, 0, 26, 1, '#b3aea2'); for (const [a, b] of [[.9, 2], [2.85, H]]) for (let i = 0; i < 26; i++) for (let k = 0; k < 8; k++) { const x = -X + i * 4 + .25 + k * .4375; pas(s, P, a, b, k % 2 ? .0 : .03, k % 2 ? '#b5c0c9' : '#d3dae0', 3, x, x + .4375) } for (let i = 0; i <= 26; i++) { const x = Math.max(-X + .25, Math.min(X - .25, -X + i * 4)), z = q * 9.1; s.kvadr(x - .25, x + .25, -.4, H, Math.min(z, z - q * .1), Math.max(z, z - q * .1), BE, { vrch: false }) } rimsa(s, P, 2, 2.85, .13, OR, 3) },
      strop: s => { lamely(s, -X, X, -9.1, 9.1, H, 9, '#77746d'); for (let i = 0; i <= 26; i++) { const x = Math.max(-X + .25, Math.min(X - .25, -X + i * 4)); s.kvadr(x - .22, x + .22, 5, H, -9.1, 9.1, BE, { vrch: false, spod: true }) } for (let i = 0; i < 26; i += 1) if (i % 6 === 3) for (const u of [-1.1, 1.1]) s.ctyr([-X + i * 4 + .3, H - .03, u - .95], [-X + i * 4 + 3.7, H - .03, u - .95], [-X + i * 4 + 3.7, H - .03, u + .95], [-X + i * 4 + .3, H - .03, u + .95], '#dcecf4', 2); for (const q of [1, -1]) { for (let x = -X + .4; x < X - 3; x += 4) { s.tram([x, 4.75, q * 3.4], [x + 3.9, 4.75, q * 3.4], .3, BILA, 2, .1); s.tram([x, 4.86, q * 3.4], [x + 3.9, 4.86, q * 3.4], .4, '#b9bcbd', 3, .1) } s.tram([-X, 4.95, q * 3.8], [X, 4.95, q * 3.8], .12, '#4a4d50', 3) } } });
    for (const q of [1, -1]) { for (let x = 30; x < 50; x += 2) { s.ctyr([x + .05, N + .1, q * 3.9], [x + 1.95, N + .1, q * 3.9], [x + 1.95, N + 1.1, q * 3.9], [x + .05, N + 1.1, q * 3.9], '#b5cdd0', 4); s.tram([x, N, q * 3.9], [x, N + 1.15, q * 3.9], .07, '#b9bcc0', 3) } s.tram([30, N + 1.15, q * 3.9], [50, N + 1.15, q * 3.9], .08, '#b9bcc0', 3) } s.ctyr([X - .05, N, -3.4], [X - .05, N, 3.4], [X - .05, 4.2, 3.4], [X - .05, 4.2, -3.4], '#8fb0c4', 4); for (const z of [-3.4, -1.7, 0, 1.7, 3.4]) s.tram([X - .1, N, z], [X - .1, 4.2, z], .14, '#d99a1e', 3); s.tram([X - .1, 4.2, -3.4], [X - .1, 4.2, 3.4], .14, '#d99a1e', 3) } },
  'petriny-a': { stav(s) {
    const O = '#b8501f', OT = '#a34418', L = '#e9e4d8';
    klenba(s, { podlaha: '#ddd8cb', celo: '#5a5b5d', strop: '#eceae4', spara: '#8a8c8c', ns: 13, pasy: [[.84, '#2b2724', 0, 8], [.38, O, .05], [.06, L, 0, 8], [.38, O, .05], [.38, OT, .05], [.06, L, 0, 8], [.24, O, .03], [.06, L, 0, 8], [.79, '#12584c', 0, 4], [.06, L, 0, 8], [.38, O, .05], [.38, OT, .05], [.06, L, 0, 8], [.38, O, .05], [.5, '#8f3a14', .05]] });
    for (const q of [1, -1]) zelene(s, q * 5.2);
    // tmavé čtverce v dlažbě
    for (let i = 0; i < 64; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2 === 0) { const x = -51 + i * 1.6, z = -3.9 + j * 1.3; s.ctyr([x - .25, N + .012, z - .25], [x + .25, N + .012, z - .25], [x + .25, N + .012, z + .25], [x - .25, N + .012, z + .25], j % 3 ? '#5d5b57' : '#8b8880', 0) }
    // „ponorka“: stanoviště dozorčího s kulatým oknem a luxfery
    const be = '#aaa597', lx = '#b9d0c8'; s.rot(-3, 0, 14, [[1.35, N], [1.35, 4.5], [0, 4.5]], be, 0); for (let i = 0; i < 14; i++) if (i % 3) { const a = i * 2 * Math.PI / 14, b = (i + 1) * 2 * Math.PI / 14, p = (t, y) => [-3 + Math.cos(t) * 1.375, y, Math.sin(t) * 1.375]; for (let j = 0; j < 6; j++) s.ctyr(p(a + .04, N + .5 + j * .45), p(b - .04, N + .5 + j * .45), p(b - .04, N + .9 + j * .45), p(a + .04, N + .9 + j * .45), ton(lx, i, j, .14), 4) }
    s.kvadr(-3, 1.6, N, 3.2, -1.25, 1.25, be, { flv: 0 }); for (const q of [1, -1]) s.ctyr([-1.5, 2.1, q * 1.27], [1.5, 2.1, q * 1.27], [1.5, 3, q * 1.27], [-1.5, 3, q * 1.27], '#7f9a98', 4); s.kvadr(-5, -4.1, N, 2.5, -.75, .75, be, { flv: 0 });
    { const P = (r, k) => Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return [-5 - k, 2.45 + Math.sin(a) * r, Math.cos(a) * r] }); const A = P(.85, .0), B = P(.85, .35), C = P(.6, .35); for (let i = 0; i < 16; i++) { const j = (i + 1) % 16; s.ctyr(A[i], A[j], B[j], B[i], be, 0); s.ctyr(B[i], B[j], C[j], C[i], mix(be, '#ffffff', .15), 0) } s.plocha(P(.85, .0), be, 0); s.plocha(P(.6, .33), '#26404a', 4) }
    // výtahy pod betonovým „bochníkem“ na druhém konci
    const x = -49; s.kvadr(x - 1.6, x + 1.6, N, 4.3, -2, 2, '#4a4b4e', { flv: 0 }); for (const z of [-.95, .95]) s.ctyr([x + 1.62, N, z - .65], [x + 1.62, N, z + .65], [x + 1.62, 3.3, z + .65], [x + 1.62, 3.3, z - .65], '#a9987c', 3);
    const Q = [[4.3, 0], [4.35, 2.5], [4.75, 3.2], [5.4, 3.35], [6, 2.9], [6.35, 1.8], [6.4, 0]]; for (const q of [1, -1]) for (let i = 0; i + 1 < Q.length; i++) { const [a, b] = Q[i], [c, d] = Q[i + 1], k = i === 0 || i === 5 ? .5 : 0; s.ctyr([x - 2.4, a, q * b], [x + 2.4, a, q * b], [x + 2.4, c, q * d], [x - 2.4, c, q * d], ton('#b5a98f', i, q, .1), 0); for (const e of [-2.4, 2.4]) s.tri([x + e, a, q * b], [x + e, c, q * d], [x + e, 5.35, 0], '#b0a48a', 0) }
    portal(s, X, { c: '#56575a' }); for (const u of [-34, -18, 16, 32]) { kos(s, u, 0); s.tram([u + 1.2, N, 0], [u + 1.2, 4.2, 0], .1, '#a9adb1', 3); for (const q of [1, -1]) { s.tram([u + 1.2, 4, 0], [u + 1.2, 4.5, q * 1.1], .06, '#8b8f92', 3); s.kvadr(u + .6, u + 1.8, 4.42, 4.52, q * 1.1 - .14, q * 1.1 + .14, BILA, { fl: 2, flv: 2, spod: BILA }) } } } }
};
