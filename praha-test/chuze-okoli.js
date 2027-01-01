// Chůze mimo centrum: z tvarů v dlaždici spočítá, kudy se nedá projít (mřížka po metru) a kde vede mostovka.
// Mosty jsou v datech města zavřené desky (spodek a vršek) a poznají se podle barvy; stavby bez domu v datech se berou z modelů v okolni/.
import { Dily } from './budovy/dily.js';
import { STAVBY } from './okolni/seznam.js';
const MOSTY = /^(dvorecky|trojsky|o210|o315)/, jeMost = (C, i) => { const c = C[i * 4] << 8 | C[i * 4 + 1]; return c === 0xcfc8 || c === 0xbdb2 || c === 0xf1f2 };
// KROK: o kolik se dá vystoupit i sestoupit; nájezdy v datech nejsou, mostovka bývá na konci o kus výš než terén
export const KROK = 3.2;

export const tvaryChuze = (d, TL) => {
  const g = d.hr.geometry, V = g.attributes.position.data.array, I = g.index.array, C = g.attributes.barva.array, B = new Uint8Array(TL * TL), desky = new Map, pasy = new Map, h = TL / 2, pis = (M, q, y) => { const a = M.get(q); if (a) a.push(y); else M.set(q, [y]) };
  // trojúhelník shora -> buňky; f(buňka, výška)
  const ras = (x1, y1, z1, x2, y2, z2, x3, y3, z3, mez, f) => { const D = (x2 - x1) * (z3 - z1) - (x3 - x1) * (z2 - z1); if (Math.abs(D) < mez) return;
    const i0 = Math.max(0, Math.ceil(Math.min(x1, x2, x3) - .5)), i1 = Math.min(TL - 1, Math.floor(Math.max(x1, x2, x3) - .5)), j0 = Math.max(0, Math.ceil(Math.min(z1, z2, z3) - .5)), j1 = Math.min(TL - 1, Math.floor(Math.max(z1, z2, z3) - .5));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = i + .5 - x1, z = j + .5 - z1, u = (x * (z3 - z1) - (x3 - x1) * z) / D, v = ((x2 - x1) * z - x * (z2 - z1)) / D; if (u >= -1e-6 && v >= -1e-6 && u + v <= 1.000001) f(j * TL + i, y1 + u * (y2 - y1) + v * (y3 - y1)) } };
  const lezi = (x1, y1, z1, x2, y2, z2, x3, y3, z3) => { const a = x2 - x1, b = y2 - y1, c = z2 - z1, p = x3 - x1, q = y3 - y1, r = z3 - z1, ny = c * p - a * r; return Math.abs(ny) > .8 * Math.hypot(b * r - c * q, ny, a * q - b * p) }, VR = new Map, plna = (q, y) => { if (desky.has(q) || pasy.has(q)) VR.set(q, Math.max(y, VR.get(q) ?? -99)); B[q] = 1 };
  // nejdřív mosty, pak domy: u domu pod mostem je potřeba znát jeho výšku, po mostě se jde nad ním
  const mesto = most => { for (let t = 0; t < I.length; t += 3) { if (jeMost(C, I[t]) !== most) continue; const a = I[t] * 6, b = I[t + 1] * 6, c = I[t + 2] * 6, T = [V[a] / 50 + h, V[a + 1] / 100, V[a + 2] / 50 + h, V[b] / 50 + h, V[b + 1] / 100, V[b + 2] / 50 + h, V[c] / 50 + h, V[c + 1] / 100, V[c + 2] / 50 + h]; if (!most) ras(...T, .2, plna); else if (lezi(...T)) ras(...T, .02, (q, y) => y > -4 && pis(desky, q, y)) } };
  const modely = most => { for (const b of STAVBY) { if (MOSTY.test(b.id) !== most || Math.abs(b.x - d.x) > h + 700 || Math.abs(b.z - d.z) > h + 700) continue; const s = new Dily(false); try { b.stav(s) } catch { continue } const q = b.uhel * Math.PI / 180, c = Math.cos(q), e = Math.sin(q), P = s.p;
    for (let t = 0; t < P.length; t += 9) { const T = []; for (let k = t; k < t + 9; k += 3) T.push(b.x + P[k] * c - P[k + 2] * e - d.x + h, P[k + 1], b.z + P[k] * e + P[k + 2] * c - d.z + h); if (!most) ras(...T, .02, plna); else if (lezi(...T)) ras(...T, .02, (q, y) => pis(pasy, q, y)) } } };
  mesto(true); modely(true); mesto(false); modely(false);
  const M = new Map;
  // deska má spodek a vršek, chodí se po vršku; u modelů mostů je vršek nejvyšší plocha do čtyř metrů nad další
  for (const [q, y] of desky) { y.sort((a, b) => b - a); const u = y.filter((v, i) => !i || y[i - 1] - v > .15); M.set(q, u.filter((_, i) => !(i & 1))) }
  for (const [q, y] of pasy) { y.sort((a, b) => b - a); const u = []; let m = 1e9; for (const v of y) { if (m - v > 4) u.push(v); m = v } M.set(q, [...u, ...M.get(q) ?? []].sort((a, b) => b - a)) }
  return { B, M, VR }
};
