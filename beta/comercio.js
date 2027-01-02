'use strict';
// nombre, costo de referencia, volumen, duración, categoría restringida
const products=[['Fruta',.35,1,3],['Café molido',1,1,20],['Casetes',1.6,1,0],['Camisetas',3.2,2,0],['Zapatos',6,3,0],['Radios',12,4,0],['Repuestos',8,4,0],['Relojes',9,1,0],['Pan dulce',.5,1,2],['Perfume',4,1,0],['Televisores',40,9,0],['Bicicletas',31,10,0],['Fichas prohibidas',2,1,0,1],['Sellos de sombra',7,1,0,1],['Cristal de Vesper',14,2,0,1],['Cajas sin registro',21,5,0,1]],
 roles=['Recluta','Conductor','Vendedor','Seguridad','Mecánico','Contador','Abogado','Gerente','Teniente','Subjefe'],
 roleBonus=['Encargos generales','Mejora las entregas','Mejora ventas delegadas','Apoyo en combate','Menor costo de flete','Ahorro operativo','Reduce presión al cierre','Bono de ingresos','Mejor tasa en misiones','Coordina al equipo'];
const hasRole=i=>crew().some(p=>p.role===i),
 cargoSpace=()=>vehicleSpace[g.car]+(g.car&&g.sim.rack?15:0),
 carried=()=>g.sim.lots.reduce((v,l)=>v+(l.store==null?l.n*products[l.id][2]:0),0),
 capacity=()=>8+(g.sim.bundle||0)+cargoSpace(),
 depot=c=>g.assets.filter(h=>h.city===c&&(h.kind===4||h.rooms?.some(r=>r.type===2))).reduce((v,h)=>v+100*h.floors,0),
 stored=c=>g.sim.lots.reduce((v,l)=>v+(l.store===c?l.n*products[l.id][2]:0),0),
 expired=l=>l.end&&l.end<=day(),
 priceKey=(id,c)=>c+'-'+id,
 clients=()=>g.people.filter(p=>p.city===g.city&&!p.departed&&!p.task&&age(p)>=18),
 moneyInput=(id,def,max)=>{let n=valOf(id,def);check(Number.isFinite(n)&&n>0&&n<=max&&Number.isInteger(n),'Cantidad no válida. Máximo '+max+'.');return n};
