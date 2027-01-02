# Vyrovnání terénu pod silnicemi: kde výška podél vozovky skáče nebo se propadá, posune okolní uzly terénu. Ostatní terén se nemění.
# python3 vyrovnani.py <praha-test/d> <S.pkl> <domy1m.bin> <mostovky.bin>  -> d/vyrovnani.json {c: [uzel centra, posun cm, …], o: {dlaždice: [uzel, posun cm, …]}}; přičítá se až v prohlížeči
import sys, os; sys.argv = [sys.argv[0]] + sys.argv[1:]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from propady import *
from scipy.spatial import cKDTree
import scipy.sparse as sp, scipy.sparse.linalg as sl
S = pickle.load(open(sys.argv[2], 'rb')); ok = lambda x, z: (np.abs(x) < HX) & (np.abs(z) < HZ)
# místa, kde výšku řídí něco jiného: tunely a průkopy kolegy, Vyšehradský tunel, koleje mimo centrum
KC = [b for b in json.load(open(d + 'konstrukce-4/cesty.json'))]; ZAK = zakaz(KC)
# lávky s konci posazenými na původní zem a konec mostu S058/2, kde srovnání zem zvedlo nad mostovku
ZAK = shapely.union_all([ZAK, shapely.Point(-1200, 12310).buffer(40)] + [shapely.LineString(np.array(v['osa'])[:, :2]).buffer(8) for q, L in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lavky-vysky.json'))).items() if q in 'L001 L638 L061 L239 L350'.split() for v in L]); shapely.prepare(ZAK)
NC = GX * GZ; uo = {}; yo = []                                        # uzly: centrum 0..NC-1, okolí NC + pořadí podle (I, J) po 20 m
def uzlyO(I, J):
    r = np.empty(len(I), int)
    for n, k in enumerate(zip(I.tolist(), J.tolist())):
        if k not in uo:
            a, b = k[0] // 50, k[1] // 50; v = None
            for p, q in ((a, b), (a - 1, b), (a, b - 1), (a - 1, b - 1)):
                u, w = k[0] - p * 50, k[1] - q * 50
                if u <= 50 and w <= 50 and (t := dl(f'{p}_{q}')) is not None: v = float(t[w, u]); break
            uo[k] = NC + len(yo); yo.append(v if v is not None else np.nan)
        r[n] = uo[k]
    return r
def vahy(x, z):
    """řádky: 4 uzly a váhy tak, jak terén kreslí mapa"""
    c = ok(x, z); U = np.zeros((len(x), 4), int); W = np.zeros((len(x), 4))
    a = (x[c] + HX) / 4; b = (z[c] + HZ) / 4; i = np.minimum(a.astype(int), GX - 2); j = np.minimum(b.astype(int), GZ - 2); u = a - i; v = b - j; q = j * GX + i
    U[c] = np.c_[q, q + 1, q + GX, q + GX + 1]; W[c] = np.c_[(1 - u) * (1 - v), u * (1 - v), (1 - u) * v, u * v]
    o = ~c; a = x[o] / 20; b = z[o] / 20; i = np.floor(a).astype(int); j = np.floor(b).astype(int); f = a - i; g = b - j; t = f + g < 1
    if o.any(): U[o] = np.c_[uzlyO(i, j), uzlyO(i + 1, j), uzlyO(i, j + 1), uzlyO(i + 1, j + 1)]; W[o] = np.where(t[:, None], np.c_[1 - f - g, f, g, 0 * f], np.c_[0 * f, 1 - g, 1 - f, f + g - 1])
    return U, W
def cil(s, t, x, z, br, g, de):
    """výška vozovky, jaká by měla být na mostech v centru: mostovka, jen konec, který se v datech svažuje k propadlému terénu, se narovná"""
    y = np.where(br & ~np.isnan(de), de, g); zv = np.zeros(len(t), bool)
    for a, b in useky(br):
        for e, kr in ((a, 1), (b - 1, -1)):
            ven = e - kr * 12; vn = None                                   # zem 24 m před mostem a mostovka nejvýš 80 m za jeho krajem
            if not 0 <= ven < len(t) or br[ven]: ven = e - kr * 5
            if not 0 <= ven < len(t) or br[ven]: continue
            for i in range(5, min(40, b - a)):
                j = e + kr * i
                if np.isnan(de[j]) : continue
                f = np.arange(0, i + abs(e - ven) + 1) / (i + abs(e - ven)); u = ven + kr * np.arange(len(f)); pr = g[ven] * (1 - f) + de[j] * f; roz = pr - np.fmax(np.where(br[u], de[u], g[u]), -99)
                if roz.max() > .6 and abs(de[j] - g[ven]) / (2 * (len(f) - 1)) < .07 and (vn is None or roz.max() > vn[1] + .25): vn = (j, roz.max(), u, pr)
            if vn is None: continue
            u, pr = vn[2:]; m = (pr > y[u] + .1); y[u[m]] = pr[m]; zv[u[m]] = True
    return y, zv
def useky(m):
    i = np.flatnonzero(np.diff(np.r_[0, m.astype(int), 0])); return list(zip(i[::2], i[1::2]))
NV = float(os.environ.get('NV', 3)); HOT = []; PR = {}; NAK = {}                              # NAK: kde je vozovka mimo centrum nakloněná do strany
for n, s, t, x, z, br, vl in osy(S, jenkr=True):
    g = teren(x, z); de = deska(x, z); cen = ok(x, z); y, zv = cil(s, t, x, z, br & cen, g, de); zem = ~br | zv; PR[n] = (t, x, z, zem, y, zv)
    m = zv | vada(t, y, s['k'], cen, zem)
    for i in np.flatnonzero(m & zem): HOT.append((x[i], z[i]))
    if s['k'] and not cen.all():
        dx, dz = np.gradient(x), np.gradient(z); l = np.hypot(dx, dz) + 1e-9; o = s['off'] or 0; q = [teren(x - dz / l * (o + e), z + dx / l * (o + e)) for e in (-s['w'] / 2, s['w'] / 2)]
        nk = np.abs(q[0] - q[1]) / s['w'] * ~cen * zem; nk[np.isnan(nk)] = 0; NAK[n] = nk > (.05 if s['k'] > 3 else .09 if s['k'] > 1 else .15)
        for i in np.flatnonzero(NAK[n])[::3]: HOT.append((x[i], z[i]))
        NAK[n] = np.convolve(NAK[n], np.ones(21), 'same')[:len(t)] > 0 if len(t) >= 21 else np.full(len(t), NAK[n].any())
# další kola: body, které zbyly nebo vznikly vedle posunutého terénu (výstupy propady.py)
for f in sys.argv[5:]: HOT += [tuple(p) for p in json.load(open(f))]
HOT = np.array(HOT); HOT = HOT[~shapely.contains_xy(ZAK, HOT[:, 0], HOT[:, 1])]; print('horkých bodů', len(HOT))
# konce mostů mimo centrum: mostovka z dat města končí i pár metrů nad terénem, zem se k ní zvedne
NAJ = []; dk = mostovky(sys.argv[4])
for n, (t, x, z, zem, y, zv) in PR.items():
    s = S[n]
    if s['k'] == 0 or ok(x, z).any() or not s['h'] or not any(h[2] for h in s['h']): continue
    for a in np.flatnonzero(zem[1:] != zem[:-1]):
        kr = 1 if zem[a + 1] else -1; i = a + 1 if kr > 0 else a; Y = [v for j in range(1, 7) if 0 <= i - kr * j < len(x) and (v := dk(x[i - kr * j], z[i - kr * j])) is not None][:3]
        if not Y or ZAK.intersects(shapely.Point(x[i], z[i]).buffer(25)): continue
        yd = min(Y); q = [i + kr * j for j in range(0, 7) if 0 <= i + kr * j < len(x) and zem[i + kr * j]]; g0 = teren(x[q], z[q])
        if .3 < yd - g0[0] < 7: NAJ.append((n, np.array(q), yd - .1)); HOT = np.r_[HOT, np.c_[x[q], z[q]]]
print('nájezdů', len(NAJ))
KH = cKDTree(HOT); ob = lambda x, z: KH.query(np.c_[x, z])[0] < np.where(ok(x, z), 32, 55)
R = []                                                 # řádky soustavy: (uzly, váhy, cíl, váha)
def rada(U, W, c, w, hl=0): R.append((U, W, c, w, np.full(len(U), hl)))   # hl = řádek hlídá hladkost osy, u zbylých propadů se zesílí
KON_ = [(b['o'][0], b['o'][1]) for b in KC] + [(b['o'][-3], b['o'][-2]) for b in KC]; KK = cKDTree(np.array(KON_))
for n, (t, x, z, zem, y, zv) in PR.items():
    a = ob(x, z) & zem
    if not a.any(): continue
    s = S[n]; sir = s['w'] / 2; v = .5 if s['k'] == 0 else 1. if s['k'] < 4 else 2.; dx, dz = np.gradient(x), np.gradient(z); l = np.hypot(dx, dz) + 1e-9; nx, nz = -dz / l, dx / l; off = s['off'] or 0
    for A, B in useky(zem & ob(x, z)):
        i = np.arange(A, B)
        if len(i) < 3: continue
        xs, zs = x[i] + nx[i] * off, z[i] + nz[i] * off; c = ok(xs, zs); U, W = vahy(xs, zs)
        k = 3; j = np.arange(k, len(i) - k)
        if len(j): rada(np.c_[U[j - k], U[j], U[j + k]], np.c_[W[j - k], -2 * W[j], W[j + k]], np.zeros(len(j)), np.where(c[j], 12. if s['k'] > 3 else 8., 4.) * v, s['k'] > 0)
        j = np.arange(6, len(i) - 6); j = j[c[j]]
        if len(j) and s['k']: rada(np.c_[U[j - 6], U[j], U[j + 6]], np.c_[W[j - 6], -2 * W[j], W[j + 6]], np.zeros(len(j)), np.full(len(j), 3. * v), 2)   # širší prohlubně v centru
        j = np.arange(15, len(i) - 15); j = j[~c[j]]                          # mimo centrum širší prohlubně a boule, jaké hledá propady.py; zesílí se jen tam, kde zůstanou
        if len(j) and s['k']: rada(np.c_[U[j - 15], U[j], U[j + 15]], np.c_[W[j - 15], -2 * W[j], W[j + 15]], np.zeros(len(j)), np.full(len(j), .5 * v), 3)
        for e in (-1, -.5, .5, 1):
            o = sir + 1; Ue, We = vahy(xs + nx[i] * e * o, zs + nz[i] * e * o); rada(np.c_[U, Ue], np.c_[W, -We], np.zeros(len(i)), np.where(c, 2.5 if abs(e) < 1 else 1.5, np.where(NAK.get(n, np.zeros(len(x), bool))[i], NV if s['k'] > 1 else NV / 2, .5) if abs(e) == 1 else 0) * v * (s['k'] > 0))
        q = zv[i]
        if q.any():
            for o in np.arange(-sir - 4, sir + 4.1, 2): Ue, We = vahy(xs[q] + nx[i][q] * o, zs[q] + nz[i][q] * o); rada(Ue, We, y[i][q] + .05, np.full(q.sum(), 6.))
    # navázání na mostovku v centru: krajní metr země má výšku mostovky
    for b_, e_ in useky(zem):
        for i, j in ((b_, b_ - 1), (e_ - 1, e_)):
            if 0 <= j < len(t) and ob(x[i:i + 1], z[i:i + 1])[0] and ok(x[i], z[i]) and abs(teren(x[i:i + 1], z[i:i + 1])[0] - y[j]) < 1.5:
                for o in np.arange(-sir, sir + .1, 2): Ue, We = vahy(x[i:i + 1] + nx[i] * o, z[i:i + 1] + nz[i] * o); rada(Ue, We, np.array([y[j]]), np.array([4.]))
# tramvaj v centru vede po terénu mezi vozovkami: ať se pod ní nezvlní
MOB = [shapely.LineString(np.array(k[1:]).reshape(-1, 2)) for k in json.loads(un('koleje.bin')) if k[0] > 6]; MOB = shapely.union_all(MOB).buffer(6); shapely.prepare(MOB)
for k in json.loads(un('koleje.bin')):
    if k[0] not in (0, 4): continue
    l = shapely.LineString(np.array(k[1:]).reshape(-1, 2)); P = shapely.get_coordinates(shapely.line_interpolate_point(l, np.arange(0, l.length, 2.)))
    if len(P) < 8: continue
    m = ob(P[:, 0], P[:, 1]) & ok(P[:, 0], P[:, 1]) & ~shapely.contains_xy(MOB, P[:, 0], P[:, 1]) & np.isnan(np.where(ok(P[:, 0], P[:, 1]), deska(P[:, 0].clip(-HX + 1, HX - 1), P[:, 1].clip(-HZ + 1, HZ - 1)), np.nan))
    for A, B in useky(m):
        if B - A < 7: continue
        U, W = vahy(P[A:B, 0], P[A:B, 1]); j = np.arange(3, B - A - 3); rada(np.c_[U[j - 3], U[j], U[j + 3]], np.c_[W[j - 3], -2 * W[j], W[j + 3]], np.zeros(len(j)), np.full(len(j), 10.))
for n, q, yd in NAJ:
    t, x, z, *_ = PR[n]; U, W = vahy(x[q], z[q]); rada(U, W, np.full(len(q), yd), np.full(len(q), .5))
# konce mostů a tunelů od kolegy sedí na původním terénu, tam se zem hnout nesmí; kde zbyl schod, zem se ke konci dorovná
KONCE = np.array([p for b in KC for p in (b['o'][:3], b['o'][-3:])]); VOL = []
for b in KC:
    o = np.array(b['o']).reshape(-1, 3)[:, :2]
    for a, c in ((o[0], o[1]), (o[-1], o[-2])):
        u = (a - c) / math.hypot(*(a - c)); q = np.array([a + u * f + np.array([-u[1], u[0]]) * e for f in (-2, 1, 4, 8, 12) for e in (-4, 0, 4)]); U, W = vahy(q[:, 0], q[:, 1]); cl = teren(q[:, 0], q[:, 1])
        e = 0 if np.allclose(a, o[0]) else 1; A_ = np.array(b['o'][:3] if e == 0 else b['o'][-3:]); r_ = A_[2] - teren(*(A_[:2, None]))[0]; bl = np.hypot(*(KONCE[:, :2] - A_[:2]).T) < 8                          # na konec rovnou navazuje další větev
        if b['i'][0] in 'ST' and b['u'][e] and .25 < abs(r_) < 2.5 and not (bl & (np.abs(KONCE[:, 2] - A_[2]) < .3)).sum() > 1: cl = cl + (r_ - .04) * np.repeat([1, 1, .8, .4, .1], 3); VOL.append(A_[:2])
        rada(U, W, cl, np.full(len(q), 12.))
U4 = np.concatenate([np.pad(r[0], ((0, 0), (0, 12 - r[0].shape[1]))) for r in R]); W4 = np.concatenate([np.pad(r[1], ((0, 0), (0, 12 - r[1].shape[1]))) for r in R]); CC = np.concatenate([r[2] for r in R]); WW = np.concatenate([r[3] for r in R]); HL = np.concatenate([r[4] for r in R]).astype(int)
h0 = np.r_[H.reshape(-1), np.array(yo)]; uz = np.unique(U4[np.abs(W4) > 1e-9])
# okolní uzly, do kterých se posun rozplyne
okr = set(uz.tolist()); inv = {v: k for k, v in uo.items()}
for _ in range(3): okr |= {q + e for q in okr if q < NC for e in (1, -1, GX, -GX) if 0 <= q + e < NC}
ven = {k for q in uz.tolist() if q >= NC for a in (-1, 0, 1) for b in (-1, 0, 1) for k in [(inv[q][0] + a, inv[q][1] + b)]}
uzlyO(np.array([k[0] for k in ven] or [0]), np.array([k[1] for k in ven] or [0])); h0 = np.r_[H.reshape(-1), np.array(yo)]; inv = {v: k for k, v in uo.items()}; okr |= {uo[k] for k in ven if k in uo}
okr = np.array(sorted(q for q in okr if not np.isnan(h0[q]))); poz = np.full(len(h0), -1); poz[okr] = np.arange(len(okr)); N = len(okr)
xu = np.where(okr < NC, okr % GX * 4. - HX, 0.); zu = np.where(okr < NC, okr // GX * 4. - HZ, 0.)
for i in np.flatnonzero(okr >= NC): xu[i], zu[i] = inv[okr[i]][0] * 20., inv[okr[i]][1] * 20.
pev = shapely.contains_xy(ZAK, xu, zu)
# domy: u nich se zem hýbe méně
O_ = json.load(open(d + 'okoli3/okoli.json')); X0, Z0, Wm, Hm = O_['I0'] * 1000, O_['J0'] * 1000, (O_['I1'] - O_['I0']) * 1000, (O_['J1'] - O_['J0']) * 1000; dm = np.fromfile(sys.argv[3], 'u1').reshape(Hm, Wm // 8); ii, jj = (xu - X0).astype(int), (zu - Z0).astype(int); dum = (dm[jj.clip(0, Hm - 1), ii.clip(0, Wm - 1) // 8] >> (7 - ii % 8) & 1).astype(bool) & ~ok(xu, zu)
ste = np.unpackbits(np.frombuffer(un('steny.bin'), 'u1')).reshape(RZ, -1)[:, :RX]; c_ = ok(xu, zu); dum[~c_] = False; dum[c_] = ste[(zu[c_] + HZ).astype(int), (xu[c_] + HX).astype(int)] > 0
vd = np.where(okr < NC, .8, 2.) * np.where(dum, 3, 1); vd[(okr >= NC) & (np.abs(xu) < HX - 5) & (np.abs(zu) < HZ - 5)] *= .1; vd[pev & (cKDTree(np.array(VOL)).query(np.c_[xu, zu])[0] > 16 if VOL else True)] = 50; print('dorovnaných konců', len(VOL))
# okolí má uzly po 20 m: posun u domu by ho nechal viset a u trati zasypal koleje (ty mají výšku danou)
KOL = json.loads(un('koleje-okoli.bin')); B_ = []
for k in KOL['k']:
    if k[0] > 9: continue
    P = np.cumsum(np.array(k[1:]).reshape(-1, 3), 0)[:, :2] / 10; l = shapely.LineString(P) if len(P) > 1 else None
    if l is not None: B_.append(shapely.get_coordinates(shapely.segmentize(l, 8)))
KT_ = cKDTree(np.concatenate(B_))
for n_ in np.flatnonzero(okr >= NC):
    a, b = int(zu[n_] - Z0), int(xu[n_] - X0); q = dm[max(0, a - 18):a + 18, max(0, b - 18) // 8:(b + 18) // 8]; vd[n_] *= 1 + 45 * np.unpackbits(q).mean() if q.size else 1
vd[(okr >= NC) & (KT_.query(np.c_[xu, zu])[0] < 24)] *= 30
def soustava(WW):
    m = (np.abs(W4) > 1e-9); rr = np.repeat(np.arange(len(U4)), 12)[m.ravel()]; cc = poz[U4.ravel()[m.ravel()]]; ww = (W4 * WW[:, None]).ravel()[m.ravel()]; zle = np.isin(np.arange(len(U4)), rr[cc < 0]); dob = ~zle[rr]; A = sp.csr_matrix((ww[dob], (rr[dob], cc[dob])), (len(U4), N)); bb = CC * WW - A @ h0[okr]; bb[zle] = 0; return A, bb
# hladkost posunu mezi sousedy
ii, jj = [], []
for q, i in zip(okr.tolist(), range(N)):
    for s_ in ((q + 1, q + GX) if q < NC else [uo.get((inv[q][0] + 1, inv[q][1]), -1), uo.get((inv[q][0], inv[q][1] + 1), -1)]):
        if 0 <= s_ < len(poz) and (q >= NC or s_ < NC) and poz[s_] >= 0: ii.append(i); jj.append(poz[s_])
e = len(ii); Lp = sp.csr_matrix((np.r_[np.ones(e), -np.ones(e)], (np.r_[np.arange(e), np.arange(e)], np.r_[ii, jj])), (e, N)) * .6
D_ = np.zeros(N); WP = WW
for kolo in range(4):
    A, bb = soustava(WP); AtA = (A.T @ A + Lp.T @ Lp).tocsc(); Atb = A.T @ bb
    for it in range(8 if kolo == 0 else 5): w = vd ** 2 * (.12 / (np.abs(D_) + .08) + np.where(okr >= NC, .03 * np.maximum(0, np.abs(D_) - 5), 0)); D_ = sl.spsolve(AtA + sp.diags(w), Atb)
    hh = h0.copy(); hh[okr] += D_; zl = np.abs(np.nansum(W4 * hh[U4], 1)); z_ = (U4[:, 0] < NC) & ((HL == 1) & (zl > .3) | (HL == 2) & (zl > .8)) | (HL == 3) & (zl > 1.2); print('zbylých zlomů', int(z_.sum()))
    WP = np.where(z_, WP * 2.5, WP)
D_[np.abs(D_) < .03] = 0; D_ = np.where(okr >= NC, np.round(D_ * 20) / 20 * (np.abs(D_) > .07), D_); print('uzlů', N, 'posunuto centrum', int((D_[okr < NC] != 0).sum()), 'okolí', int((D_[okr >= NC] != 0).sum()), 'největší', D_.max().round(2), D_.min().round(2))
for t_, m_ in (('centrum', okr < NC), ('okolí', okr >= NC)): q_ = np.abs(D_[m_ & dum]); print('u domů', t_, 'nad 0,5 m', int((q_ > .5).sum()), 'nad 1,5 m', int((q_ > 1.5).sum()), 'nad 3 m', int((q_ > 3).sum()))
V = {'c': [], 'o': {}}; pr = 0
for q, v, x, z in zip(okr.tolist(), D_, xu, zu):
    v = int(round(v * 100))
    if not v: continue
    if q < NC: V['c'] += [q, v]; continue
    I, J = inv[q]
    for a in {I // 50, (I - 1) // 50}:
        for b in {J // 50, (J - 1) // 50}:
            u, w = I - a * 50, J - b * 50
            if 0 <= u <= 50 and 0 <= w <= 50 and dl(f'{a}_{b}') is not None: V['o'].setdefault(f'{a}_{b}', []).extend([w * 51 + u, v])
json.dump(V, open(d + 'vyrovnani.json', 'w'), separators=(',', ':')); print('soubor', os.path.getsize(d + 'vyrovnani.json'), 'dlaždic', len(V['o']))
