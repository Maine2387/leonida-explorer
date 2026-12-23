"""Outline helpers shared by trace.py and footprints.py."""
import math
import numpy as np

def outline(m):
    """Longest boundary loop of a cell mask, as corner points, inside on the left."""
    p = np.pad(m, 1); nxt = {}
    ys, xs = np.nonzero(p & ~np.roll(p, 1, 0));  [nxt.setdefault((x + 1, y), []).append((x, y)) for x, y in zip(xs.tolist(), ys.tolist())]
    ys, xs = np.nonzero(p & ~np.roll(p, -1, 0)); [nxt.setdefault((x, y + 1), []).append((x + 1, y + 1)) for x, y in zip(xs.tolist(), ys.tolist())]
    ys, xs = np.nonzero(p & ~np.roll(p, 1, 1));  [nxt.setdefault((x, y), []).append((x, y + 1)) for x, y in zip(xs.tolist(), ys.tolist())]
    ys, xs = np.nonzero(p & ~np.roll(p, -1, 1)); [nxt.setdefault((x + 1, y + 1), []).append((x + 1, y)) for x, y in zip(xs.tolist(), ys.tolist())]
    best = []
    while nxt:
        s = next(iter(nxt)); loop, c = [], s
        while c in nxt:
            loop.append(c); q = nxt[c]; e = q.pop()
            if not q: del nxt[c]
            c = e
            if c == s: break
        if len(loop) > len(best): best = loop
    return [(x - 1, y - 1) for x, y in best]
def dp(pts, eps):
    keep, st = {0, len(pts) - 1}, [(0, len(pts) - 1)]
    P = np.array(pts, float)
    while st:
        a, b = st.pop()
        if b - a < 2: continue
        d = P[b] - P[a]; L = math.hypot(*d) or 1e-9; q = P[a + 1:b] - P[a]; h = np.abs(q[:, 0] * d[1] - q[:, 1] * d[0]) / L if L > 1e-6 else np.hypot(q[:, 0], q[:, 1]); i = int(h.argmax())
        if h[i] > eps: keep.add(a + 1 + i); st += [(a, a + 1 + i), (a + 1 + i, b)]
    return [pts[i] for i in sorted(keep)]
def square(poly):
    """Snap near-axis edges to the axes, then drop corners that no longer turn."""
    for _ in range(3):
        n = len(poly); kind = []
        for i in range(n):
            a, b = poly[i], poly[(i + 1) % n]; dx, dy = abs(b[0] - a[0]), abs(b[1] - a[1]); kind.append('v' if dx < dy * .42 else 'h' if dy < dx * .42 else '')
        x = [[] for _ in range(n)]; y = [[] for _ in range(n)]
        for i in range(n):
            a, b = poly[i], poly[(i + 1) % n]
            if kind[i] == 'v':
                for j in (i, (i + 1) % n): x[j].append((a[0] + b[0]) / 2)
            if kind[i] == 'h':
                for j in (i, (i + 1) % n): y[j].append((a[1] + b[1]) / 2)
        poly = [(sum(x[i]) / len(x[i]) if x[i] else poly[i][0], sum(y[i]) / len(y[i]) if y[i] else poly[i][1]) for i in range(n)]
        r = []
        for i in range(n):
            a, b, c = poly[i - 1], poly[i], poly[(i + 1) % n]
            if math.hypot(b[0] - a[0], b[1] - a[1]) < .35: continue
            if abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) < .25 * max(1, math.hypot(c[0] - a[0], c[1] - a[1])): continue
            r.append(b)
        if len(r) >= 4: poly = r
        # a short diagonal between two square walls is a rounded map corner: extend the walls until they meet
        n, r, skip = len(poly), [], set()
        for i in range(n):
            a, b, c, e = poly[i - 1], poly[i], poly[(i + 1) % n], poly[(i + 2) % n]; dx, dy = abs(c[0] - b[0]), abs(c[1] - b[1])
            if i in skip: continue
            if .42 <= dx / (dy or 1e-9) <= 2.4 and math.hypot(dx, dy) < 5.5 and n - len(skip) > 4 and (i + 1) % n not in skip and i + 1 < n:
                pv, nv = abs(b[0] - a[0]) < abs(b[1] - a[1]) * .1, abs(e[0] - c[0]) < abs(e[1] - c[1]) * .1; ph, nh = abs(b[1] - a[1]) < abs(b[0] - a[0]) * .1, abs(e[1] - c[1]) < abs(e[0] - c[0]) * .1
                if (pv and nh) or (ph and nv): r.append((b[0], c[1]) if pv else (c[0], b[1])); skip.add(i + 1); continue
            r.append(b)
        if len(r) >= 4: poly = r
    return poly
