"""Opens the built site in a real browser and checks what a player would notice.

python3 tests/smoke.py [name ...]     Build first, so dist/ is current. No outside site is contacted.
"""
import json, os, re, secrets, shutil, sys, tempfile, time, traceback
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from browser import Browser, serve

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DIST = os.path.join(R, 'dist')
NOWHERE = '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost'
PINS = open(os.path.join(R, 'assets/pins.json'), 'rb').read()
TILE = open(os.path.join(DIST, 'skyline.webp'), 'rb').read()
SITE, MIRROR = 'gta6.fbritoferreira.com/tiles/', 'raw.githubusercontent.com/fbritoferreira/'
live_pins = ('gta6help.com/map/data/places.json', (200, 'application/json', PINS))
def tiles(url): return (200, 'image/webp', TILE)
down = (503, 'text/plain', b'down')
LOADED = 'typeof points!=="undefined"&&points.length>10000&&!!document.querySelector("#map-message.hidden")'


class Page(Browser):
    """The app, open and loaded, with every outside address faked."""
    def __init__(self, base, rules, path='/', worker=False, **kw):
        super().__init__(flags=(NOWHERE,), **kw)
        if not worker: self.call('Network.setBypassServiceWorker', {'bypass': True})
        self.fake(*rules, ('localhost', 'pass'), ('blob:', 'pass'), ('data:', 'pass'), ('', None))
        self.go(base + path); self.until(LOADED, 40, 'pins loaded')


def normal(base):
    with Page(base, [live_pins, (SITE, tiles)]) as b:
        assert b.js('return LXSource.state()') == {'pins': 'live', 'tiles': 'live'}
        b.until('document.querySelectorAll(".leaflet-tile-loaded").length>3', 20, 'map tiles')
        for name in ('LXTracker.open()', 'LXCompanion.open()', 'LXBrowse.open("filters")', 'LXBrowse.open("results")'): b.js(name + ';await new Promise(r=>setTimeout(r,120))')
        assert b.js('LXTracker.open("complete");await new Promise(r=>setTimeout(r,200));return document.querySelectorAll(".ct-goal").length') == 35
        b.clean()


def pins_down(base):
    for reply in (None, down, (200, 'application/json', b'{"items":[]}'), (200, 'application/json', PINS[:900000])):
        with Page(base, [('gta6help.com/map/data', reply), (SITE, tiles)]) as b:
            assert b.js('return LXSource.state().pins') == 'own', reply and reply[0]
            assert 'saved copy' in b.js('return document.getElementById("dataset-date").textContent')
            b.clean()


def tiles_down(base):
    with Page(base, [live_pins, (SITE, None), (MIRROR, tiles)]) as b:
        b.until('LXSource.state().tiles==="mirror"', 25); b.until('document.querySelectorAll(".leaflet-tile-loaded").length>3', 20, 'tiles from the second source'); b.clean()
    with Page(base, [live_pins, (SITE, down), (MIRROR, down)]) as b:
        b.until('LXSource.state().tiles==="own"', 25); b.until('[...document.querySelectorAll(".leaflet-tile")].filter(t=>t.src.startsWith("blob:")&&t.naturalWidth).length>3', 20, 'tiles from the saved copy')
        # A close zoom is cut from the wide copy. Open water stays empty.
        assert b.js('return (await LXSource.tile("day",5,48,56)).byteLength') > 500
        assert b.js('return LXSource.tile("night",5,0,0)') is None
        b.clean()


def water(base):
    """A missing tile on a healthy source is open water, not a failure."""
    with Page(base, [live_pins, ('/tiles/day/3/3,0,0.webp', (404, 'text/plain', b'')), (SITE, tiles)]) as b:
        assert b.js('return LXSource.tile("day",3,0,0)') is None
        assert b.js('return LXSource.state().tiles') == 'live'


def three(base):
    with Page(base, [live_pins, (SITE, down), (MIRROR, down)]) as b:
        b.js('[...document.querySelectorAll("button")].find(x=>x.textContent.trim()==="3D map").click()')
        b.until('window.LX3D?.on&&(LX3D.city.lotKeys()?.length||0)>=127', 60, '3D city with every map source down')
        b.clean()


