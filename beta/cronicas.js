// El calendario social utiliza el mismo reloj que las misiones.
function socialDay(d,notes){
 const w=g.world,now=new Date(Date.UTC(1990,0,1+d)),month=now.getUTCMonth(),date=now.getUTCDate(),partner=mate();
 if(w.board?.due<=d){
  let x=w.board,b=w.rivals[x.c];
  if(x.accepted){b.trust+=4;g.rep+=2;add(12);message(null,'La reunión con '+b.name+' terminó bien. Recibiste 12 PV por tu tiempo.')}
  else fact('La vacante de '+b.name+' se cubrió sin tu intervención.');
  w.board=null;
 }
 if(!w.team&&w.clan<0&&!w.board&&d%9===2){
  let b=w.rivals[g.city];if(b.members){w.board={c:g.city,due:d+3};message(null,b.leader+' busca a alguien para una reunión. Revisa la sección Bandas.')}
 }
 const seen=g.people.filter(p=>!p.departed&&(p.bond||p.kin));
 for(let p of seen){
  let date0=new Date(Date.UTC(1990,0,p.born+1));
  if(date0.getUTCMonth()===month&&date0.getUTCDate()===date){message(null,'Hoy cumple años '+p.name+'.');p.bday=d}
  if(p.partner!=null&&g.people[p.partner].departed)p.partner=null;
  if(p.bond>30&&d%11===p.id%11){p.mood=p.cash<10?'con preocupación':'de buen humor';if(p.mood==='con preocupación')message(p,'¿Me podrías recomendar para un turno? Tengo cuentas pendientes.')}
 }
 if(partner&&d%7===0){
  let affection=partner.rel.amor;
  if(d-(partner.shared??partner.last)>15){bond(partner,-3,{amor:-4,rencor:2});message(partner,'Hace semanas que apenas coincidimos. ¿Podemos reservar una tarde para nosotros?')}
  if(affection===0&&partner.rel.rencor>=18){message(partner,'Necesito seguir mi propio camino. Me voy.');partner.love=0;milestone('Terminó la relación con '+partner.name)}
 }
 if(w.courtship&&w.courtship.day<=d){
   let other=g.people[w.courtship.id];
   if(partner&&other&&other.id!==partner.id&&rnd()<.5){bond(partner,-15,{amor:-12,rencor:20});remember(partner,'Se enteró del coqueteo con '+other.name);message(partner,'Me contaron lo de '+other.name+'. Necesito una explicación.')}
   w.courtship=null
 }
 if(date===1){let title=['Nuevos horarios de autobús','Comienza la liga de fútbol','Abren las inscripciones de oficios','La muestra de cine llega a la capital','La marcha de trabajadores llena la plaza','El club convoca a un torneo de dominó','Comienza la feria de vacaciones','Las escuelas preparan el nuevo ciclo','El puerto recibe una feria del libro','Los bares organizan una noche de boleros','Los comercios anuncian horarios especiales','Se prepara el mercado de Navidad'][month];notes.push('Cultura · '+title+'.')}
 if(w.club&&w.club.until<d)w.club=null;
 if(w.ownerVisit&&w.ownerVisit.date<=d){
  const v=w.ownerVisit,h=w.shops[v.shop];
  message(null,h.owner+' dejó un recado. '+(h.status==='abierto'?'Hay un puesto de '+jobs[v.job][0]+' disponible en '+h.name+'.':'El local está cerrado por ahora.'));if(h.status==='abierto')w.jobTip=v;w.ownerVisit=null
 }
}
function opportunities(){
 let w=g.world,b=w.board;
 return b&&!b.accepted?row('Invitación de '+w.rivals[b.c].leader,'La propuesta vence al comenzar el '+fmtDate(b.due)+'.',B('Confirmar reunión · 45 min','meeting')):''
}
function extraLife(k,i,j){
 let w=g.world,p=g.people[i],q=w.shops[g.city*6+g.z];
 switch(k){
 case 'meeting':w.board.accepted=true;spend(45,0,'Confirmas la reunión.');break;
 case 'celebrate':pay(3);bond(p,8,{amistad:6});remember(p,'Se acordó de mi cumpleaños.');p.bday=-1;spend(30,1,'Celebración con '+p.name);break;
 case 'share':p.shared=day();bond(p,3,{amor:5});remember(p,'Pasearon por el barrio.');spend(60,2,'Paseo juntos.');break;
 case 'domino':{let win=rnd()<(w.athletic>=3?.65:.45);w.fun+=2;g.rep+=win?1:0;spend(40,2,win?'Ganas la partida de dominó. Te invitan a otra mesa.':'Te dejaron una ficha doble. La mesa pide revancha.');break}
 case 'askjob':w.ownerVisit={shop:g.city*6+g.z,date:day()+1,job:[0,1,2,3,5,8][g.z]};spend(15,0,q.owner+' promete dejarte un recado mañana.');break;
 case 'localjob':check(jobYear(w.jobTip.job)<=year()&&(jobSkill[w.jobTip.job]!==9||g.sim.license),'Revisa la época y tu licencia.');g.v2.jobCity=g.city;g.v2.career=g.v2.raise=0;g.job=w.jobTip.job;w.jobTip=null;spend(30,0,'Te contratan por recomendación en '+jobs[g.job][0]+'.');break;
 case 'readpaper':spend(10,0,'Lees los titulares en el quiosco.');idx=0;tab=8;break;
 case 'newspaper':pay(2);w.club={until:day()+7};spend(10,0,'Suscripción semanal. Un repartidor te deja el diario y las ofertas de empleo.');break;
 case 'abroad':{
  let dest=w.travel[i];check(dest&&g.stock>=5,'Necesitas cinco cajas y un contacto en el exterior.');g.stock-=5;let val=amt((g.local[g.city].price+1.5)*5);add(val);spend(180,2,'Exportas 5 cajas a '+dest+' por '+pv(val)+'.');break}
 case 'interview':{
   let a=w.rivals[i];check(a.members>0,'El grupo ya no opera.');g.rep++;a.trust++;spend(60,2,'Conversas con '+a.leader+' sobre el destino de sus '+a.members+' integrantes.');break}
 default:return false
 }
 return true
}
function streetOffer(){
 let p=g.people.find(p=>present(p)&&p.bond>0&&p.last!==day());
 return p?row(who(p)+' te saluda',p.rel.rencor>8?'— ¿Podemos aclarar lo que pasó?':'— ¡Oye, '+g.name.split(' ')[0]+'! ¿Tienes un momento para hablar?',B('Acercarme','talk '+p.id,true)):''
}

