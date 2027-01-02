"""Uhladí kraje mostů od kolegy: šířku mostovky v navazujících větvích, mezery v zábradlí a krátké kusy zábradlí uprostřed vozovky.
python3 okraje.py <praha-test/> <mostovky.json> <nové mostovky.json> [S011 S036 …]; přepíše (jen vyjmenované mosty, jinak všechny) konstrukce-*.js. Pouštět JEDNOU na čerstvě zkopírovanou předávku, před konstrukce.py.
Každá větev končí zúžená na šířku silnice, i když na ni hned navazuje další most; kraj se pak vlní. Kraje navazujících větví se proto spojí do řetězu a srovnají najednou."""
import sys, os, re, json, math, glob, collections
import numpy as np, shapely
P = sys.argv[1].rstrip('/') + '/konstrukce/'; M = json.load(open(sys.argv[2])); NAP = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/napojeni.json')); C = collections.Counter(); JEN = set(sys.argv[4:]); base = lambda i: re.match(r'S\d+', i)[0]
OKNO, SKLON, KRATKE, MEZERA = 90., 1 / 22, 24., 16.                       # zúžení do 90 m se vyplní, kraj se rozšiřuje nejvýš 1 : 22
V, F = [], {}
for f in sorted(glob.glob(P + 'konstrukce-*.js')):
    s = open(f).read(); F[f] = s
    for m in re.finditer(r"k\('(S\d+[^']*)', ?(-?[\d.]+), ?(-?[\d.]+), ?[\d.]+, ?(\{.*\})\)", s):
        D = json.loads(m[4])
        for n, v in enumerate(D.get('v', [])):
            a = np.array([(q + [0] * 9)[:9] for q in v], float); o = a[:, :2] + (float(m[2]), float(m[3])); t = np.gradient(o, axis=0); t /= np.hypot(*t.T)[:, None] + 1e-9
            V.append(dict(id=m[1], n=n, f=f, a=a, o=o, t=t, N=np.c_[-t[:, 1], t[:, 0]], s=np.r_[0, np.cumsum(np.hypot(*np.diff(o, axis=0).T))], y=a[:, 2], w=[a[:, 3].copy(), a[:, 4].copy()], v=[(a[:, 6].astype(int) & 1) > 0, (a[:, 6].astype(int) & 2) > 0]))
def plocha(v): return shapely.union_all([shapely.make_valid(shapely.Polygon([*(v['o'] - v['N'] * v['w'][0][:, None])[i:i + 2], *(v['o'] + v['N'] * v['w'][1][:, None])[i:i + 2][::-1]])) for i in range(len(v['o']) - 1)])
PL = [plocha(v) for v in V]; TR = shapely.STRtree(PL); OS = [shapely.LineString(v['o']) for v in V]
def kraj(i, str_, j): v = V[i]; return v['o'][j] + v['N'][j] * v['w'][str_][j] * (1 if str_ else -1)
def vyska(i, p): v = V[i]; return float(np.interp(OS[i].project(shapely.Point(p)), v['s'], v['y']))
# spojení konců: společný bod osy, stejná výška, stejný směr; z více větví ta, jejíž kraj je nejblíž
K = [(i, e) for i in range(len(V)) for e in (0, 1)]; KP = np.array([V[i]['o'][-e] for i, e in K]); SP = {}
def smer(i, e): return V[i]['t'][-e] * (1 if e else -1)                    # ven z větve
def vnejsi(i, e, q): return q if e else 1 - q                             # strana 0 vlevo, 1 vpravo při pohledu ven z konce
for a, (i, e) in enumerate(K):
    for q in (0, 1):
        best = None
        for b in np.flatnonzero(np.hypot(*(KP - KP[a]).T) < 2.5):
            j, g = K[b]
            if j == i or abs(V[i]['y'][-e] - V[j]['y'][-g]) > .6 or smer(i, e) @ smer(j, g) > -.9: continue
            r = q if e != g else 1 - q; d = math.hypot(*(kraj(i, q, -e) - kraj(j, r, -g)))
            if d < 6.5 and (best is None or d < best[0]): best = (d, j, g, r)
        if best: SP[i, e, q] = best[1:]