def offline(base):
    """First visit online, then the site and every source disappear."""
    folder = tempfile.mkdtemp(prefix='lx-offline-'); port = int(base.rsplit(':', 1)[1])
    mine, stop = serve(DIST)
    try:
        with Page(mine, [('gta6help.com/map/data', None)], worker=True, profile=folder) as b:
            b.until('(await navigator.serviceWorker.ready).active.state==="activated"', 40, 'offline copy installed')
            time.sleep(1)
        stop()
        with Browser(profile=folder, flags=(NOWHERE,)) as b:
            b.go(mine + '/'); b.until(LOADED, 40, 'pins after going offline')
            assert b.js('return points.length') > 10000
            assert b.js('LXTracker.open("complete");await new Promise(r=>setTimeout(r,200));return document.querySelectorAll(".ct-goal").length') == 35
            b.clean()
    finally: shutil.rmtree(folder, ignore_errors=True)


def area(base):
    """Download an area, go offline, and use it. Includes a coastal area with open-water tiles."""
    folder = tempfile.mkdtemp(prefix='lx-area-'); mine, stop = serve(DIST)
    sea = lambda url: (404, 'text/plain', b'') if '/5/' in url and int(url.rsplit(',', 1)[1].split('.')[0]) % 2 else tiles(url)
    try:
        with Page(mine, [live_pins, (SITE, sea), (MIRROR, sea)], worker=True, profile=folder) as b:
            b.until('(await navigator.serviceWorker.ready).active.state==="activated"', 40)
            b.call('Network.setBypassServiceWorker', {'bypass': True})
            got = b.js('return LXPacks.download({x:1500,y:2600},"Test beach","day")', 60)
            assert got['saved'] == got['total'] and not got['missing'], got
        stop()
        with Browser(profile=folder, flags=(NOWHERE,)) as b:
            b.go(mine + '/'); b.until(LOADED, 40); b.until('!!navigator.serviceWorker.controller', 10)
            assert b.js('const l=await LXPacks.list();return [l.length,l[0].missing.length]') == [1, 0]
            x, y = 1500, 2600; tx, ty = int((x + 16384) / 256), int((16384 - y) / 256); tx -= tx % 2
            assert b.js('const u=LXSource.hosts[0]+"day/5/5,%d,%d.webp";const r=await fetch(u);return r.ok&&(await r.arrayBuffer()).byteLength' % (ty, tx)) == len(TILE)
    finally: shutil.rmtree(folder, ignore_errors=True)


def vault():
    """A stand-in for api/atlas.js with the same rules for load, save and remove."""
    saved = {}
    def api(b):
        op, key = b.get('op'), b.get('auth', '')
        if op == 'updates': return 200, {'history': []}
        if op in ('report', 'suggest'): saved.setdefault('sent', []).append(b); return 201, {'queued': True}
        if not re.fullmatch('[0-9a-f]{64}', key): return 400, {}
        have = saved.get(key)
        if op == 'load': return (200, have) if have else (404, {})
        if op == 'save':
            if (have or {}).get('version') != b.get('version'): return 409, {}
            saved[key] = {'payload': b['payload'], 'version': secrets.token_hex(8)}; return 200, {'version': saved[key]['version']}
        return 400, {}
    return saved, api


def sync(base):
    """Two devices, one pairing code: marks from both end up on both, and a removal travels too."""
    saved, api = vault(); mine, stop = serve(DIST, api)
    ids = [p['key'] for p in json.loads(PINS)['items'] if p['category'] == 'payday-loans'][:3]
    press = lambda b, label: b.js('[...document.querySelectorAll("#sync-page button")].find(x=>x.textContent===%s).click()' % json.dumps(label))
    done = 'document.querySelector("#sync-page .sync-msg")?.textContent'
    mark = lambda b, i: b.js('toggleFound(byId.get(%s))' % json.dumps(ids[i]))
    found = lambda b: sorted(b.js('return [...found]'))
    with Page(mine, [live_pins, (SITE, tiles)]) as one, Page(mine, [live_pins, (SITE, tiles)]) as two:
        mark(one, 0); mark(two, 1)
        one.js('LXCompanion.show("sync")'); one.until('!!document.querySelector("#sync-page")'); press(one, 'Create private save'); one.until(done + '?.startsWith("Created")', 20)
        code = one.js('return document.querySelector(\'#sync-page input[aria-label="Private pairing code"]\').value'); assert len(code) == 43
        two.js('LXCompanion.show("sync")'); two.until('!!document.querySelector("#sync-page")')
        two.js('document.querySelector(\'#sync-page input[aria-label="Pairing code"]\').value=%s' % json.dumps(code)); press(two, 'Pair & merge')
        two.until(done + '==="Synced successfully."', 20); assert found(two) == sorted(ids[:2]), found(two)
        press(one, 'Sync now'); one.until('[...found].length===2', 20)
        mark(one, 0); press(one, 'Sync now'); one.until(done + '==="Synced successfully."', 20); time.sleep(.5)
        press(two, 'Sync now'); two.until('[...found].length===1', 20); assert found(two) == [ids[1]] == found(one)
        assert not any(i in json.dumps(saved) for i in ids), 'pins must be encrypted before upload'
        one.clean(); two.clean()
    stop()


