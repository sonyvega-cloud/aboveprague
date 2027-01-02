// podrobné stanice metra podle id ze seznamu v zadání; stav(s) dostane stavebnici Dily, venku(s) podobu zvenku
import { A } from './linka-a.js';
import { B } from './linka-b.js';
import { C } from './linka-c.js';
import { A2 } from './linka-a-2.js';
import { B2 } from './linka-b-2.js';
import { C2 } from './linka-c-2.js';
export const MODELY = { ...A, ...B, ...C, ...A2, ...B2, ...C2 };
