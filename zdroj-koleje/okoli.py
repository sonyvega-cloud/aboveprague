# Koleje širší Prahy (za okrajem podrobného centra) -> praha-test/d/koleje-okoli.bin
# python3 okoli.py <složka d> [vydání Overture]     potřebuje pyarrow, shapely, numpy, scipy; d/okoli3/ už musí být na místě
# Výšky se počítají rovnou tady, nad tím samým terénem po 20 m, který mapa v okolí kreslí (d/okoli3/*.d).
# Výstup (gzip JSON): { k: [[druh, x, z, y, dx, dz, dy, ...], ...], n: [[x, z, y, dx, dz, dy, ...], ...], p: [[x, z, y, úhel, půl šířky], ...] }, vše v decimetrech
# druh 0 tramvaj, 2 železnice, 3 železnice mimo provoz, 4 tramvaj bez provozu; +10 úsek na mostě, +20 v tunelu (nekreslí se, jen vede vozy); n nástupiště; p portály tunelů
import collections, csv, glob, gzip, heapq, io, json, math, os, pickle, sys, zipfile, urllib.request
import numpy as np, shapely, shapely.ops
from shapely import wkb
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve

d = sys.argv[1].rstrip('/') + '/'; VYD = sys.argv[2] if len(sys.argv) > 2 else None; KES = os.environ.get('KES', '/tmp/ok/')
M, O = json.load(open(d + 'meta.json')), json.load(open(d + 'okoli3/okoli.json'))
W, H, TL = M['SX'] / 2, M['SZ'] / 2, O['TL']

# ---------- zdroje ----------
def stahni():
    import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs
    s3 = fs.S3FileSystem(anonymous=True, region='us-west-2')
    v = VYD or sorted(f.base_name for f in s3.get_file_info(fs.FileSelector('overturemaps-us-west-2/release/')))[-1]
    b = lambda *a: pc.field('bbox', *a); B = (b('xmin') < 14.73) & (b('xmax') > 14.20) & (b('ymin') < 50.20) & (b('ymax') > 49.92); S = ['subtype', 'class', 'rail_flags', 'geometry']
    for jm, c, sl, f in [('rail', 'transportation/type=segment/', S, pc.field('subtype') == 'rail'), ('road', 'transportation/type=segment/', ['class', 'geometry'], pc.field('subtype') == 'road'), ('plat', 'base/type=infrastructure/', ['source_tags', 'geometry'], pc.field('class') == 'platform')]:
        pickle.dump(ds.dataset(f'overturemaps-us-west-2/release/{v}/theme={c}', filesystem=s3, format='parquet').to_table(columns=sl, filter=B & f).to_pylist(), open(KES + jm + '.pkl', 'wb'))
os.makedirs(KES, exist_ok=True)
if not os.path.exists(KES + 'plat.pkl'): stahni()
if not os.path.exists(KES + 'gtfs.zip'): urllib.request.urlretrieve('https://data.pid.cz/PID_GTFS.zip', KES + 'gtfs.zip')
rail, road, plat = (pickle.load(open(KES + n + '.pkl', 'rb')) for n in ('rail', 'road', 'plat'))
pole = lambda a: np.c_[(a[:, 0] - M['X0']) * M['KX'], -(a[:, 1] - M['Y0']) * M['KY']]
body = lambda a: pole(shapely.get_coordinates(wkb.loads(a['geometry'])))

# ---------- terén po 20 m, jak ho kreslí okoli.js ----------
NX, NZ = (O['I1'] - O['I0']) * 50 + 1, (O['J1'] - O['J0']) * 50 + 1
T = np.full((NZ, NX), np.nan)
for k in O['d']:
    i, j = map(int, k.split('_')); b = gzip.decompress(open(f'{d}okoli3/{k}.d', 'rb').read())
    h = np.cumsum(np.frombuffer(b, '<i2', 2601, 4).reshape(51, 51), axis=1) / 10
    T[(j - O['J0']) * 50:(j - O['J0']) * 50 + 51, (i - O['I0']) * 50:(i - O['I0']) * 50 + 51] = h
