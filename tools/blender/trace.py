"""Traces the building under each everyday place from Open GTA 6 Map's day tiles (CC BY 4.0), 0.25 m per pixel.

blender -b --factory-startup -P tools/blender/trace.py -- <places.json> <tile folder> <out.json> <shard> <shards>
Tiles are tiles/day/5/5,<y>,<x>.webp from https://github.com/fbritoferreira/gta6, saved as <x>_<y>.webp.
"""
import sys, os, json, math
import numpy as np
import OpenImageIO as oiio
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from outlines import outline, dp, square
src, tiles, out, shard, shards = sys.argv[sys.argv.index('--') + 1:][:5]
shard, shards = int(shard), int(shards)
CATS = set('convenience-stores gas-stations gun-stores banks pay-n-spray mod-shops fast-food pawn-shops barbers car-washes liquor-stores garages tattoos cafes payday-loans jewelry-stores public-services gyms bars-clubs parking-garages electronics casual-street footwear souvenir-swimwear sportswear formal thrift arcade train-stations'.split())
d = json.load(open(src)); rows = next(v for v in d.values() if isinstance(v, list) and len(v) > 1000)
rows = [r for r in rows if r['category'] in CATS and isinstance(r['x'], (int, float))]
PX, HALF = 4, 80                      # pixels per metre, window half size in metres
cache = {}
def tile(x, y):
    k = (x, y)
    if k not in cache:
        f = '%s/%d_%d.webp' % (tiles, x, y); a = None
        if os.path.exists(f):
            b = oiio.ImageBuf(f); a = np.asarray(b.get_pixels(oiio.UINT8))[..., :3].astype(np.int16)
        cache[k] = a
        if len(cache) > 30: cache.pop(next(iter(cache)))
    return cache[k]
