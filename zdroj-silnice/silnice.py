# Silnice celé Prahy -> praha-test/d/silnice-8/ (centrum c.bin, okolí po dlaždicích 1 km, obzor o.bin)
# python3 silnice.py <praha-test/d> <domy1m.bin z domy1m.mjs> [vydání Overture]     potřebuje pyarrow, shapely, numpy, scipy
# Zdroj OpenStreetMap přes Overture Maps (ODbL). Šířka je podle významu ulice, kde ji OSM zná, tak skutečná; všude se zúží, aby vozovka nelezla do domů.
# Soubor (gzip): uint32 počet kusů; pak sloupce: druh u8, příznaky u8, půl šířky dm u8, počet bodů u16 (dolní a horní bajty), přírůstky x a z v dm cik-cak u16 (dolní, horní bajty).
# První bod kusu je přírůstek od prvního bodu předchozího kusu, na začátku od středu dlaždice (c.bin a o.bin od středu mapy, o.bin v metrech).
# Druh viz druh(). Příznaky: 1 přechod pro chodce, 2 bez čar (křižovatka, tramvaj), 4 na mostovce, 8 dlažba (jen druhy 0 až 2)
# Čára jde po směru jízdy; kde je připojovací pruh nebo lichý počet pruhů, tak, aby byl zvláštní pruh vpravo
import sys, os, json, gzip, pickle, math, struct, collections
import numpy as np, shapely
from shapely import wkb
from shapely.ops import substring, linemerge
from scipy.ndimage import distance_transform_edt as edt
d = sys.argv[1].rstrip('/') + '/'; VYD = sys.argv[3] if len(sys.argv) > 3 else '2026-12-16.0'; KES = os.environ.get('KES', '/tmp/silnice-kes2.pkl')
M, O = json.load(open(d + 'meta.json')), json.load(open((OKOLI := next(d + o for o in ('okoli3/', 'okoli/') if os.path.isdir(d + o))) + 'okoli.json')); SX, SZ, TL = M['SX'], M['SZ'], O['TL']; HX, HZ = SX / 2, SZ / 2
if not os.path.exists(KES):
    import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs
    b = lambda a: pc.field('bbox', a); s3 = fs.S3FileSystem(anonymous=True, region='us-west-2')
    t = ds.dataset(f'overturemaps-us-west-2/release/{VYD}/theme=transportation/type=segment', filesystem=s3, format='parquet').to_table(
        columns=['subtype', 'id', 'class', 'subclass', 'road_flags', 'road_surface', 'width_rules', 'access_restrictions', 'connectors', 'geometry'],
        filter=(b('xmin') < 14.73) & (b('xmax') > 14.20) & (b('ymin') < 50.20) & (b('ymax') > 49.92) & (pc.field('subtype') != 'water')).to_pylist()
    pickle.dump(t, open(KES, 'wb'))
t = pickle.load(open(KES, 'rb')); print('úseků', len(t))
pole = lambda a: np.c_[(a[:, 0] - M['X0']) * M['KX'], -(a[:, 1] - M['Y0']) * M['KY']]
car = lambda a: shapely.LineString(pole(shapely.get_coordinates(wkb.loads(a['geometry']))))

