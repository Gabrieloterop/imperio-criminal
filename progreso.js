'use strict';
const attrs=['Fuerza','Resistencia','Inteligencia','Carisma','Agilidad','Percepción','Voluntad','Suerte'],
talents=['Buen trato','Atleta','Aprendiz rápido','Ojo comercial','Sangre fría','Organizador'],
flaws=['Timidez','Sedentarismo','Dispersión','Impaciencia','Nervios','Desorden'],
domains=['Social','Deporte','Oficio','Comercio','Clandestino','Dirección'],
skills=['Conversación','Persuasión','Empatía','Romance','Fuerza','Fondo','Agilidad','Coordinación','Mecánica','Conducción','Cocina','Tecnología','Ventas','Negociación','Tasación','Contabilidad','Discreción','Defensa','Táctica','Intuición','Liderazgo','Gestión','Logística','Política'],
affinities=[3,3,5,3,0,1,4,4,2,5,5,2,3,6,5,2,4,0,2,5,3,2,6,3],
jobSkill=[4,0,15,8,9,7,21,12,1,5,22,15,11],
needs=['Saciedad','Descanso','Higiene','Baño','Confort','Diversión','Compañía'],
foodList=[['Pan',.3,12],['Café',.4,3],['Empanada',.8,25],['Hamburguesa',2,44],['Menú del día',3.5,74],['Cena completa',7,100]],
beds=[['Banco de la plaza',0,26],['Albergue',0,42],['Pensión',2,58],['Hostal',5,73],['Apartamento',12,89]],
routineNames=['Jornada laboral','Día libre','Vacaciones','Trabajo y ejercicio','Estudio'],
exercise=['Flexiones','Trotar','Circuito','Boxeo de sombra','Pesas','Bicicleta fija','Clase con entrenador','Entrenar en casa'],
pastimes=['Guitarra','Fútbol','Lectura','Ajedrez','Bailar','Cocina','Dominó'];
function resetLife(old=false){
 let last=g.sim;
 g.sim={attr:Array(8).fill(5),tal:[0,2],bad:[3,4],xp:0,teamXP:0,sk:skills.map(()=>0),rep:domains.map(()=>0),local:cities.map(()=>0),
 needs:[78,g.energy,94,90,69,71,67],plan:[0,0,0,0,0,1,1],difficulty:[1,1,1,1],fav:[],size:1,style:0,quiet:false,
 bed:2,fridge:false,pantry:[],gym:0,ache:0,injury:0,kg:68,condition:0,lots:[],supply:{},offers:[],trades:[],deals:[],pawns:[],award:[],seen:[],ledger:{sold:0,net:0,training:0,talk:0,tasks:0},place:-1,tries:{},bundle:0};
 if(last){
  for(let k of ['difficulty','fav','size','quiet','award','ledger','trades','seen'])g.sim[k]=last[k];
  if(!old)for(let k of ['lots','deals','fridge','pantry','tools','rack','insured','pawns','bundle','vehicleMods','lease'])g.sim[k]=last[k];
 }
}
function ensureLife(){
 delete g.world.ai;
 if(!g.sim)resetLife();
 let a=g.sim;check(a.attr.length===8&&a.sk.length===skills.length&&a.lots.every(l=>products[l.id]&&Number.isInteger(l.n)&&l.n>0)&&a.needs.length===7,'Datos del personaje incompletos.');
 for(let p of g.people)npcLife(p)
}
function npcLife(p){
 p.habit??=p.id%4;p.vitals??=[78,80,82,75];p.role??=0;p.pay??=5;p.training??=0;
 return p
}
const fold=(s,h,open=false)=>'<details '+(open?'open':'')+'><summary>'+esc(s)+'</summary>'+h+'</details>',
 selectBox=(id,caption,arr,selected)=>'<label>'+esc(caption)+'<select id="'+id+'">'+opt(arr,selected)+'</select></label>',
 numField=(id,label,val,min,max,step=1)=>'<label>'+esc(label)+'<input type="number" id="'+id+'" value="'+val+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>',
 valOf=(id,def=0)=>Number($(id)?.value??def),
 rankSkill=x=>['Inexperto','Principiante','Aprendiz','Competente','Profesional','Experto','Maestro','Legendario'][[10,25,40,60,75,90,100,101].findIndex(t=>x<t)],
 level=x=>1+Math.floor(Math.sqrt(x/30)),
 gain=(sk,points=2)=>{
 let a=g.sim;
 a.sk[sk]=amt(clip(a.sk[sk]+points*(1-a.sk[sk]*.008)*(1+(a.attr[2]-5)*.025)));
 a.xp+=Math.round(points*2);
 },
 reputation=(idx,n=1)=>{let a=g.sim;a.rep[idx]=clip(a.rep[idx]+n);a.local[g.city]=clip(a.local[g.city]+n)},
 vitals=()=>g.sim.needs.map((n,i)=>Math.round(i===1?g.energy:n)),
 diff=i=>(1-g.sim.difficulty[i])*10;
