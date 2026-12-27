'use strict';
const goalsV=['Conseguir empleo','Tener vivienda propia','Ahorrar 1.000 PV','Formar una familia','Dirigir diez locales','Crear una sucursal internacional','Cinco generaciones','Un millón de PV','Dominar una habilidad'];
function goalProgress(){
 return [[+(g.job>=0),1],[+!!ownHouse(),1],[g.cash+g.world.vault,1000],[family().length,1],[g.assets.filter(h=>h.kind>0&&h.open).length,10],[g.v2.subsidiaries.length,1],[g.gen,5],[g.cash+g.world.vault,1e6],[Math.floor(Math.max(...g.sim.sk)),100]]
}
function ambitions(){
 let v=g.v2,data=goalProgress(),w=g.world;
 let standing=[g.rep+w.fame+20,g.sim.rep[3]+10,...[g.people.filter(p=>p.employee),family()].map(a=>a.length?a.reduce((n,p)=>n+p.bond,0)/a.length:0),w.party*8+10,100-g.wanted-v.record*6,g.sim.rep[4]+w.influence,w.fame+v.press];
 return fold('Proyecto de vida · '+goalsV[v.goal],goalsV.map((s,i)=>row(s,amt(data[i][0])+' / '+data[i][1],B(v.goal===i?'Objetivo activo':'Elegir','chooseGoal '+i,false,i===v.goal))).join(''))+
 fold('Reputación social',['Vecindario','Empresas','Empleados','Familia','Gobierno','Policía','Organizaciones','Prensa'].map((s,i)=>row(s,Math.round(clip(standing[i]))+' / 100')).join(''))
}
function lifeDay(d,notes,jailed){
 let v=g.v2,a=g.sim,n=a.needs,w=g.world;
 if(jailed)n[7]=95;
 n[8]=clip(n[8]+(n[4]>40?2:-3)-g.wanted*.05);
 if(n[7]<12)g.health-=6;
 if(n[8]<15)g.stress=clip(g.stress+4);
 if(g.stress>75||Math.min(n[2],n[4])<10){if(rnd()<.07){g.sick=d+3;v.ill=g.stress>75?'Ansiedad':'Infección';noticeV('Consulta por '+v.ill,2,16)}}
 if(age()>=55&&rnd()<.001)v.chronic=true;
 if(v.chronic&&d%7===0&&!(v.treatment>d))g.health-=5;
 if(v.subs.some(x=>x>45)){g.health-=2;g.stress=clip(g.stress+3)}
 v.subs=v.subs.map(x=>clip(x-1));
 if(g.health<=15&&g.auto&&!jailed&&g.health>0&&v.hospital<=d){v.hospital=d+4;let cost=v.insurance>d?0:25,paid=Math.min(cost,g.cash);pay(paid);g.debt=amt(g.debt+cost-paid);g.health=40;g.sick=d+3;v.ill='Recuperación hospitalaria';g.z=2;a.place=18;v.running=null;noticeV('Ingreso de urgencia en la clínica. Cuidados por tres días.',0,16,0)}
 if(g.health<30&&!(v.medDay>d-4)){noticeV('Tu salud requiere atención.',1,16,0);v.medDay=d}
 if(v.conditional>d&&g.wanted>=25)g.wanted=60;
 if(v.savings?.due<=d){add(v.savings.amount*1.04);noticeV('Venció tu plazo fijo.',4,12);delete v.savings}
 if(d%30===0){
 let kids=family().filter(p=>age(p)<18);
 let fees=kids.length*4+g.assets.filter(h=>!h.kind).length*3;
 if(fees){let due=Math.min(g.cash,fees);pay(due);g.debt=amt(g.debt+fees-due)}
 if(v.card)v.card=amt(v.card*1.03);
 v.credit=clip(v.credit+(g.debt||v.card>100?-5:1));
 if(g.debt>100&&w.vault>0){let sub=Math.min(w.vault,g.debt);w.vault=amt(w.vault-sub);g.debt=amt(g.debt-sub);noticeV('Embargo bancario de '+pv(sub),1,12,1)}
 for(let h of v.subsidiaries){let revenue=amt((rnd()-.18)*260);h.last=revenue;add(Math.max(-g.cash,revenue));noticeV('Filial de '+h.name+' · '+pv(revenue),3,12)}
 if(v.horses.length){let total=5*v.horses.length;if(g.cash>=total)pay(total);else v.horses.forEach(h=>h.form=clip(h.form-10))}
 }
 if(g.debt>0&&!v.debtAlert){noticeV('Tienes pagos pendientes por '+pv(g.debt),1,12,1);v.debtAlert=true}
 if(!g.debt)v.debtAlert=false;
 if(g.job>=0&&!jailed&&d%7===0){
 if(g.worked<d-6&&!(v.vacation>=d)&&v.template!==10)v.absent=(v.absent||0)+1;else v.absent=0;
 if(v.absent>=3){g.job=-1;v.absent=0;noticeV('Perdiste tu empleo por ausencias.',1,2,1)}
 }
 if(w.birth===d)noticeV('Nace un integrante de la familia.',1,4,2);
 for(let p of g.people){
 if(p.departed)continue;
 if(p.vStory?.due===d)message(p,'Ya sé cómo terminó lo que te conté. ¿Hablamos?');
 if(p.kin&&age(p)>=21&&age(p)<42&&d%365===0&&!p.childOf&&!p.hasHeir&&rnd()<.15){
  let child=person({...backgroundApplicant(g.people.length,p.city),born:d,kin:'Nieto/a',childOf:p.id,job:'Estudiante',home:'Hogar',bond:45});
  p.hasHeir=true;g.people.push(child);w.tree.push(p.name+' · Nace '+child.name);noticeV('La familia crece. '+p.name+' tiene un bebé.',1,4,2)
 }
 }
 let [value,goal]=goalProgress()[v.goal];
 if(value>=goal&&!a.award.includes(goalsV[v.goal])){a.award.push(goalsV[v.goal]);milestone(goalsV[v.goal]);noticeV('Meta cumplida · '+goalsV[v.goal],4,22)}
}
function financeV(){
 let v=g.v2;
 return fold('Crédito y ahorro · Índice '+v.credit,note('Deuda de tarjeta '+pv(v.card||0)+' · Interés 3 % cada 30 días. Un plazo fijo rinde 4 % en 90 días.')+
 group(B('Anticipo 50 PV','moneyV 0',false,(v.card||0)+50>v.credit*3),B('Pagar tarjeta','moneyV 1',false,!v.card),B('Plazo fijo 100 PV','moneyV 2',false,!!v.savings),B('Seguro de salud 30 días · 12 PV','moneyV 3'),B('Concurso de acreedores','moneyV 4',false,g.debt<100)))+
 fold('Filiales internacionales',note('Viaja con pasaporte para desbloquear destinos. Las filiales liquidan resultados cada treinta días.')+g.world.travel.map((name,i)=>row(name,'Inversión inicial de 1.500 PV',B('Abrir filial','branch '+i,false,v.subsidiaries.some(x=>x.name===name)))).join(''))
}
function vehiclePanel(){
 let v=g.v2;
 return row(cars[g.car],v.miles+' km · Combustible '+v.fuel+' % · Desgaste '+v.wear+' % · Volumen '+cargoSpace(),B('Repostar · 5 PV','fuel 0',false,!g.car||g.car===4),B('Servicio · 15 PV','fuel 1',false,!g.car))
}
function driveV(k,i,j){
 let v=g.v2;
 if(!g.car||k==='go'&&j===1)return;
 let miles=k==='trip'?distance(i)*40:6;
 let cost=g.car===4?0:Math.ceil(miles/8);
 check(v.fuel>=cost&&v.wear<100,'Revisa combustible y mantenimiento en Servicios.');
 v.fuel-=cost;v.miles+=miles;v.wear=clip(v.wear+Math.ceil(miles/60));gain(9,.3)
}
function housingPanel(){
 let h=ownHouse();
 return fold('Vivienda y mobiliario',h?row(h.name,'Tu vivienda está en El Mirador. Añade habitaciones y equípalas desde Interiores.',B('Entrar','enter 36'),...['Sofá','Televisor','Teléfono','Estantería','Equipo deportivo','Caja fuerte','Lavadora'].map((s,i)=>B(s+' · 30 PV','furniture '+i,false,h.items?.includes(i))))+group(...(h.items||[]).map(i=>B(['Relajarse','Ver televisión','Llamar','Leer','Entrenar','Guardar 20 PV','Lavar ropa'][i],'useFurniture '+i))):homeTypes.slice(5).map((name,j)=>row(name,pv(housingPrice[j+5])+' · '+(j+1)+' plantas',B('Comprar','houseBuy '+(j+5)))).join(''))
}
function familyV(){
 return fold('Crianza y convivencia',note('Cada 30 días se cobran 4 PV por menor y 3 PV por vivienda. Las visitas refuerzan los vínculos.')+family().filter(p=>age(p)<18).map(p=>row(p.name,'Educación '+(p.education||0)+' · '+(p.custody?'Custodia compartida':'Hogar familiar'),B('Clases · 5 PV','educate '+p.id),B('Acordar custodia','custody '+p.id))).join('')+B('Vacaciones · 30 PV','vacation'))
}
function medicalV(){
 let v=g.v2;
 return row('Salud y hábitos', (v.chronic?'Enfermedad crónica · ':'')+(g.sick>day()?v.ill||'Malestar':'Estable')+' · Alcohol '+v.subs[0]+' · Tabaco '+v.subs[1]+' · Sustancias ficticias '+v.subs[2]+' · Seguro '+(v.insurance>day()?'activo':'inactivo'),
 B('Visitar clínica','enter 18'),B('Tratamiento · 12 PV','therapy'),...['Alcohol','Tabaco','Sustancia ficticia'].map((s,i)=>B(s+' · Riesgo de dependencia','habit '+i,false,placeNow()!==32)))
}
function lifeAction(k,i){
 let v=g.v2,h=ownHouse(),p=g.people[i];
 switch(k){
 case 'chooseGoal':v.goal=i;log('Objetivo · '+goalsV[i]);break;
 case 'fuel':pay(i?15:5);if(i)v.wear=0;else v.fuel=100;spend(20,0,'Vehículo preparado.');break;
 case 'moneyV':{
 if(!i){check((v.card||0)+50<=v.credit*3,'Sin crédito.');v.card=(v.card||0)+50;add(50)}
 if(i===1){let m=Math.min(v.card,g.cash);pay(m);v.card=amt(v.card-m);if(m>0)v.credit=clip(v.credit+1)}
 if(i===2){check(!v.savings,'Ya tienes un plazo fijo.');pay(100);v.savings={amount:100,due:day()+90}}
 if(i===3){pay(12);v.insurance=day()+30}
 if(i===4){check(g.debt>=100,'Sin deuda concursal.');if(!confirm('¿Reestructurar la mitad de la deuda y perder el crédito?'))break;v.credit=0;g.debt=amt(g.debt/2)}
 spend(20,0,'Operación financiera registrada.');break}
 case 'branch':{let name=g.world.travel[i];check(name&&!v.subsidiaries.some(x=>x.name===name),'Destino no válido.');pay(1500);v.subsidiaries.push({name,last:0});spend(180,4,'Nueva filial en '+name);break}
 case 'houseBuy':check(!h&&i>=5,'Ya tienes una vivienda local.');pay(housingPrice[i]);g.assets.push({name:homeTypes[i],kind:0,city:g.city,floors:i-4,open:true,extra:0,last:0,bed:i>5,rooms:[]});spend(60,1,'Adquieres '+homeTypes[i]);break;
 case 'furniture':check(!h.items?.includes(i),'Ya lo compraste.');pay(30);(h.items??=[]).push(i);spend(25,0,'Mueble instalado.');break;
 case 'useFurniture':check(insideHome()&&h.items.includes(i),'Entra primero a tu vivienda.');
 if(i===0)g.sim.needs[4]=100;if(i===1)g.sim.needs[5]=100;if(i===2){navigate(3);break}if(i===3)gain(11,3);if(i===4)gain(4,3);if(i===5){pay(20);g.world.vault+=20}if(i===6)g.sim.needs[2]=100;spend(35,1,'Actividad en casa.');break;
 case 'educate':pay(5);p.education=clip((p.education||0)+10);bond(p,3);spend(60,1,'Clases particulares.');break;
 case 'custody':p.custody=!p.custody;spend(45,0,'Acuerdo de custodia actualizado.');break;
 case 'vacation':pay(30);v.vacation=day()+7;family().forEach(x=>bond(x,4));g.stress=clip(g.stress-25);spend(180,1,'Una semana de permiso laboral.');break;
 case 'therapy':pay(12);v.treatment=day()+30;v.subs=v.subs.map(x=>clip(x-30));g.stress=clip(g.stress-16);spend(90,1,'Seguimiento clínico por treinta días.');break;
 case 'habit':check(placeNow()===32,'Visita el bar.');pay(3);v.subs[i]=clip(v.subs[i]+10);g.health=clip(g.health-2);spend(30,2,'El hábito afecta tu salud.');break;
 default:return false
 }
 return true
}
