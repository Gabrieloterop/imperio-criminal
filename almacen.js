'use strict';
// IndexedDB almacena tres ranuras y una copia anterior por ranura. El espejo síncrono
// de localStorage permite recuperar incluso si el navegador interrumpe una escritura.
let storageDB=null,storageReady=typeof indexedDB==='undefined',localMode='localStorage',ramSlots={},saveSerial=Promise.resolve(),lastStamp=0;
const storageName='ImperioCriminalCiudad3',storageStore='partidas';
function openStorage(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(storageName,1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(storageStore))req.result.createObjectStore(storageStore,{keyPath:'slot'})};
  req.onsuccess=()=>{req.result.onversionchange=()=>req.result.close();resolve(req.result)};
  req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Base ocupada por otra ventana'));
 })
}
function idbReadAll(){
 return new Promise((resolve,reject)=>{
  const tx=storageDB.transaction(storageStore,'readonly'),req=tx.objectStore(storageStore).getAll();
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 })
}
function idbWrite(record){
 return new Promise((resolve,reject)=>{
  const tx=storageDB.transaction(storageStore,'readwrite'),store=tx.objectStore(storageStore),req=store.get(record.slot);
  req.onsuccess=()=>{
   const old=req.result;if(old&&old.stamp>record.stamp)return;
   const previous=old?.state!==record.state?old?.state:old?.previous;
   const history=[...new Set([previous,...(old?.history||[])].filter(s=>s&&s!==record.state))].slice(0,3);
   store.put({...record,previous:history[0]||null,history});
  };
  tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Escritura cancelada'));
 })
}
function localEntry(s){
 try{let state=localStorage.getItem('vesper.ciudad3.'+s);return state?{slot:s,state,stamp:Number(localStorage.getItem('vesper.ciudad3.stamp.'+s))||0}:null}catch{return null}
}
function localMirror(record){
 try{localStorage.setItem('vesper.ciudad3.'+record.slot,record.state);localStorage.setItem('vesper.ciudad3.stamp.'+record.slot,String(record.stamp));return true}catch{return false}
}
function stateFor(s){
 try{return JSON.parse((ramSlots[s]||localEntry(s))?.state||'null')}catch{return null}
}
async function initStorage(){
 if(storageReady)return;
 try{
  storageDB=await openStorage();
  const entries=await idbReadAll();
  for(let s=1;s<=3;s++){
   const disk=entries.find(r=>r.slot===s),local=localEntry(s),v=!disk||local&&local.stamp>disk.stamp?local:disk;
   if(!v)continue;
   ramSlots[s]=v;lastStamp=Math.max(lastStamp,v.stamp);localMirror(v);
   if(v===local)await idbWrite(v)
  }
  localMode='IndexedDB';
 }catch(e){storageDB=null;localMode='localStorage'}
 storageReady=true;render();
}
function persistState(s,text){
 let prev=ramSlots[s]||localEntry(s);
 const disk=localEntry(s);
 if(disk&&disk.stamp>(prev?.stamp||0)&&disk.state!==text){saveOK=false;say('Otra ventana guardó esta partida. Exporta tu copia y recarga.');return false}
 if(prev?.state===text&&saveOK)return true;
 lastStamp=Math.max(lastStamp+1,Date.now());
 const record={slot:s,state:text,stamp:lastStamp,previous:prev?.state!==text?prev?.state||null:prev?.previous||null};
 record.history=[...new Set([record.previous,...(prev?.history||[])].filter(v=>v&&v!==text))].slice(0,3);
 ramSlots[s]=record;
 let mirror=localMirror(record);
 saveOK=mirror;
 if(storageDB){
  saveSerial=saveSerial.then(async()=>{
   try{await idbWrite(record);localMode='IndexedDB';if(ramSlots[s]===record)saveOK=true}
   catch{localMode='localStorage';if(ramSlots[s]===record)saveOK=mirror}
   refreshStorageLabel();
  });
 }
 refreshStorageLabel();return mirror;
}
function refreshStorageLabel(){let el=document.getElementById('storageStatus');if(el)el.textContent=storageLabel()}
function storageLabel(){return saveOK?'Guardado local · '+localMode+(db?' + SQLite':''):storageDB?'Guardando… · Exporta una copia si persiste':'Guardado no confirmado · Exporta una copia'}
async function localPrevious(index=0){
 let previous=ramSlots[slot]?.history?.[index]||(index===0?ramSlots[slot]?.previous:null);
 if(!previous&&storageDB){const entry=(await idbReadAll()).find(r=>r.slot===slot);previous=entry?.history?.[index]||(index===0?entry?.previous:null)}
 if(!previous){say('Todavía no hay una copia local anterior.');return}
 if(confirm('¿Restaurar la copia local anterior? Tu estado actual pasará al respaldo.')){safeState(JSON.parse(previous));save()}
}
async function requestPersistence(){
 if(typeof navigator==='undefined'||!navigator.storage?.persist){say('Este navegador gestiona el almacenamiento. Conserva copias JSON.');return}
 try{say(await navigator.storage.persist()?'Almacenamiento persistente concedido.':'El navegador no concedió persistencia. Exporta copias periódicamente.')}catch{say('No se pudo solicitar persistencia.')}
}
function saveLifecycle(){if(typeof document!=='undefined'&&document.visibilityState==='hidden'&&g){save()}}
document.addEventListener('visibilitychange',saveLifecycle);
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('pagehide',()=>{if(g)save()});

