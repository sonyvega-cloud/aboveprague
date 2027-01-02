// Podjezdy: zářez se zdmi pod stávajícím mostem, krytá část pod zemí a průjezd domem. Souřadnice jsou od středu stavby.
// R řada [x, z, y vozovky, půlšířka, terén vlevo, vpravo, druh]; druh 0 silnice zůstává na zemi, 1 otevřený zářez, 2 krytá část. H světlá výška kryté části.
// D průjezdy domem [x, z, terén, půlšířka, směr ven dx, dz, výška domu].
import { BARVY } from './stavebnice.js';
const TMA = ['#8f8576', '#847b6d', '#655e54'], VOZ = '#756f65', SVET = '#ffeec4';
export const podjezd = (s, { V, H = 4.5 }) => { for (const { R, D } of V) {
  const P = R.map((p, i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(R.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { p, x: -(b[1] - a[1]) / l, z: (b[0] - a[0]) / l } }), X = (q, u, y) => [q.p[0] + q.x * u, y, q.p[1] + q.z * u];
  // zdálky stačí každý třetí bod, hranice druhů ale zůstanou
  const I = []; for (let i = 0; i < P.length; i++) { const k = P[i].p[6]; if (s.det || i % 3 === 0 || i === P.length - 1 || k !== P[i - 1]?.p[6] || k !== P[i + 1]?.p[6]) I.push(i) }
  for (let n = 0; n + 1 < I.length; n++) { const a = P[I[n]], b = P[I[n + 1]], ka = a.p[6], kb = b.p[6]; if (!ka || !kb) { if (!(ka + kb)) continue } const kr = ka === 2 && kb === 2, wa = a.p[3], wb = b.p[3], ya = a.p[2], yb = b.p[2];
    if (kr && !s.det) continue;
    s.ctyr(X(a, -wa, ya), X(b, -wb, yb), X(b, wb, yb), X(a, wa, ya), kr ? VOZ : BARVY.hlavni, 5);
    for (const e of [-1, 1]) { const g = e < 0 ? 4 : 5; if (kr) { s.ctyr(X(a, e * wa, ya), X(b, e * wb, yb), X(b, e * wb, yb + 1.1), X(a, e * wa, ya + 1.1), TMA[0], 5); s.ctyr(X(a, e * wa, ya + 1.1), X(b, e * wb, yb + 1.1), X(b, e * wb, yb + H), X(a, e * wa, ya + H), TMA[1], 5); continue }
      const ta = Math.max(a.p[g] + .3, ya + .12), tb = Math.max(b.p[g] + .3, yb + .12), c = e * wa, d = e * wb, c2 = c + e * .55, d2 = d + e * .55; if (ta - ya < .2 && tb - yb < .2) continue;
      s.ctyr(X(a, c, ya - .5), X(b, d, yb - .5), X(b, d, tb), X(a, c, ta), BARVY.bok, 0); s.ctyr(X(a, c, ta), X(b, d, tb), X(b, d2, tb), X(a, c2, ta), BARVY.rimsa, 1); s.ctyr(X(a, c2, ta), X(b, d2, tb), X(b, d2, tb - 1.1), X(a, c2, ta - 1.1), BARVY.bok, 0) }
    if (!kr) continue;
    // plášť tam, kde krytá část vyčnívá z terénu
    if (ya + H + .6 > Math.min(a.p[4], a.p[5]) || yb + H + .6 > Math.min(b.p[4], b.p[5])) { const u = wa + .75, v = wb + .75, ta = ya + H + .6, tb = yb + H + .6; s.ctyr(X(a, -u, ta), X(b, -v, tb), X(b, v, tb), X(a, u, ta), BARVY.rimsa, 1); for (const e of [-1, 1]) { const g = e < 0 ? 4 : 5; s.ctyr(X(a, e * u, Math.min(ta, a.p[g]) - .6), X(b, e * v, Math.min(tb, b.p[g]) - .6), X(b, e * v, tb), X(a, e * u, ta), BARVY.bok, 0) } }
    s.ctyr(X(a, -wa, ya + H), X(b, -wb, yb + H), X(b, wb, yb + H), X(a, wa, ya + H), TMA[2], 5);
    if (n % 3 === 1) { const m = (u, t) => { const A = X(a, u, ya + H - .06), B = X(b, u, yb + H - .06); return A.map((v, i) => v + (B[i] - v) * t) }; s.ctyr(m(-.2, .1), m(.2, .1), m(.2, .7), m(-.2, .7), SVET, 2) } }
  // čelo kryté části
  for (let i = 0; i < P.length; i++) { if (P[i].p[6] !== 2) continue; for (const d of [-1, 1]) { const o = P[i + d]; if (o && o.p[6] === 2) continue; const q = P[i], w = q.p[3], y = q.p[2], t = Math.max(y + H + .7, q.p[4], q.p[5]) + .45, l = o ? Math.hypot(o.p[0] - q.p[0], o.p[1] - q.p[1]) : 1, f = o ? [(o.p[0] - q.p[0]) / l, (o.p[1] - q.p[1]) / l] : [0, 0], Y = (u, v, k) => { const e = X(q, u, v); return [e[0] + f[0] * k, e[1], e[2] + f[1] * k] };
    s.ctyr(Y(-w - .8, y + H, .1), Y(w + .8, y + H, .1), Y(w + .8, t, .1), Y(-w - .8, t, .1), BARVY.bok, 0); s.ctyr(Y(-w - .8, t, .25), Y(w + .8, t, .25), Y(w + .8, t, -.5), Y(-w - .8, t, -.5), BARVY.rimsa, 1); s.ctyr(Y(-w - .8, t, -.5), Y(w + .8, t, -.5), Y(w + .8, y + H, -.5), Y(-w - .8, y + H, -.5), BARVY.bok, 0); s.ctyr(Y(-w, y + H, .1), Y(w, y + H, .1), Y(w, y + H, -.5), Y(-w, y + H, -.5), BARVY.spodek, 0);
    for (const e of [-1, 1]) { s.ctyr(Y(e * w, y - .3, .1), Y(e * (w + .8), y - .3, .1), Y(e * (w + .8), y + H, .1), Y(e * w, y + H, .1), BARVY.bok, 0); s.ctyr(Y(e * (w + .8), y - .3, .1), Y(e * (w + .8), y - .3, -.5), Y(e * (w + .8), t, -.5), Y(e * (w + .8), t, .1), BARVY.bok, 0) }
    if (!s.det) s.ctyr(Y(-w, y, -.3), Y(w, y, -.3), Y(w, y + H, -.3), Y(-w, y + H, -.3), '#1b1918', 5) } }
  for (const [x, z, y, w, dx, dz, hd] of D) { if (hd < 3.2) continue; const h = Math.min(4.3, hd - .5), Q = (u, v, k) => [x - dz * u + dx * k, y + v, z + dx * u + dz * k]; s.ctyr(Q(-w, -.3, .22), Q(w, -.3, .22), Q(w, h, .22), Q(-w, h, .22), '#2c2925', 5);
    if (s.det) for (const [u0, u1, v0, v1] of [[-w - .4, -w, -.3, h + .4], [w, w + .4, -.3, h + .4], [-w, w, h, h + .4]]) { s.ctyr(Q(u0, v0, .36), Q(u1, v0, .36), Q(u1, v1, .36), Q(u0, v1, .36), BARVY.rimsa, 0); if (v0 > 0) s.ctyr(Q(u0 - .4, v1, .36), Q(u1 + .4, v1, .36), Q(u1 + .4, v1, 0), Q(u0 - .4, v1, 0), BARVY.rimsa, 1); else for (const u of [u0, u1]) s.ctyr(Q(u, v0, .36), Q(u, v1, .36), Q(u, v1, 0), Q(u, v0, 0), BARVY.rimsa, 0) } } } };
