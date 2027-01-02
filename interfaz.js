function contact(p){
 person(p);let a=p.id,near=present(p),b=p.bond,known=b||p.met,can=near&&!p.kin&&p.partner==null&&!p.task;
 return row(known?p.name+' · '+age(p)+' años':'Desconocido · '+p.job,
 known?p.sex+' · '+p.job+' · '+cities[p.city]+' · '+stageName(p)+' · '+p.trait+' · '+peopleStatus(p)+' · '+(p.memo||'Aún tienen mucho de qué hablar.'):'Coinciden en '+zone()+'.',
 p.bday===day()?B('Celebrar · 3 PV','celebrate '+a):'',B(near?'Conversar':p.task?'De misión':'Llamar','talk '+a,true,!!p.task),
 can&&b>=32&&p.rel.atraccion>=6&&p.love<2&&!mate()?B('Cita · 6 PV','date '+a):'',
 can&&p.love===2&&b>=75?B('Matrimonio · 45 PV','marry '+a):'',
 near&&!p.crew&&!p.employee&&!p.kin&&age(p)>=18?B('Entrevista laboral','screenJob '+a):'',near&&canJoin(p)?B('Reclutar · 12 PV','hire '+a):'')+
 (known?'<details><summary>Recuerdos y vínculo</summary><p class="sub">'+esc([p.style,'Salud '+(p.health??100),'Dependencia '+(p.addiction??0),p.home,'Le interesa '+p.like,'Quiere '+p.goal,'Valora '+p.ethics,'No soporta '+p.dislike,p.partner!=null?'Pareja de '+g.people[p.partner].name:'',p.kids?'Hijos '+p.kids:''].filter(Boolean).join(' · '))+'</p>'+
 (p.promise?note('Promesa pendiente hasta '+fmtDate(p.promise)):'')+(p.appointment?note('En el club a las 17:00 · '+fmtDate(p.appointment)):'')+
 '<p class="sub">Confianza '+b+' · '+esc(Object.entries(p.rel).map(([k,v])=>k+' '+v).join(' · '))+'</p>'+p.mem.slice(0,6).map(m=>'<p>'+esc(fmtDate(m.day)+' · '+m.detail)+'</p>').join('')+p.turns.slice(0,4).map(m=>'<p class="sub">'+esc(m.u+' — '+m.line)+'</p>').join('')+'</details>':'')
}
function around(){
 const actual=g.people.filter(present);
 return actual.map(contact).join('')+crowd().map(p=>row('Alguien '+choice(accents,p.uid),p.job+' · '+zone(),B('Presentarme','meet '+p.uid))).join('')+(!actual.length&&!crowd().length?note('Es una hora tranquila. Vuelve después de las seis de la mañana.'):'')
}
function clanFamily(){
 let w=g.world;
 return (mate()?group(B('Compartir tarde · 4 PV','intimacy '+mate().id),B('Separarse','split '+mate().id),mate().love===3&&!w.birth?B('Planificar un bebé','baby'):''):'')+
 (w.birth?note('Nacimiento previsto · '+fmtDate(w.birth)):'')+
 family().filter(p=>!p.departed).map(p=>group(B('Compartir tiempo con '+who(p),'care '+p.id))).join('')+
 row('Árbol familiar',w.tree.join(' • '))+row('Biografía','Los acontecimientos importantes y el cierre de cada año quedan en el archivo.')+w.bio.map(t=>'<p>'+esc(t)+'</p>').join('')
}
function digest(){
 let w=g.world;
 return '<label>Buscar en el diario<input id="findnews" maxlength="50" value="'+esc(w.newsfilter||'')+'"></label>'+B('Buscar','breaknews')+(w.newsfilter?group(...g.news.map((n,i)=>norm(n.notes.join(' ')).includes(norm(w.newsfilter))?B(fmtDate(n.d),'issue '+i):'').filter(Boolean).slice(0,30)):'')
}
let slot=1,db=false,queue=Promise.resolve(),refs={},serverMode=location.protocol==='http:'&&location.hostname==='127.0.0.1'&&location.port==='18992';
const bucket=()=> 'vesper.ciudad3.'+slot;
function load(){return stateFor(slot)}
function save(){
 if(!g)return;
 const text=JSON.stringify(g),s=slot;
 if(persistState(s,text)==='conflicto')return;
 if(serverMode){
  const pending=saveSerial;
  if(typeof navigator!=='undefined'&&navigator.onLine===false)return;
  queue=queue.then(async()=>{
   if(await pending===false||blockedSlots3.has(s)||db&&refs[s]===text)return;
   try{let r=await fetch('/save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slot:s,state:text}),signal:typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(5000):undefined});if(!r.ok)throw Error();refs[s]=text;db=true}
   catch{db=false;refreshStorageLabel()}
  })
 }
}
async function restore(){
 if(!serverMode)return;
 try{let res=await fetch('/slots');if(!res.ok)return;const initial=await res.json();refs={...initial,...refs};db=true;refreshStorageLabel();
 if(!g&&document.activeElement===document.body&&!$('name')?.value)render()
 }catch{}
}
function safeState(s){
 valid(s);valid3(s);if(s.world){check(['bag','mail','rivals','plots','shops','bio','tree','life'].every(k=>Array.isArray(s.world[k]))&&s.world.shops.length===36&&s.world.rivals.length===6,'Copia dañada.')}
 let before=g;
 try{g=s;g.schema=3;initWorld();trail=[];idx=0;tab=0;spot=-1;nation=false;render()}catch(e){g=before;throw e}
}
function slots(){
 return group(...[1,2,3].map(i=>B('Partida '+i,'slot '+i,slot===i?2:0)))+
 (legacy3[slot]&&!load()?B('Copiar partida 2.1 · '+slot,'legacy3',true):'')+(refs[slot]?B('Recuperar desde SQLite','sql'):'')+' '+(serverMode?B('Copia anterior de SQLite','restore'):'')+' '+(ramSlots[slot]?.previous?fold('Respaldos locales',group(...(ramSlots[slot].history||[ramSlots[slot].previous]).map((raw,i)=>{try{let x=JSON.parse(raw);return B('Copia '+(i+1)+' · '+x.name+' · Día '+(1+Math.floor(x.t/DAY))+' '+hourStr(x.t),'localPrevious '+i)}catch{return ''}}))):'')
}
async function previous(){
 let r=await fetch('/previous/'+slot);if(!r.ok){say('Sin respaldos disponibles.');return}
 let s=await r.json();if(!s){say('Sin respaldos disponibles.');return}
 if(confirm('¿Cargar la copia anterior del espacio '+slot+'?')){safeState(JSON.parse(s));save()}
}
function run(c,txt=''){
 if(progress21){if(c==='cancel21')progress21.stop=true;return}if(c==='long21'){longRun21();return}
 if(!storageReady)return;
 if(c==='legacy3'){recover3();return}
 if(c==='installApp'){installApp().catch(()=>say('Abre el menú de Chrome para instalar.'));return}
 if(c==='persistApp'){requestPersistence();return}
 if(c.startsWith('localPrevious')){localPrevious(Number(c.split(' ')[1]||0)).catch(()=>say('No se pudo restaurar.'));return}
 if(c.startsWith('mapzoom ')){atlasControl(+c.split(' ')[1]);return}
 if(g&&ready3&&!classic3&&/^tab /.test(c)){sel3={type:'panel',id:+c.split(' ')[1]};speed3=0}
 if(c==='export'){exported();return}
 if(c==='import'){$('importer').click();return}
 if(c==='home'){speed3=0;if(!saveOK&&!confirm('El último guardado local aún no está confirmado. ¿Volver a la portada?'))return;g=null;render();return}
 if(c.startsWith('slot ')){slot=+c.split(' ')[1];render();return}
 if(c==='restore'){previous().catch(()=>say('No se encontró una copia válida.'));return}
 if(ready3&&!classic3&&g&&!locked()&&!g.world.chat&&/^tab [0-9]+$/.test(c)){
  let n=Number(c.split(' ')[1]);if(tabNames[n]){if(n===36)g.plus.focus=-1;navigate(n);render();return}
 }
 let opened=Array.from(document.querySelectorAll?.('section.box details')||[],e=>e.open);
 let old=g?JSON.stringify(g):null,prev=tab,prevIdx=idx,was=g&&locked();
 try{
 if(c==='screen'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>say('Pantalla completa no disponible.'));return}
 if(['load','sql'].includes(c)){
 if(c!=='load'&&load()&&!confirm('¿Reemplazar el progreso de este espacio? Elige otro espacio para conservarlo.'))return;
 let s=c==='load'?load():JSON.parse(refs[slot]);safeState(s)
 }else{
 if(['duel','split'].includes(c.split(' ')[0])||c==='wait 525600'||c.startsWith('heir ')){if(!confirm('La decisión puede tener consecuencias permanentes. ¿Continuar?'))return}
 if(g.world.chat&&!['bye','answer'].includes(c.split(' ')[0]))g.world.chat=null;
 let lastName=g.name;
 delete g.sim.previewIndex;
 const beforeTime=g.t,taskWas=g.v2.running;
 if(taskWas&&!locked()&&!/^(wait|nextEvent|untilNext|follow|choice|tab|back|favorite|foldbar|font|period21|area21|worker21|filter|issue|quiet|alertRead|alertFilter|alertOpen|jobPage3|jobFilter|showCat|find|findGood|csv21)\b/.test(c)){
   if(!confirm('Hay una actividad en curso. ¿Abandonar '+acts[taskWas.k]+'? Quedan '+taskWas.left+' min. No se cobrará un turno incompleto.'))return;
   g.v2.running=null;log('Abandonas '+acts[taskWas.k]+'.');
 }
 purpose21=actionText21(c);act(c,txt);purpose21="";sync21();
 if(taskWas&&g.v2.running===taskWas&&g.t!==beforeTime&&!/^(wait|nextEvent|untilNext|follow|choice)\b/.test(c)){g.v2.running=null;log('Interrumpiste la actividad programada.')}
 if(g.t!==beforeTime&&!/^(wait|nextEvent|untilNext|follow|choice)\b/.test(c))g.v2.resume=0;
 let [command,,mode]=c.split(' ');
 if(!['wait','follow','nextEvent','untilNext'].includes(command)&&!g.route3)crossPaths(command,+mode);
 if(locked())g.world.chat=null;
 if(/^(apply|asset|hire|marry|vehicle|child|fire|will|heir|trip|duel)\b/.test(c))milestone(lastName+' · '+g.log[0][1]);
 if(c.startsWith('marry '))g.world.tree.push(g.name+' + '+mate().name);
 if(c==='child'){g.world.tree.push(g.people.at(-1).name+' · Adopción de '+g.name);person(g.people.at(-1))}
 if(c.startsWith('trip ')||c.startsWith('go ')){tab=0;spot=-1;nation=false}
 }
 if(g&&ready3&&!classic3){
 if(c==='load'||c==='sql'||c==='bye'||c.startsWith('heir ')||c.startsWith('go ')||c.startsWith('trip ')||c==='exitPlace'||c.startsWith('wait ')||c==='follow'||c.startsWith('enter ')&&tab===0)sel3=null;
 else if(prev!==tab&&!g.world.chat&&!locked())sel3={type:'panel',id:tab}
 }
 if(!g.news[idx])idx=0;
 render();
 if((!ready3||classic3)&&prev===tab&&!locked()&&!was&&!g.world.chat&&!/^(tab|period21|area21|worker21|give21|move21|personal21|lot|enter|resell|filter|warehouse|discard|dispatch|fulfil|bye|load|sql)/.test(c)){
   Array.from(document.querySelectorAll?.('section.box details')||[]).forEach((e,i)=>{if(opened[i]!=null)e.open=opened[i]})
 }
 if(!/^(tab|scale|pin|issue) /.test(c)){save();if(!saveOK&&!storageDB)render()}
 if(prev!==tab){clearTimeout(timer);$('msg').textContent=''}
 if(prev!==tab||locked()||was||!old||g.world.chat||c==='bye'||c.startsWith('lot '))window.scrollTo(0,0);
 else if(!g.sim.quiet&&tab!==0&&g.log[0][1]!==JSON.parse(old).log[0][1])say(g.log[0][1]);
 }catch(err){purpose21="";g=old?JSON.parse(old):null;tab=prev;idx=prevIdx;if(g?.plus&&err.name!=='Error')put(g.plus.errors??=[],fmtDate()+' · '+c.split(' ')[0]+' · '+err.message,15);render();say(err.message)}
}
document.addEventListener('click',ev=>{let el=ev.target.closest('[data-act]');if(el&&!el.disabled)run(el.dataset.act)});
document.addEventListener('keydown',e=>{if(e.target.matches('g[data-act]')&&['Enter',' '].includes(e.key)){e.preventDefault();run(e.target.dataset.act)}})

