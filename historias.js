'use strict';
// Historias con desenlace persistente. Las opciones y la respuesta se guardan juntas.
const anecdotes=[
 ['Hay un cine al aire libre este sábado. Me ofrecí a llevar las sillas y ahora resulta que son cuarenta.','¿Y dónde van a proyectar la película?','En la pared de la panadería. La pintaron de blanco ayer.','Puedo conseguir a alguien que te ayude.','Al final nos sobraron sillas. Dos vecinos llevaron las suyas y hasta apareció un proyector de repuesto.'],
 ['Tengo una entrevista y solo me sé de memoria la primera frase.','¿Qué te preocupa de la entrevista?','Que me pregunten por qué dejé el último puesto. No quiero hablar mal de nadie.','¿Ensayamos un rato?','Me preguntaron justo lo que practicamos. Esta vez sí pude responder sin quedarme en blanco.'],
 ['Mi mamá quiere que vendamos la casa donde crecí. No he podido entrar a buscar mis cosas.','¿Qué dejaste allá?','Un cuaderno con las recetas de mi abuela. Tiene las páginas manchadas de café.','Te acompaño cuando vayas.','Recuperé el cuaderno. Encontré hasta el recibo de la primera cocina que compraron mis padres.'],
 ['Mi vecino insiste en que le preste dinero y todavía me debe el de la semana pasada.','¿Ya hablaron de cuándo te va a pagar?','Cada vez que se lo pregunto cambia de tema. Me cuesta ponerle límites.','Practiquemos cómo planteárselo.','Hablé con él. Acordamos un pago pequeño cada viernes.'],
 ['Estoy tratando de armar un equipo para el torneo del barrio. Nos falta una persona.','¿Cuándo juegan?','El domingo, después del almuerzo. Nadie quiere ser quien cuide el arco.','Voy a preguntar en la plaza.','Conseguimos a alguien para el arco. Perdimos por uno, pero nos invitaron de nuevo.'],
 ['Hoy volví a escuchar la canción que sonaba el día que llegué a esta ciudad.','¿Qué recuerdas de ese día?','La maleta pesaba una barbaridad. Una señora me ayudó a bajarla del autobús.','Podríamos dedicarle esa canción en la radio.','El locutor leyó la dedicatoria. No sé si ella la oyó, pero me alegró la tarde.'],
 ['El dueño del café me propuso exponer mis dibujos. Nunca los ha visto nadie.','¿Qué dibujas?','Gente esperando el autobús. Cuando se distraen, todos ponen una cara distinta.','Te ayudo a elegir cuáles llevar.','¡Vendí un dibujo! Era uno de los que miramos juntos.'],
 ['Tengo el balcón lleno de plantas y mañana me cortan el agua.','¿Por cuánto tiempo?','Dicen que hasta el viernes. Ya llené casi todos los envases que tengo.','Preguntemos a los vecinos si tienen envases.','Volvió el agua y sobrevivieron hasta las albahacas. Te guardé unas hojas.'],
 ['Me pidieron unas palabras para el cumpleaños de mi hermana y no sé cómo empezar.','Cuéntame algo que hayan vivido juntos.','Una vez me esperó tres horas en la terminal porque me equivoqué de autobús.','Empieza con eso, seguro se acuerda.','Cuando conté lo de la terminal, ella se levantó y terminó la historia por mí.'],
 ['He estado guardando monedas para comprar una bicicleta. Hoy vi una usada en el mercado.','¿Estaba en buen estado?','El cuadro se veía bien. Me preocupa lo que cueste ponerla a andar.','Hagamos cuentas antes de decidir.','Esperé unos días y encontré una con los frenos recién cambiados. Gracias por escucharme.'],
 ['En mi calle están recogiendo firmas para que vuelva el autobús de la noche.','¿Desde cuándo dejó de pasar?','Hace un mes. A varios les toca caminar casi una hora al salir del trabajo.','Te ayudo a hablar con los vecinos.','Logramos que regrese el último autobús, por lo menos los viernes.'],
 ['Tengo una carta de mi papá guardada en el bolsillo desde esta mañana.','¿Hace cuánto que no se ven?','Casi tres años. Dice que quiere venir y no sé si responderle.','Si quieres, te escucho mientras ordenas tus ideas.','Al fin respondí la carta. Quedamos en vernos en un lugar tranquilo.']
];
function recentTopic(p,c){
 if(p.vStory&&p.vStory.due<=day())return 'vEnd';
 if(p.unit&&p.last!==day()&&p.unit.issue&&p.lastIssue21!==p.unit.issue){
  p.lastIssue21=p.unit.issue;return 'need21'
 }
 if(p.unit&&p.last!==day()&&p.unit.xp>=10&&p.visits%4===2)return 'result21';
 if(p.employee&&p.last!==day()&&(p.visits||0)%2===0)return 'vEmployee';
 if(p.vStory||p.last===day()||!p.visits)return '';
 if(p.visits%3===1||p.visits%3===2){
 let available=anecdotes.map((_,i)=>i).filter(i=>!p.recent?.includes(i)&&!g.v2.flashes.includes(i));
 let i=choice(available.length?available:anecdotes.map((_,i)=>i),p.visits*7+p.id+day());
 put(p.recent??=[],i,7);put(g.v2.flashes,i,4);c.tale=i;return 'vStart'
 }
 return ''
}
function humanBeat(p,c,k,grade){
 let s=anecdotes[c.tale],next=phrase('change','Quería preguntarte otra cosa.'),bye=phrase('wrap','Nos vemos pronto.'),e=p.employee;
 switch(k){
 case 'vStart':return beat(s[0],phrase('vMore',s[1]),phrase('vListen','¿Quieres que te escuche un rato?',8),next);
 case 'vMore':return beat(s[2],phrase('vAssist',s[3],20),phrase('vListen','Entiendo. Cuéntame un poco más.',8),next);
 case 'vListen':bond(p,2,{amistad:2});return beat((c.node==='vStart'?s[2]+' ':'')+'Me hacía falta hablar de esto sin que nadie me juzgara.',phrase('vAssist',s[3],20),next,bye);
 case 'vAssist':if(grade<2)return beat('Prefiero resolverlo por mi cuenta. Gracias por ofrecerte.',next,bye);
 p.vStory={due:day()+2,id:c.tale};remember(p,'Me dio una mano cuando le conté esto — '+s[0]);bond(p,3,{gratitud:5});return beat('Gracias, '+friendName()+'. En un par de días te cuento cómo me fue.',next,bye);
 case 'vEnd':{let text=anecdotes[p.vStory.id][4];delete p.vStory;remember(p,text);return beat(text,phrase('vFavor','Me alegra saberlo. Yo también necesito una mano.'),phrase('kind','Gracias por acordarte de contármelo.'),next)}
 case 'vFavor':if(p.rel.gratitud>=5){p.rel.gratitud-=5;g.world.jobTip={job:1};return beat('En el restaurante de mi primo están buscando personal. Voy a dejar tu nombre en la oficina de empleo.',phrase('kind','Gracias por la recomendación.'),bye)}
 return beat('Hoy no tengo cómo ayudarte. Lo siento.',next,bye);
 case 'need21':{
  let u=p.unit;
  if(!u)return beat('El contrato ya terminó. Gracias por preguntar.',next,bye);
  let detail=u.wear>=100?'El equipo se dañó. Hoy no pude atender a nadie.':u.detained?'No voy a poder presentarme al turno.':u.hp<70?'Sigo con molestias. Me hace falta descansar.':e?.owed?'Me preocupa el sueldo pendiente. ¿Podemos revisar las cuentas?':!load21(p)?'Ya no me queda mercancía. ¿Te puedo consultar algo?':'Tengo una novedad del último turno. ¿Podemos hablar?';
  return beat(detail,phrase('details21','Claro. ¿Qué necesitas de mí?'),phrase('pause21','Hagamos una pausa y luego lo revisamos.'),bye)}
 case 'details21':{
  let u=p.unit;
  if(!u)return beat('Por ahora prefiero hablar de otra cosa.',next,bye);
  let hint=u.detained?'Cuando salga, quiero que revisemos mi puesto.':e?.owed?'Quedaron pendientes '+pv(e.owed)+'. Tengo el alquiler encima.':u.wear>=100?'La reparación cuesta '+pv(repair21(u))+'. Con eso vuelvo a trabajar.':u.source===1?'Me asignaste el depósito. ¿Queda algo de '+products[u.product][0]+' allí?':u.source===2?'Tengo un límite de '+pv(u.max)+' por día. Tal vez no alcance con la reserva.':'Necesito que me entregues un lote. Tengo '+free21(p)+' espacios libres.';
  return beat(hint,phrase('open21','Vamos a revisar tu ficha.'),phrase('pause21','Tómate un día para descansar.'),next)}
 case 'pause21':if(e)e.off=day()+2;else if(p.unit)p.unit.until=Math.max(p.unit.until,day()+2);bond(p,1);remember(p,'Me dio tiempo para descansar.');return beat('Gracias. Mañana voy a estar con mi familia.',next,bye);
 case 'result21':{
  let u=summary21('p'+p.id,1);
  return beat('Estaba cerrando la semana. '+(u.qty?'Salieron '+u.qty+' unidades.':'Terminé '+(u.wins||0)+' encargos.')+' ¿Quieres ver cómo quedó?',phrase('open21','Sí, revisemos tu puesto.'),phrase('bonus21','Te ganaste un bono de 5 PV.',3,5),next)}
 case 'bonus21':p.cash=amt(p.cash+5);metric21(p,{wage:5});bond(p,3,{gratitud:4});return beat('Esto me ayuda con los gastos de casa. Gracias por tenerme en cuenta.',next,bye);
 case 'vEmployee':return beat(e.morale<50?'Necesito hablar del trabajo. Últimamente siento que no me alcanza para nada.':e.site<0?'Traje las cuentas del puesto. ¿Ya miraste cómo nos fue?':'¿Tienes un momento para revisar el último turno en '+g.assets[e.site].name+'?',phrase('vReport','¿Qué pasó en el turno?'),phrase('vRest','Tómate mañana libre.',2),next);
 case 'vReport':return beat((e.report||'Todavía no hice mi primera jornada.')+' Llevo '+e.days+' jornadas desde que entré.',phrase('vBonus','Toma una prima de 5 PV.',3,5),phrase('vRest','Descansa mañana.'),next);
 case 'vRest':e.off=day()+2;e.morale=clip(e.morale+6);return beat('Gracias. Voy a aprovechar para visitar a mi familia.',next,bye);
 case 'vBonus':p.cash+=5;metric21(p,{wage:5});bond(p,2,{gratitud:3});e.morale=clip(e.morale+5);return beat('Justo a tiempo. Estaba haciendo cuentas para el fin de semana.',next,bye);
 }
}
const cityStories={
 faroles3:['La última cuadra','Los vecinos cuentan que la calle del albergue quedó sin luz. La cooperativa tiene lámparas pero falta una cuadrilla.','Ayudar en la jornada · 2 h','Llevar la petición al municipio · 30 min'],
 muelle3:['El silbato del puerto','Una huelga dejó cajas sin dueño en el muelle. La cooperativa del mercado y el comedor reclaman el mismo envío.','Dar prioridad al comedor · 45 min','Medir el faltante del mercado · 1 h'],
 cancha3:['La final del barrio','El club te presta la cancha si organizas una actividad abierta. La comisión pide que elijas quién juega.','Torneo juvenil · 2 h','Partido entre comerciantes · 90 min'],
 feria21:['Puestos bajo la lluvia','La junta de vendedores busca fondos para reparar el techo de la feria. Varios comerciantes ofrecen ayudar con el trabajo.','Financiar el techo · 10 PV','Colaborar con el montaje · 2 h'],
 rival21:['Una oferta inesperada','Una empresa rival se acerca a tu equipo con una propuesta. El personal quiere hablar sobre su futuro.','Reunir al equipo · 1 h','Dar una prima de 2 PV por persona'],
 civic21:['La fila del ambulatorio','Un grupo de vecinos pide ampliar el horario de atención. La escuela también necesita recursos.','Convocar una jornada de salud · 90 min','Escuchar a los docentes · 1 h'],
 factory21:['Una entrega atrasada','Se ha retrasado una entrega de materiales. La cuadrilla puede aprovechar el tiempo para capacitarse o hacer reparaciones.','Formar al personal · 1 h','Aportar repuestos · 12 PV'],
 apagones:['Una cuadra a oscuras','Se cortó la luz cerca de la plaza. El comedor necesita un espacio para repartir las raciones antes de que se pierdan.','Ayudar en la plaza · 90 min','Difundir el aviso · 15 min'],
 biblioteca:['Libros para la escuela','La directora busca voluntarios para abrir una biblioteca en el barrio. Te pide un sábado de trabajo o una donación.','Donar 15 PV','Clasificar libros · 2 h'],
 radioLocal:['Al aire','Una periodista investiga los cambios en el barrio. Te invita a hablar de las necesidades de la zona.','Contar tu experiencia · 30 min','Proponer una asamblea · 1 h'],
 festival:['El barrio sale a la calle','La feria necesita a alguien que organice los puestos y otra persona que reciba a los músicos.','Organizar ventas · 2 h','Recibir músicos · 45 min'],
 proveedor:['Una llamada del proveedor','Un proveedor te propone adelantar material para el primer local. La encargada prefiere esperar y revisar las cuentas.','Comprar diez insumos · 12 PV','Revisar el balance · 45 min'],
 descanso:['La señal de alarma','El cansancio te está pasando factura. Una vecina te recomienda pedir una consulta o reducir tus turnos.','Consulta y descanso · 12 PV','Tomar un día de permiso'],
 hogarV:['La mesa del domingo','Una persona de tu familia encontró viejas cartas. Te invita a ordenarlas y completar la historia de la familia.','Ordenar el álbum · 90 min','Escuchar una historia · 30 min'],
 lluviaV:['Después de la tormenta','El refugio quedó anegado. Hay que organizar el traslado de las familias mientras llegan las cuadrillas.','Ayudar con el traslado · 2 h','Colaborar con mantas · 8 PV']
};
function cityChoice(key,i){
 let v=g.v2,b=g.local[g.city].blocks[g.z],tm=30,out;
 switch(key){
 case 'faroles3':if(i)b.aid=clip(b.aid+3);else{b.infra=clip(b.infra+5);b.disorder=clip(b.disorder-4)}tm=i?30:120;out=i?'La petición tiene número de expediente.':'Se encienden tres luces junto al albergue.';break;
 case 'muelle3':if(!i)b.aid=clip(b.aid+5);else g.local[g.city].demand=clip(g.local[g.city].demand*.5+3)*2;tm=i?60:45;out=i?'Los puestos comparten el pedido del día.':'El comedor amplía la mesa del mediodía.';break;
 case 'cancha3':if(i)gain(13,2);else b.school=clip(b.school+4);tm=i?90:120;out='El club anuncia otra fecha para el mes que viene.';for(let p of g.people.filter(present))if(p.met)bond(p,2,{amistad:1});break;
 case 'feria21':if(!i)pay(10);else tm=120;b.infra=clip(b.infra+3);g.plus.support=clip(g.plus.support+3);out='Los puestos vuelven a abrir bajo techo.';break;
 case 'rival21':for(let p of staff21()){if(i){pay(2);p.cash+=2;metric21(p,{wage:2})}bond(p,i?3:1);remember(p,'Conversamos sobre la oferta de la competencia.')}tm=i?15:60;out='La reunión despejó las dudas del equipo.';break;
 case 'civic21':if(i)b.school=clip(b.school+4);else b.aid=clip(b.aid+5);tm=i?60:90;out='La junta deja asentada tu propuesta.';break;
 case 'factory21':if(i){pay(12);for(let h of g.plus.projects)h.service=clip(h.service+4)}else gain(21,3);tm=i?15:60;out='La cuadrilla aprovechó el día.';break;
 case 'apagones':b.aid=clip(b.aid+(i?1:4));tm=i?15:90;out='El comedor repartió las últimas raciones antes del anochecer.';break;
 case 'biblioteca':if(!i)pay(15);else tm=120;b.school=clip(b.school+(i?2:4));out='La biblioteca recibe sus primeros libros.';break;
 case 'radioLocal':g.world.fame+=i?1:2;gain(29);tm=i?60:30;out='Los vecinos pidieron una reunión municipal.';break;
 case 'festival':gain(i?31:12,4);tm=i?45:120;g.local[g.city].demand=Math.min(145,g.local[g.city].demand+7);out='La feria atrae a los vecinos de otros barrios.';break;
 case 'proveedor':if(!i&&g.assets.some(h=>h.kind&&h.floors)){pay(12);business(g.assets.find(h=>h.kind&&h.floors)).stock+=10}else{gain(15,3);tm=45}out=i?'Revisas los gastos de tu negocio.':'Llegaron los insumos del proveedor.';break;
 case 'descanso':if(!i){pay(12);g.health=clip(g.health+10)}else v.vacation=day()+2;g.stress=clip(g.stress-25);out='Decides bajar el ritmo unos días.';break;
 case 'hogarV':tm=i?30:90;for(let p of family()){remember(p,'Recordamos juntos las cartas del álbum familiar.');bond(p,i?2:5)}out='Una historia de familia queda en tu biografía.';milestone('Una tarde con el álbum familiar.');break;
 case 'lluviaV':if(i)pay(8);else tm=120;b.infra=clip(b.infra+2);out='Las familias encuentran un techo seguro por esta noche.';break;
 default:return null
 }
 g.rep++;put(v.followups??=[],{due:day()+3,city:g.city,z:g.z,key},16);return {out,tm}
}
function eventPool(pool){
 let v=g.v2;
 if(workers(-1).length)pool.push('feria21');
 if(staff21().length>=2)pool.push('rival21');
 if(g.plus.projects.length)pool.push('factory21');
 if(g.plus.career)pool.push('civic21');
 if(g.z===0||g.z===4)pool.push('cancha3')
 if(g.z===3||g.z===1)pool.push('muelle3')
 if(g.z===5)pool.push('faroles3')
 pool.push('apagones','biblioteca','radioLocal','festival');
 if(g.assets.some(h=>h.kind&&h.floors))pool.push('proveedor');
 if(g.stress>=50||g.sick>day())pool.push('descanso');
 if(family().length)pool.push('hogarV');
 if(/lluvia|tormenta/i.test(g.world.weather))pool.push('lluviaV');
 let unused=pool.filter(s=>!v.lastEvents?.includes(s)),key=pick(unused.length?unused:pool);
 put(v.lastEvents??=[],key,5);return key
}
function newsFollowUp(d,notes){
 const v=g.v2;
 for(let x of v.followups||[])if(x.due===d){
 let b=g.local[x.city].blocks[x.z],ok=rnd()<.62+b.aid*.003;
 let line={faroles3:'La cooperativa extiende el alumbrado',muelle3:'Acuerdo para repartir los próximos envíos',cancha3:'El torneo reúne a las familias de la zona',feria21:'El mercado abre incluso con lluvia',rival21:'Los comercios compiten por personal con experiencia',civic21:'La junta publica el nuevo plan de inversión',factory21:'La producción de la zona vuelve a su ritmo habitual',apagones:'El comedor recibe una planta eléctrica',biblioteca:'Se inaugura la biblioteca del barrio',radioLocal:'El municipio comienza las obras solicitadas',festival:'La feria regresa cada mes',proveedor:'Un proveedor abre una sucursal',descanso:'El sindicato abre un espacio de atención',hogarV:'Una muestra recupera las historias de las familias del distrito',lluviaV:'El refugio reabre sus puertas'}[x.key];
 let text=cities[x.city]+' · '+(ok?line+'.':'Tras «'+cityStories[x.key][0]+'», el proyecto vecinal tendrá que esperar.');
 if(ok)b.wealth=clip(b.wealth+1);notes.push(text);noticeV(text,5,8)
 }
 v.followups=(v.followups||[]).filter(x=>x.due>d)
}
