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
