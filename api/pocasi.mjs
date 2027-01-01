// Skutečné počasí nad centrem Prahy z otevřených dat ČHMÚ (opendata.chmi.cz, CC BY 4.0, upraveno) jako jeden malý JSON.
// Radar po 5 minutách a jeho výhled na hodinu, stanice po 10 minutách, oblačnost a dohlednost po hodině, výška sněhu jednou denně.
// Odpověď drží síť Vercelu 4 minuty, zdroje se tedy ptáme pořád stejně málo bez ohledu na počet lidí na mapě. Nic se nemusí plánovat ani ukládat.
import { inflateSync } from 'node:zlib';
const Z = 'https://opendata.chmi.cz/meteorology', KLEM = '0-203-0-11514', KARLOV = '0-20000-0-11519', LIBUS = '0-20000-0-11520', KBELY = '0-20000-0-11567', RUZYNE = '0-20000-0-11518';
const MISTO = [14.417, 50.0825], OKNO = 16; // střed mapy a strana výřezu radaru v bodech asi po 1 km
const ok = async (u, jak = 'json') => { const r = await fetch(u, { signal: AbortSignal.timeout(9000) }); if (!r.ok) throw Error(r.status + ' ' + u); return r[jak]() };
const zkus = p => p.catch(e => { console.warn('počasí:', e.message); return null });
const dve = n => String(n).padStart(2, '0'), denU = T => { const d = new Date(T); return `${d.getUTCFullYear()}${dve(d.getUTCMonth() + 1)}${dve(d.getUTCDate())}` };
const prum = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null, kolem = (x, n = 1) => x == null ? null : +x.toFixed(n);

// ---------- radar ----------
// obrázky ČHMÚ: 680 × 460 bodů, Mercator, 8 bitů s paletou; barva 195 je 4 až 8 dBZ a každá další o 4 dBZ víc, 181 je 60 a víc
export function png(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.length); let o = 8, w, h; const dat = [];
  while (o < b.length) { const l = v.getUint32(o), t = String.fromCharCode(...b.subarray(o + 4, o + 8)); if (t === 'IHDR') { w = v.getUint32(o + 8); h = v.getUint32(o + 12); if (b[o + 16] !== 8 || b[o + 17] !== 3 || b[o + 20]) throw Error('jiný druh PNG') } else if (t === 'IDAT') dat.push(b.subarray(o + 8, o + 8 + l)); o += 12 + l }
  const s = inflateSync(Buffer.concat(dat)), a = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) { const f = s[y * (w + 1)]; for (let x = 0; x < w; x++) { const q = y * w + x, L = x ? a[q - 1] : 0, N = y ? a[q - w] : 0, LN = x && y ? a[q - w - 1] : 0; let p = 0; if (f === 1) p = L; else if (f === 2) p = N; else if (f === 3) p = L + N >> 1; else if (f === 4) { const k = L + N - LN, A = Math.abs(k - L), B = Math.abs(k - N), C = Math.abs(k - LN); p = A <= B && A <= C ? L : B <= C ? N : LN } a[q] = s[y * (w + 1) + 1 + x] + p } }
  return { w, h, a };
}
const mx = lo => lo * Math.PI / 180 * 6378137, my = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)) * 6378137;
const R0 = [mx(11.266869), my(51.458369)], KR = 1555.7;
export function vyrez({ w, a }, [lo, la] = MISTO) {
  const cx = (mx(lo) - R0[0]) / KR, cy = 82 + (R0[1] - my(la)) / KR, x0 = Math.round(cx - OKNO / 2), y0 = Math.round(cy - OKNO / 2), d = [];
  for (let y = 0; y < OKNO; y++) for (let x = 0; x < OKNO; x++) { const c = a[(y0 + y) * w + x0 + x]; d.push(c >= 181 && c <= 195 ? 6 + (195 - c) * 4 : 0) }
  return { d, stred: [+(cx - x0 - .5).toFixed(3), +(cy - y0 - .5).toFixed(3)] }; // kde ve výřezu leží střed mapy, měřeno od středu prvního bodu
}
export const tar = b => { const o = []; for (let p = 0; p + 512 <= b.length && b[p];) { const t = (x, l) => new TextDecoder().decode(b.subarray(p + x, p + x + l)).split('\0')[0], n = t(0, 100), l = parseInt(t(124, 12), 8) || 0; if (l) o.push([n, b.subarray(p + 512, p + 512 + l)]); p += 512 + Math.ceil(l / 512) * 512 } return o };
async function radar(T) {
  const P = Z + '/weather/radar/composite/', bin = async u => new Uint8Array(await ok(u, 'arrayBuffer'));
  for (let k = 0; k < 5; k++) {
    const c = new Date(Math.floor(T / 3e5) * 3e5 - k * 3e5), s = `${denU(c)}.${dve(c.getUTCHours())}${dve(c.getUTCMinutes())}`;
    try {
      const a = vyrez(png(await bin(`${P}pseudocappi2km/png/pacz2gmaps3.z_cappi020.${s}.0.png`))), kroky = [[0, a.d]];
      // výhled vychází o chvilku později než samotný snímek
      const f = await zkus(bin(`${P}fct_pseudocappi2km/png/pacz2gmaps3.fct_z_cappi020.${s}.ft60s10.tar`));
      if (!f && !k) continue;
      if (f) for (const [n, b] of tar(f)) { const m = +n.match(/\.(\d+)\.png$/)?.[1]; if (m) kroky.push([m, vyrez(png(b)).d]) }
      return { cas: +c, n: OKNO, km: +(KR * Math.cos(MISTO[1] * Math.PI / 180) / 1000).toFixed(4), stred: a.stred, kroky: kroky.sort((x, y) => x[0] - y[0]) };
    } catch (e) { if (k === 4) throw e }
  }
}

