// Hledání, které snese překlep a zná jiná slova, skupiny teček na oddálené mapě a názvy ulic schované za domy.
const SLOVA = { wc: 'zachod toaleta toalety toilet toilets restroom', voda: 'pitko voda piti pitna water fountain', lekarna: 'lekarna leky apatyka pharmacy drugstore', vyhlidka: 'vyhlidka vyhled rozhled viewpoint view', restaurace: 'restaurace jidlo obed vecere food restaurant', kavarna: 'kavarna kava kafe zmrzlina cafe coffee', hospoda: 'hospoda pivo bar pivnice pub beer', kultura: 'muzeum galerie divadlo kultura museum gallery theatre', potraviny: 'potraviny supermarket pekarna vecerka grocery bakery', centrum: 'obchodak obchodni centrum nakupni dum trh mall market', darky: 'darky suvenyry kvetiny souvenirs gifts' };
// je slovo w (nebo jeho začátek) od q nejvýš na m překlepů? počítá i prohozená písmena
const blizko = (q, w, m) => { const n = q.length, d = Math.min(w.length, n + m); if (d < n - m) return false; let a = [], b = Array.from({ length: d + 1 }, (_, j) => j), c; for (let i = 1; i <= n; i++) { c = [i]; let nej = i; for (let j = 1; j <= d; j++) { c[j] = Math.min(b[j] + 1, c[j - 1] + 1, b[j - 1] + (q[i - 1] === w[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && q[i - 1] === w[j - 2] && q[i - 2] === w[j - 1]) c[j] = Math.min(c[j], a[j - 2] + 1); nej = Math.min(nej, c[j]) } if (nej > m) return false; a = b; b = c } return Math.min(...b.slice(Math.max(0, n - m))) <= m };
const trida = (s, T) => { let h = 0; const W = s.split(/[^a-z0-9]+/); for (const t of T) { const v = W.includes(t) ? 0 : s.startsWith(t) ? 1 : W.some(w => w.startsWith(t)) ? 2 : s.includes(t) ? 3 : 9; if (v === 9) return 9; h = Math.max(h, v) } return h };
// L = [{ s: text bez háčků, v: pořadí druhu, … }], vrátí seřazené nálezy; druh míst dává jako { kat }
export const serad = (L, q, KAT) => {
  const T = q.split(/\s+/).filter(Boolean), A = []; for (const o of L) { let h = trida(o.s, T); if (h === 9 && o.m?.ad) { o.a ??= o.m.ad.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); if (o.a.startsWith(q)) h = /\d/.test(q) ? 2 : 4 } if (h < 9) A.push([h, o]) }
  if (A.length < 3 && q.length > 3) { const V = new Set(A.map(a => a[1])); for (const o of L) { if (V.has(o)) continue; const W = o.s.split(/[^a-z0-9]+/); if (T.every(t => t.length < 4 ? W.some(w => w.startsWith(t)) : W.some(w => w.length > 2 && w[0] === t[0] && blizko(t, w, t.length > 7 ? 2 : 1)) || W.some(w => t.length > 4 && w.length > 3 && blizko(t, w, 1)))) A.push([5, o]) } }
  const K = q.length < 2 ? [] : Object.entries(SLOVA).filter(([k, s]) => KAT[k] && s.split(' ').some(w => w.startsWith(q) || q.length > 4 && blizko(q, w, 1))).map(([kat]) => ({ kat, s: kat, v: 0 }));
  return [...(q.length > 2 ? K.slice(0, 2) : []), ...A.sort((x, y) => x[0] - y[0] || x[1].v - y[1].v || x[1].s.length - y[1].s.length).map(a => a[1])]
};
// oddálená mapa: místa v jednom čtverci města se slijí do bubliny s počtem, klepnutím se k nim přiblíží
export const shluky = ({ S, el, mobil, KAT, prom, klik }) => {
  const E = []; for (let i = 0; i < (mobil ? 30 : 60); i++) { const e = el('button', 'st shl'); e.onclick = () => e.q && klik(e.q); S.append(e); E.push(e) }
  let pro = null, krok = 0, Q = [];
  return {
    je: (n, dl, zem) => !zem && n > (mobil ? 40 : 160) && dl > (mobil ? 430 : 900), schovej() { for (const e of E) e.style.visibility = 'hidden' },
    kresli(akt, vy, dl, dej, lab) {
      const k = 2 ** Math.round(Math.log2(dl / (mobil ? 7 : 9))); if (pro !== akt || k !== krok) { pro = akt; krok = k; const M = new Map; for (const m of akt) { const i = Math.floor(m.x / k) + ',' + Math.floor(m.z / k), q = M.get(i) ?? M.set(i, { n: 0, x: 0, y: 0, z: 0, k: {} }).get(i); q.n++; q.x += m.x; q.y += vy(m); q.z += m.z; q.k[m.k] = (q.k[m.k] || 0) + 1; q.m = m } Q = [...M.values()].map(q => ({ ...q, x: q.x / q.n, y: q.y / q.n, z: q.z / q.n, b: KAT[Object.entries(q.k).sort((a, b) => b[1] - a[1])[0][0]][0] })).sort((a, b) => b.n - a.n) }
      let i = 0; for (const q of Q) { if (i >= E.length) break; const s = prom(q.x, q.y, q.z); if (!s) continue; const e = E[i++], r = Math.round(Math.min(46, 26 + Math.sqrt(q.n) * 2.2)); if (e.q !== q) { e.q = q; e.textContent = q.n; e.style.setProperty('--k', q.b); e.style.setProperty('--r', r + 'px'); e.setAttribute('aria-label', lab(q.n)) } dej(e, [s[0], s[1] + r / 2], r, r) } for (; i < E.length; i++) { E[i].style.visibility = 'hidden' }
    }
  }
};
// na zemi: je mezi kamerou a názvem ulice dům? pomník nebo sloup (do 7 m) nevadí
export const vidJm = (je, c, u) => { if (u.cx !== undefined && Math.hypot(c.x - u.cx, c.z - u.cz) < 1.5) return u.vid; u.cx = c.x; u.cz = c.z; const d = Math.hypot(u.x - c.x, u.z - c.z), n = Math.ceil((d - 3) / 1.5); let z = 0; for (let i = 1; i < n; i++) { const t = i * 1.5 / d; if (je(c.x + (u.x - c.x) * t, c.z + (u.z - c.z) * t) && ++z > 5) return u.vid = false } return u.vid = true };
