'use strict';
const PREFIX='imperio-vesper-'+encodeURIComponent(self.registration.scope)+'-';
const CACHE=PREFIX+'723bb0fe036a06c350';
const ASSETS=["index.html","Imperio_Criminal.html","icon-512.png","icon-maskable.png","manifest.webmanifest","icon-192.png","vesper.css","legado.css","ciudad3.css","mundo.js","escenas.js","vinculos.js","dialogos.js","mapa.js","ciudad.js","acciones.js","almacen.js","pwa.js","mapa_tactil.js","interfaz.js","cronicas.js","progreso.js","comercio.js","barrios.js","panel.js","encuentros.js","catalogo.js","agenda.js","empresas.js","sociedad.js","historias.js","vida.js","ocio.js","integracion.js","equipo.js","balance.js","proyectos.js","transito.js","migracion.js","vecinos.js","cabina.js","motor.js","phaser.min.js","isometria.js","LICENCIAS.txt"];
const root=new URL(self.registration.scope);
const paths=new Set(ASSETS.map(p=>new URL(p,root).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const store=await caches.open(CACHE);
 // Cada archivo debe descargarse correctamente antes de activar una versión.
 try{await store.addAll(ASSETS.map(p=>new Request(new URL(p,root),{cache:'reload'})))}catch(e){await caches.delete(CACHE);throw e}
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;
 const canonical=new URL(u.pathname,root).href;
 if(req.mode==='navigate'&&(canonical===root.href||canonical===new URL('index.html',root).href||canonical===new URL('Imperio_Criminal.html',root).href)){
  e.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(new URL('index.html',root)))||fetch(req)})());return;
 }
 // API de SQLite y cualquier ruta ajena al juego se mantienen fuera de la caché.
 if(!paths.has(canonical))return;
 e.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(canonical))||fetch(req)})());
});