// ---------- stanice ----------
const radky = j => j.data.data.values;
async function stanice(i, typ, T, dni = 1) { // řady [čas, hodnota] podle veličiny; po půlnoci UTC ještě nemusí být dnešní soubor
  const o = {}, l = await Promise.all(Array.from({ length: dni + 1 }, (_, k) => k).map(k => ok(`${Z}/climate/now/data/${typ}-${i}-${denU(T - k * 864e5)}.json`).catch(() => null)));
  if (l.every(x => !x)) throw Error('stanice ' + i);
  for (const j of l.reverse()) if (j) for (const r of radky(j)) if (r[3] !== '') (o[r[1]] ??= []).push([Date.parse(r[2]), r[3]]);
  return o;
}
const posl = (o, k, T, h = 2) => { const a = o?.[k]?.at(-1); return a && T - a[0] < h * 36e5 ? a[1] : null };
// teplota mokrého teploměru (Stull 2011): podle ní se pozná, jestli padá déšť, nebo sníh
export const mokra = (t, h) => t * Math.atan(.151977 * Math.sqrt(h + 8.313659)) + Math.atan(t + h) - Math.atan(h - 1.676331) + .00391838 * h ** 1.5 * Math.atan(.023101 * h) - 4.686035;
const jeBourka = w => w != null && (w === 17 || w === 29 || w >= 91 && w <= 99 || w >= 190 && w <= 196), jeMlha = w => w != null && (w >= 42 && w <= 49 || w >= 130 && w <= 135);

// výška sněhu: poslední ranní měření ze tří pražských stanic, pak po hodinách přičíst nový sníh a ubrat tání podle teploty v centru
export function snehTed(mer, K, T) {
  if (!mer) return null; let cm = mer.cm; const sr = new Map(K.SRA10M), vl = new Map(K.H);
  for (const [c, t] of K.T ?? []) if (c > mer.cas && c <= T) { const mm = sr.get(c) ?? 0; if (mm > 0 && mokra(t, vl.get(c) ?? 90) < .8) cm += mm * .8; else if (t > .5) cm = Math.max(0, cm - .08 * (t - .5) / 6 - mm * .1) }
  return Math.round(cm * 10) / 10;
}
async function sneh(T) {
  const d = new Date(T), m = [0, 1].map(k => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - k, 1))), v = [];
  await Promise.all([LIBUS, KBELY, RUZYNE].map(async i => { for (const q of m) { const mm = dve(q.getUTCMonth() + 1), f = `dly-${i}-${q.getUTCFullYear()}${mm}.json`, j = await ok(`${Z}/climate/recent/data/daily/${f}`).catch(() => ok(`${Z}/climate/recent/data/daily/${mm}/${f}`)).catch(() => null), r = j && radky(j).filter(r => r[1] === 'SCE' && r[4] !== '').at(-1); if (r) { v.push([Date.parse(r[3]), +r[4]]); break } } }));
  if (!v.length) return null; const cas = Math.max(...v.map(x => x[0])), a = v.filter(x => x[0] === cas).map(x => x[1]).sort((x, y) => x - y);
  return T - cas > 6 * 864e5 ? null : { cas, cm: a[a.length >> 1] };
}