def zem(x, z):
    a, b = (np.asarray(x) - O['I0'] * TL) / 20, (np.asarray(z) - O['J0'] * TL) / 20
    i, j = np.clip(a.astype(int), 0, NX - 2), np.clip(b.astype(int), 0, NZ - 2); u, v = a - i, b - j
    p, q, r, s = T[j, i], T[j, i + 1], T[j + 1, i], T[j + 1, i + 1]
    # plocha je ze dvou trojúhelníků s úhlopříčkou od (i+1, j) k (i, j+1)
    return np.where(u + v < 1, p + (q - p) * u + (r - p) * v, s + (r - s) * (1 - u) + (q - s) * (1 - v))
DLAZ = shapely.union_all([shapely.box(int(a) * TL, int(b) * TL, int(a) * TL + TL, int(b) * TL + TL) for a, b in (k.split('_') for k in O['d'])])
UZEMI = DLAZ.buffer(-3).difference(shapely.box(-W, -H, W, H)); shapely.prepare(UZEMI)

# ---------- osy kolejí ----------
def useky(a):
    """části koleje podle toho, jestli vede po zemi (0), po mostě (1), nebo v tunelu (2)"""
    g, L = shapely.LineString(body(a)), [0., 1.]
    F = [(r['between'] or [0, 1], r['values']) for r in a['rail_flags'] or []]
    for (p, q), _ in F: L += [p, q]
    L = sorted(set(L))
    for p, q in zip(L, L[1:]):
        v = [x for (s, e), y in F if s <= (p + q) / 2 <= e for x in y]; h = shapely.ops.substring(g, p, q, normalized=True)
        if h.length > .3: yield 2 if 'is_tunnel' in v else 1 if 'is_bridge' in v else 0, h
CARY = []
for a in rail:
    druh = {'tram': 0, 'standard_gauge': 2}.get(a['class'])
    if druh is None and a['class'] == 'unknown' and any('is_disused' in r['values'] for r in a['rail_flags'] or []): druh = 3
    if druh is not None: CARY += [(druh, s, h) for s, h in useky(a)]

# mezery tramvají v ulicích, kde má OSM kolej a ulici jednou čarou: spojit po ulici tam, kde jezdí linka PID
Z = zipfile.ZipFile(KES + 'gtfs.zip'); cti = lambda n: csv.DictReader(io.TextIOWrapper(Z.open(n), 'utf-8-sig'))
tr = {r['route_id'] for r in cti('routes.txt') if r['route_type'] in ('0', '900')}
sh = {r['shape_id'] for r in cti('trips.txt') if r['route_id'] in tr}; SH = collections.defaultdict(list)
for r in cti('shapes.txt'):
    if r['shape_id'] in sh: SH[r['shape_id']].append((int(r['shape_pt_sequence']), float(r['shape_pt_lon']), float(r['shape_pt_lat'])))
PID = shapely.union_all([shapely.LineString(pole(np.array([q[1:] for q in sorted(v)]))).simplify(1) for v in SH.values() if len(v) > 1]).buffer(9); shapely.prepare(PID)
print('linky tramvají', len(tr), 'tras', len(SH), 'kolejí', len(CARY))
TR = [body(a) for a in rail if a['class'] == 'tram']; S = shapely.STRtree([shapely.LineString(g) for g in TR])
k = lambda p: (round(p[0] * 10), round(p[1] * 10)); G, E = collections.defaultdict(list), {}
BLIZ = PID.buffer(30); shapely.prepare(BLIZ)
for a in road:
    g = body(a)
    if not BLIZ.intersects(shapely.LineString(g)): continue
    for p, q in zip(g, g[1:]): w = math.dist(p, q); G[k(p)].append((k(q), w)); G[k(q)].append((k(p), w))
