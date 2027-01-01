// Doprava po celé Praze: zastávky, linky a jízdní řády PID. Vrstva k zapnutí. Hned se stáhne jen seznam zastávek,
// řády po jednotlivých linkách, až na ně dojde.
// Data skládá zdroj-doprava/doprava.py, zdroj ROPID (PID), CC BY 4.0.
export const T_DOP = {
  cs: { doprava: 'Doprava', dopP: 'Zapni, co chceš vidět na mapě. Klepnutím na zastávku zjistíš, co z ní jede.', dopL: 'Kudy jezdí linky', dopNej: 'Nejbližší odjezdy', dopNac: 'Hledám odjezdy…', dopNe: 'Jízdní řády se nepodařilo načíst. Zkus to za chvíli znovu.', dopNic: 'V příštích 24 hodinách odsud nic nejede.', dopStar: d => `Jízdní řády tu mám jen do ${d}. Aktuální najdeš na webu PID.`, dopRad: 'Podle jízdního řádu, bez zpoždění a mimořádností.', dopVlak: 'Dálkové vlaky mimo PID tu nejsou.', dopDalsi: 'Další odjezdy', dopZast: 'Zastávky v Praze', dopLin: 'Linka', dopPid: 'Výluky na webu PID', dopHned: 'teď', dopPak: 'pak', dopZitra: 'zítra', dopZpet: 'Všechny linky', dopJizda: 'Zastávky za hranicí Prahy tu nejsou.', dopBus: n => `Autobusové linky (${n})`, dopStare: 'Jízdní řády se mezitím obnovily. Načti prosím mapu znovu.', dopZnovu: 'Načíst znovu', spHled: 'Hledám, kde vůz je…', spVcas: 'Jede na čas', spZpozd: n => `Má asi ${n} min zpoždění`, spNapred: n => `Jede asi ${n} min napřed`, spZive: s => `Živá poloha, hlášená před ${s} s`, spMimo: (d, n) => `Živá poloha: vůz je mimo tuhle mapu, ${d} vzdušnou čarou od zastávky ${n}. Až přijede blíž, ukážu ho.`, spRad: 'Tenhle spoj teď živou polohu nehlásí. Ukazuju, kde má být podle řádu.', spCeka: 'Živou polohu zatím nemá.', spPrij: (n, h) => `Do mapy přijede podle řádu v ${h}, zastávka ${n}.`, spPryc: 'Z mapy už podle řádu odjel.', spSled: 'Sledovat', spZpet: 'Zpět na odjezdy', spStop: 'Přestat sledovat', spOdj: n => `Odjezdy ze zastávky ${n}`, spPozn: 'Polohy hlásí vozy PID s malým zpožděním, mezi hlášeními je dopočítávám. Metro jede pod zemí, proto je na mapě jen jeho tečka.', dopKlep: 'Klepni na spoj a uvidíš, kde zrovna je.' },
  en: { doprava: 'Transport', dopP: 'Switch on what the map should show. Tap a stop to see what leaves from it.', dopL: 'Where the lines go', dopNej: 'Next departures', dopNac: 'Looking up departures…', dopNe: 'The timetables could not be loaded. Try again in a moment.', dopNic: 'Nothing leaves from here in the next 24 hours.', dopStar: d => `The timetables here end on ${d}. See the PID website for current ones.`, dopRad: 'According to the timetable, without delays or disruptions.', dopVlak: 'Long-distance trains outside the PID network are not included.', dopDalsi: 'More departures', dopZast: 'Stops in Prague', dopLin: 'Line', dopPid: 'Service changes on the PID website', dopHned: 'now', dopPak: 'then', dopZitra: 'tomorrow', dopZpet: 'All lines', dopJizda: 'Stops outside Prague are not included.', dopBus: n => `Bus lines (${n})`, dopStare: 'The timetables have been updated in the meantime. Please reload the map.', dopZnovu: 'Reload', spHled: 'Looking for the vehicle…', spVcas: 'Running on time', spZpozd: n => `About ${n} min late`, spNapred: n => `About ${n} min early`, spZive: s => `Live position, reported ${s} s ago`, spMimo: (d, n) => `Live position: the vehicle is outside this map, ${d} in a straight line from ${n}. I will show it once it gets closer.`, spRad: 'This service is not reporting a live position now. Showing where the timetable puts it.', spCeka: 'No live position yet.', spPrij: (n, h) => `Due on this map at ${h}, stop ${n}.`, spPryc: 'According to the timetable it has already left the map.', spSled: 'Follow', spZpet: 'Back to departures', spStop: 'Stop following', spOdj: n => `Departures from ${n}`, spPozn: 'PID vehicles report positions with a short delay, and movement between reports is estimated. The metro runs underground, so the map shows only its dot.', dopKlep: 'Tap a departure to see where it is now.' }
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
const spoj = (o, zap) => Object.defineProperty(o, 'k', { get: () => o.mody.find(q => zap.has(q)) ?? o.mody[0], enumerable: true }), vyskou = (o, vyska) => Object.defineProperty(o, 'y', { get: () => vyska(o.x, o.z), enumerable: true });
export const zastavky = (D, zap, vyska, osm = [], naZemi = () => false) => { if (!D) return [];
  const Z = zakladni(D, zap, vyska), metro = Z.filter(m => m.mody[0] === 'metro');
  // vstupy do metra z OSM: shora jen tečka, ze země i s názvem stanice
  return Z.concat(osm.filter(m => m[3] === 'subway_entrance').map(([, x, z]) => { const [d, s] = metro.map(q => [Math.hypot(q.x - x, q.z - z), q]).sort((p, q) => p[0] - q[0])[0]; return d < 400 && Object.defineProperty({ k: 'metro', x, z, y: vyska(x, z), dop: s.dop, vstup: s }, 'n', { get: () => naZemi() ? s.n : '' }) }).filter(Boolean)) };
const zakladni = (D, zap, vyska) => D.zast.map(([n, x, z, mody, linky], i) => spoj(vyskou({ n, x, z, mody, dop: linky, i }, vyska), zap)).concat(MOLA.filter(m => !D.linky.some(l => l[0] === m.p)).map(m => spoj({ ...m, n: m.cs, y: vyska(m.x, m.z), mody: ['lod'], dop: [], molo: m }, zap)));

export function doprava(D, c) {
  const { THREE, LineSegments2, LineSegmentsGeometry, LineMaterial, el, tl, od, akce, radek, tr, t, L, zap, tecky, svet, chod, otevri, obsah, KAT, katN, klid } = c, O = obsah, mista = c.mis.filter(m => m.dop && !m.vstup), zast = mista.filter(m => !m.molo); for (const m of mista) if (m.molo) Object.defineProperty(m, 'n', { get: () => m[L()] });
  const barva = l => l[1] === 'metro' && l[3] ? '#' + l[3] : KAT[l[1]][0], tmavy = b => { const [r, g, q] = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return r * .3 + g * .59 + q * .11 > 150 };
  const znak = (i, f) => { const l = D.linky[i], e = el(f ? 'button' : 'b', 'lin', l[0]), b = barva(l); e.style.background = b; e.style.color = tmavy(b) ? '#1b1b1b' : '#fff'; if (f) { e.onclick = f; e.setAttribute('aria-label', `${t('dopLin')} ${l[0]}`) } return e };
  const poradi = (a, b) => D.linky[a][0].localeCompare(D.linky[b][0], 'cs', { numeric: true });

  // ---------- čáry na mapě ----------
  const G = new THREE.Group; svet.add(G); const site = {}; let SIT = null, vybrana = null, vybI = -1;
  const cara = (useky, b, sirka, r) => {
    const p = []; for (const u of useky) for (let i = 0; i + 3 < u.length; i += 2) { const [ax, az, bx, bz] = u.slice(i, i + 4), n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 14)); let a = null; for (let s = 0; s <= n; s++) { const x = ax + (bx - ax) * s / n, z = az + (bz - az) * s / n, q = [x, chod(x, z) + .6, z]; if (a) p.push(...a, ...q); a = q } }
    if (!p.length) return null; const g = new LineSegmentsGeometry; g.setPositions(p); const m = new LineSegments2(g, new LineMaterial({ color: b, linewidth: sirka, depthTest: false, transparent: true, opacity: .95, fog: false })); m.renderOrder = r; m.frustumCulled = false; G.add(m); return m
  };
  const sit = k => { const S = new THREE.Group; G.add(S); const dej = (...a) => { const m = cara(...a); if (m) S.add(m) };
    if (k === 'tram') dej(c.koleje.filter(q => q[0] === 0).map(q => q.slice(1)), KAT.tram[0], 2, 3); if (k !== 'bus') (SIT ??= c.gzj('d/dop/site.bin')).then(s => { if (s.v !== D.v) return; if (k === 'tram') dej(s.tram, KAT.tram[0], 2, 3); else for (const i in s.l) if (D.linky[i][1] === k) dej(s.l[i], barva(D.linky[i]), k === 'metro' ? 6 : 3.5, 4); c.znovu() }).catch(e => { SIT = null; delete site[k]; G.remove(S); console.warn('sítě', e) }); return S };
  const vrstva = () => { for (const k in KAT_DOP) { const on = zap.has(k) || c.doc.has(k); if (on) site[k] ??= sit(k); if (site[k]) site[k].visible = on } };
  const ukazLinku = i => { chciL = i; if (i < 0) return ukazCestu(-1); rady([i]).then(r => { if (chciL === i) ukazCestu(i, r.cary.get(i), barva(D.linky[i])) }).catch(() => { }) }; let chciL = -1;
  const ukazCestu = (i, useky, b) => { chciL = i; if (i === vybI) return; if (vybrana) { G.remove(vybrana); vybrana.geometry.dispose(); vybrana.material.dispose(); vybrana = null } vybI = i; if (i !== -1) vybrana = cara(useky, b, 7, 6); c.znovu() };

  // ---------- jízdní řády ----------
  // R se plní po linkách; r.j, r.n jdou souběžně, r.u říká, které vzory jedou ze zastávky
  const R = { od: D.od, dny: D.dny, j: [], n: [], c: [], p: {}, cary: new Map, u: new Map }, maL = new Map, METRO = D.linky.flatMap((l, i) => l[1] === 'metro' ? [i] : []);
  const stahni = async i => { const q = await c.gzj(`d/dop/l/${D.linky[i][5]}.bin`); if (q.v !== D.v) throw Object.assign(Error('řády jsou z jiného dne'), { stare: true });
    const a0 = R.j.length, c0 = R.c.length; R.c.push(...q.c); R.n.push(...q.n); R.p[i] = q.p; R.cary.set(i, q.u); q.j.forEach((j, k) => { if (j[7] >= 0) j[7] += c0; R.j.push(j); for (let n = 0; n < j[2].length; n += 2) { const z = j[2][n]; R.u.has(z) || R.u.set(z, []); R.u.get(z).push([a0 + k, j[2][n + 1]]) } }) };
  const rady = async (linky = METRO) => { await Promise.all(linky.map(i => { if (!maL.has(i)) maL.set(i, stahni(i).catch(e => { maL.delete(i); throw e })); return maL.get(i) })); return R };
  const ted = () => { const q = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Prague', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(c.cas()).map(a => [a.type, a.value])); return [Date.parse(`${q.year}-${q.month}-${q.day}`) / 864e5, +q.hour * 60 + +q.minute] };
  // odjezdy na 24 hodin dopředu, po linkách a směrech; včerejší den kvůli spojům po půlnoci
  const odjezdy = (r, i) => {
    const [den, min] = ted(), d0 = den - Date.parse(r.od) / 864e5, sk = new Map; if (!r.dny[0]?.[d0]) return null;
    for (const [a, o] of r.u.get(i) ?? []) { const [lin, smer, , sl] = r.j[a]; for (const [ks, [s, ...c1]] of sl.entries()) for (const d of [-1, 0, 1]) { if (r.dny[s][d0 + d] !== '1') continue; let x = o + d * 1440, kc = -1; for (const q of c1) { x += q; kc++; if (x < min) continue; if (x >= min + 1440) break; const k = lin + '|' + smer; sk.has(k) || sk.set(k, { lin, smer, c: [], s: new Map, r }); const z = sk.get(k); if (z.s.has(x)) continue; z.c.push(x); z.s.set(x, { a, ks, kc, t0: x - o - d * 1440, den: den + d }) } } }
    return { min, l: [...sk.values()].map(q => (q.c = [...new Set(q.c)].sort((a, b) => a - b), q)).sort((a, b) => a.c[0] - b.c[0] || poradi(a.lin, b.lin)) }
  };
  const hod = x => `${Math.floor(x / 60) % 24}:${String(x % 60).padStart(2, '0')}`, datum = d => new Date(d + 'T12:00').toLocaleDateString(L() === 'cs' ? 'cs' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const tabule = async (B, i, vse) => {
    let r; try { r = await rady(zast[i].dop) } catch (e) { console.warn('řády', e); if (B.isConnected) B.replaceChildren(el('p', '', t(e.stare ? 'dopStare' : 'dopNe')), ...(e.stare ? [akce(tl(t('dopZnovu'), () => location.reload(), 'hl'))] : [])); return }
    if (!B.isConnected) return; const o = odjezdy(r, i); if (!o) return B.replaceChildren(el('p', '', t('dopStar')(datum(D.do)))); if (!o.l.length) return B.replaceChildren(el('p', '', t('dopNic')));
    const kus = vse.on ? o.l : o.l.slice(0, 8), y = c.panel.scrollTop;
    B.replaceChildren(...kus.map(q => { const e = el('button', 'rad odj'), s = el('span', '', q.smer), za = q.c[0] - o.min, v = el('b', 'za', za < 1 ? t('dopHned') : za < 60 ? `${za} min` : hod(q.c[0])), dal = q.c.slice(1, 4).map(hod); if (za >= 180 && q.c[0] >= 1440) dal.length = 0, s.append(el('small', '', t('dopZitra'))); if (dal.length) s.append(el('small', '', `${t('dopPak')} ${dal.join(', ')}`)); e.append(znak(q.lin), s, v); e.onclick = () => ukazSpoj(zast[i], q, q.c[0]); return e }), ...(kus.length < o.l.length ? [akce(tl(t('dopDalsi'), () => { vse.on = true; tabule(B, i, vse) }))] : [])); c.panel.scrollTop = y
  };
  let hodiny = 0; const obnovuj = (B, i, vse) => { clearInterval(hodiny); hodiny = setInterval(() => { if (!B.isConnected) return clearInterval(hodiny); if (!document.hidden) tabule(B, i, vse) }, 15000) };

  // ---------- sledovaný spoj: živá poloha, a když není, místo podle řádu ----------
  const minut = () => { const [den, m] = ted(), n = c.cas(); return [den, m + n.getSeconds() / 60 + n.getMilliseconds() / 6e4] };
  const RYCH = { metro: 550, tram: 300, vlak: 700, lod: 150, lan: 150, bus: 330 }, DAL = { metro: 750, vlak: 620 }, delkaV = { tram: [3, 10.5, 2.6], bus: [1, 12.5, 2.7], vlak: [4, 24, 3], metro: [5, 19, 2.8], lan: [1, 12, 2.6], lod: [1, 14, 4] };
  let F = null;
  // trasa spoje: body s délkou od začátku, časy zastávek na ní
  const cesta = (r, a) => {
    const [, , zs, , kon, , , ci] = r.j[a], dr = D.linky[r.j[a][0]][1], st = []; for (let i = 0; i < zs.length; i += 2) st.push([zs[i], zs[i + 1]]); if (kon) st.push(kon);
    let p = r.c[ci] ?? []; const rovne = p.length < 4; if (!rovne && (dr === 'tram' || dr === 'vlak')) p = c.naKoleje(p, dr === 'vlak'); if (rovne) p = st.flatMap(([i]) => [zast[i].x, zast[i].z]);
    const s = [0]; for (let i = 2; i < p.length; i += 2) s.push(s.at(-1) + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1])); const C = { p, s, D: s.at(-1), kon: !!kon, zac: !r.j[a][5] };
    // zastávky popořadě: nejbližší bod trasy, ale nikdy před předchozí zastávkou
    let od = 0; C.st = st.map(([i, m], k) => { let q = rovne ? [s[k], 0] : prumet(C, zast[i].x, zast[i].z, od, k ? od + 2500 : C.zac ? 1500 : 1e9); if (!rovne && (!q || q[1] > 120)) { const w = prumet(C, zast[i].x, zast[i].z, od, k ? od + 2500 + (m - st[k - 1][1] + 1) * 1800 : 1e9); if (w && (!q || w[1] < q[1])) q = w } /* vlak má zastávky dál od sebe */ if (q) od = q[0]; return [i, m, od] }); return C
  };
  function prumet(C, x, z, od = 0, po = 1e9) { let b = null; for (let i = 0; i + 1 < C.s.length; i++) { if (C.s[i + 1] < od || C.s[i] > po) continue; const ax = C.p[2 * i], az = C.p[2 * i + 1], dx = C.p[2 * i + 2] - ax, dz = C.p[2 * i + 3] - az, l = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l)), d = Math.hypot(ax + dx * u - x, az + dz * u - z), s = Math.max(od, C.s[i] + u * Math.sqrt(l)); if (!b || d < b[1] - .5) b = [s, d] } return b }
  const naCeste = (C, s) => { s = Math.max(0, Math.min(C.D, s)); let a = 0, b = C.s.length - 1; while (b - a > 1) { const m = a + b >> 1; C.s[m] <= s ? a = m : b = m } const l = C.s[b] - C.s[a] || 1, u = (s - C.s[a]) / l; return [C.p[2 * a] + (C.p[2 * b] - C.p[2 * a]) * u, C.p[2 * a + 1] + (C.p[2 * b + 1] - C.p[2 * a + 1]) * u] };
  // m = minuty od první zastávky v mapě; null znamená, že vůz v mapě není
  const kdeMa = (C, m, v) => { const S = C.st; if (m < S[0][1]) { if (C.zac) return S[0][2]; const s = S[0][2] - (S[0][1] - m) * v; return s < 0 ? null : s } for (let i = 1; i < S.length; i++) if (m <= S[i][1]) { const d = S[i][1] - S[i - 1][1] || 1; return S[i - 1][2] + (S[i][2] - S[i - 1][2]) * Math.min(1, Math.max(0, (m - S[i - 1][1]) / (d > .8 ? d - .3 : d) - (d > .8 ? .3 / d : 0))) } const e = S.at(-1); if (C.kon) return m < e[1] + 1.5 ? e[2] : null; const s = e[2] + (m - e[1]) * v; return s > C.D ? null : s };
  const kdyMa = (C, s, v) => { const S = C.st; if (s <= S[0][2]) return S[0][1] - (S[0][2] - s) / v; for (let i = 1; i < S.length; i++) if (s <= S[i][2]) return S[i - 1][1] + (S[i][1] - S[i - 1][1]) * (s - S[i - 1][2]) / (S[i][2] - S[i - 1][2] || 1); return S.at(-1)[1] + (s - S.at(-1)[2]) / v };

  // vůz: pár hranatých dílů, které jedou po trase za sebou
  const vuz = (k, b) => { const [n, l, w] = delkaV[k], g = new THREE.Group, dily = [], tel = new THREE.MeshStandardMaterial({ color: b, roughness: .6 }), stre = new THREE.MeshStandardMaterial({ color: k === 'bus' || k === 'vlak' ? '#eef1f3' : '#f1e6cf', roughness: .8 }), okna = new THREE.MeshStandardMaterial({ color: '#22333c', roughness: .3, emissive: '#ffcf7a', emissiveIntensity: 0 });
    const box = (a, h, d, y, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(a, h, d), m); q.position.y = y; return q }; for (let i = 0; i < n; i++) { const d = new THREE.Group; d.add(box(w, 1.5, l - .7, 1.15, tel), box(w + .05, 1.05, l - 1.1, 2.4, okna), box(w, .5, l - .7, 3.15, stre)); d.scale.set(1.9, 1.9, 1.35); g.add(d); dily.push(d) }
    // shora vůz kreslíme přes domy, aby v ulici nezmizel; ze země ho domy normálně zakrývají
    for (const m of [tel, stre, okna]) m.transparent = true; g.traverse(o => { if (o.isMesh) o.renderOrder = 12 }); const prvni = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3)), new THREE.MeshBasicMaterial({ transparent: true, colorWrite: false, depthWrite: false, depthTest: false })); prvni.renderOrder = 11.5; prvni.frustumCulled = false; prvni.onBeforeRender = r => { if (!c.naZemi()) r.clearDepth() }; g.add(prvni); return { g, dily, l: l * 1.35, okna } };
  const zrusVuz = () => { if (!F) return; clearInterval(F.hod); svet.remove(F.v.g); F.v.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose() }); svet.remove(F.bod); F.bod.geometry.dispose(); F.bod.children[0].material.dispose(); F.bod.material.dispose(); F.pin.remove(); F = null; ukazCestu(-1); c.znovu() };
  const polohy = async l => { const r = await fetch(`${c.polohyUrl}?l=${encodeURIComponent(l)}`, { signal: AbortSignal.timeout?.(12000) }); if (!r.ok) throw Error(r.status); return r.json() };
  const dotaz = async f => {
    if (document.hidden || f.ptam) return; f.ptam = true;
    try { const d = await polohy(R.p[f.lin]); if (F !== f) return; const kl = R.p[f.lin] + '_' + R.n[f.a][f.ks][f.kc], q = d.v.find(v => v[0] === kl && v[1] === f.datum); f.ziva = q ? { x: (q[3] - c.M.X0) * c.M.KX, z: -(q[2] - c.M.Y0) * c.M.KY, ts: q[5] } : null; f.zkus = true }
    catch (e) { if (F !== f) return; console.warn('živá poloha', e); f.zkus = true; if (f.ziva && c.cas() / 1000 - f.ziva.ts > 150) f.ziva = null }
    finally { f.ptam = false }
    if (f.ziva) { const { x, z, ts } = f.ziva, tm = f.min() - (c.cas() / 1000 - ts) / 60 - f.t0, cek = kdeMa(f.C, tm, f.rych), kand = [prumet(f.C, x, z)]; if (cek != null) kand.push(prumet(f.C, x, z, Math.max(0, cek - 1500), cek + 700)); const p = kand.filter(q => q && q[1] < 90).at(-1); f.ziva.mimo = x < D.okno[0] || x > D.okno[1] || z < D.okno[2] || z > D.okno[3]; f.ziva.s = p?.[0];
      if (p && !f.ziva.mimo) { let zp = tm - kdyMa(f.C, p[0], f.rych); if (f.C.zac && p[0] <= f.C.st[0][2] + 60) zp = Math.max(0, tm - f.C.st[0][1]); f.cil = zp; f.zp ??= zp } else f.cil = null } else f.cil = null;
    stavSpoje(); c.znovu()
  };
  const ziva = f => f.ziva && c.cas() / 1000 - f.ziva.ts < 150;
  const stavSpoje = () => {
    const f = F, e = document.getElementById('spojS'); if (!f || !e) return; const zi = ziva(f), m = f.min() - f.t0, st = Math.round(c.cas() / 1000 - (f.ziva?.ts ?? 0)), S = f.C.st; let a, b = '';
    const zpoz = zi && f.cil != null ? Math.round(f.cil) : null;
    if (!f.zkus) a = t('spHled'); else if (zi) { a = zpoz == null ? '' : zpoz >= 1 ? t('spZpozd')(zpoz) : zpoz <= -1 ? t('spNapred')(-zpoz) : t('spVcas'); b = f.ziva.mimo ? t('spMimo')(c.vzd(Math.hypot(f.ziva.x - f.m.x, f.ziva.z - f.m.z)), f.m.n) : t('spZive')(Math.max(0, st)) } else { a = t(m < S[0][1] - 1 ? 'spCeka' : 'spRad'); if (f.poz == null) b = m < S[0][1] ? t('spPrij')(zast[S[0][0]].n, hod(Math.round(f.t0 + S[0][1]))) : t('spPryc') }
    e.replaceChildren(...[a && el('b', '', a), b && el('span', '', b)].filter(Boolean)); e.classList.toggle('ziv', !!zi);
    const tl1 = document.getElementById('spojT'); if (tl1) { tl1.textContent = t(f.sl ? 'spStop' : 'spSled'); tl1.setAttribute('aria-pressed', f.sl); tl1.disabled = f.poz == null }
    const ted1 = m - (zpoz ?? 0); document.querySelectorAll('#spojZ .rad').forEach((r, i) => { r.classList.toggle('minul', S[i][1] < ted1 - .3); r.querySelector('.za').textContent = hod(Math.round(f.t0 + S[i][1] + (zpoz && S[i][1] >= ted1 ? zpoz : 0))) })
  };
  const sleduj = on => { if (!F) return; F.sl = on; F.let = null; F.posl = null; if (on && F.poz != null && !c.naZemi()) { const [x, z] = F.xz; F.let = c.kLeti(x, z, DAL[F.k] ?? 330) } stavSpoje(); c.znovu() };
  function ukazSpoj(m, q, x) {
    const i = q.s.get(x), l = D.linky[q.lin], k = l[1]; if (!i) return; c.pred(); const stary = F && F.a === i.a && F.t0 === i.t0 && F.den === i.den ? F : null;
    if (!stary) { zrusVuz(); const r = q.r, C = cesta(r, i.a), b = barva(l), v = vuz(k, b), g = new THREE.BufferGeometry; g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3)); const bodM = (co, s) => new THREE.PointsMaterial({ color: co, size: s, sizeAttenuation: false, map: c.kruh, alphaTest: .4, transparent: true, depthTest: false, fog: false }), bod = new THREE.Points(g, bodM('#fff', 24)), bo2 = new THREE.Points(g, bodM(b, 17)); bod.renderOrder = 13; bo2.renderOrder = 14; bod.frustumCulled = bo2.frustumCulled = false; bod.add(bo2); svet.add(v.g, bod);
      const pin = el('button', 'st on spojP'); pin.append(znak(q.lin), el('span', '', q.smer)); c.stitky.append(pin);
      const f = F = { ...i, m, q, x, k, lin: q.lin, r, C, v, bod, pin, rych: RYCH[k], sl: true, poz: null, zp: null, cil: null, datum: +new Date(i.den * 864e5).toISOString().slice(0, 10).replaceAll('-', ''), min: () => { const [d, n] = minut(); return n + (d - i.den) * 1440 } };
      pin.onclick = () => ukazSpoj(f.m, f.q, f.x); tik(0); f.hod = setInterval(() => { if (F !== f) return clearInterval(f.hod); f.n = (f.n ?? 0) + 1; if (f.n % 15 === 0) dotaz(f); if (f.C && f.min() - f.t0 > f.C.st.at(-1)[1] + 90) return zrusVuz(); stavSpoje() }, 1000); dotaz(f) }
    const f = F; f.m = m; f.q = q; f.x = x; f.drz = true;
    otevri(() => { const h = el('h2', 'linN'), S = el('p'), Z = el('div'), T = el('div', 'cipy casy'), hl = tl('', () => sleduj(!F?.sl), 'hl'); hl.id = 'spojT'; S.id = 'spojS'; S.setAttribute('role', 'status'); Z.id = 'spojZ'; h.append(znak(q.lin), ' ', q.smer);
      T.append(...q.c.slice(0, 6).map(y => { const b = el('button', '', hod(y)); b.setAttribute('aria-pressed', y === x); b.style.setProperty('--k', barva(l)); b.onclick = () => ukazSpoj(m, q, y); return b }));
      Z.append(...f.C.st.map(([j]) => { const e = el('button', 'rad odj'); e.append(el('span', '', zast[j].n), el('b', 'za')); if (j === m.i) e.classList.add('tady'); e.onclick = () => ukazZast(zast[j]); return e }));
      O.append(h, S, akce(hl, tl(`${t('dopLin')} ${l[0]}`, () => linka(q.lin)), tl(t('spZpet'), () => ukazZast(m))), el('h3', '', t('spOdj')(m.n)), T, el('h3', '', t('dopZast')), Z, el('p', 'mal', t('spPozn'))) }, null, `spoj:${i.a}:${i.t0}:${i.den}`, () => ukazSpoj(m, q, x)); f.drz = false;
    ukazCestu(`s${i.a}`, [f.C.p], barva(l)); if (!stary) sleduj(true); else stavSpoje(); if (f.poz == null && !c.naZemi()) c.vyber(m); else c.nevyber()
  }
  function tik(dt) {
    const f = F; if (!f) return; if (f.cil != null) f.zp += (f.cil - f.zp) * (1 - Math.exp(-dt * .6)); else if (!ziva(f)) f.zp = null;
    const zi = ziva(f); let s = zi && f.ziva.mimo ? null : kdeMa(f.C, f.min() - f.t0 - (f.zp ?? 0), f.rych), xz = null, uh = null;
    if (zi && !f.ziva.mimo && f.ziva.s == null) { s = null; xz = [f.ziva.x, f.ziva.z] } else if (s != null) { if (f.zp != null && f.s != null && s < f.s && f.s - s < 120) s = f.s; xz = naCeste(f.C, s) } f.s = s;   // vůz necouvá, když se jen upřesní zpoždění
    const byl = f.poz; f.poz = xz ? 1 : null; f.xz = xz; f.v.g.visible = !!xz && f.k !== 'metro'; f.bod.visible = !!xz && !c.naZemi() && (f.k === 'metro' || c.cam.position.distanceTo(c.ov.target) > 800); if (!xz) { f.pin.style.visibility = 'hidden'; if (byl) c.znovu(); return }
    f.v.okna.emissiveIntensity = c.noc() ? 1.3 : 0; const [x, z] = xz, vys = (x, z) => (f.k === 'tram' || f.k === 'vlak' ? c.vyskaKoleje(x, z, f.k === 'vlak') : null) ?? c.vyska(x, z), y = vys(x, z);
    f.v.dily.forEach((d, i) => { const [a, b, q, w] = s == null ? [x, z - 2, x, z + 2] : [...naCeste(f.C, s - i * f.v.l - f.v.l * .75), ...naCeste(f.C, s - i * f.v.l - f.v.l * .25)]; const X = (a + q) / 2, Z = (b + w) / 2; d.position.set(X, vys(X, Z), Z); if (Math.hypot(q - a, w - b) > .5) d.rotation.y = Math.atan2(q - a, w - b); d.visible = s == null ? !i : !i || s - i * f.v.l > 0 }); f.bod.position.set(x, y + 3, z); f.bod.updateMatrixWorld();
    if (f.sl && !c.naZemi()) { const l = c.let_(), T = c.ov.target; if (l) { if (l !== f.let) f.sl = false, stavSpoje(); f.posl = null } else { f.let = null; if (f.posl) { f.tah = (f.tah ?? 0) * .97 + T.distanceTo(f.posl); if (f.tah > c.cam.position.distanceTo(T) * .06) { f.sl = false; f.tah = 0; stavSpoje() } } if (f.sl) { const e = dt ? 1 - Math.exp(-dt * 3) : 0, dx = (x - T.x) * e, dy = (y * c.vy() - T.y) * e, dz = (z - T.z) * e; T.x += dx; T.y += dy; T.z += dz; c.cam.position.x += dx; c.cam.position.y += dy; c.cam.position.z += dz; f.posl = T.clone() } } }
    const p = c.prom(x, y + (f.k === 'metro' ? 7 : 13), z), P = f.pin; if (p && p[1] > 60 && p[1] < innerHeight - 24 && (!c.naZemi() || Math.hypot(x - c.cam.position.x, z - c.cam.position.z) < 260)) { P.style.visibility = 'visible'; P.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-100%)` } else P.style.visibility = 'hidden'; c.znovu()
  }

  // ---------- panely ----------
  const slugy = new Map, slug = m => slugy.get(m); { const vid = {}; for (const m of mista) { const s = c.bezH(m.cs ?? m.n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); vid[s] = (vid[s] || 0) + 1; slugy.set(m, vid[s] > 1 ? s + '-' + vid[s] : s) } }
  const pidWeb = () => od(t('dopPid'), L() === 'cs' ? 'https://pid.cz/' : 'https://pid.cz/en/');
  function ukazZast(m) {
    m = m.vstup ?? m;
    if (m.molo) { c.pred(); otevri(() => O.append(el('h2', '', m[L()]), el('p', 'mal', katN('lod')), el('p', '', m['t' + L()[0]]), akce(tl(t('sem'), () => c.naMiste(m), 'hl'), c.zpetTl(), od(t('web'), m.web), tr(m))), null, 'molo:' + m.cs, () => ukazZast(m)); ukazLinku(-1); c.vyber(m); return c.hash('zastavka-' + slug(m)) }
    const vse = { on: false }; c.pred();
    otevri(() => { const B = el('div', 'tab'); B.append(el('p', '', t('dopNac'))); O.append(el('h2', '', m.n), el('p', 'mal', m.mody.map(katN).join(' · ')), el('h3', '', t('dopNej')), el('p', 'mal', t('dopKlep')), B, el('p', 'mal', t('dopRad') + (m.mody.includes('vlak') ? ' ' + t('dopVlak') : '')), akce(c.dojdu(m) && tl(t('sem'), () => c.naMiste(m), 'hl'), ...(m.mody.includes('metro') ? c.metro()?.tlac(m) ?? [] : []), c.zpetTl(), tr(m), pidWeb())); tabule(B, m.i, vse); obnovuj(B, m.i, vse) }, null, 'zast:' + m.i, () => ukazZast(m)); ukazLinku(-1); c.vyber(m); c.hash('zastavka-' + slug(m))
  }
  function linka(i) {
    const l = D.linky[i]; c.pred();
    otevri(() => { const h = el('h2', 'linN'), S = el('div'); h.append(znak(i), ' ', l[1] === 'metro' ? `Metro ${l[0]}` : `${t('dopLin')} ${l[0]}`); O.append(h, el('p', '', l[2]), el('p', 'mal', t('dopJizda')), akce(...(l[1] === 'metro' ? c.metro()?.tlac() ?? [] : []), tl(t('dopZpet'), () => prehled(), ''), c.zpetTl()), el('h3', '', t('dopZast')), S);
      const vypis = a => S.replaceChildren(...a.map(q => radek(KAT[l[1]][1], barva(l), zast[q].n, zast[q].dop.filter(x => x !== i && D.linky[x][1] === 'metro').map(x => 'Metro ' + D.linky[x][0]).join(', '), () => ukazZast(zast[q]))));
      rady([i]).then(r => { let n = []; for (const j of r.j) if (j[0] === i) { const a = [...new Set(j[2].filter((_, q) => !(q & 1)))]; if (a.length > n.length) n = a } const ost = zast.filter(m => m.dop.includes(i) && !n.includes(m.i)).map(m => m.i); if (S.isConnected) vypis([...n, ...ost]) }).catch(() => { if (S.isConnected) vypis(zast.filter(m => m.dop.includes(i)).map(m => m.i)) }) }, 'bDop', 'linka:' + i, () => linka(i)); c.docasne(null, l[1]); ukazLinku(i); c.hash('linka-' + l[0].toLowerCase()); const us = zast.filter(m => m.dop.includes(i)).map(m => [m.x, m.z]); if (us.length && !c.naZemi()) c.ukaz(us)
  }
  const pDop = () => {
    O.append(el('h2', '', t('doprava')), akce(...(c.metro()?.tlac() ?? [])), el('p', 'mal', t('dopP'))); const C = el('div', 'cipy');
    for (const k in KAT_DOP) { const n = mista.filter(m => m.mody.includes(k)).length; if (!n) continue; const b = el('button', '', `${katN(k)} ${n}`); b.style.setProperty('--k', KAT[k][0]); b.setAttribute('aria-pressed', zap.has(k)); b.onclick = () => { zap.has(k) ? zap.delete(k) : zap.add(k); b.setAttribute('aria-pressed', zap.has(k)); if (zap.has(k)) c.priblizit(); tecky() }; C.append(b) } O.append(C, el('h3', '', t('dopL')));
    for (const k in KAT_DOP) { const a = D.linky.map((_, i) => i).filter(i => D.linky[i][1] === k).sort(poradi); if (!a.length) continue; const d = el('div', 'linky'); d.setAttribute('aria-label', katN(k)); d.append(...a.map(i => znak(i, () => linka(i)))); if (k === 'bus') { const e = el('details'); e.append(el('summary', '', t('dopBus')(a.length)), d); O.append(e) } else O.append(el('p', 'mal', katN(k)), d) } O.append(el('p', 'mal', t('dopRad') + ' ' + t('dopVlak')))
  };
  const prehled = () => { otevri(pDop, 'bDop', 'bDop', prehled); ukazLinku(-1) };
  return {
    vrstva, rady, minut, mista: zast, vyjdi: m => c.naMiste(m), zast: ukazZast, prehled, konecLinky: () => { if (F?.drz) return; zrusVuz(); ukazLinku(-1) }, zavreno: () => { if (F?.poz) return; zrusVuz(); ukazLinku(-1) }, tik, spoj: () => F, ukazSpoj, odjezdy: async i => odjezdy(await rady(zast[i].dop), i),
    // čáry patří na mapu shora, ze země by metro svítilo skrz domy
    krok: zem => { G.visible = !zem },
    // okolí centra se právě načetlo: čáry a trasa vozu dostanou skutečné výšky a koleje
    okoli: () => { for (const k in site) { for (const m of site[k].children) m.geometry.dispose(), m.material.dispose(); G.remove(site[k]); delete site[k] } const f = F, i = vybI, l = chciL; if (f) f.C = cesta(R, f.a); const w = c.vybrane(); if (w?.dop && !c.dojdu(w) && !f && !c.naZemi()) c.leti(w); if (i === -1) return; vybI = -2; if (f && i === `s${f.a}`) ukazCestu(i, [f.C.p], barva(D.linky[f.lin])); else if (l >= 0) ukazLinku(l) },
    adresa: h => { if (h.startsWith('zastavka-')) { const m = mista.find(q => slug(q) === h.slice(9)); if (m) { ukazZast(m); c.leti(m); return true } } if (h.startsWith('linka-')) { const i = D.linky.findIndex(l => l[0].toLowerCase() === h.slice(6)); if (i >= 0) { linka(i); return true } } return false }
  }
}
