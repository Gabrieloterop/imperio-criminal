import sys,threading,http.client,json
from unittest.mock import patch
import vesper as v
server=v.ThreadingHTTPServer(('127.0.0.1',0),v.Game)
threading.Thread(target=server.serve_forever,daemon=True).start()
def call(kind,origin=v.ORIGIN):
 h=http.client.HTTPConnection('127.0.0.1',server.server_port)
 h.request('POST' if kind else 'GET','/'+kind, json.dumps({'text':'Trabajo'}),{'Host':v.ORIGIN[7:],'Origin':origin,'Content-Type':'application/json'})
 r=h.getresponse()
 return r.status, r.read()
assert call('')[1]==v.HTML.read_bytes()
assert call('save','https://invalid.example')[0]==403
# Comprueba los archivos del HTML con el mismo servidor que usan ambos lanzadores.
import re
def resource(path):
    conn=http.client.HTTPConnection('127.0.0.1',server.server_port,timeout=5)
    try:
        conn.request('GET',path,headers={'Host':v.ORIGIN[7:]})
        r=conn.getresponse()
        return r.status, r.getheader('Content-Type'), r.read()
    finally:
        conn.close()

for mode in ('/',):
    status, mime, data=resource(mode)
    assert status==200 and mime.startswith('text/html')
    urls=re.findall(r'(?:src|href)="([^"]+)"',data.decode('utf-8'))
    assert 'cronicas.js' in urls and urls.index('cronicas.js')<urls.index('motor.js')
    for url in urls:
        status, mime, content=resource('/'+url)
        assert status==200, (url,status)
        assert mime.startswith(v.MIME[v.HTML.with_name(url).suffix]),url
        assert content==v.HTML.with_name(url).read_bytes()
        if url=='cronicas.js':
            assert b'function streetOffer(' in content
    print(mode, len(urls), 'recursos verificados por HTTP')
assert resource('/personal.js')[0]==404
server.shutdown()
def verify():
 import tempfile
 from pathlib import Path
 with tempfile.TemporaryDirectory() as root:
  v.DB=Path(root)/'test.sqlite'
  for slot in [1,2,3]:
   for n in range(20):
    v.database(slot,json.dumps({"n":n,"slot":slot}))
   assert json.loads(v.database(slot))['n']==18
   assert json.loads(v.database()[slot])['n']==19
   assert json.loads(v.database()[slot])['slot']==slot
  with patch.object(v,'chrome',lambda: None):
   assert 'webbrowser.open' not in Path(v.__file__).read_text(encoding='utf8')
  print('Guardado y rotación correctos')
verify()
