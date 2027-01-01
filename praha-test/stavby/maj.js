// Obchodní dům Máj podle fotek po rekonstrukci (2024 a 2025). Celá stavba je tady, hmota z dat města se pod ní vynechá (OBRYS).
// Tahle verze má přednost před budovy/stavby-8.js, zapojuje se v praha.js, takže ji nová dávka v budovy/ nepřepíše.
// Osy: x k východu, z k jihu, průčelí do Národní je na severu, slepá stěna do Spálené na západě.
const B = '#f3f3ee', Y = '#e0a52e', SK = '#86b2c4', SKT = '#5f8296', K = '#cdc9bc', K2 = '#d9dad5', SP = '#b9b6aa', T = '#3b444c', R = '#a9aeae', { cos, sin, PI, hypot } = Math;
export const OBRYS = [[-27.1, -30.6], [-27, 5.6], [-27.3, 35.4], [18.8, 35.3], [18.7, 29.2], [27.1, 29.1], [27.2, 11.8], [21.8, 11.8], [21.8, 12.3], [18.4, 12.3], [18.6, -32.3], [18.3, -35.4]];
// stěna: bod q(a, y, o), a běží zprava doleva při pohledu zvenku, o ven ze stěny
const stena = (x, z, nx, nz) => (a, y, o = 0) => [x - nz * a + nx * o, y, z + nx * a + nz * o];
const deska = (s, q, a, b, y0, y1, o, c, fl = 0) => s.ctyr(q(a, y0, o), q(b, y0, o), q(b, y1, o), q(a, y1, o), c, fl);
// lišta s tloušťkou (čelo a boky), ať u skla nic neprobleskuje
const lista = (s, q, a, b, y0, y1, o, h, c, fl = 0) => { const P = [[a, y0], [b, y0], [b, y1], [a, y1]]; deska(s, q, a, b, y0, y1, o + h, c, fl); P.forEach(([u, v], i) => { const [w, t] = P[(i + 1) % 4]; s.ctyr(q(u, v, o), q(w, t, o), q(w, t, o + h), q(u, v, o + h), c, 0) }) };
const mriz = (s, q, a, b, y0, y1, o, n, m, c, w = .14, h = .12) => { for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n; deska(s, q, u - w / 2, u + w / 2, y0, y1, o + h, c) } for (let j = 0; j <= m; j++) { const v = y0 + (y1 - y0) * j / m; deska(s, q, a, b, v - w / 2, v + w / 2, o + h * 1.3, c) } };
// nápis MÁJ: vysoká úzká písmena, zvenku čitelná zleva doprava
function napis(s, q, a0, y, h, o, c) {
  const w = h * .34, t = h * .15, m = h * .12, P = (x, v, d) => q(a0 - x, y + v, o + d), tah = (A, C) => { const l = hypot(C[0] - A[0], C[1] - A[1]), u = -(C[1] - A[1]) / l * t / 2, v = (C[0] - A[0]) / l * t / 2, F = [[A[0] + u, A[1] + v], [C[0] + u, C[1] + v], [C[0] - u, C[1] - v], [A[0] - u, A[1] - v]]; s.plocha(F.map(([x, y]) => P(x, y, .5)), c, 2); F.forEach((e, i) => { const g = F[(i + 1) % 4]; s.ctyr(P(...e, .1), P(...g, .1), P(...g, .5), P(...e, .5), '#9a6a1c', 0) }) };
  let x = t / 2; const H = h, e = t / 2;
  tah([x, 0], [x, H]); tah([x + w, 0], [x + w, H]); tah([x, H - e], [x + w / 2, H * .45]); tah([x + w / 2, H * .45], [x + w, H - e]); x += w + t + m;
  tah([x, 0], [x, H]); tah([x + w, 0], [x + w, H]); tah([x - e, H - e], [x + w + e, H - e]); tah([x, H * .42], [x + w, H * .42]); tah([x + w * .4, H * 1.06], [x + w * .78, H * 1.24]); x += w + t + m;
  tah([x + w, 0], [x + w, H]); tah([x - e, e], [x + w + e, e]); tah([x, 0], [x, H * .32])
}
// motýl Davida Černého: trup stíhačky předkem vzhůru, ocasem dolů; křídla se od stěny odklánějí
const PRED = [[.45, 1.3], [1.5, 3.6], [3.1, 5.9], [4.9, 7.1], [6.1, 6.9], [6.3, 5.4], [5.7, 3.4], [4.2, 1.5], [.5, .1]], ZAD = [[.5, 0], [4, 1.1], [5.7, .9], [6.2, -.7], [5.7, -2.4], [4.3, -3.5], [2.9, -3.2], [1.6, -1.7], [.5, -.9]];
function motyl(s, q0, a0, y0, nak) {
  const c = cos(nak), n = sin(nak), q = (u, v, o) => q0(a0 + u * c - v * n, y0 + u * n + v * c, o), d = s.det, RA = '#4b2a78', o0 = 1.9, od = u => o0 + Math.abs(u) * .24, BA = [['#8f6fd0', '#5f7fd6', '#b184d6', '#7a5cc2'], ['#5f9fdc', '#9a72d2', '#c98ad2', '#6f6ad0']];
  for (const e of [-1, 1]) for (const [k, O] of [PRED, ZAD].entries()) {
    const m = O.length, S = [(O[0][0] + O[m - 1][0]) / 2, (O[0][1] + O[m - 1][1]) / 2], b = (p, h = 0) => q(p[0] * e, p[1], od(p[0]) + h + (k ? -.1 : .12));
    if (!d) { s.plocha(O.map(p => b(p)), BA[k][0], 3); continue }
    // pole mezi žilkami: vnitřní a vnější díl
    const na = (p, t) => [S[0] + (p[0] - S[0]) * t, S[1] + (p[1] - S[1]) * t], ZI = [];
    for (let i = 0; i + 1 < m; i++) { const A = O[i], C = O[i + 1], t = .58; s.tri(b(S), b(na(A, t)), b(na(C, t)), BA[k][i % 4], 3); s.ctyr(b(na(A, t)), b(A), b(C), b(na(C, t)), BA[k][(i + 2) % 4], 3); s.tram(b(A, .05), b(C, .05), .24, RA); s.tram(b(na(A, t), .05), b(na(C, t), .05), .13, RA); ZI.push(A) }
    for (const A of ZI) s.tram(b(S, .05), b(A, .05), .15, RA)
  }
  // trup: osmiboké prstence podél osy v, pak kabina, ocasní plochy a vrtule
  const PR = [[-4.6, .12, '#3f6fc8'], [-3.4, .34], [-1.6, .56, '#5b4bb4'], [.2, .74], [1.8, .72, '#2f8fd0'], [3.5, .6], [4.3, .34, '#3a3f86'], [4.75, .03]], N = d ? 8 : 5, r = (v, R, i) => q(cos(i * 2 * PI / N) * R, v, o0 + sin(i * 2 * PI / N) * R); let col = '#3f6fc8';
  for (let j = 0; j + 1 < PR.length; j++) { col = PR[j][2] || col; for (let i = 0; i < N; i++) s.ctyr(r(PR[j][0], PR[j][1], i), r(PR[j][0], PR[j][1], i + 1), r(PR[j + 1][0], PR[j + 1][1], i + 1), r(PR[j + 1][0], PR[j + 1][1], i), col, 0) }
  for (const e of [-1, 1]) s.plocha([[0, -3.5], [1.1, -3.55], [1.65, -3.95], [1.5, -4.4], [0, -4.5]].map(([u, v]) => q(u * e, v, o0)), '#3a66c4', 0);
  s.plocha([[.2, -3.1], [1.5, -4], [1.4, -4.7], [.1, -4.6]].map(([o, v]) => q(0, v, o0 + o)), '#4a55b8', 0);
  if (!d) return; s.plocha([[-.3, 1.5], [.3, 1.5], [.26, -.1], [-.26, -.1]].map(([u, v]) => q(u, v, o0 + .84)), '#a9d4ea', 3);
  for (let i = 0; i < 3; i++) { const f = .5 + i * 2 * PI / 3; s.tram(q(0, 4.45, o0), q(cos(f) * 1.35, 4.5, o0 + sin(f) * 1.35), .22, '#2f2a5c', 0, .1) }
  for (const v of [-2.2, 1.2]) s.tram(q(0, v, 0), q(0, v, o0 - .4), .22, T)
}
export const maj = { id: 'maj-narodni', jm: 'maj-vlastni', x: 198.1, z: 48, uhel: -14.375, stav(s) {
  const d = s.det, Z0 = 14.8, F = stena(-4.4, -33, -.1052, -.9945), L = 22.83, H = 3.3;
  // pás průčelí, který u Spálené zahýbá za roh
  const roh = (o, t = -H) => [F(L, 0, o), F(-L - o, 0, o), F(-L - o, 0, t)], pas = (y0, y1, o, c, fl) => { const P = roh(o); for (let i = 0; i < 2; i++) s.ctyr([P[i][0], y0, P[i][2]], [P[i + 1][0], y0, P[i + 1][2]], [P[i + 1][0], y1, P[i + 1][2]], [P[i][0], y1, P[i][2]], c, fl) };
  const vod = (y, o0, o1, c, fl = 0) => { const A = roh(o0), C = roh(o1); s.ctyr([A[0][0], y, A[0][2]], [A[1][0], y, A[1][2]], [C[1][0], y, C[1][2]], [C[0][0], y, C[0][2]], c, fl); s.ctyr([A[1][0], y, A[1][2]], [A[2][0], y, A[2][2]], [C[2][0], y, C[2][2]], [C[1][0], y, C[1][2]], c, fl) };
  // přízemí je zapuštěné pod deskou prvního patra
  deska(s, F, -L, L, Z0, 20.3, -H + .1, SK, 2); s.plocha([F(L, 20.3, 0), F(-L, 20.3, 0), F(-L, 20.3, -H), F(L, 20.3, -H)], K2, 0);
  for (const [y0, y1, o, c, fl] of [[20.3, 21.3, 0, B, 0], [21.3, 25, -.3, SK, 2], [25, 34.2, 0, B, 0], [34.2, 37.6, -.3, SKT, 4], [37.6, 38.2, 0, B, 0], [38.2, 41.7, -.3, SKT, 4], [41.7, 42.3, 0, B, 0]]) pas(y0, y1, o, c, fl);
  for (const y of [21.3, 25, 34.2, 37.6, 38.2, 41.7]) vod(y, 0, -.3, B);
  { // šikmé zasklení pod střechou
    const o1 = -1.9, y0 = 42.3, y1 = 45.7, A = (a, o, y) => F(a, y, o), w = -L; s.ctyr(A(L, 0, y0), A(w, 0, y0), A(w, o1, y1), A(L, o1, y1), SKT, 4); s.plocha([A(w, 0, y0), A(w, o1, y1), A(w, -H, 46.1), A(w, -H, y0)], SKT, 4); s.ctyr(A(L, o1, y1), A(w, o1, y1), A(w, -H, 46.1), A(L, -H, 46.1), R, 1);
    if (d) { for (let i = 0; i <= 30; i++) { const a = L - i * L / 15; s.tram(A(a, .03, y0), A(a, o1 + .03, y1 + .05), .14, Y) } for (const t of [0, .5, 1]) s.tram(A(L, o1 * t + .04, y0 + (y1 - y0) * t + .04), A(w, o1 * t + .04, y0 + (y1 - y0) * t + .04), .18, Y) }
    s.tram(A(w - .03, 0, y0), A(w - .03, o1, y1), .3, Y); s.tram(A(w - .03, o1, y1), A(w - .03, -H, 46.1), .3, Y) }
  // žluté sloupky prvního patra a nároží
  for (let i = 0; i <= 6; i++) lista(s, F, L - i * L / 3 - (i === 6 ? 0 : .28), L - i * L / 3 + (i ? .28 : 0), 21.3, 25, -.3, .34, Y);
  for (const [y0, y1] of [[21.3, 25], [34.2, 37.6], [38.2, 41.7]]) { const S = stena(...[0, 2].map(i => F(-L, 0, -H / 2)[i]), -.9945, .1052); lista(s, S, H / 2 - .45, H / 2, y0, y1, -.3, .34, Y); lista(s, S, -H / 2, -H / 2 + .35, y0, y1, -.3, .34, Y); if (d) mriz(s, S, -H / 2, H / 2, y0, y1, -.3, 2, 2, Y, .12) }
  if (d) { mriz(s, F, -L, L, 21.3, 25, -.3, 24, 2, T, .12); for (const [a, b] of [[34.2, 37.6], [38.2, 41.7]]) mriz(s, F, -L, L, a, b, -.3, 30, 2, Y, .13);
    for (let y = 25.8; y < 34; y += .84) deska(s, F, -L, L, y, y + .07, .05, '#cfd1ce'); for (let i = 1; i < 15; i++) deska(s, F, L - i * L / 7.5 - .03, L - i * L / 7.5 + .03, 25, 34.2, .05, '#d6d8d5');
    mriz(s, F, -L, L, Z0, 20.3, -H + .1, 18, 2, T, .16); for (let i = 0; i <= 6; i++) { const p = F(L - .6 - i * (L - .6) / 3, 0, -.75); s.rot(p[0], p[2], 8, [[.34, Z0], [.34, 20.3]], K2) } }
  napis(s, F, 19.9, 26.3, 5, 0, '#eeb02f'); motyl(s, F, -11.4, 30.6, -.13);

  // slepá stěna do Spálené
  const S = stena(-27.1, 0, -1, 0), zd = (z0, z1, y0, y1, c = K, fl = 0, o = 0) => deska(s, S, -z0, -z1, y0, y1, o, c, fl);
  zd(-27.9, 5.6, 20.5, 33.7); zd(-27.9, -6.6, 33.7, 46.1); zd(5.6, 29.2, 20.5, 33.7); zd(-27.9, -3, Z0, 20.5); zd(-3, 28.4, Z0, 20.5, SK, 2, -.35); zd(28.4, 29.2, Z0, 20.5); s.ctyr([-27.1, 20.5, -3], [-27.1, 20.5, 28.4], [-26.75, 20.5, 28.4], [-26.75, 20.5, -3], K); for (const z of [-3, 28.4]) s.ctyr([-27.1, Z0, z], [-26.75, Z0, z], [-26.75, 20.5, z], [-27.1, 20.5, z], K);
  s.ctyr([-27.1, Z0, -27.9], [-27.1, 46.1, -27.9], [-22, 46.1, -28.4], [-22, Z0, -28.4], K);
  lista(s, S, 21.1, 26.9, 21.2, 25.2, 0, .3, T); deska(s, S, 21.35, 26.65, 21.45, 24.95, .34, '#6f86d8', 3); // obrazovka
  motyl(s, S, 15, 40.4, .13);
  { // prosklená šikmá část nad stěnou
    const P = [[6.6, 33.7], [-5.6, 33.7], [-5.6, 37.8], [2.6, 41.8], [6.6, 41.8]], g = (p, o) => S(p[0], p[1], o); s.plocha(P.map(p => g(p, -.05)), SKT, 4); P.forEach((p, i) => s.tram(g(p, .05), g(P[(i + 1) % 5], .05), .45, Y)); if (d) for (let i = 1; i < 6; i++) { const a = 6.6 - i * 12.2 / 6, v = a > 2.6 ? 41.8 : 37.8 + (a + 5.6) / 8.2 * 4; s.tram(S(a, 33.7, .03), S(a, v, .03), .16, Y) } if (d) for (const y of [36, 38.6]) s.tram(S(6.6, y, .03), S(y < 37.8 ? -5.6 : -5.6 + (y - 37.8) / 4 * 8.2, y, .03), .16, Y) }
  for (const z of [3, 6.4]) { zd(z, z + 2.8, 22.2, 25, SK, 2, .12); if (d) for (const e of [[z, z + 2.8, 22, 22.3], [z, z + 2.8, 24.8, 25.1], [z - .1, z + .15, 22, 25.1], [z + 2.65, z + 2.9, 22, 25.1]]) zd(...e, Y, 0, .2) }
  // skleněné konce eskalátorové haly ve žlutém rámu, do Spálené a do Charvátovy
  for (const [q, n] of [[stena(-27.3, 32.3, -1, 0), 1], [stena(18.8, 32.25, 1, 0), 0]]) { deska(s, q, -3.1, 3.1, Z0, 34.2, .1, '#9fc3b0', 2); for (const [a, b, y0, y1] of [[-3.1, -2.45, Z0, 34.8], [2.45, 3.1, Z0, 34.8], [-3.1, 3.1, 34.1, 34.8]]) lista(s, q, a, b, y0, y1, 0, .5, Y); if (d) { mriz(s, q, -2.45, 2.45, 16, 34.1, .1, 3, 7, Y, .18); } if (n) napis(s, q, 2, 19.4, 3.5, .1, '#eeb02f') }
  zd(28.4, 29.25, Z0, 34.2, K, 0, .05);
  // jižní stěna, východní zdi a věž do Charvátovy
  const J = stena(-4.25, 35.35, 0, 1); deska(s, J, -23.05, 23.05, Z0, 33.7, 0, K2); const V = stena(18.55, 0, 1, 0), vz = (z0, z1, y0, y1) => deska(s, V, z0, z1, y0, y1, 0, K2); s.plocha([[-22.4, Z0], [-35.35, Z0], [-35.35, 42.3], [-33.45, 45.7], [-32.05, 46.1], [-22.4, 46.1]].map(p => V(...p)), K2, 0); vz(-22.4, -6.6, Z0, 50.2); vz(-6.6, -2.6, Z0, 41.8); s.plocha([V(-2.6, Z0), V(12.3, Z0), V(12.3, 33.7), V(5.5, 33.7), V(5.5, 37.8), V(-2.6, 41.8)], K2, 0);
  s.hranol([[18.4, 11.8], [27.2, 11.8], [27.2, 29.1], [18.4, 29.1]], Z0, 44, K2, { vrch: R }); for (const [a, b, c, e] of [[18.4, 11.8, 27.2, 11.8], [27.2, 11.8, 27.2, 29.1], [27.2, 29.1, 18.4, 29.1], [18.4, 29.1, 18.4, 11.8]]) s.tram([a, 44.2, b], [c, 44.2, e], .5, B, 0, .7);
  // střecha: pás nad průčelím, technické patro v kovové síti, nižší pás a šikmina k terase
  const st = (P, c = R, fl = 1) => s.plocha(P, c, fl); st([F(L, 46.1, -H), F(-L, 46.1, -H), [-27.1, 46.1, -27.9], [-27.1, 46.1, -22.2], [18.55, 46.1, -22.4]]);
  const TE = '#dfe2e0', A = [-25.5, 18.55, -22.3, -6.6]; s.ctyr([A[0], 46.1, A[2]], [A[1], 46.1, A[2]], [A[1], 50.2, A[2]], [A[0], 50.2, A[2]], TE); s.ctyr([A[0], 41.8, A[3]], [A[1], 41.8, A[3]], [A[1], 50.2, A[3]], [A[0], 50.2, A[3]], TE); st([[A[0], 50.2, A[2]], [A[1], 50.2, A[2]], [A[1], 50.2, A[3]], [A[0], 50.2, A[3]]]);
  zd(-22.3, -6.6, 46.1, 48.2, SKT, 4); s.ctyr([-27.1, 48.2, A[2]], [-27.1, 48.2, A[3]], [A[0], 50.2, A[3]], [A[0], 50.2, A[2]], TE); for (const z of [A[2], A[3]]) s.plocha([[-27.1, z < -9 ? 46.1 : 41.8, z], [A[0], z < -9 ? 46.1 : 41.8, z], [A[0], 50.2, z], [-27.1, 48.2, z]], TE);
  st([[-27.1, 41.8, -6.6], [18.55, 41.8, -6.6], [18.55, 41.8, -2.6], [-27.1, 41.8, -2.6]]); st([[-27.1, 41.8, -2.6], [18.55, 41.8, -2.6], [18.55, 37.8, 5.6], [-27.1, 37.8, 5.6]], '#d3d7d6');
  for (const z of [-11.4, -17.4]) s.kvadr(14.8, 18.5, 50.2, 53.4, z - 1, z + 1, K2, { vrch: R });
  // terasa v pátém patře: prosklený vchod, zábradlí a dětské hřiště
  const G = stena(-4.3, 5.6, 0, 1), y = 33.7; deska(s, G, -22.8, 22.8, y, 37.8, 0, B); deska(s, G, -21.5, 21.5, y, 36.9, .12, SK, 2);
  st([[-27.2, y, 5.6], [18.55, y, 5.6], [18.8, y, 35.35], [-27.3, y, 35.35]], '#9a9c9a', 0);
  for (const [a, b] of [[[-26.9, 5.9], [-27, 35.1]], [[-27, 35.1], [18.5, 35]], [[18.5, 35], [18.5, 29.2]]]) { s.ctyr([a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + 1.1, b[1]], [a[0], y + 1.1, a[1]], K2); s.tram([a[0], y + 1.25, a[1]], [b[0], y + 1.25, b[1]], .28, Y) }
  const kr = (x, z, a, b, c, h) => s.plocha(Array.from({ length: d ? 18 : 8 }, (_, i) => { const f = i * 2 * PI / (d ? 18 : 8); return [x + cos(f) * a * (1 + .1 * sin(3 * f)), y + h, z + sin(f) * b] }), c, 0);
  kr(-5, 20.5, 17, 9.5, '#2f9fc0', .12); kr(-13.5, 18.5, 6.4, 5, '#d8418a', .24); kr(3, 23, 6.6, 4.6, '#f0b429', .24); kr(-4, 15, 4.4, 2.8, '#7a4fb0', .24); kr(-5.5, 26, 3.6, 2.2, '#58b368', .24);
  // herní věže se stříškami, mostek a skluzavky
  const vz2 = (x, z, h, c, k) => { for (const a of [-1, 1]) for (const b of [-1, 1]) s.tram([x + a, y, z + b], [x + a, y + h + 2, z + b], .22, T); s.kvadr(x - 1.15, x + 1.15, y + h - .2, y + h, z - 1.15, z + 1.15, k); s.rot(x, z, 6, [[1.9, y + h + 2], [.05, y + h + 3.7]], c, 0) };
  vz2(-14, 17.5, 1.9, '#2f6fd0', '#f0b429'); vz2(-8.6, 18.4, 2.5, '#58b368', '#d8418a'); vz2(3.4, 23.4, 1.7, '#d8418a', '#2f9fc0'); s.tram([-12.9, y + 2, 17.7], [-9.7, y + 2.4, 18.2], 1, '#f0b429', 0, .15);
  for (const [a, b, h, c, e, k] of [[-14, 18.6, 1.8, -14.6, 22.6, '#f0b429'], [-7.5, 18.4, 2.4, -2.6, 18.8, '#58b368'], [3.4, 24.5, 1.6, 4.4, 28, '#7a4fb0']]) s.tram([a, y + h, b], [c, y + .35, e], 1, k, 0, .25);
  if (!d) return;
  // spáry obkladu, sloupky výloh, vrata
  for (let v = 22.9; v < 46; v += 2.9) { zd(-27.9, v < 33.7 ? 29.2 : -6.6, v, v + .07, '#aaa698', 0, .05) } for (let z = -23.5; z < 29; z += 4.1) zd(z, z + .07, 20.7, z < -7 ? 46 : 33.5, '#aaa698', 0, .05);
  mriz(s, S, -28.4, 3, 15.6, 20.5, -.35, 14, 2, T, .16); for (let x = -21; x < 21.5; x += 3) deska(s, G, x - .08, x + .08, y, 36.9, .2, Y); deska(s, G, -21.6, 21.6, 36.8, 37.05, .22, Y);
  for (let x = -24.5; x < 18; x += 3.05) s.tram([x, 41.85, -2.6], [x, 37.85, 5.6], .12, '#b7bcbb'); for (const z of [A[2] - .06, A[3] + .06]) for (let x = A[0] + 1.5; x < 18; x += 2.2) s.ctyr([x - .05, z < -9 ? 46.1 : 41.8, z], [x + .05, z < -9 ? 46.1 : 41.8, z], [x + .05, 50.2, z], [x - .05, 50.2, z], '#b7bcbb');
  for (let v = 20.5; v < 43; v += 3.4) { deska(s, stena(27.2, 20.45, 1, 0), -8.6, 8.6, v, v + .08, .06, '#b4b6b2'); deska(s, stena(22.8, 29.1, 0, 1), -4.4, 4.4, v, v + .08, .06, '#b4b6b2'); if (v < 33) deska(s, J, -23, 23, v, v + .08, .06, '#b4b6b2') }
  deska(s, stena(27.2, 20.45, 1, 0), -8.6, 8.6, Z0, 19.8, .08, SP); deska(s, stena(22.8, 29.1, 0, 1), -4.4, 4.4, Z0, 19.8, .08, SP); for (const a of [-5.5, -1.2, 3.1]) deska(s, stena(27.2, 20.45, 1, 0), a - 1.7, a + 1.7, Z0, 19.2, .16, '#8a6b4f')
} };
