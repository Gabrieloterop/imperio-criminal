'use strict';
const sections=[['⌂','Inicio',0],['◎','Mundo',1,20,8,15,14],['♡','Vida',16,17,18,3,4],['♜','Imperio',19,2,5,6,7,27,13,23],['☰','Más',9,11,12,22,25,26,10,24]];
let trail=[],collapsed=false;
function navigate(i){
 if(i!==tab){trail.push(tab);if(trail.length>30)trail.shift()}
 tab=i;idx=0
}
function dailyPanel(){
 let a=g.sim,n=vitals(),here=atVenue(),z=g.z,alert=n.map((v,i)=>v<23?needs[i]+' '+v+' %':'').filter(Boolean);
 if(g.health<40||g.sick>day())alert.push('Consulta médica disponible');
 let actions=[['Entrenar gratis','tab 17'],['Comprar y revender','tab 19'],['Bolsa de empleo','tab 2'],['Ver encargos','tab 7'],['Casino e hipódromo','tab 5'],['Elegir alojamiento','tab 16']][z];
 return '<div class="tag">'+esc([g.world.weather,tech(),a.holiday].filter(Boolean).join(' · '))+'</div>'+
 heading(here?here[0]:zone(),here?zone()+' · '+hours(here):desc[z])+
 (alert.length?note(alert.join(' · '))+B('Atender necesidades','tab 16',true):'')+
 group(here?B('Abrir · '+tabNames[here[4]],'tab '+here[4],true):B(...actions,true),B('Comedor gratis',eligiblePlace('soup')?'enter '+(isOpen(3)?3:66):'soup',false,g.meal===day()),B('Ver mapa','tab 1'),B('Conocer gente','tab 3'),B('Explorar zona','tab 20'),z===0&&clock()>=360&&clock()<1360?B('Esperar el autobús · 10 min','stopBus'):'')+
 (atVenue()?group(B('Salir al barrio','exitPlace'),B('Bienestar','tab 16')):'')+(encounterBox()||streetOffer())+
 (g.job<0?row('Primeros ingresos','El tablón ofrece trabajo de ayudante por 12 PV el turno.',B('Aceptar empleo · 30 min','apply 0',true),B('Otras vacantes','tab 2')):shift())+
 fold('Escuchar y explorar el barrio',roomScene())+fold('Personas cercanas',around())
}
function mailbox(){
 return heading('Recados','Llamadas, cartas y avisos de tu red.')+g.world.mail.map((m,i)=>row((g.people[m.id]?.name||'Aviso')+' · '+fmtDate(m.day),m.text,g.people[m.id]&&!g.people[m.id].departed&&age(g.people[m.id])>=18?B(m.read?'Retomar':'Responder','replyMail '+i):'',B('Archivar','dismiss '+i))).join('')
}
function agendaPage(){
 let a=g.sim;
 return heading('Semana habitual','Cuando adelantas un día o más se sigue esta agenda. Los turnos arrancan a las ocho. Las decisiones importantes detienen el reloj.')+
 group(...['Laboral','Tiempo libre','Vacaciones','Activa'].map((s,i)=>B(s,'preset '+i)))+
 '<div class="fields">'+['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'].map((s,i)=>selectBox('day'+i,s,routineNames,a.plan[i])).join('')+selectBox('study','Materia de estudio',skills,a.study??11)+'</div>'+
 group(B('Guardar agenda','routine',true),B('Adelantar 7 días','wait 10080'))+
 note('Guarda los cambios antes de avanzar. Los días de vacaciones recuperan ánimo y compañía. El entrenamiento automático solo se realiza con suficiente energía.')
}
function recordPage(){
 let a=g.sim,s=a.ledger;
 return heading('Trayectoria',g.name+' · '+age()+' años · Generación '+g.gen)+row('Balance','Margen comercial '+pv(s.net)+' · '+s.sold+' unidades vendidas · '+s.tasks+' misiones cumplidas · '+s.training+' entrenamientos · '+s.talk+' intervenciones en diálogos.')+
 row('Distinciones',a.award.join(' · ')||'Los logros se registran al cierre del día.')+row('Destinos',a.seen.map(i=>cities[i]).join(' · '))+
 g.world.bio.map(t=>'<p>'+esc(t)+'</p>').join('')
}
function settings(){
 let a=g.sim;
 return fold('Registro técnico',(g.plus.errors||[]).map(esc).join('<br>')||note('Sin errores registrados'))+fold('Pantalla, avisos y dificultad',group(B('Texto −','font 0'),B('Texto +','font 1'),B('Pantalla completa','screen'),B(a.quiet?'Activar avisos':'Silenciar avisos menores','quiet'))+
 '<div class="fields">'+['Economía','Relaciones','Crimen','Supervivencia'].map((s,i)=>selectBox('mode'+i,s,['Flexible','Normal','Exigente'],a.difficulty[i])).join('')+'</div>'+B('Guardar dificultad','difficulty',true),true)
}
function finder(){
 let s=norm(g.sim.query||'');
 return heading('Buscar en Vesper','Encuentra secciones, lugares, artículos o contactos.')+'<form id="lookup"><input id="search" maxlength="55" aria-label="Buscar" value="'+esc(s)+'"><button class="hot">Buscar</button></form>'+
 (!s?'':group(...tabNames.map((n,i)=>norm(n).includes(s)?B(n,'tab '+i):''),...goods.map(([n])=>norm(n).includes(s)?B(n,'tab 11'):''),...products.map((p,i)=>norm(p[0]).includes(s)?B(p[0],'findGood '+i):''))+
 g.people.filter(p=>!p.departed&&(p.bond||p.met)&&age(p)>=18&&norm(p.name).includes(s)).map(contact).join('')+venueList(-1,s))
}
let jobPage3=0
function staffJobs(){
 const rows=jobs.map(([n,need,pay,h],i)=>jobYear(i)>year()||g.v2.jobFilter===1&&need>g.skill||g.v2.jobFilter===2&&need>1||g.v2.jobFilter===3&&need<6?'':row(n,pv(pay*Math.sqrt(g.v2.prices))+' · '+h+' h · '+names3[jobPlaces[i]]+' · Oficio '+need+' · '+skills[jobSkill[i]]+(i?' · '+jobOdds(i).pct+' %':' · Garantizado')+(jobSkill[i]===9?' · Licencia obligatoria':''),B(g.job===i?'Puesto actual':'Postularme · 30 min','apply '+i,false,g.skill<need||g.job===i))).filter(Boolean);
 const pages=Math.max(1,Math.ceil(rows.length/6)),pageNo=Math.min(pages-1,jobPage3)
 return group(...['Todos','Disponibles','Primer empleo','Profesionales'].map((s,i)=>B(s,'jobFilter '+i,(g.v2.jobFilter||0)===i?2:0)))+group(B('←','jobPage3 '+(pageNo-1),false,!pageNo),'<b>'+(pageNo+1)+' / '+pages+'</b>',B('→','jobPage3 '+(pageNo+1),false,pageNo>=pages-1))+rows.slice(pageNo*6,pageNo*6+6).join('')
}
function jobOdds(i){return odds(jobSkill[i],65,Math.min(15,g.skill-jobs[i][1])+g.sim.sk[1]/10)}
function screenAction(k,i){
 let a=g.sim;
 switch(k){
 case 'back':tab=trail.pop()??0;idx=0;break;
 case 'foldbar':collapsed=!collapsed;break;
 case 'favorite':if(a.fav.includes(tab))a.fav=a.fav.filter(n=>n!==tab);else{check(a.fav.length<5,'Puedes fijar hasta cinco secciones.');a.fav.push(tab)}break;
 case 'font':a.size=Math.min(1.35,Math.max(.9,amt(a.size+(i?.1:-.1))));break;
 case 'quiet':a.quiet=!a.quiet;break;
 case 'difficulty':a.difficulty=a.difficulty.map((n,i)=>valOf('mode'+i,n));log('Dificultad guardada.');break;
 case 'preset':a.plan=a.plan.map((_,j)=>i===1||i===2?i:j<5?i:1);log('Rutina aplicada.');break;
 case 'routine':a.plan=a.plan.map((k,i)=>valOf('day'+i,k));a.study=valOf('study');log('Agenda semanal guardada.');break;
 case 'find':a.query=$('search').value.trim();break;
 default:return false
 }
 return true
}
function dashboard(){
 if(g.world.chat&&!locked())return conversationView();
 let a=g.sim,m=(tab===36&&trail.at(-1)===9?4:sections.findIndex(s=>s.slice(2).includes(tab===21?9:tab))),s=sections[m],l=locked(),chat=!!g.world.chat;
 let nav=sections.map(([icon,label,n],i)=>'<button title="'+label+'" aria-label="'+label+'" data-act="tab '+n+'" class="'+(i===m?'sel':'')+'" '+(l?'disabled':'')+'><i>'+icon+'</i><span>'+label+'</span></button>').join('');
 return `<div class="desk ${collapsed?'compact':''}" style="--zoom:${Number(a.size)}">
 <header><h1>Imperio <em>Criminal</em></h1><div><small>${esc(cities[g.city])} · ${esc(fmtDate())}</small><br><strong>${time()} · ${esc(g.name)} · ${age()} años</strong></div>
 ${l?'':group(B('Buscar','tab 24'),B('Avisos · '+(g.world.mail.filter(x=>!x.read).length+actualAlerts().length),'tab 25'),B('Guardar / salir','tab 10'))}</header>
 <div class="bar">${[['Efectivo',pv(g.cash)],['Banco',pv(g.world.vault)],['Energía',Math.round(g.energy)+' %'],['Salud',Math.max(0,g.health)+' %'],['Nivel',level(a.xp)],['Policía',g.wanted+' / 60']].map(([n,v])=>'<div><small>'+n+'</small><b>'+esc(v)+'</b></div>').join('')}</div>
 <div class="layout"><nav>${nav}${l?'':'<div class="deskOnly">'+B(collapsed?'»':'« Contraer','foldbar')+'</div>'}</nav>
 <section class="box"><div class="row"><div class="tag">${l?'Decisión pendiente':chat?'Conversación':esc(tabNames[tab])} · G${g.gen}</div>${!l&&!chat?group(tab!==0?B('← Volver','back'):'',tab!==0?B(a.fav.includes(tab)?'★ Fijado':'☆ Fijar','favorite'):''):''}</div>
 ${!l&&!chat&&tab!==38&&s.length>3?'<div class="subnav">'+s.slice(2).filter(i=>i!==38).map(i=>B(tabNames[i],'tab '+i,i===tab?2:0)).join('')+'</div>':''}
 ${page()}${saleDialog()}</section>
 <aside>${l?'Reloj detenido.':chat?'Conversación en curso.':([0,9,21].includes(tab)?'<div class="tag">Mi jornada</div>'+vitals().slice(0,4).map((n,i)=>'<small>'+needs[i]+' · '+n+' %</small><meter min="0" max="100" low="25" optimum="100" value="'+n+'"></meter>').join(''):'<div class="tag">Tiempo</div>'+group(B('+1 h','wait 60'),B('+1 día','wait 1440'),B('+7 días','wait 10080'),B('Agenda','tab 9'))) + (a.fav.length?'<div class="tag">Favoritos</div>'+group(...a.fav.map(i=>B(tabNames[i],'tab '+i))):'')}<div class="tag">Últimos sucesos</div>${journal(2)}${l||chat?'':group(B('Diario','tab 26'),B('Bienestar','tab 16'))}</aside></div>
 <footer><span id="storageStatus">${esc(storageLabel())}</span>${group(B('Exportar','export'),B('Portada','home'))}</footer></div>`
}
