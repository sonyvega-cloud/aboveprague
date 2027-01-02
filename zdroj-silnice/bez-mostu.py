"""Vyjme z dlaždic okolí šedé mosty z dat města, které nahradily konstrukce od kolegy.
python3 bez-mostu.py <mostovky.json> <praha-test/> -> d/okoli-k4/*.d, *.n a okoli-k2.js se seznamem změněných dlaždic
Čte d/okoli3 (nic v něm nemění). Most se vyjme celý, když ho nové mostovky kryjí aspoň z poloviny. Složku po změně přejmenovat (roční mezipaměť).
Vynechané nadjezdy (VYN) bere z konstrukce/seznam.js, jejich deska z dat města zůstává."""
import sys, re, json, gzip, os, struct, collections, shutil
import numpy as np, shapely
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
M = json.load(open(sys.argv[1])); P = sys.argv[2].rstrip('/') + '/'; VYN = set(re.search(r"VYN = new Set\('([^']*)'", open(P + 'konstrukce/seznam.js').read())[1].split()); OUT = P + 'd/okoli-k4/'
if os.path.isdir(OUT): shutil.rmtree(OUT)
os.makedirs(OUT); MOST = (0xcfc8, 0xbdb2, 0xf1f2); R = json.load(open(P + 'd/okoli3/okoli.json'))
def rozbal(u, o):
    n, m, k = struct.unpack_from('<3I', u, o); o += 12; a = np.frombuffer(u, 'u1'); pal = a[o:o + 4 * k].reshape(-1, 4); o += 4 * k; V = np.zeros((n, 5), 'i8')
    for w in range(5):
        z = a[o:o + n].astype('i8') | a[o + n:o + 2 * n].astype('i8') << 8; o += 2 * n; s = np.cumsum((z >> 1) ^ -(z & 1)); V[:, w] = s + np.floor(V[:, 1] / 10 + .5).astype('i8') if w == 3 else s; V[:, w] = (V[:, w] + 32768) % 65536 - 32768
    c = a[o:o + n].astype('i8') | a[o + n:o + 2 * n].astype('i8') << 8; o += 2 * n
    d = a[o:o + m].astype('i8') | a[o + m:o + 2 * m].astype('i8') << 8 | a[o + 2 * m:o + 3 * m].astype('i8') << 16; o += 3 * m; h = np.concatenate([[0], np.cumsum(d == 0)[:-1]]); return V, pal, c, h - d, o
def zabal(V, pal, c, I):
    _, prv = np.unique(I, return_index=True); por = I[np.sort(prv)]; nove = np.full(len(V), -1); nove[por] = np.arange(len(por)); I = nove[I]; V = V[por]; c = c[por]; n, m = len(V), len(I)
    b = lambda q, k: b''.join(((q >> 8 * i) & 255).astype('u1').tobytes() for i in range(k)); O = [struct.pack('<3I', n, m, len(pal)), pal.tobytes()]
    for w in range(5):
        s = V[:, w] - np.floor(V[:, 1] / 10 + .5).astype('i8') if w == 3 else V[:, w]; e = np.diff(s, prepend=0); e = (e + 32768) % 65536 - 32768; O.append(b((e << 1) ^ (e >> 63), 2))
    O.append(b(c, 2)); h = np.concatenate([[0], np.maximum.accumulate(I)[:-1] + 1]); O.append(b(h - I, 3)); return b''.join(O)
U = []
for id, L in M.items():
    if id == 'tunely' or id[0] == 'T' or id in VYN: continue
    for v in L:
        o = np.array(v['osa'])[:, :2]; t = np.gradient(o, axis=0); t /= np.hypot(*t.T)[:, None] + 1e-9; N = np.c_[-t[:, 1], t[:, 0]]; l = np.array(v.get('vlevo', v['sirka'] / 2)).reshape(-1, 1); p = np.array(v.get('vpravo', v['sirka'] / 2)).reshape(-1, 1)
        U += [shapely.make_valid(shapely.Polygon([*(o - N * l)[i:i + 2], *(o + N * p)[i:i + 2][::-1]])) for i in range(len(o) - 1)]
