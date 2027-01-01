// zvony v pěti věžích. Položka stojí na podlaze zvonového patra, díl zvon se houpe kolem osy x ve svém závěsu, srdce visí v něm.
const R = Math.PI / 180, BR = '#b07a38', BT = '#8a5c28', DR = '#6b4a2f', ZE = '#3d4146', TM = '#2b2019';
// zvon pod závěsem: r poloměr u okraje, h výška pláště; závěs je v počátku, hlavice (dřevěná) leží podél x
const zvon = (r, h, maly) => ({ stav(s) { const n = maly ? 8 : 14, t = -.14 * h;
  s.tram([-r * 1.15, 0, 0], [r * 1.15, 0, 0], r * .34, DR, 5, r * .42); for (const q of maly ? [0] : [-1, 1]) s.tram([q * r * .3, r * .24, 0], [q * r * .3, t - .1 * h, 0], r * .12, ZE, 3);
  s.rot(0, 0, n, [[0, t], [r * .4, t - .01 * h], [r * .53, t - .07 * h], [r * .57, t - .17 * h], [r * .6, t - .2 * h], [r * .62, t - .42 * h], [r * .7, t - .66 * h], [r * .84, t - .85 * h], [r, t - h], [r * .9, t - h, TM, 5], [r * .58, t - .5 * h], [0, t - .12 * h]], BR, 3);
  if (!maly) for (const [k, v] of [[.605, .18], [.625, .25], [.79, .76]]) s.rot(0, 0, n, [[r * k, t - v * h], [r * (k + .035), t - (v + .015) * h], [r * (k + .02), t - (v + .04) * h]], BT, 3) } });
