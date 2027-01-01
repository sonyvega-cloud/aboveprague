// Zvuk zvonů a orloje. Nic se nestahuje, tóny skládá prohlížeč, takže tu není žádná cizí nahrávka. Hraje jen po klepnutí na tlačítko.
// Výšky jsou zvolené podle velikosti zvonů, nejsou to naměřené tóny skutečných zvonů.
const TONY = { 'zvon-vit': { zvon: 104 }, 'zvon-tyn': { zvon: 165, zvon_2: 196 }, 'zvon-mikulas': { zvon: 220 }, 'zvon-loreta': { zvon: 784, zvon_2: 880, zvon_3: 988, zvon_4: 1175, zvon_5: 1319 }, 'zvon-jindrisska': { zvon: 175, zvonek_1: 698, zvonek_2: 784, zvonek_3: 880, zvonek_4: 1047 } };
// složky zvonu: [násobek, síla, délka doznívání]
const SL = [[.5, .32, 1], [1, .5, .72], [1.19, .42, .6], [1.5, .18, .42], [2, .55, .4], [2.51, .2, .26], [2.66, .16, .24], [3.01, .22, .2], [4.1, .14, .13], [5.4, .08, .08]];
export const uder = (c, kam, f, kdy, sila) => { const d = Math.min(7, 1.4 + 480 / f), g = c.createGain(); g.gain.value = sila; g.connect(kam);
  for (const [n, a, k] of SL) { const o = c.createOscillator(), e = c.createGain(), t = Math.max(.12, d * k); o.frequency.value = f * n; o.detune.value = n === 1 ? 3 : 0; e.gain.setValueAtTime(0, kdy); e.gain.linearRampToValueAtTime(a * .22, kdy + .004); e.gain.exponentialRampToValueAtTime(1e-4, kdy + t); o.connect(e).connect(g); o.start(kdy); o.stop(kdy + t + .02); if (n === .5) o.onended = () => g.disconnect() } };
// kohout na orloji: měch, dva skřípavé tóny nahoru a dolů
export const kohout = (c, kam, kdy) => { for (const [od, t, a, b, e] of [[0, .28, 420, 620, 600], [.36, .24, 560, 760, 740], [.66, .95, 620, 900, 430]]) { const s = kdy + od, g = c.createGain(), fi = c.createBiquadFilter(); fi.type = 'bandpass'; fi.frequency.value = 1300; fi.Q.value = .8; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.16, s + .04); g.gain.setValueAtTime(.16, s + t * .65); g.gain.linearRampToValueAtTime(0, s + t); fi.connect(g).connect(kam); for (const k of [1, 1.013]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(a * k, s); o.frequency.linearRampToValueAtTime(b * k, s + t * .4); o.frequency.linearRampToValueAtTime(e * k, s + t); o.connect(fi); o.start(s); o.stop(s + t + .02) } } };
export const vystup = c => { const l = c.createDynamicsCompressor(), g = c.createGain(); l.threshold.value = -14; l.ratio.value = 8; g.gain.value = .7; g.connect(l).connect(c.destination); return g };
export function zvuk() {
  let c = null, v = null, zap = true; const Z = { uderu: 0, stav: () => c?.state ?? 'nic', zapnuto: () => zap,
    nastav: a => { zap = a; if (v) v.gain.setTargetAtTime(a ? .7 : 0, c.currentTime, .05) },
    // telefon pustí zvuk jen přímo z klepnutí, proto se volá hned na začátku obsluhy tlačítka
    odemkni: () => { if (!zap) return; try { c ??= new (window.AudioContext || window.webkitAudioContext)(); v ??= vystup(c); if (c.state !== 'running') c.resume()?.catch?.(() => { }) } catch { c = null } },
    hraj: f => { if (!zap || !c || c.state !== 'running') return; Z.uderu++; f(c, v, c.currentTime + .01) },
    zvon: (id, dil, sila) => { const f = TONY[id]?.[dil]; if (f) Z.hraj((c, v, t) => uder(c, v, f, t, sila * (f > 600 ? .4 : 1))) }, smrtka: () => Z.hraj((c, v, t) => uder(c, v, 1480, t, .22)), kohout: () => Z.hraj(kohout) };
  document.addEventListener('visibilitychange', () => { if (c) document.hidden ? c.suspend() : c.resume()?.catch?.(() => { }) });
  return Z
}
