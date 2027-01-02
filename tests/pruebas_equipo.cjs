const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
process.chdir(__dirname);
const html=fs.readFileSync('Imperio_Criminal.html','utf8');
const source=Array.from(html.matchAll(/<script src="([^"]+)/g),a=>fs.readFileSync(a[1],'utf8')).join('\n');
const data={},els={},listeners={};let total=0;
const document={getElementById:n=>els[n]??={},addEventListener:(n,f)=>listeners[n]=f,querySelector:n=>n==='nav'?{children:[]}:null};
const localStorage={setItem:(k,v)=>data[k]=v,getItem:k=>data[k]};
function test(ok,msg){assert.ok(ok,msg);total++}
vm.runInNewContext(source+`
create('Conservación',0);g.seed=7;g.cash=7000;
function employ21(id){
 let p=g.people[id];p.ethics='ambición';p.met=true;act('screenJob '+id);act('employ '+id);return p
}
let x=employ21(0),y=employ21(1);
let pants=products.findIndex(a=>a[0]==='Pantalón');g.sim.lots=[{id:pants,n:4,cost:5.02,quality:1,end:0,store:null}];
let prev=JSON.parse(JSON.stringify(g));delete prev.plus;for(let p of prev.people)delete p.unit;safeState(prev);x=g.people[0];y=g.people[1];test(x.unit&&load21(x)===0&&carried()===8,'carga 2.0');
settleEmployees(1);test(carried()===8&&!load21(x),'no toma equipaje sin permiso');
act('worker21 0');$('give0').value=4;act('give21 0');test(load21(x)===8&&!carried(),'4 pantalones');
$('move0to').value=1;$('move0n').value=2;act('move21 0');test(load21(x)===4&&load21(y)===4,'traspaso parcial');
$('move0to').value=-1;act('move21 0');test(load21(x)===0&&carried()===4,'retiro');
$('kit21').value=2;act('kit21');test(cap21(x)===16,'mochila');
$('kit21').value=4;act('kit21');test(cap21(x)===32&&g.plus.gear.length===1,'carrito y mochila devuelta');
$('product21').value=pants;$('direct21').value=5;act('buy21');test(load21(x)===10&&carried()===4,'compra directa');
$('direct21').value=30;assert.throws(()=>act('buy21'));test(load21(x)===10,'no cabe');
let invalid=JSON.parse(JSON.stringify(g));invalid.people[0].unit.goods[0].n=-1;assert.throws(()=>safeState(invalid));test(g.people[0]===x,'copia inválida rechazada');
$('tag0').value=7;act('price21 0');test(x.unit.price[pants]===7,'precio personalizado');
$('min21').value=5;$('source21').value=2;$('reserve21').value=20;$('max21').value=30;act('refill21');
let pre=g.cash;refill21(x,2);test(pre-g.cash<=30.001&&pre>g.cash,'límite diario');
let bought=g.cash;refill21(x,2);test(bought===g.cash,'una compra diaria');
x.unit.goods=[];g.cash=21;refill21(x,3);test(load21(x)===0&&g.cash===21,'reserva respetada');
g.cash=4000;act('asset 4');g.sim.lots.push({id:pants,n:18,store:0,cost:5.02,quality:2,end:0});
x.unit.source=1;refill21(x,4);test(stored(0)===4&&load21(x)===32&&carried()===4,'sólo depósito');
let before=summary21('p0',5),n0=load21(x)/2;g.seed=2;sell21(x,4);let m=summary21('p0',5);
test(m.qty>0&&m.qty===n0-load21(x)/2&&m.sales===7*m.qty&&m.cost===amt(5.02*m.qty),'ventas y costo individual');
test(net21(m)===amt(m.sales-m.cost-before.wage),'ganancia sin doble cargo');
x.bond=75;let own=load21(x);act('hire 0');test(x.crew&&load21(x)===0&&volume21(g.plus.returns)===own&&g.plus.gear.length===2,'conversión recupera lotes y activos');
assert.throws(()=>act('give21 0'));test(carried()===4,'mercancía incompatible');
act('worker21 0');$('product21').value=12;$('direct21').value=5;act('buy21');x.order=5;x.auto=true;x.unit.reserve=0;
crewDay21(1);test(load21(x)<5,'ventas de la organización');
act('shield21');test(x.unit.shield,'chaleco');act('fire 0');test(!x.unit&&g.plus.shields===1,'baja y devolución');
act('worker21 1');let saved=JSON.stringify(g);safeState(JSON.parse(saved));test(load21(g.people[1])===4,'carga persistente');
act('empEdit 1 4');test(!g.people[1].unit&&g.plus.returns.some(l=>l.n===2&&l.id===pants),'finiquito');
let balance=g.cash;$('amount21').value=20;act('wallet21 0');test(g.cash===amt(balance-20),'reserva separada');act('wallet21 1');test(balance===g.cash,'reintegro');
create('Producción',0);g.cash=50000;g.seed=9;g.fleet.push(2);
for(let i=0;i<10;i++)makeProject21(i);
act('project21 9 6');tick(DAY-clock());test(g.plus.projects[3].last>0&&g.plus.projects[8].last>0,'cadena y transporte');
test(products[177][0]==='Tela'&&products[178][0]==='Pescado','catálogo textil y pesca');
act('project21 5 5');test(g.sim.lots[0].id===178,'pesca a inventario');
act('project21 8 9');test(g.fleet.includes(2),'retorno del vehículo');
act('campaign21');act('election21');test(g.plus.election.due===day()+7,'candidatura');
g.plus.career=1;g.plus.budget=20;let block=g.local[g.city].blocks[g.z],school=block.school;act('policy21 0');test(block.school>school&&g.plus.budget===0,'educación');
case21(1,40);let bank21=g.cash;act('case21 0 0');test(g.cash===amt(bank21-20)&&!g.plus.cases.length,'conciliación');
g.sentence=day()+10;act('inmate21 0');test(g.plus.cellmate===5,'prisión');g.sentence=0;
let prevDay=day();metric21('sample',{sales:10});g.t+=DAY*8;test(!summary21('sample',1).sales&&summary21('sample',2).sales===10,'filtros históricos');
for(let i=0;i<6;i++){create('Origen',0);$('origin21').value=i;createProfile();test(g.cash===[0,25,10,500,15,75][i],'origen '+i)}
create('Supervisión',0);g.cash=850;g.seed=882;
let boss21=employ21(0),seller21=employ21(1);act('worker21 0');
$('rank21').value=1;$('start21').value=10;$('hours21').value=6;$('ceiling21').value=0;$('lead21').value=-1;
for(let i=0;i<7;i++)$('dia21'+i).checked=i<5;
act('shift21');test(boss21.unit.hours===6&&boss21.unit.days===31,'configuración de horario');
seller21.unit.lead=0;act('team21');test(seller21.unit.start===10&&seller21.unit.days===31,'horario delegado');
seller21.unit.source=2;refill21(seller21,1);test(load21(seller21)===0,'límite del supervisor');boss21.unit.ceiling=15;refill21(seller21,2);test(load21(seller21)>0&&boss21.unit.spent<=15,'compra supervisada');
let prior21=load21(seller21);settleEmployees(6);test(load21(seller21)===prior21,'fin de semana libre');
seller21.unit.goods=[];seller21.unit.source=0;settleEmployees(1);test(seller21.unit.issue&&notices().includes('Resolver'),'aviso con acción');
seller21.last=-1;seller21.met=true;act('talk 1');test(g.world.chat.node==='need21','diálogo de inventario');
act('answer 0');test(g.world.chat.node==='details21','siguiente opción contextual');act('answer 0');test(tab===38&&!g.world.chat&&g.plus.worker===1,'ficha desde diálogo');
g.cash=0;settleEmployees(2);test(seller21.employee.owed>0,'salario pendiente');g.cash=40;act('arrears21');test(!seller21.employee.owed&&g.cash===40-seller21.employee.wage,'cancelación de la deuda');
g.cash=500;act('worker21 0');$('product21').value=0;$('direct21').value=3;act('buy21');boss21.unit.goods[0].end=day()+1;g.t+=DAY;start21(boss21,day());test(!load21(boss21)&&summary21('p0',5).loss>0,'pérdida por vencimiento');
g.plus.goal=200;let oldMinute=g.t;planAdvance(1440);test(g.t===oldMinute&&!g.plus.goal,'pausa por meta');
create('Cambio generacional',0);g.cash=1000;let hired21=employ21(0);hired21.bond=70;act('hire 0');act('worker21 0');$('product21').value=12;$('direct21').value=4;act('buy21');g.people[1].kin='Familiar';g.death=true;act('heir 1');
test(g.gen===2&&g.plus.returns.length===1&&g.plus.returns[0].n===4&&!hired21.unit,'sucesión sin duplicar mercancía');
safeState(JSON.parse(JSON.stringify(g)));test(g.plus.returns.length===1&&g.plus.returns[0].n===4,'persistencia tras sucesión');
`,{document,listeners,localStorage,window:{scrollTo(){}},console,location:{protocol:'file:'},atob,confirm:()=>true,setTimeout:()=>0,clearTimeout:()=>{},test,assert});console.log('Pruebas correctas:',total)
