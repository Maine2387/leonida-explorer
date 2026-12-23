"""Bakes assets/shops.bin: the gas stations, shops, banks, bars and garages players visit most.

blender -b --factory-startup -P tools/blender/shops.py -- <places.json> <traced.json> <bld.json> assets
Outlines come from trace.py (Open GTA 6 Map, CC BY 4.0). Chain looks were modelled from in-game photos
on GTADB (CC BY 4.0): each brand below names the photo it follows. Everything without a photo is a generic
shop of its type, and wall heights are estimates. The app says which is which.
"""
import bpy, sys, os, json, math, re, struct, zlib, gzip
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pack import Pack
src, traced, bldfile, assets = sys.argv[sys.argv.index('--') + 1:][:4]
d = json.load(open(src)); rows = next(v for v in d.values() if isinstance(v, list) and len(v) > 1000)
INFO = {r['key']: r for r in rows}; T = json.load(open(traced)); BLD = json.load(open(bldfile))
def header(p):
    b = open(p, 'rb').read(); b = gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b; n = struct.unpack('<I', b[:4])[0]; return json.loads(b[4:4 + n])
CITY, MARK = header(assets + '/city.bin'), header(assets + '/landmarks.bin')
SPIRES = [p for p in CITY['places'] if p[5] == 'tower']
def reserved(x, y):         # hand-built street scenes, same rule as src/city.js
    return (abs(x + 648) < 98 and abs(y - 665) < 69) or (abs(x + 478) < 98 and abs(y - 1221) < 69) or any(math.hypot(p[1] - x, p[2] - y) < p[7] + 9 for p in SPIRES) or \
        (abs(x - 2117) < 106 and abs(y - 1577) < 149) or (abs(x + 285) < 97 and abs(y - 1773) < 91) or (abs(x + 6388) < 139 and abs(y - 3209) < 148) or (abs(x + 287) < 122 and abs(y - 2221) < 119)
