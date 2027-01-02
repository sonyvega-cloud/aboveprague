import { MONUMENTY } from './stavby-1.js';
import { MODERNI } from './stavby-2.js';
import { MOSTY } from './mosty.js';
import { DALSI } from './stavby-3.js';
import { VOLNE } from './volne.js';
import { METRO_VEN } from './metro-venku.js';
export const STAVBY = [...METRO_VEN, ...MONUMENTY, ...MODERNI, ...MOSTY, ...DALSI, ...VOLNE];
