'use strict';
// Nombre, zona, apertura, cierre, servicio, precio del negocio (0 = servicio público).
const venues=[
 ['Plaza Las Flores',0,0,24,17,0],['Gimnasio El Titán',0,6,22,17,960],['Biblioteca',0,8,19,18,0],['Comedor popular',0,6,22,16,0],['Quiosco',0,6,19,8,300],['Cancha municipal',0,6,21,17,0],['Parada de autobús',0,5,23,1,0],
 ['Feria mayorista',1,5,18,19,1300],['Panadería',1,5,20,16,760],['Tienda de ropa',1,8,21,11,820],['Compra y venta',1,8,20,23,650],['Tienda de discos',1,10,20,11,720],['Pescadería',1,5,16,19,840],['Supermercado',1,7,22,19,1800],
 ['Banco',2,9,16,12,7500],['Oficina de empleo',2,7,18,2,0],['Escuela de oficios',2,8,21,18,1900],['Municipalidad',2,8,16,14,0],['Clínica',2,0,24,16,3200],['Inmobiliaria',2,8,18,6,1500],['Estudio jurídico',2,9,18,14,1200],['Redacción del Heraldo',2,8,20,8,3000],
 ['Galpón de carga',3,5,22,7,1550],['Taller',3,6,20,23,1200],['Concesionario',3,8,19,5,2850],['Terminal terrestre',3,0,24,1,0],['Depósito portuario',3,6,23,19,2600],['Cooperativa de taxis',3,0,24,23,1600],['Fábrica textil',3,6,20,2,2400],
 ['Casino',4,15,24,5,4800],['Hipódromo',4,13,21,5,6500],['Cine',4,14,23,14,1700],['Bar',4,16,24,3,800],['Salón de baile',4,17,24,14,1400],['Club de boxeo',4,6,22,17,970],['Restaurante',4,10,23,16,1450],
 ['Pensión La Palma',5,0,24,16,920],['Albergue',5,0,24,16,0],['Hotel',5,0,24,16,2900],['Veterinaria',5,8,18,14,870],['Lavandería',5,7,20,16,610],['Café',5,6,21,16,800]];
function catalog(){
 for(let [name,,,,,cost] of venues)if(cost&&!types.includes(name)){types.push(name);prices.push(cost);rents.push(Math.round(cost*.017))}
 tabNames.push('Bienestar','Entrenar','Habilidades','Reventa','Lugares','Rutinas','Trayectoria','Servicios','Buscar','Recados','Diario','Personal')
}
const isOpen=(i,m=clock())=>m>=venues[i][2]*60&&m<venues[i][3]*60,
 atVenue=()=>venues[g.sim.place]?.[1]===g.z&&isOpen(g.sim.place)?venues[g.sim.place]:null,
 hours=v=>v[2]===0&&v[3]===24?'24 horas':v[2]+':00 – '+v[3]+':00',
 filters=['Todo','Abierto','Trabajo','Comercio','Ocio','Servicios','Salud'];
