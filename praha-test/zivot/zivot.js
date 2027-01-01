// Život v mapě Prahy: orloj, postavičky a kotvené lodě. Modely dělá kolega (figurky.js, lode.js), tady se jen staví, schovávají a hýbou.
// Mapa kreslí jen při změně, proto se hýbe jen to, co je blízko a v záběru, a po chvíli bez dotyku všechno usne.
import { Dily, material } from '../budovy/dily.js';
import { praha } from '../hodiny.js';
import { FIGURKY } from './figurky.js';
import { LODE } from './lode.js';
import { zvuk } from './zvuk.js';
import { NAPLAVKY, ZAHRADKY, TRH } from './naplavky.js';
import { PRIVOZY, PRISTAVISTE, polohaPrivozu } from './privozy.js';
import { naBrehu } from './chuze.js';
const R = Math.PI / 180, { floor, hypot, sin, cos, min, max, atan2 } = Math, hladce = f => f * f * (3 - 2 * f), usek = (t, a, b) => hladce(min(1, max(0, (t - a) / (b - a))));
// průběh tam a zpět 0..1..0 za jednu periodu; stoj = jaký díl periody se stojí
const prubeh = (t, p) => { const f = ((t / p.s + (p.faze || 0)) % 1 + 1) % 1, k = (1 - (p.stoj || 0)) / 2, st = (p.stoj || 0) / 2; return f < st ? 0 : f < st + k ? hladce((f - st) / k) : f < 2 * st + k ? 1 : 1 - hladce((f - 2 * st - k) / k) };
// zvony jsou vidět jen v otevřeném zvonovém patře, které má věž v podrobné podobě; proto ke každému patří stavba
const VEZ = { 'zvon-vit': 'vit', 'zvon-tyn': 'tyn', 'zvon-mikulas': 'mikulas', 'zvon-loreta': 'loreta', 'zvon-jindrisska': 'jindrisska' }, ZVONI = 42;
const SHORA = 2.5; // shora by lidé ve skutečné velikosti nebyli vidět
const VE_DNE = new Set(['malir', 'bubliny', 'slapadlo', 'skejtaci', 'drak', 'zamilovani']), ZA_SUCHA = VE_DNE;
// cyklistka jezdí po náplavce tam a zpět, mezi lavičkami u vody a schody u zdi
const CESTA = Array.from({ length: 25 }, (_, i) => { const q = naBrehu('rasin-sever', 786 + i * 10, 4); return [q.x, q.z] });

// ---------- orloj: apoštolové chodí každou celou od 9 do 23 (prague.eu) ----------
export const KONEC = 37;
export const predstaveni = d => { const t = new Date(praha(d)), h = t.getUTCHours(); return h < 9 || h > 23 ? -1 : t.getUTCMinutes() * 60 + d.getSeconds() + d.getMilliseconds() / 1000 };
// t = vteřin od začátku; vrací posuny a natočení jednotlivých dílů, apoštol stojí v okně necelé tři vteřiny
export const orlojV = t => { const o = usek(t, 2, 4) - usek(t, 29, 31); let k = 0; for (let i = 1; i < 6; i++) k += usek(t, 4 + i * 4, 5.3 + i * 4); k += usek(t, 31.2, 32); const mava = t > 32 && t < 36 ? Math.abs(sin((t - 32) / 4 * 3 * Math.PI)) : 0; return { okno: o, kolo: k, mava, hraje: t >= 0 && t < 31, kokrha: usek(t, 31.5, 32.3) - usek(t, 35.5, 36.5) } };

// hodinový ciferník: dvakrát I až XII, poledne nahoře, zlatá ruka oběhne jednou za den
export const cifernik = (g, h) => { const kr = (q, b) => { g.fillStyle = b; g.beginPath(); g.arc(256, 256, q, 0, 7); g.fill() }, Z = '#e0b04a', RI = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  kr(256, '#8a7350'); kr(244, Z); kr(228, '#22335c'); g.textAlign = 'center'; g.textBaseline = 'middle'; kr(176, '#3d7fb8'); g.fillStyle = '#c9743c'; g.beginPath(); g.arc(256, 256, 176, .35, Math.PI - .35); g.fill(); kr(66, '#4fa0c8');
  g.fillStyle = Z; g.font = '700 27px serif'; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; g.save(); g.translate(256 + sin(a) * 202, 256 - cos(a) * 202); g.rotate(a); g.fillText(RI[i % 12], 0, 0); g.restore() }
  g.lineWidth = 12; g.strokeStyle = Z; g.beginPath(); g.arc(256, 216, 108, 0, 7); g.stroke(); const a = (h - 12) / 12 * Math.PI, x = sin(a), y = -cos(a); g.lineWidth = 10; g.beginPath(); g.moveTo(256 - x * 46, 256 - y * 46); g.lineTo(256 + x * 172, 256 + y * 172); g.stroke(); g.fillStyle = '#f6d272'; g.beginPath(); g.arc(256 + x * 128, 256 + y * 128, 21, 0, 7); g.fill(); g.strokeStyle = '#8a5a20'; g.lineWidth = 4; g.stroke(); kr(14, Z) };

