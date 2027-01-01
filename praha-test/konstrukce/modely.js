// Silniční konstrukce. Každá má dvě podoby z jednoho předpisu:
//   low-poly (stav(s) se s.det=false) – hlavní hmoty; všechny v jednom čtverci 2 km kreslí jediný příkaz
//   podrobná (s.det=true) – okna, římsy, portály; postaví se, až když je pod ní načtená podrobná dlaždice, a pak se zase uvolní
// Vnitřky tunelů (svit) mají vlastní světlo: nepadá na ně slunce ani stín a v noci jsou osvětlené.
// Zapojení: const ko = konstrukceMapy({ THREE, svet, U, r, znovu, oko, cam }); ko.obnov() ve čtvrtvteřinovém tiku za oko.obnov()
import { Dily, material } from '../budovy/dily.js';
import { STAVBY } from './seznam.js';
const BL = 2000, TL = 1000;
// tunely (vzd) a všechno v centru, které nemá dlaždice okolí, se podrobně staví podle vzdálenosti kamery; bez cam by stály podrobně pořád, proto ji předej
const CX = 2786, CZ = 2503, BLIZKO = 650;
export const konstrukceMapy = ({ THREE, svet, U, r, znovu, oko, cam }) => {
  const blizko = v => !v.b.vzd && (Math.abs(v.b.x) > CX || Math.abs(v.b.z) > CZ) ? oko.podrobna(v.k) : !cam || Math.hypot(cam.position.x - v.b.x, cam.position.y, cam.position.z - v.b.z) < (BLIZKO + (v.b.polomer || 0)) * (v.bl ? 1.12 : 1);
  const m = material(THREE, U), mS = new THREE.MeshBasicMaterial({ vertexColors: true, side: 2 }), K = new THREE.Group(), C = new Map, V = [], na = (a, b) => { const q = b.uhel * Math.PI / 180, c = Math.cos(q), s = Math.sin(q); return [b.x + a[0] * c - a[2] * s, a[1], b.z + a[0] * s + a[2] * c] }; svet.add(K); K.name = 'konstrukce';
  for (const b of STAVBY) {
    const s = new Dily(false); try { b.stav(s) } catch (e) { console.warn('model', b.id, e); continue } const k = Math.floor(b.x / BL) + '_' + Math.floor(b.z / BL), o = C.get(k) ?? C.set(k, { cx: (Math.floor(b.x / BL) + .5) * BL, cz: (Math.floor(b.z / BL) + .5) * BL, p: [], c: [], d: [], V: [] }).get(k), v = { b, o, k: Math.floor(b.x / TL) + '_' + Math.floor(b.z / TL), od: o.d.length, bl: null };
    for (let i = 0; i < s.p.length; i += 3) { const w = na([s.p[i], s.p[i + 1], s.p[i + 2]], b); o.p.push(w[0] - o.cx, w[1], w[2] - o.cz) } for (const x of s.c) o.c.push(x); for (const x of s.d) o.d.push(x); v.po = o.d.length; o.V.push(v); V.push(v) }
  for (const o of C.values()) { if (!o.d.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); g.setAttribute('druh', new THREE.Float32BufferAttribute(o.d, 1)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(o.d.length).map((_, i) => i), 1)); g.computeVertexNormals(); g.computeBoundingSphere(); const a = o.m = new THREE.Mesh(g, m); a.position.set(o.cx, 0, o.cz); a.castShadow = a.receiveShadow = true; a.name = 'konstrukce-zdalky'; K.add(a); o.p = o.c = o.d = null }
  // z low-poly celku vynechá stavby, které právě stojí podrobně
  const prekresli = o => { if (!o.m) return; const x = o.m.geometry.index; let n = 0; for (const v of o.V) if (!v.bl) for (let i = v.od; i < v.po; i++) x.array[n++] = i; x.needsUpdate = true; o.m.geometry.setDrawRange(0, n); o.m.visible = n > 0 };
  const zmena = () => { r.shadowMap.needsUpdate = true; znovu(2) }; zmena();
  return { V, obnov() { const Z = new Set, D = v => cam ? Math.hypot(cam.position.x - v.b.x, cam.position.z - v.b.z) - (v.b.polomer || 0) : 0; let st = 0; for (const v of cam ? V.filter(v => v.bl || D(v) < BLIZKO * 2 || !v.b.vzd).sort((a, b) => D(a) - D(b)) : V) { const a = !!blizko(v); if (a === !!v.bl) continue; if (a) { if (st++ > 5) { znovu(20); continue } const s = new Dily(true); v.b.stav(s); const q = v.bl = new THREE.Mesh(s.geom(THREE), v.b.svit ? mS : m); q.position.set(v.b.x, 0, v.b.z); q.rotation.y = -v.b.uhel * Math.PI / 180; q.castShadow = q.receiveShadow = !v.b.svit; q.name = v.b.id + (v.b.misto ? ' ' + v.b.misto : ''); K.add(q) } else { K.remove(v.bl); v.bl.geometry.dispose(); v.bl = null } Z.add(v.o) } for (const o of Z) prekresli(o); if (Z.size) zmena() }, stav: () => ({ vse: V.length, podrobne: V.filter(v => v.bl).length, celku: C.size }) };
};
