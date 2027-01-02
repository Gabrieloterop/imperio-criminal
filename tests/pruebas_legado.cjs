const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
process.chdir(__dirname);
const html=fs.readFileSync('Imperio_Criminal.html','utf8');
const source=Array.from(html.matchAll(/<script src="([^"]+)/g),a=>fs.readFileSync(a[1],'utf8')).join('\n');
const data={},els={},listeners={};let total=0;
const document={getElementById:n=>els[n]??={},addEventListener:(n,f)=>listeners[n]=f,querySelector:n=>n==='nav'?{children:[]}:null};
const localStorage={setItem:(k,v)=>data[k]=v,getItem:k=>data[k]};
function test(ok,msg){assert.ok(ok,msg);total++}
vm.runInNewContext(source+`
function follow(key){let ix=g.world.chat.options.findIndex(x=>x.to===key);assert.ok(ix>=0,g.world.chat.node);act("answer "+ix)}
create('Ariana',0);g.seed=7;
for(let c of ['drink','sleep','wash 0','wash 1','soup','kitchen 1','clinic','meal 1'])assert.throws(()=>act(c));
act('enter 3');act('soup');test(g.meal===day(),'comedor');act('enter 37');act('wash 1');test(g.sim.needs[2]>95,'ducha');
create('Héctor',0);g.cash=100;g.seed=132;act('apply 0');g.v2.plan=[{at:480,kind:2,days:127}];act('wait 31');
test(g.z===0&&g.v2.running.travel===24&&g.cash===100,'viaje en curso sin teletransporte ni pago');
safeState(JSON.parse(JSON.stringify(g)));act('wait 24');test(g.z===1&&g.cash===100,'llegada y turno');act('wait 360');test(g.cash===112&&g.exp===1,'cobro al cierre');
g.v2.plan=[];act('wait 30');test(g.t===895,'avance exacto');
create('Eva',1);let prev2=JSON.parse(JSON.stringify(g));delete prev2.v2;prev2.sim.sk.length=24;prev2.sim.rep.length=6;prev2.sim.needs.length=7;prev2.local.forEach(x=>delete x.blocks);
safeState(prev2);test(vitals().length===11&&g.sim.sk.length===32&&g.v2.plan.length>0,'migración de necesidades y agenda');
test(products.filter(p=>p[4]).length===25&&products.filter(p=>!p[4]).length>=150,'artículos legales y ficticios');
create('Eva',0);g.seed=42;g.cash=10000;act('asset 4');$('qty1').value=60;act('bulkBuy 1 1');test(stored(0)===60,'compra al depósito');
$('bulk0').value=20;g.seed=1;act('recurring 0');test(g.v2.repeat.length===1&&stored(0)===40&&shopStock(g.world.shops[0])===20,'contrato con negocio');
g.v2.repeat[0].due=day();contractsDay(day());test(stored(0)===20,'entrega semanal');
let candidate=g.people.find(p=>p.candidate&&p.city===0);candidate.ethics='ambición';
act('screenJob '+candidate.id);act('employ '+candidate.id);assert.throws(()=>act('hire '+candidate.id));test(candidate.employee&&!candidate.crew,'empleo de desconocido');
moved21(candidate,g.sim.lots[0],6,g.sim.lots);settleEmployees(1);test(stored(0)===14&&candidate.cash>0&&load21(candidate)<6,'venta de plaza y sueldo');
candidate.bond=60;act('hire '+candidate.id);test(!candidate.employee&&candidate.crew,'cambio de contrato');
let district=g.local[0].blocks[0],beforeUse=district.use;impactSale({id:156,quality:2},12,0);test(district.use>beforeUse,'efectos sociales');
let wealth=district.wealth;regionDay(2,[]);test(district.wealth<wealth,'efecto en prosperidad');
district.wealth=15;let lowRisk=policing();district.wealth=95;test(policing()>lowRisk,'riesgo territorial');
g.wanted=42;justiceDay(1,false);let evidence=g.v2.evidence;justiceDay(2,false);test(g.wanted<42&&g.v2.evidence===evidence,'presión y causa separadas');
g.v2.prior=20;g.wanted=60;tick(DAY-clock());act('choice 1');act('prison 0');test(inJail()&&g.v2.conduct>0,'prisiones');assert.throws(()=>act('employ 0'));
create('Transportista',0);g.cash=250000;act('vehicle 6');act('trip 1');test(g.v2.fuel<100&&capacity()>=330,'camión');
create('Vecina',0);let vecino=g.people[1];vecino.met=true;vecino.visits=1;vecino.cash=100;g.cash=100;vecino.debt=0;vecino.trait='sociable';g.seed=7;
act('talk 1');follow('vMore');g.seed=1;follow('vAssist');act('bye');tick(2*DAY);act('talk 1');test(g.world.chat.node==='vEnd','continuación de historia personal');act('bye');
create('Negocio',0);g.cash=30000;act('asset 2');tick(DAY-clock());test(g.assets[0].biz.cash>0&&g.assets[0].biz.history.length===1,'caja independiente');let banknote=g.cash;act('biz 0 0');test(g.cash>banknote&&g.assets[0].biz.cash===0,'retiro de caja');
create('Carreras',0);g.cash=1500;g.t=950;act('enter 30');act('horse 0');act('trainHorse 0');act('raceHorse 0');test(g.v2.horses[0].last===day(),'establo');act('enter 29');act('table 4');act('table 6');test(!g.v2.table&&g.v2.casinoLog.length,'blackjack');
create('Dinastía',0);g.seed=814;g.cash=10000;g.people[1].love=3;g.people[1].bond=80;act('child');g.people.at(-1).born=day()-7500;g.death=true;act('heir '+(g.people.length-1));g.people[3].love=3;act('child');g.people.at(-1).born=day()-7320;g.death=true;act('heir '+(g.people.length-1));valid(g);test(g.gen===3&&g.v2.plan.length,'tres generaciones');
create('Calendario',0);g.seed=123456;g.cash=500;let guardLong=0;
while(day()<366&&!g.death&&guardLong++<250){if(g.event){act('choice 1');continue}act('wait 43200');valid(g);test(Number.isFinite(g.health)&&Number.isFinite(g.cash),'valores finitos');}
console.log('Días',day(),'Turnos',g.exp,'Salud',g.health,'Efectivo',g.cash,'Oficios',jobs.length,'Locales',types.length,'Lugares',venues.length);
test(day()>=366&&g.exp>=170,'simulación anual');
`,{document,listeners,localStorage,window:{scrollTo(){}},console,location:{protocol:'file:'},atob,confirm:()=>true,setTimeout:()=>0,clearTimeout:()=>{},test,assert});console.log('Pruebas correctas:',total)
