#!/usr/bin/env python3
"""Složí dopravu pro mapu Prahy z jízdních řádů PID (GTFS, ROPID, CC BY 4.0).
Použití: python3 -I doprava.py PID_GTFS.zip praha-test/d
Vznikne doprava.bin (zastávky, linky, čáry) a odjezdy.bin (jízdní řády), obojí JSON v gzipu."""
import csv, gzip, io, json, math, os, sys, zipfile
from collections import Counter, defaultdict
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

Z = zipfile.ZipFile(sys.argv[1]); KAM = sys.argv[2]
M = json.load(open(os.path.join(KAM, 'meta.json')))
SX, SZ = M['SX'] / 2, M['SZ'] / 2
DNES = datetime.now(ZoneInfo('Europe/Prague')).date()
DRUH = {'0': 'tram', '1': 'metro', '2': 'vlak', '3': 'bus', '4': 'lod', '7': 'lan', '11': 'bus'}

JMENA = {'Praha Masarykovo nádr.': 'Praha Masarykovo nádraží'}

def cti(n): return csv.DictReader(io.TextIOWrapper(Z.open(n), 'utf-8-sig'))
def xz(la, lo): return (float(lo) - M['X0']) * M['KX'], -(float(la) - M['Y0']) * M['KY']
def vm(x, z, o=0): return abs(x) < SX + o and abs(z) < SZ + o
def cas(s): h, m, v = s.split(':'); return int(h) * 60 + int(m)

