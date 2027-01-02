function extraAction(k,i,j,txt){
 let w=g.world,p=g.people[i],h=g.assets[i],b=w.rivals[i],place=w.shops[g.city*6+g.z],d=day(),c=w.chat;
 const cost=(v,m,s)=>{pay(v);spend(m,1,s)};
 switch(k){
 case 'scale':nation=!!i;spot=-1;break;
 case 'pin':spot=i;break;
 case 'meet':startChat(promote(i));break;
 case 'talk':startChat(p);break;
 case 'bye':endChat();break;
 case 'replyMail':{let m=w.mail[i];check(m&&m.id>=0,'El recado no está disponible.');startChat(g.people[m.id],null,m);m.read=true;break}
 case 'stopBus':{
  check(g.z===0&&clock()>=360&&clock()<1360,'Vuelve a la parada entre 06:00 y 22:40.');
  g.sim.place=6;spend(10,0,'Esperas en la parada de la plaza.');
  if(!locked()){
   let passer=crowd()[0],stranger=passer?promote(passer.uid):g.people.find(p=>present(p)&&!(p.until>g.t));
   if(stranger)startChat(stranger,{source:'bus',line:'Disculpa, ¿sabes si ya pasó el autobús del centro?'});
   else log('Ahora mismo no hay nadie más en la parada.')
  }break}
 case 'answer':chooseLine(i);break;

 case 'support':{let q=w.plots[i];check(!q.help&&q.phase<2,'Historia resuelta.');q.help=1;cost(10,60,'Ayudas en '+storyNames[q.kind]+'.');break}
 case 'dismiss':w.mail.splice(i,1);break;
 case 'listen':{
  let [a,b]=crowd();let line=a&&b?who(a)+' pregunta por '+b.like+'. '+who(b)+' responde que quiere '+b.goal+'.':'El locutor anuncia el pronóstico de mañana.';
  let q=w.plots.find(v=>v.phase<2);if(q)line+=' Se comenta en '+cities[q.c]+': '+plotText[q.kind][q.phase];
  w.voice={s:line,place:g.city*6+g.z,day:d};spend(5,0,line);break}
 case 'coffee':check(place.stock>0,'Se agotó.');place.stock--;g.energy=clip(g.energy+6);cost(place.price,10,'Tomas un café. Quedan '+place.stock+' porciones.');break;
 case 'owner':spend(8,0,place.owner+' · «Hoy pasaron '+place.clients+' clientes. Hay '+place.workers+' personas en el turno. Si buscas trabajo, pasa por la oficina».');break;

 case 'purchase':pay(goods[i][1]);w.bag.push({type:i,where:-1});spend(10,0,'Compra · '+goods[i][0]);break;
 case 'store':w.bag[i].where=j;spend(5,0,'Objeto trasladado.');break;
 case 'item':{
  let a=w.bag[i],type=a.type;
  if(j===1){add(amt(goods[type][1]*.6));w.bag.splice(i,1)}
  else{
   if(type===0)g.food++;
   if(type===1){g.health=clip(g.health+20);g.sick=0}
   if(type===4)g.skill++;
   if(type===5)w.body.ropa=goods[type][0];
   if(type===14)w.ammo=(w.ammo||0)+8;
   if([0,1,4,14].includes(type))w.bag.splice(i,1);
   else{g.stress=Math.max(0,g.stress-2);w.fun++}
  }
  spend(15,0,(j?'Venta de ':'Usaste ')+goods[type][0]);break}
 case 'garage':check(!g.sim.lease,'Vehículo en alquiler.');check(!crew().some(v=>[3,4].includes(v.task?.type)),'Hay una entrega pendiente.');[g.car,g.fleet[i]]=[g.fleet[i],g.car];spend(10,0,'Cambias de vehículo.');break;
 case 'room':check((h.rooms?.length||0)<h.floors*5,'No queda espacio.');(h.rooms??=[]).push({type:j,area:20,equipped:false});cost(45,120,'Se habilita '+rooms[j]+'.');break;
 case 'fit':h.rooms[j].equipped=true;cost(30,60,'Instalación equipada.');break;
 case 'staff':h.staff=(h.staff||0)+1;cost(8,35,'Nueva contratación comercial.');break;
 case 'supply':h.supply=(h.supply||0)+10;cost(20,20,'El proveedor entrega 10 lotes.');break;
 case 'mortgage':{check(!h.mortgage,'Hipoteca vigente.');let v=prices[h.kind]/2;h.mortgage=v;w.loan+=v;add(v);spend(60,0,'Hipoteca formalizada por '+pv(v)+'.');break}
 case 'bank':{
  if(i===0){pay(20);w.vault=amt(w.vault+20)}
  if(i===1){let v=Math.min(20,w.vault);add(v);w.vault=amt(w.vault-v)}
  if(i===2){check(w.loan<=400,'Superas el límite de crédito.');w.loan+=100;add(100)}
  if(i===3){let v=Math.min(50,w.loan,g.cash);pay(v);w.loan=amt(w.loan-v);if(!w.loan)g.assets.forEach(a=>a.mortgage=0)}
  let s='Cuenta '+pv(w.vault)+' · Deuda '+pv(w.loan);put(w.ledger,fmtDate()+' · '+s);spend(15,0,s);break}
 case 'cancelTrade3':delete g.order3;log('Orden pendiente cancelada.');break;
 case 'trade':
  check(stocks[i]&&[0,1].includes(j),'Orden de bolsa incorrecta.');
  if(!isOpen(14)){
   check(!g.order3,'Ya hay una orden pendiente. Cancélala para solicitar otra.');
   check(j||w.invest[i]>0,'Sin acciones.');
   g.order3={i,buy:j,at:g.t+(540-clock()+DAY)%DAY};log('Banco cerrado. Confirma el precio en la próxima apertura.');break
  }
  if(g.order3?.i===i&&g.order3.buy===j)delete g.order3;
  if(j){pay(w.quote[i]);w.invest[i]++}else{check(w.invest[i]>0,'Sin acciones.');add(w.quote[i]);w.invest[i]--}spend(10,0,'Operación de bolsa · '+stocks[i]+'.');break;
 case 'network':b.trust+=5;cost(3,60,'Reunión con '+b.leader+'.');break;
 case 'enlist':check(b.trust>=10,'Primero gana su confianza.');w.clan=i;milestone('Ingreso a '+b.name);spend(60,0,'Ya eres asociado. Cobrarás mientras el grupo tenga fondos.');break;
 case 'leave':w.clan=-1;log('Abandonas el grupo.');break;
 case 'found':pay(75);w.team='Casa '+g.name.split(' ').at(-1);milestone('Nace '+w.team);spend(90,5,'Fundas '+w.team+'.');break;
 case 'treaty':check(b.trust>=15,'La negociación exige 15 de relación.');b.conflict=0;b.trust-=10;w.influence=clip(w.influence+5);spend(120,2,'Alianza con '+b.name+'.');break;
 case 'brief':check(crew().length,'Recluta a alguien primero.');w.influence=clip(w.influence+2);for(let x of crew())bond(x,1,{lealtad:3});cost(10,60,'Acuerdan objetivos de la semana.');break;
 case 'campaign':gain(23);w.party+=attempt(odds(23,65))>=3?2:1;w.fame++;spend(120,6,'Participas en la asamblea municipal.');break;
 case 'press':check(g.rep+w.fame>5,'Se necesita una reputación combinada de 6.');w.fame+=2;g.rumor.push('Entrevista local · '+g.name+' cuenta su trayectoria.');spend(60,0,'La radio graba la entrevista.');break;
 case 'lawyer':check(w.investigation&&w.consulted!==day(),'Sin expediente o ya consultaste hoy.');w.consulted=day();g.wanted=Math.max(0,g.wanted-8);g.v2.progress=clip((g.v2.progress||0)-10);cost(30,45,'La revisión del expediente reduce la presión.');break;
 case 'leisure':g.sim.needs[5]=95;w.fun++;if(i<3)w.athletic++;if(i===6)family().forEach(q=>bond(q,4,{amistad:4}));g.stress=Math.max(0,g.stress-6);cost(3,90,shows[i]+' · Termina la actividad.');break;
 case 'passport':w.passport=true;cost(25,90,'Pasaporte expedido.');break;
 case 'fly':check(w.passport,'Necesitas pasaporte.');pay(110);w.flight={to:['Costa Luna','Islas del Mar','Altiplano del Sur'][i],end:d+3};log('Salida internacional. Un incidente puede interrumpir el viaje.');tick(4320);break;
 case 'pet':w.pet={name:i?'Luna, gata':'Café, perro',health:90};cost(5,60,'Adopción de '+w.pet.name);break;
 case 'vet':w.pet.health=100;cost(8,45,'Consulta veterinaria.');break;
 case 'walkpet':w.pet.health=clip(w.pet.health+3);g.stress=Math.max(0,g.stress-6);spend(30,2,'Paseo con '+w.pet.name);break;
 case 'visit':check(g.sentence>d,'No estás en prisión.');spend(60,0,'Visita de '+p.name+'.');bond(p,5,{amistad:3});break;
 case 'appeal':check(!w.appealed,'Ya solicitaste revisión.');w.appealed=true;g.sentence=Math.max(d+1,g.sentence-3);cost(25,120,'La apelación acorta la condena tres días.');break;
 case 'split':if(p.love===3){if(family().some(x=>age(x)<18))case21(3,30);milestone('Divorcio de '+p.name);family().filter(x=>age(x)<18).forEach(x=>x.custody=true)}p.love=0;bond(p,-15,{amor:-30,rencor:10});milestone('Separación de '+p.name);spend(90,0,'Terminas la relación.');break;
 case 'baby':check(!w.birth,'Ya esperan un nacimiento.');w.birth=day()+270;milestone('La familia espera un bebé.');spend(45,0,'Preparan la llegada de un bebé.');break;
 case 'care':bond(p,3,{amistad:4});remember(p,'Tarde en familia con '+g.name);spend(90,3,'Tiempo compartido con '+p.name+'.');break;
 case 'intimacy':p.shared=d;bond(p,2,{amor:5});cost(4,60,'Compartes la tarde con '+p.name);break;
 case 'breaknews':w.newsfilter=$('findnews').value.trim().slice(0,50);break;
 default:return false
 }
 return true
}
function bornChild(){
 let id=g.people.length,name=choice(firsts,dobIndex())+' '+g.name.split(' ').at(-1);
 g.people.push(person({id,name,city:g.city,born:day(),trait:pick(traits),like:pick(likes),goal:pick(goals),job:'Estudiante',kin:'Hijo/a',home:'Hogar',last:-1,crew:false,weapon:0,cash:0,bond:70,love:0,memo:'Nacimiento'}));
 g.world.birth=0;g.world.tree.push(name+' · Hijo/a de '+g.name);milestone('Nace '+name);message(null,'La familia da la bienvenida a '+name+'.');log('Nace '+name+'.')
}
function dobIndex(){return day()+g.people.length}

