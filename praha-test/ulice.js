// Živější ulice: podoba obyčejných domů, lavičky, koše, stojany, přístřešky a chodci.
// Mobiliář a pěší cesty jsou z OpenStreetMap (ODbL), d/vybaveni.bin; vše se kreslí jen kolem místa, na které se člověk dívá.
const { PI, sin, cos, hypot, floor, max, min, abs, atan2 } = Math;
const nah = i => { const x = sin(i * 127.1 + 11.7) * 43758.5; return x - floor(x) };

// ---------- domy: odstín podle výšky paty domu, ta je pro každý dům jiná a v datech už je ----------
export const ODSTIN = `if(fl==0.&&abs(gn.y)<.6){float zk=wP.y-vH,o1=sin(zk*3.1+vB.r*29.),o2=sin(zk*2.3+vB.b*43.+1.7);vec3 od=mix(mix(vec3(.80,.55,.27),vec3(.76,.43,.34),smoothstep(-.3,.3,o2)),mix(vec3(.47,.58,.46),vec3(.52,.60,.69),smoothstep(-.3,.3,o2)),smoothstep(-.25,.25,o1));bc=mix(bc,od,.34*smoothstep(.1,.9,abs(o1*o2)*1.7))*(1.+.07*sin(zk*4.3));}`;
// náhodné číslo domu pro podrobnou podobu: pata domu z vrcholů, o jednotku rozkolísané hodnoty se spojí
export const cislaDomu = (THREE, bf, o, nv) => {
  const V = new Int16Array(bf, o, nv * 6), C = new Uint8Array(bf, o + nv * 12, nv * 4), K = new Float64Array(nv), M = new Map, D = new Uint8Array(nv);
  for (let i = 0; i < nv; i++) { const k = (C[i * 4] * 65536 + C[i * 4 + 1] * 256 + C[i * 4 + 2]) * 65536 + (floor(V[i * 6 + 1] / 10 + .5) - V[i * 6 + 3] + 32768); K[i] = k; M.set(k, 1) }
  for (let i = 0; i < nv; i++) { const k = M.has(K[i] - 1) && !M.has(K[i] - 2) ? K[i] - 1 : K[i], h = sin(k % 99991 * 12.9898) * 43758.5453; D[i] = (h - floor(h)) * 255 }
  return new THREE.BufferAttribute(D, 1, true)
};
// přízemí: krám má rám, ceduli a markýzu, obytný dům obyčejná okna, vrata jsou dvoukřídlá. Nahrazuje původní výklady v praha.js.
export const PRIZEMI = `if(hy<0.&&vO>.99){float dq=vDm,kr=step(.42,dq),dv=step(.74,h)*step(1.,vO),ob=(1.-kr)*(1.-dv);
float lo=mix(mix(.3,.11,kr),.3,dv),v0=mix(mix(1.25,.7,kr),.05,dv),v1=mix(mix(2.75,2.85,kr),2.8,dv),ax=aa*1.2,ay=aa*3.;
float ss=smoothstep(lo,lo+ax,f.x)*smoothstep(1.-lo,1.-lo-ax,f.x)*smoothstep(v0,v0+ay,vH)*smoothstep(v1,v1-ay,vH),kz=clamp(1.4-aa*3.,0.,1.),s=ss*kz;
float rx=.045,rr=smoothstep(lo-rx,lo-rx+ax,f.x)*smoothstep(1.-lo+rx,1.-lo+rx-ax,f.x)*smoothstep(v0-.14,v0-.14+ay,vH)*smoothstep(v1+.14,v1+.14-ay,vH)*kz;
vec3 b1=dq<.52?vec3(.05,.16,.11):dq<.62?vec3(.2,.04,.035):dq<.74?vec3(.05,.09,.18):dq<.86?vec3(.16,.09,.04):vec3(.07,.07,.075);
diffuseColor.rgb*=1.-.09*step(.5,fract(vH/.62))*bl*step(vH,3.6)*step(dq,.7);
diffuseColor.rgb=mix(diffuseColor.rgb,mix(min(diffuseColor.rgb*1.25+.06,vec3(1.)),b1,kr*(1.-dv)),rr*.92);
float mu=max(smoothstep(.014+aa*.5,.014,abs(f.x-.5)),max(smoothstep(.035+aa,.035,abs(vH-2.3))*kr,smoothstep(.03+aa,.03,abs(vH-2.05))*(1.-kr)))*bl*(1.-dv);
vec3 sk=mix(vec3(.12,.17,.19),mix(vec3(.20,.25,.27),vec3(.33,.45,.52)*.6,ob),.5+.5*smoothstep(.9,2.8,vH));
float kd2=max(smoothstep(.01+aa*.5,.01,abs(f.x-.5)),max(smoothstep(.03+aa,.03,abs(vH-1.)),smoothstep(.03+aa,.03,abs(vH-2.1))))*bl;
vec3 vr=(dq<.33?vec3(.16,.07,.035):dq<.66?vec3(.045,.11,.08):vec3(.10,.06,.045))*(1.-.45*kd2)*(1.+.12*step(.5,f.x));
float sv=step(zhas-.2,h)*(1.-dv)*mix(step(zhas,fract(h*5.1)),1.,kr);
diffuseColor.rgb=mix(diffuseColor.rgb,mix(mix(sk,b1*1.3,mu),vr,dv),s*(1.-noc*.4*(1.-dv)));
totalEmissiveRadiance+=noc*s*(1.-mu*.8)*sv*vec3(1.,.66,.34)*mix(.5,.5+.35*smoothstep(3.1,.8,vH),kr);
float ce=kr*(1.-dv)*smoothstep(.1,.1+ax,f.x)*smoothstep(.9,.9-ax,f.x)*kz;
float ma=step(.68,dq)*step(dq,.9),cp=ce*mix(smoothstep(3.02,3.02+ay,vH)*smoothstep(3.42,3.42-ay,vH),smoothstep(2.35,2.35+ay,vH)*smoothstep(3.1,3.1-ay,vH),ma);
vec3 mk=mix(b1*1.5,mix(b1*3.2+.08,vec3(.82,.79,.7),step(.5,fract(f.x*6.))*clamp(1.-aa*6.,0.,1.)+.5*(1.-clamp(1.-aa*6.,0.,1.))),ma);
diffuseColor.rgb=mix(diffuseColor.rgb,mk,cp*.95);totalEmissiveRadiance+=noc*cp*(1.-ma)*sv*mk*.9;o=0.;}`;

