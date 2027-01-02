"""Actualizar una instalación 2.1 aislada. Usa el árbol Git auditado, nunca el perfil del usuario."""
from pathlib import Path
import tempfile,os,threading,http.server,shutil,subprocess,zipfile,json
from playwright.sync_api import sync_playwright
class Server(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
 def __init__(self,*a,**kw):super().__init__(*a,directory=temp,**kw)
 def end_headers(self):self.send_header('Cache-Control','no-store');super().end_headers()
with tempfile.TemporaryDirectory() as temp,sync_playwright() as pw:
 root=Path(temp)/'imperio-criminal'
 old=Path(temp)/'old.zip'
 subprocess.run(['git','archive','--format=zip','-o',str(old),'83ef0944b8c08d2bdefef348806006a6cc6471ff'],check=True)
 with zipfile.ZipFile(old) as z:z.extractall(root)
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Server)
 threading.Thread(target=srv.serve_forever,daemon=True).start()
 url='http://127.0.0.1:'+str(srv.server_port)+'/imperio-criminal/'
 browser=pw.chromium.launch(**({'executable_path':os.environ['CHROMIUM']} if os.getenv('CHROMIUM') else {}))
 ctx=browser.new_context(viewport={'width':1024,'height':700})
 errors=[]
 def new():
  p=ctx.new_page();p.set_default_timeout(9000)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('dialog',lambda d:d.accept())
  p.goto(url);p.wait_for_function("offlineReady&&storageReady");return p
 def update(p):
  p.evaluate("navigator.serviceWorker.getRegistration().then(g=>g.update()).then(()=>true)")
  p.wait_for_function("navigator.serviceWorker.getRegistration().then(g=>!!g.waiting)")
  p.close()
  q=ctx.new_page();q.wait_for_timeout(420);q.close()
 p=new()
 p.fill('#name','Prueba de migración');p.click('#start button')
 p.evaluate("""()=>{g.cash=100;g.seed=17;act('apply 0');g.v2.plan=[{at:480,kind:2,days:127}];act('wait 50');save();return saveSerial}""")
 source=p.evaluate("localStorage.getItem('vesper.legado2.1')")
 assert json.loads(source)['v2']['running']['left']==365
 shutil.copytree('dist',root,dirs_exist_ok=True);update(p)
 p=new()
 p.wait_for_function("ready3&&legacy3[1]")
 p.click('[data-act=legacy3]');p.wait_for_function("g&&g.schema===3")
 assert p.evaluate("g.v2.running.left===365&&g.cash===100")
 p.evaluate("saveSerial.then(()=>true)")
 assert p.evaluate("localStorage.getItem('vesper.legado2.1')")==source
 assert p.evaluate("""async ()=>{const req=indexedDB.open('ImperioCriminalLegado2')
 return new Promise(res=>req.onsuccess=()=>{const get=req.result.transaction('partidas').objectStore('partidas').get(1);get.onsuccess=()=>res(get.result.state)})}""")==source
 print('2.1 → 3.0. Reloj, turno y saldo conservados. Copias 2.1 intactas en ambos almacenes.')
 p.evaluate("command3('finish');save()");p.evaluate("saveSerial.then(()=>true)")
 assert p.evaluate("g.cash===112&&g.exp===1")
 # Respaldos en la base nueva. Fallo intencional del registro principal.
 p.evaluate("""async()=>{run('wait 10');await saveSerial;localStorage.removeItem('vesper.ciudad3.1');
 return new Promise(res=>{const t=storageDB.transaction('partidas','readwrite'),s=t.objectStore('partidas'),r=s.get(1);
 r.onsuccess=()=>s.put({...r.result,state:'{'});t.oncomplete=()=>res(true)})}""")
 p.reload();p.wait_for_function("storageReady&&ready3")
 p.click('[data-act=load]');assert p.evaluate('g.cash===112&&g.exp===1')
 print('Recuperación desde historial tras daño simulado OK')
 p.evaluate("run('wait 10');save()");p.evaluate("saveSerial.then(()=>true)")
 # Dos pestañas, la desactualizada conserva opción de exportar sin sobrescribir.
 q=new();q.click('[data-act=load]')

 p.evaluate("run('wait 20')");p.evaluate('saveSerial.then(()=>true)')
 saved=p.evaluate('localStorage.getItem("vesper.ciudad3.1")')
 q.evaluate('run("wait 40");saveSerial.then(()=>true)')

 assert q.evaluate('!saveOK') and p.evaluate('localStorage.getItem("vesper.ciudad3.1")')==saved
 q.close()
 print('Conflicto de pestañas con espejo activo OK')
 with zipfile.ZipFile(old) as z:z.extractall(root)
 update(p);p=new()
 assert '2.1' in p.title();p.click('[data-act=load]');assert p.evaluate("g.v2.running.left===365")
 assert not errors,errors
 print('Reversión a 2.1 con la partida anterior OK')
 browser.close();srv.shutdown()
