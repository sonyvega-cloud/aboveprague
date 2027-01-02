# Trať metra od konečné ke konečné -> praha-test/d/metro.bin, koleje dep na povrchu -> praha-test/d/koleje-metro.bin
# python3 trate.py <složka d> [vydání Overture]   potřebuje pyarrow, shapely, numpy, scipy. Pustit znovu po změně terénu (vyrovnani.json) nebo stanic.
# Osa a rozestup kolejí: OpenStreetMap přes Overture, pořadí podle tras PID. Stanice: ../praha-test/metro/stanice.js (22 v centru) a stanice-2.json (39 od kolegy).
# metro.bin (gzip JSON): { A: { x0, z0, k, P: [dx, dz, ...] cm, y: [dy] cm, h: [dy] cm navíc pro kolej ve směru -, o: [cm], g: [dy] cm, f: druh úseku po úsecích [počet, druh, ...] }, S: [[id, x, z, tx, tz, s, y, g, h], ...] }
# druh: 0 dvě kruhové trouby, 1 hranatý tunel pro obě koleje, 2 po povrchu, 3 krytý most (tubus), 4 stanice, 5 dva hranaté tunely
import csv, gzip, io, json, math, os, pickle, re, sys, zipfile, urllib.request, collections
import numpy as np, shapely
from shapely import wkb
from scipy.sparse import diags, identity
from scipy.sparse.linalg import spsolve
d = sys.argv[1].rstrip('/') + '/'; VYD = sys.argv[2] if len(sys.argv) > 2 else None; KES = os.environ.get('KES', '/tmp/ok/'); TAM = os.path.dirname(os.path.abspath(__file__)) + '/'
M, O, V = (json.load(open(d + n)) for n in ('meta.json', 'okoli3/okoli.json', 'vyrovnani.json')); W, H, TL = M['SX'] / 2, M['SZ'] / 2, O['TL']
pole = lambda a: np.c_[(a[:, 0] - M['X0']) * M['KX'], -(a[:, 1] - M['Y0']) * M['KY']]
os.makedirs(KES, exist_ok=True)
if not os.path.exists(KES + 'metro.pkl'):
    import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs
    s3 = fs.S3FileSystem(anonymous=True, region='us-west-2'); v = VYD or sorted(f.base_name for f in s3.get_file_info(fs.FileSelector('overturemaps-us-west-2/release/')))[-1]
    b = lambda *a: pc.field('bbox', *a); B = (b('xmin') < 14.73) & (b('xmax') > 14.20) & (b('ymin') < 50.20) & (b('ymax') > 49.92)
    pickle.dump(ds.dataset(f'overturemaps-us-west-2/release/{v}/theme=transportation/type=segment/', filesystem=s3, format='parquet').to_table(columns=['id', 'class', 'names', 'rail_flags', 'geometry'], filter=B & (pc.field('subtype') == 'rail') & (pc.field('class') == 'subway')).to_pylist(), open(KES + 'metro.pkl', 'wb'))
if not os.path.exists(KES + 'gtfs.zip'): urllib.request.urlretrieve('https://data.pid.cz/PID_GTFS.zip', KES + 'gtfs.zip')

# ---------- terén, jak ho mapa kreslí ----------
gz = lambda n: gzip.decompress(open(d + n, 'rb').read())
GX, GZ = M['GX'], M['GZ']; a = np.frombuffer(gz('teren.bin'), np.uint8); n = GX * GZ; z = a[:n].astype(int) | a[n:2 * n].astype(int) << 8; HC = np.cumsum(np.cumsum(((z >> 1) ^ -(z & 1)).reshape(GZ, GX), 0), 1).astype(float).ravel() / 100
c = np.array(V['c']).reshape(-1, 2); HC[c[:, 0]] += c[:, 1] / 100; HC = HC.reshape(GZ, GX)
NX, NZ = (O['I1'] - O['I0']) * 50 + 1, (O['J1'] - O['J0']) * 50 + 1; T = np.full((NZ, NX), np.nan)
for k in O['d']:
    i, j = map(int, k.split('_')); h = (np.cumsum(np.frombuffer(gz(f'okoli3/{k}.d'), '<i2', 2601, 4).reshape(51, 51), axis=1) / 10).ravel()
    if k in V['o']: c = np.array(V['o'][k]).reshape(-1, 2); h[c[:, 0]] += c[:, 1] / 100
    T[(j - O['J0']) * 50:(j - O['J0']) * 50 + 51, (i - O['I0']) * 50:(i - O['I0']) * 50 + 51] = h.reshape(51, 51)
