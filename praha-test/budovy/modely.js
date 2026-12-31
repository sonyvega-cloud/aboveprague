// význačné budovy pro Above Prague; zapojení: const B = modely({THREE, svet, U, r, znovu, …}); při změně podrobných dlaždic B.obnov(Set čísel)
import { Dily, material } from './dily.js';
import { vit, tyn, tancici } from './stavby-1.js';
import { mostecka, prasna, radnice, klementinum, petrin, zizkov, metronom } from './stavby-2.js';
import { mikulas, mikulas2, loreta, jiri, petrpavel, ludmila, emauzy, staronova, spanelska } from './stavby-3.js';
import { muzeum, nd, rudolfinum, obecni, nadrazi, anna, hanava, vitkov } from './stavby-4.js';
import { most, vaclav, hus, kafka, zlata, lennon } from './stavby-5.js';
import { cyril, snezna, srdce, jakub, betlem, jezulatko, martin, tomas, salvator, frantisek, ignac, havel, karlin, strahov, maiselova, klausova, rotunda, karlov } from './stavby-6.js';
import { valdstejn, kinsky, cernin, schwarz, arcibiskup, toskana, gallas, zofin, hrad, stavovske, opera, vinohrady, umprum, novaradnice, jindrisska, malavez, zvon, smetana, cechuv, zeleznicni, manesuv, palackeho } from './stavby-7.js';
import { maj, kotva, labut, palladium, bata, koruna, novak } from './stavby-8.js';
export const STAVBY = [vit, tyn, tancici, mostecka, prasna, radnice, klementinum, petrin, zizkov, metronom, mikulas, mikulas2, loreta, jiri, petrpavel, ludmila, emauzy, staronova, spanelska, muzeum, nd, rudolfinum, obecni, nadrazi, anna, hanava, vitkov, most, vaclav, hus, kafka, zlata, lennon, cyril, snezna, srdce, jakub, betlem, jezulatko, martin, tomas, salvator, frantisek, ignac, havel, karlin, strahov, maiselova, klausova, rotunda, karlov, valdstejn, kinsky, cernin, schwarz, arcibiskup, toskana, gallas, zofin, hrad, stavovske, opera, vinohrady, umprum, novaradnice, jindrisska, malavez, zvon, smetana, cechuv, zeleznicni, manesuv, palackeho, maj, kotva, labut, palladium, bata, koruna, novak];
// původní jednoduché sochy a věže z praha.js, které modely nahrazují, se jen skryjí
function skryj(THREE, svet, pam) {
  const M = new THREE.Matrix4, v = new THREE.Vector3, nula = new THREE.Matrix4().makeScale(0, 0, 0), kolem = [[vaclav.x, vaclav.z, 8], [hus.x, hus.z, 8], [kafka.x, kafka.z, 7], [2303.7, -658.1, 12]];
  const veze = ['petrin', 'zizkov', 'metronom'].map(i => (pam || []).find(p => p.id === i)).filter(Boolean); let skryto = 0;
  svet.traverse(o => { if (o.isInstancedMesh && o.count >= 30 && o.count < 3000) { const blizko = []; let mostu = 0; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); v.setFromMatrixPosition(M); if (most.sochy.some(([x, z]) => Math.hypot(v.x - x, v.z - z) < 1.6)) { mostu++; blizko.push(i) } else if (kolem.some(([x, z, r]) => Math.hypot(v.x - x, v.z - z) < r)) blizko.push(i) } if (mostu < 20) return; for (const i of blizko) o.setMatrixAt(i, nula); o.instanceMatrix.needsUpdate = true; skryto += blizko.length }
    else if (o.isMesh && !o.isInstancedMesh && veze.some(p => Math.hypot(o.position.x - p.x, o.position.z - p.z) < .1)) { o.visible = false; skryto++ } }); return skryto
}
// odkud se na stavbu dívat ze země: [u, v] stanoviště a [u, v] cíl v ose stavby (nastaví pam.od, které praha.js už umí)
const OD = { loreta: [-20, -16, 6, 2], metronom: [-14, -38, 0, 0], muzeum: [-14, -112, 0, -40], mikulas: [-64, 10, -30, 1], anna: [-50, 9, -9, 0], emauzy: [-44, -36, -26, 0], obecni: [70, 6, 40, -3], nd: [-34, -84, -2, -48], rudolfinum: [10, 92, 0, 44], vitkov: [-112, 16, -62, -6], zlata: [-541, -1294.4, -470, -1295.6], ludmila: [-74, 8, -25, 0], klementinum: [69.5, 28, 69.5, 4.5], kafka: [12, 6.5, 0, 0], hanava: [14, -24, 0, 0] };
function stanoviste(pam) { for (const b of STAVBY) { const o = OD[b.id], p = o && (pam || []).find(q => q.id === b.id); if (!p) continue; const a = b.uhel * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = (u, v) => [b.x + u * c - v * s, b.z + u * s + v * c].map(v => Math.round(v * 10) / 10); p.od = [...w(o[0], o[1]), ...w(o[2], o[3])] } }
export function modely({ THREE, svet, pam, znovu, U, r }) {
  const skryto = skryj(THREE, svet, pam); stanoviste(pam);
  const m = material(THREE, U), SX = 5571.7158, SZ = 5005.35, TL = 500, NTX = 12, V = [];
  const sit = (b, det) => { const s = new Dily(det); b.stav(s); const a = new THREE.Mesh(s.geom(THREE), m); a.position.set(b.x, 0, b.z); a.rotation.y = -b.uhel * Math.PI / 180; a.castShadow = a.receiveShadow = true; a.name = b.id + (det ? '' : '-zdalky'); return a };
  for (const b of STAVBY) { const [sx, sz] = b.stred || [b.x, b.z], t = Math.floor((sx + SX / 2) / TL) + NTX * Math.floor((sz + SZ / 2) / TL), dal = sit(b, false); svet.add(dal); const p = (pam || []).find(q => q.id === b.id); if (p) { dal.geometry.computeBoundingBox(); p.h = Math.round((Math.max(dal.geometry.boundingBox.max.y, b.vrch || 0) - p.y) * 10) / 10 } V.push({ b, t, dal, bl: null }) }
  const zmena = () => { r.shadowMap.needsUpdate = true; znovu() }; zmena();
  return { V, skryto, obnov(dl) { let z = false; for (const v of V) { const a = dl.has(v.t); if (a === !v.dal.visible) continue; if (a) { v.bl ??= sit(v.b, true); svet.add(v.bl) } else svet.remove(v.bl); v.dal.visible = !a; z = true } if (z) zmena() } };
}
