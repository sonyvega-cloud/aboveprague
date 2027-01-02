"""Zem, která vyčnívá nad mostovku (mosty S od kolegy), se sníží pod ni: python3 podmostovku.py <praha-test/d> <S.pkl> <domy1m.bin>
Upraví d/vyrovnani.json. Pouští se po posledním kole vyrovnani.py a před druhým konstrukce.py. Zem v ose silnice před koncem mostu zůstává, naklopí se jen do strany."""
import sys, os; os.environ['PO'] = '1'; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from propady import *
import scipy.sparse as sp, scipy.sparse.linalg as sl
from scipy.spatial import cKDTree
S = pickle.load(open(sys.argv[2], 'rb')); KC = json.load(open(d + 'konstrukce-7/cesty.json')); NC = GX * GZ; uo = {}; ok = lambda x, z: (np.abs(x) < HX) & (np.abs(z) < HZ)
def vahy(x, z):
    """řádky: čísla 4 uzlů a váhy, jak terén kreslí mapa; centrum 0..NC-1, okolí podle (I, J) po 20 m"""
    c = ok(x, z); U = np.zeros((len(x), 4), int); W = np.zeros((len(x), 4)); a = (x[c] + HX) / 4; b = (z[c] + HZ) / 4; i = np.minimum(a.astype(int), GX - 2); j = np.minimum(b.astype(int), GZ - 2); u = a - i; v = b - j; q = j * GX + i
    U[c] = np.c_[q, q + 1, q + GX, q + GX + 1]; W[c] = np.c_[(1 - u) * (1 - v), u * (1 - v), (1 - u) * v, u * v]
    o = ~c; a = x[o] / 20; b = z[o] / 20; i = np.floor(a).astype(int); j = np.floor(b).astype(int); f = a - i; g = b - j; t = f + g < 1; n = lambda I, J: np.array([uo.setdefault(k, NC + len(uo)) for k in zip(I.tolist(), J.tolist())], int)
    if o.any(): U[o] = np.c_[n(i, j), n(i + 1, j), n(i, j + 1), n(i + 1, j + 1)]; W[o] = np.where(t[:, None], np.c_[1 - f - g, f, g, 0 * f], np.c_[0 * f, 1 - g, 1 - f, f + g - 1])
    return U, W
def vzorky(b):
    """body na mostovce po 2 m podél a v pěti řadách napříč: x, z, výška"""
    o = np.array(b['o']).reshape(-1, 3); s = np.r_[0, np.cumsum(np.hypot(*np.diff(o[:, :2], axis=0).T))]; t = np.append(np.arange(0, s[-1], 2.), s[-1]); n = len(o); f = lambda a: np.interp(t, s, a); r = np.gradient(o[:, :2], axis=0); r /= np.hypot(*r.T)[:, None] + 1e-9
    l, p = (f(np.array(b.get(k, [b['w']] * n)) / 10) for k in 'lp'); e = np.array(b.get('e', [0] * 2 * n)).reshape(-1, 2) / 100; L = []
    for a in (0, .25, .5, .75, 1): m = l * (1 - a) - p * a; L.append(np.c_[f(o[:, 0]) - f(r[:, 1]) * m, f(o[:, 1]) + f(r[:, 0]) * m, f(o[:, 2]) + np.where(m > 0, f(e[:, 0]) * m / np.maximum(l, .1), -f(e[:, 1]) * m / np.maximum(p, .1))])
    return np.concatenate(L)
Q = np.concatenate([vzorky(b) for b in KC if b['i'][0] == 'S']); g = teren(Q[:, 0], Q[:, 1]); m = ~np.isnan(g) & (g > Q[:, 2] - 3) & (g < Q[:, 2] + 4); Q, g = Q[m], g[m]; U, W = vahy(Q[:, 0], Q[:, 1]); c = Q[:, 2] - .08 - g                         # o kolik se zem smí zvednout (záporné = musí klesnout)
akt = np.unique(U[(c < -.05)][W[c < -.05] > 1e-9]); print('bodů', len(Q), 'zem nad mostovkou', int((c < -.13).sum()), 'víc než 0,5 m', int((c < -.58).sum()), 'uzlů', len(akt))
# zem v ose silnic poblízku a před konci mostů se hýbat nemá
P = []
for s in S:
    for h in s['h'] or []:
        if not h[2] and h[1] - h[0] > 2 and s['k']: P.append(shapely.get_coordinates(shapely.line_interpolate_point(s['g'], np.arange(h[0], h[1], 4.)))[:, :2])
