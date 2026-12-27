'use strict';
const origins21=['Desde la calle · 0 PV','Familia trabajadora · 25 PV','Recién llegado · 10 PV','Familia adinerada · 500 PV','Exrecluso · 15 PV','Emprendedor · 75 PV'];
const industries21=['Cultivo de algodón','Hilandería','Confección','Distribuidora','Ganadería','Pesca','Forestal','Invernadero','Transporte con chofer','Edificio de alquiler'];
const costs21=[180,285,390,460,480,220,340,280,100,720];
const stages21=['Vendedor','Red de ventas','Local','Cadena','Distribuidora','Industria','Corporación','Multinacional'];
const public21=['Vecino','Representante vecinal','Concejal','Alcalde','Gobernador','Presidente'];
const policy21=['Educación','Vivienda','Salud','Transporte'];
const namesCases21=['Laboral','Incumplimiento comercial','Alquiler impago','Familia','Herencia'];
const seasons21=['Verano','Otoño','Invierno','Primavera'];
const season21=()=>Math.floor(((new Date(Date.UTC(1990,0,1+day())).getUTCMonth()+1)%12)/3);
function origin21(){
 let t=g.plus,i=valOf('origin21'),a=g.sim;t.orig=i;if(i)g.cash=[0,25,10,500,15,75][i];
 a.difficulty.fill(valOf('level21',1));
 if(i===1){a.sk[8]+=6;g.people[0].kin='Familiar';g.people[0].bond=65}
 if(i===2){a.sk[29]+=8;g.city=1;g.v2.jobCity=1}
 if(i===3)g.world.fame=10;
 if(i===4){g.v2.record=1;t.resilience=20}
 if(i===5){a.sk[12]+=8;a.bundle=4}
 if(i)log('Origen · '+origins21[i])
}
function guide21(){
 return fold('Guía rápida del vendedor',note('1. Contrata en Empleo legal. Un vendedor de plaza empieza con 8 espacios. Un dependiente trabaja con los insumos del local.')+note('2. Abre su ficha y pulsa Entregar lote o Comprar para el vendedor. El producto debe estar en la misma ciudad. Para recibir pedidos del depósito necesitas un galpón o almacén.')+note('3. La reposición es opcional. Configura producto, límite diario y reserva. El precio 0 sigue al mercado. Los ingresos y salarios se liquidan a medianoche.')+note('4. Si cambia de cargo, revisa Devoluciones y Equipo recuperado. Las mercancías ficticias solo se asignan a la organización.'))
}
function actionText21(cmd){
 let s=document.querySelector?.('[data-act="'+cmd.replace(/[^a-zA-Z0-9 -]/g,'')+'"]')?.textContent;
 return /^(wait|follow|nextEvent|untilNext)/.test(cmd)?'Rutina y cierre':s?.trim().slice(0,70)||'Actividad personal'
}
function stage21(){
 let t=g.plus,n=g.assets.filter(h=>h.kind>=2).length;
 return g.v2.subsidiaries.length?7:t.ipo?6:t.projects.some(x=>x.type===2)?5:t.projects.some(x=>x.type===3)?4:n>1?3:n?2:workers(-1).length?1:0
}
function succession21(other,w){
 let t=g.plus;
 for(let p of staff21())if(other||p.crew||p.id===w.id)giveBack21(p);
 if(other){
  w.estate21={};for(let key of ['accounts','returns','gear','projects','shields','ipo','foreign'])w.estate21[key]=t[key];
  t.accounts=buckets21.map(()=>0);t.returns=[];t.gear=[];t.shields=0;t.projects=[];t.foreign=[];delete t.ipo;
  case21(4,35)
 }
 t.orig=0;t.career=0;t.resilience=0;t.distrust=0;t.cellmate=0;t.budget=0;t.support=15;t.style=t.clean=100;t.election=null;t.promise=null;t.residence=null;t.goal=0;t.worker=-1;t.focus=-1
}
function case21(type,amount){
 let t=g.plus;if(t.cases.some(x=>x.type===type))return;
 t.cases.push({type,amount:amt(amount),due:day()+7});noticeV('Causa civil · '+namesCases21[type]+' · 7 días para responder.',1,39,1)
}
function bill21(n,label){let value=Math.min(g.cash,n);cash21(-value,label,6);g.debt=amt(g.debt+n-value)}
function propertyValue21(x){return amt(x.value*(.58+x.service/500+g.local[x.city].demand/500))}
function makeProject21(type){
 let t=g.plus;check(industries21[type],'Proyecto desconocido');
 let vehicle=type===8?g.fleet.at(-1):0;
 if(type===8)check(vehicle,'Compra un vehículo de reserva primero.');
 let x={type,city:g.city,value:costs21[type],service:100,machine:0,workers:1,last:0,stock:0,cost:0,report:'Sin actividad',active:true,vehicle,age:0,auto:false,tenant:null,rent:12,floors:1,owed:0,net:0};
 cash21(-x.value,'Apertura · '+industries21[type],3);
 if(vehicle)g.fleet.pop();
 t.projects.push(x);spend(90,3,'Inauguración · '+industries21[type])
}
function projectDay21(x,d){
 let t=g.plus,r=g.local[x.city],k=x.type,need=x.workers*2+(x.machine?1:0),income=0,n=x.workers*(x.machine+1);
 x.last=0;
 if(!x.active){x.report='En pausa';return}
 if(x.auto&&x.service<20&&g.cash>=30+g.v2.reserve){cash21(-30,'Mantenimiento de proyecto',3);x.net=amt(x.net-30);x.service=100}
 if(!x.service||x.age>=500&&k===8){x.report='Necesita mantenimiento';return}
 let prev=t.projects.find(a=>a.city===x.city&&a.type===k-1&&a.stock>=n);
 if(k===9){
  if(!x.tenant){x.report='Busca un inquilino';return}
  need=2*x.floors;if(g.cash<need+g.v2.reserve){x.report='Sin fondos sobre la reserva';return}
  if(rnd()<Math.min(.7,.06+Math.max(0,x.rent-14)/40)){x.owed+=x.rent*x.floors;x.report='Mora · '+pv(x.owed);if(x.owed>=x.rent*3)case21(2,x.owed)}
  else{income=x.rent*x.floors;x.report='Alquiler de '+x.tenant}
 }else if(k===8){
  let fuel=amt(2+x.vehicle*.7);need=amt(fuel+6);income=amt((11+x.vehicle*3)*r.demand/100*(.8+rnd()*.4)*(1-x.age/1300));x.report='Chofer · '+cars[x.vehicle]+' · combustible '+pv(fuel);x.age++
 }else{
  if(k>=1&&k<=3&&!prev){x.report='Falta producción de '+industries21[k-1]+' en esta ciudad';return}
  if(k!==3&&x.stock>=150){x.report='Almacén completo';return}
  if(k===0)n*=season21()===2?1:3;
  if(k>=4)n*=k===7?6:4;
  if(k!==3)n=Math.min(n,150-x.stock);if(k===3)income=amt(16*n*r.demand/100);
  x.report=k===3?'Entrega a tiendas · '+n:'Producción · '+n
 }
 if(g.cash<need+g.v2.reserve){if(k===8)x.age--;x.report='Sin fondos sobre la reserva';return}
 if(k>=1&&k<=3)prev.stock-=n;
 if(k!==3&&k<8){x.stock+=n;x.cost=amt((x.cost*(x.stock-n)+need+(prev&&k<=2?prev.cost*n:0))/x.stock)}
 cash21(-need,'Gastos · '+industries21[k],3);if(income)cash21(income,industries21[k],3);
 x.last=amt(income-need);x.net=amt(x.net+x.last);x.service=clip(x.service-(k===8?1.2:.45));if(!x.service)noticeV('Mantenimiento pendiente · '+industries21[k],2,37,1)
}
function projects21(){
 let t=g.plus;
 return heading(stages21[stage21()]+' · '+seasons21[season21()],cities[g.city]+' · Proyectos con personal contratado por jornada. Los costos y cobros pasan por tu efectivo.')+
 group(B('Empresas','tab 30'),B('Inventarios','tab 35'),B('Bolsa','tab 12'),B('Política y vida','tab 39'))+
 fold('Iniciar un proyecto',note('Cadena textil local · algodón → hilandería → confección → distribuidora. Cada etapa consume la producción anterior. El transporte usa el último vehículo de reserva.')+
 selectBox('project21','Inversión',industries21.map((s,i)=>s+' · '+pv(costs21[i])),0)+B('Invertir · 90 min','create21',true),!t.projects.length)+
 t.projects.map((x,i)=>fold(industries21[x.type]+' · '+cities[x.city]+' · '+pv(x.last),row(x.report,'Estado '+Math.round(x.service)+' % · Acumulado '+pv(x.net)+' · '+(x.type===9?x.floors+' plantas':x.type===8?'Antigüedad '+x.age+' jornadas':x.stock+' unidades · '+x.workers+' trabajadores · maquinaria '+x.machine),
 B(x.active?'Pausar':'Operar','project21 '+i+' 0'),B('Reparar · 30 PV','project21 '+i+' 1'),B(x.auto?'Quitar mantenimiento automático':'Automatizar mantenimiento','project21 '+i+' 2'),
 x.type<8?group(B('Más personal','project21 '+i+' 3',false,x.workers>=5),B('Maquinaria · 80 PV','project21 '+i+' 4',false,x.machine>=2),B('Pasar producción a lotes','project21 '+i+' 5',false,!x.stock||x.city!==g.city)):'',
 x.type===9?group(numField('rent21'+i,'Renta por planta',x.rent,4,40),B(x.tenant?'Renegociar':'Firmar contrato','project21 '+i+' 6'),B('Otra planta · 300 PV','project21 '+i+' 7'),B('Cerrar contrato','project21 '+i+' 8',false,!x.tenant)):'',
 B('Vender · '+pv(propertyValue21(x)),'project21 '+i+' 9',false,!!x.stock||!!x.tenant)),true)).join('')+
 fold('Capital y expansión',row('Oferta pública',t.ipo?'Participación externa del 20 % · Dividendos pagados '+pv(t.ipo.paid):'Abre dos locales con caja positiva. Puedes ofrecer el 20 % de su resultado positivo diario por 800 PV.',B('Cotizar','ipo21',true,!!t.ipo))+
 (g.world.travel.map((s,i)=>row(s,'Cambio '+exchange21(i)+' PV por unidad · '+(t.residence===s?'Residencia exterior':'Mercado exterior'),B('Importar 4 × '+products[[7,1,9][i%3]][0]+' · '+pv(4*amt(products[[7,1,9][i%3]][1]*exchange21(i)*.7)),'foreign21 '+i+' 0'),B('Fijar residencia · 80 PV','foreign21 '+i+' 1'))).join('')||note('Visita otro país con tu pasaporte para abrir opciones de importación.'))+B('Regresar a Vesper','return21',false,!t.residence))
}
function exchange21(i){return amt(1+i*.45+.22*Math.sin(day()*.17+i))}
function world21(d,notes,jailed){
 let t=g.plus,w=g.world;
 if(!jailed)t.prison=0;
 if(t.career===5)w.president=g.name;
 if(t.career===3)w.mayor=g.name;
 for(let x of t.projects)projectDay21(x,d);

 if(t.residence&&d%7===0){let branch=g.v2.subsidiaries.find(b=>b.name===t.residence);if(branch)cash21(12,'Administración exterior',3);else bill21(4,'Estancia exterior')}
 t.clean=clip(t.clean-5);t.style=clip(t.style-.2);
 if(t.autocare&&g.cash>=g.v2.reserve+2&&!jailed&&t.clean<35){cash21(-2,'Lavandería',1);t.clean=100}
 if(t.autocare&&g.cash>=g.v2.reserve+10&&!jailed&&t.style<20){cash21(-10,'Ropa',1);t.style=100}
 if(!t.clean)g.sim.needs[2]=clip(g.sim.needs[2]-6);
 if(d%7===0){
  for(let [i,c] of t.competitors.entries()){
   let shop=w.shops[i*6+(d/7)%6];c.capital=amt(Math.max(50,c.capital+(shop.clients-5)*3+(g.local[i].demand-95)));
   if(c.capital>=3000&&shop.status==='cerrado'){shop.status='abierto';shop.workers=3;c.capital-=220;shop.owner=c.name;notes.push(c.name+' reabre '+shop.name+' en '+cities[i]+'.')}
  }
  t.resilience=clip(t.resilience+(g.exp||g.health<65?1:0));t.distrust=clip(t.distrust+(g.wanted>20?3:-1));
  if(t.resilience>=40)g.stress=clip(g.stress-3);
  if(t.career)t.budget+=20*t.career;
  if(t.career&&g.wanted>15)t.support=clip(t.support-4);
  if(t.career&&w.fame<90)w.fame++;
  if(g.wanted>25){t.distrust=clip(t.distrust+2);t.support=clip(t.support-3);notes.push('El Heraldo investiga el entorno de '+g.name+'.')}
  if(t.projects.length&&t.projects.some(x=>x.net>100)&&d%28===0){w.fame++;notes.push('La empresa de '+g.name+' gana presencia en el mercado.')}
  for(let p of family())if(p.path21&&age(p)<18&&g.cash>=g.v2.reserve+3){cash21(-3,'Estudios de '+p.name,1);p.knowledge=clip((p.knowledge||0)+2)}
  for(let p of family())if(p.path21&&age(p)>=18&&!p.graduated){p.graduated=true;p.job=['Estudiante','Técnico','Artista','Comerciante'][p.path21];p.salary=12+Math.floor((p.knowledge||0)/5);message(p,'Decidí seguir mi camino como '+p.job+'.')}
 }
 if(t.election?.due<=d){
  let won=rnd()*100<electionOdds21();
  if(won){t.career++;t.budget+=60;t.promise={id:t.election.promise,due:d+30};if(t.career===3)w.mayor=g.name;if(t.career===4&&w.mayor===g.name)w.mayor=pick(names);if(t.career===5)w.president=g.name}
  t.election=null;t.support=clip(t.support-10);let msg=won?'Ganaste la elección · '+public21[t.career]:'Tu candidatura perdió las elecciones.';notes.push(msg);noticeV(msg,1,39,2)
 }
 if(t.promise?.due<=d){t.support=clip(t.support-20);t.promise=null;notes.push('La prensa cuestiona una promesa incumplida de '+g.name+'.')}
 for(let x of t.cases.filter(x=>x.due<=d)){if(x.type!==2)bill21(x.amount,'Condena civil');else for(let h of t.projects)if(h.type===9&&h.owed){h.tenant=null;h.owed=0}noticeV('Causa archivada · '+namesCases21[x.type],2,39)}
 t.cases=t.cases.filter(x=>x.due>d);
 if(jailed&&t.prison===1)g.v2.conduct=clip(g.v2.conduct+2);
 if(jailed&&t.prison===2)g.stress=clip(g.stress+2);

}
function electionOdds21(){let t=g.plus;return Math.round(Math.max(5,Math.min(95,t.support+g.sim.sk[23]/4+Math.min(15,g.world.fame/3)-t.career*8-g.wanted/2)))}
function prison21(){
 let t=g.plus;
 return row(g.v2.record>1?'Centro de alta seguridad':'Centro de reinserción',['Pabellón común','Módulo educativo','Celda individual'][t.prison]+' · Compañero de patio '+(g.v2.record%2?'Andrés':'Rafael')+' · Afinidad '+t.cellmate, B('Estudiar en grupo','inmate21 0'),B('Conversar en el patio','inmate21 1'),B('Módulo educativo','cell21 1',false,g.v2.conduct<10),B('Celda individual','cell21 2'),B('Volver al pabellón','cell21 0'))
}
function society21(){
 let t=g.plus;
 return heading('Vida y poder',g.world.body.caracter+' · '+(g.gen>1?'Sucesión familiar':origins21[t.orig]))+
 tiles21([['Resiliencia',t.resilience],['Desconfianza',t.distrust],['Fama',g.world.fame],['Apoyo',t.support+' %']])+
 fold('Ropa y tiempo libre',row('Vestuario','Limpieza '+t.clean+' · Estado '+Math.round(t.style)+' · La ropa descuidada afecta el trato personal.',B('Lavandería · 2 PV','care21 0'),B('Renovar · 10 PV','care21 1'),B(t.autocare?'Desactivar cuidado automático':'Automatizar cuidado','care21 2'))+group(B('Tertulia en la plaza','circle21 0'),B('Club de lectura · 2 PV','circle21 1'),B('Actividad física','tab 17'),B('Familia','tab 4')),true)+
 fold('Hijos y formación',family().filter(p=>p.kin&&age(p)<18).map(p=>row(p.name+' · '+age(p)+' años',(age(p)<6?'Infancia':age(p)<13?'Escuela':'Adolescencia')+' · Quiere '+p.goal+' · Formación '+(p.knowledge||0),selectBox('education'+p.id,'Apoyo semanal · 3 PV',['Sin programa','Técnica','Artes','Comercio'],p.path21||0),B('Acordar estudios','education21 '+p.id,false,age(p)<6))).join('')||note('No hay menores a cargo.'))+
 fold('Elecciones · '+public21[t.career],row('Presupuesto municipal · '+pv(t.budget),t.election?'Elección '+fmtDate(t.election.due)+' · Probabilidad actual '+electionOdds21()+' %':t.career<5?'Próximo cargo · '+public21[t.career+1]+' · Probabilidad '+electionOdds21()+' %':'Presidencia alcanzada',B('Asamblea · 2 h','campaign21'),selectBox('promise21','Promesa',policy21,0),B('Presentarme · 30 PV','election21',true,!!t.election||t.career>=5||!!t.promise))+
 note(t.promise?'Promesa pendiente · '+policy21[t.promise.id]+' antes de '+fmtDate(t.promise.due):'Las medidas cuestan 20 PV del presupuesto público y mejoran el barrio actual.')+
 group(...policy21.map((s,i)=>B(s,'policy21 '+i,false,!t.career||t.budget<20))))+
 fold('Causas civiles · '+t.cases.length,t.cases.map((x,i)=>row(namesCases21[x.type],pv(x.amount)+' · Vence '+fmtDate(x.due),B('Conciliar al 50 %','case21 '+i+' 0'),B('Ir a juicio · 10 PV','case21 '+i+' 1'))).join('')||note('Sin litigios.'),!!t.cases.length)+
 fold('Retiro de la organización',note('Finaliza los contratos de reclutas, cierra las tapaderas y abandona tu banda. Conservas las causas y la presión acumulada.'),false)+B('Retirarme','retire21')
}
function projectAction21(k,i,j){
 let t=g.plus,x=t.projects[i];
 switch(k){
 case 'create21':makeProject21(valOf('project21'));return true;
 case 'project21':{
  if(j===0)x.active=!x.active;
  if(j===1){pay(30);x.service=100;x.age=0;x.net=amt(x.net-30)}
  if(j===2)x.auto=!x.auto;
  if(j===3)x.workers=Math.min(5,x.workers+1);
  if(j===4){check(x.machine<2,'Maquinaria al máximo');pay(80);x.machine++}
  if(j===5){
   let id=[41,177,3,0,20,178,69,111][x.type],a=products[id];
   check(x.city===g.city&&a&&!a[4]&&x.stock>0,'Revisa ciudad y producción');
   let room=depot(g.city)-stored(g.city),store=room>=a[2]?g.city:null;
   let n=Math.min(x.stock,Math.floor((store===null?capacity()-carried():room)/a[2]));check(n>0,'Sin espacio en depósito o equipaje.');
   g.sim.lots.push({id,n,cost:x.cost,quality:x.machine,end:a[3]?day()+a[3]:0,store});x.stock-=n;log('Recibiste '+a[0]+' × '+n);return true
  }
  if(j===6){x.rent=number21('rent21'+i,12,40,4);x.tenant??=choice(firsts,day()+i)+' '+choice(lasts,day()*7+i*3)}
  if(j===7){pay(300);x.floors++;x.value+=300}
  if(j===8){check(!x.owed,'Resuelve primero el impago.');x.tenant=null}
  if(j===9){check(!x.stock&&!x.tenant,'Liquida existencias y contratos.');if(!confirm('¿Vender este proyecto?'))return true;cash21(propertyValue21(x),'Venta de proyecto',5);if(x.vehicle)g.fleet.push(x.vehicle);t.projects.splice(i,1)}
  break}
 case 'ipo21':check(!t.ipo&&g.assets.filter(h=>h.biz?.cash>0).length>=2,'Se necesitan dos locales con caja positiva');t.ipo={paid:0};cash21(800,'Oferta pública',5);break;
 case 'foreign21':{
  let name=g.world.travel[i];check(name,'Primero visita el destino.');
  if(j){pay(80);t.residence=name}
  else{let id=[7,1,9][i%3],cost=amt(products[id][1]*exchange21(i)*.7);check(carried()+4*products[id][2]<=capacity(),'Libera espacio en tu equipaje.');pay(amt(4*cost));g.sim.lots.push({id,n:4,cost,quality:2,store:null,end:products[id][3]?day()+products[id][3]:0});spend(90,1,'Importación de '+products[id][0]+' · '+name);return true}
  break}
 case 'return21':t.residence=null;break;
 case 'care21':if(i===2)t.autocare=!t.autocare;else{pay(i?10:2);if(i)t.style=100;t.clean=100;spend(30,1,'Vestuario en buenas condiciones.');return true}break;
 case 'circle21':{
  check(g.z===(i?4:0),i?'Ve al club social.':'Ve a la plaza.');
  let a=g.people.filter(p=>p.city===g.city&&!p.departed&&!p.task&&age(p)>=18).sort((p,q)=>p.bond-q.bond).slice(0,3);if(i)pay(2);
  for(let p of a){p.met=true;bond(p,2,{amistad:2});remember(p,'Coincidimos en la reunión de '+(i?'lectura':'vecinos')+'.')}
  gain(i?31:0);g.sim.needs[6]=clip(g.sim.needs[6]+30);spend(90,4,'Compartiste la tarde con '+a.map(who).join(', '));return true}
 case 'education21':g.people[i].path21=valOf('education'+i);bond(g.people[i],2);break;
 case 'campaign21':t.support=clip(t.support+6);gain(23);spend(120,5,'Asamblea vecinal.');return true;
 case 'election21':check(!t.election&&!t.promise&&t.career<5,'Elección no disponible');pay(30);t.election={due:day()+7,promise:valOf('promise21')};break;
 case 'policy21':{
  check(t.career&&t.budget>=20,'Presupuesto insuficiente');let b=g.local[g.city].blocks[g.z],key=['school','wealth','aid','infra'][i];t.budget-=20;b[key]=clip(b[key]+10);if(t.promise?.id===i){t.support=clip(t.support+15);t.promise=null}break}
 case 'case21':{
  let a=t.cases[i];if(j)pay(10);let won=j&&rnd()*100<55+g.sim.sk[27]*.35;
  if(a.type===2){let h=t.projects.find(y=>y.type===9&&y.owed);if(h){let amount=amt(Math.min(h.owed,a.amount)*(j?+won:.5));cash21(amount,'Cobro de mora',3);h.owed=0;if(j&&!won)h.tenant=null}}
  else bill21(j?(won?0:a.amount):amt(a.amount*.5),'Acuerdo civil');
  t.cases.splice(i,1);gain(27);spend(90,2,j?(won?'Juicio favorable.':'Juicio desfavorable.'):'Acuerdo firmado.');return true}
 case 'retire21':check(!crew().some(p=>p.task),'Espera a que terminen los encargos.');if(confirm('¿Disolver la organización y abandonar tu banda?')){for(let p of crew()){giveBack21(p);p.crew=p.auto=false;p.job='Sin empleo'}for(let h of g.assets)h.channel=false;g.world.clan=-1;g.world.rank=0;g.world.team='';t.retired=day()+1}break;
 case 'cell21':check(inJail()&&(i!==1||g.v2.conduct>=10),'Se requiere conducta 10.');t.prison=i;break;
 case 'inmate21':check(inJail(),'Necesitas estar en prisión');t.cellmate=clip(t.cellmate+5);if(i)g.v2.prisonSafety=clip((g.v2.prisonSafety??65)+3);else gain(27);spend(60,3,i?'Tu compañero te cuenta cómo extraña a su familia.':'Repasan juntos los plazos de apelación.');return true;
 case 'goal21':t.goal=number21('goal21',0,1e7);break;
 default:return false
 }
 log('Cambios registrados · '+fmtDate());return true
}
function longPanel21(){return fold('Avance con meta',numField('goal21','Detener al alcanzar PV · 0 desactiva',g.plus.goal||0,0,1e7)+group(B('Guardar meta','goal21'),B('Avanzar 90 días','long21',true))+note('Puedes detener el avance. Se conserva el tiempo transcurrido y se respetan las pausas de la agenda.'))}
let progress21=null;
function longRun21(){
 if(progress21||locked())return;
 save();
 let a=progress21={start:g.t,until:g.t+90*DAY,stop:false,backup:JSON.stringify(g)};
 function batch(){
  try{
   if(!a.stop){planAdvance(Math.min(DAY,a.until-g.t));sync21()}
   if(a.stop||g.t>=a.until||locked()||g.v2.pause){
    g.v2.resume=a.stop||g.t>=a.until?0:a.until;
    log('Avance finalizado · '+Math.floor((g.t-a.start)/DAY)+' días completos.');progress21=null;save();render();return
   }
   if(!$('progress21')){$('main').innerHTML='<section class="box"><h2>Agenda en marcha</h2><p id="date21"></p><progress id="progress21" max="'+(90*DAY)+'"></progress>'+B('Detener','cancel21',true)+'</section>';window.scrollTo(0,0)}
   $('date21').textContent=fmtDate()+' · '+Math.floor((g.t-a.start)/DAY)+' / 90 días';$('progress21').value=g.t-a.start;
   setTimeout(batch,24)
  }catch(err){progress21=null;safeState(JSON.parse(a.backup));say(err.message)}
 }
 batch()
}
function shortcuts21(){
 let t=g.plus,a=staff21(),issues=a.filter(p=>p.unit.issue||p.employee?.owed||sales21(p)&&!load21(p)&&(!p.crew||p.order===5));
 return '<div class="quick21">'+[['Inventarios',35,issues.length?issues.length+' por revisar':a.length+' personas'],['Estadísticas',36,'Hoy · '+(summary21('all',0).qty||0)+' unidades'],['Empleo legal',29,workers(-1).length+' vendedores'],['Proyectos',37,stages21[stage21()]]].map(([s,i,v])=>'<button data-act="tab '+i+'"><b>'+s+' ↗</b><span>'+esc(v)+'</span></button>').join('')+'</div>'
}
function mapInfo21(c,z){
 let names=g.assets.filter(h=>h.city===c&&(z<0||(venues[h.site]?.[1]??(h.kind?3:5))===z)).map(x=>x.name+' · '+x.floors+' plantas');
 let places=g.plus.projects.filter(x=>x.city===c&&(z<0||(x.type===9?5:3)===z)).map(x=>industries21[x.type]);
 let team=staff21().filter(p=>p.city===c&&(z<0||p.unit.zone===z)).map(who);
 return [...names,...places,...team].length?row('Tu presencia',[...names,...places,...team].join(' · '),B('Personal','tab 35'),B('Proyectos','tab 37')):''
}
