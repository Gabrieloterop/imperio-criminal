// La población de fondo usa identidades estables. Una interacción crea una ficha persistente.
const firsts="Adela Adrián Ana Andrés Ángeles Armando Arturo Beatriz Benito Bruno Camila Carlos Carmen Catalina César Clara Claudio Daniel Daniela Darío Diana Diego Dulce Eduardo Elena Elisa Emilio Esteban Eva Felipe Flor Francisco Gloria Graciela Gustavo Héctor Hugo Inés Isabel Iván Javier Jorge José Juan Laura Leonor Lola Lorenzo Lucía Manuel Mariela Mario Marta Mauricio Miguel Natalia Olga Óscar Pablo Paula Pedro Pilar Rafael Ramón Raúl Ricardo Rosa Silvia Sofía Teresa Tomás Víctor Virginia".split(' ');
const lasts="Acosta Aguilar Alonso Álvarez Arias Blanco Bravo Cabral Campos Cárdenas Castaño Castro Cortés Costa Cruz Díaz Duarte Espinoza Estrada Fernández Flores Franco Fuentes García Gil Gómez Guerrero Herrera Jiménez Leal López Lozano Luna Maldonado Marín Márquez Molina Mora Nieto Núñez Ortiz Paredes Peña Pérez Pinto Ramírez Reyes Rivas Rojas Romero Rosas Ruiz Salgado Santana Soto Suárez Torres Uribe Vargas Vega Vergara Vidal Zamora".split(' ');
const year=()=>new Date(Date.UTC(1990,0,day()+1)).getUTCFullYear(), clip=(v)=>Math.max(0,Math.min(100,v)), put=(arr,x,max=80)=>{arr.unshift(x);if(arr.length>max)arr.pop()}, norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),choice=(arr,n)=>arr[Math.abs(n)%arr.length], who=p=>p.name.split(' ')[0];
const tech=()=>year()<1995?'Cabinas, cartas y fax':year()<2000?'Buscapersonas y cibercafés':year()<2005?'Internet y correo electrónico':year()<2010?'Celulares y comercio digital':year()<2020?'Teléfonos inteligentes':year()<2030?'Plataformas digitales':'Red cívica de Vesper';
const accents=['de habla pausada','de voz ronca','de risa contagiosa','de mirada curiosa','de pocas palabras','de voz serena'];
const jobPlaces=[1,4,1,3,3,4,2,1,2,3,0,2,2];
function person(p){
 if(!p.rel){
 let b=p.bond;
 p.rel={amistad:Math.round(b*.65),respeto:Math.round(b*.5),atraccion:p.love?40:0,amor:p.love*20,lealtad:p.crew?55:12,temor:0,rencor:0,admiracion:0,familiaridad:b};
 p.mem=p.memo?[{day:p.last,detail:p.memo}]:[];p.turns=[];p.topics={};p.mood='en calma';p.ethics=['familia','independencia','honestidad','ambición','seguridad'][p.id%5];
 p.fear=choice(['perder la casa','quedar mal con su familia','tener que irse de la ciudad','perder el empleo','quedarse sin ahorros'],p.id);
 p.debt=p.id%4*5;p.salary=jobs.find(j=>j[0]===p.job)?.[2]||12;p.style=choice(accents,p.id);p.familyNames=['Mamá · '+choice(firsts,p.id*13+8)+' '+p.name.split(' ').at(-1),'Papá · '+choice(firsts,p.id*11+1)+' '+p.name.split(' ').at(-1)];
 p.dislike=choice(['la impuntualidad','los chismes','las apuestas','las mentiras','las deudas'],p.id);
 }
 return npcLife(p)
}
const remember=(p,t)=>{person(p);p.memo=t;put(p.mem,{day:day(),detail:t},60)};
function bond(p,n,other={}){person(p);p.bond=clip(p.bond+n);for(let k in other)p.rel[k]=clip((p.rel[k]||0)+other[k])}
function initWorld(){
 if(!g.world){
 g.world={start:day(),weather:'Brisa cálida',mail:[],life:[],bio:[],plots:[],relations:[],flag:[],bag:[],vault:0,loan:0,invest:[0,0,0],quote:[12,22,9],office:'Unión Municipal',mayor:'Clara Reyes',president:'Julián Méndez',passport:false,fame:0,party:0,clan:-1,influence:0,rank:0,team:'',rivals:[],family:[],shops:[],cases:[],body:{identidad:'Sin especificar',aspecto:'Sin describir',origen:'Sin patrimonio',caracter:'Curioso'},athletic:0,fun:0,pet:null,tree:[],ledger:[],trophies:[],travel:[],agents:{},lastVisit:0};
 const w=g.world;
 g.local.forEach((r,c)=>{
  w.rivals.push({name:['Los Toros','Los Naranjos','La Unión','Círculo Sur','El Consejo','Los Costeños'][c],leader:choice(firsts,20+c*5)+' '+choice(lasts,33+c*2),cash:950+c*348,members:12+c*3,places:3+c,trust:0,loyal:55,founded:1974+c,conflict:0,fleet:3+c,areas:1,history:[]});
  for(let z=0;z<6;z++)w.shops.push({city:c,z,name:['Kiosco del Parque','Almacén El Puente','Sastrería Aurora','Taller Central','Bar El Encuentro','Pensión La Palma'][z],stock:30,clients:0,price:4,owner:choice(firsts,c*8+z)+' '+choice(lasts,c*7+z),status:'abierto',workers:3});
 });
 g.people.forEach(person);
 w.tree.push(g.name+' · Fundador de la primera generación');
 for(let p of g.people)if(p.kin||p.love===3)w.tree.push(p.name+' · '+(p.kin||'Matrimonio'));
 let old=g.people.find(p=>p.bond>0&&!p.departed&&!p.kin);
 if(old)message(old,'Me quedé pensando en lo de '+old.goal+'. ¿Tienes un rato para hablar?');
 w.plots.push({c:g.city,z:3,d:day(),phase:0,help:0,kind:0});
 }
 g.people.forEach(person);ensureLife();migrateConversation();if(!g.sim.seen.includes(g.city))g.sim.seen.push(g.city);
}
function background(c,num){
 let n=c*497+num,cohort=Math.max(0,Math.floor((day()+((n*197)%16790))/22645)),u=n+cohort*3083;
 if(g.world.agents[n]!=null)return g.people[g.world.agents[n]];
 return {id:g.people.length,uid:n,city:c,name:choice(firsts,u*31)+' '+choice(lasts,u*19)+' '+choice(lasts,u*13+7),born:cohort*22645-6700-((n*197)%16790),trait:choice(traits,u*7),goal:choice(goals,Math.floor(u/5)),like:choice(likes,u*11),job:jobs[(u*23)%(jobs.length-4)][0],bond:0,love:0,crew:false,weapon:0,cash:8+(u*67)%130,last:-1,memo:'',home:choice(['pensión','casa familiar','apartamento'],n)}
}
function promote(uid){
 let p=background(Math.floor(uid/497),uid%497);
 if(g.world.agents[uid]==null){g.people.push(person(p));g.world.agents[uid]=p.id}
 return p
}
function here(p){
 let h=Math.floor(clock()/60),id=p.uid??p.id;
 if(p.task||p.departed||p.city!==g.city)return -1;
 if(h<6||h>=23)return -1;
 if(p.unit?.until>day())return -1;
 if(p.unit&&shift21(p,day()+1)&&(h-p.unit.start+24)%24<p.unit.hours)return p.crew&&p.order!==5?3:p.employee?.site>=0?venues[g.assets[p.employee.site]?.site]?.[1]??1:p.unit.zone;
 if(p.appointment===day()&&h>=17&&h<20)return 4;
 if(p.vitals?.[0]<28&&h===12)return 0;
 if(p.vitals?.[1]<30&&h>=19)return 5;
 if(h<9)return id%4?0:1;
 if(h===18&&p.habit!=null)return [0,1,4,5][p.habit];

 if(h<17&&day()%7!==6)return jobPlaces[jobs.findIndex(j=>j[0]===p.job)]??2;
 if(h>=21)return 5;
 return (id+Math.floor(h/3)+day())%6;
}
function present(p){return join(p)&&here(p)===g.z}
function crowd(){
 let a=[],start=(day()*41+Math.floor(clock()/180)*87+g.z*37)%497;
 for(let n=0;n<497&&a.length<5;n++){let p=background(g.city,(start+n)%497);if(g.world.agents[p.uid]==null&&here(p)===g.z)a.push(p)}
 return a
}
function message(p,s,kind=''){put(g.world.mail,{day:day(),id:p?.id??-1,text:s,kind},30)}
function fact(s){put(g.world.life,fmtDate()+' · '+s,90)}
function milestone(s){put(g.world.bio,fmtDate()+' · '+s,600)}
const storyNames=['Taller al borde del cierre','Mercado sin luz','Festival del barrio','Paro de autobuses'];
const plotText=[
 ['El dueño del taller puso el torno en venta. Los empleados temen por sus puestos.','Con jornadas reducidas, los mecánicos buscan un socio.','El taller recupera clientes y conserva al personal.','Cerró el taller. La cooperativa busca nuevo dueño.'],
 ['Un transformador se quemó en el mercado.','Algunos vendedores trasladaron sus puestos a la plaza.','Regresó la luz. Los puestos abren de nuevo.','La reparación se aplaza. Varios puestos cierran.'],
 ['Se buscan voluntarios para la fiesta del barrio.','Faltan sillas para el baile del sábado.','El baile llenó las calles y los comercios vendieron más.','La lluvia obligó a cancelar el baile.'],
 ['Los conductores anuncian que dejarán de trabajar.','La terminal reduce sus salidas a la mitad.','Un acuerdo restablece el transporte público.','El paro deja al barrio sin servicio durante tres días.']
];
function newsCycle(d,notes){
 let w=g.world;
 if((d-w.start)%4===0){let c=(Math.floor((d-w.start)/4)+g.city)%6,kind=Math.floor(rnd()*4);w.plots.push({d,c,kind,z:[3,1,0,5][kind],phase:0,help:0})}
 for(let q of w.plots){
  let elapsed=d-q.d,shop=w.shops[q.c*6+q.z],r=g.local[q.c];
  if(elapsed===2){q.phase=1;r.demand=Math.max(65,r.demand-5);shop.workers=2}
  if(elapsed===5){
   q.phase=(rnd()<.36+q.help*.3)?2:3;
   let ok=q.phase===2;r.demand=Math.max(65,Math.min(145,r.demand+(ok?14:-9)));shop.workers=ok?4:0;shop.status=ok?'abierto':'cerrado';shop.reopen=ok?0:d+3;
   if(q.kind===3&&!ok)r.strike=d+3;
   let p=g.people.find(p=>p.city===q.c&&p.bond&&!p.kin&&!p.departed);
   if(p&&q.help){bond(p,ok?6:3,{respeto:5});remember(p,'Recuerda tu ayuda en '+storyNames[q.kind]);message(p,ok?'¡Salió bien! En el barrio todavía hablan de tu ayuda.':'Al menos lo intentamos. Gracias por quedarte.')}
  }
  if([1,2,5].includes(elapsed)){let t=cities[q.c]+' · '+plotText[q.kind][q.phase];notes.push(t);fact(t)}
 }
 w.plots=w.plots.filter(p=>d-p.d<9);
 for(let h of w.shops){
  if(h.status==='cerrado'&&h.reopen<=d){h.status='abierto';h.workers=2;notes.push(h.name+' de '+cities[h.city]+' vuelve a abrir bajo nueva administración.');h.owner=choice(firsts,d+h.city)+' '+choice(lasts,d+h.z)}
  h.clients=h.workers?Math.min(h.stock,Math.floor((5+rnd()*12)*g.local[h.city].demand/100)):0;
  h.stock=Math.min(50,h.stock-h.clients+(h.workers?12:0));h.price=amt(g.local[h.city].price*.7);
 }
}
function lives(d,notes){
 let w=g.world;w.weather=pick(['Lluvia pasajera','Cielo despejado','Brisa del sur','Calor húmedo','Tarde de tormenta','Niebla en la costa']);
 newsCycle(d,notes);
 for(let p of g.people){
  if(p.departed)continue;
  person(p);
  personalStories(p,d);
  if(w.club&&p.id===0&&d%3===0&&!w.jobTip)w.jobTip={job:jobs[d%jobs.length][1]<=g.skill&&jobYear(d%jobs.length)<=year()&&jobSkill[d%jobs.length]!==9?d%jobs.length:0};if(p.promise&&p.promise<d){remember(p,'Una promesa de ayuda quedó sin cumplir.');bond(p,-8,{rencor:12});message(p,'Te esperé. Me habría servido que al menos me avisaras.');p.promise=0}
  if(p.appointment&&p.appointment<d){p.appointment=0;p.missed=true;bond(p,-4,{rencor:5});message(p,'Ayer no llegaste al club. ¿Pasó algo?')}
  if(p.planDay&&d>=p.planDay){let s=p.backed?'Encontré cómo compatibilizar el horario. Ya pude avanzar con mi plan de '+p.goal+'.':'Los tiempos se me complicaron. Voy a volver a intentar lo de '+p.goal+'.';remember(p,s);p.resultTalk=s;message(p,s,'goal');p.planDay=0;if(p.backed){p.salary+=2;p.achieved=p.goal;p.goal=choice(goals,p.id+d)}p.backed=false}
  if(p.kin&&age(p)===18&&p.job==='Estudiante'){p.job=pick(jobs.filter((j,i)=>jobYear(i)<=year()&&j[1]<=2+(p.education||0)/5))[0];p.salary=jobs.find(j=>j[0]===p.job)[2];message(p,'Conseguí un puesto de '+p.job+'. Quería que lo supieras.')}
  if(p.kin||p.crew||p.task||age(p)<18)continue;
  if(d%7===p.id%7){p.mood=pick(['con prisa','de buen humor','en calma','con preocupación','pensativo']);if(p.debt>0&&p.cash>6){p.cash-=5;p.debt-=Math.min(5,p.debt)}}
 }
 let eligible=g.people.filter(p=>!p.departed&&!p.kin&&age(p)>=18&&!p.task),known=eligible.filter(p=>p.bond);
 if(d%3===0&&known.length){
  let p=pick(known);
  if(!p.promise&&!p.appointment){message(p,p.love>=2?'Hace tiempo que no cenamos en familia. ¿Te espero esta noche?':pick(['¿Te animas a pasar por el club mañana? Hay dominó.','Vi un anuncio que me recordó lo que hablamos de '+p.like+'.','Hoy se me complicó el trabajo. ¿Me llamas cuando tengas un momento?','Quería contarte algo sobre mi plan de '+p.goal+'.']))}
 }
 if(d%2===0&&eligible.length){
  let p=pick(eligible),other=eligible.find(x=>x.city===p.city&&x.id!==p.id&&!x.partner&&!x.love&&x.partner!==0);
  let roll=rnd(),s='';
  if(roll<.17&&!p.employee&&!p.candidate&&!p.crew&&!p.love){p.job=pick(jobs.filter((_,i)=>jobYear(i)<=year()))[0];p.salary=jobs.find(j=>j[0]===p.job)[2];s='aceptó un puesto de '+p.job}
  else if(roll<.30&&!p.employee&&!p.candidate&&!p.appointment&&p.love===0&&!p.crew&&p.partner==null){p.city=(p.city+1)%6;p.home='apartamento';s='se mudó a '+cities[p.city]}
  else if(roll<.48&&other&&!p.love&&p.partner==null){p.partner=other.id;other.partner=p.id;s='comenzó una relación con '+other.name;remember(other,'Está en pareja con '+p.name)}
  else if(roll<.56&&p.partner!=null){let b=g.people[p.partner];s='se separó de '+b.name;b.partner=null;p.partner=null}
  else if(roll<.70&&p.partner!=null){let b=g.people[p.partner];p.kids=(p.kids||0)+1;b.kids=(b.kids||0)+1;s='celebra la llegada de un bebé con '+b.name}
  else if(roll<.85&&p.cash>35){p.cash-=35;p.business='Puesto de '+p.like;s='abrió un pequeño puesto en '+cities[p.city];notes.push(p.name+' '+s)}
  else if(other){s='se reunió a tomar café con '+other.name;put(w.relations,{a:p.id,b:other.id,day:d},80)}
  if(s){remember(p,s);
   if(p.bond||p.met){
    let text=s.startsWith('aceptó')?'Me cambié de trabajo. Ahora tengo un puesto de '+p.job+'.':s.startsWith('se mudó')?'Me mudé a '+cities[p.city]+'. Todavía estoy abriendo cajas.':s.startsWith('comenzó')?'Estoy saliendo con '+g.people[p.partner].name+'. Quería que lo supieras.':s.startsWith('se separó')?'Se terminó mi relación. Todavía me cuesta hablar de eso.':s.startsWith('celebra')?'¡La familia creció! En casa ya nadie duerme.':s.startsWith('abrió')?'Acabo de abrir un pequeño puesto en '+cities[p.city]+'.':'Ayer estuve en el café hablando de la familia.';
    p.told={text,day:d,next:s.startsWith('aceptó')?'work':s.startsWith('abrió')?'sales':'family'}
   }
   if(p.bond)fact(p.name+' '+s+'.')}
 }
 society(d,notes);socialDay(d,notes);
}

