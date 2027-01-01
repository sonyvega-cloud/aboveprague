// společné díly stanic metra: obkladové plechy, kamenné desky, pilíře, eskalátory a celá ražená trojlodní stanice
// x podél kolejí, y = 0 temeno kolejnice, +z vpravo; kreslí se zevnitř
export const X = 52, N = 1.1, KR = 9.55, ZI = 4.95, ZE = 3.35, BILA = '#fff6dd';
const C = [9.3, 2.3, 4.4], T = [11, 1.75, 2.6], VP = 3.6; // klenba boční lodi, otvor tunelu, výška prostupu
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('') };
export const nah = (a, b) => { const h = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return h - Math.floor(h) };
// stejná barva o kousek světlejší nebo tmavší, vždy stejně; v = síla
export const ton = (c, a, b, v = .1) => { const k = nah(a, b) * 2 - 1; return mix(c, k > 0 ? '#ffffff' : '#000000', Math.round(Math.abs(k) * 3) / 3 * v) };
const bod = (A, B, t) => A.map((v, i) => v + (B[i] - v) * t), lin = h => hx(h).map(v => Math.pow(v / 255, 2.2));
// trojúhelník s barvou v každém rohu (přechod přes plech)
const tri3 = (s, P, K, d) => { for (let i = 0; i < 3; i++) { s.p.push(...P[i]); s.c.push(...lin(K[i])); s.d.push(d) } };

