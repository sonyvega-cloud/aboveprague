// Silnice podle skutečnosti (OpenStreetMap): vozovka ve správné šířce, odlišená podle významu, s jízdními pruhy a přechody.
// Data d/silnice-10/ skládá zdroj-silnice/silnice.py. Z os ulic se tady spočítá textura vzdáleností od kraje vozovky; hranu i čáry z ní ostře dokreslí grafika,
// takže silnice leží přesně na terénu, stačí malá textura a řídí se počasím, roční dobou i nocí stejně jako zbytek země.
// Kanály textury: R vzdálenost od kraje (uvnitř kladná), G druh, B odstup od osy, A přerušování čar (1 = přechod, .05 = dlažba).
// DRUH: 0 příjezdová, 1 místní, 2 sběrná, 3 sběrná se středovou čarou; 4 + typ hlavní, 17 + typ dálnice a okruh, 30 svodidla mezi pásy
// typ: 0 bez čar, 1 až 5 obousměrná se 2 až 6 pruhy, 6 až 9 jednosměrná se 2 až 5, 10 až 12 se 2 až 4 průběžnými a připojovacím pruhem vpravo
const DOS = 8, K = 12, CARY = k => k === 3 || k > 4 && k < 17 || k > 17 && k < 30;

export const SIL_U = 'uniform sampler2D silT;uniform vec4 silO;uniform float silM;';
// c barva pod silnicí, q vzorek textury, px metrů na bod obrazovky, det 1 = kreslit i čáry; vrátí, jak moc tu vozovka je
export const SIL_F = `uniform vec3 cA,cB,cC;uniform float snS;
float silCara(float d,float px){return clamp((.17-abs(d))/px+.5,0.,1.)*min(1.,.36/px);}
// dl je vzor dlažby (1 = bez vzoru)
float silnice(inout vec3 c,vec4 q,float px,float det,float dl){float e=(q.r*255.-128.)/${K}.,k=q.g*31.875,go=max(fwidth(q.b)*255./${K}.,fwidth(q.g)*300.),hl=smoothstep(.6,3.6,k);
float a=clamp((e+clamp(px*.6-.6,0.,5.)*hl)/max(px,.05)+.5,0.,1.)*mix(1.,.6,smoothstep(2.,9.,px)*(1.-hl));if(a<.004)return 0.;
// na sněhu jsou hlavní tahy prohrnuté, uličky zasněžené
vec3 b=mix(cA,cB,smoothstep(.5,4.5,k))*(1.-.05*smoothstep(15.,18.,k));a*=1.-snS*.72*(1.-smoothstep(1.2,3.,k));if(det>.5&&q.a>.03&&q.a<.07)b*=dl;
if(det>.5&&px<1.3){float o=(q.b*255.-128.)/${K}.,h=e+abs(o),f=1.-smoothstep(.6,1.3,px),n=floor(k+.5),w=0.;
if(q.a>.8)w=smoothstep(-.5,.5,(abs(fract(o/1.1)-.5)-.25)/max(px/1.1,.02))*step(.25,e);
else if(q.a>.08){float p=smoothstep(.56,.64,(q.a-.15)/.45);
float t=n>16.5?n-17.:n>3.5?n-4.:1.;
if(t>.5){float N=t>9.5?t-7.:t>5.5?t-4.:t+1.,s=2.*h/N,y=(h+o)/s,i=floor(y+.5),d=(y-i)*s;
if(i>.5&&i<N-.5){bool st=t<5.5&&i==floor(N*.5);
if(st&&N>3.5)w=silCara(abs(d)-.17,px);else if(st&&(N>2.5||n>16.5))w=silCara(d,px);else if(t>9.5&&i==1.)w=silCara(d*.65,px)*smoothstep(.26,.34,(q.a-.15)/.45);else w=silCara(d,px)*p;}}
if(n>16.5)w=max(w,silCara(e-.4,px));w*=step(go,px*2.2);}
b=mix(b,cC,w*f*.92);}
// obrubník
if(det>.5&&px<.8)c=mix(c,vec3(1.,.97,.9),.75*(1.-px/.8)*min(1.,.5/px)*clamp((.25-abs(e+.2))/px+.5,0.,1.)*step(.5,k));
c=mix(c,b,a);return a;}
`;
// silnice na mostovkách v centru: seznam čtverců 125 m a jejich dlaždice ve společném obrázku
const BU = 125, BP = 128;
export const MOST_F = (SX, SZ) => `uniform sampler2D silB,silI;uniform float silN;
void silMost(inout vec3 c,vec2 g){if(silN<.5)return;vec2 u=(g+vec2(${SX / 2},${SZ / 2}))/${BU}.,s=vec2(textureSize(silI,0));if(any(lessThan(u,vec2(0.)))||any(greaterThanEqual(u,s)))return;
float px=max(fwidth(g.x),fwidth(g.y)),i=floor(texelFetch(silI,ivec2(u),0).r*255.+.5)-1.;if(i<0.)return;
vec2 p=(vec2(mod(i,silN),floor(i/silN))*${BP}.+1.5+fract(u)*${BU}.)/vec2(textureSize(silB,0));silnice(c,textureLod(silB,p,0.),px,1.,1.);}
`;

