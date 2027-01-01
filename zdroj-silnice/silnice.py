# Silnice celé Prahy -> praha-test/d/silnice-1/ (centrum c.bin, okolí po dlaždicích 1 km, obzor o.bin)
# python3 silnice.py <praha-test/d> <domy1m.bin z domy1m.mjs> [vydání Overture]     potřebuje pyarrow, shapely, numpy, scipy
# Zdroj OpenStreetMap přes Overture Maps (ODbL). Šířka je podle významu ulice, kde ji OSM zná, tak skutečná; všude se zúží, aby vozovka nelezla do domů.
# Soubor (gzip): uint32 počet kusů; pak sloupce: kód u8, půl šířky dm u8, počet bodů u16 (dolní a horní bajty), přírůstky x a z v dm cik-cak u16 (dolní, horní bajty).
# První bod kusu je přírůstek od prvního bodu předchozího kusu, na začátku od středu dlaždice (c.bin a o.bin od středu mapy, o.bin v metrech).
# Kód: dolní 4 bity druh (viz DRUH v silnice.js), +16 přechod pro chodce, +32 bez čar (křižovatka, tramvaj), +64 na mostovce, +128 dlažba (jen druhy 0 až 2)
import sys, os, json, gzip, pickle, math, struct, collections
import numpy as np, shapely
from shapely import wkb
from shapely.ops import substring, linemerge
from scipy.ndimage import distance_transform_edt as edt
d = sys.argv[1].rstrip('/') + '/'; VYD = sys.argv[3] if len(sys.argv) > 3 else '2026-12-16.0'; KES = os.environ.get('KES', '/tmp/silnice-kes.pkl')
M, O = json.load(open(d + 'meta.json')), json.load(open(d + 'okoli/okoli.json')); SX, SZ, TL = M['SX'], M['SZ'], O['TL']; HX, HZ = SX / 2, SZ / 2
if not os.path.exists(KES):
    import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs
    b = lambda a: pc.field('bbox', a); s3 = fs.S3FileSystem(anonymous=True, region='us-west-2')
    t = ds.dataset(f'overturemaps-us-west-2/release/{VYD}/theme=transportation/type=segment', filesystem=s3, format='parquet').to_table(
        columns=['subtype', 'class', 'subclass', 'road_flags', 'road_surface', 'width_rules', 'access_restrictions', 'connectors', 'geometry'],
        filter=(b('xmin') < 14.73) & (b('xmax') > 14.20) & (b('ymin') < 50.20) & (b('ymax') > 49.92) & (pc.field('subtype') != 'water')).to_pylist()
    pickle.dump(t, open(KES, 'wb'))
t = pickle.load(open(KES, 'rb')); print('úseků', len(t))
pole = lambda a: np.c_[(a[:, 0] - M['X0']) * M['KX'], -(a[:, 1] - M['Y0']) * M['KY']]
car = lambda a: shapely.LineString(pole(shapely.get_coordinates(wkb.loads(a['geometry']))))