SP = {k: v for k, v in SP.items() if SP.get(v) == k}; C['spojených krajů'] = len(SP) // 2
# výška: v místě spojení klesají obě větve až na terén a jejich kraje se tam sklánějí, na mostě by byla díra; proloží se rovně
ZV = 32.; HOTV = set()
for (i, e, q), (j, g, r) in SP.items():
    if (i, e) in HOTV or JEN and not {base(V[i]['id']), base(V[j]['id'])} <= JEN: continue
    HOTV |= {(i, e), (j, g)}; A = [(k, [c for c in (range(len(V[k]['s'])) if f == 0 else range(len(V[k]['s']) - 1, -1, -1)) if (V[k]['s'][c] if f == 0 else V[k]['s'][-1] - V[k]['s'][c]) <= ZV], f) for k, f in ((i, e), (j, g))]
    if not any(abs(V[k]['a'][c, 7:9]).max() > .01 for k, J, f in A for c in J[:3]): continue
    T = [(-1 if m == 0 else 1) * (V[k]['s'][c] if f == 0 else V[k]['s'][-1] - V[k]['s'][c]) for m, (k, J, f) in enumerate(A) for c in J]; Y = np.array([V[k]['y'][c] for k, J, f in A for c in J]); T = np.array(T); a, b = T.argmin(), T.argmax()
    Y1 = np.maximum(Y, Y[a] + (Y[b] - Y[a]) * (T - T[a]) / (T[b] - T[a])); n = 0
    for k, J, f in A:
        for c in J: V[k].setdefault('Y', V[k]['y'].copy())[c] = Y1[n]; V[k].setdefault('rov', set()).add(c); n += 1
    C['srovnaných spojení'] += 1
# řetězy krajů
hot = set(); R = []
for i in range(len(V)):
    for q in (0, 1):
        if (i, q) in hot: continue
        L = [(i, q, 1)]; hot.add((i, q))                                   # (větev, strana, směr průchodu 1 od začátku)
        for kon in (1, 0):
            while True:
                k = L[-1] if kon else L[0]; e = (1 if k[2] > 0 else 0) if kon else (0 if k[2] > 0 else 1); z = SP.get((k[0], e, k[1]))
                if not z or (z[0], z[2]) in hot: break
                hot.add((z[0], z[2])); sm = (1 if z[1] == 0 else -1) if kon else (1 if z[1] == 1 else -1); L = L + [(z[0], z[2], sm)] if kon else [(z[0], z[2], sm)] + L
        R.append(L)
NP = np.array([q['okraj'] for q in NAP], float)
for L in R:
    I = [(i, q, j) for i, q, d_ in L for j in (range(len(V[i]['s'])) if d_ > 0 else range(len(V[i]['s']) - 1, -1, -1))]; X = np.array([V[i]['o'][j] for i, q, j in I]); s = np.r_[0, np.cumsum(np.hypot(*np.diff(X, axis=0).T))]; w = np.array([V[i]['w'][q][j] for i, q, j in I]); v = np.array([V[i]['v'][q][j] for i, q, j in I]); n = len(s)
    if not v.any() or JEN and not all(base(V[i]['id']) in JEN for i, _, _ in L): continue
    def behy(m): g = np.flatnonzero(np.diff(np.r_[0, m.astype(int), 0])); return list(zip(g[::2], g[1::2] - 1))
    E = np.array([kraj(i, q, j) for i, q, j in I]); ji = np.zeros(n, bool)   # kraj uvnitř cizí mostovky ve stejné výšce
    for a, (i, q, j) in enumerate(I):
        p = E[a] + (V[i]['o'][j] - E[a]) * min(.5, .3 / max(w[a], .3)) ; ji[a] = any(k != i and abs(vyska(k, p) - V[i]['y'][j]) < 1 and not any(SP.get((i, e, c), (None,))[0] == k for e in (0, 1) for c in (0, 1)) for k in TR.query(shapely.Point(p), 'within'))
    for a, b in behy(~v):                                                  # mezera v zábradlí, kudy nic nevede
        if a and b < n - 1 and s[b + 1] - s[a - 1] < MEZERA and not ji[a:b + 1].any() and not any((np.hypot(*(NP - E[c]).T) < 9).any() for c in range(a, b + 1)): v[a:b + 1] = True; C['mezer zavřeno'] += 1
    for a, b in behy(v):                                                   # krátký kus zábradlí; celý krátký most ho má mít dál
        if s[b] - s[a] < KRATKE and (a or b < n - 1) and not (b - a + 1 > .5 * n) and (ji[a:b + 1].any() or b - a < 3): v[a:b + 1] = False; C['kusů zábradlí pryč'] += 1
    # šířka: zavření zúžených míst a pozvolné rozšíření, jen kde je kraj volný; krajní bod před zlomem patří k volnému
    for a, b in behy(v | np.r_[v[1:], False] | np.r_[False, v[:-1]]):
        S_, W = s[a:b + 1], w[a:b + 1]; d_ = np.abs(S_[:, None] - S_); dil = np.where(d_ <= OKNO / 2, W, 0).max(1)
        # za koncem pokračuje krajní hodnota, aby se most ke konci nerozšiřoval
        kr = np.minimum(S_ - S_[0], S_[-1] - S_); ero = np.array([dil[np.abs(S_ - c) <= OKNO / 2].min() for c in S_]); z = np.maximum(W, np.where(kr < OKNO / 2, W, ero))
        z =  np.maximum(z, np.where(d_.max() > 0, np.minimum(np.array([W[(S_ >= c - OKNO) & (S_ <= c)].max() for c in S_]), np.array([W[(S_ <= c + OKNO) & (S_ >= c)].max() for c in S_])), 0))
        z = (z - SKLON * d_).max(1); G = np.exp(-(d_ / 9) ** 2 / 2); z = np.maximum(W, np.minimum(z + .15, (G @ z) / G.sum(1)))
        for c in range(len(W)):
            i, q, j = I[a + c]; r = z[c] - W[c]
            if r < .03: continue
            u = V[i]['N'][j] * (1 if q else -1); p = V[i]['o'][j]
            for h in np.arange(W[c] + .3, z[c] + .8, .5):                  # nad ani pod jinou mostovku se neroste
                if any(k != i and .35 < abs(vyska(k, p + u * h) - V[i]['y'][j]) < 5.5 for k in TR.query(shapely.Point(p + u * h), 'within')): z[c] = max(W[c], min(z[c], h - .8)); C['zastaveno u jiné mostovky'] += 1; break
        C['bodů rozšířeno o víc než půl metru'] += int((z - W > .5).sum()); w[a:b + 1] = z
    for (i, q, j), a, b in zip(I, w, v): V[i].setdefault('W', [x.copy() for x in V[i]['w']])[q][j] = a; V[i]['v'][q][j] = b