def window(x, y):
    n = 2 * HALF * PX; X0, Y0 = int(round((16384 + x - HALF) * PX)), int(round((16384 - y - HALF) * PX)); im = np.zeros((n, n, 3), np.int16)
    for tx in range(X0 // 1024, (X0 + n - 1) // 1024 + 1):
        for ty in range(Y0 // 1024, (Y0 + n - 1) // 1024 + 1):
            t = tile(tx, ty)
            if t is None: continue
            a, b = max(X0, tx * 1024), min(X0 + n, tx * 1024 + 1024); c, e = max(Y0, ty * 1024), min(Y0 + n, ty * 1024 + 1024)
            im[c - Y0:e - Y0, a - X0:b - X0] = t[c - ty * 1024:e - ty * 1024, a - tx * 1024:b - tx * 1024]
    return im, X0, Y0
def grow(m, k=1):
    r = m.copy()
    for _ in range(k):
        q = r.copy(); q[1:] |= r[:-1]; q[:-1] |= r[1:]; r = q.copy(); r[:, 1:] |= q[:, :-1]; r[:, :-1] |= q[:, 1:]      # square brush keeps right angles
    return r
def flood(m, seed):
    # sweep fill: carries the seed along rows and columns until nothing changes
    f = np.zeros_like(m); f[seed] = True
    while True:
        n0 = int(f.sum())
        for ax in (1, 0):
            for rev in (False, True):
                g, mm = (np.flip(f, ax), np.flip(m, ax)) if rev else (f, m)
                idx = np.arange(m.shape[ax]).reshape((1, -1) if ax else (-1, 1)); lastf = np.maximum.accumulate(np.where(g, idx, -1), ax); lastb = np.maximum.accumulate(np.where(~mm, idx, -1), ax)
                h = mm & (lastf > lastb); f = np.flip(h, ax) if rev else h
        if int(f.sum()) == n0: return f
res = []
for n, r in enumerate(rows):
    if n % shards != shard: continue
    x, y = r['x'], r['y']; im, X0, Y0 = window(x, y); R, G, B = im[..., 0], im[..., 1], im[..., 2]
    b = (R <= 222) & (R > 120) & (B - R >= 14) & (G < R) & (B >= 200)
    paved = ((np.minimum(np.minimum(R, G), B) > 242) | ((R > 235) & (G > 180) & (G < 222) & (B < 150)))
    o = {'key': r['key'], 'x': x, 'y': y}; res.append(o); c = HALF * PX
    yy, xx = np.ogrid[:2 * c, :2 * c]; dist = np.hypot(xx - c, yy - c)
    near = np.where(b, dist, 1e9); i = int(near.argmin()); gap = near.flat[i] / PX; o['gap'] = round(float(gap), 1)
    if gap > 18: continue
    f = flood(b, divmod(i, 2 * c)); area = f.sum() / PX ** 2
    edge = bool(f[0].any() or f[-1].any() or f[:, 0].any() or f[:, -1].any())
    if area < 14: o['area'] = float(area); continue
    # main direction from the edge gradients, folded to a quarter turn
    s = f.astype(np.float32)
    for _ in range(4): s = (s + np.roll(s, 1, 0) + np.roll(s, -1, 0) + np.roll(s, 1, 1) + np.roll(s, -1, 1)) / 5
    gy, gx = np.gradient(s); m = np.hypot(gx, gy); th = np.arctan2(-gy, gx); ang = math.atan2(float((m ** 2 * np.sin(4 * th)).sum()), float((m ** 2 * np.cos(4 * th)).sum())) / 4
    ys, xs = np.nonzero(f); X = (xs + .5 + X0) / PX - 16384; Y = 16384 - (ys + .5 + Y0) / PX; ca, sa = math.cos(ang), math.sin(ang)
    u = X * ca + Y * sa; v = -X * sa + Y * ca; mu, mv = (u.min() + u.max()) / 2, (v.min() + v.max()) / 2
    q = 2; gu, gv = int((u.max() - u.min()) * q) + 5, int((v.max() - v.min()) * q) + 5
    U = (np.arange(gu) + .5) / q - gu / q / 2 + mu; VV = (np.arange(gv) + .5) / q - gv / q / 2 + mv; UU, V2 = np.meshgrid(U, VV)
    ix = np.floor((UU * ca - V2 * sa + 16384) * PX - X0).astype(int); iy = np.floor((16384 - (UU * sa + V2 * ca)) * PX - Y0).astype(int); ok = (ix >= 0) & (iy >= 0) & (ix < 2 * c) & (iy < 2 * c)
    g = np.zeros_like(ok); g[ok] = f[iy[ok], ix[ok]]
    g = ~grow(~grow(g, 2), 2); g = grow(~grow(~g, 2), 2)
    if g.sum() < 40: continue
    loop = outline(g)
    if len(loop) < 8: continue
    far = max(range(len(loop)), key=lambda k: (loop[k][0] - loop[0][0]) ** 2 + (loop[k][1] - loop[0][1]) ** 2); start = max(range(len(loop)), key=lambda k: (loop[k][0] - loop[far][0]) ** 2 + (loop[k][1] - loop[far][1]) ** 2)
    loop = loop[start:] + loop[:start]; far = (far - start) % len(loop); poly = dp(loop[:far + 1], 2.3)[:-1] + dp(loop[far:] + loop[:1], 2.3)[:-1]
    poly = square([(px / q - gu / q / 2, py / q - gv / q / 2) for px, py in poly])
    A = sum(a[0] * e[1] - e[0] * a[1] for a, e in zip(poly, poly[1:] + poly[:1])) / 2
    if A < 0: poly = poly[::-1]
    sides = []
    for a, e in zip(poly, poly[1:] + poly[:1]):
        L = math.hypot(e[0] - a[0], e[1] - a[1]); nx, ny = (e[1] - a[1]) / (L or 1), -(e[0] - a[0]) / (L or 1); hit = tot = 0
        for t in (.1, .3, .5, .7, .9):
            for k in (2.5, 5, 8, 11, 15):
                w1, w2 = a[0] + (e[0] - a[0]) * t + nx * k + mu, a[1] + (e[1] - a[1]) * t + ny * k + mv; i1, i2 = int((w1 * ca - w2 * sa + 16384) * PX - X0), int((16384 - (w1 * sa + w2 * ca)) * PX - Y0)
                if 0 <= i1 < 2 * c and 0 <= i2 < 2 * c:
                    if b[i2, i1]: tot += 1; break
                    tot += 1; hit += bool(paved[i2, i1])
        sides.append(round(hit / max(1, tot), 2))
    o.update(area=round(abs(A), 1), edge=edge, ang=round(ang, 4), cx=round(mu * ca - mv * sa, 2), cy=round(mu * sa + mv * ca, 2), poly=[[round(p, 2) for p in q] for q in poly], pav=sides, onpave=bool(paved[c, c]))
json.dump(res, open(out, 'w'))
