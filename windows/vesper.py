"""Servidor opcional para los guardados de Imperio Criminal."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
import os
import sys
import sqlite3, subprocess, shutil
from contextlib import closing
import re

ORIGIN = "http://127.0.0.1:18992"
HTML = Path(__file__).with_name("Imperio_Criminal.html")
DB=Path(os.getenv("LOCALAPPDATA", str(Path.home()))) / "ImperioCriminal" / "Vesper3.sqlite"
PUBLIC=set(re.findall(r'(?:src|href)="([a-zA-Z_0-9.-]+[.](?:js|css|png|webmanifest))"',HTML.read_text(encoding="utf-8")))|{"sw.js","LICENCIAS.txt","icon-512.png","icon-maskable.png"}
MIME={".txt":"text/plain",".js":"text/javascript",".css":"text/css",".png":"image/png",".webmanifest":"application/manifest+json"}
def database(slot=None,payload=None):
    DB.parent.mkdir(exist_ok=True,parents=True)
    with closing(sqlite3.connect(DB,timeout=8)) as con, con:
        con.execute("CREATE TABLE IF NOT EXISTS partidas(id INTEGER PRIMARY KEY,slot INTEGER,json TEXT)")
        if payload is not None:
            row=con.execute("SELECT json FROM partidas WHERE slot=? ORDER BY id DESC LIMIT 1",(slot,)).fetchone()
            if not row or row[0]!=payload:
                con.execute("INSERT INTO partidas(slot,json) VALUES(?,?)",(slot,payload))
                con.execute("DELETE FROM partidas WHERE slot=? AND id NOT IN (SELECT id FROM partidas WHERE slot=? ORDER BY id DESC LIMIT 15)",(slot,slot))
            return True
        if slot is not None:
            result=con.execute("SELECT json FROM partidas WHERE slot=? ORDER BY id DESC LIMIT 1 OFFSET 1",(slot,)).fetchone()
            return result[0] if result else None
        return dict(con.execute("SELECT slot,json FROM partidas WHERE id IN (SELECT max(id) FROM partidas GROUP BY slot)"))

class Game(BaseHTTPRequestHandler):
    def handle(self):
        try:
            super().handle()
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            # Chrome puede cancelar las peticiones pendientes al recargar.
            self.close_connection = True

    def send_bytes(self, code, mime, data):
        self.send_response(code)
        self.send_header("Content-Type", mime if mime.startswith("image/") else mime + "; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Frame-Options", "DENY")
        self.end_headers()
        self.wfile.write(data)

    def send_json(self,v):
        self.send_bytes(200,'application/json',json.dumps(v).encode())

    def do_GET(self):
        if self.headers.get("Host")!=ORIGIN[7:]:
            return self.send_error(403)
        path=self.path.split("?")[0]
        if path in ("/","/index.html","/Imperio_Criminal.html"):
            return self.send_bytes(200,"text/html",HTML.read_bytes())
        if path=="/slots":
            return self.send_json(database())
        if path in ("/previous/1","/previous/2","/previous/3"):
            return self.send_json(database(int(path[-1])))
        if path[1:] in PUBLIC:
            f=HTML.with_name(path[1:])
            return self.send_bytes(200,MIME[f.suffix],f.read_bytes())
        self.send_error(404)

    def do_POST(self):
        if (self.path != "/save" or self.headers.get("Origin")!=ORIGIN
                or self.headers.get("Host")!=ORIGIN[7:] or self.headers.get_content_type()!="application/json"):
            return self.send_error(403)
        try:
            n=int(self.headers.get("Content-Length","0"))
            if not 0<n<=26000000:
                return self.send_error(400)
            obj=json.loads(self.rfile.read(n))
            slot=obj["slot"]
            if slot not in [1,2,3] or json.loads(obj["state"]).get("v")!=1:
                return self.send_error(400)
            return self.send_json(database(slot,obj["state"]))
        except Exception as error:
            print("Servicio local:",type(error).__name__)
            return self.send_error(400)

def chrome():
    for key in ("PROGRAMFILES","PROGRAMFILES(X86)","LOCALAPPDATA"):
        if os.getenv(key):
            f=Path(os.getenv(key)) / "Google/Chrome/Application/chrome.exe"
            if f.is_file():
                return str(f)
    return shutil.which("chrome.exe")

if __name__=="__main__":
    browser=chrome()
    if not browser and "--sin-navegador" not in sys.argv:
        sys.exit("No se encontro Google Chrome. Instala Chrome para abrir el juego.")
    try:
        srv=ThreadingHTTPServer(("127.0.0.1",18992),Game)
    except OSError:
        sys.exit("El puerto 18992 esta ocupado. Cierra la ventana anterior de Vesper y vuelve a abrir el juego.")
    print("Imperio Criminal | Guarda en",DB)
    print("No cierres esta ventana mientras juegas. Ctrl+C para salir.")
    with srv:
        if "--sin-navegador" not in sys.argv:
            subprocess.Popen([browser,"--new-window",ORIGIN+"/"])
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            pass
