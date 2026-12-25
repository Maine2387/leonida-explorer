"""Refreshes this site's own copies of the pins and the wide-zoom map.

python3 tools/backup.py pins      -> assets/pins.json
python3 tools/backup.py picture   -> assets/leonida.webp, the whole state at once, made from map-day.bin
python3 tools/backup.py tiles     -> assets/map-day.bin and assets/map-night.bin (needs Google Chrome to encode images)
Pins: GTA6Help map data (CC BY 4.0; upstream rows keep their own terms). Tiles: Open GTA 6 Map (CC BY 4.0).
"""
import base64, json, os, struct, sys, tempfile, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(R, 'tests'))
PINS = 'https://gta6help.com/map/data/places.json'
TILES = 'https://gta6.fbritoferreira.com/tiles/'
KEEP = ('key', 'name', 'category', 'categoryName', 'group', 'x', 'y', 'area', 'near', 'note', 'realPlace', 'mapUrl', 'pageUrl', 'source', 'verification', 'lastChecked', 'photoUrl')
QUALITY, DEEP = .5, 2


def get(url):
    for n in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 map-backup'}), timeout=30).read()
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
            time.sleep(1 + n)
        except OSError: time.sleep(1 + n)
    raise SystemExit('Could not download ' + url)


def pins():
    d = json.loads(get(PINS)); items = d['items']
    if len(items) < 9000: raise SystemExit('Only %d pins came back. Keeping the old copy.' % len(items))
    out = {k: d[k] for k in ('title', 'description', 'attribution', 'cite_as', 'updated') if k in d}
    out['items'] = [{k: p[k] for k in KEEP if p.get(k) not in (None, '')} for p in items]
    with open(os.path.join(R, 'assets/pins.json'), 'w') as f: json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    print(len(items), 'pins, updated', d.get('updated'))


def tiles():
    from browser import Browser, serve
    jobs = [(t, z, y, x) for t in ('day', 'night') for z in range(DEEP + 1) for y in range(4 << z) for x in range(4 << z)]
    with ThreadPoolExecutor(16) as ex: got = dict(zip(jobs, ex.map(lambda j: get(TILES + '%s/%d/%d,%d,%d.webp' % (j[0], j[1], j[1], j[2], j[3])), jobs)))
    have = [j for j in jobs if got[j]]
    if len(have) < 300: raise SystemExit('Only %d tiles came back. Keeping the old copy.' % len(have))
    with tempfile.TemporaryDirectory() as tmp:
        for i, j in enumerate(have): open('%s/%d.webp' % (tmp, i), 'wb').write(got[j])
        open(tmp + '/index.html', 'w').write('<!doctype html>')
        base, stop = serve(tmp)
        with Browser() as b:
            b.go(base + '/'); b.until('location.origin===%r' % base)
            for i in range(0, len(have), 40):
                part = have[i:i + 40]
                enc = b.js("""return Promise.all(%s.map(async u=>{const m=await createImageBitmap(await(await fetch(u)).blob()),c=new OffscreenCanvas(m.width,m.height);c.getContext('2d').drawImage(m,0,0);
                    const d=new Uint8Array(await(await c.convertToBlob({type:'image/webp',quality:%s})).arrayBuffer());let s='';for(let i=0;i<d.length;i+=8192)s+=String.fromCharCode(...d.subarray(i,i+8192));return btoa(s)}))""" % (json.dumps(['/%d.webp' % (i + n) for n in range(len(part))]), QUALITY))
                for j, s in zip(part, enc): got[j] = base64.b64decode(s)
        stop()
    for theme in ('day', 'night'):
        index, body = {}, b''
        for j in have:
            if j[0] == theme: index['%d,%d,%d' % j[1:]] = [len(body), len(got[j])]; body += got[j]
        head = json.dumps(index, separators=(',', ':')).encode()
        with open(os.path.join(R, 'assets/map-%s.bin' % theme), 'wb') as f: f.write(struct.pack('<I', len(head)) + head + body)
        print(theme, len(index), 'tiles', len(body) // 1024, 'KB')


def picture():
    from browser import Browser, serve
    raw = open(os.path.join(R, 'assets/map-day.bin'), 'rb').read(); n = struct.unpack('<I', raw[:4])[0]; index = json.loads(raw[4:4 + n])
    left, top, wide, tall, size = -10400, 10400, 13600, 18600, 900
    with tempfile.TemporaryDirectory() as tmp:
        draw = []
        for k, (at, length) in index.items():
            z, y, x = map(int, k.split(','))
            if z == 1: open('%s/%d-%d.webp' % (tmp, x, y), 'wb').write(raw[4 + n + at:4 + n + at + length]); draw.append([x, y])
        open(tmp + '/index.html', 'w').write('<!doctype html>'); base, stop = serve(tmp)
        with Browser() as b:
            b.go(base + '/'); b.until('location.origin===%r' % base)
            data = b.js("""const s=%f,c=new OffscreenCanvas(%d,%d),g=c.getContext('2d');g.fillStyle='#2699a9';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';
                for(const [x,y] of %s){const m=await createImageBitmap(await(await fetch('/'+x+'-'+y+'.webp')).blob());g.drawImage(m,(x*4096-16384-(%d))*s,(y*4096-16384+(%d))*s,4096*s+.5,4096*s+.5)}
                const d=new Uint8Array(await(await c.convertToBlob({type:'image/webp',quality:.72})).arrayBuffer());let t='';for(let i=0;i<d.length;i+=8192)t+=String.fromCharCode(...d.subarray(i,i+8192));return btoa(t)""" % (size / wide, size, round(size * tall / wide), json.dumps(draw), left, top))
        stop()
    with open(os.path.join(R, 'assets/leonida.webp'), 'wb') as f: f.write(base64.b64decode(data))
    print('leonida.webp', os.path.getsize(os.path.join(R, 'assets/leonida.webp')) // 1024, 'KB')


if __name__ == '__main__': {'pins': pins, 'tiles': tiles, 'picture': picture}[sys.argv[1]]()
