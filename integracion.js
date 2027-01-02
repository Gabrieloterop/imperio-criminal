'use strict';
function extraTabs(){
 tabNames.push('Mayoristas','Empleo legal','Empresas','Justicia','Metas','Observatorio','Casino');
 sections[1].push(33);sections[2].push(32);sections[3].splice(3,0,28,29,30);sections[3].push(34);sections[4].push(31);
 tabNames.push('Inventarios','Estadísticas','Proyectos','Ficha de personal','Vida y poder');
 sections[3].splice(3,0,35,36,37,38);sections[4].splice(3,0,36);sections[2].push(39);
 tabNames[25]='Avisos';tabNames[27]='Reclutas';tabNames[2]='Empleo';
}
function transferV(p,w,other){
 let old=g.v2;delete g.v2;
 if(other){w.portfolio={savings:old.savings,horses:old.horses,subsidiaries:old.subsidiaries};for(let x of g.people)if(x.employee)delete x.employee}
 delete p.employee;g.world.body={identidad:p.sex||sexOf(p),caracter:p.trait};g.world.birth=0;
 g.auto=true;upgradeLife();let v=g.v2;v.prices=old.prices;v.tax=old.tax;v.inflation=old.inflation;
 if(!other)for(let k of ['subsidiaries','horses','card','savings','repeat','fuel','wear','miles'])v[k]=old[k];
}
function v2Action(k,i,j){
 let v=g.v2;
 if(staffAction21(k,i,j)||balanceAction21(k,i)||projectAction21(k,i,j))return true;
 if(k==='exitPlace'){g.sim.place=-1;spend(3,0,'Sales al barrio.');return true}
 if(k==='findGood'){v.category=lotCategory(products[i]);v.search=norm(products[i][0]);navigate(19);return true}
 if(k==='jobPage3'){jobPage3=Math.max(0,i);return true}
 if(k==='jobFilter'){jobPage3=0;v.jobFilter=i;return true}
 if(planAction(k,i))return true;
 let reason=eligiblePlace(k,i);check(!reason,reason);
 if(k==='go'||k==='trip')driveV(k,i,j);
 if(k==='enter'&&i===36&&ownHouse())g.sim.bed=4;
 if(k==='split')delete g.sim.shared;
 return extraLifeActions(k,i)||enterpriseAction(k,i,j)||socialAction(k,i,j)||lifeAction(k,i)||gameAction(k,i)
}
function propertyV(h,i){
 let custom=h.kind===1&&h.floors?fold('Elegir destino de la obra',selectBox('target'+i,'Tipo de inmueble',types.map((s,k)=>s+' · '+pv(Math.round(prices[k]*.65))),0)+B('Habilitar edificio','convertLand '+i)):'';
 if(h.extra===1)custom+=row('Actividad de tapadera','Requiere una persona de confianza libre en esta ciudad, mercancía ficticia en su inventario y orden manual o venta y el local abierto. La operación afecta al barrio.',B(h.channel?'Suspender ventas':'Habilitar venta diaria','frontShop '+i));
 return custom
}
function contactMethods(){
 const w=g.world,v=g.v2;
 let cost=year()>=2000?.1:.2;
 return fold('Comunicaciones · '+tech(),note('Los contactos atienden de 06 a 23 h. Llamar desde una cabina cuesta '+pv(cost)+'. En casa el teléfono permite llamar sin cargo.')+
 (g.people.filter(p=>!p.departed&&age(p)>=18&&(p.met||p.bond)).map(p=>row(p.name,cities[p.city]+' · '+(p.kin||p.job),B('Conversar','talk '+p.id,false,!!p.task),B(year()>=2000?'Correo electrónico':'Carta · 0,5 PV','letterV '+p.id,false,p.sent===day()),B('Acordar reunión','appointmentV '+p.id,false,p.bond<15||p.appointment||p.city!==g.city))).join('')||note('Conoce a alguien para agregarlo a tu libreta.')))
}
function mailAndLabor(d,notes){
 const v=g.v2;
 for(let p of g.people){
  if(p.departed)continue;
  if(p.delivery===d){
   let msg=pick(['Recibí tu carta. Me hizo bien saber de ti. ¿Cómo va el trabajo?','Me acordé de lo que hablamos sobre '+p.like+'. ¿Cuándo nos vemos?','Me alegra que me escribieras. Tengo novedades sobre mi plan de '+p.goal+'.']);
   message(p,msg);remember(p,msg);bond(p,2,{amistad:2});delete p.delivery
  }
  if(p.employee&&p.employee.days===10&&!p.anniversary){
   p.anniversary=true;remember(p,'Cumplí diez jornadas contigo.');message(p,'Llevo diez turnos. Ya puedo enseñarle el oficio a otra persona si hace falta.')
  }
 }
 if(g.job>=0&&g.worked===d-1&&rnd()<.03){
  let option=pick(['accidente','compañero','bono']);
  if(option==='accidente'){g.sim.injury=d+2;g.health=clip(g.health-5);noticeV('Accidente de trabajo. Te indican dos días de reposo deportivo.',1,16,0)}
  if(option==='compañero'){let p=g.people.find(p=>p.city===g.city&&!p.kin&&!p.crew&&!p.departed&&!p.employee&&!p.candidate&&age(p)>=18);if(p){p.met=true;bond(p,2);message(p,'Nos vimos a la salida del turno. ¿Te pasas por el club mañana?','club')}}
  if(option==='bono'){add(7);noticeV('Prima laboral de 7 PV.',4,2)}
 }
 if(d%7===0){
  for(let p of crew())if(!p.task&&p.auto&&p.training<15){p.training++;bond(p,1,{lealtad:1})}
  let vacant=g.world.rivals.find(x=>x.members&&x.conflict&&x.loyal<30);
  if(vacant)notes.push(vacant.name+' discute la continuidad de '+vacant.leader+'.');
 }
}
function extraLifeActions(k,i){
 let v=g.v2,h=g.assets[i],p=g.people[i];
 switch(k){
 case 'frontShop':check(h.extra===1,'Falta la actividad complementaria.');h.channel=!h.channel;log('Administración de tapadera actualizada.');break;
 case 'convertLand':{
 let target=valOf('target'+i),site=venues.findIndex(x=>x[0]===types[target]);check(h.kind===1&&h.floors&&target!==1&&!h.finish&&year()>=siteYear(site),'Selecciona un destino disponible y termina las obras.');
 check(target||!workers(i).length,'Finaliza los contratos comerciales primero.');
 pay(Math.round(prices[target]*.65));h.kind=target;h.name=types[target];if(site>=0)h.site=site;
 gain(25,5);spend(120,5,'Se habilitó '+h.name);break}
 case 'letterV':check(!p.departed&&p.sent!==day(),'Ya escribiste hoy.');p.sent=day();p.delivery=day()+(year()>=2000?1:3);if(year()<2000)pay(.5);spend(20,0,'Mensaje enviado a '+p.name);break;
 case 'appointmentV':check(!p.departed&&p.bond>=15&&p.city===g.city&&!p.appointment,'No está disponible.');p.appointment=day()+1;remember(p,'Acordamos vernos mañana en el club.');spend(10,1,'Reunión mañana a las 17 h en el club.');break;
 default:return false
 }
 return true
}
