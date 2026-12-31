// Doprava: zastávky, linky a jízdní řády PID. Vrstva k zapnutí, řády se stáhnou až s první zastávkou.
// Data skládá zdroj-doprava/doprava.py, zdroj ROPID (PID), CC BY 4.0.
export const T_DOP = {
  cs: { doprava: 'Doprava', dopP: 'Zapni, co chceš vidět na mapě. Klepnutím na zastávku zjistíš, co z ní jede.', dopL: 'Kudy jezdí linky', dopNej: 'Nejbližší odjezdy', dopNac: 'Hledám odjezdy…', dopNe: 'Jízdní řády se nepodařilo načíst. Zkus to za chvíli znovu.', dopNic: 'V příštích 24 hodinách odsud nic nejede.', dopStar: d => `Jízdní řády tu mám jen do ${d}. Aktuální najdeš na webu PID.`, dopRad: 'Podle jízdního řádu, bez zpoždění a mimořádností.', dopVlak: 'Dálkové vlaky mimo PID tu nejsou.', dopDalsi: 'Další odjezdy', dopZast: 'Zastávky v centru', dopLin: 'Linka', dopPid: 'Výluky na webu PID', dopHned: 'teď', dopPak: 'pak', dopZitra: 'zítra', dopZpet: 'Všechny linky', dopJizda: 'Na mapě je jen část v centru.' },
  en: { doprava: 'Transport', dopP: 'Switch on what the map should show. Tap a stop to see what leaves from it.', dopL: 'Where the lines go', dopNej: 'Next departures', dopNac: 'Looking up departures…', dopNe: 'The timetables could not be loaded. Try again in a moment.', dopNic: 'Nothing leaves from here in the next 24 hours.', dopStar: d => `The timetables here end on ${d}. See the PID website for current ones.`, dopRad: 'According to the timetable, without delays or disruptions.', dopVlak: 'Long-distance trains outside the PID network are not included.', dopDalsi: 'More departures', dopZast: 'Stops in the centre', dopLin: 'Line', dopPid: 'Service changes on the PID website', dopHned: 'now', dopPak: 'then', dopZitra: 'tomorrow', dopZpet: 'All lines', dopJizda: 'The map shows only the part in the centre.' }
};
// pátá položka říká, že druh patří do Dopravy, ne do Obchodů a podniků
export const KAT_DOP = {
  metro: ['#3d4a56', 'metro', 'Metro', 'Metro', 1], tram: ['#a3262a', 'mhd', 'Tramvaje', 'Trams', 1], vlak: ['#3b3a8c', 'vlak', 'Vlaky', 'Trains', 1], lod: ['#0b7f93', 'lod', 'Lodě', 'Boats', 1], lan: ['#8a5a00', 'lan', 'Lanovka', 'Funicular', 1], bus: ['#00719a', 'bus', 'Autobusy', 'Buses', 1]
};
export const IK_DOP = {
  metro: '<path d="M2 20L8 4l4 9 4-9 6 16h-4l-2.600-7.500L12 20l-3.400-7.500L6 20z"/>', vlak: '<path d="M7 2h10a2 2 0 012 2v11a3 3 0 01-3 3l2 4h-3l-1-2h-4l-1 2H6l2-4a3 3 0 01-3-3V4a2 2 0 012-2zm0 3v5h10V5zm1.500 7.500a1.300 1.300 0 100 2.600 1.300 1.300 0 000-2.600zm7 0a1.300 1.300 0 100 2.600 1.300 1.300 0 000-2.600z"/>',
  lod: '<path d="M11 2h2v3h4v5l4 1.500-3 6.500H6l-3-6.500L7 10V5h4zM9 7v2.300l3-1.100 3 1.100V7zM2 20h20v2H2z"/>', lan: '<path d="M2 5l20-3v2L13 5.400V8h5v11H6V8h5V5.700L2 7zM8 10v4h3v-4zm5 0v4h3v-4z"/>', bus: '<path d="M5 3h14a1 1 0 011 1v14h-2v3h-3v-3H9v3H6v-3H4V4a1 1 0 011-1zm1 3v6h12V6zm1.500 8a1.200 1.200 0 100 2.400 1.200 1.200 0 000-2.400zm9 0a1.200 1.200 0 100 2.400 1.200 1.200 0 000-2.400z"/>'
};