def bil(A, a, b): i, j = min(int(a), A.shape[1] - 2), min(int(b), A.shape[0] - 2); u, v = a - i, b - j; return (A[j, i] * (1 - u) + A[j, i + 1] * u) * (1 - v) + (A[j + 1, i] * (1 - u) + A[j + 1, i + 1] * u) * v
zem = lambda x, z: bil(HC, (x + W) / 4, (z + H) / 4) if abs(x) < W and abs(z) < H else bil(T, (x - O['I0'] * TL) / 20, (z - O['J0'] * TL) / 20)

# ---------- stanice ----------
ST = [(m[1], float(m[2]), float(m[3]), m[4], m[5], m[6], float(m[7])) for m in re.finditer(r"\['([a-z0-9-]+-[abc])', (-?[\d.]+), (-?[\d.]+), '([ABC])', '([^']+)', '(lod|hala|bok|patra)', ([\d.]+)", open(TAM + '../praha-test/metro/stanice.js').read())]
POVRCH = {s['id']: s['povrch'] for s in json.load(open(TAM + 'stanice-2.json'))['stanice']} if isinstance(json.load(open(TAM + 'stanice-2.json')), dict) else {s['id']: s['povrch'] for s in json.load(open(TAM + 'stanice-2.json'))}
OSA = {'lod': 11, 'hala': 6.5, 'bok': 2.1, 'patra': 2.7}; assert len(ST) == 61, len(ST)

# ---------- koleje z OSM ----------
R = pickle.load(open(KES + 'metro.pkl', 'rb')); LN = [shapely.LineString(pole(shapely.get_coordinates(wkb.loads(r['geometry'])))) for r in R]; TR = shapely.STRtree(LN)
def vlajky(i, p):
    u = LN[i].project(shapely.Point(p), normalized=True); return {x for r in R[i]['rail_flags'] or [] for x in r['values'] if (r['between'] or [0, 1])[0] <= u <= (r['between'] or [0, 1])[1]}
Z = zipfile.ZipFile(KES + 'gtfs.zip'); cti = lambda n: csv.DictReader(io.TextIOWrapper(Z.open(n), 'utf-8-sig')); rt = {r['route_id']: r['route_short_name'] for r in cti('routes.txt') if r['route_type'] == '1'}
pc_ = collections.Counter((rt[r['route_id']], r['shape_id']) for r in cti('trips.txt') if r['route_id'] in rt); sid = {l: max((n, s) for (q, s), n in pc_.items() if q == l)[1] for l in 'ABC'}; SH = collections.defaultdict(list)
for r in cti('shapes.txt'):
    if r['shape_id'] in sid.values(): SH[r['shape_id']].append((int(r['shape_pt_sequence']), float(r['shape_pt_lon']), float(r['shape_pt_lat'])))

