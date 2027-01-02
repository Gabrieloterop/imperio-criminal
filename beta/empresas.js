'use strict';
const lotCategory=p=>p[4]?15:p[5]||0;
const shopBudget=h=>h.budget??(200+h.z*90);
const localLots=(c,illegal=false)=>g.sim.lots.filter(l=>(l.store===c||l.store==null&&g.city===c)&&!!products[l.id][4]===illegal&&!expired(l));
function shopStock(h){return h.orders??0}
function bulkPanel(){
 let a=g.sim,v=g.v2;
 const lines=products.map((p,i)=>lotCategory(p)===v.category&&(!v.search||norm(p[0]).includes(v.search))?shopLine(p,i):'').join('');
 return group(B('Contratos y locales','tab 28',true),B('Vendedores','tab 29'))+
 selectBox('cat','Familia de productos',familiesGoods,v.category)+B('Mostrar categoría','showCat')+
 row('Precios por volumen','10 unidades · −8 %   /   30 unidades · −15 %   /   100 unidades · −22 %. La entrega al depósito local cuesta 2 PV.')+lines
}
function bulkDeal(l,h,c){
 let q=quote(l.id,c),price=amt(q.retail*(.74+.035*l.quality+.001*g.sim.sk[13])),cap=Math.max(0,Math.min(180-shopStock(h),Math.floor(shopBudget(h)/Math.max(price,.01)),Math.round(q.demand*1.5)));
 return {price,cap,odds:odds(13,64,Math.round(q.demand*.21)+l.quality*4-(h.status!=='abierto'?100:0))}
}
function wholesalePage(){
 let v=g.v2,a=g.sim,c=g.city,h=g.world.shops[c*6+(v.shop||0)];
 return heading('Mayoristas','Vende directamente a los negocios de '+cities[c]+'. Los pedidos semanales usan mercancía legal disponible en tu depósito o equipaje.')+
 group(B('Abastecerme','tab 19',true),B('Mi personal','tab 29'))+
 group(...g.world.shops.filter(s=>s.city===c).map(s=>B(s.name,'shopPick '+s.z,s===h?2:0)))+
 row(h.name,h.status+' · Compras disponibles '+pv(shopBudget(h))+' · Almacén '+shopStock(h)+'/180 · '+h.owner)+
 (localLots(c).map(l=>{
 let i=a.lots.indexOf(l),s=bulkDeal(l,h,c),n=Math.min(l.n,s.cap);
 return row(products[l.id][0]+' × '+l.n,pv(s.price)+'/u · Margen unitario '+pv(s.price-l.cost)+' · Hasta '+s.cap+' · Aceptación '+s.odds.pct+' %',numField('bulk'+i,'Unidades',n,1,n),B('Ofrecer al local','bulk '+i,true,!n||h.status!=='abierto'),B('Proponer cada semana','recurring '+i,false,!n||h.status!=='abierto'))
 }).join('')||note('Compra un lote legal para consultar ofertas.'))+
 fold('Contratos activos · '+v.repeat.length,v.repeat.map((x,i)=>row(products[x.id][0]+' × '+x.n,g.world.shops[x.shop].name+' · '+cities[x.city]+' · '+fmtDate(x.due),B('Cancelar','cancelOrder '+i))).join(''),true)
}
function supplyShop(l,h,n,price){
 let total=amt(price*n);check(n<=l.n&&n>0&&total<=shopBudget(h),'Cambió el pedido.');
 h.budget=amt(shopBudget(h)-total);h.orders=shopStock(h)+n;
 let sold=takeLot(g.sim.lots.indexOf(l),n);
 log(bookSale(sold,n,total,h.city,h.name,null))
}
function canJoin(p){return !p.kin&&!p.departed&&!p.crew&&!p.task&&p.city===g.city&&age(p)>=18&&p.bond>=45&&p.ethics!=='honestidad'&&p.rel.rencor<16}
function recruitV(p){
 check(canJoin(p),'Necesitas 45 de confianza, cercanía y disposición personal.');
 giveBack21(p);delete p.employee;p.candidate=false;p.crew=true;p.job='Organización';p.pay=5;p.salary=0;p.auto=false;p.order=0;sync21();
}
const workers=i=>g.people.filter(p=>!p.departed&&p.employee&&p.employee.site===i);
function employmentPage(){
 let a=g.assets;
 return heading('Empleo y contratos','Los aspirantes aceptan empleo legal desde el primer día. Los vendedores cobran del efectivo y solo venden los lotes que les entregues. Abre Inventario y turno para asignar productos.')+
 group(B('Inventarios','tab 35',true),B('Estadísticas','tab 36'),B('Anuncio · 2 PV','jobAd'),B('Oficina pública · 30 min','jobFree'),B('Administrar negocios','tab 30'))+
 fold('Candidatos locales',g.people.filter(p=>p.city===g.city&&age(p)>=18&&!p.departed&&!p.employee&&!p.crew&&!p.kin&&!p.task&&(p.candidate||p.met||p.bond)).map(p=>{
 let i=p.id;return row(p.name,p.home+' · '+p.job+' · '+p.trait+' · '+(p.screened?'Solicita '+pv(p.ask)+' al día · '+p.ethics:'Pendiente de entrevista'),p.screened?
 '<label>Destino<select id="jobDest'+i+'"><option value="-1">Plaza · venta ambulante</option>'+a.map((h,j)=>h.kind&&h.floors&&h.city===g.city?'<option value="'+j+'">'+esc(h.name)+' #'+(j+1)+'</option>':'').join('')+'</select></label>'+numField('offerPay'+i,'Sueldo diario',p.ask,1,999)+B('Ofrecer contrato','employ '+i,true):B('Entrevistar · 20 min','screenJob '+i))}).join('')||note('Publica una vacante o conoce gente en la ciudad.'),true)+
 g.people.filter(p=>p.employee&&!p.departed).map(p=>{
 let e=p.employee,i=p.id;
 return fold(p.name+' · '+(a[e.site]?.name||'Plaza'),row(e.manager?'Gerencia':e.site<0?'Venta ambulante':'Atención comercial',cities[p.city]+' · '+pv(e.wage)+'/día · '+e.days+' jornadas · Satisfacción '+e.morale+' · Confianza '+p.bond+' · '+p.home+' · '+(e.report||'En espera'),link21(p),B('Conversar','talk '+i),B('Aumento +1','empEdit '+i+' 0'),B('Capacitar · 8 PV','empEdit '+i+' 1'),B(e.off>day()?'Descansando':'Dar descanso','empEdit '+i+' 2'),e.site>=0?B('Nombrar gerente','empEdit '+i+' 3',false,e.manager||e.days<3):'',B('Ofrecer puesto en la organización','hire '+i,false,!canJoin(p)),B('Finalizar contrato','empEdit '+i+' 4'))+note(p.ethics==='honestidad'?'Rechaza las actividades clandestinas.':'La organización requiere confianza de 45 o más y cercanía.'),true)
 }).join('')
}
function business(h){
 return h.biz??={cash:0,repute:50,service:90,marketing:0,price:1,hours:8,stock:7,tax:0,cost:0,sales:0,clients:0,history:[],deficit:0,auto:false}
}
function companyClose(h,i,result){
 let b=business(h),staff=workers(i).filter(p=>firstDay3(p,day())>0),manager=staff.find(p=>p.employee.manager),active=staff.filter(p=>shift21(p,day()));
 let upkeep=0;let labor=staff.reduce((n,p)=>n+p.employee.wage,0);
 let r=g.local[h.city],block=r.blocks[venues[h.site]?.[1]??1];
 if(b.auto&&manager&&b.cash>=15&&b.stock<=2){b.stock+=10;b.cash-=15;upkeep+=15}
 let open=h.open&&h.floors>0&&b.service>0,clients=open?Math.round((4+active.reduce((sum,p)=>sum+firstDay3(p,day()),0)*3+Math.max(0,result)/2)*(r.demand/100)*(1.9-b.price)*(.6+b.repute/100)*b.hours/8*(b.stock?1:.55)*(1+block.wealth/220)*(b.marketing>day()?1.25:1)):0;
 let sales=open?amt((Math.max(0,result)*.52+clients*1.5)*b.price*(manager?1.09:1)*(h.name==='Videoclub'&&year()>=2005?.4:1)):0;
 let tax=amt(sales*g.v2.tax/100),cost=amt(labor+tax+(open?2*h.floors+Math.max(0,-result)+clients*.37:0));
 b.tax=tax;b.clients=clients;b.cost=cost;b.sales=sales;
 b.cash=amt(b.cash+sales-cost);b.service=clip(b.service-(open?.6:0));
 if(open&&b.stock)b.stock--;
 b.repute=clip(b.repute+(b.price>1.18?-1:open&&b.stock?.5:-.3));
 if(b.auto&&manager&&b.service<40&&b.cash>=20){b.cash-=20;b.service=100;upkeep+=20}
 if(b.cash<0){b.deficit++;if(b.deficit>=5&&h.open){h.open=false;noticeV(h.name+' suspendió la actividad por pérdidas.',1,30,1)}}else b.deficit=0;
 if(g.plus.ipo&&sales>cost+upkeep&&b.cash>0){let cut=amt(Math.min(b.cash,(sales-cost-upkeep)*.2));g.plus.ipo.paid=amt(g.plus.ipo.paid+cut);upkeep+=cut;b.cash=amt(b.cash-cut)}
 if(b.auto&&manager&&b.cash>120){add(b.cash-120,'Excedente · '+h.name,3);b.cash=120}
 b.cost=amt(cost+upkeep);metric21("b"+i,{sales,wage:labor,loss:cost-labor+upkeep,clients});h.last=amt(sales-b.cost);put(b.history,fmtDate(day()-1)+' · '+clients+' clientes · '+pv(h.last),30);
}
function companies(){
 return heading('Administración','Las empresas tienen su propia caja. Al quinto cierre con saldo negativo suspenden actividades. Un gerente puede reponer suministros, mantener instalaciones y transferir excedentes sobre 120 PV.')+
 group(B('Proyectos','tab 37',true),B('Comprar propiedades','tab 6'),B('Contratar personal','tab 29'))+
 (g.assets.map((h,i)=>{
 if(!h.kind||!h.floors)return '';
 let b=business(h),manager=workers(i).find(p=>p.employee.manager);
 return fold(h.name+' #'+(i+1)+' · '+cities[h.city]+' · Caja '+pv(b.cash),
 row(h.open?'Abierto':'Cerrado',workers(i).length+' empleados · Gerente '+(manager?.name||'sin asignar')+' · Reputación '+Math.round(b.repute)+' · Estado '+Math.round(b.service)+' · Insumos '+b.stock+
 ' · '+b.clients+' clientes · Ventas '+pv(b.sales)+' · Gastos '+pv(b.cost)+' (impuestos '+pv(b.tax)+') · Resultado '+pv(h.last),
 B('Retirar ganancias','biz '+i+' 0',true,b.cash<=0),B('Aportar 50 PV','biz '+i+' 1'),B('10 insumos · 15 PV','biz '+i+' 2'),B('Mantenimiento · 20 PV','biz '+i+' 3'),B('Publicidad · 12 PV','biz '+i+' 4'),B(h.open?'Cerrar':'Abrir','use '+i),B(b.auto?'Desactivar gerente':'Activar gerente','biz '+i+' 5',false,!manager))+
 '<div class="fields">'+numField('bizPrice'+i,'Precio relativo %',Math.round(b.price*100),70,150)+numField('bizHours'+i,'Horas de apertura',b.hours,4,16)+'</div>'+B('Actualizar','biz '+i+' 6')+
 fold('Últimos 30 cierres',b.history.map(esc).join('<br>')),true)
 }).join('')||note('Adquiere un local o construye la primera planta en un terreno.'))
}
function settleEmployees(d){
 sync21();
 for(let p of g.people.filter(p=>p.employee&&!p.departed)){
  let e=p.employee,h=g.assets[e.site],b=h?business(h):null;
  if(firstDay3(p,d)<=0){e.report='Primer turno pendiente';continue}
  metric21(p,{wage:e.wage});let working=start21(p,d);let paid=b?b.cash>=0:g.cash>=e.wage;
  if(!b&&paid)cash21(-e.wage,"Salario · "+p.name,2);
  if(!paid){if(!e.owed)noticeV(p.name+' · Sueldo pendiente',1,35,1);e.owed=amt((e.owed||0)+e.wage);e.morale=clip(e.morale-18);bond(p,-3,{rencor:3});e.report='Sueldo pendiente'}
  else{
   p.cash=amt(Math.max(0,p.cash+e.wage+(e.owed||0)-(p.home==='Sin vivienda'?2:4)));
   if(!b&&e.owed){g.debt+=e.owed}e.owed=0;
   if(p.home==='Sin vivienda'&&p.cash>=30){p.home='pensión';remember(p,'Alquilé mi primer cuarto.');message(p,'Con el trabajo pude pagar una habitación. Ya tengo llaves propias.');bond(p,6,{gratitud:12})}
   if(p.cash>350&&p.home==='pensión')p.home='apartamento';
   if(!working){e.morale=clip(e.morale+8);e.report='Descanso';continue}
   e.days++;e.morale=clip(e.morale+(e.wage>p.ask?1:-.45));bond(p,1,{lealtad:1,respeto:1});
   e.report='Turno completado';
   p.unit.morale=e.morale;
   if(e.site<0)sell21(p,d)
  }
  if(e.morale<=8){if(e.owed)case21(0,15);giveBack21(p);delete p.employee;p.job='Sin empleo';p.salary=0;noticeV(p.name+' renunció por las condiciones de trabajo.',1,29,1)}
  else if(e.days&&e.days%30===0&&e.raiseDay!==e.days){e.raiseDay=e.days;noticeV(p.name+' solicita un aumento.',2,29)}
 }
}
function contractsDay(d){
 for(let h of g.world.shops){h.orders=Math.max(0,shopStock(h)-Math.floor(10+h.clients));h.budget=Math.min(2200,shopBudget(h)+20+h.clients*4)}
 for(let x of g.v2.repeat)if(x.due<=d){
  let h=g.world.shops[x.shop];
  if(!settleOrder3(x,h)) {x.missed=(x.missed||0)+1;if(x.missed%3===0)case21(1,20);noticeV('Pedido pendiente de '+h.name+' · '+products[x.id][0],2,28)}
  x.due+=7
 }
}
function enterpriseAction(k,i,j){
 let a=g.sim,v=g.v2,p=g.people[i],h=g.assets[i],d=day();
 switch(k){
 case 'showCat':v.category=valOf('cat');v.search='';break;
 case 'shopPick':v.shop=i;break;
 case 'bulkBuy':{
 let q=quote(i),n=moneyInput('qty'+i,10,q.stock),[name,,size,days]=products[i],store=j===1;
 check(store?stored(g.city)+n*size<=depot(g.city):carried()+n*size<=capacity(),'Espacio insuficiente. Amplía tu depósito o transporte.');
 let cost=amt(q.cost*(n>=100?.78:n>=30?.85:n>=10?.92:1));pay(amt(cost*n+(store?2:0)));flowFor(q.key).buy+=n;
 a.lots.push({id:i,n,cost,quality:Math.floor(rnd()*3),end:days?d+days:0,store:store?g.city:null});gain(14);spend(20,1,'Compras '+n+' × '+name+' · '+pv(cost)+' por unidad.');break}
 case 'bulk':case 'recurring':{
 let l=a.lots[i],shop=g.city*6+(v.shop||0),client=g.world.shops[shop],deal=bulkDeal(l,client,g.city);
 check(localLots(g.city).includes(l)&&client.status==='abierto','El lote o el local no está disponible.');
 let n=moneyInput('bulk'+i,Math.min(l.n,deal.cap),Math.min(l.n,deal.cap)),key='offer'+shop+'-'+l.id;
 check(!a.tries[key],'Ya negociaste este producto con el local hoy.');
 if(k==='recurring')check(!v.repeat.some(x=>x.shop===shop&&x.id===l.id),'Ya existe un acuerdo.');
 a.tries[key]=1;
 if(attempt(deal.odds)>=3){
 if(k==='recurring')v.repeat.push({city:g.city,shop,id:l.id,price:deal.price,n,due:d+7});
 supplyShop(l,client,n,deal.price)
 }else log('El local rechazó la oferta. Conservas el lote.');
 tick(25);break}
 case 'cancelOrder':v.repeat.splice(i,1);break;
 case 'jobFree':case 'jobAd':check(v.ad!==d,'Ya convocaste candidatos hoy.');v.ad=d;if(k==='jobAd')pay(2);for(let n=0;n<(k==='jobAd'?3:1);n++)newApplicant(g.city);spend(30,1,'Recibiste solicitudes de empleo.');break;
 case 'screenJob':check(!p.employee&&!p.crew&&!p.departed&&age(p)>=18&&p.city===g.city,'No disponible');if(tab!==29)navigate(29);p.screened=true;p.met=true;p.ask=5+p.id%4;bond(p,2);spend(20,1,'Entrevista con '+p.name+'.');break;
 case 'employ':{
 let site=valOf('jobDest'+i,-1),wage=moneyInput('offerPay'+i,p.ask,999);
 check(p.screened&&wage>=p.ask&&!p.crew&&!p.employee&&!p.kin&&!p.task&&age(p)>=18&&!p.departed&&p.city===g.city,'Revisa el salario y la disponibilidad.');
 check(site===-1||g.assets[site]?.city===g.city&&g.assets[site].kind&&g.assets[site].floors,'Destino inválido.');
 p.employee={site,wage,hired3:g.t+30,days:0,morale:75,off:0};p.candidate=false;p.job=site<0?'Vendedor ambulante':'Dependiente';p.salary=wage;bond(p,5,{gratitud:8});remember(p,'Acepté trabajar por '+pv(wage)+' diarios.');sync21();spend(30,1,p.name+' firma el contrato.');break}
 case 'empEdit':{
 let e=p.employee;
 if(!j){if(e.lastRaise!==d)bond(p,2);e.lastRaise=d;e.wage++;p.salary++;e.morale=clip(e.morale+15)}
 if(j===1){pay(8);p.training=Math.min(20,p.training+2);bond(p,2)}
 if(j===2)e.off=day()+2;
 if(j===3){check(e.days>=3&&e.site>=0,'Falta experiencia.');for(let other of workers(e.site))other.employee.manager=false;e.manager=true;p.job='Gerente'}
 if(j===4){if(!confirm('¿Finalizar este contrato?'))break;giveBack21(p);delete p.employee;p.job='Sin empleo';p.salary=0}
 spend(15,1,'Contrato actualizado.');break}
 case 'biz':{
 let b=business(h);
 if(!j){check(b.cash>0,'Sin saldo.');add(b.cash);b.cash=0}
 if(j===1){pay(50);b.cash=amt(b.cash+50)}
 if(j===2){pay(15);b.stock+=10}
 if(j===3){pay(20);b.service=100}
 if(j===4){pay(12);b.marketing=d+8;gain(26)}
 if(j===5)b.auto=!b.auto;
 if(j===6){b.price=moneyInput('bizPrice'+i,100,150)/100;b.hours=moneyInput('bizHours'+i,8,16);check(b.price>=.7&&b.hours>=4,'Revisa los horarios y precios.')}
 spend(10,0,'Administración actualizada.');break}
 default:return false
 }
 return true
}

