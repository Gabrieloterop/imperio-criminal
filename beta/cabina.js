'use strict';
// Puente con el motor 2.1. Solo los comandos modifican la simulación.
let vista3=null,sel3=null,speed3=0,layer3=0,quality3=1,classic3=false,ready3=false,room3=0;
const names3=['Las Flores','La Estación','Centro','Puerto','Costa Azul','El Mirador'];
const action3=(label,cmd,hot=false)=>'<button type="button" aria-label="'+esc(({'+':'Acercar','-':'Alejar',center:'Centrar en mi personaje','speed 0':'Pausar'})[cmd]||label)+'" class="'+(hot?'hot':'')+'" data-v="'+esc(cmd)+'">'+esc(label)+'</button>';
const open3=(s,n,hot=false)=>action3(s,'panel '+n,hot)
const setting3=(key,val)=>{try{localStorage.setItem('vesper.preferencias.'+key,String(val))}catch{}}
try{quality3=Number(localStorage.getItem('vesper.preferencias.calidad')??1);if(![0,1,2].includes(quality3))quality3=1}catch{}
function buildView3(){
 const live=!!g,trip=g?.route3,task=g?.v2.running;
 const pl=venues.flatMap(([name,z],id)=>(live?year():1990)>=siteYear(id)?[{id,z,name,open:live?isOpen(id):true,own:!!g?.assets.some(a=>a.city===g.city&&a.site===id)}]:[])
 const people=g?g.people.filter(present).slice(0,12).map(p=>({name:p.name,id:p.id,at:here(p),work:!!p.employee})):[]
 return {front:!live,time:g?.t??600,zone:g?.z??0,city:g?.city??0,site:g?streetSite3():-1,node:g?.sim.place>=0?null:g?.node3,weather:g?.world.weather??'',places:pl,people,layer:layer3,metrics:g?districts.map((_,z)=>indicators(g.city,z)[({4:5,5:8,6:11})[layer3]||1]):[],speed:speed3,quality:quality3,selected:sel3?.type==='site'?sel3.id:null,room:sel3?.type==='inside'&&atVenue()&&![0,5,6,43].includes(g.sim.place)?room3:-1,rooms:rooms3(g?.sim.place),trip:trip||(task?.travel?{...task,origin:g.sim.place>=0?null:g.node3,from:streetSite3(),left:task.travel,total:task.duration3||task.travel,mode:'pie'}:null),battle:g?.battle?.dist||0,alerts:g?actualAlerts().filter(x=>x.city===g.city&&x.level<3).map(x=>x.z).concat(locked()?[g.z]:[]):[]}
}
function pick3(type,id,p){
 if(!g||classic3||locked()||inJail()||g.world.chat||progress21)return
 if(sel3?.type==='inside'&&type!=='room'&&vista3.room>=0)return
 if(type==='panel'){command3('panel '+id);return}
 if(type==='room'){command3('room '+id);return}
 room3=0;speed3=0;sel3={type,id,p};if(type==='hero'){command3('panel 16');return}
 if(type==='site'&&id===g.sim.place&&g.sim.place>=0)sel3={type:'inside',id}
 render()
}
function info3(){
 if(!sel3)return ''
 let {id:i,type,p}=sel3
 const close=action3('Cerrar','close')
 let title='',body=''
 if(type==='site'){
  if(i<0){title='Residencias';body=g.assets.map((h,j)=>h.city===g.city&&h.site==null?row(h.name,'Plantas · '+h.floors)+propertyPage(h,j):'').join('')+group(open3('Propiedades',6,true),open3('Vivienda',16));}
  else{
   let [n,z,,,t,cost]=venues[i],m=g.z===z?5:25
   title=n
   let asset=g.assets.findIndex(h=>h.site===i&&h.city===g.city)
   body='<p>'+names3[z]+' · '+hours(venues[i])+' · '+(isOpen(i)?'Abierto':'Cerrado')+'</p>'+group(isOpen(i,(clock()+m)%DAY)?action3('Ir a pie · '+m+' min','walk '+i,true):B('Esperar apertura','opening '+i),g.z!==z?action3('Bus · 0,40 PV','bus '+i):'',cost&&!g.assets.some(h=>h.site===i&&h.city===g.city)?B('Comprar · '+pv(cost),'venueBuy '+i):'',open3('Servicios',t))+(asset>=0?propertyPage(g.assets[asset],asset)+open3('Administrar negocio',30):'')
  }
 }else if(type==='road'){title=names3[i];body=group(action3('Caminar hasta aquí','street',true),open3('Ver el mapa regional',1))}
 else if(type==='person'){
  let actor=g.people[i];if(!actor||!present(actor))return '<section class="box" id="sheet3">'+close+note('Se ha marchado. Busca su ficha en Contactos.')+'</section>'
  title=actor.met?actor.name:'Encuentro';body='<p>'+esc(intent3(actor))+' · '+esc(actor.home)+'</p>'+contact(actor)+(actor.unit?action3('Inventario y turno','worker '+i):'')
 }else if(type==='zones'){
  title='Barrios de '+cities[g.city];body=group(...names3.map((n,i)=>action3(n,'zone '+i,i===g.z)),open3('Viajar a otra ciudad',1),open3('Todos los lugares',20))
 }else if(type==='zone'){
  title=names3[i];body=group(...(i===g.z?[]:[action3('Caminar · 25 min','district '+i,true),action3('Autobús · 0,40 PV','busZone '+i)]),...vista3.places.filter(x=>x.z===i).map(x=>action3(x.name,'site '+x.id)))
 }else if(type==='menu'){
  title='Mi ciudad';body=group(...[0,2,3,4,6,7,8,10,12,16,17,18,19,20,25,27,28,29,30,31,32,34,35,36,37,39].map(i=>open3(tabNames[i],i)),action3('Panel clásico','classic'))
 }else if(type==='layers'){
  title='Capas del mapa';body=group(...['Sitios clave','Lugares abiertos','Prosperidad','Personas','Presión policial','Salud pública','Comercio'].map((s,i)=>action3(s,'layer '+i,i===layer3)))+'<h3>Gráficos</h3>'+group(...['Bajo','Medio','Alto'].map((s,i)=>action3(s,'quality '+i,i===quality3)))
 }else if(type==='inside'){title=venues[i]?.[0]||'Local';body=services3(i)}
 else if(type==='panel'){
  title=tabNames[tab]
  body=(tab===10?group(action3('Guardar ahora','save'),action3('Gráficos','layers'),action3('Panel clásico','classic'))+note(storageLabel()):tab===30?group(open3('Equipo',35,true),open3('Reventa',19),open3('Estadísticas',36)):'')+'<div class="subnav">'+sections.map(([icon,name,n])=>open3(name,n)).join('')+'</div>'+page()+saleDialog()
 }
 return '<section id="sheet3" class="box '+(type==='panel'?'big3':'')+'"><div class="top3"><b>'+esc(title)+'</b>'+close+'</div>'+body+'</section>'
}
function services3(i){
 const menu={67:[B('Consulta','clinic')],68:[open3('Expediente',31)],0:[B('Ejercicio libre','train 0'),B('Dormir en banca','sleep')],1:[B('Pase diario · 2 PV','gym 1')],3:[B('Comer gratis','soup'),B('Beber agua','drink')],6:[action3('Ver recorridos','zones')],7:[open3('Comprar lotes',19),open3('Mayoristas',28)],15:[open3('Buscar empleo',2)],18:[B('Consulta','clinic')],36:[B('Alquilar · 2 PV','rentDay')],37:[B('Ducha','wash 1')],42:[B('Usar el baño','wash 0')],43:[B('Beber','drink')],66:[B('Comer gratis','soup')]}
 const rooms=rooms3(i),common=[36,37,38].includes(i)?[B('Ducha','wash 1'),B('Descansar','sleep')]:i===1?[B('Ducha','wash 1')]:[open3('Conocer gente',3),B('Pasar 15 min','wait 15')]
 const inside=vista3.room>=0;
 return (inside?group(...rooms.map((n,j)=>action3(n,'room '+j,j===room3))):'')+
 group(...(inside&&room3===2?common:menu[i]||[]),open3('Servicios',venues[i][4]),B('Salir al barrio','exitPlace'))

}
function hud3(){
 const t=g.v2.running,r=g.route3,l=locked(),count=actualAlerts().length+g.world.mail.filter(m=>!m.read).length
 const busy=r||t,indoor=atVenue(),active=g.sim.intro&&g.sim.intro.until>g.t&&g.sim.intro.city===g.city&&g.sim.intro.z===g.z
 let danger=vitals().map((v,i)=>v<20?needs[i]+' '+v+'%':'').filter(Boolean)[0]
 const status=busy?(r?'A '+r.name:acts[t.k])+' · '+busy.left+' min':indoor?indoor[0]:names3[g.z]
 const bottom=busy?group(action3('Hasta terminar','finish',true),action3('Centrar','center')):indoor?group(action3('Entrar','inside '+g.sim.place,true),B('Salir','exitPlace')):group(g.job<0?B('Postularme · 30 min','apply 0',true):g.worked!==day()?action3('Ir a trabajar','shift',true):open3('Mi día',0),action3('Lugares','zone '+g.z),active?B('Saludar','greet'):open3('Gente',3))
 return '<div class="hud3 '+(l||g.world.chat?'blocking':'')+'"><div class="head3"><button data-v="zones"><b>'+esc(cities[g.city])+' ▾</b><small>'+esc(names3[g.z])+'</small></button><button data-v="panel 9"><b>'+time()+'</b><small>'+esc(fmtDate().replace('1990','90'))+'</small></button><button data-v="panel 11"><b>'+esc(pv(g.cash))+'</b><small>♥ '+Math.floor(g.health)+' · ⚡ '+Math.floor(g.energy)+'</small></button>'+action3('Avisos '+count,'panel 25')+'</div>'+
 '<div class="time3">'+[0,1,5,30].map(x=>action3(x?x+'×':'Ⅱ','speed '+x,x===speed3)).join('')+action3('+1 h','hour')+'<small>'+esc(g.world.weather)+'</small></div>'+
 '<div class="tools3">'+action3('＋','+')+action3('−','-')+action3('◎','center')+action3('Capas','layers')+'</div>'+
 '<div class="now3"><div><small>'+esc(status+(danger?' · '+danger:''))+'</small>'+bottom+'</div></div>'+
 '<div class="dock3">'+[['Yo',16],['Bolsa',11],['Agenda',9],['Negocios',30]].map(([s,i])=>open3(s,i)).join('')+action3('Más','menu')+'</div></div>'+
 (l||inJail()&&!sel3?'<section id="sheet3" class="box big3"><div class="tag">'+(l?'Decisión pendiente':'Centro penitenciario')+'</div>'+page()+group(l?'':open3('Agenda',9),action3('Guardar','save'))+'</section>':g.world.chat?'<section id="sheet3" class="box big3">'+dialogue()+'</section>':info3())
}
function updateCity3(){
 if(typeof document.createElement!=='function')return false;
 vista3=buildView3()
 if(g&&sel3?.type==='inside'&&(!atVenue()||sel3.id!==g.sim.place))sel3=null;
 if(!g){sel3=null;speed3=0;classic3=false;document.body.className='portada3';return false}
 if(!ready3||classic3){document.body.className='classic3';return false}
 document.body.className='map3'
 if(locked()||g.world.chat||g.v2.pause)speed3=0;
 let root=$('main'),s=$('sheet3'),scroll=s?.scrollTop||0,key=sel3?.type+':'+tab+':'+(g.plus.worker??'')
 const keep=root.dataset.sheet===key
 const fields=keep&&s?[...s.querySelectorAll('input[id],select[id]')].filter(el=>el.dataset.dirty&&/^(max21|product21|direct21|reserve21|source21|min21|commission21|only21|search|filter21|offerPay|jobDest)/.test(el.id)).map(el=>[el.id,el.value,el.checked]):[]
 const opened=keep&&s?[...s.querySelectorAll('details[open] summary')].map(e=>e.textContent):[]
 root.style.setProperty('--escala',g.sim.size||1)
 root.innerHTML=hud3();root.dataset.sheet=key
 for(const [id,val,on] of fields){let x=$(id);if(x){x.value=val;x.checked=on;x.dataset.dirty=1}}
 if(keep&&$('sheet3')){for(let x of $('sheet3').querySelectorAll('summary'))if(opened.includes(x.textContent))x.parentNode.open=true;$('sheet3').scrollTop=scroll}
 return true
}
function command3(cmd){
 if(progress21)return
 const [k,j]=cmd.split(' '),i=Number(j)
 if(['+','-','center'].includes(k)){window.cam3?.(k);return}
 if(k==='room'){
  if(locked()||!atVenue()||g.route3||g.v2.running)return
  if(room3!==i){tick(1);room3=i;save()}
  if(!atVenue())sel3=null
  render();return
 }
 if(k==='inside')room3=0
 if(k==='classic'){classic3=true;speed3=0;tab=0;sel3=null;render();return}
 if(k==='map'){classic3=false;tab=0;sel3=null;render();return}
 if(k==='save'){save();say(storageLabel());return}
 if(k==='pocket'){sel3={type:'panel',id:11};run('tab 11');return}
 if(locked()||g.world.chat)return
 if(k==='speed'){g.v2.pause='';speed3=i;sel3=null;render();return}
 speed3=0
 if(k==='panel'){sel3={type:k,id:i};run('tab '+i);return}
 if(k==='worker'){sel3={type:'panel',id:38};run('worker21 '+i);return}
 if(k==='finish'||k==='hour'){sel3=null;run('wait '+(k==='hour'?60:g.route3?.left||g.v2.running?.left||1));return}
 if(k==='close'){sel3=null;tab=0;room3=0;render();return}
 if(k==='layer'){layer3=i;sel3=null;render();return}
 if(k==='quality'){sel3=null;quality3=i;setting3('calidad',i);render();return}
 if(['walk','street','district','bus','busZone','shift'].includes(k)){
  try{
   check(!g.route3&&!g.v2.running&&!inJail(),'Finaliza la actividad en curso.');
   if(k==='shift')stageShift3()
   else{
    let bus=k.startsWith('bus'),site=k==='walk'||k==='bus'?i:-1,z=k==='street'?sel3.id:site>=0?venues[site][1]:i
    let n=bus?12:z===g.z?5:25
    check(site===-1||year()>=siteYear(site)&&isOpen(site,(clock()+n)%DAY),'El lugar estará cerrado al llegar.')
    if(bus){check(!(g.local[g.city].strike>day()),'Servicio suspendido.');pay(.4)}
    startRoute3(z,site,n,site>=0?venues[site][0]:names3[z],bus?'bus':'pie',g.city,k==='street'?sel3.p:null)
    if(!bus)g.energy=clip(g.energy-(n===5?1:2))
   }
   g.v2.pause='';sel3=null;tab=0;speed3=k==='shift'?5:1;window.cam3?.('center');save();render()
  }catch(e){say(e.message)}
  return
 }
 sel3={type:k,id:i};render()
}
if(typeof window!=='undefined'&&typeof document.createElement==='function'){
 window.vesper3={frame:()=>vista3||buildView3(),pick:pick3,ready:()=>{ready3=true;if(g)render()}}
 document.addEventListener('input',e=>{if(e.target.closest('#sheet3'))e.target.dataset.dirty=1})
 document.addEventListener('click',e=>{let b=e.target.closest('[data-v]');if(b&&!b.disabled)command3(b.dataset.v)})
 document.addEventListener('keydown',e=>{
  if(!g||!ready3||classic3||e.target.matches('input,select,textarea'))return;
  if(e.key==='Escape')command3('close')
  if(e.key.startsWith('Arrow')||['+','-'].includes(e.key)){e.preventDefault();window.cam3?.(e.key)}
  if(e.code==='Space'&&e.target===document.body){e.preventDefault();command3('speed '+(speed3?0:1))}
 })
 document.addEventListener('visibilitychange',()=>{speed3=0;if(g&&ready3&&!progress21)render()})
 let lastSave=0
 setInterval(()=>{
  if(!g||!speed3||!ready3||sel3||classic3||document.hidden||locked()||g.world.chat||progress21)return
  try{
   const busy=g.route3||g.v2.running,n=Math.min(speed3,busy?.left??Infinity)
   planAdvance(n,true)
   if(busy&&!(g.route3||g.v2.running)||g.v2.pause||locked()){speed3=0;say(g.v2.pause||g.log[0][1])}
   if(!speed3||Date.now()-lastSave>4800){save();lastSave=Date.now()}
   render()
  }catch(e){speed3=0;say(e.message)}
 },660)
}
