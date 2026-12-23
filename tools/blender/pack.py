"""Writes the mesh archive that src/city.js reads (same layout as city.bin).

gzip of [uint32 header length][JSON header][per mesh: int16 x,y,z * verts, then uint16 a,b,c + uint8 colour * triangles]
Coordinates are game metres relative to each mesh origin: x east, y north, z up.
Colour names are "<surface>_#rrggbb": s solid, f punched windows, g curtain glass, l lit,
h balcony bands, v vertical piers, n framed grid, w shop glazing.
"""
import gzip, json, struct

class Pack:
    def __init__(self, unit=45):
        self.unit, self.pal, self.idx, self.items, self.tris = unit, [], {}, [], 0

    def colour(self, c):
        if c not in self.idx: self.idx[c] = len(self.pal); self.pal.append(c)
        return self.idx[c]

    def add(self, key, faces):
        """faces: list of ((p0,p1,p2), colour), counter-clockwise seen from outside."""
        verts, order, out = {}, [], []
        for tri, c in faces:
            q = [tuple(int(round(v * self.unit)) for v in p) for p in tri]
            if q[0] == q[1] or q[1] == q[2] or q[0] == q[2]: continue
            for p in q:
                if max(map(abs, p)) > 32767: raise SystemExit(key + ' is too large')
                if p not in verts: verts[p] = len(order); order.append(p)
            out.append((verts[q[0]], verts[q[1]], verts[q[2]], self.colour(c)))
        if len(order) > 65535: raise SystemExit(key + ' has too many vertices')
        self.items.append((key, order, out)); self.tris += len(out)

    def palette(self, limit=256):
        """The file stores a colour in one byte. Past the limit, the rarest shades fold into the closest one of the same surface."""
        use = [0] * len(self.pal)
        for _, _, out in self.items:
            for t in out: use[t[3]] += 1
        rgb = [tuple(int(c[3 + i:5 + i], 16) for i in (0, 2, 4)) for c in self.pal]; to = list(range(len(self.pal))); live = set(to)
        def gap(a, b): return sum((x - y) ** 2 for x, y in zip(rgb[a], rgb[b]))
        while len(live) > limit:
            cost, a, b = min((gap(a, b) * min(use[a], use[b]) ** .25, a, b) for a in live for b in live if a < b and self.pal[a][0] == self.pal[b][0])
            keep, drop = (a, b) if use[a] >= use[b] else (b, a); use[keep] += use[drop]; live.discard(drop)
            to = [keep if t == drop else t for t in to]
        order = sorted(live); pos = {k: i for i, k in enumerate(order)}
        return [self.pal[k] for k in order], [pos[t] for t in to]

    def write(self, path, **extra):
        pal, to = self.palette(); mesh, blob = {}, bytearray()
        for key, order, out in self.items:
            mesh[key] = [len(blob), len(order), len(out)]
            for p in order: blob += struct.pack('<3h', *p)
            for a, b, c, k in out: blob += struct.pack('<3HB', a, b, c, to[k])
        h = json.dumps({'version': 1, 'unit': self.unit, 'palette': pal, 'meshes': mesh, **extra}, separators=(',', ':'), ensure_ascii=True).encode()
        h += b' ' * (-(len(h) + 4) % 4)
        data = struct.pack('<I', len(h)) + h + bytes(blob)
        data_ = gzip.compress(data, 9, mtime=0); open(path, 'wb').write(data_)
        print('%s: %d meshes, %d triangles, %d colours (from %d), %d KB (%d KB unpacked)' % (path.split('/')[-1], len(mesh), self.tris, len(pal), len(self.pal), len(data_) // 1024, len(data) // 1024))
