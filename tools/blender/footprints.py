"""Bakes assets/footprints.bin: the outline of every building drawn on the state map.

blender -b --factory-startup -P tools/blender/footprints.py -- <tile folder> assets/footprints.bin
Tiles are tiles/day/4/4,<y>,<x>.webp from Open GTA 6 Map (CC BY 4.0), saved as <x>_<y>.webp: half a metre per pixel.
Fetch every tile that exists (694 in December 2026). A tile that is missing counts as open water and leaves a gap.
Outlines come from the map. It has no heights, so the app estimates those.

File (gzip): uint32 header length, JSON header, then per building uint8 corners, int16 direction (1/10000 rad),
and int16 x,y per corner in 0.1 m from the centre of its 1024 m chunk.
"""
import sys, os, json, math, struct, gzip, collections
import numpy as np
import OpenImageIO as oiio
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from outlines import outline, dp, square
tiles, out = sys.argv[sys.argv.index('--') + 1:][:2]
M, N = .5, 1024; runs = []; field = np.zeros((8192, 8192), np.uint8)       # open country, in 4 m cells
for f in os.listdir(tiles):
    if not f.endswith('.webp'): continue
    tx, ty = map(int, f[:-5].split('_')); a = np.asarray(oiio.ImageBuf(tiles + '/' + f).get_pixels(oiio.UINT8))[..., :3].astype(np.int16)
    R, G, B = a[..., 0], a[..., 1], a[..., 2]; m = (R <= 222) & (R > 100) & (B - R >= 13) & (G < R + 1) & (B >= 200)
    field[ty * 128:ty * 128 + 128, tx * 128:tx * 128 + 128] = (R > B + 9)[3::8, 3::8]
    d = np.diff(np.pad(m, ((0, 0), (1, 1))).astype(np.int8), axis=1); y0, x0 = np.nonzero(d == 1); _, x1 = np.nonzero(d == -1)
    runs.append(np.stack([y0 + ty * N, x0 + tx * N, x1 + tx * N], 1))
def label(runs):
    """Groups [row, start, end) runs into connected shapes."""
    up = list(range(len(runs))); rows = collections.defaultdict(list)
    def find(i):
        while up[i] != i: up[i] = up[up[i]]; i = up[i]
        return i
    def join(a, b):
        a, b = find(a), find(b)
        if a != b: up[max(a, b)] = min(a, b)
    for i, r in enumerate(runs): rows[r[0]].append(i)
    for y, cur in rows.items():
        for a, b in zip(cur, cur[1:]):
            if runs[a][2] >= runs[b][1]: join(a, b)             # same building across a tile seam
        prev, i = rows.get(y - 1), 0
        for c in cur if prev else ():
            _, x0, x1 = runs[c]
            while i < len(prev) and runs[prev[i]][2] <= x0: i += 1
            k = i
            while k < len(prev) and runs[prev[k]][1] < x1: join(c, prev[k]); k += 1
    comp = collections.defaultdict(list)
    for i, r in enumerate(runs): comp[find(i)].append(r)
    return list(comp.values())
def to_mask(rs):
    y0, y1, x0, x1 = min(r[0] for r in rs), max(r[0] for r in rs), min(r[1] for r in rs), max(r[2] for r in rs); g = np.zeros((y1 - y0 + 1, x1 - x0), bool)
    for y, a, b in rs: g[y - y0, a - x0:b - x0] = True
    return g, x0, y0
def pieces(m, x0, y0):
    d = np.diff(np.pad(m, ((0, 0), (1, 1))).astype(np.int8), axis=1); a, b = np.nonzero(d == 1); c = np.nonzero(d == -1)[1]
    return [to_mask(rs) for rs in label(np.stack([a + y0, b + x0, c + x0], 1).tolist())]
def shrink(m, k):
    """One step of an octagonal erosion."""
    p = np.pad(m, 1); r = m & p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]
    return r & p[:-2, :-2] & p[:-2, 2:] & p[2:, :-2] & p[2:, 2:] if k % 2 else r
