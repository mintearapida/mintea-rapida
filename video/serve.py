#!/usr/bin/env python3
"""Pagina Video (8080) — arhiva de clipuri + upload.

GET  /              → index.html
GET  /upload        → pagina de upload (fișiere + zip-uri)
GET  /inbox-list    → JSON cu fișierele din inbox/
GET  /<fișier>      → fișiere statice din acest folder (mp4, jpg, png…)
PUT  /upload/inbox/<nume> → salvează în inbox/ (workspace primire fișiere)
PUT  /upload/<nume>       → salvează în uploads/ (clipuri pentru arhivă)
"""
import json
import os
import urllib.parse
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

ROOT = os.path.dirname(os.path.abspath(__file__))
INBOX = os.path.join(os.path.dirname(ROOT), 'inbox')

def safe_name(url_path, prefix):
    raw = urllib.parse.unquote(url_path[len(prefix):])
    return os.path.basename(raw.replace('\x00', ''))

class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def do_GET(self):
        path = self.path.split('?', 1)[0]
        if path in ('/upload', '/upload/'):
            return self.send_file(os.path.join(ROOT, 'upload.html'), 'text/html; charset=utf-8')
        if path == '/inbox-list':
            os.makedirs(INBOX, exist_ok=True)
            items = [{'name': n, 'size': os.path.getsize(os.path.join(INBOX, n))}
                     for n in sorted(os.listdir(INBOX)) if not n.startswith('.')]
            body = json.dumps(items).encode()
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def send_file(self, fs_path, ctype):
        try:
            with open(fs_path, 'rb') as f:
                data = f.read()
        except OSError:
            self.send_error(404); return
        self.send_response(200)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_PUT(self):
        if self.path.startswith('/upload/inbox/'):
            name = safe_name(self.path, '/upload/inbox/')
            dest_dir = INBOX
        elif self.path.startswith('/upload/'):
            name = safe_name(self.path, '/upload/')
            dest_dir = os.path.join(ROOT, 'uploads')
        else:
            self.send_error(404); return
        if not name:
            self.send_error(400); return
        n = int(self.headers.get('Content-Length', 0))
        data = self.rfile.read(n)
        os.makedirs(dest_dir, exist_ok=True)
        dest = os.path.join(dest_dir, name)
        with open(dest, 'wb') as f:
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
        print('[video]', fmt % args)

if __name__ == '__main__':
    os.makedirs(INBOX, exist_ok=True)
    srv = ThreadingHTTPServer(('0.0.0.0', 8080), H)
    print('Video server pe http://0.0.0.0:8080')
    srv.serve_forever()
