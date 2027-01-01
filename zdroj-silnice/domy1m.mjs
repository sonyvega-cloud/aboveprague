import fs from 'fs';import zlib from 'zlib';// půdorysy domů po metru pro silnice.py : node domy1m.mjs <praha-test/> <výstup.bin>
const P=process.argv[2].replace(/\/*$/,'/'),O=P+(fs.existsSync(P+'d/okoli3')?'d/okoli3/':'d/okoli/'),MOST=new Set([0xcfc8,0xbdb2,0xf1f2])/* mosty jsou v dlaždicích mezi domy, vozovku nezužují */,M=JSON.parse(fs.readFileSync(O+'okoli.json'));
const tx=fs.readFileSync(P+'praha.js','utf8'),o0=tx.indexOf('const rozbal = '),rozbal=new Function(tx.slice(o0,tx.indexOf('\nconst ',o0+5))+'\n;return rozbal')();
// pudorysy domu po metru (bity) pro celou mrizku; druh 2/3 zvlast
const W=(M.I1-M.I0)*1000,H=(M.J1-M.J0)*1000,G=new Uint8Array(W*H/8),C={};
for(const k of Object.keys(M.d)){const [i,j]=k.split('_').map(Number),u=new Uint8Array(zlib.gunzipSync(fs.readFileSync(O+k+'.d'))),n=new DataView(u.buffer,u.byteOffset).getUint32(0,true),[bf,nv,ni]=rozbal(u,5208+4*n),V=new Int16Array(bf,0,nv*6),B=new Uint8Array(bf,nv*12,nv*4),I=new Uint32Array(bf,nv*16,ni);
for(let t=0;t<ni;t+=3){const f=B[I[t]*4+3];C[f]=(C[f]||0)+1;if(f===2||f===3)continue;if(MOST.has(B[I[t]*4]<<8|B[I[t]*4+1]))continue;const q=e=>[V[I[t+e]*6]/50+500,V[I[t+e]*6+2]/50+500],[x1,z1]=q(0),[x2,z2]=q(1),[x3,z3]=q(2),D=(x2-x1)*(z3-z1)-(x3-x1)*(z2-z1);if(Math.abs(D)<.2)continue;
const i0=Math.max(0,Math.ceil(Math.min(x1,x2,x3)-.5)),i1=Math.min(999,Math.floor(Math.max(x1,x2,x3)-.5)),j0=Math.max(0,Math.ceil(Math.min(z1,z2,z3)-.5)),j1=Math.min(999,Math.floor(Math.max(z1,z2,z3)-.5));
for(let b=j0;b<=j1;b++)for(let a=i0;a<=i1;a++){const x=a+.5-x1,z=b+.5-z1,u=(x*(z3-z1)-(x3-x1)*z)/D,v=((x2-x1)*z-x*(z2-z1))/D;if(u>=0&&v>=0&&u+v<=1){const q=((j-M.J0)*1000+b)*W+(i-M.I0)*1000+a;G[q>>3]|=128>>(q&7)}}}}
fs.writeFileSync(process.argv[3],G);console.log(C,W,H)
