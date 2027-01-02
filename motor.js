
'use strict';
const $=id=>document.getElementById(id),esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const B=(label,cmd,h=false,disabled=false)=>`<button data-act="${esc(cmd)}" class="${h===2?'sel':h?'hot':''}" ${disabled?'disabled':''}>${esc(label)}</button>`,
group=(...args)=>'<div class="group">'+args.join('')+'</div>',
row=(name,info,...buttons)=>`<div class="entry"><h3>${esc(name)}</h3><p>${esc(info)}</p>${buttons.length?group(...buttons):''}</div>`,
opt=(arr,sel=0)=>arr.map((n,i)=>`<option value="${i}" ${i==sel?'selected':''}>${esc(n)}</option>`).join(''),
note=s=>'<div class="notice">'+esc(s)+'</div>',heading=(t,s)=>'<h2>'+esc(t)+'</h2><p>'+esc(s)+'</p>';
const cities=['Puerto Vesper','Valle Verde','San Aurelio','Sierra Alta','Santa Esperanza','Bahía Dorada'],
place=['Las Flores · Plaza','La Estación · Mercado','Centro · Oficina de empleo','Puerto · Galpones','Costa Azul · Club social','El Mirador · Pensión'],
places=['Plaza central','Mercado','Centro','Parque industrial','Club social','Pensión'],
desc=['Vecinos y vendedores conversan bajo los árboles. El tablón anuncia turnos para hoy.','Se abren las persianas. Los puestos reciben pedidos y los ayudantes cobran por jornada.','Los anuncios de trabajo y los cursos se publican en papel.','Talleres, transportistas y depósitos comparten la zona industrial.','Una radio transmite las carreras. Al fondo hay una mesa de juego y un café.','Puedes alquilar una habitación o pasar la noche en el albergue.'],
jobs=[['Ayudante',0,12,6],['Camarero',1,16,7],['Cajero',2,19,8],['Mecánico',4,26,8],['Conductor',6,32,8],['Crupier',8,39,7],['Administrador',12,52,8],['Vendedor',1,15,6],['Recepcionista',3,19,8],['Operario',3,22,8],['Mensajero',1,16,6],['Asistente bancario',7,34,8],['Técnico informático',9,42,8]],
types=['Habitación propia','Terreno','Cafetería','Taller','Galpón','Casino','Hipódromo','Transportista','Hacienda'],
prices=[450,650,800,1200,1550,4800,6500,2200,2800],rents=[0,0,18,24,27,70,91,40,46],
names=['Amalia Ríos','Julián Vera','Celia Salas','Martín Cano','Rosario Peña','Joel Ferrer','Teresa Cruz','Ciro Báez','Luz Méndez','Samuel Paz','Irene Santos','Miguel Arce','Paola Gil','Andrés Pinto','Alba Pardo','Luis Nieves','Alicia Rueda','Leonel Silva'],
traits=['reservado','sociable','prudente','ambicioso','curioso','independiente'],likes=['béisbol','música','motores','cocina','cine','caballos'],goals=['abrir un café','estudiar de noche','comprar una casa','cuidar a su madre','viajar','cambiar de empleo'],
teamjobs=['Reparto','Custodia','Operación clandestina'],gear=['Sin equipar','Pistola Ámbar','Escopeta Norte','Carabina Sol'],cars=['A pie','Moto usada','Sedán','Camioneta'],
tabNames=['Mi día','Mapa','Trabajo','Personas','Familia','Mercado','Propiedades','Organización','El Heraldo','Agenda','Archivo','Pertenencias','Banco y bolsa','Bandas','Ciudadanía','Historias'];
let g=null,tab=0,idx=0,timer,saveOK=true;
const key='vesper.partida.01',DAY=1440,day=()=>Math.floor(g.t/DAY),clock=()=>g.t%DAY,
date21=new Intl.DateTimeFormat('es-VE',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short',year:'numeric'}),fmtDate=(d=day())=>date21.format(Date.UTC(1990,0,1+d)),
time=()=>String(Math.floor(clock()/60)).padStart(2,'0')+':'+String(clock()%60).padStart(2,'0'),
amt=n=>Number(n.toFixed(2)),format21=new Intl.NumberFormat('es-VE',{maximumFractionDigits:2}),pv=n=>format21.format(amt(n))+' PV',
age=(p=g)=>{
 const now=new Date(Date.UTC(1990,0,1+day())),then=new Date(Date.UTC(1990,0,1+p.born));
 const before=now.getUTCMonth()<then.getUTCMonth()||(now.getUTCMonth()===then.getUTCMonth()&&now.getUTCDate()<then.getUTCDate());
 return now.getUTCFullYear()-then.getUTCFullYear()-Number(before)
},
rnd=()=>((g.seed=(1664525*g.seed+1013904223)>>>0)/4294967296),pick=a=>a[Math.floor(rnd()*a.length)],
zone=()=> (g.city?places:place)[g.z],locked=()=>!!(g.death||g.battle||g.event),
log=s=>{g.log.unshift([fmtDate()+' · '+time(),s]);g.log.length=Math.min(g.log.length,120)},
add=(n,label,category)=>{
 journal21(n,label,category);
 const flow=g.v2?.flows;
 if(flow){let bucket=n>=0?'in':'out';flow[bucket]=amt(flow[bucket]+Math.abs(n))}
 return g.cash=amt(g.cash+n)
},
check=(c,s)=>{if(!c)throw Error(s)},pay=n=>{check(g.cash>=n,'Faltan '+pv(n-g.cash)+' para esta acción.');add(-n)},
say=s=>{clearTimeout(timer);$('msg').textContent=s;timer=setTimeout(()=>$('msg').textContent='',4100)},
mate=()=>g.people.find(p=>p.love>=2),
family=()=>g.people.filter(p=>!p.departed&&(p.love===3||p.kin)),
crew=()=>g.people.filter(p=>p.crew),
free=()=>crew().filter(p=>!p.task&&!(p.unit?.until>day())),
randNews=['Los sindicatos convocan una asamblea en la terminal.','La emisora del barrio estrena un programa de boleros.','El municipio abre inscripciones para la feria de oficios.','El club vecinal organiza una colecta de libros.'];
function create(name,city){
g={v:1,schema:3,seed:Date.now()>>>0,t:420,name,born:-6575,city,z:0,cash:0,energy:95,health:100,food:0,skill:0,exp:0,job:-1,worked:-1,charge:0,sick:0,wanted:0,car:0,stock:0,weapon:0,armor:0,log:[],news:[],people:[],assets:[],fleet:[],event:null,death:false,battle:null,sentence:0,auto:true,will:-1,legacy:[],debt:0,stress:0,gen:1,attempt:0,journey:0,local:[],pending:0,sch:0,rep:0,rumor:[],nextChild:0};
g.local=cities.map((_,i)=>({price:[5,3,6,7,5,8][i],pop:[5.4,2.6,3.2,2.1,2.8,2.3][i]*1e6,demand:100,boss:pick(['Los Toros','La Unión','Círculo Sur']),power:50}));
names.forEach((name,i)=>g.people.push({id:i,name,city:Math.floor(i/3),born:-Math.ceil((19+rnd()*18)*365.25),trait:pick(traits),like:pick(likes),goal:pick(goals),job:pick(jobs.filter((_,j)=>jobYear(j)<=year()))[0],bond:0,love:0,crew:false,weapon:0,cash:10+i*2,last:-1,memo:'',home:pick(['pensión','casa familiar','apartamento'])}));
initWorld();log('Cumples 18 años. En la oficina hay turnos de ayudante. La plaza cuenta con un comedor y El Mirador tiene un albergue gratuito.');tab=0;idx=0;
}
const dilemmas={
 lluvia:['El techo de la pensión','La lluvia llega hasta las camas. La encargada te ofrece una semana de alojamiento por ayudarla a reparar las goteras.','Ayudar · 3 h y 7 noches sin alquiler','Seguir con tu agenda · 5 min'],
 turno:['Turno en el muelle','Un capataz se quedó sin personal para descargar un camión. Puede pagarte ahora o presentarte al encargado de oficios.','Cobrar 20 PV · 3 h','Aprender el oficio · 2 h'],
 plaza:['Un puesto en la feria','La asociación de vecinos busca voluntarios para una feria. Puedes aportar provisiones o colaborar con tu tiempo.','Aportar 6 PV · reputación +3','Colaborar 2 h · reputación +1'],
 sueldo:['Un equipo agotado','Tus encargados piden un descanso pagado o una prima. La decisión afecta a la confianza de todo el equipo.','Dar una prima de 8 PV por persona','Pagar con tiempo · detener encargos 1 día'],
 taller:['Un pedido inesperado','Un comerciante quiere comprar tu carga completa antes del cierre del mercado. Ofrece un 10 % sobre la cotización local.','Venderle todas las cajas','Conservar la mercancía'],
 reunion:['Una tarde en familia','Tu familia organiza una comida el domingo. Existe la posibilidad de compartir la tarde o enviar un aporte para la mesa.','Reservar 3 h · confianza familiar +8','Aportar 5 PV · confianza familiar +3']
};
function incident(){
 const [title,story,a,b]=dilemmas[g.event];
 return heading(title,story)+note('El tiempo queda detenido mientras decides.')+group(B(a,'choice 0',true),B(b,'choice 1'))
}
function resolveScene(i){
 let mins=5,kind=g.event,what=dilemmas[kind][2+i];
 if(kind==='lluvia'&&!i){g.freeRoom=day()+8;mins=180}
 if(kind==='turno'){if(!i){add(20);mins=180}else{g.skill++;mins=120}}
 if(kind==='plaza'){if(!i){pay(6);g.rep+=3}else{g.rep++;mins=120}}
 if(kind==='sueldo'){if(!i){pay(8*crew().length);for(let p of crew())p.bond=Math.min(100,p.bond+5)}else g.restDay=day()+1}
 if(kind==='taller'&&!i){add(amt(1.10*g.stock*g.local[g.city].price));g.stock=0}
 if(kind==='reunion'){if(i)pay(5);else mins=180;for(let p of family())p.bond=Math.min(100,p.bond+(i?3:8))}
 let more=cityChoice(kind,i)||resolveExtra(kind,i);if(more){mins=more.tm;what=more.out}
 g.event=null;g.scene='';spend(mins,Math.ceil(mins/20),'Decisión · '+what);
}
function valid(s){
 const bad='Copia no compatible o dañada.';
 check(s&&s.v===1&&Number.isSafeInteger(s.t)&&s.t>=0&&Number.isFinite(s.cash)&&s.cash>=0&&cities[s.city]&&places[s.z]&&typeof s.name==='string'&&['log','local','people','assets','news','legacy','rumor'].every(k=>Array.isArray(s[k]))&&s.local.length===6&&s.people.length>=18&&s.log.length&&s.people.every((p,i)=>p.id===i&&typeof p.name==='string'&&Number.isFinite(p.bond)&&(!p.task||(p.crew&&Number.isSafeInteger(p.task.end)&&p.task.end>s.t)))&&s.local.every(r=>Number.isFinite(r.price)&&Number.isFinite(r.demand))&&s.news.every(n=>Array.isArray(n.notes))&&s.assets.every(h=>Number.isSafeInteger(h.kind)&&types[h.kind]&&cities[h.city]&&Number.isFinite(h.last))&&s.log.every(a=>Array.isArray(a)&&a.length===2)&&Number.isInteger(s.job)&&s.job>=-1&&s.job<jobs.length,bad);
 for(const k of ['health','energy','skill','born','car','seed','wanted','stock','gen','rep','debt','sentence','weapon','food','stress'])check(Number.isFinite(s[k]),bad);
 if(s.battle)check(['ap','dist','turn','foe'].every(k=>Number.isFinite(s.battle[k])),bad);
 if(s.event)check(['court','work',...Object.keys(dilemmas)].includes(s.event),bad)
}

function settle(p){
 const a=p.task;p.task=null;
 if(a.type===4){finishDelivery(p,a);return}
 if(a.type===3){const value=amt(a.units*g.local[a.dest].price);add(value);log(p.name+' entregó '+a.units+' cajas en '+cities[a.dest]+'. Cobro de '+pv(value)+'.');return}
 let win=attempt(odds(20,70,p.bond/6+p.weapon*4-a.type*15+p.training+(p.role===8?10:0)+(p.assigned?6:0)+(hasRole(9)?5:0)))>=3;
 const value=[19,31,69][a.type];
 if(win){g.sim.ledger.tasks++;g.sim.teamXP+=6;reputation(4);add(value);g.rep+=a.type+1;log(p.name+' completó '+teamjobs[a.type]+'. Ingreso de '+pv(value)+'.')}
 else{p.bond=Math.max(10,p.bond-5);log(p.name+' canceló el encargo. Se perdió el anticipo.')}
 result21(p,a,win,value);metric21(null,{tasks:+win});if(a.type===2)g.wanted+=rnd()*100<policing(p.city,3)?win?9:18:3;
}
function passiveShift(){
 if(g.job<0||g.worked===day()||g.sentence>day()||![0,3].includes(g.sim.plan[day()%7]))return;
 const j=jobs[g.job];if(g.energy<18)return;g.worked=day();gain(jobSkill[g.job]);reputation(2);add(j[2]);g.exp++;if(g.exp%4===0)g.skill++;g.energy=clip(g.energy-22);
}
function closeDay(){
 let d=day(),notes=[],y=d-1,region=Math.floor(rnd()*6),old=g.local[region].price;
 g.local.forEach((r,i)=>{
  r.price=amt(Math.min(12,Math.max(1.5,r.price+(rnd()-.5)*.55+([5,3,6,7,5,8][i]-r.price)*.08)));
  r.demand=Math.round(Math.max(65,Math.min(145,r.demand+(rnd()-.5)*12)));
  if(d%7===0){r.pop+=Math.round((rnd()-.38)*800);r.power=Math.min(100,Math.max(0,r.power+Math.floor(rnd()*5)-2))}
 });
 notes.push(cities[region]+' · La caja de provisiones '+(g.local[region].price>=old?'sube':'baja')+' de '+pv(old)+' a '+pv(g.local[region].price)+'.');
 if(d%7===0){let r=g.local[region];notes.push('Especial semanal · '+cities[region]+' registra '+Math.round(r.pop).toLocaleString('es-VE')+' habitantes. Demanda comercial al '+r.demand+' %. '+r.boss+' alcanza '+r.power+' puntos de influencia.')}
 else notes.push(pick(randNews));
 let profit=0;
 for(const h of g.assets){

  if(h.finish&&h.finish<=d){h.finish=0;h.floors++;log('Obra terminada en '+h.name+'.')}
  if((h.kind===0&&!h.extra)||!h.open||!h.floors){if(h.kind&&h.floors)companyClose(h,g.assets.indexOf(h),0);continue}
  let result=amt((rents[h.kind]+(h.kind===1?8:0)+h.floors*3+(h.extra?17:0))*g.local[h.city].demand/100*(.55+rnd()*.95)-h.floors*2);
  let equipped=(h.rooms||[]).filter(r=>r.equipped).length;
  result+=g.sim.sk[21]*.025+g.sim.sk[15]*.02+equipped*1.2+(h.staff||0)*((h.supply>0?7:3)-5);
  if(h.supply>0){h.supply--;result+=4}
  if(h.extra&&rnd()<.12)g.wanted+=7;
  if([5,6].includes(h.kind)&&rnd()<.12)result=-30;
  if(h.kind)companyClose(h,g.assets.indexOf(h),result);else{h.last=amt(result);profit+=result}
 }
 sync21();settleEmployees(d);contractsDay(d);for(let p of crew())metric21(p,{wage:p.pay+(p.housed?2:0)});
 let wages=crew().reduce((s,p)=>s+p.pay+(p.housed?2:0),0),net=amt(profit-wages);
 if(g.cash+net<0){if(g.v2.flows)g.v2.flows.out=amt(g.v2.flows.out+g.cash);g.debt=amt(g.debt-net-g.cash);journal21(-g.cash,'Nómina pendiente',4);g.cash=0}else add(net,'Cierre y nómina',4);
 if(net&&(!g.fast||d%7===0))log('Cierre diario tras salarios del equipo · '+pv(net)+'.');
 if(g.debt>0&&g.cash>0){let a=Math.min(g.debt,g.cash);g.debt=amt(g.debt-a);add(-a)}
 if(g.debt>50&&crew().length){const p=free()[0];if(p){p.crew=false;log(p.name+' renunció por salarios pendientes.')}}
 const jailed=g.sentence>=d&&g.sentence>0,own=g.assets.some(h=>h.kind===0&&h.city===g.city);
 dailySim(d,notes,jailed);
 if(g.sick>d){g.health-=4;g.energy-=10}
 if(g.stress>70)g.energy-=12;
 if(g.energy<12)g.health-=5;
 g.energy=Math.min(100,Math.max(0,g.energy));g.health=Math.min(100,g.health);
 g.stress=Math.max(0,g.stress-2);
 for(const p of g.people){
  if(p.departed)continue;
  if(!p.employee&&!p.candidate)p.cash=amt(Math.max(0,p.cash+(p.crew?p.pay:day()-p.born>=6575?((d%7===0?0:(p.salary||12))-(p.home==='apartamento'?11:8)):0)));
  if(d-p.born>=31046&&age(p)>=85&&rnd()<.0006&&!p.task){p.departed=true;p.love=0;p.crew=false;if(p.bond>0)noticeV('Falleció '+p.name+'.',1,4,2)}
 }
 if(d%365===0){
  for(let c=0;c<6;c++){
   if(g.people.filter(p=>!p.departed&&!p.kin&&p.city===c&&age(p)<60).length>=3)continue;
   let id=g.people.length,name=pick(names).split(' ')[0]+' '+pick(names).split(' ')[1]+' '+(Math.floor(d/365)+1990);
   g.people.push({id,name,city:c,born:d-7000,trait:pick(traits),like:pick(likes),goal:pick(goals),job:pick(jobs.filter((_,j)=>jobYear(j)<=year()))[0],bond:0,love:0,crew:false,weapon:0,cash:6,last:-1,memo:'',home:'pensión'})
  }
 }
 lives(d,notes);mailAndLabor(d,notes);newsFollowUp(d,notes);regionDay(d,notes);lifeDay(d,notes,jailed);justiceDay(d,jailed);
 if(g.world.birth&&g.world.birth<=d)bornChild();
 if(g.world.flight&&g.world.flight.end<=d){let target=g.world.flight.to;if(!g.world.travel.includes(target))g.world.travel.push(target);g.world.flight=null;milestone('Regreso de '+target);g.rep+=3;log('Regresas de '+target+'.')}
 if(g.sentence===d){if(g.plus.cellmate>=20){let peer=newApplicant(g.city);peer.name=(g.v2.record%2?'Andrés ':'Rafael ')+choice(lasts,peer.id);peer.met=true;peer.bond=Math.min(60,g.plus.cellmate);remember(peer,'Nos conocimos en el patio.');message(peer,'Cuando quieras, hablamos de trabajo.')}g.plus.cellmate=0;g.v2.running=null;noticeV('Recuperas la libertad.',0,0);log('Recuperas la libertad.');g.sentence=0}
 if(g.wanted>=60&& !jailed)g.event='court';

 if(!jailed&&!g.event&&g.job>=0&&d%21===0&&g.sch!==d){g.event='work';g.sch=d}
 if(!jailed&&rnd()<.025&&g.sick<=d){g.sick=d+2;log('Malestar durante dos días. Puedes descansar o ir a la clínica.')}
 if(g.health<=0||age()>=92||(age()>=70&&rnd()<.00022)){g.death=true;g.event=null;log('Ha terminado la vida de '+g.name+'.')}
 if(!g.death&&!g.event&&!jailed&&d-g.world.start>=3&&d-(g.world.lastEvent||0)>4&&rnd()<.16){
 let a=['turno','lluvia','plaza','barrio'];
 if(g.sim.ledger.training>=2&&g.sim.injury<=d)a.push('liga');
 if(g.sim.ledger.sold)a.push('radio');
 if(g.job>=0)a.push('sindicato');
 if(family().length)a.push('hermano');
 if(crew().length>1)a.push('socio');
 if(g.stock)a.push('taller');if(crew().length)a.push('sueldo');if(d%7===6&&mate()&&g.cash>=5)a.push('reunion');
 g.event=eventPool(a);g.world.lastEvent=d
 }
 end21(d,notes,jailed);if(!g.death&&!jailed&&g.wanted>=60)g.event='court';
 if(g.death||g.event)g.fast=false;
 updateNeighbors3(d);
 if(g.rumor.length){notes.push(...g.rumor);g.rumor=[]}
 g.news.unshift({d:y,notes,weekly:d%7===0});if(g.news.length>1826)g.news.pop();
}
function tick(n,fast=false){
 const end=g.t+n;g.fast=fast;
 while(g.t<end&&!locked()){
  const next=(day()+1)*DAY,start=day()*DAY+480+(g.job<0?0:jobs[g.job][3]*60);
  let units=crew().filter(p=>p.task);
  const socialAt=day()*DAY+(clock()<600?600:clock()<960?960:2040);
  let before=g.t;g.t=Math.min(end,next,socialAt,g.route3?g.t+g.route3.left:Infinity,...units.map(p=>p.task.end),fast&&g.t<start?start:Infinity);
  for(let h=Math.floor(before/60);h<Math.floor(g.t/60);h++)decay(60);
  for(let p of units)if(p.task.end<=g.t)settle(p);
  if(fast&&g.t===start)passiveShift();
  if(g.route3){g.route3.left-=g.t-before;if(!g.route3.left)arrive3()}
  if(g.t===next)closeDay();
  if(g.t===socialAt)socialClock3();
  if(g.order3&&g.order3.at<=g.t&&!g.order3.notified){g.order3.notified=true;noticeV('La orden de bolsa espera tu confirmación al precio actual.',2,12)}
 }
 g.fast=false;
}
function spend(n,cost,msg){g.energy=Math.max(0,g.energy-cost);log(msg);tick(n)}
function join(p){return p.city===g.city&&!p.departed&&!p.kin&&!p.task&&age(p)>=18}
function startFight(){
 g.battle={foe:45,life:g.health,ap:4,dist:3,cover:false,turn:1,allies:free().length,report:'Una banda rival bloquea el paso. Puedes retirarte.'};
}
function fight(a){
 let f=g.battle,w=g.weapon;
 if(a===5){g.battle=null;g.event='court';log('Te rindes. El tribunal evaluará tu caso.');return}
 if(a===4){g.battle=null;g.wanted+=3;spend(10,6,'Te retiraste del enfrentamiento.');return}
 let cost=[1,2,1,1][a];check(f.ap>=cost,'Puntos insuficientes. Termina la ronda.');
 if(a===0){check(f.dist>1,'Ya estás cerca.');f.dist--;f.report='Avanzas una zona.'}
 if(a===1){if(w){gain(30);check((g.world.ammo??12)>0,'Falta munición. Puedes retirarte.');g.world.ammo=(g.world.ammo??12)-1}check(f.dist<=[1,2,1,3][w],'Fuera de alcance.');let hit=attempt(odds(17,74,Math.floor(g.sim.sk[18]/8)+Math.floor(g.sim.sk[7]/10+g.sim.sk[30]/10)))>=3?[8,15,22,19][w]+Math.floor(g.sim.sk[4]/25):0;f.foe-=hit;f.report=hit?'Impacto de '+hit+'.':'El ataque falla.'}
 if(a===2){f.cover=true;f.report='Buscas cobertura.'}
 f.ap-=cost;
 if(f.ap===0||a===3){
  let bonus=free().reduce((n,p)=>n+3+p.weapon*2+(p.role===3?3:0),0);f.foe-=bonus;
  let loss=f.foe<=0?0:Math.max(0,(6+Math.floor(rnd()*10))-(f.cover?6:0)-g.armor*3);
  g.health-=loss;f.report+=' Apoyo de tu equipo: '+bonus+'. Daño recibido: '+loss+'.';f.ap=4;f.cover=false;f.turn++;if(f.turn>4&&rnd()<.22){f.foe=0;f.report="La banda se rinde."}
 }
 if(f.foe<=0||g.health<=0){
  g.battle=null;g.wanted+=17;
  if(g.health<=0){g.death=true;log('Herida fatal durante un enfrentamiento.');return}
  g.rep+=5;add(45);g.local[g.city].power=Math.max(0,g.local[g.city].power-6);g.rumor.push('Disturbios en la zona industrial de '+cities[g.city]+'. Las autoridades investigan.');spend(Math.max(1,Math.ceil(f.turn/12)),8,'La banda se repliega. Ganas 45 PV y 5 puntos de reputación.');
 }
}
function heir(i){
 delete g.route3;delete g.lastDoor3;delete g.node3;delete g.order3;for(let person of g.people)delete person.hilo3;const p=g.people[i];check(p&&!p.departed&&age(p)>=18&&family().includes(p),'Familiar no elegible.');
 let w=g.people[g.will];if(!w||w.departed||!family().includes(w))w=p;
 let W=g.world;
 W.tree.push(g.name+' falleció · Continúa '+p.name);W.chat=null;W.clan=-1;W.body={caracter:p.trait,aspecto:p.style||'Sin describir'};W.team='';W.mail=[];W.party=0;W.cases=[];W.investigation=0;
 if(w!==p){w.personal={bag:W.bag,vault:W.vault,loan:W.loan,invest:W.invest};W.bag=[];W.vault=W.loan=0;W.invest=[0,0,0];g.fleet=[]}
 let other=w!==p;succession21(other,w);const child=!!p.kin;
 g.legacy.push(g.name+' · '+age()+' años · '+fmtDate()+' · Legado para '+w.name);
 for(const member of crew()){if(member.task?.type===4)g.sim.lots.push(member.task.lot);if(member.assigned&&!other)g.fleet.push(member.assigned);member.assigned=0}resetLife(other);
 for(const member of crew())if(member.task?.type===3)g.stock+=member.task.units;
 if(other){w.cash+=g.cash;g.cash=0;w.inheritance=g.assets;g.assets=[];g.car=0;g.stock=0;g.weapon=0;g.armor=0;g.debt=0}
 g.name=p.name;g.born=p.born;g.city=p.city;g.z=0;g.gen++;g.health=95;g.energy=90;g.charge=0;g.stress=0;g.wanted=0;g.sick=0;g.death=false;g.job=-1;g.worked=-1;g.skill=3;g.rep=0;g.sentence=0;g.will=-1;g.nextChild=0;g.exp=0;
 add(p.cash+(p.routine3?.savings||0));if(p.routine3)p.routine3.savings=0;p.cash=0;p.departed=true;p.kin='';p.love=0;
 for(let x of g.people){if(x.love===3)x.kin='Familiar';if(x.kin&&child)x.kin='Familiar';x.promise=0;x.appointment=0;for(let tag of ['lastScene','thread','busDay','busClosed','told','resultTalk','smallLoan','associate','until','planDay','backed','boundary'])delete x[tag];x.love=0;x.crew=false;x.auto=false;x.bond=Math.floor(x.bond/2);x.task=null}
 transferV(p,w,other);log('Nueva generación. '+g.name+' toma sus propias decisiones. La antigua organización se dispersa.');tab=0;
}

function act(cmd,txt=''){
 const [k,x,y]=cmd.split(' '),i=Number(x),j=Number(y),p=g.people[i],h=g.assets[i],r=g.local[g.city];
 if(k==='tab'){if(i===36)g.plus.focus=-1;check(tabNames[i],'Sección no disponible.');navigate(i);return}
 if(g.death){if(k==='heir')heir(i);return}
 if(g.battle){if(k==='fight')fight(i);return}
 if(g.event){
  if(k!=='choice')return;
  if(dilemmas[g.event]){resolveScene(i);return}
  g.scene='';
  if(g.event==='court'){
   if(i===0){pay(150);log('El tribunal acepta el pago de una multa de 150 PV.')}
   else{delete g.route3;g.sentence=day()+(g.v2.conditional>day()?28:14);g.job=-1;log('El tribunal impone una pena de prisión. Pierdes tu empleo.')}
   g.v2.progress=g.v2.evidence=g.v2.conduct=0;g.v2.parole=false;g.v2.record++;g.v2.running=null;g.v2.prior=5;g.world.appealed=false;g.world.investigation=0;put(g.world.cases,fmtDate()+' · '+(i?'Condena':'Multa'));g.wanted=5;
  }else if(i===0){add(24);g.stress+=15;log('Aceptas horas extra por 24 PV.')}
  else{g.skill++;log('Completas una capacitación. Oficio +1.')}
  let work=g.event==='work';g.event=null;tick(work?120:60);return
 }
 if(g.sentence>day()&&!['breaknews','wait','jail','issue','auto','visit','appeal','back','quiet','font','difficulty','foldbar','favorite','prison','parole','follow','untilNext','nextEvent','assistSave','scheduleReset','scheduleAdd','scheduleDel','cell21','inmate21','period21','area21','csv21'].includes(k))throw Error('Durante la condena usa Mi día o Agenda.');
 if(g.route3&&!['wait','follow','back','issue','favorite','quiet','font'].includes(k))throw Error('Completa el trayecto antes de realizar esa acción.');
 if(g.route3&&k==='follow'){planAdvance(g.route3.left);return}
 if(v2Action(k,i,j))return;
 if(k==='output'){claimOutput(i);return}

 if(k==='breakGame'){g.sim.breakUntil=day()+14;log('Pausa voluntaria de 14 días.');return}
 if(k==='greet'){respondEncounter();return}if(k==='skip'){g.sim.intro=null;return}if(k==='dismissEstimate'){delete g.sim.previewIndex;return}
 if(screenAction(k,i)||personalAction(k,i,j)||tradeAction(k,i,j)||cityAction(k,i,j))return;
 if(extraLife(k,i,j)||extraAction(k,i,j,txt))return;
 switch(k){
 case 'wait':{let start=g.t,prev=g.cash;tick(i,i>=DAY);if(!locked()&&g.t>start)log('Transcurrieron '+Math.floor((g.t-start)/60)+' h '+((g.t-start)%60)+' min. Saldo del período: '+pv(g.cash-prev)+'.');break}
 case 'jail':g.skill++;spend(DAY,0,'Jornada de estudios en prisión.');break;
 case 'auto':g.auto=!g.auto;break;

 case 'soup':check(g.meal!==day(),'Ya usaste el comedor hoy.');g.meal=day();g.sim.needs[0]=clip(g.sim.needs[0]+70);g.energy=Math.min(100,g.energy+18);spend(60,0,'Comedor vecinal. Recibes una ración para hoy.');break;
 case 'eat':g.sim.needs[0]=clip(g.sim.needs[0]+85);if(g.food)g.food--;else pay(3);g.energy=Math.min(100,g.energy+30);g.health=Math.min(100,g.health+5);spend(25,0,'Una comida caliente.');break;
 case 'clinic':g.sim.injury=0;pay(g.v2.insurance>day()?0:18);g.health=100;g.sick=0;spend(90,0,'Consulta en la clínica.');break;
 case 'help':pay(10);g.sim.dependency=clip((g.sim.dependency||0)-32);if(g.sim.dependency<20)g.sim.impulse=false;g.stress=Math.max(0,g.stress-40);spend(60,0,'Sesión de apoyo. Baja la presión de juego.');break;
 case 'go':check(j!==1||!(r.strike>day()),'Servicio suspendido.');if(j!==1&&g.car)check(!crew().some(v=>[3,4].includes(v.task?.type)),'Vehículo en ruta. Usa el autobús.');if(j===1)pay(.4);else if(g.car)pay(.2);g.energy=clip(g.energy-(g.car||j===1?0:2));startRoute3(i,-1,j===1?12:g.car?(g.sim.vehicleMods?5:8):25,districts[i],j===1?'bus':g.car?'auto':'pie',g.city,null,true);break;
 case 'trip':{check(carried()<=capacity(),'Reduce la carga antes de salir.');const d=distance(i);
  check(g.stock<=boxes[g.car],'Superas la capacidad. Vende la carga o usa un vehículo de mayor tamaño.');check(!crew().some(p=>[3,4].includes(p.task?.type)),'El vehículo está en ruta.');pay(g.car?d*2:d*3);g.energy=clip(g.energy-10);startRoute3(0,-1,d*60,cities[i],'viaje',i,null,true);break}
 case 'apply':check(g.skill>=jobs[i][1],'Te falta experiencia de oficio.');check(jobYear(i)<=year(),'Esta profesión aún no existe.');check(jobSkill[i]!==9||g.sim.license,'Obtén la licencia en Servicios.');
 if(i){let id='job'+i;check(!g.sim.tries[id],'Vuelve a postularte mañana.');g.sim.tries[id]=1;
 if(attempt(jobOdds(i))<3){spend(30,1,'No te seleccionaron para '+jobs[i][0]+'. Conservas tu puesto anterior.');break}}
 g.v2.jobCity=g.city;g.v2.career=g.v2.raise=0;g.job=i;spend(30,1,'Nuevo empleo local de '+jobs[i][0]+'.');break;
 case 'shift':{
  check(g.worked!==day(),'Ya trabajaste hoy.');let job=jobs[g.job];
  check(g.energy>=18,'Descansa antes del turno.');check(clock()>=360&&clock()+job[3]*60<=1320,'Los turnos deben quedar entre las 06:00 y las 22:00.');
  stageShift3();planAdvance(g.v2.running.left);break}
 case 'course':pay(9);g.skill++;gain(11);spend(90,9,'Curso nocturno o diurno. Oficio +1.');break;
 case 'date':check(p.lastDate!==day(),'Ya tuvieron una cita hoy.');p.lastDate=day();check(!mate()||p===mate(),'Ya tienes una relación.');pay(6);p.love++;bond(p,0,{amor:12,atraccion:4});p.bond=Math.min(100,p.bond+12);p.memo='Una cita en el café.';spend(90,4,p.name+(p.love===2?' y tú forman una pareja.':' acepta una cita.'));break;
 case 'marry':pay(45);p.love=3;p.city=g.city;spend(120,0,'Matrimonio con '+p.name+'.');break;
 case 'child':{
  pay(35);let id=g.people.length;
  g.people.push({id,name:'Familiar '+(id-17)+' '+g.name.split(' ').pop(),born:day(),trait:pick(traits),like:pick(likes),goal:pick(goals),bond:70,city:g.city,kin:'Hijo/a',love:0,cash:0,weapon:0,job:'Estudiante',last:-1,home:'Hogar',memo:'Adopción familiar'});
  g.nextChild=day()+365;spend(180,0,'La familia adopta un bebé.');break}
 case 'will':g.will=i;spend(30,0,'Testamento a favor de '+p.name+'.');break;
 case 'hire':npcLife(p);pay(12);recruitV(p);spend(30,0,p.name+' acepta un sueldo diario de 5 PV.');break;
 case 'fire':check(p.crew&&!p.task,'Integrante ocupado.');giveBack21(p);if(p.assigned)g.fleet.push(p.assigned);p.assigned=0;p.crew=p.auto=false;p.job='Sin empleo';log('Finaliza el contrato de '+p.name+'.');break;
 case 'manage':p.auto=!p.auto;p.order=p.auto?1:0;log(p.name+(p.auto?' recibe un mandato diario.':' pasa a encargos manuales.'));break;
 case 'bed':pay(45);h.bed=true;spend(25,0,'Cama instalada. Descansas mejor en esta ciudad.');break;
 case 'mission':{
  check(!(g.restDay>day()),'El equipo está descansando.');
  check(free().includes(p),'Integrante ocupado.');pay([4,8,12][j]);metric21(p,{cost:[4,8,12][j]});p.task={type:j,end:g.t+[180,300,420][j]};spend(10,0,'Encargo delegado a '+p.name+'.');break}
 case 'cargo':{
  check(!(g.restDay>day()),'El equipo está descansando.');
  check(g.car&&free().length&&!crew().some(v=>[3,4].includes(v.task?.type)),'Necesitas vehículo y una persona disponibles.');
  const n=Math.min(g.stock,(g.car?boxes[g.car]:0));check(n>0,'Compra cajas en el mercado.');pay(distance(i)*2);g.stock-=n;let c=free()[0];c.task={type:3,end:g.t+distance(i)*60,dest:i,units:n};spend(10,0,c.name+' sale con '+n+' cajas hacia '+cities[i]+'.');break}
 case 'risk':{
  check(g.attempt!==day()+1,'Solo hay una oferta por día.');g.attempt=day()+1;let won=attempt(odds(16,66))>=3;
  if(won){reputation(4);add(30);g.rep+=2}g.wanted+=(rnd()*100<policing()?won?7:14:2);
  spend(150,12,won?'Encargo clandestino cumplido. Recibes 30 PV.':'El cliente cancela. Aumenta la atención policial.');break}
 case 'duel':check(g.health>0,'Necesitas atención.');startFight();break;
 case 'buy':pay(r.price*i);g.stock+=i;spend(15,1,'Compra de '+i+' cajas.');break;
 case 'sell':check(g.stock>0,'No tienes carga.');let n=g.stock;add(amt(r.price*.86*n));g.stock=0;spend(15,0,'Venta de '+n+' cajas.');break;
 case 'vehicle':check(!g.sim.lease,'Espera al fin del alquiler.');if(g.car)g.fleet.push(g.car);check(!crew().some(v=>[3,4].includes(v.task?.type)),'Vehículo en ruta.');pay(vehiclePrice[i]);g.car=i;g.v2.miles=0;g.v2.wear=0;g.v2.fuel=100;spend(60,0,'Nuevo vehículo. '+cars[i]+'.');break;
 case 'arm':pay([0,75,105,160][i]);g.weapon=i;spend(15,0,'Equipas '+gear[i]+'.');break;
 case 'give':[p.weapon,g.weapon]=[g.weapon,p.weapon];spend(5,0,'Intercambio de equipo con '+p.name+'.');break;
 case 'armor':pay(60);g.armor=1;spend(10,0,'Protección equipada.');break;
 case 'bet':{
  check(g.stress<80,'Límite de juego activo. Descansa o busca apoyo.');gambling();pay(5);g.stress+=12;let a=rnd(),win=i===0?a<.46:Math.floor(a*3)===i-1;
  let horse=['Centella','Lucero','Cobre'][Math.floor(a*3)];if(win)add(i===0?10:14);spend(i===0?15:45,1,(i?'Gana '+horse+'. ':'Mesa del club. ')+(win?'Cobras '+(i?14:10)+' PV.':'Pierdes 5 PV.'));break}
 case 'asset':pay(prices[i]);g.assets.push({name:types[i],kind:i,city:g.city,extra:0,floors:i===1?0:1,finish:0,open:true,last:0});g.rumor.push('Cambio de dueño en '+cities[g.city]+' · '+types[i]+'.');spend(60,3,'Adquieres '+types[i]+'.');break;
 case 'build':gain(25);pay(160);h.finish=day()+3;spend(45,0,'La nueva planta estará lista en tres días.');break;
 case 'extra':h.channel=false;if(!h.extra)pay(220);h.extra=h.extra?0:j;spend(60,2,'Nueva configuración de '+h.name+'.');break;
 case 'use':h.open=!h.open;log(h.name+(h.open?' vuelve a abrir.':' suspende la actividad.'));break;
 case 'issue':idx=i;break;
 default:throw Error('Acción no reconocida.');
 }
}
function distance(i){return 2+Math.abs(g.city-i)}
function home(){let urgent=actualAlerts().filter(x=>x.level<3);return (urgent.length?row(urgent.length+' avisos pendientes',urgent[0].msg,B('Resolver','tab 25')):'')+dailyPanel()}
function shift(){let j=jobs[g.job];return group(B('Ir a '+districts[jobPlaces[g.job]],'go '+jobPlaces[g.job]+' 0'),B('Permiso semanal','vacation'))+row(j[0],pv((j[2]+(g.v2.raise||0))*Math.sqrt(g.v2.prices))+' por '+j[3]+' h · Un turno diario entre las 06:00 y las 22:00.',B(g.worked===day()?'Turno completado':'Trabajar · '+j[3]+' h','shift',true,g.worked===day()),B('Adelantar semana','wait 10080'))}

function page(){
 const r=g.local[g.city];
 if(!locked()&&g.world.chat)return dialogue();
 if(g.death){
 let heirs=family().filter(p=>!p.departed&&age(p)>=18);
 return heading('Fin de una vida',g.name+' · '+age()+' años. La historia de Vesper continúa.')+note('El testamento designa a '+(g.people[g.will]?.name||'quien elijas')+'. El equipo se disuelve al cambiar de generación.')+(heirs.map(p=>row(p.name,(p.kin||'Cónyuge')+' · '+age(p)+' años.',B('Continuar con este familiar','heir '+p.id,true))).join('')||'<p>Sin familiares adultos disponibles. La dinastía ha terminado. Puedes exportar este archivo o volver a la portada.</p>');}
 if(g.battle){let f=g.battle;return contextBar3()+heading('Ronda '+f.turn+' · '+f.ap+' puntos',gear[g.weapon]+' · Alcance '+[1,2,1,3][g.weapon]+' · '+f.allies+' aliados en apoyo · Munición '+(g.world.ammo??12))+
 note(f.report)+row('Distancia · '+f.dist+' zonas','Rival '+f.foe+' de 45 · Tu salud '+g.health+' de 100. '+(f.cover?'Estás bajo cobertura.':''),B('Avanzar · 1','fight 0'),B('Atacar · 2','fight 1',true),B('Cubrirse · 1','fight 2'),B('Terminar ronda','fight 3'),B('Retirarse','fight 4'),B('Rendirse','fight 5'))}
 if(dilemmas[g.event])return incident();
 if(g.event==='court')return heading('El tribunal cita a '+g.name,'La presión policial alcanzó el límite. El tribunal ofrece dos sanciones alternativas.')+group(B('Pagar multa · 150 PV','choice 0',false,g.cash<150),B('Cumplir '+(g.v2.conditional>day()?28:14)+' días y perder empleo','choice 1'));
 if(g.event==='work')return heading('Una decisión en el trabajo','El supervisor ofrece dos horas pagadas o un curso de administración. El avance de tiempo se detuvo aquí.')+group(B('Horas extra · +24 PV y +15 de presión','choice 0'),B('Curso · +1 oficio','choice 1'));
 if(g.sentence>day()&&![8,9,10,21,26,36].includes(tab))return jailPage();
 switch(tab){
 case 0:return timeStrip()+home();
 case 35:return inventory21();
 case 36:return stats21();
 case 37:return projects21();
 case 38:return worker21();
 case 39:return society21();
 case 28:return wholesalePage();
 case 29:return employmentPage();
 case 30:return companies();
 case 31:return justicePage();
 case 32:return heading('Metas y reputación','Fija un objetivo para esta generación.')+ambitions()+group(B('Mi biografía','tab 22'));
 case 33:return countryReport();
 case 34:return clubPage();
 case 16:return careButtons()+medicalV()+wellness();
 case 17:return encounterBox()+gymPage();
 case 18:return skillPage();
 case 19:return encounterBox()+market();
 case 20:return directory();
 case 21:return planner();
 case 22:return recordPage();
 case 23:return vehiclePanel()+services();
 case 24:return finder();
 case 25:return notices();
 case 26:return heading('Diario personal','Últimos 120 sucesos.')+journal(120);
 case 27:return staffPage();
 case 11:return belongings();
 case 12:return financeV()+bank();
 case 13:return opportunities()+registry();
 case 14:return group(B('Justicia','tab 31'),B('Indicadores urbanos','tab 33'))+citizen();
 case 15:return historyPage();
 case 1:return atlas()+layerPanel()+(!nation?fold('Lugares en '+districts[spot<0?g.z:spot],venueList(spot<0?g.z:spot)):B('Guía local','tab 20'));
 case 2:return encounterBox()+(g.world.jobTip?row('Oferta por recomendación',jobs[g.world.jobTip.job][0]+' · '+jobs[g.world.jobTip.job][2]+' PV por turno.',B('Aceptar puesto','localjob')):'')+heading('Bolsa de empleo','Oficio '+g.skill+' · '+g.exp+' jornadas. Cada cuatro turnos mejoras un nivel. Los empleos de esta versión se mantienen al viajar.')+(g.job>=0?shift():'')+group(B('Curso · 90 min · 9 PV','course',true))+staffJobs();
 case 3:return contactMethods()+heading('La libreta','Retoma un diálogo o llama a tus contactos. Para una cita hacen falta interés mutuo y confianza. Para reclutar, 45 de confianza en persona.')+
 '<p class="tag">Aquí y ahora</p>'+around()+'<p class="tag">Otros contactos</p>'+g.people.filter(p=>!p.departed&&(p.bond||p.met)&&!present(p)&&!p.kin).map(contact).join('')+group(B('Cambiar de zona','tab 1'));
 case 4:return familyV()+heading('Familia y testamento','Generación '+g.gen+' · Beneficiario: '+(g.people[g.will]?.name||'familiar adulto que elijas al fallecer')+'.')+note('Tras dos citas y 75 de confianza puedes casarte en persona. La muerte es permanente. El familiar que elijas y el beneficiario de los bienes pueden ser distintos.')+
 family().filter(p=>!p.departed).map(p=>row(p.name,(p.kin||'Cónyuge')+' · '+age(p)+' años · '+p.home+' · Gustos: '+p.like,B('Designar heredero','will '+p.id,false,age(p)<18))).join('')+
 (mate()?.love===3?group(B('Adoptar · 35 PV','child',true,g.nextChild>day())):'')+clanFamily()+row('Dinastía',g.legacy.join(' • ')||'Primera generación.')+group(B('Ver contactos','tab 3'));
 case 5:return group(B('Casino y establo','tab 34'),B('Mayoristas','tab 28'))+group(B('Comprar lotes y revender','tab 19',true),B('Servicios de vehículos','tab 23'))+heading('Mercado de '+cities[g.city],'La cotización de cada región cambia al cierre del día. Puedes viajar con hasta '+boxes[g.car]+' cajas según tu transporte.')+row('Provisiones · '+g.stock+' cajas','Compra '+pv(r.price)+' · Reventa '+pv(r.price*.86)+' por caja.',B('Comprar 1','buy 1'),B('Comprar 5','buy 5'),B('Vender todas','sell',true))+
 row('Vehículo · '+cars[g.car],'Un vehículo activo. El anterior queda en Pertenencias.',...cars.map((c,i)=>i?B(c+' · '+pv(vehiclePrice[i]),'vehicle '+i,false,i===g.car):''))+
 row('Equipo · '+gear[g.weapon],'Al comprar reemplazas el arma equipada. Puedes intercambiarla con un recluta.',...gear.map((w,i)=>i?B(w+' · '+[0,75,105,160][i]+' PV','arm '+i,false,i===g.weapon):''),B('Protección · 60 PV','armor',false,g.armor===1))+
 (g.z===4?row('Club social · apuestas de 5 PV','Solo dinero ficticio. Mesa: 46 % de ganar 10 PV. Carreras: un caballo de tres gana 14 PV. Los premios incluyen tu apuesta.',B('Mesa','bet 0'),...['Centella','Lucero','Cobre'].map((v,i)=>B(v,'bet '+(i+1)))):row('Casino e hipódromo','Visita el club social para participar.',B('Ir a pie o en auto','go 4 0')));
 case 6:return housingPanel()+group(B('Cajas y gerencia','tab 30'),B('Personal legal','tab 29'))+heading('Patrimonio','Las viviendas ahorran alquiler en su ciudad. Los negocios activos cierran cuentas a medianoche. Un terreno necesita su primera planta para producir.')+
 g.assets.map((h,i)=>row(h.name+' · '+cities[h.city],h.floors+' plantas · Último resultado '+pv(h.last)+(h.finish?' · Obra en curso, '+(h.finish-day())+' días':'')+(h.extra?' · '+['','Tapadera','Laboratorio ficticio','Plantación ficticia'][h.extra]:''),!h.kind&&!h.bed?B('Instalar cama · 45 PV','bed '+i):'',B('Construir planta · 160 PV','build '+i,false,!!h.finish||h.floors>=5),h.kind?B(h.open?'Suspender':'Reabrir','use '+i):'',h.floors?(h.extra?B('Desactivar actividad','extra '+i+' 0'):['Tapadera','Laboratorio','Plantación'].map((n,j)=>B(n+' · 220 PV','extra '+i+' '+(j+1))).join('')):'')+propertyV(h,i)+propertyExtras(h,i)+propertyPage(h,i)).join('')+
 note('Las actividades clandestinas pueden aumentar la presión policial. Una obra tarda 3 días. Máximo 5 plantas.')+group(B('Más negocios en la guía','tab 20'))+types.slice(0,9).map((v,i)=>row(v,i>1?'Margen diario de referencia de '+pv(rents[i])+', sujeto a la demanda.':i?'Parcela libre para construir.':'Vivienda personal.',B('Comprar · '+pv(prices[i]),'asset '+i))).join('');
 case 7:return operations()+group(B('Presión y expedientes','tab 31'),B('Administrar personal','tab 27'))+heading('La organización',r.boss+' tiene '+r.power+' puntos de influencia en esta región. Tu reputación es '+g.rep+'.')+
 row('Encargo individual','Una oferta al día. '+odds(16,66).pct+' % de cobrar 30 PV. Sube la presión policial. A los 60 interviene el tribunal.',B('Aceptar · 2 h 30','risk',true,g.attempt===day()+1),B('Disputa táctica · riesgo de muerte','duel'))+
 row('Equipo · '+crew().length,'Salario inicial de 5 PV diarios. Delegar a diario autoriza un reparto o custodia por día con anticipo de hasta 8 PV. La confianza mejora sus probabilidades. Los anticipos de encargos son 4, 8 o 12 PV. Deuda de nómina: '+pv(g.debt)+'.',B('Buscar reclutas','tab 3'),B('Inventarios','tab 35'))+
 crew().map(p=>row(p.name,gear[p.weapon]+' · '+(p.task?'En misión, quedan '+(p.task.end-g.t)+' min.':'Disponible.'),p.task?'':teamjobs.map((n,j)=>B(n+' · '+[3,5,7][j]+' h','mission '+p.id+' '+j)).join('')+B(p.auto?'Suspender mandato':'Delegar a diario','manage '+p.id)+B('Intercambiar arma','give '+p.id)+B('Despedir','fire '+p.id)+link21(p))).join('')+
 row('Despacho de provisiones','La flota lleva hasta '+(g.car?boxes[g.car]:0)+' cajas. Requiere un recluta libre y vehículo. Se cobra el precio de destino al llegar.',...cities.map((c,i)=>i===g.city?'':B(c+' · costo '+pv(distance(i)*2),'cargo '+i)));
 case 8:{
 let issue=g.news[idx];return '<div class="issue"><div class="tag">República de Vesper</div><h2>El Heraldo</h2><small>Edición nacional · '+(issue?esc(fmtDate(issue.d)):'Diario')+'</small></div>'+
 (issue?issue.notes.map(n=>'<p class="article">'+esc(n)+'</p>').join('')+group(B('Edición anterior','issue '+(idx+1),false,!g.news[idx+1]),B('Más reciente','issue '+(idx-1),false,!idx),B('Último especial','issue '+g.news.findIndex(n=>n.weekly),false,!g.news.some(n=>n.weekly))):note('La primera edición estará disponible al cerrar el día.'))+
 digest()+group(B(g.world.club?'Suscripción activa':'Suscribirse · 2 PV','newspaper',false,!!g.world.club))+row('Hemeroteca','Se conservan las últimas 1.826 ediciones. Cada domingo se incluye el resumen semanal.')}
 case 9:return planner();
 case 10:return settings()+heading('Archivo de la dinastía','El navegador guarda los cambios automáticamente en este equipo. Exporta una copia antes de mover la carpeta, cambiar de navegador o borrar sus datos.')+files()+
 row('Objetivos libres','Puedes alcanzar varias metas en la misma vida.')+
 [['Primer sueldo',g.exp>0],['Un hogar',g.assets.some(h=>!h.kind)],['Negocio propio',g.assets.some(h=>h.kind>=2)],['Familia',family().length>0],['Equipo de tres',crew().length>=3],['Dos ciudades',new Set(g.assets.map(h=>h.city)).size>=2],['Segunda generación',g.gen>1]].map(a=>'<p>'+(a[1]?'✓ ':'○ ')+a[0]+'</p>').join('')+
 row('Mundo Vivo','Los precios y personajes son ficticios. Las actividades simuladas no utilizan dinero real. No hay conexión externa obligatoria.');
 }
}
function journal(n){return g.log.slice(0,n).map(([t,s])=>'<p><small>'+esc(t)+'</small>'+esc(s)+'</p>').join('')}
function files(){return installPanel()+group(B('Exportar copia','export'),B('Importar copia','import'),B('Volver a portada','home'))}
function render(){
 if(!storageReady){$('main').innerHTML='<section class="box"><h2>Cargando partidas…</h2></section>';return}
 const saved=!g&&load();const mapped=updateCity3();
 if(!g){$('main').innerHTML=`<header><span class="tag" style="margin:0">República de Vesper</span><small>Vesper 3.0 · Ciudad viva</small></header>
 <div class="front"><section><div class="tag">Latinoamérica &nbsp; / &nbsp; 1990</div><h1>Imperio<br><em>Criminal</em></h1><p>Tienes 18 años. Elige tu origen y decide cómo ganarte la vida. El mercado ofrece turnos de doce pesos. En la plaza, alguien busca trabajo como tú. ¿Qué quedará de tus decisiones cuando tus hijos tomen el relevo?</p></section>
 <section class="box"><div class="tag">Archivo civil &nbsp; / &nbsp; ${slot}</div>${slots()}${installPanel()}${saved?'<h3>'+esc(saved.name)+'</h3>'+B('Continuar partida','load',true)+'<details><summary>Crear otra partida</summary>':''}
 <h3>Primera generación</h3><p class="sub">18 años · Elige tu punto de partida</p>
 <form id="start"><label>Nombre y apellido<input id="name" maxlength="42" required placeholder="Nombre del personaje" autocomplete="off"></label>
 ${creationPanel()}
 <button class="hot">Comenzar en 1990 &nbsp; →</button></form>${saved?'</details>':''}${group(B('Importar partida','import'),saved?B('Exportar copia','export'):'')}</section></div><footer>Simulador de vida y estrategia &nbsp; / &nbsp; Un jugador <span>Guardado local</span></footer>`;return}
 if(!mapped)$('main').innerHTML=(ready3?action3('Volver a la ciudad','map'):'')+dashboard();
 let popup=document.querySelector('#estimate');if(popup){popup.showModal();popup.addEventListener('cancel',()=>delete g.sim.previewIndex)}
 attachAtlas();let lines=document.querySelector('.lines');if(lines)lines.scrollTop=lines.scrollHeight;
}

function exported(){
 let state=g||load();if(!state){say('No hay una partida para exportar.');return;}
 let blob=new Blob([JSON.stringify(state)],{type:'application/json'}),link=document.createElement('a');
 link.href=URL.createObjectURL(blob);link.download='Vesper_G'+state.gen+'_Dia'+Math.floor(state.t/DAY)+'.json';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
$('importer').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value='';let before=g;
 try{
 check(file.size<24000000,'Archivo demasiado grande.');let state=JSON.parse(await file.text());valid(state);
 if((g||load()||ramSlots[slot]?.damaged)&&!confirm('La copia reemplazará el guardado actual. ¿Continuar?'))return;
 if(!state.schema){state=migrate3(state);if(!state)return}safeState(state);save();say('Copia importada.');
 }catch(err){g=before;render();say('No se pudo importar la copia.')}
}
document.addEventListener('submit',e=>{
 e.preventDefault();

 if(e.target.id==='lookup'){run('find');return}

 if(e.target.id!=='start'||!storageReady)return;let name=$('name').value.trim();if(!name){say('Escribe un nombre.');return}
 if((load()||ramSlots[slot]?.damaged)&&!confirm('Se reemplazará tu partida actual. ¿Crear una nueva?'))return;
 create(name,0);createProfile();trail=[];save();render();window.scrollTo(0,0)
});
expandCatalog();catalog();extraTabs();extraEvents();Object.assign(dilemmas,cityStories);render();Promise.all([initStorage(),readOld3()]).then(()=>{if(!g&&!$('name')?.value)render();return restore()});startPWA();
