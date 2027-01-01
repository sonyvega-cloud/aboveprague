// Koleje podle OpenStreetMap (d/koleje.bin, skládá zdroj-koleje/koleje.py): tramvaje, lanovky, železnice i s nádražími a výhybkami.
// Železnice má štěrkové lože s pražci, tramvaj jen kolejnice v tmavším pruhu. Druh: 0 tramvaj, 1 lanovka, 2 železnice, 3 železnice mimo provoz, 4 tramvaj bez provozu; 6 nástupiště; 7 až 9 jen říkají, kde trať vede v tunelu, v podjezdu a kde na mostě.
const lerp = (a, b, t) => a + (b - a) * t;
const ROZ = .72, PRAH = .18, KOL = .15; // půl rozchodu, výška pražců nad zemí, výška kolejnice

const ZEL = d => d === 2 || d === 3;
export function koleje({ THREE, kol, zem, most, chod, chodOd, H, M, dlaz, stred, U, stMr, NT }) {
  const { SX, SZ, GX, GZ } = M, KD = Array.from({ length: NT }, () => []), dr = [];
  // výška se drží souvisle podél trati, takže pod mostem zůstanou koleje dole a na most vyjedou jen jeho koncem
  const kon = new Map, kl = (x, z) => Math.round(x * 2) + ',' + Math.round(z * 2);
  // body na mostech podle OSM; tam trať patří na mostovku, i když k ní vede mezera
  const mostB = new Set, podB = new Set; for (const k of kol) if (k[0] > 7) for (let i = 1; i + 3 < k.length; i += 2) { const l = Math.hypot(k[i + 2] - k[i], k[i + 3] - k[i + 1]); for (let s = 0; s <= l; s += .5) { const x = Math.round(lerp(k[i], k[i + 2], s / (l || 1))), z = Math.round(lerp(k[i + 1], k[i + 3], s / (l || 1))); for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) (k[0] === 9 ? mostB : podB).add((x + a) + ',' + (z + c)) } }
  const naM = p => mostB.has(Math.round(p[0]) + ',' + Math.round(p[1])), podM = p => podB.has(Math.round(p[0]) + ',' + Math.round(p[1]));
  for (const k of kol) { if (k[0] > 4) continue; const b = [[k[1], k[2]]]; b.druh = k[0]; for (let i = 1; i + 3 < k.length; i += 2) { const ax = k[i], az = k[i + 1], bx = k[i + 2], bz = k[i + 3], l = Math.hypot(bx - ax, bz - az); if (l < .1) continue; let u = false; for (let s = 0; s <= l + 4; s += 4) if (most(lerp(ax, bx, Math.min(1, s / l)), lerp(az, bz, Math.min(1, s / l))) > -99) u = true; const n = Math.ceil(l / (u ? 2 : 5)); for (let s = 1; s <= n; s++)b.push([lerp(ax, bx, s / n), lerp(az, bz, s / n)]) } if (b.length > 1) dr.push(b) }
  const jiste = p => { const g = zem(p[0], p[1]), m = most(p[0], p[1]); return m < g + .01 ? g : null }, zn = p => { const q = kl(p[0], p[1]); if (!kon.has(q)) kon.set(q, p[2]) };
  const sirit = b => { for (const o of [1, -1]) { let y = null; for (let i = o > 0 ? 0 : b.length - 1; i >= 0 && i < b.length; i += o) { const p = b[i]; if (p[2] == null && y != null) p[2] = chodOd(p[0], p[1], y); y = p[2] ?? null } } };
  for (const b of dr) for (const p of b) p[2] = ZEL(b.druh) ? naM(p) ? chod(p[0], p[1]) : jiste(p) : podM(p) ? zem(p[0], p[1]) : jiste(p);
  for (let k = 0, zb = dr; k < 12 && zb.length; k++) { for (const b of zb) for (const i of [0, b.length - 1]) b[i][2] ??= kon.get(kl(b[i][0], b[i][1])) ?? null; for (const b of zb) sirit(b); for (const b of zb) for (const p of b) if (p[2] != null) zn(p); zb = zb.filter(b => b.some(p => p[2] == null)) }
  dr.forEach((b, ci) => {
    const n = b.length, zel = ZEL(b.druh); let s = 0;
    for (let i = 0; i < n; i++) { const p = b[i], a = b[Math.max(0, i - 1)], c = b[Math.min(n - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; p[2] ??= zel ? zem(p[0], p[1]) : chod(p[0], p[1]); if (i) s += Math.hypot(p[0] - a[0], p[1] - a[1]); p[3] = (c[1] - a[1]) / l; p[4] = -(c[0] - a[0]) / l; p[5] = s; p[6] = p[2]; p[7] = zel && naM(p) }
    if (!zel) return;
    // krátký násep přes koleje (v síti terénu 4 m) se projede, mostovka zůstává
    const y = b.map(p => p[2]); for (let i = 0; i < n; i++) { let L = 1e9, R = 1e9; for (let j = i; j >= 0 && b[i][5] - b[j][5] < 40; j--) L = Math.min(L, y[j] + .03 * (b[i][5] - b[j][5])); for (let j = i; j < n && b[j][5] - b[i][5] < 40; j++) R = Math.min(R, y[j] + .03 * (b[j][5] - b[i][5])); if (!b[i][7]) b[i][6] = Math.max(L, R) }
    // u portálu tunelu zajede trať rovně do svahu
    for (const o of [1, -1]) { const e = o > 0 ? 0 : n - 1; let v = -1; for (let i = e; i >= 0 && i < n && Math.abs(b[i][5] - b[e][5]) < 35; i += o) { const d = Math.abs(b[i][5] - b[e][5]); if (d > 8 && b[e][6] - b[i][6] > 2 + .05 * d) { v = i; break } } if (v >= 0) for (let i = e; i !== v; i += o) b[i][6] = Math.min(b[i][6], b[v][6]) }
  });
  // vlak nejezdí přes díry: nikde neklesá prudčeji než 35 ‰, takže ulici pod mostkem bez mostovky přejede rovně a z mostu sjíždí po náspu; platí i přes výhybky
  { const V = dr.filter(b => ZEL(b.druh)), uz = new Map; for (const b of V) for (const p of b) { const k = kl(p[0], p[1]); (uz.get(k) ?? uz.set(k, []).get(k)).push(p) } const sp = [...uz.values()].filter(a => a.length > 1); for (const b of V) for (const p of b) p[8] = p[6];
    for (let k = 0, zm = true; zm && k < 30; k++) { zm = false; for (const b of V) for (const o of [1, -1]) for (let i = o > 0 ? 1 : b.length - 2; i >= 0 && i < b.length; i += o) { const a = b[i - o], p = b[i], y = Math.min(a[6] - .035 * Math.abs(p[5] - a[5]), p[8] + 6); if (y > p[6] + .005) { p[6] = y; zm = true } } for (const a of sp) { const y = Math.max(...a.map(p => p[6])); for (const p of a) if (y > p[6] && y - p[8] < 6) p[6] = y } } }
  // tunely: trať v nich drží výšku mezi portály, vlak tam jede pod zemí
  const vrch = new Map, TU = []; for (const b of dr) if (ZEL(b.druh)) for (const p of b) vrch.set(kl(p[0], p[1]), p[6]);
  for (const k of kol) if (k[0] === 7) { const b = []; let s = 0; for (let i = 1; i < k.length; i += 2) { const q = b.at(-1); if (q) { const l = Math.hypot(k[i] - q[0], k[i + 1] - q[1]); if (l < .1) continue; const n = Math.max(1, Math.ceil(l / 10)); for (let j = 1; j <= n; j++) b.push([lerp(q[0], k[i], j / n), lerp(q[1], k[i + 1], j / n), null, 0, 0, s + l * j / n]); s += l } else b.push([k[i], k[i + 1], null, 0, 0, 0]) } TU.push(b) }
  for (let k = 0; k < 6; k++) for (const b of TU) { const z = b[0], e = b.at(-1), A = vrch.get(kl(z[0], z[1])), B = vrch.get(kl(e[0], e[1])); if (A == null && B == null) continue; for (const p of b) { p[6] = lerp(A ?? B, B ?? A, p[5] / (e[5] || 1)); p[2] = p[6] } vrch.set(kl(z[0], z[1]), z[6]); vrch.set(kl(e[0], e[1]), e[6]) }
  const KT = []; for (const b of TU) if (b[0][6] != null) for (let i = 1; i < b.length; i++) KT.push([b[i - 1], b[i], 2]);
  dr.forEach((b, ci) => { const n = b.length;
    for (let i = 1; i < n; i++) { const a = b[i - 1], c = b[i]; KD[dlaz((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)].push([a, c, b.druh, ci % 7 * .011]) }
  });

  // ---------- vzhled ----------
  const tx = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'); let r = 7; const nah = () => (r = r * 16807 % 2147483647) / 2147483647; g.fillStyle = '#8d857b'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 1500; i++) { const v = 95 + nah() * 85 | 0; g.fillStyle = `rgb(${v + 6},${v},${v - 8})`; g.fillRect(nah() * 128, nah() * 128, 2 + nah() * 2, 2 + nah() * 2) } for (let i = 0; i < 4; i++) { g.fillStyle = '#4e463f'; g.fillRect(12, i * 32 + 11, 104, 12); g.fillStyle = '#675d53'; g.fillRect(12, i * 32 + 11, 104, 7) } const t = new THREE.CanvasTexture(c); t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t })();
  const mat = (o, snih) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, polygonOffset: true, ...o }); m.onBeforeCompile = q => { Object.assign(q.uniforms, U); q.vertexShader = 'varying vec2 wG;\n' + q.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nwG=(modelMatrix*vec4(position,1.)).xz;'); q.fragmentShader = stMr + 'varying vec2 wG;uniform vec2 posS;uniform float stM,zima,mokro;\n' + q.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb*(1.-.25*mokro),vec3(.85,.89,.94),zima*${snih})*(stM>0.?1.-stM*stinM(wG,posS):1.);`) }; m.customProgramCacheKey = () => 'kolej' + snih; return m };
  const M1 = mat({ roughness: .5, metalness: .3, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }, '.0'), M2 = mat({ map: tx, roughness: 1, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, '.45'), M2d = mat({ map: tx, roughness: 1, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }, '.45');
  const M4 = mat({ roughness: 1, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }, '.45');
  const M3 = new THREE.MeshBasicMaterial({ color: '#1d2226', transparent: true, opacity: .17, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), M3d = Object.assign(M3.clone(), { polygonOffsetFactor: -6, polygonOffsetUnits: -6, opacity: .22 });
  const OCEL = [.16, .18, .2], REZ = [.19, .1, .055], STERK = [1, 1, 1], STARY = [.72, .66, .5], BOK = [[.25, .23, .2], [.19, .165, .115]];
  const sit = () => ({ p: [], c: [], u: [], o: [] });
  const pas = (S, d, L, R, L2, R2, c, u) => { const q = S.p.length / 3; for (const a of [L, R, L2, R2]) S.p.push(a[0] - d.x, a[1], a[2] - d.z); if (c) for (let i = 0; i < 4; i++) S.c.push(...c); if (u) S.u.push(...u); S.o.push(q, q + 1, q + 2, q + 2, q + 1, q + 3) };
  const mesh = (S, m, stin) => { if (!S.p.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(S.p, 3)); if (S.c.length) g.setAttribute('color', new THREE.Float32BufferAttribute(S.c, 3)); if (S.u.length) g.setAttribute('uv', new THREE.Float32BufferAttribute(S.u, 2)); g.setIndex(S.o); g.computeVertexNormals(); const a = new THREE.Mesh(g, m); a.receiveShadow = stin; return a };
  // kraj kolejí drží u jejich osy, na mostovku těsně nad nimi nevyskočí
  const vedle = (p, s) => { const x = p[0] + p[3] * s, z = p[1] + p[4] * s, y = chodOd(x, z, p[2]); return y > p[2] + 1 ? zem(x, z) : y };
  const blizko = d => {
    const K = sit(), S = sit(), T = sit(), N = sit();
    for (const [a, b, druh, dy] of KD[d.i]) {
      const zel = ZEL(druh), c = druh === 3 ? REZ : OCEL, B = (p, s, y) => [p[0] + p[3] * s, y ?? vedle(p, s), p[1] + p[4] * s];
      if (zel) { // lože: rovná koruna s pražci a šikmé boky; kde je trať přemostěná, místo boků svislá hrana
        const sb = druh === 3 ? STARY : STERK, v = [a[5] / 2.56, b[5] / 2.56], kor = p => Math.max(p[6], chodOd(p[0] + p[3] * 1.2, p[1] + p[4] * 1.2, p[2]), chodOd(p[0] - p[3] * 1.2, p[1] - p[4] * 1.2, p[2])), strop = p => Math.min(kor(p), p[6] + .5) + PRAH + dy, ya = strop(a), yb = strop(b);
        pas(S, d, B(a, -1.5, ya), B(a, 1.5, ya), B(b, -1.5, yb), B(b, 1.5, yb), sb, [0, v[0], 1, v[0], 0, v[1], 1, v[1]]);
        for (const s of [-1, 1]) { const pat = p => p[7] && p[6] > p[2] + .6 ? B(p, s * 1.55, p[6] - .9) : B(p, s * (2.5 + Math.max(0, p[6] - p[2])), Math.min(chodOd(p[0] + p[3] * s * (2.5 + Math.max(0, p[6] - p[2])), p[1] + p[4] * s * (2.5 + Math.max(0, p[6] - p[2])), p[2]), p[6] + PRAH) - .12); pas(N, d, B(a, s * 1.5, ya), pat(a), B(b, s * 1.5, yb), pat(b), BOK[druh - 2]) }
        for (const r of [-ROZ, ROZ]) { pas(K, d, B(a, r - .07, ya + KOL), B(a, r + .07, ya + KOL), B(b, r - .07, yb + KOL), B(b, r + .07, yb + KOL), c); for (const s of [-.07, .07]) pas(K, d, B(a, r + s, ya + KOL), B(a, r + s, ya), B(b, r + s, yb + KOL), B(b, r + s, yb), c) }
      } else {
        const Z = (p, s, o) => { const q = B(p, s); q[1] += o; return q };
        if (druh !== 1) for (const s of [-1.15, 0]) pas(T, d, Z(a, s, .045), Z(a, s + 1.15, .045), Z(b, s, .045), Z(b, s + 1.15, .045));
        for (const r of [-ROZ, ROZ]) pas(K, d, Z(a, r - .07, .07), Z(a, r + .07, .07), Z(b, r - .07, .07), Z(b, r + .07, .07), c)
      }
    }
    return [mesh(T, M3, false), mesh(S, M2, true), mesh(N, M4, true), mesh(K, M1, true)].filter(Boolean)
  };
  // ---------- nástupiště a portály tunelů ----------
  const BET = new THREE.MeshStandardMaterial({ color: '#c9c2b4', roughness: 1, side: 2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), HRA = new THREE.MeshStandardMaterial({ color: '#f4f1e8', roughness: 1, side: 2, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), KAM = new THREE.MeshStandardMaterial({ color: '#a08f78', roughness: 1, flatShading: true }), RIM = new THREE.MeshStandardMaterial({ color: '#c8b99d', roughness: 1, flatShading: true }), TMA = new THREE.MeshBasicMaterial({ color: '#171412', side: 2 });
  const VEDLE = []; for (const k of kol) if (k[0] === 6) { const o = []; for (let i = 1; i < k.length - 2; i += 2) { const ax = k[i], az = k[i + 1], bx = k[i + 2], bz = k[i + 3], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 12)); for (let j = 0; j < n; j++) o.push([lerp(ax, bx, j / n), lerp(az, bz, j / n)]) }
    for (const p of o) { let n = 12, y = null; for (const b of dr) if (ZEL(b.druh) && Math.abs(b[0][0] - p[0]) < 1500) for (const q of b) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < n) { n = d; y = q[6] } } p[2] = y } const zn = o.filter(p => p[2] != null); if (!zn.length) continue; const st = zn.reduce((a, p) => a + p[2], 0) / zn.length; for (const p of o) p[2] = (p[2] ?? st) + PRAH + KOL + .5;
    let P = 0; o.forEach((p, i) => { const q = o[(i + 1) % o.length]; P += p[0] * q[1] - q[0] * p[1] }); const sm = P > 0 ? 1 : -1; o.forEach((p, i) => { const a = o[(i + o.length - 1) % o.length], c = o[(i + 1) % o.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; p[3] = -(c[1] - a[1]) / l * sm; p[4] = (c[0] - a[0]) / l * sm }); VEDLE.push(o) }
  // portál: konce tunelů, které leží v mapě a nenavazuje na ně další tunel; souběžné koleje mají jeden společný
  const PORT = []; { const kn = []; for (const b of TU) if (b[0][6] != null) for (const [a, c] of [[b[0], b.find(p => p[5] > 4)], [b.at(-1), b.findLast(p => b.at(-1)[5] - p[5] > 4)]]) { if (Math.abs(a[0]) > SX / 2 - 12 || Math.abs(a[1]) > SZ / 2 - 12 || !c) continue; if (TU.some(q => q !== b && [q[0], q.at(-1)].some(e => Math.hypot(e[0] - a[0], e[1] - a[1]) < .6))) continue; const l = Math.hypot(a[0] - c[0], a[1] - c[1]); kn.push({ x: a[0], z: a[1], y: a[6], tx: (a[0] - c[0]) / l, tz: (a[1] - c[1]) / l }) }
    for (const k of kn) { const g = PORT.find(g => { const q = g.k[0], dx = k.x - q.x, dz = k.z - q.z; return k.tx * q.tx + k.tz * q.tz > .9 && Math.abs(dx * q.tx + dz * q.tz) < 30 && g.k.some(q => Math.abs((k.x - q.x) * q.tz - (k.z - q.z) * q.tx) < 7) }); if (g) g.k.push(k); else PORT.push({ k: [k] }) }
    for (const g of PORT) { const q = g.k[0], lat = g.k.map(k => -(k.x - q.x) * q.tz + (k.z - q.z) * q.tx), a = Math.min(...lat), b = Math.max(...lat), m = (a + b) / 2, y = Math.min(...g.k.map(k => k.y)), po = Math.max(...g.k.map(k => (k.x - q.x) * q.tx + (k.z - q.z) * q.tz)); const bod = s => [q.x - q.tz * m + q.tx * s, q.z + q.tx * m + q.tz * s]; let s = po; while (s < po + 35 && [0, 1, 2].some(e => zem(...bod(s + e)) > y + .3)) s += 1; let D = 3; while (D < 30 && zem(...bod(s - D)) < y + 7) D++; Object.assign(g, { p: bod(s), y, hw: (b - a) / 2 + 3.3, D, a: Math.atan2(q.tx, q.tz), d: dlaz(...bod(s)) }) } }
  const portal = (hw, D, vit) => { const K1 = vit ? BET : KAM, K2 = vit ? BET : RIM, sv = 2.4, hh = 4.1, ob = (T, r, h) => { T.moveTo(-r, -1); T.lineTo(-r, sv); T.absellipse(0, sv, r, h, Math.PI, 0, true); T.lineTo(r, -1); T.lineTo(-r, -1); return T }, W = hw + 2.2, T = new THREE.Shape; T.moveTo(-W, -3); T.lineTo(-hw, -3); T.lineTo(-hw, sv); T.absellipse(0, sv, hw, hh, Math.PI, 0, true); T.lineTo(hw, -3); T.lineTo(W, -3); T.lineTo(W, 8.2); T.lineTo(-W, 8.2); const G = new THREE.Group(), pr = (g, m) => { const a = new THREE.Mesh(g, m); a.castShadow = a.receiveShadow = m !== TMA; G.add(a) };
      pr(new THREE.ExtrudeGeometry(T, { depth: D, bevelEnabled: false, curveSegments: 12 }).translate(0, 0, -D), K1); pr(new THREE.ShapeGeometry(ob(new THREE.Shape, hw + .1, hh + .1), 12).translate(0, 0, -Math.min(D - .3, .8)), TMA);
      { const R = ob(new THREE.Shape, hw + .75, hh + .75); R.holes.push(ob(new THREE.Path, hw, hh)); pr(new THREE.ExtrudeGeometry(R, { depth: .35, bevelEnabled: false, curveSegments: 12 }), K2); pr(new THREE.BoxGeometry(W * 2 + .6, .6, D + .6).translate(0, 8.5, -D / 2), K2) }
      return G };
  const nadrazi = d => { const S = sit(), E = sit(), v = [];
    for (const o of VEDLE) { if (dlaz(o[0][0], o[0][1]) !== d.i) continue; const q = S.p.length / 3; for (const p of o) S.p.push(p[0] - d.x, p[2], p[1] - d.z); for (const t of THREE.ShapeUtils.triangulateShape(o.map(p => new THREE.Vector2(p[0], -p[1])), [])) S.o.push(...t.map(i => q + i)); o.forEach((p, i) => { const c = o[(i + 1) % o.length], B = (p, y, s = 0) => [p[0] + p[3] * s, y, p[1] + p[4] * s]; pas(S, d, B(p, p[2]), B(p, p[2] - 1.6), B(c, c[2]), B(c, c[2] - 1.6)); pas(E, d, B(p, p[2] + .03, .5), B(p, p[2] + .03, .75), B(c, c[2] + .03, .5), B(c, c[2] + .03, .75)) }) }
    for (const g of PORT) { if (g.d !== d.i) continue; const G = portal(g.hw, g.D, g.p[0] > 2000 /* vítkovské tunely jsou betonové (2008), ostatní kamenné */); G.position.set(g.p[0] - d.x, g.y, g.p[1] - d.z); G.rotation.y = g.a; v.push(G) }
    return [mesh(S, BET, true), mesh(E, HRA, true), ...v].filter(Boolean) };
  // zdálky je terén hrubý (síť 20 m), pruhy proto leží na něm; kolejnice by stejně nebyly vidět
  const hr = (x, z) => { const a = Math.min((x + SX / 2) / 20, (GX - 1) / 5 - .001), b = Math.min((z + SZ / 2) / 20, (GZ - 1) / 5 - .001), i = Math.max(0, a | 0), j = Math.max(0, b | 0), u = a - i, v = b - j, h = (i, j) => H[Math.min(j * 5, GZ - 1) * GX + Math.min(i * 5, GX - 1)], p = h(i, j), q = h(i + 1, j + 1); return u > v ? p + (h(i + 1, j) - p) * u + (q - h(i + 1, j)) * v : p + (h(i, j + 1) - p) * v + (q - h(i, j + 1)) * u };
  const zdalky = d => {
    const S = sit(), T = sit(), bod = (p, s) => { const x = p[0] + p[3] * s, z = p[1] + p[4] * s; return [x, Math.max(hr(x, z), p[6]) + .5, z] };
    for (const [a, b, druh] of KD[d.i]) if (ZEL(druh)) { const v = [a[5] / 2.56, b[5] / 2.56]; pas(S, d, bod(a, -1.7), bod(a, 1.7), bod(b, -1.7), bod(b, 1.7), druh === 3 ? STARY : STERK, [0, v[0], 1, v[0], 0, v[1], 1, v[1]]) } else if (druh !== 1) pas(T, d, bod(a, -1.15), bod(a, 1.15), bod(b, -1.15), bod(b, 1.15));
    return [mesh(T, M3d, false), mesh(S, M2d, true)].filter(Boolean)
  };

  // ---------- jízda po kolejích: trasa z jízdního řádu vede středem ulice, tady se posune na skutečnou kolej ----------
  const BUN = 20, mr = [new Map, new Map], bu = (x, z) => Math.floor(x / BUN) + ',' + Math.floor(z / BUN); let hotovo = false, venku = null;
  const priprav = () => { if (hotovo) return; hotovo = true; for (const q of [...KD, KT]) for (const [a, b, druh] of q) { if (druh === 1 || druh === 4) continue; const m = mr[druh > 1 ? 1 : 0], k = bu((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); (m.get(k) ?? m.set(k, []).get(k)).push([a, b]) } };
  // koleje v okolí centra přijdou až s ním (koleje-okoli.js); do sítě se zařadí, až je nějaký vůz potřebuje
  const pridej = L => { venku = L }, okolo = (x, z) => { if (!venku || Math.abs(x) < SX / 2 - 30 && Math.abs(z) < SZ / 2 - 30) return; const L = venku; venku = null; for (const [P, vlak] of L) { const m = mr[vlak ? 1 : 0]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 15) || 1, q = j => { const p = []; for (const c of [0, 1, 6]) p[c] = lerp(a[c], b[c], j / n); return p }; let A = q(0); for (let j = 1; j <= n; j++) { const B = q(j), k = bu((A[0] + B[0]) / 2, (A[1] + B[1]) / 2); (m.get(k) ?? m.set(k, []).get(k)).push([A, B]); A = B } } } };
  const naKoleje = (p, vlak) => {
    priprav(); if (venku) for (let i = 0; i < p.length; i += 2) okolo(p[i], p[i + 1]);
    const m = mr[vlak ? 1 : 0], MAX = vlak ? 13 : 5, KROK = 5, V = []; let o = vlak ? 0 : 1.5;
    for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l = Math.hypot(dx, dz); if (l < .05) continue; const tx = dx / l, tz = dz / l, n = Math.ceil(l / KROK);
      for (let s = V.length ? 1 : 0; s <= n; s++) { const x = p[i] + dx * s / n, z = p[i + 1] + dz * s / n, chci = vlak ? o : lerp(o, 1.5, .25); let nej = null;
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const [A, B] of m.get(bu(x + a * BUN, z + b * BUN)) ?? []) { const ex = B[0] - A[0], ez = B[1] - A[1], e = Math.hypot(ex, ez); if (Math.abs(ex * tx + ez * tz) < .85 * e) continue; const w = ((x - A[0]) * tx + (z - A[1]) * tz) / (ex * tx + ez * tz); if (w < -.15 || w > 1.15) continue; const off = (A[0] + ex * w - x) * -tz + (A[1] + ez * w - z) * tx; if (Math.abs(off) < MAX && (nej == null || Math.abs(off - chci) < Math.abs(nej - chci))) nej = off }
        const c = nej ?? o * .97, kr = vlak ? .6 : .8; o = V.length ? o + Math.max(-kr, Math.min(kr, c - o)) : c; V.push(x - tz * o, z + tx * o) } }
    return V.length > 2 ? V : p
  };
  // výška koleje pod vozem; díky ní tramvaj v podjezdu nevyskočí na most nad sebou
  const vyska = (x, z, vlak) => { priprav(); okolo(x, z); let n = 2.5, y = null; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const [A, B] of mr[vlak ? 1 : 0].get(bu(x + a * BUN, z + b * BUN)) ?? []) { const ex = B[0] - A[0], ez = B[1] - A[1], u = Math.max(0, Math.min(1, ((x - A[0]) * ex + (z - A[1]) * ez) / (ex * ex + ez * ez))), d = Math.hypot(A[0] + ex * u - x, A[1] + ez * u - z); if (d < n) { n = d; y = lerp(A[6], B[6], u) + (vlak ? PRAH : 0) } } return y };
  return { blizko: d => [...blizko(d), ...nadrazi(d)], PORT, zdalky, naKoleje, vyska, pridej, KD, V: { sit, pas, mesh, mat, tx, portal, M1, M3, M4, BET, HRA, OCEL, REZ, STERK, STARY, BOK, ROZ, PRAH, KOL } }
}
