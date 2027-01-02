"""Ulice, které se připojují na bok nájezdu mostu nad terénem: vystoupají na násypu k mostovce.
python3 rampy.py <praha-test/d> <S.pkl> <napojeni.json od kolegy> -> rampy.json vedle skriptu, čte ho konstrukce.py
Pouští se ručně po nové předávce, S.pkl je ze silnice.py s BEZ_MO=1. Nedělá se, kde by násyp zasypal jinou silnici, koleje nebo dům."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from propady import *
import shapely.ops
S = pickle.load(open(sys.argv[2], 'rb')); NAP = json.load(open(sys.argv[3])); ZDE = os.path.dirname(os.path.abspath(__file__)) + '/'; C = collections.Counter(); LS = shapely.LineString
KC = [b for b in json.load(open(d + 'konstrukce-6/cesty.json')) if b['i'][0] in 'STZ']
def deskaK(b, r=0):
    o = np.array(b['o']).reshape(-1, 3)[:, :2]; t = np.gradient(o, axis=0); t /= np.hypot(*t.T)[:, None] + 1e-9; N = np.c_[-t[:, 1], t[:, 0]]; l = np.array(b.get('l', [b['w']] * len(o)))[:, None] / 10; p = np.array(b.get('p', [b['w']] * len(o)))[:, None] / 10
    return shapely.union_all([shapely.make_valid(shapely.Polygon([*(o - N * l)[i:i + 2], *(o + N * p)[i:i + 2][::-1]])) for i in range(len(o) - 1)])
DES = shapely.union_all([deskaK(b) for b in KC]); shapely.prepare(DES); G = [s['g'] for s in S]; TR = shapely.STRtree(G); U = collections.defaultdict(list)
for n, g in enumerate(G):
    c = shapely.get_coordinates(g)[:, :2]
    for e in (0, 1): a = c[-e]; b = c[1 - 3 * e]; U[round(a[0] * 2), round(a[1] * 2)].append((n, e, (a - b) / (math.hypot(*(a - b)) or 1)))
ZEL = [LS(np.array(k[1:]).reshape(-1, 2)) for k in json.loads(un('koleje.bin')) if len(k) > 4]; kk = json.loads(un('koleje-okoli.bin'))['k']
for k in kk:
    P = np.cumsum(np.array(k[1:]).reshape(-1, 3), 0) / 10
    if len(P) > 1: ZEL.append(LS(P[:, :2]))
ZT = shapely.STRtree(ZEL)
O_ = json.load(open(d + 'okoli3/okoli.json')); X0, Z0, Wm = O_['I0'] * 1000, O_['J0'] * 1000, (O_['I1'] - O_['I0']) * 1000; dm = np.fromfile('/tmp/domy1m.bin', 'u1').reshape(-1, Wm // 8); ste = np.unpackbits(np.frombuffer(un('steny.bin'), 'u1')).reshape(RZ, -1)[:, :RX]
def dum(x, z): return bool(ste[int(z + HZ), int(x + HX)]) if abs(x) < HX - 1 and abs(z) < HZ - 1 else bool(dm[math.floor(z) - Z0, (math.floor(x) - X0) // 8] >> (7 - (math.floor(x) - X0) % 8) & 1)
V = []; MIMO = []
for q in NAP:
    a = np.array(q['okraj'], float); u = np.array(q['smer'], float) - (q['x'], q['z']); u /= math.hypot(*u) or 1; best = None; kde = (q['most'], [round(c) for c in a], q['druh'])
    for n in TR.query(shapely.Point(a), 'dwithin', 2.5):
        g = G[n]; t = g.project(shapely.Point(a)); p, r = (np.array(g.interpolate(min(g.length, max(0, t + e))).coords[0]) for e in (-2, 2)); v = (r - p) / (math.hypot(*(r - p)) or 1); c = v @ u
        if abs(c) > .8 and (best is None or abs(c) > best[0]): best = (abs(c), n, t, c > 0)
    if not best: C['silnice nenalezena'] += 1; continue
    _, n, t, kup = best; c = shapely.get_coordinates(G[n])[:, :2]; L = G[n].length
    def kus(n, t, kup):
        g = G[n]; T = np.arange(t, g.length, 2.) if kup else np.arange(t, 0, -2.); T = T if len(T) else np.array([t]); return [*shapely.get_coordinates(shapely.line_interpolate_point(g, T))[:, :2], np.array(g.coords[-1 if kup else 0])[:2]]
    P = kus(n, t, kup); ids = {n}; m, e = n, int(kup)
    while 1 < len(P) < 45:                                                   # pokračuje navazující úsek
        v = P[-1] - P[-2]; v /= math.hypot(*v) or 1; nx = max(((-(v @ w), i, f) for i, f, w in U[round(P[-1][0] * 2), round(P[-1][1] * 2)] if i not in ids), default=None)
        if not nx or nx[0] < .7: break
        _, i, f = nx; ids.add(i); P += kus(i, G[i].length if f else 0., not f)[1:]
    P = np.array(P); P = P[np.r_[True, np.hypot(*np.diff(P, axis=0).T) > .3]]
    if len(P) < 4: C['moc krátká'] += 1; continue
    off = S[n].get('off') or 0; dP = np.gradient(P, axis=0); dP /= np.hypot(*dP.T)[:, None] + 1e-9; N = np.c_[-dP[:, 1], dP[:, 0]]; P = P + N * off * (1 if kup else -1); na = shapely.contains_xy(DES, P[:, 0], P[:, 1])
    if na[2:min(len(P), 12)].mean() > .5: C['vede po mostovce'] += 1; continue
    i0 = np.flatnonzero(~na); P, N = P[max(0, i0[0] - 1):], N[max(0, i0[0] - 1):]; r = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; z = teren(P[:, 0], P[:, 1]); dh = q['y'] - z[min(2, len(z) - 1)]
    if abs(dh) < .35: C['už navazuje'] += 1; continue
    if not .35 <= dh < 4.6: C['moc vysoko nebo pod zemí'] += 1; MIMO.append((round(float(dh), 1), *kde)); continue
    duv = None
    for sk in (.065, .085, .11):
        D = max(10., dh * 1.35 / sk); k = int(np.searchsorted(r, D)) + 1
        if k > len(r): duv = duv or 'ulice je krátká'; continue
        f = np.clip(r[:k] / D, 0, 1); f = f * f * (3 - 2 * f); y = np.maximum(q['y'] * (1 - f) + z[:k] * f, z[:k] + .03); w = S[n]['w'] / 2; vyc = y - z[:k] > .6; pol = LS(P[:k]).buffer(w + 1, cap_style='flat')
        if not vyc[1:].any(): vyc[:2] = True
        jad = LS(P[:max(2, np.flatnonzero(vyc)[-1] + 1)]).buffer(w + .5, cap_style='flat'); d1 = None
        for j in TR.query(jad, 'intersects'):
            if j in ids or S[j]['k'] == 0 and S[j]['w'] < 4: continue
            for e, t_, br in S[j]['h'] or []:
                if not br and t_ - e > 1 and shapely.ops.substring(G[j], e, t_).intersection(jad.difference(DES.buffer(3) if False else shapely.Point(P[0]).buffer(w + 5))).length > 2.5: d1 = 'zasypal by silnici'
        if any(ZEL[j].intersects(jad) for j in ZT.query(jad)): d1 = 'koleje'
        if any(dum(*(P[i] + N[i] * e)) for i in np.flatnonzero(vyc) for e in (-w - .5, 0, w + .5)): d1 = 'dům'
        if d1: duv = duv or d1; continue
        duv = None; break
    if duv: C[duv] += 1; MIMO.append((duv, round(float(dh), 1), *kde)); continue
    if any(math.hypot(*(np.array(v['o'][:2]) - P[0])) < 2 and abs(np.dot(v['_u'], u)) > .8 and np.dot(v['_u'], u) > 0 for v in V): C['dvakrát'] += 1; continue
    i = np.unique(np.r_[0, 1, np.arange(2, k, 2), k - 1]); V.append(dict(most=q['most'], k=int(S[n]['k']), w=round(max(1.2, w) * 10), o=[round(float(c), 2) for c in np.c_[P[i], y[i]].ravel()], _u=u)); C['rampa'] += 1
for v in V: v.pop('_u')
json.dump(V, open(ZDE + 'rampy.json', 'w'), separators=(',', ':')); print(dict(C), len(V)); print(*MIMO, sep='\n')
