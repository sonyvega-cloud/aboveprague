// Co se děje v Praze: ukázka 12 akcí z kamhned.cz (projekt whereaction). Data se načtou až po otevření panelu.
const API = 'https://whereaction-ingest.sony-vega.workers.dev';
// Které zdroje se tu smí ukázat. Resident Advisor to ve svých podmínkách zakazuje, Ticketmaster nedovoluje předávat data dál, Cinema City a smsticket nejsou ověřené.
const ZDROJE = { goout: 'GoOut', llm: '', web: '' };
// kolik čeho v ukázce; z jednoho místa nejvýš jedna akce, známá místa mají přednost
const KOLIK = 12, KVOTY = [[['koncert'], 4], [['divadlo'], 3], [['klub'], 2], [['kino'], 1], [['deti'], 1], [['vystava', 'jine'], 1]];
const ZNAMA = /obecní dům|rudolfinum|národní divadlo|stavovské|státní opera|klementin|lucern|roxy|jazz dock|reduta|rock café|jatka|malostranská beseda|švandovo|světozor|lobkowic|sv\. mikuláš|španělská synagoga|veletržní|akropolis|karlín|studio dva|říše loutek|na zábradlí|hybernia|laterna|abc|dox|salmovský|šternberský|meetfactory/i;
const SK = {
  koncert: ['#d2493b', 'aNota', 'Koncerty', 'Concerts', ['concerts']], divadlo: ['#6b46b8', 'maska', 'Divadlo', 'Theatre', ['play']],
  kino: ['#1f5fd6', 'aFilm', 'Kino', 'Cinema', ['film']], klub: ['#c2418c', 'aKlub', 'Kluby a festivaly', 'Clubs & festivals', ['clubbing', 'festivals']],
  vystava: ['#0f7f78', 'aObraz', 'Výstavy', 'Exhibitions', ['exhibitions']], deti: ['#e08a00', 'aBalon', 'Pro děti', 'For kids', ['for_children']], jine: ['#5b6472', 'aHvezda', 'Ostatní', 'Other', []]
};
const KAM = {}; for (const k in SK) for (const c of SK[k][4]) KAM[c] = k;
const IKONY = {
  aNota: '<path d="M9 4l11-2v13a3.5 3.5 0 11-2.5-3.3V6.6L11.500 7.800V18A3.500 3.500 0 119 14.700z"/>', aFilm: '<path d="M3 4h18v16H3zm2 2v2h2V6zm0 5v2h2v-2zm0 5v2h2v-2zm12-10v2h2V6zm0 5v2h2v-2zm0 5v2h2v-2z"/>',
  aKlub: '<path d="M3 4h18l-8 9v6h4v2H7v-2h4v-6z"/>', aObraz: '<path d="M3 4h18v16H3zm3 3v10h12V7zm1.500 8.500l3-4 2 2.500 2-3 3 4.500z"/>', aBalon: '<path d="M12 2a6.500 7.500 0 011 14.900V22h-2v-5.100A6.500 7.500 0 0112 2z"/>', aHvezda: '<path d="M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z"/>'
};
const TX = {
  cs: { akce: 'Co se děje', akP: 'Výběr z toho, co v centru ještě začne. Celý program je na kamhned.cz.', akDnes: 'Dnes', akZitra: 'Zítra', akNac: 'Zjišťuju, co se děje…', akChyba: 'Program se teď nepovedlo načíst.', akZnovu: 'Zkusit znovu', akNic: 'Dnes už tu nic dalšího nezačíná. Mrkni na zítřek.', akNicZ: 'Na zítřek tu zatím nic nemám.', akVsech: 'Všechny akce', akPryc: 'Skrýt z mapy', akVse: 'Zpět na výběr', akZdarma: 'zdarma', akCena: 'vstupné', akVst: 'Vstupenky', akDetail: 'Podrobnosti', akZdroj: 'Zdroj', akOver: 'Program se mění, před cestou si ho ověř u pořadatele.', akCasy: 'Začátky' },
  en: { akce: 'What’s on', akP: 'A few picks still to come in the centre. The full programme is on kamhned.cz.', akDnes: 'Today', akZitra: 'Tomorrow', akNac: 'Checking what’s on…', akChyba: 'The programme could not be loaded right now.', akZnovu: 'Try again', akNic: 'Nothing else starts here today. Have a look at tomorrow.', akNicZ: 'Nothing here for tomorrow yet.', akVsech: 'All events', akPryc: 'Hide from the map', akVse: 'Back to the picks', akZdarma: 'free', akCena: 'admission', akVst: 'Tickets', akDetail: 'Details', akZdroj: 'Source', akOver: 'Programmes change, check with the organiser before you go.', akCasy: 'Starts' }
};
const denF = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Prague' }), hodF = new Intl.DateTimeFormat('cs-CZ', { timeZone: 'Europe/Prague', hour: 'numeric', minute: '2-digit' });
const den = (d = Date.now()) => denF.format(d), hod = d => hodF.format(d), http = u => typeof u === 'string' && /^https?:\/\//i.test(u) && !/goout\.net\/sale\//i.test(u) ? u : null;
const zitra = () => { const [r, m, d] = den().split('-').map(Number); return new Date(Date.UTC(r, m - 1, d + 1)).toISOString().slice(0, 10) };

