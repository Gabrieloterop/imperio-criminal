'use strict';
// La línea y las opciones se escriben juntas para que cada respuesta tenga un antecedente.
const interests={
 'béisbol':['En el último juego mi papá perdió la voz gritando desde la tribuna.','¿De qué equipo son?','Del Puerto. Hasta cuando vamos de últimos, él saca la gorra y dice que este es nuestro año.','¿Prefieres jugar o mirar?','Jugar. Me ponen en segunda base porque no le tengo miedo a la pelota.'],
 'cine':['El cine del centro da dos películas por una entrada. La última vez me quedé hasta el cierre.','¿Cuál te gustó más?','La segunda. Era de dos hermanos que se reencuentran en un tren. Nadie en la sala se movió hasta que prendieron las luces.','¿Siempre vas a la función doble?','Cuando puedo. Mi mamá me llevaba los domingos y todavía guardo las entradas.'],
 'música':['Grabé mi canción favorita en un casete y el locutor se puso a hablar justo al final.','¿Vas a intentar grabarla otra vez?','Ya dejé el casete puesto. Si vuelve a sonar, esta vez no se me escapa.','¿Le has pedido una canción al locutor?','Una vez dediqué un bolero a mi abuela. Se enteró todo el edificio.'],
 'motores':['En la avenida hay un sedán del 68 que lleva años sin moverse. Me encantaría verlo rodar.','¿Conoces al dueño?','Es vecino de mi mamá. Dice que me va a enseñar las fotos del día que lo compró.','¿Quién te enseñó de autos?','Un tío que tenía un taller. De tanto ir los sábados terminé aprendiendo.'],
 'cocina':['Por fin hice las empanadas de mi abuela. Nos peleamos por la última.','¿De qué las hiciste?','De queso, con la masa apenas dulce. Mi abuela dice que todavía me falta práctica.','¿Te enseñó tu abuela?','Sí. Ella mide todo a ojo y después se extraña cuando a mí me salen distintas.'],
 'caballos':['Cada domingo me levanto temprano para ver a los caballos antes de la carrera.','¿Tienes algún favorito?','Lucero. Siempre sale de último y en la recta se luce.','¿Desde cuándo vas al hipódromo?','Desde que mi tío trabajaba en las caballerizas. Me dejaba ponerles nombre a los potrillos.']
};
function mailKind(text){
 let t=norm(text);
 for(let [key,re] of [['hurt',/esperando|paso algo|explicacion|te espere|avisaras/],['club',/club|domino/],['partner',/cenamos|tarde para/],['work',/turno|empleo|trabajo|puesto/],['goal',/horario|plan|queria contarte/],['sport',/entrenando|caminar/],['hobby',/anuncio|leer una hora/],['money',/factura/],['closed',/me voy|seguir mi propio|renunc/]])if(re.test(t))return key;
 return 'news'
}
function talkChanges(p,c){
 const R=phrase;
 let choices=[
  p.crew&&R('crew','¿Cómo te va con el equipo?'),
  p.love>=2&&R('couple','¿Cómo te sientes con lo nuestro?'),
  p.bond>=45&&!p.crew&&!p.kin&&!c.call&&R('recruit','¿Te interesaría trabajar conmigo?'),
  p.bond>=22&&!p.kin&&p.love<2&&p.partner==null&&!(p.boundary>day())&&R('flirt','Me gusta pasar tiempo contigo. ¿Tú cómo lo ves?'),
  p.bond>=38&&R('secret','Hay algo que te preocupa, ¿verdad?'),
  p.bond>=18&&R('family','¿Cómo van las cosas en casa?'),
  p.bond>=12&&!p.appointment&&R('invite','¿Nos vemos otro día?'),
  p.bond>=10&&R('goal','¿Qué te gustaría hacer este año?'),
  R('work','¿Cómo te va en el trabajo?'),R('hobby','¿Qué haces cuando tienes tiempo libre?'),
  R('local','¿Qué se comenta en tu barrio?'),R('sport','¿Te gusta entrenar?'),
  !c.call&&R('food','¿Ya comiste?'),!c.call&&R('sales','Tengo mercancía a la venta. ¿Te interesa?'),
  !c.call&&p.bond>=12&&g.world.bag.some(x=>x.where===-1)&&R('gift','Tengo algo para ti.'),
  !c.call&&p.bond>=20&&R('friend','¿Conoces a alguien que me puedas presentar?')
 ].filter(o=>o&&!c.used.includes(o.to)&&o.to!==c.node&&o.to!==c.initial);
 if(choices.length<2)return [choices[0]||R('listen','Me gustaría saber cómo te sientes.'),R('wrap','Perdona, se me fue la idea. Hablamos luego.',1)];
 let start=(c.shift*2)%choices.length;c.shift++;
 return [choices[start],choices[(start+1)%choices.length],choices.length>2&&R('pause','Dame un segundo. Quería preguntarte otra cosa.',1)]
}
function storyBeat(p,c,key,grade,data){
 const R=phrase,S=beat,d=day(),w=g.world,a=g.sim,name=friendName(),ok=grade>=2,near=!c.call,known=p.bond>=12;
 const move=R('change','Quería hablarte de otra cosa.',1),
  intro=p.introduced||known?R('hobby','¿Qué haces cuando sales del trabajo?'):R('introduce','Por cierto, soy '+name+'. ¿Y tú?',2),
  askJob=R('work','¿En qué trabajas?'),askFun=R('hobby','¿Qué haces en tu tiempo libre?'),
  askPlan=R('goal','¿Qué te gustaría hacer más adelante?'),
  takeCare=R('kind','Gracias por contármelo.',1),
  sell=near&&R('sales','Estoy vendiendo algunas cosas. ¿Te interesa verlas?'),
  meet=(!p.appointment&&p.bond>=10)?R('invite','¿Te gustaría que nos viéramos otro día?'):askFun,
  offer=(p.supported!==d&&!p.promise)&&R('promise','Te prometo 5 PV para el pasaje en dos días.',3),
  share=near&&p.lastOut!==d&&R('eatTogether','Te invito a una empanada.',15,.8),
  walk=near&&p.lastOut!==d&&R('walk','¿Damos una vuelta juntos?',25),
  personal=p.bond>=22&&!p.kin&&p.partner==null&&p.love<2?R('flirt','Me gusta estar contigo. ¿Te pasa lo mismo?'):meet,
  compact=(s)=>S(s,takeCare,move);
 const interest=interests[p.like]||interests.cine;
 const memory=(what,text)=>recordTopic(p,what,text);
 switch(key){
 case 'wrap':c.done=true;return S(c.call?'Me alegró escucharte. Cuídate.':'Nos vemos, '+name+'. Que te vaya bien.',takeCare,move);
 case 'first':{
  if(g.sim.place===6&&!c.call)return storyBeat(p,c,'street_bus',grade);
  if(!c.call&&g.sim.place===1)return S('¿Vas a usar las pesas? Me falta una serie y ya termino.',R('sport','Adelante. ¿Qué estás entrenando?'),R('introduce','No hay prisa. Por cierto, soy '+name+'.'),R('routineTalk','¿A qué hora sueles entrenar?'));
  if(!c.call&&g.z===1)return S('¿Tú también estás comparando precios? Hoy cada puesto me dice algo distinto.',R('prices','¿Qué precios te ofrecieron?'),sell,R('workSearch','En realidad busco trabajo por aquí. ¿Sabes de algo?'));
  if(!c.call&&g.z===2)return S('Disculpa, ¿esta es la fila para preguntar por trabajo?',R('workSearch','Eso creo. ¿Sabes qué puestos hay?'),R('local','No estoy seguro. ¿Conoces el centro?'),intro);
  if(!c.call&&g.z===4)return S('¿Está libre la silla? Con la música tan alta no se escucha nada en la otra mesa.',R('introduce','Sí, siéntate. Soy '+name+'.'),R('hobby','Adelante. ¿Qué haces para divertirte?'),R('mistake','Perdona, esperaba a otra persona.',1));
  if(!c.call&&g.z===5)return S('¿También buscas habitación? Me dijeron que hoy quedan pocas camas.',R('local','¿Conoces bien esta zona?'),R('introduce','Solo estoy de paso. Me llamo '+name+'.'),R('broke','Estoy buscando algo económico. Apenas me alcanza.'));
  if(p.trait==='reservado'||p.trait==='prudente')return S('Hola. ¿Nos conocemos de algún lado?',R('introduce','Creo que no. Soy '+name+'. ¿Cómo te llamas?'),R('local','Tal vez de por aquí. ¿Conoces el barrio?'),R('mistake','Disculpa, te confundí con alguien.',1));
  return S('Hola, soy '+who(p)+'. ¿Es la primera vez que vienes por aquí?',R('new','Sí, apenas estoy conociendo el barrio. Me llamo '+name+'.'),R('regular','Paso seguido. Soy '+name+'. ¿Y tú?',2),R('workSearch','Estoy buscando trabajo. ¿Sabes de algún puesto?'))
 }
 case 'mistake':return S('No te preocupes. Me pasa seguido. ¿Buscas a alguien?',R('introduce','Ya se fue, pero podemos conocernos. Soy '+name+'.'),R('local','Alguien que me oriente por aquí. ¿Qué se comenta en el barrio?'));
 case 'introduce':p.introduced=true;return S('Me llamo '+p.name+'. Mucho gusto, '+name+'. ¿Qué te trae por aquí?',g.job<0?R('workSearch','Estoy buscando un primer empleo.'):R('myJob','Trabajo de '+jobs[g.job][0]+'. ¿Y tú?'),R('local','Quiero conocer mejor este barrio.'),R('regular','Quería conocer gente. ¿Vienes seguido?'));
 case 'new':case 'regular':p.introduced=true;return S((key==='new'?'Mucho gusto, '+name+'. ':'Sí, suelo pasar por aquí. ')+'A veces me quedo un rato al salir del trabajo. Me sirve para despejarme.',askJob,R('hobby','¿Y qué más haces para distraerte?'),R('local','¿Qué se comenta en la zona?'));
 case 'street_bus':return S(c.opening||'Disculpa, ¿sabes si ya pasó el autobús del centro?',R('busWait','No lo he visto pasar. ¿También vas al centro?',1),R('rush','Parece que viene con retraso. ¿Tienes prisa?',2),R('directions','No sé, pero podemos preguntar en el quiosco.',2));
 case 'directions':return S('El señor del quiosco dice que todavía no ha pasado. Menos mal, ya creía que iba a llegar tarde.',R('rush','¿Tienes que estar en algún sitio a una hora fija?'),intro);
 case 'busWait':return S('Sí. Tengo que pasar por el centro antes de entrar a trabajar. ¿Tú también estás esperando?',R('rush','Sí. ¿Vas bien de tiempo?'),R('directions','No, pero puedo preguntar por el autobús en el quiosco.'),intro);
 case 'rush':p.busDay=d;p.busClosed=false;memory('bus','En la parada me contó que tenía un turno nuevo.');
  return S('Hoy empiezo en un turno nuevo y no quiero llegar tarde el primer día.',R('busJob','¿En qué vas a trabajar?'),R('encourage','Todavía hay tiempo. Respira un poco.',2),R('taxi','¿Quieres que compartamos un taxi?'));
 case 'busJob':if(p.candidate)return S('Por ahora busco trabajo. ¿También estás buscando?',R('workSearch','Sí. ¿Has visto alguna vacante?'),askPlan,move);return S('Trabajo de '+p.job+'. Me costó conseguir este horario. Por fin voy a tener las tardes libres.',R('workSearch','¿Sabes si están buscando a alguien más?'),R('goal','¿Qué piensas hacer con las tardes libres?'),intro);
 case 'encourage':return S('Tienes razón. Salí con tanta anticipación que ni desayuné.',share,R('busJob','¿Y qué trabajo te tiene así?'),intro);
 case 'taxi':return S('El taxi nos cobra 4 PV entre los dos. Yo puedo poner mi mitad. ¿Nos vamos?',R('taxiYes','Sí, vamos al centro.',12,2),R('busJob','Mejor esperemos. ¿En qué trabajas?'),R('directions','Voy a preguntar por el autobús primero.'));
 case 'taxiYes':delete g.lastDoor3;delete g.node3;g.z=2;a.place=-1;c.spot=talkSpot();p.cash=amt(Math.max(0,p.cash-2));p.taxiDay=d;remember(p,'Compartimos un taxi al centro.');
  return S('¡Llegamos con tiempo! Gracias por compartir el taxi conmigo.',R('busJob','Me alegro. ¿Cuál es tu puesto?'),intro);
 case 'busAfter':p.busClosed=true;memory('shift','Me contó cómo terminó el primer día del nuevo turno.');
  return S((d===p.busDay+1?'¡Lo de ayer! ':'¿Recuerdas el día que coincidimos en la parada? ')+(p.taxiDay===p.busDay?'El taxi nos salvó. ':'El autobús apareció justo a tiempo. ')+'Llegué antes que el encargado.',R('shiftResult','¿Cómo te fue con el nuevo horario?'),R('colleagues','¿Qué tal tus compañeros?'),R('workSearch','¿Supiste si necesitan a alguien más?'));
 case 'shiftResult':return S('Me equivoqué de puerta al entrar y acabé en la oficina del jefe. Por suerte se lo tomó con humor.',R('colleagues','¿Y el resto del equipo te ayudó?'),R('goal','¿Te quedó tiempo para tus planes?'),move);
 case 'street_calle':return S(c.opening||'Disculpa, ¿queda lejos la oficina de empleo?',R('workSearch','Queda en el centro. ¿También buscas otro empleo?'),R('busWait','Puedes tomar el autobús. ¿Vas al centro?'),intro);
 case 'street_turno':return S(c.opening||'¿Qué tal te fue en el turno?',R('colleagues','Bien, aunque sigo conociendo a los demás. ¿Cómo te llevas con ellos?'),R('tired','Hoy terminé sin fuerzas. ¿También te pasa?'),R('workSearch','Quisiera cambiar de puesto. ¿Sabes de alguna vacante?'));
 case 'street_deporte':return S(c.opening||'¿Vienes siempre a entrenar a esta hora?',R('sport','Cuando puedo. ¿Qué entrenas tú?'),walk,R('tired','Hoy ya llegué a mi límite. ¿Cómo descansas tú?'));
 case 'street_ventas':return S(c.opening||'¿Lo que compraste es para vender?',R('sales','Sí. ¿Estás buscando algo en particular?'),R('prices','Depende del precio. ¿Qué has visto en el mercado?'),R('local','Es para mí. ¿Conoces otros mercados?'));
 case 'street_local':return S(c.opening||'¿Es la primera vez que vienes?',R('new','Sí. ¿Vienes seguido por aquí?'),R('regular','Ya había venido antes. Soy '+name+'.'),R('local','Sí, ¿qué se comenta por esta zona?'));
 case 'street_barrio':return S(c.opening||'¿Está libre este asiento?',R('introduce','Sí, adelante. Soy '+name+'. ¿Y tú?'),R('tired','Claro. ¿Día largo?'),R('mistake','Perdona, estoy esperando a alguien.',1));
 case 'street_friend':return S(c.opening,askJob,askFun,askPlan);
 case 'work':case 'myJob':
  if(p.candidate)return S('Estoy buscando empleo. Me gustaría tener un horario fijo para poder ahorrar.',R('goal','¿Para qué estás ahorrando?'),R('workSearch','¿Dónde buscas trabajo?'),move);
  memory('work','Hablamos del trabajo de '+p.job+'.');
  return S('Trabajo de '+p.job+'. '+(p.trait==='ambicioso'?'Estoy pensando en pedir un aumento.':'Lo que más me cuesta son los horarios.'),R('pay','Si no te incomoda, ¿cuánto ganas?'),R('colleagues','¿Qué tal te llevas con el equipo?'),R('workSearch','¿Están contratando?'));
 case 'pay':
  if(!known&&p.trait==='reservado')return S('Eso prefiero guardármelo. Espero que no te moleste.',R('colleagues','Claro. ¿Te gusta el ambiente al menos?'),R('respect','Lo entiendo, perdona la pregunta.',1));
  return S('Recibo '+pv(p.crew?p.pay:p.salary)+' por '+(p.crew?'día':'turno')+'. '+(p.cash<15||p.debt?'Este mes el pasaje me está comiendo el sueldo.':'Estoy guardando una parte para '+p.goal+'.'),p.cash<15||p.debt?offer:askPlan,R('tired','¿Te quedan ganas de hacer algo después del turno?'),move);
 case 'colleagues':return S('Hay de todo. Una compañera me cubrió cuando tuve que salir corriendo por un asunto familiar. Todavía se lo debo.',R('family','¿Se resolvió lo de tu familia?'),R('friend','¿Me presentarías a alguien del equipo algún día?'),move);
 case 'workSearch':{
  let idx=jobs.findIndex(j=>j[0]===p.job);
  if(idx<0||jobSkill[idx]===9&&!a.license||jobs[idx][1]>g.skill)idx=0;
  return S('En el tablón vi un puesto de '+jobs[idx][0]+'. ¿Quieres que pregunte por ti?',R('jobTip','Sí, te lo agradecería.',5,0,idx),R('pay','Antes de decidir, ¿cuánto te pagan a ti?'),R('respect','Gracias, voy a mirar por mi cuenta.'))
 }
 case 'jobTip':if(!ok&&p.bond<10)return S('Prefiero no recomendar a alguien que apenas conozco. Puedes preguntar por el turno de ayudante en la plaza.',R('respect','Lo entiendo. Gracias por orientarme.'),askJob);
  w.jobTip={job:data};memory('tip','Me recomendó para un puesto de '+jobs[data][0]+'.');
  return S('Listo, anotaron tu nombre. Revisa la oferta de '+jobs[data][0]+' en la bolsa de empleo.',R('colleagues','Gracias. ¿Cómo es el ambiente?'),takeCare,move);
 case 'sleepy':case 'tired':return S('Anoche no pegué un ojo. Si no descanso esta tarde, mañana voy a estar igual.',R('listen','¿Hay algo que te quite el sueño?'),R('hobby','¿Qué te ayuda a relajarte?'),move);
 case 'goal':{let prev=c.node;memory('goal','Me contó que quiere '+p.goal+'.');
  return S('Este año quiero '+p.goal+'. '+(['busJob','shiftResult','progress'].includes(prev)?'Con el nuevo horario voy a poder dedicarle las tardes. Lo difícil va a ser ahorrar.':'Ya hice cuentas y el problema es el tiempo que me queda después del trabajo.'),['busJob','shiftResult','progress'].includes(prev)?R('savings','¿Ya tienes algo ahorrado?'):R('help','¿Y si preguntas por un cambio de horario?'),R('listen','¿Qué es lo que más te preocupa?'),R('dismiss','Creo que estás perdiendo el tiempo.',1));
 }
 case 'savings':return S(p.cash>18?'Todavía tengo algo guardado. Estoy pensando en reservar una parte de cada sueldo.':'Muy poco. Se me va casi todo entre el alquiler y el pasaje.',p.cash<=18&&offer,R('recommend','Si quieres puedo recomendarte para un turno extra.'),move);
 case 'help':
  if(!p.planDay){p.backed=true;p.planDay=d+3;remember(p,'Acordamos volver a hablar de su plan en tres días.')}
  return S('Voy a hablar con el encargado. Te cuento cómo me fue el '+fmtDate(p.planDay)+'.',R('listen','¿Qué te preocupa de esa conversación?'),R('kind','Cuenta conmigo. Espero tus noticias.'),move);
 case 'waiting':return S('Todavía no tengo respuesta sobre el horario. Quedamos en hablar el '+fmtDate(p.planDay)+'.',R('listen','¿Cómo va esa espera?'),R('kind','Te doy tiempo. Ojalá salga bien.'),move);
 case 'progress':{let result=p.resultTalk;delete p.resultTalk;
  return S(result||'Ya hablé con el encargado y pudimos ajustar el horario.',R('goal','¿Cuál es el siguiente paso?'),R('colleagues','¿Cómo se lo tomaron tus compañeros?'),move)}
 case 'listen':case 'secret':
  if(p.bond<16||!ok&&p.bond<38)return S('Todavía me cuesta hablar de eso. No es por ti.',R('respect','No tienes que contarme nada que no quieras.'),R('hobby','Hablemos de algo más ligero. ¿Qué haces para distraerte?'));
  memory('secret','Me confió que le preocupa '+p.fear+'.');
  return S('La verdad, me da miedo '+p.fear+'. No se lo he contado a casi nadie.',R('support','Queda entre nosotros. Gracias por confiar en mí.'),R('family','¿Has hablado con alguien en casa?'),R('dismiss','Le das demasiada importancia.',1));
 case 'support':bond(p,0,{lealtad:3});return S('Me alivia poder decirlo en voz alta. ¿También te preocupa llegar a fin de mes?',R('broke','A veces me cuesta hasta pagar el pasaje.'),R('kind','Por ahora me las arreglo. Gracias por preguntar.'),move);
 case 'broke':return S('Te entiendo. ¿Quieres que preguntemos por otro trabajo?',R('workSearch','Sí, ¿sabes de algún puesto?'),R('respect','Por ahora solo necesitaba contárselo a alguien.'));
 case 'fare':return S('Me faltan 5 PV para cubrir los pasajes de esta semana. Podría esperar un par de días.',offer,R('recommend','Puedo preguntar por un turno extra.'),R('respect','Lo siento, ahora mismo tampoco tengo dinero.'));
 case 'promise':check(!p.promise&&p.supported!==d,'Ya hablaron de ese aporte.');p.promise=d+2;memory('fare','Prometí aportar 5 PV antes del '+fmtDate(p.promise)+'.');
  return S('Gracias. Si me das los 5 PV a más tardar el '+fmtDate(p.promise)+', me resuelves los pasajes.',R('payNow','Puedo entregártelos ahora.',3,5),R('later','Te los llevo antes de esa fecha.',1),R('cancel','Perdona, me precipité. No puedo prometerlo.'));
 case 'debt':return S('¿Pudiste reunir los 5 PV para mis pasajes? Los necesito antes de que termine el '+fmtDate(p.promise)+'.',R('payNow','Sí, aquí están.',3,5),R('later','Todavía no, pero lo tengo presente.'),R('cancel','No voy a poder cumplir. Lo siento.'));
 case 'later':return S('De acuerdo. Cuento contigo hasta el '+fmtDate(p.promise)+'.',R('payNow','Espera, sí tengo los 5 PV.',3,5),move,takeCare);
 case 'payNow':check(p.promise&&p.promise>=d,'La promesa ya venció.');p.promise=0;p.cash=amt(p.cash+5);p.supported=d;bond(p,9,{lealtad:8});memory('paid','Cumplí mi promesa del pasaje.');
  return S('Gracias por acordarte. Mañana ya no tengo que caminar hasta el trabajo.',R('colleagues','¿Cómo va todo en el trabajo?'),R('kind','Me alegra haber podido ayudarte.'),move);
 case 'cancel':p.promise=0;bond(p,-2,{rencor:2});remember(p,'Me avisó que no podría ayudar con el pasaje.');return S('Gracias por avisar. Voy a ver si consigo un turno extra.',R('recommend','Puedo recomendarte para un turno.'),move);
 case 'recommend':p.backed=true;p.planDay=d+3;return S('Me sirve. En tres días te cuento si pudimos arreglar el horario.',takeCare,move);
 default:return socialBeat(p,c,key,grade,data)
 }
}
