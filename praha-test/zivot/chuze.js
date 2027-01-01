// Chůze po náplavkách: výška dlažby a schodů, zeď a zábradlí jako překážka. Tvary má kolega v naplavky.js a naplavky-data.js.
// Schody potřebují, aby naplavky.js vyvážel SCHODY; když je další dávka nemá, jen se po schodech nedá vyjít.
import * as N from './naplavky.js';
import { BREHY } from './naplavky-data.js';
const { min, max, floor, abs, sign } = Math;
const KR = Object.entries(BREHY).map(([b, B]) => { let a = 1e9, c = 1e9, e = -1e9, d = -1e9; for (const r of B) for (const k of [-1, r[9] + 1]) { const x = r[0] + r[2] * k, z = r[1] + r[3] * k; a = min(a, x); e = max(e, x); c = min(c, z); d = max(d, z) } const os = b[0] === 'd' ? 0 : 1;
  const kde = v => { let i = 0; while (i < B.length - 2 && B[i + 1][os] < v) i++; return i + max(0, min(1, (v - B[i][os]) / (B[i + 1][os] - B[i][os]))) };
  return { b, B, a, e, c, d, S: (N.SCHODY ?? []).filter(s => s[0] === b).map(([, od, po]) => { const t0 = kde(od), t1 = kde(po); return { t0, t1, sm: sign(t1 - t0) } }) } });
// stanice t podél břehu a vzdálenost k od hrany
const bod = (x, z) => { for (const q of KR) { if (x < q.a || x > q.e || z < q.c || z > q.d) continue; const B = q.B; let n = 1e9, j = -1, o = 0, K = 0; for (let i = 0; i < B.length; i++) { const r = B[i], u = x - r[0], v = z - r[1], p = -u * r[3] + v * r[2], k = u * r[2] + v * r[3]; if (abs(p) < n && k > -1 && k < r[9] + 1) { n = abs(p); j = i; o = p; K = k } } if (j < 0 || n > 3) continue;
  const s = B[min(j + 1, B.length - 1)], m = B[max(j - 1, 0)], r = B[j], smer = sign(-(s[0] - m[0]) * r[3] + (s[1] - m[1]) * r[2]) || 1; return { q, r, k: K, t: j + o * smer / 4 } } return null };
const D0 = -2.1;
const schod = ({ q, r, k, t }) => { for (const s of q.S) { const d = k - r[6], u = (t - s.t0) / (s.t1 - s.t0), za = (t - s.t1) * s.sm; if (u >= 0 && u <= 1 && d > D0 - .05 && d < .1) return { u, s }; if (za > 0 && za <= .55 && d > D0 - .05 && d < r[7] + .7) return { u: 1, s } } return null };
const dno = r => r[13], vrch = r => r[8] + .05;
export const vyskaN = (x, z) => { const a = bod(x, z); if (a) { const s = schod(a); if (s) return dno(a.r) + (vrch(a.r) - dno(a.r)) * s.u } return N.naplavkaY(x, z) };
export const zedN = (x, z) => { const a = bod(x, z); if (!a) return false; const { q, r, k, t } = a, d = k - r[6]; for (const s of q.S) { const u = (t - s.t0) / (s.t1 - s.t0), za = (t - s.t1) * s.sm;
    if (u > .12 && za <= .55 && (d > D0 - .4 && d < D0)) return true; // zábradlí schodů
    if (za > .55 && za < .7 && d > D0 - .4 && d < r[7] + .4) return true; // konec odpočívadla
    if (za > -.1 && za <= .55 && d >= D0) return false; if (u >= 0 && za <= 0 && d >= D0 && d < .08) return false }
  return d > -.15 && d < r[7] + .35 && r[8] - r[13] > 1 };
// bod na náplavce pro trasu cyklistky
export const naBrehu = N.naBrehu;
