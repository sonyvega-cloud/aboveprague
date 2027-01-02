"""Silnice na mostech a v tunelech: python3 konstrukce.py <mostovky.json od kolegy> <konstrukce.json se seznamem> <d/>
Z hotových mostovek složí d/konstrukce-4/cesty.json (osy, šířky, druh čar) a vyrezy.bin (kde se nekreslí terén).
Po změně dat složku přejmenovat (roční mezipaměť) tady, ve vercel.json a v konstrukce-cesty.js."""
import sys, re, json, math, gzip, os, struct
import numpy as np, shapely
M = json.load(open(sys.argv[1])); K = json.load(open(sys.argv[2])); d = sys.argv[3].rstrip('/') + '/konstrukce-4/'; os.makedirs(d, exist_ok=True)
POSUN = {k: float(v) for k, v in re.findall(r'(T\d+): (-?[\d.]+)', re.search(r'POSUN = \{([^}]*)\}', open(sys.argv[3].rstrip('/') + '/../konstrukce/seznam.js').read())[1])}
for id, y in POSUN.items():
    for v in M[id]:
        for q in v['osa']: q[2] = round(q[2] + y, 2)
        if 'okraje' in v: v['okraje'] = [[a + y, c + y] for a, c in v['okraje']]
K = K if isinstance(K, list) else K.get('konstrukce', K); K = {a['id']: a for a in (K if isinstance(K, list) else K.values())}
TUN = M.get('tunely', {})
# nadjezdy, které v mapě nestojí, a Slavičí most, který má model v okolni/ a vozovku z mosty-okoli.py
VYN = {'S064', *re.search(r"VYN = new Set\('([^']*)'", open(sys.argv[3].rstrip('/') + '/../konstrukce/seznam.js').read())[1].split()}
def druh(v):
    t, n, jed, aux = v['trida'], v['pruhu'] or 1, v['jednosmerna'], v['pripojovaciPruh']
    if t not in ('motorway', 'trunk', 'primary'): return {'secondary': 3 if n > 1 and not jed else 2, 'tertiary': 2}.get(t, 1)
    z = 4 if t == 'primary' else 17
    if jed: return z + (0 if n < 2 else min(n + 7, 12) if aux and n > 2 else min(n + 4, 9))
    return z + (0 if n < 2 else min(n - 1, 5))
B = []
for id, L in M.items():
    if id == 'tunely' or id in VYN or id[0] == 'T' and not TUN[id]['vyrezy']: continue      # podjezdy bez výřezu leží v rovině terénu nebo jsou jen vrata v domě
    for v in L:
        q = next((a for a in K[id]['vetve'] if a['vetev'] == v['vetev']), None) or dict(K[id]['vetve'][0], naTerenOdKonce=[False, False]); o = np.array(v['osa']); n = len(o)
        b = dict(i=id, v=v['vetev'], k=druh(q), w=round(v['sirka'] * 5), o=[round(float(x), 2) for x in o.ravel()])
        # l, p = šířka mostovky vlevo a vpravo od osy v dm, e = o kolik cm jsou její okraje výš než osa
        if 'vlevo' in v: b['l'] = [round(x * 10) for x in v['vlevo']]; b['p'] = [round(x * 10) for x in v['vpravo']]
        if 'okraje' in v:
            e = [round((h - y) * 100) for (a, c), (_, _, y) in zip(v['okraje'], v['osa']) for h in (a, c)]
            if any(e): b['e'] = e
        b['u'] = [int(x) for x in q['naTerenOdKonce']]                     # začátek a konec leží na terénu
        if id in TUN:
            b['u'] = [0, 0]
            # od kterého bodu osy je nad hlavou strop
            a, c, st = 0, n - 1, v.get('strop') or (6.8 if id in ('T002', 'T005') else 5.2)
            for p in TUN[id]['portaly']:
                if p['vetev'] != v['vetev']: continue
                D = np.hypot(o[:, 0] - p['celo'][0], o[:, 1] - p['celo'][1]); j = int(D.argmin())
                if j < n / 2: a = max(a, j); b['u'][0] = 1
                else: c = min(c, j); b['u'][1] = 1
            b['t'] = [a, c]; b['h'] = st
        B.append(b)
