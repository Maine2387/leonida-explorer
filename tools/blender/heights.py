"""Bakes assets/heights.json: real heights for buildings that copy a real Miami building, and the towers on them.

blender -b --factory-startup -P tools/blender/heights.py -- <gtadb landmarks.json> <work folder> assets [sheet.png]
Which building copies which, and where it stands: GTADB (CC BY 4.0). Heights: Miami-Dade County's Building Footprint 2D
2017 layer, laser scanned in 2015, published "as is". Tower shapes: roof lines on Open GTA 6 Map's tiles (CC BY 4.0).
Run it again after footprints.py: heights are stored per outline. Downloads are kept in the work folder.
"""
import sys, os, json, math, gzip, re, struct, statistics, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import OpenImageIO as oiio
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from outlines import outline, dp, square
marks_file, work, out = sys.argv[sys.argv.index('--') + 1:][:3]; sheet = (sys.argv[sys.argv.index('--') + 4:] or [None])[0]
os.makedirs(work, exist_ok=True); L = json.load(open(marks_file))

# --- the county's measured buildings around every matched place
SERVICE = 'https://services.arcgis.com/8Pc9XBTAsYuxx9Ny/arcgis/rest/services/BuildingFootprint2D2017_gdb/FeatureServer/0/query'
places = [(k, v) for k, v in L.items() if v[4] and len(v[1]) == 2 and 25.1 < v[4][0] < 25.98 and -80.9 < v[4][1] < -80.0]
def county(part):
    res, off = {}, 0
    while True:
        q = dict(f='json', where='HEIGHT>0', geometry=json.dumps({'points': [[v[4][1], v[4][0]] for _, v in part], 'spatialReference': {'wkid': 4326}}), geometryType='esriGeometryMultipoint', inSR=4326, distance=60,
                 units='esriSRUnit_Meter', spatialRel='esriSpatialRelIntersects', outFields='OBJECTID,HEIGHT', returnGeometry='true', outSR=4326, geometryPrecision=6, resultOffset=off, resultRecordCount=2000)
        d = json.load(urllib.request.urlopen(SERVICE, urllib.parse.urlencode(q).encode(), timeout=60))
        if 'error' in d: raise SystemExit(d['error'])
        for f in d['features']: res[f['attributes']['OBJECTID']] = [f['attributes']['HEIGHT'] * .3048, f['geometry']['rings'][0]]
        if not d.get('exceededTransferLimit'): return res
        off += len(d['features'])
store = work + '/county.json'
if not os.path.exists(store):
    got = {}
    with ThreadPoolExecutor(6) as ex:
        for r in ex.map(county, [places[i:i + 40] for i in range(0, len(places), 40)]): got.update(r)
    json.dump(list(got.values()), open(store, 'w'))
COUNTY = json.load(open(store))

def area(r): return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1]))) / 2
def inside(x, y, r):
    c = False
    for (a, b), (p, q) in zip(r, r[-1:] + r[:-1]):
        if (b > y) != (q > y) and x < (p - a) * (y - b) / (q - b) + a: c = not c
    return c
def gap(x, y, r):
    if inside(x, y, r): return 0
    best = 1e9
    for a, b in zip(r, r[1:] + r[:1]):
        dx, dy = b[0] - a[0], b[1] - a[1]; q = dx * dx + dy * dy; t = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / q)) if q else 0
        best = min(best, math.hypot(x - a[0] - t * dx, y - a[1] - t * dy))
    return best