for g in TR:
    for p, q in ((g[0], g[1]), (g[-1], g[-2])):
        if len(S.query(shapely.Point(p), 'dwithin', .15)) < 2: E[k(p)] = (p - q) / max(math.dist(p, q), .01)
sm = lambda p, q: (np.array(q) - p) / max(math.dist(p, q), .01); hot = {}
for e, ven in E.items():
    Q, P = [(0, e, None)], {}
    while Q:
        dl, u, o = heapq.heappop(Q)
        if u in P: continue
        P[u] = o
        if u != e and u in E and dl > 1:
            c = [u]
            while P[c[-1]]: c.append(P[c[-1]])
            c = np.array(c[::-1]) / 10; g = shapely.LineString(c)
            if sm(c[0], c[1]) @ ven > .85 and abs(sm(c[-1], c[-2]) @ E[u]) > .85 and g.intersection(PID).length / g.length > .9: hot.setdefault(frozenset((e, u)), g); break
        if dl < 700:
            for v, w in G[u]:
                if v not in P: heapq.heappush(Q, (dl + w, v, u))
CARY += [(0, 0, g) for g in hot.values()]; print('doplněno po ulici', len(hot), 'mezer,', round(sum(g.length for g in hot.values())), 'm')

# nepoužívaná kolej navazující na tramvaj je tramvajová
U0, U2 = (shapely.union_all([g for c, _, g in CARY if c == i]) for i in (0, 2))
stare = [g for c, _, g in CARY if c == 3]
if stare:
    KUS = [q for q in shapely.get_parts(shapely.union_all([g.buffer(.3) for g in stare]))]; TK = shapely.STRtree(KUS); tr_ = {}
    for i, q in enumerate(KUS): a, b = q.distance(U0), q.distance(U2); tr_[i] = 4 if a < b and a < 30 else 3
    CARY = [(tr_[TK.query(g, 'intersects')[0]] if c == 3 else c, s, g) for c, s, g in CARY]

# ---------- síť bodů po 10 m a jejich výšky ----------
X, IX, HR, LN = [], {}, [], []
def uzel(x, z, zel):
    q = (round(x * 5), round(z * 5), zel)
    if q not in IX: IX[q] = len(X); X.append((x, z))
    return IX[q]
for c, s, g in CARY:
    for h in shapely.get_parts(g.intersection(UZEMI)):
        if h.geom_type != 'LineString' or h.length < .5: continue
        h = np.array(shapely.segmentize(h, 10).coords); I = [uzel(*p, c in (2, 3)) for p in h]; I = [I[0]] + [b for a, b in zip(I, I[1:]) if a != b]
        if len(I) > 1: LN.append((c, s, I)); HR += [(a, b, s, c in (2, 3)) for a, b in zip(I, I[1:])]
X = np.array(X); n = len(X); hr = np.array([(a, b) for a, b, *_ in HR]); st = np.array([s for _, _, s, _ in HR]); ze = np.array([z for *_, z in HR])
dl = np.hypot(*(X[hr[:, 0]] - X[hr[:, 1]]).T).clip(.1)
ZEL = np.zeros(n, bool); ZEL[hr[ze].ravel()] = True
po = np.zeros(n, bool); po[hr[st == 0].ravel()] = True  # aspoň jedním úsekem leží na zemi
# nejvyšší terén pod ložem, i mezi body
y = np.full(n, -1e9); v = X[hr[:, 1]] - X[hr[:, 0]]; nn = np.c_[-v[:, 1], v[:, 0]] / dl[:, None]
for sir in (-1.8, 0, 1.8):
    for t in (0, .25, .5):
        for a, b in ((0, 1), (1, 0)):
            q = X[hr[:, a]] * (1 - t) + X[hr[:, b]] * t + nn * sir; np.maximum.at(y, hr[st == 0, a], zem(*q.T)[st == 0])
