'use strict';
function socialBeat(p,c,k,grade,data){
 let R=phrase,S=beat,a=g.sim,w=g.world,d=day(),ok=grade>=2,near=!c.call,n=friendName();
 const change=R('change','Quería preguntarte otra cosa.',1),kind=R('kind','Gracias por contármelo.',2),respect=R('respect','Está bien. Lo entiendo.',1),
 hobby=R('hobby','¿Qué haces cuando tienes un rato libre?'),work=R('work','¿Cómo te va en el trabajo?'),dream=R('goal','¿Qué planes tienes ahora?'),
 sales=near&&R('sales','¿Te interesa ver lo que vendo?'),warm=R('support','Estoy aquí si necesitas hablar.'),
 date=R('invite','¿Quedamos para otro día?'),meal=near&&p.lastOut!==d&&R('eatTogether','Te invito a una empanada.',15,.8),walk=near&&p.lastOut!==d&&R('walk','¿Damos una vuelta por aquí?',25),
 propose=near&&p.bond>=32&&!p.kin&&p.partner==null&&!mate()&&p.lastDate!==d&&p.rel.atraccion>=6&&R('dateYes','¿Vamos al café? Yo invito.',90,6),
 offer=near&&p.bond>=45&&!p.crew&&!p.kin&&R('recruit','¿Te gustaría un puesto en mi equipo?'),
 memory=(what,text)=>recordTopic(p,what,text),interest=interests[p.like]||interests.cine;
 switch(k){
 case 'resume':return S('Hace un rato te decía «'+c.pending.text+'»',R('continue','Sí, sigamos por ahí.',1),change);
 case 'continue':return S(c.pending.text,...c.pending.options);
 case 'known':{
  if(p.debt&&p.bond>=16)return S('¿Tienes un minuto, '+n+'? Me da pena pedirte un favor.',R('fare','Claro, ¿qué necesitas?'),R('recommend','Si es por trabajo, puedo recomendarte.'),R('respect','Ahora se me complica. Espero que puedas resolverlo.'));
  if(a.needs[0]<22&&p.bond>=15)return S('¿Has comido hoy, '+n+'? Te noto sin fuerzas.',R('food','No he tenido tiempo. ¿Y tú?'),R('tired','Es que dormí muy poco. ¿Cómo te va a ti?'));
  return S('¡Hola, '+n+'! '+(c.call?'Qué gusto que llames.':'Qué bueno verte por aquí.')+' ¿Cómo te ha ido?',g.job<0?R('workSearch','Sigo buscando trabajo. ¿Has oído de algún puesto?'):R('work','El trabajo me tiene ocupado. ¿Y a ti?'),R('local','Bien. ¿Hay novedades por el barrio?'),p.bond>=12?date:hobby)
 }
 case 'change':case 'pause':return S(k==='pause'?'Tómate tu tiempo. Te escucho.':'Claro, dime. ¿Qué tienes en mente?',...talkChanges(p,c));
 case 'kind':case 'respect':return S(k==='kind'?'Me alegra que me hayas escuchado. ¿Y tú cómo vas?':'Gracias por entender. ¿Y tú, todo bien?',g.job<0?R('workSearch','Busco empleo. ¿Conoces alguna vacante?'):R('tired','Los turnos me están agotando. ¿Cómo lo llevas tú?'),sales||dream,change);
 case 'recall':{
  let t=p.thread.what;p.recalled=p.thread.when;
  let lines={
   hobby:['Me acordé de nuestra charla sobre '+p.like+'. ¿Te cuento lo último?',R('hobbyMore','Sí, cuéntame.')],
   food:['Me acordé de la empanada que compartimos. Hoy pasé por el mismo puesto.',R('food','¿Ya comiste?')],
   sport:['Desde que salimos a caminar he vuelto varias veces a la plaza.',R('sport','¿Qué estás entrenando ahora?')],
   work:['¿Recuerdas cuando hablamos de mis horarios? Esta semana me tocó entrar temprano.',R('colleagues','¿Te llevas bien con los del nuevo turno?')],
   goal:['Sigo pensando en eso de '+p.goal+' que te conté.',R('help','¿Has pensado en cambiar el horario?')],
   secret:['Gracias por guardar lo que te conté sobre mi miedo a '+p.fear+'.',R('listen','¿Cómo te sientes ahora?')],
   paid:['No se me olvida que me ayudaste con los pasajes. Pude ir a trabajar toda la semana.',R('colleagues','¿Cómo va todo en el trabajo?')],
   tip:['Me acordé del puesto que te recomendé. ¿Cómo te va?',g.job<0?R('workSearch','Sigo buscando, ¿hay algo nuevo?'):R('myJob','Ahora trabajo de '+jobs[g.job][0]+'. ¿Y tú?')],
   feelings:['Me quedé pensando en lo que dijimos la última vez. Me gusta pasar tiempo contigo.',date],
   outing:['Me gustó el rato que pasamos juntos. ¿Te gustaría repetirlo?',date],
   gift:['Todavía guardo tu regalo. Me sacó una sonrisa el otro día.',R('hobby','Me alegra. ¿Qué más te gusta hacer?')],
   family:['El otro día, después de hablar de mi familia, por fin llamé a casa.',R('family','¿Cómo va todo por allá?')]
  };
  let [msg,next]=lines[t]||['¡Qué bueno volver a coincidir, '+n+'! ¿En qué andas?',work];return S(msg,next,kind,change)
 }
 case 'hobby':memory('hobby','Charlamos sobre '+p.like+'.');
  return S(interest[0],R('hobbyMore',interest[1]),R('hobbyPast',interest[3]),R('different','Nunca me ha interesado mucho. ¿Qué te gusta de eso?'));
 case 'hobbyMore':case 'hobbyPast':case 'different':{
  let second=k==='hobbyMore',line=second?interest[2]:interest[4];
  return S(line,second?R('hobbyPast',interest[3]):R('hobbyMore',interest[1]),p.bond>=12?date:R('friend','¿Con quién sueles compartir esa afición?'),change)
 }
 case 'friend':{
  let other=g.people.find(o=>o!==p&&o.city===p.city&&!o.task&&!o.kin&&!o.departed&&age(o)>=18&&!o.met&&!o.bond&&!(o.until>g.t));
  if(!near||!other||p.bond<10)return S('Con un par de amigos del barrio. La próxima vez que coincidamos te los presento.',R('local','¿Qué se comenta en el barrio?'),change);
  return S('Mira, ahí viene '+other.name+'. Trabaja de '+other.job+'. ¿Te presento?',R('presentFriend','Sí, preséntanos.',3,0,other.id),R('respect','En otra ocasión, gracias.'),change)
 }
 case 'local':{
  let q=w.plots.find(o=>o.c===p.city&&o.phase<2);c.rumor=q?{d:q.d,c:q.c,kind:q.kind}:null;
  if(q)return S('En la esquina están hablando de esto. '+plotText[q.kind][q.phase],R('rumor','¿Quién te lo contó?'),R('cause','¿Cómo podemos ayudar?'),change);
  return S('En la plaza se reúnen a jugar dominó. En el mercado, en cambio, todo el mundo habla de precios.',R('prices','¿Qué pasa con los precios?'),R('sport','¿Y tú haces ejercicio en la plaza?'),change)
 }
 case 'rumor':return S('Me lo contó un vecino. No vi lo que pasó, así que prefiero que revises las noticias antes de sacar conclusiones.',R('cause','¿Podemos hacer algo por el barrio?'),change);
 case 'cause':{
  let idx=w.plots.findIndex(o=>o.c===c.rumor?.c&&o.d===c.rumor?.d&&o.kind===c.rumor?.kind);
  return S('La asociación de vecinos publica las novedades en Historias. Con 10 PV y una hora de trabajo pueden hacer mucho.',idx>=0&&!w.plots[idx].help&&w.plots[idx].phase<2&&g.city===p.city&&R('volunteer','Voy a colaborar ahora.',60,10,idx),kind,change)
 }
 case 'volunteer':{let q=w.plots[data];check(q&&!q.help&&q.phase<2&&q.c===g.city,'Ya no necesitan más aportes.');q.help=1;remember(p,'Ayudamos en '+storyNames[q.kind]+'.');return S('Gracias. Voy a estar pendiente de cómo termina esto.',kind,change)}
 case 'family':memory('family','Hablamos de la familia.');
  return S(p.kin?'En casa todos quieren que nos veamos más seguido. ¿Vamos a reservar una tarde?':p.partner!=null?'En casa estamos bien. '+g.people[p.partner].name+' quiere que nos mudemos.':'Mi madre quiere reunirnos el domingo. Siempre terminamos discutiendo por dinero, pero esta vez quiero que salga bien.',p.kin?date:R('listen','¿Hay algo que te preocupe de eso?'),R('support','Cuenta conmigo si necesitas hablar.'),change);
 case 'sport':return S(p.habit===2?'Estoy practicando boxeo. Lo que más me cuesta es aguantar hasta el final.':'Me gusta caminar un rato antes de empezar el día. En la plaza hay buena sombra.',walk,R('routineTalk','¿A qué hora sueles ir?'),change);
 case 'routineTalk':return S(p.habit===2?'Casi siempre ando por el club a las seis de la tarde.':'Si no tengo que trabajar, salgo temprano. La plaza está tranquila a esa hora.',walk||date,kind,change);
 case 'food':return S(p.vitals[0]<30?'Todavía no he comido. Hasta el olor del pan me distrae.':'Estaba pensando en las empanadas del mercado. Me recuerdan a las de mi casa.',meal,R('recipe','¿Qué les ponían en tu casa?'),change);
 case 'recipe':return S('Mi mamá mezclaba queso con un toque de papelón. Decía que la receta era un secreto y luego se la daba a todo el mundo.',meal,kind,change);
 case 'walk':case 'eatTogether':{
  let food=k==='eatTogether';p.lastOut=d;
  if(food){a.needs[0]=clip(a.needs[0]+15);p.vitals[0]=clip(p.vitals[0]+30)}else{gain(5);a.condition=clip(a.condition+1)}
  bond(p,3,{amistad:4});memory(food?'food':'sport',food?'Compartimos una empanada.':'Dimos una vuelta por el barrio.');
  return S(food?'Gracias. Hasta la masa sabe a las que hacían en casa.':'Hacía tiempo que no caminaba tanto sin mirar la hora.',food?R('recipe','¿Cómo las preparaban?'):R('routineTalk','¿Cuándo vuelves a entrenar?'),date,change)
 }
 case 'affection':return S('Hace días que quiero preguntarte algo. ¿Te gustaría que saliéramos juntos?',R('flirt','Sí, me gusta mucho estar contigo.'),R('friendsOnly','Te aprecio, pero prefiero que sigamos como amigos.'),R('space','Necesito pensarlo. Hablamos luego.'));
 case 'friendsOnly':p.boundary=d+14;return S('Gracias por decírmelo. Para mí también importa nuestra amistad.',hobby,change);
 case 'flirt':{
  if(p.kin||p.partner!=null||p.bond<22||p.rel.rencor>=8||(!ok&&c.node!=='affection')||p.boundary>d){
   p.boundary=d+4;return S('Te aprecio, pero prefiero que sigamos como amigos.',R('respect','Por supuesto. Gracias por decírmelo.'),change)
  }
  if(mate()&&mate()!==p)w.courtship={day:d+2,id:p.id};
  bond(p,0,{atraccion:9});memory('feelings','Hablamos de lo que sentimos.');
  return S('A mí también me pasa. A veces llego a casa y me quedo pensando en nuestra conversación.',R('feeling','¿Desde cuándo te pasa eso?'),date,change)
 }
 case 'feeling':return S('Desde que empecé a buscar excusas para volver a verte. ¿Te gustaría salir conmigo?',propose||date,R('respect','Prefiero ir con calma.'),change);
 case 'dateYes':{
  check(!mate()&&p.partner==null&&!p.kin&&p.lastDate!==d&&near,'No pueden salir en este momento.');
  p.lastDate=d;p.love++;bond(p,10,{amor:12,atraccion:4});memory('outing','Salimos al café.');g.energy=clip(g.energy-4);
  return S(p.love>=2?'Quiero que seamos pareja. Me alegra que hayamos dado este paso.':'Fue una buena primera cita. ¿Repetimos otro día?',date,dream,change)
 }
 case 'invite':if(p.appointment)return storyBeat(p,c,'scheduled',grade);
  if(p.bond<10||!ok)return S('Esta semana se me complica. ¿Seguimos hablando otro día?',respect,change);
  return S('¿Mañana en el club de '+cities[p.city]+'? Puedo entre las cinco y las ocho de la tarde.',R('book','De acuerdo, nos vemos allí.'),R('respect','A esa hora se me complica. Otro día será.'));
 case 'book':if(!p.appointment)p.appointment=d+1;remember(p,'Quedamos en el club el '+fmtDate(p.appointment)+'.');
  return S('Anotado. '+fmtDate(p.appointment)+', de 17 a 20 en el club de '+cities[p.city]+'.',kind,change);
 case 'scheduled':return S('Nos vemos en el club de '+cities[p.city]+' el '+fmtDate(p.appointment)+', de 17 a 20. ¿Todo sigue en pie?',R('kind','Sí, allí estaré.'),R('unbook','Tengo que cancelar, perdona.'));
 case 'unbook':p.appointment=0;remember(p,'Avisó con tiempo que no podía venir.');return S('Gracias por avisar. Aprovecharé la tarde para mis cosas.',dream,change);
 case 'arrive':memory('outing','Cumplió la cita en el club.');return S('¡Viniste! Guardé una mesa junto a la ventana. ¿Qué te apetece hacer?',propose||meal,walk||dream,R('hobby','Podemos hablar de lo que te gusta.'));
 case 'couple':return S('Te extrañé, '+n+'. ¿Cuándo vamos a tener una tarde para nosotros?',near&&R('afternoon','Tengo un rato ahora. ¿Salimos a tomar café?',60,4),date,R('listen','¿Te preocupa cómo van las cosas entre nosotros?'));
 case 'afternoon':p.shared=d;bond(p,3,{amor:5});memory('outing','Compartimos una tarde juntos.');return S('Esto era lo que necesitaba. Me gustaría que habláramos un poco del futuro.',dream,R('family','¿Cómo te imaginas nuestra vida en familia?'),change);
 case 'hurt':return S(p.rel.rencor>=10?'Todavía me duele lo que pasó. Quisiera escuchar tu versión.':'Me quedé esperando y no supe qué pasó. ¿Me lo explicas?',R('sorry','Lo siento. Debí hablar contigo antes.'),R('space','Entiendo cómo te sientes. Te daré tiempo.'),R('dismiss','No tengo por qué darte explicaciones.',1));
 case 'sorry':p.missed=false;bond(p,2,{rencor:-9});remember(p,'Me pidió disculpas.');
  return S(p.rel.rencor>5?'Te escucho, pero necesito tiempo para volver a confiar.':'Gracias por reconocerlo. Me gustaría que pasáramos la página.',R('space','Te daré el tiempo que necesites.'),change);
 case 'space':c.done=true;return S('Gracias por respetarlo. Hablamos otro día.',kind,change);
 case 'dismiss':bond(p,-8,{rencor:13});remember(p,'Discutimos y preferí terminar la conversación.');c.done=true;return S('Eso me dolió. Mejor lo dejamos aquí.',kind,change);
 case 'gift':{
  let items=w.bag.map((v,i)=>v.where===-1&&R('gave','Regalar '+goods[v.type][0]+'.',3,0,i)).filter(Boolean);
  const idx=(Number(data)||0)%Math.max(1,items.length);
  return S('¿Qué me querías dar?',...items.slice(idx,idx+2),items.length>2?R('gift','Déjame buscar en el bolso.',1,0,(idx+2)%items.length):change,kind)
 }
 case 'gave':{
  let v=w.bag[data];check(v&&v.where===-1&&near,'Ya no llevas ese regalo encima.');w.bag.splice(data,1);(p.gifts??=[]).push(v.type);bond(p,3,{amistad:4});memory('gift','Recibió '+goods[v.type][0]+'.');return S('¡Qué detalle! Gracias por acordarte de mí.',hobby,change)
 }
 case 'lifeNews':{let t=p.told;delete p.told;
  if(t.next==='loan')return S(t.text,R('space','Necesito tiempo para pensar en esto.'),R('explainLoan','¿Por qué no me dijiste la verdad antes?'));
  return S(t.text,t.next==='work'?work:t.next==='sales'?sales||dream:R('family','¿Y en casa cómo se lo tomaron?'),R('listen','¿Cómo te sientes con ese cambio?'),change)}
 default:return dealsBeat(p,c,k,grade,data)
 }
}