hl01 = lambda v: (lambda t: t * t * (3 - 2 * t))(np.clip(v, 0, 1)); KR, KON, VEN = 5, 140, {}
VY = {'S': []}
for l in 'ABC':
    a = pole(np.array([q[1:] for q in sorted(SH[sid[l]])])); c = 1 if l == 'C' else 0
    if a[0][c] > a[-1][c] and l != 'C' or l == 'C' and a[0][1] > a[-1][1]: a = a[::-1]
    g = shapely.LineString(a); N = int(g.length / KR); P, Of, pl, pr = [], [], None, None
    for i in range(N + 1):
        s = i * g.length / N; p = np.array(g.interpolate(s).coords[0]); u = np.array(g.interpolate(min(g.length, s + 4)).coords[0]) - np.array(g.interpolate(max(0, s - 4)).coords[0]); u /= np.linalg.norm(u); n = np.array([-u[1], u[0]])
        k = shapely.LineString([p - n * 30, p + n * 30]); X = sorted({round(float((c - p) @ n), 2) for j in TR.query(k) for c in shapely.get_coordinates(LN[j].intersection(k))})
        L, Q = [x for x in X if x < .3], [x for x in X if x > -.3]
        nl = min(L, key=lambda x: abs(x - (pl if pl is not None else -3)), default=None); nr = min(Q, key=lambda x: abs(x - (pr if pr is not None else 3)), default=None)
        if nl is None or pl is not None and abs(nl - pl) > 2.5: nl = pl
        if nr is None or pr is not None and abs(nr - pr) > 2.5: nr = pr
        if nr - nl < 2.5: nl, nr = pl, pr
        pl, pr = nl, nr; P.append(p + n * (nl + nr) / 2); Of.append((nr - nl) / 2)
    P, Of = np.array(P), np.array(Of)
    # za konečnou ještě kousek rovně, ať se tam vejde stanice a obrat
    e = int(KON / KR); ta, tb = P[0] - P[12], P[-1] - P[-13]; ta /= np.linalg.norm(ta); tb /= np.linalg.norm(tb); P = np.r_[[P[0] + ta * KR * i for i in range(e, 0, -1)], P, [P[-1] + tb * KR * i for i in range(1, e + 1)]]; Of = np.r_[[Of[0]] * e, Of, [Of[-1]] * e]
    for _ in range(30): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4; Of[1:-1] = (Of[:-2] + 2 * Of[1:-1] + Of[2:]) / 4
    S = []
    for s in [s for s in ST if s[3] == l]: i = int(np.argmin(np.hypot(P[:, 0] - s[1], P[:, 1] - s[2]))); t = P[i + 10] - P[i - 10]; S.append((i, s, t / np.linalg.norm(t), np.hypot(P[i, 0] - s[1], P[i, 1] - s[2])))
    S.sort(key=lambda q: q[0]); m = len(P); print(l, 'posun osy na stanici max', max((round(q[3], 1), q[1][0]) for q in S))
    # stanice je rovná a leží přesně na nástupišti, trať se k ní plynule stočí
    for i, s, t, _ in S:
        D = (np.arange(m) - i) * KR; w = 1 - hl01((abs(D) - 65) / 110); P = P * (1 - w[:, None]) + (np.array([s[1], s[2]]) + D[:, None] * t) * w[:, None]
    q = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; Dl = q[-1]; n = round(Dl / KR); k = Dl / n; ss = np.arange(n + 1) * k; sS = [q[i] for i, *_ in S]; P = np.c_[np.interp(ss, q, P[:, 0]), np.interp(ss, q, P[:, 1])]; Of = np.interp(ss, q, Of); n += 1
    for (i, s, *_), s0 in zip(S, sS): w = 1 - hl01((abs(ss - s0) - 60) / 75); Of = Of * (1 - w) + OSA[s[5]] * w
    G = np.array([zem(*p) for p in P]); dS = np.min([abs(ss - s0) for s0 in sS], axis=0)
    # druh úseku podle nejbližší koleje v OSM
    F = np.zeros(n, int); nz = np.gradient(P, axis=0); nz /= np.linalg.norm(nz, axis=1)[:, None]
    for i in range(n):
        v = [vlajky(j, p) for e in (-1, 1) for p in [P[i] + e * Of[i] * np.array([-nz[i, 1], nz[i, 0]])] for j in [int(TR.nearest(shapely.Point(p)))] if LN[j].distance(shapely.Point(p)) < 6]; most = any('is_bridge' in x for x in v); tun = any('is_tunnel' in x for x in v)
        F[i] = 3 if most else 2 if v and not tun else 1
    vys = next((s0 for (i, s, *_), s0 in zip(S, sS) if s[0] == 'vysehrad-c'), None)
    # ---------- výška kolejí: co nejhladší čára přes stanice, v tunelu dost hluboko ----------
    gS = [float(np.median(G[abs(ss - s0) < 50])) if POVRCH.get(s[0], '') in ('na povrchu', 'zarez') else zem(s[1], s[2]) for (i, s, *_), s0 in zip(S, sS)]
    yS = [g0 - (5.5 if s[0] == 'vysehrad-c' else s[6]) for (i, s, *_), g0 in zip(S, gS)]; hS = [s[6] for _, s, *_ in S]; w = np.zeros(n); c_ = np.zeros(n)
    for s0, y0 in zip(sS, yS): f = abs(ss - s0) < 60; w[f] = 1e4; c_[f] = y0
    if vys: f = (ss > vys - 575) & (ss < vys - 60); w[f] = 3; c_[f] = np.interp(ss[f], [vys - 560, vys - 60], [yS[[s[0] for _, s, *_ in S].index('vysehrad-c')] - 3.2, yS[[s[0] for _, s, *_ in S].index('vysehrad-c')]])
    f = (F == 2) & (dS > 62); w[f] = 1; c_[f] = G[f]
    for a in np.flatnonzero(np.diff((F == 2).astype(int), prepend=0) == 1): w[(ss > ss[a] - 1) & (ss < ss[a] + 130) & (w < 2)] = 0 # portál: nejdřív vyjet z tunelu
    w[ss < sS[0]] = np.maximum(w[ss < sS[0]], 1); c_[ss < sS[0]] = yS[0]; w[ss > sS[-1]] = np.maximum(w[ss > sS[-1]], 1); c_[ss > sS[-1]] = yS[-1]
    # krytý most: nad zemí, v nejnižším místě údolí aspoň 5,5 m; u portálů smí být v zářezu
    dno = np.full(n, -1e3)
    for a, b in [(i, j) for i, j in zip(np.flatnonzero(np.diff(F, prepend=-1)), np.r_[np.flatnonzero(np.diff(F, prepend=-1))[1:], n]) if F[i] == 3 and not (vys and vys - 700 < ss[i] < vys + 100)]:
        for i in range(a, b): u = G[max(a, i - 12):min(b, i + 13)].min(); dno[i] = max(u + (1 if min(i - a, b - 1 - i) * k > 200 else -9), G[a:b].min() + 5.5 if G[i] < G[a:b].min() + 2 and np.ptp(G[a:b]) > 8 else -1e3)
        dno[a:b][dS[a:b] < 62] = -1e3
    D2 = diags([1., -2., 1.], [0, 1, 2], shape=(n - 2, n)); A0 = 3e2 * D2.T @ D2 + 1e-6 * identity(n); hr = np.array([min(6.5, max(min(4.9, hS[j] + max(0, abs(x - sS[j]) - 60) * .04), hS[j] + max(0, abs(x - sS[j]) - 60) * .015)) for x in ss for j in [int(np.argmin(np.abs(np.array(sS) - x)))]])
    tunel = (F == 1) & (dS > 62) & ~((ss > vys - 900) & (ss < vys) if vys else np.zeros(n, bool)); wh = np.zeros(n); cil = c_.copy(); strop = G - np.where((abs(G - 1) < 3) & (dS > 250), 10, hr); wd = np.zeros(n)
    for _ in range(40):
        ww = w + wh + wd; Y = spsolve((A0 + diags([ww], [0])).tocsc(), w * cil + wh * strop + wd * dno); z = tunel & (Y > strop + .1); z2 = tunel & (wh > 0) & (Y > strop - .5); N_ = np.where(z | z2, np.maximum(wh, .03) * np.where(z, 1.6, 1), 0)
        Nd = np.where((F == 3) & (dno > -99) & (Y < dno + .3), np.maximum(wd, .03) * np.where(Y < dno - .1, 1.6, 1), 0)
        if np.allclose(N_, wh) and np.allclose(Nd, wd): break
        wh = np.minimum(N_, 2); wd = np.minimum(Nd, 2)
    for s0, y0 in zip(sS, yS): Y[abs(ss - s0) < 57] = y0
    hh = np.zeros(n)
    for (i, s, *_), s0 in zip(S, sS):
        if s[5] == 'patra': hh = 6.2 * (1 - hl01((abs(ss - s0) - 58) / 250))
    # mělký nebo úzký úsek je hranatý, jinak dvě trouby; stanice zvlášť
    krytí = G - Y; F = np.where(F == 1, np.where((hh < .1) & (Of < 4), 1, np.where(krytí < (12 if l == 'C' else 9), 5, 0)), F) # koleje blíž než 8 m jsou ve společném tunelu: sedí na délky, které k IV.C a V.A uvádí Metrostav a časopis Tunel; hranaté nebo kulaté je odhad podle hloubky
    if vys: F[(ss > vys - 700) & (ss < vys + 60) & (F == 3)] = 1 # v komoře Nuselského mostu okna nejsou
    if l == 'C': hol = next(s0 for (i, s, *_), s0 in zip(S, sS) if s[0] == 'nadrazi-holesovice-c'); F[(ss > hol - 540) & (ss < hol) & (F == 1)] = 5 # pod Vltavou dvě naplavované trouby vedle sebe (168 m), ze stanice k nim dva hloubené tunely (260 m)
    F[dS < 52] = 4
    for a, b in [(i, j) for i, j in zip(np.flatnonzero(np.diff(F, prepend=-1)), np.r_[np.flatnonzero(np.diff(F, prepend=-1))[1:], n])]:
        if (b - a) * k < (25 if F[a] in (2, 3) else 50 if F[a] == 1 else 80) and F[a] != 4 and a and (F[a - 1] not in (2, 3) and (b >= n or F[b] not in (2, 3)) or (b - a) * k < 25): F[a:b] = F[a - 1] if F[a - 1] != 4 else F[min(b, n - 1)]
    sp = abs(np.diff(Y)) / k; f0 = np.flatnonzero(np.diff(F, prepend=-1)); print(l, round(Dl), 'm, největší sklon %.1f %% v s=%d' % (sp.max() * 100, ss[sp.argmax()]), 'nejmenší nadloží v tunelu %.1f' % (G - Y)[np.isin(F, (0, 1, 5)) & (dS > 80) & ~((ss > vys - 700) & (ss < vys) if vys else np.zeros(n, bool))].min())
    print('   úseky', [(int(ss[i]), int(F[i]), round(float(G[i] - Y[i]), 1)) for i in f0 if F[i] in (2, 3) or i and F[i - 1] in (2, 3)])
    cm = lambda a: [int(x) for x in np.diff(np.round(a * 100), prepend=0)]; Pc = np.round(P * 100); dP = np.diff(Pc, axis=0).astype(int).ravel().tolist()
    VY[l] = {'x': int(Pc[0, 0]), 'z': int(Pc[0, 1]), 'k': round(k, 6), 'P': dP, 'y': cm(Y), 'h': cm(hh) if hh.any() else 0, 'o': cm(Of), 'g': cm(G), 'f': [int(x) for i, j in zip(f0, np.r_[f0[1:], n]) for x in (j - i, F[i])]}
    for (i, s, t, _), s0, y0, g0 in zip(S, sS, yS, gS): VY['S'].append([s[0], round(float(t[0]), 5), round(float(t[1]), 5), round(float(s0), 2), round(y0, 2), round(g0, 2)])
    VEN[l] = dict(ss=ss, Y=Y, G=G, F=F, Of=Of, P=P, S=[(s[0], s0, y0, g0) for (i, s, *_), s0, y0, g0 in zip(S, sS, yS, gS)])