def depth(m, limit=400):
    d = np.zeros(m.shape, np.int16); k = 0
    while m.any() and k < limit: d += m; m = shrink(m, k); k += 1
    return d
def opened(m, n):
    e = m
    for k in range(n): e = shrink(e, k)
    e = ~np.pad(e, n + 1)
    for k in range(n): e = shrink_keep(e, k)
    return ~e[n + 1:-n - 1, n + 1:-n - 1] & m
def shrink_keep(e, k):       # erosion of the background, with the outside of the window counted as background
    p = np.pad(e, 1, constant_values=True); r = e & p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]
    return r & p[:-2, :-2] & p[:-2, 2:] & p[2:, :-2] & p[2:, 2:] if k % 2 else r
def width(m):
    """Typical width in metres (four times the mean depth, which is exact for an even strip)."""
    d = depth(m, 60); return 4 * d[m].mean() * M, d.max() * M
def narrow_run(m):
    """True for a long even strip, single or branching: the elevated metro shares the buildings' colour on the map."""
    h, w = m.shape; L = math.hypot(h, w) * M; A = m.sum() * M * M
    if L < 95 or A > 26 * 2.6 * L: return False
    if A / L < 21 and L / max(1, A / L) > 7.5: return True
    wide, deep = width(m); return L > 130 and wide < 20 and deep < 15 and A / wide > 7 * wide
def area_of(p): return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) / 2)
rail, maybe, build = [], [], []
def at_airport(g, x0, y0):         # its concourses are long strips too
    h, w = g.shape; gx, gy = (x0 + w / 2) * M - 16384, 16384 - (y0 + h / 2) * M
    return -2800 < gx < -2060 and -1250 < gy < -430
def sort_out(g, x0, y0, part=False):
    A = g.sum() * M * M
    if A < 22 or not shrink(shrink(g, 1), 1).any(): return
    h, w = g.shape; airport = at_airport(g, x0, y0)
    if not airport and narrow_run(g): (rail if math.hypot(h, w) * M > 300 else maybe).append((g, x0, y0)); return
    if not part and not airport and max(h, w) * M > 120 and A / (h * w * M * M) < .5:
        core = opened(g, 22); near = core
        for k in range(4): near = ~shrink_keep(~near, k) & g
        rest = [q for q in pieces(g & ~near, 0, 0)]; cut = np.zeros_like(g)
        for m, a, b in rest:
            if narrow_run(m) and not at_airport(m, x0 + a, y0 + b): cut[b:b + m.shape[0], a:a + m.shape[1]] |= m
        if cut.any():
            for m, a, b in pieces(cut, x0, y0): (rail if math.hypot(*m.shape) * M > 300 else maybe).append((m, a, b))
            for m, a, b in pieces(g & ~cut, x0, y0): sort_out(m, a, b, True)
            return
    build.append((g, x0, y0))
everything = np.concatenate(runs); everything = everything[np.lexsort((everything[:, 1], everything[:, 0]))].tolist()
for rs in label(everything):
    if sum(r[2] - r[1] for r in rs) * M * M >= 22: sort_out(*to_mask(rs))
