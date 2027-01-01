// věže: Staroměstská mostecká věž, Prašná brána, radnice s orlojem, Klementinum, Petřín, Žižkov, metronom
const { cos, sin, PI } = Math, Z = '#e0b04a', G = '#36424d', SV = '#4a545e';
const strany = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export const mostecka = { id: 'mostecka', x: -242.8, z: -407.4, uhel: 14.875, stav(s) {
  const K = '#9a8a6e', T = '#6f634f', kz = -1.2, d = s.det;
  // dlažba v průjezdu, rampa k náměstí a nábřežní zeď pod věží
  s.kvadr(-6.4, 6.4, 4, 17.3, -4, 1.6, '#cfc4b0', { flv: 0 }); { const A = [[6.2, 17.3, -4.6], [6.2, 17.3, 2.2], [17, 13.5, 3.2], [17, 13.5, -5.6]], B = A.map(([a, , c]) => [a, 8, c]); s.plocha(A, '#cfc4b0', 0); for (const i of [1, 3]) s.ctyr(A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i], K, 0) } s.kvadr(-6.2, 18, 4, 14, -10, 6.5, '#cfc4b0', { flv: 0 });
  for (const [a, b] of [[-7.4, -3.8], [1.4, 5]]) s.kvadr(-6, 6, 4, 24.4, a, b, K); s.kvadr(-6, 6, 24.4, 41, -7.4, 5, K, { spod: true });
  for (const n of [-1, 1]) s.oblouk(n * 6, kz, n, 0, 5.2, 19, 23.8, 24.5, 6, K, { lom: true, ram: d && T, rub: T });
  s.rot(0, 6.2, 8, [[1.9, 4], [1.9, 44.5], [2.15, 44.5, SV, 1], [0, 51]], K, 0);
  s.komoly(0, kz, [[6.6, 6.8, 40.4], [6.6, 6.8, 41.6]], T, 0); for (const [nx, nz] of strany) { const w = nx ? 6.6 : 6.6, x = nx * 6.45, z = kz + nz * 6.65; s.tram([x - nz * w, 42.4, z + nx * w], [x + nz * w, 42.4, z - nx * w], .35, K, 0, 1.6) }
  s.klin(0, kz, 4.2, 4.6, 41.6, 56, 2.4, SV); for (const a of [-1, 1]) for (const b of [-1, 1]) s.vezicka(a * 6, kz + b * 6.2, 40.6, 1, 10, K, SV);
  if (!d) return;
  for (const y of [24.6, 31.8]) s.komoly(0, kz, [[6.25, 6.45, y], [6.25, 6.45, y + .6]], T, 0);
  for (const n of [-1, 1]) { const x = n * 6; // věžní okna a slepé arkády
    for (const q of [-2.8, 0, 2.8]) s.okno(x, 33.4, kz + q, n, 0, 1.7, 4.2, { t: 'rov', kam: T, pr: 1 }); for (let i = -4; i < 5; i++) s.tram([x + n * .15, 32.4, kz + i * 1.4], [x + n * .15, 40.4, kz + i * 1.4], .3, T); s.oblouk(x, kz, n, 0, 7, 25.4, 30.6, 31, 0, K, { lom: true, ram: T });
    if (n > 0) { for (const [q, h] of [[-1.7, 2.5], [1.7, 2.5]]) { s.socha(x + .55, 26.4, kz + q, h, '#c9bd9f', { a: 0 }); s.rot(x + .5, kz + q, 6, [[.3, 25.6], [.7, 26.4]], T) } s.socha(x + .6, 27.6, kz, 2.7, '#c9bd9f', { a: 0 }); for (const q of [-1.6, 1.6]) s.socha(x + .5, 34, kz + q * .88, 2.2, '#c9bd9f') } else s.naStene(x, kz, -1, 0, [[-1.2, 26.2], [1.2, 26.2], [1.2, 29.6], [-1.2, 29.6]], .15, '#c9bd9f', 0);
    ['#c0503c', '#e0b04a', '#3d6fa8', '#c0503c', '#e8e0cc', '#e0b04a', '#c0503c'].forEach((c, i) => s.naStene(x, kz, n, 0, [[(i - 3) * 1.05 - .42, 24.9], [(i - 3) * 1.05 + .42, 24.9], [(i - 3) * 1.05 + .42, 25.8], [(i - 3) * 1.05, 26.2], [(i - 3) * 1.05 - .42, 25.8]], .4, c, 0)) }
  for (const n of [-1, 1]) for (const q of [-3.4, 0, 3.4]) if (n < 0 || q) { s.okno(q, 34, kz + n * 6.2, 0, n, 1.5, 3.8, { t: 'rov', kam: T, pr: 1 }); s.okno(q, 26.6, kz + n * 6.2, 0, n, .9, 2.4, { kam: T }) }
  for (const y of [14, 22, 30, 38]) s.okno(0, y, 8, 0, 1, .5, 1.6, { t: 'rov', ram: .15, kam: T, od: -.05 });
} };

