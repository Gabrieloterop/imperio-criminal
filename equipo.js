'use strict';
const kits21=[['Sin equipo',0,0],['Bolsa',4,2],['Mochila',8,6],['Mochila grande',16,12],['Carrito',24,24],['Carrito reforzado',48,65],['Puesto',100,180],['Triciclo',150,350],['Quiosco',300,900]];
const orders21=['Manual','Supervisada','Reparto','Custodia','Encargo clandestino','Venta ficticia','Administración','Protección','Entrenamiento','Descanso','Trabajo legal','Supervisión'];
const staff21=()=>g.people.filter(p=>!p.departed&&(p.employee||p.crew));
const mode21=p=>p.crew?'crew':p.employee?'legal':'';
const sales21=p=>p.crew||p.employee?.site===-1;
const allowed21=(p,id)=>products[id]&&!!products[id][4]===!!p.crew;
const volume21=lots=>lots.reduce((a,l)=>a+l.n*products[l.id][2],0);
const load21=p=>volume21(p.unit.goods);
const cap21=p=>8+kits21[p.unit.kit][1]+(vehicleSpace[p.assigned||0]||0);
const free21=p=>Math.max(0,cap21(p)-load21(p));
const suitable21=(p,id)=>Math.floor(free21(p)/products[id][2]);
const list21=(id,label,items,sel)=>'<label>'+esc(label)+'<select id="'+id+'">'+items.map(([v,s])=>'<option value="'+Number(v)+'" '+(sel===v?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label>';
function number21(id,def,max=1e6,min=0,decimal=false){
 let n=valOf(id,def);check(Number.isFinite(n)&&n>=min&&n<=max&&(decimal||Number.isInteger(n)),'El valor debe estar entre '+min+' y '+max+'.');return amt(n)
}
function giveBack21(p){
 let u=p.unit;if(!u)return;
 for(let l of u.goods)g.plus.returns.push({...l,store:p.city});
 if(u.kit)g.plus.gear.push({kit:u.kit,wear:u.wear});
 if(p.assigned){g.fleet.push(p.assigned);p.assigned=0}
 if(u.shield)g.plus.shields++;
 if(p.employee?.owed&&p.employee.site<0){g.debt=amt(g.debt+p.employee.owed);p.employee.owed=0}
 if(u.goods.length||u.kit)noticeV('Devolución de '+p.name+' en Inventarios.',2,35);
 delete p.unit
}
function sync21(){
 for(let p of g.people){
  if(p.unit&&(p.departed||p.unit.mode!==mode21(p)))giveBack21(p);
  if(p.departed){delete p.employee;p.crew=false;continue}
  if(!mode21(p))continue;
  let u=p.unit??={mode:mode21(p),goods:[],kit:0,wear:0,energy:95,morale:75,hp:100,xp:0,until:0,shield:false,start:8,hours:8,days:63,commission:0,source:0,min:5,max:30,reserve:20,product:p.crew?12:1,price:{},zone:0,limit:12,lead:-1,rank:0,only:false,report:'Pendiente de turno'};
  if(u.lead!==-1&&(!g.people[u.lead]?.unit?.rank||g.people[u.lead].unit.mode!==u.mode))u.lead=-1;
 }
}
function shift21(p,d){let u=p.unit;return u&&u.until<=d&&(!p.employee||p.employee.off<=d)&&!!(u.days&(1<<((d-1)%7)))}
function moved21(p,l,n,src){
 check(p.unit&&sales21(p)&&allowed21(p,l.id)&&!expired(l)&&Number.isSafeInteger(n)&&n>0&&n<=l.n&&suitable21(p,l.id)>=n,'Revisa producto, cantidad y capacidad.');
 let copy={id:l.id,cost:l.cost,n,quality:l.quality,end:l.end||0};
 l.n-=n;if(!l.n)src.splice(src.indexOf(l),1);
 delete l.offer;delete l.preview;
 let same=p.unit.goods.find(x=>x.id===l.id&&x.cost===l.cost&&x.quality===l.quality&&x.end===copy.end);
 if(same)same.n+=n;else p.unit.goods.push(copy);
 p.unit.issue='';if(p.employee)p.employee.report='Recibido · '+products[l.id][0]+' × '+n;movement21(p.name+' recibe '+products[l.id][0]+' × '+n)
}
function movement21(text){put(g.plus.moves,fmtDate()+' · '+text,120)}
function orderCost21(q,n){return amt(q.cost*(n>=100?.78:n>=30?.85:n>=10?.92:1))}
function buy21(p,id,n){
 let q=quote(id,p.city),cost=orderCost21(q,n),days=products[id][3];
 check(allowed21(p,id)&&n<=q.stock&&n>0&&suitable21(p,id)>=n&&Number.isInteger(n),'Revisa la capacidad o la oferta del proveedor.');
 cash21(-amt(n*cost),'Proveedor · '+p.name,p.crew?4:2);flowFor(q.key).buy+=n;
 let box=[{id,n,cost,quality:Math.floor(rnd()*3),end:days?day()+days:0}];
 moved21(p,box[0],n,box)
}
function refill21(p,d){
 let u=p.unit,id=u.product;
 if(!u.source||!sales21(p)||u.goods.reduce((a,l)=>a+(l.id===id?l.n:0),0)>u.min||!allowed21(p,id))return;
 if(u.source===1){
  for(let l of [...g.sim.lots])if(l.store===p.city&&l.id===id&&!expired(l)){
   let n=Math.min(suitable21(p,id),l.n);if(n)moved21(p,l,n,g.sim.lots)
  }
 }else if(u.bought!==d){
  let lead=g.people[u.lead]?.unit?.rank?g.people[u.lead].unit:null;
  if(lead&&lead.budgetDay!==d){lead.budgetDay=d;lead.spent=0}
  let q=quote(id,p.city),budget=Math.min(u.max,lead?(lead.ceiling??100)-lead.spent:Infinity,g.cash-Math.max(u.reserve,g.v2.reserve)),n=Math.min(suitable21(p,id),q.stock);
  while(n>0&&amt(n*orderCost21(q,n))>budget)n--;
  if(n){buy21(p,id,n);if(lead)lead.spent=amt(lead.spent+n*orderCost21(q,n));u.bought=d}
 }
}
function issue21(p,t){
 let u=p.unit;u.report=t;if(p.employee)p.employee.report=t;
 if(t!==u.issue||day()-u.warn>=7){noticeV(p.name+' · '+t,2,35,1);g.v2.alerts[0].worker=p.id;u.warn=day()}u.issue=t
}
function supervisor21(p){
 let lead=g.people[p.unit.lead];
 return lead&&lead.city===p.city&&lead.unit?.rank&&shift21(lead,day())&&!lead.task&&(!lead.crew||lead.order===11)
}
function start21(p,d){
 let u=p.unit;
 for(let l of u.goods.filter(expired)){metric21(p,{loss:l.cost*l.n});movement21('Caducó '+products[l.id][0]+' × '+l.n+' · '+p.name)}
 u.goods=u.goods.filter(l=>!expired(l));
 if(u.until>d)return false;
 if(!shift21(p,d)||u.energy<18||u.hp<35){u.energy=clip(u.energy+45);u.hp=clip(u.hp+8);u.morale=clip(u.morale+5);u.report='Reposo';return false}
 return true
}
function sell21(p,d,front=null){
 let u=p.unit;if(u.wear>=100)return issue21(p,'Equipo averiado. Requiere mantenimiento');
 if(load21(p)>cap21(p))return issue21(p,'Exceso de carga. Retira mercancía');
 refill21(p,d);
 let goods=u.goods.filter(l=>!u.only||l.id===u.product);
 if(!goods.length)return issue21(p,u.source===2?'Sin stock. Revisa el límite, reserva y proveedor':u.source===1?'Sin stock en el depósito autorizado':'Sin mercancía asignada');
 let others=staff21().filter(x=>x!==p&&x.city===p.city&&x.unit.zone===u.zone&&sales21(x)&&shift21(x,d)).length;
 let weather=/lluvia|tormenta/i.test(g.world.weather)&&!front ? .57 : 1;
 let traffic=weather*(u.start<6||u.start>=19 ? .65 : 1)/(1+others*.12);
 let visitors=Math.floor((6+Math.min(12,p.training||0)+rnd()*9+u.kit+(supervisor21(p)?3:0))*traffic*u.hours/8*firstDay3(p,d));
 let count=0,total=0;
 for(let l of goods){
  let q=quote(l.id,p.city,front?(venues[front.site]?.[1]??1):u.zone),price=u.price[l.id]||q.retail;
  let chance=clip(39+q.demand*.38+(1-price/q.retail)*82+l.quality*4+(p.role===2?7:0)+Math.min(15,u.xp/80)+(u.morale-65)/5);
  let n=0,tries=Math.ceil(visitors/goods.length);
  while(tries--&&n<l.n&&count+n<visitors)if(rnd()*100<Math.min(96,chance))n++;
  if(!n)continue;
  let sale=amt(n*price);count+=n;total=amt(total+sale);
  metric21(p,{sales:sale,cost:n*l.cost,qty:n,clients:n},l.id);
  bookSale(l,n,sale,p.city,front?.name||p.name,null,0,front?(venues[front.site]?.[1]??1):u.zone);
  l.n-=n
 }
 u.goods=u.goods.filter(l=>l.n);
 let fee=amt(total*u.commission/100);
 if(fee){cash21(-fee,'Comisión · '+p.name,p.crew?4:2);p.cash=amt(p.cash+fee);metric21(p,{wage:fee})}
 u.xp+=count;u.energy=clip(u.energy+16-u.hours*2.4);if(u.kit)u.wear=clip(u.wear+u.hours/5);
 u.report=count+' ventas · '+pv(total)+' · '+visitors+' visitas';u.issue='';
 if(p.employee)p.employee.report=u.report;
 if(!u.goods.length&&!u.source)issue21(p,u.report+' · Agotado');
 if(p.crew&&count)risk21(p)
}
function risk21(p){
 let u=p.unit;
 if(rnd()*100<policing(p.city,u.zone)*.10){u.until=day()+4;u.morale=clip(u.morale-15);u.detained=true;g.wanted+=4;issue21(p,'Detención hasta '+fmtDate(u.until));metric21(p,{arrests:1})}
 else if(rnd()<.05){u.hp=clip(u.hp-(u.shield?12:35));u.until=day()+2;issue21(p,'Lesión. Reposo hasta '+fmtDate(u.until))}
}
function crewDay21(d){
 for(let p of crew().filter(p=>!p.task)){
  let u=p.unit;
  if(u.until<=d&&u.detained){u.detained=false;u.issue='';u.report='En libertad'}
  if(!start21(p,d)||g.restDay>d||p.kin||p.departed)continue;
  let front=g.assets.find(h=>h.city===p.city&&h.open&&h.channel&&h.extra===1&&h.floors&&p.bond>=45&&h.shift!==d);
  if((!p.auto&&!front)||p.order===9){u.energy=clip(u.energy+22);u.report='Disponible';continue}
  if(g.debt>0||u.energy<35)u.morale=clip(u.morale-6);else u.morale=clip(u.morale+1);
  if(u.morale<22||p.bond<20){issue21(p,'Rechazó el encargo por baja moral o confianza');continue}
  if(front&&(!p.auto||p.order===5)&&u.goods.length){front.shift=d;sell21(p,d,front);continue}
  if(!p.auto)continue;
  if(p.order===5){sell21(p,d);continue}
  if(p.order>=6){
   if(p.order===6){let shop=g.assets.find(h=>h.city===p.city&&h.biz&&h.biz.service<80);if(shop)shop.biz.service=clip(shop.biz.service+6)}
   if(p.order===7)g.sim.needs[8]=clip(g.sim.needs[8]+7);
   if(p.order===8)p.training=Math.min(20,p.training+1);
   if(p.order===10){cash21(10,'Jornada legal · '+p.name,2);metric21(p,{sales:10})}
   if(p.order===11)for(let x of staff21().filter(x=>x.unit.lead===p.id))x.unit.morale=clip(x.unit.morale+3);
   u.xp++;u.report=orders21[p.order];continue
  }
  let type=p.order>=2?p.order-2:p.bond>=70&&g.cash>=18?1:0,c=[4,8,12][type];
  if(c>u.limit||g.cash<c+Math.max(g.v2.reserve,u.reserve)){issue21(p,'Anticipo bloqueado por presupuesto');continue}
  cash21(-c,'Anticipo · '+p.name,4);metric21(p,{cost:c});p.task={type,end:g.t+[180,300,420][type]};u.report=teamjobs[type]
 }
}
function result21(p,a,win,value){
 let u=p.unit;if(!u)return;
 metric21(p,{tasks:1,wins:+win,sales:win?value:0});
 u.xp+=win?6:1;u.energy=clip(u.energy-6-a.type*3);u.morale=clip(u.morale+(win?3:-8));u.report=(win?'Completado · ':'Fallido · ')+teamjobs[a.type];if(a.type===2)risk21(p)
}
function link21(p){return B('Inventario y turno','worker21 '+p.id,true)+B('Estadísticas','person21 '+p.id)}
function destinations21(id,city,exclude){
 return staff21().filter(p=>p!==exclude&&p.city===city&&sales21(p)&&allowed21(p,id)).map(p=>[p.id,p.name+' · caben '+suitable21(p,id)])
}
function send21(l,i,src='personal',p=null){
 let c=p?.city??l.store??g.city,opts=destinations21(l.id,c,p),id=src+i;
 if(p){if(g.city===c)opts.unshift([-1,'Mi equipaje · '+(capacity()-carried())+' libres']);if(depot(c))opts.unshift([-2,'Depósito · '+(depot(c)-stored(c))+' libres'])}
 if(!opts.length)return note('Sin destinatarios compatibles en '+cities[c]+'.');
 return '<div class="fields">'+list21(id+'to','Destino',opts)+numField(id+'n','Unidades',1,1,l.n)+'</div>'+B('Transferir',src+'21 '+i,true,!!expired(l))
}
function lotName21(l){return products[l.id][0]+' × '+l.n+' · '+pv(l.cost)+'/u'+(l.end?' · vence '+fmtDate(l.end):'')}
function inventory21(){
 let t=g.plus,filter=norm(t.filter||''),match=s=>norm(s).includes(filter);
 let pool=staff21().filter(p=>match(p.name+' '+cities[p.city]+' '+p.unit.goods.map(l=>products[l.id][0]).join(' ')));
 return heading('Inventarios','El personal solo vende lo asignado. Cada unidad ocupa el volumen indicado en el mercado.')+
 group(B('Contratar','tab 29'),B('Abastecerme','tab 19'),B('Estadísticas','tab 36'),B('Proyectos','tab 37'))+
 '<label>Persona, ciudad o producto<input type="search" id="filter21" maxlength="50" value="'+esc(t.filter||'')+'"></label>'+group(B('Buscar','filter21'),B('Limpiar','clear21'))+
 (pool.map(p=>row(p.name+' · '+load21(p)+' / '+cap21(p),cities[p.city]+' · '+(p.crew?'Organización':p.job)+' · '+kits21[p.unit.kit][0]+' · '+(p.employee?.report||p.unit.report),link21(p))).join('')||note('Sin personal para este filtro.'))+
 fold('Inventario patrimonial',assets21())+
 fold('Mis lotes · '+g.sim.lots.length,g.sim.lots.map((l,i)=>match(products[l.id][0])?row(lotName21(l),l.store==null?'Equipaje':'Depósito · '+cities[l.store],send21(l,i)):'').join('')||note('Sin coincidencias'),true)+
 fold('Devoluciones · '+t.returns.length,t.returns.map((l,i)=>row(lotName21(l),cities[l.store],send21(l,i,'recover'),B('Recoger','collect21 '+i,false,g.city!==l.store||carried()+volume21([l])>capacity()))).join('')||note('Sin devoluciones pendientes'),!!t.returns.length)+
 fold('Equipo recuperado · '+t.gear.length,t.gear.map((x,i)=>row(kits21[x.kit][0],'Desgaste '+Math.round(x.wear)+' %',B('Vender · '+pv(resale21(x)),'sellkit21 '+i))).join('')+note('Chalecos disponibles · '+t.shields+' · Vehículos de reserva · '+(g.fleet.map(i=>cars[i]).join(', ')||'ninguno')))+
 fold('Movimientos recientes',t.moves.map(esc).join('<br>'))+guide21()
}
function resale21(x){return amt(kits21[x.kit][2]*.6*(1-x.wear/100))}
function worker21(){
 let t=g.plus,p=g.people[t.worker],u=p?.unit;
 if(!u)return inventory21();
 let i=p.id,partners=staff21().filter(x=>x!==p&&x.city===p.city&&x.unit.mode===u.mode&&x.unit.rank);
 let sites=g.assets.map((x,j)=>[j,x]).filter(([j,h])=>h.kind&&h.floors&&h.city===p.city).map(([j,h])=>[j,h.name+' #'+(j+1)]);
 let items=products.map((x,j)=>[j,x[0]+' · '+pv(quote(j,p.city).cost)+' · vol. '+x[2]]).filter(([j])=>allowed21(p,j));
 let source=g.sim.lots.map((l,j)=>[l,j]).filter(([l])=>allowed21(p,l.id)&&(l.store??g.city)===p.city);
 return group(B('Ver estadísticas de '+who(p),'person21 '+i))+
 heading(p.name,cities[p.city]+' · '+(p.crew?roles[p.role||0]:p.job)+' · '+pv(p.employee?.wage??p.pay)+'/día · Confianza '+p.bond)+
 tiles21([['Carga',load21(p)+' / '+cap21(p)],['Energía',Math.round(u.energy)],['Moral',Math.round(p.employee?.morale??u.morale)],['Experiencia',u.xp]])+
 note((p.employee?.report||u.report)+' · '+kits21[u.kit][0]+' · '+cars[p.assigned||0])+
 (p.employee?.owed?row('Sueldo vencido',pv(p.employee.owed),p.employee.site<0?B('Liquidar ahora','arrears21',true):B('Aportar a la caja del local','tab 30')):'')+
 (p.crew?note('Orden · '+orders21[p.auto?p.order||1:0]+' · Lealtad '+p.rel.lealtad+' · '+(u.until>day()?'Disponible '+fmtDate(u.until):p.task?'En misión':'Disponible')):'')+
 (sales21(p)?fold('Entregar mercancía · '+source.length+' lotes',source.map(([l,j])=>row(lotName21(l),(l.store==null?'Equipaje':'Depósito')+' · caben '+suitable21(p,l.id),numField('give'+j,'Unidades',Math.min(l.n,suitable21(p,l.id)),1,l.n),B('Entregar lote','give21 '+j,true,!suitable21(p,l.id)||!!expired(l)))).join('')||note('Compra aquí al proveedor o adquiere un lote compatible en el mercado.'),!u.goods.length)+
 fold('En poder de '+who(p)+' · '+u.goods.length,u.goods.map((l,j)=>row(lotName21(l),'Mercado '+pv(quote(l.id,p.city).retail)+' · Calidad '+(l.quality+1),numField('tag'+j,'Precio por unidad · 0 usa mercado',u.price[l.id]||0,0,1e6,.01),B('Fijar para este producto','price21 '+j),send21(l,j,'move',p))).join('')||note('Sin lotes.'),!!u.goods.length)+
 fold('Comprar y configurar reposición',list21('product21','Producto del proveedor',items,u.product)+group(numField('direct21','Cantidad',1,1,800),B('Comprar para '+who(p),'buy21',true))+
 note('Compra directa al precio mostrado con descuento por volumen. La reposición se evalúa antes de cada venta diaria. El proveedor respeta la mayor reserva entre agenda y vendedor.')+
 selectBox('source21','Reposición',['Manual','Depósito de la ciudad','Compra a proveedor'],u.source)+
 selectBox('only21','Productos a vender',['Todos los asignados','Solo el seleccionado'],+u.only)+
 '<div class="fields">'+numField('min21','Reponer si quedan ≤',u.min,0,1000)+numField('max21','Máximo diario PV',u.max,0,1e6,.01)+numField('reserve21','Reserva PV',u.reserve,0,1e6,.01)+numField('commission21','Comisión %',u.commission,0,50)+'</div>'+B('Guardar reposición','refill21',true)):
 note('El local administra sus insumos. Para vender lotes asigna un puesto ambulante.'))+
 fold('Equipo y transporte',note('Base de 8 espacios. Al cambiar de equipo el anterior pasa a la reserva. Desgaste '+Math.round(u.wear)+' %.')+
 list21('kit21','Comprar equipo',kits21.map(([s,n,c],j)=>[j,s+' +'+n+' · '+pv(c)]),2)+group(B('Equipar','kit21',true),B('Reparar · '+pv(repair21(u)),'repair21',false,!u.wear))+
 t.gear.map((x,j)=>B('Usar '+kits21[x.kit][0]+' · desgaste '+Math.round(x.wear)+' %','reuse21 '+j)).join('')+
 (p.assigned?B('Devolver vehículo','car21 -1'):g.fleet.map((v,j)=>B('Asignar '+cars[v],'car21 '+j)).join('')||B('Comprar vehículos','tab 6'))+
 (p.crew?group(B(u.shield?'Devolver chaleco':t.shields?'Usar chaleco':'Chaleco · 35 PV','shield21'),B('Tratamiento · 10 PV','heal21',false,u.hp>=100),B('Intercambiar arma','give '+i)):'')+note('Salud '+Math.round(u.hp)+' · '+(gear[p.weapon]||'Sin arma')))+
 fold('Turno, puesto y supervisión',note('Las ventas se calculan al cierre. El horario influye en la afluencia. El salario diario incluye el descanso.')+
 (p.crew?selectBox('command21','Orden',orders21,p.auto?p.order||1:0)+numField('limit21','Anticipo máximo',u.limit,0,1000):list21('site21','Lugar',[[-1,'Plaza · vendedor'],...sites],p.employee.site))+
 selectBox('zone21','Zona comercial',p.city?places:place,u.zone)+
 '<div class="fields">'+numField('start21','Inicio (hora)',u.start,0,23)+numField('hours21','Duración (horas)',u.hours,1,12)+'</div>'+
 '<div class="dias21">'+namesDays.map((s,j)=>'<label><input id="dia21'+j+'" type="checkbox" '+(u.days&(1<<j)?'checked':'')+'>'+s.slice(0,3)+'</label>').join('')+'</div>'+
 list21('lead21','Responsable',[[-1,'Dirección general'],...partners.map(x=>[x.id,x.name])],u.lead)+selectBox('rank21','Rango',['Personal','Supervisor'],u.rank)+numField('ceiling21','Límite diario del grupo al supervisar · PV',u.ceiling??100,0,1e6,.01)+group(B('Guardar turno','shift21',true),B('Bono · 5 PV','bonus21'),B('Replicar horario a subordinados','team21',false,!u.rank)))+guide21()
}
function repair21(u){return amt(kits21[u.kit][2]*.25*u.wear/100)}
function kitChange21(p,x){
 let u=p.unit;
 check(load21(p)<=cap21(p)-kits21[u.kit][1]+kits21[x.kit][1],'Vacía parte de la carga primero.');
 if(u.kit)g.plus.gear.push({kit:u.kit,wear:u.wear});
 Object.assign(u,x)
}
function staffAction21(k,i,j){
 let t=g.plus,p=g.people[t.worker],u=p?.unit;
 if(k==='worker21'){check(g.people[i]?.unit,'Contrato terminado');t.worker=i;navigate(38);return true}
 if(k==='filter21'||k==='clear21'){t.filter=k==='filter21'?$('filter21').value.slice(0,50):'';return true}
 if(k==='sellkit21'){let x=t.gear.splice(i,1)[0];cash21(resale21(x),'Reventa de equipo',2);return true}
 if(k==='collect21'){let l=t.returns[i];check(l.store===g.city&&carried()+volume21([l])<=capacity(),'Revisa ciudad y capacidad');l.store=null;g.sim.lots.push(...t.returns.splice(i,1));return true}
 if(['move21','personal21','recover21','give21'].includes(k)){
  let a=k==='move21'?u.goods:k==='recover21'?t.returns:g.sim.lots,l=a[i],id=k.slice(0,-2)+i,c=a===u?.goods?p.city:l.store??g.city;
  let dest=k==='give21'?p.id:valOf(id+'to'),n=moneyInput(k==='give21'?'give'+i:id+'n',1,l.n);
  if(dest<0){
   check(a===u.goods&&(dest===-1?g.city===c&&carried()+n*products[l.id][2]<=capacity():dest===-2&&stored(c)+n*products[l.id][2]<=depot(c)),'Revisa espacio y ciudad.');
   g.sim.lots.push({...l,n,store:dest===-1?null:c});l.n-=n;if(!l.n)a.splice(i,1);movement21('Retiro de '+p.name+' × '+n)
  }else{
   let x=g.people[dest];check(x?.city===c&&x.unit&&x.unit.goods!==a,'Destino no disponible');moved21(x,l,n,a)
  }
  log('Inventario actualizado · '+n+' × '+products[l.id][0]);return true
 }
 if(!u||tab!==38)return false;
 let e=p.employee;
 switch(k){
 case 'arrears21':{check(e?.site<0&&e.owed>0,'Sin deuda de plaza.');cash21(-e.owed,'Atrasos · '+p.name,2);p.cash=amt(p.cash+e.owed);e.owed=0;e.morale=clip(e.morale+10);e.report='Al día';break}
 case 'price21':u.price[u.goods[i].id]=number21('tag'+i,0,1e6,0,true);break;
 case 'buy21':buy21(p,valOf('product21'),moneyInput('direct21',1,1000));spend(10,0,'Pedido entregado a '+p.name);return true;
 case 'refill21':{
  let id=valOf('product21');check(allowed21(p,id),'Producto incompatible');
  Object.assign(u,{product:id,only:!!valOf('only21'),source:number21('source21',0,2),min:number21('min21',5,1000),max:number21('max21',30,1e6,0,true),reserve:number21('reserve21',20,1e6,0,true),commission:number21('commission21',0,50)});u.issue='';break}
 case 'kit21':{let kit=valOf('kit21');check(kit!==u.kit,'Ya usa ese equipo.');kitChange21(p,{kit,wear:0});cash21(-kits21[kit][2],'Equipo · '+p.name,2);break}
 case 'repair21':{let cost=repair21(u);cash21(-cost,'Mantenimiento · '+p.name,2);metric21(p,{loss:cost});u.wear=0;u.issue='';break}
 case 'reuse21':kitChange21(p,t.gear.splice(i,1)[0]);break;
 case 'car21':check(!p.task,'Vehículo en misión');if(p.assigned){check(load21(p)<=cap21(p)-vehicleSpace[p.assigned],'Retira mercancía primero');g.fleet.push(p.assigned);p.assigned=0}else{check(g.fleet[i],'No disponible');p.assigned=g.fleet.splice(i,1)[0]}break;
 case 'shield21':if(u.shield)t.shields++;else if(t.shields)t.shields--;else pay(35);u.shield=!u.shield;break;
 case 'heal21':pay(10);u.issue='';u.hp=100;if(!u.detained)u.until=0;break;
 case 'bonus21':pay(5);p.cash=amt(p.cash+5);metric21(p,{wage:5});u.morale=clip(u.morale+15);if(e)e.morale=clip(e.morale+15);bond(p,2);break;
 case 'team21':check(u.rank,'Solo supervisores');for(let x of staff21())if(x.unit.lead===p.id)Object.assign(x.unit,{days:u.days,start:u.start,hours:u.hours});break;
 case 'shift21':{
  let days=namesDays.reduce((a,_,j)=>a+($('dia21'+j).checked?1<<j:0),0);
  let lead=valOf('lead21',-1),rank=valOf('rank21');
  check(days&&(!rank||lead===-1),'Elige al menos un día y deja a los supervisores bajo dirección general.');
  Object.assign(u,{ceiling:number21('ceiling21',100,1e6,0,true),start:number21('start21',8,23),hours:number21('hours21',8,12,1),zone:number21('zone21',0,5),days,lead,rank});
  if(p.crew){u.issue='';p.order=number21('command21',0,orders21.length-1);p.auto=!!p.order;u.limit=number21('limit21',12,1000);if(p.order===11){u.rank=1;u.lead=-1}}
  else{let site=valOf('site21',-1);if(site!==e.site){check(!e.owed,'Liquida la deuda salarial antes de cambiar de puesto.');check(site===-1||g.assets[site]?.city===p.city&&g.assets[site].kind&&g.assets[site].floors,'Destino no disponible');check(!u.goods.length,'Recupera las existencias antes de cambiar de puesto.');e.site=site;e.manager=false;p.job=site<0?'Vendedor ambulante':'Dependiente';e.report='Traslado confirmado'}}
  break}
 default:return false
 }
 log('Configuración guardada · '+p.name);return true
}

function assets21(){
 let t=g.plus,team=staff21(),property=g.assets.map((h,i)=>row(h.name+' #'+(i+1),cities[h.city]+' · '+h.floors+' plantas',B('Administrar','tab '+(h.biz?30:6)))).join('');
 return tiles21([['Equipaje',carried()+'/'+capacity()],['Depósito local',stored(g.city)+'/'+depot(g.city)],['Personal',team.reduce((s,p)=>s+load21(p),0)],['Devoluciones',volume21(t.returns)]])+
 note('Volumen ocupado. Para ampliar un depósito compra un galpón o construye una sala de almacén.')+
 row('Transporte',cars[g.car]+' · En reserva '+(g.fleet.map(j=>cars[j]).join(', ')||'ninguno'),B('Ver transporte','tab 23'))+
 team.map(p=>row(p.name,kits21[p.unit.kit][0]+' · '+cars[p.assigned||0]+' · '+(gear[p.weapon]||'Sin arma')+(p.unit.shield?' · Chaleco':''),B('Gestionar','worker21 '+p.id))).join('')+
 property+t.projects.map(x=>row(industries21[x.type],cities[x.city]+' · '+pv(propertyValue21(x)),B('Ver proyecto','tab 37'))).join('')+B('Pertenencias','tab 11')
}
