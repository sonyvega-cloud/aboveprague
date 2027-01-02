# Kontrola propadů vozovky: výška podél každé silnice tak, jak ji mapa kreslí (terén + mostovky). python3 propady.py <praha-test/d> <S.pkl> [výstup.json]
import sys, json, gzip, math, pickle, os, collections, numpy as np, shapely
d = sys.argv[1].rstrip('/') + '/'; un = lambda f: gzip.decompress(open(d + f, 'rb').read()); M = json.load(open(d + 'meta.json')); SX, SZ, GX, GZ, RX, RZ = (M[k] for k in ('SX', 'SZ', 'GX', 'GZ', 'RX', 'RZ')); HX, HZ = SX / 2, SZ / 2
def centrum(naj=True):
    a = np.frombuffer(un('teren.bin'), 'u1'); n = GX * GZ; z = a[:n].astype('i4') | a[n:2 * n].astype('i4') << 8; v = (z >> 1) ^ -(z & 1); H = np.cumsum(np.cumsum(v.reshape(GZ, GX), 0), 1) / 100.
    if naj: q = json.load(open(d + 'najezdy.json')); i = np.array(q[::2]); H.reshape(-1)[i] = np.maximum(H.reshape(-1)[i], np.array(q[1::2]) / 100)
    if naj and VY: q = np.array(VY['c'], int).reshape(-1, 2); H.reshape(-1)[q[:, 0]] += q[:, 1] / 100
    return H
# PO=1: i s vyrovnáním z vyrovnani.py
VY = json.load(open(d + 'vyrovnani.json')) if os.environ.get('PO') else None
H = centrum(); b = un('mosty.bin'); nm = int(np.frombuffer(b, '<u4', 1)[0]); D = np.full(RX * RZ, np.nan, 'f4'); D[np.frombuffer(b, '<u4', nm, 4)] = np.frombuffer(b, '<i2', nm, 4 + 4 * nm) / 100; D = D.reshape(RZ, RX)
def zc(x, z):
    a = np.clip((x + HX) / 4, 0, GX - 1.001); b = np.clip((z + HZ) / 4, 0, GZ - 1.001); i = a.astype(int); j = b.astype(int); u = a - i; v = b - j
    return (H[j, i] * (1 - u) + H[j, i + 1] * u) * (1 - v) + (H[j + 1, i] * (1 - u) + H[j + 1, i + 1] * u) * v
T = {}
def dl(k):
    if k not in T:
        T[k] = None
        for o in ('okoli-k3/', 'okoli3/'):
            f = d + o + k + '.d'
            if os.path.exists(f): T[k] = np.cumsum(np.frombuffer(gzip.decompress(open(f, 'rb').read()), '<i2', 2601, 4).reshape(51, 51), 1) / 10; break
        if T[k] is not None and VY and k in VY['o']: q = np.array(VY['o'][k], int).reshape(-1, 2); T[k].reshape(-1)[q[:, 0]] += q[:, 1] / 100
    return T[k]
def zo(x, z):
    r = np.full(len(x), np.nan); I = np.floor(x / 1000).astype(int); J = np.floor(z / 1000).astype(int)
    for k in set(zip(I.tolist(), J.tolist())):
        t = dl(f'{k[0]}_{k[1]}'); m = (I == k[0]) & (J == k[1])
        if t is None: continue
        a = np.minimum((x[m] - k[0] * 1000) / 20, 49.999); c = np.minimum((z[m] - k[1] * 1000) / 20, 49.999); i = a.astype(int); j = c.astype(int); f = a - i; g = c - j
        r[m] = np.where(f + g < 1, t[j, i] + f * (t[j, i + 1] - t[j, i]) + g * (t[j + 1, i] - t[j, i]), t[j + 1, i + 1] + (1 - f) * (t[j + 1, i] - t[j + 1, i + 1]) + (1 - g) * (t[j, i + 1] - t[j + 1, i + 1]))
    return r
def teren(x, z): c = (np.abs(x) < HX) & (np.abs(z) < HZ); r = np.empty(len(x)); r[c] = zc(x[c], z[c]); r[~c] = zo(x[~c], z[~c]); return r
def deska(x, z):
    c = (np.abs(x) < HX) & (np.abs(z) < HZ); r = np.full(len(x), np.nan); r[c] = D[(z[c] + HZ).astype(int), (x[c] + HX).astype(int)]; return r