export const prasna = { id: 'prasna', x: 768.8, z: -527.7, uhel: 17.125, stav(s) {
  const K = '#7a6e5a', T = '#514839', L = '#978a70', d = s.det;
  for (const [a, b] of [[-7, -2.9], [2.9, 7]]) s.kvadr(-6.6, 6.6, 12, 26.5, a, b, K); s.kvadr(-6.6, 6.6, 26.5, 50, -7, 7, K, { spod: true }); for (const n of [-1, 1]) s.oblouk(n * 6.6, 0, n, 0, 5.8, 20.5, 26, 26.6, 6.6, K, { lom: true, ram: d && L, rub: T });
  s.komoly(0, 0, [[7.3, 7.7, 49], [7.3, 7.7, 50.4]], T, 0); for (const [nx, nz] of strany) { const w = 7.2, x = nx * 7.1, z = nz * 7.5; s.tram([x - nz * w, 51.2, z + nx * w], [x + nz * w, 51.2, z - nx * w], .35, K, 0, 1.6) }
  s.klin(0, 0, 4.9, 5.2, 50.4, 69, 2.8, SV); for (const a of [-1, 1]) for (const b of [-1, 1]) s.vezicka(a * 6.7, b * 7.1, 49.4, 1.15, 11.5, K, SV);
  if (!d) return;
  for (const a of [-1, 1]) for (const b of [-1, 1]) s.tram([a * 6.5, 13, b * 6.9], [a * 6.5, 49, b * 6.9], 1.2, T);
  for (const y of [27.2, 34.4, 42]) s.komoly(0, 0, [[6.95, 7.35, y], [6.95, 7.35, y + .7]], L, 0);
  for (const [nx, nz] of strany) { const R = nx ? 6.6 : 7, x = nx * R, z = nz * R, p = q => [x - nz * q, z + nx * q]; for (const q of [-2.1, 2.1]) { const [a, b] = p(q); s.okno(a, 43.4, b, nx, nz, 1.7, 5, { kam: L, pr: 1 }); s.okno(a, 28.8, b, nx, nz, 1.5, 4.8, { kam: L, sklo: T, fl: 0 }) } s.okno(x, 35.6, z, nx, nz, 2.4, 6, { kam: L, pr: 1 });
    for (const q of [-4.2, 4.2]) for (const y of [28.6, 35.8]) { const [a, b] = p(q); s.rot(a + nx * .5, b + nz * .5, 6, [[.25, y - 1.1], [.7, y]], L); s.socha(a + nx * .55, y, b + nz * .55, 2.9, '#b0a283', { a: Math.atan2(nz, nx) }); s.fiala(a + nx * .5, b + nz * .5, y + 3.2, .7, 3, L) } for (let i = -5; i < 6; i++) { const [a, b] = p(i * 1.15); s.tram([a + nx * .12, 42.7, b + nz * .12], [a + nx * .12, 49, b + nz * .12], .22, L) } if (nx) for (const q of [-4.7, 4.7]) { const [a, b] = p(q); s.okno(a, 15.5, b, nx, nz, 1.6, 8, { kam: L, sklo: T, fl: 0 }) } }
} };

