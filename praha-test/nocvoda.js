// Noc a řeka pro Above Prague: nasvícené památky, okna v dálce, živá voda. Všechno se počítá v materiálech, žádná nová světla ani data.

// ---------- nasvícené památky ----------
// barva světla × síla; kdo tu není, zůstává ve tmě jako dřív
// světlo je teple bílé a mírné, aby kámen zůstal kamenem a nezežloutl; SILA ztlumí nebo zesílí všechno najednou
const T = [1, .9, .76], B = [1, .94, .85], S = [.8, .9, 1], SILA = .56, k = (c, s) => c.map(v => v * s * SILA);
export const SVITI = {
  vit: k(B, 1.15), hrad: k(T, 1.35), jiri: k(T, .9), anna: k(T, .8), loreta: k(T, .8), strahov: k(T, .7), cernin: k(T, .55),
  mikulas: k(B, 1.1), malavez: k(T, .9), most: k(T, .8), mostecka: k(T, 1), petrin: k(B, 2.6), hanava: k(T, .9), metronom: k([1, .6, .5], .7),
  tyn: k(T, 1.05), radnice: k(T, .95), mikulas2: k(B, 1), prasna: k(T, .95), obecni: k(T, .8), klementinum: k(T, .55), krizovnik: k(T, .7), salvator: k(T, .7),
  rudolfinum: k(T, .9), nd: k(T, 1.35), muzeum: k(T, 1.3), vaclav: k(T, .9), opera: k(T, .8), stavovske: k(T, .7), jindrisska: k(T, .7), tancici: k(B, .6),
  petrpavel: k(T, 1.35), emauzy: k(B, .7), ludmila: k(T, .7), vitkov: k(B, .8), zizkov: k(S, .95), zofin: k(T, .6), sitkov: k(T, .8), staronova: k(T, .55), cyril: k(T, .6), hus: k(T, .6),
};
// přidá tvaru stavby údaj o nasvícení: barvu a výšku nad zemí v metrech
export function nasvit(THREE, mesh, b, zem) {
  const c = SVITI[b.id], g = mesh.geometry, P = g.attributes.position, n = P.count, A = new Float32Array(n * 4); if (!c) return;
  const a = b.uhel * Math.PI / 180, co = Math.cos(a), si = Math.sin(a);
  for (let i = 0; i < n; i++) { const x = P.getX(i), z = P.getZ(i); A.set(c, i * 4); A[i * 4 + 3] = P.getY(i) - zem(b.x + x * co - z * si, b.z + x * si + z * co) }
  g.setAttribute('svit', new THREE.BufferAttribute(A, 4));
}
// kousek pro materiál staveb (budovy/dily.js); reflektory svítí odspodu, po půlnoci slábnou
export const SVIT_V = 'attribute vec4 svit;varying vec4 vSv;\n';
// křídla Hradu jsou rozdělená mezi víc modelů i obyčejné domy, proto je vymezuje natočený obdélník kolem svatého Víta
const HRAD = g => `vec2 hq=${g}-vec2(-1175.,-930.);hq=vec2(hq.x*.9405-hq.y*.3398,hq.x*.3398+hq.y*.9405);float hr=step(-235.,hq.x)*step(hq.x,235.)*step(-75.,hq.y)*step(hq.y,118.);`;
export const SVIT_F = `if(vSv.r<.01&&noc>.01&&dr==0.&&abs(gn.y)<.55){${HRAD('wP.xz')}totalEmissiveRadiance+=noc*hr*.25*(.8+.2*dot(gn,vec3(.6,.3,.74)))*(1.-.65*smoothstep(.6,.85,zhas))*vec3(1.,.9,.76)*(diffuseColor.rgb*.95+.03);}
if(vSv.r>.01&&noc>.01&&dr!=2.){float st=abs(gn.y),vy=max(vSv.a,0.);
float si=(.42+.58*exp(-vy/26.))*(st>.55?.3:1.)*(.8+.2*dot(gn,vec3(.6,.3,.74)))*(1.-.65*smoothstep(.6,.85,zhas));
totalEmissiveRadiance+=noc*si*vSv.rgb*(diffuseColor.rgb*.95+.045);}`;