# ---------- co je nad tratí: ulice a voda z OSM, [od, do, jméno]; ~ je Vltava ----------
if not os.path.exists(KES + 'roadj.pkl') or not os.path.exists(KES + 'water.pkl'):
    import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs
    s3 = fs.S3FileSystem(anonymous=True, region='us-west-2'); v = VYD or sorted(f.base_name for f in s3.get_file_info(fs.FileSelector('overturemaps-us-west-2/release/')))[-1]; b = lambda *a: pc.field('bbox', *a); B = (b('xmin') < 14.60) & (b('xmax') > 14.27) & (b('ymin') < 50.14) & (b('ymax') > 50.01)
    dej = lambda th, c, f: ds.dataset(f'overturemaps-us-west-2/release/{v}/theme={th}', filesystem=s3, format='parquet').to_table(columns=c, filter=B & f).to_pylist()
    pickle.dump(dej('transportation/type=segment/', ['class', 'names', 'geometry'], (pc.field('subtype') == 'road') & pc.field('names').is_valid()), open(KES + 'roadj.pkl', 'wb')); pickle.dump(dej('base/type=water/', ['subtype', 'class', 'names', 'geometry'], pc.field('subtype').isin(['river', 'stream', 'reservoir', 'lake', 'pond'])), open(KES + 'water.pkl', 'wb'))