export const rozbalSilnice = b => { const u = new Uint8Array(b), n = new DataView(b).getUint32(0, true); let o = 4; const k = u.subarray(o, o += n), f = u.subarray(o, o += n), w = u.subarray(o, o += n), v = u.subarray(o, o += n), fz = u.subarray(o, o += n), ry = u.subarray(o, o += n), P = new Uint16Array(n); let m = 0; for (let i = 0; i < n; i++) m += P[i] = u[o + i] | u[o + n + i] << 8; o += 2 * n;
  const X = new Int32Array(m), Z = new Int32Array(m), cti = A => { for (let i = 0; i < m; i++) { const z = u[o + i] | u[o + m + i] << 8; A[i] = z >> 1 ^ -(z & 1) } o += 2 * m }; cti(X); cti(Z); const R = []; let x = 0, z = 0;
  for (let i = 0, a = 0; i < n; i++) { let p = x += X[a], q = z += Z[a], x0 = p, x1 = p, z0 = q, z1 = q; X[a] = p; Z[a] = q; for (let j = a + 1; j < a + P[i]; j++) { X[j] = p += X[j]; Z[j] = q += Z[j]; if (p < x0) x0 = p; if (p > x1) x1 = p; if (q < z0) z0 = q; if (q > z1) z1 = q } R.push({ k: k[i], pr: f[i] & 1, bez: f[i] & 18, pod: f[i] & 16, most: !!(f[i] & 4), dl: f[i] & 8, w: Math.max(w[i], v[i]) / 10, w0: w[i] / 10, w1: v[i] / 10, fz: fz[i] / 256 * 9, ry: ry[i] / 255 + .5, a, n: P[i], X, Z, x0, x1, z0, z1 }); a += P[i] } return R };

// kusy silnic -> textura w × h bodů od (ox, oz) po px metrech; kr je velikost jednotky dat v metrech
export const namaluj = (L, ox, oz, w, h, px, kan, kr = .1) => { const T = new Uint8Array(w * h * kan), E = new Float32Array(w * h).fill(-DOS - .5);
  for (const s of L) { if (s.k === 30) continue; const r = s.w + DOS, { X, Z, a, n, k } = s; if (s.x1 * kr + r < ox || s.x0 * kr - r > ox + w * px || s.z1 * kr + r < oz || s.z0 * kr - r > oz + h * px) continue; const g = (s.pod ? k > 16 ? 17 : 4 : k) * 8, kraj = k > 16 && (k === 17 || s.pod), cary = CARY(k) && !s.bez; // kraj: jednopruhová větev dálnice má jen čáry po krajích
    let d = 0, kw = 0; if (s.w0 !== s.w1) { for (let i = a + 1; i < a + n; i++) kw += Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1]) * kr; kw = (s.w1 - s.w0) / (kw || 1) }
    for (let i = a + 1; i < a + n; i++) { const x1 = X[i - 1] * kr - ox, z1 = Z[i - 1] * kr - oz, x2 = X[i] * kr - ox, z2 = Z[i] * kr - oz, dx = x2 - x1, dz = z2 - z1, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, d0 = d; d += l;
      const j0 = Math.max(0, Math.ceil((Math.min(z1, z2) - r) / px - .5)), j1 = Math.min(h - 1, Math.floor((Math.max(z1, z2) + r) / px - .5)), xa = Math.min(x1, x2) - r, xb = Math.max(x1, x2) + r, sp = Math.abs(uz) > .02 ? r / Math.abs(uz) : 1e9;
      for (let j = j0; j <= j1; j++) { const z = (j + .5) * px - z1, xs = Math.abs(uz) > .02 ? x1 + z * ux / uz : 0, i0 = Math.max(0, Math.ceil(Math.max(xa, xs - sp) / px - .5)), i1 = Math.min(w - 1, Math.floor(Math.min(xb, xs + sp) / px - .5));
        for (let q = i0; q <= i1; q++) { let e; const x = (q + .5) * px - x1, t = x * ux + z * uz, o = x * uz - z * ux, v = t < 0 ? Math.hypot(x, z) : t > l ? Math.hypot(t - l, o) : Math.abs(o); e = s.w0 + kw * (d0 + Math.max(0, Math.min(l, t))) - v - (k > 3 ? t < 0 && i === a + 1 ? -t * .6 : t > l && i === a + n - 1 ? (t - l) * .6 : 0 : 0); // přes konec velké silnice má přednost ta, co navazuje
          const m = j * w + q; if (s.pod && e > 1.3) e = 1.3; if (e <= E[m]) continue; E[m] = e; const c = m * kan; T[c] = Math.max(0, Math.min(255, 128.5 + e * K)); T[c + 1] = g;
          if (kan > 2) { T[c + 2] = Math.max(0, Math.min(255, 128.5 + (o < 0 ? -v : v) * K)); T[c + 3] = s.dl ? 13 : s.pr ? 255 : cary ? 38 + 115 * (1 - Math.abs(2 * (((d0 + t) * s.ry + s.fz + 9) / 9 % 1) - 1)) : kraj ? 38 : 0 } } } } } return T };