// mosty (stěny nad vodou) a křídla Hradu se kreslí společně s obyčejnými domy, proto se poznají podle místa
export const MOSTY_A_HRAD = (SX, SZ, TX, TZ) => `if(noc>.01&&abs(gn.y)<.75){${HRAD('wG')}hr*=fl==1.||fl==3.?0.:.19+.16*exp(-max(vH,0.)/16.);
float ms=textureLod(vseT,(wG+vec2(${SX / 2},${SZ / 2}))/vec2(${TX}.,${TZ}.),1.).b;float mo=smoothstep(.45,.8,ms)*.36;
totalEmissiveRadiance+=noc*max(hr,mo)*(.8+.2*dot(gn,vec3(.6,.3,.74)))*(1.-.65*smoothstep(.6,.85,zhas))*vec3(1.,.9,.76)*(diffuseColor.rgb*.95+.03);}`;

// ---------- okna v dálce ----------
// Když je okno menší než bod obrazovky, slévalo se dřív vše do stejné hnědé. Teď se okna sdruží do větších polí a každé pole buď svítí, nebo ne.
export const OKNA_V_DALI = `{float ms=clamp(aa*1.15-.25,0.,1.);if(ms>0.&&hy>0.){float lo=clamp(log2(aa*1.6),0.,2.6),l0=floor(lo),lf=lo-l0;
vec2 c0=floor(w/exp2(l0)),c1=floor(w/exp2(l0+1.));float s0=floor((wG.x+wG.y)/24.),h0=fract(sin(dot(c0+s0,vec2(12.9,78.2)))*43758.5),h1=fract(sin(dot(c1+s0,vec2(12.9,78.2)))*43758.5),p=mix(.6,.96,zhas);
float j=mix(smoothstep(p,p+.1,h0)*(.5+h0*.7),smoothstep(p,p+.1,h1)*(.5+h1*.7),lf);float da=smoothstep(1.2,4.5,aa);totalEmissiveRadiance+=noc*ms*mix(j*.95,(.1+.2*fract(sin(s0*7.7)*911.3))*(1.-zhas)*1.5,da)*mix(vec3(1.,.5,.15),vec3(1.,.66,.3),fract(h0*9.1));}}`;

