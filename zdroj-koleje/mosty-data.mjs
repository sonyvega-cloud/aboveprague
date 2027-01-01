// porovná výšku, po které se chodí (mosty.bin + terén), s vrchem modelu mostů (fl 3) v dlaždicích
import fs from 'fs';import zlib from 'zlib';const P=process.argv[2]||'/home/user/aboveprague/praha-test/';
export const M=JSON.parse(fs.readFileSync(P+'d/meta.json'));const {SX,SZ,TL,NTX,NTZ,GX,GZ,RX,RZ}=M;const gz=f=>{const b=zlib.gunzipSync(fs.readFileSync(P+f));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
const tx=fs.readFileSync(P+'praha.js','utf8'),o0=tx.indexOf('const rozbal = '),src=tx.slice(o0,tx.indexOf('\nconst ',o0+5));export const rozbal=new Function(src+'\n;return rozbal')();
export const H=new Float32Array(GX*GZ);{const a=new Uint8Array(gz('d/teren.bin')),n=GX*GZ,v=new Int32Array(n);for(let j=0,q=0;j<GZ;j++)for(let i=0;i<GX;i++,q++){const z=a[q]|a[q+n]<<8;v[q]=(z>>1^-(z&1))+(i?v[q-1]:0)+(j?v[q-GX]:0)-(i&&j?v[q-GX-1]:0);H[q]=v[q]/100}}
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
export const zem=(x,z)=>{const a=cl((x+SX/2)/4,0,GX-1.001),b=cl((z+SZ/2)/4,0,GZ-1.001),i=a|0,j=b|0,u=a-i,v=b-j,q=j*GX+i;return lerp(lerp(H[q],H[q+1],u),lerp(H[q+GX],H[q+GX+1],u),v)};
const mo=gz('d/mosty.bin'),nm=new Uint32Array(mo,0,1)[0],mI=new Uint32Array(mo,4,nm),mH=new Int16Array(mo,4+nm*4,nm);export const MO=new Map();mI.forEach((i,k)=>MO.set(i,mH[k]/100));
export const most=(x,z)=>MO.get((z+SZ/2|0)*RX+(x+SX/2|0))??-99;export const chod=(x,z)=>Math.max(zem(x,z),most(x,z));
export const kol=JSON.parse(zlib.gunzipSync(fs.readFileSync(P+'d/koleje.bin')));
// trojúhelníky vrchu po buňkách 4 m
export const T=new Map();export let nT=0;
for(let i=0;i<NTX*NTZ;i++){if(!fs.existsSync(P+`d/${i}.bin`))continue;const b=fs.readFileSync(P+`d/${i}.bin`),dn=b.readUInt32LE(0);if(!dn)continue;const u=new Uint8Array(zlib.gunzipSync(b.subarray(4,4+dn)));const [bf,nv,ni]=rozbal(u,0),V=new Int16Array(bf,0,nv*6),C=new Uint8Array(bf,nv*12,nv*4),I=new Uint32Array(bf,nv*16,ni),cx=(i%NTX+.5)*TL-SX/2,cz=((i/NTX|0)+.5)*TL-SZ/2;
for(let k=0;k<ni;k+=3){if(C[I[k]*4+3]!==3)continue;const q=[0,1,2].map(s=>{const a=I[k+s]*6;return[V[a]*.02+cx,V[a+1]*.01,V[a+2]*.02+cz]});const D=(q[1][0]-q[0][0])*(q[2][2]-q[0][2])-(q[2][0]-q[0][0])*(q[1][2]-q[0][2]);if(Math.abs(D)<.01)continue;q.D=D;q.i=i;nT++;const X=q.map(a=>a[0]),Z=q.map(a=>a[2]);for(let a=Math.floor(Math.min(...X)/4);a<=Math.max(...X)/4;a++)for(let c=Math.floor(Math.min(...Z)/4);c<=Math.max(...Z)/4;c++){const key=a+','+c;(T.get(key)||T.set(key,[]).get(key)).push(q)}}}
export const vrch=(x,z)=>{let m=-99;for(const q of T.get(Math.floor(x/4)+','+Math.floor(z/4))||[]){const u=((x-q[0][0])*(q[2][2]-q[0][2])-(q[2][0]-q[0][0])*(z-q[0][2]))/q.D,v=((q[1][0]-q[0][0])*(z-q[0][2])-(x-q[0][0])*(q[1][2]-q[0][2]))/q.D;if(u>=-1e-4&&v>=-1e-4&&u+v<=1.0001)m=Math.max(m,q[0][1]+u*(q[1][1]-q[0][1])+v*(q[2][1]-q[0][1]))}return m};
