#!/usr/bin/env python3
"""Složí dopravu pro mapu celé Prahy z jízdních řádů PID (GTFS, ROPID, CC BY 4.0).
Použití: python3 -I doprava.py PID_GTFS.zip praha-test/d
Vznikne složka d/dop: zastavky.bin (zastávky a seznam linek, stahuje se hned), site.bin (čáry sítí, až se vrstva
zapne) a l/<linka>.bin (řády, čísla spojů a trasy jedné linky, až si o ni člověk řekne). Vše JSON v gzipu."""
import csv, gzip, hashlib, io, json, math, os, sys, zipfile
from collections import Counter, defaultdict
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

Z = zipfile.ZipFile(sys.argv[1]); KAM = sys.argv[2]
M = json.load(open(os.path.join(KAM, 'meta.json')))
SX, SZ = M['SX'] / 2, M['SZ'] / 2                     # podrobné centrum
OB = (-13950, 19950, -10950, 15950)                   # celá mapa (dlaždice okolí), sem se ořezávají trasy
DNES = datetime.now(ZoneInfo('Europe/Prague')).date()
DRUH = {'0': 'tram', '1': 'metro', '2': 'vlak', '3': 'bus', '4': 'lod', '7': 'lan', '11': 'bus'}

JMENA = {'Praha Masarykovo nádr.': 'Praha Masarykovo nádraží'}

def cti(n): return csv.DictReader(io.TextIOWrapper(Z.open(n), 'utf-8-sig'))
def xz(la, lo): return (float(lo) - M['X0']) * M['KX'], -(float(la) - M['Y0']) * M['KY']
def vm(x, z): return OB[0] < x < OB[1] and OB[2] < z < OB[3]
def vc(x, z): return abs(x) < SX and abs(z) < SZ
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

# zastávky v Praze (zone_region_type 1 je hlavní město)
st = {}
for s in cti('stops.txt'):
    if not s['stop_lat'] or s['stop_id'][0] == 'T': continue   # T jsou průjezdné body vlaků, ne zastávky
    x, z = xz(s['stop_lat'], s['stop_lon'])
    if s['zone_region_type'] == '1' and vm(x, z) and s.get('location_type', '0') in ('', '0'): st[s['stop_id']] = (JMENA.get(s['stop_name'], s['stop_name']), x, z, s.get('wheelchair_boarding', ''))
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
    q.sort(); L = linky.setdefault(r['route_id'], {'id': r['route_id'], 'n': r['route_short_name'], 'd': dr, 'j': r['route_long_name'], 'c': r.get('route_color', ''), 'i': len(linky)})
    zs = []; kon = 0
    for n, sid, c, ne in q:
        u = uzel(sid, dr); u['l'].add(L['i'])
        if n != konec[t] and not ne: zs.append((u['i'], c))
        elif zs: kon = (u['i'], c - zs[0][1])   # konečná v mapě: odsud už nic nejede, ale vůz k ní dojede
    if not zs: continue
    t0 = zs[0][1]; v = (L['i'], T[t]['trip_headsign'], tuple((a, c - t0) for a, c in zs), kon, t0 - zac[t][1], int(T[t].get('direction_id') or 0), T[t].get('shape_id', ''))
    jizdy[vzory.setdefault(v, len(vzory))][T[t]['service_id']].append((t0, int(t.split('_')[1]) if t.split('_')[1].isdigit() else 0)); L['p'] = t.split('_')[0]
    if T[t].get('shape_id'): tvary[(L['i'], T[t].get('direction_id', '0'))][T[t]['shape_id']] += len(sl[T[t]['service_id']])

# značka patří na skutečné nástupiště nejblíž středu zastávky, jen metro má střed stanice
for u in seznam:
    u['x'] /= u['c']; u['z'] /= u['c']; p = [st[s] for s in sorted(u['s']) if not s.split('Z')[-1].startswith('10')]
    if p: _, u['x'], u['z'], _ = min(p, key=lambda q: (math.hypot(q[1] - u['x'], q[2] - u['z']), q[1]))