// Vyhlídkové lodě řád v PID nemají, proto jen přístaviště s odkazem (weby provozovatelů, ověřeno 31. 12. 2026).
// P5 je v řádech jen v sezóně; jakmile ji data obsahují, ruční záznam zmizí.
const MOLA = [
  { x: 88, z: -1127, cs: 'Přístaviště u Čechova mostu', en: 'Čech Bridge pier', tc: 'Odsud vyplouvají vyhlídkové lodě po Vltavě, celý rok. Časy a lístky najdeš u provozovatele.', te: 'Sightseeing boats leave from here all year. See the operator for times and tickets.', web: 'https://www.paroplavba.cz/plavby-po-vltave' },
  { x: -250, z: 991, cs: 'Přístaviště Rašínovo nábřeží', en: 'Rašínovo nábřeží pier', tc: 'Přístaviště parníků mezi Jiráskovým a Palackého mostem. Pluje se jen v sezóně, v zimě ne.', te: 'Steamboat pier between Jirásek and Palacký bridges. Boats run in season only, not in winter.', web: 'https://www.paroplavba.cz/plavby-po-vltave' },
  { x: -200, z: -407, cs: 'Pražské Benátky', en: 'Prague Venice boats', tc: 'Malé lodě pod Karlův most a do Čertovky. Nastupuje se na Křižovnickém náměstí 3, pluje se i v zimě, podle počasí.', te: 'Small boats under Charles Bridge and into the Čertovka canal. Board at Křižovnické náměstí 3. They run in winter too, weather permitting.', web: 'https://www.prague-venice.cz/cs' },
  { x: -167, z: 1646, p: 'P5', cs: 'Přívoz P5 Výtoň', en: 'Ferry P5 Výtoň', tc: 'Přívoz na Císařskou louku a na smíchovský břeh. Jezdí zpravidla od konce března do konce října a platí v něm běžná jízdenka PID.', te: 'Ferry to Císařská louka island and the Smíchov bank. It usually runs from late March to late October and takes a normal PID ticket.', web: 'https://pid.cz/privozy/' }
];

// zastávky jako místa na mapě; druh je první zapnutý, aby seděla barva i ikona
const spoj = (o, zap) => Object.defineProperty(o, 'k', { get: () => o.mody.find(q => zap.has(q)) ?? o.mody[0], enumerable: true });
export const zastavky = (D, zap, vyska, osm = [], naZemi = () => false) => { if (!D) return [];
  const Z = zakladni(D, zap, vyska), metro = Z.filter(m => m.mody[0] === 'metro');
  // vstupy do metra z OSM: shora jen tečka, ze země i s názvem stanice
  return Z.concat(osm.filter(m => m[3] === 'subway_entrance').map(([, x, z]) => { const [d, s] = metro.map(q => [Math.hypot(q.x - x, q.z - z), q]).sort((p, q) => p[0] - q[0])[0]; return d < 400 && Object.defineProperty({ k: 'metro', x, z, y: vyska(x, z), dop: s.dop, vstup: s }, 'n', { get: () => naZemi() ? s.n : '' }) }).filter(Boolean)) };
const zakladni = (D, zap, vyska) => D.zast.map(([n, x, z, mody, linky], i) => spoj({ n, x, z, y: vyska(x, z), mody, dop: linky, i }, zap)).concat(MOLA.filter(m => !D.linky.some(l => l[0] === m.p)).map(m => spoj({ ...m, n: m.cs, y: vyska(m.x, m.z), mody: ['lod'], dop: [], molo: m }, zap)));

