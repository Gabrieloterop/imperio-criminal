'use strict';
// Encuentros no bloqueantes. Se pueden dejar pasar sin perder el turno.
function crossPaths(k,j){
 let a=g.sim;
 if(!['go','enter','shift','train','meal','lot','bulkBuy','listen','hobby','soup','trip','wait'].includes(k)||locked()||g.sentence>day())return;
 if(a.intro?.until>g.t&&a.intro.city===g.city&&a.intro.z===g.z)return;
 let source=k==='go'&&j===1?'bus':k==='go'?'calle':k==='shift'?'turno':k==='train'?'deporte':['lot','bulkBuy'].includes(k)?'ventas':k==='enter'?'local':'barrio';
 let rate=Math.min(.88,.36+g.sim.attr[3]*.028+g.sim.sk[0]/600+(source==='bus'?.15:0));
 if(clock()<360||clock()>=1380||rnd()>rate)return;
 let pool=g.people.filter(p=>present(p)&&!p.task&&p.last!==day()&&!(p.until>g.t));
 let stranger=k!=='wait'&&crowd()[0],p=stranger&&(!pool.length||rnd()<.62)?promote(stranger.uid):pool.length?pick(pool):null;
 if(!p||p.promise||p.appointment||p.rel?.rencor>=6)return;
 let lines={
 bus:['Disculpa, ¿ya pasó el autobús del centro?','¿Has visto pasar el autobús que va al centro?'],
 calle:['Disculpa, ¿queda lejos la oficina de empleo?','¿Sabes si la oficina de empleo queda en el centro?'],
 turno:['¿Cómo te trató el turno de hoy?','¿Cómo te fue hoy? Me dijeron que van a abrir vacantes.'],
 deporte:['¿Sueles entrenar por aquí?','¿Vienes siempre a esta hora? Quiero volver a entrenar.'],
 ventas:['Perdona, ¿eso que compraste es para vender?','¿Estás vendiendo algo hoy?'],
 local:['¿Es tu primera vez en '+(atVenue()?.[0]||zone())+'?','¿Ya conocías este lugar?'],
 barrio:['¡Qué calor! ¿Me puedo sentar un momento?','¿Te molesta si me siento un momento?']
 };
 a.intro={id:p.id,source,line:pick(lines[source]),until:g.t+50,city:g.city,z:g.z};
}
function encounterBox(){
 let v=g.sim.intro;
 if(!v||v.until<=g.t||v.city!==g.city||v.z!==g.z)return '';
 let p=g.people[v.id];if(!p||p.task||p.departed||p.city!==g.city)return '';
 return '<div class="meet">'+row(p.met?p.name:'Alguien se acerca','«'+v.line+'»',B('Conversar','greet',true),B('Seguir de largo','skip'))+'</div>'
}
function respondEncounter(){
 let a=g.sim,v=a.intro,p=g.people[v.id];check(v.until>g.t,'Ya se marchó.');
 startChat(p,v);a.intro=null
}
function saleDialog(){
 let a=g.sim,i=a.previewIndex,l=a.lots[i],h=l?.preview;
 if(!h||tab!==19||locked()||g.world.chat)return '';
 let p=g.people[h.id],o=potential(l,h.n,h.price,p);
 return '<dialog id="estimate"><div class="tag">Oferta de venta</div>'+heading(products[l.id][0]+' · '+o.pct+' %',p.name+' · '+h.n+' unidades a '+pv(h.price)+' · Total '+pv(h.price*h.n))+
 note('Margen posible '+pv((h.price-l.cost)*h.n)+' · '+o.detail+(products[l.id][4]?' · Control policial independiente del resultado de la venta.':''))+
 group(B('Ofrecer al contado','resell '+i+' 0',true),B('Volver al lote','dismissEstimate'))+'</dialog>'
}
function extraEvents(){
 Object.assign(dilemmas,{
 liga:['Final en la plaza','Un equipo del barrio se quedó sin suplentes. La entrenadora te reconoce del circuito y te ofrece un lugar.','Jugar · 90 min y esfuerzo','Ayudar con los tiempos · 30 min'],
 radio:['Una voz en la radio','El locutor prepara una nota sobre los vendedores de la ciudad. Te pide que cuentes cómo empezaste.','Dar la entrevista · 45 min','Recomendar el mercado · 10 min'],
 hermano:['Una silla vacía','En casa apartaron una silla para ti. Tu familia quiere hablar del poco tiempo que pasan juntos.','Volver a casa · 2 h','Llamar y acordar otra tarde · 15 min'],
 barrio:['La bodega de la esquina','Una tormenta dejó el local sin luz. Los vecinos llevan velas y hay familias esperando que reabran las puertas.','Organizar voluntarios · 90 min','Repartir agua · 30 min'],
 sindicato:['La lista de turnos','Dos compañeros quieren intercambiar horarios. Te preguntan si aceptarías cubrir el último turno del mes.','Negociar una prima · 45 min','Ceder el turno · 15 min'],
 socio:['El segundo al mando','Los nuevos miembros de tu equipo discuten quién debería repartir los siguientes encargos.','Reunirlos · 1 h','Delegar la decisión · 15 min']
 })
}
function resolveExtra(kind,i){
 let a=g.sim,out='',tm=0,w=g.world;
 switch(kind){
 case 'liga':tm=i?30:90;if(!i){let top=attempt(odds(6,60,a.condition/4-a.ache/3))>=3;out=top?'La plaza corea tu nombre.':'Al final faltó aire. Te invitan a entrenar.';if(top)w.fame+=2;a.ache=clip(a.ache+20);reputation(1,top?4:1)}else{reputation(0);out='Anotas las marcas del equipo.'}break;
 case 'radio':tm=i?10:45;reputation(3,i?1:3);if(!i){w.fame++;g.rumor.push('En la radio · '+g.name+' cuenta sus primeros días vendiendo en '+cities[g.city]+'.')}out=i?'El locutor toma nota.':'La entrevista saldrá mañana.';break;
 case 'hermano':tm=i?15:120;for(let p of family()){bond(p,i?1:6,{amistad:3});remember(p,i?'Llamó a casa.':'Reservó la tarde para nosotros.')}a.needs[6]=95;out=i?'Tu llamada alivia la tensión.':'La cena termina entre risas.';break;
 case 'barrio':tm=i?30:90;reputation(0,i?1:3);gain(i?2:20);out='El barrio vuelve a reunirse frente a la bodega.';g.rumor.push(cities[g.city]+' · Vecinos de la bodega reciben ayuda de '+g.name+'.');break;
 case 'sindicato':tm=i?15:45;if(i){reputation(0,2);out='Una compañera agradece el turno.'}else if(attempt(odds(13,63))>=3){add(14);out='Recibes una prima de 14 PV.'}else out='Se quedan con el horario original.';break;
 case 'socio':tm=i?15:60;for(let p of crew())bond(p,i?0:3,{lealtad:i?1:3});a.teamXP+=i?2:6;out='El equipo acuerda un calendario.';break;
 default:return null
 }
 return {tm,out}
}