# pořadí je stálé a centrum první, aby odkazy #zastavka-jmeno vedly pořád stejně
seznam.sort(key=lambda u: (not vc(u['x'], u['z']), u['n'], math.hypot(u['x'], u['z']))); POR_Z = {u['i']: i for i, u in enumerate(seznam)}
POR = ['metro', 'tram', 'vlak', 'lod', 'lan', 'bus']
Ls = sorted(linky.values(), key=lambda l: (POR.index(l['d']), len(l['n']), l['n'], l['id'])); POR_L = {l['i']: i for i, l in enumerate(Ls)}; Ld = {l['i']: l['d'] for l in Ls}

# čáry linek: nejčastější tvar v každém směru, oříznutý na mapu a zjednodušený
chci = {c.most_common(1)[0][0]: k[0] for k, c in tvary.items()}; vse = {v[6] for v in vzory}; body = defaultdict(list)
for s in cti('shapes.txt'):
    if s['shape_id'] in vse: body[s['shape_id']].append((int(s['shape_pt_sequence']), *xz(s['shape_pt_lat'], s['shape_pt_lon'])))
def zjed(p, e):
    if len(p) < 3: return p
    kon = [(0, len(p) - 1)]; nech = {0, len(p) - 1}
    while kon:
        a, b = kon.pop(); (ax, az), (bx, bz) = p[a], p[b]; l = math.hypot(bx - ax, bz - az); n = 0; j = 0
        for i in range(a + 1, b):
            d = abs((p[i][0] - ax) * (bz - az) - (p[i][1] - az) * (bx - ax)) / l if l > .01 else math.hypot(p[i][0] - ax, p[i][1] - az)
            if d > n: n, j = d, i
        if n >= e: nech.add(j); kon += [(a, j), (j, b)]
    return [p[i] for i in sorted(nech)]
def orez(p, uv):
    """Kusy čáry uvnitř výřezu uv, dotažené až na jeho okraj."""
    usek = []; kusy = []
    for i, b in enumerate(p):
        if i and uv(*p[i - 1]) != uv(*b):
            a = p[i - 1]; lo, hi = 0, 1
            for _ in range(20):
                m = (lo + hi) / 2
                if uv(a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m) == uv(*a): lo = m
                else: hi = m
            usek.append((a[0] + (b[0] - a[0]) * lo, a[1] + (b[1] - a[1]) * lo))
        if uv(*b): usek.append(b)
        elif usek:
            if len(usek) > 1: kusy.append(usek)
            usek = []
    if len(usek) > 1: kusy.append(usek)
    return kusy
def plo(k, e=1.5, d=1): return [round(c, d) if d else round(c) for b in zjed(k, e) for c in b]
cary = defaultdict(list); cesty = {}; stred = defaultdict(list); useky = {}
for sh, p in body.items():
    p = [b[1:] for b in sorted(p)]; kusy = orez(p, vm); cesty[sh] = [c for k in kusy for c in plo(k, d=0)]
    if sh in chci:
        i = chci[sh]; cary[i] += [plo(k, d=0) for k in kusy]; stred[i] += [plo(k) for k in orez(p, vc)]
        if Ld[i] == 'tram':   # síť tramvají mimo centrum bez opakování; v centru jsou skutečné koleje
            for k in kusy:
                for a, b in zip(k, k[1:]):
                    a, b = ((round(c[0]), round(c[1])) for c in (a, b))
                    if a != b and not (vc(*a) and vc(*b)): useky[min(a, b), max(a, b)] = 1
def spoj_useky(u):
    """Jednotlivé úsečky poskládá do co nejdelších čar."""
    so = defaultdict(set)
    for a, b in u: so[a].add(b); so[b].add(a)
    ven = []
    for zac in sorted(so, key=lambda q: (len(so[q]) == 2, q)):
        while so[zac]:
            p = [zac]
            while so[p[-1]]:
                a = p[-1]; b = min(so[a]); so[a].discard(b); so[b].discard(a); p.append(b)
                if len(so[b]) != 1: break
            ven.append(p)
    return ven

# tunely metra (praha-test/metro.js) počítají s čárou A a B od západu, C od severu; pořadí směrů v PID se mění
for l in linky.values():
    if l['d'] == 'metro': cary[l['i']].sort(key=lambda u: u[1] if l['n'] == 'C' else u[0])