export const radnice = { id: 'radnice', x: 236.8, z: -503.3, uhel: -27.625, stav(s) {
  const K = '#c2b28c', T = '#8f8162', cx = 23.4, cz = 10.1, d = s.det, R = 5.15;
  s.ctverec(cx, cz, [[R + .25, 11], [R + .25, 30], [R, 30], [R, 54]], K, 0); s.ctverec(cx, cz, [[R, 53.4], [R + .8, 54.6], [R + .8, 55.6], [0, 55.6]], T, 0); for (const [nx, nz] of strany) { const w = R + .7, x = cx + nx * w, z = cz + nz * w; if (d) for (let i = -4; i < 5; i++) s.tram([x - nz * i * 1.35, 55.6, z + nx * i * 1.35], [x - nz * i * 1.35, 57.6, z + nx * i * 1.35], .35, T); s.tram([x - nz * w, 57.9, z + nx * w], [x + nz * w, 57.9, z - nx * w], .5, K, 0, .7) }
  s.ctverec(cx, cz, [[R - .6, 55.6], [R - .6, 58.4]], G, 0); s.klin(cx, cz, R + .1, R + .1, 58.2, 68.5, 1.9, '#6d7568'); for (const a of [-1, 1]) for (const b of [-1, 1]) s.vezicka(cx + a * (R + .3), cz + b * (R + .3), 53.6, 1, 12, K, '#6d7568');
  // střecha arkýřové kaple
  s.rot(33.4, 9.9, 8, [[2.3, 11], [2.3, 29.5], [2.7, 29.5, SV, 1], [0, 39]], K, 0, PI / 8);
  if (!d) return;
  for (const [nx, nz] of strany) { const x = cx + nx * R, z = cz + nz * R; s.hodiny(x, 49.5, z, nx, nz, 2.2, .05, nz > 0 ? '#2f4668' : '#efe6cf'); s.okno(x, 41.5, z, nx, nz, 1.3, 3.2, { kam: T }); s.okno(x, 34, z, nx, nz, 1.1, 2.8, { kam: T }) } for (const y of [30, 45.8]) s.ctverec(cx, cz, [[R + .35, y], [R + .35, y + .6], [R, y + .8]], T, 0);
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (let y = 12; y < 53; y += 2.6) s.ctverec(cx + a * (R - .35), cz + b * (R - .35), [[.72, y], [.72, y + 1.3]], T, 0);
  for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = 2.3 * cos(PI / 8); if (cos(a) < -.5) continue; s.okno(33.4 + cos(a) * r, 18, 9.9 + sin(a) * r, cos(a), sin(a), 1.1, 9.5, { kam: T, pr: 1 }); const e = a + PI / 8; s.fiala(33.4 + cos(e) * 2.6, 9.9 + sin(e) * 2.6, 27, .5, 6, T); s.tram([33.4 + cos(e) * 2.5, 12, 9.9 + sin(e) * 2.5], [33.4 + cos(e) * 2.5, 28, 9.9 + sin(e) * 2.5], .5, T) }
  // orloj: kamenný rám, okénka apoštolů, kohout, figury
  const ox = 23.95, oz = 16.7; s.kvadr(ox - 3.3, ox + 3.3, 11.5, 27.4, oz - 1, oz + .12, '#b3a27c'); { // arkýř s okénky: před zdí domu z městských dat, za okénky jsou v zivot/orloj.js kola s apoštoly
    const W = '#b3a27c', D5 = { flv: 5, spod: true }; s.kvadr(ox - 3.28, ox + 3.28, 24.3, 24.5, oz, oz + .82, W, D5); s.kvadr(ox - 3.28, ox + 3.28, 26.35, 27.4, oz, oz + .82, W, D5); for (const [u, v] of [[-3.28, -1.87], [-.63, .63], [1.87, 3.28]]) s.kvadr(ox + u, ox + v, 24.5, 26.35, oz + .72, oz + .82, W, D5); s.naStene(ox, oz + .17, 0, 1, [[-3.28, 24.5], [3.28, 24.5], [3.28, 26.35], [-3.28, 26.35]], 0, '#4a3a2c', 5) } for (const q of [-3.1, 3.1]) { s.tram([ox + q, 11.5, oz + .3], [ox + q, 26, oz + .3], .8, T); s.fiala(ox + q, oz + .3, 26, .9, 5.5, T) } s.kvadr(ox - 3.4, ox + 3.4, 18.6, 19, oz, oz + .6, T); s.kvadr(ox - 3.4, ox + 3.4, 23.9, 24.3, oz, oz + .95, T, { spod: true }); s.sedlo(ox - 3.6, ox + 3.6, oz - 1.6, oz + 1.2, 27.4, 30.4, 'x', SV, { stit: T }); for (const q of [-1.25, 1.25]) { for (const y of [24.48, 26.37]) s.tram([ox + q - .72, y, oz + .84], [ox + q + .72, y, oz + .84], .13, T); for (const e of [-.67, .67]) s.tram([ox + q + e, 24.5, oz + .84], [ox + q + e, 26.35, oz + .84], .11, T) }
  // výklenek kohouta, kamenný anděl mezi okénky, konzoly pod figurami
  s.okno(ox, 25.95, oz, 0, 1, .74, 1.25, { od: .74, ram: .1, kam: T, sklo: '#3b3128', fl: 0 }); s.kvadr(ox - .38, ox + .38, 25.8, 25.95, oz + .8, oz + 1.42, T, { flv: 5, spod: true }); { const A = '#ddd5c4', z = oz + .98; s.rot(ox, z, 7, [[.12, 24.45], [.3, 24.62], [.24, 24.95], [.3, 25.15], [.1, 25.28]], A); s.rot(ox, z + .04, 7, [[0, 25.2], [.13, 25.32], [.14, 25.46], [0, 25.6]], A); for (const q of [-1, 1]) { s.plocha([[ox + q * .16, 24.75, z - .1], [ox + q * .52, 24.8, z - .12], [ox + q * .56, 25.45, z - .14], [ox + q * .3, 25.3, z - .12]], A, 0); } s.tram([ox - .3, 24.72, z + .3], [ox + .3, 24.72, z + .3], .16, A, 0, .05) }
  for (const q of [-3.55, -2.52, 2.52, 3.55]) for (const y of [14.8, 19.4]) s.rot(ox + q, oz + .95, 7, [[.08, y - .75], [.16, y - .5], [.3, y - .15], [.36, y - .05], [0, y - .045]], T, 0);
  // sousední dům s renesančním oknem
  s.kvadr(5.2, 16.6, 12, 32.4, 13.6, 14.62, '#e3b3a0'); for (const y of [19.4, 25.4, 31.9]) s.kvadr(5, 16.8, y, y + .45, 14.5, 15, '#efe0cc'); s.okno(10.9, 20.4, 14.62, 0, 1, 5.6, 4.4, { t: 'rov', kam: '#efe0cc', pr: 5, ram: .5 }); s.okno(10.9, 13, 14.62, 0, 1, 3, 5.6, { kam: T, ram: .8, sklo: '#54402f', fl: 0 }); for (const x of [6.8, 9.5, 12.3, 15]) s.okno(x, 26.8, 14.62, 0, 1, 1.4, 3.6, { t: 'rov', kam: '#efe0cc', pr: 1 }); s.okno(6.9, 14, 14.62, 0, 1, 1.4, 3, { kam: T }); s.okno(15, 14, 14.62, 0, 1, 1.4, 3, { kam: T });
} };