// ---------- pomůcky na tvary ----------
// kus = [střed x, y, z, šířka, výška, hloubka, barva, {natočení kolem z, svit, část těla}]
const sloz = (THREE, kusy) => {
  const P = [], N = [], C = [], A = [], c = new THREE.Color;
  for (const [x, y, z, w, h, d, b, o = {}] of kusy) {
    const g0 = (o.valec ? new THREE.CylinderGeometry(w / 2 * (o.nahore ?? 1), w / 2, h, o.valec).scale(1, 1, d / w) : o.koule ? new THREE.IcosahedronGeometry(w / 2, 1).scale(1, h / w, d / w) : new THREE.BoxGeometry(w, h, d)), g = g0.index ? g0.toNonIndexed() : g0; if (o.rz) g.rotateZ(o.rz); if (o.ry) g.rotateY(-o.ry); g.translate(x, y, z);
    const n = g.attributes.position.count; c.set(b); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < n; i++) { C.push(c.r, c.g, c.b); A.push(o.cast ?? 0, o.kyv ?? 0, o.os ?? 0, o.svit ?? 0) } g.dispose()
  }
  const g = new THREE.BufferGeometry; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('dilT', new THREE.Float32BufferAttribute(A, 4)); return g
};
// položky míří čelem k +x
const DR = '#9a6b42', DR2 = '#85592f', KOV = '#3d4549', SED = '#9aa0a0';
const TVARY = [
  /* lavička */ [[.1, .46, 0, .13, .05, 1.7, DR], [-.06, .46, 0, .13, .05, 1.7, DR2], [-.2, .63, 0, .05, .13, 1.7, DR, { rz: .2 }], [-.24, .82, 0, .05, .13, 1.7, DR2, { rz: .2 }], ...[-.68, .68].flatMap(z => [[.1, .22, z, .06, .44, .07, KOV], [-.16, .42, z, .06, .84, .07, KOV, { rz: .16 }]])],
  /* koš */ [[0, .5, 0, .4, .78, .4, '#4b5a52', { valec: 8, nahore: 1.1 }], [0, .93, 0, .46, .07, .46, '#2f3a35', { valec: 8 }]],
  /* stojan na kola */ [...[-1, -.35, .35, 1].flatMap(z => [[-.3, .4, z, .05, .8, .05, SED], [.3, .4, z, .05, .8, .05, SED], [0, .8, z, .65, .05, .05, SED]])],
  /* přístřešek */ [[-.75, 1.25, 0, .05, 2.1, 3.5, '#a9c0c8', { svit: .1 }], [0, 2.48, 0, 1.75, .1, 3.9, '#454c50'], ...[-1.8, 1.8].flatMap(z => [[-.7, 1.2, z, .09, 2.4, .09, KOV], [-.15, 1.25, z, 1.1, 1.9, .04, '#a9c0c8', { svit: .1 }]]), [-.4, .48, -.3, .36, .05, 2, DR], [-.4, .24, -1.1, .06, .48, .06, KOV], [-.4, .24, .5, .06, .48, .06, KOV], [.1, 2.4, 0, .5, .05, 3, '#fff3d6', { svit: 1 }]],
  /* schránka */ [[0, 1.05, 0, .3, .62, .42, '#e58a1f'], [0, 1.4, 0, .36, .08, .48, '#c9731a'], [0, .36, 0, .09, .74, .09, KOV], [.155, 1.16, 0, .01, .05, .26, '#3a2a18']],
  /* pítko */ [[0, .45, 0, .26, .9, .26, '#35574c', { valec: 8, nahore: .8 }], [0, .93, 0, .46, .08, .46, '#2a463d', { valec: 8 }], [.05, 1.05, 0, .05, .2, .05, '#c9a24a']],
  /* plakátovací sloup */ [[0, .2, 0, 1.45, .4, 1.45, '#8d8577', { valec: 14 }], [0, 1.65, 0, 1.25, 2.5, 1.25, '#d8cbb0', { valec: 14, svit: .18 }], ...[0, 1.25, 2.5, 3.75, 5].map((a, i) => [cos(a) * .6, 1.55 + i % 2 * .2, sin(a) * .6, .14, 1.15, .62, ['#c8452f', '#2f6b8f', '#e0a23c', '#3f7a5a', '#6a4a7a'][i], { ry: a }]), [0, 3, 0, 1.5, .2, 1.5, '#3f5a50', { valec: 14 }], [0, 3.35, 0, 1.3, .5, 1.3, '#4a6a5e', { valec: 14, nahore: .1 }]],
  /* stánek */ [[-.1, 1.15, 0, 1.9, 2.3, 2.6, '#4f6b5a'], [.87, 1.55, 0, .06, .95, 2.1, '#ffe2ac', { svit: .9 }], [1.05, 1.02, 0, .5, .07, 2.3, DR], [.1, 2.42, 0, 2.5, .14, 3, '#33483d'], [1.25, 2.28, 0, .5, .3, 2.9, '#c8452f', { rz: -.3 }]],
  /* sloupek */ [[0, .42, 0, .14, .84, .14, '#3b4346', { valec: 7 }], [0, .88, 0, .18, .09, .18, '#c9b98a', { valec: 7 }]],
];
// postava kráčí k +x. cast: 1 svršek, 2 kalhoty, 3 vlasy, 4 deštník, 5 čepice a šála; kyv = směr kývání, os = výška kloubu
const TELO = [[0, 1.14, 0, .27, .62, .42, '#fff', { cast: 1, valec: 8, nahore: 1.05 }], [0, .83, 0, .25, .16, .38, '#fff', { cast: 1 }], [0, 1.6, 0, .25, .29, .24, '#e3b591', { cast: 9, koule: 1 }], [-.03, 1.68, 0, .28, .22, .27, '#fff', { cast: 3, koule: 1 }], [0, 1.43, 0, .1, .1, .1, '#e3b591', { cast: 9 }], ...[-1, 1].flatMap(q => [[0, .42, q * .1, .15, .8, .15, '#fff', { cast: 2, kyv: q, os: .8 }], [.05, .05, q * .1, .27, .1, .13, '#2c2724', { kyv: q, os: .8 }], [0, 1.14, q * .25, .12, .58, .12, '#fff', { cast: 1, kyv: -q * .8, os: 1.36 }], [0, .82, q * .25, .09, .1, .09, '#e3b591', { cast: 9, kyv: -q * .8, os: 1.36 }]]), [0, .72, 0, .46, .5, .5, '#fff', { cast: 6, valec: 8, nahore: .62 }], [-.1, 1.5, 0, .2, .42, .27, '#fff', { cast: 8 }], [-.22, 1.17, 0, .2, .44, .32, '#fff', { cast: 7 }], [0, 1.76, 0, .29, .15, .28, '#fff', { cast: 5, koule: 1 }], [0, 1.44, 0, .27, .11, .27, '#fff', { cast: 5, valec: 7 }], [.12, 1.72, .2, .03, .95, .03, '#333', { cast: 4 }], [.12, 2.2, .2, 1.15, .3, 1.15, '#fff', { cast: 4, valec: 9, nahore: .08 }]];
const SVRSEK = ['#b5483a', '#2f5f86', '#d9a441', '#54745a', '#e9e2d2', '#3c3f46', '#8a5a78', '#c9744a', '#6f93a8', '#7b6a4e', '#f2c14e', '#274a4a'], ZIMNI = ['#3a4250', '#6b2f2c', '#2f4a3e', '#7a6246', '#22262c', '#51607a', '#8c3f35', '#c2b59b'];

