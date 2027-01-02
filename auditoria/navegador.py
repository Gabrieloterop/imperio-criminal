"""Ejecutar con Python y Playwright desde la raíz. Solo sirve archivos locales en loopback."""
import json, os, threading, tempfile, http.server
from pathlib import Path
from playwright.sync_api import sync_playwright

class Servidor(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def translate_path(self,path):
        prefix='/imperio-criminal/'
        if not path.startswith(prefix): return '/ruta-no-disponible'
        dest=Path(super().translate_path('/'+path[len(prefix):])).resolve()
        if dest==Path.cwd(): return str(dest/'index.html')
        if dest.parent!=Path.cwd() or dest.suffix not in {'.html','.js','.css','.png','.webmanifest'}:
            return '/ruta-no-disponible'
        return str(dest)

srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Servidor)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
    opts={'executable_path':os.environ['CHROMIUM']} if os.getenv('CHROMIUM') else {}
    browser=pw.chromium.launch(**opts)
    print('Chromium',browser.version)
    for width,height in [(360,800),(800,1100),(1440,900)]:
        ctx=browser.new_context(viewport=dict(width=width,height=height),has_touch=width<1000)
        p=ctx.new_page()
        err=[]
        p.on('pageerror',lambda e:err.append(str(e)))
        p.on('dialog',lambda d:d.accept())
        p.set_default_timeout(6500)
        p.goto(f'http://127.0.0.1:{srv.server_port}/imperio-criminal/')
        p.wait_for_function('storageReady')
        p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
        p.fill('#name','Prueba de campo')
        p.click('#start button')
        p.evaluate("()=>{g.seed=7;g.cash=500;render()}")
        # Separar el coste de abrir Empleo y el de serializar sin escribir en disco.
        print("Coste",width,p.evaluate("""()=>{
          function sample(f){
            const a=[]
            for(let i=0;i<35;i++){const t=performance.now();f();const dt=performance.now()-t;if(i>=5)a.push(dt)}
            a.sort((a,b)=>a-b)
            return [a[14],a[28]].map(x=>+x.toFixed(2))
          }
          const medir=()=>{run('tab 2');void document.body.offsetHeight}
          const original=g.news
          const antes={chars:JSON.stringify(g).length,tab:sample(medir),json:sample(()=>{for(let i=0;i<10;i++)JSON.stringify(g)})}
          g.news=Array.from({length:1600},(_,i)=>({d:i,notes:['a'.repeat(640)]}))
          const despues={chars:JSON.stringify(g).length,tab:sample(medir),json:sample(()=>{for(let i=0;i<10;i++)JSON.stringify(g)})}
          g.news=original
          return {antes,despues}
        }"""))
        def click(c):
            loc=p.locator('[data-act="'+c+'"]:visible').first
            if width<1000:loc.tap()
            else:loc.click()
        measurements={}
        for i in range(40):
            res=p.evaluate("""i=>{
             run('tab '+i)
             const area=document.querySelector('section.box')
             const visible=el=>!!el.getClientRects().length
             const ctrls=[...area.querySelectorAll('button,input,select,summary')].filter(visible)
             const yr=area.getBoundingClientRect().y
             return [tab,document.documentElement.scrollWidth,document.documentElement.scrollHeight,ctrls.length,Math.round(yr)]
            }""",i)
            assert res[0]==i and res[1]<=width,(res,i)
            if i in [0,1,2,6,9,19,29,35]:measurements[i]=res[2:]
        print(width,json.dumps(measurements))
        p.evaluate("()=>{g.people[0].met=true;g.sim.lots.push({id:46,n:4,cost:5.02,quality:1,end:0,store:null});run('tab 29')}")
        click('screenJob 0');click('employ 0');click('worker21 0')
        print('Ficha',width,p.evaluate("""()=>[document.querySelector('section.box').querySelectorAll('input,select').length,Math.round(document.querySelector('[data-act="give21 0"]').getBoundingClientRect().top)]"""))
        click('give21 0')
        assert p.evaluate('load21(g.people[0])===8&&carried()===0')
        p.locator('summary',has_text='Comprar y configurar').first.click()
        p.select_option('#product21','46')
        p.fill('#max21','77')
        p.locator('summary',has_text='Equipo y transporte').first.click()
        click('kit21')
        print('Borrador tras equipar',p.evaluate("[document.querySelector('#max21').value,document.querySelector('#product21').value]"))
        p.evaluate("run('tab 1')")
        click('mapzoom 1')
        assert p.evaluate('mapCamera().z>1')
        with p.expect_download() as down: click('export')
        save=Path(tmp)/'slot.json'
        down.value.save_as(save)
        p.evaluate('saveSerial.then(()=>true)')
        ctx.set_offline(True)
        p.reload();click('load')
        assert p.evaluate('load21(g.people[0])===8 && storageDB!==null')
        click('home');click('slot 2')
        p.locator('#importer').set_input_files(save)
        p.wait_for_function('g && g.people[0].unit && load21(g.people[0])===8')
        print('Offline y JSON correctos',width)
        assert not err,err
        ctx.close()
    browser.close()
srv.shutdown()