// ---------- slovní předpověď pro Prahu ----------
async function predpoved(T) {
  const l = (await ok(Z + '/weather/forecast/now/', 'text')).match(/web_pCK[n0-2]tx_RPPH_\w+\.json/g) ?? [], J = await Promise.all([...new Set(l)].map(f => ok(`${Z}/weather/forecast/now/${f}`).catch(() => null))), V = {};
  for (const j of J) { const p = (j?.data?.features ?? j?.data)?.[0]?.properties, h = p?.['headline-main']; if (!h || Date.parse(h.endTime) < T + 36e5) continue; const k = h.headline, b = {}; for (const x of p.data) b[x.name] = (x.displayText ?? '').replace(/\u00a0/g, ' ').trim(); if (!b.textWeather || V[k] && V[k].vyd > j.datumVytvoreni) continue;
    V[k] = { vyd: j.datumVytvoreni, od: h.startTime, do: h.endTime, n: k.replace(/^Předpověď na /, ''), text: b.textWeather, teplota: [b.textMinimumTemperature, b.textMaximumTemperature].filter(Boolean).join(' '), vitr: b.textWind || '', snih: b.textSnow || b.textNewSnow || '' } }
  return Object.values(V).sort((a, b) => a.od < b.od ? -1 : 1).slice(0, 3);
}

export async function pocasi(T = Date.now()) {
  const [ra, K, A, H1, H2, H3, mer, pr] = await Promise.all([zkus(radar(T)), zkus(stanice(KLEM, '10m', T, 2)), zkus(stanice(KARLOV, '10m', T)), ...[LIBUS, KBELY, RUZYNE].map(i => zkus(stanice(i, '1h', T))), zkus(sneh(T)), zkus(predpoved(T))]);
  const S = [H1, H2, H3], st = [K, A].find(o => posl(o, 'T', T) != null), t = posl(st, 'T', T), h = posl(st, 'H', T); if (!st && !ra) throw Error('chybí radar i stanice');
  const vsude = (k, f = x => x) => S.map(o => f(posl(o, k, T, 2.5))).filter(x => x != null);
  let ob = prum(vsude('N', x => x == null ? null : Math.min(8, x) / 8)); const sl = [K, A].map(o => { const a = o?.SSV10M?.slice(-3).filter(x => T - x[0] < 72e5).map(x => x[1]); return a?.length ? prum(a) / 600 : null }).filter(x => x != null), slunce = sl.length ? Math.max(...sl) : null;
  if (ob != null && slunce != null && slunce > .15) ob = Math.min(ob, 1 - slunce * .75);
  const fv = [K, A].map(o => posl(o, 'F', T)).filter(x => x != null), ww = S.map(o => posl(o, 'ww', T, 1.6)), vid = vsude('VV').sort((a, b) => a - b), sr = o => posl(o, 'SRA10M', T, 1.3);
  return {
    cas: T, mereno: st?.T.at(-1)[0] ?? null, stanice: st === K ? 'Klementinum' : st ? 'Karlov' : null, t, vlh: h, tw: t == null ? null : kolem(mokra(t, h ?? 80)), vitr: kolem(prum(fv)), naraz: kolem(Math.max(-1, ...[K, A].map(o => posl(o, 'Fmax', T) ?? -1))), smer: posl(st, 'D', T),
    oblac: kolem(ob, 2), slunce: kolem(slunce, 2), vid: vid.length ? vid[vid.length >> 1] : null, mlha: ww.filter(jeMlha).length > 1, bourka: ww.some(jeBourka), srazky: [K, A].map(sr).reduce((a, b) => b == null ? a : Math.max(a ?? 0, b), null),
    snih: snehTed(mer, st ?? {}, T), snihDen: mer?.cas ?? null, radar: ra, predp: pr ?? []
  };
}
export default async function handler(req, res) {
  try { const d = await pocasi(); res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=240, stale-while-revalidate=600'); res.status(200).json(d) }
  catch (e) { console.error(e); res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=20'); res.status(502).json({ chyba: 'Počasí teď není k dispozici.' }) }
}