// plech s kruhem: a b dole, c d nahoře, n = směr dovnitř stanice; t 'd' vydutý důlek, 'v' vypouklý
export function plech(s, a, b, c, d, n, col, t, r = .36, hl = .13) {
  const B = (u, v, k = 0) => bod(bod(a, b, u), bod(d, c, u), v).map((w, i) => w + n[i] * k), M = 8, K = [], tm = mix(col, '#1a0d05', t === 'd' ? .62 : .42), sv = mix(col, '#fff4d8', t === 'd' ? .5 : .42), ok = mix(col, '#1a0d05', .1);
  for (let i = 0; i < M; i++) { const u = (i + .5) * 2 * Math.PI / M; K.push([B(.5 + Math.cos(u) * r, .5 + Math.sin(u) * r, t === 'v' ? .012 : 0), Math.sin(u)]) }
  if (t === 'v') s.ctyr(a, b, c, d, ok, 3);
  else { const R = [b, c, d, a], zac = [0, 2, 4, 6]; // rám s dírou: roh nad každou dvojicí vrcholů
    const V = [c, d, a, b]; for (let q = 0; q < 4; q++) { const i = zac[q], A = K[i][0], E = K[i + 1][0], G = K[(i + 2) % 8][0]; s.tri(V[q], A, E, ok, 3); s.tri(V[q], E, G, ok, 3); s.tri(V[q], G, V[(q + 1) % 4], ok, 3) } }
  const st = B(.5, .5, t === 'v' ? hl : -hl), sc = t === 'v' ? mix(col, '#fff4d8', .22) : col;
  // důlek má stín nahoře a lesk dole, vypouklý plech obráceně
  const bv = y => { const k = t === 'd' ? y : -y; return k > .5 ? tm : k > 0 ? mix(col, tm, .45) : k > -.5 ? mix(col, sv, .4) : sv };
  for (let i = 0; i < M; i++) { const [A, ya] = K[i], [E, ye] = K[(i + 1) % M]; tri3(s, [A, E, st], [bv(ya), bv(ye), sc], 3) }
}
// plocha rozdělená na desky nu × nv s jemně různým odstínem; sm = tmavá spára dole (jen u velkých)
export function desky(s, a, b, c, d, nu, nv, col, v = .1, dr = 0, sem = 0) { for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const A = bod(a, b, i / nu), B = bod(a, b, (i + 1) / nu), D = bod(d, c, i / nu), E = bod(d, c, (i + 1) / nu); s.ctyr(bod(A, D, j / nv), bod(B, E, j / nv), bod(B, E, (j + 1) / nv), bod(A, D, (j + 1) / nv), Array.isArray(col) ? col[Math.floor(nah(i + sem, j + a[0] + a[2] * 3) * col.length)] : ton(col, i + sem + a[0], j + a[2], v), dr) } }
// stěna v rovině x = e mezi obrysem P a otvorem Q ([y,z]…), obojí kolem středu S
export function cela(s, e, P, Q, S, col, dr = 0) {
  const zas = (W, a) => { const dy = Math.sin(a), dz = Math.cos(a); let m = 0; for (let i = 0; i < W.length; i++) { const [y0, z0] = W[i], [y1, z1] = W[(i + 1) % W.length], ey = y1 - y0, ez = z1 - z0, de = dy * ez - dz * ey; if (Math.abs(de) < 1e-9) continue; const ry = y0 - S[0], rz = z0 - S[1], t = (ry * ez - rz * ey) / de, u = (ry * dz - rz * dy) / de; if (t > 0 && u > -1e-6 && u < 1 + 1e-6) m = Math.max(m, t) } return [e, S[0] + dy * m, S[1] + dz * m] };
  const U = [...P, ...Q].map(([y, z]) => Math.atan2(y - S[0], z - S[1])).sort((a, b) => a - b).filter((a, i, A) => !i || a - A[i - 1] > 1e-4);
  for (let i = 0; i < U.length; i++) { const a = U[i], b = i + 1 < U.length ? U[i + 1] : U[0] + 2 * Math.PI; s.ctyr(zas(Q, a), zas(Q, b), zas(P, b), zas(P, a), col, dr) }
}
// tři eskalátory v šikmém tunelu od x = x0 ke konci x1; sm = +1 nebo -1 podle toho, kam stoupají
export function eskalator(s, x0, x1, sm, Q, o = {}) {
  const pl = .5, sk = .577, at = (x, y, z) => { const u = Math.max(0, (x - x0) * sm - pl); return [x, y + u * sk, z] }, xs = [x0, x0 + sm * pl]; const nn = Math.max(1, Math.round(Math.abs(x1 - xs[1]) / 2.4)); for (let i = 1; i <= nn; i++) xs.push(xs[1] + (x1 - xs[1]) * i / nn);
  for (let k = 0; k + 1 < xs.length; k++) for (let i = 0; i < Q.length; i++) { const [a, b] = Q[i], [c, d] = Q[(i + 1) % Q.length], dno = a <= N + .01 && c <= N + .01; s.ctyr(at(xs[k], a, b), at(xs[k + 1], a, b), at(xs[k + 1], c, d), at(xs[k], c, d), dno ? '#55565a' : mix(o.stena || '#e6dfd0', '#000000', k % 2 ? .07 : 0), 0) }
  s.plocha(Q.map(([y, z]) => at(x1, y, z)), '#d8cfbd', 0);
  for (const z of [-1.3, 0, 1.3]) s.tram(at(x0 + sm * .6, N + .06, z), at(x1, N + .06, z), .86, '#3c3e43', 3, .16);
  for (const z of [-1.95, -.65, .65, 1.95]) { s.tram(at(x0 + sm * .15, N + .42, z), at(x1, N + .42, z), .34, '#b9bcc0', 3, .8); s.tram(at(x0 + sm * .1, N + .87, z), at(x1, N + .87, z), .2, '#24262a', 0, .1) }
  const yt = Math.max(...Q.map(q => q[0])); for (const z of [-.9, .9]) s.tram(at(x0 + sm * .8, yt - .55, z), at(x1, yt - .55, z), .16, BILA, 2, .1);
}
// dvojice nerezových trubek kolem paty pilíře na tmavém soklu
const pata = (s, x0, x1, z0, z1) => { const k = (o, a, b, c) => { const P = [[x0 - o, z0 - o], [x1 + o, z0 - o], [x1 + o, z1 + o], [x0 - o, z1 + o]]; s.hranol(P, N + a, N + b, c, { fl: 3, vrch: mix(c, '#ffffff', .45), flv: 3 }) }; k(.03, 0, .16, '#3a3632'); k(.13, .16, .27, '#a9adb1'); k(.09, .33, .43, '#a9adb1') };
export const lavicka = (s, x, z, q) => { s.kvadr(x - 1.1, x + 1.1, N + .42, N + .5, z - .24, z + .24, '#9a6a3c', { flv: 0, spod: true }); s.kvadr(x - 1.1, x + 1.1, N + .62, N + .92, z - q * .3 - .03, z - q * .3 + .03, '#9a6a3c', { flv: 0 }); for (const d of [-.8, .8]) s.kvadr(x + d - .05, x + d + .05, N, N + .42, z - .2, z + .2, '#5a5d61', { vrch: false, fl: 3 }) };
export const kos = (s, x, z) => s.rot(x, z, 8, [[.24, N], [.26, N + .8], [.2, N + .84, '#26282c', 0], [0, N + .8]], '#a9adb1', 3);

