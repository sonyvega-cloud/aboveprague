# Koleje podle OpenStreetMap (přes Overture Maps) -> praha-test/d/koleje.bin
# python3 koleje.py <složka d> [vydání Overture, jinak nejnovější]     potřebuje pyarrow, shapely, numpy
# Výstup (gzip JSON): [[druh, x, z, x, z, ...], ...] v metrech mapy; druh 0 tramvaj, 1 lanovka, 2 železnice,
# 3 železniční kolej mimo provoz, 4 tramvajová kolej, po které se nejezdí (výluka, nová trať před otevřením),
# 7 železniční tunel, 8 tramvaj v podjezdu a 9 úsek železnice na mostě (7 až 9 se nekreslí, jen říkají výšku); 6 je obrys nástupiště
import collections, gzip, heapq, json, math, sys
import numpy as np, pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs, shapely
from shapely import wkb

d = sys.argv[1].rstrip('/') + '/'
M = json.load(open(d + 'meta.json'))
s3 = fs.S3FileSystem(anonymous=True, region='us-west-2')
vyd = sys.argv[2] if len(sys.argv) > 2 else sorted(f.base_name for f in s3.get_file_info(fs.FileSelector('overturemaps-us-west-2/release/')))[-1]
W, H = M['SX'] / 2, M['SZ'] / 2
x0, x1, y0, y1 = M['X0'] - W / M['KX'] - .002, M['X0'] + W / M['KX'] + .002, M['Y0'] - H / M['KY'] - .002, M['Y0'] + H / M['KY'] + .002
b = lambda *a: pc.field('bbox', *a)
t = ds.dataset(f'overturemaps-us-west-2/release/{vyd}/theme=transportation/type=segment/', filesystem=s3, format='parquet').to_table(
    columns=['subtype', 'class', 'rail_flags', 'geometry'],
    filter=(b('xmin') < x1) & (b('xmax') > x0) & (b('ymin') < y1) & (b('ymax') > y0) & pc.field('subtype').isin(['rail', 'road'])).to_pylist()
pole = lambda a: np.c_[(a[:, 0] - M['X0']) * M['KX'], -(a[:, 1] - M['Y0']) * M['KY']]
body = lambda a: pole(np.array(wkb.loads(a['geometry']).coords))
MAPA = shapely.box(-W, -H, W, H)
rail, road = [a for a in t if a['subtype'] == 'rail'], [a for a in t if a['subtype'] == 'road']
print('Overture', vyd, 'kolejí', len(rail), 'ulic', len(road))

def bez(a, co):
    """geometrie bez úseků s danou vlastností (Overture ji udává podílem délky)"""
    g, L = shapely.LineString(body(a)), []
    for r in a['rail_flags'] or []:
        if co in r['values']: L.append(r['between'] or [0, 1])
    od, V = 0, []
    for p, q in sorted(L) + [[1, 1]]:
        if p > od: V.append(shapely.ops.substring(g, od, p, normalized=True))
        od = max(od, q)
    return [v for v in V if v.length > .5]

import shapely.ops
ma = lambda a, co: any(co in r['values'] for r in a['rail_flags'] or [])
OUT, MOST, POD, TUN = [], [], [], []
def pridej(druh, g):
    for h in shapely.get_parts(shapely.intersection(g, MAPA)):
        if h.geom_type == 'LineString' and h.length > .3: OUT.append([druh] + [round(float(v), 1) for p in h.coords for v in p])