# služby se stejnými dny sloučit
dny = [DNES + timedelta(i) for i in range(-1, 41)]
posl = datetime.strptime(next(cti('feed_info.txt'))['feed_end_date'], '%Y%m%d').date()   # dál už řády nejsou úplné
dny = [d for d in dny if d <= posl]; mas = {}
def maska(s): return mas.setdefault(tuple(int(d in sl[s]) for d in dny), len(mas))
PL = defaultdict(lambda: {'j': [], 'n': [], 'c': [], 's': {}})
for v, i in vzory.items():
    po = defaultdict(list)
    for s, c in jizdy[i].items(): po[maska(s)] += c
    casy = []; cis = []
    for m, c in sorted(po.items()):
        c.sort(); h = [a for a, _ in c]; casy.append([m, h[0]] + [b - a for a, b in zip(h, h[1:])]); cis.append([b for _, b in c])
    o = PL[v[0]]; o['n'].append(cis)
    if v[6] and v[6] not in o['s']: o['s'][v[6]] = len(o['c']); o['c'].append(cesty.get(v[6], []))
    o['j'].append([POR_L[v[0]], v[1], [x for a in v[2] for x in (POR_Z[a[0]], a[1])], casy, [POR_Z[v[3][0]], v[3][1]] if v[3] else 0, v[4], v[5], o['s'].get(v[6], -1)])

# tunely metra (praha-test/metro.js) počítají s čárou A a B od západu, C od severu; pořadí směrů v PID se mění
for l in Ls:
    if l['d'] == 'metro': stred[l['i']].sort(key=lambda u: u[1] if l['n'] == 'C' else u[0])
D = {'od': str(dny[0]), 'do': str(posl), 'slozeno': str(DNES), 'okno': OB, 'dny': [''.join(map(str, m)) for m in mas],
     'zast': [[u['n'], round(u['x'], 1), round(u['z'], 1), [d for d in POR if d in u['d']], sorted(POR_L[i] for i in u['l'])] for u in seznam],
     # u metra jsou v seznamu i čáry v centru, staví se podle nich tunely
     'linky': [[l['n'], l['d'], l['j'], l['c'], stred[l['i']] if l['d'] == 'metro' else [], l['id']] for l in Ls]}
D['v'] = hashlib.sha1(json.dumps(D).encode()).hexdigest()[:10]   # řády linky patří jen ke stejnému seznamu zastávek
SI = {'v': D['v'], 'tram': [plo(k, 2.5, 0) for k in spoj_useky(useky)], 'l': {POR_L[i]: c for i, c in cary.items() if Ld[i] in ('metro', 'vlak', 'lan', 'lod')}}
pocty = Counter(d for u in D['zast'] for d in u[3]); print('zastávky', len(D['zast']), dict(pocty)); print('linky', Counter(l['d'] for l in Ls)); print('spojů', len(seq), 'vzorů', len(vzory), 'platí do', posl)
# kontrola: špatná nebo prázdná data nepustit na web
assert pocty['metro'] >= 50 and pocty['tram'] >= 220 and pocty['bus'] >= 800 and len(seq) > 30000 and posl >= DNES + timedelta(3), 'data nevypadají v pořádku'
KAM = os.path.join(KAM, 'dop'); os.makedirs(os.path.join(KAM, 'l'), exist_ok=True); soub = {'zastavky': D, 'site': SI}
for l in Ls: o = PL[l['i']]; soub['l/' + l['id']] = {'v': D['v'], 'p': l.get('p', ''), 'u': cary[l['i']], 'j': o['j'], 'n': o['n'], 'c': o['c']}
for f in os.listdir(os.path.join(KAM, 'l')):
    if 'l/' + f[:-4] not in soub: os.remove(os.path.join(KAM, 'l', f))
vel = {}
for n, o in soub.items():
    b = gzip.compress(json.dumps(o, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0); open(os.path.join(KAM, n + '.bin'), 'wb').write(b); vel[n] = len(b)
q = sorted(v for n, v in vel.items() if n[1] == '/'); print('zastavky', vel['zastavky'], 'site', vel['site'], 'linky', len(q), 'souborů', sum(q), 'B, střed', q[len(q) // 2], 'nejvíc', q[-1])
