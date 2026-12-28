"""dist/를 로컬에서 확인하는 서버입니다. 정적 호스팅처럼 HTML을 gzip으로 보내 deck이 빨리 열리게 합니다.

사용: python3 serve.py [포트]   (기본 8767)
"""
import gzip, sys
from functools import lru_cache
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

DIST = Path(__file__).resolve().parent / "dist"


@lru_cache(maxsize=64)
def packed(path, mtime):
    return gzip.compress(Path(path).read_bytes(), 6)


class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(DIST), **kw)

    def log_message(self, *a):
        pass

    def do_GET(self):
        f = Path(self.translate_path(self.path))
        if f.is_dir():
            f = f / "index.html"
        if f.suffix in (".html", ".js", ".css") and f.exists() and "gzip" in self.headers.get("Accept-Encoding", ""):
            body = packed(str(f), f.stat().st_mtime)
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8" if f.suffix == ".html" else self.guess_type(str(f)))
            self.send_header("Content-Encoding", "gzip")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-cache" if f.name == "index.html" else "max-age=300")
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8767
    print(f"http://0.0.0.0:{port}")
    ThreadingHTTPServer(("0.0.0.0", port), H).serve_forever()
