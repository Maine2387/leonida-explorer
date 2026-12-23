"""Bakes assets/landmarks.bin from GTADB's measured building meshes.

blender -b --factory-startup -P tools/blender/landmarks.py -- <gtadb leonida/data folder> <landmarks.json> assets/landmarks.bin
Source: https://github.com/rolux/gtadb.org (leonida/data, map/data/6), CC BY 4.0. Shapes and positions are GTADB's.
Surface styles and colours were matched by eye to in-game photos; they are our addition.
"""
import bpy, bmesh, sys, json, math, os
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pack import Pack
src, marks_file, out = sys.argv[sys.argv.index('--') + 1:][:3]
L = json.load(open(marks_file))
first = json.load(open(src + '/buildings.json'))['meshes']
have = {m[0] for m in first}
meshes = first + [m for m in json.load(open(src + '/wireframes.json'))['meshes'] if m[0] not in have]

# id: (main surface, roof, podium surface)
W = '#e9e7e0'; R0 = 's_#b4b1a8'
STYLE = {
 'L222': ('f_#b9a58c', 's_#a8957e', 'f_#c2ae95'), 'L4': ('h_#a9c6d8', 's_#c8d2d6', 'h_#d6dde0'), 'L131': ('h_#dccfbb', 's_#c9bfae', 'h_#d8cdbd'),
 'L179': ('v_#e8e8e4', 's_#c4c6c6', 'h_#e2e0da'), 'L223': ('h_#a3c9da', 's_#bccbd0', 'h_#eceeec'), 'L184': ('h_#e9e8e4', 's_#5d6266', 'n_#e4e1da'),
 'L462': ('v_#dcc8a4', 's_#c3b08e', 'h_#e3dac8'), 'L458': ('f_#b1b4b6', R0, 'f_#c3c4c2'), 'L225': ('g_#47708c', 's_#5b7080', 'n_#cfc8bc'),
 'L188': ('h_#74685f', 's_#5f564f', 'h_#d6cfc6'), 'L242': ('h_#ebeeec', 's_#c7ccca', 'h_#e2ddd2'), 'L211': ('v_#cfb892', 's_#b8a27f', 's_#cbb592'),
 'L182': ('n_#d9d1c3', 's_#bfb6a8', 'n_#ddd6ca'), 'L205': ('f_#dccbae', 's_#c2b194', 'n_#ddd1bd'), 'L189': ('h_#93b5a4', 's_#a9bab0', 'n_#d9d8cf'),
 'L241': ('g_#3c485c', 's_#4b5260', 'n_#8d8f96'), 'L232': ('g_#5b8099', 's_#6f8492', 'n_#c9c5bc'), 'L229': ('f_#ccb5a8', 's_#b39f93', 'n_#d3c4ba'),
 'L221': ('h_#cbc1af', 's_#b0a795', 'n_#c8bda9'), 'L181': ('n_#ebeae6', 's_#c6c5c0', 'n_#e4e2dc'), 'L226': ('n_#eeebe5', 's_#cac7c0', 'n_#e6e1d8'),
 'L240': ('f_#e1e2df', 's_#c5c6c3', 'n_#dcdad4'), 'L122': ('f_#e8cdb8', 's_#c98f74', 'h_#ead9c8'), 'L9': ('h_#93b6cb', 's_#b7c6cd', 'h_#dfe3e2'),
 'L8': ('h_#8fb8cf', 's_#b7c6cd', 'h_#dfe3e2'), 'L2': ('h_#eeece7', 's_#cfcdc7', 'h_#e8e4db'), 'L61': ('h_#d5cabd', 's_#bcb2a6', 'h_#dfd6ca'),
 'L119': ('f_#dfd0bb', 's_#c4b59f', 'n_#e2d6c4'), 'L526': ('f_#dfe0de', 's_#c4c6c5', 'n_#d9d5cc'), 'L523': ('n_#d9c6a5', 's_#bfad8d', 'n_#dccdb3'),
 'L227': ('h_#dcece3', 's_#c0ccc5', 'h_#e8ebe6'), 'L118': ('h_#dbd1c1', 's_#c0b6a6', 'h_#e4dccf'), 'L1539': ('f_#e6dedb', 's_#cac2bf', 'n_#e2dbd4'),
 'L210': ('h_#d2e3db', 's_#b8c7c0', 'n_#dfdfd6'), 'L191': ('n_#dfdbd3', 's_#c0bcb4', 'n_#d8d3c9'), 'L228': ('n_#d9e0e3', 's_#bdc5c8', 'h_#eceeec'),
 'L705': ('h_#dccfbe', 's_#c2b5a4', 'h_#e4d9c9'), 'L206': ('f_#e7dcc6', 's_#cbbfa8', 'f_#e3d6be'), 'L10': ('h_#dfe4e7', 's_#c3c9cc', 'h_#e6e2d9'),
 'L209': ('f_#e8dbc1', 's_#cdbfa4', 'f_#e4d6ba'), 'L208': ('v_#ebe6db', 's_#cfcabf', 'n_#e4ddcf'), 'L461': ('f_#ddd0c8', 's_#c2b6ae', 'n_#dcd1c5'),
 'L1': ('h_#dacfb3', 's_#c0b599', 'h_#e2d9c3'), 'L524': ('v_#dfd9ce', 's_#c4beb3', 'n_#dad2c5'), 'L442': ('n_#d2dcda', 's_#b6c0be', 'h_#dfdfd8'),
 'L383': ('h_#c2bbb3', 's_#a7a098', 's_#b7b0a7'), 'L236': ('h_#e6dfc9', 's_#cdc6b0', 'h_#dfd8c8'), 'L70': ('f_#e2c995', 's_#b5593f', 'f_#e2c995'),
 'L224': ('f_#dccfb8', 's_#c0b39c', 'f_#d8cab2'), 'L569': ('v_#dfceb2', 's_#c4b498', 'v_#d9c7aa'), 'L121': ('h_#e5d3c0', 's_#c78f74', 'h_#e8dccd'),
 'L487': ('n_#837d76', 's_#6f6a64', 'n_#837d76'), 'L1977': ('h_#b9b2a9', 's_#a59e95', 'h_#a8473d'), 'L3031': ('f_#a7a79f', 's_#8e8e87', 'f_#a7a79f'),
 'L806': ('f_#e0cba8', 's_#8b6a50', 'f_#e0cba8'), 'L1829': ('f_#d9cdb9', 's_#b3a894', 'f_#d9cdb9'), 'L382': ('s_#f1ede2', 's_#d7d2c6', 's_#f1ede2'),
 'L4792': ('s_#e4e3dc', 's_#c9c8c1', 's_#dad8cf'), 'L996': ('s_#bdb6a9', 's_#a7a094', 's_#b5ada0'), 'L472': ('s_#c2bdb0', 's_#a8a398', 's_#b6b1a4'),
 'L399': ('s_#a39283', 's_#8a7b6e', 's_#96877a'), 'L733': ('s_#a9b8bf', 's_#93a2a9', 's_#a9b8bf'), 'L196': ('s_#dfe1e2', 's_#f1f2f2', 's_#cfd2d3'),
 'L187': ('s_#c9c7c4', 's_#e6e5e2', 's_#b9b7b4'), 'L127': ('s_#a7aaa2', 's_#8e938a', 's_#c4c6be'), 'L509': ('s_#cdbcaa', 's_#e4ddd2', 's_#bfae9c'),
 'L438': ('s_#eef0f1', 's_#eef0f1', 's_#c8cccd'), 'L113': ('s_#ece4d3', 's_#e2dac8', 's_#d9d0bd'), 'L6227': ('s_#aca28e', 's_#b8af9c', 's_#a0967f'),
 'L3754': ('s_#c4bfb4', 's_#cdc8bd', 's_#b7b2a7'), 'L833': ('s_#8f7d58', 's_#86754f', 's_#b9a689'), 'L609': ('s_#96958f', 's_#a5a49e', 's_#8b8a84'),
 'L330': ('s_#aa9478', 's_#978268', 's_#d8d2c4'), 'L3814': ('s_#968e7d', 's_#877f6f', 's_#968e7d'), 'L430': ('s_#a59f94', 's_#b3ada2', 's_#a59f94'),
 'L285': ('s_#96897a', 's_#877b6d', 's_#8a7d6e'), 'L317': ('s_#d9dad8', 's_#8f9394', 's_#c8c9c6'), 'L1548': ('s_#2f9a76', 's_#7f8482', 's_#2f9a76'),
 'L3789': ('s_#e0e0da', 's_#e8e8e3', 's_#c9c7bd'), 'L822': ('s_#a39f94', 's_#b1ada2', 's_#969287'), 'L3802': ('s_#a3937a', 's_#94856d', 's_#a3937a'),
 'L4000': ('s_#d5d5cd', 's_#dfdfd8', 's_#a59f92'), 'L345': ('s_#dcd9d1', 's_#c3c0b8', 'f_#d2cec4'), 'L402': ('s_#d8d0c0', 's_#d8d0c0', 's_#cbc2b1'),
 'L1778': ('s_#6c6550', 's_#5f5946', 's_#6c6550'), 'L3330': ('s_#a59f9b', 's_#938d89', 's_#8d8783'), 'L827': ('s_#d3d8da', 's_#bcc2c4', 's_#c8cbca'),
}
TANK = 's_#dedbd0'
for k, c in dict(L262='#e7e2d5', L164='#e6e2d6', L884='#dcdad0', L1735='#d6d3c7', L544='#cdd5d8', L314='#dfe4e5', L657='#c9cdcb', L885='#dcd7c6', L803='#80503c', L280='#ced4d4').items():
    STYLE[k] = ('s_' + c, 's_' + c, 's_' + c)
