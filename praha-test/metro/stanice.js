// Stanice metra pod zemí: 61 nástupišť v místních osách. x podél koleje (A k Depu Hostivař, B k Černému Mostu, C k Hájím), y = 0 temeno kolejnice, +z vpravo.
// typ: lod = ražená trojlodní, hala = jedna loď s ostrovním nástupištěm, bok = boční nástupiště. Hloubky, typy a počty prostupů: cs.wikipedia.org (1. 1. 2027), barvy zjednodušené.
// Podrobné modely od kolegy (MODELY v modely.js vedle) nahradí tyhle obecné podle id.
export const DEL = 52, NAST = 1.1, OSA = { lod: 11, hala: 6.5, bok: 2.1, patra: 2.7 }, TUB = 2.6, KRUH = [9.3, 2.3, 4.4];
const ZL = '#d9b566', SA = '#e3cfa0';
// id, x, z (střed obou nástupišť z řádů PID), linka, zastávka v řádech, typ, hloubka, páry prostupů, délka střední lodi, barva pásu, barva okolí, povrch (d vypouklý hliník, c skleněné čočky, k hladké desky), pilíře, podlaha
export const STANICE = [
  ['dejvicka-a', -1702.2, -2000, 'A', 'Dejvická', 'hala', 11.5, 0, 104, '#b4623a', '#d8b98a', 'k', '#c9c2b4', '#a9a59c'],
  ['hradcanska-a', -987.4, -1662.1, 'A', 'Hradčanská', 'lod', 43, 9, 60, '#d9772f', SA, 'd', '#cfc6b4', '#a8a296'],
  ['malostranska-a', -549, -1006.5, 'A', 'Malostranská', 'lod', 32, 4, 46, '#3f9a5b', SA, 'd', '#8f9492', '#8d8f8c'],
  ['staromestska-a', 46, -635.4, 'A', 'Staroměstská', 'lod', 28, 8, 62, '#c0392f', ZL, 'd', '#ece8de', '#b9b3a6'],
  ['mustek-a', 540.6, -116.3, 'A', 'Můstek', 'lod', 29.3, 24, 104, '#e5b22a', SA, 'd', '#7a5640', '#9c9488'],
  ['muzeum-a', 1047.2, 336.9, 'A', 'Muzeum', 'lod', 34, 9, 69, '#8a5a38', SA, 'd', '#d9d4c8', '#a39c90'],
  ['namesti-miru-a', 1632, 798, 'A', 'Náměstí Míru', 'lod', 53, 7, 69, '#2f6fb5', ZL, 'd', '#c3c9cc', '#a7a9a6'],
  ['jiriho-z-podebrad-a', 2410, 532.3, 'A', 'Jiřího z Poděbrad', 'lod', 45, 7, 44, '#27a0a0', ZL, 'd', '#d8d2c4', '#a9a59c'],
  ['smichovske-nadrazi-b', -563.8, 2359.3, 'B', 'Smíchovské nádraží', 'hala', 10, 0, 104, '#cbb28c', '#b9b4a8', 'k', '#b9b4a8', '#9b978e'],
  ['andel-b', -942, 1388.9, 'B', 'Anděl', 'lod', 35.4, 27, 104, '#f1eee6', '#dcd8ce', 'k', '#e9e5db', '#b3aea3'],
  ['karlovo-namesti-b', -2.7, 878.9, 'B', 'Karlovo náměstí', 'lod', 40, 18, 104, '#e6cf9a', '#d8be86', 'c', '#d8c79e', '#a8a296'],
  ['narodni-trida-b', 235.3, 283.9, 'B', 'Národní třída', 'lod', 39, 15, 96, '#dcc08a', '#c9a869', 'k', '#cdbd9a', '#a39c90'],
  ['mustek-b', 453.4, -99.7, 'B', 'Můstek', 'lod', 40.3, 22, 104, '#d9a24a', '#e2cda0', 'k', '#b98f5a', '#a39c90'],
  ['namesti-republiky-b', 967.9, -700.5, 'B', 'Náměstí Republiky', 'lod', 40, 18, 104, '#b9824a', '#dcc090', 'c', '#cfae78', '#a39c90'],
  ['florenc-b', 1474.4, -888.2, 'B', 'Florenc', 'lod', 39, 23, 104, '#8d5f3c', '#d3b58a', 'k', '#a87a50', '#a39c90'],
  ['krizikova-b', 2462.6, -1121, 'B', 'Křižíkova', 'lod', 34.8, 7, 56, '#8c3b2a', '#b06048', 'k', '#a5523c', '#a39c90'],
  ['vltavska-c', 1535.5, -1971.9, 'C', 'Vltavská', 'hala', 20.8, 0, 104, '#b5793f', '#cfa06a', 'k', '#c9c2b4', '#9b978e'],
  ['florenc-c', 1583.8, -838.9, 'C', 'Florenc', 'hala', 9.4, 0, 104, '#e6e2da', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['hlavni-nadrazi-c', 1223.1, -111.8, 'C', 'Hlavní nádraží', 'bok', 9, 0, 104, '#dedad2', '#c5c1b8', 'k', '#a53a30', '#9b978e'],
  ['muzeum-c', 1006.3, 251.3, 'C', 'Muzeum', 'hala', 10, 0, 104, '#ebe7df', '#cdc8be', 'k', '#b8b4ab', '#9b978e'],
  ['i-p-pavlova-c', 950.8, 908.6, 'C', 'I. P. Pavlova', 'hala', 19, 12, 104, '#e4e0d8', '#c9c5bc', 'k', '#a8b0b4', '#9b978e'],
  ['vysehrad-c', 965.7, 2150, 'C', 'Vyšehrad', 'bok', 0, 0, 104, '#9fc6d6', '#8fb4c4', 's', '#8d9498', '#a8a59e'],
  // mimo centrum: polohy, typy a hloubky od kolegy (zdroj-metro/stanice-2.json, OSM a cs.wikipedia.org, 2. 1. 2027)
  ['nemocnice-motol-a', -5414.9, 801.7, 'A', 'Nemocnice Motol', 'bok', 5.6, 0, 104, '#8fb4a0', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['petriny-a', -5138.2, -453.1, 'A', 'Petřiny', 'hala', 37.6, 0, 104, '#c96f4a', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['nadrazi-veleslavin-a', -4894.6, -1494.0, 'A', 'Nádraží Veleslavín', 'lod', 20.5, 0, 104, '#7d9bb5', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['borislavka-a', -3863.2, -1765.5, 'A', 'Bořislavka', 'hala', 26.7, 0, 104, '#b58fb0', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['flora-a', 3231.6, 474.0, 'A', 'Flora', 'lod', 25.4, 0, 104, '#c9a24a', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['zelivskeho-a', 4183.0, 471.1, 'A', 'Želivského', 'lod', 26.6, 0, 104, '#a8683f', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['strasnicka-a', 5239.6, 1039.4, 'A', 'Strašnická', 'hala', 7.5, 0, 104, '#c05a44', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['skalka-a', 6495.3, 1564.3, 'A', 'Skalka', 'hala', 9.25, 0, 104, '#9fb06a', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['depo-hostivar-a', 7009.9, 834.2, 'A', 'Depo Hostivař', 'hala', 0.0, 0, 104, '#a9b4ba', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['zlicin-b', -8989.2, 3254.6, 'B', 'Zličín', 'hala', 7.2, 0, 104, '#7fa6b8', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['stodulky-b', -7921.4, 3985.9, 'B', 'Stodůlky', 'hala', 13.1, 0, 104, '#c98f5f', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['luka-b', -6831.9, 4096.6, 'B', 'Luka', 'hala', 0.55, 0, 104, '#4f8fc0', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['luziny-b', -6180.7, 4226.4, 'B', 'Lužiny', 'hala', 7.0, 0, 104, '#d3b46a', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['hurka-b', -5301.3, 3613.6, 'B', 'Hůrka', 'hala', 4.85, 0, 104, '#6fa58a', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['nove-butovice-b', -4632.9, 3520.8, 'B', 'Nové Butovice', 'hala', 5.3, 0, 104, '#b7a890', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['jinonice-b', -3371.9, 3149.6, 'B', 'Jinonice', 'lod', 23.0, 0, 104, '#c7cdd2', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['radlicka-b', -2089.8, 2711.8, 'B', 'Radlická', 'hala', 11.5, 0, 104, '#a99f92', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['invalidovna-b', 3315.4, -1602.7, 'B', 'Invalidovna', 'lod', 20.0, 0, 104, '#8f7a5a', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['palmovka-b', 4111.6, -2380.8, 'B', 'Palmovka', 'hala', 12.4, 0, 104, '#c2b39a', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['ceskomoravska-b', 5334.7, -2628.7, 'B', 'Českomoravská', 'lod', 25.8, 0, 104, '#b98a5c', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['vysocanska-b', 6019.7, -3071.5, 'B', 'Vysočanská', 'lod', 30.13, 0, 104, '#9ea9ad', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['kolbenova-b', 7103.3, -3102.4, 'B', 'Kolbenova', 'lod', 26.0, 0, 104, '#b5bcc0', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['hloubetin-b', 8545.9, -2687.6, 'B', 'Hloubětín', 'lod', 24.0, 0, 104, '#6f9fb5', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['rajska-zahrada-b', 10252.2, -2710.2, 'B', 'Rajská zahrada', 'patra', 8.2, 0, 104, '#8fb4c9', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['cerny-most-b', 11412.1, -2939.6, 'B', 'Černý Most', 'bok', 2.4, 0, 104, '#9aa3a8', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['letnany-c', 7086.1, -4689.4, 'C', 'Letňany', 'hala', 10.3, 0, 104, '#c94f4a', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['prosek-c', 5867.5, -4041.6, 'C', 'Prosek', 'bok', 13.0, 0, 104, '#7aa0b8', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['strizkov-c', 5182.8, -4856.7, 'C', 'Střížkov', 'bok', 13.0, 0, 104, '#b8cdd6', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['ladvi-c', 3747.6, -4908.3, 'C', 'Ládví', 'hala', 7.0, 0, 104, '#5f9a8a', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['kobylisy-c', 2658.3, -4631.4, 'C', 'Kobylisy', 'hala', 31.2, 0, 104, '#5a86c0', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['nadrazi-holesovice-c', 1649.4, -2946.6, 'C', 'Nádraží Holešovice', 'hala', 7.0, 0, 104, '#b9a88a', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['prazskeho-povstani-c', 1165.1, 2851.3, 'C', 'Pražského povstání', 'hala', 8.0, 0, 104, '#a7775a', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['pankrac-c', 1618.9, 3499.7, 'C', 'Pankrác', 'hala', 14.0, 0, 104, '#dcdad4', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['budejovicka-c', 2269.7, 4236.6, 'C', 'Budějovická', 'hala', 9.0, 0, 104, '#b08a5f', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['kacerov-c', 3021.4, 4522.0, 'C', 'Kačerov', 'hala', 10.0, 0, 104, '#a58f6f', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['roztyly-c', 4288.2, 4997.2, 'C', 'Roztyly', 'hala', 6.0, 0, 104, '#8a9f5f', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['chodov-c', 5293.3, 5660.3, 'C', 'Chodov', 'hala', 10.0, 0, 104, '#cdb083', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['opatov-c', 6577.5, 6074.7, 'C', 'Opatov', 'hala', 11.0, 0, 104, '#a0785f', '#cfcbc2', 'k', '#b8b4ab', '#9b978e'],
  ['haje-c', 7879.5, 5746.4, 'C', 'Háje', 'hala', 11.0, 0, 104, '#c4a35a', '#cfcbc2', 'k', '#b8b4ab', '#9b978e']
].map(([id, x, z, linka, n, typ, hl, pary, lod, barva, okoli, povrch, pilir, podlaha]) => ({ id, x, z, linka, n, typ, hl, pary, lod, barva, okoli, povrch, pilir, podlaha }));

const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
// obecná stanice; s = stavebnice Dily. Kreslí se zevnitř, plochy jsou oboustranné
export function stanice(s, o) {
  const X = DEL, N = NAST, off = OSA[o.typ], kr = off - 1.45, tm = '#4b4a47', bila = '#fff6dd';
  // deska nebo vypouklý plech mezi čtyřmi body; n = směr dovnitř stanice
  const plech = (a, b, c, d, n, col, v) => { if (!v) return s.ctyr(a, b, c, d, col, 0); const m = [0, 1, 2].map(i => (a[i] + b[i] + c[i] + d[i]) / 4), S = m.map((q, i) => q + n[i] * v), k = .82, R = []; s.ctyr(a, b, c, d, mix(col, '#3a2f20', .35), 0);
    for (let i = 0; i < 8; i++) { const P = [a, b, c, d], e = i >> 1, A = P[e], B = P[(e + 1) % 4], t = i & 1 ? .71 : .29; R.push([0, 1, 2].map(j => m[j] + (A[j] + (B[j] - A[j]) * t - m[j]) * k + n[j] * .02)) } const vr = R.map(q => q.map((w, j) => m[j] + (w - m[j]) * .55 + n[j] * v * .8));
    for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; s.ctyr(R[i], R[j], vr[j], vr[i], col, 3); s.tri(vr[i], vr[j], S, mix(col, '#ffffff', .18), 3) } };
  const vyp = { d: .13, c: .11 }[o.povrch] || 0;
  // pruhy barev: uprostřed stěny pás stanice, k okrajům přechází do okolí; plynule i podél stanice
  const bar = (u, x) => { const k = Math.abs(u - .36) * 2.6 + .12 * Math.sin(x * .09); return o.povrch === 'd' ? mix(o.barva, o.okoli, Math.max(0, Math.min(1, k * 1.25 - .12))) : k < .42 ? o.barva : o.okoli };
  const podl = (z0, z1) => { s.kvadr(-X, X, -.4, N, z0, z1, '#6e6c66', { vrch: o.podlaha, flv: 0 }) }, hrana = (z, q) => { s.kvadr(-X, X, N, N + .02, z - .1, z + .1, '#f4efe0', { flv: 0 }); s.kvadr(-X, X, N, N + .02, z - q * .75 - .05, z - q * .75 + .05, '#e8e2d0', { flv: 0 }) };
  const svit = (z, y, w = .5) => { for (let x = -X + 2; x < X - 2; x += 5) s.kvadr(x, x + 3.8, y, y + .12, z - w / 2, z + w / 2, bila, { fl: 2, flv: 2, spod: bila }) };
  if (o.typ === 'lod') {
    const [cz, cy, R] = KRUH, ar = (c, a) => [cy + Math.sin(a) * R, c + Math.cos(a) * R], KR = 1.3, nx = Math.round(2 * X / KR), dx = 2 * X / nx, zi = 4.95, ze = 3.35, Ls = Math.min(X, o.lod / 2), vy = 2.55;
    const roz = o.pary ? Math.min(2 * Ls / o.pary, 9) : 0, ot = o.pary ? (roz < 5.2 ? roz - 1.1 : 3.2) : 0, OT = []; for (let i = 0; i < o.pary; i++) { const x = (i - (o.pary - 1) / 2) * roz; OT.push([x - ot / 2, x + ot / 2]) }
    for (const q of [1, -1]) {
      // klenba boční lodi: od kolejiště přes strop ke sloupům
      const a0 = -.62, a1 = Math.PI - .28, na = 9, da = (a1 - a0) / na;
      for (let i = 0; i < nx; i++) for (let j = 0; j < na; j++) { const x = -X + i * dx, [ya, za] = ar(cz, a0 + j * da), [yb, zb] = ar(cz, a0 + (j + 1) * da), am = a0 + (j + .5) * da, n = [0, -Math.sin(am), -q * Math.cos(am)]; if (j > 5) { s.ctyr([x, ya, q * za], [x + dx, ya, q * za], [x + dx, yb, q * zb], [x, yb, q * zb], j === 6 ? '#efe9da' : o.okoli, 0); continue } plech([x, ya, q * za], [x + dx, ya, q * za], [x + dx, yb, q * zb], [x, yb, q * zb], n, bar((j + .5) / 6, x), vyp) }
      // kolejiště a nástupiště
      s.ctyr([-X, -.4, q * (kr - .3)], [X, -.4, q * (kr - .3)], [X, -.4, q * 13.4], [-X, -.4, q * 13.4], tm, 0); podl(...(q > 0 ? [zi - .3, kr] : [-kr, -zi + .3])); hrana(q * (kr - .12), q); svit(q * (cz - 1.5), cy + R - .75);
      // stěna s prostupy
      const plna = (x0, x1) => { if (x1 - x0 < .05) return; const n = Math.max(1, Math.round((x1 - x0) / 1.3)), d = (x1 - x0) / n; for (let i = 0; i < n; i++) s.ctyr([x0 + i * d, N, q * zi], [x0 + (i + 1) * d, N, q * zi], [x0 + (i + 1) * d, 3.95, q * zi], [x0 + i * d, 3.95, q * zi], i % 2 ? o.pilir : mix(o.pilir, '#ffffff', .12), 0) }; let x = -X; for (const [a, b] of OT) { plna(x, a); s.ctyr([a, N + vy, q * zi], [b, N + vy, q * zi], [b, 3.95, q * zi], [a, 3.95, q * zi], o.barva, 0); for (const e of [a, b]) s.ctyr([e, N, q * ze], [e, N, q * zi], [e, N + vy, q * zi], [e, N + vy, q * ze], mix(o.pilir, '#ffffff', .2), 0); s.ctyr([a, N + vy, q * ze], [b, N + vy, q * ze], [b, N + vy, q * zi], [a, N + vy, q * zi], '#e9e2d0', 0); s.ctyr([a, N, q * ze], [b, N, q * ze], [b, N, q * zi], [a, N, q * zi], o.podlaha, 0); x = b } plna(x, X);
      // pilíře ze strany střední lodi
      x = -Ls; for (const [a, b] of [...OT, [Ls, Ls]]) { if (a > x) s.ctyr([x, N, q * ze], [a, N, q * ze], [a, N + vy, q * ze], [x, N + vy, q * ze], o.pilir, 0); x = b }
      // čelo: stěna s otvorem pro tunel
      const T = [11, 1.75], m = 20, hit = a => { const dy = Math.sin(a), dz = Math.cos(a), ey = T[1] - cy, ez = T[0] - cz, b = ey * dy + ez * dz, t = -b + Math.sqrt(b * b - ey * ey - ez * ez + (R + .4) ** 2); return [T[1] + dy * t, T[0] + dz * t] }; for (const e of [-X, X]) for (let i = 0; i < m; i++) { const a = i * 2 * Math.PI / m, b = (i + 1) * 2 * Math.PI / m, A = hit(a), B = hit(b); s.ctyr([e, T[1] + Math.sin(a) * TUB, q * (T[0] + Math.cos(a) * TUB)], [e, T[1] + Math.sin(b) * TUB, q * (T[0] + Math.cos(b) * TUB)], [e, B[0], q * B[1]], [e, A[0], q * A[1]], o.okoli, 0) }
    }
    // střední loď
    if (Ls) { const r = 3.6, c0 = N + vy, na = 8, n = Math.round(2 * Ls / 1.3), d = 2 * Ls / n; s.ctyr([-Ls, N, -ze], [Ls, N, -ze], [Ls, N, ze], [-Ls, N, ze], o.podlaha, 0); for (let i = 0; i < n; i++) for (let j = 0; j < na; j++) { const f = k => { const a = Math.PI * k / na; return [c0 + Math.sin(a) * 2.5, Math.cos(a) * ze] }, [ya, za] = f(j), [yb, zb] = f(j + 1), x = -Ls + i * d, a = Math.PI * (j + .5) / na; plech([x, ya, za], [x + d, ya, za], [x + d, yb, zb], [x, yb, zb], [0, -Math.sin(a), -Math.cos(a)], bar(Math.abs((j + .5) / na - .5) * .9 + .2, x), j > 1 && j < 6 ? 0 : vyp) }
      for (const e of [-Ls, Ls]) { const P = [[e, N, -ze], [e, N, ze]]; for (let j = 0; j <= na; j++) { const a = Math.PI * j / na; P.push([e, c0 + Math.sin(a) * 2.5, Math.cos(a) * ze]) } s.plocha(P, o.barva, 0) } for (let x = -Ls + 2; x < Ls - 2; x += 5) s.kvadr(x, x + 3.6, c0 + 2.2, c0 + 2.3, -.35, .35, bila, { fl: 2, flv: 2, spod: bila }) }
  } else {
    const H = 5, W = off === 6.5 ? 9.1 : 9.4, sk = o.povrch === 's', n = 52, d = 2 * X / n;
    for (const q of [1, -1]) {
      const y0 = o.typ === 'hala' ? -.4 : N; for (let i = 0; i < n; i++) for (const [a, b, u] of [[y0, 1.9, .9], [1.9, 3.3, .3], [3.3, H, .8]]) { const x = -X + i * d; s.ctyr([x, a, q * W], [x + d, a, q * W], [x + d, b, q * W], [x, b, q * W], sk ? (i % 3 ? '#a9cbd8' : '#6d777c') : mix(u < .5 ? o.barva : o.okoli, '#000000', i % 2 ? .05 : 0), sk && i % 3 ? 4 : 0) }
      if (o.typ === 'bok') { podl(...(q > 0 ? [kr + 2.9, W] : [-W, -kr - 2.9])); hrana(q * (kr + 3.02), -q); svit(q * 6.4, H - .2) } else { hrana(q * (kr - .12), q); svit(q * 3.6, H - .2) }
    }
    s.ctyr([-X, H, -W], [X, H, -W], [X, H, W], [-X, H, W], sk ? '#c9d3d6' : '#d9d5ca', 0); for (let x = -X; x < X; x += 4) s.kvadr(x, x + .25, H - .35, H, -W, W, '#b9b5aa', { spod: true, flv: 0 });
    s.ctyr([-X, -.4, -W], [X, -.4, -W], [X, -.4, W], [-X, -.4, W], tm, 0); if (o.typ === 'hala') podl(-kr, kr);
    for (let x = -X + 6; x < X - 2; x += 8) if (o.typ === 'bok') s.rot(x, 0, 6, [[.25, -.4], [.25, H]], o.pilir, 0); else if (o.pary) s.rot(x, 0, 6, [[.42, N], [.42, H]], o.pilir, 0);
    // čela: u linky C hranatý tunel přes obě koleje, jinde dva kruhové
    for (const e of [-X, X]) if (o.linka === 'C') { const w = off + 2.35, h = 4.5; for (const q of [1, -1]) if (W > w) s.ctyr([e, -.4, q * w], [e, -.4, q * W], [e, H, q * W], [e, H, q * w], o.okoli, 0); s.ctyr([e, h, -w], [e, h, w], [e, H, w], [e, H, -w], o.okoli, 0) }
      else for (const q of [1, -1]) { const m = 24, hit = a => { const dy = Math.sin(a), dz = Math.cos(a), t = Math.min(dy > 0 ? (H - 1.75) / dy : dy < 0 ? -2.65 / dy : 1e9, dz > 0 ? (W - 6.5 + .01) / dz : dz < 0 ? -6.5 / dz : 1e9); return [1.75 + dy * t, 6.5 + dz * t] }, K = (a, r) => [e, 1.75 + Math.sin(a) * r, q * (6.5 + Math.cos(a) * r)]; for (let i = 0; i < m; i++) { const a = i * 2 * Math.PI / m, b = (i + 1) * 2 * Math.PI / m, A = hit(a), B = hit(b); s.ctyr(K(a, TUB), K(b, TUB), [e, B[0], q * B[1]], [e, A[0], q * A[1]], o.okoli, 0) } }
  }
}