function quote(id,c=g.city,z=c===g.city?g.z:1){
 let a=g.sim,[name,base,,,illegal]=products[id],key=priceKey(id,c),flow=a.supply[key]||{buy:0,sold:0},phase=day()+id*7+c*11;
 let b=g.local[c].blocks[z];
 let demand=clip((illegal?b.use*.5:b.wealth*.26-11)+g.local[c].demand*.59+15*Math.sin(phase*.68)+((id+c)%3)*8-flow.sold*.65+(a.holiday?10:0));
 let cost=amt(g.v2.prices*base*(.76+((id+c*3)%7)*.062+.09*Math.sin(phase*.28)+Math.min(flow.buy,32)*.009)*(1-a.sk[14]*.001)*(1-diff(0)/100));
 let retail=amt(g.v2.prices*base*((illegal?1.24:.88)+demand/135));
 return {cost,retail,demand:Math.round(demand),stock:Math.max(0,110+phase%65-flow.buy),key}
}
function flowFor(key){return g.sim.supply[key]??={buy:0,sold:0}}
function potential(l,n,price,p,c=g.city){
 let q=quote(l.id,c),factor=Math.round(68*(1-price/q.retail)+(q.demand-60)*.30+l.quality*3+Math.min(16,(p.bond||0)*.14+(p.buys||0)*2)-Math.max(0,n-2)*2+g.sim.sk[13]*.1);
 return odds(12,73,factor-(products[l.id][4]?13:0))
}
function bookSale(l,n,amount,c,mode,p,fee=0,z){
 let a=g.sim,q=quote(l.id,c),profit=amt(amount-l.cost*n-fee),credit=mode==='Crédito';
 if(p){if(!credit)p.cash=amt(p.cash-amount);else p.reserved=amt((p.reserved||0)+amount);
 p.buys=(p.buys||0)+1;p.met=true;bond(p,2,{respeto:1});remember(p,'Compré '+products[l.id][0]+' por '+pv(amount)+'.')}
 if(credit)a.deals.push({id:p.id,due:day()+3,amount});else add(amount,mode,products[l.id][4]?4:2);
 metric21(null,{qty:n});metric21("trade",{qty:n,sales:amount,cost:n*l.cost,loss:fee},l.id);
 flowFor(q.key).sold+=n;
 a.ledger.sold+=n;a.ledger.net=amt(a.ledger.net+profit);
 put(a.trades,fmtDate()+' · '+mode+' · '+n+' × '+products[l.id][0]+' en '+cities[c]+' · Margen '+pv(profit),90);
 reputation(3);gain(13);if(products[l.id][4]){impactSale(l,n,c,z);g.wanted+=2;reputation(4)}
 return mode+' · '+pv(amount)+' · Margen '+pv(profit)+(credit?' · Vence en 3 días.':'')
}
function takeLot(i,n){
 let a=g.sim,l=a.lots[i];check(l&&l.n>=n&&n>0,'Revisa el lote.');let sub={...l,n};
 l.n-=n;if(l.n<=0)a.lots.splice(i,1);delete sub.offer;delete l.offer;return sub
}
function sellLot(i,mode){
 let a=g.sim,l=a.lots[i],q=quote(l.id),o=l.offer,p=g.people[mode===2?o?.id:valOf('buyer'+i,a.preferred??clients()[0]?.id)];
 check(l.store==null&&!expired(l)&&clients().includes(p),'Ese cliente ya no está disponible.');
 let n=mode===2?o.n:moneyInput('units'+i,1,l.n),price=mode===2?o.price:amt(valOf('price'+i,q.retail));
 check(Number.isFinite(price)&&price>=.01&&price<=q.retail*3,'Precio entre 0,01 y '+pv(q.retail*3)+'.');
 let value=amt(n*price),budget=amt(p.cash-(p.reserved||0));
 check(value<=budget,'Presupuesto disponible · '+pv(budget));
 if(mode===1)check(p.bond>=15||p.buys>=2,'El crédito exige 15 de confianza o dos compras.');
 let outcome=potential(l,n,price,p),risk=products[l.id][4]?policing():0;
 if(mode===3){a.previewIndex=i;l.preview={price,n,id:p.id};log(p.name+' · '+outcome.pct+' % de venta · Riesgo de decomiso '+risk+' %');return}
 if(mode===2)check(o.day===day()&&o.city===g.city,'Oferta vencida.');
 let key='client'+p.id+'-'+l.id;
 if(mode!==2)check(!(a.tries[key]>g.t),'Dale una hora antes de insistir o cambia de cliente.');
 a.tries[key]=g.t+60;delete l.offer;
 let grade=mode===2?3:attempt(outcome),line;
 if(risk&&rnd()*100<risk){takeLot(i,n);g.wanted+=14;a.ledger.net=amt(a.ledger.net-n*l.cost);line='Control policial. Pierdes las unidades ofrecidas. Presión +14.'}
 else if(grade>=3){takeLot(i,n);line=bookSale(l,n,value,g.city,mode===1?'Crédito':mode===2?'Contraoferta':'Contado',p);if(grade===4){bond(p,3);line+=' Te recomienda.'}}
 else if(grade===2){l.offer={n,price:Math.max(.01,amt(price*.86)),day:day(),city:g.city,id:p.id};line='Contraoferta de '+p.name+' · '+pv(l.offer.price)+' por unidad.'}
 else{line='«Hoy lo voy a dejar pasar». Conservas la mercancía.';if(grade===0)bond(p,-2)}
 spend(20,1,line)
}
function finishDelivery(p,t){
 let a=g.sim,l=t.lot,q=quote(l.id,t.dest),res=attempt(odds(22,64,(p.role===2?13:p.role===1?9:0)+p.training+p.bond*.1+q.demand*.12));
 if(!expired(l)&&res>=3){
  let total=amt(l.n*q.retail);metric21(p,{tasks:1,wins:1,sales:total,qty:l.n,cost:l.n*l.cost,loss:t.fee},l.id);metric21(null,{tasks:1});log(p.name+' · '+bookSale(l,l.n,total,t.dest,'Reparto',null,t.fee));a.teamXP+=6;a.ledger.tasks++
 }else{
  metric21(p,{tasks:1,loss:t.fee+(expired(l)?l.cost*l.n:0)});a.ledger.net=amt(a.ledger.net-t.fee);
  if(expired(l)){a.ledger.net=amt(a.ledger.net-l.cost*l.n);log('El envío venció en tránsito.')}
  else{a.lots.push(l);log(p.name+' regresó con la carga sin vender.')}
 }
}
function closeMarket(d,notes){
 let a=g.sim;a.supply={};
 for(let l of a.lots){
  if(expired(l)){a.ledger.net=amt(a.ledger.net-l.cost*l.n);log('Caducó el lote de '+products[l.id][0]+'.')}
  delete l.offer
 }
 a.lots=a.lots.filter(l=>!expired(l));
 for(let v of a.deals.filter(v=>v.due<=d)){
  let p=g.people[v.id];p.reserved=amt(Math.max(0,p.reserved-v.amount));
  if(!p.departed&&p.cash>=v.amount&&rnd()<.76+p.bond*.002){p.cash=amt(p.cash-v.amount);add(v.amount);message(p,'Te pagué la factura de '+pv(v.amount)+'.')}
  else{a.ledger.net=amt(a.ledger.net-v.amount);message(null,'Impago de '+p.name+' · '+pv(v.amount));bond(p,-4)}
 }
 a.deals=a.deals.filter(v=>v.due>d);
 a.pawns=a.pawns.filter(x=>x.end>=d);
 if(a.contract?.end<d){message(null,'Venció tu contrato de suministro.');a.contract=null}
 if(a.lease&&a.lease<=d&&!crew().some(p=>[3,4].includes(p.task?.type))){g.car=0;a.lease=0;a.rack=false;a.vehicleMods=false;message(null,'Terminó el alquiler del vehículo.')}
 if(hasRole(6))g.wanted=Math.max(0,g.wanted-1);
 if(crew().length&&g.assets.length)add((hasRole(7)?3:0)+(hasRole(5)?2:0));
 if(d%7===3&&rnd()<.55){
  let c=Math.floor(rnd()*6),r=g.local[c],good=rnd()>.5;r.demand=Math.max(65,Math.min(145,r.demand+(good?21:-23)));
  let t=cities[c]+(good?' recibe compradores por la feria regional.':' sufre una crisis de empleo. Las familias recortan compras.');notes.push(t);fact(t)
 }
 if(g.car&&rnd()<.035){
  let cost=Math.min(g.cash,a.insured>d?2:16);pay(cost);log('Reparación imprevista · '+pv(cost))
 }
}
function shopLine([name,base,size,days,risk],id){
 let q=quote(id);
 return row(name+' · '+pv(q.cost),q.stock+' disponibles · Demanda '+q.demand+' % · Referencia '+pv(q.retail)+' · Volumen '+size+(days?' · Dura '+days+' días':'')+(risk?' · Riesgo de decomiso':''),numField('qty'+id,'Cantidad',1,1,q.stock),B('Comprar','bulkBuy '+id+' 0',true,!q.stock),B('Al depósito','bulkBuy '+id+' 1',false,!depot(g.city)))
}
function lotView(l,i){
 let [name,,weight]=products[l.id],q=quote(l.id),a=g.sim,h=l.preview||{},list=clients().sort((p,q)=>(q.buys||0)-(p.buys||0)||q.cash-p.cash),p=list.find(p=>p.id===(h.id??a.preferred))||list[0],price=h.price??q.retail,n=Math.min(h.n||1,l.n),o=l.offer;
 if(l.store!=null)return row(name+' × '+l.n,'Depósito en '+cities[l.store],B('Asignar a personal','tab 35'),B('Retirar','warehouse '+i,false,l.store!==g.city));
 let info=name+' × '+l.n+' · Costo '+pv(l.cost)+' · Calidad '+['Normal','Buena','Superior'][l.quality]+(l.end?' · Vence '+fmtDate(l.end):'');
 let pr=p?potential(l,n,price,p):null;
 return fold(info,B('Asignar a personal','tab 35')+(o&&o.city===g.city?row('Contraoferta · '+g.people[o.id].name,o.n+' × '+pv(o.price),B('Aceptar hoy','resell '+i+' 2',true)):'')+(p?
 '<label>Cliente<select id="buyer'+i+'">'+list.map(x=>'<option value="'+x.id+'" '+(p===x?'selected':'')+'>'+esc(x.name+' · '+pv(x.cash-(x.reserved||0))+' · '+(x.buys||0)+' compras')+'</option>').join('')+'</select></label><div class="fields">'+numField('units'+i,'Unidades',n,1,l.n)+numField('price'+i,'Precio por unidad',price,.01,amt(q.retail*3),.01)+'</div>'+
 group(B('Calcular sin vender','resell '+i+' 3'),B('Ofrecer · 20 min','resell '+i+' 0',true),B('A crédito · 3 días','resell '+i+' 1'))+
 note('Último cálculo · '+pr.pct+' % al ofrecer '+n+' × '+pv(price)+' a '+p.name+' · Margen '+pv(n*(price-l.cost))+' · '+pr.detail+(products[l.id][4]?' · Riesgo policial adicional.':'')):'Sin clientes hoy.')+
 group(B('Guardar lote','warehouse '+i,false,!depot(g.city)),B('Descartar','discard '+i))+
 (free().length&&g.car?fold('Delegar venta regional · lote completo','<label>Responsable<select id="runner'+i+'">'+free().map(x=>'<option value="'+x.id+'">'+esc(x.name)+'</option>').join('')+'</select></label>'+group(...cities.map((s,c)=>c===g.city?'':B(s+' · '+pv(quote(l.id,c).retail)+'/u · Flete '+pv(distance(c)*(hasRole(4)?1:2)),'dispatch '+i+' '+c)))):''),true)
}
function market(){
 let a=g.sim,t=a.contract||{id:(day()+g.city)%10,n:3,c:g.city,end:day()+3},s=products[t.id][0],v=t.pay||amt(quote(t.id).retail*3.5);
 return shortcuts21()+heading('Compra y reventa',cities[g.city]+' · Carga '+carried()+'/'+capacity()+' · Depósito '+stored(g.city)+'/'+depot(g.city))+
 group(B('Venta al mayor','tab 28',true),B('Mochila +8 · 6 PV','bagup 8',false,a.bundle>=8),B('Carrito +24 · 24 PV','bagup 24',false,a.bundle>=24),B('Transporte','tab 23'))+
 (a.lots.length?'<div class="tag">Tus lotes</div>'+a.lots.map(lotView).join(''):note('Compra tu primer lote. Puedes ajustar el precio, elegir cliente y consultar el margen antes de ofrecer.'))+
 bulkPanel()+
 fold('Pedidos y contratos',row(s+' × 3 · '+cities[t.c],'Entrega antes del cierre del '+fmtDate(t.end)+' por '+pv(v),a.contract?B('Entregar','fulfil'):B('Aceptar pedido','contract '+t.id)))+
 fold('Precios por región',products.map(([s],i)=>lotCategory(products[i])!==g.v2.category?'':row(s,cities.map((c,j)=>c+' '+pv(quote(i,j).retail)).join(' · '))).join(''))+
 fold('Libro comercial · '+pv(a.ledger.net),note('Margen acumulado de ventas y pérdidas de inventario. Incluye créditos pendientes. Excluye gastos personales y equipo.')+a.deals.map(x=>row(g.people[x.id].name,pv(x.amount)+' · '+fmtDate(x.due))).join('')+a.trades.map(s=>'<p>'+esc(s)+'</p>').join(''))
}
function tradeAction(k,i,j){
 let a=g.sim,l=a.lots[i],p=g.people[i],d=day();
 switch(k){
 case 'bagup':pay(i);a.bundle=i;log('Nueva capacidad · '+capacity());break;
 case 'lot':{
  let q=quote(i),n=moneyInput('qty'+i,1,q.stock),[name,,size,days]=products[i];
  check(carried()+n*size<=capacity(),'No hay suficiente espacio.');pay(amt(q.cost*n));flowFor(q.key).buy+=n;
  a.lots.push({id:i,n,cost:q.cost,quality:Math.floor(rnd()*3),end:days?d+days:0});gain(14,.5);spend(12,1,'Compras '+n+' × '+name+' por '+pv(n*q.cost)+'.');break}
 case 'resell':sellLot(i,j);break;
 case 'warehouse':{
  let v=l.n*products[l.id][2];
  if(l.store!=null){check(l.store===g.city&&carried()+v<=capacity(),'Revisa la ubicación y el espacio.');delete l.store}
  else{check(stored(g.city)+v<=depot(g.city),'Compra un galpón o instala un almacén con espacio suficiente.');l.store=g.city}
  spend(12,1,'Traslado completado.');break}
 case 'discard':if(confirm('¿Descartar el lote completo?')){a.ledger.net=amt(a.ledger.net-l.n*l.cost);a.lots.splice(i,1)}break;
 case 'dispatch':{
  let x=g.people[valOf('runner'+i,free()[0]?.id)],fee=distance(j)*(hasRole(4)?1:2);
  check(g.car&&!crew().some(p=>[3,4].includes(p.task?.type))&&free().includes(x)&&l.store==null&&l.n*products[l.id][2]<=cargoSpace(),'Necesitas vehículo con capacidad y una persona libre.');
  pay(fee);x.task={type:4,end:g.t+distance(j)*60,dest:j,lot:takeLot(i,l.n),fee};spend(15,1,x.name+' sale a vender en '+cities[j]+'.');break}
 case 'contract':check(a.orderDay!==d,'Ya aceptaste el pedido del día.');a.orderDay=d;a.contract={id:i,c:g.city,end:d+3,pay:amt(quote(i).retail*3.5)};log('Pedido confirmado.');break;
 case 'fulfil':{
  let t=a.contract,valid=l=>l.id===t.id&&l.store==null;
  check(t.c===g.city&&a.lots.filter(valid).reduce((n,l)=>n+l.n,0)>=3,'Necesitas tres unidades en la ciudad del pedido.');
  let cost=0;for(let n=0;n<3;n++)cost+=takeLot(a.lots.findIndex(valid),1).cost;
  bookSale({id:t.id,cost:cost/3},3,t.pay,t.c,'Contrato');a.contract=null;spend(30,2,'Contrato completado por '+pv(t.pay));break}
 default:return false
 }
 return true
}