function venueList(z=-1,query=''){
 let a=g.sim;return venues.map((v,i)=>{
 let [name,area,,,service,cost]=v;
 if(year()<siteYear(i))return '';
 if(z>=0&&area!==z||!norm(name).includes(norm(query)))return '';
 let f=a.filter||0;
 if(!query&&((f===1&&!isOpen(i))||(f>1&&![[2,18],[19,5,11],[3,14,17],[1,6,7,8,12,23],[16,17]][f-2].includes(service))))return '';
 return row(name,districts[area]+' · '+hours(v)+' · '+(isOpen(i)?'Abierto':'Cerrado'),B('Visitar · '+(area===g.z?5:25)+' min','enter '+i,false,!isOpen(i,(clock()+(area===g.z?5:25))%DAY)),!isOpen(i)?B('Esperar apertura','opening '+i):'',cost?B('Comprar · '+pv(cost),'venueBuy '+i,false,g.assets.some(h=>h.site===i&&h.city===g.city)):'')
 }).join('')||note('No hay lugares con este filtro.')
}
function directory(){
 return heading('Guía de '+cities[g.city],venues.length+' lugares · Los horarios son locales. Puedes recorrer otro barrio a pie.')+group(...filters.map((s,i)=>B(s,'filter '+i,(g.sim.filter||0)===i?2:0)))+
 districts.map((z,i)=>fold(z,venueList(i),i===g.z)).join('')
}
function enterPlace(i){
 let [s,z,,,t]=venues[i],m=z===g.z?5:25;
 check(year()>=siteYear(i)&&isOpen(i,(clock()+m)%DAY),'El local estará cerrado a tu llegada.');g.energy=clip(g.energy-1);startRoute3(z,i,m,s,'pie',g.city,null,true);tab=0;
 if(!locked()&&[1,3,18,37,42,43,65,66].includes(i))tab=t;else if(!locked()&&[29,30].includes(i))tab=34
}
function peopleStatus(p){
 npcLife(p);let n=p.vitals;
 return n[0]<25?'con hambre':n[1]<35?'con sueño':n[3]<38?'bajo presión':p.mood
}
function wornBonus(p){
 let clothing=norm(g.world.body.ropa||'');
 return clothing.includes('chaqueta')?(p.like==='motores'?5:2):0
}
function interact(p,kind,c,first){
 let a=g.sim,sk=kind==='afecto'?3:kind==='ayuda'?2:kind==='cita'?1:0,condition=peopleStatus(p),
 adjust=p.bond*.20-p.rel.rencor*.6+({'de buen humor':10,'con hambre':-10,'con sueño':-12,'con prisa':-13,'bajo presión':-8}[condition]||0)+(p.trait==='sociable'?6:p.trait==='reservado'?-5:0)+(!c.call&&a.needs[2]<28?-14:0)+(p.habit===2&&kind==='deporte'?10:0);
 if(!c.call){adjust+=a.needs[4]<20?-4:0;adjust+=wornBonus(p)-(g.plus.clean<25?7:0)-(g.plus.style<20?4:0)-Math.floor(g.plus.distrust/15)}
 let o=odds(sk,72,adjust);a.ledger.talk++;a.needs[6]=clip(a.needs[6]+8);p.vitals[3]=clip(p.vitals[3]+3);
 if(!first||p.progressDay===day()&&p.progress>=10)return 2;
 let grade=attempt(o);if(grade===4)reputation(0);return grade
}
function staffPage(){
 let a=g.sim;
 return group(B('Empleo legal','tab 29'),B('Órdenes','tab 7'))+heading('Personal','Organización de nivel '+level(a.teamXP)+' · Nómina de '+pv(crew().reduce((s,p)=>s+p.pay+(p.housed?2:0),0))+' por día.')+
 group(B('Reclutar','tab 3'),B('Misiones','tab 7'))+
 crew().map(p=>{let i=p.id;return row(p.name,roles[p.role]+' · '+roleBonus[p.role]+' · Experiencia '+p.training+' · '+pv(p.pay)+' diarios · '+(p.housed?'Con alojamiento':'Sin alojamiento')+' · '+(cars[p.assigned]||'Sin vehículo'))+
 (p.task?note('Trabajando'):link21(p)+fold('Administrar a '+who(p),selectBox('role'+i,'Cargo',roles,p.role)+group(B('Asignar cargo','staffing '+i+' 0'),B('Entrenar · 6 PV','staffing '+i+' 1'),B('Aumentar sueldo +1','staffing '+i+' 2'),B('Alojamiento +2/día','staffing '+i+' 3',false,p.housed),B(p.assigned?'Devolver vehículo':'Ceder vehículo de reserva','staffing '+i+' 4'))))}).join('')
}
function services(){
 let a=g.sim,w=g.world,s=day()%goods.length,auction=2+day()%7;
 if(s>14)s=3;
 return heading('Servicios','Vehículo activo · '+cars[g.car]+' · '+(a.license?'Licencia vigente':'Sin licencia'))+
 row('Automotores',a.lease?'Alquiler hasta '+fmtDate(a.lease):'Licencia para trabajar como conductor y alquilar. Seguro hasta '+(a.insured>day()?fmtDate(a.insured):'contratar')+'.',
 B('Licencia · 15 PV','autoSvc 0',false,a.license),B('Alquilar sedán · 7 días · 35 PV','autoSvc 1',false,!!g.car),B('Seguro · 30 días · 10 PV','autoSvc 2',false,!g.car),B('Portaequipaje +15 · 25 PV','autoSvc 3',false,!g.car||a.rack),B('Motor mejorado · 45 PV','autoSvc 4',false,!g.car||a.vehicleMods),B('Comprar vehículo','tab 5'))+
 row('Clasificados',goods[s][0]+' de segunda mano.',B('Comprar · '+pv(goods[s][1]*.65),'used '+s,false,a.used===day()))+
 row('Subasta · '+types[auction],'Oferta del día. Si pierdes conservas tu dinero.',B('Pujar · '+pv(prices[auction]*.72),'auction '+auction,false,a.bid===day()))+
 row('Lotería de Vesper','Sorteo del día · 1 entre 20 · Premio de 15 PV ficticios.',B('Participar · 1 PV','lottery',false,a.ticket===day()))+
 fold('Casa de empeño',note('Anticipo del 40 %. Recupera tus objetos en siete días por el 50 %.')+group(...w.bag.map((x,i)=>x.where===-1?B(goods[x.type][0]+' · '+pv(goods[x.type][1]*.4),'pawn '+i):''))+a.pawns.map((x,i)=>row(goods[x.type][0],fmtDate(x.end),B('Recuperar · '+pv(goods[x.type][1]/2),'recover '+i))).join(''))
}
function cityAction(k,i,j){
 let a=g.sim,x=g.people[i],w=g.world,d=day();
 switch(k){
 case 'staffing':{
  check(x.crew&&!x.task,'Está de misión.');
  if(!j)x.role=valOf('role'+i);
  if(j===1){pay(6);x.training=Math.min(20,x.training+2)}
  if(j===2){x.pay++;bond(x,5,{lealtad:5})}
  if(j===3){x.housed=true;bond(x,5,{lealtad:6})}
  if(j===4){if(x.assigned){check(load21(x)<=cap21(x)-vehicleSpace[x.assigned],"Retira carga primero");g.fleet.push(x.assigned);x.assigned=0}else{check(g.fleet.length,'Necesitas un vehículo de reserva.');x.assigned=g.fleet.pop()}}
  gain(20);spend(j===1?60:10,1,'Personal actualizado · '+x.name);break}
 case 'filter':a.filter=i;break;
 case 'enter':enterPlace(i);break;
 case 'opening':tick((venues[i][2]*60-clock()+DAY)%DAY);break;
 case 'venueBuy':{let v=venues[i];check(v[5]&&!g.assets.some(h=>h.site===i&&h.city===g.city),'Local no disponible.');let n=g.assets.length;act('asset '+types.indexOf(v[0]));g.assets[n].site=i;break}
 case 'used':check(a.used!==d,'Agotado.');pay(amt(goods[i][1]*.65));w.bag.push({type:i,where:-1});a.used=d;spend(10,0,'Compras un artículo usado.');break;
 case 'auction':{
  check(a.bid!==d&&g.cash>=prices[i]*.72,'Oferta no disponible o saldo insuficiente.');a.bid=d;
  if(attempt(odds(13,50))>=3){pay(amt(prices[i]*.72));g.assets.push({kind:i,city:g.city,floors:1,name:types[i],extra:0,open:true,last:0});spend(60,1,'Ganas la subasta.')}else spend(60,1,'Otra persona supera tu oferta.');break}
 case 'lottery':check(a.ticket!==d,'Ya participaste.');gambling();pay(1);a.ticket=d;let win=rnd()<.05;if(win)add(15);spend(5,0,win?'Premio de 15 PV.':'Sin premio.');break;
 case 'pawn':{let o=w.bag.splice(i,1)[0];a.pawns.push({...o,end:d+7});add(goods[o.type][1]*.4);spend(10,0,'Empeño registrado.');break}
 case 'recover':{let o=a.pawns.splice(i,1)[0];pay(goods[o.type][1]/2);w.bag.push({type:o.type,where:-1});spend(10,0,'Objeto recuperado.');break}
 case 'autoSvc':{
  if(i===1)check(a.license,'Primero tramita la licencia.');pay([15,35,10,25,45][i]);if(!i){a.license=true;gain(9,5)}if(i===1){g.car=2;a.lease=d+7}if(i===2)a.insured=d+30;if(i===3)a.rack=true;if(i===4)a.vehicleMods=true;spend(60,1,'Servicio de transporte completado.');break}
 default:return false
 }
 return true
}