// ---------- voda ----------
// SX, SZ = rozměr mapy, TX, TZ = rozměr textury celé mapy (násobek dlaždice)
export const vodaF = (SX, SZ, TX, TZ) => `
float vo=smoothstep(.35,.65,mk.b);if(vo>.01){
vec3 kV=(vec4(normalize(vViewPosition),0.)*viewMatrix).xyz;float vd=length(vViewPosition),el=max(kV.y,.03);vec2 da=-normalize(kV.xz+1e-5);
// vlnky: čtyři směry, malé mizí s dálkou, aby se voda netřpytila šumem
float t=casV*.9,bl=1.-smoothstep(60.,420.,vd),st=1.-smoothstep(500.,2600.,vd);vec2 q=wG,n=vec2(0.);
n+=vec2(.8,.6)*cos(dot(q,vec2(.8,.6))*.21+t*.8+sin(q.y*.05)*1.5)*.5*st;n+=vec2(-.5,.86)*cos(dot(q,vec2(-.5,.86))*.33-t*1.1+sin(q.x*.07)*1.3)*.45*st;
n+=vec2(.3,-.95)*cos(dot(q,vec2(.3,-.95))*1.15+t*1.9+sin(q.x*.31)*1.2)*.5*bl;n+=vec2(.97,.2)*cos(dot(q,vec2(.97,.2))*1.7-t*2.3+sin(q.y*.43)*1.4)*.4*bl;
vec3 nV=normalize(vec3(n.x*.085,1.,n.y*.085));float fr=.03+.97*pow(1.-clamp(dot(nV,kV),0.,1.),4.);
// břehy tmavší, střed řeky světlejší
float br=textureLod(vseT,(wG+vec2(${SX / 2},${SZ / 2}))/vec2(${TX}.,${TZ}.),3.5).b;
diffuseColor.rgb*=mix(.74,1.05,smoothstep(.45,1.,br))*(1.+.13*(n.x+n.y)*(1.-noc*.5));
diffuseColor.rgb=mix(diffuseColor.rgb,mix(cN,diffuseColor.rgb*1.5,.45),vo*fr*.3*(1.-noc*.6));
#if NUM_DIR_LIGHTS>0
vec3 sl=(vec4(directionalLights[0].direction,0.)*viewMatrix).xyz;vec3 hv=normalize(sl+kV);float od=max(dot(normalize(vec3(n.x*.16,1.,n.y*.16)),hv),0.);
totalEmissiveRadiance+=vo*directionalLights[0].color*(pow(od,420.)*.5*(.35+.65*max(bl,st*.6))+pow(od,46.)*.02)*(1.-.75*noc);
#endif
// noční odrazy: světlo lampy za vodou se protáhne směrem k divákovi
if(noc>.02){vec2 ko=vec2(-da.y,da.x);vec3 od2=vec3(0.);for(int i=0;i<9;i++){float f=(float(i)+.5)/9.,vy=mix(2.,26.,f*f);vec2 g=wG+da*min(vy/el*1.1,260.)+ko*(n.x*1.6+n.y*1.1)*(1.+f*2.);
vec2 L=step(abs(g.x),${SX / 2})*step(abs(g.y),${SZ / 2})*texture2D(lampT,g/vec2(${SX},${SZ})+.5).rg;od2+=(L.r+L.g*.8)*(1.-f*.72)*vec3(1.,.62-.06*f,.27);}
totalEmissiveRadiance+=vo*noc*od2*.3*(.72+.5*clamp(n.x+n.y,-1.,1.))*(.45+.55*fr+.25*(1.-el));}}
`;

// Voda se hýbe jen zblízka a chvíli po posledním doteku, potom mapa zase usne. tik(now) volat v každém snímku.
export function vlny({ THREE, cam, obr, SX, SZ, TX, TZ, hladina, znovu, klid, mobil }) {
  const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(obr, 0, 0, N, N); const M = g.getImageData(0, 0, N, N).data;
  const voda = (x, z) => { const u = (x + SX / 2) / TX * N | 0, v = (z + SZ / 2) / TZ * N | 0; return u >= 0 && v >= 0 && u < N && v < N && M[(v * N + u) * 4 + 2] > 128 };
  let dotek = performance.now(), pristi = 0, kdy = 0, je = false, posl = 0, ema = 16; const p = new THREE.Vector3, DOB = mobil ? 2e4 : 6e4, KROK = mobil ? 48 : 30;
  for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']) addEventListener(e, () => { dotek = performance.now() }, { passive: true, capture: true });
  const vidim = () => { if (cam.position.y > 900) return false; for (const x of [-.7, 0, .7]) for (const y of [-.8, -.4, 0, .35]) { p.set(x, y, .5).unproject(cam).sub(cam.position); if (p.y > -1e-4) continue; const t = (hladina() - cam.position.y) / p.y, d = t * p.length(); if (t > 0 && d < 1500 && voda(cam.position.x + p.x * t, cam.position.z + p.z * t)) return true } return false };
  return { voda, get jede() { return je }, tik(now) {
    if (klid || document.hidden) return; ema += (Math.min(200, now - posl) - ema) * .05; posl = now; if (ema > 45 || now - dotek > DOB) { je = false; return }
    if (now > kdy) { kdy = now + 300; je = vidim() } if (je && now >= pristi) { pristi = now + KROK; znovu(1) } } };
}