const srdce = (r, h, maly) => ({ rodic: 'zvon', osa: [0, -.3 * h, 0], stav(s) { s.tram([0, 0, 0], [0, -.78 * h, 0], r * .09, ZE, 3); s.rot(0, 0, 6, [[0, -.74 * h], [r * .15, -.82 * h], [r * .11, -.9 * h], [0, -.95 * h]], ZE, 3) } });
// dřevěná stolice: dvě kozy a vodorovné trámy; v = výška závěsu, p = rozkročení
const stolice = (r, v, p, L) => ({ stav(s) { for (const q of [-1, 1]) { const x = q * r * 1.35; for (const e of [-1, 1]) s.tram([x, 0, e * p], [x, v, e * r * .12], r * .2, DR, 5); s.tram([x, v * .42, -p * .62], [x, v * .42, p * .62], r * .16, DR, 5); s.tram([x, v - r * .22, -L], [x, v - r * .22, L], r * .22, DR, 5); s.tram([x - q * r * .22, v, 0], [x + q * r * .14, v, 0], r * .2, ZE, 3) } } });
const houpej = (s, a, faze = 0, dil = 'zvon', sr = 'srdce') => [{ dil, osa: 'x', od: -a, do: a, s, faze }, ...(sr ? [{ dil: sr, osa: 'x', od: a * .75, do: -a * .75, s, faze: faze - .07 }] : [])];
// místo ve světě z místních souřadnic stavby [x, z, úhel] a polohy věže v ní
const misto = ([x, z, u], a, b) => ({ x: +(x + a * Math.cos(u * R) - b * Math.sin(u * R)).toFixed(2), z: +(z + a * Math.sin(u * R) + b * Math.cos(u * R)).toFixed(2), uhel: u });
const VIT = [-1174, -930.5, -20.5], TYN = [410, -580, -18.5], MIK = [-984.1, -609.4, .625], LOR = [-1826, -750, -8.6], JIN = [934, -291.5, 42.625];
const velky = (r, h, v, p, L) => ({ stolice: stolice(r, v, p, L), zvon: { osa: [0, v, 0], ...zvon(r, h) }, srdce: srdce(r, h) });
// malé zvonky zvonkohry: [x, výška závěsu, z, poloměr]
const hra = (Z, jm) => Object.fromEntries(Z.map(([x, y, z, r], i) => [jm(i), { osa: [x, y, z], ...zvon(r, r * 1.7, true) }]));
const LZ = [0, 1, 2, 3, 4].map(i => { const a = (i * 72 + 36) * R; return [Math.cos(a) * 1.45, 3.15, Math.sin(a) * 1.45, .62 - i * .045] }), lj = i => i ? 'zvon_' + (i + 1) : 'zvon';
const JZ = [[-3.4, 6.7, -1.5, .6], [3.4, 6.7, 1.5, .57], [-3.4, 6.7, 1.5, .54], [3.4, 6.7, -1.5, .5]], jj = i => 'zvonek_' + (i + 1);
const T2 = [20, 0]; // jižní věž Týna je 20 m od severní podél osy z
export const ZVONY = [
  { id: 'zvon-vit', skupina: 'zvony', pevne: true, ...misto(VIT, -13, 20), y: 115.2, cs: 'Zvon Zikmund', en: 'Sigismund bell', dily: velky(2.05, 3.4, 6.2, 2.9, 5.4), pohyb: houpej(3.4, 24) },
  { id: 'zvon-tyn', skupina: 'zvony', pevne: true, ...misto(TYN, -23, -11.2), y: 49, cs: 'Zvony Týnského chrámu', en: 'Bells of the Týn Church',
    dily: { ...velky(1.45, 2.3, 5.1, 2, 3.7), stolice_2: posun(stolice(1.45, 5.1, 2, 3.9), T2[0]), zvon_2: { osa: [0, 5.1, T2[0]], ...zvon(1.45, 2.3) }, srdce_2: { ...srdce(1.45, 2.3), rodic: 'zvon_2' } },
    pohyb: [...houpej(2.6, 26), ...houpej(2.8, 26, .3, 'zvon_2', 'srdce_2')] },
  { id: 'zvon-mikulas', skupina: 'zvony', pevne: true, ...misto(MIK, 29.2, 15.1), y: 52, cs: 'Zvon svatého Mikuláše', en: 'Bell of Saint Nicholas', dily: velky(1.4, 2.2, 5.4, 1.8, 3.2), pohyb: houpej(2.5, 26) },
  { id: 'zvon-loreta', skupina: 'zvony', pevne: true, ...misto(LOR, 7.2, 0), y: 106.8, cs: 'Loretánská zvonkohra', en: 'Loreto carillon',
    dily: { ram: { stav(s) { s.tram([0, 0, 0], [0, 4.6, 0], .22, DR, 5); for (const [x, y, z] of LZ) { s.tram([0, y + .2, 0], [x * 1.35, y + .2, z * 1.35], .16, DR, 5); s.tram([x, y + .2, z], [x, y - .1, z], .07, ZE, 3) } } }, ...hra(LZ, lj) },
    pohyb: LZ.flatMap((_, i) => houpej(1.5 + i * .13, 15, i * .23, lj(i), null)) },
  { id: 'zvon-jindrisska', skupina: 'zvony', pevne: true, ...misto(JIN, 0, 0), y: 36, cs: 'Zvony Jindřišské věže', en: 'Bells of the Jindřišská Tower',
    dily: { ...velky(1.8, 2.5, 4.7, 2.2, 4.3), ram: { stav(s) { for (const q of [-1, 1]) { s.tram([q * 3.4, 6.9, -4.4], [q * 3.4, 6.9, 4.4], .22, DR, 5) } } }, ...hra(JZ, jj) },
    pohyb: [...houpej(2.7, 24), ...JZ.flatMap((_, i) => houpej(1.5 + i * .12, 15, i * .27, jj(i), null))] },
];
function posun(d, z) { return { stav(s) { const i = s.p.length; d.stav(s); for (let k = i + 2; k < s.p.length; k += 3) s.p[k] += z } } }
