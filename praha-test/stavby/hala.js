// Nástupištní hala hlavního nádraží, vlastní model podle fotek z Wikimedia Commons (2012 až 2026).
// Dvě ocelové klenby vedle sebe; čela a boky jsou nahoře zasklené, dole otevřené pro koleje a nástupiště.
// Místní osy: x napříč kolejemi (+ k Žižkovu), z podél kolejí (+ k Vinohradům). Výšky v m n. m. minus H0 jako zbytek města.
const S = 34.15, Z0 = -120.1, Z1 = 113.7, PATA = 28.4, SPOD = 35.6, OKAP = 41.9, VRCH = 49.4, SIRKA = 8.9, SV0 = -86, SV1 = 99;
const PL = '#aab4ba', PD = '#8d989f', OC = '#c3cacb', OT = '#79848a', SK = '#8fa0a8', SS = '#5d6a73';
// o kus větší než hala, aby zmizela i hrubší hmota z dálkových dat
export const OBRYS = [[-S - 2.4, Z0 - 3], [S + 2.4, Z0 - 3], [S + 2.4, Z1 + 3], [-S - 2.4, Z1 + 3]];
const A = S / 2, V = VRCH - OKAP, R = (A * A + V * V) / (2 * V), kl = u => VRCH - R + Math.sqrt(R * R - u * u); // výška klenby
const LX = 1360.38, LZ = -52.71, UH = 25.28, c = Math.cos(UH * Math.PI / 180), s = Math.sin(UH * Math.PI / 180);
// chůze: halou se dá projít, v datech zdí je to plný dům
export const zed = (x, z) => { const a = x - LX, b = z - LZ, u = a * c + b * s, v = b * c - a * s; return u > -S + .8 && u < S + 2 && v > Z0 - 2 && v < Z1 + 2 ? false : undefined };
// nápis v úžlabí mezi klenbami, na obou čelech stejný; písmena jsou tahy v mřížce 4 × 6
const PIS = {};
PIS.P = [[0, 0, 0, 6, 3.4, 6, 4, 5.4, 4, 3.6, 3.4, 3, 0, 3]]; PIS.R = [PIS.P[0], [2, 3, 4, 0]]; PIS.A = [[0, 0, 2, 6, 4, 0], [.7, 2, 3.3, 2]]; PIS.H = [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]]; PIS.L = [[0, 6, 0, 0, 3.6, 0]]; PIS.V = [[0, 6, 2, 0, 4, 6]]; PIS.N = [[0, 0, 0, 6, 4, 0, 4, 6]]; PIS.D = [[0, 0, 0, 6, 2.4, 6, 4, 4.4, 4, 1.6, 2.4, 0, 0, 0]]; PIS.Z = [[0, 6, 4, 6, 0, 0, 4, 0]]; PIS.I = [[0, 0, 0, 6]];
PIS['Í'] = [...PIS.I, [-.3, 7, .9, 8.2]]; PIS['Á'] = [...PIS.A, [1.7, 7, 2.9, 8.2]]; PIS['Ž'] = [...PIS.Z, [.9, 8.2, 2, 7, 3.1, 8.2]];
const napis = (s, t, y, v, sir, z, n) => { const k = v / 6, l = ch => ch === ' ' ? 2.4 : /[IÍ]/.test(ch) ? 0 : 4, celk = [...t].reduce((a, ch) => a + l(ch) + 2, -2), q = sir / celk, w = v * .17; let x = -sir / 2; for (const ch of t) { for (const T of PIS[ch] || []) for (let i = 0; i + 3 < T.length; i += 2) s.tram([n * (x + T[i] * q), y + T[i + 1] * k, z], [n * (x + T[i + 2] * q), y + T[i + 3] * k, z], w, '#f4f5f2', 0, w); x += (l(ch) + 2) * q } };
export const hala = { id: 'hala-hlavni-nadrazi', jm: 'hala-vlastni', x: LX, z: LZ, uhel: UH, stav(s) {
  const d = s.det, N = d ? 14 : 8, U = Array.from({ length: N + 1 }, (_, i) => -A + S * i / N);
  for (const m of [-A, A]) {
    // klenba
    const pl = (a, b, z0, z1) => s.ctyr([m + a, kl(a), z0], [m + b, kl(b), z0], [m + b, kl(b), z1], [m + a, kl(a), z1], PL, 1);
    for (let i = 0; i < N; i++) pl(U[i], U[i + 1], Z0 - 1, d ? SV0 : Z1 + 1);
    // zblízka je plech pod světlíky vyříznutý, aby bylo z nástupiště vidět sklo a mezi ním nebe
    if (d) { for (let i = 0; i < N; i++) pl(U[i], U[i + 1], SV1, Z1 + 1); for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { const g = j => q * (SIRKA + (A - SIRKA) * j / 4); pl(g(i), g(i + 1), SV0, SV1) } }
    // světlíky přes vrchol klenby, pilovitá skla napříč
    const W = [-SIRKA, -SIRKA / 2, 0, SIRKA / 2, SIRKA];
    for (let i = 0; i < 4; i++) { const a = W[i], b = W[i + 1];
      if (!d) { s.ctyr([m + a, kl(a) + .45, SV0], [m + b, kl(b) + .45, SV0], [m + b, kl(b) + .45, SV1], [m + a, kl(a) + .45, SV1], SS, 4); continue }
      const n = 62, k = (SV1 - SV0) / n; for (let j = 0; j < n; j++) { const z = SV0 + j * k, q = (w, h, t) => [m + w, kl(w) + h, t]; s.ctyr(q(a, .2, z), q(b, .2, z), q(b, 1.05, z + k / 2), q(a, 1.05, z + k / 2), SS, 4); s.ctyr(q(a, 1.05, z + k / 2), q(b, 1.05, z + k / 2), q(b, .6, z + k * .78), q(a, .6, z + k * .78), SK, 0) } }
    if (d) for (const w of [-SIRKA, SIRKA]) s.tram([m + w, kl(w) + .35, SV0], [m + w, kl(w) + .35, SV1], .5, OC, 0, .7);
    // čela: sklo od klenby po vodorovný nosník, pod ním volno
    for (const [z, n] of [[Z0, -1], [Z1, 1]]) {
      for (let i = 0; i < N; i++) { const a = U[i], b = U[i + 1]; s.ctyr([m + a, SPOD, z], [m + b, SPOD, z], [m + b, kl(b), z], [m + a, kl(a), z], SK, 4) }
      const y = z + n * .35, ob = (u, o) => kl(u) - o;
      for (let i = 0; i < N; i++) { const a = U[i], b = U[i + 1]; s.ctyr([m + a, ob(a, 1.5), y], [m + b, ob(b, 1.5), y], [m + b, ob(b, -.1), y], [m + a, ob(a, -.1), y], OC, 0) }
      s.tram([m - A, SPOD, y], [m + A, SPOD, y], .6, OC, 0, 1.1);
      if (!d) continue;
      for (let i = 1; i < 12; i++) { const u = -A + S * i / 12; s.tram([m + u, SPOD, y], [m + u, ob(u, 1), y], i % 3 ? .16 : .42, i % 3 ? OT : OC) }
      for (const h of [38.4, 41.2, 44, 46.6]) { const w = h <= OKAP ? A : Math.sqrt(Math.max(0, R * R - (h - VRCH + R) ** 2)) - 1; if (w > 1) s.tram([m - w, h, y], [m + w, h, y], .16, OT) }
      // vlnitá krajka přesahu nad obloukem
      for (let i = 0; i < 2 * N; i++) { const u = -A + S * (i + .5) / (2 * N); s.ctyr([m + u - .3, ob(u, -.1), y], [m + u + .3, ob(u, -.1), y], [m + u + .3, ob(u, 0) + .15, y + n * 1.1], [m + u - .3, ob(u, 0) + .15, y + n * 1.1], OC, 0) }
    }
    // ocelové oblouky uvnitř
    if (d) for (let j = 1; j < 24; j++) { const z = Z0 + (Z1 - Z0) * j / 24; for (let i = 0; i < N; i++) { const a = U[i], b = U[i + 1], h = u => 1 + 2.6 * Math.abs(u / A) ** 3; s.ctyr([m + a, kl(a) - h(a), z], [m + b, kl(b) - h(b), z], [m + b, kl(b) - .1, z], [m + a, kl(a) - .1, z], OT, 0) } }
  }
  for (const [z, n] of [[Z0, -1], [Z1, 1]]) { s.kvadr(-5.9, 5.9, 36.2, 40.4, Math.min(z + n * .5, z + n * .8), Math.max(z + n * .5, z + n * .8), '#59636a', { flv: 0 }); if (d) { napis(s, 'PRAHA', 38.5, 1.5, 7.6, z + n * 1, n); napis(s, 'HLAVNÍ NÁDRAŽÍ', 36.75, .85, 10.6, z + n * 1, n) } }
  // žlab mezi klenbami
  s.tram([0, OKAP + .2, Z0 - 1], [0, OKAP + .2, Z1 + 1], 1.6, PD, 1, .5);
  // boky: pás skla pod okapem, dole volno; k nádražní budově plná zeď nízkého přístavku
  for (const x of [-S, S]) { const n = Math.sign(x), y0 = n < 0 ? 38 : SPOD; s.ctyr([x, y0, Z0], [x, y0, Z1], [x, OKAP, Z1], [x, OKAP, Z0], SK, 4); s.tram([x + n * .2, OKAP, Z0 - 1], [x + n * .2, OKAP, Z1 + 1], .7, OC, 0, .7); s.tram([x + n * .2, y0, Z0], [x + n * .2, y0, Z1], .5, OC, 0, .8);
    if (d) { for (let j = 1; j < 96; j++) { const z = Z0 + (Z1 - Z0) * j / 96; s.tram([x + n * .15, y0, z], [x + n * .15, OKAP, z], j % 4 ? .14 : .4, j % 4 ? OT : OC) } s.tram([x + n * .15, (y0 + OKAP) / 2, Z0], [x + n * .15, (y0 + OKAP) / 2, Z1], .14, OT) } }
  s.ctyr([-S, PATA, Z0 + 3], [-S, PATA, Z1 - 3], [-S, 38, Z1 - 3], [-S, 38, Z0 + 3], '#d8ccb2', 0);
  // nýtované sloupy ve třech řadách
  const K = d ? 24 : 8; for (const x of [-S + .7, 0, S - .1]) for (let j = 0; j <= K; j++) { const z = Z0 + .4 + (Z1 - Z0 - .8) * j / K; s.kvadr(x - .45, x + .45, PATA, x ? OKAP : OKAP + .2, z - .4, z + .4, OT, { vrch: false }); if (d) for (const q of [-1, 1]) if (Math.abs(x + q * 3) < S) s.tram([x, 37.4, z], [x + q * 3.4, 41.6, z], .3, OT) }
} };
