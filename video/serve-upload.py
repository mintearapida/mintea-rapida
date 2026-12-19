#!/usr/bin/env python3
"""Încarcă fișiere (8090) — pagină de upload directă în panou.

GET /            → upload.html (pagina de upload)
GET /inbox-list  → JSON cu fișierele din inbox/
PUT /upload/inbox/<nume> → salvează în inbox/
"""
import json
import os
import urllib.parse
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

ROOT = os.path.dirname(os.path.abspath(__file__))
INBOX = os.path.join(os.path.dirname(ROOT), 'inbox')
PAGE = os.path.join(ROOT, 'upload.html')

class H(BaseHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split('?', 1)[0]
        if path in ('/', '/upload', '/upload/'):
            with open(PAGE, 'rb') as f:
                data = f.read()
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        elif path == '/inbox-list':
            os.makedirs(INBOX, exist_ok=True)
            items = [{'name': n, 'size': os.path.getsize(os.path.join(INBOX, n))}
                     for n in sorted(os.listdir(INBOX)) if not n.startswith('.')]
            body = json.dumps(items).encode()
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        else:
            self.send_error(404)

    def do_PUT(self):
        if self.path.startswith('/upload/inbox/'):
            raw = urllib.parse.unquote(self.path[len('/upload/inbox/'):])
            name = os.path.basename(raw.replace('\x00', ''))
        else:
            self.send_error(404); return
        if not name:
            self.send_error(400); return
        n = int(self.headers.get('Content-Length', 0))
        data = self.rfile.read(n)
        os.makedirs(INBOX, exist_ok=True)
        with open(os.path.join(INBOX, name), 'wb') as f:
            f.write(data)
        body = f'OK {name} {len(data)}'.encode()
        self.send_response(200)
        self.send_header('Content-Type', 'text/plain; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, fmt, *args):
        print('[upload]', fmt % args)

if __name__ == '__main__':
    os.makedirs(INBOX, exist_ok=True)
    srv = ThreadingHTTPServer(('0.0.0.0', 8090), H)
    print('Upload server pe http://0.0.0.0:8090')
    srv.serve_forever()
