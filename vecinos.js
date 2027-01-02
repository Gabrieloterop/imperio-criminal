'use strict';
// Datos del vecindario. Se ejecutan por sucesos del reloj, sin depender del encuadre.
function updateNeighbors3(d){
 for(const p of g.people){
  if(p.departed)continue;
  const a=p.routine3??={work:0,basket:0,savings:0,items:[],home:p.id%6};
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
