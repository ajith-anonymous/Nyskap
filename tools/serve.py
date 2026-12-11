"""Local dev server for the Nyskap site.

Same as `python -m http.server`, but tells the browser not to cache,
so a normal refresh always shows the latest edits.
Usage:  python tools/serve.py [port]   (default 5173)
"""
import http.server, os, sys

class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        super().end_headers()

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
port = int(sys.argv[1]) if len(sys.argv) > 1 else 5173
print(f'Serving Nyskap on http://localhost:{port}')
http.server.ThreadingHTTPServer(('127.0.0.1', port), NoCache).serve_forever()
