// vršky mostovek mimo centrum (z dat města i z modelů v okolni/) po metru pro nahrubo.py : node mostovky-okoli.mjs <praha-test/> <výstup.bin>; 3× int32 na buňku: x, z, výška cm
import fs from 'fs';import zlib from 'zlib';import path from 'path';
const P=path.resolve(process.argv[2])+'/',{tvaryChuze}=await import(P+'chuze-okoli.js'),M=JSON.parse(fs.readFileSync(P+'d/okoli3/okoli.json')),tx=fs.readFileSync(P+'praha.js','utf8'),o0=tx.indexOf('const rozbal = '),rozbal=new Function(tx.slice(o0,tx.indexOf('\nconst ',o0+5))+'\n;return rozbal')(),O=[];
for(const k of Object.keys(M.d)){const [i,j]=k.split('_').map(Number),f=P+'d/okoli-k1/'+k+'.d',u=new Uint8Array(zlib.gunzipSync(fs.readFileSync(fs.existsSync(f)?f:P+'d/okoli3/'+k+'.d'))),n=new DataView(u.buffer,u.byteOffset).getUint32(0,true),[bf,nv,ni]=rozbal(u,5208+4*n);
const d={x:i*1000+500,z:j*1000+500,hr:{geometry:{attributes:{position:{data:{array:new Int16Array(bf,0,nv*6)}},barva:{array:new Uint8Array(bf,nv*12,nv*4)}},index:{array:new Uint32Array(bf,nv*16,ni)}}}};
for(const [q,y] of tvaryChuze(d,1000).M)for(const v of y)O.push(i*1000+q%1000,j*1000+(q/1000|0),Math.round(v*100))}
fs.writeFileSync(process.argv[3],new Uint8Array(Int32Array.from(O).buffer));console.log('buněk',O.length/3)