export const klementinum = { id: 'klementinum', x: -107.1, z: -462.4, uhel: -2.125, stav(s) {
  const K = '#ecdcb4', T = '#c9b286', M = '#5f9c88', cx = 69.5, cz = 4.5, d = s.det;
  s.ctverec(cx, cz, [[4.3, 9], [4.3, 44], [5, 44.4], [5, 45.4], [0, 45.4]], K, 0); s.rot(cx, cz, 8, [[3.5, 45.4], [3.5, 53.4], [4, 53.6]], K, 0, PI / 8); s.rot(cx, cz, 8, [[4, 53.6], [3.7, 55], [2.3, 56.8], [1.6, 58.2], [1.2, 58.6], [1.2, 60], [1.5, 60.1], [.5, 61.4], [0, 61.5]], M, 1, PI / 8);
  // Atlas s nebeskou sférou
  s.socha(cx, 61, cz, 2.6, '#8d9aa0', { zveda: true }); s.rot(cx, cz, 8, [[0, 63.4], [1, 64], [1.25, 64.7], [1, 65.4], [0, 66]], Z, 3);
  if (!d) return;
  for (const [nx, nz] of strany) { const x = cx + nx * 4.3, z = cz + nz * 4.3; for (const y of [35.6, 39.8]) for (const q of [-1.7, 1.7]) s.okno(x - nz * q, y, z + nx * q, nx, nz, 1.3, 2.8, { t: 'obl', kam: '#f7efdc' }); s.naStene(x, z, nx, nz, [[-4.5, 34.4], [4.5, 34.4], [4.5, 34.9], [-4.5, 34.9]], .3, T, 0); for (const q of [-4.05, 0, 4.05]) s.tram([x - nz * q + nx * .1, 34.4, z + nx * q + nz * .1], [x - nz * q + nx * .1, 44, z + nx * q + nz * .1], .55, T); const w = 4.8; s.zabradli([cx + nx * w - nz * w, cz + nz * w + nx * w], [cx + nx * w + nz * w, cz + nz * w - nx * w], 45.4, 1.2, '#4b5a58', 1.2) }
  for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = 3.5 * cos(PI / 8); s.okno(cx + cos(a) * r, 47, cz + sin(a) * r, cos(a), sin(a), 1.4, 4.6, { t: 'obl', kam: '#f7efdc', ram: .25 }) }
} };