# které služby kdy jedou
sl = defaultdict(set)
for c in cti('calendar.txt'):
    a, b = (datetime.strptime(c[k], '%Y%m%d').date() for k in ('start_date', 'end_date'))
    dny = [c[k] == '1' for k in ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')]
    d = max(a, DNES - timedelta(1))
    while d <= min(b, DNES + timedelta(40)):
        if dny[d.weekday()]: sl[c['service_id']].add(d)
        d += timedelta(1)
for c in cti('calendar_dates.txt'):
    d = datetime.strptime(c['date'], '%Y%m%d').date()
    if DNES - timedelta(1) <= d <= DNES + timedelta(40):
        (sl[c['service_id']].add if c['exception_type'] == '1' else sl[c['service_id']].discard)(d)

# zastávky v mapě
st = {}
for s in cti('stops.txt'):
    if not s['stop_lat'] or s['stop_id'][0] == 'T': continue   # T jsou průjezdné body vlaků, ne zastávky
    x, z = xz(s['stop_lat'], s['stop_lon'])
    if vm(x, z, -5) and s.get('location_type', '0') in ('', '0'): st[s['stop_id']] = (JMENA.get(s['stop_name'], s['stop_name']), x, z, s.get('wheelchair_boarding', ''))
R = {r['route_id']: r for r in cti('routes.txt')}
T = {t['trip_id']: t for t in cti('trips.txt') if sl.get(t['service_id'])}

# jízdy: jen zastávky v mapě, poslední zastávka spoje není odjezd
seq = defaultdict(list); konec = {}; zac = {}
for s in cti('stop_times.txt'):
    t = s['trip_id']
    if t not in T: continue
    n = int(s['stop_sequence'])
    if t not in konec or n > konec[t]: konec[t] = n
    if t not in zac or n < zac[t][0]: zac[t] = (n, cas(s['departure_time']))
    if s['stop_id'] in st: seq[t].append((n, s['stop_id'], cas(s['departure_time']), s.get('pickup_type', '0') == '1'))

uzly = {}; seznam = []; vzory = {}; jizdy = defaultdict(lambda: defaultdict(list)); linky = {}; tvary = defaultdict(Counter); tvL = defaultdict(set)
def uzel(sid, dr):
    # stejné jméno blízko sebe je jedna zastávka
    n, x, z, _ = st[sid]
    for u in uzly.setdefault(n, []):
        if math.hypot(u['x'] / u['c'] - x, u['z'] / u['c'] - z) < 350: break
    else: u = {'n': n, 'x': 0, 'z': 0, 'c': 0, 's': set(), 'i': len(seznam), 'd': set(), 'l': set(), 'w': {}}; uzly[n].append(u); seznam.append(u)
    if sid not in u['s']: u['s'].add(sid); u['x'] += x; u['z'] += z; u['c'] += 1
    u['d'].add(dr); return u
for t, q in seq.items():
    r = R[T[t]['route_id']]; dr = DRUH.get(r['route_type'])
    if not dr: continue
    q.sort(); L = linky.setdefault(r['route_id'], {'n': r['route_short_name'], 'd': dr, 'j': r['route_long_name'], 'c': r.get('route_color', ''), 'i': len(linky)})
    zs = []; kon = 0
    for n, sid, c, ne in q:
        u = uzel(sid, dr); u['l'].add(L['i'])
        if n != konec[t] and not ne: zs.append((u['i'], c))
        elif zs: kon = (u['i'], c - zs[0][1])   # konečná v mapě: odsud už nic nejede, ale vůz k ní dojede
    if not zs: continue
    t0 = zs[0][1]; v = (L['i'], T[t]['trip_headsign'], tuple((a, c - t0) for a, c in zs), kon, t0 - zac[t][1], int(T[t].get('direction_id') or 0), T[t].get('shape_id', ''))
    jizdy[vzory.setdefault(v, len(vzory))][T[t]['service_id']].append((t0, int(t.split('_')[1]) if t.split('_')[1].isdigit() else 0)); L['p'] = t.split('_')[0]
    if T[t].get('shape_id'): tvary[(L['i'], T[t].get('direction_id', '0'))][T[t]['shape_id']] += len(sl[T[t]['service_id']])

# čáry linek: nejčastější tvar v každém směru, oříznutý na mapu a zjednodušený
chci = {c.most_common(1)[0][0]: k[0] for k, c in tvary.items()}; vse = {v[6] for v in vzory}; body = defaultdict(list)
for s in cti('shapes.txt'):
    if s['shape_id'] in vse: body[s['shape_id']].append((int(s['shape_pt_sequence']), *xz(s['shape_pt_lat'], s['shape_pt_lon'])))
def zjed(p, e):
    if len(p) < 3: return p
    (ax, az), (bx, bz) = p[0], p[-1]; l = math.hypot(bx - ax, bz - az); n = 0; j = 0
    for i in range(1, len(p) - 1):
        d = abs((p[i][0] - ax) * (bz - az) - (p[i][1] - az) * (bx - ax)) / l if l > .01 else math.hypot(p[i][0] - ax, p[i][1] - az)
        if d > n: n, j = d, i
    return [p[0], p[-1]] if n < e else zjed(p[:j + 1], e)[:-1] + zjed(p[j:], e)
cary = defaultdict(list); cesty = {}
for sh, p in body.items():
    p.sort(); usek = []; a = None; kusy = []
    for _, x, z in p + [(0, 1e9, 1e9)]:
        if a and vm(*a) != vm(x, z) and x < 1e8:   # dotáhnout až na okraj
            lo, hi = 0, 1
            for _ in range(20):
                m = (lo + hi) / 2
                if vm(a[0] + (x - a[0]) * m, a[1] + (z - a[1]) * m) == vm(*a): lo = m
                else: hi = m
            h = (a[0] + (x - a[0]) * lo, a[1] + (z - a[1]) * lo); usek.append(h)
        if vm(x, z): usek.append((x, z))
        elif usek:
            if len(usek) > 1: kusy.append([round(c, 1) for b in zjed(usek, 1.5) for c in b])
            usek = []
        a = (x, z)
    if sh in chci: cary[chci[sh]] += kusy
    cesty[sh] = [round(c) for k in kusy for c in k]

# tunely metra (praha-test/metro.js) počítají s čárou A a B od západu, C od severu; pořadí směrů v PID se mění
for l in linky.values():
    if l['d'] == 'metro': cary[l['i']].sort(key=lambda u: u[1] if l['n'] == 'C' else u[0])

# služby se stejnými dny sloučit
dny = [DNES + timedelta(i) for i in range(-1, 41)]
posl = datetime.strptime(next(cti('feed_info.txt'))['feed_end_date'], '%Y%m%d').date()   # dál už řády nejsou úplné
dny = [d for d in dny if d <= posl]; mas = {}
def maska(s): return mas.setdefault(tuple(int(d in sl[s]) for d in dny), len(mas))
J = []; CIS = []; ci = {}
for v, i in vzory.items():
    po = defaultdict(list)
    for s, c in jizdy[i].items(): po[maska(s)] += c
    casy = []; cis = []
    for m, c in po.items():
        c.sort(); h = [a for a, _ in c]; casy.append([m, h[0]] + [b - a for a, b in zip(h, h[1:])]); cis.append([b for _, b in c])
    CIS.append(cis)
    if v[6] and v[6] not in ci: ci[v[6]] = len(ci)
    J.append([v[0], v[1], [x for a in v[2] for x in a], casy, list(v[3]) if v[3] else 0, v[4], v[5], ci.get(v[6], -1)])

# značka patří na skutečné nástupiště nejblíž středu zastávky, jen metro má střed stanice
for u in seznam:
    u['x'] /= u['c']; u['z'] /= u['c']; p = [st[s] for s in u['s'] if not s.split('Z')[-1].startswith('10')]
    if p: _, u['x'], u['z'], _ = min(p, key=lambda q: (math.hypot(q[1] - u['x'], q[2] - u['z']), q[1]))
POR = ['metro', 'tram', 'vlak', 'lod', 'lan', 'bus']
Ls = sorted(linky.values(), key=lambda a: a['i'])
D = {'od': str(dny[0]), 'do': str(posl), 'slozeno': str(DNES),
     'zast': [[u['n'], round(u['x'], 1), round(u['z'], 1), [d for d in POR if d in u['d']], sorted(u['l'])] for u in seznam],
     'linky': [[l['n'], l['d'], l['j'], l['c'], cary[l['i']]] for l in Ls]}
O = {'od': str(dny[0]), 'dny': [''.join(map(str, m)) for m in mas], 'j': J, 'c': [cesty.get(s, []) for s in ci]}
N = {'p': [l.get('p', '') for l in Ls], 'n': CIS}
pocty = Counter(d for u in D['zast'] for d in u[3]); print('zastávky', len(D['zast']), dict(pocty)); print('linky', Counter(l['d'] for l in Ls)); print('spojů', sum(map(len, seq.values())) and len(seq), 'vzorů', len(J), 'platí do', posl)
# kontrola: špatná nebo prázdná data nepustit na web
assert pocty['metro'] >= 12 and pocty['tram'] >= 60 and len(seq) > 5000 and posl >= DNES + timedelta(3), 'data nevypadají v pořádku'
for n, o in (('doprava', D), ('odjezdy', O), ('spoje', N)):
    b = gzip.compress(json.dumps(o, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0); open(os.path.join(KAM, n + '.bin'), 'wb').write(b); print(n, len(b))
