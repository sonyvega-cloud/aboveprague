# Vozovky na mostech mimo centrum, které v datech města stojí jako prostá deska (a na modelech v okolni/), a nájezdy k nim.
# PO=1 python3 mosty-okoli.py <praha-test/d> <S.pkl> <mostovky.bin> -> d/mosty-okoli.json, stejný tvar jako konstrukce-7/cesty.json: o = osa po 4 m, n = úseky bodů na násypu
import sys, os; os.environ['PO'] = '1'; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from propady import *
S = pickle.load(open(sys.argv[2], 'rb')); dk = mostovky(sys.argv[3]); B = []; NAJ = []; C = collections.Counter()
KC = json.load(open(d + 'konstrukce-7/cesty.json')); ZAK = shapely.union_all([shapely.LineString(np.array(b['o']).reshape(-1, 3)[:, :2]).buffer(6) for b in KC]); shapely.prepare(ZAK)
for n, s, t, x, z, br, vl in osy(S, 62.):
    i = np.flatnonzero(br & vl)
    if len(i) < 3: continue
    for A in np.split(i, np.flatnonzero(np.diff(i) > 1) + 1):
        if len(A) < 3 or ((np.abs(x[A]) < HX + 3) & (np.abs(z[A]) < HZ + 3)).any(): continue
        if shapely.contains_xy(ZAK, x[A], z[A]).mean() > .5: C['u kolegy'] += 1; continue
        dx, dz = np.gradient(x), np.gradient(z); l = np.hypot(dx, dz) + 1e-9; off = s['off'] or 0; X, Z = x - dz / l * off, z + dx / l * off; g = teren(X, Z)
        # výška mostovky pod osou; u víc desek nad sebou ta, která navazuje
        Y = np.full(len(x), np.nan); ref = None; konce = np.linspace(g[A[0]], g[A[-1]], len(A))
        for a, k0 in zip(A, konce):
            v = dk(X[a], Z[a], ref if ref is not None else k0 + 4)
            if v is not None: Y[a] = ref = v
        kr = (~np.isnan(Y[A])).mean()
        if kr < .5: C['bez desky'] += 1; continue
        w_ = np.flatnonzero(~np.isnan(Y)); Yp = np.interp(A, w_, Y[w_])
        if np.nanmax(Yp - g[A]) < .35: C['na zemi'] += 1; continue
        Ym = np.array([Yp[max(0, j - 1):j + 2].max() for j in range(len(Yp))]); a0, a1 = A[0], A[-1]; yy = dict(zip(A.tolist(), Ym))
        # deska bývá delší než most v datech silnic: vozovka po ní jede až na její skutečný konec
        for kr in (-1, 1):
            a = a0 if kr < 0 else a1
            while 0 <= a + kr < len(x) and not br[a + kr]:
                v = dk(X[a + kr], Z[a + kr], yy[a])
                if v is None or abs(v - yy[a]) > .5 or v < g[a + kr] + .1: break
                a += kr; yy[a] = v
            if kr < 0: a0 = a
            else: a1 = a
        # nájezd: od konce mostovky dolů nejvýš 7 %, na násypu
        for a, kr in ((a0, -1), (a1, 1)):
            j = a + kr
            if not 0 <= j < len(x) or br[j]: continue
            q = np.arange(j, len(x) if kr > 0 else -1, kr); st = np.flatnonzero(br[q]); q = q[:st[0]] if len(st) else q; h = yy[a] - g[q]
            if not len(q) or h[0] < .1: 
                if len(q): yy[j] = g[j]
                continue
            if any(math.hypot(X[j] - p, Z[j] - r) < 1.2 and abs(yy[a] - v) < .6 for p, r, v in NAJ): continue
            NAJ.append((X[j], Z[j], yy[a])); r_ = np.arange(1, len(q) + 1) * 2.; D = min(r_[-1], max(12., (yy[a] - np.median(g[q[:12]])) / .06)); f = np.clip(r_ / D, 0, 1); f = f * f * (3 - 2 * f); v = np.maximum(yy[a] * (1 - f) + g[q] * f, g[q] - .02); k = int(np.searchsorted(r_, D)) + 1; k = min(k, len(q))
            for p, e in zip(q[:k].tolist(), v[:k]): yy[p] = float(e)
            C['nájezdů'] += 1
        # zem ani mostovka nesmí vozovku nikde po šířce překrýt; pod hranou svahu se jen přizvedne, co by bylo moc, je zem nad podjezdem
        P_ = np.array(sorted(yy)); pul = s['w'] / 2
        for o in (-pul, -pul / 2, 0, pul / 2, pul):
            for p, v in zip(P_, teren(X[P_] - dz[P_] / l[P_] * o, Z[P_] + dx[P_] / l[P_] * o)):
                if 0 < v - yy[p] < 1.5: yy[p] = float(v)
        I = sorted(yy); I = [p for c, p in enumerate(I) if c % 2 == 0 or p in (I[0], I[-1], a0, a1)]; I = I[::-1] if s.get('oto') else I
        nk = [1 if (p < a0 or p > a1) else 0 for p in I]; w = round(max(1.2, s['w'] / 2) * 10)
        B.append(dict(i='M', v=len(B) + 1, k=int(s['k']), w=w, o=[round(float(c), 2) for p in I for c in (X[p], Z[p], yy[p])], z=1, n=nk, u=[0, 0])); C['mostů'] += 1; C['metrů'] += 2 * len(I) * 2
json.dump(B, open(d + 'mosty-okoli.json', 'w'), separators=(',', ':')); print(dict(C), os.path.getsize(d + 'mosty-okoli.json'))
