// Vyšehradský tunel: terén je jen výšková mapa, proto by silnice s kolejemi skončila ve skále.
// Kolem tunelu se v podrobné dlaždici terén vyřízne a nahradí jemnou záplatou (skála nad tubusem, zářez před portály),
// dovnitř přijde tubus a na oba konce portály podle fotek na Wikimedia Commons (Vyšehrad tunnel, 1905, zhruba 35 m).
// Chůze, koleje i tramvaje berou výšku z chod(), takže tunelem projdou samy. Zdálky (hrubý terén) se nic nemění.
const N = [-63.6, 2095.6], C = [-55.8, 2109.2], S = [-55.7, 2132.5], HW = 4.9, ZED = 1.9, KRAJ = 16, SIT = 5, SKALA = [-58, 2113];
const lerp = (a, b, t) => a + (b - a) * t, hlad = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) };

export function tunel({ THREE, mergeGeometries, zem, M }) {
  const { SX, SZ, TL, NTX, GX } = M;
  // osa po metru, s = metry od severního portálu, na koncích rovně dál
  const O = []; { const q = []; for (let i = 0; i <= 200; i++) { const t = i / 200, a = (1 - t) ** 2, b = 2 * t * (1 - t), c = t * t; q.push([a * N[0] + b * C[0] + c * S[0], a * N[1] + b * C[1] + c * S[1]]) } let s = 0; O.push([...q[0], 0]); for (let i = 1; i <= 200; i++) { s += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); if (i % 5 === 0) O.push([...q[i], s]) } }
  const DL = O[O.length - 1][2], sm = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }, tN = sm(N, C), tS = sm(C, S);
  const bod = s => { if (s <= 0) return [N[0] + tN[0] * s, N[1] + tN[1] * s, ...tN]; if (s >= DL) return [S[0] + tS[0] * (s - DL), S[1] + tS[1] * (s - DL), ...tS]; let i = 1; while (O[i][2] < s) i++; const a = O[i - 1], b = O[i], t = (s - a[2]) / (b[2] - a[2]), d = s / DL, k = [lerp(tN[0], tS[0], d), lerp(tN[1], tS[1], d)], l = Math.hypot(...k); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), k[0] / l, k[1] / l] };
  // [s, d]: d kladné je k řece; mimo okolí tunelu null
  const lok = (x, z) => { if (x < -100 || x > -30 || z < 2070 || z > 2160) return null; const a = (x - N[0]) * tN[0] + (z - N[1]) * tN[1]; if (a < 0) return [a, (x - N[0]) * -tN[1] + (z - N[1]) * tN[0]]; const b = (x - S[0]) * tS[0] + (z - S[1]) * tS[1]; if (b > 0) return [DL + b, (x - S[0]) * -tS[1] + (z - S[1]) * tS[0]];
    let m = 1e9, r = null; for (let i = 1; i < O.length; i++) { const p = O[i - 1], q = O[i], l = q[2] - p[2], tx = (q[0] - p[0]) / l, tz = (q[1] - p[1]) / l, u = Math.min(l, Math.max(0, (x - p[0]) * tx + (z - p[1]) * tz)), D = Math.hypot(x - p[0] - tx * u, z - p[1] - tz * u); if (D < m) { m = D; r = [p[2] + u, Math.sign((x - p[0]) * -tz + (z - p[1]) * tx) * D] } } return r };
  const y0 = zem(...bod(-KRAJ + 1)), y1 = zem(...bod(DL + KRAJ - 2)), cesta = s => lerp(y0, y1, Math.min(1, Math.max(0, s / DL)));
  const klenba = (d, r) => Math.abs(d) < r ? ZED + Math.sqrt(r * r - d * d) : ZED - (Math.abs(d) - r) * 5;
  const zarez = (x, z, [s, d]) => { const g = zem(x, z), c = cesta(s), q = s < 0 ? -s : s - DL, a = Math.abs(d); if (q > KRAJ || a > 8.5) return g; return lerp(c, g, Math.max(hlad(5.8, 8.5, a), hlad(KRAJ - 4, KRAJ, q))) };
  // povrch, který je vidět shora: nad tubusem skála, před portály zářez
  const povrch = (x, z) => { const l = lok(x, z); if (!l) return zem(x, z); return l[0] >= 0 && l[0] <= DL ? Math.max(zem(x, z), cesta(l[0]) + klenba(l[1], HW + .8) + .4) : zarez(x, z, l) };
  // kudy se chodí a jezdí
  const vyska = (x, z) => { const l = lok(x, z); if (!l) return zem(x, z); return l[0] >= 0 && l[0] <= DL ? Math.abs(l[1]) < HW + .3 ? cesta(l[0]) : zem(x, z) : zarez(x, z, l) };
  // stěny tubusu pro chůzi; undefined = rozhodne mapa stěn
  const zed = (x, z) => { const l = lok(x, z); if (!l || l[0] < -1 || l[0] > DL + 1) return; const a = Math.abs(l[1]); return a < HW - .4 ? false : a < HW + 2.5 ? true : undefined };
  const uvnitr = (x, z) => { const l = lok(x, z); return !!l && l[0] > -2 && l[0] < DL + 2 && Math.abs(l[1]) < HW + 2 };
  // čtverce terénu 4 × 4 m, které nahrazuje záplata
  const pole = new Set; for (let j = 1140; j < 1165; j++) for (let i = 670; i < 690; i++) { let je = false; for (let a = 0; a <= 4 && !je; a++) for (let b = 0; b <= 4 && !je; b++) { const x = (i + a / 4) * 4 - SX / 2, z = (j + b / 4) * 4 - SZ / 2; const l = lok(x, z); je = Math.abs(povrch(x, z) - zem(x, z)) > .01 || !!l && l[0] >= 0 && l[0] <= DL && Math.abs(l[1]) < 6.6 } if (je) pole.add(j * GX + i) }
  const TD = (((N[0] + SX / 2) / TL | 0) + NTX * ((N[1] + SZ / 2) / TL | 0));
  // koleje v datech končí u portálů, tady se spojí (stejný zápis jako d/koleje.bin)
  const spoj = (a, b, c) => { const p = [0]; for (let i = 0; i <= 14; i++) { const t = i / 14, u = (1 - t) ** 2, v = 2 * t * (1 - t), w = t * t; p.push(u * a[0] + v * c[0] + w * b[0], u * a[1] + v * c[1] + w * b[1]) } return p };
  const koleje = [spoj([-62.2, 2094.5], [-53.9, 2132], [-53.9, 2109]), spoj([-64.9, 2097], [-57.5, 2131.9], [-57.5, 2110])];

  // ---------- vzhled ----------
  const KAM = '#94826c', KA2 = '#83725c', SV = '#bfb098', TM = '#2b2622', kamM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, side: 2 }), tubM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: 2, emissive: '#ffb866', emissiveIntensity: .05 }), svM = new THREE.MeshBasicMaterial({ color: '#ffe2ad', fog: false });
  const bar = new THREE.Color, obarvi = (g, c) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); const n = g.attributes.position.count, a = new Float32Array(n * 3); bar.set(c); for (let i = 0; i < n; i++) a.set([bar.r, bar.g, bar.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g };
  const oblouk = (T, r, y, x = 0, dole = 0) => { T.moveTo(x - r, dole); T.lineTo(x - r, y); T.absarc(x, y, r, Math.PI, 0, true); T.lineTo(x + r, dole); T.lineTo(x - r, dole); return T };
  // portál v místních souřadnicích: x doprava při pohledu na portál, y nahoru od vozovky, z ven ze skály
  const portal = sever => { const HV = HW - .14;
    const G = [], kv = (w, h, d, x, y, z, c = KAM) => G.push(obarvi(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), c)), tah = (T, h, z, c) => G.push(obarvi(new THREE.ExtrudeGeometry(T, { depth: h, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, z), c));
    const obd = (a, b, c, d) => new THREE.Shape([new THREE.Vector2(a, b), new THREE.Vector2(c, b), new THREE.Vector2(c, d), new THREE.Vector2(a, d)]);
    const okno = (x, y, z, r, h, naX) => { const g = new THREE.ExtrudeGeometry(oblouk(new THREE.Shape, r, h - r), { depth: .12, bevelEnabled: false, curveSegments: 6 }); if (naX) g.rotateY(naX * Math.PI / 2); G.push(obarvi(g.translate(x, y, z), TM)) };
    // čelní zeď s otvorem
    { const T = new THREE.Shape; T.moveTo(-7.4, -1); T.lineTo(-HV, -1); T.lineTo(-HV, ZED); T.absarc(0, ZED, HV, Math.PI, 0, true); T.lineTo(HV, -1); T.lineTo(7.4, -1); T.lineTo(7.4, 9.5); T.lineTo(-7.4, 9.5); tah(T, 2.4, -1.4, KAM) }
    // klenáky
    for (let i = 0; i < 17; i++) { const a = i * Math.PI / 17, b = (i + 1) * Math.PI / 17, T = new THREE.Shape, r = HW - .17, R = HW + (i === 8 ? 1.1 : .8); T.moveTo(Math.cos(a) * r, ZED + Math.sin(a) * r); T.lineTo(Math.cos(a) * R, ZED + Math.sin(a) * R); T.lineTo(Math.cos(b) * R, ZED + Math.sin(b) * R); T.lineTo(Math.cos(b) * r, ZED + Math.sin(b) * r); tah(T, .3, 1, i % 2 ? SV : '#aea08a') } for (const s of [-1, 1]) kv(.84, ZED, .3, s * (HW + .25), 0, 1.15, SV);
    // ochoz na krakorcích
    const n = sever ? 9 : 8, sir = 13.4 / n, yd = sever ? 7.7 : 7.5; { const T = obd(-6.9, yd, 6.9, 9.5); for (let i = 0; i < n; i++) T.holes.push(oblouk(new THREE.Path, sir * .34, yd + .85, -6.7 + sir * (i + .5), yd + .02)); tah(T, sever ? .8 : 1, 1, KA2); for (let i = 0; i <= n; i++) kv(.34, .5, .55, -6.7 + sir * i, yd - .5, 1.27, KA2) }
    kv(14.2, .3, sever ? 2.6 : 2.9, 0, 9.5, .85, SV);
    if (sever) { for (let i = 0; i < 8; i++) { const x = -6.2 + i * 12.4 / 7; kv(.95, .95, .7, x, 9.8, 1.45); kv(1.1, .16, .85, x, 10.75, 1.45, SV) } kv(2.6, 1.5, .9, 0, 9.8, 1.4); kv(1.5, .7, .9, 0, 11.3, 1.4); kv(1.8, .18, 1.1, 0, 12, 1.4, SV); kv(1.3, 1.3, .1, 0, 10, 1.9, SV) }
    else for (let i = 0; i <= n; i++) G.push(obarvi(new THREE.CylinderGeometry(.5, .5, .3, 12).rotateX(Math.PI / 2).translate(-6.7 + sir * i, 9.75, 2.25), SV));
    const vez = (x, z, r, h, m, dole = -7) => { G.push(obarvi(new THREE.CylinderGeometry(r, r * 1.06, h - dole, 14).translate(x, (h + dole) / 2, z), KAM), obarvi(new THREE.CylinderGeometry(r + .28, r + .1, .7, 14).translate(x, h + .1, z), KA2)); for (let i = 0; i < m; i++) { const a = i / m * Math.PI * 2; G.push(obarvi(new THREE.BoxGeometry(r * 2.1 / m * 1.7, .8, .4).translate(0, h + .8, r + .05).rotateY(a).translate(x, 0, z), i % 2 ? KAM : '#9d8b74')) } };
    // stupňovitá zeď podél silnice, 1 m silná: [z od, z do, výška]
    const schody = (x, A) => { for (const [a, b, h] of A) { kv(1, h + 7, b - a, x, -7, (a + b) / 2); kv(1.25, .22, b - a + .2, x, h, (a + b) / 2, SV) } };
    if (sever) { // k řece dvě věže, ke skále stupňovitá zeď
      vez(8.9, .1, 3.3, 7.9, 9); vez(6.7, -.3, 1.35, 12.6, 7, 0); kv(1.1, 2.2, .3, 7.9, 0, 3.25, TM); G.push(obarvi(new THREE.CylinderGeometry(.5, .5, .3, 12).rotateX(Math.PI / 2).translate(7.9, 3.6, 3.28), TM)); okno(10, 2.2, 3.1, .42, 1.8); okno(6.7, 10.2, 1.05, .28, 1.1);
      schody(-8, [[.8, 2.4, 10.6], [2.4, 4.6, 7.6], [4.6, 6, 9], [6, 7.2, 4.6], [7.2, 8.2, 3]]); okno(-7.5, 3.4, 3.5, .7, 3, 1) }
    else { vez(-8.1, .7, 1.9, 11.6, 8); okno(-8.1, 8.6, 2.65, .3, 1.2); okno(-9.95, 8.6, .7, .3, 1.2, -1);
      schody(-8.1, [[2, 7, 4.6], [7, 8.4, 6.6], [8.4, 9.6, 4.4], [9.6, 10.8, 2.6], [10.8, 12, 1.2]]); for (const z of [3.1, 4.5, 5.9]) { okno(-7.66, 1.7, z, .38, 1.7, 1); okno(-8.54, 1.7, z, .38, 1.7, -1) } }
    return mergeGeometries(G) };
  const tub = () => { const p = [], c = [], I = [], prof = [[-HW, -.3], [-HW, ZED]]; for (let i = 1; i < 14; i++) { const a = Math.PI - i * Math.PI / 14; prof.push([Math.cos(a) * HW, ZED + Math.sin(a) * HW]) } prof.push([HW, ZED], [HW, -.3]); const m = Math.ceil(DL / 1.6), w = prof.length; for (let i = 0; i <= m; i++) { const s = lerp(-.2, DL + .2, i / m), [x, z, tx, tz] = bod(s), k = Math.min(s, DL - s), v = lerp(.34, .2, hlad(0, 9, k)); prof.forEach(([d, y], j) => { p.push(x - tz * d, cesta(s) + y, z + tx * d); const f = v * (1 + .12 * Math.sin(i * 2.3 + j * 1.7)); c.push(f, f * .9, f * .78); if (i && j) { const q = i * w + j; I.push(q - w - 1, q - w, q, q - w - 1, q, q - 1) } }) }
    const g = new THREE.BufferGeometry; g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(I); g.computeVertexNormals(); return g };
  // pás podél osy mezi d1 a d2
  const pas = (d1, d2, y, s1, s2, d) => { const p = [], I = [], m = Math.ceil((s2 - s1) / 2); for (let i = 0; i <= m; i++) { const s = lerp(s1, s2, i / m), [x, z, tx, tz] = bod(s); for (const e of [d1, d2]) p.push(x - tz * e - d.x, cesta(s) + y, z + tx * e - d.z); if (i) { const q = i * 2; I.push(q - 2, q - 1, q, q - 1, q + 1, q) } } const g = new THREE.BufferGeometry; g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); return g };
  // hranol podél osy: střed e napříč, spodek y, šířka w, výška h
  const hranol = (e, y, w, h, c) => { const p = [], I = [], m = Math.ceil(DL / 1.2), R = [[-w / 2, 0], [-w / 2, h], [w / 2, h], [w / 2, 0]]; for (let i = 0; i <= m; i++) { const s = lerp(-.6, DL + .6, i / m), [x, z, tx, tz] = bod(s); for (const [a, b] of R) p.push(x - tz * (e + a), cesta(s) + y + b, z + tx * (e + a)); if (i) for (let k = 0; k < 4; k++) { const A = i * 4 + k, B = i * 4 + (k + 1) % 4; I.push(A - 4, B - 4, B, A - 4, B, A) } } I.push(0, 1, 2, 0, 2, 3); const q = m * 4; I.push(q, q + 2, q + 1, q, q + 3, q + 2); const g = new THREE.BufferGeometry; g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); const u = g.toNonIndexed(); u.computeVertexNormals(); return obarvi(u, c) };
  const vnitrek = () => { // chodník u řeky se zábradlím
    const G = [hranol(4.2, 0, 1.4, .18, '#a0968a'), hranol(3.6, 1.1, .07, .07, '#59666b'), hranol(3.6, .65, .05, .05, '#59666b')]; for (let s = .5; s < DL; s += 2) { const [x, z, tx, tz] = bod(s); G.push(obarvi(new THREE.BoxGeometry(.08, 1, .08).rotateY(Math.atan2(tx, tz)).translate(x - tz * 3.6, cesta(s) + .66, z + tx * 3.6), '#59666b')) } return mergeGeometries(G) };
  const lampy = () => { const G = []; for (let s = 3; s < DL; s += 6) for (const e of [-2.6, 2.6]) { const [x, z, tx, tz] = bod(s); G.push(new THREE.BoxGeometry(.28, .12, 1.5).rotateY(Math.atan2(tx, tz)).translate(x - tz * e, cesta(s) + klenba(e, HW) - .14, z + tx * e)) } return mergeGeometries(G) };
  // jemný terén místo vyříznutých čtverců, navazuje na okolní mřížku. Druh vrcholu: 0 = jak je, 1 = skála nad silnicí
  // (podklad tam má namalovanou silnici, bere se proto barva skály vedle), 2 = ústí: schod k silnici končí za portálem, aby otvor nezazdil
  const zaplata = d => { const p = [], u = [], I = [], nn = [], V = new Map, tx = d.i % NTX, tz = d.i / NTX | 0, kde = [], X = a => a / SIT * 4 - SX / 2, Z = b => b / SIT * 4 - SZ / 2;
    const v = (a, b, dr) => { const k = (a * 1e5 + b) * 3 + dr; let q = V.get(k); if (q !== undefined) return q; q = p.length / 3; V.set(k, q); const x = X(a), z = Z(b), l = dr === 2 && lok(x, z), ven = l && (l[0] < 0 || l[0] > DL); p.push(x - d.x, ven ? cesta(l[0]) + 9 : povrch(x, z), z - d.z); const [ux, uz] = dr ? SKALA : [x, z]; u.push((ux + SX / 2) / TL - tx, (uz + SZ / 2) / TL - tz); kde.push(ven ? null : [x, z]); return q };
    const druh = (a, b) => { let n = 0, m = 9; for (const [e, f] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const l = lok(X(a + e), Z(b + f)); if (!l) return 0; n += l[0] >= 0 && l[0] <= DL; m = Math.min(m, Math.abs(l[1])) } return n && m < 6.6 ? n < 4 ? m < HW ? 2 : 1 : 1 : 0 };
    for (const q of pole) { const i = q % GX * SIT, j = (q / GX | 0) * SIT; for (let a = 0; a < SIT; a++) for (let b = 0; b < SIT; b++) { const e = druh(i + a, j + b), A = v(i + a, j + b, e), B = v(i + a + 1, j + b, e), D = v(i + a, j + b + 1, e), E = v(i + a + 1, j + b + 1, e); I.push(A, D, E, A, E, B) } }
    const g = new THREE.BufferGeometry; g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(I); g.computeVertexNormals(); const no = g.attributes.normal; kde.forEach((k, i) => { if (!k) return; const [x, z] = k; if (Math.abs(p[i * 3 + 1] - zem(x, z)) > .05) return; nn[0] = (zem(x - 4, z) - zem(x + 4, z)) / 8; nn[1] = (zem(x, z - 4) - zem(x, z + 4)) / 8; const l = Math.hypot(nn[0], 1, nn[1]); no.setXYZ(i, nn[0] / l, 1 / l, nn[1] / l) }); return g };

  return { zed, vyska, povrch, uvnitr, koleje, lok, bod, DL,
    bez: i => i === TD ? pole : null,
    noc: n => { tubM.emissiveIntensity = .05 + .09 * n },
    // vše do podrobné dlaždice; mat je její materiál terénu
    dej: (d, mat) => { if (d.i !== TD) return []; const m = (g, t, x = 0, y = 0, z = 0) => { const a = new THREE.Mesh(g, t); a.position.set(x, y, z); a.receiveShadow = true; return a }, za = m(zaplata(d), mat), tu = m(tub(), tubM, -d.x, 0, -d.z), vn = m(vnitrek(), kamM, -d.x, 0, -d.z), la = m(lampy(), svM, -d.x, 0, -d.z), vo = pas(-HW, HW, .01, -1.4, DL + 1.4, d); tu.castShadow = true;
      { const [x, z] = bod(-15), a = [], n = vo.attributes.position.count; for (let i = 0; i < n; i++) a.push((x + SX / 2) / TL - d.i % NTX, (z + SZ / 2) / TL - (d.i / NTX | 0)); vo.setAttribute('uv', new THREE.Float32BufferAttribute(a, 2)) }
      const P = [0, DL].map((s, i) => { const [x, z, tx, tz] = bod(s), a = m(portal(!i), kamM, x - d.x, cesta(s), z - d.z), k = i ? 1 : -1; a.rotation.y = Math.atan2(tx * k, tz * k); a.castShadow = true; return a });
      return [za, tu, vn, la, m(vo, mat), ...P] } };
}