for k in ('L914', 'L915', 'L916', 'L917', 'L918', 'L919'): STYLE[k] = ('s_#ece4d5', 's_#93503f', 's_#ece4d5')
for k in ('L3820', 'L3821', 'L3819', 'L3579', 'L5110'): STYLE[k] = ('s_#8f9593', 's_#7f8583', 's_#8f9593')
for k in ('L830', 'L828'): STYLE[k] = ('s_#dfe6e8', 's_#e6ecee', 's_#b9bfc0')
SKIP = set()
WATCH = {'L3819', 'L3820', 'L3821', 'L3579', 'L5110'}
WATER = {'L1559', 'L270', 'L430', 'L317', 'L2942', 'L3422'}       # rises from the sea, so keep sea level as zero
BASE = {'L187': 2.0, 'L523': 1.5, 'L885': 2.0, 'L1548': 8.4, 'L526': 1.5, 'L509': 0.0}
red, white, black = 's_#c8402f', 's_#f3f0e8', 's_#33312f'

def paint(key, c, n, z, H, top, style):
    """Surface for one face. c is the centre relative to the origin, z its height, top the height of its own part."""
    main, roof, pod = style; flat = abs(n.z) > .72; up = n.z > .72
    if key == 'L264': return red if int(z / 21) % 2 == 0 else white
    if key in ('L1559',): return red if int(z / 6) % 2 else white
    if key == 'L270': return white if z < H * .8 else black
    if key == 'L3422': return black if z > H * .86 or .42 < z / H < .56 else white
    if key == 'L2942': return black if z > H * .84 else white
    if key in ('L5291', 'L1067'): return black if z > H * .85 else white
    if key == 'L400':
        if up: return 's_#bcb7ab'
        a = (math.atan2(c.y, c.x) / math.tau) % 1
        return 's_#33487d' if z > H * .66 else (red if int(a * 14) % 2 else white)
    if key == 'L6227' and z > H * .9: return 's_#8a7a4f'
    if key == 'L3754' and z > H * .88: return 's_#a88a52'
    if key == 'L996' and z > 24 and not flat: return red if int(z / 5) % 2 else white
    if key == 'L657' and z > H * .62: return 's_#b34f40'
    if key == 'L330' and z > 12: return 's_#aa9478'
    if key == 'L345' and .72 < z / H < .86 and not flat: return 'g_#4f7488'
    if key in ('L914', 'L915', 'L916', 'L917', 'L918', 'L919'):
        return roof if z / H > .84 else ('g_#4d6470' if .7 < z / H < .84 and not flat else main)
    if key == 'L438' and z > 8 and n.length and (int(math.degrees(math.atan2(z - 36, c.y)) / 12) % 6 == 0) and abs(math.hypot(z - 36, c.y) - 30) < 3.4: return 's_#e0603f'
    if key == 'L317' and up: return 's_#6f7577'
    if key == 'L806' and up: return roof
    if up: return roof
    if n.z < -.72: return 's_#8f8b83'
    if main[0] in 'sl': return pod if z < H * .16 else main
    if top < 6.5: return 's_' + pod[2:]
    return pod if top < H * .34 and H > 45 else main