P = np.concatenate(P); E = np.array([(*(a + (a - q) / (math.hypot(*(a - q)) or 1) * f),) for b in KC if b['i'][0] == 'S' for o in [np.array(b['o']).reshape(-1, 3)[:, :2]] for a, q in ((o[0], o[1]), (o[-1], o[-2])) for f in (1, 5)])
xy = lambda q: np.array([(k % GX * 4. - HX, k // GX * 4. - HZ) if k < NC else tuple(20. * v for v in inv[k]) for k in q])
inv = {v: k for k, v in uo.items()}; KA = cKDTree(xy(akt)); P = P[KA.query(P)[0] < np.where(ok(*P.T), 5, 24)]; E = E[KA.query(E)[0] < 30]; UP, WP = vahy(*P.T); UE, WE = vahy(*E.T); inv = {v: k for k, v in uo.items()}
# magistrála u Bulhara: silnice je v datech most, ale mostovka začíná až kus dál a o 2 m výš; zem se k ní na 40 m zvedne.
# Jen vyjmenovaná místa (x, z, okruh): jinde by u opěr vyrostly kopce.
ZVEDNOUT = [(1385, -315, 60)]; RA = []
for s in S:
    if not any(s['g'].distance(shapely.Point(x, z)) < 20 for x, z, _ in ZVEDNOUT): continue
    if s['k'] == 0 or s['g'].length < 8 or not any(h[2] for h in s['h'] or []): continue
    t = np.arange(0, s['g'].length, 1.); p = shapely.get_coordinates(shapely.line_interpolate_point(s['g'], t))[:, :2]
    if (np.abs(p[:, 0]) > HX - 15).any() or (np.abs(p[:, 1]) > HZ - 15).any(): continue
    b_ = np.zeros(len(t), bool); r = np.gradient(p, axis=0); r /= np.hypot(*r.T)[:, None] + 1e-9
    for h in s['h']: b_ |= (t >= h[0]) & (t <= h[1]) & bool(h[2])
    for e in np.linspace(-s['w'] / 2 - 1, s['w'] / 2 + 1, 5):
        q = p + np.c_[-r[:, 1], r[:, 0]] * e; de = deska(*q.T); g_ = teren(*q.T); m = ~np.isnan(de)
        for i in np.flatnonzero(m[1:] != m[:-1]):
            j, kr = (i + 1, -1) if m[i + 1] else (i, 1)                       # j = první bod na mostovce, kr = směr ven
            if not 0 <= j + 7 * kr < len(t) or not b_[j + kr] or m[j + kr:j + 7 * kr:kr].any() or not .4 < de[j] - g_[j + 5 * kr] < 2.6: continue
            R_ = de[j] - .06 - g_[j + 5 * kr]; RA += [(*q[j - 2 * kr], de[j] - .12)] if 0 <= j - 2 * kr < len(t) else []
            RA += [(*q[j + f * kr], max(g_[j + f * kr], g_[j + 5 * kr] if f < 5 else -99) + R_ * (1 - f / 40)) for f in range(0, 40) if 0 <= j + f * kr < len(t) and not (f and m[j + f * kr])]
RA = np.array(RA).reshape(-1, 3); RA = RA[np.any([np.hypot(RA[:, 0] - x, RA[:, 1] - z) < r for x, z, r in ZVEDNOUT], 0)]; UR, WR = vahy(RA[:, 0], RA[:, 1]); CR = RA[:, 2] - teren(RA[:, 0], RA[:, 1]); print('nájezd k mostovce v centru, bodů', len(RA)); inv = {v: k for k, v in uo.items()}
N_ = np.unique(np.r_[akt, U[np.isin(U, akt).any(1)].ravel(), UE.ravel(), UR.ravel()]); poz = np.full(NC + len(uo), -1); poz[N_] = np.arange(len(N_)); X = xy(N_); cen = N_ < NC
# domy, koleje a výřezy tunelů drží zem na místě
O_ = json.load(open(d + 'okoli3/okoli.json')); X0, Z0, Wm = O_['I0'] * 1000, O_['J0'] * 1000, (O_['I1'] - O_['I0']) * 1000; dm = np.fromfile(sys.argv[3], 'u1').reshape(-1, Wm // 8); v = np.full(len(N_), float(os.environ.get('VU', .8)))
ste = np.unpackbits(np.frombuffer(un('steny.bin'), 'u1')).reshape(RZ, -1)[:, :RX]
for i, (x, z) in enumerate(X):
    if cen[i]: v[i] *= 1 + 3 * (ste[max(0, int(z + HZ) - 3):int(z + HZ) + 4, max(0, int(x + HX) - 3):int(x + HX) + 4] > 0).any(); continue
    a, b = int(z - Z0), int(x - X0); q = dm[max(0, a - 18):a + 18, max(0, b - 18) // 8:(b + 18) // 8]; v[i] *= 1 + 12 * (np.unpackbits(q).mean() if q.size else 0)
K_ = [shapely.get_coordinates(shapely.segmentize(shapely.LineString(p), 8)) for k in json.loads(un('koleje-okoli.bin'))['k'] if k[0] <= 9 and len(p := np.cumsum(np.array(k[1:]).reshape(-1, 3), 0)[:, :2] / 10) > 1]; v[~cen & (cKDTree(np.concatenate(K_)).query(X)[0] < 22)] *= 8
TN = shapely.union_all([shapely.LineString(np.array(b['o']).reshape(-1, 3)[:, :2]).buffer(22) for b in KC if b.get('t')] + [shapely.Point(-60, 2115).buffer(90)]); v[shapely.contains_xy(TN, *X.T)] = 60
def mat(U, W): r = np.repeat(np.arange(len(U)), 4); p = poz[U.ravel()]; m = p >= 0; return sp.csr_matrix((W.ravel()[m], (r[m], p[m])), (len(U), len(N_)))
A, B, C_, E_ = mat(U, W), mat(UP, WP), mat(UE, WE), mat(UR, WR); D_ = np.zeros(len(N_)); PRAV = np.zeros(len(c), bool)
for kolo in range(25):
    nove = (A @ D_ - c > .02) & (abs(A).sum(1).A1 > 0 if hasattr(abs(A).sum(1), 'A1') else True)
    if kolo and not (nove & ~PRAV).any(): break
    PRAV |= nove; F = A[PRAV]; D_ = sl.spsolve((25 * F.T @ F + float(os.environ.get('VP', 3)) * B.T @ B + 6 * C_.T @ C_ + 12 * E_.T @ E_ + sp.diags(v ** 2)).tocsc(), 25 * F.T @ c[PRAV] + 12 * E_.T @ CR)
r = A @ D_ - c; print('kol', kolo, 'po: nad mostovkou', int((r > .13).sum()), 'víc než 0,5 m', int((r > .58).sum()), 'posuny', D_.min().round(2), D_.max().round(2), 'silnice o víc než 0,5 m', int((np.abs(B @ D_) > .5).sum()), 'z', len(P), 'konce o víc než 0,3 m', int((np.abs(C_ @ D_) > .3).sum()), 'z', len(E))
for i in np.argsort(-np.abs(D_))[:8]: print('  ', X[i].round(), D_[i].round(2), 'centrum' if cen[i] else '', v[i].round(2))
VC = dict(zip(VY['c'][::2], VY['c'][1::2])); VO = {k: dict(zip(q[::2], q[1::2])) for k, q in VY['o'].items()}
for n, x in zip(N_.tolist(), D_):
    x = int(round(x * 100))
    if abs(x) < 3: continue
    if n < NC: VC[n] = VC.get(n, 0) + x; continue
    I, J = inv[n]
    for a in {I // 50, (I - 1) // 50}:
        for b in {J // 50, (J - 1) // 50}:
            u, w = I - a * 50, J - b * 50; k = f'{a}_{b}'
            if 0 <= u <= 50 and 0 <= w <= 50 and dl(k) is not None: q = VO.setdefault(k, {}); q[w * 51 + u] = q.get(w * 51 + u, 0) + x
json.dump({'c': [x for q in VC.items() for x in q], 'o': {k: [x for p in q.items() for x in p] for k, q in VO.items()}}, open(d + 'vyrovnani.json', 'w'), separators=(',', ':')); print('soubor', os.path.getsize(d + 'vyrovnani.json'))
