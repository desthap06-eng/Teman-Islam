#!/usr/bin/env python3
"""
TemanIslam — server demo LOKAL (hanya butuh Python 3, tanpa instalasi apa pun).
Melayani web di http://localhost:8000 dan meneruskan pertanyaan chatbot ke Gemini.
Kunci API dibaca dari file server/.env  (atau variabel lingkungan GEMINI_API_KEY)
sehingga TIDAK perlu ditaruh di JavaScript.

Jalankan dari folder proyek:   python server/local_server.py
"""
import json, os, pathlib, sys, urllib.request, urllib.error, urllib.parse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = pathlib.Path(__file__).resolve().parent.parent
PORT = int(os.environ.get('PORT', '8000'))
MODEL = os.environ.get('GEMINI_MODEL', 'gemini-3.5-flash-lite')
BASE = os.environ.get('GEMINI_BASE', 'https://generativelanguage.googleapis.com')

def load_key():
    key = os.environ.get('GEMINI_API_KEY', '').strip()
    env = ROOT / 'server' / '.env'
    if not key and env.exists():
        for line in env.read_text(encoding='utf8').splitlines():
            if line.strip().startswith('GEMINI_API_KEY='):
                key = line.split('=', 1)[1].strip().strip('"\'')
    return key

def load_prompt():
    txt = (ROOT / 'js' / 'knowledge.js').read_text(encoding='utf8')
    start = txt.index('window.TI_SYSTEM_PROMPT = ') + len('window.TI_SYSTEM_PROMPT = ')
    return json.loads(txt[start:].strip().rstrip(';'))

KEY, PROMPT = load_key(), load_prompt()

def call_gemini(history):
    contents = [{'role': 'user' if m['role'] == 'user' else 'model', 'parts': [{'text': str(m['content'])[:1000]}]}
                for m in history[-12:] if m.get('role') in ('user', 'assistant')]
    while contents and contents[0]['role'] != 'user':
        contents.pop(0)
    if not contents or contents[-1]['role'] != 'user':
        return 400, {'error': 'bad_request', 'detail': 'Pesan tidak valid'}
    payload = json.dumps({
        'systemInstruction': {'parts': [{'text': PROMPT}]},
        'contents': contents,
        'generationConfig': {'temperature': 0.4, 'maxOutputTokens': 800},
    }).encode('utf8')
    url = f'{BASE}/v1beta/models/{MODEL}:generateContent'
    last = (502, {'error': 'upstream', 'detail': 'Tidak ada respons'})
    # Coba kunci lewat header; bila ditolak, ulangi lewat parameter ?key= (kompatibilitas kunci "AQ.")
    for mode in ('header', 'query'):
        u = url if mode == 'header' else url + '?key=' + urllib.parse.quote(KEY)
        headers = {'Content-Type': 'application/json'}
        if mode == 'header':
            headers['x-goog-api-key'] = KEY
        req = urllib.request.Request(u, data=payload, headers=headers, method='POST')
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                data = json.loads(r.read().decode('utf8'))
            parts = ((data.get('candidates') or [{}])[0].get('content') or {}).get('parts') or []
            text = ''.join(p.get('text', '') for p in parts).strip()
            return 200, {'reply': text or 'Maaf, aku belum bisa menjawab pertanyaan itu. Coba kalimat lain, ya.'}
        except urllib.error.HTTPError as e:
            body = e.read().decode('utf8', 'replace')
            try: msg = json.loads(body)['error']['message']
            except Exception: msg = body[:300]
            print(f'[Gemini {e.code}] ({mode}) {msg}', file=sys.stderr)
            last = (429 if e.code == 429 else 502, {'error': 'rate' if e.code == 429 else 'upstream', 'status': e.code, 'detail': msg})
            if e.code not in (400, 401, 403):
                break
        except Exception as e:
            print(f'[Gemini ERR] {e}', file=sys.stderr)
            return 502, {'error': 'offline', 'detail': str(e)}
    return last

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=str(ROOT), **k)
    def log_message(self, fmt, *args): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def do_POST(self):
        if self.path != '/api/chat':
            self.send_error(404); return
        if not KEY:
            self.reply(500, {'error': 'config', 'detail': 'GEMINI_API_KEY belum diisi di server/.env'}); return
        try:
            n = int(self.headers.get('Content-Length', 0))
            body = json.loads(self.rfile.read(min(n, 100_000)).decode('utf8'))
            history = body.get('messages', [])
        except Exception:
            self.reply(400, {'error': 'bad_request'}); return
        self.reply(*call_gemini(history))
    def reply(self, status, obj):
        data = json.dumps(obj, ensure_ascii=False).encode('utf8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers(); self.wfile.write(data)

if __name__ == '__main__':
    print(f'\n  TemanIslam berjalan di  http://localhost:{PORT}')
    print('  Kunci API :', 'terbaca' if KEY else 'BELUM DIISI (isi server/.env)')
    print('  Tekan Ctrl+C untuk berhenti\n')
    ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