# zápis do modelů
Z = {(v['f'], v['id'], v['n']): v for v in V if 'W' in v}; ZM = {}
for f, s in F.items():
    def prepis(m):
        D = json.loads(m[2])
        for n, L in enumerate(D.get('v', [])):
            v = Z.get((f, m[1], n))
            if v:
                for j, q in enumerate(L): q[3], q[4] = round(float(v['W'][0][j]), 2), round(float(v['W'][1][j]), 2); q[6] = (int(q[6]) & 4 if len(q) > 6 else 0) | int(v['v'][0][j]) | 2 * int(v['v'][1][j])
                if v and 'Y' in v:
                    for j, q in enumerate(L):
                        q[2] = round(float(v['Y'][j]), 2)
                        if j in v['rov'] and len(q) > 7: q[7:] = [0] * len(q[7:])
        return s[m.start():m.start(2)] + json.dumps(D, separators=(',', ':'), ensure_ascii=False) + ')'
    n = re.sub(r"k\('(S\d+[^']*)', ?-?[\d.]+, ?-?[\d.]+, ?[\d.]+, ?(\{.*\})\)", prepis, s)
    if n != s: open(f, 'w').write(n); C['souborů'] += 1
# stejné rozšíření do mostovky.json: nejbližší větev modelu téhož mostu
for v in V: ZM.setdefault(re.match(r'S\d+', v['id'])[0], []).append(v)
for id, L in M.items():
    if id not in ZM: continue
    for b in L:
        if not isinstance(b.get('vlevo'), list): continue
        o = np.array(b['osa'], float); mid = o[len(o) // 2]; u = o[-1, :2] - o[0, :2]; best = min((v for v in ZM[id]), key=lambda v: np.mean([shapely.LineString(v['o']).distance(shapely.Point(p)) for p in o[::3, :2]]) + (50 if (v['o'][-1] - v['o'][0]) @ u < 0 else 0) + np.mean(np.abs(np.interp([shapely.LineString(v['o']).project(shapely.Point(p)) for p in o[:, :2]], v['s'], v['y']) - o[:, 2])))
        if 'W' not in best: continue
        g = shapely.LineString(best['o']); t = [g.project(shapely.Point(p)) for p in o[:, :2]]
        for q, k in ((0, 'vlevo'), (1, 'vpravo')): b[k] = [round(float(x + np.interp(c, best['s'], best['W'][q] - best['w'][q])), 2) for x, c in zip(b[k], t)]
        if 'Y' in best:
            for n, c in enumerate(t):
                dy = float(np.interp(c, best['s'], best['Y'] - best['y'])); j = int(abs(best['s'] - c).argmin()); b['osa'][n][2] = round(b['osa'][n][2] + dy, 2)
                if 'okraje' in b: b['okraje'][n] = [b['osa'][n][2]] * 2 if j in best['rov'] else [h + dy for h in b['okraje'][n]]
json.dump(M, open(sys.argv[3], 'w'), separators=(',', ':'), ensure_ascii=False); print('větví', len(V), 'řetězů', len(R), dict(C))