CELLS = set()
for m in MARK['marks'].values():
    if len(m) < 9: continue
    i0, j0, w, bits = m[5:9]; k = (w + 3) // 4
    for j in range(len(bits) // k):
        v = bin(int(bits[j * k:j * k + k], 16))[2:].zfill(k * 4)
        for i in range(w):
            if v[i] == '1': CELLS.add((i0 + i, j0 + j))
def covered(x, y): return (math.floor(x / 4), math.floor(y / 4)) in CELLS

# ---------- looks ----------
def look(wall, trim, sign, ink, **k): return dict(wall=wall, trim=trim, sign=sign, ink=ink, **k)
BRAND = [   # (name pattern, look, photo the look follows)
 (r'^xero', look('#eceeea', '#4796a8', '#4b9db0', '#ffffff', base='#9fb7ba', text='XERO', mart='FOOD MART', canopy='#4b9db0', pump='#39a3b9', awn=('flat', '#b8473a')), 'L553'),
 (r'^ron', look('#e8e1d2', '#ea7a25', '#ea7a25', '#ffffff', base='#b8b0a2', text='RON', mart="STOP'N'SNACK", canopy='#ee7a22', pump='#4a4744'), 'L679'),
 (r'^arrow', look('#eceae4', '#255f9f', '#1f5a9c', '#ffffff', base='#2a5a8e', text='ARROW', mart='MINI MART', canopy='#1f5a9c', canopy2='#f3bb2e', pump='#dfe2e4'), 'L3282'),
 (r'^ltd', look('#e6e4de', '#9c2430', '#9c2430', '#f6e9d8', base='#36426c', text='LTD', mart='FOOD MART', canopy='#b3222e', pump='#3d4a78'), 'L1486'),
 (r'^globe', look('#ebe8e1', '#c23b34', '#e9e6df', '#2b2b2b', base='#c9c4b9', text='GLOBE OIL', mart='FOOD MART', canopy='#ece9e2', stripe='#c23b34', pump='#c23b34'), 'L1569'),
 (r'^24/?7', look('#ebe8de', '#eceae2', '#1f6a4c', '#ffffff', base='#cfcabc', text='24/7', mart='24/7', canopy='#1f7a56', stripe='#e8772e', pump='#e8e8e4', awn=('porch', '#3f8f75')), 'L2099'),
 (r"^pay ?.n.? ?spray", look('#4059a3', '#34488a', '#34488a', '#f2f2f2', base='#34457f', text="PAY 'N' SPRAY", bays=1, bay='#7d3b32', awn=('lean', '#7f4437')), 'L3262'),
 (r'^fleeca', look('#ebe6d8', '#2f8a4a', '#4c9a60', '#f3f6ec', base='#d9d2c1', text='FLEECA', awn=('shed', '#7fb27c'), front=9.2), 'L3267'),
 (r'^lombank', look('#f0ede5', '#d9d5cb', '#f0ede5', '#25305a', base='#ddd8cc', text='LOMBANK', awn=('flat', '#77797c'), h=8.2), 'L2155'),
 (r'^shorefront', look('#e6dec9', '#cfc6b0', '#e6dec9', '#d9742a', base='#d3cab4', text='SHOREFRONT', awn=('porch', '#969b98')), 'L4490'),
 (r'^pollo diablo', look('#e3d9be', '#4fb0bd', '#e3d9be', '#d9a92c', base='#2f7f8c', text='POLLO DIABLO', tower=('hip', '#e3d9be', '#7b5248')), 'L2102'),
 (r'^taco bomb', look('#edece9', '#2b2b2e', '#2b2b2e', '#e0302c', base='#39393c', text='TACO BOMB', awn=('flat', '#cf2a2a'), tower=('box', '#2b2b2e', '#2b2b2e')), 'L5501'),
 (r'^marbles', look('#e9e5db', '#9c3230', '#6f87a6', '#ffffff', base='#8f3a34', text='MARBLES', awn=('mansard', '#6f87a6'), tower=('box', '#54453f', '#54453f')), 'L4234'),
 (r'^peewee', look('#ded6c4', '#c9c0ac', '#ded6c4', '#c43a2c', base='#8f6a4c', text='PEEWEES', awn=('flat', '#c23a2c'), tower=('box', '#9a7352', '#8a6648')), 'L3873'),
 (r"^hank's waffles", look('#eadfc5', '#8f5f33', '#eadfc5', '#a5372a', base='#cdbf9f', text="HANK'S WAFFLES", awn=('mansard', '#9a6a3a')), 'L310'),
 (r'^bean machine', look('#41353a', '#2f2629', '#2f2629', '#f0dfe8', base='#33292d', text='BEAN MACHINE', awn=('flat', '#8a4a74')), 'L1669'),
 (r"^redshaw", look('#7d5c44', '#5f4433', '#5a3b2b', '#e8d7b0', base='#66493a', text="REDSHAW'S", awn=('porch', '#9a5b46')), 'L1676'),
 (r'^jackson firearms', look('#e9e8e6', '#b33a3f', '#2c3f78', '#ffffff', base='#b33a3f', text='JACKSON FIREARMS'), 'L2395'),
 (r'^iron ?(and|&) ?oak', look('#b064bd', '#6a4a86', '#2b2b30', '#f0eef2', base='#3d8f8a', text='IRON & OAK'), 'L1661'),
 (r'^pawn & gun', look('#cfc3ac', '#b9a98c', '#b9a98c', '#9c332a', base='#b3a78f', text='PAWN & GUN', awn=('mansard', '#b5a486')), 'L298'),
 (r"^buck's jewelry", look('#ebeae6', '#8c3a34', '#d9b13a', '#a3322a', base='#8c3a34', text="BUCK'S", awn=('porch', '#69737f')), 'L286'),
 (r'^vice city pawn', look('#e3b32f', '#c4952a', '#e3b32f', '#8c2f2b', base='#8c2f2b', text='VICE CITY PAWN', h=7.4), 'L539'),
 (r'^pawn stash', look('#f0efec', '#3558a5', '#f0efec', '#2c4a9a', base='#d9d7d2', stripe='#c4373c', text='PAWN STASH'), 'L910'),
 (r'^down ?town pawn', look('#d9a93a', '#2f3350', '#e0b13c', '#8f2c28', base='#2f3350', text='DOWN TOWN PAWN SHOP'), 'L1684'),
 (r'^fast cash', look('#f1ebd8', '#8f5a4c', '#e8b53a', '#3c2f2b', base='#d9d1bb', text='FAST CASH', awn=('mansard', '#8f5a4c')), 'L2567'),
 (r'^dutch courage', look('#4b4a4e', '#3a393d', '#3a393d', '#e58a9a', base='#3d3c40', text='DUTCH COURAGE'), 'L1320'),
 (r'^palmis liquor', look('#d98862', '#efe6d0', '#5d4030', '#f0dcb0', base='#b86f4f', text='PALMIS LIQUOR'), 'L3765'),
 (r'^ambrosia liquor', look('#e9e6df', '#7c3c35', '#7c3c35', '#e9dcc8', base='#c9c4ba', text='AMBROSIA LIQUORS', awn=('mansard', '#7c3c35')), 'L4236'),
 (r'^euroform', look('#2e2e30', '#d8a733', '#2e2e30', '#d8a733', base='#232325', text='EUROFORM', bays=2, bay='#3a3a3c'), 'L1369'),
 (r'^two wheel fury', look('#404245', '#d9572e', '#404245', '#f1efec', base='#333538', text='TWO WHEEL FURY', bays=2, bay='#d9572e'), 'L1608'),
 (r'^rideout', look('#3a58b8', '#2d4695', '#2d4695', '#f3f3f1', base='#2d4695', text='RIDEOUT CUSTOMS', bays=1, bay='#d8d4c6'), 'L2375'),
 (r'^vice vinyl', look('#e88a3a', '#3fae5a', '#2f2f33', '#f0e6d6', base='#3fae5a', text='VICE VINYL'), 'L1781'),
 (r'^payday loans', look('#efede7', '#4f9f7b', '#3f8f6b', '#ffffff', base='#d8d5cc', text='PAYDAY LOANS', awn=('mansard', '#62ab8a')), 'L1715'),
]
TYPE = {
 'convenience-stores': look('#e9e4d8', '#c3bba9', '#356a8a', '#ffffff', base='#c9c1b0', awn=('flat', '#5a7f93')), 'gas-stations': look('#e6e1d6', '#8d5a43', '#7d4a35', '#ffffff', base='#c6beae', canopy='#dcd8cf', stripe='#9a5a44', pump='#c9c5bc', text='GAS'),
 'gun-stores': look('#cfc7b4', '#4a4d46', '#3b3f3a', '#e9e2c8', base='#a59d8a'), 'banks': look('#ece8dd', '#c8c2b3', '#2f4d6b', '#ffffff', base='#cfc8b8', h=7), 'pay-n-spray': look('#4059a3', '#34488a', '#34488a', '#f2f2f2', bays=1),
 'mod-shops': look('#cdd0cf', '#4d5356', '#2c2d30', '#f0b23c', base='#9a9e9d', bays=2, bay='#a9aeb0'), 'fast-food': look('#ece2cd', '#b8432f', '#b8432f', '#fff1d0', base='#b98f6a', awn=('flat', '#c74a34')), 'pawn-shops': look('#e6ddc6', '#b38f3a', '#e3b32f', '#7a2b24', base='#bfb497'),
 'barbers': look('#ecdfd6', '#4c6a86', '#2b3c5c', '#ffffff', base='#cdbcb0', awn=('stripe', '#c2454a')), 'car-washes': look('#e8edee', '#3a8fb0', '#2f7f9f', '#ffffff', base='#a9c3cc', bays=3, bay='#3c4a50', text='CAR WASH'), 'liquor-stores': look('#e6dccb', '#7a3038', '#8c2f38', '#ffe9c0', base='#b9a992'),
 'garages': look('#c4c1b8', '#6d6b64', '#54524c', '#ffffff', base='#9d9a90', bays=2, bay='#8b8f90'), 'tattoos': look('#4a4550', '#2f2c34', '#26242a', '#e8567a', base='#37333c'), 'cafes': look('#f1e4cd', '#a9785a', '#6d4938', '#fbeed6', base='#cbb08d', awn=('stripe', '#c9694c')),
 'payday-loans': look('#e9e5d8', '#3f8f6b', '#2f7f57', '#ffef9f', base='#c6c0af'), 'jewelry-stores': look('#efeade', '#3a4350', '#28303c', '#ecca7a', base='#c9c2b2', awn=('flat', '#28303c')), 'public-services': look('#e3e0d6', '#9aa2a8', '#2c456f', '#ffffff', base='#bdb8aa', h=8.4),
 'gyms': look('#d5d8da', '#c2502f', '#2d3136', '#f06a3a', base='#9fa4a7'), 'bars-clubs': look('#9b6f86', '#5b3f57', '#3a2a3e', '#ff9ed0', base='#6d4c62', awn=('flat', '#5b3f57')), 'parking-garages': look('#d6d2c8', '#b9b5ab', '#2c5f9a', '#ffffff', base='#b9b5ab', h=13.2, text='PARKING'),
 'electronics': look('#e4e8ea', '#36506a', '#1f3c5a', '#7fe0ff', base='#b4bfc6'), 'casual-street': look('#efe8de', '#8a6a5a', '#3b3a40', '#ffffff', base='#cabfb1', awn=('flat', '#5d8f8a')), 'footwear': look('#ece9e4', '#c95a3a', '#c95a3a', '#ffffff', base='#c4bfb6'),
 'souvenir-swimwear': look('#f6d9c9', '#38a0a4', '#38a0a4', '#fff3da', base='#e0a58d', awn=('stripe', '#38a0a4')), 'sportswear': look('#e6e8ea', '#29415f', '#29415f', '#ffffff', base='#b3b9bf'), 'formal': look('#ece7dd', '#33302f', '#33302f', '#e9d8b4', base='#c2baab', awn=('flat', '#33302f')),
 'thrift': look('#e9ddc6', '#6f8f6a', '#6f8f6a', '#fff8e4', base='#bfae90'), 'arcade': look('#5c4a86', '#d94f9a', '#2c2446', '#6ff0ea', base='#40346a'), 'train-stations': look('#d9d6cc', '#5f7f8f', '#2f5f7f', '#ffffff', base='#b3afa3', h=7.2)}
WALLS = ['#f1e6d4', '#efd9c9', '#dfe9e2', '#e9e4d8', '#f3ead0', '#d9e4ea', '#eddcd8', '#e6e2cf', '#f0efe9']
DENSE = ('Ocean Beach', 'Washington Beach', 'Downtown', 'Tequesta', 'Shoreline', 'Little Cuba', 'Decor District', 'La Perle')
def rnd(key, k=0): return (zlib.crc32(('%s|%d' % (key, k)).encode()) & 0xffff) / 65535
def dim(h, f): return '#' + ''.join('%02x' % max(0, min(255, int(int(h[i:i + 2], 16) * f))) for i in (1, 3, 5))
def short(n):
    n = re.sub(r'\s*\(.*?\)', '', n); n = re.split(r'\s+-\s+|\s*/\s*(?=[A-Z][a-z])', n)[0]
    n = re.sub(r'\s+(Poolside|Rooftop|Outdoor|Lobby|Main|Champagne|Pool)?\s*Bar$', '', n) if len(n) > 18 else n
    w, o = n.split(), ''
    for q in w:
        if len(o) + len(q) > 19: break
        o = (o + ' ' + q).strip()
    return (o or n[:19]).upper()
def style(r):
    base = r['name']
    for rx, l, ph in BRAND:
        if re.search(rx, base, re.I) and not (r['category'] in ('bars-clubs', 'parking-garages')): return dict(l), ph
    l = dict(TYPE.get(r['category'], TYPE['casual-street']))
    if r['category'] not in ('tattoos', 'arcade', 'pay-n-spray', 'parking-garages', 'bars-clubs') and rnd(base, 5) < .7:
        l['wall'] = WALLS[int(rnd(base, 1) * 8.99)]; l['base'] = dim(l['wall'], .82)
    return l, ''

# ---------- geometry ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
GLYPH = {}
def lettering(s):
    if s not in GLYPH:
        c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.resolution_u = 1; c.size = 1; c.offset = .012; o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o)
        bpy.context.view_layer.update(); m = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); m.calc_loop_triangles()
        P = [(v.co.x, v.co.y) for v in m.vertices]; t = []
        for f in m.loop_triangles:
            a, b, e = (P[i] for i in f.vertices)
            if (b[0] - a[0]) * (e[1] - a[1]) - (b[1] - a[1]) * (e[0] - a[0]) < 0: b, e = e, b
            t.append((a, b, e))
        xs, ys = [p[0] for p in P] or [0], [p[1] for p in P] or [0]; GLYPH[s] = (t, min(xs), max(xs), min(ys), max(ys)); bpy.data.objects.remove(o)
    return GLYPH[s]
