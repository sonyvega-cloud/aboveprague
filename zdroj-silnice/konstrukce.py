"""Silnice na mostech a v tunelech: python3 konstrukce.py <mostovky.json od kolegy> <konstrukce.json se seznamem> <d/>
Z hotových mostovek složí d/konstrukce-1/cesty.json (osy, šířky, druh čar) a vyrezy.bin (kde se nekreslí terén).
Po změně dat složku přejmenovat (roční mezipaměť) tady, ve vercel.json a v konstrukce-cesty.js."""
import sys, json, math, gzip, os, struct
import numpy as np, shapely
M = json.load(open(sys.argv[1])); K = json.load(open(sys.argv[2])); d = sys.argv[3].rstrip('/') + '/konstrukce-1/'; os.makedirs(d, exist_ok=True)
K = K if isinstance(K, list) else K.get('konstrukce', K); K = {a['id']: a for a in (K if isinstance(K, list) else K.values())}
TUN = M.get('tunely', {})
def druh(v):
    t, n, jed, aux = v['trida'], v['pruhu'] or 1, v['jednosmerna'], v['pripojovaciPruh']
    if t not in ('motorway', 'trunk', 'primary'): return {'secondary': 3 if n > 1 and not jed else 2, 'tertiary': 2}.get(t, 1)
    z = 4 if t == 'primary' else 17
    if jed: return z + (0 if n < 2 else min(n + 7, 12) if aux and n > 2 else min(n + 4, 9))
    return z + (0 if n < 2 else min(n - 1, 5))
B = []
for id, L in M.items():
    if id == 'tunely': continue
    for v in L:
        q = next(a for a in K[id]['vetve'] if a['vetev'] == v['vetev']); o = np.array(v['osa']); n = len(o)
        b = dict(i=id, v=v['vetev'], k=druh(q), w=round(v['sirka'] * 5), l=v.get('vlevo', v['sirka'] / 2), p=v.get('vpravo', v['sirka'] / 2), o=[round(float(x), 2) for x in o.ravel()])
        if any(v.get('pricnySklon', [])): b['s'] = [round(x, 1) + 0. for x in v['pricnySklon']]
        if id in TUN:
            # od kterého bodu osy je nad hlavou strop
            a, c, st = 0, n - 1, v.get('strop') or (6.8 if id in ('T002', 'T005') else 5.2)
            for p in TUN[id]['portaly']:
                if p['vetev'] != v['vetev']: continue
                D = np.hypot(o[:, 0] - p['celo'][0], o[:, 1] - p['celo'][1]); j = int(D.argmin())
                if j < n / 2: a = max(a, j)
                else: c = min(c, j)
            b['t'] = [a, c]; b['h'] = st
        B.append(b)
json.dump(B, open(d + 'cesty.json', 'w'), separators=(',', ':'), ensure_ascii=False)
# výřezy: vzdálenost od okraje ve čtvercích 32 m po půl metru, 128 = okraj, 32 na metr, víc = uvnitř
C, R, N = 32, .5, 66
V = shapely.union_all([shapely.Polygon(p).buffer(0) for t in TUN.values() for p in t['vyrezy']]); G = list(shapely.get_parts(V)); T = shapely.STRtree(G); H = shapely.boundary(V); HT = shapely.STRtree(shapely.get_parts(H)); HG = list(shapely.get_parts(H))
S = sorted({(i, j) for g in G for i in range(int((g.bounds[0] - 1) // C), int((g.bounds[2] + 1) // C) + 1) for j in range(int((g.bounds[1] - 1) // C), int((g.bounds[3] + 1) // C) + 1) if g.dwithin(shapely.box(i * C, j * C, i * C + C, j * C + C), .6)}, key=lambda q: (q[1], q[0]))
i0, j0 = min(i for i, _ in S), min(j for _, j in S); w, h = max(i for i, _ in S) - i0 + 1, max(j for _, j in S) - j0 + 1; I = np.zeros((h, w), '<u2'); A = []
for n, (i, j) in enumerate(S):
    I[j - j0, i - i0] = n + 1; X, Z = np.meshgrid(i * C + (np.arange(N) - .5) * R, j * C + (np.arange(N) - .5) * R); q = shapely.box(i * C - 6, j * C - 6, i * C + C + 6, j * C + C + 6)
    okr = shapely.union_all([shapely.intersection(HG[a], q) for a in HT.query(q)]); pl = shapely.union_all([shapely.intersection(G[a], q) for a in T.query(q)]); shapely.prepare(pl); shapely.prepare(okr)
    D = shapely.distance(okr, shapely.points(X, Z)) if not okr.is_empty else np.full(X.shape, 9.); A.append(np.clip(128 + 32 * D * np.where(shapely.contains_xy(pl, X, Z), 1, -1), 0, 255).round().astype('u1'))
open(d + 'vyrezy.bin', 'wb').write(gzip.compress(struct.pack('<5i', len(S), i0, j0, w, h) + I.tobytes() + b'\0' * (-I.nbytes % 4) + np.array(A).tobytes(), 9, mtime=0))
print('větví', len(B), 'čtverců', len(S), {f: os.path.getsize(d + f) for f in os.listdir(d)})
