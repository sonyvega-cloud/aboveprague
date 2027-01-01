// Koleje v širší Praze, za okrajem podrobného centra (d/koleje-okoli.bin, skládá zdroj-koleje/okoli.py i s výškami).
// Střední dlaždice dostane štěrkový pás s namalovanými kolejnicemi, podrobná k němu skutečné kolejnice. Vzhled je společný s koleje.js.
export async function kolejeOkoli({ THREE, KO, bin, TL, SX, SZ, soubor = 'd/koleje-okoli.bin' }) {
  const { sit, pas, mesh, mat, tx, portal, M1, M3, M4, BET, HRA, OCEL, REZ, STERK, STARY, BOK, ROZ, PRAH, KOL } = KO.V, D = JSON.parse(new TextDecoder().decode(await bin(soubor)));
  const CESTY = [], DL = new Map, pro = (x, z) => { const k = Math.floor(x / TL) + '_' + Math.floor(z / TL); return DL.get(k) ?? DL.set(k, { u: [], n: [], p: [] }).get(k) }, hx = SX / 2, hz = SZ / 2;
  const body = (a, o) => { const P = []; let x = 0, z = 0, y = 0; for (let i = o; i < a.length; i += 3) P.push([(x += a[i]) / 10, (z += a[i + 1]) / 10, (y += a[i + 2]) / 10]); return P };
  for (const k of D.k) { let P = body(k, 1); const druh = k[0] % 10, most = k[0] > 9 && k[0] < 20, tunel = k[0] > 19, vlak = druh === 2 || druh === 3;
    // na hranici centra navázat přesně na výšku tamní koleje
    for (const e of [0, 1]) { const q = e ? P.at(-1) : P[0], dx = Math.abs(q[0]) - hx, dz = Math.abs(q[1]) - hz; if (Math.max(dx, dz) > .4 || Math.max(dx, dz) < -.4) continue; const y = KO.vyska(q[0] - Math.sign(q[0]) * (Math.abs(dx) < .4 ? .3 : 0), q[1] - Math.sign(q[1]) * (Math.abs(dz) < .4 ? .3 : 0), vlak); if (y == null) continue; const o = y - (vlak ? PRAH : 0) - q[2]; if (Math.abs(o) > 12) continue;
      if (e) P.reverse(); const N = [P[0]]; let s = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = s < 90 ? Math.max(1, Math.ceil(l / 15)) : 1; for (let j = 1; j <= n; j++) N.push([0, 1, 2].map(c => a[c] + (b[c] - a[c]) * j / n)); s += l } s = 0; P = N.map((p, i) => { if (i) s += Math.hypot(p[0] - N[i - 1][0], p[1] - N[i - 1][1]); return [p[0], p[1], p[2] + o * Math.max(0, 1 - s / 90)] }); if (e) P.reverse() }
    let s = 0; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], c = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; if (i) s += Math.hypot(p[0] - a[0], p[1] - a[1]); p[3] = (c[1] - a[1]) / l; p[4] = -(c[0] - a[0]) / l; p[5] = s });
    for (const p of P) p[6] = p[2]; if (druh !== 4) CESTY.push([P, vlak]); if (!tunel) for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; pro((a[0] + b[0]) / 2, (a[1] + b[1]) / 2).u.push([a, b, druh, most]) } }
  for (const n of D.n) { const P = body(n, 0); pro(P[0][0], P[0][1]).n.push(P) }
  for (const [x, z, y, a, hw] of D.p) pro(x / 10, z / 10).p.push([x / 10, z / 10, y / 10, a, hw / 10]);
  KO.pridej(CESTY); // sledované vozy jedou i tady po skutečné koleji
  const ty = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.drawImage(tx.image, 0, 0); for (const x of [34, 94]) { g.fillStyle = '#3a3d40'; g.fillRect(x - 4, 0, 8, 128); g.fillStyle = '#8b9196'; g.fillRect(x - 1.5, 0, 3, 128) } const t = new THREE.CanvasTexture(c); t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t })();
  const MS = mat({ map: ty, roughness: 1, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }, '.45'), MB = [.55, .52, .47], B = (p, s, y) => [p[0] + p[3] * s, y, p[1] + p[4] * s];
  // na mostě jen tenká deska pod kolejemi: mosty v okolí modeluje kolega, koleje se na ně navážou po dodání
  const deska = (S, d, a, b, w) => { const t = p => p[2] - .05, n = [[-w, 0], [w, 0], [w, -.5], [-w, -.5]]; for (let i = 0; i < 4; i++) { const [s, y] = n[i], [r, u] = n[(i + 1) % 4]; pas(S, d, B(a, s, t(a) + y), B(a, r, t(a) + u), B(b, s, t(b) + y), B(b, r, t(b) + u), MB) } };
  const stredni = (d, zem) => { const q = DL.get(d.k); if (!q) return []; const S = sit(), T = sit(), N = sit(), P = sit(), E = sit(), v = [];
    for (const [a, b, druh, most] of q.u) {
      if (druh === 2 || druh === 3) { const ya = a[2] + PRAH, yb = b[2] + PRAH, t = [a[5] / 2.56, b[5] / 2.56]; pas(S, d, B(a, -1.5, ya), B(a, 1.5, ya), B(b, -1.5, yb), B(b, 1.5, yb), druh === 3 ? STARY : STERK, [0, t[0], 1, t[0], 0, t[1], 1, t[1]]);
        if (most) deska(N, d, a, b, 1.9); else for (const s of [-1, 1]) { const pat = p => { const h = Math.max(0, p[2] - zem(p[0], p[1])), o = s * (2.4 + Math.min(h, 7) * 1.2), x = B(p, o, 0); x[1] = Math.min(zem(x[0], x[2]), p[2] + PRAH) - .25; return x }; pas(N, d, B(a, s * 1.5, ya), pat(a), B(b, s * 1.5, yb), pat(b), BOK[druh - 2]) } }
      else { pas(T, d, B(a, -1.15, a[2] + .12), B(a, 1.15, a[2] + .12), B(b, -1.15, b[2] + .12), B(b, 1.15, b[2] + .12)); if (most) deska(N, d, a, b, 1.5) } }
    for (const o of q.n) { const n = P.p.length / 3; for (const p of o) P.p.push(p[0] - d.x, p[2], p[1] - d.z); for (const t of THREE.ShapeUtils.triangulateShape(o.map(p => new THREE.Vector2(p[0], -p[1])), [])) P.o.push(...t.map(i => n + i)); o.forEach((p, i) => { const c = o[(i + 1) % o.length], y = q => Math.min(q[2] - 1.2, zem(q[0], q[1]) - .3); pas(P, d, [p[0], p[2], p[1]], [p[0], y(p), p[1]], [c[0], c[2], c[1]], [c[0], y(c), c[1]]) }) }
    for (const [x, z, y, a, hw] of q.p) { const G = portal(hw, 12, false); G.position.set(x - d.x, y, z - d.z); G.rotation.y = a; v.push(G) }
    return [mesh(T, M3, false), mesh(S, MS, true), mesh(N, M4, true), mesh(P, BET, true), ...v].filter(Boolean) };
  const podrobny = d => { const q = DL.get(d.k); if (!q) return null; const K = sit(); for (const [a, b, druh] of q.u) { const o = druh === 2 || druh === 3 ? PRAH + KOL : .16, c = druh === 3 ? REZ : OCEL; for (const r of [-ROZ, ROZ]) { pas(K, d, B(a, r - .08, a[2] + o), B(a, r + .08, a[2] + o), B(b, r - .08, b[2] + o), B(b, r + .08, b[2] + o), c); if (o > .2) pas(K, d, B(a, r, a[2] + o), B(a, r, a[2] + PRAH), B(b, r, b[2] + o), B(b, r, b[2] + PRAH), c) } } return mesh(K, M1, true) };
  return { stredni, podrobny, DL }
}