def follow_rail():
    """The line is cut where roads cross over it: a short strip that carries on from a known stretch is track too."""
    global build, maybe
    C = 8; N_ = 65536 // C + 60; seen = np.zeros((N_, N_), bool); found = 0
    def mark(g, x0, y0): ys, xs = np.nonzero(g); seen[(ys + y0) // C, (xs + x0) // C] = True
    def carries_on(g, x0, y0, need=10):
        if need < 10:
            L, wide = math.hypot(*g.shape) * M, width(g)[0]
            if L > 13 * wide and g.sum() * M * M < 1.5 * L * wide: return True      # one line, far too long and thin for a building
        ys, xs = np.nonzero(g); cy, cx = ys.mean(), xs.mean(); val, vec = np.linalg.eigh(np.cov(np.stack([xs, ys]))); ux, uy = vec[:, 1]
        if val[1] < 2.2 * val[0]: return False
        half = 1.75 * math.sqrt(val[1])
        for s in (1, -1):
            run = 0
            for t in range(4, 260, 8):
                py, px = int(cy + y0 + s * uy * (half + t)) // C, int(cx + x0 + s * ux * (half + t)) // C; e = 2 if need < 10 else 0
                run = run + 1 if seen[py - e:py + e + 1, px - e:px + e + 1].any() else 0
                if run >= need: return True
                if not run and t > 120: break
        return False
    for r in rail: mark(*r)
    for _ in range(8):
        keep, unsure, new = [], [], []
        for r in maybe: (new if carries_on(*r, need=4) else unsure).append(r)
        for r in build:
            g = r[0]; A = g.sum() * M * M
            ok = 60 < A < 4200 and math.hypot(*g.shape) * M > 18 and (wd := width(g))[0] < 21 and wd[1] < 12.5 and carries_on(*r)
            (new if ok else keep).append(r)
        build, maybe = keep, unsure; found += len(new)
        for r in new: rail.append(r); mark(*r)
        if not new: break
    thin = [r for r in maybe if width(r[0])[0] < 4.5]; build += [r for r in maybe if width(r[0])[0] >= 4.5]      # piers and pipelines are too thin to be buildings
    print('footprints: %d cut-off stretches of track joined up, %d thin lines left out' % (found, len(thin)))
follow_rail()
def trace(g, x0, y0):
    """Squared-up corners in game metres, around a local centre."""
    loop = outline(g)
    if len(loop) < 8: return None
    far = max(range(len(loop)), key=lambda k: (loop[k][0] - loop[0][0]) ** 2 + (loop[k][1] - loop[0][1]) ** 2)
    p = dp(loop[:far + 1], 1.7)[:-1] + dp(loop[far:] + loop[:1], 1.7)[:-1]; sn = cs = 0
    if len(p) < 3: return None
    for a, b in zip(p, p[1:] + p[:1]):
        dx, dy = b[0] - a[0], a[1] - b[1]; L = dx * dx + dy * dy; t = 4 * math.atan2(dy, dx); sn += L * math.sin(t); cs += L * math.cos(t)
    ang = math.atan2(sn, cs) / 4; ca, sa = math.cos(ang), math.sin(ang); h, w = g.shape
    cx, cy = (x0 + w / 2) * M - 16384, 16384 - (y0 + h / 2) * M; q = []
    for px, py in p:
        X, Y = (px + x0) * M - 16384 - cx, 16384 - (py + y0) * M - cy; q.append((X * ca + Y * sa, -X * sa + Y * ca))
    s = square(q); Q = area_of(q)
    if len(s) < 4 or not .75 < area_of(s) / max(Q, 1) < 1.3: s = q          # squaring went wrong: keep the plain outline
    if sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(s, s[1:] + s[:1])) < 0: s = s[::-1]
    if len(s) > 120: s = dp(s, 1.6)
    while len(s) > 120: s = s[::2]
    return Q, ang, cx, cy, [(cx + u * ca - v * sa, cy + u * sa + v * ca) for u, v in s]