for a in rail:
    druh = {'tram': 0, 'funicular': 1, 'standard_gauge': 2}.get(a['class'])
    if druh is None and a['class'] == 'unknown' and ma(a, 'is_disused'): druh = 3  # leží, ale nejezdí se; plánované, rozestavěné a snesené vynechat
    if druh is None: continue
    # tramvajové podjezdy mapa umí (terén je tam dole), Vyšehradský tunel kreslí tunel.js, železniční tunely jsou pod zemí
    pryc = druh != 0 or shapely.LineString(body(a)).distance(shapely.Point(-58, 2113)) < 30
    for g in bez(a, 'is_tunnel') if pryc else [shapely.LineString(body(a))]: pridej(druh, g)
    if not pryc:
        vse, po = shapely.LineString(body(a)), shapely.union_all(bez(a, 'is_tunnel'))
        POD += [h for h in shapely.get_parts(vse.difference(po.buffer(.01))) if h.geom_type == 'LineString' and h.length > 2]
    if druh > 1:
        vse, po = shapely.LineString(body(a)), shapely.union_all(bez(a, 'is_tunnel'))
        if druh == 2: TUN += [h for h in shapely.get_parts(vse.difference(po.buffer(.01))) if h.geom_type == 'LineString' and h.length > 2]
        po = shapely.union_all(bez(a, 'is_bridge'))
        MOST += [list(map(list, h.coords)) for h in shapely.get_parts(vse.difference(po.buffer(.01))) if h.geom_type == 'LineString' and h.length > 2]

# Kde je v OSM kolej a ulice jedna čára, má ji Overture jen mezi ulicemi. Volné konce kolejí se proto spojí po ulici,
# a to jen tam, kde opravdu jezdí linka PID (jízdní řády data.pid.cz) a kde na sebe směry navazují.
import csv, io, os, urllib.request, zipfile
kes = os.environ.get('KES', '/tmp/ok/'); os.makedirs(kes, exist_ok=True)
if not os.path.exists(kes + 'gtfs.zip'): urllib.request.urlretrieve('https://data.pid.cz/PID_GTFS.zip', kes + 'gtfs.zip')
ZI = zipfile.ZipFile(kes + 'gtfs.zip'); cti = lambda n: csv.DictReader(io.TextIOWrapper(ZI.open(n), 'utf-8-sig'))
tl = {r['route_id'] for r in cti('routes.txt') if r['route_type'] in ('0', '900')}; ts = {r['shape_id'] for r in cti('trips.txt') if r['route_id'] in tl}; SH = collections.defaultdict(list)
for r in cti('shapes.txt'):
    if r['shape_id'] in ts: SH[r['shape_id']].append((int(r['shape_pt_sequence']), float(r['shape_pt_lon']), float(r['shape_pt_lat'])))
PID = shapely.union_all([shapely.LineString(pole(np.array([q[1:] for q in sorted(v)]))).simplify(1) for v in SH.values() if len(v) > 1]).buffer(9)
T = [body(a) for a in rail if a['class'] == 'tram']
S = shapely.STRtree([shapely.LineString(g) for g in T])
k = lambda p: (round(p[0] * 10), round(p[1] * 10))
G, E = collections.defaultdict(list), {}
for a in road:
    g = body(a)
    for p, q in zip(g, g[1:]):
        w = math.dist(p, q); G[k(p)].append((k(q), w)); G[k(q)].append((k(p), w))
for g in T:
    for p, q in ((g[0], g[1]), (g[-1], g[-2])):
        if len(S.query(shapely.Point(p), 'dwithin', .15)) < 2: E[k(p)] = (p - q) / max(math.dist(p, q), .01)
sm = lambda p, q: (np.array(q) - p) / max(math.dist(p, q), .01)
hot = {}
for e, ven in E.items():
    Q, P = [(0, e, None)], {}
    while Q:
        dl, u, o = heapq.heappop(Q)
        if u in P: continue
        P[u] = o
        if u != e and u in E and dl > 1:
            c = [u]
            while P[c[-1]]: c.append(P[c[-1]])
            c = np.array(c[::-1]) / 10; g = shapely.LineString(c); uv = g.intersection(MAPA)
            if sm(c[0], c[1]) @ ven > .85 and abs(sm(c[-1], c[-2]) @ E[u]) > .85 and (uv.length < 1 or uv.intersection(PID).length / uv.length > .9):
                hot.setdefault(frozenset((e, u)), g); break
        if dl < 700:
            for v, w in G[u]:
                if v not in P: heapq.heappush(Q, (dl + w, v, u))