# šedé desky, nad kterými teď stojí zvednutý most, leží jinak než nová mostovka
for L in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'stare-desky.json'))).values(): U += [shapely.LineString(np.array(v['body'])[:, :2]).buffer(v['sirka'] / 2, cap_style='flat') for v in L]
# lávky, které mají model; devět výjimek má v datech města věrnější tvar
LV = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lavky-vysky.json'))); VYNL = set(re.search(r"VYNL = new Set\('([^']*)'", open(P + 'konstrukce/seznam.js').read())[1].split()) | set('L001 L058 L077 L186 L213 L216 L235 L281 L351'.split())
U += [shapely.LineString(np.array(v['osa'])[:, :2]).buffer(v['sirka'] / 2, cap_style='flat') for id, L in LV.items() if id not in VYNL for v in L]
U = shapely.union_all(shapely.buffer(U, 1.6)); shapely.prepare(U)
D, F = {}, {}
for k in R['d']:                                                          # trojúhelníky mostů ve světových souřadnicích
    for e in '.d', '.n':
        f = P + 'd/okoli3/' + k + e
        if not os.path.exists(f): continue
        u = gzip.decompress(open(f, 'rb').read()); o = 5208 + 4 * struct.unpack_from('<I', u)[0] if e == '.d' else 0; V, pal, c, I, kon = rozbal(u, o); q = pal[c]; T = I.reshape(-1, 3); m = np.isin(q[T[:, 0], 0].astype(int) << 8 | q[T[:, 0], 1], MOST)
        if m.any(): i, j = map(int, k.split('_')); D[k + e] = (u, o, V, pal, c, I, kon, m); F[k + e] = V[T[m]][:, :, :3] * [.02, .1, .02] + [i * 1000 + 500, 0, j * 1000 + 500]
MER = None; pryc = {}; C = collections.Counter(); ZB = []
for e in '.d', '.n':
    K = [k for k in F if k.endswith(e)]; A = np.concatenate([F[k] for k in K]); od = np.cumsum([0] + [len(F[k]) for k in K]); n = len(A)
    _, b = np.unique(np.round(A.reshape(-1, 3) * [4, 4, 4]).astype(int), axis=0, return_inverse=True); b = b.reshape(-1, 3); g = coo_matrix((np.ones(3 * n), (np.repeat(np.arange(n), 3), b.ravel() + n)), shape=(n + b.max() + 1,) * 2); _, s = connected_components(g, False); s = s[:n]
    nn = np.cross(A[:, 1] - A[:, 0], A[:, 2] - A[:, 0]); pl = abs(nn[:, 1]) / 2; w = np.where(pl / (np.linalg.norm(nn, axis=1) / 2 + 1e-9) > .8, pl, 0)
    B = np.array([[1, 1, 1], [4, 1, 1], [1, 4, 1], [1, 1, 4]]); B = B / B.sum(1)[:, None]; kr = np.mean([shapely.contains_xy(U, *(np.einsum('i,nij->nj', q, A)[:, [0, 2]]).T) for q in B], 0)
    ss = np.bincount(s, w); pod = np.bincount(s, w * kr) / np.maximum(ss, 1e-9); mal = ss < 1; kus = np.bincount(s, kr) / np.maximum(np.bincount(s), 1)
    r = np.where(mal, kus > .3, (pod > .5) | (pod > .35) & (ss < 300))[s]
    for i, k in enumerate(K): pryc[k] = r[od[i]:od[i + 1]]
    C['celků' + e] = len(ss); C['pryč' + e] = int(((pod > .6) & ~mal).sum())
    if e == '.d':
        for q in np.flatnonzero((pod > .12) & (pod <= .6) & (ss > 60)): t = s == q; ZB.append((round(float(ss[q] / 2)), round(float(pod[q]), 2), *A[t].mean((0, 1)).round().astype(int).tolist()))
ZM = set()
for k, r in pryc.items():
    if r.any(): ZM.add(k[:-2])
for k in sorted(ZM):
    for e in '.d', '.n':
        if k + e not in D or not pryc[k + e].any(): shutil.copy(P + 'd/okoli3/' + k + e, OUT); continue
        u, o, V, pal, c, I, kon, m = D[k + e]; v = np.ones(len(m), bool); v[np.flatnonzero(m)[pryc[k + e]]] = False; x = zabal(V, pal, c, I.reshape(-1, 3)[v].ravel()); y = u[:o] + x + u[kon:]
        a, a2 = rozbal(y, o), V[I.reshape(-1, 3)[v].ravel()]; assert (a[0][a[3]] == a2).all(); open(OUT + k + e, 'wb').write(gzip.compress(y, 9, mtime=0))
open(P + 'okoli-k2.js', 'w').write("// dlaždice okolí, ze kterých zdroj-silnice/bez-mostu.py vyjal šedé mosty nahrazené modely v konstrukce/\nexport const BEZ_C = 'd/okoli-k4/', BEZ = new Set('" + ' '.join(sorted(ZM)) + "'.split(' '));\n")
print(dict(C), 'dlaždic', len(ZM), sum(os.path.getsize(OUT + f) for f in os.listdir(OUT)) >> 10, 'kB'); ZB.sort(reverse=True); print('zůstaly, kryté jen zčásti (plocha, podíl, x, y, z):', len(ZB), ZB[:40])