def vada(t, y, k, cen, zem):
    """kde je vozovka propadlá nebo vyboulená: odchylka od spojnice bodů před a za (12 m v centru, 30 m jinde) a k tomu prudký sklon; rovnoměrně strmá ulice vada není"""
    m = np.zeros(len(t), bool); kr = t[1] - t[0]; n = len(t)
    for R, maska in ((12, cen), (30, ~cen)):
        h = max(1, round(R / kr))
        if n <= 2 * h or not maska.any(): continue
        i = np.arange(h, n - h); r = np.zeros(n); r[i] = np.abs(y[i] - (y[i - h] + y[i + h]) / 2); z = np.zeros(n, bool); z[i] = np.array([zem[a - h:a + h + 1].all() for a in i]) if not zem.all() else True
        m |= z & maska & (r > ((.5 if k > 3 else .75 if k else 1.2) if R == 12 else (1.3 if k > 3 else 2.2 if k else 99)))
    q = np.abs(np.diff(y)) / kr; sk = np.where(cen[1:], .3 if k > 3 else .45 if k else .7, .22 if k > 3 else .4 if k else 9); w = np.flatnonzero((q > sk) & zem[1:] & zem[:-1]); m[w] = m[w + 1] = True
    return m
def mostovky(f):
    """vršky mostovek mimo centrum z mostovky-okoli.mjs: fce(x, z, kolem jaké výšky) -> výška nebo None"""
    K = collections.defaultdict(list)
    for x, z, y in np.fromfile(f, '<i4').reshape(-1, 3).tolist(): K[x, z].append(y / 100)
    def dk(x, z, ref=None, r=1):
        L = [y for i in range(-r, r + 1) for j in range(-r, r + 1) for y in K.get((math.floor(x) + i, math.floor(z) + j), [])]
        return None if not L else max(L) if ref is None else min(L, key=lambda y: abs(y - ref))
    return dk
def osy(S, pres=32., jenkr=False):
    """(pořadí, silnice, t, x, z, most, vlastní) po 2 m; osa je na obou koncích prodloužená o navazující silnici, ať je vidět i zlom na spoji; jenkr = i co se nekreslí (tunely, vozovky na konstrukcích), se bere jako most, tedy ne zem"""
    U = collections.defaultdict(list); G_ = [s['g'] for s in S]; E_ = []
    for n, s in enumerate(S):
        c = shapely.get_coordinates(s['g'])[:, :2]; E_.append((c, G_[n].length))
        for e in (0, 1): a = c[-e]; b = c[1 - 3 * e]; l = math.hypot(*(a - b)) or 1; U[round(a[0] * 2), round(a[1] * 2)].append((n, e, (a - b) / l))   # směr ven
    jm = lambda s, t: any(h[2] and h[0] <= t <= h[1] for h in s['h'] or []) or jenkr and not any(h[0] - .5 <= t <= h[1] + .5 for h in s['h'] or [])
    def dal(n, e):
        O, zb = [], pres; a = E_[n][0][-e]; v = E_[n][0][-e] - E_[n][0][1 - 3 * e]; v = v / (math.hypot(*v) or 1); byl = {n}
        while zb > 1:
            best = None
            for m, f, w in U[round(a[0] * 2), round(a[1] * 2)]:
                q = -(v @ w)
                if m not in byl and q > .8 and (S[m]['k'] > 3) == (S[n]['k'] > 3) and (best is None or q > best[0]): best = (q, m, f)
            if best is None: break
            _, m, f = best; byl.add(m); L = E_[m][1]; t = np.arange(2., min(zb, L) + .01, 2.); t_ = L - t if f else t
            for q, p in zip(t_, shapely.get_coordinates(shapely.line_interpolate_point(G_[m], t_))): O.append((p[0], p[1], jm(S[m], q)))
            zb -= L; c = E_[m][0]; a = c[0] if f else c[-1]; v = a - (c[1] if f else c[-2]); v = v / (math.hypot(*v) or 1)
        return O
    for n, s in enumerate(S):
        L = G_[n].length
        if L < 2: continue
        t = np.linspace(0, L, max(2, round(L / 2) + 1)); P = shapely.get_coordinates(shapely.line_interpolate_point(G_[n], t)); br = np.zeros(len(t), bool)
        for h in s['h'] or []: br |= (t >= h[0]) & (t <= h[1]) & bool(h[2])
        if jenkr: br |= ~np.any([(t >= h[0] - .5) & (t <= h[1] + .5) for h in s['h'] or []] or [t < -1], 0)
        A = dal(n, 0)[::-1]; B = dal(n, 1); X = [(*p, b) for p, b in zip(P, br)]; X = np.array(A + X + B, float)
        yield n, s, np.arange(len(X)) * 2., X[:, 0], X[:, 1], X[:, 2] > 0, np.r_[np.zeros(len(A), bool), np.ones(len(t), bool), np.zeros(len(B), bool)]
