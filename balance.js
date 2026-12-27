'use strict';
const buckets21=['Personal','Familia','Comercio','Empresas','Organización','Inversión','Deuda'];
const periods21=['Hoy','7 días','30 días','365 días','Generación actual','Histórico'];
const areas21=['General','Economía','Comercio','Organización','Vida','Justicia','Mundo'];
const tiles21=data=>'<div class="tiles21">'+data.map(([n,v])=>'<div><small>'+esc(n)+'</small><strong>'+esc(v)+'</strong></div>').join('')+'</div>';
function init21(){
 let t=g.plus??={since:day(),worker:-1,returns:[],gear:[],shields:0,moves:[],journal:[],accounts:[0,0,0,0,0,0,0],stats:{},area:0,period:1,focus:-1,history:[],record:0,orig:0,projects:[],cases:[],style:100,clean:100,resilience:0,distrust:0,career:0,support:15,budget:0,autocare:false,competitors:cities.map((s,c)=>({name:g.world.shops[6*c]?.owner||s,capital:900+700*c})),foreign:[],prison:0,cellmate:0};
 let ok=l=>products[l.id]&&Number.isSafeInteger(l.n)&&l.n>0&&Number.isFinite(l.cost)&&l.cost>=0&&Number.isFinite(l.quality);
 check(Array.isArray(t.returns)&&t.returns.every(ok)&&Array.isArray(t.gear)&&t.gear.every(x=>kits21[x.kit])&&t.accounts.length===7&&t.accounts.every(n=>Number.isFinite(n)&&n>=0)&&Array.isArray(t.projects)&&Array.isArray(t.journal)&&t.stats&&periods21[t.period]&&Array.isArray(t.cases)&&Array.isArray(t.moves)&&Array.isArray(t.history)&&Array.isArray(t.competitors)&&t.competitors.length===6&&t.projects.every(x=>industries21[x.type]&&cities[x.city]&&Number.isFinite(x.value)&&x.value>0&&Number.isInteger(x.stock)&&x.stock>=0)&&Object.values(t.stats).every(x=>x.total&&x.generations&&Array.isArray(x.days)&&x.days.length<=365),'Registro comercial incompatible.');
 for(let p of g.people)if(p.unit){let u=p.unit;check(u.goods.every(l=>ok(l)&&!!products[l.id][4]===(u.mode==='crew'))&&kits21[u.kit]&&Number.isInteger(u.days)&&u.days>0&&u.days<128&&[u.reserve,u.max,u.min,u.wear,u.commission,u.energy,u.hours].every(n=>Number.isFinite(n)&&n>=0)&&u.commission<=50&&Object.values(u.price).every(n=>Number.isFinite(n)&&n>=0),'Inventario individual incompatible.')}
 sync21()
}
function aggregate21(to,values){for(let [k,v] of Object.entries(values))if(v)to[k]=amt((to[k]||0)+v);return to}
function metric21(p,values,id){
 if(!g?.plus)return;
 let key=typeof p==='string'?p:p?'p'+p.id:'all';
 let s=g.plus.stats[key]??={total:{},generations:{},days:[]};
 let rec=s.days.at(-1);
 if(!rec||rec.d!==day()){rec={d:day(),v:{}};s.days.push(rec);if(s.days.length>365)s.days.shift()}
 if(id!=null)values={...values,['item'+id]:values.qty};
 for(let obj of [rec.v,s.total,s.generations[g.gen]??={}])aggregate21(obj,values)
}
function summary21(key='all',period=g.plus.period){
 let s=g.plus.stats[key];if(!s)return {};
 if(period===5)return s.total;
 if(period===4)return s.generations[g.gen]||{};
 let start=day()-[1,7,30,365][period];return s.days.reduce((r,e)=>e.d>start?aggregate21(r,e.v):r,{})
}
const net21=x=>amt((x.sales||0)-(x.cost||0)-(x.wage||0)-(x.loss||0));
let purpose21='';
function journal21(n,label,category){
 if(!g?.plus||!n)return;
 let item={d:day(),gen:g.gen,time:time(),label:label||purpose21||'Cierre diario',category:category||0,n:amt(n),balance:amt(g.cash+n)};
 put(g.plus.journal,item,600);
 metric21(null,n>0?{income:n}:{out:-n})
}
function cash21(n,label,category=0){check(amt(g.cash+n)>=0,'Saldo insuficiente para '+label);add(n,label,category)}
function worth21(){
 let t=g.plus,w=g.world;
 let lots=[...g.sim.lots,...t.returns,...staff21().flatMap(p=>p.unit?.goods||[])];
 return amt(g.cash+w.vault+(g.v2.savings?.amount||0)+t.accounts.reduce((s,v)=>s+v,0)+w.invest.reduce((s,n,i)=>s+n*w.quote[i],0)+g.assets.reduce((s,h)=>s+(prices[h.kind]||0)+(h.biz?.cash||0),0)+lots.reduce((s,l)=>s+l.n*l.cost,0)+t.projects.reduce((s,h)=>s+h.value,0)+[g.sim.lease?0:g.car,...g.fleet,...t.projects.map(x=>x.vehicle),...staff21().map(p=>p.assigned)].reduce((s,i)=>s+(vehiclePrice[i]||0)*.65,0)-g.debt-w.loan-(g.v2.card||0))
}
function end21(d,notes,jailed){
 sync21();let t=g.plus;
 t.returns=t.returns.filter(l=>!expired(l));world21(d,notes,jailed);if(!g.death)crewDay21(d);
 let value=worth21();t.record=Math.max(t.record,value);
 if(d%7===0||!t.history.length)put(t.history,{d,value,gen:g.gen},520);
 metric21(null,{days:1,prison:+jailed,work:+(g.worked===d-1),pressure:g.wanted,health:g.health})
}
function report21(x){
 let item=Object.keys(x).filter(k=>k.startsWith('item')).sort((a,b)=>x[b]-x[a])[0];
 return tiles21([['Ingresos',pv(x.sales||0)],['Costo vendido',pv(x.cost||0)],['Remuneración',pv(x.wage||0)],['Otros gastos',pv(x.loss||0)],['Resultado',pv(net21(x))],['Unidades',x.qty||0]])+note('Clientes '+(x.clients||0)+' · Encargos logrados '+(x.wins||0)+' / '+(x.tasks||0)+' · Detenciones '+(x.arrests||0)+(item?' · Más vendido · '+products[+item.slice(4)][0]+' × '+x[item]:''))
}
function ledger21(){
 let t=g.plus,entries=t.journal.filter(x=>t.period===5||(t.period===4?x.gen===g.gen:x.d>day()-[1,7,30,365][t.period]));
 return fold('Cajas y reservas',note('Aparta dinero del efectivo. Las compras ordinarias no usan reservas. El movimiento de efectivo incluye traspasos, el resultado comercial excluye estos movimientos.')+selectBox('wallet21','Cuenta',buckets21.map((s,i)=>s+' · '+pv(i?t.accounts[i]:g.cash)),2)+numField('amount21','Monto',10,.01,1e6,.01)+group(B('Apartar','wallet21 0'),B('Retirar','wallet21 1')),true)+
 fold('Libro de caja · últimos 600 movimientos',group(B('Exportar CSV','csv21'))+entries.slice(0,50).map(x=>row(x.label+' · '+pv(x.n),fmtDate(x.d)+' · '+x.time+' · '+(x.n>0?buckets21[x.category]+' → Efectivo':'Efectivo → '+buckets21[x.category])+' · Saldo '+pv(x.balance))).join(''),true)
}
function exportCSV21(){
 let rows=[['Día','Hora','Generación','Concepto','Categoría','Variación PV','Efectivo PV'],...g.plus.journal.map(x=>[x.d,x.time,x.gen,x.label,buckets21[x.category],x.n,x.balance])];
 let csv=rows.map(r=>r.map(v=>'"'+(typeof v==='string'&&/^[=+@-]/.test(v)?"'":'')+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n');
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));a.download='Caja_Vesper_'+day()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function stats21(){
 let t=g.plus,x=summary21(),p=g.people[t.focus],v=worth21();
 let header=heading('Estadísticas',g.name+' · Generación '+g.gen+' · Datos desde '+fmtDate(t.since))+
 group(...periods21.map((s,i)=>B(s,'period21 '+i,t.period===i?2:0)))+
 group(...areas21.map((s,i)=>B(s,'area21 '+i,!p&&t.area===i?2:0)));
 if(p)return header+heading(p.name,cities[p.city]+' · '+p.job)+report21(summary21('p'+p.id))+note('El resultado descuenta mercancía vendida, remuneración, mermas y reparaciones. La compra de equipo se refleja en la caja.')+group(p.unit?B('Inventario','worker21 '+p.id):'',B('Comparar','area21 '+(+p.crew+2)));
 let ranking=Object.keys(t.stats).filter(k=>/^p\d+$/.test(k)).map(k=>[g.people[+k.slice(1)],summary21(k)]).filter(([p])=>p&&(t.area===3?!!p.crew:!p.crew)).sort((a,b)=>net21(b[1])-net21(a[1]));
 let results=tiles21([['Entradas',pv(x.income||0)],['Salidas',pv(x.out||0)],['Flujo neto',pv((x.income||0)-(x.out||0))],['Patrimonio actual',pv(v)]]);
 switch(t.area){
 case 1:return header+results+ledger21();
 case 2:case 3:return header+(t.area===2?fold('Todas las ventas de lotes',report21(summary21('trade')))+g.assets.map((h,i)=>h.biz?fold(h.name+' #'+(i+1),report21(summary21('b'+i))):'').join(''):'')+heading('Clasificación del personal','Por resultado, según su puesto actual. El historial individual incluye los cambios de puesto.')+(ranking.map(([p,r],i)=>row((i+1)+' · '+p.name,pv(net21(r))+' · '+(r.qty||0)+' unidades',B('Ver detalle','person21 '+p.id))).join('')||note('Aún no hay cierres para este grupo.'))+B('Personal','tab 35');
 case 4:return header+tiles21([['Turnos',x.work||0],['Salud media',x.days?Math.round(x.health/x.days):'—'],['Charlas',x.chats||0],['Ejercicio',x.sports||0]])+B('Vida personal','tab 39');
 case 5:return header+tiles21([['Días en prisión',x.prison||0],['Presión media',x.days?amt((x.pressure||0)/x.days):'—'],['Condenas actuales',g.v2.record],['Causas abiertas',t.cases.length]])+B('Justicia','tab 31');
 case 6:return header+heading('Comparación nacional actual','Capital estimado de empresas rivales y demanda de cada ciudad.')+t.competitors.map((r,i)=>row(cities[i],r.name+' · '+pv(r.capital)+' · Demanda '+g.local[i].demand+' %')).join('')+B('Observatorio','tab 33');
 default:return header+results+note('Patrimonio estimado con inmuebles a precio base, vehículos al 65 %, proyectos y mercancía al costo. Récord al cierre '+pv(t.record)+'.')+tiles21([['Jornadas',x.work||0],['Unidades',x.qty||0],['Encargos',x.tasks||0],['Posición actual',1+t.competitors.filter(a=>a.capital>v).length+' / 7']])+fold('Evolución semanal · patrimonio',t.history.slice(0,52).map(r=>'<p>'+esc(fmtDate(r.d))+' · '+esc(pv(r.value))+'</p><meter min="0" max="'+Math.max(1,t.record)+'" value="'+Math.max(0,r.value)+'"></meter>').join('')||note('Se registrará al primer cierre.'))+B('Exportar caja CSV','csv21')
 }
}
function balanceAction21(k,i){
 let t=g.plus;
 switch(k){
 case 'person21':t.focus=i;navigate(36);break;
 case 'area21':t.area=i;t.focus=-1;break;
 case 'period21':t.period=i;break;
 case 'csv21':exportCSV21();break;
 case 'wallet21':{let a=number21('wallet21',2,6,1),n=number21('amount21',10,1e6,.01,true)*(i?-1:1);check(amt(t.accounts[a]+n)>=0,'Sin saldo en esa caja');cash21(-n,'Traspaso interno',a);t.accounts[a]=amt(t.accounts[a]+n);break}
 default:return false
 }return true
}