# zářezy: v terénu (síť 20 m) chybí průkop, kterým silnice podchází most; osa se sníží, země kolem se vyřízne a doplní se dno a zdi
# osa = [x, z] vedoucí vozovky, pruh = kolik metrů vlevo a vpravo od ní se vyřízne, dno = [(metry po ose, výška)], silnice = [druh, šířka, body]
ZAREZY = [dict(id='Z026', osa=[(5301.7, 5410.5), (5383.8, 5331.2), (5401.5, 5313.6)], pruh=(20.5, 5), dno=[(54, 106.1), (96, 106.1)], silnice=[
    (10, 7, [(5301.7, 5410.5), (5383.8, 5331.2), (5385.5, 5329.6)]), (4, 5.2, [(5385.5, 5329.6), (5387, 5326.7), (5387.8, 5323.9), (5388.3, 5320.9), (5388.4, 5317.9), (5388.2, 5314.2)]),
    (4, 3.4, [(5338.9, 5359.5), (5286.4, 5412)]), (10, 7, [(5396.5, 5306.1), (5388.2, 5314.2), (5338.9, 5359.5)])])]
DL = {}
def zem(x, z):
    i, j = math.floor(x / 1000), math.floor(z / 1000); k = f'{i}_{j}'
    if k not in DL:
        f = next(f for f in (sys.argv[3].rstrip('/') + '/' + o + k + '.d' for o in ('okoli-k3/', 'okoli3/', 'okoli/')) if os.path.exists(f)); DL[k] = np.cumsum(np.frombuffer(gzip.decompress(open(f, 'rb').read()), '<i2', 2601, 4).reshape(51, 51), 1) / 10
    t = DL[k]; a, b = min(x / 20 - i * 50, 49.999), min(z / 20 - j * 50, 49.999); i, j = int(a), int(b); f, g = a - i, b - j
    return float(t[j, i] + f * (t[j, i + 1] - t[j, i]) + g * (t[j + 1, i] - t[j, i]) if f + g < 1 else t[j + 1, i + 1] + (1 - f) * (t[j + 1, i] - t[j + 1, i + 1]) + (1 - g) * (t[j, i + 1] - t[j + 1, i + 1]))