export const petrin = { id: 'petrin', x: -1564.4, z: -112.3, uhel: 0, stav(s) {
  const C = '#74675b', S = '#8a7d70', y0 = 143.4, d = s.det, w = y => 1.9 + 8.8 * Math.pow(1 - y / 59, 2.3), R = [[-1, -1], [1, -1], [1, 1], [-1, 1]], kr = d ? 4 : 11;
  for (let y = 4; y < 54; y += kr) for (let i = 0; i < 4; i++) { const [a, b] = R[i], [c, e] = R[(i + 1) % 4], p = w(y), q = w(y + kr), Y = y0 + y; s.tram([a * p, Y, b * p], [a * q, Y + kr, b * q], .8, C); s.tram([a * p, Y, b * p], [c * q, Y + kr, e * q], .3, C); s.tram([c * p, Y, e * p], [a * q, Y + kr, b * q], .3, C); s.tram([a * q, Y + kr, b * q], [c * q, Y + kr, e * q], .35, C) }
  s.rot(0, 0, 8, [[1.25, y0], [1.25, y0 + 54]], S, 0); s.rot(0, 0, 8, [[9.6, y0 - 1], [9.6, y0 + 3.6], [10.2, y0 + 3.6, '#a8523f', 1], [2, y0 + 6.4]], '#e6dcc4', 0, PI / 8);
  for (const [y, r] of [[20, 6.4], [51, 3.9]]) { s.rot(0, 0, 8, [[r * .7, y0 + y - 1.4], [r, y0 + y], [r, y0 + y + .3], [0, y0 + y + .3]], C, 0, PI / 8); s.rot(0, 0, 8, [[r, y0 + y + 1.4], [r, y0 + y + 1.7]], C, 0, PI / 8) }
  s.rot(0, 0, 8, [[3.2, y0 + 51.4, '#9fb4b8', 2], [3.2, y0 + 54.4], [3.7, y0 + 54.4, '#5a5048', 1], [1.6, y0 + 57.6], [1.2, y0 + 57.6, C, 0], [1.2, y0 + 59], [1.5, y0 + 59, '#5a5048', 1], [.2, y0 + 61], [.1, y0 + 66]], C, 0, PI / 8);
  if (!d) return; for (let i = 0; i < 8; i++) { const a = PI / 8 + i * PI / 4; for (const [y, r] of [[20, 6.4], [51, 3.9]]) s.tram([cos(a) * r, y0 + y, sin(a) * r], [cos(a) * r, y0 + y + (y > 30 ? 3.4 : 1.6), sin(a) * r], .18, C); const e = i * PI / 4, q = 9.6 * cos(PI / 8); s.okno(cos(e) * q, y0 + (i % 2 ? .8 : -.2), sin(e) * q, cos(e), sin(e), i % 2 ? 4 : 2, i % 2 ? 2 : 3, { t: 'rov', pr: 2, kam: '#fff6e2' }) }
  for (let y = 2; y < 50; y += 1.5) { const a = y * .9; s.tram([cos(a) * 1.3, y0 + y, sin(a) * 1.3], [cos(a) * 2.2, y0 + y, sin(a) * 2.2], .5, S, 0, .15); s.tram([cos(a) * 2.2, y0 + y + .6, sin(a) * 2.2], [cos(a + 1.35) * 2.2, y0 + y + 2.1, sin(a + 1.35) * 2.2], .16, S) }
} };

