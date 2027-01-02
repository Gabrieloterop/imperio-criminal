'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=Array.from(fs.readFileSync('index.html','utf8').matchAll(/<script src="([^"]+)/g),m=>fs.readFileSync(m[1],'utf8')).join('\n')
const el={},mem={},ctx=vm.createContext({console,document:{querySelector:()=>null,addEventListener(){},getElementById:n=>el[n]??={}},window:{scrollTo(){}},location:{protocol:'file:'},localStorage:{getItem:k=>mem[k],setItem:(k,v)=>mem[k]=v},setTimeout(){},clearTimeout(){},atob,confirm:()=>false,assert})
vm.runInContext('Date.now=()=>777;\n'+src,ctx)
const run=s=>vm.runInContext(s,ctx)
run(`
function begin3(seed=7){create('Ensayo',0);g.seed=seed;g.cash=100;trail=[]}
function state3(s,step){
 begin3(s);
 for(let i=0;i<1440&&!locked();i+=step)run('wait '+step);
 const {log,news,v2,...rest}=g;const {report,pause,omitted,count,resume,...v}=v2
 return JSON.stringify([rest,v,news])
}
for(let s=1;s<=20;s++){
 const full=state3(s,1440);
 for(let t of [60,10]){let b=state3(s,t);if(full!==b){let ix=[...full].findIndex((x,i)=>x!==b[i]);throw Error(s+' '+t+' '+full.slice(ix-44,ix+60)+' <> '+b.slice(ix-44,ix+60))}}
}
begin3();g.t=1435;g.wanted=80;act('trip 1');assert.equal(g.city,0);assert.equal(g.route3.left,175);
safeState(JSON.parse(JSON.stringify(g)));assert.equal(g.route3.left,175);
begin3();act('apply 0');g.v2.plan=[{at:480,kind:2,days:127}];run('wait 120');run('bulkBuy 1 0');assert.equal(g.v2.running.left,295);
let bad=JSON.parse(JSON.stringify(g));bad.sim.lots=[{id:1,n:2,quality:1,cost:null}];assert.throws(()=>safeState(bad))
console.log('Reloj de 20 semillas, ruta, conflicto y lote inválido OK')
`)
if(process.argv[2])run(process.argv[2])
run(`
begin3();g.cash=5000;act('asset 4');let pedido={city:0,shop:0,id:1,n:4,price:1,due:0}
g.v2.repeat=[pedido];g.sim.lots=[2,2].map(n=>({id:1,n,cost:1,store:0,quality:1,end:0}))
let dinero=g.cash;contractsDay(0);assert.equal(g.cash,dinero+4);assert.equal(stored(0),0);assert.ok(!pedido.missed)
g.sim.lots=[{id:1,n:3,cost:1,store:0,quality:1,end:0}];contractsDay(7);assert.equal(stored(0),3);assert.equal(pedido.missed,1)
begin3();g.t=DAY-51;g.sim.lots=[{id:46,n:4,cost:5.02,quality:1,end:0}];act('screenJob 0');act('employ 0');act('worker21 0');document.getElementById('give0').value=4;act('give21 0');g.seed=3;tick(1)
assert.equal(g.people[0].employee.days,0);assert.equal(load21(g.people[0]),8)
console.log('Pedido multilote, reserva y alta tardía OK')
`)
run(`
begin3();g.cash=300;act('arm 3');act('duel');act('fight 2')
let checkpoint=JSON.stringify(g);safeState(JSON.parse(checkpoint));assert(g.battle.cover);assert.equal(g.battle.ap,3);act('fight 4');assert(!g.battle)
for(let k of ['cancha3','muelle3','faroles3']){
 begin3();g.event=k;safeState(JSON.parse(JSON.stringify(g)));act('choice 0');assert(!g.event);assert.equal(g.v2.followups.length,1)
}
begin3();let actor3=g.people[1];actor3.cash=40;actor3.met=true;actor3.visits=3;actor3.debt=0;actor3.bond=12
let chat3={line:[],n:1,max:10,used:[]};enterBeat(actor3,chat3,'mudanza3');enterBeat(actor3,chat3,'acompanar3')
updateNeighbors3(2);assert(actor3.hilo3.done);assert.equal(actor3.cash,28);assert.equal(pendingContact(actor3),'regreso3')
enterBeat(actor3,chat3,'regreso3');assert(!actor3.hilo3)
console.log('Diálogo con seguimiento, tres eventos y reanudación de combate OK')
`)
