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
// vynechané nadjezdy: vedou domem nebo mají konce prudší než 12 %, S420 leží pod terénem; místo nich zůstává deska z dat města s naší vozovkou
const VYN = new Set('S213 S214 S231 S243 S290 S313 S348 S339 S350 S368 S371 S420 S433 S441 S470 S475 S466 S478 S487 S493 S500 S557'.split(' '));
export const STAVBY = [...JIH, ...SEVER, ...VYCHOD, ...D1, ...D2, ...D3, ...D4, ...E1, ...E2, ...E3, ...TUNELY, ...TRUBKY, ...BLANKA, ...LEMY, ...TUNELY2, ...TRUBKY2, ...D0, ...LEMY2].filter(b => !VYN.has(b.id.split(/[ \/_-]/)[0]));
// dlouhé mosty: podrobně podle vzdálenosti kamery, ne podle dlaždice pod středem, jinak by na koncích chyběly čáry a zábradlí
for (const b of STAVBY) if (b.polomer > 200) b.vzd = true;