export const zizkov = { id: 'zizkov', x: 2433, z: 164.6, uhel: 0, stav(s) {
  const C = '#cfd6da', T = '#aab4ba', O = '#4d6270', y0 = 72.5, d = s.det, P = [[9, 0], [-4.5, 7.8], [-4.5, -7.8]], n = d ? 14 : 8;
  P.forEach(([x, z], i) => { const h = i ? 134 : 162, r = i ? 2.4 : 3.2; s.rot(x, z, n, [[r + .5, y0], [r, y0 + 8], [r, y0 + h], [i ? .5 : 2.2, y0 + h + 3]], C, 0); if (!i) s.rot(x, z, 8, [[2.2, y0 + 165, '#eef1f2'], [1.7, y0 + 190, '#c0503c'], [1.6, y0 + 194, '#eef1f2'], [1.4, y0 + 198, '#c0503c'], [1.1, y0 + 202, '#eef1f2'], [.3, y0 + 214], [.1, y0 + 216]], C, 0) });
  // kabiny po třech ve třech patrech
  for (const [y, h, l] of [[63, 8.5, 9.2], [92, 6.5, 8.4], [108, 6.5, 8.4]]) for (const a of [PI / 3, PI, -PI / 3]) { const f = [cos(a), sin(a)], g = [-f[1], f[0]], q = (u, v, t) => [f[0] * u + g[0] * v, y0 + y + t, f[1] * u + g[1] * v], V = 5.6, r = (u0, u1, v, t0, t1, c, fl) => { const A = [[u0, -v], [u1, -v], [u1, v], [u0, v]]; for (let i = 0; i < 4; i++) { const [m, k] = A[i], [e, w] = A[(i + 1) % 4]; s.ctyr(q(m, k, t0[i > 0 && i < 3 ? 1 : 0] ?? t0[0]), q(e, w, t0[0]), q(e, w, t1[0]), q(m, k, t1[0]), c, fl) } }; const u0 = 3.6, u1 = 4.5 + l;
    r(u0, u1, V, [0], [h * .42], C, 0); r(u0, u1 + .05, V + .05, [h * .42], [h * .72], O, 2); r(u0, u1, V, [h * .72], [h], C, 0); for (const [t, k] of [[0, -1.4], [h, 1.2]]) { const A = [[u0, -V], [u1, -V], [u1, V], [u0, V]].map(([m, v]) => q(m, v, t)), B = [[u0 + .6, -V + 1], [u1 - 1.4, -V + 1], [u1 - 1.4, V - 1], [u0 + .6, V - 1]].map(([m, v]) => q(m, v, t + k)); for (let i = 0; i < 4; i++) s.ctyr(A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i], T, k > 0 ? 1 : 0); s.plocha(B, k > 0 ? C : T, k > 0 ? 1 : 0) } }
  for (const y of [36, 80, 103, 122, 131]) s.rot(0, 0, 9, [[9, y0 + y], [9.6, y0 + y + .5], [9.6, y0 + y + 1.3], [9, y0 + y + 1.6]], T, 0);
  if (!d) return;
  // mimina lezoucí po tubusech
  const mim = (x, z, r, a, y, k) => { const f = [cos(a), sin(a)], g = [-f[1] * k, f[0] * k], q = (o, v, t) => [x + f[0] * (r + o) + g[0] * v, y0 + y + t, z + f[1] * (r + o) + g[1] * v], B = '#2f353a', t = (A, E, w) => s.tram(q(...A), q(...E), w, B); t([.9, 0, -.9], [1, .2, 1.1], 1.25); t([1, .2, 1], [1.15, .35, 2.2], 1.35); for (const v of [-1, 1]) { t([.8, v * .6, .8], [.3, v * 1.3, 1.6 + v * .5], .5); t([.8, v * .5, -.8], [.3, v * 1.15, -1.5 + v * .6], .6) } };
  [[0, .6, 22, 1], [0, 2.6, 44, -1], [1, 2, 30, 1], [1, 3.4, 52, -1], [2, -2, 24, 1], [2, -3.6, 47, 1], [0, -.7, 58, 1], [0, 1.5, 140, 1], [0, -2, 150, -1], [0, 0, 126, 1]].forEach(([i, a, y, k]) => mim(P[i][0], P[i][1], (i ? 2.4 : 3.2) - .1, a, y, k));
} };