export function doprava(D, c) {
  const { THREE, LineSegments2, LineSegmentsGeometry, LineMaterial, el, tl, od, akce, radek, tr, t, L, zap, tecky, svet, chod, otevri, obsah, KAT, katN, klid } = c, O = obsah, mista = c.mis.filter(m => m.dop && !m.vstup), zast = mista.filter(m => !m.molo); for (const m of mista) if (m.molo) Object.defineProperty(m, 'n', { get: () => m[L()] });
  const barva = l => l[1] === 'metro' && l[3] ? '#' + l[3] : KAT[l[1]][0], tmavy = b => { const [r, g, q] = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return r * .3 + g * .59 + q * .11 > 150 };
  const znak = (i, f) => { const l = D.linky[i], e = el(f ? 'button' : 'b', 'lin', l[0]), b = barva(l); e.style.background = b; e.style.color = tmavy(b) ? '#1b1b1b' : '#fff'; if (f) { e.onclick = f; e.setAttribute('aria-label', `${t('dopLin')} ${l[0]}`) } return e };
  const poradi = (a, b) => D.linky[a][0].localeCompare(D.linky[b][0], 'cs', { numeric: true });

  // ---------- čáry na mapě ----------
  const G = new THREE.Group; svet.add(G); const site = {}; let vybrana = null, vybI = -1;
  const cara = (useky, b, sirka, r) => {
    const p = []; for (const u of useky) for (let i = 0; i + 3 < u.length; i += 2) { const [ax, az, bx, bz] = u.slice(i, i + 4), n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 14)); let a = null; for (let s = 0; s <= n; s++) { const x = ax + (bx - ax) * s / n, z = az + (bz - az) * s / n, q = [x, chod(x, z) + .6, z]; if (a) p.push(...a, ...q); a = q } }
    if (!p.length) return null; const g = new LineSegmentsGeometry; g.setPositions(p); const m = new LineSegments2(g, new LineMaterial({ color: b, linewidth: sirka, depthTest: false, transparent: true, opacity: .95, fog: false })); m.renderOrder = r; m.frustumCulled = false; G.add(m); return m
  };
  const sit = k => { const S = new THREE.Group; G.add(S); const dej = (...a) => { const m = cara(...a); if (m) S.add(m) };
    if (k === 'tram') dej(c.koleje.filter(q => q[0] === 0).map(q => q.slice(1)), KAT.tram[0], 2, 3); else if (k !== 'bus') for (const l of D.linky) if (l[1] === k) dej(l[4], barva(l), k === 'metro' ? 6 : 3.5, 4); return S };
  const vrstva = () => { for (const k in KAT_DOP) { if (zap.has(k)) site[k] ??= sit(k); if (site[k]) site[k].visible = zap.has(k) } };
  const ukazLinku = i => { if (i === vybI) return; if (vybrana) { G.remove(vybrana); vybrana.geometry.dispose(); vybrana.material.dispose(); vybrana = null } vybI = i; if (i >= 0) vybrana = cara(D.linky[i][4], barva(D.linky[i]), 7, 6); c.znovu() };

  // ---------- jízdní řády ----------
  let R = null; const rady = () => R ??= c.gzj('d/odjezdy.bin').then(r => { r.u = new Map; r.j.forEach((j, a) => { for (let i = 0; i < j[2].length; i += 2) { const q = j[2][i]; r.u.has(q) || r.u.set(q, []); r.u.get(q).push([a, j[2][i + 1]]) } }); return r }).catch(e => { R = null; throw e });
  const ted = () => { const q = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Prague', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(c.cas()).map(a => [a.type, a.value])); return [Date.parse(`${q.year}-${q.month}-${q.day}`) / 864e5, +q.hour * 60 + +q.minute] };
  // odjezdy na 24 hodin dopředu, po linkách a směrech; včerejší den kvůli spojům po půlnoci
  const odjezdy = (r, i) => {
    const [den, min] = ted(), d0 = den - Date.parse(r.od) / 864e5, sk = new Map; if (!r.dny[0]?.[d0]) return null;
    for (const [a, o] of r.u.get(i) ?? []) { const [lin, smer, , sl] = r.j[a]; for (const [s, ...c1] of sl) for (const d of [-1, 0, 1]) { if (r.dny[s][d0 + d] !== '1') continue; let x = o + d * 1440; for (const q of c1) { x += q; if (x < min) continue; if (x >= min + 1440) break; const k = lin + '|' + smer; sk.has(k) || sk.set(k, { lin, smer, c: [] }); sk.get(k).c.push(x) } } }
    return { min, l: [...sk.values()].map(q => (q.c = [...new Set(q.c)].sort((a, b) => a - b), q)).sort((a, b) => a.c[0] - b.c[0] || poradi(a.lin, b.lin)) }
  };
  const hod = x => `${Math.floor(x / 60) % 24}:${String(x % 60).padStart(2, '0')}`, datum = d => new Date(d + 'T12:00').toLocaleDateString(L() === 'cs' ? 'cs' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const tabule = async (B, i, vse) => {
    let r; try { r = await rady() } catch (e) { console.warn('řády', e); if (B.isConnected) B.replaceChildren(el('p', '', t('dopNe'))); return }
    if (!B.isConnected) return; const o = odjezdy(r, i); if (!o) return B.replaceChildren(el('p', '', t('dopStar')(datum(D.do)))); if (!o.l.length) return B.replaceChildren(el('p', '', t('dopNic')));
    const kus = vse.on ? o.l : o.l.slice(0, 8), y = c.panel.scrollTop;
    B.replaceChildren(...kus.map(q => { const e = el('button', 'rad odj'), s = el('span', '', q.smer), za = q.c[0] - o.min, v = el('b', 'za', za < 1 ? t('dopHned') : za < 60 ? `${za} min` : hod(q.c[0])), dal = q.c.slice(1, 4).map(hod); if (za >= 180 && q.c[0] >= 1440) dal.length = 0, s.append(el('small', '', t('dopZitra'))); if (dal.length) s.append(el('small', '', `${t('dopPak')} ${dal.join(', ')}`)); e.append(znak(q.lin), s, v); e.onclick = () => linka(q.lin); return e }), ...(kus.length < o.l.length ? [akce(tl(t('dopDalsi'), () => { vse.on = true; tabule(B, i, vse) }))] : [])); c.panel.scrollTop = y
  };
  let hodiny = 0; const obnovuj = (B, i, vse) => { clearInterval(hodiny); hodiny = setInterval(() => { if (!B.isConnected) return clearInterval(hodiny); if (!document.hidden) tabule(B, i, vse) }, 15000) };

  // ---------- panely ----------
  const zapni = k => { if (!zap.has(k)) { zap.add(k); tecky() } }, slugy = new Map, slug = m => slugy.get(m); { const vid = {}; for (const m of mista) { const s = c.bezH(m.cs ?? m.n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); vid[s] = (vid[s] || 0) + 1; slugy.set(m, vid[s] > 1 ? s + '-' + vid[s] : s) } }
  const pidWeb = () => od(t('dopPid'), L() === 'cs' ? 'https://pid.cz/' : 'https://pid.cz/en/');
  function ukazZast(m) {
    m = m.vstup ?? m;
    if (m.molo) { zapni('lod'); c.pred(); otevri(() => O.append(el('h2', '', m[L()]), el('p', 'mal', katN('lod')), el('p', '', m['t' + L()[0]]), akce(tl(t('sem'), () => c.naMiste(m), 'hl'), c.zpetTl(), od(t('web'), m.web), tr(m))), null, 'molo:' + m.cs, () => ukazZast(m)); ukazLinku(-1); c.vyber(m); return c.hash('zastavka-' + slug(m)) }
    zapni(m.k); const vse = { on: false }; c.pred();
    otevri(() => { const B = el('div', 'tab'); B.append(el('p', '', t('dopNac'))); O.append(el('h2', '', m.n), el('p', 'mal', m.mody.map(katN).join(' · ')), el('h3', '', t('dopNej')), B, el('p', 'mal', t('dopRad') + (m.mody.includes('vlak') ? ' ' + t('dopVlak') : '')), akce(tl(t('sem'), () => c.naMiste(m), 'hl'), c.zpetTl(), tr(m), pidWeb())); tabule(B, m.i, vse); obnovuj(B, m.i, vse) }, null, 'zast:' + m.i, () => ukazZast(m)); ukazLinku(-1); c.vyber(m); c.hash('zastavka-' + slug(m))
  }
  function linka(i) {
    const l = D.linky[i]; zapni(l[1]); c.pred();
    otevri(() => { const h = el('h2', 'linN'), S = el('div'); h.append(znak(i), ' ', l[1] === 'metro' ? `Metro ${l[0]}` : `${t('dopLin')} ${l[0]}`); O.append(h, el('p', '', l[2]), el('p', 'mal', t('dopJizda')), akce(tl(t('dopZpet'), () => prehled(), ''), c.zpetTl()), el('h3', '', t('dopZast')), S);
      const vypis = a => S.replaceChildren(...a.map(q => radek(KAT[l[1]][1], barva(l), zast[q].n, zast[q].dop.filter(x => x !== i && D.linky[x][1] === 'metro').map(x => 'Metro ' + D.linky[x][0]).join(', '), () => ukazZast(zast[q]))));
      rady().then(r => { let n = []; for (const j of r.j) if (j[0] === i) { const a = [...new Set(j[2].filter((_, q) => !(q & 1)))]; if (a.length > n.length) n = a } const ost = zast.filter(m => m.dop.includes(i) && !n.includes(m.i)).map(m => m.i); if (S.isConnected) vypis([...n, ...ost]) }).catch(() => { if (S.isConnected) vypis(zast.filter(m => m.dop.includes(i)).map(m => m.i)) }) }, 'bDop', 'linka:' + i, () => linka(i)); ukazLinku(i); c.hash('linka-' + l[0].toLowerCase()); const us = l[4].length ? l[4] : zast.filter(m => m.dop.includes(i)).map(m => [m.x, m.z]); if (us.length && !c.naZemi()) c.ukaz(us)
  }
  const pDop = () => {
    O.append(el('h2', '', t('doprava')), el('p', 'mal', t('dopP'))); const C = el('div', 'cipy');
    for (const k in KAT_DOP) { const n = mista.filter(m => m.mody.includes(k)).length; if (!n) continue; const b = el('button', '', `${katN(k)} ${n}`); b.style.setProperty('--k', KAT[k][0]); b.setAttribute('aria-pressed', zap.has(k)); b.onclick = () => { zap.has(k) ? zap.delete(k) : zap.add(k); b.setAttribute('aria-pressed', zap.has(k)); if (zap.has(k)) c.priblizit(); tecky() }; C.append(b) } O.append(C, el('h3', '', t('dopL')));
    for (const k in KAT_DOP) { if (k === 'bus') continue; const a = D.linky.map((_, i) => i).filter(i => D.linky[i][1] === k && D.linky[i][4].length).sort(poradi); if (!a.length) continue; const d = el('div', 'linky'); d.setAttribute('aria-label', katN(k)); d.append(...a.map(i => znak(i, () => linka(i)))); O.append(el('p', 'mal', katN(k)), d) } O.append(el('p', 'mal', t('dopRad') + ' ' + t('dopVlak')))
  };
  const prehled = () => { otevri(pDop, 'bDop', 'bDop', prehled); ukazLinku(-1) };
  return {
    vrstva, zast: ukazZast, prehled, konecLinky: () => ukazLinku(-1), odjezdy: async i => odjezdy(await rady(), i),
    // čáry patří na mapu shora, ze země by metro svítilo skrz domy
    krok: zem => { G.visible = !zem },
    adresa: h => { if (h.startsWith('zastavka-')) { const m = mista.find(q => slug(q) === h.slice(9)); if (m) { ukazZast(m); c.leti(m); return true } } if (h.startsWith('linka-')) { const i = D.linky.findIndex(l => l[0].toLowerCase() === h.slice(6)); if (i >= 0) { linka(i); return true } } return false }
  }
}
