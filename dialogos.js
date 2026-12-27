'use strict';
// Cada intervención guarda su texto y sus respuestas. Pintar la pantalla nunca sortea un resultado.
const phrase=(to,label,minutes=3,cost=0,data=null)=>({to,label,minutes,cost,data});
const beat=(text,...options)=>({text,options:options.filter(Boolean).slice(0,3)});
const stageName=p=>p.kin?'Familia':p.love===3?'Matrimonio':p.love===2?'Pareja':p.crew?'Equipo':p.associate?'Socio comercial':p.rel.atraccion>=6?'Atracción':p.bond>=38?'Confianza':p.bond>=18?'Amistad':p.bond||p.introduced?'Conocido':'Primer encuentro';
const talkSpot=()=>atVenue()?.[0]||zone(),friendName=()=>g.name.split(' ')[0];
const manner={
 sociable:['Te hace un gesto para que te acerques.','Se ríe y te da un toque en el hombro.','Se inclina para escuchar mejor.'],
 reservado:['Guarda silencio unos segundos.','Aparta la mirada y sonríe apenas.','Mira a su alrededor antes de contestar.'],
 prudente:['Habla despacio, midiendo las palabras.','Asiente sin interrumpirte.','Baja un poco la voz.'],
 ambicioso:['Dobla la página de los clasificados.','Se acomoda la camisa y sonríe.','Da dos golpecitos con el índice mientras piensa.'],
 curioso:['Levanta las cejas con interés.','Inclina la cabeza para escucharte.','Por un instante parece a punto de interrumpirte.'],
 independiente:['Se aparta del ruido de la calle.','Se cruza de brazos, con una media sonrisa.','Se toma un momento antes de responder.']
};
function gesture(p,c){
 if(c.call)return choice(['Se oye el murmullo de una radio al otro lado de la línea.','Hay una pausa al otro lado del teléfono.','La voz se oye ahora más cerca del auricular.'],p.id+c.n+day());
 return choice(manner[p.trait]||manner.prudente,p.id+day()+Math.floor(c.n/3))
}
function recordTopic(p,what,noteText){
 p.thread={what,when:day(),gen:g.gen};
 if(noteText)remember(p,noteText)
}
function pendingContact(p){

 if(p.appointment===day()&&g.z===4&&present(p)&&clock()>=1020&&clock()<1200)return 'arrive';
 if(p.promise)return 'debt';
 if(p.told?.next==='loan')return 'lifeNews';
 if(p.rel.rencor>=6||p.missed)return 'hurt';
 if(p.appointment)return 'scheduled';
 if(p.busDay!=null&&p.busDay<day()&&!p.busClosed)return 'busAfter';
 if(p.resultTalk)return 'progress';
 if(p.planDay>day())return 'waiting';
 if(p.told&&p.told.day<day()&&p.told.day>=day()-6)return 'lifeNews';
 return ''
}
function initialBeat(p,c,intro,m){
 let pending=pendingContact(p);
 if(pending==='arrive')return pending;
 if(m){c.mail={text:m.text,day:m.day,kind:m.kind||mailKind(m.text)};return 'mail'}
 if(intro){c.opening=intro.line;return 'street_'+intro.source}
 if(pending)return pending;
 if(!p.met&&!p.bond)return 'first';
 if(p.last===day()&&p.lastScene?.call===c.call&&p.lastScene?.spot===c.spot&&p.lastScene&&p.lastScene.gen===g.gen&&p.lastScene.until>=g.t&&!p.task)return 'resume';
 if(p.crew)return 'crew';
 if(p.love>=2)return 'couple';
 if(p.kin)return 'family';
 if(p.associate)return 'associate';
 if(p.debt&&p.bond>=12&&p.last!==day()&&!p.smallLoan&&!p.kin&&!p.love&&p.loanAsk!==day()&&(p.id+day())%5===0){
  p.untrue=p.trait==='ambicioso'&&p.rel.lealtad<30&&rnd()<.48;p.loanAsk=day();return 'scheme'
 }
 if(p.buys&&p.last!==day()&&p.buys!==p.salesTalk)return 'customer';
 if(p.thread?.gen===g.gen&&p.thread.when<day()&&p.recalled!==p.thread.when)return 'recall';
 if(peopleStatus(p)==='con hambre')return 'food';
 if(p.vitals[1]<35)return 'sleepy';
 if(p.bond>=45&&!p.crew&&p.trait==='ambicioso'&&!c.call)return 'recruit';
 if(p.bond>=22&&p.rel.atraccion>5&&!(p.boundary>day())&&p.partner==null&&!mate())return 'affection';
 return ['known','hobby','work','goal','local'][((p.visits||0)+p.id)%5]
}
function startChat(p,intro=null,m=null){
 person(p);
 check(!p.task&&!p.departed&&age(p)>=18,'Ahora no puede conversar.');
 check(!(p.until>g.t)&&!(p.rel.rencor>=25&&p.last===day()),'Te pide un poco de espacio. Vuelve más tarde.');
 let call=!intro&&!present(p)&&(!p.kin||p.city!==g.city);
 if(call){
  check(m||p.bond||p.met,'No tienes su número.');
  check(clock()>=360&&clock()<1380,'A esta hora no atiende.');pay(year()>2000?.1:.2)
 }
 let c={format:2,id:p.id,call,line:[],n:0,used:[],max:['con prisa','con sueño','con hambre'].includes(peopleStatus(p))?6:p.trait==='sociable'?14:11,spot:intro?.source==='bus'?'Parada de autobús':intro?.source==='turno'?'Salida del trabajo':intro?.source==='deporte'?'Zona de entrenamiento':intro?.source==='ventas'?'Puestos de venta':talkSpot(),shift:0};
 let first=initialBeat(p,c,intro,m);
 g.world.chat=c;
 if(g.sim.intro?.id===p.id)g.sim.intro=null;
 if(!p.met&&!p.bond){p.firstPlace=c.spot;p.firstDate=day();remember(p,'Nos conocimos en '+c.spot+'.')}
 p.met=true;p.visits=(p.visits||0)+1;
 if(first==='arrive'){p.appointment=0;bond(p,8,{amistad:5});remember(p,'Nos vimos en el club como habíamos acordado.')}
 if(first==='resume')c.pending=p.lastScene;
 c.initial=first;
 if(first==='first'&&!c.call&&g.sim.place===6)c.spot='Parada de autobús';
 delete p.lastScene;
 c.line.push(['gesto',gesture(p,c)]);
 if(m&&first==='mail')c.line.push(['gesto','Recado del '+fmtDate(m.day)+' · «'+m.text+'»']);
 enterBeat(p,c,first);
 tick(2);verifyConversation(c,p)
}
function verifyConversation(c,p){
 if(locked()||p.departed||p.task){g.world.chat=null;return}
 if(c.call&&clock()>=1380)c.done=true;
 if(c.done&&!c.farewell){
  c.farewell=true;p.until=g.t+30;c.options=[];
  c.line.push(['gesto',c.call?'Se corta la llamada.':'Se despide y sigue su camino.'])
 }
}
function endChat(){
 const c=g.world.chat;if(!c)return;
 let p=g.people[c.id];
 if(!c.done&&c.options.length&&c.node!=='continue'&&c.node!=='resume'&&c.node!=='mail'&&c.node!=='change'&&c.n&&c.options.every(x=>!x.cost&&x.data==null&&x.minutes<10)&&!p.promise&&!p.appointment){
  p.lastScene={text:c.text,options:c.options,until:g.t+90,gen:g.gen,node:c.node,call:c.call,spot:c.spot}
 }else if(c.node==='resume')p.lastScene=c.pending;
 g.world.chat=null
}
function migrateConversation(){
 let c=g.world.chat;if(!c)return;
 let p=g.people[c.id];if(!p||p.task||p.departed||age(p)<18){g.world.chat=null;return}
 if(c.format===2){check(Array.isArray(c.line)&&Array.isArray(c.options)&&c.options.length<=3,'Diálogo incompleto.');return}
 let old=c.line||[];
 Object.assign(c,{format:2,spot:talkSpot(),line:old,used:[],n:0,max:10,shift:0});
 c.line.push(['gesto','Retoman la conversación.']);
 let key=({oficio:'work',sueño:'goal',gusto:'hobby',ventas:'sales',deporte:'sport',comida:'food',familia:'family',afecto:'feeling'})[c.last];
 let entry=pendingContact(p)||key||'known';
 if(entry==='arrive'){p.appointment=0;bond(p,8,{amistad:5})}
 enterBeat(p,c,entry)
}
function enterBeat(p,c,key,grade=3,data=null){
 let result=storyBeat(p,c,key,grade,data);
 check(result&&result.text&&result.options.length>=2,'Falta la continuación de esta charla.');
 // Agota solo las preguntas ya contestadas. Conserva los compromisos y el cambio de tema.
 const repeatable=new Set(['change','pause','gift','kind','respect','later','payNow','book','space','continue','sales','showStock']);
 let labels=new Set();
 c.options=result.options.filter(x=>{
  if(labels.has(x.label))return false;
  labels.add(x.label);
  return repeatable.has(x.to)||(!c.used.includes(x.to)&&x.to!==c.initial)
 });
 if(c.options.length<2&&!c.options.some(x=>x.to==='change'))c.options.push(phrase('change','Quisiera preguntarte otra cosa.',1));
 if(c.options.length<2)c.options.push(phrase('wrap','Me alegra haber hablado contigo. Hasta pronto.',1));
 c.node=key;c.text=result.text;c.line.push(['npc',c.text]);
 if(c.n>=c.max&&!c.extended&&['debt','scheme','proposal','recruit','flirt','feeling','invite','taxi','promise','change','pause','gift','conditions'].includes(key)){c.max+=2;c.extended=true}
 if(c.n>=c.max){
  c.done=true;
  if(c.text.endsWith('?')){c.text=c.text.slice(0,c.text.lastIndexOf('¿')).trim()||'Me quedé con ganas de preguntarte algo.';c.line.at(-1)[1]=c.text+' Mejor lo dejamos para la próxima.'}
 }
}
function chooseLine(i,typed=''){
 let c=g.world.chat,p=g.people[c.id],o=c.options[i];check(!c.done&&o,'Esa respuesta ya no está disponible.');
 let k=o.to;
 if(o.cost)check(g.cash>=o.cost,'Faltan '+pv(o.cost-g.cash)+'.');
 if(k==='showStock'){
  check(!c.call&&p.city===g.city,'Necesitas estar en la misma ciudad.');
  g.sim.preferred=p.id;for(let l of g.sim.lots)delete l.preview;
  g.world.chat=null;navigate(19);tick(o.minutes);return
 }
 if(k==='presentFriend'){
  let other=g.people[o.data];check(other&&!other.departed&&!other.task&&other.city===g.city,'Ya se marchó.');
  bond(other,2);other.met=true;remember(other,p.name+' nos presentó.');remember(p,'Me presentó a '+other.name+'.');
  tick(o.minutes);if(!locked())startChat(other,{source:'friend',line:'Soy '+who(other)+'. '+who(p)+' me dijo que también te interesa conocer gente por aquí.'});return
 }
 if(o.cost)pay(o.cost);
 let previous=c.node,first=!c.used.includes(k);
 let tag=['flirt','feeling','dateYes'].includes(k)?'afecto':['help','support','sorry','listen'].includes(k)?'ayuda':k==='invite'?'cita':k==='sport'?'deporte':k;
 let grade=interact(p,tag,c,first);
 if(p.progressDay!==day()){p.progressDay=day();p.progress=0}
 let plus=first&&k!=='change'&&k!=='dismiss'&&p.rel.rencor<8?Math.min(10-p.progress,grade<2?0:c.n===0&&p.last!==day()?4:grade===4?3:2):0;
 if(plus>0){bond(p,plus,{amistad:1,familiaridad:1});p.progress+=plus}
 c.n++;c.used.push(k);p.last=day();p.topics[k]=(p.topics[k]||0)+1;
 c.line.push(['yo',typed||o.label]);
 if(c.n%3===0&&!['dismiss','sorry','hurt','doubt','leaveIt'].includes(k))c.line.push(['gesto',gesture(p,c)]);
 enterBeat(p,c,k,grade,o.data);
 put(p.turns,{day:day(),u:typed||o.label,line:c.text},24);
 if(c.done&&previous!=='dismiss')c.line.push(['gesto',c.call?'Alguien necesita el teléfono.':'Mira el reloj. Ya es hora de irse.']);
 tick(o.minutes);verifyConversation(c,p)
}
function plainLine(t){return norm(String(t)).replace(/[^a-z0-9 ]+/g,' ').replace(/ +/g,' ').trim()}
function writtenReply(text){
 let c=g.world.chat,s=plainLine(text);if(!s)return;
 let idx=c.options.findIndex(o=>plainLine(o.label)===s);
 if(idx<0&&/^[123]$/.test(s))idx=+s-1;
 let safe=c.options.map((o,i)=>({...o,i})).filter(o=>!o.cost&&o.minutes<10&&!['promise','dismiss','book','showStock','presentFriend','teamYes','acceptDeal','confront','cancel','trustStory','wrap','space','raise','recommend','help','jobTip','unbook'].includes(o.to));
 if(idx<0){
  let words=s.split(' ').filter(x=>x.length>3&&!['para','como','pero','este','algo','estas','tengo','bien','hacer','quiero'].includes(x));
  let entries=safe.filter(o=>words.length&&words.every(w=>plainLine(o.label).split(' ').includes(w)));
  if(entries.length===1&&!/^(no|nunca|tampoco) /.test(s))idx=entries[0].i
 }
 if(idx<0&&/^(si|claro|no|no gracias|por supuesto)$/.test(s)){
  let hits=safe.filter(o=>(s.startsWith('no')?/^(no|prefiero|hoy no)\b/:/^(si|claro|de acuerdo|vamos)\b/).test(plainLine(o.label)));
  if(hits.length===1)idx=hits[0].i
 }
 if(c.options[idx]&&!c.options[idx].cost&&safe.some(o=>o.i===idx)){chooseLine(idx,/^[123]$/.test(s)?'':text);return}
 say('Elige una de las respuestas visibles para continuar. Las decisiones con costo o compromiso se confirman con su botón.')
}
function speech(){let t=$('phrase').value.trim();if(t)run('say',t)}
function dialogue(){
 let c=g.world.chat,p=g.people[c.id];
 let history=c.line.map(([k,s])=>'<div class="'+(k==='yo'?'mine':k==='gesto'?'act':'them')+'">'+(k==='gesto'?'':'<small>'+esc(k==='yo'?friendName():who(p))+'</small>')+esc(s)+'</div>').join('');
 let choices=c.options.map((o,i)=>'<button class="talkOption" data-act="answer '+i+'" '+(o.cost>g.cash?'disabled':'')+'><b>'+(i+1)+'</b><span>'+esc(o.label)+'</span><small>'+o.minutes+' min'+(o.cost?' · '+esc(pv(o.cost)):'')+'</small></button>').join('');
 return '<section class="conversation"><div class="row"><div class="tag">'+esc(c.call?'Por teléfono · '+cities[p.city]:c.spot)+' · '+time()+'</div>'+B(c.done?'Volver':'Despedirme','bye')+'</div>'+
 '<h2>'+esc(p.name)+'</h2><p class="sub">'+esc([age(p)+' años',p.style,peopleStatus(p),stageName(p)].join(' · '))+'</p>'+
 '<div class="lines" role="log" aria-live="polite">'+history+'</div>'+
 (c.done?B('Cerrar la charla','bye',true):'<div class="responses">'+choices+'</div>'+fold('Responder con mis palabras','<form id="speech"><input id="phrase" maxlength="180" required autocomplete="off" aria-label="Respuesta" placeholder="Una de las opciones, en tus palabras"><button class="hot">Decir</button></form><p class="sub">Se interpretan las respuestas de esta escena. Para gastos y compromisos usa el botón correspondiente.</p>'))+'</section>'
}
function conversationView(){
 return '<div class="desk focusChat" style="--zoom:'+Number(g.sim.size)+'"><header><small>'+esc(cities[g.city])+' · '+esc(fmtDate())+'</small><strong>'+esc(pv(g.cash))+'</strong></header><section class="box">'+dialogue()+'</section><footer>'+'<span id="storageStatus">'+esc(storageLabel())+'</span>'+group(B('Exportar','export'),B('Portada','home'))+'</footer></div>'
}
document.addEventListener('keydown',e=>{
 if(!g?.world?.chat||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target?.matches?.('input,select,textarea,[contenteditable]'))return;
 if(e.key==='Escape'){e.preventDefault();run('bye')}
 else if(/^[1-3]$/.test(e.key)&&g.world.chat.options[+e.key-1]){e.preventDefault();run('answer '+(+e.key-1))}
});