# mosty a tunely: rovně mezi konci (ustálený průběh po síti)
vol = ~po
def rovne():
    c = np.flatnonzero(vol); ci = np.full(n, -1); ci[c] = range(len(c)); R, C, V, B = [], [], [], np.zeros(len(c)); D = np.full(len(c), 1e-9)
    for (a, b), w in zip(hr, 1 / dl):
        for p, q in ((a, b), (b, a)):
            if ci[p] < 0: continue
            D[ci[p]] += w
            if ci[q] >= 0: R.append(ci[p]); C.append(ci[q]); V.append(-w)
            else: B[ci[p]] += w * y[q]
    sam = D <= 1e-9; A = coo_matrix((np.r_[V, D], (np.r_[R, range(len(c))].astype(int), np.r_[C, range(len(c))].astype(int)))).tocsc(); y[c] = spsolve(A, B)
    t = zem(*X[c].T); zl = ~np.isfinite(y[c]) | (abs(y[c] - t) > 90); y[c[zl]] = t[zl]
rovne()
SOU = collections.defaultdict(list)
for (a, b), w, s in zip(hr, dl, st): SOU[a].append((b, w, s)); SOU[b].append((a, w, s))
# u portálu nešplhá trať na svah, zajede do něj rovně
ust = [i for i in range(n) if ZEL[i] and {s for *_, s in SOU[i]} >= {0, 2}]
for i in ust:
    Q, vid = [(0, i)], {}
    while Q:
        w, u = heapq.heappop(Q)
        if u in vid: continue
        vid[u] = w
        for q, e, s in SOU[u]:
            if s != 2 and w + e < 45: heapq.heappush(Q, (w + e, q))
    dal = min((y[u] + .035 * w for u, w in vid.items() if w > 20), default=y[i])
    for u, w in vid.items(): y[u] = min(y[u], dal)
# trať neklesá prudčeji než 35 ‰ a tramvaj než 90 ‰: krátké prohlubně přejede po náspu
ok = y > -1e8; Q = [(-y[i], i) for i in range(n) if ok[i]]; heapq.heapify(Q); y0 = y.copy()
while Q:
    w, u = heapq.heappop(Q)
    if -w < y[u] - 1e-9: continue
    for q, e, s in SOU[u]:
        nv = min(y[u] - (.035 if ZEL[u] else .09) * e, y0[q] + (8 if ZEL[u] else 2.5))
        if nv > y[q] + .01: y[q] = nv; heapq.heappush(Q, (-nv, q))
rovne(); y += .12
nas = (y - .12 - y0)[ZEL & po]; print('bodů', n, 'násep nad terénem: medián, 95 %, max', np.percentile(nas, [50, 95, 100]).round(2))

# ---------- zápis ----------
def zjed(P):
    """Douglas-Peucker ve třech rozměrech (výška počítaná přísněji)"""
    K = np.zeros(len(P), bool); K[[0, -1]] = True; S = [(0, len(P) - 1)]
    while S:
        a, b = S.pop()
        if b - a < 2: continue
        A, B = P[a], P[b]; v = B - A; t = ((P[a + 1:b, :2] - A[:2]) @ v[:2] / max(v[:2] @ v[:2], 1e-9)).clip(0, 1); D = P[a + 1:b] - A - t[:, None] * v
        e = np.maximum(np.hypot(D[:, 0], D[:, 1]) / .12, abs(D[:, 2]) / .15); i = int(e.argmax())
        if e[i] > 1: K[a + 1 + i] = True; S += [(a, a + 1 + i), (a + 1 + i, b)]
    return P[K]