class Mesh:
    def __init__(self, ang): self.f, self.c, self.s = [], math.cos(ang), math.sin(ang)
    def p(self, u, v, z): return (u * self.c - v * self.s, u * self.s + v * self.c, z)
    def tri(self, a, b, c, col): self.f.append(((self.p(*a), self.p(*b), self.p(*c)), col))
    def quad(self, a, b, c, e, col): self.tri(a, b, c, col); self.tri(a, c, e, col)
    def box(self, u0, u1, v0, v1, z0, z1, col, top=None, under=None):
        a, b, c, e = (u0, v0), (u1, v0), (u1, v1), (u0, v1)
        for p, q in ((a, b), (b, c), (c, e), (e, a)): self.quad((*p, z0), (*q, z0), (*q, z1), (*p, z1), col)
        self.quad((*a, z1), (*b, z1), (*c, z1), (*e, z1), top or col)
        if z0 > .3: self.quad((*e, z0), (*c, z0), (*b, z0), (*a, z0), under or col)
class Side:
    """One wall. s runs left to right as seen from outside, t points outward."""
    def __init__(self, m, a, b):
        self.m, self.a, self.L = m, a, math.hypot(b[0] - a[0], b[1] - a[1]) or 1e-9; self.d = ((b[0] - a[0]) / self.L, (b[1] - a[1]) / self.L); self.n = (self.d[1], -self.d[0])
    def q(self, s, t, z): return (self.a[0] + self.d[0] * s + self.n[0] * t, self.a[1] + self.d[1] * s + self.n[1] * t, z)
    def quad(self, s0, s1, z0, z1, t, col): self.m.quad(self.q(s0, t, z0), self.q(s1, t, z0), self.q(s1, t, z1), self.q(s0, t, z1), col)
    def box(self, s0, s1, t0, t1, z0, z1, col, top=None, under=None):
        q, m = self.q, self.m
        self.quad(s0, s1, z0, z1, t1, col); m.quad(q(s1, t1, z0), q(s1, t0, z0), q(s1, t0, z1), q(s1, t1, z1), col); m.quad(q(s0, t0, z0), q(s0, t1, z0), q(s0, t1, z1), q(s0, t0, z1), col)
        m.quad(q(s0, t1, z1), q(s1, t1, z1), q(s1, t0, z1), q(s0, t0, z1), top or col)
        if z0 > .3: m.quad(q(s0, t0, z0), q(s1, t0, z0), q(s1, t1, z0), q(s0, t1, z0), under or col)
    def slope(self, s0, s1, t0, t1, z0, z1, col, ends=True):       # roof falling from z1 at t0 to z0 at t1
        q, m = self.q, self.m; m.quad(q(s0, t1, z0), q(s1, t1, z0), q(s1, t0, z1), q(s0, t0, z1), col); m.quad(q(s0, t0, z1), q(s1, t0, z1), q(s1, t1, z0), q(s0, t1, z0), dimc(col))
        if ends: m.tri(q(s0, t0, z0), q(s0, t1, z0), q(s0, t0, z1), col); m.tri(q(s1, t1, z0), q(s1, t0, z0), q(s1, t0, z1), col)
    def text(self, txt, sc, z, size, t, col, width=99):
        tri, x0, x1, y0, y1 = lettering(txt)
        if not tri: return 0
        k = min(size / (y1 - y0), width / (x1 - x0)); w = (x1 - x0) * k
        for f in tri: self.m.tri(*[self.q(sc - w / 2 + (x - x0) * k, t, z + (y - (y0 + y1) / 2) * k) for x, y in f], col)
        return w