// Preparar primero la entrega completa. El cierre nunca consume un lote parcial si falla otra condición.
function reserveOrder3(x){
 let pending=x.n,stock=localLots(x.city).filter(l=>l.id===x.id).sort((a,b)=>(a.end||Infinity)-(b.end||Infinity)),parts=[]
 for(let l of stock){
  let n=Math.min(l.n,pending)
  parts.push({l,n});pending-=n;if(!pending)break
 }
 return pending?null:parts
}
function settleOrder3(x,h){
 if(!h||h.status!=='abierto'||x.price*x.n>shopBudget(h))return false
 let parts=reserveOrder3(x)
 if(!parts||parts.some(({l})=>bulkDeal(l,h,x.city).cap<x.n))return false
 const cost=parts.reduce((a,{l,n})=>a+n*l.cost,0),total=amt(x.n*x.price)
 for(let {l,n} of parts)takeLot(g.sim.lots.indexOf(l),n)
 h.budget=amt(shopBudget(h)-total);h.orders=shopStock(h)+x.n
 log(bookSale({...parts[0].l,cost:cost/x.n},x.n,total,h.city,h.name,null))
 return true
}
// Minutos efectivos después de la firma. El sueldo diario se garantiza desde el primer turno con actividad.
function firstDay3(p,d){
 const u=p.unit;if(!u)return 1
 const start=(d-1)*DAY+u.start*60,end=start+u.hours*60
 return Math.min(1,Math.max(0,(end-Math.max(start,p.employee?.hired3??0))/(u.hours*60)))
}
