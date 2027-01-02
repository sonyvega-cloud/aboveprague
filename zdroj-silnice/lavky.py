"""Lávky pro pěší od kolegy: které vynechat a výšky pro chůzi.
python3 lavky.py <praha-test/> <S.pkl> -> d/konstrukce-6/lavky.json (osy pro chůzi) a řádek VYNL v konstrukce/seznam.js
Vynechá lávky, které leží nízko přes silnici nebo z poloviny v domě. Pouští se po konstrukce.py a silnice.py s BEZ_MO=1, před bez-mostu.py."""
import sys, os, re; ZDE = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, ZDE); P = sys.argv[1].rstrip('/') + '/'; SP_ = sys.argv[2]; sys.argv = ['x', P + 'd/', SP_, '/tmp/x.json']
from propady import *
import shapely.ops
S = pickle.load(open(SP_, 'rb')); G = [s['g'] for s in S]; TR = shapely.STRtree(G); L = json.load(open(ZDE + 'lavky-vysky.json')); BM = set('L001 L058 L077 L186 L213 L216 L235 L281 L351'.split()); O_ = json.load(open(d + 'okoli3/okoli.json')); X0, Z0, Wm = O_['I0'] * 1000, O_['J0'] * 1000, (O_['I1'] - O_['I0']) * 1000
dm = np.fromfile('/tmp/domy1m.bin', 'u1').reshape(-1, Wm // 8); ste = np.unpackbits(np.frombuffer(un('steny.bin'), 'u1')).reshape(RZ, -1)[:, :RX]
def dum(x, z): return bool(ste[int(z + HZ), int(x + HX)]) if abs(x) < HX - 1 and abs(z) < HZ - 1 else bool(dm[math.floor(z) - Z0, (math.floor(x) - X0) // 8] >> (7 - (math.floor(x) - X0) % 8) & 1)
V, VYN = [], {}
for id, B in L.items():
    vd = de = 0; sil = None
    for b in B:
        o = np.array(b['osa'], float); g = shapely.LineString(o[:, :2]); D = np.r_[0, np.cumsum(np.hypot(*np.diff(o[:, :2], axis=0).T))]
        for s in np.arange(.5, D[-1], 1): p = g.interpolate(s); vd += dum(p.x, p.y); de += 1
        for j in TR.query(g, 'intersects'):
            q = S[j]
            if q['k'] == 0 and q['w'] < 5: continue
            for p in shapely.get_parts(shapely.intersection(G[j], g)):
                if p.geom_type != 'Point': continue
                t = G[j].project(p)
                if any(br and e <= t <= f for e, f, br in q['h'] or []): continue
                v = float(np.interp(g.project(p), D, o[:, 2]) - teren(np.array([p.x]), np.array([p.y]))[0])
                if .25 < v < 2.6: sil = round(v, 1)
    if id not in BM and (sil or de and vd / de > .5): VYN[id] = f'silnice {sil}' if sil else f'dům {vd / de:.0%}'; continue
    for b in B: V.append(dict(i=id, v=b['vetev'], k=0, w=round(b['sirka'] * 5, 1), o=[round(c, 2) for q in b['osa'] for c in q], jen=1))
json.dump(V, open(d + 'konstrukce-6/lavky.json', 'w'), separators=(',', ':')); f = P + 'konstrukce/seznam.js'; s = open(f).read(); s, n = re.subn(r"VYNL = new Set\('[^']*'", "VYNL = new Set('" + ' '.join(sorted(VYN)) + "'", s); assert n == 1; open(f, 'w').write(s)
print('větví', len(V), 'vynecháno', len(VYN), VYN)
