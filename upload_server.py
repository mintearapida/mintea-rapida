#!/usr/bin/env python3
"""Server mic de upload pentru workspace — http.server pe 0.0.0.0:8090.

GET  /              → pagina HTML (input file + drag & drop)
GET  /inbox-list    → JSON cu fișierele deja ajunse în inbox/
PUT  /upload/<nume> → salvează corpul cererii în inbox/<nume> (streaming)
POST /upload[/<nume>]
      · multipart/form-data  → salvează fiecare parte în inbox/
      · corp brut            → salvează corpul ca inbox/<nume>
      · ?nume= sau antet X-Filename țin numele pentru corpul brut

Numele de fișiere sunt sanitizate (fără căi de acces); numele duplicate
primesc sufix -2, -3 etc. — nimic nu se suprascrie.
"""
import json
import os
import re
import urllib.parse
from email import policy
from email.parser import BytesParser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
INBOX = os.path.join(ROOT, "inbox")
CHUNK = 1 << 20  # 1 MiB
MAX_MULTIPART = 256 * 1024 * 1024  # multipart se citește în memorie: limită generoasă

PAGE = r"""<!doctype html>
<html lang="ro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Încarcă fișiere — Mintea Rapidă</title>
<style>
  :root { --bg:#0d1220; --card:#151c30; --line:#26304d; --txt:#eef1ff; --dim:#9aa5c4; --acc:#ffd54a; --ok:#3ddc84; --bad:#ff5a5a; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--txt); font-family:system-ui,-apple-system,sans-serif; padding:20px; }
  h1 { font-size:22px; margin:6px 0 2px; }
  .sub { color:var(--dim); font-size:14px; margin-bottom:18px; }
  .zone { background:var(--card); border:2px dashed var(--line); border-radius:16px; padding:28px 16px; text-align:center; transition:.2s; }
  .zone.hot { border-color:var(--acc); background:#1b2340; }
  .zone p { margin:8px 0 14px; color:var(--dim); font-size:14px; }
  .btn { display:inline-block; background:var(--acc); color:#14102b; font-weight:800; font-size:16px; padding:14px 26px; border-radius:999px; border:0; cursor:pointer; }
  input[type=file] { display:none; }
  ul { list-style:none; padding:0; margin:18px 0 0; }
  li.item { background:var(--card); border:1px solid var(--line); border-radius:12px; padding:12px 14px; margin-bottom:10px; font-size:14px; }
  li.item .name { word-break:break-all; font-weight:600; }
  li.item .st { font-size:12px; margin-top:4px; color:var(--dim); }
  li.item.done .st { color:var(--ok); }
  li.item.err .st { color:var(--bad); }
  progress { width:100%; height:8px; margin-top:8px; accent-color:var(--acc); }
  .list-title { margin-top:26px; font-size:15px; font-weight:700; }
  .file { display:flex; justify-content:space-between; gap:10px; background:var(--card); border:1px solid var(--line); border-radius:10px; padding:10px 12px; margin-top:8px; font-size:13px; }
  .file .sz { color:var(--dim); white-space:nowrap; }
  .note { margin-top:22px; font-size:12px; color:var(--dim); line-height:1.5; }
</style>
</head>
<body>
  <h1>Încarcă fișiere</h1>
  <div class="sub">Fișierele ajung direct în workspace, în folderul <b>inbox/</b>. Le procesez eu după ce le trimiți.</div>

  <div class="zone" id="zone">
    <div style="font-size:34px">📦</div>
    <p>Trage fișierele aici<br>sau</p>
    <label class="btn" for="pick">Alege fișiere</label>
    <input id="pick" type="file" multiple>
    <p style="margin-top:14px">Poți selecta mai multe deodată (documente, imagini, video, zip — orice).</p>
  </div>

  <ul id="queue"></ul>

  <div class="list-title">Deja ajunse în inbox</div>
  <div id="inbox"></div>

  <div class="note">
    Upload-urile sunt salvate în folderul <b>inbox/</b> din workspace.<br>
    Linkul funcționează cât timp mediul de lucru este pornit.
  </div>

<script>
(function () {
  var zone = document.getElementById('zone');
  var pick = document.getElementById('pick');
  var queue = document.getElementById('queue');
  var inbox = document.getElementById('inbox');

  function fmtSize(n) {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
    if (n < 1073741824) return (n / 1048576).toFixed(1) + ' MB';
    return (n / 1073741824).toFixed(2) + ' GB';
  }

  function refreshInbox() {
    fetch('inbox-list').then(function (r) { return r.json(); }).then(function (items) {
      inbox.textContent = '';
      if (!items.length) {
        var empty = document.createElement('div');
        empty.className = 'file';
        empty.textContent = 'Gol deocamdată.';
        inbox.appendChild(empty);
        return;
      }
      items.forEach(function (it) {
        var row = document.createElement('div');
        row.className = 'file';
        var nm = document.createElement('span');
        nm.textContent = it.name;
        var sz = document.createElement('span');
        sz.className = 'sz';
        sz.textContent = fmtSize(it.size);
        row.appendChild(nm);
        row.appendChild(sz);
        inbox.appendChild(row);
      });
    }).catch(function () {});
  }

  function upload(file) {
    var li = document.createElement('li');
    li.className = 'item';
    var nm = document.createElement('div');
    nm.className = 'name';
    nm.textContent = file.name;
    var st = document.createElement('div');
    st.className = 'st';
    st.textContent = 'Se încarcă… (' + fmtSize(file.size) + ')';
    var pr = document.createElement('progress');
    pr.max = 100;
    li.appendChild(nm);
    li.appendChild(st);
    li.appendChild(pr);
    queue.appendChild(li);

    var xhr = new XMLHttpRequest();
    xhr.open('PUT', 'upload/' + encodeURIComponent(file.name));
    xhr.upload.onprogress = function (e) {
      if (e.lengthComputable) pr.value = Math.round(100 * e.loaded / e.total);
    };
    xhr.onload = function () {
      if (xhr.status >= 200 && xhr.status < 300) {
        li.className = 'item done';
        st.textContent = 'Salvat ✓ (' + fmtSize(file.size) + ')';
        pr.remove();
        refreshInbox();
      } else {
        li.className = 'item err';
        st.textContent = 'Eroare ' + xhr.status + ': ' + xhr.responseText;
      }
    };
    xhr.onerror = function () {
      li.className = 'item err';
      st.textContent = 'Conexiune pierdută — încearcă din nou.';
    };
    xhr.send(file);
  }

  function take(files) {
    Array.prototype.forEach.call(files, upload);
  }

  pick.addEventListener('change', function () { take(pick.files); pick.value = ''; });

  ['dragenter', 'dragover'].forEach(function (ev) {
    zone.addEventListener(ev, function (e) { e.preventDefault(); zone.classList.add('hot'); });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    zone.addEventListener(ev, function (e) { e.preventDefault(); zone.classList.remove('hot'); });
  });
  zone.addEventListener('drop', function (e) {
    if (e.dataTransfer && e.dataTransfer.files.length) take(e.dataTransfer.files);
  });
  document.addEventListener('dragover', function (e) { e.preventDefault(); });
  document.addEventListener('drop', function (e) { e.preventDefault(); });

  refreshInbox();
})();
</script>
</body>
</html>
"""


