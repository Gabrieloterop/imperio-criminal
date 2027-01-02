"""Ejecutar desde la raíz con Playwright para Python. Trabaja solo con dist y puertos locales."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import tempfile,os,threading,http.server,shutil,subprocess,json,time
class Servidor(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
    def __init__(self,*args,**kw):super().__init__(*args,directory=tmp,**kw)
    def end_headers(self):self.send_header('Cache-Control','no-cache');super().end_headers()
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
 web=Path(tmp)/'imperio-criminal'
 shutil.copytree('dist',web)
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Servidor)
 threading.Thread(target=srv.serve_forever,daemon=True).start()
 url='http://127.0.0.1:'+str(srv.server_port)+'/imperio-criminal/'
 b=pw.chromium.launch(**({'executable_path':os.environ['CHROMIUM']} if os.getenv('CHROMIUM') else {}))
 print('Chromium',b.version)
 for w,h in [(360,800),(800,1100),(1440,900),(740,360)]:
  ctx=b.new_context(viewport={'width':w,'height':h},has_touch=w<1100,accept_downloads=True)
  p=ctx.new_page()
  errs=[]
  p.set_default_timeout(5500)
  p.on('pageerror',lambda e:errs.append(str(e)))
  p.on('dialog',lambda d:d.accept())
  p.goto(url)
  p.wait_for_function('ready3&&offlineReady&&storageReady')
  p.fill('#name','Gabriel')
  p.click('#start button')
  p.wait_for_function('document.body.classList.contains("map3")')
  def press(s):
   x=p.locator(s).first
   if w<1100:x.tap()
   else:x.click()
  def v(s):press('[data-v="'+s+'"]')
  def a(s):press('[data-act="'+s+'"]')
  p.evaluate("g.seed=7;render()")
  def snap(name):
   if os.getenv('CAPTURAS'):p.screenshot(path=os.environ['CAPTURAS']+'/'+name+str(w)+'.png')
  p.wait_for_timeout(180)
  snap('vista')
  for i in range(40):
   dims=p.evaluate("""i=>{command3('panel '+i);const d=document.querySelector('#sheet3');return [tab,d.scrollWidth-d.clientWidth,document.documentElement.scrollWidth]}""",i)
   assert dims[0]==i and dims[2]<=w,(i,dims)
   assert dims[1]<=2,(w,i,dims)
  v('close')
  v('zone 0');v('site 3');v('walk 3');v('finish');v('inside 3')
  v('room 1');a('soup');assert p.evaluate('g.meal===day()')
  press('#sheet3 [data-act="exitPlace"]')
  assert p.evaluate('g.sim.place===-1&&buildView3().site===3')
  a('apply 0');v('shift')
  assert p.evaluate('buildView3().trip.from===3')
  v('finish')
  assert p.evaluate('g.cash===12&&g.exp===1&&g.z===1')
  p.evaluate("""()=>{g.cash=500;g.people[0].met=true;g.sim.lots.push({id:46,n:4,cost:5.02,quality:1,end:0,store:null});command3('panel 29')}""")
  a('screenJob 0');a('employ 0');a('worker21 0');a('give21 0')
  p.locator('summary',has_text='Comprar y configurar').first.click()
  p.select_option('#product21','46');p.fill('#max21','77')
  p.locator('summary',has_text='Equipo y transporte').first.click()
  p.select_option('#kit21','2');a('kit21')
  assert p.evaluate("[max21.value,product21.value,load21(g.people[0]),cap21(g.people[0])]")==['77','46',8,16]
  v('close');v('menu');v('panel 10')
  with p.expect_download() as d:a('export')
  save=Path(tmp)/'copia.json';d.value.save_as(save)
  p.evaluate('saveSerial.then(()=>true)')
  ctx.set_offline(True)
  p.reload();p.wait_for_function('ready3&&storageReady')
  a('load')
  assert p.evaluate('load21(g.people[0])===8&&storageDB!==null')
  p.evaluate("run('home');run('slot 2')")
  p.locator('#importer').set_input_files(save)
  p.wait_for_function('g && g.people[0].unit && load21(g.people[0])===8')
  p.evaluate("command3('classic');run('tab 1')")
  a('mapzoom 1');assert p.evaluate('mapCamera().z>1')
  v('map');v('layers');v('quality 0')
  assert p.evaluate('quality3===0')
  if w==360:
   before=p.evaluate('g.t')
   p.evaluate("window.events3=[];for (const k of ['pointerdown','pointerup','pointermove','pointercancel'])document.addEventListener(k,e=>events3.push([k,e.pointerId,e.target.tagName]),true)")
   session=ctx.new_cdp_session(p)
   def touch(k,points):session.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':x,'y':y,'id':j+1} for j,(x,y) in enumerate(points)]})
   touch('touchStart',[(130,370),(220,370)]);touch('touchMove',[(90,370),(260,370)]);touch('touchEnd',[])
   p.wait_for_timeout(220)
   assert p.evaluate('!sel3&&g.t')==before
   assert p.evaluate('Number(document.querySelector("canvas").dataset.zoom)')>1.1
   p.evaluate("g.t=1200;g.world.weather='Lluvia';render()");p.wait_for_timeout(250);snap('noche')
  assert not errs,errs
  print('OK ·',w,h,'40 destinos, comedor, primer turno, stock, borrador, guardado, recarga sin red e importación')
  ctx.close()
 b.close();srv.shutdown()
