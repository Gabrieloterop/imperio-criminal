const goods=[['Pan y queso',2],['Botiquín',14],['Reloj grabado',35],['Radio portátil',24],['Caja de herramientas',32],['Chaqueta de cuero',40],['Televisor',95],['Teléfono',65],['Casete dedicado',6],['Documentos personales',8],['Collar de plata',50],['Cama de madera',45],['Sofá',30],['Plantas de interior',8],['Munición',9],['Buscapersonas',105],['Computadora',430],['Teléfono inteligente',200]];
const rooms=['Dormitorio','Despacho','Almacén','Sala','Taller','Cocina','Garaje'],shows=['Fútbol en la plaza','Boxeo en el club','Carrera deportiva','Cine doble función','Concierto en vivo','Fiesta de barrio','Paseo con la familia'],stocks=['Café Nacional','Vesper Motor','Canal del Puerto'],ranks=['Desconocido','Asociado','Integrante','Encargado','Teniente','Jefe independiente','Líder regional','Magnate internacional'];
function society(d,notes){
 let w=g.world;
 if(d%7===0){
  w.quote=w.quote.map((v,i)=>amt(Math.max(1,v*(.91+rnd()*.18+(g.local[i].demand-100)*.001))));
  if(w.loan>0)w.loan=amt(w.loan*1.01);
  if(w.pet){if(g.cash>=2){pay(2);w.pet.health=clip(w.pet.health+3)}else w.pet.health=clip(w.pet.health-4)}
  if(w.clan>=0){let b=w.rivals[w.clan],n=Math.min(b.cash,10+g.rep);b.cash-=n;add(n)}
  for(let [i,b] of w.rivals.entries()){
   if(!b.members){if(rnd()<.16){b.name='Nueva '+choice(['Alianza','Liga','Guardia'],d+i);b.cash=260;b.members=8;b.leader=choice(firsts,d+i)+' '+choice(lasts,d-i);b.founded=year();notes.push('Surge '+b.name+' en '+cities[i])}continue}
   let loss=b.conflict?12:0,roll=rnd();b.cash=amt(Math.max(0,b.cash+b.places*40-b.members*6+Math.round(rnd()*180)-120-loss*6));
   b.members=Math.max(0,b.members+(b.cash<90?-4:roll<.32?2:roll>.83?-3:0));
   let detail='';
   if(b.cash>1200&&roll<.19){b.cash-=800;b.places++;b.fleet++;detail='compra un negocio'}
   if(roll>.88){b.conflict=1;b.loyal-=10;detail='rompe su alianza con '+w.rivals[(i+1)%6].name}
   if(roll<.1){b.conflict=0;b.loyal+=5;detail='pacta con '+w.rivals[(i+1)%6].name}
   if(b.loyal<18){b.leader=choice(firsts,d+i)+' '+choice(lasts,d+i);b.loyal=62;detail='cambia de líder tras una división interna'}
   if(!b.members){b.areas=0;detail='se disuelve';if(w.clan===i)w.clan=-1}
   else b.areas=Math.max(1,Math.min(6,Math.floor(b.members/10)));
   if(detail){let t=b.name+' '+detail+' en '+cities[i]+'.';put(b.history,fmtDate()+' · '+detail,12);notes.push(t)}
  }
 }
 if(d%30===0){let gains=amt(w.invest.reduce((s,n,i)=>s+n*w.quote[i]*.01,0));if(gains){add(gains);log('Dividendos · '+pv(gains))}}
 if(d%365===0){
  milestone('Balance anual · '+g.name+' · '+age()+' años · '+pv(g.cash)+' · '+g.assets.length+' propiedades · '+crew().length+' integrantes.');
  if(d%1460===0){let win=w.party>3||rnd()<.5;w.office=win?'Unión Municipal':'Frente del Valle';w.president=choice(firsts,d/1460*7)+' '+choice(lasts,d/1460*5);w.mayor=w.party>=8&&w.fame>=10?g.name:choice(firsts,d/365)+' '+choice(lasts,d/365);notes.push('Elecciones · '+w.office+' gana la presidencia con '+w.president+'. Alcaldía de '+cities[g.city]+': '+w.mayor);w.party=0}
 }
 if(d%7===5)notes.push('Deportes · '+choice(['Centella','Cobre','Lucero'],Math.floor(d/7))+' se impone en la carrera regional de '+cities[d%6]+'.');
 if(d%365===0||[24,358,364].includes(d%365))notes.push('La plaza se prepara para la celebración del calendario popular.');
 if(w.fame>=10&&d%40===0)notes.push('Sociedad · El nombre de '+g.name+' vuelve a las páginas del diario por su actividad pública.');
 if(w.team&&crew().length>1)w.influence=clip(w.influence+1);
 for(let p of g.people.filter(p=>p.crew)){if(p.rel.lealtad<12&&p.rel.rencor>18&&!p.task){p.crew=false;message(p,'Me voy. Ya no confío en esta organización.')}}
 if(g.wanted>=35&&!w.investigation){w.investigation=d;put(w.cases,'Investigación abierta · '+fmtDate(),25);message(null,'El juzgado abrió un expediente. Puedes consultar a un abogado en Ciudadanía.')}
}
function score(){
 let w=g.world;
 return w.team?(w.travel.length&&w.influence>80&&g.assets.length>4?7:w.influence>=50?6:5):w.clan>=0?Math.min(4,1+Math.floor(g.rep/6)):0
}
function registry(){
 let w=g.world,profile=w.body,belong=w.clan>=0?w.rivals[w.clan]:null;
 return heading('Bandas y territorio',ranks[score()]+' · '+(w.team||belong?.name||'Independiente')+' · Influencia propia '+w.influence+'/100')+
 group(w.clan>=0?B('Abandonar grupo','leave'):!w.team?B('Fundar organización · 75 PV','found'):B('Reunir mandos · 10 PV','brief'))+
 w.rivals.map((b,i)=>row(b.name+' · '+cities[i],b.leader+' · Desde '+b.founded+' · '+b.members+' integrantes · '+b.places+' locales · '+b.fleet+' vehículos · '+pv(b.cash)+' · '+b.areas+' zonas · Relación '+b.trust+'. '+(b.history[0]||''),...(i===g.city&&b.members?[B('Entablar relación · 1 h','network '+i),!w.team&&w.clan<0?B('Ingresar · requiere relación 10','enlist '+i):'',w.team?B('Negociar alianza','treaty '+i):'']:[]))).join('')
}
function citizen(){
 let w=g.world;
 return heading('Vida en Vesper','Prestigio público '+w.fame+' · Condición física '+w.athletic+' · Ocio '+w.fun)+
 row('Política y prensa',w.office+' · Presidencia: '+w.president+' · Alcaldía: '+w.mayor+'. Elección cada cuatro años de juego. Apoyos '+w.party+'.',B('Acto vecinal · 2 h','campaign'),B('Dar entrevista · 1 h','press'))+
 row('Tribunal',w.cases.join(' • ')||'Sin expedientes abiertos.',B('Consulta legal · 30 PV','lawyer',false,!w.investigation))+
 row('Tiempo libre','Entrenamiento, espectáculos y celebraciones. Cada actividad cuesta 3 PV y dura 90 minutos.',...shows.map((s,i)=>B(s,'leisure '+i)))+
 row('Agencia de viajes','Circuitos de tres días con hotel y regreso. Cada destino abre una relación comercial.',w.passport?'Pasaporte vigente':B('Pasaporte · 25 PV','passport'),...['Costa Luna','Islas del Mar','Altiplano del Sur'].map((n,i)=>B(n+' · 110 PV','fly '+i,false,!w.passport)))+
 group(...w.travel.map((n,i)=>B('Exportar a '+n+' · 5 cajas','abroad '+i)))+row('Mascotas',w.pet?w.pet.name+' · Salud '+w.pet.health+'/100 · Alimentación 2 PV semanales.':'Refugio municipal',...(w.pet?[B('Veterinario · 8 PV','vet'),B('Salir a pasear','walkpet')]:[B('Adoptar perro · 5 PV','pet 0'),B('Adoptar gato · 5 PV','pet 1')]))
}
function bank(){
 let w=g.world;
 return heading('Banco y bolsa','Efectivo '+pv(g.cash)+' · Cuenta '+pv(w.vault)+' · Crédito pendiente '+pv(w.loan))+
 row('Ventanilla','Interés semanal ficticio de 1 % sobre la deuda. Límite de 500 PV.',B('Depositar 20','bank 0'),B('Retirar hasta 20','bank 1'),B('Pedir 100','bank 2'),B('Amortizar hasta 50','bank 3'))+
 stocks.map((v,i)=>row(v,pv(w.quote[i])+' por título · Tienes '+w.invest[i]+' · Dividendos cada 30 días.',B('Comprar','trade '+i+' 1'),B('Vender','trade '+i+' 0',false,!w.invest[i]))).join('')+
 row('Movimientos bancarios',w.ledger.slice(0,8).join('  •  ')||'No hay operaciones.')
}
function profileForm(){
 return '<details><summary>Personalizar personaje</summary>'+[['identidad','Sexo o identidad'],['aspecto','Estatura, complexión, ojos, piel y cabello'],['origen','Antecedentes familiares'],['caracter','Personalidad'],['ropa','Ropa y accesorios'],['marcas','Barba, cicatrices y tatuajes']].map(([k,label])=>'<label>'+label+'<input maxlength="96" id="'+k+'" value="'+esc(g?.world?.body?.[k]||'')+'"></label>').join('')+'<label>Cumpleaños en 1971 o 1972<input type="date" min="1971-01-02" max="1972-01-01" value="1972-01-01" id="birth" '+(g?'disabled':'')+'></label>'+(g?B('Guardar cambios','edit'):'')+'</details>'
}
function editBody(creating){
 for(let k of ['identidad','aspecto','origen','caracter','ropa','marcas'])if($(k)?.value?.trim())g.world.body[k]=$(k).value.trim();
 if(creating&&$('birth')?.value)g.born=Math.round((Date.parse($('birth').value)-Date.UTC(1990,0,1))/86400000)
}
function belongings(){
 let w=g.world;
 return heading(g.name,'Edad '+age()+' · '+Object.values(w.body).join(' · '))+profileForm()+
 row('Inventario','Elige un objeto para usarlo, venderlo o guardarlo. Para regalarlo, abre una conversación.')+
 w.bag.map((v,i)=>row(goods[v.type][0],v.where===-1?'Encima':v.where===-2?'Vehículo':g.assets[v.where]?.name||'Depósito',B('Usar','item '+i+' 0'),B('Vender · '+pv(goods[v.type][1]*.6),'item '+i+' 1'),B('Llevar encima','store '+i+' -1'),g.car?B('Vehículo','store '+i+' -2'):'',...g.assets.map((h,j)=>B(h.name+' #'+(j+1),'store '+i+' '+j)))).join('')+
 row('Tienda','Disponibilidad según la época.',...goods.map(([name,price],i)=>year()<(i===17?2011:i===15?1995:1990)?'':B(name+' · '+pv(price),'purchase '+i)))+
 row('Garaje','Vehículo activo · '+cars[g.car],...g.fleet.map((c,i)=>B('Activar '+cars[c],'garage '+i)))
}
function historyPage(){
 let w=g.world;
 return heading('La ciudad sigue su curso','Las historias de barrio se resuelven en cinco días. Tu ayuda cambia las probabilidades.')+
 w.plots.map((q,i)=>row(storyNames[q.kind]+' · '+cities[q.c],plotText[q.kind][q.phase]+(q.help?' · Colaboraste.':''),q.phase<2&&!q.help&&g.city===q.c?B('Colaborar · 10 PV y 1 h','support '+i):'')).join('')+
 group(B('Recados y llamadas','tab 25'))+
 row('Crónica del barrio','Los últimos cambios que conoces.')+w.life.map(s=>'<p>'+esc(s)+'</p>').join('')
}
function propertyPage(h,i){
 let a=h.rooms||[],surface=h.floors*100-a.reduce((s,x)=>s+x.area,0);
 return '<details><summary>Interiores y administración · '+surface+' m² libres</summary><p>100 m² por planta. Una sala equipada mejora la actividad del negocio. El personal cuesta 5 PV por empleado y día.</p>'+
 group(...rooms.map((r,j)=>B(r+' · 20 m² · 45 PV','room '+i+' '+j,false,surface<20)))+
 a.map((x,k)=>row(rooms[x.type]+' · Planta '+(1+Math.floor(k/5)),x.equipped?'Equipada':'Vacía',x.equipped?'':B('Equipar · 30 PV','fit '+i+' '+k))).join('')+
 row('Personal y proveedores',(h.staff||0)+' empleados · '+(h.supply||0)+' lotes. Consumo de un lote al día mientras esté abierto.',B('Contratar · 8 PV','staff '+i),B('Pedir 10 lotes · 20 PV','supply '+i),B('Crédito hipotecario · 50 %','mortgage '+i,false,!!h.mortgage))+'</details>'
}