export function zivot({ THREE, svet, cam, U, r, chod, znovu, klid, mobil, pod, budovy, zemR, obdobi, noc, zed, hodiny }) {
  const m = material(THREE, U), koule = new THREE.Sphere, fr = new THREE.Frustum, mat = new THREE.Matrix4, SX = 5571.7158, SZ = 5005.35;
  const V = FIGURKY.map(f => ({ f, x: f.x, z: f.z, y: f.y ?? null, g: null, D: null, ziva: false, smer: f.id === 'cyklistka' ? f.uhel : null })), orl = V.find(v => v.f.id === 'orloj'), ZV = V.filter(v => VEZ[v.f.id]); for (const v of ZV) v.vez = budovy.V.find(q => q.b.id === VEZ[v.f.id]);
  const pevne = b => ({ b, t: floor((b.x + SX / 2) / 500) + 12 * floor((b.z + SZ / 2) / 500), dal: null, bl: null, akt: null }), L = LODE.map(pevne), B = [...L, ...[...NAPLAVKY, ...PRISTAVISTE, ...ZAHRADKY, TRH].map(pevne)];
  // trhy jsou v mapě v sobotu od 8 do 14 hodin
  const trh = () => { const t = new Date(hodiny()); return t.getUTCDay() === 6 && t.getUTCHours() >= 8 && t.getUTCHours() < 14 }, plati = (b, o) => (!b.obdobi || b.obdobi.includes(o)) && (b.den !== 'sobota' || trh());
  const P = PRIVOZY.map(b => ({ b, g: null, bl: null, dal: null, ziva: false, ...polohaPrivozu(b, 0) }));
  const plav = (p, t) => { const q = polohaPrivozu(p.b, t); p.x = q.x; p.z = q.z; p.smer = q.uhel; p.g.position.set(q.x, q.y, q.z); p.g.rotation.set(q.naklon * R, -q.uhel * R, 0, 'YXZ') };
  let cas = 0, posl = 0, pohled = null, dotek = performance.now(), ema = 16, spi = 0, demo = null, minuta = -1, ruka = null, zkus = false, stiny = false, lodZ = null;
  for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']) addEventListener(e, () => { dotek = performance.now() }, { passive: true, capture: true });

  const postav = v => {
    const { f } = v, g = v.g = new THREE.Group(), D = v.D = {}; v.y ??= chod(f.x, f.z); g.name = 'zivot-' + f.id; g.position.set(f.x, v.y, f.z); g.rotation.y = -(f.uhel || 0) * R;
    for (const [jm, d] of Object.entries(f.dily)) { const s = new Dily(true); d.stav(s); const o = new THREE.Mesh(s.geom(THREE), m); o.castShadow = f.id !== 'cyklistka' && f.id !== 'slapadlo'; o.position.set(...(d.osa || [0, 0, 0])); o.userData.osa = o.position.clone(); D[jm] = o }
    for (const [jm, d] of Object.entries(f.dily)) (d.rodic ? D[d.rodic] : g).add(D[jm]);
    if (f.id === 'bubliny') { v.bub = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: '#dff1ff', transparent: true, opacity: .42, roughness: .05, metalness: .1, emissive: '#9ec8ff', emissiveIntensity: .25, depthWrite: false }), 14); v.bub.frustumCulled = false; g.add(v.bub) }
    poza(v, 0); svet.add(g) };
  const vel = v => { const k = v.f.pevne || zemR() ? 1 : SHORA; v.g.scale.set(k, v.f.pevne ? 1 : k / svet.scale.y, k); v.k = k };
  const bM = new THREE.Matrix4, bP = new THREE.Vector3, bQ = new THREE.Quaternion, bS = new THREE.Vector3;
  // úder padne v krajní poloze houpání; zvuk má jen to, co si člověk sám pustil, celé hodiny jsou potichu
  const zv = zvuk();
  const zni = (v, t, sl) => { for (const [i, p] of v.f.pohyb.entries()) { if (!/^zvon/.test(p.dil)) continue; const n = floor(2 * (t / p.s + (p.faze || 0))), b = (v.takt ??= {})[i]; v.takt[i] = n; if (b != null && n === b + 1 && sl > .25) zv.zvon(v.f.id, p.dil, sl) } };
  const zniO = T => { const n = T >= 1 && T < 30 ? floor(T / .9) : -1; if (n > 0 && n !== orl.takt) zv.smrtka(); orl.takt = n; const k = T >= 32.2 && T < 35; if (k && !orl.krak) zv.kohout(); orl.krak = k };
  // jak silně se zvon houpe, 0 až 1: na přání z tlačítka, jinak v celou od 7 do 22 hodin
  const nahlas = s => usek(s, 0, 4) - usek(s, ZVONI - 9, ZVONI);
  const sila = v => { if (v.chci != null) { const s = (performance.now() - v.chci) / 1000; if (s < ZVONI) return max(1e-4, nahlas(s)); v.chci = null } if (klid) return 0; const d = new Date(Date.now() + Z.posunO), t = new Date(praha(d)), h = t.getUTCHours(), s = t.getUTCMinutes() * 60 + d.getSeconds(); return h >= 7 && h <= 22 && s < ZVONI ? max(1e-4, nahlas(s)) : 0 };
  function poza(v, t, sl = v.vez ? sila(v) : 1) {
    const { f, D } = v, jeO = v === orl, T = jeO ? casO() : -1, o = jeO ? orlojV(T) : null;
    if (v.vez && v.chci != null) zni(v, t, sl); if (jeO && demo !== null) zniO(T);
    for (const q of Object.values(D)) { q.rotation.set(0, 0, 0); q.position.copy(q.userData.osa) }
    for (const p of f.pohyb || []) { if (jeO && (!o.hraje || /^(okenko|kolo|kohout)/.test(p.dil)) || f.id === 'cyklistka' && /^kolo/.test(p.dil)) continue; const h = (p.od + (p.do - p.od) * prubeh(t, p)) * sl; if (p.posun) D[p.dil].position[p.osa] += h; else D[p.dil].rotation[p.osa] += (p.osa === 'y' ? -h : h) * R }
    if (jeO) { D.okenko_l.position.z += 1.28 * o.okno; D.okenko_p.position.z -= 1.28 * o.okno; for (const q of ['kolo_l', 'kolo_p']) { D[q].visible = o.okno > 0 || o.kolo % 6 > 0; D[q].rotation.y = o.kolo * 60 * R } D.kohout_kridlo_l.rotation.x = -75 * R * o.mava; D.kohout_kridlo_p.rotation.x = 75 * R * o.mava; D.kohout_hlava.rotation.z = 24 * R * o.kokrha }
    if (f.id === 'cyklistka') jed(v, t); if (f.id === 'slapadlo') { const a = t * .8 / 14; v.x = f.x + 14 * cos(a); v.z = f.z + 14 * sin(a); v.g.position.set(v.x, v.y + .03 * sin(t * 1.3), v.z); v.g.rotation.y = -a - Math.PI / 2 }
    if (v.bub) for (let i = 0; i < 14; i++) { const s = 6, u = ((t / s + i / 14) % 1 + 1) % 1, n = i * 2.4; bP.set(1 + u * (1.6 + sin(n)) + .1 * sin(t + n), 1.9 + u * 2.4 + .1 * cos(t * 1.3 + n), (cos(n) * .5) + u * 1.6 * sin(n * 1.7)); bS.setScalar((.07 + .07 * (i % 4) / 3) * min(1, u * 8) * (u > .96 ? 0 : 1)); v.bub.setMatrixAt(i, bM.compose(bP, bQ, bS)); v.bub.instanceMatrix.needsUpdate = true } }
  const DEL = []; let del = 0; for (let i = 1; i < CESTA.length; i++) { const d = hypot(CESTA[i][0] - CESTA[i - 1][0], CESTA[i][1] - CESTA[i - 1][1]); DEL.push(d); del += d }
  const naCeste = s => { let i = 0; while (i < DEL.length - 1 && s > DEL[i]) s -= DEL[i++]; const u = s / DEL[i], [a, b] = CESTA[i], [c, d] = CESTA[i + 1]; return [a + (c - a) * u, b + (d - b) * u, atan2(d - b, c - a)] };
  function jed(v, t) { const J = del / 3.4, O = 2.4, c = ((t % (2 * (J + O))) + 2 * (J + O)) % (2 * (J + O)), zpet = c >= J + O, q = zpet ? c - J - O : c, s = min(q, J) * 3.4, [x, z, u] = naCeste(zpet ? del - s : s), ot = q > J ? hladce((q - J) / O) * Math.PI : 0; v.x = x; v.z = z; v.g.position.set(x, chod(x, z), z); v.smer = (u + (zpet ? Math.PI : 0) + ot) / R; v.g.rotation.y = -(u + (zpet ? Math.PI : 0) + ot); const w = -(s / .34) % (2 * Math.PI); v.D.kolo_p.rotation.z = v.D.kolo_z.rotation.z = w }

  // vteřiny od začátku představení: buď na přání z tlačítka, nebo podle skutečné celé hodiny
  const casO = () => { if (demo !== null) { const t = (performance.now() - demo) / 1000; if (t < KONEC) return t; demo = null } const t = predstaveni(new Date(Date.now() + Z.posunO)); return t >= 0 && t < KONEC && !klid ? t : -1 };
  const lod = (b, det) => { const s = new Dily(det); b.stav(s); const o = new THREE.Mesh(s.geom(THREE), m); o.position.set(b.x, 0, b.z); o.rotation.y = -(b.uhel || 0) * R; o.castShadow = o.receiveShadow = true; o.name = 'lod-' + b.id; return o };
  const volno = v => { const a = cam.position, d = hypot(v.x - a.x, v.z - a.z); for (let s = 3; s < d - 7; s += 2) if (zed(a.x + (v.x - a.x) * s / d, a.z + (v.z - a.z) * s / d)) return false; return true };
  const Z = { V, L, P, trh: () => trh() ? B.at(-1).b : null, posunO: 0, zkus: a => { zkus = a }, zive: () => V.filter(v => v.ziva).map(v => v.f.id), videt: () => V.filter(v => v.g?.visible).map(v => v.f.id), casO, cas: () => cas,
    pripojRucku: f => { ruka = f }, zvuk: zv, ticho: () => { for (const q of ZV) q.chci = null }, orloj: () => { Z.ticho(); demo = performance.now() + 1500; dotek = performance.now(); spi = 0 },
    ZV, zvon: v => { Z.ticho(); demo = null; v.takt = null; v.chci = performance.now() + 1200; dotek = performance.now(); spi = 0 },
    nabidka: () => { const o = obdobi(); return V.filter(v => v !== orl && !v.vez && !v.f.pevne && v.f.id !== 'zamilovani-tresen' && (!v.f.obdobi || v.f.obdobi.includes(o)) && !(noc() && VE_DNE.has(v.f.id)) && !/^straz-p/.test(v.f.id)) },
    // čtyřikrát za vteřinu: co má být vidět, v jaké velikosti a co se smí hýbat
    obnov(dl) {
      const na = zemR(), o = obdobi(), n = noc(), mokro = (U.kape?.value ?? 0) > .3, c = cam.position, vy = svet.scale.y; let z = false; fr.setFromProjectionMatrix(mat.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      for (const v of V) { const { f } = v, je = v === orl, d = hypot(v.x - c.x, v.z - c.z, na ? 0 : c.y - (v.y ?? 15) * vy), zv = v.vez, lim = zv ? na ? 500 : 900 : je ? na ? 260 : 800 : na ? 220 : f.pevne ? 480 : 1000, bylo = !!v.g?.visible, ma = (!zv || !zv.dal.visible) && (!f.obdobi || f.obdobi.includes(o)) && !(n && VE_DNE.has(f.id)) && !(mokro && (ZA_SUCHA.has(f.id) || f.skupina === 'naplavka' && f.pevne)) && d < lim * (bylo ? 1.1 : 1);
        if (ma !== bylo) { if (ma) { if (!v.g) postav(v); v.g.visible = true; vel(v) } else v.g.visible = false; z = true } else if (ma && pohled !== na) vel(v), z = true;
        v.ziva = false; if (zv && v.g && (!ma || d > 560 || !sila(v)) && v.hral) { v.hral = false; poza(v, cas, 0); znovu() } if (!ma || d > (zv ? na ? 320 : 560 : je ? na ? 110 : 420 : na ? 120 : 520)) continue; koule.center.set(v.x, (v.y + (je ? 11 : zv ? 4 : 1.5)) * vy, v.z); koule.radius = (f.id === 'drak' ? 5 : 3) * v.k + (je ? 4 : zv ? 9 : 0); v.ziva = fr.intersectsSphere(koule) && (zv ? sila(v) > 0 : !na || volno(v)) }
      for (const p of P) { const d = hypot(p.x - c.x, p.z - c.z, na ? 0 : c.y - 8 * vy), je = (!p.b.obdobi || p.b.obdobi.includes(o)) && !n && d < (na ? 900 : 2200), bylo = !!p.g?.visible; if (je && !p.g) { p.g = new THREE.Group(); p.g.name = p.b.id; svet.add(p.g); plav(p, cas) } if (je !== bylo) { if (p.g) p.g.visible = je; z = true } p.ziva = false; if (!je) continue;
        const bl = d < (na ? 260 : 600); if (bl !== p.blizko) { p.blizko = bl; const k = bl ? 'bl' : 'dal', s = p[k] ?? (() => { const s = new Dily(bl); p.b.stav(s); const q = new THREE.Mesh(s.geom(THREE), m); p.g.add(q); return p[k] = q })(); if (p.bl) p.bl.visible = bl; if (p.dal) p.dal.visible = !bl; s.visible = true; znovu() } koule.center.set(p.x, 9 * vy, p.z); koule.radius = 9; p.ziva = d < (na ? 320 : 900) && fr.intersectsSphere(koule) }
      // podrobné úseky se staví po jednom, ať se kamera nezadrhne
      let novy = 1; lodZ = null; for (const q of B) { if (!plati(q.b, o)) { if (q.akt) svet.remove(q.akt), q.akt = null, z = true; continue } const a = dl.has(q.t) && (q.bl || novy-- > 0), n = a ? q.bl ??= lod(q.b, true) : q.dal ??= lod(q.b, false); if (n !== q.akt) { if (q.akt) svet.remove(q.akt); svet.add(n); q.akt = n; z = true } if (na && a && q.b.H) { const d = hypot(q.b.x - c.x, q.b.z - c.z); if (d < 140) { koule.center.set(q.b.x, 8, q.b.z); koule.radius = 28; if (fr.intersectsSphere(koule)) (lodZ ??= []).push(q) } } }
      pohled = na; const mi = floor(hodiny() / 60000); if (ruka && mi !== minuta && (minuta < 0 || orl.g?.visible)) { minuta = mi; ruka(hodiny() / 36e5 % 24); znovu() }
      if (z) { r.shadowMap.needsUpdate = true; znovu() } },
    // každý snímek smyčky; kreslit si řekne jen v taktu, který zařízení zvládá
    tik(now, dt) {
      if (document.hidden || pod()) return; const hraje = orl.ziva && casO() >= 0; if (orl.g && Z.hralo && !hraje) { poza(orl, cas); znovu() } if (hraje !== !!Z.hralo) document.body.classList.toggle('orloj', hraje && zemR()); Z.hralo = hraje;
      const zvoni = ZV.some(v => v.ziva && v.chci != null), neco = lodZ || P.some(p => p.ziva) || V.some(v => v.ziva && v !== orl); if (!hraje && !zvoni && (klid || !neco || now - dotek > (mobil ? 6e4 : 18e4)) || now < spi) { ema = 16; return }
      ema += (min(400, dt * 1000) - ema) * .06; if (!zkus) { if (ema > 130 && !hraje && !zvoni) { spi = now + 2e4; return } }
      const takt = (zemR() ? 33 : 50) * (ema > 45 && !zkus ? 2 : 1); if (now - posl < takt - 5) return; if (!klid) cas += min(.25, (now - posl) / 1000); posl = now;
      if (!klid) for (const p of P) if (p.ziva) plav(p, cas);
      for (const v of V) if (v.ziva && !(klid && v !== orl && v.chci == null)) { if (v.vez) v.hral = true; poza(v, cas) } if (lodZ && !klid) for (const q of lodZ) { const f = q.b.x; q.akt.position.y = .035 * sin(cas * .9 + f); q.akt.rotation.x = .004 * sin(cas * .7 + f * 2) } znovu(1) } };
  return Z
}
