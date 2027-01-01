// Nájezdy na mosty: terén těsně za koncem mostovky dorovná k jejímu okraji. Výstup d/najezdy.json = [uzel sítě terénu, výška v cm, …].
// Pustit znovu po každé změně teren.bin, mosty.bin nebo koleje.bin: node najezdy.mjs [složka praha-test/]
import * as m from './mosty-data.mjs';import fs from 'fs';import zlib from 'zlib';
const P=process.argv[2]||'/home/user/aboveprague/praha-test/',{SX,SZ,GX,GZ}=m.M,un=f=>zlib.gunzipSync(fs.readFileSync(P+'d/'+f));
const je=(x,z)=>m.most(x,z)>-99,L=[],ub=un('ulice.bin'),u=new Int16Array(ub.buffer.slice(ub.byteOffset,ub.byteOffset+ub.length)),n=u.length/3,pr=JSON.parse(un('pruvodce.bin'));
for(const k of m.kol)if(k[0]<8)L.push(k.slice(1));{let c=[];for(let i=0;i<n;i++){const x=u[i]/10,z=u[n+i]/10;if(c.length&&(Math.hypot(x-c.at(-2),z-c.at(-1))>20||u[2*n+i]!==u[2*n+i-1])){L.push(c);c=[]}c.push(x,z)}L.push(c)}for(const t of pr.trasy){const c=[];for(let i=0;i<t.p.length;i+=3)c.push(t.p[i],t.p[i+2]);L.push(c)}
const V=new Map,K=[],pod=m.kol.filter(k=>k[0]===8).flatMap(k=>{const o=[];for(let i=1;i+3<k.length;i+=2)for(let s=0;s<=20;s++)o.push([k[i]+(k[i+2]-k[i])*s/20,k[i+1]+(k[i+3]-k[i+1])*s/20]);return o}); // tramvajové podjezdy: ulice vede pod mostem, nájezd sem nepatří

for(const c of L){const S=[];for(let i=0;i+3<c.length;i+=2){const l=Math.hypot(c[i+2]-c[i],c[i+3]-c[i+1]);for(let s=0;s<l;s+=.5)S.push([c[i]+(c[i+2]-c[i])*s/l,c[i+1]+(c[i+3]-c[i+1])*s/l])}
 for(let i=1;i<S.length;i++){const a=je(...S[i]),b=je(...S[i-1]);if(a===b||pod.some(p=>Math.hypot(p[0]-S[i][0],p[1]-S[i][1])<6))continue;const E=a?S[i]:S[i-1],q=a?S[Math.min(i+12,S.length-1)]:S[Math.max(i-13,0)],o=a?S[Math.max(i-12,0)]:S[Math.min(i+11,S.length-1)];
  // směr ven z mostu; na krátkém kousku trasy se vezme, co je
  let dx=o[0]-q[0],dz=o[1]-q[1];const l=Math.hypot(dx,dz);if(l<4)continue;dx/=l;dz/=l;const h=m.most(...E),X=(s,t)=>[E[0]+dx*t-dz*s,E[1]+dz*t+dx*s];
  const ven=[14,17,20].map(t=>X(0,t));if(ven.filter(p=>je(...p)).length>1)continue;const ref=ven.map(p=>m.zem(...p)).sort((a,b)=>a-b)[1];
  if(h-ref>2.2||h-ref<-3)continue; // mimoúrovňové křížení, ne konec mostu
  let dno=99;for(let t=.5;t<14;t+=.5)dno=Math.min(dno,m.zem(...X(0,t))-(h+(ref-h)*t/14));if(dno>-.12&&h-m.zem(...X(0,1))<.12)continue;
  const T=Math.max(12,Math.min(24,10+12*Math.max(0,h-ref)));
  // šířka konce mostu a jeho (šikmý) okraj
  const okr=s=>{for(let t=14;t>=-14;t-=.5)if(je(...X(s,t))&&je(...X(s,t-1)))return t;return null};const ed=new Map;for(const g of[1,-1]){let p=0;for(let s=g>0?0:-1;Math.abs(s)<=22;s+=g){const t=okr(s);if(t===null||Math.abs(t-p)>4)break;ed.set(s,p=t)}}
  if(!ed.size)continue;const ks=[...ed.keys()],s0=Math.min(...ks),s1=Math.max(...ks),e=s=>{s=Math.max(s0,Math.min(s1,s));const a=Math.floor(s),b=Math.min(a+1,s1);return ed.get(a)+(ed.get(b)-ed.get(a))*(s-a)};
  // sloupce, kde ulice kousek za mostem opravdu je; kolem nábřeží jinak vznikne hráz do řeky
  const ok=s=>{s=Math.max(s0,Math.min(s1,Math.round(s)));const t=e(s);return[8,11,14].every(d=>Math.abs(m.zem(...X(s,t+d))-ref)<1.5)};if(!ok(0))continue;
  K.push([E,h,ref,s0,s1,dno]);const R=Math.max(s1,-s0)+T+20;
  for(let j=Math.max(0,(E[1]-R+SZ/2)/4|0);j<Math.min(GZ,(E[1]+R+SZ/2)/4);j++)for(let i=Math.max(0,(E[0]-R+SX/2)/4|0);i<Math.min(GX,(E[0]+R+SX/2)/4);i++){const x=i*4-SX/2,z=j*4-SZ/2,rx=x-E[0],rz=z-E[1],t=rx*dx+rz*dz,s=-rx*dz+rz*dx;if(s<s0-2.5||s>s1+2.5)continue;const ta=t-e(s);if(ta>=T||ta<-5.7||!ok(s))continue;
   const pod=X(Math.max(s0,Math.min(s1,s)),e(s)-.6),hh=je(...pod)?m.most(...pod):h;if(Math.abs(hh-h)>.6)continue;
   let cil;if(ta<0){ // pod mostovkou jen rohy buněk, které zasahují přes okraj
     let d=false;for(const[a,b]of[[0,0],[-1,0],[0,-1],[-1,-1]])for(const[c,f]of[[0,0],[4,0],[0,4],[4,4]]){const px=x+a*4+c-E[0],pz=z+b*4+f-E[1];const S=-px*dz+pz*dx;if(S>=s0-3&&S<=s1+3&&ok(S)&&px*dx+pz*dz>e(S))d=true}if(!d)continue;cil=hh-.06}
   else{const g=m.zem(...X(s,e(s)+T)),gg=Math.abs(g-ref)<1.2?g:ref;cil=hh-.03+(gg-hh+.03)*ta/T}
   const q=j*GX+i;if(cil>m.H[q]+.02)V.set(q,Math.max(V.get(q)??-99,cil))}}}
const o=[];[...V].sort((a,b)=>a[0]-b[0]).forEach(([q,v])=>o.push(q,Math.round(v*100)));fs.writeFileSync(P+'d/najezdy.json',JSON.stringify(o));
console.log('konců',K.length,'uzlů',V.size);const G=[];for(const k of K){if(G.some(g=>Math.hypot(g[0]-k[0][0],g[1]-k[0][1])<18))continue;G.push(k[0]);const ul=pr.ulice.map(q=>[Math.hypot(q[1]-k[0][0],q[2]-k[0][1]),q[0]]).sort((a,b)=>a[0]-b[0])[0];console.log(k[0].map(Math.round).join(),ul[1],'deska',k[1],'ulice',k[2].toFixed(2),'šířka',k[3],k[4],'propad',k[5].toFixed(2))}