ZV = []
for q in ZAREZY:
    o = shapely.LineString(q['osa']); G_ = o.length; L = []; N = math.ceil(G_ / 4)
    def rez(t):
        a, b = o.interpolate(max(t - 2, 0)), o.interpolate(min(t + 2, G_)); l = math.hypot(b.x - a.x, b.y - a.y); return o.interpolate(t), (b.y - a.y) / l, -(b.x - a.x) / l   # vlevo od směru
    def dno(t, k):                                                       # k: bod na začátku a na konci zářezu, kde dno navazuje na zem
        X = [0, *(a for a, _ in q['dno']), G_]; return float(np.interp(t, X, [k[0], *(b for _, b in q['dno']), k[1]]))
    def okraj(m):                                                        # výšky země na obou koncích ve vzdálenosti m vlevo od osy
        return [zem(p.x + nx * m, p.y + nz * m) for p, nx, nz in (rez(0), rez(G_))]
    kr = {m: okraj(m) for m in (q['pruh'][0], -q['pruh'][1])}
    for i in range(N + 1):
        t = G_ * i / N; p, nx, nz = rez(t); r = []
        for m in (q['pruh'][0], -q['pruh'][1]): x, z = p.x + nx * m, p.y + nz * m; r += [round(x, 2), round(z, 2), round(dno(t, kr[m]), 2), round(zem(x, z), 2)]
        L.append(r)
    ZV.append(shapely.Polygon([r[:2] for r in L] + [r[4:6] for r in L[::-1]]))
    for v, (k, w, b) in enumerate(q['silnice'], 1):
        g = shapely.LineString(b); O_ = []
        for t in np.linspace(0, g.length, max(2, math.ceil(g.length / 5) + 1)):
            p = g.interpolate(t); s_ = o.project(p); c, nx, nz = rez(s_); m = (p.x - c.x) * nx + (p.y - c.y) * nz; f = (q['pruh'][0] - m) / sum(q['pruh']); h = dno(s_, kr[q['pruh'][0]]) * (1 - f) + dno(s_, kr[-q['pruh'][1]]) * f
            if s_ < .01 or s_ > G_ - .01: h = zem(p.x, p.y)               # kousek za zářezem už leží na zemi
            O_ += [round(p.x, 2), round(p.y, 2), round(h, 2)]
        b_ = dict(i=q['id'], v=v, k=k, w=round(w * 5), l=[90] * (len(O_) // 3), p=[90] * (len(O_) // 3), o=O_, z=1, u=[0, 0])
        if v == 1: b_['r'] = L
        B.append(b_)
# zářezy pod nízkými mosty (zarezy.py); země kolem nich podle vyrovnaného terénu
ZM = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'zarezy.json')
if os.path.exists(ZM):
    os.environ['PO'] = '1'; sys.argv[1] = sys.argv[3]; sys.path.insert(0, os.path.dirname(ZM)); from propady import teren
    for n, q in enumerate(json.load(open(ZM)), 101):
        r = np.array(q['r']); za, zb = teren(r[:, 0], r[:, 1]), teren(r[:, 2], r[:, 3]); y, f = r[:, 4], r[:, 5]; ya, yb = (np.minimum(y * f + g * (1 - f), g) for g in (za, zb)); ZV.append(shapely.Polygon([*r[:, :2], *r[::-1, 2:4]]))
        PR_ = np.linspace(0, 1, 6); DN = np.array([ya, *((lambda g, m: np.minimum((y * f + g * (1 - f)), g))(teren(*(r[:, :2] * (1 - t) + r[:, 2:4] * t).T), t) for t in PR_[1:-1]), yb]).T     # dno napříč po pětinách, na koncích leží přesně na zemi
        L = [[round(float(c), 2) for c in (*r[i, :2], ya[i], za[i], *r[i, 2:4], yb[i], zb[i], *DN[i, 1:-1])] for i in range(len(r))]
        for v, c in enumerate(q['silnice'], 1):
            i, t = c['i'], np.array(c['s']); O_ = np.c_[np.array(c['o']).reshape(-1, 2), [max(np.interp(t_ + e, PR_, DN[i_]) for e in (-.1, 0, .1)) for i_, t_ in zip(i, t)]]
            b = dict(i=f'Z{n}', v=v, k=c['k'], w=c['w'], l=c['l'], p=c['p'], o=[round(float(x), 2) for x in O_.ravel()], z=1, u=[0, 0])
            if v == 1: b['r'] = L; b.update({'pi': q['pilire']} if q['pilire'] else {})
            B.append(b)
# spojky: konec jedné konstrukce a začátek další, mezi kterými chybí pár metrů vozovky (třeba Lochkovský most a tunel)
KO = []
for n, b in enumerate(B):
    o = np.array(b['o']).reshape(-1, 3)
    if len(o) > 2 and b['i'][0] in 'ST': KO += [(n, 0, o[0], (o[0] - o[2])[:2]), (n, 1, o[-1], (o[-1] - o[-3])[:2])]
SP = []
for q, (n, e, a, u) in enumerate(KO):
    for m, f, c, v in KO[q + 1:]:
        w = (c - a)[:2]; l = math.hypot(*w)
        if B[n]['i'] == B[m]['i'] or not 2 < l < 25 or abs(c[2] - a[2]) > l * .2 or u @ w < .75 * l * math.hypot(*u) or -(v @ w) < .75 * l * math.hypot(*v): continue
        b = B[n]; P_ = [a + (c - a) * t for t in np.linspace(0, 1, max(4, math.ceil(l / 2) + 1))]
        if max(abs(a[0]), abs(c[0])) > 2786 or max(abs(a[1]), abs(c[1])) > 2503:                 # vozovka nesmí zajet pod zem, ani krajem
            h = b['w'] / 10 + .5; nx, nz = -w[1] / l * h, w[0] / l * h; P_ = [np.array([x, z, max(y, *(zem(x + nx * q, z + nz * q) + .12 for q in (-1, -.5, 0, .5, 1)))]) for x, z, y in P_]
        if sum(x in (b['i'] + '/' + str(b['v']) + '/' + str(e), B[m]['i'] + '/' + str(B[m]['v']) + '/' + str(f)) for s_ in SP for x in s_['s']): continue
        SP.append(dict(i='P', v=len(SP) + 1, k=max(b['k'], B[m]['k']), w=min(b['w'], B[m]['w']), o=[round(float(x), 2) for p in P_ for x in p], z=1, n=[1] * len(P_), u=[0, 0], s=[b['i'] + '/' + str(b['v']) + '/' + str(e), B[m]['i'] + '/' + str(B[m]['v']) + '/' + str(f)]))
for b in SP: print('spojka', *b.pop('s'), b['o'][:3], b['o'][-3:]); B.append(b)
# ulice stoupající na násypu k boku nájezdu (rampy.py)
RM = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rampy.json')
if os.path.exists(RM):
    for n, q in enumerate(json.load(open(RM)), 1): B.append(dict(i='N', v=n, k=q['k'], w=q['w'], o=q['o'], z=1, n=[1] * (len(q['o']) // 3), u=[0, 0]))
json.dump(B, open(d + 'cesty.json', 'w'), separators=(',', ':'), ensure_ascii=False)
# výřezy: vzdálenost od okraje ve čtvercích 32 m po půl metru, 128 = okraj, 32 na metr, víc = uvnitř
C, R, N = 32, .5, 66
V = shapely.union_all([shapely.Polygon(p).buffer(-.6 if id in POSUN else 0) for id, t in TUN.items() for p in t['vyrezy']] + ZV); G = list(shapely.get_parts(V)); T = shapely.STRtree(G); H = shapely.boundary(V); HT = shapely.STRtree(shapely.get_parts(H)); HG = list(shapely.get_parts(H))
S = sorted({(i, j) for g in G for i in range(int((g.bounds[0] - 1) // C), int((g.bounds[2] + 1) // C) + 1) for j in range(int((g.bounds[1] - 1) // C), int((g.bounds[3] + 1) // C) + 1) if g.dwithin(shapely.box(i * C, j * C, i * C + C, j * C + C), .6)}, key=lambda q: (q[1], q[0]))
i0, j0 = min(i for i, _ in S), min(j for _, j in S); w, h = max(i for i, _ in S) - i0 + 1, max(j for _, j in S) - j0 + 1; I = np.zeros((h, w), '<u2'); A = []
for n, (i, j) in enumerate(S):
    I[j - j0, i - i0] = n + 1; X, Z = np.meshgrid(i * C + (np.arange(N) - .5) * R, j * C + (np.arange(N) - .5) * R); q = shapely.box(i * C - 6, j * C - 6, i * C + C + 6, j * C + C + 6)
    okr = shapely.union_all([shapely.intersection(HG[a], q) for a in HT.query(q)]); pl = shapely.union_all([shapely.intersection(G[a], q) for a in T.query(q)]); shapely.prepare(pl); shapely.prepare(okr)
    D = shapely.distance(okr, shapely.points(X, Z)) if not okr.is_empty else np.full(X.shape, 9.); A.append(np.clip(128 + 32 * D * np.where(shapely.contains_xy(pl, X, Z), 1, -1), 0, 255).round().astype('u1'))
open(d + 'vyrezy.bin', 'wb').write(gzip.compress(struct.pack('<5i', len(S), i0, j0, w, h) + I.tobytes() + b'\0' * (-I.nbytes % 4) + np.array(A).tobytes(), 9, mtime=0))
print('větví', len(B), 'čtverců', len(S), {f: os.path.getsize(d + f) for f in os.listdir(d)})
