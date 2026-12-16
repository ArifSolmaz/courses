"""Optional one-click local HTTP fallback server (zero external dependencies)."""
import http.server
import socketserver
import webbrowser
from pathlib import Path

DSA_ROOT = Path(__file__).resolve().parents[1]
PORT = 8765


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DSA_ROOT.parents[1]), **kwargs)


if __name__ == "__main__":
    with socketserver.TCPServer(("127.0.0.1", PORT), Handler) as httpd:
        url = f"http://127.0.0.1:{PORT}/spring/dsa/index.html"
        print(f"Serving DSA locally at {url} (Ctrl+C to stop)")
        webbrowser.open(url)
        httpd.serve_forever()
