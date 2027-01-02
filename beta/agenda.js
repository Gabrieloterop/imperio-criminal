'use strict';
const acts=['Desayunar o comer','Higiene','Trabajar','Entrenar','Estudiar','Familia y amigos','Dormir','Buscar empleo','Revisar negocios','Diversión','Atención médica','Trabajar en prisión','Leer en prisión','Beber agua','Usar baño','Comprar provisiones','Visitar a la familia','Comedor comunitario','Administrar pedidos'];
const templates=['Supervivencia','Buscar empleo','Trabajo','Estudios','Comercio','Dirección','Deporte','Familia','Organización','Prisión','Vacaciones'];
const homeTypes=['Banco de plaza','Albergue','Pensión','Hostal','Apartamento de alquiler','Cuarto privado','Casa humilde','Casa familiar','Apartamento de lujo','Quinta','Finca','Mansión','Residencia privada'];
const housingPrice=[0,0,2,5,12,450,950,1900,3500,5500,8200,15500,28000];
const ownHouse=()=>g.assets.find(h=>!h.kind&&h.city===g.city&&h.floors);
const inJail=()=>g.sentence>day();
function defaultPlan(t){
 const weekdays=31,all=127,rest=96;
 let list=[[365,1],[410,0],[720,0],[1120,5],[1180,0],[1280,6]];
 const types=[[7,3],[7,4],[2,9],[4,4],[18,8],[8,4],[3,3],[2,16],[8,18],[11,12],[9,5]];
 list.push([500,types[t][0],weekdays],[1040,types[t][1],weekdays],[525,9,rest],[840,16,rest]);
 if([0,1,2,7].includes(t))list.find(x=>x[0]===720)[0]=950;
 return list.map(([at,kind,days=all])=>({at,kind,days})).sort((a,b)=>a.at-b.at)
}
function placeNow(){return atVenue()?g.sim.place:-1}
function homeSite(){return ownHouse()||g.sim.shared!=null?36:[0,37,36,38,38][g.sim.bed]}
function insideHome(){return placeNow()===36&&(ownHouse()||g.sim.shared!=null||g.v2.roomUntil>g.t&&g.v2.roomCity===g.city||g.freeRoom>day())}
function housingEquipment(type){return insideHome()&&ownHouse()?.rooms?.some(r=>r.type===type&&r.equipped)}
function eligiblePlace(k,i){
 let s=placeNow(),home=insideHome(),jailed=inJail();
 if(jailed)return '';
 const clinic=[18,65,53,67].includes(s);
 if(k==='wash'&&!i&&!(home||[1,3,18,35,37,38,41,42,66].includes(s)))return 'Visita un baño público, comedor o alojamiento.';
 if(k==='wash'&&i&&!(home||s===37||s===38&&g.v2.roomUntil>g.t&&g.v2.roomCity===g.city||s===1&&g.sim.gym>day()))return 'Necesitas alojamiento, albergue o un pase de gimnasio.';
 if(k==='sleep'&&!(s===homeSite()||s<0&&g.z===0&&homeSite()===0))return 'Primero ve a '+venues[homeSite()][0]+'.';
 if(k==='soup'&&![3,66].includes(s))return 'Visita un comedor comunitario.';
 if((k==='meal'||k==='eat'&&!g.food)&&![3,8,13,35,41,66].includes(s))return 'Visita un lugar que sirva comida o usa raciones.';
 if(k==='invite'&&!home||k==='train'&&i===7&&!home)return 'Debes estar en tu vivienda.';
 if(k==='kitchen'&&i>0&&!housingEquipment(5))return 'Necesitas una cocina equipada en tu hogar.';
 if(k==='kitchen'&&!i&&![7,13].includes(s))return 'Compra ingredientes en la feria o el supermercado.';
 if((k==='clinic'||k==='help'||k==='therapy')&&!clinic)return 'Visita la clínica o el centro de rehabilitación.';
 if(k==='drink'&&!(s===43||home||[3,37,66,1,41].includes(s)))return 'Visita la fuente, un comedor o tu alojamiento.';
 if(k==='shift'&&g.job>=0&&(g.city!==g.v2.jobCity||g.z!==jobPlaces[g.job]))return 'Tu turno es en '+districts[jobPlaces[g.job]]+', '+cities[g.v2.jobCity]+'.';
 if(k==='train'&&i<4&&placeNow()>0)return 'Sal a la plaza para entrenar.';
 return ''
}
function careButtons(){
 let a=g.sim,s=placeNow(),v=g.v2;
 const link=(label,action,id,why)=>why?B('Ir a '+venues[id][0],'enter '+id,false,!isOpen(id,(clock()+(venues[id][1]===g.z?5:25))%1440)):B(label,action,true);
 return group(link('Agua gratis','drink',43,eligiblePlace('drink')),link('Comedor gratis','soup',isOpen(3)?3:66,eligiblePlace('soup')),link('Baño','wash 0',42,eligiblePlace('wash',0)),link('Ducha','wash 1',37,eligiblePlace('wash',1)),link('Dormir · '+pv(roomCost()),'sleep',homeSite(),eligiblePlace('sleep')),g.food?B('Usar ración','eat'):'',B('Clínica','enter 18'))+
 (s===36&&!insideHome()?B('Alquilar habitación 24 h · 2 PV','rentDay'):'')+
 (s===13||s===7?B('Comprar ingredientes','kitchen 0'):B('Supermercado','enter 13',false,!isOpen(13)))+
 (ownHouse()?B('Ir a mi vivienda','enter 36'):'')
}
function autoSpec(k){
 const a=g.sim,v=g.v2,n=a.needs,jailed=inJail(),reserve=v.reserve;
 let site=-1,dur=30,cost=0,z=g.z,reason='',job=g.job,bed=a.bed;
 if(jailed&&![0,1,4,5,6,11,12,13,14].includes(k))k=12;
 if(jailed){dur=k===6?480:k===11?240:40}
 else switch(k){
 case 0:case 17:
  if(k===0&&g.food){dur=20;break}
  site=clock()>=360&&clock()<1250?3:66;dur=40;if(g.meal===day()){cost=.8;dur=20}
  break;
 case 1:site=ownHouse()?36:37;dur=20;break;
 case 2:
  if(job<0)return autoSpec(7);if(v.vacation>day())return autoSpec(9);
  if(g.worked===day()||g.city!==v.jobCity||g.energy<18)reason='Turno no disponible en esta ciudad o falta energía';
  z=jobPlaces[job];dur=jobs[job][3]*60;break;
 case 3:site=0;dur=35;if(g.energy<20||a.injury>day()||g.sick>day())reason='Entrenamiento suspendido por salud';break;
 case 4:dur=60;break;
 case 5:case 16:site=ownHouse()?36:0;dur=45;break;
 case 6:site=homeSite();cost=roomCost();if(cost>g.cash-reserve){site=37;cost=0;bed=1}dur=480;break;
 case 7:if(g.job>=0)return autoSpec(2);site=15;break;
 case 8:case 18:dur=45;break;
 case 9:site=0;dur=60;break;
 case 10:site=18;dur=90;cost=18;break;
 case 11:case 12:reason='Solo durante una condena';break;
 case 13:site=43;dur=5;break;
 case 14:site=42;dur=5;break;
 case 15:site=13;cost=3;dur=20;break;
 }
 if(site>=0)z=venues[site][1];
 let travel=jailed?0:z!==g.z?25:site>=0&&site!==placeNow()?5:0;
 if(/tormenta/i.test(g.world.weather)&&travel>5)travel+=10;
 if(site>=0&&!isOpen(site,(clock()+travel)%DAY))reason=venues[site][0]+' está cerrado';
 if(k===2&&!jailed&&(clock()+travel<360||clock()+travel+dur>1320))reason='El turno debe quedar entre 06:00 y 22:00';
 if(cost>0&&cost+reserve>g.cash)reason='Presupuesto reservado';
 return {k,z,site,travel,dur,cost,job,reason,jailed,bed,city:g.city}
}
function workPay(){
 let v=g.v2;check(g.job>=0&&g.worked!==day(),'Turno no disponible.');
 g.worked=day();gain(jobSkill[g.job]);reputation(2);g.exp++;v.career++;
 if(g.exp%4===0)g.skill++;
 if(v.career%20===0){v.raise=(v.raise||0)+1;noticeV('Ascenso en '+jobs[g.job][0]+' · +1 PV por turno.',4,2)}
 const wage=amt((jobs[g.job][2]+(v.raise||0))*Math.sqrt(v.prices));add(wage,'Salario · '+jobs[g.job][0],0);
 log('Turno de '+jobs[g.job][0]+' · '+pv(wage));return wage
}
function finishAuto(t){
 let a=g.sim,n=a.needs,v=g.v2;
 if(t.city!==g.city||inJail()!==t.jailed||t.cost&&t.cost+(t.manual?0:v.reserve)>g.cash){log('Se canceló '+acts[t.k]+' por cambios durante el día.');return}
 if(t.cost)pay(t.cost);
 switch(t.k){
 case 0:case 17:if(!t.jailed){if(t.site<0&&g.food)g.food--;else if(!t.cost)g.meal=day()}
 n[0]=clip(n[0]+(t.cost?45:82));n[7]=90;g.energy=clip(g.energy+8);break;
 case 1:n[2]=98;n[3]=98;break;
 case 2:if(t.job!==g.job||g.worked===day())return;workPay();g.energy=clip(g.energy-20);break;
 case 3:gain(5);metric21(null,{sports:1});a.ledger.training++;a.condition=clip(a.condition+2);g.energy=clip(g.energy-11);n[2]=clip(n[2]-10);break;
 case 4:case 12:gain(a.study??11,3);g.skill+=t.k===12?1:0;break;
 case 5:case 16:n[6]=95;let p=family().find(x=>x.city===g.city)||g.people.find(x=>x.met&&!x.departed&&x.city===g.city);if(p){bond(p,2,{amistad:1});p.shared=day()}break;
 case 6:let recovered=t.jailed?48:t.site===36&&ownHouse()?Math.min(100,65+ownHouse().floors*4+(ownHouse().bed?20:0)):beds[t.bed][2];if(t.site===0&&/lluvia|tormenta/i.test(g.world.weather)){recovered=12;g.health=clip(g.health-3)}
 g.energy=clip(g.energy+recovered);a.slept=day();n[4]=clip(recovered+10);n[8]=clip(n[8]+(t.site===0?-12:10));g.stress=clip(g.stress-12);if(n[0]>10)g.health=clip(g.health+4);if(t.cost){v.roomUntil=g.t+960;v.roomCity=g.city}break;
 case 7:g.job=0;v.jobCity=g.city;v.career=v.raise=0;noticeV('Te contrataron como ayudante.',4,2);break;
 case 8:case 18:gain(21);if(t.k===18){let x=v.repeat.find(x=>x.due<=day()+1);if(x&&!reserveOrder3(x))noticeV('Faltan existencias para un contrato de '+products[x.id][0],2,28)}for(let h of g.assets)if(h.biz)h.biz.repute=clip(h.biz.repute+1);break;
 case 9:n[5]=97;g.stress=clip(g.stress-9);break;
 case 10:g.health=100;g.sick=0;a.injury=0;break;
 case 11:add(4);v.conduct=clip(v.conduct+5);break;
 case 13:n[7]=100;break;
 case 14:n[3]=100;break;
 case 15:g.food+=3;break;
 }
 v.count++;log('Rutina · '+acts[t.k]+(t.cost?' · '+pv(t.cost):''))
}
function nextPlan(after=g.t){
 let v=g.v2,best;
 for(let f=0;f<8;f++){
  let d=Math.floor(after/DAY)+f;
  for(let x of v.plan){
   let when=d*DAY+x.at;
   if(!(x.days&(1<<(d%7)))||when<after||when<=v.lastPlan)continue;
   if(!best||when<best.when)best={...x,when};
  }
  if(best)return best
 }
}
function autoNeed(){
 let a=g.sim,n=a.needs,v=g.v2;
 if(!v.mode||inJail())return -1;
 if(g.health<35&&g.cash>=18+v.reserve)return 10;
 if(g.energy<v.rest&&a.slept!==day())return 6;
 if(n[0]<v.food&&(g.meal!==day()||g.cash>=v.reserve+.8||g.food))return 0;
 if(n[7]<28)return 13;
 if(n[3]<22)return 14;
 if(n[2]<30)return 1;
 if(v.mode===3&&g.food<1&&g.cash>=v.reserve+3&&clock()>420&&clock()<1250)return 15;
 return -1
}
function planAdvance(minutes,live3=false){
 let v=g.v2,begin=g.t,until=begin+minutes,cash=g.cash,exp=g.exp,net=g.sim.ledger.net,xp=g.sim.xp,calm=g.wanted;
 v.flows={in:0,out:0};v.count=0;v.pause='';v.resume=0;v.omitted=[];
 let guard=0;
 while(g.t<until&&!locked()&&!v.pause){
  if(g.plus.goal&&g.cash>=g.plus.goal){noticeV('Meta de efectivo alcanzada · '+pv(g.plus.goal),0,9);g.plus.goal=0;break}
  check(++guard<90000,'La agenda no avanzó.');
  if(g.route3){tick(Math.min(until-g.t,g.route3.left));continue}
  if(v.running){
   const t=v.running;
   let before=g.t,step=Math.min(until-g.t,t.left,DAY-clock(),t.travel||DAY);
   tick(step);t.left-=g.t-before;
   if(t.travel){t.travel-=g.t-before;if(!t.travel&&!inJail()&&t.city===g.city){delete g.lastDoor3;g.node3=null;g.z=t.z;g.sim.place=t.site}}
   if(t.left<=0){v.running=null;if(!g.death)finishAuto(t)}
   continue
  }
  const scheduled=v.mode>=2?nextPlan():null;
  let now=scheduled?.when===g.t;
  let task=now?scheduled.kind:autoNeed();
  if(now)v.lastPlan=scheduled.when;
  if(task>=0){
   let t=autoSpec(task);
   if(t.reason){if(now)put(v.omitted,acts[task]+' · '+t.reason,8)}
   else if(now||!scheduled||g.t+t.travel+t.dur<=scheduled.when||task===6){
    v.running={...t,duration3:t.travel,left:t.travel+t.dur};
    if(!t.travel&&!t.jailed&&(t.site>=0||t.k===2)){delete g.lastDoor3;g.node3=null;g.z=t.z;g.sim.place=t.site}
    if(t.travel){g.energy=clip(g.energy-1);log('En camino a '+(venues[t.site]?.[0]||districts[t.z])+' · '+t.travel+' min')}
    if(t.k===6)g.sim.slept=day();
    for(let s=nextPlan(g.t+1);s&&s.when<g.t+v.running.left;s=nextPlan(s.when+1))put(v.omitted,acts[s.kind]+' coincidió con '+acts[t.k],8);
    continue
   }
  }
  let limit=now?nextPlan()?.when:scheduled?.when;
  tick(Math.min(until-g.t,limit==null?DAY:limit-g.t,DAY-clock(),v.mode?60-clock()%60:DAY))
 }
 v.resume=until>g.t?until:0;
 v.report={income:v.flows.in,expense:v.flows.out,begin,end:g.t,cash:amt(g.cash-cash),xp:g.sim.xp-xp,turns:g.exp-exp,net:amt(g.sim.ledger.net-net),attention:g.wanted-calm,count:v.count,reason:v.pause|| (locked()?'Decisión pendiente':'')};
 delete v.flows;if(!live3)log('Avance de '+(g.t-begin)+' min · '+v.count+' actividades · Saldo '+pv(g.cash-cash));
 if(!locked())tab=0
}
const hourStr=m=>String(Math.floor(m%DAY/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
function timeStrip(){
 let v=g.v2,x=nextPlan(),r=v.report;
 return '<div class="today">'+(v.running?'<b>En curso · '+acts[v.running.k]+' · '+v.running.left+' min</b>':v.mode>=2&&x?'<small>Próxima actividad · '+esc(namesDays[Math.floor(x.when/DAY)%7])+' '+hourStr(x.when)+'</small><h3>'+(x.kind===7&&g.job>=0?'Trabajar':acts[x.kind])+'</h3>':'<b>'+['Control manual','Necesidades asistidas','Sin actividades','Sin actividades'][v.mode]+'</b>')+
 group(B(v.resume>g.t?'Reanudar avance':'Continuar rutina','follow',true),B('+1 h','wait 60'),B('+1 día','wait 1440'),B('Semana','wait 10080'),B('Agenda','tab 9'))+'</div>'+
 (r?fold('Último avance · '+pv(r.cash)+' · '+r.turns+' turnos',note(fmtDate(Math.floor(r.begin/DAY))+' '+hourStr(r.begin)+' → '+fmtDate(Math.floor(r.end/DAY))+' '+hourStr(r.end)+' · Ingresos '+pv(r.income||0)+' · Gastos '+pv(r.expense||0)+' · '+r.count+' acciones · '+r.xp+' XP · Margen comercial '+pv(r.net)+' · Cambio de presión '+r.attention+' · '+r.reason)+(v.omitted||[]).map(esc).join('<br>')):'')
}
function planner(){
 let v=g.v2;
 return heading('Tu semana','Los horarios incluyen el trayecto. Las actividades que coinciden se omiten. Una acción manual cancela la tarea en curso sin cobrar su recompensa.')+
 timeStrip()+longPanel21()+group(...[30,360,1440-clock(),43200,525600].map((n,i)=>B(['30 min','6 horas','Medianoche','30 días','365 días'][i],'wait '+n)),B('Próxima actividad','untilNext'),B('Hasta decisión · máx. 1 año','nextEvent'))+
 fold('Asistencia y prioridades',selectBox('assist','Control',['Manual','Solo necesidades','Agenda y necesidades','Agenda y provisiones'],v.mode)+
 '<div class="fields">'+numField('minFood','Comer por debajo de',v.food,5,65)+numField('minSleep','Dormir bajo',v.rest,5,60)+numField('keep','Reserva de efectivo',v.reserve,0,1000000)+selectBox('study','Estudiar',skills,g.sim.study??11)+'</div>'+
 ['Salud','Finanzas','Familia'].map((s,i)=>selectBox('pause'+i,s,['Registrar','Pausar avance'],+v.pauses[i])).join('')+B('Guardar preferencias','assistSave',true))+
 fold('Usar una plantilla',selectBox('template','Reemplazar semana',templates,v.template)+B('Aplicar plantilla','scheduleReset'))+
 fold('Programar una actividad',selectBox('kind','Actividad',acts,2)+'<label>Hora<input id="atTime" type="time" value="08:00"></label><div class="week">'+namesDays.map((s,i)=>'<label><input type="checkbox" id="week'+i+'" '+(i<5?'checked':'')+'>'+s.slice(0,3)+'</label>').join('')+'</div>'+B('Agregar a mi semana','scheduleAdd',true))+
 v.plan.map((x,i)=>row(hourStr(x.at)+' · '+acts[x.kind],x.days===127?'Todos los días':namesDays.filter((s,j)=>x.days&(1<<j)).map(s=>s.slice(0,3)).join(' · '),B('Quitar','scheduleDel '+i))).join('')
}
function planAction(k,i){
 let v=g.v2;
 switch(k){
 case 'wait':planAdvance(i);break;
 case 'nextEvent':planAdvance(525600);v.resume=0;break;
 case 'untilNext':{let x=nextPlan(g.t+1);check(x,'Agenda vacía');planAdvance(x.when-g.t);break}
 case 'follow':{let x=nextPlan(),n=v.running?.left||(x&&v.mode>=2?x.when-g.t+1:60);planAdvance(v.resume>g.t?v.resume-g.t:n);if(!locked()&&!v.pause&&v.running&&n===x?.when-v.report.begin+1)planAdvance(v.running.left);break}
 case 'assistSave':v.mode=valOf('assist');g.auto=!!v.mode;v.reserve=valOf('keep');v.food=valOf('minFood');v.rest=valOf('minSleep');g.sim.study=valOf('study');v.pauses=v.pauses.map((_,j)=>!!valOf('pause'+j));check(v.food>=5&&v.food<=65&&v.rest>=5&&v.rest<=60&&v.reserve>=0&&v.reserve<=1e6,'Revisa los límites.');log('Preferencias guardadas.');break;
 case 'auto':g.auto=!g.auto;v.mode=g.auto?2:0;v.running=null;break;
 case 'scheduleReset':v.template=valOf('template');v.plan=defaultPlan(v.template);v.mode=2;g.auto=true;delete v.lastPlan;log('Nueva semana · '+templates[v.template]);break;
 case 'scheduleDel':v.plan.splice(i,1);break;
 case 'scheduleAdd':{
 let days=namesDays.reduce((sum,s,j)=>sum+($( 'week'+j).checked?1<<j:0),0),[h,m]=$('atTime').value.split(':').map(Number),at=h*60+m;
 check(days&&Number.isInteger(at)&&at>=0&&at<DAY&&v.plan.length<100&&!v.plan.some(x=>x.at===at&&(x.days&days)),'Selecciona días y una hora libre.');
 v.plan.push({at,days,kind:valOf('kind')});v.plan.sort((x,y)=>x.at-y.at);log('Nueva actividad programada.');break
 }
 case 'drink':check(!eligiblePlace('drink'),eligiblePlace('drink'));g.sim.needs[7]=100;spend(5,0,'Bebes agua.');break;
 case 'rentDay':check(placeNow()===36,'Visita la pensión.');pay(2);v.roomUntil=g.t+DAY;v.roomCity=g.city;g.sim.bed=2;spend(10,0,'Habitación reservada.');break;
 default:return false
 }
 return true
}
