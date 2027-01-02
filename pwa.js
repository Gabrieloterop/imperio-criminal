'use strict';
let installEvent=null,offlineReady=false,installStatus='Preparando acceso sin conexión…';
const hasSW=typeof location!=='undefined'&&location.protocol!=='file:'&&typeof navigator!=='undefined'&&'serviceWorker' in navigator&&typeof isSecureContext!=='undefined'&&isSecureContext;
function installed(){return typeof window!=='undefined'&&!!window.matchMedia?.('(display-mode: standalone)').matches}
function installPanel(){
 if(typeof navigator==='undefined')return '';
 if(location.protocol==='file:')return note('Edición portátil · Juega sin conexión. Exporta tu partida para trasladarla a otro dispositivo.');
 let status=offlineReady?'Listo para jugar sin conexión':hasSW?installStatus:'Modo portátil · Para instalar usa una dirección HTTPS o el servidor local en la PC';
 return '<div class="installPanel"><span id="offlineStatus" role="status">'+esc(status)+'</span>'+group(installed()?'':B('Instalar juego','installApp'),B('Proteger guardados','persistApp'))+'</div>'
}
function offlineText(){let el=document.getElementById('offlineStatus');if(el)el.textContent=offlineReady?'Listo para jugar sin conexión':installStatus}
async function installApp(){
 if(installed()){say('Ya estás jugando en la aplicación instalada.');return}
 if(installEvent){let event=installEvent;installEvent=null;await event.prompt();return}
 say(hasSW?'En Chrome, abre el menú ⋮ y elige Instalar aplicación o Agregar a pantalla de inicio.':'Abre el juego desde HTTPS para instalarlo en el teléfono.')
}
async function startPWA(){
 if(!hasSW){installStatus='Instalación requiere HTTPS o localhost';offlineText();return}
 try{
  const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./'});
  await navigator.serviceWorker.ready;offlineReady=true;offlineText();
  // Una versión nueva queda esperando hasta que todas las ventanas anteriores se cierren.
  if(reg.waiting){installStatus='Actualización disponible. Cierra todas las ventanas del juego y vuelve a abrir.';say(installStatus)}
  reg.addEventListener('updatefound',()=>{let w=reg.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller&&reg.waiting)say('Actualización preparada. Cierra todas las ventanas y abre el juego nuevamente.')})});
 }catch{installStatus='No se pudo preparar el modo offline. Recarga con conexión.';offlineText()}
}
if(typeof window!=='undefined'&&window.addEventListener){
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;offlineText()});
 window.addEventListener('appinstalled',()=>{installEvent=null;say('Juego instalado.');offlineText()})
}

