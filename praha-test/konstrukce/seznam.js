import { STAVBY as JIH } from './konstrukce-jih.js';
import { STAVBY as SEVER } from './konstrukce-sever.js';
import { STAVBY as VYCHOD } from './konstrukce-vychod.js';
import { STAVBY as D1 } from './konstrukce-d2-1.js';
import { STAVBY as D2 } from './konstrukce-d2-2.js';
import { STAVBY as D3 } from './konstrukce-d2-3.js';
import { STAVBY as D4 } from './konstrukce-d2-4.js';
import { STAVBY as E1 } from './konstrukce-d3-1.js';
import { STAVBY as E2 } from './konstrukce-d3-2.js';
import { STAVBY as E3 } from './konstrukce-d3-3.js';
import { STAVBY as TUNELY } from './konstrukce-tunely.js';
import { STAVBY as TRUBKY } from './konstrukce-trubky.js';
import { STAVBY as BLANKA } from './konstrukce-trubky-blanka.js';
import { STAVBY as LEMY } from './konstrukce-lemy.js';
import { STAVBY as TUNELY2 } from './konstrukce-tunely-2.js';
import { STAVBY as TRUBKY2 } from './konstrukce-trubky-2.js';
import { STAVBY as D0 } from './konstrukce-trubky-d0.js';
import { STAVBY as LEMY2 } from './konstrukce-lemy-2.js';
import { STAVBY as PODJEZDY } from './konstrukce-podjezdy.js';
import { STAVBY as KRYTY } from './konstrukce-kryty.js';
import { STAVBY as LAVKY1 } from './konstrukce-lavky-1.js';
import { STAVBY as LAVKY2 } from './konstrukce-lavky-2.js';
import { STAVBY as LAVKY3 } from './konstrukce-lavky-3.js';
// vynechaný nadjezd: posledních 15 m rampy vede domem; místo něj zůstává deska z dat města s naší vozovkou
const VYN = new Set('S478'.split(' '));
// vynechané lávky (nízko přes silnici nebo z poloviny v domě), řádek píše zdroj-silnice/lavky.py
const VYNL = new Set('L064 L1132 L198 L249 L280 L286 L293 L348 L369 L386 L483 L506 L509 L510 L511 L630 L692 L698 L699 L700 L701 L702 L703 L704 L705 L706 L707 L894 L937 L938 L941 L943 L949 L950 L952 L953 L954 L963'.split(' '));
// záporný poloměr: lávky se podrobně staví až do 300 m od kamery, ať jich nestojí moc najednou
const LAVKY = [...LAVKY1, ...LAVKY2, ...LAVKY3].filter(b => !VYNL.has(b.id)).map(b => Object.assign(b, { vzd: true, polomer: -350 }));
export const STAVBY = [...JIH, ...SEVER, ...VYCHOD, ...D1, ...D2, ...D3, ...D4, ...E1, ...E2, ...E3, ...TUNELY, ...TRUBKY, ...BLANKA, ...LEMY, ...TUNELY2, ...TRUBKY2, ...D0, ...LEMY2, ...PODJEZDY, ...KRYTY].filter(b => !VYN.has(b.id.split(/[ \/_-]/)[0])).concat(LAVKY);
// podjezdy postavené nad starším srovnáním země: celý model níž (m), stejně je posune zdroj-silnice/konstrukce.py
const POSUN = { T022: -2.4, T029: -2.4 };
for (const b of STAVBY) { const y = POSUN[b.id.split(/[ \/_-]/)[0]], f = b.stav; if (y) b.stav = s => { const n = s.p.length; f(s); for (let i = n + 1; i < s.p.length; i += 3) s.p[i] += y } }
// dlouhé mosty: podrobně podle vzdálenosti kamery, ne podle dlaždice pod středem, jinak by na koncích chyběly čáry a zábradlí
for (const b of STAVBY) if (b.polomer > 200) b.vzd = true;
