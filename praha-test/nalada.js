// Nálada mapy: světlo podle skutečného slunce nad Prahou a barvy podle měsíce. Stejný princip jako na Nad Šumavou.
import { praha } from './hodiny.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, f) => a + (b - a) * f, R = Math.PI / 180;
export const OBDOBI = ['jaro', 'leto', 'podzim', 'zima'], SVETLA = ['ted', 'rano', 'den', 'zlata', 'noc'];
const OBD = ['zima', 'zima', 'jaro', 'jaro', 'jaro', 'leto', 'leto', 'leto', 'podzim', 'podzim', 'podzim', 'zima'], TYP = { jaro: 3, leto: 6, podzim: 9, zima: 0 };
export const mesicTed = (T = Date.now()) => new Date(praha(new Date(T))).getUTCMonth(), obdobiTed = T => OBD[mesicTed(T)];
// ručně zvolené období má barvy svého typického měsíce, to právě probíhající barvy dnešního
export const mesicPro = (o, T) => OBD[mesicTed(T)] === o ? mesicTed(T) : TYP[o];

// koruny stromů a tráva po měsících; v dubnu kvetou ovocné stromy, v květnu kaštany
const LETO = ['#5fa04c', '#6fb055', '#4f9147', '#82b95c'], SNIH = ['#ffffff', '#eef4f8', '#dde8ee', '#f4f8fb'], KVET = { b: '#fdf3f2', r: '#f3b7cb', s: '#f8d5df' };
// zima bez sněhu: holé hnědavé koruny, zblízka jen větve (praha.js); bílé měsíce platí, jen když sníh leží
const HOLE = ['#8f7f6e', '#a08e7a', '#7f7264', '#97866f', '#8a8068', '#a8957c'];
export const koruny = (m, snih) => snih ? SNIH : OBD[m] === 'zima' ? HOLE : STROMY[m], holo = (m, snih) => OBD[m] === 'zima' && !snih;
export const STROMY = [SNIH, SNIH, ['#98a566', '#a89f70', '#8b9a5b', '#b3b477', '#a3a86a'], ['#8cc45c', '#a3cf6b', KVET.r, '#7fb856', '#98ca64', KVET.b, '#b4d67a', '#86bf59', KVET.s], ['#6fb650', '#82c25a', '#61a84a', '#94cc66', '#76ba54', '#8ac75f', KVET.b], LETO, LETO, ['#649c4a', '#78ac52', '#568e46', '#8fb55a'],
  ['#7ba34a', '#93b04f', '#6a9848', '#c3b24a', '#86a84c'], ['#dd9a35', '#c9622f', '#e5b93f', '#a6a043', '#d27d31', '#b94e2c', '#ecc650'], ['#a9713c', '#8d6a44', '#b9853f', '#9a5b38', '#a38a54'], SNIH];
const TRAVA = ['#a9a67c', '#aaa87a', '#a9b96e', '#97c964', '#8dc962', '#8fc264', '#8fc264', '#a0bf64', '#9dbb62', '#a9b162', '#a6a46c', '#a8a67a'];
const ZEM = { dlazba: '#e2d6be', silnice: '#c5bba9', ulicka: '#b5ada0', hlavni: '#a0988d', cara: '#f6edd8', voda: '#4fb3d9' }, ZEM_Z = { dlazba: '#dad2c2', silnice: '#bdb6aa', ulicka: '#aea79d', hlavni: '#9b948a', cara: '#f3ead6', voda: '#6199b8' }, ZEM_S = { dlazba: '#d6dce1', silnice: '#b4bcc4', ulicka: '#bcc4cb', hlavni: '#9da3a8', cara: '#f6f3ea', voda: '#6fa9c9', trava: '#f4f8fb' };
// snih 0 až 1: kolik země je pod sněhem; o tom, jestli leží, rozhodují data ČHMÚ nebo ruční volba, ne měsíc
export const barvy = (m, snih = 0) => { const z = { trava: TRAVA[m], ...(OBD[m] === 'zima' ? ZEM_Z : ZEM) }; for (const k in z) z[k] = mich(z[k], ZEM_S[k], snih); return z };

// azimut od severu po směru hodin (rad) a výška nad obzorem (stupně), přesnost asi 0,3°
export function slunce(T) {
  const d = T / 864e5 - 10957.5, g = (357.529 + .98560028 * d) * R, q = 280.459 + .98564736 * d, l = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * R, e = 23.439 * R;
  const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), de = Math.asin(Math.sin(e) * Math.sin(l)), h = ((280.46062 + 360.98564737 * d + 14.417) % 360) * R - ra, f = 50.0825 * R;
  return { v: Math.asin(Math.sin(f) * Math.sin(de) + Math.cos(f) * Math.cos(de) * Math.cos(h)) / R, a: Math.atan2(-Math.sin(h), Math.tan(de) * Math.cos(f) - Math.sin(f) * Math.cos(h)) };
}

