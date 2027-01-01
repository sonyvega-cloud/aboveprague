// Počasí nad Prahou podle ČHMÚ (/api/pocasi) a zkoušení kteréhokoli počasí ručně. Jak se data skládají, je v api/pocasi.mjs.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, f) => a + (b - a) * f;
const ch = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16), mich = (a, b, f) => '#' + [0, 1, 2].map(i => Math.round(lerp(ch(a, i), ch(b, i), clamp(f, 0, 1))).toString(16).padStart(2, '0')).join('');
const TX = {
  cs: { pocasi: 'Počasí', pcZk: 'Vyzkoušej si počasí', pcTed: 'Skutečné', pcJasno: 'Jasno', pcMraky: 'Mraky', pcMlha: 'Mlha', pcDest: 'Déšť', pcSnezi: 'Sněžení', pcBourka: 'Bouřka', pcBila: 'Zasněžená Praha', pcHod: 'Nejbližší hodina', pcNyni: 'Teď', pcZa: (m, h) => `Za ${m} minut, ${h}`, pcNic: 'Počasí se teď nepovedlo načíst. Vyzkoušet si ho můžeš i tak.', pcBezR: 'Radar teď neposílá data.', pcStaci: 'Skutečné počasí se vrátí klepnutím na Skutečné.',
    sJasno: 'Jasno', sSkoro: 'Skoro jasno', sPolo: 'Polojasno', sObl: 'Oblačno', sZat: 'Zataženo', sMlha: 'Mlha', sBour: 'Bouřka', sMrh: 'Slabý déšť', sDest: 'Déšť', sLij: 'Silný déšť', sSnM: 'Slabé sněžení', sSn: 'Sněžení', sSnL: 'Husté sněžení', sSmi: 'Déšť se sněhem',
    vitr: 'vítr', naraz: 'v nárazech', snihL: cm => cm >= .5 ? `Na zemi leží asi ${Math.round(cm) || 1} cm sněhu.` : 'Sníh na zemi neleží.', prest: h => `Kolem ${h} by mělo přestat.`, porad: 'Nejmíň hodinu to ještě potrvá.', prijde: (c, h) => `${c} sem dorazí kolem ${h}.`, sucho: 'Nejbližší hodinu má být sucho.', mimo: 'Padá jen na části mapy.',
    mer: (s, h, r) => `${s ? `Teplota a vítr: ${s}, ${h}. ` : ''}${r ? `Radar: ${r}.` : ''}`, zdrP: 'Měření, radar i předpověď: ', upr: ', upraveno.', pcP: 'Předpověď pro Prahu', dnes: 'Dnes', vnoci: 'V noci', zitraV: 'Zítra', srN: { dest: 'Déšť', snih: 'Sněžení', smi: 'Déšť se sněhem' } },
  en: { pocasi: 'Weather', pcZk: 'Try any weather', pcTed: 'Real', pcJasno: 'Clear', pcMraky: 'Clouds', pcMlha: 'Fog', pcDest: 'Rain', pcSnezi: 'Snow', pcBourka: 'Storm', pcBila: 'Snow-covered Prague', pcHod: 'The next hour', pcNyni: 'Now', pcZa: (m, h) => `In ${m} minutes, ${h}`, pcNic: 'The weather could not be loaded right now. You can still try any weather.', pcBezR: 'The radar is not sending data right now.', pcStaci: 'Tap Real to go back to the real weather.',
    sJasno: 'Clear', sSkoro: 'Mostly clear', sPolo: 'Partly cloudy', sObl: 'Mostly cloudy', sZat: 'Overcast', sMlha: 'Fog', sBour: 'Thunderstorm', sMrh: 'Light rain', sDest: 'Rain', sLij: 'Heavy rain', sSnM: 'Light snow', sSn: 'Snow', sSnL: 'Heavy snow', sSmi: 'Sleet',
    vitr: 'wind', naraz: 'gusts', snihL: cm => cm >= .5 ? `About ${Math.round(cm) || 1} cm of snow on the ground.` : 'No snow on the ground.', prest: h => `It should stop around ${h}.`, porad: 'It will last for at least another hour.', prijde: (c, h) => `${c} should arrive around ${h}.`, sucho: 'The next hour should stay dry.', mimo: 'It is falling on part of the map only.',
    mer: (s, h, r) => `${s ? `Temperature and wind: ${s}, ${h}. ` : ''}${r ? `Radar: ${r}.` : ''}`, zdrP: 'Measurements, radar and forecast: ', upr: ', modified.', pcP: 'Forecast for Prague (in Czech)', dnes: 'Today', vnoci: 'Tonight', zitraV: 'Tomorrow', srN: { dest: 'Rain', snih: 'Snow', smi: 'Sleet' } }
};
// značky v tlačítku a v panelu
const MR = '<path d="M7 19a5 5 0 01-.6-9.960A6.500 6.500 0 0119 10.600 4.300 4.300 0 0118.500 19z" fill="#9fb0bd"/>', SL = '<circle cx="12" cy="12" r="5.200" fill="#f7b92e"/><path d="M12 1.500v3M12 19.500v3M1.500 12h3M19.500 12h3M4.600 4.600l2.100 2.100M17.300 17.300l2.100 2.100M4.600 19.400l2.100-2.100M17.300 6.700l2.100-2.100" stroke="#f7b92e" stroke-width="2.200" stroke-linecap="round"/>', ME = '<path d="M20 14.500A8.500 8.500 0 019.500 4 8.500 8.500 0 1020 14.500z" fill="#c9d4ff"/>', N = s => `<g transform="translate(0 -4)">${MR}</g>${s}`, kap = '#3f8fd0';
const ZN = { jasno: SL, noc: ME, polo: `<g transform="translate(5 -4) scale(.8)">${SL}</g><g transform="translate(-1 2)">${MR}</g>`, mraky: MR, dest: N(`<path d="M8 17.500l-1.200 4M12.500 17.500l-1.200 4M17 17.500l-1.200 4" stroke="${kap}" stroke-width="2.200" stroke-linecap="round"/>`), snezi: N('<g fill="#6fb4e6"><circle cx="7.500" cy="18.500" r="1.500"/><circle cx="12.500" cy="21" r="1.500"/><circle cx="17" cy="18.300" r="1.500"/></g>'), bourka: N('<path d="M13 14l-4 5.500h3L10.500 24l5.500-6h-3.200l1.700-4z" fill="#f2a900"/>'), mlha: '<path d="M4 7h16M2.500 12h14M8 17h13" stroke="#9fb0bd" stroke-width="2.600" stroke-linecap="round"/>' };
const hodF = new Intl.DateTimeFormat('cs-CZ', { timeZone: 'Europe/Prague', hour: 'numeric', minute: '2-digit' }), denF = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Prague' });
const svg = k => `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">${ZN[k]}</svg>`;
// ručně zvolené počasí: srážky 0 až 1, podíl sněhu, oblačnost, dohlednost v km, vítr odkud a kolik m/s, bouřka
const RUCNE = { jasno: { de: 0, sn: 0, ob: 0, vid: 40, v: 2 }, mraky: { de: 0, sn: 0, ob: .72, vid: 25, v: 5 }, mlha: { de: 0, sn: 0, ob: .8, vid: .25, v: 1 }, dest: { de: .75, sn: 0, ob: 1, vid: 9, v: 5 }, snezi: { de: .8, sn: 1, ob: .97, vid: 4, v: 2.5, zem: 1 }, bourka: { de: 1, sn: 0, ob: 1, vid: 6, v: 10, bo: 1 } };
// odrazivost radaru v dBZ na sílu srážek 0 až 1: 6 dBZ je mrholení, 40 a víc liják
const sila = z => z ? clamp(.16 + (z - 6) / 40, 0, 1) : 0;