// vypouklá skleněná čočka v tmavém rámu, a b dole, c d nahoře
export function cocka(s, a, b, c, d, n, col, ram, hl = .1) {
  const B = (u, v, k = 0) => bod(bod(a, b, u), bod(d, c, u), v).map((w, i) => w + n[i] * k), O = [B(.07, .07, .015), B(.93, .07, .015), B(.93, .93, .015), B(.07, .93, .015)], V = [B(.24, .26, hl), B(.76, .26, hl), B(.76, .74, hl), B(.24, .74, hl)], sv = mix(col, '#fff6dc', .72), tm = mix(col, '#120a04', .5);
  s.ctyr(a, b, c, d, ram, 3); const K = [[sv, tm], [tm, col], [sv, mix(col, '#fff6dc', .3)], [tm, col]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, [k0, k1] = K[i]; tri3(s, [O[i], O[j], V[j]], [k0, k0, k1], 4); tri3(s, [O[i], V[j], V[i]], [k0, k1, k1], 4) }
  tri3(s, [V[0], V[1], V[2]], [tm, tm, col], 4); tri3(s, [V[0], V[2], V[3]], [tm, col, col], 4)
}
// vodorovné skleněné tvarovky: n půlválečků nad sebou, po délce přerušené spárou
export function trubky(s, a, b, c, d, n, nu, nv, col) {
  const B = (u, v, k = 0) => bod(bod(a, b, u), bod(d, c, u), v).map((w, i) => w + n[i] * k), sv = mix(col, '#ffffff', .5), tm = mix(col, '#1c140c', .6); s.ctyr(a, b, c, d, mix(col, '#1c140c', .72), 0);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u0 = (i + .04) / nu, u1 = (i + .96) / nu, R = [[.06, .01, tm], [.34, .07, sv], [.66, .07, col], [.94, .01, tm]].map(([v, k, c]) => [B(u0, (j + v) / nv, k), B(u1, (j + v) / nv, k), c]); for (let k = 0; k < 3; k++) { const [A, E, x] = R[k], [F, G, y] = R[k + 1]; tri3(s, [A, E, G], [x, x, y], 4); tri3(s, [A, G, F], [x, y, y], 4) } }
}
// válec podél x (nosič svítidel)
export const roura = (s, x0, x1, y, z, r, col, n = 8) => { const P = i => [y + Math.sin(i * 2 * Math.PI / n) * r, z + Math.cos(i * 2 * Math.PI / n) * r]; for (let i = 0; i < n; i++) { const [a, b] = P(i), [c, d] = P(i + 1); s.ctyr([x0, a, b], [x1, a, b], [x1, c, d], [x0, c, d], ton(col, i, 3, .12), 3) } for (const x of [x0, x1]) s.plocha(Array.from({ length: n }, (_, i) => [x, ...P(i)]), mix(col, '#000000', .3), 3) };
// oválný sloup s dlaždicemi; pruh = barva svislého pásu na bocích
export function oval(s, x, z, hw, hd, y0, y1, kam, pruh, nv = 4) {
  const n = 14, P = (i, k = 0) => { const a = (i + .5) * 2 * Math.PI / n, c = Math.cos(a), q = Math.sin(a), e = .62; return [x + Math.sign(c) * Math.pow(Math.abs(c), e) * (hw + k), z + Math.sign(q) * Math.pow(Math.abs(q), e) * (hd + k)] };
  for (let i = 0; i < n; i++) { const A = P(i), B = P(i + 1), bok = i === 6 || i === 13; for (let j = 0; j < (bok ? 1 : nv); j++) { const h = (y1 - y0) / (bok ? 1 : nv); s.ctyr([A[0], y0 + j * h, A[1]], [B[0], y0 + j * h, B[1]], [B[0], y0 + j * h + h, B[1]], [A[0], y0 + j * h + h, A[1]], bok ? pruh : kam[Math.floor(nah(i + x, j + z) * kam.length)], 0) } const C = P(i, .12), D = P(i + 1, .12); s.ctyr([C[0], y0, C[1]], [D[0], y0, D[1]], [D[0], y0 + .28, D[1]], [C[0], y0 + .28, C[1]], '#2c2a29', 3); s.ctyr([C[0], y0 + .28, C[1]], [D[0], y0 + .28, D[1]], [B[0], y0 + .28, B[1]], [A[0], y0 + .28, A[1]], '#6a6764', 3) }
}
// jáma s eskalátory dolů uprostřed nástupiště, otvor x ±j, z ±1,5
export function jamaEsk(s, j) { const sk = .577, B = N - 2 * j * sk, ze = 1.5; for (const q of [1, -1]) s.ctyr([-j, N, q * ze], [j, N, q * ze], [j, B - .1, q * ze], [-j, N - .1, q * ze], '#8b8780', 0); s.ctyr([-j, N, -ze], [-j, N, ze], [-j, N - .1, ze], [-j, N - .1, -ze], '#8b8780', 0); s.ctyr([j, N, -ze], [j, N, ze], [j, B - .1, ze], [j, B - .1, -ze], '#6d6a64', 0); s.ctyr([-j, N - .1, -ze], [-j, N - .1, ze], [j, B - .1, ze], [j, B - .1, -ze], '#4a4b4f', 0);
    for (const z of [-.72, .72]) s.tram([-j + .2, N - .06, z], [j, B + .02, z], .9, '#3c3e43', 3, .12); for (const z of [-1.33, 0, 1.33]) { s.tram([-j + .1, N + .35, z], [j, B + .5, z], .28, '#b9bcc0', 3, .8); s.tram([-j, N + .82, z], [j, B + .95, z], .18, '#24262a', 0, .1) }
    const zb = (A, B) => { s.tram([A[0], N + 1.02, A[1]], [B[0], N + 1.02, B[1]], .09, '#c3c7ca', 3); s.ctyr([A[0], N + .1, A[1]], [B[0], N + .1, B[1]], [B[0], N + .92, B[1]], [A[0], N + .92, A[1]], '#a8b4b4', 4) }; zb([-j, 1.62], [j + .1, 1.62]); zb([-j, -1.62], [j + .1, -1.62]); zb([j + .1, -1.62], [j + .1, 1.62]) }
