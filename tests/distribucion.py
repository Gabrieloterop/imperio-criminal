"""Validar el HTML autónomo y el servidor con base SQLite de prueba."""
import tempfile,subprocess,sys,os,time,json,sqlite3
from pathlib import Path
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
 opts={'executable_path':os.environ['CHROMIUM']} if os.getenv('CHROMIUM') else {}
 b=pw.chromium.launch(**opts)
 for local in [False,True]:
  ctx=b.new_context(viewport={'width':1280,'height':800},accept_downloads=True)
  p=ctx.new_page();errors=[];p.set_default_timeout(6000)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('dialog',lambda d:d.accept())
  if local:
   proc=subprocess.Popen([sys.executable,'paquete/Imperio_Criminal/vesper.py','--sin-navegador'],env={**os.environ,'LOCALAPPDATA':tmp})
   time.sleep(.55)
   assert proc.poll() is None
   url='http://127.0.0.1:18992/'
  else:
   ctx.set_offline(True);url=Path('paquete/Imperio_Criminal_3_Portatil.html').absolute().as_uri()
  try:
   p.goto(url);p.wait_for_function('ready3&&storageReady')
   p.fill('#name','Ensayo');p.click('#start button');p.wait_for_timeout(270)
   p.mouse.click(717,361)
   print('Selección',p.evaluate('sel3'))
   assert p.evaluate("sel3?.type==='site'&&sel3.id===0")
   p.click('[data-v=close]')
   p.evaluate("g.seed=63;g.cash=30;render()")
   p.click('[data-act="apply 0"]');p.click('[data-v=shift]')
   p.click('[data-v=finish]')
   assert p.evaluate("g.cash===42&&g.z===1&&g.exp===1")
   p.evaluate("queue.then(()=>saveSerial).then(()=>true)")
   p.reload();p.wait_for_function('ready3&&storageReady')
   p.click('[data-act=load]')
   assert p.evaluate("g.cash===42&&g.z===1&&g.exp===1")
   if local:
    p.wait_for_function('offlineReady')
    with sqlite3.connect(str(Path(tmp)/'ImperioCriminal'/'Vesper3.sqlite')) as sql:
     assert json.loads(sql.execute('SELECT json FROM partidas WHERE slot=1 ORDER BY id DESC LIMIT 1').fetchone()[0])['cash']==42
   if os.getenv('CAPTURAS') and not local:
    p.evaluate("command3('zone 0');command3('district 0');command3('finish');g.t=980;g.cash=12;render()")
    p.wait_for_timeout(750)
    p.screenshot(path=os.environ['CAPTURAS']+'/Puerto_Vesper.png')
   assert not errors,errors
   print('OK servidor y SQLite' if local else 'OK portátil completamente sin red')
  finally:
   ctx.close()
   if local:proc.terminate();proc.wait()
 b.close()