# ---------- vzdálenost k nejbližšímu domu ----------
W, H = (O['I1'] - O['I0']) * 1000, (O['J1'] - O['J0']) * 1000
domy = np.fromfile(sys.argv[2], 'u1').reshape(H, W // 8); ste = np.unpackbits(np.frombuffer(gzip.decompress(open(d + 'steny.bin', 'rb').read()), 'u1')).reshape(M['RZ'], -1)[:, :M['RX']]
VZD = {}
def vzd(x, z):
    """metry od bodu k domu (nejvýš 15), po dlaždicích 1 km"""
    o = np.full(len(x), 15.); I, J = np.floor(x / 1000).astype(int), np.floor(z / 1000).astype(int)
    for i, j in set(zip(I, J)):
        if not (O['I0'] <= i < O['I1'] and O['J0'] <= j < O['J1']): continue
        if (i, j) not in VZD:
            A = np.zeros((1040, 1040), 'u1'); a, b = (i - O['I0']) * 1000 - 24, (j - O['J0']) * 1000 - 20  # a dělitelné osmi
            j0, j1 = max(0, b), min(H, b + 1040); i0, i1 = max(0, a), min(W, a + 1048)
            q = np.zeros((1040, 1048), 'u1'); q[j0 - b:j1 - b, i0 - a:i1 - a] = np.unpackbits(domy[j0:j1, i0 // 8:i1 // 8], axis=1); A[:] = q[:, 4:1044]
            X, Z = i * 1000 - 20 + np.arange(1040) + .5, j * 1000 - 20 + np.arange(1040) + .5; u, v = np.floor(X + HX).astype(int), np.floor(Z + HZ).astype(int)
            mu, mv = (u >= 0) & (u < M['RX']), (v >= 0) & (v < M['RZ'])
            if mu.any() and mv.any(): A[np.ix_(mv, mu)] |= ste[np.ix_(v[mv], u[mu])]
            VZD[i, j] = np.minimum(edt(A == 0), 15).astype('f4') if A.any() else None
        m = (I == i) & (J == j)
        if VZD[i, j] is not None: o[m] = VZD[i, j][(z[m] - j * 1000 + 20).astype(int), (x[m] - i * 1000 + 20).astype(int)]
    return o
# mostovky v centru
mo = gzip.decompress(open(d + 'mosty.bin', 'rb').read()); nm = struct.unpack('<I', mo[:4])[0]; MOST = np.zeros(M['RX'] * M['RZ'], bool); MOST[np.frombuffer(mo, '<u4', nm, 4)] = True; MOST = MOST.reshape(M['RZ'], M['RX'])
if os.path.exists(d + 'vyrovnani.json'):                                 # konec mostovky, který zmizel pod vyrovnaným terénem, už silnici nenese
    os.environ['PO'] = '1'; av, sys.argv = sys.argv, ['', d]; import propady as PP; sys.argv = av; j_, i_ = np.nonzero(MOST); je_ = PP.zc(i_ + .5 - HX, j_ + .5 - HZ) > PP.D[j_, i_] - .05; MOST[j_[je_], i_[je_]] = False
def naMoste(h):
    """kde se kreslí kus silnice na mostě: 4 = na mostovce, 0 = na zemi; na přechodu obojí, jinak by mezi nimi zbyla mezera"""
    n = max(3, int(h.length / 2)); P = shapely.get_coordinates(shapely.line_interpolate_point(h, (np.arange(n) + .5) / n, normalized=True)); u, v = (P[:, 0] + HX).astype(int), (P[:, 1] + HZ).astype(int); ok = (P[:, 0] > -HX) & (u < M['RX']) & (P[:, 1] > -HZ) & (v < M['RZ']); m = np.zeros(n, bool); m[ok] = MOST[v[ok], u[ok]]
    return (4,) if m.mean() > .9 else (0, 4) if m.any() else (0,)

# ---------- šířky a druhy ----------
# jen odhad tam, kde počet pruhů neznáme: (obousměrná, jednosměrná)
SIR = dict(motorway=(12, 11), trunk=(13, 9.5), primary=(13, 8.5), secondary=(11, 7), tertiary=(8.5, 5.5), unclassified=(6, 4.5), residential=(6.5, 4.8), living_street=(5, 4.2), service=(4, 3.2))
TON = dict(motorway=4, trunk=4, primary=3, secondary=3, tertiary=2, unclassified=1, residential=1, living_street=1, service=0)
PRUH = dict(motorway=(3.6, 2.6), trunk=(3.4, 1.3), primary=(3.2, .8), secondary=(3.1, .8), tertiary=(3, .6))   # šířka pruhu a krajnice dohromady
def druh(tr, jed, n, aux):
    """0 příjezdová, 1 místní, 2 sběrná bez čar, 3 se středovou; 4 + typ hlavní, 17 + typ dálnice a okruh, 30 svodidla
    typ: 0 bez čar, 1 až 5 obousměrná se 2 až 6 pruhy, 6 až 9 jednosměrná se 2 až 5, 10 až 12 se 2 až 4 průběžnými a jedním připojovacím (vpravo)"""
    if tr < 2: return tr
    if jed: t = 0 if n < 2 else 9 + min(n - 2, 3) if aux and n > 2 else 4 + min(n, 5)
    else: t = 0 if n < 2 else min(n, 6) - 1
    return 2 + t if tr == 2 and t < 2 else (17 if tr == 4 else 4) + t
TRAM = shapely.STRtree([car(a) for a in t if a['class'] == 'tram']); KRIZ = [car(a) for a in t if a['subclass'] == 'crosswalk']
ZN = json.load(gzip.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pruhy.json.gz')))  # id úseku -> [od, do, značky OSM]
S, UZ = [], collections.defaultdict(list); zna = 0
def cislo(v):
    try: return float(str(v).split(';')[0].replace(',', '.').replace('m', ''))
    except ValueError: return None
def posun(q, jed, n, lw):
    """o kolik metrů vpravo od čáry v OSM je střed vozovky"""
    if not jed or n < 2 or ':' not in q.get('placement', ''): return 0.
    k, i = q['placement'].split(':'); i = cislo(i)
    if i is None or i > n: return 0.
    return (n / 2 - {'right_of': i, 'left_of': i - 1, 'middle_of': i - .5}.get(k, n / 2)) * lw
for a in t:
    c = a['class']
    if a['subtype'] != 'road' or c not in SIR: continue
    jed0 = any(r['access_type'] == 'denied' and (r['when'] or {}).get('heading') == 'backward' and not (r['when'] or {}).get('mode') and not r['between'] for r in a['access_restrictions'] or [])
    odb = a['subclass'] == 'link'; g0 = car(a); tr = TON[c]
    U_ = [u for u in ZN.get(a['id'], []) if (u[1] - u[0]) * g0.length > .5] or [[0, 1, {}]]; U_[0][0] = 0; U_[-1][1] = 1
    for x, y in zip(U_, U_[1:]): x[1] = y[0]
    F = [(r['between'] or [0, 1], r['values']) for r in a['road_flags'] or []]; sw = next((float(r['value']) for r in a['width_rules'] or [] if not r['between'] and 2.4 <= r['value'] <= 24), None)
    for cis, (p0, p1, q) in enumerate(U_):
        g = substring(g0, p0 * g0.length, p1 * g0.length)
        if g.length < .2: continue
        jed = jed0 or q.get('oneway') in ('yes', '-1'); n = cislo(q.get('lanes')); n = int(n) if n and 1 <= n <= 8 else None; lw, kr = PRUH.get(c, (2.9, .8)); w = SIR[c][jed]; zna += n is not None
        if odb: w = 5.2 if jed else 7
        if a['subclass'] in ('driveway', 'parking_aisle', 'alley'): w = min(w, 3.4)
        elif n:
            v = n * lw + kr
            if odb and n == 1: v = 5.2
            w = v if n > 2 or tr == 4 or jed and n > 1 else max(v, .8 * w) if not jed and n == 2 and tr > 1 else 4.4 if not jed and n == 1 and tr else max(v, w) if n == 2 else w
        ws = cislo(q.get('width')) or sw
        if ws and 2.4 <= ws <= 30: w = ws
        nn = n or (1 if jed else 2 if tr > 1 and w > 5.4 else 1); aux, oto = 0, False
        if jed and tr > 2 and nn > 2:
            L = q.get('turn:lanes', '').split('|')
            if len(L) == nn:
                if L[-1] in ('merge_to_left', 'slight_right'): aux = 1
                elif L[0] in ('merge_to_right', 'slight_left'): aux, oto = 1, True
        if not jed and nn in (3, 5):
            vp = cislo(q.get('lanes:forward')); oto = vp is not None and vp > nn // 2
        d_ = {x for x in (q.get('surface'),) if x}; dl = bool(d_ & {'sett', 'cobblestone', 'paving_stones', 'unhewn_cobblestone'}) if d_ else any(r['value'] == 'paving_stones' for r in a['road_surface'] or [])
        s = dict(c=c, jed=jed, dl=dl, w=w, n=nn, aux=aux, oto=oto, odb=odb, tr=tr, g=g, off=posun(q, jed, nn, lw), h=[], tap=[None, None])
        L = sorted({0., 1.} | {min(max((x - p0) / (p1 - p0), 0), 1) for (e, f), _ in F for x in (e, f)})
        for p, r in zip(L, L[1:]):
            m = p0 + (p + r) / 2 * (p1 - p0); v = [x for (e, f), y in F if e <= m <= f for x in y]
            if (r - p) * g.length < .3 or {'is_tunnel', 'is_under_construction', 'is_abandoned', 'is_indoor'} & set(v): continue
            s['h'].append((p * g.length, r * g.length, 'is_bridge' in v))
        i = len(S); S.append(s)
        if cis: UZ[a['id'], cis].append((i, 0.))
        if cis + 1 < len(U_): UZ[a['id'], cis + 1].append((i, g.length))
        for k in a['connectors'] or []:
            if p0 <= k['at'] <= p1: UZ[k['connector_id']].append((i, (k['at'] - p0) / (p1 - p0) * g.length))
print('silnic', len(S), 'známý počet pruhů', zna)
# protisměrné pásy se nesmí překrývat
ose = lambda s: s['g'].offset_curve(s['off']) if abs(s['off']) > .2 and s['g'].length > 2 else s['g']
# účelová cesta má v OSM osu těsně u pilíře Lanového mostu: (x, z pilíře, jak daleko má osa vést)
for x, z, r in ((6385, 2396, 5.5),):
    for s in S:
        if s['tr'] < 2 and s['g'].distance(shapely.Point(x, z)) < r:
            c = [(a, b) if (D := math.hypot(a - x, b - z)) >= r else (x + (a - x) / D * r, z + (b - z) / D * r) for a, b in s['g'].coords]; l = s['g'].length; s['g'] = shapely.LineString(c); l = s['g'].length / l; s['h'] = [(e * l, f * l, b) for e, f, b in s['h']]
# osa z OSM vede místy těsně u domu nebo jeho rohem: vozovka se odsune, nejvýš o 4 m, na koncích zůstane na místě; kde to nepomůže (průjezd domem), zůstane všude
odsun = 0
for s in S:
    L = s['g'].length
    if not s['tr'] or L < 8 or L > 4000: continue
    n = math.ceil(L / 2); t = np.linspace(0, L, n + 1); P = shapely.get_coordinates(shapely.line_interpolate_point(s['g'], t)); v = np.gradient(P, axis=0); v /= np.hypot(*v.T)[:, None] + 1e-9; N = np.c_[-v[:, 1], v[:, 0]]; hw = min(s['w'] / 2, 3.5) + .4; C0 = P + N * s['off']
    z0 = vzd(*C0.T); br = np.zeros(n + 1, bool)
    for e, f, b in s['h']: br |= b & (t >= e - 4) & (t <= f + 4)
    m = (z0 < hw) & ~br & ((np.abs(C0[:, 0]) > HX) | (np.abs(C0[:, 1]) > HZ))      # centrum je odladěné zvlášť
    if not m.any(): continue
    K_ = np.array(sorted(np.arange(-4, 4.1, .5), key=abs)); D_ = np.array([vzd(*(C0 + N * k).T) for k in K_]); ok_ = D_ >= hw; c = np.where(ok_.any(0), K_[ok_.argmax(0)], K_[(D_ - .05 * np.abs(K_)[:, None]).argmax(0)]); c[~m] = 0
    c[m & (D_.max(0) < 1.6)] = 0                                         # uvnitř domu
    sk = .22 * L / n; lim = np.minimum(t, L - t) * .22; hor = np.maximum(c, 0); dol = np.maximum(-c, 0)
    for q in (hor, dol):
        for i in range(1, n + 1): q[i] = max(q[i], q[i - 1] - sk)
        for i in range(n - 1, -1, -1): q[i] = max(q[i], q[i + 1] - sk)
    c = np.clip(hor - dol, -lim, lim); c[br] = 0; c = np.convolve(np.pad(c, 2, 'edge'), np.ones(5) / 5, 'valid'); c[0] = c[-1] = 0
    if np.abs(c).max() < .25: continue
    P2 = P + N * c[:, None]; kl = (np.abs(c) > .01) | np.r_[True, np.zeros(n - 1, bool), True]; T_ = sorted({0., L} | {float(x) for x in t[kl]} | {float(s['g'].project(shapely.Point(q))) for q in s['g'].coords}); X = [(float(np.interp(x, t, P2[:, 0])), float(np.interp(x, t, P2[:, 1]))) if abs(np.interp(x, t, c)) > .01 else s['g'].interpolate(x).coords[0] for x in T_]; g = shapely.LineString(X); k = g.length / L
    s['g'] = g; s['h'] = [(e * k, f * k, b) for e, f, b in s['h']]; s['kd'] = k; odsun += 1
for L_ in UZ.values(): L_[:] = [(i, a * S[i].get('kd', 1)) for i, a in L_]
print('odsunuto od domů', odsun)
for s in S: s['o'] = ose(s); s['o'] = s['g'] if s['o'].is_empty or s['o'].geom_type != 'LineString' else s['o']
def smer(g, at): a, b = g.interpolate(max(0, at - 3)), g.interpolate(at + 3); l = math.hypot(b.x - a.x, b.y - a.y) or 1; return (b.x - a.x) / l, (b.y - a.y) / l
# co už stojí na hotové konstrukci od kolegy (konstrukce.py), se na terén pod ní nekreslí; na posledních metrech, kde mostovka leží na zemi, silnice zůstává
CE = d + 'konstrukce-4/cesty.json'; odr = 0; KON = []
if os.path.exists(CE):
    KV = []; oko_ = {}
    def vyskaT(x, z):
        if abs(x) < HX and abs(z) < HZ: return None
        i, j = math.floor(x / 1000), math.floor(z / 1000); k = f'{i}_{j}'
        if k not in oko_:
            f = d + f'okoli-k3/{k}.d'; f = f if os.path.exists(f) else OKOLI + f'{k}.d'; oko_[k] = np.cumsum(np.frombuffer(gzip.decompress(open(f, 'rb').read()), '<i2', 2601, 4).reshape(51, 51), 1) / 10
        a, b = min((x / 1000 - i) * 50, 49.99), min((z / 1000 - j) * 50, 49.99); p, q = int(a), int(b); f, g = a - p, b - q; t_ = oko_[k]
        return (t_[q, p] * (1 - f) + t_[q, p + 1] * f) * (1 - g) + (t_[q + 1, p] * (1 - f) + t_[q + 1, p + 1] * f) * g
    if 'PP' in globals(): vyskaT = lambda x, z: None if abs(x) < HX and abs(z) < HZ else float(PP.zo(np.array([x]), np.array([z]))[0])
    MO_ = d + 'mosty-okoli.json'
    for b in json.load(open(CE)) + (json.load(open(MO_)) if os.path.exists(MO_) and not os.environ.get('BEZ_MO') else []):
        o = np.array(b['o']).reshape(-1, 3)
        for e, u in zip((0, -1), b['u']):
            if u: v = o[1 if e == 0 else -2] - o[e]; KON.append((o[e][0], o[e][1], math.atan2(v[1], v[0])))
        D_ = np.r_[0, np.cumsum(np.hypot(*np.diff(o[:, :2], axis=0).T))]; t_ = b.get('t')
        for i, (p, q) in enumerate(zip(o, o[1:])):
            m = (p + q) / 2; g_ = vyskaT(m[0], m[1]); kr = min((D_[i] + D_[i + 1]) / 2, D_[-1] - (D_[i] + D_[i + 1]) / 2)
            # u konců silnice kousek pokračuje pod mostovku nebo do výřezu, ať mezi nimi není mezera
            if b['i'] in 'PN' or t_ and t_[0] <= i < t_[1] and min(D_[i] - D_[t_[0]], D_[t_[1]] - D_[i + 1]) >= 5 or not t_ and g_ is not None and (m[2] - g_ > (.6 if kr > 12 else 1.5) or 'z' in b and g_ - m[2] > .4): KV.append((shapely.LineString([p[:2], q[:2]]), math.atan2(q[1] - p[1], q[0] - p[0])))
    KT = shapely.STRtree([k[0] for k in KV])
    for s in S:
        if not len(KT.query(s['o'], 'dwithin', 7)): continue
        N_ = max(1, round(s['g'].length / 2)); ven = []
        for i in range(N_):
            f = (i + .5) / N_; p = s['o'].interpolate(f, normalized=True); u = smer(s['o'], f * s['o'].length); a = math.atan2(u[1], u[0])
            ven.append(any(abs((KV[j][1] - a + math.pi / 2) % math.pi - math.pi / 2) < .35 for j in KT.query(p, 'dwithin', max(3, (s.get('w') or 0) * .35))))
        # krátký zbytek mezi dvěma odebranými kusy by na zemi zůstal jako flek
        i = 0
        while i < N_:
            j = i
            while j < N_ and ven[j] == ven[i]: j += 1
            if not ven[i] and i and j < N_ and (j - i) * s['g'].length / N_ < 14: ven[i:j] = [True] * (j - i)
            i = j
        if not any(ven): continue
        odr += sum(ven) * s['g'].length / N_; H_ = []
        for e, f, b in s['h']:
            i = 0
            while i < N_:
                j = i
                while j < N_ and ven[j] == ven[i]: j += 1
                a_, b_ = max(e, i * s['g'].length / N_), min(f, j * s['g'].length / N_)
                if not ven[i] and b_ > a_: H_.append((a_, b_, b))
                i = j
        s['h'] = H_
    print('na konstrukcích místo terénu m', round(odr))
PAS = [s for s in S if s['jed'] and s['tr'] > 2 and not s['odb']]; PT = shapely.STRtree([s['o'] for s in PAS])
def protejsi(s, at, mez=40):
    """nejbližší opačný pás: (vzdálenost, jeho úsek, bod na něm)"""
    p = s['o'].interpolate(at); u = smer(s['o'], at); o = None
    for j in PT.query(p, 'dwithin', mez):
        r = PAS[j]
        if r is s or r['tr'] != s['tr']: continue
        k = r['o'].project(p); q = r['o'].interpolate(k); v = smer(r['o'], k); D = p.distance(q)
        if u[0] * v[0] + u[1] * v[1] < -.9 and D > 1 and abs((q.x - p.x) * u[0] + (q.y - p.y) * u[1]) < .35 * D and (o is None or D < o[0]): o = (D, r, q)
    return o
zu = 0
for s in PAS:
    V_ = [protejsi(s, s['o'].length * f) for f in (.25, .5, .75)]; V_ = [v for v in V_ if v]
    if V_:
        D, r, _ = min(V_, key=lambda v: v[0]); m = s['w'] + r['w']
        if m / 2 > D - .5: s['w2'] = s['w'] * max(.72, (D - .5) * 2 / m); zu += 1
for s in PAS: s['w'] = s.pop('w2', s['w'])
print('pásy zúžené kvůli protisměru', zu, 'z', len(PAS))
# zúžení mezi domy
P, I = [], []
for i, s in enumerate(S):
    n = max(2, int(s['o'].length / 5)); P += [s['o'].interpolate((k + .5) / n, normalized=True).coords[0] for k in range(n)]; I += [i] * n
P, I = np.array(P), np.array(I); V = vzd(P[:, 0], P[:, 1]); zac = np.searchsorted(I, np.arange(len(S) + 1)); uz = 0
for i, s in enumerate(S):
    v = np.percentile(V[zac[i]:zac[i + 1]], 20); m = max(2.4, 2 * (v - (.9 if s['tr'] else .4)))
    if v > .8 and m < s['w']: s['w'] = m; uz += 1                      # v <= .8: průjezd domem, tam dům kryje všechno
    if s['w'] / s['n'] < 2.35: s['n'] = 1
    s['k'] = druh(s['tr'], s['jed'], s['n'], s['aux'])
print('zúženo', uz)
CARY = lambda k: k == 3 or 4 < k < 17 or 17 < k < 30
# místa bez čar: křižovatky a tramvajový pás; plynulé rozšíření tam, kde přibývá pruh
for s in S: s['bez'] = []
nab = 0
for L in UZ.values():
    L = [(i, at) for i, at in L if S[i]['tr']]; kon = lambda i, at: 1 if at < .1 or at > S[i]['g'].length - .1 else 2
    D = [i for i, at in L if at > S[i]['g'].length - .1 and S[i]['jed'] and S[i]['tr'] > 1]; B = [i for i, at in L if at < .1 and S[i]['jed'] and S[i]['tr'] > 1]
    for D_, B_ in ([(D, B)] if len(D) == 1 == len(B) else [([i for i in D if not S[i]['odb']], [i for i in B if not S[i]['odb']])]):
        if len(D_) == 1 == len(B_) and D_ != B_:
            a, b = S[D_[0]], S[B_[0]]
            if abs(a['w'] - b['w']) > .8: u, v, e = (a, b, 1) if a['w'] > b['w'] else (b, a, 0); u['tap'][e] = v; nab += 1
    if sum(kon(*q) for q in L) < 3: continue
    vel = sum(kon(*q) for q in L if S[q[0]]['tr'] > 1) > 2; dal = any(S[i]['c'] == 'motorway' or S[i]['c'] == 'trunk' for i, _ in L) and all(S[i]['jed'] for i, _ in L)
    for i, at in L:
        if not CARY(S[i]['k']) or dal and not S[i]['odb']: continue       # u nájezdů na dálnici čáry pokračují
        o = [S[j]['w'] for j, _ in L if j != i]; r = (max(o) if o else S[i]['w']) / 2 + (5 if vel else 1.5); S[i]['bez'].append((at - r, at + r))
print('rozšíření', nab)
# přechody
ST = shapely.STRtree([s['g'] for s in S]); np_ = 0
for s in S: s['pr'] = []
for h in KRIZ:
    for i in ST.query(h, 'intersects'):
        s = S[i]
        if not s['tr'] or s['c'] == 'motorway': continue
        q = h.intersection(s['g']); q = q if q.geom_type == 'Point' else q.centroid; at = s['g'].project(q)
        if all(abs(at - u) > 7 for u in s['pr']): s['pr'].append(at); np_ += 1
print('přechodů', np_)
if 'PP' in globals():
    nd = PP.naDesce(S)
    for n_, L_ in nd.items():
        H_ = []
        for e, f, b in S[n_]['h']:
            c = sorted({e, f} | {min(max(v, e), f) for w in L_ for v in w}); H_ += [(p, q, b or any(u <= (p + q) / 2 <= v for u, v in L_)) for p, q in zip(c, c[1:])]
        S[n_]['h'] = H_
    print('na mostovce, i když to data neříkají', len(nd), 'silnic', round(sum(b - a for L in nd.values() for a, b in L)), 'm')
V = collections.defaultdict(list)                                        # (druh, příznaky, půl šířky dm) -> čáry po směru
def oblast(s, p, q):
    """kus osy vozovky od p do q; kde pruh přibývá nebo mizí, po krocích: (od, do, půl šířky dm, posun, druh, otočit)"""
    L = [(p, q, None)]; G_ = s['g'].length
    for e in (0, 1):
        v = s['tap'][e]
        if v is None: continue
        D = min(30., G_ * (.45 if s['tap'][1 - e] is not None else .9)); N = max(2, round((s['w'] - v['w']) / .5)); O_ = []
        for a, b, x in L:
            h = [a, b] + [u for u in (D * i / N if e == 0 else G_ - D * i / N for i in range(N + 1)) if a < u < b]; h.sort()
            for a_, b_ in zip(h, h[1:]): m = (a_ + b_) / 2; m = m if e == 0 else G_ - m; O_.append((a_, b_, (v, (m // (D / N) + .5) / N) if m < D else x))
        L = O_
    for a, b, x in L:
        if x is None: yield a, b, s['w'], s['off'], s['k'], s['oto']
        else:
            v, f = x; l0, r0 = v['off'] - v['w'] / 2, v['off'] + v['w'] / 2; l1, r1 = s['off'] - s['w'] / 2, s['off'] + s['w'] / 2; l, r = l0 + (l1 - l0) * f, r0 + (r1 - r0) * f
            yield a, b, r - l, (l + r) / 2, v['k'] if v['tr'] == s['tr'] else s['k'], v['oto']
# mostovka vede po ose z OSM, vozovka na zemi bývá od ní posunutá (placement); před koncem mostovky se na ni na 45 m plynule stočí
KO_ = shapely.STRtree([shapely.Point(k[:2]) for k in KON])
def ohyb(g, a, b, off):
    if abs(off) < .4 or b - a < .5: return None
    N = max(1, math.ceil((b - a) / 3)); L, je = [], False
    for i in range(N + 1):
        t = a + (b - a) * i / N; p = g.interpolate(t); u = smer(g, t); w = math.atan2(u[1], u[0]); D = 45.
        for j in KO_.query(p, 'dwithin', 45):
            x, z, v = KON[j]; r = (v - w + math.pi / 2) % math.pi - math.pi / 2; q = (p.x - x) * u[0] + (p.y - z) * u[1]
            if abs(r) < .35 and abs((p.y - z) * u[0] - (p.x - x) * u[1]) < 3: D = min(D, 0 if (p.x - x) * math.cos(v) + (p.y - z) * math.sin(v) > 0 else abs(q))
        f = D / 45; f = f * f * (3 - 2 * f); je |= f < 1; L.append((p.x - u[1] * off * f, p.y + u[0] * off * f))
    return shapely.LineString(L) if je else None
for s in S:
    g = s['g']; R = {0., g.length}
    for p, q, _ in s['h']: R |= {p, q}
    for p, q in s['bez']: R |= {min(max(p, 0), g.length), min(max(q, 0), g.length)}
    for at in s['pr']: R |= {max(at - 2, 0), min(at + 2, g.length)}
    if CARY(s['k']): R |= {float(x) for x in np.arange(40, g.length - 20, 40)}
    R = sorted(R)
    for p, q in zip(R, R[1:]):
        if q - p < .05: continue
        m = (p + q) / 2; u = [b for e, f, b in s['h'] if e <= m <= f]
        if not u: continue
        for a, b, w, off, k, oto in oblast(s, p, q):
            h = substring(g, a, b)
            if abs(off) > .15 and h.length > .3:
                o = (len(KON) and ohyb(g, a, b, off)) or h.offset_curve(off)
                if o.geom_type == 'LineString' and not o.is_empty: h = o
            f = 0; most = naMoste(h) if u[0] else (0,)
            if any(abs(m - at) < 2 for at in s['pr']): f |= 1
            elif CARY(k) and (any(e < (a + b) / 2 < f_ for e, f_ in s['bez']) or len(TRAM.query(h.interpolate(.5, normalized=True), 'dwithin', 2.2 if s['n'] > 2 else 3.2))): f |= 2
            if s['dl'] and k < 3: f |= 8
            for m_ in most: V[k, f | m_, max(12, round(w * 5))].append(h.reverse() if oto else h)
# svodidla mezi pásy dálnic a okruhů
SV, VSE, ST_ = [], [s['g'] for s in S if s['tr'] and not (s['jed'] and s['tr'] == 4)], None; ST_ = shapely.STRtree(VSE)
for s in PAS:
    if s['tr'] < 4: continue
    L = []; G_ = s['o'].length; n = max(1, round(G_ / 12))
    def konec():
        global L
        if len(L) > 1: SV.append(shapely.LineString(L))
        L = []
    for i in range(n + 1):
        at = G_ * i / n; v = protejsi(s, at, 32); m = at / G_ * s['g'].length; ven = not any(e - .1 <= m <= f for e, f, _ in s['h'])
        if v is None or ven: konec(); continue
        D, r, q = v; p = s['o'].interpolate(at); mez = D - s['w'] / 2 - r['w'] / 2
        if not 1.4 < mez < 9 or (id(s) > id(r)): konec(); continue
        f = (s['w'] / 2 + mez / 2) / D; L.append((p.x + (q.x - p.x) * f, p.y + (q.y - p.y) * f))
    konec()
SV = [h for h in SV if not len(ST_.query(h, 'intersects'))]
for h in SV: V[30, 0, 6].append(h)
print('svodidla km', round(sum(h.length for h in SV) / 1000, 1))
K = []
for (k, f, hw), L in V.items():
    m = L if f & 1 else shapely.get_parts(linemerge(shapely.MultiLineString(L), directed=True)); K += [(k | f << 5, hw, g) for g in shapely.simplify(m, .12)]
pickle.dump(K, open('/tmp/silnice-kusy.pkl', 'wb')); print('kusů', len(K), sorted(collections.Counter(k & 31 for k, _, _ in K).items())); G = [g for *_, g in K]; T = shapely.STRtree(G)
def zapis(f, L, cx=0, cz=0, kr=.1):
    """L = [(kód, hw, body)]; řadí podle místa, ať se to dobře balí"""
    B = [(k, hw, np.round((b - [cx, cz]) / kr).astype(int)) for k, hw, b in L]; B = [(k, hw, b[np.r_[True, (np.diff(b, axis=0) != 0).any(1)]]) for k, hw, b in B]; B = [q for q in B if len(q[2]) > 1]
    B.sort(key=lambda q: (q[2][0, 1] // 1000, q[2][0, 0] * (1 if q[2][0, 1] // 1000 % 2 else -1), q[2][0, 1]));  # hadem, aby skoky byly malé
    A, pr = [], np.zeros(2, int)
    for *_, b in B: A.append(np.diff(np.r_[[pr], b], axis=0)); pr = b[0]
    u = lambda a: np.r_[a & 255, a >> 8].astype('u1').tobytes(); zz = lambda a: (a << 1) ^ (a >> 63); A = np.concatenate(A) if A else np.zeros((0, 2), int); assert not len(A) or zz(A).max() < 65536, f
    o = gzip.compress(struct.pack('<I', len(B)) + bytes(k & 31 for k, _, _ in B) + bytes(k >> 5 for k, _, _ in B) + bytes(h for _, h, _ in B) + u(np.array([len(b) for *_, b in B], int)) + u(zz(A[:, 0])) + u(zz(A[:, 1])), 9, mtime=0); open(f, 'wb').write(o); return len(o)
def vyrez(x0, z0, x1, z1, jen=None):
    R = shapely.box(x0, z0, x1, z1); L = []
    for i in T.query(R, 'intersects'):
        if jen and not jen(K[i]): continue
        for h in shapely.get_parts(shapely.intersection(G[i], R)):
            if h.geom_type == 'LineString': L.append((K[i][0], K[i][1], np.array(h.coords)))
    return L
if os.environ.get('BEZ_MO'): pickle.dump([{k: s.get(k) for k in ('c', 'jed', 'w', 'n', 'k', 'odb', 'tr', 'g', 'off', 'h', 'aux', 'oto')} for s in S], open(os.environ.get('OSY', '/tmp/S.pkl'), 'wb')) # osy pro vyrovnani.py a propady.py
V = d + 'silnice-8/'; os.makedirs(V, exist_ok=True)
print('centrum', zapis(V + 'c.bin', vyrez(-HX - 16, -HZ - 16, HX + 16, HZ + 16)))
b, mx = 0, 0
for k in O['d']:
    i, j = map(int, k.split('_')); n = zapis(f'{V}{k}.s', vyrez(i * 1000 - 16, j * 1000 - 16, i * 1000 + 1016, j * 1000 + 1016), i * 1000 + 500, j * 1000 + 500); b += n; mx = max(mx, n)
print('okolí', b, 'největší', mx)
U = shapely.union_all([shapely.box(int(a) * 1000, int(c) * 1000, int(a) * 1000 + 1000, int(c) * 1000 + 1000) for a, c in (k.split('_') for k in O['d'])]); L = collections.defaultdict(list)
for k, hw, g in K:
    if 2 <= k & 31 < 30 and U.intersects(g): L[2 if k & 31 < 4 else 4 if k & 31 < 17 else 17].append(shapely.intersection(g, U))
Q = []
for k, v in L.items():
    for g in shapely.get_parts(shapely.simplify(linemerge(shapely.MultiLineString([h for g in v for h in shapely.get_parts(g) if h.geom_type == 'LineString'])), 2.5)): Q.append((k, {2: 40, 4: 55, 17: 65}[k], np.array(g.coords)))
print('obzor', zapis(V + 'o.bin', Q, kr=1))
