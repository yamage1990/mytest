#!/usr/bin/env python3
"""Serve the workbench and a same-origin JSON API on 127.0.0.1:8765."""
import json
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "pages")
STORE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "store.json")
LOCK = threading.Lock()


def read_store():
    with LOCK:
        if not os.path.exists(STORE):
            return {"version": 0}
        try:
            with open(STORE, "r", encoding="utf-8") as handle:
                data = json.load(handle)
        except (OSError, json.JSONDecodeError):
            return {"version": 0}
        if not isinstance(data, dict):
            return {"version": 0}
        data.setdefault("version", 0)
        return data


def write_store(data):
    with LOCK:
        prev = 0
        if os.path.exists(STORE):
            try:
                with open(STORE, "r", encoding="utf-8") as handle:
                    prev = int(json.load(handle).get("version") or 0)
            except (OSError, json.JSONDecodeError, ValueError, AttributeError, TypeError):
                prev = 0
        saved = dict(data)
        saved["version"] = prev + 1
        os.makedirs(os.path.dirname(STORE), exist_ok=True)
        tmp = STORE + ".tmp"
        with open(tmp, "w", encoding="utf-8") as handle:
            json.dump(saved, handle, ensure_ascii=False)
        os.replace(tmp, STORE)
        return saved


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _json(self, code, payload):
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def _body(self):
        length = int(self.headers.get("Content-Length") or 0)
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        try:
            return json.loads(raw.decode("utf-8"))
        except json.JSONDecodeError:
            return None

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path == "/api/state":
            self._json(200, read_store())
            return
        if path == "/api/health":
            self._json(200, {"ok": True})
            return
        return super().do_GET()

    def do_POST(self):
        path = self.path.split("?", 1)[0]
        if path != "/api/state":
            self._json(404, {"error": "not found"})
            return
        data = self._body()
        if not isinstance(data, dict):
            self._json(400, {"error": "json object required"})
            return
        saved = write_store(data)
        self._json(200, {"ok": True, "version": saved["version"]})


def main():
    server = ThreadingHTTPServer(("127.0.0.1", 8765), Handler)
    print("http://127.0.0.1:8765/index.html", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
