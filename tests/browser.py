"""Drives a throwaway headless Chrome over its debugging pipe. Standard library only."""
import base64, functools, http.server, json, os, select, shutil, subprocess, tempfile, threading, time

CHROME = next((p for p in [os.environ.get('CHROME', ''), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    shutil.which('google-chrome') or '', shutil.which('chromium') or ''] if p and os.path.exists(p)), None)


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 256
    def handle_error(self, request, address): pass  # Chrome closing mid-request


class Quiet(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    api = None
    def log_message(self, *a): pass
    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        code, out = self.api(body) if self.api and self.path == '/api/atlas' else (404, {})
        out = json.dumps(out).encode()
        self.send_response(code); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(out))); self.end_headers(); self.wfile.write(out)
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()


def serve(folder, api=None, port=0):
    """Serves a folder on a free local port. Returns (address, stop). api answers POST /api/atlas."""
    s = Server(('127.0.0.1', port), functools.partial(type('Site', (Quiet,), {'api': staticmethod(api) if api else None}), directory=folder))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    def stop(): s.shutdown(); s.server_close()
    return 'http://localhost:%d' % s.server_address[1], stop


class Browser:
    """One Chrome with one tab. Pass a profile folder to keep saved data between runs."""
    def __init__(self, size=(1200, 900), profile=None, flags=()):
        if not CHROME: raise SystemExit('Google Chrome was not found. Set CHROME to its path.')
        self.own = None if profile else tempfile.mkdtemp(prefix='lx-chrome-')
        out_r, out_w = os.pipe(); in_r, in_w = os.pipe()
        def wire():
            # Chrome reads commands on 3 and answers on 4. Move ours clear of those first.
            a, b = os.dup(out_r), os.dup(in_w)
            while a in (3, 4): a = os.dup(a)
            while b in (3, 4): b = os.dup(b)
            os.dup2(a, 3); os.dup2(b, 4)
        extra = ['--no-sandbox'] if os.environ.get('CI') else []
        if os.environ.get('NO_GPU'): extra += ['--use-angle=swiftshader', '--disable-gpu-rasterization']  # draw as GitHub's machines do
        self.p = subprocess.Popen([CHROME, '--headless=new', '--remote-debugging-pipe', '--user-data-dir=' + (profile or self.own), '--no-first-run',
            '--no-default-browser-check', '--use-mock-keychain', '--password-store=basic', '--enable-unsafe-swiftshader', '--window-size=%d,%d' % size, *extra, *flags, 'about:blank'],
            preexec_fn=wire, close_fds=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        os.close(out_r); os.close(in_w)
        self.w, self.r, self.n, self.buf, self.errors, self.rules, self.asked = out_w, in_r, 0, b'', [], [], []
        tab = self.call('Target.createTarget', {'url': 'about:blank'}, None)['targetId']
        self.s = self.call('Target.attachToTarget', {'targetId': tab, 'flatten': True}, None)['sessionId']
        for d in ('Page', 'Runtime', 'Network'): self.call(d + '.enable')

    def send(self, method, params=None, session=0):
        self.n += 1; msg = {'id': self.n, 'method': method, 'params': params or {}}
        if session == 0: msg['sessionId'] = self.s
        data = json.dumps(msg).encode() + b'\0'
        while data: data = data[os.write(self.w, data):]
        return self.n

    def answer(self, p):
        """Replies to one intercepted request from the rules given to fake()."""
        url = p['request']['url']; self.asked.append(url)
        got = next((r for test, r in self.rules if test in url), 'pass')
        if callable(got): got = got(url)
        if got == 'pass': return self.send('Fetch.continueRequest', {'requestId': p['requestId']})
        if got is None: return self.send('Fetch.failRequest', {'requestId': p['requestId'], 'errorReason': 'ConnectionRefused'})
        code, kind, body = got
        self.send('Fetch.fulfillRequest', {'requestId': p['requestId'], 'responseCode': code, 'body': base64.b64encode(body).decode(),
            'responseHeaders': [{'name': 'Content-Type', 'value': kind}, {'name': 'Access-Control-Allow-Origin', 'value': '*'}]})

    def fake(self, *rules):
        """Answers matching addresses here instead of on the network. A rule is (part of the address, reply).
        A reply is (status, type, bytes), None for unreachable, 'pass' for the real thing, or a function of the address."""
        self.rules = list(rules); self.call('Fetch.enable', {'patterns': [{'urlPattern': '*'}]})

    def call(self, method, params=None, session=0, wait=40):
        me = self.send(method, params, session); end = time.time() + wait
        while time.time() < end:
            while b'\0' in self.buf:
                raw, self.buf = self.buf.split(b'\0', 1); d = json.loads(raw)
                if d.get('id') == me:
                    if 'error' in d: raise RuntimeError(method + ': ' + d['error']['message'])
                    return d['result']
                p = d.get('params', {})
                if d.get('method') == 'Fetch.requestPaused': self.answer(p)
                if d.get('method') == 'Runtime.exceptionThrown':
                    x = p['exceptionDetails']; self.errors.append((x.get('exception', {}).get('description') or x.get('text', ''))[:300])
            if select.select([self.r], [], [], .25)[0]:
                got = os.read(self.r, 1 << 20)
                if not got: raise RuntimeError('Chrome closed')
                self.buf += got
        raise TimeoutError(method)

    def js(self, code, wait=40):
        """Runs an async function body in the page and returns its value."""
        r = self.call('Runtime.evaluate', {'expression': '(async()=>{' + code + '\n})()', 'awaitPromise': True, 'returnByValue': True, 'userGesture': True}, wait=wait)
        if 'exceptionDetails' in r: raise RuntimeError('page: ' + str(r['exceptionDetails'].get('exception', {}).get('description'))[:600])
        return r['result'].get('value')

    def until(self, test, wait=30, what=''):
        """Waits until an expression is true in the page."""
        end = time.time() + wait
        while time.time() < end:
            try:
                got = self.js('return ' + test, wait=max(2, end - time.time()))
                if got: return got
            except (RuntimeError, TimeoutError): pass
            time.sleep(.15)
        raise TimeoutError('Never happened: ' + (what or test))

    def clean(self):
        assert not self.errors, 'page errors: ' + ' | '.join(self.errors[:3])

    def go(self, url): self.call('Page.navigate', {'url': url})
    def block(self, *patterns): self.call('Network.setBlockedURLs', {'urls': list(patterns)})
    def phone(self): self.call('Emulation.setDeviceMetricsOverride', {'width': 390, 'height': 844, 'deviceScaleFactor': 2, 'mobile': True}); self.call('Emulation.setTouchEmulationEnabled', {'enabled': True})
    def shot(self, path):
        with open(path, 'wb') as f: f.write(base64.b64decode(self.call('Page.captureScreenshot', {'format': 'png'})['data']))

    def close(self):
        try: self.call('Browser.close', None, None, 4)
        except Exception: pass
        try: self.p.wait(6)
        except Exception: self.p.kill()
        for f in (self.w, self.r):
            try: os.close(f)
            except OSError: pass
        if self.own: shutil.rmtree(self.own, ignore_errors=True)
    def __enter__(self): return self
    def __exit__(self, *a): self.close()