def phone(base):
    with Page(base, [live_pins, (SITE, tiles)]) as b:
        b.phone(); b.go(base + '/'); b.until(LOADED, 40)
        assert b.js('return document.documentElement.scrollWidth<=innerWidth'), 'page scrolls sideways'
        b.js('LXTracker.open("complete");await new Promise(r=>setTimeout(r,300))'); assert b.js('return document.documentElement.scrollWidth<=innerWidth'), 'tracker scrolls sideways'
        b.clean()


def spot(base):
    """The pin card: photo, how it was placed, found, robbed and not there."""
    rows = json.loads(PINS)['items']; photo = next(p for p in rows if p.get('photoUrl') and p['category'] != 'landmark-unnamed'); bank = 'game:banks-7c4e6d30'; mine, stop = serve(DIST, vault()[1])
    press = lambda b, label: b.js('const x=[...document.querySelectorAll("#detail button")].find(x=>x.textContent===%s);if(!x)throw Error("no button "+%s);x.click();await new Promise(r=>setTimeout(r,80))' % ((json.dumps(label),) * 2))
    text = lambda b: b.js('return document.getElementById("detail").innerText')
    with Page(mine, [live_pins, (SITE, tiles), ('.png', tiles), ('.jpg', tiles), ('.webp', tiles)]) as b:
        b.js('selectPoint(byId.get(%s),true)' % json.dumps(photo['key'])); b.until('!!document.querySelector("#detail .shots img")', 20, 'pin photo')
        assert b.js('return document.querySelector("#detail .shots img").src') == photo['photoUrl']
        b.js('document.querySelector("#detail .shot").click()'); b.until('document.body.innerText.includes("Photo via GTA6Help")', 5, 'photo credit'); b.js('document.querySelector("#lx-lightbox button").click()')
        assert b.js('return !!document.querySelector("#detail .spot-how")')
        press(b, 'Found it'); assert b.js('return found.has(%s)' % json.dumps(photo['key'])); press(b, '✓ Found · undo'); assert not b.js('return found.size')
        press(b, 'Not there'); assert b.js('return LXSpots.isMissing(selected)'); press(b, 'Nothing here'); b.until('document.querySelector(".spot-status").textContent==="Sent. Thank you."', 10)
        press(b, 'Undo'); assert not b.js('return LXSpots.isMissing(selected)')
        b.js('selectPoint(byId.get(%s),true)' % json.dumps(bank)); press(b, 'Mark robbed'); assert b.js('return [LXTracker.line("banks").value,LXTracker.line("vaults").value,LXSpots.done(selected)]') == [1, 0, False]
        press(b, 'Vault emptied'); assert b.js('return [LXTracker.line("vaults").value,LXSpots.done(selected)]') == [1, True]
        # The same marks, ticked from the checklist.
        b.js('LXTracker.open("hundred");await new Promise(r=>setTimeout(r,200));document.querySelector(\'[data-line="banks"] .ct-place\').click();await new Promise(r=>setTimeout(r,100));document.querySelector(\'[data-line="banks"] .ct-rob .ct-check\').click()')
        assert b.js('return LXTracker.line("banks").value') == 2
        b.js('location.reload()'); time.sleep(.5); b.until(LOADED, 40); assert b.js('return LXTracker.line("banks").value') == 2, 'marks are kept after a reload'
        b.clean()
    stop()


