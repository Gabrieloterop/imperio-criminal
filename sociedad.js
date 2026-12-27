'use strict';
const metricNames=['Ubicación','Prosperidad','Desempleo','Pobreza','Criminalidad','Presencia policial','Corrupción','Dependencia','Salud pública','Educación','Seguridad','Comercio','Infraestructura','Productividad','Estabilidad','Vivienda','Influencia','Transporte','Mis propiedades','Pendientes'];
const levelNames=['Crítica','Importante','Pendiente','Información','Logro','Historial'];
function noticeV(msg,level=3,to=25,stop=-1){
 let v=g.v2;put(v.alerts,{msg,level,to,d:day(),due:day(),city:g.city,z:g.z},80);
 if(level===0||v.pauses[stop])v.pause=msg;
 log(msg)
}
function actualAlerts(){return g.v2.alerts.filter(x=>x.due<=day()&&!x.read)}
function notices(){
 let v=g.v2;
 let todo=g.people.filter(p=>!p.departed&&(p.appointment||p.promise)).map(p=>row(p.name,p.promise?'Promesa hasta '+fmtDate(p.promise):'Club a las 17 h · '+fmtDate(p.appointment),B('Conversar','talk '+p.id))).join('');
 for(let p of staff21())if(p.employee?.owed||p.unit.wear>=90||sales21(p)&&!load21(p)&&!p.unit.source&&(!p.crew||p.order===5))todo+=row(p.name,p.employee?.owed?'Sueldo pendiente · '+pv(p.employee.owed):p.unit.wear>=90?'Equipo desgastado':'Falta entregar mercancía',B('Resolver','worker21 '+p.id,true));
 if(g.plus.returns.length)todo+=row('Mercancía devuelta',g.plus.returns.length+' lotes por recoger',B('Inventarios','tab 35'));
 if(g.sim.contract)todo+=row('Pedido comercial','Vence '+fmtDate(g.sim.contract.end),B('Entregar','tab 19'));
 if(g.world.birth)todo+=row('Nacimiento previsto',fmtDate(g.world.birth),B('Ver familia','tab 4'));
 for(let x of v.repeat)todo+=row('Suministro semanal',fmtDate(x.due)+' · '+products[x.id][0]+' × '+x.n,B('Contrato','tab 28'));
 return heading('Avisos y pendientes',actualAlerts().length+' sin leer · '+g.world.mail.length+' recados')+
 group(B('Leer todos','alertRead'),B('Agenda','tab 9'))+(todo?fold('Compromisos',todo,true):'')+
 group(...['Todos',...levelNames].map((s,i)=>B(s,'alertFilter '+i,i===v.filter?2:0)))+
 v.alerts.map((x,i)=>!x.read&&x.due<=day()&&(!v.filter||x.level===v.filter-1)?row(levelNames[x.level]+' · '+fmtDate(x.d),x.msg,B('Revisar','alertOpen '+i),B('Mañana','alertDelay '+i),B('Archivar','alertClose '+i)):'').join('')+
 fold('Archivo',v.alerts.filter(x=>x.read||x.due>day()).map(x=>row(fmtDate(x.d),x.msg)).join(''))+mailbox()
}
function indicators(c,z){
 let r=g.local[c],b=r.blocks[z],w=b.wealth,u=b.use,s=b.disorder,aid=b.aid,jobs=g.assets.filter(h=>h.city===c&&h.open&&(venues[h.site]?.[1]??1)===z).length;
 let crime=52-w*.45+u*.35+s*.4+g.world.rivals[c].areas;
 return [0,w,41-w*.41+u*.3-jobs,62-w*.62+u*.31,crime,10+w*.68+b.pressure,48-w*.33+crime*.16,u,85-u*.68+aid,b.school,100-crime,r.demand*.46+w*.45-u*.25,b.infra,42+w*.65-u*.55,72-u*.45-s*.45+w*.15,25+w*.65-u*.1,g.world.influence*.5+jobs*8,20+b.infra*.8,jobs,g.v2.alerts.filter(x=>!x.read&&c===x.city&&z===x.z).length].map(x=>Math.round(clip(x)))
}
function mapValue(big,i){
 let k=g.v2.layer;if(!k)return '';
 if(!big)return indicators(g.city,i)[k];
 let sum=districts.reduce((n,_,z)=>n+indicators(i,z)[k],0);return k>=18?sum:Math.round(sum/6)
}
function layerPanel(){
 let c=nation&&spot>=0?spot:g.city,z=!nation&&spot>=0?spot:g.z;
 return fold('Capa del mapa · '+metricNames[g.v2.layer],selectBox('layer','Indicador',metricNames,g.v2.layer)+B('Aplicar','layerSet')+note('Cada punto muestra el valor del barrio o el promedio de la ciudad. Propiedades y pendientes muestran cantidades.'))+
 fold('Observatorio · '+cities[c],districts.map((n,i)=>fold(n,indicators(c,i).map((v,j)=>j?'<div class="row"><span>'+metricNames[j]+'</span><b>'+v+(j<18?' %':'')+'</b></div>':'').join(''),i===z)).join(''))
}
function policing(c=g.city,z=g.z){let a=indicators(c,z);return Math.max(2,Math.min(90,Math.round(2+a[1]*.08+a[5]*.12+g.wanted*.2-diff(2)/2)))}
function impactSale(l,n,c,z=c===g.city?g.z:1){
 let b=g.local[c].blocks[z];if(!products[l.id][4])return;
 if(l.id>=156||l.id===14){
 let harm=Math.min(16,n*(1+l.quality*.35)*.65);
 b.use=clip(b.use+harm);b.damage=clip(b.damage+harm);b.disorder=clip(b.disorder+harm*(l.id%5===3?2:.5));
 b.effect=effects[(l.id-156+150)%5];
 }
 if(rnd()*100<policing(c,z)){g.wanted+=6;g.v2.evidence=clip(g.v2.evidence+3);b.pressure=clip(b.pressure+4)}
}
function regionDay(d,notes){
 let v=g.v2,w=g.world;
 for(let [c,r] of g.local.entries()){
 let burden=0;
 for(let [z,b] of r.blocks.entries()){
  let prev=b.wealth;
  b.use=clip(b.use-(b.use>4?.05:0)-b.aid*.004);
  b.disorder=clip(b.disorder*.97);b.pressure=clip(b.pressure*.88);b.aid=clip(b.aid*.985);
  b.wealth=clip(prev+(48-prev)*.0007+(r.demand-100)*.0005-Math.max(0,b.use-10)*.004+b.aid*.009);
  burden+=b.use;
  if(b.damage>=5){notes.push(cities[c]+' · '+districts[z]+' reporta '+b.effect.toLowerCase()+'. Dependencia '+Math.round(b.use)+' %. La clínica pide refuerzos.');b.damage=0;b.pressure=clip(b.pressure+10)}
  if(b.use>25&&d%7===0){let local=w.shops[c*6+z];local.workers=Math.max(1,local.workers-1);b.pressure=clip(b.pressure+4);if(b.use>55&&local.status==='abierto'&&rnd()<.5){local.status='cerrado';local.reopen=d+7;notes.push(local.name+' cerrará una semana por falta de personal.')}}
 }
 if(d%7===0){r.demand=Math.max(65,Math.round(r.demand-Math.max(0,burden/6-10)*.15));r.pop-=Math.floor(Math.max(0,burden-65)*5)}
 }
 if(d%30===0){
 v.inflation=amt(Math.max(-2,Math.min(12,v.inflation+(rnd()-.5)*2)));v.prices=Math.max(.6,Math.min(8,v.prices*(1+v.inflation/1200)));
 let c=Math.floor(rnd()*6),r=g.local[c],b=pick(r.blocks),event=Math.floor(rnd()*6);
 if(event===0)b.infra=clip(b.infra-7);
 if(event===1)r.strike=d+3;
 if(event===2)b.school=clip(b.school+4);
 if(event===3)r.demand=Math.max(65,r.demand-18);
 if(event===4)v.tax=4+Math.floor(rnd()*6);
 if(event===5)r.demand=Math.min(145,r.demand+20);
 let title=cities[c]+' · '+['Inundación daña vías','Huelga de autobuses durante tres días','Abren una escuela','Crisis de empleo','Reforma tributaria del '+v.tax+' %','Feria internacional de comercio'][event]+'. Inflación anual '+v.inflation+' %.';
 notes.push(title);noticeV(title,5,8)
 }
 for(let p of g.people){
 if(p.departed)continue;
 let b=g.local[p.city].blocks[p.id%6];
 p.health??=100;p.addiction??=0;
 if(d%7===p.id%7&&age(p)>=18){
  if(rnd()<b.use/240)p.addiction=clip(p.addiction+5);else p.addiction=clip(p.addiction-1);
  p.health=clip(p.health+(p.home==='Sin vivienda'?-1:2)-p.addiction*.1);
  if(p.addiction>40){p.cash=Math.max(0,p.cash-4);p.mood='con preocupación'}
  if(p.health<35&&p.cash>=10){p.cash-=10;p.health+=20;remember(p,'Fui a una consulta médica.')}
  if(!p.employee&&!p.crew&&!p.kin&&!p.candidate&&p.cash<=0&&p.home!=='Sin vivienda'){p.home='Sin vivienda';p.candidate=true;p.job='Sin empleo';p.salary=0}
 }
 }
 if(d%7===0){let b=g.local[g.city].blocks[g.z];notes.push('Observatorio · '+districts[g.z]+' · Prosperidad '+Math.round(b.wealth)+' %, dependencia '+Math.round(b.use)+' %, policía '+indicators(g.city,g.z)[5]+' %.')}
}
function justiceDay(d,jailed){
 let v=g.v2,w=g.world;
 if(jailed){v.conduct=clip(v.conduct+3);v.prisonSafety=clip((v.prisonSafety??65)+Math.round(rnd()*8-4));return}
 if(g.wanted>v.prior){
  v.lastIncident=d;v.evidence=clip(v.evidence+Math.ceil((g.wanted-v.prior)*.25));v.press=clip(v.press+5)
 }else if(g.wanted<60){g.wanted=Math.max(0,g.wanted-1-Math.min(2,Math.floor((d-(v.lastIncident||0))/4))-(g.worked===d-1?1:0))}
 v.prior=g.wanted;v.press=clip(v.press-1);
 if(w.investigation){v.progress=clip((v.progress||0)+Math.floor(v.evidence/7));if(v.progress>=100)g.wanted=Math.max(60,g.wanted)}
}
function justicePage(){
 let v=g.v2,w=g.world;
 return heading('Situación judicial','Las jornadas sin incidentes y el trabajo regular reducen la presión. La investigación continúa aunque baje la atención.')+
 row('Presión '+g.wanted+' / 60','Riesgo local de control '+policing()+' % · Expediente '+(w.investigation?'activo':'inactivo')+' · Progreso '+(v.progress||0)+' % · Evidencia '+v.evidence+' · Antecedentes '+v.record+' · Prensa '+v.press+' % · '+(g.wanted>=60?'Citación pendiente':'Sin citación'),
 B('Consulta legal · 30 PV','lawyer',false,!w.investigation),B('Voluntariado · 3 h','civic',false,v.civic===day()),B('Programa comunitario · 50 PV','community'),B('Resolver expediente · 40 PV','hearing',false,!w.investigation))+
 fold('Historial judicial',w.cases.map(esc).join('<br>'))
}
function jailPage(){
 let v=g.v2;
 return prison21()+heading('Centro penitenciario','Liberación prevista el '+fmtDate(g.sentence)+' · Faltan '+(g.sentence-day())+' días. Tu patrimonio continúa bajo administración.')+
 row('Conducta '+v.conduct+' / 100','Seguridad '+(v.prisonSafety??65)+' · Reputación '+(v.prisonRep||0)+' · Energía '+Math.round(g.energy),
 ...['Trabajar · 4 PV','Estudiar','Entrenar','Biblioteca','Patio','Carta familiar','Economato · 2 PV','Rehabilitación','Descanso'].map((s,i)=>B(s,'prison '+i)),B('Apelar · 25 PV','appeal',false,g.world.appealed),B('Libertad condicional','parole',false,v.conduct<45||v.parole),...family().map(p=>B('Visita de '+p.name,'visit '+p.id)))+
 group(B('Un día','wait 1440'),B('Hasta la liberación','wait '+(g.sentence*DAY-g.t)),B('Rutina','tab 9'),B('Periódico','tab 8'))
}
const underworld=['Carrera clandestina','Partida prohibida','Encargo del muelle','Disputa territorial','Contrato de sombra','Golpe de la banda'];
function operations(){
 return fold('Encargos del distrito',note('Un encargo personal al día. Los resultados dependen de habilidades, notoriedad y condiciones del barrio.')+underworld.map((s,i)=>row(s,skills[[9,19,16,18,1,20][i]]+' · '+(i+1)*10+' PV · '+(60+i*30)+' min · Control '+policing()+' %',B('Aceptar','undertake '+i,false,g.attempt===day()+1||i>=4&&!free().length))).join(''))+
 fold('Órdenes permanentes',crew().map(p=>row(p.name,p.auto?'Activo':'Manual',selectBox('mandate'+p.id,'Prioridad',orders21,p.order??0),B('Asignar','mandate '+p.id))).join('')||note('Primero reúne un equipo.'))
}
function socialAction(k,i,j){
 let v=g.v2,b=g.local[g.city].blocks[g.z],w=g.world;
 switch(k){
 case 'alertRead':actualAlerts().forEach(x=>x.read=true);break;
 case 'alertOpen':{let x=v.alerts[i];x.read=true;if(g.people[x.worker]?.unit){g.plus.worker=x.worker;navigate(38)}else navigate(x.to);break}
 case 'alertDelay':v.alerts[i].due=day()+1;break;
 case 'alertClose':v.alerts[i].read=true;break;
 case 'alertFilter':v.filter=i;break;
 case 'layerSet':v.layer=valOf('layer');break;
 case 'community':pay(50);b.aid=clip(b.aid+12);b.school=clip(b.school+2);b.infra=clip(b.infra+2);g.rep+=2;gain(29);spend(90,4,'El barrio pone en marcha un programa comunitario.');break;
 case 'civic':check(v.civic!==day(),'Ya participaste hoy.');v.civic=day();g.wanted=Math.max(0,g.wanted-2);b.aid=clip(b.aid+2);gain(29);spend(180,10,'Trabajas en el comedor vecinal.');break;
 case 'hearing':check(w.investigation,'Sin investigación.');pay(40);let verdict=attempt(odds(27,75,-v.evidence*.65))>=3;
 if(verdict){w.investigation=0;v.progress=v.evidence=0;g.wanted=Math.max(0,g.wanted-8)}else g.wanted=60;
 put(w.cases,fmtDate()+(verdict?' · Sobreseimiento':' · Citación'));spend(120,4,w.cases[0]);break;
 case 'parole':check(v.conduct>=45&&!v.parole,'No elegible.');v.parole=true;g.sentence=Math.max(day()+1,g.sentence-4);v.conditional=g.sentence+20;spend(45,1,'Libertad condicional autorizada.');break;
 case 'prison':{
 if(i===0){add(4);v.conduct=clip(v.conduct+5)}
 if(i===1){g.skill++;gain(27)}
 if(i===2)gain(4,3);
 if(i===3){gain(11);g.sim.needs[5]=90}
 if(i===4){g.sim.needs[6]=95;v.prisonRep=clip((v.prisonRep||0)+4);v.prisonSafety=clip((v.prisonSafety??65)+2)}
 if(i===5)family().forEach(p=>bond(p,2));
 if(i===6){pay(2);g.sim.needs[4]=95}
 if(i===7){v.conduct=clip(v.conduct+6);v.subs=v.subs.map(n=>clip(n-7));g.stress=clip(g.stress-10)}
 if(i===8)g.energy=95;
 spend([240,120,45,60,45,30,15,90,480][i],i===8?0:3,'Jornada en el centro penitenciario.');break}
 case 'mandate':{let p=g.people[i];p.order=valOf('mandate'+i);p.auto=!!p.order;log('Mandato actualizado.');break}
 case 'undertake':{
 check(g.attempt!==day()+1&&(i<4||free().length),'Encargo no disponible.');g.attempt=day()+1;
 let ok=attempt(odds([9,19,16,18,1,20][i],70,-i*5+free().length*2))>=3,seen=rnd()*100<policing();
 if(ok){add((i+1)*10);reputation(4);g.rep++}
 g.wanted+=(seen?12:1)+i;spend(60+i*30,10,underworld[i]+(ok?' · Completado':' · Falló')+(seen?' · Testigos':'')+'.');break}
 default:return false
 }
 return true
}
function countryReport(){
 return heading('Observatorio nacional','Los indicadores se actualizan al cierre del día. Inflación anual '+g.v2.inflation+' % · Impuesto comercial '+g.v2.tax+' %.')+
 cities.map((name,c)=>{let avg=k=>Math.round(districts.reduce((s,_,z)=>s+indicators(c,z)[k],0)/6);
 return fold(name+' · '+Math.round(g.local[c].pop).toLocaleString('es-VE')+' hab.',metricNames.slice(1,18).map((s,i)=>'<div class="row"><span>'+s+'</span><b>'+avg(i+1)+' %</b></div>').join(''),c===g.city)}).join('')+B('Comparar en mapa','tab 1')
}