function birthPanel(){
 return fold('Atributos y rasgos · 40 puntos','<p>Reparte exactamente 40 puntos entre ocho atributos. Elige dos talentos y dos defectos distintos.</p><div class="fields">'+attrs.map((s,i)=>numField('at'+i,s,5,1,10)).join('')+'</div><strong id="remaining">40 de 40</strong><div class="fields">'+[0,1].map(i=>selectBox('good'+i,'Talento · +7',talents,i*2)+selectBox('bad'+i,'Defecto · −6',flaws,3+i)).join('')+'</div><p class="sub">Cada rasgo modifica las pruebas de su área. Puedes consultar los efectos en Vida → Habilidades.</p>')
}
document.addEventListener('input',e=>{if(/^at[0-7]$/.test(e.target.id))$('remaining').textContent=attrs.reduce((s,k,i)=>s+valOf('at'+i),0)+' de 40'});
function readBirth(){
 let attr=attrs.map((_,i)=>valOf('at'+i,5)),tal=[valOf('good0'),valOf('good1',2)],bad=[valOf('bad0',3),valOf('bad1',4)];
 check(attr.every(x=>Number.isInteger(x)&&x>=1&&x<=10)&&attr.reduce((a,b)=>a+b,0)===40,'Reparte exactamente 40 puntos, entre 1 y 10 por atributo.');
 check(tal[0]!==tal[1]&&bad[0]!==bad[1],'Elige talentos y defectos sin repetir.');return {attr,tal,bad}
}
// Vista previa sin sortear el resultado. Cada acción consume una sola tirada principal.
function odds(sk,base,context=0){
 let a=g.sim,d=Math.floor(sk/4),di=[1,3,0,0,2,0][d],at=affinities[sk],
 factors={Base:base,[attrs[at]]:2*(a.attr[at]-5),Suerte:a.attr[7]-5,Habilidad:Math.round(a.sk[sk]*.31),Rasgos:(a.tal.includes(d)?7:0)-(a.bad.includes(d)?6:0),Estado:-vitals().filter(n=>n<26).length*4-(g.stress>68?8:0)-(g.sick>day()?7:0)-(g.health<38?8:0),Reputación:Math.floor((a.rep[d]+a.local[g.city])/20),Entorno:Math.round(context),Dificultad:diff(di)};
 let pct=Math.min(97,Math.max(4,Object.values(factors).reduce((x,y)=>x+y,0)));
 return {sk,pct,detail:Object.entries(factors).filter(x=>x[1]).map(([k,v])=>k+' '+(v>0?'+':'')+v).join(' · ')}
}
function attempt(o){
 let roll=1+Math.floor(rnd()*100),grade=roll<=Math.ceil(o.pct*.1)?4:roll<=o.pct?3:roll<=Math.min(98,o.pct+12)?2:roll>96?0:1;
 let name=['Fallo crítico','Fallo','Parcial','Éxito','Éxito excepcional'][grade];
 g.sim.last={...o,roll,name};gain(o.sk,grade>=3?2:1);return grade
}
function skillPage(){
 let a=g.sim;
 return heading('Habilidades','Nivel '+level(a.xp)+' · '+a.xp+' XP · Siguiente nivel a los '+30*level(a.xp)**2+' XP. Organización de nivel '+level(a.teamXP)+'.')+
 fold('Atributos y reputación',row('Perfil',attrs.map((s,i)=>s+' '+a.attr[i]).join(' · '))+row('Renombre local',cities.map((s,i)=>s+' '+a.local[i]).join(' · ')))+
 (a.last?note(skills[a.last.sk]+' · '+a.last.name+' · Tirada '+a.last.roll+' de 100, objetivo '+a.last.pct+' %. '+a.last.detail):'')+
 domains.map((s,d)=>fold(s+' · Reputación '+a.rep[d]+'/100',note('Rasgos de esta área · '+talents[d]+' (+7) y '+flaws[d]+' (−6). Activos · '+[a.tal.includes(d)?talents[d]:'',a.bad.includes(d)?flaws[d]:''].filter(Boolean).join(', '))+
 skills.map((n,i)=>Math.floor(i/4)===d?row(n+' · '+rankSkill(a.sk[i]),Math.floor(a.sk[i])+'/100 · '+attrs[affinities[i]],B('Practicar · 1 h','learn '+i+' 0'),B('Manual · 3 PV','learn '+i+' 1'),B('Curso · 12 PV','learn '+i+' 2')):'').join(''))).join('')
}
function decay(minutes){
 let a=g.sim,delta=minutes/60*(1-diff(3)/50),n=a.needs;
 [3.5,0,1.6,5,1.1,1.25,1.05].forEach((v,i)=>n[i]=clip(n[i]-v*delta));
 if(g.auto&&n[3]<12)n[3]=92;
 if(g.auto&&n[0]<20&&(g.food||g.cash>=3)){if(g.food)g.food--;else pay(3);n[0]=clip(n[0]+86);if(!g.fast)log('Rutina · comida automática.')}
 a.ache=Math.max(0,a.ache-minutes/85);
}
function roomCost(){return g.assets.some(h=>!h.kind&&h.city===g.city)||g.freeRoom>day()||g.sim.shared===mate()?.id&&mate()?.city===g.city?0:beds[g.sim.bed][1]}
function rest(assisted=false,jail=false){
 let a=g.sim,n=a.needs,own=g.assets.some(h=>!h.kind&&h.city===g.city),cost=jail?0:roomCost(),b=jail?1:own||a.shared===mate()?.id&&mate()?.city===g.city?4:a.bed;
 if(cost>g.cash&&assisted){cost=0;b=1}
 pay(cost);let v=beds[b][2]+(g.assets.some(h=>h.city===g.city&&h.bed)?10:0);
 if(!b&&rnd()<.18){let loss=Math.min(2,g.cash);pay(loss);log('Noche incómoda en la plaza. Pierdes '+pv(loss)+'.');v-=10}
 g.energy=clip(g.energy+v);g.stress=clip(g.stress-10);n[4]=clip(v+10);a.ache=clip(a.ache-14);a.slept=day();
 if(n[0]>20)g.health=clip(g.health+3);
}
function dailySim(d,notes,jailed){
 let a=g.sim,n=a.needs,w=g.world;
 impulseDay(d);
 if(jailed)n[0]=91;
 if(g.auto||jailed){n[2]=92;n[3]=98;if(!a.sleeping&&a.slept!==d-1)rest(true,jailed)}
 if(!jailed&&!a.sleeping&&a.slept!==d-1)g.energy=clip(g.energy-16);
 a.hunger=n[0]<6?(a.hunger||0)+1:0;
 if(a.hunger){g.health-=Math.min(34,3*a.hunger);a.kg=amt(Math.max(40,a.kg-.25));if(!g.fast)log('Tienes hambre. Hay comida gratis en Inicio.')}
 if(n[3]<10)n[2]=clip(n[2]-20);
 if(Math.min(n[5],n[6])<12)g.stress=clip(g.stress+5);
 if(g.auto){n[5]=clip(n[5]+25);n[6]=clip(n[6]+(mate()?32:18))}
 a.pantry=a.pantry.filter(t=>t>d);
 a.tries={};
 for(let p of g.people)if(!p.departed){
  npcLife(p);p.vitals=[clip(42+((p.id+13*d)%59)-(p.cash<3?33:0)),clip(85-(p.task?40:0)-(p.habit===2?25:0)),p.home==='pensión'?57:86,clip(90-p.debt-(p.habit===1?24:0))];
  if(d%14===p.id%14&&p.bond>15){p.habit=(p.habit+1)%4;message(p,['Voy a caminar temprano por la plaza.','Empecé a ayudar en el mercado.','Estoy entrenando en el club por las tardes.','Me propuse leer una hora al día.'][p.habit])}
 }
 if(g.fast&&!jailed){
  let style=a.plan[(d-1)%7];
  if(style===2){n[5]=95;n[6]=80;g.stress=clip(g.stress-14)}
  if(style===3&&a.injury<=d&&g.energy>=18){gain(5);a.condition=clip(a.condition+1);g.energy-=9;a.ledger.training++}
  if(style===4){gain(a.study??11,3);g.energy=clip(g.energy-7)}
 }
 if(a.shared!=null&&a.shared!==mate()?.id)delete a.shared;
 if(w.team&&crew().length)a.teamXP++;
 let date=new Date(Date.UTC(1990,0,d+1)),festival=({'1/1':'Año Nuevo','1/5':'Día del Trabajo','12/8':'Fiesta de Vesper','25/12':'Navidad'})[date.getUTCDate()+'/'+(date.getUTCMonth()+1)];
 a.holiday=festival||'';if(festival){notes.push('Mañana · '+festival+'. Feria en las plazas y mayor demanda.');message(null,festival+' · Hoy hay feria en la plaza.')}
 closeMarket(d,notes);
 let milestones=[['Primer cliente',a.ledger.sold>0],['Atleta del barrio',a.ledger.training>=10],['Voz conocida',a.ledger.talk>=25],['Red nacional',a.seen.length===6],['Maestría',a.sk.some(x=>x>=90)],['Patrón',a.ledger.tasks>=10]];
 for(let [name,ok] of milestones)if(ok&&!a.award.includes(name)){a.award.push(name);message(null,'Logro · '+name)}
}
function wellness(){
 let a=g.sim;
 return heading('Cuidado personal',g.auto?'Rutinas asistidas · comida, descanso y aseo.':'Rutinas manuales activas.')+
 '<div class="fields">'+vitals().map((v,i)=>'<div>'+needs[i]+' · '+v+'<meter min="0" max="100" low="25" high="70" optimum="95" value="'+v+'"></meter></div>').join('')+'</div>'+
 group(B('Baño · 5 min','wash 0'),B('Ducha · 15 min','wash 1'),B('Descansar · '+pv(roomCost()),'sleep'),B('Cambiar rutina','auto'))+
 row('Salud · '+g.health+' %','Estrés '+g.stress+' % · '+(g.sick>day()?'Malestar hasta '+fmtDate(g.sick):'Sin enfermedad')+' · '+(a.injury>day()?'Lesión hasta '+fmtDate(a.injury):'Sin lesiones'),B('Clínica · 18 PV','clinic'),B('Apoyo · 10 PV','help'))+
 (a.dependency||a.breakUntil>day()?row('Juego y apuestas','Dependencia '+(a.dependency||0)+'/100 · '+(a.impulse?'Afecta al descanso. ':'')+(a.breakUntil>day()?'Pausa hasta '+fmtDate(a.breakUntil):'Las pausas y el apoyo ayudan a recuperarse.'),B('Pausa voluntaria · 14 días','breakGame',false,a.breakUntil>day())):'')+
 fold('Comer y cocinar · '+g.food+' raciones',group(...foodList.map(([s,c],i)=>B(s+' · '+pv(c),'meal '+i)),B('Comedor gratis','soup',false,g.meal===day()),B('Comer una ración','eat',false,!g.food))+
 row('Despensa · '+a.pantry.length+' paquetes',a.pantry.length?'Primer vencimiento · '+fmtDate(a.pantry[0]):'Ingredientes para dos porciones. Duran dos días o siete en frío.',B('Ingredientes · 1,5 PV','kitchen 0'),B('Cocinar · 40 min','kitchen 1',true,!a.pantry.length),a.fridge?'':B('Nevera · 65 PV','kitchen 2'))+
 group(...g.people.filter(p=>!p.departed&&p.city===g.city&&p.bond>=12&&!p.task).slice(0,12).map(p=>B('Invitar a '+who(p)+' · 2 raciones','invite '+p.id))),true)+
 fold('Alojamiento · '+beds[a.bed][0],note('Se cobra al descansar. Vivienda propia en la ciudad y convivencia cubren el alquiler. Sin saldo, la asistencia busca albergue.')+group(...beds.map(([s,c,v],i)=>B(s+' · '+pv(c)+' / +'+v,'bedtype '+i,i===a.bed?2:0)),mate()&&mate().bond>=55?B('Convivir con '+who(mate()),'live'):''))
}
function gymPage(){
 let a=g.sim,inside=a.place===1&&isOpen(1),pass=a.gym>day();
 return heading('Entrenamiento',a.kg+' kg · Forma '+Math.floor(a.condition)+'/100 · Fatiga muscular '+Math.round(a.ache)+' % · '+(a.condition>60?'Atlético':a.condition>20?'En forma':'En adaptación'))+
 (a.injury>day()?note('Reposo deportivo hasta '+fmtDate(a.injury)):'')+
 row('Plaza · gratis','35 minutos por sesión. Con lluvia o tormenta el ejercicio al aire libre se complica.',...(g.z===0?exercise.slice(0,4).map((s,i)=>B(s,'train '+i)): [B('Ir a la plaza','go 0 0')]))+
 row('Gimnasio El Titán',pass?'Acceso hasta '+fmtDate(a.gym):'Pase diario 2 PV o mensual 28 PV. Entrenador adicional 4 PV.',...(!inside?[B(isOpen(1)?'Visitar gimnasio':'Esperar a las 06:00',isOpen(1)?'enter 1':'opening 1')]:pass?exercise.slice(4,7).map((s,i)=>B(s,'train '+(i+4))):[B('Día · 2 PV','gym 1'),B('Mes · 28 PV','gym 30')]))+
 row('En casa','Necesitas una habitación o alojamiento y equipo propio.',a.tools?B('Rutina de pesas','train 7'):B('Mancuernas · 18 PV','tools'))+
 fold('Aficiones',group(...pastimes.map((n,i)=>B(n+' · 45 min','hobby '+i))))
}
function personalAction(k,i,j){
 let a=g.sim,n=a.needs,p=g.people[i],d=day();
 switch(k){
 case 'learn':check(g.energy>=8,'Necesitas descanso.');pay([0,3,12][j]);gain(i,[1.5,3,6][j]);spend([60,45,120][j],6,skills[i]+' · '+rankSkill(a.sk[i])+' · '+Math.floor(a.sk[i])+'/100.');break;
 case 'meal':{let [s,c,v]=foodList[i];pay(c);if(n[0]>90&&i>=3)a.kg=amt(a.kg+.2);n[0]=clip(n[0]+v);g.energy=clip(g.energy+(i===1?7:4));spend(i<3?10:25,0,s+' · '+pv(c));break}
 case 'wash':n[i?2:3]=100;spend(i?15:5,0,i?'Sales de la ducha.':'Pasas por el baño.');break;
 case 'kitchen':
 if(!i){pay(1.5);a.pantry.push(d+(a.fridge?7:2))}
 if(i===1){check(a.pantry.length,'Sin ingredientes.');a.pantry.shift();g.food+=attempt(odds(10,70))===4?3:2}
 if(i===2){pay(65);a.fridge=true;a.pantry=a.pantry.map(x=>x+5)}
 spend(i===1?40:10,1,['Compras ingredientes.','Comida lista. Raciones disponibles · '+g.food,'Instalas una nevera.'][i]);break;
 case 'invite':check(g.food>=2,'Necesitas dos raciones.');g.food-=2;n[0]=95;n[6]=95;bond(p,5,{amistad:6});remember(p,'Compartimos una cena en casa.');spend(75,0,'Cenas con '+p.name+'.');break;
 case 'live':a.shared=mate().id;mate().city=g.city;remember(mate(),'Empezamos a vivir juntos.');spend(90,2,'Comparten vivienda.');break;
 case 'bedtype':a.bed=i;log('Alojamiento elegido · '+beds[i][0]);break;
 case 'sleep':a.sleeping=true;rest();spend(480,0,'Descansas en tu alojamiento.');a.sleeping=false;break;
 case 'gym':check(a.place===1&&isOpen(1),'Visita el gimnasio en horario de apertura.');pay(i===1?2:28);a.gym=d+i;log('Pase activo hasta '+fmtDate(a.gym));break;
 case 'tools':pay(18);a.tools=true;log('Tienes mancuernas en casa.');break;
 case 'train':{
  check(g.energy>=15&&a.injury<=d,'Necesitas recuperarte antes de entrenar.');
  check(i<4?g.z===0:i===7?a.tools&&(a.bed>=2||g.assets.some(h=>!h.kind&&h.city===g.city)):a.gym>d&&a.place===1&&isOpen(1),'Revisa el lugar o el pase.');
  if(i===6)pay(4);
  let sk=[4,5,6,7,4,5,7,4][i],grade=attempt(odds(sk,75,(i===6?18:0)-a.ache*.33-(i<4&&/lluvia|tormenta/i.test(g.world.weather)?12:0)));
  if(grade===0&&a.ache>45)a.injury=d+2;
  gain(sk,i===6?4:i>=4?2:1);a.ache=clip(a.ache+17);n[2]=clip(n[2]-14);n[0]=clip(n[0]-9);n[5]=clip(n[5]+16);a.condition=clip(a.condition+grade);a.ledger.training++;g.world.athletic++;
  if(grade>=3)reputation(1);a.kg=amt(Math.max(40,a.kg+(sk===4?.09:-.06)));g.stress=clip(g.stress-9);
  spend(35,Math.max(6,17-a.attr[1]-Math.floor(a.sk[5]/15)),exercise[i]+' · '+a.last.name+(a.injury>d?' · Lesión leve.':' · '+skills[sk]+' '+Math.floor(a.sk[sk])));break}
 case 'hobby':n[5]=clip(n[5]+42);gain([7,5,11,18,6,10,19][i]);g.stress=clip(g.stress-10);spend(45,3,pastimes[i]+' · Te despejas.');break;
 default:return false
 }
 return true
}