export const metronom = { id: 'metronom', x: -75.5, z: -1361, uhel: -23.6, stav(s) {
  const K = '#b7ad99', T = '#98907e', C = '#c63b30', d = s.det;
  s.kvadr(-29, 29, 48, 57.4, -6.5, 6.5, K, { vrch: '#cfc6b2' }); s.kvadr(-8, 8, 57.4, 59.6, -4.5, 4.5, K, { vrch: '#cfc6b2' });
  // schodiště dolů k nábřeží
  for (const q of [-1, 1]) for (let i = 0; i < (d ? 9 : 3); i++) { const k = d ? 1 : 3; s.kvadr(q * 21 - 6, q * 21 + 6, 44, 57 - i * k * 1.05, 6.5 + i * k * 1.5, 6.5 + (i + 1) * k * 1.5, K, { vrch: '#cfc6b2' }) } s.kvadr(-14, 14, 44, 55, 6.5, 13, T, { vrch: '#cfc6b2' });
  // stroj a kyvadlo
  s.komoly(0, 0, [[4, 2.2, 59.6], [2.6, 1.6, 63]], C, 0); const a = .42, q = (t, w, z) => [sin(a) * t + cos(a) * w, 61.5 + cos(a) * t - sin(a) * w, z]; for (const z of [-.45, .45]) for (const w of [-1, 1]) s.tram(q(-1.5, w * .9, z), q(23, w * .12, z * .3), .34, C); if (d) for (let t = 0; t < 21; t += 2) { const w = .9 - t * .034; for (const z of [-.42, .42]) { s.tram(q(t, -w, z), q(t + 2, w - .07, z), .2, C); s.tram(q(t, w, z), q(t, -w, z), .2, C) } } s.tram(q(12.5, 0, 0), q(14.8, 0, 0), 2.4, C); s.tram(q(-1, 0, -1.3), q(-1, 0, 1.3), 1.6, '#5a2a26');
  if (d) { s.zabradli([-28.6, 6.2], [-15.5, 6.2], 57.4, 1.1, T); s.zabradli([15.5, 6.2], [28.6, 6.2], 57.4, 1.1, T); for (const x of [-26, 26]) s.rot(x, 0, 8, [[1.6, 57.4], [1.6, 58.2], [2.1, 59.4], [0, 59.4]], T) }
} };
