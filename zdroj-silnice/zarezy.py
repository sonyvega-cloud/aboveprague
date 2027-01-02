"""Zářezy pod nízkými mosty: terén (síť 20 m, v centru 4 m) nezná průkopy, kterými silnice mosty podcházejí, a ta by pod nimi končila u země.
python3 zarezy.py <praha-test/d> <S.pkl> <podjezdy.json od kolegy> -> zarezy.json vedle skriptu, čte ho konstrukce.py
Silnice se pod mostem sníží na 4,6 m (když to nejde, míň, nejméně 3,2 m), na obě strany stoupá nejvýš 8 až 10 %, souběžné pásy jdou jedním zářezem.
Zářez se nedělá, kde by uťal jinou silnici, koleje nebo dům. S.pkl je ze silnice.py s BEZ_MO=1 a s prázdným zarezy.json ([]), terén je původní: kolem zářezů ho vyrovnani.py nechává být."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from propady import *
import re
S = pickle.load(open(sys.argv[2], 'rb')); POD = json.load(open(sys.argv[3])); KON = d + '../konstrukce/'; ZDE = os.path.dirname(os.path.abspath(__file__)) + '/'
KC = [b for b in json.load(open(d + 'konstrukce-5/cesty.json')) if b['i'][0] in 'ST']; LS = shapely.LineString; C = collections.Counter(); PROC = []
def deskaK(b):
    o = np.array(b['o']).reshape(-1, 3)[:, :2]; t = np.gradient(o, axis=0); t /= np.hypot(*t.T)[:, None] + 1e-9; N = np.c_[-t[:, 1], t[:, 0]]; l = np.array(b.get('l', [b['w']] * len(o)))[:, None] / 10; p = np.array(b.get('p', [b['w']] * len(o)))[:, None] / 10
    return shapely.union_all([shapely.make_valid(shapely.Polygon([*(o - N * l)[i:i + 2], *(o + N * p)[i:i + 2][::-1]])) for i in range(len(o) - 1)])
DES = {(b['i'], b['v']): (deskaK(b), LS(np.array(b['o']).reshape(-1, 3)[:, :2])) for b in KC}; VDES = shapely.union_all([q[0] for q in DES.values()]); shapely.prepare(VDES); TUN = shapely.union_all([DES[k][0] for k in DES if k[0][0] == 'T']).buffer(3)
# piliře od kolegy: kde zářez podkope patu, pilíř se dotáhne ke dnu
PIL = []
for f in os.listdir(KON):
    for m in re.finditer(r"k\('(S\d+)', ([-\d.]+), ([-\d.]+), [\d.]+, (\{.*\})\)", open(KON + f).read()):
        for p in json.loads(m[4]).get('p', []):
            x, z, dx, dz, w, y1, y0, t, druh = p[:9]
            if isinstance(y0, (int, float)) and druh in ('sloup', 'stena'): PIL += [(float(m[2]) + x + dx * u, float(m[3]) + z + dz * u, y0 - 1.5, 1.5 if druh == 'stena' else 1.05) for u in (p[9] if len(p) > 9 else [0])]
G = [s['g'] for s in S]; TR = shapely.STRtree(G); U = collections.defaultdict(list)
for n, g in enumerate(G):
    c = shapely.get_coordinates(g)[:, :2]
    for e in (0, 1): a = c[-e]; b = c[1 - 3 * e]; U[round(a[0] * 2), round(a[1] * 2)].append((n, e, (a - b) / (math.hypot(*(a - b)) or 1)))
def retez(n, mez=200):
    """silnice i s navazujícími úseky: body s posunem osy, seznam (úsek)"""
    O = [shapely.get_coordinates(G[n])[:, :2]]; id = [n]
    for kr in (1, 0):
        m, e, zb = n, kr, mez
        while zb > 0:
            c = shapely.get_coordinates(G[m])[:, :2]; a = c[-e]; v = a - c[1 - 3 * e]; v = v / (math.hypot(*v) or 1); best = None
            for q, f, w in U[round(a[0] * 2), round(a[1] * 2)]:
                u = -(v @ w)
                if q not in id and u > .86 and S[q]['c'] in (S[n]['c'], S[n]['c'] + '_link') and abs(S[q]['w'] - S[n]['w']) < 5 and (best is None or u > best[0]): best = (u, q, f)
            if not best: break
            _, q, f = best; id.append(q); c = shapely.get_coordinates(G[q])[:, :2]; c = c[::-1] if f else c
            if kr: O.append(c[1:])
            else: O.insert(0, c[::-1][:-1])
            zb -= G[q].length; m, e = q, 1 - f
    P = np.concatenate(O); return LS(P), id
def posun(g, off):
    if not off: return g
    L = g.length; t = np.linspace(0, L, max(2, math.ceil(L / 3) + 1)); P = shapely.get_coordinates(shapely.line_interpolate_point(g, t)); q = np.gradient(P, axis=0); q /= np.hypot(*q.T)[:, None] + 1e-9; return LS(np.c_[P[:, 0] - q[:, 1] * off, P[:, 1] + q[:, 0] * off])
def smer(g, a): p, q = (shapely.get_coordinates(g.interpolate(x))[0] for x in (max(0, a - 3), min(g.length, a + 3))); v = q - p; return v / (math.hypot(*v) or 1)
MIS = collections.defaultdict(list)                                       # úsek silnice -> místa pod mosty
for p in POD:
    k = (p['most'], p['vetev'])
    if p['co'] != 'silnice' or k not in DES or p['most'] in ('S147', 'S180'): continue      # S147 má ruční zářez Z026, u S180 se nájezd nepotká se zemí
    q = shapely.Point(p['x'], p['z'])
    for j in sorted(TR.query(q, 'dwithin', 6), key=lambda j: G[j].distance(q)):
        u, v = smer(G[j], G[j].project(q)), smer(DES[k][1], DES[k][1].project(q))
        if abs(u[0] * v[1] - u[1] * v[0]) > .35: MIS[j].append((p['x'], p['z'], k, p['spodek'], p['snizit'] or 0)); break
ZEL = [(LS(np.array(k[1:]).reshape(-1, 2)), None) for k in json.loads(un('koleje.bin')) if len(k) > 4]; kk = json.loads(un('koleje-okoli.bin'))['k']
for k in kk if isinstance(kk, list) else json.loads(kk):
    P = np.cumsum(np.array(k[1:]).reshape(-1, 3), 0) / 10
    if len(P) > 1: ZEL.append((LS(P[:, :2]), P))
ZT = shapely.STRtree([k[0] for k in ZEL])
O_ = json.load(open(d + 'okoli3/okoli.json')); X0, Z0, Wm = O_['I0'] * 1000, O_['J0'] * 1000, (O_['I1'] - O_['I0']) * 1000; dm = np.fromfile('/tmp/domy1m.bin', 'u1').reshape(-1, Wm // 8); ste = np.unpackbits(np.frombuffer(un('steny.bin'), 'u1')).reshape(RZ, -1)[:, :RX]
def dum(x, z): return bool(ste[int(z + HZ), int(x + HX)]) if abs(x) < HX - 1 and abs(z) < HZ - 1 else bool(dm[int(z) - Z0 if z >= 0 else math.floor(z) - Z0, (math.floor(x) - X0) // 8] >> (7 - (math.floor(x) - X0) % 8) & 1)
def zkus(n, cil_, sk):
    g0, ids = retez(n); off = S[n].get('off') or 0; g = posun(g0, off); M = [m for i in ids for m in MIS.get(i, [])]; w0 = S[n]['w'] / 2
    # souběžné pásy pod stejnými mosty
    sk_ = [(g, n, ids)]; mosty_ = {m[2][0] for m in M}; stred = np.mean([g.project(shapely.Point(m[:2])) for m in M]); ps = g.interpolate(stred); us = smer(g, stred)
    for j in sorted((j for j in TR.query(ps, 'dwithin', 30) if j in MIS and j not in ids and mosty_ & {m[2][0] for m in MIS[j]}), key=lambda j: G[j].distance(ps)):
        if any(j in q[2] for q in sk_): continue
        h0, i2 = retez(j); h = posun(h0, S[j].get('off') or 0); v = smer(h, h.project(ps))
        if abs(us @ v) > .93: sk_.append((h, j, i2)); M += [m for i in i2 for m in MIS.get(i, [])]
    T = np.arange(0, g.length + .01, 2.); P = shapely.get_coordinates(shapely.line_interpolate_point(g, T)); dP = np.gradient(P, axis=0); dP /= np.hypot(*dP.T)[:, None] + 1e-9; Nl = np.c_[dP[:, 1], -dP[:, 0]]; Z = teren(P[:, 0], P[:, 1])
    if np.isnan(Z).any(): return 'okraj mapy'
    y = Z.copy()
    for x, z, k, sp, _ in M:
        L = shapely.intersection(g, DES[k][0]); q = [g.project(shapely.Point(c)) for c in shapely.get_coordinates(L)]; a = g.project(shapely.Point(x, z)); q = [b for b in q if abs(b - a) < 40] + [a]; r = np.maximum(0, np.maximum(min(q) - 2 - T, T - max(q) - 2)); y = np.minimum(y, sp - cil_ + np.where(r < 12, r * r / 24 * sk, (r - 6) * sk))
    hl = Z - y; i = np.flatnonzero(hl > .03)
    if not len(i): return 'není co'
    a, b = max(0, i[0] - 1), min(len(T) - 1, i[-1] + 1)
    if hl[0] > .25 or hl[-1] > .25: return 'nájezd se nevejde'
    if len(np.flatnonzero(np.diff(i) > 1)): hl[i[0]:i[-1] + 1] = np.maximum(hl[i[0]:i[-1] + 1], .03)
    T, P, Nl, Z, y, hl = (q[a:b + 1] for q in (T, P, Nl, Z, y, hl)); N = len(T)
    if T[-1] - T[0] > 320: return 'moc dlouhé'
    # okraje podle všech pásů, po ose vyhlazené
    lv = np.full(N, w0 + 1.1); pr = np.full(N, w0 + 1.1); CE = []
    for h, j, _ in sk_:
        w = S[j]['w'] / 2; m = np.full(N, np.nan)
        for q in range(N):
            r = shapely.intersection(LS([P[q] - Nl[q] * 32, P[q] + Nl[q] * 32]), h)
            if not r.is_empty: c = shapely.get_coordinates(r); e = (c - P[q]) @ Nl[q]; m[q] = e[np.abs(e - (np.nanmedian(m) if (~np.isnan(m)).any() else 0)).argmin()]
        if j != n and (np.isnan(m).any()): return 'pásy se rozcházejí'
        m = np.zeros(N) if j == n else m; lv = np.maximum(lv, m + w + 1.1); pr = np.maximum(pr, -m + w + 1.1); CE.append((j, m, w, h))
    lv[:] = lv.max() if np.ptp(lv) < 1.5 else lv; pr[:] = pr.max() if np.ptp(pr) < 1.5 else pr
    if (lv + pr).max() > 34: return 'moc široké'
    A, B = P + Nl * lv[:, None], P - Nl * pr[:, None]; za, zb = teren(*A.T), teren(*B.T); f = np.clip(hl / 1.2, 0, 1); f = f * f * (3 - 2 * f); ya, yb = np.minimum(y * f + za * (1 - f), za), np.minimum(y * f + zb * (1 - f), zb)
    pol = shapely.Polygon([*A, *B[::-1]])
    if not pol.is_valid: return 'ostrý oblouk'
    if TUN.intersects(pol): return 'tunel'
    hlub = np.flatnonzero(np.maximum(za - ya, zb - yb) > .45)
    if not len(hlub): return 'není co'
    q0, q1 = max(0, hlub[0] - 1), min(N - 1, hlub[-1] + 1); jadro = shapely.Polygon([*A[q0:q1 + 1], *B[q0:q1 + 1][::-1]]); jadro = jadro if jadro.is_valid else jadro.buffer(0)
    vs = {i for q in sk_ for i in q[2]}
    for j in TR.query(jadro, 'dwithin', 8):
        if j in vs: continue
        for e, t, br in S[j]['h'] or []:
            if br or t - e < 1: continue
            u = shapely.ops.substring(posun(G[j], S[j].get('off') or 0), e, t).buffer(max(.5, S[j]['w'] / 2 - .5), cap_style='flat'); p = u.intersection(jadro).area
            if p > 2.5: return 'kříží silnici ' + S[j]['c']
    jb = jadro.buffer(1.2); volne = jb.difference(VDES) 
    for j in ZT.query(jb, 'intersects'):
        k, H3 = ZEL[j]
        if H3 is None:
            if k.intersects(volne): return 'kříží koleje'
        else:
            c = shapely.get_coordinates(k.intersection(jb)).mean(0); i = np.hypot(*(H3[:, :2] - c).T).argmin(); r = np.hypot(*(P - c).T).argmin()
            if H3[i, 2] < y[r] + 4: return 'kříží koleje'
    for q in range(q0, q1 + 1):
        for s in np.linspace(0, 1, 9):
            x, z = A[q] + (B[q] - A[q]) * s
            if dum(x, z): return 'dům'
    cesty = []
    for j, m, w, h in CE:
        o = P + Nl * m[:, None]; i = np.unique(np.r_[0:N:2, N - 1]); u = h.project(shapely.Point(o[-1])) > h.project(shapely.Point(o[0])); u = u != bool(S[j].get('oto')); ot = i if u else i[::-1]; L, R = lv - m, pr + m
        cesty.append(dict(k=int(S[j]['k']), w=round(max(1.2, S[j]['w'] / 2) * 10), l=[round(c * 10) for c in (L if u else R)[ot]], p=[round(c * 10) for c in (R if u else L)[ot]], o=[round(float(c), 2) for c in o[ot].ravel()], i=ot.tolist(), s=[round(float(c), 3) for c in ((lv - m) / (lv + pr))[ot]]))
    r = [[round(float(c), 3) for c in (*A[q], *B[q], y[q], f[q])] for q in range(N)]; pi = []      # kraje, výška dna a jak moc platí (1 = dno, 0 = zem), výšky země doplní konstrukce.py
    for x, z, h, po in PIL:
        if pol.contains(shapely.Point(x, z)):
            q = np.hypot(*(P - (x, z)).T).argmin()
            if min(ya[q], yb[q]) < h + .1: pi.append([round(x, 2), round(z, 2), round(float(min(ya[q], yb[q])), 2), round(h + .2, 2), po])
    return dict(mosty=sorted(mosty_), cil=cil_, hloubka=round(float(hl.max()), 2), delka=round(float(T[-1] - T[0])), r=r, silnice=cesty, pilire=pi, _u=vs, _p=pol)
import shapely.ops
V = []; hot = set(); DUV = collections.Counter(); SP = []
for n in sorted(MIS, key=lambda n: -max(m[4] for m in MIS[n])):
    if n in hot or max(m[4] for m in MIS[n]) < .7: continue
    duv = None
    for cil_, sk in ((4.6, .08), (4.6, .1), (4.1, .09), (3.7, .1), (3.2, .11)):
        v = zkus(n, cil_, sk)
        if isinstance(v, dict) and not any(v['_p'].intersects(q['_p']) for q in V): break
        duv = duv or (v if isinstance(v, str) else 'kryje se s jiným zářezem')
    else: DUV[duv] += 1; SP.append((duv, [m[2][0] for m in MIS[n]][:2], [round(c) for c in MIS[n][0][:2]], max(m[4] for m in MIS[n]))); continue
    V.append(v); hot |= v['_u']
for v in V: v.pop('_u'); v.pop('_p')
json.dump(V, open(ZDE + 'zarezy.json', 'w'), separators=(',', ':')); print('zářezů', len(V), 'silnic', sum(len(v['silnice']) for v in V), 'mostů', len({m for v in V for m in v['mosty']}), 'pilířů', sum(len(v['pilire']) for v in V), 'nejde', dict(DUV)); print(*[(v['mosty'], v['cil'], v['hloubka'], v['delka'], len(v['silnice'])) for v in V], sep='\n'); print(*SP, sep='\n')
