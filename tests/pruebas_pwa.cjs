const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8'),turn=()=>new Promise(r=>setImmediate(r));
async function storage(){
 const records=new Map(),mirror=new Map();let failMirror=false,failDisk=false;
 function transaction(){
  let tx={error:null,objectStore(){return {
   getAll(){let req={};setImmediate(()=>{req.result=[...records.values()].map(x=>structuredClone(x));req.onsuccess?.()});return req},
   get(k){let req={};setImmediate(()=>{req.result=records.has(k)?structuredClone(records.get(k)):undefined;req.onsuccess?.();setImmediate(()=>{if(failDisk){tx.error=Error('disk');tx.onerror?.()}else tx.oncomplete?.()})});return req},
   put(r){if(!failDisk)records.set(r.slot,structuredClone(r))}
  }}};
  return tx
 }
 const db={objectStoreNames:{contains:()=>true},transaction,close(){}};
 let make=()=>vm.createContext({indexedDB:{open(){let req={result:db};setImmediate(()=>req.onsuccess());return req}},Date,console,Promise,document:{addEventListener(){},getElementById(){return null}},window:{addEventListener(){}},localStorage:{getItem:k=>mirror.get(k)||null,setItem(k,v){if(failMirror)throw Error('quota');mirror.set(k,v)}},render(){},saveOK:true,db:false});
 mirror.set('vesper.ciudad3.1','{"name":"legacy"}');
 let c=make(),call=x=>vm.runInContext(x,c);
 call(read('almacen.js'));await call('initStorage()');assert.equal(call('stateFor(1).name'),'legacy');assert.equal(records.get(1).state,'{"name":"legacy"}');
 call('persistState(1,\'{"name":"new"}\')');await call('saveSerial');assert.equal(JSON.parse(records.get(1).state).name,'new');assert.equal(JSON.parse(records.get(1).previous).name,'legacy');
 failMirror=true;call('persistState(2,\'{"name":"only indexedDB"}\')');await call('saveSerial');assert.equal(call('saveOK'),true);assert.equal(JSON.parse(records.get(2).state).name,'only indexedDB');
 c=make();call=x=>vm.runInContext(x,c);call(read('almacen.js'));await call('initStorage()');assert.equal(call('stateFor(2).name'),'only indexedDB');
 failMirror=false;failDisk=true;call('persistState(3,\'{"name":"fallback"}\')');await call('saveSerial');assert.equal(call('saveOK'),true);assert.equal(call('stateFor(3).name'),'fallback');
 failMirror=true;call('persistState(3,\'{"name":"failed"}\')');await call('saveSerial');assert.equal(call('saveOK'),false);
 console.log('IndexedDB: migración, guardado, recuperación, respaldo, aislamiento y contingencias OK (API simulada)')
}
async function worker(){
 const callbacks={},stores=new Map(),scope='https://example.test/imperio/',root=new URL(scope);
 let fail=false;
 const str=u=>typeof u==='string'?u:u.url||String(u);
 const clientCache={async open(name){if(!stores.has(name))stores.set(name,new Map());let m=stores.get(name);return {async addAll(reqs){if(fail)throw Error('offline');for(let r of reqs){const url=new URL(str(r));const file=url.pathname.slice(root.pathname.length);m.set(url.href,new Response(fs.readFileSync(file))) }},async match(k){return m.get(str(k))?.clone()}}},async keys(){return [...stores.keys()]},async delete(n){return stores.delete(n)}};
 const c=vm.createContext({self:{registration:{scope},clients:{async claim(){}},addEventListener(k,cb){callbacks[k]=cb}},URL,Request,Response,caches:clientCache,fetch(){throw Error('sin Internet')}});
 vm.runInContext(read('sw.js'),c);
 let install;callbacks.install({waitUntil:p=>install=p});await install;assert.equal(stores.size,1);
 let activate;callbacks.activate({waitUntil:p=>activate=p});await activate;
 async function request(path,mode='navigate',method='GET'){let p;callbacks.fetch({request:{url:new URL(path,scope).href,method,mode},respondWith:v=>p=v});return p&&await p}
 let html=await(await request('./')).text();assert.ok(html.includes('Imperio Criminal'));
 for(let m of html.matchAll(/(?:src|href)="([^"]+)"/g)){let r=await request(m[1],'cors');assert.ok(r&&r.ok,m[1]);assert.ok((await r.arrayBuffer()).byteLength)}
 assert.equal(await request('slots','cors'),undefined);assert.equal(await request('save','cors','POST'),undefined);assert.equal(await request('https://other.test/x','cors'),undefined);
 let manifest=JSON.parse(await(await request('manifest.webmanifest','cors')).text());assert.equal(manifest.display,'standalone');for(let icon of manifest.icons)assert.ok(await request(icon.src,'cors'));
 console.log('Service worker: instalación, caché sin red, manifiesto, subcarpeta y API excluida OK (API simulada)')
}
function map(){
 let c=vm.createContext({nation:false,g:{city:0},document:{},Math});
 vm.runInContext(read('mapa_tactil.js'),c);
 const result=vm.runInContext('let cam=mapCamera();zoomCamera(cam,2);let a=mapView(cam);cam.x=-100;cam.y=999;constrainMap(cam);[a,cam.x,cam.y,cam.z]',c);
 assert.equal(result[0],'145 105 290 210');assert.equal(result[1],0);assert.equal(result[2],210);assert.equal(result[3],2);
 console.log('Mapa: zoom, límites y desplazamiento OK')
}
(async()=>{await storage();await worker();map()})().catch(e=>{console.error(e);process.exitCode=1})
