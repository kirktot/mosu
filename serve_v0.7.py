# 默書小幫手 v0.7 本機伺服器：指定檔案類型，避免 Windows 將 .js 當純文字
import http.server, functools, os, sys, webbrowser, threading
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
ROOT = os.path.dirname(os.path.abspath(__file__))
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js': 'text/javascript', '.html': 'text/html; charset=utf-8',
        '.wasm': 'application/wasm', '.mjs': 'text/javascript', '.onnx': 'application/octet-stream', '.txt': 'text/plain; charset=utf-8', '.gz': 'application/octet-stream', '': 'application/octet-stream'}
    def guess_type(self, path):
        return self.extensions_map.get(os.path.splitext(path)[1].lower(), 'application/octet-stream')
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache'); super().end_headers()
url = f'http://localhost:{PORT}/'
print('默書小幫手 v0.7 已開：' + url + '（關閉呢個視窗就會停）')
threading.Timer(1, lambda: webbrowser.open(url)).start()
http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(H, directory=ROOT)).serve_forever()