UL = [(r['names']['primary'], shapely.LineString(pole(shapely.get_coordinates(wkb.loads(r['geometry']))))) for r in pickle.load(open(KES + 'roadj.pkl', 'rb')) if r['class'] not in ('service', 'footway', 'steps', 'path', 'cycleway') and r['names'] and r['names'].get('primary')]; US = shapely.STRtree([g for _, g in UL])
VO = [((w['names'] or {}).get('primary'), w['subtype'], shapely.transform(wkb.loads(w['geometry']), pole)) for w in pickle.load(open(KES + 'water.pkl', 'rb'))]; VO = [(n, g) for n, s, g in VO if s == 'river' and g.geom_type.endswith('Polygon') or s in ('pond', 'lake', 'reservoir') and n]
for l in 'ABC':
    v = VEN[l]; NN = []
    for i in range(0, len(v['ss']), 2):
        p = shapely.Point(v['P'][i]); j = next(('~' if n is None or 'Vltava' in n else n for n, g in VO if g.contains(p)), '')
        if not j:
            q = [(UL[c][1].distance(p), UL[c][0]) for c in US.query(p.buffer(28)) if UL[c][1].distance(p) < 28]; dr = [x for x in q if NN and x[1] == NN[-1][2]]; j = (min(dr) if dr else min(q))[1] if q else '' # drž jméno, dokud je poblízku
        s = int(v['ss'][i])
        if NN and NN[-1][2] == j: NN[-1][1] = s
        else: NN.append([s, s, j])
    NN = [n for n in NN if n[2] and (n[1] - n[0] >= 30 or n[2] == '~')]; VY[l]['n'] = NN; print(l, 'nad tratí', len(NN), [n[:2] for n in NN if n[2] == '~'])