export const ulice = ({ THREE, svet, cam, U, chod, zed, znovu, klid, mobil, zemR, hodiny, zima, data, naNabrezi = () => false, vozovka = () => 0 }) => {
  const a = new Int16Array(data), nV = a[0], nC = a[1], BU = 100, B = new Map, kl = (x, z) => floor(x / BU) * 4096 + floor(z / BU);
  for (let i = 0, o = 2; i < nV; i++, o += 3) { const q = [a[o] / 10, a[o + 1] / 10, a[o + 2] % 1000 * PI / 180, floor(a[o + 2] / 1000)], k = kl(q[0], q[1]); (B.get(k) ?? B.set(k, []).get(k)).push(q) }
  const C = [], uz = new Map; for (let i = 0, o = 2 + nV * 3; i < nC; i++) { const w = a[o], n = a[o + 1], p = []; o += 2; for (let j = 0; j < n; j++, o += 2) p.push([a[o] / 10, a[o + 1] / 10]); let s = [0]; for (let j = 1; j < n; j++) s.push(s[j - 1] + hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1])); const c = { w, p, s, L: s[n - 1], i }; C.push(c); for (const [e, q] of [[0, p[0]], [1, p[n - 1]]]) { const k = kl(q[0] * 50, q[1] * 50); (uz.get(k) ?? uz.set(k, []).get(k)).push([c, e]) } }
  const mt = new THREE.Matrix4, kv = new THREE.Quaternion, Y = new THREE.Vector3(0, 1, 0), po = new THREE.Vector3, me = new THREE.Vector3;
  // ---------- mobiliář ----------
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .85 });
  mat.onBeforeCompile = q => { q.uniforms.noc = U.noc; q.uniforms.zima = U.zima; q.vertexShader = 'attribute vec4 dilT;varying float vSv,vNy;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSv=dilT.w;vNy=normal.y;'); q.fragmentShader = 'varying float vSv,vNy;uniform float noc,zima;\n' + q.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.89,.93,.97),smoothstep(.45,.8,vNy)*smoothstep(.2,.7,zima));').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=noc*vSv*diffuseColor.rgb*1.1;') };
  const KAP = (mobil ? [150, 70, 60, 16, 12, 12, 8, 6, 130] : [420, 190, 160, 40, 30, 30, 16, 12, 320]), R = mobil ? 130 : 230, ME = TVARY.map((t, i) => { const m = new THREE.InstancedMesh(sloz(THREE, t), mat, KAP[i]); m.count = 0; m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; svet.add(m); return m });
  const vys = new Map, vyska = q => { if (q.y === undefined) { q.y = chod(q[0], q[1]); q.ok = !naNabrezi(q[0], q[1]) } return q.y };
  let sx = 1e9, sz = 1e9, stav = '', klT = 0;
  const rozmisti = (x, z) => {
    const L = TVARY.map(() => []), r = Math.ceil(R / BU), bx = floor(x / BU), bz = floor(z / BU);
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (const q of B.get((bx + i) * 4096 + bz + j) ?? []) { const d = hypot(q[0] - x, q[1] - z); if (d < R) L[q[3]].push([d, q]) }
    L.forEach((l, k) => { l.sort((a, b) => a[0] - b[0]); const m = ME[k]; let n = 0; for (const [, q] of l) { if (n >= KAP[k]) break; vyska(q); if (!q.ok || zed(q[0], q[1])) continue; m.setMatrixAt(n++, mt.compose(po.set(q[0], q.y, q[1]), kv.setFromAxisAngle(Y, -q[2]), me.set(1, 1, 1))) } m.count = n; m.instanceMatrix.needsUpdate = true })
  };
  // ---------- chodci: jedna kresba pro všechny, nohy a ruce kývá grafika ----------
  const N = mobil ? 64 : 150, telo = sloz(THREE, TELO), iB = new Float32Array(N * 4), iK = new Float32Array(N * 3), cas = { value: 0 };
  telo.setAttribute('kdo', new THREE.InstancedBufferAttribute(iB, 4)); telo.setAttribute('kal', new THREE.InstancedBufferAttribute(iK, 3));
  const mL = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .9 }), VL = (q, stin) => { q.uniforms.casL = cas; q.uniforms.mokro = U.mokro; q.uniforms.zima = U.zima; q.vertexShader = 'attribute vec4 dilT,kdo;attribute vec3 kal;uniform float casL,mokro,zima;\n' + q.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position;float fa=sin(casL*5.4*kdo.y+kdo.x)*.52*dilT.y*kdo.z,co_=cos(fa),si_=sin(fa);
transformed=vec3(transformed.x*co_-(transformed.y-dilT.z)*si_,transformed.x*si_+(transformed.y-dilT.z)*co_+dilT.z,transformed.z);transformed.y+=abs(cos(casL*5.4*kdo.y+kdo.x))*.03*kdo.z;
if(dilT.x==4.)transformed*=step(.45,mokro)*step(kdo.w,.72);if(dilT.x==6.)transformed=mix(vec3(0.,.9,0.),transformed,step(kdo.w,.3));if(dilT.x==7.)transformed=mix(vec3(0.,1.2,0.),transformed,step(.62,kdo.w)*step(kdo.w,.84));if(dilT.x==8.)transformed=mix(vec3(0.,1.55,0.),transformed,step(kdo.w,.46));if(dilT.x==5.)transformed=mix(vec3(0.,1.6,0.),transformed,step(.3,zima)*step(kdo.w,.75));
` + (stin ? '' : `vec3 vKr=dilT.x==0.?color:dilT.x==9.?mix(color,vec3(.25,.12,.065),step(.84,fract(kdo.w*13.7))*.85):dilT.x==2.||dilT.x==6.?kal*(dilT.x==6.?1.6:1.):dilT.x==7.?vec3(.16,.2,.17):dilT.x==3.||dilT.x==8.?mix(vec3(.05,.03,.02),vec3(.35,.2,.09),fract(kdo.w*7.3)):dilT.x==4.||dilT.x==5.?mix(vec3(.55,.06,.05),vec3(.06,.12,.3),step(.5,fract(kdo.w*3.7))):instanceColor.rgb;vColor.rgb=vKr;`)) };
  mL.onBeforeCompile = q => VL(q); const lide = new THREE.InstancedMesh(telo, mL, N); lide.setColorAt(0, new THREE.Color); lide.frustumCulled = false; lide.castShadow = true; lide.count = 0; svet.add(lide);
  lide.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); lide.customDepthMaterial.onBeforeCompile = q => VL(q, true);
  const K = []; let blizko = [], sumW = 0;
  const bod = (c, s, kam) => { let j = 1; while (j < c.s.length - 1 && c.s[j] < s) j++; const p = c.p[j - 1], q = c.p[j], l = c.s[j] - c.s[j - 1] || 1, t = (s - c.s[j - 1]) / l, dx = (q[0] - p[0]) / l, dz = (q[1] - p[1]) / l; return [p[0] + dx * l * t - dz * kam, p[1] + dz * l * t + dx * kam, dx, dz] };
  // kolik lidí je venku podle hodiny, v zimě a v dešti méně
  const HUS = [.22, .14, .1, .06, .06, .1, .2, .42, .6, .68, .8, .92, 1, 1, 1, 1, 1, 1, .98, .9, .78, .64, .48, .34], hustota = () => HUS[new Date(hodiny()).getUTCHours?.() ?? 12] * (zima() ? .75 : 1) * (U.mokro?.value > .45 ? .55 : 1);
  const okoli = (x, z) => { blizko = []; sumW = 0; for (const c of C) { let s0 = -1, s1 = -1; for (let j = 0; j < c.p.length; j++) { const d = hypot(c.p[j][0] - x, c.p[j][1] - z); if (d < R * .8 || j && hypot((c.p[j][0] + c.p[j - 1][0]) / 2 - x, (c.p[j][1] + c.p[j - 1][1]) / 2 - z) < R * .8) { if (s0 < 0) s0 = c.s[max(0, j - 1)]; s1 = c.s[min(c.p.length - 1, j + 1)] } } if (s0 >= 0) { const w = (s1 - s0) * c.w; sumW += w; blizko.push([c, s0, s1, sumW]) } } };
  // kde vede vozovka, tam lidé chodí po jejím kraji
  const kraj = (c, n) => { if (!c.vz) { const s = c.L / 2, q = bod(c, s, 0); c.vz = [vozovka(q[0], q[1])] } return c.vz[0] ? c.vz[0] + .25 + n * .9 : .3 + n * 1.5 };
  const novy = (k, i) => { const r = Math.random() * sumW, q = blizko.find(b => b[3] >= r); if (!q) return null; const sm = Math.random() < .5 ? 1 : -1; return Object.assign(k ?? {}, { c: q[0], s: q[1] + Math.random() * (q[2] - q[1]), sm, b: kraj(q[0], Math.random()) * sm, n: Math.random(), v: 1 + Math.random() * .5, h: Math.random(), f: Math.random() * 6.3, y: null, i }) };
  const bar = new THREE.Color, obleci = zi => { const S = zi ? ZIMNI : SVRSEK; for (let i = 0; i < N; i++) { lide.setColorAt(i, bar.set(S[floor(nah(i * 3.1) * S.length)])); bar.set(['#2b3442', '#4a4238', '#5b6a7c', '#26282b', '#7a6a52', '#39434a'][floor(nah(i * 5.7) * 6)]); iK.set([bar.r, bar.g, bar.b], i * 3) } lide.instanceColor.needsUpdate = true; telo.attributes.kal.needsUpdate = true };
  let obl = null; const plneni = (x, z) => { okoli(x, z); const n = blizko.length ? min(N, Math.ceil(hustota() * sumW / (mobil ? 34 : 19))) : 0; while (K.length > n) K.pop(); for (let i = 0; i < n; i++) { const k = K[i]; if (!k || hypot(k.x - x, k.z - z) > R) K[i] = novy(k, i) } lide.count = K.length };
  const krokL = (dt, x, z, mer) => {
    for (let i = 0; i < K.length; i++) { const k = K[i]; if (!k) continue; k.s += k.v * k.sm * dt; if (k.s < 0 || k.s > k.c.L) { const e = k.s < 0 ? 0 : 1, q = k.c.p[e ? k.c.p.length - 1 : 0], V = (uz.get(kl(q[0] * 50, q[1] * 50)) ?? []).filter(v => v[0] !== k.c); if (V.length) { const [c, e2] = V[floor(Math.random() * V.length)]; k.c = c; k.s = e2 ? c.L : 0; k.sm = e2 ? -1 : 1 } else { k.sm *= -1; k.s = max(0, min(k.c.L, k.s)) } k.b = kraj(k.c, k.n) * k.sm }
      const [X, Z, dx, dz] = bod(k.c, k.s, k.b); let y = chod(X, Z); if (k.y != null && hypot(X - k.x, Z - k.z) < 3 && abs(y - k.y) > 1.3) y = k.y; const u = atan2(dz * k.sm, dx * k.sm); k.u = k.u == null ? u : k.u + atan2(sin(u - k.u), cos(u - k.u)) * min(1, dt * 5); k.y = k.y == null ? y : k.y + (y - k.y) * min(1, dt * 8 + .05); k.x = X; k.z = Z;
      const d = hypot(X - cam.position.x, Z - cam.position.z), vel = zed(X, Z) || naNabrezi(X, Z) || zemR() && d < 1.1 ? 0 : mer * (.93 + k.h * .13); lide.setMatrixAt(i, mt.compose(po.set(X, k.y, Z), kv.setFromAxisAngle(Y, -k.u), me.set(vel, vel, vel))); iB[i * 4] = k.f; iB[i * 4 + 1] = k.v; iB[i * 4 + 2] = 1; iB[i * 4 + 3] = k.h }
    lide.instanceMatrix.needsUpdate = true; telo.attributes.kdo.needsUpdate = true
  };
  let dotek = performance.now(), pred = 0, hodP = 0; for (const e of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart']) addEventListener(e, () => dotek = performance.now(), { passive: true });
  const smer = new THREE.Vector3;
  return {
    K, ME, lide, C,
    // volat v každém snímku; pohyb běží jen zblízka a po chvíli bez dotyku se zastaví
    tik(now, cil, skryt) {
      const zem = zemR(), v = zem ? 0 : cam.position.y / (svet.scale.y || 1) - chod(cil.x, cil.z), je = !skryt && (zem || v < 330); lide.visible = je; for (const m of ME) m.visible = je; if (!je) return;
      cam.getWorldDirection(smer); const x = zem ? cam.position.x + smer.x * R * .45 : cil.x, z = zem ? cam.position.z + smer.z * R * .45 : cil.z, zi = zima(), k = zi + '' + floor(now / 20000);
      if (hypot(x - sx, z - sz) > R * .16 || k !== stav) { const t = now - klT; if (t < 220) return; klT = now; sx = x; sz = z; stav = k; if (obl !== zi) obleci(obl = zi); rozmisti(x, z); plneni(x, z); krokL(0, x, z, zem ? 1 : 1.5); znovu() }
      const dt = min(.12, (now - pred) / 1000); if (klid || now - dotek > (mobil ? 20000 : 60000) || now - pred < (mobil ? 40 : 30)) return; pred = now; cas.value = now / 1000 % 3600; krokL(dt, x, z, zem ? 1 : 1.5); if (K.length) znovu()
    }
  }
};