export function pripojAkce(P) {
  const { THREE, T, IK, t, el, ikona, tl, od, tr, akce, radek, otevri, svet, cam, M } = P, B = P.tlacitko;
  Object.assign(T.cs, TX.cs); Object.assign(T.en, TX.en); Object.assign(IK, IKONY); B.textContent = t('akce');
  const D = {}; let kdy = 'dnes', zapnuto = false, stav = '', mista = [], body = null, vybM = null;
  const cs = () => P.L() === 'cs', nazev = k => SK[k][cs() ? 2 : 3], klic = q => q === 'dnes' ? den() : zitra();

  // ---------- data ----------
  const prevod = (f, dn) => {
    const p = f.properties || {}, g = f.geometry?.coordinates; if (!g || !p.title || !(p.source in ZDROJE) || !p.hasTime || p.permanent || ['cancelled', 'closed', 'soldout', 'postponed'].includes(p.status)) return null;
    const x = (g[0] - M.X0) * M.KX, z = -(g[1] - M.Y0) * M.KY; if (!Number.isFinite(x) || !Number.isFinite(z) || !P.vMape(x, z)) return null;
    const casy = (Array.isArray(p.slots) && p.slots.length ? p.slots : [p.start]).map(c => Date.parse(c)).filter(c => c > 0 && den(c) === dn).sort((a, b) => a - b); if (!casy.length) return null;
    return { id: p.id, n: p.title, k: KAM[p.category] ?? 'jine', x, z, misto: p.venue || '', ad: p.address || '', casy, stav: p.status, cena: [p.priceMin, p.priceMax], mena: p.currency, url: http(p.url), vst: http(p.ticketUrl), zdroj: p.source }
  };
  const nacti = async q => {
    const dn = klic(q), a = D[q]; if (a && a.dn === dn && Date.now() - a.cas < 6e5) return;
    const vem = async u => { const r = await fetch(API + u, { signal: AbortSignal.timeout?.(20000) }); if (!r.ok) throw Error(u + ' ' + r.status); return r.json() };
    // hotový soubor se přegenerovává po 20 minutách, takže krátce po půlnoci v něm může být ještě včerejšek
    let j = await vem(`/geo/${q === 'dnes' ? 'today' : 'tomorrow'}.geojson`); if (!j.generated || den(Date.parse(j.generated)) !== den()) j = await vem(`/events?day=${dn}`);
    const vid = new Set; D[q] = { dn, cas: Date.now(), a: (j.features || []).map(f => prevod(f, dn)).filter(e => e && !vid.has(e.id) && vid.add(e.id)) }
  };
  const slova = n => new Set(n.toLowerCase().split(/[^\p{L}\d]+/u).filter(w => w.length > 3)), stejna = (a, b) => { const A = slova(a.n), B = slova(b.n); let n = 0; for (const w of A) if (B.has(w)) n++; return n > 1 && n >= Math.min(A.size, B.size) * .6 };
  // jen to, co ještě nezačalo; když některý druh chybí, doplní se zbytkem, ať je jich pokud možno dvanáct
  const platne = () => { const d = D[kdy], ted = Date.now(); if (!d || d.dn !== klic(kdy)) return [];
    const a = d.a.filter(e => e.dal = e.casy.find(c => c >= ted)).sort((p, q) => ZNAMA.test(q.misto) - ZNAMA.test(p.misto) || p.dal - q.dal || p.n.localeCompare(q.n, 'cs')), v = [], po = {}, kde = e => Math.round(e.x / 25) + ',' + Math.round(e.z / 25), jde = e => !v.some(q => q.misto === e.misto || kde(q) === kde(e) || stejna(q, e)), dej = e => { v.push(e); po[e.k] = (po[e.k] || 0) + 1 };
    for (const [k, n] of KVOTY) { let m = 0; for (const e of a) if (m < n && k.includes(e.k) && jde(e)) dej(e), m++ } for (const e of a) if (v.length < KOLIK && (po[e.k] || 0) < 5 && jde(e)) dej(e); return v.sort((p, q) => p.dal - q.dal) };
  const cenaT = e => { const [a, b] = e.cena, m = !e.mena || /^czk$/i.test(e.mena) ? 'Kč' : e.mena.toUpperCase(); if (e.stav === 'free' || a === 0 && !b) return t('akZdarma'); if (a == null) return ''; return (b > a ? `${a}–${b}` : a) + ' ' + m };
  const casT = e => hod(e.dal ?? e.casy.at(-1));

  // ---------- značky na mapě: jedna pro každé místo ----------
  const bar = new THREE.Color, mat = (s, c) => new THREE.PointsMaterial({ size: s, sizeAttenuation: false, map: P.kruh, alphaTest: .5, depthTest: false, fog: false, ...c }), mO = mat(19, { color: '#fff' }), mV = mat(14, { vertexColors: true });
  const znacky = () => {
    if (body) { svet.remove(body); body.children[0].geometry.dispose(); body = null } mista = zapnuto ? platne().map(e => ({ k: e.id, x: e.x, z: e.z, y: P.chod(e.x, e.z), n: e.misto, e })) : []; if (vybM) vybM = mista.find(m => m.k === vybM.k) ?? null;
    if (mista.length) { const p = [], c = []; for (const q of mista) { p.push(q.x, q.y + 4, q.z); bar.set(SK[q.e.k][0]); c.push(bar.r, bar.g, bar.b) } const g = new THREE.BufferGeometry; g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); body = new THREE.Group; [mO, mV].forEach((q, i) => { const b = new THREE.Points(g, q); b.renderOrder = 9.2 + i / 10; b.frustumCulled = false; body.add(b) }); svet.add(body) } P.znovu()
  };
  const st = []; for (let i = 0; i < (P.mobil ? 14 : 28); i++) { const e = el('button', 'st mis'); e.append(el('i'), el('span')); e.onclick = () => e.m && ukazAkci(e.m.e); P.stitky.append(e); st.push(e) }
  P.SH.push(dej => {
    if (vybM && !document.getElementById('akD')) vybM = null; const z = P.zemR(), K = [], c = cam.position; mO.depthTest = mV.depthTest = z;
    if (zapnuto && !P.skr.has('mis')) for (const m of mista) { const dd = Math.hypot(m.x - c.x, m.z - c.z); if (z && dd > 260) continue; const s = P.prom(m.x, m.y + (z ? 6 : 9), m.z); if (s) K.push([m === vybM ? -1 : z ? dd : m.e.dal, m, s]) } K.sort((a, b) => a[0] - b[0]);
    st.forEach((e, i) => { const k = K[i]; if (!k) { e.style.visibility = 'hidden'; e.m = null; return } const m = k[1]; if (e.m !== m || e.l !== P.L()) { e.m = m; e.l = P.L(); const a = m.e, x = `${casT(a)} ${a.n}`; e.replaceChild(ikona(SK[a.k][1], SK[a.k][0]), e.firstChild); e.lastChild.textContent = x.length > 30 ? x.slice(0, 29) + '…' : x; e.s = e.offsetWidth } e.classList.toggle('on', m === vybM); dej(e, k[2], e.s, 30) })
  });
  P.KH.push((X, Y) => { if (!zapnuto) return null; let n = 22, v = null; for (const m of mista) { if (P.zemR() && Math.hypot(m.x - cam.position.x, m.z - cam.position.z) > 260) continue; const s = P.prom(m.x, m.y + 4, m.z), d = s ? Math.hypot(s[0] - X, s[1] - Y) : 1e9; if (d < n) { n = d; v = m } } return v && (() => ukazAkci(v.e)) });

  // ---------- panely ----------
  const O = P.obsah, rad = e => radek(SK[e.k][1], SK[e.k][0], e.n, [casT(e), e.misto, cenaT(e)].filter(Boolean).join(' · '), () => ukazAkci(e));
  const kLeti = (x, z, d) => { if (!P.zemR()) P.leti(new THREE.Vector3(x, P.chod(x, z) * P.vy(), z), d) };
  // kamera tak, aby byl vidět celý výběr
  const vsechny = () => { if (P.zemR() || !mista.length) return; const X = mista.map(m => m.x), Z = mista.map(m => m.z), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Z), d = Math.max(...Z), x = (a + b) / 2, z = (c + d) / 2; P.leti(new THREE.Vector3(x, P.chod(x, z) * P.vy(), z), Math.max(b - a, d - c) * (innerWidth < 700 ? 1.35 : 1.1) + 500, 0, 1) };
  const pAkce = () => {
    const cip = (q, n) => { const e = el('button', '', t(n)); e.style.setProperty('--k', 'var(--red)'); e.setAttribute('aria-pressed', kdy === q); e.onclick = () => prepni(q); return e }, c = el('div', 'cipy'); c.append(cip('dnes', 'akDnes'), cip('zitra', 'akZitra'));
    O.append(el('h2', '', t('akce')), el('p', 'mal', t('akP')), c); if (stav) { const s = el('p', '', t(stav)); s.setAttribute('role', 'status'); O.append(s) } else { const a = platne(); O.append(...a.length ? a.map(rad) : [el('p', '', t(kdy === 'dnes' ? 'akNic' : 'akNicZ'))]) }
    O.append(akce(stav === 'akChyba' && tl(t('akZnovu'), () => prepni(kdy), 'hl'), od(t('akVsech'), 'https://kamhned.cz/'), tl(t('akPryc'), () => { zapnuto = false; znacky(); P.zavri() })), el('p', 'mal', t('akOver')))
  };
  const prepni = async q => { kdy = q; const m = D[q]?.dn === klic(q); stav = m ? '' : 'akNac'; const jsem = () => kdy === q; znacky(); P.obnov(); try { await nacti(q); if (!jsem()) return; stav = '' } catch (e) { console.warn('akce', e); if (!jsem()) return; stav = m ? '' : 'akChyba' } znacky(); if (B.getAttribute('aria-pressed') === 'true') { P.obnov(); vsechny() } };
  const ukaz = () => { zapnuto = true; vybM = null; otevri(pAkce, B.id, 'akce', ukaz); prepni(kdy) };
  const sem = m => tl(t('sem'), () => { P.stopHra(); P.postav(m.x, m.z) }, 'hl'), zpetA = () => tl(t('akVse'), () => P.zpetNebo('akce', ukaz));
  const vyberM = e => { vybM = mista.find(m => m.e === e) ?? null; P.znovu() };
  function ukazAkci(e) {
    P.pamatuj(); otevri(() => { const c = cenaT(e), z = ZDROJE[e.zdroj]; const H = el('h2', '', e.n); H.id = 'akD'; O.append(H, el('p', 'mal', [nazev(e.k), e.misto, e.ad].filter(Boolean).join(' · ')));
      const f = el('div', 'cisla'), b = (x, y) => { const q = el('span'); q.append(el('b', '', x), y); f.append(q) }; b(casT(e), t(e.casy[0] && den(e.casy[0]) === den() ? 'akDnes' : 'akZitra')); if (c) b(c, t('akCena')); O.append(f);
      if (e.casy.length > 1) O.append(el('p', '', `${t('akCasy')}: ${e.casy.map(hod).join(', ')}`));
      O.append(akce(sem(e), e.url && od(z || t('akDetail'), e.url), e.vst && e.vst !== e.url && od(t('akVst'), e.vst), tr(e), zpetA()), el('p', 'mal', `${t('akZdroj')}: ${z ? z + ', ' : ''}kamhned.cz. ${t('akOver')}`)) }, null, 'ak:' + e.id, () => ukazAkci(e)); vyberM(e); kLeti(e.x, e.z, 420)
  }
  B.onclick = () => B.getAttribute('aria-pressed') === 'true' ? P.zavri() : ukaz();
  // co mezitím skončilo, z mapy po minutě zmizí
  setInterval(() => { if (zapnuto && !document.hidden) znacky() }, 60000);
  return { ukaz, stav: () => ({ zapnuto, stav, kdy, mist: mista.length, akci: platne().length, data: D }), mista: () => mista }
}
