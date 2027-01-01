// úsporná okna na dvorních a zadních stěnách (dvory.js): jen ostění a sklo, bez říms a ozdob
import D from './dvory.js';
const { max, min, floor } = Math, SKLO = '#36424d';
export function dvory(s, b) {
  const O = D[b.jm || b.id]; if (!O) return;
  for (const [x, z, nx, nz, l, g, y1] of O.z) {
    const v = y1 - g, obd = (q, y, w, h, o, c, f) => s.naStene(x, z, nx, nz, [[q - w / 2, y], [q + w / 2, y], [q + w / 2, y + h], [q - w / 2, y + h]], o, c, f);
    if (O.s === 2) { const m = max(1, floor(l / 5.5)), h = v * .46, w = min(1.7, l * .3); for (let j = 0; j < m; j++) s.okno(x - nz * (j - (m - 1) / 2) * l / m, g + v * .34, z + nx * (j - (m - 1) / 2) * l / m, nx, nz, w, h, { t: 'obl', kam: O.T, ram: .3 }); continue }
    const pat = O.s ? 3.9 : 4.2, w = O.s ? 2.3 : 1.35, n = max(1, floor((v - .5) / pat)), m = max(1, floor((l - 1) / (O.s ? 3.7 : 3.9))), h = O.s ? 1.8 : 2;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = (j - (m - 1) / 2) * (l - 1) / m, y = y1 - (i + 1) * pat + pat * .24; obd(q, y - .25, w + .5, h + .5, .13, O.T, 0); obd(q, y, w, h, .2, SKLO, s.sviti(x - nz * q, y, z + nx * q) ? 4 : 0) }
  }
}
