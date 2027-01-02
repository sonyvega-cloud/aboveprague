// Stažení souboru, které nikdy neuvázne: když po dobu `ticho` nepřijde ani bajt (slabý signál, přepnutí sítě, telefon v kapse), spojení zruší a ohlásí chybu, volající to zkusí znovu.
// Prohlížeč sám takové spojení nechá viset klidně navždy a fronta dlaždic by se za ním zastavila.
export const stahni = async (u, ticho = 10000) => { const k = new AbortController; let t = 0; const ziv = () => { clearTimeout(t); t = setTimeout(() => k.abort(), ticho) }; ziv();
  try { const o = await fetch(u, { signal: k.signal }); if (!o.ok) throw Error(u + ' ' + o.status); if (!o.body) return await o.blob(); const c = o.body.getReader(), A = []; for (;;) { ziv(); const { done, value } = await c.read(); if (done) break; A.push(value) } return new Blob(A, { type: o.headers.get('content-type') ?? '' }) }
  catch (e) { throw k.signal.aborted ? Error(u + ' bez odezvy') : e } finally { clearTimeout(t) } };