// ob, oz = světlo z oblohy a od země, oi jeho síla; sl, si = slunce nebo měsíc; n1, n2 = obloha nahoře a dole; ml = opar; noc = jak moc svítí okna
const NEBE = { jaro: ['#a9d9ef', '#f1f6e9'], leto: ['#a5d3ea', '#eef7f4'], podzim: ['#b5cfdf', '#fbefdc'], zima: ['#b3cfea', '#eaf2fa'] };
const N = {
  den: o => ({ ob: '#ffffff', oz: '#c8b89a', oi: 1.9, sl: o === 'podzim' ? '#ffe6c2' : '#fff1d6', si: o === 'zima' ? 2.2 : 2.6, noc: 0, ml: o === 'zima' ? '#dfe9f4' : o === 'podzim' ? '#eee9df' : '#d9ecf2', n1: NEBE[o][0], n2: NEBE[o][1] }),
  rano: o => ({ ...N.den(o), ob: '#e9edfa', oi: 1.75, sl: '#ffd6b4', si: o === 'zima' ? 2.3 : 2.8, noc: .08, ml: '#f3e6e0', n1: '#a9c4e2', n2: '#fbdcc6' }),
  zlata: o => ({ ...N.den(o), ob: '#dcd6ea', oz: '#b0978a', oi: 1.75, sl: '#ffb56b', si: o === 'zima' ? 3 : 3.5, noc: .2, ml: '#f3d3ae', n1: '#e9a873', n2: '#fbe3b6' }),
  nizko: o => ({ ...N.den(o), ob: '#f2f0f7', oz: '#c8ae98', oi: 1.9, sl: '#ffdba8', si: o === 'zima' ? 2.7 : 3.2, noc: .04, ml: '#f3e6d2', n1: '#b4cfe2', n2: '#fde6c4' }),
  soumrak: () => ({ ob: '#a9b0ea', oz: '#8a7c90', oi: 1.6, sl: '#ff9f78', si: 0, noc: .8, ml: '#a68fb8', n1: '#3f4f90', n2: '#c98499' }),
  noc: () => ({ ob: '#7f9be0', oz: '#c8b89a', oi: 1.1, sl: '#9db4ff', si: .8, noc: 1, ml: '#27477c', n1: '#0c1c42', n2: '#2c4f86' }),
};
const ch = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16), mich = (a, b, f) => typeof a === 'number' ? lerp(a, b, f) : '#' + [0, 1, 2].map(i => Math.round(lerp(ch(a, i), ch(b, i), f)).toString(16).padStart(2, '0')).join('');
const MESIC = [-900, 1100, 700], RUCNE = { rano: { v: 17, a: 112 * R }, zlata: { v: 13, a: 244 * R } };
// kolik oken je zhasnutých (0 až 1) podle pražské hodiny: večer svítí přes půlku, po půlnoci jen pár ponocných
const ZHAS = [[0, .8], [1, .88], [4, .9], [6, .6], [7, .5], [9, .45], [22, .45], [24, .8]];
const zhasnuto = T => { const h = praha(new Date(T)) % 864e5 / 36e5; let i = 0; while (i < ZHAS.length - 2 && h >= ZHAS[i + 1][0]) i++; const [a, b] = [ZHAS[i], ZHAS[i + 1]]; return lerp(a[1], b[1], clamp((h - a[0]) / (b[0] - a[0]), 0, 1)) };

// vrátí barvy a směr světla; smer(prevyseni, zeme) dává vektor ke slunci
export function nalada(svetlo, obdobi, T = Date.now()) {
  let o, s = RUCNE[svetlo] ?? null;
  if (svetlo === 'ted') {
    s = slunce(T); const dop = Math.sin(s.a) > 0, K = [[-7, 'noc'], [-2.5, 'soumrak'], [2.5, dop ? 'rano' : 'zlata'], [7.5, 'nizko'], [13, 'den']]; let i = 0; while (i < 3 && s.v > K[i + 1][0]) i++;
    const f = clamp((s.v - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1), A = N[K[i][1]](obdobi), B = N[K[i + 1][1]](obdobi); o = {}; for (const k in A) o[k] = mich(A[k], B[k], f);
    o.faze = s.v < -1.2 ? 'noc' : s.v < 7 ? dop ? 'rano' : 'zlata' : 'den'; o.zhas = zhasnuto(T); if (s.v <= -2.5) s = null;
  } else o = { ...N[svetlo](obdobi), faze: svetlo, zhas: .45 };
  // Mapa shora je převýšená, tak se stejně zvedne i slunce a stíny padají tam, kam doopravdy. Úplně nízké slunce by celé město utopilo ve stínu, proto má spodní mez.
  o.smer = (vy, zeme) => { if (!s) return MESIC; const e = Math.max((zeme ? 7 : 15) * R, Math.atan(vy * Math.tan(Math.max(0, s.v) * R))); return [Math.sin(s.a) * Math.cos(e), Math.sin(e), -Math.cos(s.a) * Math.cos(e)] };
  return o;
}