def pages(base):
    """Search pages: no sideways scroll on a phone, links open the right pin."""
    names = sorted(os.listdir(os.path.join(DIST, 'place')))
    with Browser(flags=(NOWHERE,)) as b:
        b.fake(('localhost', 'pass'), ('', None)); b.phone()
        for path in ('/places/', '/places/banks/', '/places/convenience-stores/', *('/place/%s/' % n for n in names[::len(names) // 6])):
            b.go(base + path); b.until('location.pathname===%s&&document.readyState==="complete"' % json.dumps(path), 20)
            assert b.js('return document.documentElement.scrollWidth<=innerWidth'), path + ' scrolls sideways'
            assert b.js('return document.querySelectorAll("h1").length') == 1, path
        link = b.js('return document.querySelector(".closeup").getAttribute("href")')
    with Page(base, [live_pins, (SITE, tiles)], path=link) as b:
        b.until('!!selected', 10, 'the pin from a page link'); assert b.js('return selected.id') in __import__('urllib.parse', fromlist=['x']).unquote(link)


def street(base):
    """Street view: walls stop you, flying does not, pins open, and links come back to the same spot.
    Waits count frames or results, not seconds: without a graphics card one frame can take a second. NO_GPU=1 tries that."""
    ready = '!!LXRoam.state()&&!LXRoam.state().queue?.length&&document.querySelector(".rm-note").hidden'
    key = lambda b, k: b.js('document.querySelector(".rm").dispatchEvent(new KeyboardEvent("keydown",{key:%s,bubbles:true}))' % json.dumps(k))
    with Page(base, [live_pins, (SITE, down), (MIRROR, down)], size=(900, 760)) as b:
        b.js('LXRoam.open({x:-660,y:650,yaw:1.047,exact:true})'); b.until(ready, 120, 'street view with every map source down')
        shot = b.js('const s=LXRoam.state(),g=s.R.getContext();s.R.render(s.scene,s.cam);const n=new Set(),p=new Uint8Array(4);for(let i=1;i<20;i++)for(let j=1;j<12;j++){g.readPixels(g.drawingBufferWidth*i/20|0,g.drawingBufferHeight*j/12|0,1,1,g.RGBA,g.UNSIGNED_BYTE,p);n.add(p.join())}return n.size')
        assert shot > 40, 'the picture is almost empty: %d colours' % shot
        # Run at the hotel for 2.4 seconds of walking time. The wall has to hold.
        inside = b.js('const s=LXRoam.state();s.keys.add("w");s.keys.add("shift");let hit=0,ran=0,last=performance.now();while(ran<2.4){const t=await new Promise(r=>requestAnimationFrame(r));ran+=Math.min(.1,Math.max(0,(t-last)/1000));last=t;if(LXRoam.top(s.eye.x,s.eye.y)>1)hit++}s.keys.clear();return {hit,moved:Math.hypot(s.eye.x+660,s.eye.y-650)}', 120)
        assert inside['hit'] == 0 and inside['moved'] > 1, inside
        key(b, 'f'); b.until('LXRoam.state().eye.z>25', 60, 'flying'); key(b, 'f'); b.until('LXRoam.state().eye.z<3', 90, 'landing')
        b.js('const q=points.find(p=>p.category==="banks");await LXRoam.visit({x:q.x,y:q.y,pin:q})', 120); b.until('!!document.querySelector(".rm-target")', 60, 'the pin label')
        name = b.js('const q=points.find(p=>p.category==="banks");document.querySelector(".rm-target").click();[...document.querySelectorAll(".rm-card button")].find(b=>b.textContent==="Found it").click();return [found.has(q.id),Math.hypot(LXRoam.state().eye.x-q.x,LXRoam.state().eye.y-q.y)]')
        assert name[0] and name[1] < 125, name
        link = b.js('return LXRoam.address()').split('://', 1)[1].split('/', 1)[1]
        b.js('[...document.querySelectorAll(".rm-tools button")].find(b=>b.textContent==="Map").click()')
        assert b.js('return !document.querySelector(".rm")&&!LXRoam.state()&&map.getZoom()>=6'); b.clean()
    with Page(base, [live_pins, (SITE, tiles)], path='/' + link, size=(900, 760)) as b:
        b.until(ready, 120, 'street view from a link')
        assert [float(v) for v in link.split('walk=')[1].split('&')[0].replace('%2C', ',').split(',')][:2] == b.js('const e=LXRoam.state().eye;return [Math.round(e.x*10)/10,Math.round(e.y*10)/10]'); b.clean()


TESTS = [normal, pins_down, tiles_down, water, three, street, offline, area, sync, phone, spot, pages]


def main(names):
    chosen = [t for t in TESTS if not names or t.__name__ in names]; base, stop = serve(DIST); bad = 0
    def one(t):
        t0 = time.time()
        try: t(base); return t.__name__, None, time.time() - t0
        except Exception: return t.__name__, traceback.format_exc(limit=-3), time.time() - t0
    with ThreadPoolExecutor(int(os.environ.get('JOBS', 4))) as ex:
        for name, error, took in ex.map(one, chosen):
            print('%-7s %-12s %5.1fs' % ('FAILED' if error else 'ok', name, took), flush=True)
            if error: bad += 1; print(error)
    stop(); print('%d passed, %d failed' % (len(chosen) - bad, bad)); return bad


if __name__ == '__main__': sys.exit(1 if main(sys.argv[1:]) else 0)