/* ražená trojlodní stanice. o:
 rady  řady plechů na stěně za kolejí odspodu: [výška, 'p' hladké | 'd' vyduté | 'v' vypouklé, barva, barva v místě nápisu (hladká)]
 další druhy řad: 'm' dlaždice (barva = seznam, pátá hodnota šířka), 'c' skleněné čočky, 't' skleněné tvarovky (pátá hodnota počet nad sebou), 'l' pásy s lištou (pátá hodnota barva lišty)
 zebra barva žeber klenby, roura nosič svítidel, zare svítící pás místo zářivek, profil rozšíření pilířů [[výška, přesah]…], oval sloupy {kam, pruh}, navRoura válce ve střední lodi, ovaly svítící otvory na římse
 strop barva zbytku klenby, rozestup sloupců dx; mezera(x, řada) → true, kde jsou plechy hladké
 pary, lod, otvor  počet párů prostupů, délka střední lodi a šířka prostupu
 pilir(s, a, b, c, d, nu, strana)  obklad jedné strany pilíře, strana 'n' nástupiště, 'l' střední loď, 'b' boky prostupu
 … barvy: celo, podlaha, tram, podhled, rimsa, pas, klenba, sten */
export const NAPISY = [-26, 0, 26];
export function trojlodni(s, o) {
  const [cz, cy, R] = C, nx = o.nx || 116, dx = 2 * X / nx, Ls = o.lod / 2, roz = o.lod / o.pary, ot = o.otvor, OT = []; for (let i = 0; i < o.pary; i++) { const x = (i - (o.pary - 1) / 2) * roz; OT.push([x - ot / 2, x + ot / 2]) }
  const A1 = Math.PI - .42, VY = cy + Math.sin(A1) * R, VZ = cz + Math.cos(A1) * R, sir = o.napis || 5.2, unap = x => NAPISY.some(n => Math.abs(x - n) < sir / 2);
  for (const q of [1, -1]) {
    const W = (x, a) => [x, cy + Math.sin(a) * R, q * (cz + Math.cos(a) * R)], pas = (x0, x1, a, b, col) => s.ctyr(W(x0, a), W(x1, a), W(x1, b), W(x0, b), col, 3);
    let a = -.62; s.ctyr([-X, -.4, q * (cz + Math.cos(a) * R)], [X, -.4, q * (cz + Math.cos(a) * R)], W(X, a), W(-X, a), '#35322e', 0);
    o.rady.forEach(([h, t, col, nap], j) => { const b = a + h / R, am = (a + b) / 2, n = [0, -Math.sin(am), -q * Math.cos(am)]; let hl0 = null;
      const cely = [W(-X, a), W(X, a), W(X, b), W(-X, b)]; if (t === 'm') { desky(s, ...cely, Math.round(2 * X / (nap || .9)), 1, col, .08, 0, j * 7 + q); a = b; return } if (t === 't') { trubky(s, ...cely, n, 60, nap, col); a = b; return } if (t === 'l') { desky(s, ...cely, 52, 1, col, .05, 0, j); const A = (x, a) => W(x, a).map((v, i) => v + n[i] * .03); for (let x = -X; x < X; x += 2) s.ctyr(A(x, a), A(x + .09, a), A(x + .09, b), A(x, b), nap, 3); a = b; return }
      const konec = i => { if (hl0 === null) return; for (let k = hl0; k < i; k += 2) { const m = Math.min(i, k + 2), x = -X + k * dx; pas(x, -X + m * dx, a, b, ton(nap && unap(x + dx / 2) ? nap : t === 'p' ? col : o.hladky || col, k, j + q, .12)) } hl0 = null };
      for (let i = 0; i < nx; i++) { const x = -X + i * dx, xm = x + dx / 2, hl = t === 'p' || nap && unap(xm) || o.mezera && o.mezera(xm, j, q); if (hl) { const nz = nap && unap(xm); if (hl0 !== null && (nz !== !!(nap && unap(-X + (hl0 + .5) * dx)))) konec(i); hl0 ??= i; continue } konec(i); if (t === 'c') { cocka(s, W(x, a), W(x + dx, a), W(x + dx, b), W(x, b), n, ton(col, i, j * 7 + q, .1), '#241a14'); continue } plech(s, W(x, a), W(x + dx, a), W(x + dx, b), W(x, b), n, ton(col, i, j * 7 + q, .07), t, .37, t === 'd' ? .15 : .12) } konec(nx); a = b });
    const ns = Math.max(2, Math.round((A1 - a) * R / 1.1)); for (let j = 0; j < ns; j++) { const b0 = a + (A1 - a) * j / ns, b1 = a + (A1 - a) * (j + 1) / ns; for (let i = 0; i < 26; i++) pas(-X + i * 4, -X + i * 4 + 4, b0, b1, ton(o.strop, i, j + q * 5, o.zebra ? .03 : .1)); if (o.zebra) for (let x = -X + 2; x < X; x += 4) { const A = (x, a) => [x, cy + Math.sin(a) * (R - .03), q * (cz + Math.cos(a) * (R - .03))]; s.ctyr(A(x, b0), A(x + .1, b0), A(x + .1, b1), A(x, b1), o.zebra, 0) } }
    // podhled a trám nad pilíři
    s.ctyr([-X, VY, q * VZ], [X, VY, q * VZ], [X, VY, q * ZI], [-X, VY, q * ZI], o.podhled, 0); desky(s, [-X, VP, q * ZI], [X, VP, q * ZI], [X, VY, q * ZI], [-X, VY, q * ZI], 26, 1, o.tram, .08, 3);
    // kolejiště, nástupiště, hrana a řada svítidel
    s.ctyr([-X, -.4, q * KR], [X, -.4, q * KR], [X, -.4, q * 12.95], [-X, -.4, q * 12.95], '#4b4a47', 0); s.ctyr([-X, -.4, q * KR], [X, -.4, q * KR], [X, N, q * KR], [-X, N, q * KR], '#5d5a54', 0); for (const e of [-X, X]) s.ctyr([e, -.4, q * ZI], [e, -.4, q * KR], [e, N, q * KR], [e, N, q * ZI], '#5d5a54', 0);
    desky(s, [-X, N, q * ZI], [X, N, q * ZI], [X, N, q * (KR - .9)], [-X, N, q * (KR - .9)], 26, 3, o.podlaha, .07); s.ctyr([-X, N, q * (KR - .9)], [X, N, q * (KR - .9)], [X, N, q * KR], [-X, N, q * KR], mix(o.podlaha, '#000000', .12), 0);
    for (let i = 0; i < 52; i++) s.ctyr([-X + i * 2 + .1, N + .012, q * (KR - 1)], [-X + i * 2 + 1.1, N + .012, q * (KR - 1)], [-X + i * 2 + 1.1, N + .012, q * (KR - .76)], [-X + i * 2 + .1, N + .012, q * (KR - .76)], '#efe7d2', 0); s.ctyr([-X, N + .012, q * (KR - .12)], [X, N + .012, q * (KR - .12)], [X, N + .012, q * KR], [-X, N + .012, q * KR], '#f4efe0', 0);
    if (o.roura) roura(s, -X, X, 6.05, q * 7.9, .34, o.roura); if (o.zare) for (let x = -X; x < X; x += 8) s.kvadr(x + .1, x + 7.9, 5.75, 6.1, q * 7.9 - .22, q * 7.9 + .22, o.zare, { fl: 2, flv: 2, spod: BILA }); else for (let x = -X + .6; x < X - 2; x += 3.45) o.roura ? s.kvadr(x, x + 3, 5.66, 5.76, q * 7.9 - .15, q * 7.9 + .15, BILA, { fl: 2, flv: 2, spod: BILA }) : s.kvadr(x, x + 3.2, 6.02, 6.14, q * 7.9 - .17, q * 7.9 + .17, BILA, { fl: 2, flv: 2, spod: BILA });
    // stěna nástupiště s prostupy a pilíře
    const PR = o.profil || [[N, 0], [VP, 0]], np = PR.length - 1, pod = mix(o.podlaha, '#000000', .05), stena = (e0, e1, z, f0, f1, typ, n) => { for (let k = 0; k < np; k++) { const [y0, o0] = PR[k], [y1, o1] = PR[k + 1]; o.pilir(s, [e0 - f0 * o0, y0, z], [e1 + f1 * o0, y0, z], [e1 + f1 * o1, y1, z], [e0 - f0 * o1, y1, z], Math.max(1, Math.round((e1 - e0) / 1.1)), typ, n, np > 1 ? 1 : 3) } };
    const OK = [...OT, [X, X]], po = PR[np][1]; let x = -X; OK.forEach(([a, b], i) => { const pl = i && i < o.pary;
      if (o.oval && pl) oval(s, (x + a) / 2, q * (ZE + ZI) / 2, (a - x) / 2, (ZI - ZE) / 2, N, VP, o.oval.kam, o.oval.pruh);
      else if (a - x > .05) { stena(x, a, q * ZI, i ? 1 : 0, i < o.pary ? 1 : 0, pl ? 'n' : 's', [0, 0, q]); const l0 = Math.max(x, -Ls), l1 = Math.min(a, Ls); if (l1 - l0 > .05) { stena(l0, l1, q * ZE, i ? 1 : 0, i < o.pary ? 1 : 0, 'l', [0, 0, -q]); if (pl) pata(s, x, a, Math.min(q * ZE, q * ZI), Math.max(q * ZE, q * ZI)) } }
      if (b > a) { for (const [e, m, je] of [[a, 1, !o.oval || i === 0], [b, -1, !o.oval || i === o.pary - 1]]) if (je) for (let k = 0; k < np; k++) { const [y0, o0] = PR[k], [y1, o1] = PR[k + 1]; o.pilir(s, [e + m * o0, y0, q * ZE], [e + m * o0, y0, q * ZI], [e + m * o1, y1, q * ZI], [e + m * o1, y1, q * ZE], 2, 'b', [m, 0, 0], np > 1 ? 1 : 3) }
        const c0 = o.oval && i ? x : a, c1 = b; s.ctyr([c0 + po, VP, q * ZE], [c1 - po, VP, q * ZE], [c1 - po, VP, q * ZI], [c0 + po, VP, q * ZI], o.prostup || o.podhled, 3); s.ctyr([c0, N, q * ZE], [c1, N, q * ZE], [c1, N, q * ZI], [c0, N, q * ZI], pod, 0) } x = b });
    for (const x of [-44, -38, 38, 44]) if (Math.abs(x) > Ls + 1.5) lavicka(s, x, q * (ZI + .45), q);
    // čelo s otvorem pro tunel
    const kol = (r, y, z, n) => Array.from({ length: n }, (_, i) => [y + Math.sin(i * 2 * Math.PI / n) * r, q * (z + Math.cos(i * 2 * Math.PI / n) * r)]), ob = []; for (let i = 0; i <= 16; i++) { const a = -.62 + (A1 + .62) * i / 16; ob.push([cy + Math.sin(a) * (R + .05), q * (cz + Math.cos(a) * (R + .05))]) } ob.push([VY + .02, q * ZI], [-.9, q * ZI], [-.9, q * 12.95]); for (const e of [-X, X]) { cela(s, e, ob, kol(T[2], T[1], T[0], 24), [T[1], q * T[0]], o.celo, 0); cela(s, e - Math.sign(e) * .03, kol(T[2] + .3, T[1], T[0], 24), kol(T[2], T[1], T[0], 24), [T[1], q * T[0]], '#3b3935', 0) }
    // římsa střední lodi se svítidly
    desky(s, [-Ls, VP, q * ZE], [Ls, VP, q * ZE], [Ls, 4.4, q * 2.7], [-Ls, 4.4, q * 2.7], Math.round(o.lod / 1.5), 1, o.rimsa, .12, 3); s.ctyr([-Ls, 4.4, q * 2.7], [Ls, 4.4, q * 2.7], [Ls, 4.62, q * 2.7], [-Ls, 4.62, q * 2.7], o.pas, 3);
    if (o.navRoura) roura(s, -Ls, Ls, 4.95, q * 2.2, .36, o.navRoura); if (o.ovaly) for (let i = 0; i < o.pary; i++) { const x = (i - (o.pary - 1) / 2) * roz, P = []; for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, t = .5 + Math.sin(a) * .42; P.push([x + Math.cos(a) * roz * .33, VP + (4.4 - VP) * t - .02, q * (ZE - .65 * t - .03)]) } s.plocha(P, '#eef6ff', 2) }
    for (let x = -Ls + .4; x < Ls - 1.5; x += 2.15) s.kvadr(x, x + 1.95, o.navRoura ? 4.44 : 4.38, o.navRoura ? 4.54 : 4.5, q * (o.navRoura ? 2.2 : 2.42) - .14, q * (o.navRoura ? 2.2 : 2.42) + .14, BILA, { fl: 2, flv: 2, spod: BILA });
  }
  // střední loď: klenba, podlaha, čela
  const nk = 8, KL = j => { const a = Math.PI * j / nk; return [4.62 + Math.sin(a) * 1.35, Math.cos(a) * 2.7] }, nl = Math.round(o.lod / (o.kl || 1.6)); for (let j = 0; j < nk; j++) { const [ya, za] = KL(j), [yb, zb] = KL(j + 1); desky(s, [-Ls, ya, za], [Ls, ya, za], [Ls, yb, zb], [-Ls, yb, zb], nl, 1, o.klenba, .07, 3, j * 31) }
  const pr = [[N, -ZE], [N, ZE], [VP, ZE], [4.4, 2.7]]; for (let j = 0; j <= nk; j++) pr.push(KL(j)); pr.push([4.4, -2.7], [VP, -ZE]);
  const nf = Math.round(o.lod / 3), jama = o.jama || 0; if (jama) { for (const [a, b] of [[-Ls, -jama], [jama, Ls]]) desky(s, [a, N, -ZE], [b, N, -ZE], [b, N, ZE], [a, N, ZE], Math.round((b - a) / 3), 4, o.podlaha, .07); for (const q of [1, -1]) desky(s, [-jama, N, q * 1.5], [jama, N, q * 1.5], [jama, N, q * ZE], [-jama, N, q * ZE], 6, 1, o.podlaha, .07) } else desky(s, [-Ls, N, -ZE], [Ls, N, -ZE], [Ls, N, ZE], [-Ls, N, ZE], nf, 4, o.podlaha, .07);
  const dira = [[N, -2.3], [N, 2.3], [N + 1.5, 2.3]]; for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8; dira.push([N + 1.5 + Math.sin(a) * 1.55, Math.cos(a) * 2.3]) } dira.push([N + 1.5, -2.3]);
  for (const sm of [-1, 1]) if ((o.vystup || [1]).includes(sm)) { cela(s, sm * Ls, pr, dira, [2.4, 0], o.sten); eskalator(s, sm * Ls, sm * Math.min(X, Ls + 15), sm, dira) }
    else { s.plocha(pr.map(([y, z]) => [sm * Ls, y, z]), o.sten, 0); const e = sm * (Ls - .05); for (const z of [-1.1, 1.1]) { s.ctyr([e, 2.1, z - .8], [e, 2.1, z + .8], [e, 3.3, z + .8], [e, 3.3, z - .8], '#e0a52c', 0); s.ctyr([e - sm * .02, 2.2, z - .7], [e - sm * .02, 2.2, z + .7], [e - sm * .02, 3.2, z + .7], [e - sm * .02, 3.2, z - .7], '#f2ecd8', 0) } lavicka(s, e - sm * .9, 0, 1) }
  for (const x of o.kose || []) kos(s, x, 0);
  // jáma s eskalátory dolů uprostřed lodi
  if (jama) jamaEsk(s, jama);
}