def no_holes(g, x0, y0, deep=0):
    """A ring cannot hold a courtyard, so split the shape through it."""
    t = trace(g, x0, y0)
    if not t: return []
    hole = t[0] - g.sum() * M * M
    if hole < 45 or hole < .05 * t[0] or deep > 5: return [t]
    out_ = np.pad(~g, 1, constant_values=True); gaps = [q for q in pieces(out_, 0, 0) if q[1] > 0 and q[2] > 0]
    if not gaps: return [t]
    m, a, b = max(gaps, key=lambda q: q[0].sum()); parts = []
    if g.shape[1] >= g.shape[0]: c = min(max(a - 1 + m.shape[1] // 2, 1), g.shape[1] - 1); halves = ((g[:, :c], 0, 0), (g[:, c:], c, 0))
    else: c = min(max(b - 1 + m.shape[0] // 2, 1), g.shape[0] - 1); halves = ((g[:c], 0, 0), (g[c:], 0, c))
    for h_, u, v in halves:
        for q, a2, b2 in pieces(h_, x0 + u, y0 + v):
            if q.sum() * M * M > 14: parts += no_holes(q, a2, b2, deep + 1)
    return parts
chunks, corners, total = collections.defaultdict(list), 0, 0
for g, x0, y0 in build:
    parts = no_holes(g, x0, y0)
    if not parts: continue
    parts.sort(key=lambda t: -t[0]); cx, cy = parts[0][2:4]; ck = (int((cx + 16384) // 1024), int((16384 - cy) // 1024)); chunks[ck].append((sum(t[0] for t in parts), parts)); total += 1
blob, index = bytearray(), {}
for k in sorted(chunks):
    ox, oy = k[0] * 1024 + 512 - 16384, 16384 - k[1] * 1024 - 512; items = sorted(chunks[k], key=lambda r: -r[0]); index['%d,%d' % k] = [len(blob), sum(len(p) for _, p in items)]      # largest first, so a distant view can stop early
    for _, parts in items:
        for n, (_, ang, _, _, s) in enumerate(parts):       # high bit: another piece of the building before it
            corners += len(s); blob += struct.pack('<Bh', len(s) | (128 if n else 0), round(ang * 1e4))
            for x, y in s: blob += struct.pack('<2h', max(-32767, min(32767, round((x - ox) * 10))), max(-32767, min(32767, round((y - oy) * 10))))
def raised(g, x0, y0):
    """City track and bridges are on a viaduct; a line through open country is on the ground."""
    o = np.pad(g, 9); e = o
    for k in range(7): e = ~shrink_keep(~e, k)
    ys, xs = np.nonzero(e & ~shrink(e, 1)); near = (np.clip((ys + y0 - 9) // 8, 0, 8191), np.clip((xs + x0 - 9) // 8, 0, 8191)); return field[near].mean() < .5
rails, up_, ground = [], 0, 0
for g, x0, y0 in rail:
    high = raised(g, x0, y0); A = g.sum() * M * M; H, W = g.shape; step = int(180 / M)
    if high: up_ += A
    else: ground += A
    for j in range(0, H, step):
        for i in range(0, W, step):
            for q, a, b in pieces(g[j:j + step, i:i + step], x0 + i, y0 + j):
                if q.sum() * M * M < 12: continue
                t = trace(q, a, b)
                if t: rails.append(([] if high else [1]) + [round(v, 1) for c in t[4] for v in c])       # odd length, leading 1: at ground level
    if not high: continue
    d = depth(g); mid = np.median(d[d > 0]) * 1.5; ys, xs = np.nonzero(d >= max(3, mid)); o = np.argsort(-d[ys, xs], kind='stable'); posts = []
    for y, x in zip(ys[o].tolist(), xs[o].tolist()):
        if all((x - a) ** 2 + (y - b) ** 2 > (27 / M) ** 2 for a, b in posts): posts.append((x, y))
    rails.append([0] + [round(v, 1) for x, y in posts for v in ((x + x0) * M - 16384, 16384 - (y + y0) * M)])       # odd length, leading 0: pillar positions
print('footprints: track %d m2 raised, %d m2 on the ground' % (up_, ground))
h = json.dumps({'version': 1, 'chunks': index, 'rails': rails, 'yards': [[-2340, 560, -2060, 1030]]}, separators=(',', ':')).encode(); raw = struct.pack('<I', len(h)) + h + bytes(blob); z = gzip.compress(raw, 9, mtime=0); open(out, 'wb').write(z)
print('footprints: %d buildings, %d outlines in %d chunks, %.1f corners each, %d rail strips (%d m2), %d KB (%d KB unpacked)' % (total, sum(v[1] for v in index.values()), len(index), corners / total, len(rail), sum(r[0].sum() for r in rail) * M * M, len(z) // 1024, len(raw) // 1024))
print('largest', [(round(r[0]), [round(v) for v in r[1][0][2:4]]) for r in sorted((q for c in chunks.values() for q in c), key=lambda r: -r[0])[:14]])