def safe_name(name: str) -> str:
    """Nume de fișier sigur: fără căi, fără caractere de control, maxim 200 caractere."""
    name = (name or "").replace("\x00", "").strip()
    name = os.path.basename(name)
    name = re.sub(r"[\x00-\x1f]", "", name)
    return name[:200]


def unique_path(name: str) -> str:
    """cale unică în inbox/ — nu suprascrie fișiere existente."""
    base, ext = os.path.splitext(name)
    path = os.path.join(INBOX, name)
    i = 2
    while os.path.exists(path):
        path = os.path.join(INBOX, f"{base}-{i}{ext}")
        i += 1
    return path


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    # ---------- utilitare răspuns ----------
    def _send(self, code: int, body: bytes, ctype: str = "text/plain; charset=utf-8") -> None:
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def _send_json(self, code: int, obj) -> None:
        self._send(code, json.dumps(obj, ensure_ascii=False).encode(), "application/json; charset=utf-8")

    # ---------- GET ----------
    def do_GET(self) -> None:
        path = urllib.parse.urlparse(self.path).path
        if path in ("/", "/upload", "/upload/"):
            self._send(200, PAGE.encode(), "text/html; charset=utf-8")
        elif path == "/inbox-list":
            os.makedirs(INBOX, exist_ok=True)
            items = [
                {"name": n, "size": os.path.getsize(os.path.join(INBOX, n))}
                for n in sorted(os.listdir(INBOX))
                if not n.startswith(".")
            ]
            self._send_json(200, items)
        else:
            self._send(404, b"Not Found")

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Filename")
        self.send_header("Content-Length", "0")
        self.end_headers()

    # ---------- streaming corp brut pe disc ----------
    def _stream_body(self, dest: str, length: int) -> int:
        written = 0
        with open(dest, "wb") as f:
            left = length
            while left > 0:
                chunk = self.rfile.read(min(CHUNK, left))
                if not chunk:
                    break
                f.write(chunk)
                written += len(chunk)
                left -= len(chunk)
        return written

    def _content_length(self) -> int | None:
        try:
            return int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return None

    # ---------- PUT ----------
    def do_PUT(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)
        if not path.startswith("/upload"):
            self._send(404, b"Not Found")
            return
        raw = urllib.parse.unquote(path[len("/upload"):].lstrip("/"))
        name = safe_name(raw or (qs.get("nume") or qs.get("name") or [""])[0])
        length = self._content_length()
        if length is None or length < 0:
            self._send(400, b"Content-Length invalid")
            return
        if not name:
            self._send(400, "Lipsește numele fișierului".encode())
            return
        os.makedirs(INBOX, exist_ok=True)
        dest = unique_path(name)
        written = self._stream_body(dest, length)
        self._send_json(200, {"ok": True, "name": os.path.basename(dest), "size": written})

    # ---------- POST ----------
    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)
        if not path.startswith("/upload"):
            self._send(404, b"Not Found")
            return
        length = self._content_length()
        if length is None or length < 0:
            self._send(400, b"Content-Length invalid")
            return
        ctype = self.headers.get("Content-Type", "")

        if ctype.startswith("multipart/form-data"):
            if length > MAX_MULTIPART:
                self._send(413, "multipart prea mare — folosește PUT pentru fișiere mari".encode())
                return
            body = self.rfile.read(length)
            saved = self._save_multipart(ctype, body)
            if saved is None:
                self._send(400, b"multipart/form-data invalid")
                return
            self._send_json(200, {"ok": True, "files": saved})
            return

        # corp brut (echivalent cu PUT)
        raw = urllib.parse.unquote(path[len("/upload"):].lstrip("/"))
        name = safe_name(
            raw
            or self.headers.get("X-Filename", "")
            or (qs.get("nume") or qs.get("name") or [""])[0]
        )
        if not name:
            self._send(400, "Lipsește numele fișierului".encode())
            return
        os.makedirs(INBOX, exist_ok=True)
        dest = unique_path(name)
        written = self._stream_body(dest, length)
        self._send_json(200, {"ok": True, "name": os.path.basename(dest), "size": written})

    def _save_multipart(self, ctype: str, body: bytes):
        msg = BytesParser(policy=policy.default).parsebytes(
            b"Content-Type: " + ctype.encode() + b"\r\nMIME-Version: 1.0\r\n\r\n" + body
        )
        if not msg.is_multipart():
            return None
        os.makedirs(INBOX, exist_ok=True)
        saved = []
        for part in msg.iter_parts():
            data = part.get_payload(decode=True)
            if data is None:
                continue
            name = safe_name(part.get_filename() or "")
            if not name:
                continue
            dest = unique_path(name)
            with open(dest, "wb") as f:
                f.write(data)
            saved.append({"name": os.path.basename(dest), "size": len(data)})
        return saved

    # ---------- jurnal ----------
    def log_message(self, fmt: str, *args) -> None:
        print("[upload]", fmt % args, flush=True)


def main() -> None:
    os.makedirs(INBOX, exist_ok=True)
    srv = ThreadingHTTPServer(("0.0.0.0", 8090), Handler)
    print("Upload server pe http://0.0.0.0:8090 → inbox/", flush=True)
    srv.serve_forever()


if __name__ == "__main__":
    main()
