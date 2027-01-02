'use strict';
// Las posiciones son nodos de calle o accesos de sitio, nunca píxeles.
function valid3(s){
 check(!('schema' in s)||s.schema===3,'Versión de guardado no compatible.');
 for(let l of s.sim?.lots||[])check(Number.isFinite(l.cost)&&l.cost>=0&&Number.isFinite(l.quality),'Lote dañado. Revisa coste y calidad.');
 if(s.order3)check(stocks[s.order3.i]&&[0,1].includes(s.order3.buy)&&Number.isSafeInteger(s.order3.at),'Orden de bolsa dañada.');
 const r=s.route3;
 if(r)check(cities[r.city]&&districts[r.z]&&Number.isInteger(r.left)&&r.left>0&&r.left<=r.total&&Number.isSafeInteger(r.total)&&r.total<=1440&&(r.site===-1||venues[r.site]?.[1]===r.z)&&typeof r.name==='string','Ruta incompleta.');
 if(s.v2?.running)check(Number.isSafeInteger(s.v2.running.left)&&s.v2.running.left>0&&acts[s.v2.running.k],'Actividad dañada.');
 for(let n of [s.node3,r?.node,r?.origin])if(n)check(Array.isArray(n)&&n.length===2&&n.every(x=>Number.isInteger(x)&&x>=0)&&n[0]<=60&&n[1]<=32&&(!(n[0]%4)||!(n[1]%4)),'Ubicación incorrecta.');
}
function streetSite3(){
 const d=g.lastDoor3;
 if(g.sim.place>=0)return g.sim.place;
 return d&&d.city===g.city&&d.z===g.z&&venues[d.site]?.[1]===g.z?d.site:-1
}
function leaveAtDoor3(){
 if(g.sim.place>=0){
  g.lastDoor3={city:g.city,z:g.z,site:g.sim.place};
  g.node3=null;g.sim.place=-1;
 }
}
function startRoute3(z,site,total,name,mode='pie',city=g.city,node=null,instant=false){
 check(!g.route3&&!g.v2.running&&!locked()&&!inJail(),'Termina la actividad actual.');
 check(total>0&&Number.isSafeInteger(total)&&districts[z]&&cities[city],'Ruta no disponible.');
 g.route3={city,z,site,total,left:total,name,mode,node,from:streetSite3(),origin:g.sim.place>=0?null:g.node3||null};
 g.sim.place=-1;g.sim.intro=null;
 log('En camino a '+name+' · '+total+' min');
 if(instant)tick(total)
}
function arrive3(){
 const r=g.route3;delete g.route3;delete g.lastDoor3;
 g.city=r.city;g.z=r.z;g.node3=r.node;g.sim.place=r.site;
 if(!g.sim.seen.includes(g.city))g.sim.seen.push(g.city);
 if(r.site>=0&&!isOpen(r.site)){leaveAtDoor3();log('Llegas al cierre de '+r.name);return}
 log('Llegas a '+r.name+'.')
}
function socialClock3(){
 if(g.route3||g.v2.running||g.world.chat||locked()||inJail()||!g.sim)return;
 const previous=g.seed;
 try{g.seed=g.socialSeed3??(previous^0x793efb);crossPaths('wait',0);g.socialSeed3=g.seed}finally{g.seed=previous}
}
function stageShift3(){
 check(g.job>=0&&!inJail()&&!locked()&&!g.v2.running&&!g.route3,'Turno no disponible.');
 let t=autoSpec(2);
 check(t.k===2&&!t.reason,t.reason||'Tienes permiso de descanso.');
 g.v2.running={...t,duration3:t.travel,manual:true,left:t.travel+t.dur};
 log('Empiezas tu jornada de '+jobs[g.job][0]+'.')
}
