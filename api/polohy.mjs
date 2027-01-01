// Živé polohy vozů PID pro mapu Prahy. Stáhne společný soubor GTFS Realtime (Golemio, bez klíče),
// nechá jen vozy v Praze (s ?l=22 jen jednu linku) a pošle je jako malý JSON. Odpověď drží síť Vercelu 10 s,
// takže se zdroje ptáme nejvýš párkrát za minutu bez ohledu na počet lidí na mapě.
const ZDROJ = 'https://api.golemio.cz/v2/vehiclepositions/gtfsrt/vehicle_positions.pb';
const OKNO = [49.93, 50.19, 14.21, 14.71];
let posl = null, kdy = 0;   // společný soubor drží instance 10 s, ať se kvůli každé lince nestahuje znovu

// jednoduché čtení protobufu: vrátí [číslo pole, hodnota]
function* pole(b, o = 0, konec = b.length) {
  const cislo = () => { let v = 0, n = 1; for (;;) { const c = b[o++]; if (c === undefined) throw Error('zkrácená data'); v += (c & 127) * n; if (c < 128) return v; n *= 128 } };
  while (o < konec) {
    const k = cislo(), f = Math.floor(k / 8), t = k & 7;
    if (t === 0) yield [f, cislo()];
    else if (t === 2) { const l = cislo(); if (o + l > konec) throw Error('zkrácená data'); yield [f, b.subarray(o, o + l)]; o += l }
    else if (t === 5) { yield [f, new DataView(b.buffer, b.byteOffset + o, 4).getFloat32(0, true)]; o += 4 }
    else if (t === 1) o += 8; else throw Error('neznámý typ ' + t)
  }
}
const txt = b => new TextDecoder().decode(b);

export function precti(b) {
  const v = []; let cas = 0;
  for (const [f, h] of pole(b)) {
    if (f === 1) { for (const [g, x] of pole(h)) if (g === 3) cas = x; continue }
    if (f !== 2) continue;
    for (const [g, vuz] of pole(h)) {
      if (g !== 4) continue; let id = '', den = '', la = 0, lo = 0, sm = null, ts = 0;
      for (const [p, x] of pole(vuz)) {
        if (p === 1) { for (const [q, y] of pole(x)) if (q === 1) id = txt(y); else if (q === 3) den = txt(y) }
        else if (p === 2) { for (const [q, y] of pole(x)) if (q === 1) la = y; else if (q === 2) lo = y; else if (q === 3) sm = Math.round(y) }
        else if (p === 5) ts = x
      }
      if (id && la > OKNO[0] && la < OKNO[1] && lo > OKNO[2] && lo < OKNO[3]) v.push([id.split('_').slice(0, 2).join('_'), +den, +la.toFixed(5), +lo.toFixed(5), sm, ts])
    }
  }
  return { cas, v }
}

async function nacti() {
  const r = await fetch(ZDROJ, { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw Error('zdroj ' + r.status);
  const d = precti(new Uint8Array(await r.arrayBuffer())); if (!d.cas) throw Error('prázdná data'); return d
}

export default async function handler(req, res) {
  try {
    if (!posl || Date.now() - kdy > 10000) { kdy = Date.now(); posl = nacti(); posl.catch(() => { posl = null }) }
    const d = { ...await posl }, l = new URL(req.url, 'http://x').searchParams.get('l'); if (l) d.v = d.v.filter(v => v[0].startsWith(l + '_'));
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=10, stale-while-revalidate=20'); res.status(200).json(d)
  } catch (e) { console.error(e); res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=10'); res.status(502).json({ chyba: 'Živé polohy teď nejsou k dispozici.' }) }
}