class Index:
    def __init__(self, rings, cell=80):
        self.rings, self.cell, self.g = rings, cell, {}
        for i, r in enumerate(rings):
            xs, ys = [p[0] for p in r], [p[1] for p in r]
            for a in range(int(min(xs) // cell), int(max(xs) // cell) + 1):
                for b in range(int(min(ys) // cell), int(max(ys) // cell) + 1): self.g.setdefault((a, b), []).append(i)
    def near(self, x, y, reach):
        a, b = int(x // self.cell), int(y // self.cell); hit = {i for i0 in (-1, 0, 1) for j0 in (-1, 0, 1) for i in self.g.get((a + i0, b + j0), [])}
        return sorted((d, i) for d, i in ((gap(x, y, self.rings[i]), i) for i in hit) if d <= reach)
flat = lambda lat, lng: (lng * 111320 * math.cos(math.radians(25.78)), lat * 110574)
real = Index([[flat(b, a) for a, b in ring] for _, ring in COUNTY])

# --- the game's outlines, and the buildings GTADB measured in the game
raw = gzip.decompress(open(out + '/footprints.bin', 'rb').read()); n = struct.unpack('<I', raw[:4])[0]; chunks = json.loads(raw[4:4 + n])['chunks']; rings, where = [], []
for key, (off, count) in chunks.items():
    cx, cy = map(int, key.split(',')); ox, oy, a = cx * 1024 + 512 - 16384, 16384 - cy * 1024 - 512, 4 + n + off
    for i in range(count):
        k = raw[a] & 127; a += 3; r = []
        for _ in range(k): x, y = struct.unpack_from('<hh', raw, a); r.append((ox + x / 10, oy + y / 10)); a += 4
        rings.append(r); where.append((key, i))
game = Index(rings)
z = gzip.decompress(open(out + '/landmarks.bin', 'rb').read()); measured = json.loads(z[4:4 + struct.unpack('<I', z[:4])[0]])['marks']

# --- how well do real heights predict heights measured in the game?
pairs = []
for k, m in measured.items():
    v = L.get(k)
    if not v or not v[4] or m[2] < 25: continue
    hit = [(d, i) for d, i in real.near(*flat(*v[4]), 3) if COUNTY[i][0] > 15]
    if hit: pairs.append((m[2] / COUNTY[hit[0][1]][0], k))
ratio = statistics.median(p[0] for p in pairs); err = sorted(abs(1 - ratio / p[0]) for p in pairs)
print('%d measured pairs, game/real %.3f, typical error %.0f%%, 80%% within %.0f%%' % (len(pairs), ratio, 100 * err[len(err) // 2], 100 * err[int(len(err) * .8)]))

# --- match
NOT = re.compile(r'\b(parking|garage|court|park|pool|gym|fitness|golf|marina|bridge|station|field|playground|statue|sign|mural|billboard|dock|pier|fountain|beach patrol)\b', re.I)
IS = re.compile(r'\b(condo\w*|tower|towers|hotel|resort|building|apartments?|center|plaza|residences?|office|lofts?|suites|house|hospital|courthouse)\b', re.I); HOME = {'residential', 'hotel', 'office', 'government'}
heights, tall, why = {}, [], {}
for k, v in places:
    name, tags = v[3].split(',')[0], set(v[6] or [])
    if k in measured or 'unconfirmed' in tags: continue
    hit = [(d, i) for d, i in real.near(*flat(*v[4]), 12) if area(real.rings[i]) > 60]; o = game.near(*v[1], 8)
    if not hit or not o: continue
    d, i = hit[0]; h, A, B = COUNTY[i][0], area(real.rings[i]), area(rings[o[0][1]]); named = bool(IS.search(v[3].split(',')[0]) or IS.search(v[0].split(',')[0]) or tags & HOME) and not NOT.search(name) and not tags & {'sports', 'nature', 'natural', 'leisure', 'transportation'}
    if h > 25:
        if named and d <= 3: tall.append((k, v, h * ratio, A, o[0][1], i))
    elif .25 < B / A < 4 and 'demolished' not in tags and h > 2.8:
        if o[0][1] not in heights or d < why[o[0][1]]: heights[o[0][1]] = round(h, 1); why[o[0][1]] = d
# Neighbours on one city block can share a county shape. Keep twins of the same building and the one called a tower.
share = {}
for t in tall: share.setdefault(t[5], []).append(t)
def lead(ts):
    names = {t[1][3].split(',')[0] for t in ts}
    if len(names) == 1: return ts
    best = [t for t in ts if re.search(r'\b(tower|condo\w*|center)\b', t[1][3].split(',')[0], re.I)]
    return best if len({t[1][3].split(',')[0] for t in best}) == 1 else []
tall = [t for ts in share.values() for t in lead(ts)]
print(len(heights), 'low buildings,', len(tall), 'tall candidates')

# --- tower shapes from the roof lines drawn on the map
PX, HALF = 4, 90; N = 2 * HALF * PX
def spot(x, y): return int(round((16384 + x - HALF) * PX)), int(round((16384 - y - HALF) * PX))
need = set()
for k, v, *_ in tall:
    X0, Y0 = spot(*v[1]); need |= {(t, a, b) for t in ('day', 'night') for a in range(X0 // 1024, (X0 + N - 1) // 1024 + 1) for b in range(Y0 // 1024, (Y0 + N - 1) // 1024 + 1)}
def fetch(q):
    f = '%s/%s_%d_%d.webp' % (work, *q)
    if not os.path.exists(f):
        r = urllib.request.Request('https://gta6.fbritoferreira.com/tiles/%s/5/5,%d,%d.webp' % (q[0], q[2], q[1]), headers={'User-Agent': 'leonida-explorer-tools'})
        try: b = urllib.request.urlopen(r, timeout=30).read()
        except urllib.error.HTTPError as e:
            if e.code != 404: raise
            b = b''
        open(f, 'wb').write(b)
with ThreadPoolExecutor(8) as ex: list(ex.map(fetch, sorted(need)))
cache = {}
def tile(*q):
    if q not in cache:
        f = '%s/%s_%d_%d.webp' % (work, *q); cache[q] = np.asarray(oiio.ImageBuf(f).get_pixels(oiio.UINT8))[..., :3].astype(np.int16) if os.path.getsize(f) else None
        if len(cache) > 40: cache.pop(next(iter(cache)))
    return cache[q]
def window(theme, X0, Y0):
    im = np.zeros((N, N, 3), np.int16)
    for a in range(X0 // 1024, (X0 + N - 1) // 1024 + 1):
        for b in range(Y0 // 1024, (Y0 + N - 1) // 1024 + 1):
            t = tile(theme, a, b)
            if t is None: continue
            x0, x1, y0, y1 = max(X0, a * 1024), min(X0 + N, a * 1024 + 1024), max(Y0, b * 1024), min(Y0 + N, b * 1024 + 1024)
            im[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = t[y0 - b * 1024:y1 - b * 1024, x0 - a * 1024:x1 - a * 1024]
    return im
def grow(m, k=1):
    for _ in range(k):
        q = m.copy(); q[1:] |= m[:-1]; q[:-1] |= m[1:]; r = q.copy(); r[:, 1:] |= q[:, :-1]; r[:, :-1] |= q[:, 1:]; m = r
    return m
def flood(m, seed):
    f = np.zeros_like(m); f[seed] = True
    while True:
        n0 = int(f.sum())
        for ax in (1, 0):
            for rev in (False, True):
                g, mm = (np.flip(f, ax), np.flip(m, ax)) if rev else (f, m)
                idx = np.arange(m.shape[ax]).reshape((1, -1) if ax else (-1, 1)); a = np.maximum.accumulate(np.where(g, idx, -1), ax); b = np.maximum.accumulate(np.where(~mm, idx, -1), ax); h = mm & (a > b); f = np.flip(h, ax) if rev else h
        if int(f.sum()) == n0: return f
def mean(v, w, k):
    """Average of v over the (2k+1) square, counting only cells where w is set."""
    def box(a): c = np.pad(a.astype(np.float64), ((k + 1, k), (k + 1, k))).cumsum(0).cumsum(1); s = 2 * k + 1; return c[s:, s:] - c[:-s, s:] - c[s:, :-s] + c[:-s, :-s]
    return box(v * w) / np.maximum(box(w), 1)
def turn(f):
    """Main direction of a shape, folded to a quarter turn."""
    s = mean(f.astype(float), np.ones_like(f), 2); gy, gx = np.gradient(s); m, t = np.hypot(gx, gy) ** 2, np.arctan2(-gy, gx); return math.atan2(float((m * np.sin(4 * t)).sum()), float((m * np.cos(4 * t)).sum())) / 4
def shape(f, X0, Y0):
    """A mask as a clean polygon in game metres, squared to its own direction and pulled in a little."""
    ang = turn(f); ca, sa = math.cos(ang), math.sin(ang); ys, xs = np.nonzero(f); X, Y = (xs + .5 + X0) / PX - 16384, 16384 - (ys + .5 + Y0) / PX; u, v = X * ca + Y * sa, -X * sa + Y * ca; q = 2
    mu, mv = (u.min() + u.max()) / 2, (v.min() + v.max()) / 2; gu, gv = int((u.max() - u.min()) * q) + 7, int((v.max() - v.min()) * q) + 7; U, V = np.meshgrid((np.arange(gu) + .5) / q - gu / q / 2 + mu, (np.arange(gv) + .5) / q - gv / q / 2 + mv)
    ix, iy = np.floor((U * ca - V * sa + 16384) * PX - X0).astype(int), np.floor((16384 - (U * sa + V * ca)) * PX - Y0).astype(int); ok = (ix >= 0) & (iy >= 0) & (ix < N) & (iy < N); g = np.zeros_like(ok); g[ok] = f[iy[ok], ix[ok]]
    g = ~grow(~grow(g, 3), 3); g = grow(~grow(~g, 3), 3)
    if g.sum() < 120: return None
    loop = outline(g); far = max(range(len(loop)), key=lambda k: math.dist(loop[k], loop[0])); s = max(range(len(loop)), key=lambda k: math.dist(loop[k], loop[far])); loop = loop[s:] + loop[:s]; far = (far - s) % len(loop)
    p = square([(a / q - gu / q / 2 + mu, b / q - gv / q / 2 + mv) for a, b in dp(loop[:far + 1], 2.6)[:-1] + dp(loop[far:] + loop[:1], 2.6)[:-1]])
    if sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) < 0: p = p[::-1]
    c = (sum(a[0] for a in p) / len(p), sum(a[1] for a in p) / len(p)); p = [(a - math.copysign(min(.35, abs(a - c[0])), a - c[0]), b - math.copysign(min(.35, abs(b - c[1])), b - c[1])) for a, b in p]
    return [(round(a * ca - b * sa, 1), round(a * sa + b * ca, 1)) for a, b in p]
towers, whole, tiles_out, how = [], {}, [], {}
for k, v, h, A, o, _ in sorted(tall, key=lambda t: (NOT.search(t[1][3]) is not None, -t[2])):
    x, y = v[1]; X0, Y0 = spot(x, y); day, night = window('day', X0, Y0), window('night', X0, Y0); R, G, B = (day[..., i] for i in range(3)); c = HALF * PX
    b = (R <= 222) & (R > 120) & (B - R >= 14) & (G < R) & (B >= 200); yy, xx = np.ogrid[:N, :N]; dist = np.hypot(xx - c, yy - c); start = np.where(b, dist, 1e9); i = int(start.argmin())
    if start.flat[i] > 8 * PX: continue
    b = grow(b, 1); f = flood(b, divmod(i, N)); size = f.sum() / PX ** 2; pad = size < 420 and A > 600
    if pad: b = ~grow(~grow(b, 10), 10); f = flood(b, divmod(i, N)); size = f.sum() / PX ** 2        # a roof helipad: its white ring is not the edge of the building
    core = ~grow(~f, 2); line = np.zeros_like(f)
    for im, t in ((night, 2.2), (day, 2.2)):
        g = im.sum(2) / 3; line |= np.abs(g - mean(g, core, 9)) > t
    limit = min(max(A * 1.9, 900), 5200); part, kind = None, ''
    if size <= max(A * 1.7, 900) and size < 4500: part, kind = f, 'outline'
    else:
        for close in (0, 1, 2, 3):
            m = core & ~grow(line, close) if close else core & ~line; m = grow(~grow(~m, 1), 1) & m; s = np.where(m, dist, 1e9); j = int(s.argmin())
            if s.flat[j] > 9 * PX: continue
            q = flood(m, divmod(j, N)); q = grow(q, close + 3) & f; a = q.sum() / PX ** 2
            if a > limit: continue
            if a >= max(170, A * .22): part, kind = q, 'roof lines'
            break
        if part is None:            # no usable lines: a plain slab of the real building's size, inside the outline
            t = turn(f); ca, sa = math.cos(t), math.sin(t); wide = min(A, 1500); s1 = math.sqrt(wide * 1.7); s2 = wide / s1; U, V = (xx - c) / PX, (c - yy) / PX; best = 0
            for t2 in (0, 1):
                e1, e2 = (s1, s2) if t2 else (s2, s1); q = f & (np.abs(U * ca + V * sa) < e1 / 2) & (np.abs(-U * sa + V * ca) < e2 / 2)
                if q.sum() > best: best, part = q.sum(), flood(q, divmod(int(np.where(q, dist, 1e9).argmin()), N))
            kind = 'slab'
    if any(inside(x, y, t[2]) for t in towers) or o in whole: continue
    if kind == 'outline' and not pad: whole[o] = [round(h, 1), k]; ring = rings[o]
    else:
        ring = shape(part, X0, Y0)
        if not ring or len(ring) < 4 or any(inside(sum(p[0] for p in ring) / len(ring), sum(p[1] for p in ring) / len(ring), t[2]) for t in towers): continue
        towers.append([round(h, 1), k, ring, o])
    how[kind] = how.get(kind, 0) + 1
    if sheet:
        im = np.clip(night * 2.2 + 30, 0, 255).astype(np.uint8); e = part & ~(~grow(~part, 1)); im[grow(e, 1)] = (255, 90, 90); im[c - 4:c + 4, c - 4:c + 4] = (255, 255, 0); tiles_out.append((k, kind, round(h), im[::3, ::3]))
print(how, len(whole), 'whole outlines,', len(towers), 'towers')
if sheet:
    W, S = 10, tiles_out[0][3].shape[0] + 4; board = np.zeros((((len(tiles_out) - 1) // W + 1) * S, W * S, 3), np.uint8)
    for i, t in enumerate(tiles_out): r, q = divmod(i, W); board[r * S:r * S + S - 4, q * S:q * S + S - 4] = t[3]
    spec = oiio.ImageSpec(board.shape[1], board.shape[0], 3, oiio.UINT8); o = oiio.ImageOutput.create(sheet); o.open(sheet, spec); o.write_image(board); o.close(); print([(i, *t[:3]) for i, t in enumerate(tiles_out)])

res = {'v': 1, 'for': os.path.getsize(out + '/footprints.bin'), 'error': round(100 * err[len(err) // 2]), 'roofs': {}, 'towers': {}}
for i, h in {**heights, **{i: h for i, (h, _) in whole.items()}}.items(): key, j = where[i]; res['roofs'].setdefault(key, {})[j] = h
for h, k, ring, o in towers:
    key, j = where[o]; ox, oy = int(ring[0][0]), int(ring[0][1]); res['towers'].setdefault(key, []).append([h, j, ox, oy, [int(round((p[i] - (ox, oy)[i]) * 10)) for p in ring for i in (0, 1)]])
open(out + '/heights.json', 'w').write(json.dumps(res, separators=(',', ':'))); print('heights.json', os.path.getsize(out + '/heights.json') // 1024, 'KB')