def spoj(L):
    """řetězce bodů stejného druhu spojit přes místa, kde se potkávají právě dva"""
    L = [list(l) for l in L]; K = collections.defaultdict(list)
    for i, l in enumerate(L): K[l[0]].append(i); K[l[-1]].append(i)
    st = collections.Counter(p for l in L for p in l[1:-1])
    for p, m in K.items():
        if len(m) != 2 or m[0] == m[1] or st[p]: continue
        a, b = m; A, B = L[a], L[b]
        if A[0] == p: A = A[::-1]
        if B[-1] == p: B = B[::-1]
        N = A + B[1:]; L[a], L[b] = N, None; z = N[-1]; K[z] = [a if q == b else q for q in K[z]]; K[p] = []
    return [l for l in L if l]
dm = lambda P: [int(v) for v in np.diff(np.round(np.asarray(P) * 10).astype(int), axis=0, prepend=0).ravel()]
VY, sou = [], collections.Counter()
for c in (0, 2, 3, 4):
    for s in (0, 1, 2):
        for l in spoj([I for a, b, I in LN if (a, b) == (c, s)]):
            P = np.c_[X[l], y[l]]; sou[c] += np.hypot(*np.diff(P[:, :2], axis=0).T).sum(); sou[('zem', 'most', 'tunel')[s]] += np.hypot(*np.diff(P[:, :2], axis=0).T).sum(); P = zjed(P); sou['bodů'] += len(P); VY.append([c + 10 * s] + dm(P))
print('délky (m)', {a: round(b) for a, b in sou.items()})
# nástupiště u vlaků
V = shapely.union_all([shapely.LineString(X[I]) for c, _, I in LN if c in (2, 3)]); TY = shapely.STRtree(shapely.points(X[ZEL])); yz = y[ZEL]; N = []
for a in plat:
    g, tg = shapely.transform(wkb.loads(a['geometry']), pole), dict(a['source_tags'] or [])
    if g.geom_type == 'Polygon' and UZEMI.contains(g) and g.distance(V) < 4 and ('ref' in tg or 'local_ref' in tg or tg.get('railway') == 'platform') and tg.get('tunnel') != 'yes' and g.area > 150: N.append(g)
N.sort(key=lambda g: -g.area); nast = []
for g in N:
    if all(g.intersection(h).area < .4 * g.area for h in nast): nast.append(g)
NA = [dm([(a, b, yz[TY.nearest(shapely.Point(a, b))] + .83) for a, b in shapely.segmentize(g.simplify(.2), 25).exterior.coords[:-1]]) for g in nast]
# portály: konce tunelů, souběžné koleje mají jeden společný
PO = []
for i in ust:
    v = next(X[i] - X[q] for q, _, s in SOU[i] if s == 0); v = v / np.hypot(*v)
    g = next((g for g in PO if g[1] @ v > .9 and abs((X[i] - g[0][0]) @ v) < 30 and min(abs(v[0] * (X[i] - p)[1] - v[1] * (X[i] - p)[0]) for p in g[0]) < 7), None)
    if g: g[0].append(X[i]); g[2] = min(g[2], y[i])
    else: PO.append([[X[i]], v, y[i]])
PV = []
for p, v, yy in PO:
    q = np.array(p); l = (q - q[0]) @ np.array([-v[1], v[0]]); m = (l.max() + l.min()) / 2; c = q[0] + np.array([-v[1], v[0]]) * m; s = 0
    while s < 40 and min(zem(*(c + v * (s + e))) for e in (0, 2)) < yy + 4: s += 1
    s = s if s < 40 else 0
    PV.append([round(float(c[0] + v[0] * s) * 10), round(float(c[1] + v[1] * s) * 10), round(float(yy) * 10), round(math.atan2(v[0], v[1]), 3), round(float(l.max() - l.min()) * 5 + 33)])
b = gzip.compress(json.dumps({'k': VY, 'n': NA, 'p': PV}, separators=(',', ':')).encode(), 9, mtime=0); open(d + 'koleje-okoli.bin', 'wb').write(b)
print('nástupišť', len(NA), 'portálů', len(PV), 'kB', len(b) // 1000)
