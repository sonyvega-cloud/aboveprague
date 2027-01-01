// společné druhy staveb: krátký předpis [klíč, druh, stěna, střecha, ozdoba, {odchylky}] -> stavba nad skutečným půdorysem
import OB from './obrysy.js';
import VZ from './veze.js';
import { Z, DV } from '../budovy/spolecne.js';
import { stavba, steny, zaves, rov } from './dilna.js';
const { PI, cos, sin, abs, max, min, hypot } = Math;
const kriz = (s, x, y, z, m = 1) => { s.tram([x, y - .4, z], [x, y + 2.6 * m, z], .2 * m, Z, 3); s.tram([x - .7 * m, y + 1.7 * m, z], [x + .7 * m, y + 1.7 * m, z], .2 * m, Z, 3) };
// dveře uprostřed nejdelší stěny (u kostela té nejbližší věži)
const dvere = (s, P, T, o, v) => { let b = null, m = -1e9; steny(P.slice(0, 1), (x, z, nx, nz, l, y1, g) => { if (l < 2.6 || y1 - g < 3) return; const q = v ? -hypot(x - v[0], z - v[1]) - (abs(nx) + abs(nz) > 1.3 ? 3 : 0) : l; if (q > m) m = q, b = [x, z, nx, nz, g, l] }); if (!b) return; const [x, z, nx, nz, g, l] = b, w = o.dw || (v ? 1.9 : 1.6); s.okno(x, g - .2, z, nx, nz, min(w, l * .6), o.dh || (v ? 3.3 : 2.7), { t: v ? 'obl' : 'rov', kam: T, ram: .35, sklo: o.dc || '#5a4030', fl: 0, od: .2 }) };
const F = { // rozvržení oken podle druhu
  zamek: { pat: 4.6, w: 1.45, roz: 4, nad: 1, h: [.5, .52, .5] }, dum: { pat: 3.5, w: 1.15, roz: 3.3, nad: 0, ram: .22, h: [.45, .46, .46, .46] }, func: { pat: 3.5, w: 2.3, roz: 3.4, nad: 0, pas: 0, ram: .1, h: [.5, .5, .5, .5] },
  skola: { pat: 4, w: 2, roz: 3.2, nad: 0, ram: .16, h: [.55, .55, .55, .55, .55] }, cihla: { pat: 4.6, w: 1.9, roz: 3.9, nad: 0, obl: [0], ram: .3, h: [.5, .5, .5, .5, .5] }, panel: { pat: 2.95, w: 1.8, roz: 3.3, nad: 0, pas: 0, ram: .1, h: Array(30).fill(.5), rim: 0 }, cinzak: { pat: 3.9, w: 1.3, roz: 3.1, nad: 1, ram: .25, h: Array(8).fill(.52) } };
export const typ = ([k, d, K, S, T = '#f6f1e6', o = {}]) => { const V = o.veze || VZ[k] || [], st = V.length ? min(...V.map(v => v[3] - 1.5)) : 1e9, R = { K, S, T, dvory: o.dvory };
  const sokl = o.sokl ?? (d === 'func' || d === 'panel' ? 0 : '#a89e8a'), f = { ...F[d], sokl, ...o.f };
  if (d === 'kostel') R.l = { roz: 4.6, w: 1.3, ram: .28, pr: 0, sokl, strop: V.length ? st : undefined, ...(o.op && { op: K }), ...o.l }; else if (F[d]) R.f = V.length && !o.cela ? { ...f, strop: st } : f;
  if (o.V) R.v = V.slice(0, o.n || 1).map(v => [v[0], v[1], v[2], v[3] - 9, v[3], o.V, o.vh || max(v[4] - v[3] - 1, 4), { a: 0, C: o.C, K: o.VK, n: o.vn, hod: o.hod && [v[3] - 2, 1], ok: [{ y: v[3] - (o.hod ? 7 : 4.6), w: min(1.5, v[2] * .6), h: 3 }], rim: [v[3] - 8], ...o.vo }]);
  for (const q of ['v', 'st', 'sank', 'vik', 'por', 'zdi']) if (o[q]) R[q] = [...(R[q] || []), ...o[q]];
  R.vzdy = (s, P, K, T) => { if (d === 'kostel' && !o.V && V[0] && o.kriz !== 0) kriz(s, V[0][0], V[0][4], V[0][1]); for (const [x, z, y0, y1, r = 1.5, c = '#a65a44'] of o.komin || []) s.rot(x, z, s.det ? 10 : 6, [[r, y0], [r * .68, y1], [r * .8, y1], [r * .8, y1 + .8]], c, 0); o.vzdy?.(s, P, K, T) };
  R.d = (s, P, K, T) => {
    if (d === 'sklo' || d === 'hala') zaves(s, P, { ...(d === 'hala' ? { pat: 6, roz: 5, pas: 1.3 } : { pat: 3.9, roz: 5, pas: .9 }), sklo: '#5f7f92', sk2: '#8fb0c0', ram: K, ...o.g });
    if (!o.V && d === 'kostel') for (const [x, z, r, y] of V.slice(0, 2)) for (let i = 0; i < 4; i++) { const a = i * PI / 2, nx = Math.round(cos(a)), nz = Math.round(sin(a)); s.okno(x + nx * r, y - 4, z + nz * r, nx, nz, min(1.3, r * .7), 2.5, { t: 'obl', kam: T, ram: .25, sklo: DV, fl: 0 }); if (o.hod) s.hodiny(x + nx * r, y - 6, z + nz * r, nx, nz, .9, .1) }
    if (d === 'pas') steny(P, (x, z, nx, nz, l, y1, g) => { if (l < 2 || !o.jen(x, z)) return; for (let y = y1 - 1.4; y > g + 3; y -= 3.9) s.naStene(x, z, nx, nz, [[-l / 2, y], [l / 2, y], [l / 2, y + 1.5], [-l / 2, y + 1.5]], .6, K, 0) }); if (o.dvere !== 0 && !['sklo', 'hala', 'nic', 'pas'].includes(d)) dvere(s, P, T, o, d === 'kostel' && V[0]); o.d?.(s, P, K, T) };
  return { ...stavba(k, k, R), cely: o.cely ? 1 : 0, dum: d === 'pas' ? undefined : k, hole: o.hole ?? (d === 'kostel' || d === 'nic' || d === 'hala' ? 1 : R.f || d === 'sklo' ? 2 : 0), pryc: o.V ? V.slice(0, o.n || 1).map(v => [v[0] - v[2] - 1.2, v[0] + v[2] + 1.2, v[1] - v[2] - 1.2, v[1] + v[2] + 1.2, v[3] + .8]) : o.pryc } };
export { kriz };
