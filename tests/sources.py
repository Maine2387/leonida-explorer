"""Checks the outside sources the map depends on. python3 tests/sources.py"""
import json, os, sys, urllib.request
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
problems, notes = [], []


def get(url):
    r = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 map-check', 'Origin': 'https://example.com'}), timeout=40)
    return r.read(), r.headers


def check(name, fn):
    try: notes.append('%s: %s' % (name, fn()))
    except Exception as e: problems.append('%s: %s' % (name, e))


def pins():
    raw, h = get('https://gta6help.com/map/data/places.json'); d = json.loads(raw); now = {p['key']: p for p in d['items']}
    if h.get('access-control-allow-origin') != '*': raise ValueError('browsers may no longer read it')
    ours = {p['key']: p for p in json.load(open(os.path.join(R, 'assets/pins.json')))['items']}
    gone, new = ours.keys() - now.keys(), now.keys() - ours.keys()
    moved = [k for k in ours.keys() & now.keys() if (ours[k]['x'], ours[k]['y']) != (now[k]['x'], now[k]['y'])]
    if len(now) < 9000: raise ValueError('only %d pins' % len(now))
    if len(gone) > len(ours) * .05: raise ValueError('%d pins lost their ids, so saved progress would break' % len(gone))
    text = '%d pins, updated %s. Since our copy: %d new, %d gone, %d moved' % (len(now), d.get('updated'), len(new), len(gone), len(moved))
    if len(new) + len(gone) + len(moved) > 250: raise ValueError(text + '. Refresh it with: python3 tools/backup.py pins')
    return text


def tile(base):
    def run():
        raw, h = get(base + 'day/5/5,56,48.webp')
        if h.get('access-control-allow-origin') != '*': raise ValueError('browsers may no longer read it')
        if raw[8:12] != b'WEBP': raise ValueError('not an image')
        return '%d KB' % (len(raw) // 1024)
    return run


def photo():
    p = next(p for p in json.load(open(os.path.join(R, 'assets/pins.json')))['items'] if p.get('photoUrl'))
    raw, h = get(p['photoUrl'])
    if not h.get('content-type', '').startswith('image/'): raise ValueError('not an image')
    return '%d KB' % (len(raw) // 1024)


check('Pins', pins)
check('Map tiles', tile('https://gta6.fbritoferreira.com/tiles/'))
check('Map tiles, second source', tile('https://raw.githubusercontent.com/fbritoferreira/gta6/main/public/tiles/'))
check('Pin photos', photo)
check('Building photos', lambda: '%d KB' % (len(get('https://raw.githubusercontent.com/rolux/gtadb.org/main/map/photos/6/L184,ig.jpg')[0]) // 1024))
print('\n'.join('ok      ' + n for n in notes)); print('\n'.join('PROBLEM ' + p for p in problems))
sys.exit(bool(problems))