export function pripojPocasi(P) {
  const { THREE, sc, cam, ov, he, mlha, U, M, T, t, el, tl, od, akce, otevri, obsah: O, obnov, znovu, naladit, klid, mobil, tlacitko: B } = P; for (const j in TX) Object.assign(T[j], TX[j]);
  let D = null, zkouska = 'ted', posun = 0, bila = false, poprve = true, chybi = false, W = { de: 0, sn: 0, ob: .2, vid: 40, vx: 0, vz: 0, bo: 0, zem: 0, mo: 0 };
  const C = { ...W }, NP = 16, pole = new Uint8Array(NP * NP * 4), pT = new THREE.DataTexture(pole, NP, NP); pT.minFilter = pT.magFilter = THREE.LinearFilter;
  const uP = { value: new THREE.Vector4(0, 0, .5, .5) }, cerstvy = () => D?.radar && Date.now() - D.radar.cas < 40 * 6e4 ? D.radar : null;

  // ---------- co se má ukázat ----------
  // body radaru, které leží na mapě
  const naMape = (() => { let k = '', a = []; return R => { const q = R.stred.join() + R.km; if (q !== k) { k = q; a = []; for (let y = 0; y < R.n; y++) for (let x = 0; x < R.n; x++) if (Math.abs((x - R.stred[0]) * R.km * 1000) < M.SX / 2 + 300 && Math.abs((y - R.stred[1]) * R.km * 1000) < M.SZ / 2 + 300) a.push(y * R.n + x) } return a } })();
  const krok = m => cerstvy()?.kroky.find(k => k[0] === m) ?? null;
  // jeden slabý bod bývá jen šum, srážky jsou až dva body nebo jeden silnější
  const nad = k => { const a = naMape(D.radar).map(i => k[1][i]), v = a.filter(x => x); return v.length > 1 || v[0] >= 10 ? { max: Math.max(...v), cast: v.length / a.length } : null };
  const podilSn = () => D?.tw == null ? (P.zimni() ? .5 : 0) : clamp((1.7 - D.tw) / 1.2, 0, 1);
  const skut = (m = posun) => {
    if (!D) return { de: 0, sn: 0, ob: .2, vid: 40, v: 2, sm: 250, bo: 0, zem: 0 };
    const k = krok(m), s = k ? nad(k) : null, de = k ? (s ? sila(s.max) : 0) : D.srazky > 0 ? clamp(.2 + D.srazky / 3, 0, 1) : 0;
    return { de, cast: s?.cast ?? 1, k: s && k, sn: podilSn(), ob: Math.max(D.oblac ?? .3, de ? .85 : 0), vid: D.vid ?? 40, mlha: D.mlha || D.vid != null && D.vid < 1, v: D.vitr ?? 2, sm: D.smer ?? 250, bo: D.bourka && de ? 1 : 0, zem: P.rucneObdobi() ? 0 : clamp((D.snih ?? 0) / 3, 0, 1) };
  };
  const stav = () => zkouska === 'ted' ? skut() : { sm: D?.smer ?? 250, bo: 0, zem: skut().zem, ...RUCNE[zkouska] };
  const urci = () => {
    const s = stav(), a = s.sm * Math.PI / 180; W = { de: s.de, sn: s.sn, ob: s.ob, vid: s.vid, vx: -Math.sin(a) * s.v, vz: Math.cos(a) * s.v, bo: s.bo, zem: bila ? 1 : s.zem, mo: s.de ? 1 - s.sn : 0 };
    for (let i = 0; i < NP * NP; i++) pole[i * 4] = s.k ? sila(s.k[1][i]) * 255 : 255; pT.needsUpdate = true;
    if (s.k) { const R = D.radar, m = 1 / (R.km * 1000 * NP); uP.value.set(m, m, (R.stred[0] + .5) / NP, (R.stred[1] + .5) / NP) } else uP.value.set(0, 0, .5, .5);
    if (poprve || klid) { Object.assign(C, W); poprve = false } bPop(); naladit(); znovu(3)
  };

  // ---------- světlo a barvy ----------
  const svetlo = n => {
    const z = clamp((C.ob - .35) / .6, 0, 1) ** 1.8, m = clamp((3 - C.vid) / 2.8, 0, 1), d = 1 - n.noc, sed = (den, noc) => mich(noc, den, d), q = clamp(z * .85 + m * .3, 0, 1), b = C.bo * z;
    const o = { ...n, si: n.si * (1 - .84 * z) * (1 - .6 * m), oi: n.oi * (1 + .1 * z * d - .22 * b), sl: mich(n.sl, sed('#eef1f4', '#9db4ff'), z), ob: mich(n.ob, sed('#e6ecf2', '#7385b8'), q), n1: mich(mich(n.n1, sed('#9fb0be', '#141d33'), q), sed('#7f8c99', '#0d1424'), b), n2: mich(mich(n.n2, sed('#dbe2e6', '#2b3750'), q), sed('#b4bec6', '#232c40'), b) };
    for (const k of ['n1', 'n2']) o[k] = mich(o[k], sed('#d9dfe2', '#333f58'), m); o.ml = mich(mich(n.ml, o.n2, q), sed('#d9dfe2', '#333f58'), m); o.snih = Math.round(C.zem * 50) / 50; return o
  };

  // ---------- déšť a sníh ----------
  const POC = mobil ? 4500 : 9000, cas = { value: 0 }, platno = { value: new THREE.Vector2(1, 1) };
  const castice = snih => {
    const g = new THREE.InstancedBufferGeometry(), a = new Float32Array(POC * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); for (let i = 0; i < POC; i++) a[i * 4 + 3] = (i + .5) / POC;
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('nah', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = 0;
    const u = { cas, platno, pole: { value: pT }, uP, stred: { value: new THREE.Vector3 }, roz: { value: new THREE.Vector3(1, 1, 1) }, jede: { value: new THREE.Vector3 }, smer: { value: new THREE.Vector3(0, -1, 0) }, vel: { value: 1 }, mn: { value: 0 }, barva: { value: new THREE.Color }, pru: { value: 1 } };
    const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: 2, vertexShader: `attribute vec4 nah;uniform vec3 stred,roz,jede,smer;uniform float cas,vel,mn;uniform vec2 platno;uniform sampler2D pole;uniform vec4 uP;varying vec2 q;varying float sil;
void main(){vec3 f=fract(nah.xyz+jede-stred/roz);vec3 p=stred+(f-.5)*roz;
${snih ? 'float h=nah.w*97.;p.xz+=vel*5.*vec2(sin(cas*1.1+h*6.),cos(cas*.9+h*9.));' : ''}
float i=texture2D(pole,p.xz*uP.xy+uP.zw).r;vec3 e=abs(f-.5)*2.;sil=step(fract(nah.w*61.8),i*mn)*(1.-smoothstep(.8,1.,max(e.x,e.z)))*(1.-smoothstep(.85,1.,e.y));q=position.xy;
vec4 a=projectionMatrix*viewMatrix*vec4(p,1.);
${snih ? `float r=max(vel*(.6+.8*fract(nah.w*33.7))*projectionMatrix[1][1]/a.w,1.1/platno.y);q=vec2(position.x,position.y*2.-1.);r=min(r,.011);a.xy=(projectionMatrix*viewMatrix*vec4(p,1.)).xy+q*r*vec2(platno.y/platno.x,1.)*a.w;`
      : `vec4 b=projectionMatrix*viewMatrix*vec4(p-smer*vel*(.6+.8*fract(nah.w*33.7)),1.);if(a.w<.2||b.w<.2)sil=0.;else{vec2 d=(b.xy/b.w-a.xy/a.w)*platno;float l=max(length(d),.001);vec2 n=vec2(-d.y,d.x)/l;vec4 c=mix(a,b,position.y);c.xy+=n*position.x*${mobil ? '1.2' : '1.5'}/platno*c.w;a=c;}`}
gl_Position=sil>0.?a:vec4(2.,2.,2.,1.);}`, fragmentShader: `uniform vec3 barva;uniform float pru;varying vec2 q;varying float sil;void main(){float a=${snih ? '1.-smoothstep(.55,1.,length(q))' : '(1.-abs(q.x)*.5)*(1.-q.y*.85)'};gl_FragColor=vec4(barva,a*pru*sil);
#include <colorspace_fragment>
}` });
    const s = new THREE.Mesh(g, m); s.frustumCulled = false; s.visible = false; s.renderOrder = 5; sc.add(s); return { s, u, g, off: new THREE.Vector3 };
  };
  const de = castice(false), sn = castice(true), vA = new THREE.Vector3;
  const pohni = (p, snih, dt, hust) => {
    p.s.visible = hust > .02; if (!p.s.visible) return; const z = P.zemR(), d = cam.position.distanceTo(ov.target), u = p.u;
    // ze země skutečné měřítko, nad mapou se kapky zvětšují s výškou kamery, jinak by vidět nebyly; velikost jde po stupních, ať se při přiblížení nepřelévají
    const S = z ? 34 : 2 ** (Math.round(Math.log2(d * 1.5) * 3) / 3), V = z ? 17 : S * .6; u.roz.value.set(S, V, S); if (z) u.stred.value.copy(cam.position); else u.stred.value.lerpVectors(ov.target, cam.position, .4);
    const pad = z ? (snih ? 1.5 : 12) : V / (snih ? 7 : 1.15), k = pad / (snih ? 2.4 : 11); vA.set(C.vx * k, -pad, C.vz * k); const l = Math.hypot(vA.x, vA.z), mx = pad * (snih ? 1.6 : .7); if (l > mx) { vA.x *= mx / l; vA.z *= mx / l }
    if (!klid) { p.off.x = (p.off.x + vA.x * dt / S) % 1; p.off.y = (p.off.y + vA.y * dt / V) % 1; p.off.z = (p.off.z + vA.z * dt / S) % 1 } u.jede.value.copy(p.off); u.smer.value.copy(vA).normalize();
    u.vel.value = snih ? z ? .024 : d * .0019 : z ? .5 : d * .026; u.mn.value = Math.min(1, hust * 1.1); p.g.instanceCount = Math.round(POC * clamp(.3 + hust, 0, 1) * setri); const n = U.noc.value;
    u.barva.value.set(snih ? mich('#ffffff', '#c9d3ee', n) : mich('#dbe8f4', '#a9bce0', n)); u.pru.value = snih ? .95 : z ? .6 : .75
  };

  // ---------- mraky ----------
  const MK = mobil ? 24 : 36, KU = 7, OB = 7600, mU = { posM: { value: new THREE.Vector2 }, kryt: { value: 0 }, cil: { value: new THREE.Vector3(0, 0, -1) }, oko: { value: new THREE.Vector3 }, nahore: { value: 1 }, blz: { value: 900 } };
  const mM = new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: .12 }), mr = (() => {
    const z = new THREE.IcosahedronGeometry(1, 2), g = new THREE.InstancedBufferGeometry(); g.index = z.index; g.setAttribute('position', z.attributes.position); g.setAttribute('normal', z.attributes.normal); const c = [], o = [], R = Math.random;
    for (let i = 0; i < MK; i++) { const x = R() * OB, zz = R() * OB, y = 560 + R() * 190, v = .8 + R() * .6; for (let k = 0; k < KU; k++) { const a = k / KU * 6.28 + R(), d = k ? 90 + R() * 75 : 0; c.push(x, y, zz, (i + .5) / MK); o.push(Math.cos(a) * d * 1.5 * v, (k ? R() * 30 - 18 : 20) * v, Math.sin(a) * d * .8 * v, (k ? 52 + R() * 34 : 92) * v) } }
    g.setAttribute('mC', new THREE.InstancedBufferAttribute(new Float32Array(c), 4)); g.setAttribute('mO', new THREE.InstancedBufferAttribute(new Float32Array(o), 4)); g.instanceCount = MK * KU;
    // mrak, který by stál mezi okem a místem, na které se člověk dívá, se scvrkne pryč
    mM.onBeforeCompile = q => { Object.assign(q.uniforms, mU); q.vertexShader = 'attribute vec4 mC,mO;uniform vec2 posM;uniform vec3 cil,oko;uniform float kryt,nahore,blz;\n' + q.vertexShader.replace('#include <begin_vertex>', `
vec3 st=vec3(mod(mC.x+posM.x,${OB}.)-${OB / 2}.,mC.y,mod(mC.z+posM.y,${OB}.)-${OB / 2}.);vec3 kn=st-oko;float vz=length(kn);
float kk=smoothstep(mC.w-.04,mC.w+.04,kryt)*(1.-smoothstep(${OB * .42}.,${OB * .5}.,max(abs(st.x),abs(st.z))));
kk*=mix(1.,(1.-smoothstep(.95,.982,dot(kn/vz,cil)))*smoothstep(blz*.8,blz*1.2,vz),nahore);
vec3 transformed=st+(mO.xyz+position*mO.w*vec3(1.,.72,1.))*kk;`) };
    const s = new THREE.Mesh(g, mM); s.frustumCulled = false; s.visible = false; sc.add(s); return s
  })();

  // ---------- blesk ----------
  const bG = new THREE.BufferGeometry(), bP = new Float32Array(20 * 3), bM = new THREE.MeshBasicMaterial({ color: '#fff6cf', transparent: true, opacity: 0, side: 2, fog: false, depthWrite: false }), bl = new THREE.Mesh(bG, bM); { const I = []; for (let i = 0; i < 9; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); bG.setIndex(I); bG.setAttribute('position', new THREE.BufferAttribute(bP, 3)); bl.frustumCulled = false; bl.visible = false; sc.add(bl) }
  let blZa = 2.5, blS = 0, blD = 0; const uder = (drz = 0) => { blD = drz;
    cam.getWorldDirection(vA); const z = P.zemR(), a = Math.atan2(vA.x, vA.z) + (Math.random() - .5) * (z ? .9 : .5), d = z ? 700 + Math.random() * 900 : cam.position.distanceTo(ov.target) * (.9 + Math.random() * .5); let x = cam.position.x + Math.sin(a) * d, zz = cam.position.z + Math.cos(a) * d; x = clamp(x, -M.SX / 2, M.SX / 2); zz = clamp(zz, -M.SZ / 2, M.SZ / 2);
    const y0 = P.zem(x, zz), s = clamp(d * .0035, 2, 9), px = Math.cos(a), pz = -Math.sin(a); let ox = (Math.random() - .5) * 160; for (let i = 0; i < 10; i++) { const f = i / 9, w = s * (1.15 - f); bP.set([x + px * (ox * (1 - f) - w), lerp(640, y0, f), zz + pz * (ox * (1 - f) - w), x + px * (ox * (1 - f) + w), lerp(640, y0, f), zz + pz * (ox * (1 - f) + w)], i * 6); ox += (Math.random() - .5) * 130 } bG.attributes.position.needsUpdate = true; blS = 1
  };

  // ---------- každý snímek ----------
  let dalsi = 0, svetloZa = 0, setri = 1, pomalu = 0, minule = 0, kreslil = false, zkusZa = 0, pokusu = 0; const LIN = { de: 1.1, sn: 1.2, ob: .9, vid: .9, vx: 1, vz: 1, bo: 1, zem: .55, mo: .5 };
  function tik(dt, now) {
    let jede = false; for (const k in LIN) { const r = W[k] - C[k]; if (Math.abs(r) > (k === 'vid' ? .05 : .004)) { C[k] += r * Math.min(1, dt * LIN[k] * 2); jede = true } else C[k] = W[k] }
    if (jede && now > svetloZa) { svetloZa = now + 130; naladit() } if (jede) znovu(1);
    U.mokro.value = C.mo; U.stM.value = C.ob < .95 ? Math.min(1, 4.4 * C.ob * (1 - C.ob)) * .34 * (1 - U.noc.value) * clamp(C.vid - 1, 0, 1) : 0; U.kape.value = C.de * (1 - C.sn); cas.value = klid ? 0 : now / 1000 % 3600;
    if (klid) return; const pada = C.de > .02, blesk = C.bo > .5; mU.posM.value.x = (mU.posM.value.x + C.vx * dt * 2.2) % OB; mU.posM.value.y = (mU.posM.value.y + C.vz * dt * 2.2) % OB; U.posS.value.x += C.vx * dt * 2.2; U.posS.value.y += C.vz * dt * 2.2; // mraky plují podle skutečného větru, dvakrát zrychleně
    if (blesk && (blZa -= dt) < 0) { blZa = 7 + Math.random() * 9; uder() } if (blS > 0) { if ((blD -= dt) < 0) blS = Math.max(0, blS - dt * 2.2); znovu(2) }
    // srážky 30× za vteřinu, samotné mraky 8×; když zařízení nestíhá, kapek i snímků ubude a mraky stojí, dokud se mapou nehýbe
    const d = now - minule; minule = now; if (kreslil && d < 700 && !P.nacita()) pomalu = lerp(pomalu, d, .2); kreslil = false;
    if (setri === 1 && pomalu > 75) { setri = .5; zkusZa = now + 2e4 * 3 ** pokusu++ } else if (setri < 1 && now > zkusZa && pokusu < 4) { setri = 1; pomalu = 0 } // zpomalení mohlo být jen chvilkové
    if ((pada || C.ob > .08 && setri === 1) && now >= dalsi) { dalsi = now + (pada ? setri < 1 ? 90 : 32 : 120); kreslil = true; znovu(1) }
  }
  // těsně před vykreslením: kamera už stojí, kde má
  let kdy = 0; function kresli(now, intenzita) {
    const dt = Math.min(.25, (now - kdy) / 1000), z = P.zemR(), d = cam.position.distanceTo(ov.target); kdy = now; P.platno(platno.value); pohni(de, false, dt, C.de * (1 - C.sn)); pohni(sn, true, dt, C.de * C.sn);
    mr.visible = C.ob > .05; if (mr.visible) { mU.kryt.value = C.ob * .95; mU.oko.value.copy(cam.position); cam.getWorldDirection(mU.cil.value); mU.nahore.value = z ? 0 : 1; mU.blz.value = Math.max(700, d); const n = U.noc.value, s = clamp((C.ob - .5) * 2, 0, 1); mM.color.set(mich(mich('#ffffff', '#c3cbd3', s), '#8a95a1', C.bo)); mM.emissiveIntensity = .28 * (1 - n) * (1 - .6 * C.bo) }
    const m = clamp((4 - C.vid) / 3.75, 0, 1); if (z) { mlha.far = Math.min(2600, Math.max(140, C.vid * 1000)); mlha.near = Math.min(260, mlha.far * .06) } else if (m > .01) { mlha.near = d * lerp(1.3, .62, m); mlha.far = d * lerp(6, 1.95, m) } else { mlha.near = 1e5; mlha.far = 2e5 }
    const f = blS * blS; he.intensity = intenzita * (1 + .9 * f); bl.visible = f > .01; bM.opacity = Math.min(1, f * 1.6)
  }

  // ---------- slova ----------
  const hod = T => hodF.format(T), druh = s => s.sn > .75 ? 'snih' : s.sn < .25 ? 'dest' : 'smi';
  const slovo = s => s.bo ? 'sBour' : s.de ? druh(s) === 'smi' ? 'sSmi' : (druh(s) === 'snih' ? ['sSnM', 'sSn', 'sSnL'] : ['sMrh', 'sDest', 'sLij'])[s.de < .42 ? 0 : s.de < .85 ? 1 : 2] : s.mlha || s.vid < 1 ? 'sMlha' : ['sJasno', 'sSkoro', 'sPolo', 'sObl', 'sZat'][s.ob < .1 ? 0 : s.ob < .32 ? 1 : s.ob < .6 ? 2 : s.ob < .9 ? 3 : 4];
  const znak = s => s.bo ? 'bourka' : s.de ? s.sn > .5 ? 'snezi' : 'dest' : s.mlha || s.vid < 1 ? 'mlha' : s.ob > .6 ? 'mraky' : s.ob > .25 ? 'polo' : P.noc() ? 'noc' : 'jasno';
  const tep = () => D?.t == null ? '' : `${Math.round(D.t) || 0} °C`.replace('-', '−');
  const bPop = () => { const s = stav(), q = zkouska === 'ted'; B.innerHTML = svg(znak(s)); B.append(q && tep() || t(q ? 'pocasi' : 'pc' + zkouska[0].toUpperCase() + zkouska.slice(1))); B.setAttribute('aria-label', `${t('pocasi')}: ${t(slovo(s))}${q && tep() ? ', ' + tep() : ''}`) };
  const vyhled = () => { const R = cerstvy(); if (!R) return D ? t('pcBezR') : ''; const r = R.kroky.map(k => [k[0], nad(k)]), ted = !!r[0][1], z = r.find(a => !!a[1] !== ted), h = z && hod(R.cas + z[0] * 6e4), s = skut(0); if (r.length < 2) return ''; return ted ? z ? t('prest')(h) : t('porad') : z ? t('prijde')(t('srN')[druh(s)], h) : t('sucho') };

  // ---------- panel ----------
  const zvol = z => { zkouska = z; if (z !== 'ted') posun = 0; blZa = 1.2; blS = 0; znovu(2); if (z !== 'snezi' && z !== 'ted') bila = false; urci(); obnov() };
  const panel = () => {
    const s = stav(), q = zkouska === 'ted', h = el('div', 'pcH'), i = el('span'), b = el('div'); i.innerHTML = svg(znak(s)); O.append(el('h2', '', t('pocasi')));
    if (D || !q) { b.append(el('b', '', q && tep() || t(slovo(s)))); const v = D?.vitr == null ? '' : `${t('vitr')} ${Math.round(D.vitr * 3.6)} km/h${D.naraz > D.vitr + 4 ? `, ${t('naraz')} ${Math.round(D.naraz * 3.6)}` : ''}`; b.append(el('span', '', q ? [tep() && t(slovo(s)), v].filter(Boolean).join(', ') : t('pcStaci'))); h.append(i, b); O.append(h) }
    if (!D && q) O.append(el('p', '', t(chybi ? 'pcNic' : 'pcNyni')));
    if (D && q) {
      const R = cerstvy(); O.append(el('p', '', [vyhled(), s.de && s.cast < .6 ? t('mimo') : '', D.snih == null ? '' : t('snihL')(D.snih)].filter(Boolean).join(' ')));
      if (R && R.kroky.length > 1) { // posuvník nad výhledem radaru: sloupce ukazují, jak silné srážky nad mapou budou
        const d = el('div', 'pcC'), sl = el('div', 'pcS'), r = el('input'), p = el('b'), K = R.kroky, j = Math.max(0, K.findIndex(k => k[0] === posun)); for (const k of K) { const e = el('i'), n = nad(k); e.style.height = (n ? 14 + 86 * sila(n.max) : 5) + '%'; if (n) e.className = 'p'; sl.append(e) } sl.setAttribute('aria-hidden', 'true');
        Object.assign(r, { type: 'range', min: 0, max: K.length - 1, step: 1, value: j }); const pis = () => { const m = K[+r.value][0], x = m ? t('pcZa')(m, hod(R.cas + m * 6e4)) : t('pcNyni'); p.textContent = x; r.setAttribute('aria-valuetext', `${x}, ${t(slovo(skut(m)))}`); [...sl.children].forEach((e, n) => e.classList.toggle('on', n === +r.value)) }; r.setAttribute('aria-label', t('pcHod')); r.oninput = () => { posun = K[+r.value][0]; pis(); urci(); b.lastChild.textContent = t(slovo(stav())) ; i.innerHTML = svg(znak(stav())) }; pis(); d.append(el('h3', '', t('pcHod')), p, sl, r); O.append(d) }
    }
    const c = el('div', 'cipy pcZ'); for (const k of ['ted', ...Object.keys(RUCNE)]) { const e = tl(t('pc' + k[0].toUpperCase() + k.slice(1)), () => zvol(k)); e.dataset.p = k; e.setAttribute('aria-pressed', k === zkouska); if (k !== 'ted') e.insertAdjacentHTML('afterbegin', svg(k === 'mraky' ? 'mraky' : k)); c.append(e) }
    const w = tl(t('pcBila'), () => { bila = !bila; w.setAttribute('aria-checked', bila); urci() }, 'prep'); w.setAttribute('role', 'switch'); w.setAttribute('aria-checked', bila); O.append(el('h3', '', t('pcZk')), c, w);
    if (D?.predp.length) { O.append(el('h3', '', t('pcP'))); for (const f of D.predp) { const dn = denF.format(new Date(f.od)), dnes = denF.format(Date.now()), zi = denF.format(Date.now() + 864e5), n = /noc/.test(f.n) ? t('vnoci') : dn === dnes ? t('dnes') : dn === zi ? t('zitraV') : f.n[0].toUpperCase() + f.n.slice(1).replace('středu', 'středa').replace('sobotu', 'sobota').replace('neděli', 'neděle'), p = el('p'); p.lang = 'cs'; p.append(el('b', '', n + ': '), [f.text, f.teplota, f.vitr, f.snih && 'Nový sníh: ' + f.snih].filter(Boolean).map(x => x.replace(/\.?$/, '.')).join(' ')); O.append(p) } }
    const z = el('p', 'mal', D ? t('mer')(D.stanice, D.mereno && hod(D.mereno), D.radar && hod(D.radar.cas)) + ' ' : ''); z.append(t('zdrP'), od('© ČHMÚ', 'https://opendata.chmi.cz/'), ', ', od('CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/deed.cs'), t('upr')); O.append(z)
  };
  const otevriP = () => otevri(panel, 'bPoc', 'pocasi', otevriP);

  // ---------- data ----------
  let nactiC = 0; const nacti = async () => { clearTimeout(nactiC); nactiC = setTimeout(nacti, 5 * 6e4); if (document.hidden) return; try { const r = await fetch('/api/pocasi'); if (!r.ok) throw Error(r.status); D = await r.json(); chybi = false; if (!krok(posun)) posun = 0 } catch (e) { console.warn('počasí', e); chybi = true; if (D && Date.now() - D.cas > 2 * 36e5) D = null } urci(); if (B.getAttribute('aria-pressed') === 'true' && !document.activeElement?.matches('#obsah input')) obnov() };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { setri = 1; pomalu = pokusu = 0 } if (!document.hidden && Date.now() - (D?.cas ?? 0) > 4 * 6e4) nacti() }); nacti();
  return { tik, kresli, svetlo, urci, popis: bPop, otevri: otevriP, posun: () => zkouska === 'ted' ? posun * 6e4 : 0, bila: (v = bila) => { if (v !== bila) { bila = v; urci(); if (B.getAttribute('aria-pressed') === 'true') obnov() } return bila }, zvol, uder, data: d => { if (d) { D = d; urci() } return D }, stav: () => ({ W, C, zkouska, posun, setri, blS, s: stav(), slovo: t(slovo(stav())), vyhled: vyhled() }) }
}