for g in sorted(hot.values(), key=lambda g: -g.length):
    print('  doplněno po ulici', round(g.length), 'm', [round(v) for v in g.coords[0]], [round(v) for v in g.coords[-1]]); pridej(0, g)

# OSM u nepoužívané koleje v Overture ztrácí, jestli je vlaková, nebo tramvajová; rozhodne, na co navazuje
cara = lambda q: shapely.LineString(list(zip(q[1::2], q[2::2])))
U0, U2 = (shapely.union_all([cara(q) for q in OUT if q[0] == i]) for i in (0, 2))
stare = [q for q in OUT if q[0] == 3]
if stare:
    KUS = shapely.get_parts(shapely.union_all([cara(q).buffer(.3) for q in stare]))
    for q in stare:
        g = cara(q); c = next(c for c in KUS if c.intersects(g))
        if c.distance(U0) < c.distance(U2) and c.distance(U0) < 30: q[0] = 4
# úseky bez výhybky mezi sebou spojit, ať výška podél trati drží pohromadě
SP = []
for druh in range(5):
    g = [shapely.LineString(list(zip(q[1::2], q[2::2]))) for q in OUT if q[0] == druh]
    if g: SP += [[druh] + [round(float(v), 1) for p in h.coords for v in p] for h in shapely.get_parts(shapely.line_merge(shapely.MultiLineString(g)))]
OUT = [q for q in SP if len(q) > 4]
dl = collections.Counter()
for q in OUT: dl[q[0]] += shapely.LineString(list(zip(q[1::2], q[2::2]))).length
print('délka v mapě (m)', {n: round(dl[i]) for i, n in enumerate(['tramvaj', 'lanovka', 'železnice', 'železnice mimo provoz', 'tramvaj bez provozu'])})
TUN = shapely.get_parts(shapely.line_merge(shapely.MultiLineString(TUN)))
for cis, g in [(7, g) for g in TUN] + [(9, shapely.LineString(g)) for g in MOST] + [(8, g) for g in POD]:
    for h in shapely.get_parts(g.intersection(MAPA)):
        if h.geom_type == 'LineString' and h.length > 1: OUT.append([cis] + [round(float(v), 1) for p in h.coords for v in p])
# nástupiště u vlakových kolejí; OSM má někde obrys dvakrát (celé a jen zvýšená část), stačí ten větší
V = shapely.union_all([cara(q) for q in OUT if q[0] in (2, 3)])
I = ds.dataset(f'overturemaps-us-west-2/release/{vyd}/theme=base/type=infrastructure/', filesystem=s3, format='parquet').to_table(
    columns=['source_tags', 'geometry'], filter=(b('xmin') < x1) & (b('xmax') > x0) & (b('ymin') < y1) & (b('ymax') > y0) & (pc.field('class') == 'platform')).to_pylist()
N = []
for a in I:
    g, tg = shapely.transform(wkb.loads(a['geometry']), pole), dict(a['source_tags'] or [])
    if g.geom_type == 'Polygon' and MAPA.contains(g) and g.distance(V) < 4 and ('ref' in tg or 'local_ref' in tg or tg.get('railway') == 'platform') and tg.get('tunnel') != 'yes' and g.area > 150: N.append(g)
N.sort(key=lambda g: -g.area); nast = []
for g in N:
    if all(g.intersection(h).area < .4 * g.area for h in nast): nast.append(g)
for g in nast: OUT.append([6] + [round(float(v), 1) for p in g.simplify(.15).exterior.coords for v in p])
print('nástupišť', len(nast), 'tunelů', len(TUN))
open(d + 'koleje.bin', 'wb').write(gzip.compress(json.dumps(OUT, separators=(',', ':')).encode(), 9, mtime=0))
