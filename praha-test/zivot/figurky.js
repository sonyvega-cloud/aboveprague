// všechny postavičky a orloj, jak je čeká prehraj.js
import { ORLOJ } from './orloj.js';
import { malir, divaci } from './lide-1.js';
import { kapela, flasinetar, lampar, pruvodce, turista, turistaZima, bubliny, strazeL, strazeP, strazeLz, strazePz, rybar, cyklistka, slapadlo, pejskar, skejtaci, drak, zamilovani, tresen, houslista } from './lide-2.js';
import { ZVONY } from './zvony.js';
import { NAPLAVKA_LIDE } from './lide-3.js';
export const FIGURKY = [ORLOJ, malir, divaci, kapela, flasinetar, lampar, pruvodce, turista, turistaZima, bubliny, strazeL, strazeP, strazeLz, strazePz, rybar, cyklistka, slapadlo, pejskar, skejtaci, drak, zamilovani, tresen, houslista, ...ZVONY, ...NAPLAVKA_LIDE];
