// mosty mimo centrum: nosné tvary většiny velkých mostů jsou přímo v dlaždicích (městský model), tady jsou jen doplňky a mosty, které v něm nejsou
const { PI, cos, sin, hypot, atan2 } = Math;
const osa = (id, ax, az, bx, bz, stav) => ({ id, x: (ax + bx) / 2, z: (az + bz) / 2, uhel: atan2(bz - az, bx - ax) * 180 / PI, L: hypot(bx - ax, bz - az), stav(s) { stav(s, this.L) } });
const lampy = (s, L, y, v, krok, c = '#8d969c') => { for (let x = -L / 2 + krok / 2; x < L / 2; x += krok) for (const e of v) { s.tram([x, y(x), e], [x, y(x) + 7, e], .22, c); s.tram([x, y(x) + 7, e], [x, y(x) + 7, e - Math.sign(e) * 1.6], .2, c); s.kvadr(x - .35, x + .35, y(x) + 6.7, y(x) + 7, e - Math.sign(e) * 1.6 - .5, e - Math.sign(e) * 1.6 + .5, '#fff1cf', { fl: 2, flv: 2, spod: true }) } };
export const MOSTY = [
  // Dvorecký most (2026): šest polí, lomené betonové pilíře, tramvaje, autobusy, kola a chodci; šířka asi 16 m
  osa('dvorecky', -499, 3587, -160, 3585, (s, L) => {
    const h = L / 2, y = x => 15 + 4.6 * (1 - (x / h) ** 2) - (x > 0 ? 4 * (x / h) ** 2 : 0), K = '#e6e2d8', K2 = '#d2cdc0', n = 6, w = 8.2, N = s.det ? 36 : 12, kl = x => { const q = (x + h) / L * n, t = Math.abs(q - Math.round(q)) * 2; return y(x) - 1.1 - 2.6 * (1 - t) ** 1.5 };
    for (let i = 0; i < N; i++) { const a = -h + L * i / N, b = -h + L * (i + 1) / N; s.ctyr([a, y(a), -w], [b, y(b), -w], [b, y(b), w], [a, y(a), w], '#a9a8a2', 1); for (const e of [-1, 1]) { s.ctyr([a, y(a) + .1, e * w], [b, y(b) + .1, e * w], [b, y(b) - .9, e * (w - .2)], [a, y(a) - .9, e * (w - .2)], K, 0); s.ctyr([a, y(a) - .9, e * (w - .2)], [b, y(b) - .9, e * (w - .2)], [b, kl(b), e * 4.6], [a, kl(a), e * 4.6], K2, 0) } s.ctyr([a, kl(a), -4.6], [b, kl(b), -4.6], [b, kl(b), 4.6], [a, kl(a), 4.6], K2, 0) }
    // kubistické pilíře: dole užší, uprostřed zalomené, nahoře rozevřené
    for (let i = 1; i < n; i++) { const x = -h + L * i / n, t = kl(x) + .5, d = i === 1 || i === n - 1 ? 8 : -3; s.komoly(x, 0, [[2.1, 5.2, d], [1.5, 3.6, d + (t - d) * .45], [3.4, 4.6, t]], K, 0) }
    for (const e of [-1, 1]) s.kvadr(e * h - 3, e * h + 3, e > 0 ? 6 : 9, y(e * h) - .2, -w, w, K2);
    if (!s.det) return; for (const e of [-1, 1]) for (let i = 0; i < 56; i++) { const a = -h + L * i / 56, b = a + L / 56; s.tram([a, y(a) + 1.15, e * (w - .2)], [b, y(b) + 1.15, e * (w - .2)], .12, '#8d9094'); s.tram([a, y(a), e * (w - .2)], [a, y(a) + 1.15, e * (w - .2)], .1, '#8d9094') } lampy(s, L, y, [-7.7, 7.7], 28)
  }),
  // Trojský most: závěsy a zábradlí k obloukům z městského modelu
  osa('trojsky', 1393.5, -3209.5, 1321.5, -3456.5, (s, L) => {
    const Y = x => 9.9 + .9 * (1 - (2 * x / L) ** 2), O = x => 10.4 + 24 * (1 - (2 * x / 205) ** 2), W = '#f4f5f5'; if (!s.det) return;
    for (const e of [-1, 1]) { for (let i = 1; i < 26; i++) { const x = -100 + i * 200 / 26; for (const q of [-15, 15]) { const u = Math.max(-98, Math.min(98, x + q)); s.tram([x, O(x), e * 6.4], [u, Y(u) + .3, e * 7.4], .14, W) } } s.zabradli([-L / 2, e * 16.8], [L / 2, e * 16.8], 10.4, 1.1, '#c5cacd', 4) }
  }),
];
