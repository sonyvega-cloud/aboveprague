// Názvy čtvrtí, ulic a známých míst mimo centrum a hledání v celé Praze až na číslo domu.
// Data: adresy RÚIAN © ČÚZK (CC BY 4.0), ulice © OpenStreetMap (ODbL), místa Wikidata (CC0).
const DRUH = { letiste: ['letiště', 'airport'], zoo: ['zoo', 'zoo'], metro: ['stanice metra', 'metro station'], obchod: ['obchodní dům', 'shopping'], hrad: ['hrad nebo zámek', 'castle or chateau'], kostel: ['kostel nebo klášter', 'church or monastery'], sport: ['sport', 'sports'], kultura: ['kultura', 'culture'], priroda: ['příroda', 'nature'], nemocnice: ['nemocnice', 'hospital'], nadrazi: ['nádraží', 'railway station'], most: ['most', 'bridge'], stavba: ['stavba', 'landmark'] };
const bez = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/₂/g, '2');
// vzdálenost v překlepech, nejvýš m; prohozená dvojice je jeden překlep
const pre = (a, b, m) => { if (Math.abs(a.length - b.length) > m) return false; let p = [], q = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(q[j] + 1, c[j - 1] + 1, q[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p[j - 2] + 1) } p = q; q = c } return q[b.length] <= m };
export const jmena = async ({ cesta, S, el, L, radek, prom, vyska, vMape, uvnitr, mobil, zemR, skryto, vidU, jdi }) => {
  const nacti = async f => { const o = await fetch(cesta + f); if (!o.ok) throw Error(o.status); return JSON.parse(await new Response(o.body.pipeThrough(new DecompressionStream('gzip'))).text()) };
  const D = await nacti('jmena.bin'), { N, C, U, M, BK } = D, st = document.createElement('style');
  st.textContent = '.st.ctv{background:none;box-shadow:none;padding:0;pointer-events:none;color:var(--on);font-size:15px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;text-shadow:0 0 3px var(--card),0 0 3px var(--card),0 0 6px var(--card),0 0 9px var(--card)}.st.ctv.m{font-size:12px;letter-spacing:.03em}.st.mimo{background:none;box-shadow:none;padding:0;pointer-events:none;color:var(--on);font-size:13px;font-style:italic;text-shadow:0 0 3px var(--card),0 0 3px var(--card),0 0 6px var(--card)}.st.cil{padding:0 12px;background:#d2493b;color:#fff;pointer-events:auto;cursor:pointer;border:0;z-index:2}'; document.head.append(st);
  const ct = C.map(([n, x, z, k], i) => ({ n, x, z, k, i, s: bez(n) })), mi = M.map(([cs, en, x, z, d], i) => ({ cs, en, x, z, d, i, s: bez(cs + ' ' + en) })), ul = U.map(([j, c, x, z], i) => ({ n: N[j], c, x, z, i, j, s: bez(N[j]) })), po = []; { const [a, b, c] = D.P; let x = 0, z = 0; for (let i = 0; i < a.length; i++) x += b[i], z += c[i], po.push({ n: N[a[i]], x, z }) }
  const pul = (k, t, c) => Array.from({ length: k }, () => { const e = el(t, c); e.style.visibility = 'hidden'; S.append(e); return e }), E = { c: pul(mobil ? 14 : 30, 'span', 'st ctv'), m: pul(mobil ? 10 : 22, 'span', 'st mimo'), u: pul(mobil ? 9 : 14, 'span', 'st ul') };
  const cil = el('button', 'st cil'); cil.style.visibility = 'hidden'; S.append(cil); let kde = null; cil.onclick = () => { kde = null; cil.style.visibility = 'hidden'; jdi(null) };
  const vypis = (E, Q, dej, h, tx) => { let i = 0; for (const o of Q) { if (i >= E.length) break; const s = prom(o.x, (o.y ??= vyska(o.x, o.z)) + h, o.z); if (!s) continue; const e = E[i++], t = tx(o); if (e.t !== t) { e.t = e.textContent = t; e.classList.toggle('m', !(o.k > 900)); e.s = e.offsetWidth } dej(e, s, e.s, 20) } for (; i < E.length; i++) E[i].style.visibility = 'hidden' };
  // volá se po popiscích památek, aby měly přednost; vzdálenost dl řídí, co má smysl ukázat
  const stitky = (dej, c, dl) => {
    if (kde) { kde.y ??= vyska(kde.x, kde.z); const s = prom(kde.x, kde.y + (zemR() ? 6 : 14), kde.z); if (cil.t !== kde.t) cil.t = cil.textContent = kde.t, cil.s = cil.offsetWidth; dej(cil, s, cil.s, 32) }
    const z = zemR(), bl = (A, r) => A.map(o => [Math.hypot(o.x - c.x, o.z - c.z), o]).filter(q => q[0] < r).sort((a, b) => a[0] - b[0]).map(q => q[1]), ve = o => uvnitr(o.x, o.z);
    vypis(E.c, z || skryto() || dl < 700 ? [] : ct.filter(o => o.k > (dl > 9000 ? 1500 : dl > 5000 ? 500 : 0) || !o.k && dl > 1500 && dl < 9000).filter(o => dl > 2600 || !ve(o)), dej, 25, o => o.n);
    vypis(E.m, z || skryto() || dl > 4200 ? [] : bl(mi, dl * 1.3).sort((a, b) => a.i - b.i), dej, 18, o => (o.d === 'metro' ? 'metro ' : '') + o[L()]);
    vypis(E.u, skryto() || !z && dl > 900 ? [] : z ? bl(po, 130).filter(vidU) : bl(po, 420), dej, z ? 2.6 : 1, o => o.n)
  };
  // ---------- hledání ----------
  const A = new Map, adr = k => { if (!A.has(k)) A.set(k, nacti(`adr/${k}.bin`).catch(e => { A.delete(k); throw e })); return A.get(k) };
  const rad = (s, T, celé) => { if (s === celé) return 0; const W = s.split(/[^a-z0-9]+/); let h = s.startsWith(celé) ? (W.includes(T.at(-1)) ? .5 : 1) : 2; for (const t of T) if (!W.some(w => w.startsWith(t))) return 9; return h };
  const volne = (s, T) => { const W = s.split(/[^a-z0-9]+/); return T.every(t => W.some(w => w.startsWith(t) || t.length > 3 && pre(t, w, t.length > 7 ? 2 : 1))) };
  const vyber = (P, T, c, n) => { let a = P.map(o => [rad(o.s, T, c), o]).filter(q => q[0] < 9); if (!a.length && c.length > 3) a = P.filter(o => volne(o.s, T)).map(o => [4, o]); return a.sort((x, y) => Math.round(x[0]) - Math.round(y[0]) || (x[1].d ? x[1].i - y[1].i : x[1].s.length - y[1].s.length)).slice(0, n) };
  let pokus = 0;
  const hledej = async (q0, v) => {
    const ja = ++pokus, q = bez(q0.trim()).replace(/\s+/g, ' '); if (q.length < 2) return; const cs = L() === 'cs', m = q.match(/^(.*?)[\s,]+(\d+[a-z]?(?:\/\d*[a-z]?)?)$/), c = m ? m[1] : q, T = c.split(/[^a-z0-9]+/).filter(Boolean); if (!T.length) return;
    const ukaz = (o, t, d) => () => { kde = { x: o.x, z: o.z, t }; jdi(o, d) }, nahoru = [], dolu = [], presne = [...v.querySelectorAll('button')].slice(0, 3).some(b => bez(b.querySelector('span')?.firstChild?.textContent ?? '').split(/[^a-z0-9]+/).includes(q)), dej = (r, e) => (r < 1 || r < 2 && !presne ? nahoru : dolu).push(e);
    const uz = new Set([...v.querySelectorAll('button')].map(b => bez(b.querySelector('span')?.firstChild?.textContent ?? '')));
    if (!m) { for (const [r, o] of vyber(ct, T, c, 4)) dej(r, radek('ulice', '#2f7d62', o.n, o.k ? (cs ? 'čtvrť' : 'district') : (cs ? 'obec za Prahou' : 'village near Prague'), ukaz(o, o.n, o.k > 2000 ? 2600 : 1600))); for (const [r, o] of vyber(mi, T, c, 5)) if (!uz.has(bez(o.cs))) dej(r === .5 && o.i > 60 ? 1 : r, radek('pam', '#a8642a', o[cs ? 'cs' : 'en'], DRUH[o.d][cs ? 0 : 1], ukaz(o, o[cs ? 'cs' : 'en'], o.d === 'letiste' ? 2400 : 620))) }
    const us = vyber(m ? ul : ul.filter(o => o.n !== C[o.c][0]), T, c, m ? 5 : 8); for (const [r, o] of us) if (m || !uz.has(o.s) || !vMape(o.x, o.z)) dej(m ? 3 : r && Math.max(r, 1), radek('ulice', '#5b6472', o.n, C[o.c][0], ukaz(o, o.n, 420)));
    const pis = (A, B) => { if (!A.length && !B.length) return; v.querySelector(':scope > p')?.remove(); v.prepend(...A); v.append(...B) };
    if (!m) return pis(nahoru, dolu);
    const H = []; try { for (const [, o] of us) { if (o.i >= 1e9) continue; const b = (await adr(Math.floor(o.j / BK)).catch(e => ({})))[o.j]; if (!b) continue; let x = 0, z = 0; for (const t of b.split(';')) { const [n, a, c] = t.split(','); x += +a; z += +c; const [p, r] = n.replace('e', '').split('/'), w = m[2].split('/'), k = w[1] ? p === w[0] && (r ?? '').startsWith(w[1]) ? 0 : 9 : r === w[0] ? 0 : p === w[0] ? 1 : 9; if (k < 9) H.push([k, { x, z, n: `${o.n} ${n.replace('e', cs ? 'č. ev. ' : 'no. ')}`, c: C[o.c][0] }]) } } } catch (e) { console.warn('adresy', e) }
    if (ja !== pokus) return; pis(H.sort((a, b) => a[0] - b[0]).slice(0, 8).map(([, h]) => radek('ulice', '#d2493b', h.n, h.c, ukaz(h, h.n, 300))), dolu)
  };
  // jméno ulice, na které někdo stojí; mimo ulice čtvrť
  const ulice = (x, z) => { const nej = (A, r) => { let n = null, b = r; for (const o of A) { const d = Math.hypot(o.x - x, o.z - z); if (d < b) b = d, n = o } return n }; const u = nej(po, 90); if (u) return u.n; const c = nej(ul, 700); return c ? C[c.c][0] : null };
  return { stitky, ulice, hledej, zrus: () => { kde = null; cil.style.visibility = 'hidden' }, D, st: () => ({ kde, adr: A.size }) }
};
