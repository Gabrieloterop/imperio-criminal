// Atlas de Vesper. Los marcadores seleccionan un destino sin mover al personaje.
let nation=false,spot=-1;
const coords=[[194,75],[105,191],[354,206],[332,91],[228,270],[372,339]],urban=[[157,165],[89,284],[307,91],[451,252],[480,113],[273,307]];
const districts=['Plaza','Mercado','Centro','Galpones','Club social','Pensión'];
function mapSVG(big,selected){
 let points=big?coords:urban.map((a,i)=>urban[(i+g.city)%6]),me=big?g.city:g.z;
 const names=big?cities:districts;
 const rivers=big?'M300 20 C220 140 350 160 254 255 S255 340 310 446':'M10 12 Q230 45 229 186 T602 345';
 const land='M30 148 Q53 140 65 100 L107 93 145 41 223 51 244 26 290 38 410 30 461 89 493 87 508 121 457 190 524 241 435 283 441 348 391 370 354 371 315 401 240 374 160 378 121 342 90 289 46 260 60 226 21 200 Z';
 let links=big?[[0,1],[0,3],[0,4],[3,2],[1,4],[2,4],[2,5],[4,5]]:[[0,1],[0,2],[0,5],[2,4],[1,5],[3,5],[3,4],[2,3]];
 return `<svg viewBox="${mapView(mapCamera())}" class="atlas" aria-label="${big?'Vesper':'Barrios'}"><defs>
 <pattern id="water" width="18" height="12" patternUnits="userSpaceOnUse"><rect width="18" height="12" fill="#93bcbb"/><path d="M0 8q4 -3 9 0t9 0" stroke="#bad1c3" fill="none"/></pattern>
 <pattern id="grid" width="42" height="31" patternUnits="userSpaceOnUse" patternTransform="rotate(-16)"><rect width="42" height="31" fill="#f2e8ce"/><rect x="2" y="2" width="37" height="26" rx="3" fill="#dac8a7"/><path d="M20 2v26" stroke="#e8dcbf" stroke-width="2"/></pattern>
 <pattern id="meridian" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M0 60V0H60" stroke="#385949" fill="none" opacity=".22"/></pattern>
 <clipPath id="nation"><path d="${land}"/></clipPath></defs>
 <rect width="580" height="420" fill="url(#${big?'water':'grid'})"/>
 ${big?`<path d="${land}" fill="#e4d9ae" stroke="#507464" stroke-width="3"/><g clip-path="url(#nation)">
 <path d="M0 110L235 135 265 232 194 249 50 310Z" fill="#acbc8b"/><path d="M265 0L246 121 351 167 500 133 520 0Z" fill="#c2ad8a"/><path d="M230 277L337 228 530 260 510 400 223 410Z" fill="#dfbe89"/>
 <path d="M0 126L226 136 280 219 535 164M194 420L279 214 249 114 275 0 M277 220L365 420" fill="none" stroke="#957a54" stroke-dasharray="5 4"/>
 ${Array.from({length:19},(_,i)=>`<path d="M${300+i*9} ${60+i%6*11} l9 -18 9 18 -9 -6Z" fill="#867658" opacity=".55"/>`).join('')}</g>`:`<path d="M0 0H155L81 89 0 126Z M490 420L527 285 580 250V420Z" fill="url(#water)"/><path d="M86 136L177 109 200 175 111 203Z M375 282L450 260 470 324 398 350Z" fill="#aeba89"/>`}
 <path d="${rivers}" stroke="#81b4b7" stroke-width="${big?8:20}" fill="none"/><rect width="580" height="420" fill="url(#meridian)"/>
 ${links.map(([a,b])=>`<path d="M${points[a]} L${points[b]}" fill="none" stroke="#917952" stroke-width="7"/><path d="M${points[a]} L${points[b]}" stroke="#fffbdb" stroke-width="4"/>`).join('')}
 <g transform="translate(539,34)" fill="#193d39"><text y="-8" text-anchor="middle" font-family="Georgia" font-size="14">N</text><path d="M0 -4L9 26 0 18 -9 26Z"/></g>
 ${points.map(([x,y],i)=>{
 let value=mapValue(big,i);const col=value!==''?(value<30?'#7d4328':value<60?'#465b59':'#1d6354'):i===me?'#ac3e23':selected===i?'#925514':'#143e3b',len=names[i].length*9+16;
 return `<g data-act="pin ${i}" role="button" tabindex="0" aria-label="${names[i]}" transform="translate(${x},${y})" style="cursor:pointer">
 ${i===selected?'<circle r="21" stroke="#993b1a" fill="none" stroke-width="2"/>':''}
 <circle r="13" fill="${col}" stroke="#fff7d9" stroke-width="3"/><circle r="4" fill="#fff7d9"/>${value!==''?'<circle r="15" fill="'+col+'"/><text y="5" text-anchor="middle" font-size="14" fill="white">'+value+'</text>':''}<rect x="${-len/2}" y="16" rx="3" width="${len}" height="25" fill="${col}"/><text y="34" text-anchor="middle" fill="#fff5d9" font-family="Arial" font-size="15" font-weight="bold">${names[i]}</text></g>`
 }).join('')}
 <text x="16" y="402" font-family="Georgia" font-style="italic" font-size="14" fill="#183834">${big?'Atlas nacional':'Plano urbano'} · ${year()}</text>
 </svg>`
}
function atlas(){
 let now=nation?g.city:g.z,d=spot>=0?spot:now,r=g.local[d],shop=g.world.shops[g.city*6+d];
 return heading(nation?'República de Vesper':cities[g.city],'Elige una capa debajo del mapa para comparar indicadores. Selecciona un destino para consultar el costo antes de viajar.')+group(B('Barrios','scale 0',!nation?2:0),B('País','scale 1',nation?2:0))+atlasToolbar()+mapSVG(nation,d)+
 (nation?row(cities[d],Math.round(r.pop).toLocaleString('es-VE')+' hab. · Demanda '+r.demand+' % · Cajas a '+pv(r.price)+' · '+g.world.rivals[d].name,d===now?B('Ver calles','scale 0',true):B('Viajar · '+distance(d)+' h · '+pv(distance(d)*(g.car?2:3)),'trip '+d,true)):
 row((g.city?places:place)[d],shop.name+' · '+shop.status+' · '+shop.owner+'. '+desc[d],d===now?B('Entrar','tab 0',true):B(g.car?'Conducir · '+(g.sim.vehicleMods?5:8)+' min · 0,20 PV':'Caminar · 25 min','go '+d+' 0',true),d===now?'':B(g.local[g.city].strike>day()?'Bus suspendido':'Bus · 12 min · 0,40 PV','go '+d+' 1',false,g.local[g.city].strike>day())))+
 mapInfo21(nation?d:g.city,nation?-1:d)+'<details><summary>Lista de destinos</summary>'+group(...(nation?cities:districts).map((n,i)=>B(n,'pin '+i)))+'</details>'+row('Exterior · vuelos y comercio','El pasaporte permite visitar otros mercados. Los viajes incluyen el regreso.',B('Agencia de viajes','tab 14'))
}
function roomScene(){
 const w=g.world,h=w.shops[g.city*6+g.z],open=clock()>=360&&clock()<1380&&h.status==='abierto';
 let a=crowd(),hour=Math.floor(clock()/60),ix=day()+hour+g.city*7;
 let lines=[
 ['Varios jubilados siguen una partida de dominó alrededor de una mesa de piedra.','Una bicicleta de reparto descansa bajo los almendros.','Un grupo de niños persigue una pelota entre los bancos.'],
 ['Las balanzas repiquetean al fondo del mercado.','Una señora regatea por los últimos tomates.','El olor a café se mezcla con el de las cajas de madera.'],
 ['Una fila de aspirantes cruza el corredor.','El ascensor se detiene en cada piso.','Una secretaria coloca un aviso en el tablón.'],
 ['El sindicato reparte volantes bajo la marquesina.','Dos conductores comparan el tiempo de viaje.','El taller huele a caucho caliente.'],
 ['Una radio transmite el juego de pelota. Nadie aparta la mirada de la mesa de dominó.','El ventilador mueve las servilletas de la barra. Alguien pide otra ronda.','Dos clientes improvisan una pista de baile cerca de la rocola.'],
 ['Se escucha una discusión al otro lado del patio.','Una huésped deja un recado junto al teléfono.','La encargada sacude el mantel sobre el balcón.']
 ];
 let q=w.plots.find(v=>v.c===g.city&&v.phase<2);
 return '<div class="tag">'+esc(w.weather)+' · '+esc(tech())+'</div>'+heading(h.name,zone())+'<p class="article">'+esc(open?choice(lines[g.z],ix):'Las puertas están cerradas. En la acera se oyen los últimos autobuses.')+'</p>'+
 (open&&a.length>=2?note(w.voice?.place===g.city*6+g.z&&w.voice.day===day()?w.voice.s:'— '+choice(['¿Y qué pasó con el turno de anoche?','¿Supiste lo que pasó en la otra cuadra?','Mi hermano anda buscando trabajo.'],ix)+' — '+(q?plotText[q.kind][q.phase]:choice(['Pasa por el mercado. Siempre hay alguien que necesita ayuda.','Esta tarde lo comentan en la radio.','Te cuento después, que aquí nos oyen todos.'],day()))):'')+
 (open?group(B('Preguntar por empleo','askjob'),B('Dominó · 40 min','domino'),B('Leer el periódico','readpaper'),B('Escuchar · 5 min','listen'),B('Pedir café · '+pv(h.price),'coffee',false,!h.stock),B('Encargado · '+h.owner,'owner'),B('Actividades','tab 14')):'')+
 group(B('Ver mapa','tab 1'),B('Libreta','tab 3'),B('Historias del barrio','tab 15'))+streetOffer()
}