def zakaz(KC):
    """kde se terén nesmí hýbat: kolem větví kolegy; tunel hluboko pod zemí nevadí, jen portály a zářezy. U Prašného mostu vede silnice těsně podél portálu, tam stačí užší pás"""
    G = [shapely.Point(-60, 2115).buffer(90)]
    for b in KC:
        o = np.array(b['o']).reshape(-1, 3); m = np.ones(len(o), bool)
        if b.get('t'): m = ~(teren(o[:, 0], o[:, 1]) > o[:, 2] + 12)
        for i in range(len(o) - 1):
            if m[i] or m[i + 1]: G.append(shapely.LineString(o[i:i + 2, :2]).buffer((12 if math.hypot(o[i, 0] + 2170, o[i, 1] + 1060) < 110 else 22) if b.get('t') else 10))
    Z = shapely.union_all(G); shapely.prepare(Z); return Z
def naDesce(S):
    """silnice v centru, které data neznají jako most, ale vjíždějí na mostovku: {pořadí: [(od, do)]}; cesta pod mostem to není, ta na desku nenavazuje"""
    V = {}
    for n, s, t, x, z, br, vl in osy(S, 62.):
        if s['k'] == 0 or not ((np.abs(x) < HX) & (np.abs(z) < HZ)).any(): continue
        g = teren(x, z); de = deska(x, z); m = ~np.isnan(de); ok = np.zeros(len(t), bool); i = np.flatnonzero(m)
        if not len(i): continue
        for A in np.split(i, np.flatnonzero(np.diff(i) > 2) + 1):
            if len(A) < 4: continue
            a, b = A[0], A[-1]
            if any(de[e] - g[max(0, min(len(g) - 1, e + k))] < .9 for e, k in ((a, -1), (b, 1))): ok[a:b + 1] = (de[a:b + 1] - g[a:b + 1] > .1) & ~br[a:b + 1]
        ok &= vl; j = np.flatnonzero(ok)
        if len(j) < 2: continue
        o = np.flatnonzero(vl)[0]; L = s['g'].length; kr = L / (vl.sum() - 1); V[n] = [(max(0, (A[0] - o - .5) * kr), min(L, (A[-1] - o + .5) * kr)) for A in np.split(j, np.flatnonzero(np.diff(j) > 1) + 1)]
    return V
if __name__ == '__main__':
    KC = json.load(open(d + 'konstrukce-6/cesty.json')); ZAK = zakaz(KC)
    S = pickle.load(open(sys.argv[2], 'rb')); V = []; C = collections.Counter()
    for n, s, t, x, z, br, vl in osy(S, jenkr=True):
        L = s['g'].length
        g = teren(x, z); de = deska(x, z); cen = (np.abs(x) < HX) & (np.abs(z) < HZ); y = np.where(br & ~np.isnan(de), de, g)
        C['km'] += L / 1000; C['mostu bez desky v centru m'] += 2 * int((br & np.isnan(de) & cen).sum()); C['mostu m'] += 2 * int(br.sum())
        y = np.where(np.isnan(de) | (de - g > 1.6) & ~br, y, np.maximum(de, g))
        if ZAK is not None and ZAK.intersects(s['g']): br |= shapely.contains_xy(ZAK, x, z)
        h = 6; r = np.zeros(len(t)); r[h:-h] = np.abs(y[h:-h] - (y[2 * h:] + y[:-2 * h]) / 2) if len(t) > 2 * h else 0; q = np.r_[np.abs(np.diff(y)), 0]
        for i in np.flatnonzero(vada(t, y, s['k'], cen, ~br) & vl): V.append((max(float(r[i]), float(q[i])), float(x[i]), float(z[i]), n, int(s['k']), bool(cen[i]), bool(br[max(0, i - 15):i + 15].any())))
    V.sort(reverse=True); G = []; 
    A = shapely.STRtree([shapely.Point(v[1:3]) for v in V]); hot = set()
    for i, v in enumerate(V):
        if i in hot: continue
        j = A.query(shapely.Point(v[1:3]).buffer(25)); hot.update(j.tolist()); G.append(v[:3] + (v[4], v[5], v[6], len(j)))
    print(dict(C), 'bodů', len(V), 'míst', len(G)); print('centrum', sum(g[4] for g in G), 'z toho u mostů', sum(g[4] and g[5] for g in G), '| okolí', sum(not g[4] for g in G), 'u mostů', sum(not g[4] and g[5] for g in G))
    for c in (True, False): print('CENTRUM' if c else 'OKOLÍ'); [print(f'{g[0]:.2f} m  {g[1]:.0f},{g[2]:.0f} druh {g[3]} most {g[5]} ×{g[6]}') for g in [g for g in G if g[4] == c][:40]]
    if len(sys.argv) > 3: json.dump([[round(v[1], 1), round(v[2], 1)] for v in V], open(sys.argv[3], 'w'))   # místa pro další kolo vyrovnani.py