function gambling(){
 let a=g.sim;
 check((a.breakUntil||0)<=day()&&g.stress<80,'Descansa de las apuestas o busca apoyo en Bienestar.');
 a.lastGame=day();a.dependency=clip((a.dependency||0)+Math.max(3,14-a.attr[6]));
 if(a.dependency>=55&&!a.impulse){a.impulse=true;message(null,'Las apuestas empiezan a afectar tu descanso. En Bienestar puedes pedir apoyo o hacer una pausa.')}
}
function impulseDay(d){
 let a=g.sim;if(!a.dependency)return;
 if(a.impulse){g.stress=clip(g.stress+6);a.needs[5]=clip(a.needs[5]-8)}
 if(a.lastGame<d-1)a.dependency=clip(a.dependency-(a.breakUntil>=d?7:3));
 if(a.dependency<20)a.impulse=false
}
function propertyExtras(h,i){
 if(!h.extra||!h.open||!h.floors)return '';
 let id=[0,12,14,15][h.extra],cost=amt(products[id][1]*.75);
 return row('Actividad secundaria · '+products[id][0],'Una unidad por día con suministros, espacio y presencia local. Aumenta la presión policial.',B('Recoger · '+pv(cost),'output '+i,false,h.batch===day()||h.city!==g.city||!h.supply))
}
function claimOutput(i){
 let h=g.assets[i],id=[0,12,14,15][h.extra],cost=amt(products[id][1]*.75);
 check(h.open&&h.floors&&h.extra&&h.city===g.city&&h.supply>0&&h.batch!==day()&&carried()+products[id][2]<=capacity(),'Revisa el espacio, la ubicación y los suministros.');
 pay(cost);h.supply--;h.batch=day();g.wanted+=3;g.sim.lots.push({id,n:1,cost,quality:1,end:0});spend(40,3,'Lote disponible en Reventa.')
}
