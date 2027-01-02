'use strict';
let legacy3={};
async function readOld3(){
 // Lee la base anterior sin ejecutar su sincronizador ni su rotación.
 let records=[];
 try{
  if(typeof indexedDB!=='undefined'&&(!indexedDB.databases||(await indexedDB.databases()).some(x=>x.name==='ImperioCriminalLegado2'))){
   records=await new Promise((resolve,reject)=>{
    const req=indexedDB.open('ImperioCriminalLegado2');
    req.onupgradeneeded=()=>req.transaction.abort();req.onerror=()=>reject(req.error);
    req.onsuccess=()=>{let base=req.result;
     try{const q=base.transaction('partidas','readonly').objectStore('partidas').getAll();
     q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)}catch(e){reject(e)}finally{base.close()}}
   });
  }
 }catch{}
 for(let i=1;i<=3;i++){
  let prev=records.find(r=>r.slot===i);
  try{let local=localStorage.getItem('vesper.legado2.'+i),stamp=+localStorage.getItem('vesper.legado2.stamp.'+i);
   legacy3[i]=local&&(!prev||stamp>prev.stamp)?local:prev?.state
  }catch{legacy3[i]=prev?.state}
 }
}
function migrate3(s){
 valid(s);valid3(s);
 const before=g,n=s.people.length;
 try{
  g=JSON.parse(JSON.stringify(s));initWorld();valid3(g);
  const summary=g.name+' · '+fmtDate()+' · '+pv(g.cash)+' · '+n+' → '+g.people.length+' personas · '+g.assets.length+' propiedades · '+g.sim.lots.length+' lotes';
  if(!confirm(summary+'\n¿Crear una copia en el espacio '+slot+' de Vesper 3? La partida anterior se conserva.'))return null;
  g.schema=3;return g
 }finally{g=before}
}
function recover3(){
 try{
  check(!load(),'Elige una ranura vacía o exporta primero tu partida.');
  let s=migrate3(JSON.parse(legacy3[slot]));if(!s)return;
  safeState(s);save();say('Copia creada en Vesper 3.')
 }catch(e){say(e.message)}
}
