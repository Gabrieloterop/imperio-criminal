'use strict';
function tableScore(cards){
 let total=cards.reduce((sum,n)=>sum+Math.min(10,n),0);return total<=11&&cards.includes(1)?total+10:total
}
function pokerPrize(cards){
 let freq={};cards.forEach(n=>freq[n]=(freq[n]||0)+1);
 let counts=Object.values(freq).sort((a,b)=>b-a);
 let straight=counts.length===5&&Math.max(...cards)-Math.min(...cards)===4;
 return counts[0]>=4?60:counts[0]===3&&counts[1]===2?35:straight?25:counts[0]===3?15:counts[1]===2?10:counts[0]===2?5:0
}
function clubPage(){
 let v=g.v2,t=v.table,casino=placeNow()===29,track=placeNow()===30;
 return heading('Noche y carreras','Solo pesos ficticios. Cada apuesta cuesta 5 PV. El premio incluye tu apuesta.')+
 group(B('Casino · 15 a 24 h','enter 29',false,!isOpen(29)),B('Hipódromo · 13 a 21 h','enter 30',false,!isOpen(30)))+
 (t?row('Blackjack · '+tableScore(t.hand),'Tu mano '+t.hand.join(' · ')+' · La banca muestra '+t.house[0],B('Pedir','table 5'),B('Plantarse','table 6')):group(...['Ruleta · rojo','Ruleta · negro','Tragamonedas','Póker cerrado','Blackjack'].map((s,i)=>B(s,'table '+i,false,!casino))))+
 row('Establo','Mantenimiento de 5 PV por caballo cada 30 días. Entrar a una carrera cuesta 5 PV. Premio 18 PV.',B('Comprar caballo · 250 PV','horse 0',false,!track),B('Cría · 90 PV','horse 1',false,!track||v.horses.length<2||v.foal>day()))+
 v.horses.map((h,i)=>row(h.name,'Forma '+h.form+' · Victorias '+h.wins,B('Entrenador · 6 PV','trainHorse '+i,false,!track),B('Competir','raceHorse '+i,false,!track||h.last===day()))).join('')+
 fold('Historial de mesa',(v.casinoLog||[]).map(esc).join('<br>'),true)
}
function gameAction(k,i){
 let v=g.v2,h=v.horses[i],t=v.table,card=()=>1+Math.floor(rnd()*13);
 switch(k){
 case 'table':{
 let prize=0,msg='';
 if(i<5){check(!t&&placeNow()===29,'Visita el casino.');gambling();pay(5)}
 if(i<2){let n=Math.floor(rnd()*37);prize=n&&n%2===i?10:0;msg='Ruleta · '+n+(n?n%2?' negro':' rojo':' verde')}
 if(i===2){let x=Array.from({length:3},()=>pick(['Sol','Luna','Mar','Nube']));prize=new Set(x).size===1?30:x[0]===x[1]?6:0;msg=x.join(' · ')}
 if(i===3){let hand=Array.from({length:5},card);prize=pokerPrize(hand);msg='Póker · '+hand.join(' ')}
 if(i===4){v.table={hand:[card(),card()],house:[card(),card()]};log('Se reparten las cartas.');break}
 if(i>=5){
 check(t,'Partida terminada.');if(i===5){t.hand.push(card());if(tableScore(t.hand)<21)break}
 while(tableScore(t.house)<17)t.house.push(card());
 let a=tableScore(t.hand),b=tableScore(t.house);prize=a>21?0:b>21||a>b?10:a===b?5:0;msg='Blackjack · '+a+' frente a '+b;v.table=null
 }
 add(prize);msg+=' · Premio '+pv(prize);put(v.casinoLog??=[],msg,20);spend(15,1,msg);break}
 case 'horse':check(placeNow()===30,'Visita el hipódromo.');if(i){check(v.horses.length>=2&&!(v.foal>day()),'Cría no disponible.');v.foal=day()+300}pay(i?90:250);v.horses.push({name:pick(['Trueno','Canela','Galán','Luna'])+' '+(v.horses.length+1),wins:0,form:i?12:30});spend(60,2,'Nuevo caballo en el establo.');break;
 case 'trainHorse':check(placeNow()===30,'Visita el hipódromo.');pay(6);h.form=clip(h.form+4);spend(60,3,'Entrenamiento terminado.');break;
 case 'raceHorse':check(placeNow()===30&&h.last!==day(),'Carrera no disponible.');gambling();pay(5);h.last=day();if(rnd()<h.form/175){h.wins++;add(18)}h.form=clip(h.form-4);spend(45,1,'Carrera de '+h.name+' · '+h.wins+' victorias acumuladas.');break;
 default:return false
 }
 return true
}
