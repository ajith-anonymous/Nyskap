"""Local dev server for the Nyskap site.

Same as `python -m http.server`, but tells the browser not to cache,
so a normal refresh always shows the latest edits.
Usage:  python tools/serve.py [port]   (default 5173)
"""
import http.server, os, re, sys

class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        super().end_headers()

    # Never hand out .env, .git and other hidden files.
    def translate_path(self, path):
        p = super().translate_path(path)
        hidden = any(x.startswith('.') for x in os.path.relpath(p, os.getcwd()).split(os.sep) if x != '.')
        return os.path.join(p, 'not-served') if hidden else p

    # Unknown addresses get the site's own 404 page, as they do on the real host.
    def send_error(self, code, message=None, explain=None):
        page = os.path.join(os.getcwd(), '404.html')
        if code != 404 or not os.path.isfile(page) or 'text/html' not in self.headers.get('Accept', ''):
            return super().send_error(code, message, explain)
        body = open(page, 'rb').read()
        self.send_response(404)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    # Videos ask for parts of a file when you skip through them.
    def send_head(self):
        m = re.fullmatch(r'bytes=(\d+)-(\d*)', self.headers.get('Range', ''))
        path = self.translate_path(self.path)
        self.left = None
        if not m or not os.path.isfile(path):
            return super().send_head()
        size = os.path.getsize(path)
        start, end = int(m[1]), min(int(m[2] or size - 1), size - 1)
        if start > end:
            self.send_error(416)
            return None
        f = open(path, 'rb')
        f.seek(start)
        self.left = end - start + 1
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.send_header('Content-Length', str(self.left))
        self.end_headers()
        return f

    def copyfile(self, src, out):
        try:
            if self.left is None:
                return super().copyfile(src, out)
            while self.left > 0:
                part = src.read(min(65536, self.left))
                if not part:
                    break
                out.write(part)
                self.left -= len(part)
        except (ConnectionResetError, ConnectionAbortedError, BrokenPipeError):
            self.close_connection = True   # the browser moved on

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
port = int(sys.argv[1]) if len(sys.argv) > 1 else 5173
print(f'Serving Nyskap on http://localhost:{port}')
http.server.ThreadingHTTPServer.request_queue_size = 128   # the default of 5 drops files when several pages load at once
http.server.ThreadingHTTPServer(('127.0.0.1', port), NoCache).serve_forever()