function dealsBeat(p,c,k,grade,data){
 let R=phrase,S=beat,a=g.sim,w=g.world,d=day(),near=!c.call;
 let change=R('change','Quisiera hablar de otra cosa.',1),kind=R('kind','Gracias por avisarme.',1),respect=R('respect','Entiendo. Lo dejamos para otra ocasión.'),
 work=R('work','¿Qué tal va el trabajo?'),sales=near&&R('sales','¿Te interesa ver lo que vendo?'),
 team=near&&p.bond>=45&&!p.crew&&!p.kin&&R('recruit','¿Te gustaría trabajar conmigo?');
 switch(k){
 case 'explainLoan':return S('Me dio vergüenza aceptar que necesitaba ayuda. Me equivoqué.',R('space','Prefiero dejarlo aquí.'),R('forgiveLoan','Lo que me molestó fue que me ocultaras la verdad.'));
 case 'forgiveLoan':p.rel.rencor=clip(p.rel.rencor-7);return S('Tienes razón. Si vuelvo a necesitar algo, te lo diré de frente.',kind,change);
 case 'mail':{
  let m=c.mail,ageMsg=d-m.day;
  if(m.kind==='loan'){p.told={day:d,text:m.text,next:'loan'};return socialBeat(p,c,'lifeNews',grade,data)}
  if(m.kind==='hurt')return storyBeat(p,c,'hurt',grade);
  if(m.kind==='club'&&p.appointment)return storyBeat(p,c,'scheduled',grade);
  if(m.kind==='club'&&ageMsg===0)return S('¿Qué dices? ¿Jugamos dominó mañana en el club de '+cities[p.city]+' entre las cinco y las ocho?',R('book','Sí, cuenta conmigo.'),R('respect','Mañana no puedo, gracias por invitarme.'));
  if(m.kind==='club')return S('¿Recibiste a tiempo mi invitación al dominó? Podemos buscar otra fecha.',R('invite','¿Cuándo estás libre?'),respect);
  if(m.kind==='partner'&&p.love>=2)return storyBeat(p,c,'couple',grade);
  if(m.kind==='goal')return storyBeat(p,c,p.resultTalk?'progress':p.planDay?'waiting':'goal',grade);
  if(m.kind==='sport'||m.kind==='hobby')return storyBeat(p,c,m.kind,grade);
  if(m.kind==='fair')return S('Ya te entregué tu parte de la feria. ¿Cómo lo ves?',R('prices','¿Qué precios viste en la feria?'),kind,change);
  if(m.kind==='money')return S('¿Recibiste el dinero que te envié?',R('kind','Sí, ya lo recibí. Gracias.'),sales||change);
  if(m.kind==='closed')return S('Sigo pensando lo mismo. Necesito un poco de distancia.',R('space','Lo respeto. Hablamos otro día.'),R('sorry','Siento que termináramos así.'));
  if(m.kind==='work'&&/recomendar/.test(m.text))return S('Sigo buscando un turno extra. ¿Conoces a alguien que necesite ayuda?',R('recommend','Sí, voy a recomendarte.'),team,respect);
  if(m.kind==='work')return S('Gracias por llamarme. Necesitaba contarle a alguien cómo me fue.',work,R('listen','¿Te preocupa algo en particular?'));
  return S('Qué bueno que recibiste el recado. Quería saber qué opinas.',R('listen','Lo leí. ¿Cómo te sientes ahora?'),R('support','Cuenta conmigo si necesitas hablar.'),change)
 }
 case 'prices':{let id=(d+p.id)%10,q=quote(id,p.city);
  return S('Por aquí la referencia de '+products[id][0]+' está en '+pv(q.retail)+'. Algunos vendedores piden bastante más.',sales,team||R('local','¿Y qué más se comenta por aquí?'),change)}
 case 'customer':p.salesTalk=p.buys;return S('La última compra me salió buena. ¿Sigues vendiendo?',sales||R('prices','Sí, ¿cómo están los precios por tu zona?'),R('respect','Hoy no tengo nada que ofrecerte.'),change);
 case 'sales':{
  let budget=amt(Math.max(0,p.cash-(p.reserved||0)));
  if(!near||budget<.1)return S(near?'Hoy estoy sin efectivo. Prueba otro día.':'Prefiero ver la mercancía en persona.',R('prices','¿Cómo van los precios?'),respect,change);
  return S('Puedo gastar hasta '+pv(budget)+'. ¿Qué tienes para ofrecerme?',R('showStock','Te muestro mi mercancía.',2),p.bond>=25&&R('proposal','¿Te interesaría invertir en un puesto compartido?'),R('prices','Antes quiero conocer los precios del barrio.'),change)
 }
 case 'proposal':
  if(p.associate)return dealsBeat(p,c,'associate',grade);
  if(p.cash-(p.reserved||0)<8||grade<2)return S('Por ahora no quiero comprometer mis ahorros.',sales||work,respect,change);
  return S('Podemos probar con un puesto en la feria. Ponemos 8 PV cada uno. En tres días repartimos lo que haya, aunque sea menos de lo invertido.',R('acceptDeal','Acepto el riesgo. Pongo mi parte.',15,8),R('respect','Prefiero esperar.'),change);
 case 'acceptDeal':check(!p.associate&&p.cash-(p.reserved||0)>=8,'Ya no tiene dinero para invertir.');p.cash=amt(p.cash-8);p.associate={end:d+3,city:p.city};remember(p,'Invertimos en la feria hasta '+fmtDate(d+3)+'.');return S('Yo me encargo de abrir el puesto. Te aviso el '+fmtDate(d+3)+' cuando haga las cuentas.',R('prices','¿Qué precios se manejan por aquí?'),kind,change);
 case 'associate':return S('La feria sigue en marcha. El '+fmtDate(p.associate.end)+' repartimos el dinero.',R('prices','¿Cómo va el mercado?'),kind,change);
 case 'recruit':{
  if(!near||p.bond<45||p.crew||p.kin)return S('Prefiero esperar antes de cambiar de trabajo.',work,respect);
  return S('Me interesa formar parte de tu equipo, pero necesito saber cuánto me vas a pagar.',R('teamYes','Te contrato por 5 PV diarios. Cubro el ingreso.',30,12),R('conditions','¿Qué necesitas para aceptar?'),respect)
 }
 case 'conditions':return S('Con un sueldo de 5 PV diarios y una persona que me enseñe el oficio me arreglo.',R('teamYes','De acuerdo, te contrato y luego vemos la formación.',30,12),respect);
 case 'teamYes':check(near&&!p.crew&&!p.kin&&p.bond>=45,'Esa contratación ya no está disponible.');p.crew=true;p.pay=5;bond(p,0,{lealtad:8});remember(p,'Se incorporó al equipo.');log(p.name+' se une al equipo por 5 PV diarios.');return S('¡Trato hecho! ¿Dónde quieres que empiece?',R('crew','Primero hablemos de tu puesto.'),R('coach','Vamos a practicar juntos.',60,6),change);
 case 'crew':return S('Ahora estoy de '+roles[p.role].toLowerCase()+'. '+(p.training<6?'Me vendría bien practicar un poco más.':'Ya le agarré el ritmo al puesto.')+' ¿Qué necesitas de mí?',R('morale','¿Cómo va el equipo?'),near&&p.training<20&&R('coach','Vamos a repasar el trabajo.',60,6),R('wage','¿Estás conforme con el sueldo?'));
 case 'morale':return S(p.rel.lealtad<30?'Hay dudas. Nos gustaría saber si podemos contar contigo.':'El equipo está tranquilo. Ayuda mucho saber con quién contamos.',R('wage','¿Y cómo estás con el sueldo?'),R('support','Quiero que me digas si algo te preocupa.'),change);
 case 'coach':check(p.crew&&!p.task,'Ya no está disponible.');p.training=Math.min(20,p.training+2);gain(20);return S('Ahora sí entiendo lo que me estabas pidiendo. Gracias por dedicarme tiempo.',R('morale','¿Y los demás cómo van?'),change);
 case 'wage':return S('Gano '+pv(p.pay)+' al día. Un aumento me ayudaría con los gastos de casa.',R('raise','Te aumento 1 PV al día a partir de hoy.',5),R('respect','Ahora mismo no puedo ofrecerte más.'),change);
 case 'raise':check(p.crew,'Ya no pertenece al equipo.');p.pay++;bond(p,3,{lealtad:5});return S('Con '+pv(p.pay)+' diarios voy a poder organizarme mejor.',R('morale','¿Qué tal te llevas con los demás?'),change);
 case 'scheme':return S('Dicen que alguien en el mercado me guarda un puesto si le adelanto 3 PV. ¿Me los prestas hasta mañana?',R('doubt','¿Quién te ofreció el puesto?'),R('trustStory','Está bien. Te presto el dinero.',3,3),R('respect','Hoy no puedo prestarte dinero.'));
 case 'doubt':return S(p.untrue?'No recuerdo el nombre. ¿De verdad necesitas tantos detalles?':'La encargada del turno de la mañana. Puedes preguntarle en la feria.',R('trustStory','De acuerdo. Te presto los 3 PV.',3,3),R('respect','Prefiero no arriesgarme.'),R('confront','No me convence lo que dices.'));
 case 'confront':if(p.untrue){p.untrue=false;bond(p,-3);remember(p,'Admitió haber inventado la historia del puesto.');return S('Tienes razón. No hay ningún puesto. Me dio vergüenza decirte que debía dinero.',R('listen','Cuéntame qué te preocupa de verdad.'),R('space','Prefiero dejarlo aquí.'))}
  return S('Entiendo que tengas dudas. Buscaré otra solución.',respect,change);
 case 'trustStory':check(!p.smallLoan,'Ya existe un préstamo.');p.smallLoan={due:d+1,falseStory:!!p.untrue};p.cash=amt(p.cash+3);remember(p,'Le presté 3 PV para el puesto.');return S('Gracias. Mañana te aviso cómo me fue.',kind,change);
 default:throw Error('Escena desconocida. Vuelve a abrir la conversación.')
 }
}
function personalStories(p,d){
 if(p.associate&&d>=p.associate.end){
  let city=p.associate.city,amount=amt(Math.max(0,(4+rnd()*9)*g.local[city].demand/100));
  add(amount);p.cash=amt(p.cash+amount);delete p.associate;let text='Cerró la feria. Recibimos '+pv(amount)+' cada uno por nuestra inversión de 8 PV.';
  message(p,text,'fair');remember(p,text);log(text);p.told={day:d,text,next:'sales'}
 }
 if(p.smallLoan&&d>=p.smallLoan.due){
  let paid=!p.smallLoan.falseStory&&p.cash>=3;
  if(paid){p.cash=amt(p.cash-3);add(3)}else bond(p,-6,{rencor:7});
  let text=paid?'Te devolví los 3 PV. Gracias por confiar en mí.':p.smallLoan.falseStory?'No había un puesto. Te mentí y gasté el dinero.':'No puedo devolverte los 3 PV que te debo.';
  message(p,text,paid?'money':'loan');remember(p,text);p.told={day:d,text,next:paid?'work':'loan'};delete p.smallLoan;p.untrue=false
 }
}