export const silniceMesta = ({ THREE, gz, U, M, znovu, cesta = 'd/silnice-10/' }) => {
  const { SX, SZ } = M, obr = (T, w, h, kan, mip = true) => Object.assign(new THREE.DataTexture(T, w, h, kan > 2 ? THREE.RGBAFormat : THREE.RGFormat), { unpackAlignment: 1, magFilter: THREE.LinearFilter, minFilter: mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter, generateMipmaps: mip, anisotropy: mip ? 4 : 1, needsUpdate: true });
  // textura má kolem dokola bod navíc, ať na švu dlaždic silnice navazuje
  const kus = (L, x0, z0, sx, sz, px, kan, kr) => { const w = Math.ceil(sx / px) + 2, h = Math.ceil(sz / px) + 2, t = obr(namaluj(L, x0 - px, z0 - px, w, h, px, kan, kr), w, h, kan); return { t, o: [x0 - px, z0 - px, 1 / (w * px), 1 / (h * px)] } };
  const dej = (m, q, M_) => { const s = m.userData.sil; s.silT.value?.dispose(); s.silT.value = q?.t ?? null; if (q) s.silO.value.set(...q.o); s.silM.value = q ? M_ : 0 };
  let C = null, SVM = null; // celé centrum
  const centrum = gz(cesta + 'c.bin').then(b => { C = rozbalSilnice(b); mosty(); return C }).catch(e => { console.warn('silnice', e); return null });
  const mosty = () => { const B = C.filter(s => s.most), w = Math.ceil(SX / BU), h = Math.ceil(SZ / BU), I = new Uint8Array(w * h), A = [];
    for (const s of B) for (let i = s.a + 1; i < s.a + s.n; i++) { const x1 = s.X[i - 1] / 10, z1 = s.Z[i - 1] / 10, x2 = s.X[i] / 10, z2 = s.Z[i] / 10, n = Math.ceil(Math.hypot(x2 - x1, z2 - z1) / 20); for (let q = 0; q <= n; q++) for (const a of [-7, 7]) for (const b of [-7, 7]) { const u = Math.floor((x1 + (x2 - x1) * q / n + a + SX / 2) / BU), v = Math.floor((z1 + (z2 - z1) * q / n + b + SZ / 2) / BU); if (u >= 0 && v >= 0 && u < w && v < h && !I[v * w + u] && A.length < 254) A.push([u, v]), I[v * w + u] = A.length } }
    if (!A.length) return; const N = Math.ceil(Math.sqrt(A.length)), S = N * BP, V = Math.ceil(A.length / N) * BP, T = new Uint8Array(S * V * 4);
    A.forEach(([u, v], i) => { const t = namaluj(B, u * BU - SX / 2 - 1.5, v * BU - SZ / 2 - 1.5, BP, BP, 1, 4), a = i % N * BP, b = (i / N | 0) * BP; for (let j = 0; j < BP; j++) T.set(t.subarray(j * BP * 4, (j + 1) * BP * 4), ((b + j) * S + a) * 4) });
    U.silB.value = obr(T, S, V, 4, false); U.silI.value = Object.assign(new THREE.DataTexture(I, w, h, THREE.RedFormat), { unpackAlignment: 1, needsUpdate: true }); U.silN.value = N; znovu(3) };
  const zeme = () => C.zem ??= C.filter(s => !s.most);
  // půl šířky vozovky, na které místo leží (0 = žádná), ať lidé chodí po chodníku
  let SI = null; const sirka = (x, z) => { if (!C) return 0; if (!SI) { SI = new Map; for (const s of C) if (s.k && s.k < 30 && !s.pr) for (let i = s.a + 1; i < s.a + s.n; i++) { const q = [s.X[i - 1] / 10, s.Z[i - 1] / 10, s.X[i] / 10, s.Z[i] / 10, s.w]; for (let v = Math.floor((Math.min(q[1], q[3]) - 4) / 50); v <= Math.floor((Math.max(q[1], q[3]) + 4) / 50); v++) for (let u = Math.floor((Math.min(q[0], q[2]) - 4) / 50); u <= Math.floor((Math.max(q[0], q[2]) + 4) / 50); u++) { const k = u + '_' + v; (SI.get(k) ?? SI.set(k, []).get(k)).push(q) } } }
    let n = 4, w = 0; for (const [a, b, c, d, h] of SI.get(Math.floor(x / 50) + '_' + Math.floor(z / 50)) ?? []) { const e = c - a, f = d - b, t = Math.max(0, Math.min(1, ((x - a) * e + (z - b) * f) / (e * e + f * f || 1))), v = Math.hypot(x - a - e * t, z - b - f * t); if (v < n) n = v, w = h } return w };
  return {
    dej, centrum, sirka, hotovo: () => !!C,
    zdalky: async (m, px) => { if (await centrum) dej(m, kus(zeme(), -SX / 2, -SZ / 2, SX, SZ, px, 2), 1), znovu(3) },
    zblizka: (m, x, z, v) => { if (C) dej(m, kus(zeme(), x - v / 2, z - v / 2, v, v, .8, 4), 2) },
    dlazdice: async k => rozbalSilnice(await gz(`${cesta}${k}.s`)),
    stredni: (m, L, x, z, v) => dej(m, { ...posun(kus(L, -v / 2, -v / 2, v, v, 2, 2), x, z) }, 1),
    podrobna: (m, L, x, z, v) => dej(m, { ...posun(kus(L, -v / 2, -v / 2, v, v, 1, 4), x, z) }, 2),
    // svodidla mezi pásy dálnic a okruhů: nízká zídka po terénu, jen u podrobných dlaždic
    svodidla: (L, d) => { const p = [], I = [], T = .28, H = .9; for (const s of L) if (s.k === 30) for (let i = s.a + 1; i < s.a + s.n; i++) { const x1 = s.X[i - 1] / 10, z1 = s.Z[i - 1] / 10, x2 = s.X[i] / 10, z2 = s.Z[i] / 10, l = Math.hypot(x2 - x1, z2 - z1), m = Math.ceil(l / 10), nx = (z2 - z1) / l * T, nz = (x1 - x2) / l * T;
        for (let q = 0; q < m; q++) { const n = p.length / 3, B = [q / m, (q + 1) / m].map(f => [x1 + (x2 - x1) * f, z1 + (z2 - z1) * f]); if (B.some(([x, z]) => Math.abs(x) > 500 || Math.abs(z) > 500)) continue; for (const [x, z] of B) { const y = d.vy(x + d.x, z + d.z); p.push(x - nx, y - .6, z - nz, x - nx * .6, y + H, z - nz * .6, x + nx * .6, y + H, z + nz * .6, x + nx, y - .6, z + nz) } for (const a of [0, 1, 2]) I.push(n + a, n + a + 1, n + a + 4, n + a + 1, n + a + 5, n + a + 4) } }
      if (!I.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); const m = new THREE.Mesh(g, SVM ??= new THREE.MeshStandardMaterial({ color: '#ddd6ca', roughness: 1, flatShading: true, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; return m },
    obzor: async (m, x0, z0, sx, sz, px) => { try { dej(m, kus(rozbalSilnice(await gz(cesta + 'o.bin')), x0, z0, sx, sz, px, 2, 1), 3); znovu(3) } catch (e) { console.warn('silnice na obzoru', e) } }
  } };
const posun = (q, x, z) => (q.o[0] += x, q.o[1] += z, q);
