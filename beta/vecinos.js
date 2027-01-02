'use strict';
// Datos del vecindario. Se ejecutan por sucesos del reloj, sin depender del encuadre.
function updateNeighbors3(d){
 for(const p of g.people){
  if(p.departed)continue;
  const a=p.routine3??={work:0,basket:0,savings:0,items:[],home:p.id%6};
  resolveHousing3(p,d);
  if(!p.task&&age(p)>=18&&d%7!==0&&p.job!=='Sin empleo')a.work=Math.min(100,a.work+.25)
  if(p.candidate||p.crew||p.employee||p.kin)continue;
  if(d%7===p.id%7&&p.cash>22){
   let price=amt(g.local[p.city].price*.5)
   p.cash=amt(p.cash-price);a.basket=6;a.items=['Víveres']
   if(p.cash>140&&p.home!=='apartamento'&&p.home!=='casa familiar'){
    p.home='apartamento';p.cash=amt(p.cash-50);remember(p,'Encontré un apartamento cerca del mercado.')
   }
  }else if(a.basket>0&&!--a.basket)a.items=[]
  if(p.cash>300&&a.savings<1000){a.savings+=15;p.cash=amt(p.cash-15)}
 }
}
function intent3(p){
 if(p.task)return 'En misión'
 if(p.appointment===day()&&clock()>=1020&&clock()<1200)return 'En una cita'
 if(p.unit&&shift21(p,day()+1)&&(clock()/60-p.unit.start+24)%24<p.unit.hours)return 'De turno'
 if(p.vitals?.[0]<28)return 'Busca dónde comer'
 if(p.vitals?.[1]<30)return 'Regresa a casa'
 if(clock()<540)return p.candidate?'Busca empleo':'De camino al trabajo'
 if(clock()<1020&&day()%7!==6)return p.job==='Sin empleo'?'Busca empleo':'Trabajando'
 return clock()<1260?'Tiempo libre':'Regresa a casa'
}
function rooms3(id){
 return ['Entrada',[3,35,41,66].includes(id)?'Cocina':[18,53,67].includes(id)?'Consulta':[36,37,38].includes(id)?'Recepción':id===1?'Sala de pesas':'Mostrador',[36,37,38].includes(id)?'Habitación':id===1?'Vestuarios':'Sala común']
}
function localBeat3(p,c,key){
 const done=phrase('wrap','Nos vemos luego.'),change=phrase('change','Te quería preguntar otra cosa.')
 switch(key){
  case 'mudanza3':return beat('Me ofrecieron una habitación en El Mirador. Ahora duermo cerca del trabajo, pero la ventana da a los galpones y a las cinco empiezan los camiones.',phrase('acompanar3','Si quieres, vamos a verla juntos.',25),phrase('cuentas3','¿Hiciste la cuenta de los pasajes?'),change)
  case 'cuentas3':return beat('¡Eso! El alquiler parece barato hasta que sumas dos pasajes por día. Voy a preguntar si puedo compartirlo.',phrase('acompanar3','Te acompaño a preguntar.',20),done)
  case 'acompanar3':
   p.hilo3={due:day()+2,gen:g.gen,city:p.city,ok:p.cash>=12};remember(p,'Fuimos a ver una habitación en El Mirador.');bond(p,2,{amistad:2})
   return beat('La dueña me da dos días para decidir. Cuando sepa algo te cuento.',done,change)
  case 'regreso3':{
   const ok=p.hilo3.ok;delete p.hilo3
   const line=ok?'¿Te acuerdas de la ventana? Ya colgué las cortinas. Anoche dormí de un tirón.':'Al final pedían un depósito que no pude juntar. Por lo menos ya sé cuánto necesito.'
   remember(p,line);return beat(line,phrase('barrio3',ok?'¿Conociste a los vecinos?':'¿Quieres que le pregunte a alguien más?'),done)
  }
  case 'barrio3':return beat('En el comedor hay una señora que conoce a todo el barrio. Ayer me presentó al dueño de la panadería.',phrase('work','¿Cómo te está yendo en el trabajo?'),change)
  case 'pasaje3':return beat('Me agarró el aguacero sin paraguas y el último colectivo pasó de largo. ¿Te quedas acá hasta que afloje?',phrase('refugio3','Sí. Cuéntame algo mientras esperamos.',10),done)
  case 'refugio3':return beat('Cuando era chico apostábamos carreras de barquitos de papel en esta cuneta. Ahora se tapa cada vez que llueve.',phrase('hobby','¿Y ahora qué haces para divertirte?'),change)
 }
}
function resolveHousing3(p,d){
 const h=p.hilo3
 if(!h||h.done||h.gen!==g.gen||h.due>d)return
 h.done=true;h.ok=h.ok&&p.cash>=12&&p.city===h.city&&!p.kin&&!p.crew&&!p.employee
 if(h.ok){p.cash=amt(p.cash-12);p.home='habitación en El Mirador';p.routine3.home=5}
 message(p,h.ok?'¡Tengo la llave de la habitación!':'Voy a tener que seguir buscando habitación.')
}
function contextBar3(){
 const b=g.battle
 if(!b)return ''
 return '<div class="combate3" role="img" aria-label="Distancia '+b.dist+' zonas">'+Array.from({length:4},(_,i)=>'<span class="'+(i===b.dist?'enemy':!i?'self':'')+'">'+(!i?b.cover?'Cubierto':'Tú':i===b.dist?'Rival':'·')+'</span>').join('')+'</div>'
}