# ---------- vzdálenost k nejbližšímu domu ----------
W, H = (O['I1'] - O['I0']) * 1000, (O['J1'] - O['J0']) * 1000
domy = np.fromfile(sys.argv[2], 'u1').reshape(H, W // 8); ste = np.unpackbits(np.frombuffer(gzip.decompress(open(d + 'steny.bin', 'rb').read()), 'u1')).reshape(M['RZ'], -1)[:, :M['RX']]
VZD = {}
def vzd(x, z):
    """metry od bodu k domu (nejvýš 15), po dlaždicích 1 km"""
    o = np.full(len(x), 15.); I, J = np.floor(x / 1000).astype(int), np.floor(z / 1000).astype(int)
    for i, j in set(zip(I, J)):
        if not (O['I0'] <= i < O['I1'] and O['J0'] <= j < O['J1']): continue
        if (i, j) not in VZD:
            A = np.zeros((1040, 1040), 'u1'); a, b = (i - O['I0']) * 1000 - 24, (j - O['J0']) * 1000 - 20  # a dělitelné osmi
            j0, j1 = max(0, b), min(H, b + 1040); i0, i1 = max(0, a), min(W, a + 1048)
            q = np.zeros((1040, 1048), 'u1'); q[j0 - b:j1 - b, i0 - a:i1 - a] = np.unpackbits(domy[j0:j1, i0 // 8:i1 // 8], axis=1); A[:] = q[:, 4:1044]
            X, Z = i * 1000 - 20 + np.arange(1040) + .5, j * 1000 - 20 + np.arange(1040) + .5; u, v = np.floor(X + HX).astype(int), np.floor(Z + HZ).astype(int)
            mu, mv = (u >= 0) & (u < M['RX']), (v >= 0) & (v < M['RZ'])
            if mu.any() and mv.any(): A[np.ix_(mv, mu)] |= ste[np.ix_(v[mv], u[mu])]
            VZD[i, j] = np.minimum(edt(A == 0), 15).astype('f4') if A.any() else None
        m = (I == i) & (J == j)
        if VZD[i, j] is not None: o[m] = VZD[i, j][(z[m] - j * 1000 + 20).astype(int), (x[m] - i * 1000 + 20).astype(int)]
    return o
# mostovky v centru
mo = gzip.decompress(open(d + 'mosty.bin', 'rb').read()); nm = struct.unpack('<I', mo[:4])[0]; MOST = np.zeros(M['RX'] * M['RZ'], bool); MOST[np.frombuffer(mo, '<u4', nm, 4)] = True; MOST = MOST.reshape(M['RZ'], M['RX'])
def naMoste(h):
    P = np.array([h.interpolate(f, normalized=True).coords[0] for f in (.3, .5, .7)]); u, v = (P[:, 0] + HX).astype(int), (P[:, 1] + HZ).astype(int); ok = (u >= 0) & (u < M['RX']) & (v >= 0) & (v < M['RZ'])
    return ok.all() and MOST[v, u].sum() > 1

# ---------- šířky a druhy ----------
SIR = dict(motorway=(12, 11), trunk=(13, 9.5), primary=(13, 8.5), secondary=(11, 7), tertiary=(8.5, 5.5), unclassified=(6, 4.5), residential=(6.5, 4.8), living_street=(5, 4.2), service=(4, 3.2))
TON = dict(motorway=4, trunk=4, primary=3, secondary=3, tertiary=2, unclassified=1, residential=1, living_street=1, service=0)
def druh(tr, jed, w, odb):
    if tr < 2: return tr
    if jed: p = 0 if w < 5.6 else 3 if w < 9.1 else 4      # 0 bez čar, 3 dva pruhy, 4 tři pruhy jedním směrem
    else: p = 0 if w < 5.4 else 1 if w < 10 else 2         # 1 středová čára, 2 čtyři pruhy
    return {2: {0: 2, 1: 3, 2: 3, 3: 3, 4: 3}, 3: {0: 4, 3: 5, 1: 6, 2: 7, 4: 8}, 4: {0: 9, 1: 10, 2: 10, 3: 11, 4: 12}}[tr][p]
TRAM = shapely.STRtree([car(a) for a in t if a['class'] == 'tram']); KRIZ = [car(a) for a in t if a['subclass'] == 'crosswalk']
S, UZ = [], collections.defaultdict(list)
for a in t:
    c = a['class']
    if a['subtype'] != 'road' or c not in SIR: continue
    jed = any(r['access_type'] == 'denied' and (r['when'] or {}).get('heading') == 'backward' and not (r['when'] or {}).get('mode') and not r['between'] for r in a['access_restrictions'] or [])
    odb = a['subclass'] == 'link'; w = SIR[c][jed]
    if odb: w = 5.2 if jed else 7
    if a['subclass'] in ('driveway', 'parking_aisle', 'alley'): w = min(w, 3.4)
    for r in a['width_rules'] or []:
        if not r['between'] and 2.4 <= r['value'] <= 24: w = float(r['value'])
    g = car(a); L = [0., 1.]; F = [(r['between'] or [0, 1], r['values']) for r in a['road_flags'] or []]
    for p, _ in F: L += p
    L = sorted(set(L)); s = dict(c=c, jed=jed, dl=any(r['value'] == 'paving_stones' for r in a['road_surface'] or []), w=w, odb=odb, tr=TON[c], g=g, h=[])
    for p, q in zip(L, L[1:]):
        v = [x for (e, f), y in F if e <= (p + q) / 2 <= f for x in y]
        if (q - p) * g.length < .3 or {'is_tunnel', 'is_under_construction', 'is_abandoned', 'is_indoor'} & set(v): continue
        s['h'].append((p * g.length, q * g.length, 'is_bridge' in v))
    i = len(S); S.append(s)
    for k in a['connectors'] or []: UZ[k['connector_id']].append((i, k['at'] * g.length))
print('silnic', len(S))
# zúžení mezi domy
P, I = [], []
for i, s in enumerate(S):
    n = max(2, int(s['g'].length / 5)); P += [s['g'].interpolate((k + .5) / n, normalized=True).coords[0] for k in range(n)]; I += [i] * n
P, I = np.array(P), np.array(I); V = vzd(P[:, 0], P[:, 1]); zac = np.searchsorted(I, np.arange(len(S) + 1)); uz = 0
for i, s in enumerate(S):
    v = np.percentile(V[zac[i]:zac[i + 1]], 20); m = max(2.4, 2 * (v - (.9 if s['tr'] else .4)))
    if v > .8 and m < s['w']: s['w'] = m; uz += 1                      # v <= .8: průjezd domem, tam dům kryje všechno
    s['k'] = druh(s['tr'], s['jed'], s['w'], s['odb'])
print('zúženo', uz)
# místa bez čar: křižovatky a tramvajový pás
for s in S: s['bez'] = []
for L in UZ.values():
    L = [(i, at) for i, at in L if S[i]['tr']]; kon = lambda i, at: 1 if at < .1 or at > S[i]['g'].length - .1 else 2
    if sum(kon(*q) for q in L) < 3: continue
    vel = sum(kon(*q) for q in L if S[q[0]]['tr'] > 1) > 2
    for i, at in L:
        if S[i]['k'] in (0, 1, 2, 4, 9): continue
        o = [S[j]['w'] for j, _ in L if j != i]; r = (max(o) if o else S[i]['w']) / 2 + (5 if vel else 1.5); S[i]['bez'].append((at - r, at + r))
# přechody
ST = shapely.STRtree([s['g'] for s in S]); np_ = 0
for s in S: s['pr'] = []
for h in KRIZ:
    for i in ST.query(h, 'intersects'):
        s = S[i]
        if not s['tr'] or s['c'] == 'motorway': continue
        q = h.intersection(s['g']); q = q if q.geom_type == 'Point' else q.centroid; at = s['g'].project(q)
        if all(abs(at - u) > 7 for u in s['pr']): s['pr'].append(at); np_ += 1
print('přechodů', np_)
V = collections.defaultdict(list)                                        # (kód, půl šířky dm) -> čáry
for s in S:
    g, hw = s['g'], max(12, round(s['w'] * 5)); R = {0., g.length}
    for p, q, _ in s['h']: R |= {p, q}
    for p, q in s['bez']: R |= {min(max(p, 0), g.length), min(max(q, 0), g.length)}
    for at in s['pr']: R |= {max(at - 2, 0), min(at + 2, g.length)}
    if s['k'] in (3, 5, 6, 7, 8, 10, 11, 12): R |= {float(x) for x in np.arange(40, g.length - 20, 40)}
    R = sorted(R)
    for p, q in zip(R, R[1:]):
        if q - p < .05: continue
        m = (p + q) / 2; u = [b for e, f, b in s['h'] if e <= m <= f]
        if not u: continue
        h = substring(g, p, q); k = s['k']; most = u[0] and naMoste(h)
        if any(abs(m - at) < 2 for at in s['pr']): k |= 16
        elif (k & 15) in (3, 5, 6, 7, 8, 10, 11, 12) and (any(e < m < f for e, f in s['bez']) or len(TRAM.query(h.interpolate(.5, normalized=True), 'dwithin', 3.2))): k |= 32
        if s['dl'] and s['k'] < 3: k |= 128
        V[k | (64 if most else 0), hw].append(h)
K = []
for (k, hw), L in V.items():
    m = L if k & 16 else shapely.get_parts(linemerge(shapely.MultiLineString(L))); K += [(k, hw, g) for g in shapely.simplify(m, .12)]
pickle.dump(K, open('/tmp/silnice-kusy.pkl', 'wb')); print('kusů', len(K), collections.Counter(k & 15 for k, _, _ in K)); G = [g for *_, g in K]; T = shapely.STRtree(G)
def zapis(f, L, cx=0, cz=0, kr=.1):
    """L = [(kód, hw, body)]; řadí podle místa, ať se to dobře balí"""
    B = [(k, hw, np.round((b - [cx, cz]) / kr).astype(int)) for k, hw, b in L]; B = [(k, hw, b[np.r_[True, (np.diff(b, axis=0) != 0).any(1)]]) for k, hw, b in B]; B = [q for q in B if len(q[2]) > 1]
    B.sort(key=lambda q: (q[2][0, 1] // 1000, q[2][0, 0] * (1 if q[2][0, 1] // 1000 % 2 else -1), q[2][0, 1]));  # hadem, aby skoky byly malé
    A, pr = [], np.zeros(2, int)
    for *_, b in B: A.append(np.diff(np.r_[[pr], b], axis=0)); pr = b[0]
    u = lambda a: np.r_[a & 255, a >> 8].astype('u1').tobytes(); zz = lambda a: (a << 1) ^ (a >> 63); A = np.concatenate(A) if A else np.zeros((0, 2), int); assert not len(A) or zz(A).max() < 65536, f
    o = gzip.compress(struct.pack('<I', len(B)) + bytes(k for k, _, _ in B) + bytes(h for _, h, _ in B) + u(np.array([len(b) for *_, b in B], int)) + u(zz(A[:, 0])) + u(zz(A[:, 1])), 9, mtime=0); open(f, 'wb').write(o); return len(o)
def vyrez(x0, z0, x1, z1, jen=None):
    R = shapely.box(x0, z0, x1, z1); L = []
    for i in T.query(R, 'intersects'):
        if jen and not jen(K[i]): continue
        for h in shapely.get_parts(shapely.intersection(G[i], R)):
            if h.geom_type == 'LineString': L.append((K[i][0], K[i][1], np.array(h.coords)))
    return L
V = d + 'silnice-1/'; os.makedirs(V, exist_ok=True)
print('centrum', zapis(V + 'c.bin', vyrez(-HX - 16, -HZ - 16, HX + 16, HZ + 16)))
b, mx = 0, 0
for k in O['d']:
    i, j = map(int, k.split('_')); n = zapis(f'{V}{k}.s', vyrez(i * 1000 - 16, j * 1000 - 16, i * 1000 + 1016, j * 1000 + 1016), i * 1000 + 500, j * 1000 + 500); b += n; mx = max(mx, n)
print('okolí', b, 'největší', mx)
U = shapely.union_all([shapely.box(int(a) * 1000, int(c) * 1000, int(a) * 1000 + 1000, int(c) * 1000 + 1000) for a, c in (k.split('_') for k in O['d'])]); L = collections.defaultdict(list)
for k, hw, g in K:
    if k & 15 >= 2 and U.intersects(g): L[2 if k & 15 < 4 else 5 if k & 15 < 9 else 9].append(shapely.intersection(g, U))
Q = []
for k, v in L.items():
    for g in shapely.get_parts(shapely.simplify(linemerge(shapely.MultiLineString([h for g in v for h in shapely.get_parts(g) if h.geom_type == 'LineString'])), 2.5)): Q.append((k, {2: 40, 5: 55, 9: 65}[k], np.array(g.coords)))
print('obzor', zapis(V + 'o.bin', Q, kr=1))
