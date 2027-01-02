const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
process.chdir(__dirname);
const html=fs.readFileSync('Imperio_Criminal.html','utf8');
const source=Array.from(html.matchAll(/<script src="([^"]+)/g),a=>fs.readFileSync(a[1],'utf8')).join('\n');
const data={},els={},listeners={};let total=0;
const document={getElementById:n=>els[n]??={},addEventListener:(n,f)=>listeners[n]=f,querySelector:n=>n==='nav'?{children:[]}:null};
const localStorage={setItem:(k,v)=>data[k]=v,getItem:k=>data[k]};
function test(ok,msg){assert.ok(ok,msg);total++}
vm.runInNewContext(source+`
test($('main').innerHTML.includes('Primera generación'),'portada');
$('name').value='Persona inicial';$('origin').value='0';listeners.submit({target:{id:'start'},preventDefault(){}});
test(g.name==='Persona inicial'&&g.t===420&&g.cash===0&&age()===18,'inicio sin partida anterior');
test($('main').innerHTML.includes('Comedor gratis')&&typeof streetOffer==='function','ingreso al barrio');
g.seed=4309;g.cash=41.4;g.t=2232;g.z=4;g.people[0].job='Camarero';
for(let i=0;i<tabNames.length;i++){run('tab '+i);test(tab===i&&page().length>10,'pantalla '+i)}
run('tab 1');run('scale 1');run('pin 4');test(page().includes('<svg')&&page().includes('Santa Esperanza'),'mapa nacional');run('scale 0');test(page().includes('Pensión'),'barrios');
g.people[0].met=true;g.people[0].debt=5;g.people[0].bond=20;run('tab 3');run('talk 0');test(g.world.chat&&g.cash===41.4&&!g.world.chat.call,'en el club');run('answer 0');run('answer 0');test(g.people[0].promise===3,'promesa');run('home');run('load');test(g.world.chat.n===2,'guardar diálogo');run('answer 0');test(!g.people[0].promise,'cumplir');test(!dialogue().includes('phrase'),'sin texto libre');run('answer 0');test(g.world.chat.n===4,'opción guiada');run('bye');
run('home');run('slot 2');$('name').value='Ejemplo';$('origin').value='2';listeners.submit({target:{id:'start'},preventDefault(){}});test(age()===18&&g.cash===0,'crear');run('apply 0');run('go 1 0');run('shift');test(g.cash===12,'trabajo');run('shift');test(g.cash===12,'turno único');
run('home');run('slot 1');run('load');test(g.name==='Persona inicial','aislamiento');g.cash=50000;
for(let c of ['bank 0','bank 1','bank 2','bank 3','trade 0 1','trade 0 0','asset 2','room 0 1','fit 0 0','staff 0','supply 0','purchase 2','store 0 0','passport','pet 1','network 0','network 0','enlist 0'])act(c);
test(g.assets[0].rooms[0].equipped&&g.world.vault===0&&g.world.loan===50&&g.world.clan===0,'vida económica');
g.people[0].bond=60;g.people[0].city=g.city;act('hire 0');act('vehicle 1');act('buy 5');act('cargo 1');save();g=load();valid(g);tick(400);test(g.stock===0&&!g.people[0].task,'logística');
act('arm 3');act('duel');act('fight 1');test(g.battle.ap===2,'combate');act('fight 4');test(!g.battle,'retirada');
let target=day()+12;for(let i=0;day()<target&&i<40;i++){if(g.event)act('choice 0');planAdvance(DAY)}
test(g.news.some(q=>q.weekly)&&g.world.life.length>0,'prensa');test(g.world.plots.length>0,'historias');
g.event=null;g.wanted=61;tick(DAY);test(g.event==='court','tribunal');act('choice 1');act('appeal');test(g.sentence-day()===11,'apelación');
create('Test',0);g.seed=48;g.cash=1000;g.people[1].love=3;act('child');g.people.at(-1).born=-7000;act('will 1');g.death=true;act('heir '+(g.people.length-1));test(g.gen===2&&g.cash===0,'herencia');render();
create('A',0);g.seed=1234;g.cash=1000;let old=JSON.stringify(g);tick(7*DAY,true);let endState=JSON.stringify(g);g=JSON.parse(old);for(let n=0;n<7;n++)tick(DAY,true);test(JSON.stringify(g)===endState,'consistencia');
for(let k of Object.keys(dilemmas)){create('D',1);g.cash=1500;if(k==='proveedor')act('asset 2');g.event=k;render();run('choice 0');test(!g.event,k)}
for(let c=0;c<6;c++){create('A',c);let a=crowd();test(a.length>0,'plaza '+c);act('meet '+a[0].uid);test(g.world.chat.id===24,'contacto persistente')}
create('Persona',0);g.cash=1000;g.seed=38123;initWorld();
let totalIds=new Set();
for(let c=0;c<6;c++)for(let n=0;n<497;n++)totalIds.add(background(c,n).uid);
test(totalIds.size+g.people.length===3006,'población de arranque');
g.people[1].met=true;g.people[1].visits=1;g.people[1].bond=25;g.people[1].promise=2;act('bye');tick(DAY*3);test(g.people[1].rel.rencor>0,'promesa rota');
test(g.world.mail.length>0,'recado espontáneo');
for(let q=0;q<6;q++){
 g.city=q;for(let z=0;z<6;z++){g.z=z;tab=0;render();test(page().includes('mapa'),'entrar a barrios')}
}
g.city=0;g.z=4;g.people[1].love=3;act('baby');g.job=-1;
for(let q=0;q<300;q++){if(g.event)act('choice 1');if(g.death)break;g.cash=2000;planAdvance(DAY)}
test(g.people.some(p=>p.kin),'nacimiento');test(g.world.plots.length>0,'evolución comercial');
let copy=JSON.parse(JSON.stringify(g));safeState(copy);test(g.world.tree.length>1,'árbol');
for(let i=0;i<16;i++){tab=i;render();test(page().length>10,'pantalla tardía '+i)}

// Casos de la ampliación y compatibilidad de partidas anteriores.
create('Simulación',0);g.cash=600;g.seed=491;
test(venues.length>=50&&products.length>=175&&skills.length>=30,'catálogo');
let legacy=JSON.parse(JSON.stringify(g));delete legacy.sim;legacy.world.ai=true;safeState(legacy);
test(g.sim.attr.reduce((s,x)=>s+x)===40&&!('ai' in g.world),'migración');
$('gender').value=1;$('temper').value=3;createProfile();test(g.world.body.identidad==='Mujer'&&g.sim.sk[17]===10,'personalidad');
for(let n of [0,9,10,25,40,60,75,90,100])test(!!rankSkill(n),'rango '+n);
let cash0=g.cash;act('train 0');test(g.cash===cash0&&g.sim.sk[4]>0&&g.sim.needs[2]<94,'entreno en plaza');
act('enter 1');act('gym 1');act('train 4');test(g.cash===cash0-2&&g.sim.ledger.training===2,'gimnasio');
act('wash 1');act('wash 0');test(g.sim.needs[2]>90&&g.sim.needs[3]>90,'aseo');
g.cash=3000;act('enter 13');act('kitchen 0');act('asset 0');act('room 0 5');act('fit 0 0');act('enter 36');act('kitchen 1');test(g.food>=2,'cocinar');
g.people[2].bond=20;act('invite 2');test(g.people[2].bond>20,'cena');
act('learn 12 1');test(g.sim.sk[12]>0,'manual');
g.people[1].met=true;g.people[1].like='cine';act('talk 1');follow('hobbyMore');test(g.world.chat.node==='hobbyMore'&&g.people[1].rel.atraccion===0,'gustos y afecto separados');act('bye');
create('Venta',0);g.seed=15;g.cash=12;tab=19;
$('qty1').value=3;run('lot 1');test(g.sim.lots[0].n===3&&g.cash<12,'compra');
let beforeCash=g.cash;$('qty1').value=120;run('lot 1');test(g.cash===beforeCash&&g.sim.lots.length===1,'sin duplicar ni perder dinero');
$('units0').value=1;$('price0').value=1;$('buyer0').value=1;run('resell 0 3');
test(saleDialog().includes('estimate')&&g.cash===beforeCash,'cotización sin sorteo');run('dismissEstimate');
g.seed=12;run('resell 0 0');test(g.cash===amt(beforeCash+1)&&g.sim.ledger.sold===1&&g.people[1].buys===1,'venta de contado');
let saved=JSON.stringify(g);run('resell 0 0');test(g.cash===amt(beforeCash+1)&&g.sim.lots[0].n===2,'enfriamiento');
g.people[1].bond=45;tick(61);g.seed=12;act('resell 0 1');test(g.sim.deals.length===1&&g.sim.lots[0].n===1,'crédito');
g.cash=200;tick(3*DAY,true);test(!g.sim.deals.length&&g.people[1].reserved===0,'vencimiento de factura');
g=JSON.parse(saved);tick(61);$('price0').value=amt(quote(1).retail*2.8);g.seed=1540;act('resell 0 0');test(g.sim.lots[0].n===2,'rechazo conserva lote');
g=JSON.parse(saved);g.cash=10000;act('asset 4');act('warehouse 0');test(stored(0)===2&&carried()===0,'depósito');act('warehouse 0');
act('vehicle 2');g.people[1].bond=50;act('hire 1');$('role1').value=2;act('staffing 1 0');act('staffing 1 1');test(g.people[1].role===2&&g.people[1].training===2,'personal');act('dispatch 0 1');test(g.people[1].task.type===4&&!g.sim.lots.length,'salida');
save();safeState(load());tick(180);test(!g.people[1].task&&(g.sim.lots.length||g.sim.ledger.sold===3),'entrega tras carga');
create('Inventario',0);g.cash=1000;g.seed=123;act('purchase 2');act('pawn 0');test(g.sim.pawns.length===1,'empeño');act('recover 0');test(g.world.bag.length===1,'recuperación');
act('autoSvc 0');act('autoSvc 1');act('autoSvc 2');act('autoSvc 3');act('autoSvc 4');test(g.car===2&&capacity()===51,'alquiler y mejoras');
$('qty0').value=3;act('lot 0');act('contract 0');act('fulfil');test(!g.sim.lots.length&&g.sim.ledger.sold===3,'contrato');
act('lot 0');tick(3*DAY,true);test(!g.sim.lots.length,'caducidad');
create('Rutinas',0);g.job=0;g.cash=1000;act('preset 2');tick(DAY,true);test(g.exp===0,'vacaciones');act('preset 3');tick(DAY,true);test(g.exp===1&&g.sim.ledger.training===1,'rutina activa');
for(let id=0;id<venues.length;id++){
 create('Visitante',1);g.t=(siteYear(id)-1990)*366*DAY+venues[id][2]*60;g.cash=10000;act('enter '+id);render();test(atVenue()?.[0]===venues[id][0],'visita '+id);
 if(venues[id][5]){act('venueBuy '+id);test(g.assets[0].site===id&&g.assets[0].name===venues[id][0],'local '+id)}
}
create('Mundo',0);g.seed=12;crossPaths('go',1);test(encounterBox().length>0,'encuentro en autobús');act('greet');test(g.world.chat&&!g.world.chat.call,'charla espontánea');
act('bye');g.sim.needs.fill(0);let low=odds(12,62).pct;g.sim.needs.fill(100);test(low<odds(12,62).pct,'efecto de necesidades');
for(let i=0;i<tabNames.length;i++){tab=i;render();test(!/NaN|undefined/.test($('main').innerHTML),'valores válidos '+i)}
create('Agotamiento',0);g.auto=false;for(let i=0;i<25&&!g.death;i++){if(g.event)act('choice 1');tick(DAY,true)}
test(g.death,'agotamiento progresivo');

create('CASA',0);g.cash=3500;g.seed=123;act('asset 2');act('extra 0 2');act('supply 0');act('output 0');test(g.sim.lots[0].id===14&&g.wanted===3,'actividad secundaria');assert.throws(()=>act('output 0'));
create('CASINO',0);g.cash=250;g.z=4;for(let i=0;i<7;i++)act('bet 0');test(g.sim.impulse&&g.stress>=80,'presión de apuestas');act('breakGame');act('enter 18');act('help');test(g.sim.dependency<55,'apoyo');assert.throws(()=>act('lottery'));
create('TIENDA',0);g.seed=95;g.cash=12;g.people[1].buys=1;g.people[1].met=true;run('talk 1');run('answer 0');test(dialogue().includes('mercancía'),'conversación de ventas');run('answer 0');test(tab===19&&g.sim.preferred===1,'comprador seleccionado');
$('qty1').value=1;create('Nueva partida',0);g.seed=832;act('apply 0');act('go 1 0');act('shift');test(g.cash===12&&g.energy>65,'turno inicial');
for(let i=0;i<products.length;i++)test(quote(i).retail>0&&quote(i).cost>0&&quote(i).stock>0,'cotización '+i);
act('lot 1');test(g.cash>=7,'lote asequible');act('go 0 0');act('train 2');test(g.energy>=50,'energía para el primer día');
planAdvance(1440);test(g.health>95&&g.cash>=5,'primer día sostenible');
create('Cliente',0);g.seed=22;g.cash=100;act('lot 1');let trial=JSON.stringify(g);
let results=new Set();
for(let i=0;i<200;i++){
 g=JSON.parse(trial);g.seed=i*778;$('price0').value=quote(1).retail;act('resell 0 0');results.add(g.sim.last.name);
 if(g.sim.lots[0]?.offer){let value=g.sim.lots[0].offer.price;let b=g.cash;act('resell 0 2');assert.equal(g.cash,amt(b+value))}
}
test(results.size===5,'cinco resultados y contraoferta');
create('Ruta',0);g.cash=20000;g.seed=123;act('lot 12');let contraband=JSON.stringify(g);let confiscated=false;
for(let i=0;i<100;i++){g=JSON.parse(contraband);g.seed=i*41;$('price0').value=quote(12).retail;act('resell 0 0');if(g.wanted===14){confiscated=true;break}}
test(confiscated&&!g.sim.lots.length,'riesgo policial');
create('Libre',0);run('tab 18');run('favorite');run('back');test(tab===0&&g.sim.fav.includes(18),'volver y favoritos');
for(let j=0;j<6;j++){
 create('Región '+j,j);g.seed=2222+j;act('apply 0');planAdvance(7*DAY);
 test(g.cash>=0&&!g.death&&g.exp>0,'semana inicial '+j);valid(g)
}


// Recorrer las opciones disponibles en las situaciones del juego sin sortear de nuevo al pintar.
function assertTurn(){
 let c=g.world.chat;if(!c||c.done)return;
 let labels=c.options.map(o=>o.label);
 assert.ok(labels.length>=2&&labels.length<=3,c.node+' · número de opciones');
 assert.equal(new Set(labels).size,labels.length,c.node+' · opciones repetidas '+JSON.stringify(labels));
 assert.ok(c.options.some(o=>o.cost<=g.cash),c.node+' · sin salida asequible');
 assert.ok(!/undefined|NaN|Más temas/.test(dialogue()),c.node+' · texto no válido');
 assert.ok(c.options.every(o=>o.minutes>=1&&o.label&&o.to),c.node+' · campos incompletos')
}
function follow(to){
 let c=g.world.chat,ix=c.options.findIndex(o=>o.to===to);
 assert.ok(ix>=0,c.node+' no lleva a '+to+' · '+JSON.stringify(c.options));act('answer '+ix);assertTurn()
}
create('Gabriel',0);g.seed=1120;
act('stopBus');let strangerId=g.world.chat.id;assertTurn();test(g.world.chat.node==='street_bus','parada');
follow('rush');follow('busJob');let pending=JSON.stringify(g.world.chat);save();safeState(load());
test(JSON.stringify(g.world.chat)===pending,'mismas opciones tras guardar y recuperar');
follow('workSearch');follow('jobTip');act('bye');tick(DAY);g.cash=25;act('talk '+strangerId);
test(g.world.chat.node==='busAfter','recordar el turno al día siguiente');follow('shiftResult');act('bye');
create('Luz',0);g.cash=20;g.seed=777;
act('stopBus');follow('rush');follow('taxi');let debit=g.cash;follow('taxiYes');test(g.cash===debit-2&&g.z===2,'viaje al centro');
create('Ciro',0);g.seed=88;g.cash=10;let contact1=g.people[1];contact1.bond=35;contact1.met=true;contact1.visits=2;contact1.last=day();contact1.trait='prudente';act('talk 1');follow('help');act('bye');
tick(3*DAY);test(!!contact1.resultTalk,'resultado pendiente');act('talk 1');test(g.world.chat.node==='progress'&&!contact1.resultTalk,'retomar un plan resuelto');act('bye');
create('Ana',0);g.cash=80;let amigo=g.people[1];amigo.bond=25;amigo.met=true;
message(amigo,'¿Te animas a pasar por el club mañana? Hay dominó.');act('replyMail 0');follow('book');test(amigo.appointment===1,'acordar desde un recado');act('bye');tick(1440+600);g.z=4;act('talk 1');test(g.world.chat.node==='arrive'&&!amigo.appointment,'cumplir el encuentro');
create('Paz',0);g.cash=50;g.people[1].met=true;act('talk 1');follow('hobbyPast');act('bye');act('talk 1');test(g.world.chat.node==='resume','retomar una charla interrumpida');follow('continue');
let same=JSON.stringify(g);assert.throws(()=>act('say','texto'));test(same===JSON.stringify(g),'texto ajeno no altera escena');
create('Guardado',2);g.cash=24;let oldFriend=g.people[7];oldFriend.promise=2;oldFriend.met=true;
g.world.chat={id:7,call:false,line:[['npc','Te espero.']],last:'prometer',n:3,max:7};safeState(JSON.parse(JSON.stringify(g)));test(g.world.chat.node==='debt'&&g.world.chat.line[0][1]==='Te espero.','migrar conversación anterior');follow('payNow');
create('Alex',0);g.cash=100;let agent=g.people[1];agent.bond=75;agent.met=true;agent.trait='ambicioso';act('talk 1');follow('teamYes');test(agent.crew&&g.cash===88,'contratar dentro del diálogo');follow('coach');act('bye');test(agent.training===2,'capacitación');
create('Alex',0);g.cash=100;g.seed=90;let seller=g.people[1];seller.cash=100;seller.bond=55;seller.met=true;seller.trait='sociable';seller.buys=1;
act('talk 1');follow('sales');follow('proposal');follow('acceptDeal');act('bye');test(seller.associate.end===3,'inversión de dos personas');tick(DAY*3);test(!seller.associate&&seller.told,'cierre de feria');
let visited=new Set(),branches=0;
for(let m=0;m<240;m++){
 create('Caminante',0);g.cash=m%7?120:0;g.seed=917*m+201;let p=g.people[1];p.trait=traits[m%6];p.like=likes[(m*5)%6];p.bond=(m*17)%90;p.met=!!p.bond;p.visits=m%5;p.debt=m%9;p.cash=40;
 if(m%6===1)p.crew=true;if(m%6===2)p.love=2;if(m%6===3)p.kin='Familiar';
 if(m%8===0)p.rel.rencor=14;
 if(m%4===1)g.world.bag=[{type:5,where:-1},{type:2,where:-1},{type:3,where:-1}];
 let introType=['calle','turno','bus','local','deporte','barrio','ventas','friend'][m%8];
 startChat(p,m%3===0?{source:introType,line:'Hola.'}:null);
 for(let step=0;step<14;step++){
  let c=g.world.chat;if(!c||c.done)break;
  assertTurn();visited.add(c.node);
  let options=c.options.map((o,i)=>({...o,i})).filter(o=>o.cost<=g.cash);
  let fresh=options.filter(o=>!visited.has(o.to)),set=fresh.length?fresh:options;
  let chosen=set[(m+step*7)%set.length];branches++;
  try{act('answer '+chosen.i)}catch(e){throw Error(c.node+' -> '+chosen.to+' '+e.message)}
 }
}
test(visited.size>65,'diversidad de escenas');console.log('Escenas recorridas',visited.size,'respuestas',branches);

`,{document,listeners,localStorage,window:{scrollTo(){}},console,location:{protocol:'file:'},atob,confirm:()=>true,setTimeout:()=>0,clearTimeout:()=>{},test,assert});console.log('Pruebas correctas:',total)
