const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
process.chdir(__dirname);
const html=fs.readFileSync('Imperio_Criminal.html','utf8');
const source=Array.from(html.matchAll(/<script src="([^"]+)/g),a=>fs.readFileSync(a[1],'utf8')).join('\n');
const data={},els={},listeners={};let total=0;
const document={getElementById:n=>els[n]??={},addEventListener:(n,f)=>listeners[n]=f,querySelector:n=>n==='nav'?{children:[]}:null};
const localStorage={setItem:(k,v)=>data[k]=v,getItem:k=>data[k]};
function test(ok,msg){assert.ok(ok,msg);total++}
vm.runInNewContext(source+`
create('Largo plazo',0);g.seed=914;g.cash=50000;
let stops=0,gu=0;
for(let target of [10,50,100]){
while(year()<1990+target&&gu++<30000){
 if(g.death){
  let p=newApplicant(g.city);p.candidate=false;p.kin='Hijo/a';p.born=day()-8000;act('heir '+p.id);continue
 }
 if(g.event){act('choice 1');stops++;continue}
 let start=g.t;planAdvance(30*DAY);test(g.t>start,'avance');valid(g)
}
test(year()>=1990+target,'fecha');
let json=JSON.stringify(g);safeState(JSON.parse(json));console.log('Años',target,'generación',g.gen,'decisiones',stops,'personas',g.people.length,'bytes',json.length);
}
`,{document,listeners,localStorage,window:{scrollTo(){}},console,location:{protocol:'file:'},atob,confirm:()=>true,setTimeout:()=>0,clearTimeout:()=>{},test,assert});console.log('Pruebas correctas:',total)