def dimc(col): return col[:2] + dim(col[2:], .62)
def poly_area(p): return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) / 2
def inside(x, y, p):
    c = False
    for a, b in zip(p, p[1:] + p[:1]):
        if (a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]: c = not c
    return c
def seg(x, y, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]; l = dx * dx + dy * dy; t = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)) if l else 0
    return math.hypot(x - a[0] - t * dx, y - a[1] - t * dy), t
def earcut(p):
    from mathutils.geometry import tessellate_polygon
    from mathutils import Vector
    out = []
    for t in tessellate_polygon([[Vector((x, y, 0)) for x, y in p]]):
        a, b, c = (p[i] for i in t)
        if (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0: b, c = c, b
        out.append((a, b, c))
    return out
def shell(m, poly, h, l, floors, bands=False):
    wall, base, trim = l['wall'], l.get('base', dim(l['wall'], .8)), l['trim']
    for a, b in zip(poly, poly[1:] + poly[:1]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L < .05: continue
        s = Side(m, a, b)
        if bands: s.quad(0, L, 0, h - .9, 0, 'h_' + wall); s.quad(0, L, h - .9, h, 0, 's_' + wall)
        else:
            s.quad(0, L, 0, .8, 0, 's_' + base); lo = 3.52 if floors > 1 else h - .55; s.quad(0, L, .8, lo, 0, 's_' + wall)
            if floors > 1: s.quad(0, L, lo, h - .55, 0, 'f_' + wall)
            s.quad(0, L, h - .55, h, 0, 's_' + trim)
        if L > 1: s.quad(L, 0, h - .55, h, -.3, 's_' + dim(trim, .8)); s.m.quad(s.q(0, 0, h), s.q(L, 0, h), s.q(L, -.3, h), s.q(0, -.3, h), 's_' + trim)
    g = ['#c3c1b9', '#b3b2ac', '#cfccc2', '#a9aaa6'][int(rnd(str(poly[0]), 2) * 3.99)]
    for t in earcut(poly): m.tri(*[(x, y, h - .5) for x, y in t], 's_' + g)
    us, vs = [p[0] for p in poly], [p[1] for p in poly]; A = abs(poly_area(poly)); n = 0
    for k in range(24):                                              # rooftop units
        if n >= min(4, 1 + A / 260): break
        u, v = min(us) + rnd(str(A), k) * (max(us) - min(us)), min(vs) + rnd(str(A), k + 40) * (max(vs) - min(vs)); w = .9 + rnd(str(A), k + 80) * .7
        if all(inside(u + i, v + j, poly) for i in (-w - .8, w + .8) for j in (-w - .5, w + .5)): m.box(u - w, u + w, v - w * .7, v + w * .7, h - .5, h + .55 + .5 * rnd(str(A), k + 9), 's_#b9bdbd', 's_#a3a7a7'); n += 1
def storefront(s, sc, w, h, l, name, floors, off=0):
    """Glass, door, awning and lettered sign centred at sc."""
    w = min(w, s.L - .5); a, b = max(.2, sc - w / 2), min(s.L - .2, sc + w / 2)
    if b - a < 2.2: return
    w, sc, top = b - a, (a + b) / 2, min(3.05, h - 1.6); bays = l.get('bays', 0)
    if off: s.box(a - .15, b + .15, 0, off, 0, min(h, 4.5), 's_' + l['wall'])
    t = off + .05
    if bays:
        n = max(1, min(bays, int(w / 4.6))); bw = min(3.9, w / (n + .6) - .5); x = a + .4
        for i in range(n):
            s.box(x - .22, x + bw + .22, off, off + .16, 0, 3.45, 's_' + l.get('bay', '#8b8f90')); s.quad(x, x + bw, 0, 3.2, off + .18, 's_' + ('#35332f' if l.get('bay') == '#7d3b32' or l.get('text') == 'CAR WASH' else dim(l.get('bay', '#8b8f90'), .84))); x += bw + .9
        if b - x > 1.6: s.quad(x, b - .2, .75, top, t, 'w_#7c98a0')
    else:
        s.quad(a + .15, b - .15, .55, top, t, 'w_#86a3ab'); s.box(a + .15, b - .15, off, off + .12, 0, .55, 's_' + l.get('base', '#b5ad9c'))
        s.box(sc - .95, sc + .95, off, off + .1, 0, 2.62, 's_#4a4f52'); s.quad(sc - .82, sc + .82, .1, 2.5, off + .12, 'g_#8fb0bb')
    aw = l.get('awn'); zt = top + .22
    if aw:
        kind, col = aw; c = 's_' + col
        if kind == 'flat': s.box(a, b, off, off + 1.25, zt, zt + .2, c)
        elif kind in ('shed', 'lean'):
            d = 2.0 if kind == 'shed' else 2.6; s.slope(a, b, off, off + d, zt - .1, zt + .85, c)
            if kind == 'lean': [s.box(x, x + .16, off + d - .2, off + d - .04, 0, zt, c) for x in (a + .1, b - .26)]
        elif kind == 'mansard': s.slope(a - .2, b + .2, off, off + 1.5, zt, min(h + .1, zt + 1.35), c)
        elif kind == 'porch':
            s.slope(a - .2, b + .2, off, off + 2.9, zt, zt + .95, c); k = max(2, int(w / 3.4))
            for i in range(k + 1): x = a + .1 + (w - .36) * i / k; s.box(x, x + .16, off + 2.62, off + 2.78, 0, zt + .05, 's_#ebe9e2')
        elif kind == 'stripe':
            k = max(3, int(w / .9))
            for i in range(k): s.slope(a + w * i / k, a + w * (i + 1) / k, off, off + 1.15, zt - .1, zt + .65, c if i % 2 == 0 else 's_#f6f1e6', ends=i in (0, k - 1))
    zs = max(zt + .95 if aw else zt + .55, min(h - .95, 4.3)); lift = {'mansard': .5, 'porch': .95, 'shed': .8, 'lean': .8, 'stripe': .55}.get(aw[0] if aw else '', 0); zs = max(zs, zt + lift + .45)
    sw = min(w * .92, .62 * .72 * len(name) + 1.2); plain = l['sign'] == l['wall']; H = .5
    if zs + H > h + .35: s.box(sc - sw / 2, sc + sw / 2, off - .02, off + .22, zs - H, zs + H, 's_' + (l['trim'] if plain else l['sign']))
    elif not plain: s.box(sc - sw / 2, sc + sw / 2, off, off + .12, zs - H, zs + H, 's_' + l['sign'])
    if l.get('stripe') and not l.get('canopy'): s.quad(.1, s.L - .1, h - 1.0, h - .8, .03, 's_' + l['stripe'])
    s.text(name, sc, zs, .62, off + .26, ('l_' if l['ink'].lower() not in ('#ffffff',) and rnd(name, 3) < .4 else 's_') + l['ink'], sw * .9)
def sides(m, t, poly, used, h, l, off=0):
    """Windows and a service door on the remaining walls. Their exact places are not known, so they stay plain."""
    full = len(t['pav']) == len(poly); door = False; order = sorted(range(len(poly)), key=lambda i: -(t['pav'][i] if full else 0)); n = 0
    for i in order:
        a, b = poly[i], poly[(i + 1) % len(poly)]; s = Side(m, a, b)
        if i in used or s.L < 4.5 or n > 4: continue
        n += 1; pav = t['pav'][i] if full else 0; k = int((s.L - 1.6) / (3.4 if pav > .35 else 5.6)); x0 = (s.L - (k - 1) * (3.4 if pav > .35 else 5.6)) / 2; st = 3.4 if pav > .35 else 5.6
        for j in range(min(k, 9)):
            x = x0 + j * st
            if not door and pav < .5 and j == 0: s.box(x - .55, x + .55, 0, .07, 0, 2.3, 's_' + dim(l['trim'], .8)); door = True; continue
            if pav > .35 and not l.get('bays'): s.box(x - 1.2, x + 1.2, 0, .06, .85, 2.75, 's_' + l['trim']); s.quad(x - 1.08, x + 1.08, .97, 2.63, .08, 'w_#86a3ab')
            else: s.box(x - .75, x + .75, 0, .05, 1.9, 2.75, 's_#6d7780')
def canopy(m, u0, u1, v0, v1, l, name):
    """Forecourt roof with columns, islands and pumps, sized from the outline on the map."""
    zb, zt = 4.75, 5.85; col, c2, pump = l['canopy'], l.get('canopy2'), l.get('pump', '#c9c5bc')
    if u1 - u0 < v1 - v0: axis = 1
    else: axis = 0
    m.box(u0, u1, v0, v1, zb, zt, 's_' + col, 's_#c4c3bd', 'l_#f4f3ea')
    ring = [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
    for a, b in zip(ring, ring[1:] + ring[:1]):
        s = Side(m, a, b); s.quad(0, s.L, zb, zb + .16, .02, 's_#f4f3ef')
        if l.get('stripe'): s.quad(0, s.L, zb + .3, zb + .52, .03, 's_' + l['stripe'])
        if c2:
            k = s.L * .62; s.quad(k, s.L, zb + .16, zt, .03, 's_' + c2)
            for i in range(6): s.quad(k - 1.5 + i * .5, k - 1.0 + i * .5, zb + .16 + (i % 2) * .47, zb + .63 + (i % 2) * .47, .045, 's_#26292e')
        if s.L > 5: s.text(name, s.L * (.3 if c2 else .5 if s.L < 9 else .24), (zb + zt) / 2 + .08, .66, .07, 's_' + (l['ink'] if name not in ('GLOBE OIL',) else '#2b2b2b'), s.L * .5)
    L, W = (u1 - u0, v1 - v0) if axis == 0 else (v1 - v0, u1 - u0); n = max(2, min(5, round(L / 7.2))); lanes = 2 if W > 9.5 else 1
    for i in range(n):
        for j in range(lanes):
            p = L * (i + .5) / n; q = W * (j + .5) / lanes; u, v = (u0 + p, v0 + q) if axis == 0 else (u0 + q, v0 + p)
            a, b = (1.7, .5) if axis == 0 else (.5, 1.7); m.box(u - a, u + a, v - b, v + b, 0, .2, 's_#d2d0c8'); m.box(u - .2, u + .2, v - .2, v + .2, .2, zb, 's_#efeeea')
            for k in (-1, 1):
                x, y = (u + k * 1.05, v) if axis == 0 else (u, v + k * 1.05); a, b = (.42, .27) if axis == 0 else (.27, .42)
                m.box(x - a, x + a, y - b, y + b, .2, 1.55, 's_#e9e8e3'); m.box(x - a - .03, x + a + .03, y - b - .03, y + b + .03, 1.55, 1.95, 's_' + pump); m.box(x - a * .7, x + a * .7, y - b - .04, y + b + .04, 1.0, 1.42, 's_#3b4145')

# ---------- group places by building ----------
def world(t, u, v): c, s = math.cos(t['ang']), math.sin(t['ang']); return t['cx'] + u * c - v * s, t['cy'] + u * s + v * c
def local(t, x, y): c, s = math.cos(t['ang']), math.sin(t['ang']); dx, dy = x - t['cx'], y - t['cy']; return dx * c + dy * s, -dx * s + dy * c
groups, loose = [], []
for t in T:
    r = INFO[t['key']]; gas = r['category'] == 'gas-stations'
    if 'poly' not in t or (gas and t['gap'] > 5): loose.append((r, t)); continue
    g = next((g for g in groups if math.hypot(g['t']['cx'] - t['cx'], g['t']['cy'] - t['cy']) < 3 and abs(g['t']['area'] - t['area']) < .08 * t['area'] + 6), None)
    if g: g['r'].append(r)
    else: groups.append({'t': t, 'r': [r]})
near_bld = [b for b in BLD if b[6] == 'b' and b[0] not in MARK['marks']]
pk, out, stat = Pack(), [], {}
def count(k): stat[k] = stat.get(k, 0) + 1
def emit(m, x, y, h, ring, rs, ref, kind):
    if not m.f: return
    key = 's%d' % len(out); pk.add(key, m.f); R = max(math.hypot(p[0], p[1]) for f, _ in m.f for p in f)
    out.append([key, round(x, 1), round(y, 1), round(h, 1), round(R, 1), kind, ref, [r['key'] for r in rs], [round(c, 1) for p in ring for c in p]]); count(kind)
def pick_side(t, poly, r, used):
    u, v = local(t, r['x'], r['y']); best = None
    for i, (a, b) in enumerate(zip(poly, poly[1:] + poly[:1])):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L < 3: continue
        d, k = seg(u, v, a, b); pav = t['pav'][i] if len(t['pav']) == len(poly) else .5
        sc = pav * 1.25 + .9 * math.exp(-d / 9) + .25 * min(L, 14) / 14 - .5 * sum(1 for j, c, _ in used if j == i and abs(c - k * L) < 9)
        if best is None or sc > best[0]: best = (sc, i, k * L, L, a, b)
    return best
def order(rs):      # who owns the look of the building
    pr = ['gas-stations', 'pay-n-spray', 'banks', 'fast-food', 'convenience-stores', 'gun-stores', 'mod-shops', 'car-washes', 'pawn-shops', 'liquor-stores', 'payday-loans', 'public-services']
    return sorted(rs, key=lambda r: pr.index(r['category']) if r['category'] in pr else 50)
def fronts(m, t, poly, rs, h, floors, off=0):
    used = []; done = set()
    for r in rs:
        nm = short(r['name']); l, ph = style(r)
        nm = (l.get('mart') if r['category'] == 'convenience-stores' and l.get('mart') else l.get('text')) or nm
        if nm in done: continue
        b = pick_side(t, poly, r, used)
        if not b or b[3] < 3: continue
        _, i, k, L, a, e = b; share = sum(1 for _ in rs); w = min(L - .4, 13 if share < 3 else 8.5) if off == 0 or L > 5 else L - .4
        k = max(w / 2 + .2, min(L - w / 2 - .2, k if L > w * 1.6 or share > 1 else L / 2)); taken = [(c, q) for j, c, q in used if j == i]
        if any(abs(k - c) < (w + q) / 2 + .3 for c, q in taken):        # neighbours share a wall: slide along it, narrow down, or leave the sign off
            spot = None
            for ww in (w, 6.5, 4.6):
                free = [x for x in [ww / 2 + .2 + .5 * n for n in range(int(max(0, (L - ww - .4) * 2)) + 1)] if all(abs(x - c) >= (ww + q) / 2 + .3 for c, q in taken)]
                if free: spot = (min(free, key=lambda x: abs(x - k)), ww); break
            if not spot: continue
            k, w = spot
        used.append((i, k, w)); done.add(nm)
        storefront(Side(m, a, e), k, w, h, l, nm, floors, off)
        if 'tower' in l and off == 0 and L > 9:                      # corner volume seen on several chains
            kind, c, c2 = l['tower']; s = Side(m, a, e); x = L - 3.8 if k <= L / 2 else .1; s.box(x, x + 3.7, -3.4, .5, 0, h + 1.5, 's_' + c, 's_' + c2)
            if kind == 'hip':
                q = [s.q(x - .3, .8, h + 1.5), s.q(x + 4, .8, h + 1.5), s.q(x + 4, -3.7, h + 1.5), s.q(x - .3, -3.7, h + 1.5)]; ap = s.q(x + 1.85, -1.45, h + 3.6)
                for p1, p2 in zip(q, q[1:] + q[:1]): m.tri(p1, p2, ap, 's_' + c2)
            s.text(nm, x + 1.85, h + .55, .6, .54, 's_' + l['ink'], 3.3)
    if off == 0: sides(m, t, poly, {i for i, _, _ in used}, h, style(rs[0])[0])
for g in groups:
    t, rs = g['t'], order(g['r']); poly = [tuple(p) for p in t['poly']]; lead = rs[0]; ring = [world(t, *p) for p in poly]
    if reserved(t['cx'], t['cy']): count('skip: hand-built scene'); continue
    us, vs = [p[0] for p in poly], [p[1] for p in poly]; pts = [(u, v) for u in [min(us) + (max(us) - min(us)) * (i + .5) / 12 for i in range(12)] for v in [min(vs) + (max(vs) - min(vs)) * (j + .5) / 12 for j in range(12)] if inside(u, v, poly)]
    if pts and sum(covered(*world(t, *p)) for p in pts) > .3 * len(pts): count('skip: measured landmark'); continue
    if any(inside(*local(t, b[2], b[3]), poly) or math.hypot(b[2] - t['cx'], b[3] - t['cy']) < 14 for b in near_bld): count('skip: landmark model'); continue
    gas = [r for r in rs if r['category'] == 'gas-stations']; other = [r for r in rs if r['category'] != 'gas-stations']; l, ph = style(lead); area = abs(poly_area(poly)); m = Mesh(t['ang']); body = poly; cano = None
    if gas and not other and area < 620: cano = (min(us), max(us), min(vs), max(vs)); body = None
    elif gas and other:
        gu, gv = local(t, gas[0]['x'], gas[0]['y']); su, sv = local(t, other[0]['x'], other[0]['y']); ax = 0 if abs(gu - su) > abs(gv - sv) else 1; g0, s0 = (gu, su) if ax == 0 else (gv, sv)
        if abs(g0 - s0) > 5:
            cut = min((p[ax] for p in poly if min(g0, s0) + 1 < p[ax] < max(g0, s0) - 1), key=lambda c: abs(c - (g0 + s0) / 2), default=(g0 + s0) / 2)
            def clip(sign):
                o = []
                for a, b in zip(poly, poly[1:] + poly[:1]):
                    fa, fb = (a[ax] - cut) * sign, (b[ax] - cut) * sign
                    if fa >= 0: o.append(a)
                    if (fa >= 0) != (fb >= 0): k = fa / (fa - fb); o.append((a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k))
                return o
            A, B = clip(1 if g0 > s0 else -1), clip(-1 if g0 > s0 else 1)
            if len(A) > 2 and len(B) > 2 and abs(poly_area(A)) > 35 and abs(poly_area(B)) > 35: cano = (min(p[0] for p in A), max(p[0] for p in A), min(p[1] for p in A), max(p[1] for p in A)); body = B
    if area > 1700 and body:
        if lead['category'] == 'parking-garages' and area < 9000: pass
        else:
            m = Mesh(t['ang']); fronts(m, t, poly, rs[:8], 5.2, 1, .55); emit(m, t['cx'], t['cy'], 4.6, ring, rs, ph, 'front'); continue
    h = 0
    if body:
        dense = any(k in (lead.get('area') or '') for k in DENSE); q = rnd('%d,%d' % (t['cx'], t['cy']))
        floors = 1 if not dense or gas or l.get('bays') or area < 120 else 1 + (q > .45) + (q > .8 and area > 300); h = l.get('h') or l.get('front') or (4.7 + min(area, 900) / 900 * 1.3 if floors == 1 else 3.52 * floors + 1.1)
        if l.get('h', 0) > 6: floors = max(2, round(l['h'] / 3.6))
        shell(m, body, h, l, floors, bands=lead['category'] == 'parking-garages')
        tt = dict(t) if body is poly else dict(t, pav=[]); fronts(m, tt, body, [r for r in rs if r not in gas] or rs, h, floors)
    if cano: l2, ph2 = style(gas[0]); ph = ph or ph2; canopy(m, *cano, {**TYPE['gas-stations'], **l2} if 'canopy' not in l2 else l2, l2.get('text') or 'GAS'); h = max(h, 5.85)
    emit(m, t['cx'], t['cy'], h, ring, rs, ph, 'station' if cano else 'shop')
for r, t in loose:          # pumps whose roof is not drawn on the map: standard canopy at the pin
    if r['category'] != 'gas-stations' or reserved(r['x'], r['y']): count('no outline: ' + ('gas' if r['category'] == 'gas-stations' else 'other')); continue
    l, ph = style(r); l = l if 'canopy' in l else {**TYPE['gas-stations'], **l}; m = Mesh(t.get('ang', 0)); u0, v0 = 7.2, 3.9
    canopy(m, -u0, u0, -v0, v0, l, l.get('text') or 'GAS'); c, s = math.cos(t.get('ang', 0)), math.sin(t.get('ang', 0))
    emit(m, r['x'], r['y'], 5.85, [(r['x'] + u * c - v * s, r['y'] + u * s + v * c) for u, v in ((-u0, -v0), (u0, -v0), (u0, v0), (-u0, v0))], [r], ph, 'canopy')
pk.write(assets + '/shops.bin', shops=out); print(stat); print('photo-based', sum(bool(o[6]) for o in out), 'of', len(out), 'places', sum(len(o[7]) for o in out))