b = gzip.compress(json.dumps(VY, separators=(',', ':'), ensure_ascii=False).encode(), 9, mtime=0); open(d + 'metro.bin', 'wb').write(b); print('metro.bin', len(b)); pickle.dump(VEN, open(KES + 'trate.pkl', 'wb'))

# ---------- podoba zvenku: kryté mosty a polohy stanic, které mají venku(s) -> praha-test/okolni/metro-trasa.js ----------
TB = []
for l in 'ABC':
    v = VEN[l]; F, n = v['F'], len(v['F'])
    for a, b in [(i, j) for i, j in zip(np.flatnonzero(np.diff(F, prepend=-1)), np.r_[np.flatnonzero(np.diff(F, prepend=-1))[1:], n]) if F[i] == 3]:
        I = list(range(a, b, 2)) + ([b] if b < n else []); TB.append([l, [[round(float(x), 1) for x in (*v['P'][i], v['Y'][i], v['G'][i], v['Of'][i])] for i in I]])
SV = {s[0]: [*next((q[1], q[2]) for q in ST if q[0] == s[0]), round(math.degrees(math.atan2(s[2], s[1])), 2), s[4]] for s in VY['S'] if s[0] in ('nemocnice-motol-a', 'luka-b', 'luziny-b')}
open(d + '../okolni/metro-trasa.js', 'w').write('// skládá zdroj-metro/trate.py: kryté mosty metra [x, z, temeno kolejnice, zem, půl rozestupu kolejí] a stanice [x, z, úhel, temeno kolejnice]\nexport const TUBUSY = ' + json.dumps(TB, separators=(',', ':')) + ';\nexport const STANICE_V = ' + json.dumps(SV, separators=(',', ':')) + ';\n')

