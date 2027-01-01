# Počty jízdních pruhů, šířky, řazení a povrch z OpenStreetMap -> pruhy.json.gz     python3 pruhy.py
# Overture je vynechává, proto se podle čísel cest z Overture dohledají v Daylight Map Distribution (OSM, ODbL; poslední vydání v1.58, pozdější změny v něm nejsou).
# Čte asi 16 GB z veřejného úložiště na S3 (kolem 6 minut), mezivýsledky v /tmp/dl/. Potřebuje pyarrow.
import pyarrow as pa, pyarrow.fs as fs, pyarrow.dataset as ds, pyarrow.parquet as pq, pyarrow.compute as pc, pickle, os, sys, json, gzip
from concurrent.futures import ProcessPoolExecutor
VYD = sys.argv[1] if len(sys.argv) > 1 else '2026-12-16.0'; TR = ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street', 'service']
s3 = lambda: fs.S3FileSystem(anonymous=True, region='us-west-2')
def cesty():
    if not os.path.exists('/tmp/way.pkl'):
        b = lambda a: pc.field('bbox', a)
        t = ds.dataset(f'overturemaps-us-west-2/release/{VYD}/theme=transportation/type=segment', filesystem=s3(), format='parquet').to_table(columns=['id', 'sources'],
            filter=(b('xmin') < 14.73) & (b('xmax') > 14.20) & (b('ymin') < 50.20) & (b('ymax') > 49.92) & (pc.field('subtype') == 'road') & pc.field('class').isin(TR)).to_pylist()
        pickle.dump({a['id']: [(int(s['record_id'].split('@')[0][1:]), s['between']) for s in a['sources'] if (s['record_id'] or '').startswith('w')] for a in t}, open('/tmp/way.pkl', 'wb'))
    return pickle.load(open('/tmp/way.pkl', 'rb'))
def soubor(p):
    u = '/tmp/dl/' + os.path.basename(p) + '.pkl'
    if os.path.exists(u): return
    ids = pa.array(sorted({w for v in cesty().values() for w, _ in v}), pa.int64()); f = pq.ParquetFile(s3().open_input_file(p), pre_buffer=True); o = []
    for g in range(f.metadata.num_row_groups):
        m = pc.is_in(f.read_row_group(g, columns=['id'])['id'], ids)
        if pc.any(m).as_py(): o += [(a['id'], dict(a['tags'])) for a in f.read_row_group(g, columns=['id', 'tags']).filter(m).to_pylist()]
    pickle.dump(o, open(u, 'wb'))
if __name__ == '__main__':
    W = cesty(); os.makedirs('/tmp/dl', exist_ok=True); F = [w.path for w in s3().get_file_info(fs.FileSelector('daylight-openstreetmap/parquet/osm_features/release=v1.58/type=way'))]
    with ProcessPoolExecutor(5) as x: list(x.map(soubor, F))
    T = {}; [T.update(dict(pickle.load(open('/tmp/dl/' + os.path.basename(p) + '.pkl', 'rb')))) for p in F]; CO = ('lanes', 'lanes:forward', 'turn:lanes', 'placement', 'width', 'surface', 'oneway'); O = {}; n = 0
    for i, L in W.items():
        # kde značky nejsou, je tam prázdno; úseky jdou po sobě
        q = sorted([*(b or [0, 1]), {k: T[w][k] for k in CO if k in T.get(w, {}) and not (k == 'oneway' and T[w][k] == 'no')}] for w, b in L); q = [[round(a, 6), round(b, 6), z] for a, b, z in q]; n += any(w in T for w, _ in L)
        if any(z for *_, z in q): O[i] = q
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pruhy.json.gz'), 'wb').write(gzip.compress(json.dumps(O, separators=(',', ':')).encode(), 9, mtime=0)); print('úseků', len(W), 'nalezeno', n, 'se značkami', len(O))
