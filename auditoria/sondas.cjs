// Diagnóstico de Vesper 2.1. Ejecutar desde la raíz del repositorio con Node.
// Los casos describen la versión de partida y no obligan a repetir sus errores en 3.0.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const source=[...html.matchAll(/<script src="([^"]+)/g)].map(x=>fs.readFileSync(x[1],'utf8')).join('\n');
const elements={},memory={};
const document={getElementById:n=>elements[n]??={},addEventListener(){},querySelector:()=>null};
const localStorage={getItem:k=>memory[k],setItem:(k,v)=>memory[k]=v};
const ctx=vm.createContext({document,localStorage,window:{scrollTo(){}},console,location:{protocol:'file:'},confirm:()=>true,atob,setTimeout:()=>0,clearTimeout(){}});
vm.runInContext("Date.now=()=>57905;\n"+source,ctx);
const ev=s=>vm.runInContext(s,ctx,{timeout:10000});
const base=()=>ev("create('Prueba',0);g.seed=7;g.cash=100;g.sim.intro=null;trail=[];render()");
const result={};
base();
result.catalogos=ev('({pantallas:tabNames.length,oficios:jobs.length,lugares:venues.length,mercancias:products.length,ciudades:cities.length,barrios:districts.length,personas:g.people.length,locales:g.world.shops.length,dilemas:Object.keys(dilemmas).length,imperio:sections[3].slice(2).filter(x=>x!==38).length})');
result.agendaIgual=ev("tab=9;const agenda0=page();tab=21;agenda0===page()");
base();
result.turno=ev("act('apply 0');g.v2.plan=[{at:480,kind:2,days:127}];run('wait 120');({hora:time(),tarea:acts[g.v2.running.k],faltan:g.v2.running.left,efectivo:g.cash})");

result.trasCompra=ev("document.getElementById('qty1').value=1;run('bulkBuy 1 0');({hora:time(),tarea:g.v2.running?.k??null,lotes:g.sim.lots.length,turnosPagados:g.exp,nota:g.log[0][1]})");
base();
result.viaje=ev("act('enter 3');g.sim.bed=1;run('sleep');({hora:time(),lugar:g.sim.place,mensaje:$('msg').textContent})");
base();
result.bolsa=ev("let b0=isOpen(14);act('trade 0 1');({bancoAbierto:b0,barrio:g.z,titulos:g.world.invest[0],hora:time()})");
base();
ev("g.people[0].met=true;act('screenJob 0');act('employ 0');g.v2.mode=0;let emp0=g.people[0];emp0.unit.goods=[{id:46,n:4,cost:5.02,quality:1,end:0}];g.seed=3;g.t=DAY-1");
result.turnoTardio=ev("let emp1=emp0.unit;let retr0=emp1.goods[0].n;tick(1);({cantidadInicial:retr0,vendido:summary21('p0',5).qty||0,turnos:emp0.employee.days,informe:emp0.employee.report})");
base();
result.contrato=ev("g.cash=5000;act('asset 4');let cont0={city:0,shop:0,id:1,n:4,price:1,due:0};g.v2.repeat=[cont0];g.sim.lots=[2,2].map(n=>({id:1,n,cost:1,store:0,quality:1,end:0}));let limite0=bulkDeal(g.sim.lots[0],g.world.shops[0],0).cap;contractsDay(0);({capacidad:limite0,estado:g.world.shops[0].status,stock:stored(0),fallos:cont0.missed})");
base();
result.turnoRelampago=ev("g.t=DAY-51;g.sim.lots=[{id:46,n:4,cost:5.02,quality:1,end:0}];act('screenJob 0');act('employ 0');act('worker21 0');document.getElementById('give0').value=4;act('give21 0');g.seed=3;({hora:time(),contratado:g.people[0].employee.days})");
result.cierre=ev("tick(1);({hora:time(),diasTrabajados:g.people[0].employee.days,ventas:summary21('p0',5).qty,nomina:summary21('p0',5).wage})");
function recorte(n){
 base();return ev("for(let i=0;i<"+n+";i++)run('wait '+(1440/"+n+"));({t:g.t,dinero:g.cash,semilla:g.seed,gente:g.people.length,clima:g.world.weather,precio:g.local[0].price,turnos:g.exp})")
}
result.dia=recorte(1);result.horas=recorte(24);
base();
result.desplazamiento=ev("g.t=DAY-5;g.wanted=80;g.city=0;let inicio0=g.t,previsto0=distance(1)*60;act('trip 1');({previsto:previsto0,transcurrido:g.t-inicio0,destino:g.city,evento:g.event,viajePendiente:g.v2.running??null})");
base();
result.guardar=ev("g.seed=17;act('apply 0');g.v2.plan=[{at:480,kind:2,days:127}];act('wait 50');let copy0=JSON.stringify(g);let falta0=g.v2.running.left;safeState(JSON.parse(copy0));({version:g.v,estadoIgual:copy0===JSON.stringify(g),faltanAntes:falta0,faltanDespues:g.v2.running.left})");
base();
result.numeros=ev("let invalid0=JSON.parse(JSON.stringify(g));invalid0.sim.lots=[{id:1,n:1,cost:null,quality:0,end:0,store:null}];let accept0=true;try{safeState(invalid0)}catch{accept0=false}({aceptaCostoNulo:accept0})");
assert.equal(result.guardar.faltanAntes,result.guardar.faltanDespues);

// Control de causalidad. Solo afecta a esta instancia en memoria.
ev('crossPaths=()=>{}');
const unDia=recorte(1),enHoras=recorte(24);
result.control={unDia,enHoras};
assert.deepEqual(unDia,enHoras);
if(process.argv[2]){
 // Lectura opcional. Solo se registran metadatos anónimos.
 ctx.crudo=fs.readFileSync(process.argv[2],'utf8');
 result.legado=ev("let anterior=JSON.parse(crudo);safeState(JSON.parse(crudo));({personasAntes:anterior.people.length,personasDespues:g.people.length,relojConservado:g.t===anterior.t,efectivoConservado:g.cash===anterior.cash,capas:['sim','world','v2','plus'].map(x=>!!g[x])})");
}
console.log(JSON.stringify(result,null,2));