# ---------- depa: koleje na povrchu, tvar jako d/koleje-okoli.bin, druh 5; v = výhybky ----------
DP = json.load(open(TAM + 'koleje-nad-zemi.json')); K, VH, vid, tam = [], [], set(), 0; CARY = []
for dr, bo in [(q['druh'], q['body']) for q in DP['depa']] + [(q['druh'], q['body']) for u in DP['useky'] if u['linka'] == 'A' for q in u['koleje']]:
    bo = [tuple(p) for p in bo]; kl = min(tuple(bo), tuple(bo[::-1]))
    if kl not in vid: vid.add(kl); CARY.append((dr, bo))
ram = collections.defaultdict(list) # ramena v každém bodě: čára, pozice, směr
for c, (dr, bo) in enumerate(CARY):
    for i, p in enumerate(bo):
        if i: ram[p].append((c, i, -1))
        if i < len(bo) - 1: ram[p].append((c, i, 1))
UZ = {p for p, r in ram.items() if len(r) > 2}
def jdi(p, r, L=45, N=46):
    """body po metru od výhybky jedním ramenem"""
    c, i, s = r; b = [p]; l = 0
    while l < L:
        bo = CARY[c][1]; j = i + s
        if not 0 <= j < len(bo):
            dal = [q for q in ram[b[-1]] if q[0] != c]
            if len(dal) != 1: break
            c, i, s = dal[0]; continue
        l += math.dist(b[-1], bo[j]); b.append(bo[j]); i = j
    g = shapely.LineString(b); return np.array([g.interpolate(x).coords[0] for x in range(0, min(N, int(g.length)))])
ven = lambda r: CARY[r[0]][0] in ('na povrchu', 'most')
for p in UZ:
    if len(ram[p]) != 3 or not all(map(ven, ram[p])): continue
    A = [jdi(p, r) for r in ram[p]]; par = min(((0, 1), (0, 2), (1, 2)), key=lambda q: math.dist(A[q[0]][min(6, len(A[q[0]]) - 1)], A[q[1]][min(6, len(A[q[1]]) - 1)])); a, b = A[par[0]], A[par[1]]; m = min(len(a), len(b)); r_ = np.hypot(*(a[:m] - b[:m]).T); j = int(np.argmax(r_ > 1.45))
    if j < 3 or j + 1 >= m: continue
    sm = lambda q: q[j + 1] - q[j - 1]; zk = (a[j] + b[j]) / 2; u = (a[3] + b[3]) / 2 - np.array(p); VH.append([round(p[0] * 10), round(p[1] * 10), round((zem(*p) + .05) * 10), round(zk[0] * 10), round(zk[1] * 10), round((zem(*zk) + .05) * 10)] + [round(math.atan2(q[1], q[0]) * 1000) for q in (u, sm(a), sm(b))])
for dr, bo in CARY:
    if dr not in ('na povrchu', 'most'): continue
    rez = [0] + [i for i in range(1, len(bo) - 1) if bo[i] in UZ] + [len(bo) - 1]
    for i0, i1 in zip(rez, rez[1:]):
        g = shapely.LineString(bo[i0:i1 + 1])
        if g.length < .5: continue
        n = max(1, math.ceil(g.length / 14)); q = sorted({g.project(shapely.Point(p)) for p in bo[i0:i1 + 1]} | {g.length * i / n for i in range(n + 1)}); q = [0] + [x for i, x in enumerate(q) if i and x - q[i - 1] > .8 and g.length - x > .8] + [g.length]; p = np.array([g.interpolate(x).coords[0] for x in q]); y = np.array([zem(*r) for r in p])
        if dr == 'most': y = np.linspace(y[0], y[-1], len(y))
        elif len(y) > 2:
            for _ in range(3): y[1:-1] = np.maximum((y[:-2] + 2 * y[1:-1] + y[2:]) / 4, y[1:-1] - .1)
        a = np.round(np.c_[p, y + .05] * 10).astype(int); K.append([15 if dr == 'most' else 5] + np.r_[a[:1], np.diff(a, axis=0)].ravel().tolist()); tam += g.length
b = gzip.compress(json.dumps({'k': K, 'v': VH}, separators=(',', ':')).encode(), 9, mtime=0); open(d + 'koleje-metro.bin', 'wb').write(b); print('koleje dep', len(K), round(tam / 1000, 1), 'km, výhybek', len(VH), 'z', len(UZ), len(b), 'B')