bpy.ops.wm.read_factory_settings(use_empty=True)
pk, marks, CELL = Pack(), {}, 4
for key, name, vs, fs in meshes:
    if key in SKIP: continue
    bm = bmesh.new(); V = [bm.verts.new(vs[i:i + 3]) for i in range(0, len(vs), 3)]
    for i in range(0, len(fs), 3):
        a = fs[i:i + 3]
        if len(set(a)) == 3:
            try: bm.faces.new([V[j] for j in a])
            except ValueError: pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.03)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if len(bm.faces) > 1500:
        bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(4 if len(bm.faces) < 6000 else 9), verts=bm.verts, edges=bm.edges)
    bmesh.ops.triangulate(bm, faces=bm.faces); bm.verts.ensure_lookup_table(); bm.faces.ensure_lookup_table(); bm.verts.index_update()
    zs = [v.co.z for v in bm.verts]; base = BASE.get(key, 0 if key in WATER else max(min(zs), 0)); H = max(zs) - base
    # connected parts, so a tower and its podium can look different
    part, tops = {}, []
    for v in bm.verts:
        if v.index in part: continue
        stack, t = [v], -1e9; part[v.index] = len(tops)
        while stack:
            u = stack.pop(); t = max(t, u.co.z)
            for e in u.link_edges:
                o = e.other_vert(u)
                if o.index not in part: part[o.index] = len(tops); stack.append(o)
        tops.append(t - base)
    hi = [v.co for v in bm.verts if v.co.z > base + H * .7]
    ox, oy = (min(p.x for p in hi) + max(p.x for p in hi)) / 2, (min(p.y for p in hi) + max(p.y for p in hi)) / 2
    if key in ('L317', 'L1548'):
        xs, ys = [v.co.x for v in bm.verts], [v.co.y for v in bm.verts]; ox, oy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    org = Vector((ox, oy, base)); st = STYLE.get(key, (TANK, TANK, TANK)); faces, cells = [], set()
    for f in bm.faces:
        if f.calc_area() < .002: continue
        p = [v.co - org for v in f.verts]; c = (p[0] + p[1] + p[2]) / 3
        faces.append(([tuple(q) for q in p], paint(key, c, f.normal, c.z, H, tops[part[f.verts[0].index]], st)))
        if min(q.z for q in p) < 22 and abs(f.normal.z) > .2:       # ground cover, used to hide the plain blocks underneath
            q = [(v.co.x / CELL, v.co.y / CELL) for v in f.verts]; d = (q[1][1] - q[2][1]) * (q[0][0] - q[2][0]) + (q[2][0] - q[1][0]) * (q[0][1] - q[2][1])
            if abs(d) < 1e-9: continue
            for i in range(math.floor(min(a[0] for a in q)), math.ceil(max(a[0] for a in q)) + 1):
                for j in range(math.floor(min(a[1] for a in q)), math.ceil(max(a[1] for a in q)) + 1):
                    x, y = i + .5, j + .5
                    u = ((q[1][1] - q[2][1]) * (x - q[2][0]) + (q[2][0] - q[1][0]) * (y - q[2][1])) / d
                    w = ((q[2][1] - q[0][1]) * (x - q[2][0]) + (q[0][0] - q[2][0]) * (y - q[2][1])) / d
                    if u >= -.02 and w >= -.02 and u + w <= 1.02: cells.add((i, j))
    def tube(a, b, r, col, seg=6):
        a, b = Vector(a), Vector(b); d = (b - a).normalized(); s = d.cross(Vector((.3, .9, .1))).normalized(); t = d.cross(s)
        ring = [s * math.cos(i * math.tau / seg) * r + t * math.sin(i * math.tau / seg) * r for i in range(seg)]
        for i in range(seg):
            j = (i + 1) % seg; A, B, C, D = a + ring[i], a + ring[j], b + ring[j], b + ring[i]
            faces.append(([tuple(A), tuple(B), tuple(C)], col)); faces.append(([tuple(A), tuple(C), tuple(D)], col))
    if key == 'L885':       # only the tank was measured; its legs are ours
        for i in range(6): a = i * math.tau / 6; tube((8.4 * math.cos(a), 8.4 * math.sin(a), 0), (6.4 * math.cos(a), 6.4 * math.sin(a), 52), .42, TANK)
        tube((0, 0, 0), (0, 0, 52), 1.1, TANK, 8)
    if key in WATCH:        # the source gives the outer envelope of these lookout towers; draw the frame and cabin inside it
        mass = faces; faces = []; low, cab = [q for t, _ in mass for q in t if q[2] < H * .15], [q for t, _ in mass for q in t if q[2] > H * .72]
        rb, rt = max(max(abs(q[0]), abs(q[1])) for q in low), max(max(abs(q[0]), abs(q[1])) for q in cab); zc = H * .8; steel, k = 's_#8a908e', 5
        for i in range(k + 1):
            z = zc * i / k; r = rb + (rt * .8 - rb) * i / k; c = [(r, r, z), (-r, r, z), (-r, -r, z), (r, -r, z)]
            if i:
                for j in range(4): tube(prev[j], c[j], .17, steel, 4); tube(prev[j], c[(j + 1) % 4], .07, steel, 3); tube(prev[(j + 1) % 4], c[j], .07, steel, 3); tube(c[j], c[(j + 1) % 4], .1, steel, 4)
            prev = c
        def slab(r0, z0, r1, z1, col):
            A = [(r0, r0, z0), (-r0, r0, z0), (-r0, -r0, z0), (r0, -r0, z0)]; B = [(r1, r1, z1), (-r1, r1, z1), (-r1, -r1, z1), (r1, -r1, z1)]
            for j in range(4): n = (j + 1) % 4; faces.append(([A[j], A[n], B[n]], col)); faces.append(([A[j], B[n], B[j]], col))
            faces.append(([B[0], B[1], B[2]], col)); faces.append(([B[0], B[2], B[3]], col))
        w = rt * .82; slab(rt, zc, rt, zc + .25, 's_#a5876a'); slab(w, zc + .25, w, zc + 1.1, 's_#cfcabd'); slab(w * .98, zc + 1.1, w * .98, H - 1.7, 'g_#7f9aa3'); slab(rt, H - 1.7, .15, H, 's_#6f5548')
    pk.add(key, faces)
    far = max(math.hypot(q[0], q[1]) for t, _ in faces for q in t); near = max((v.co.xy - org.xy).length for v in bm.verts if v.co.z > base + H * .7)
    m = [round(ox, 1), round(oy, 1), round(H, 1), round(near, 1), round(far, 1)]
    if cells:
        i0, j0 = min(c[0] for c in cells), min(c[1] for c in cells); w, h = max(c[0] for c in cells) - i0 + 1, max(c[1] for c in cells) - j0 + 1
        rows = []
        for j in range(h):
            bits = ''.join('1' if (i0 + i, j0 + j) in cells else '0' for i in range(w)); bits += '0' * (-w % 4)
            rows.append('%0*x' % (len(bits) // 4, int(bits, 2)))
        m += [i0, j0, w, ''.join(rows)]
    marks[key] = m; bm.free()
pk.write(out, cell=CELL, marks=marks)
