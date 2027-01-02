import {Point,Lot,iso} from './calles'
export type C=CanvasRenderingContext2D
export function poly(c:C,col:string,...p:Point[]){
 c.fillStyle=col;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()
}
export function line(c:C,col:string,w:number,...p:Point[]){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()
}
export function oval(c:C,x:number,y:number,a:number,b:number,col:string){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill()
}
function tile(c:C,x:number,y:number,w:number,d:number,col:string){
 poly(c,col,[x,y],[x+w,y+w/2],[x+w-d,y+(w+d)/2],[x-d,y+d/2])
}
function box(c:C,x:number,y:number,w:number,d:number,h:number,a:string,b:string,top:string){
 poly(c,b,[x+w,y+w/2],[x+w-d,y+(w+d)/2],[x+w-d,y+(w+d)/2-h],[x+w,y+w/2-h])
 poly(c,a,[x-d,y+d/2],[x+w-d,y+(w+d)/2],[x+w-d,y+(w+d)/2-h],[x-d,y+d/2-h])
 tile(c,x,y-h,w,d,top)
}
const colors=[
 ['#f5c374','#c47b45','#b4543f'],['#96c7ad','#4e9182','#337471'],['#f6ecd0','#c5a784','#935444'],
 ['#eba48b','#b96156','#994736'],['#a1d3dd','#5c93ac','#3a6684'],['#e5cb94','#ae855b','#53686c']]
const signs:Record<number,string>={1:'EL TITÁN',2:'LIBROS',3:'COMEDOR',4:'KIOSCO',7:'FERIA',8:'PAN',9:'ROPA',10:'BAZAR',11:'DISCOS',12:'PESCADO',13:'MERCADO',14:'BANCO',15:'EMPLEO',16:'OFICIOS',17:'MUNICIPIO',18:'CLÍNICA',19:'INMUEBLES',21:'HERALDO',22:'CARGA',23:'TALLER',24:'AUTOS',25:'TERMINAL',26:'ADUANA',28:'TEXTIL',29:'CASINO',30:'HIPÓDROMO',31:'CINE',32:'BAR',33:'BAILE',35:'COMIDAS',36:'LA PALMA',37:'ALBERGUE',38:'HOTEL',41:'CAFÉ',42:'BAÑOS',44:'FARMACIA',48:'RADIO FM',49:'VIDEO',53:'SALUD',56:'NAFTA',59:'CLUB',66:'COMEDOR',67:'HOSPITAL',68:'POLICÍA'}
function tree(c:C,x:number,y:number,h:number){
 oval(c,x+6,y,17,7,'#29453944')
 line(c,'#694935',5,[x,y],[x-1,y-h])
 for(const [a,b,r,k] of [[5,1,14,0],[-8,0,11,1],[0,-8,14,1],[-5,-13,10,2],[8,-9,6,3]]){
  oval(c,x+a,y-h+b,r,r*.94,['#226052','#358059','#63a35a','#8fbb62'][k])
 }
}
function lamp(c:C,x:number,y:number){
 line(c,'#36484a',3,[x,y],[x,y-35],[x+6,y-38]);oval(c,x+6,y-37,5,3,'#fff1b1');oval(c,x,y,4,2,'#5d615b')
}
function fountain(c:C,x:number,y:number){
 oval(c,x+3,y+3,34,17,'#937d62');oval(c,x,y,34,17,'#fff0bb');oval(c,x,y,29,14,'#39aab1')
 for(let i=-2;i<=2;i++)line(c,'#a1e3d8',1.7,[x,y-21],[x+8*i,y-28+Math.abs(i)*3],[x+11*i,y])
 oval(c,x,y,7,4,'#96ddd1');line(c,'#ffeecc',5,[x,y],[x,y-20]);oval(c,x,y-19,9,4,'#ebdeba');oval(c,x,y-21,8,3,'#70cbd1')
}
export function ground(c:C,l:Lot){
 const park=l.i===0||l.i===5||l.i===43||l.i===30||l.i===45||l.i===-119
 tile(c,0,0,152,152,'#59666b')
 tile(c,0,16,120,120,'#424c51');tile(c,0,13,120,120,'#b19672');tile(c,0,11,120,120,'#e7d6af')
 for(let j=0;j<4;j++){
  for(const sign of [-1,1])line(c,'#d1c59f',1.7,[sign*(20+j*30),10+j*15],[sign*(34+j*30),17+j*15])
 }
 for(let k=0;k<5;k++){
  line(c,'#efdfbf',2.7,[k*5,18+k*2.5],[k*5+16,10+k*2.5])
  line(c,'#efdfbf',2.7,[-k*5,18+k*2.5],[-k*5-16,10+k*2.5])
 }
 if(park){
  tile(c,0,17,108,108,'#87b563')
  for(let k=0;k<80;k++)oval(c,(k*31%96)-(k*19%96),24+(k*31%96+k*19%96)/2,1.6,.8,k%3?'#adc762':'#739d52')
  tile(c,-47,42,110,16,'#f3d694');tile(c,47,42,16,110,'#f3d694')
 }else for(let i=0;i<6;i++)line(c,'#d2be98',1,[i*19-114,68+i*9.5],[i*19,11+i*9.5])
}
function storefront(c:C,l:Lot,tall:number){
 const id=l.i,k=Math.abs(id),w=id===4?48:83,d=id===4?42:74,x=-5,y=id===4?49:30
 const [a,b,r]=colors[(k*5+l.z*3)%colors.length],shop=id>=0
 const h=tall*31+12
 poly(c,'#253f4544',[-60,77],[13,112],[101,72],[45,36])
 box(c,x,y,w,d,h,a,b,r)
 box(c,x,y,w,d,5,'#8c7866','#756153','#0000')
 for(let floor=0;floor<tall;floor++){
  for(let side of [-1,1]){
   c.save(); c.translate(side===1?x-d:x+w,y+(side===1?d:w)/2);c.transform(side,.5,0,1,0,0)
   const count=id===4?2:4
   for(let col=0;col<count;col++){
    let left=6+col*(side===1?w:d)/count,bottom=-floor*31-8,door=!floor&&col===1&&side===1
    c.fillStyle='#fbdfa5';c.fillRect(left-1,bottom-19,14,door?27:21)
    c.fillStyle=(shop&&l.open||col%3===1)?'#37606a':'#5e6d68';c.fillRect(left,bottom-18,12,door?26:18)
    c.fillStyle=door?'#e59a4a':'#95b6ab';c.fillRect(left+2,bottom-16,3,9)
    c.fillStyle='#354749';c.fillRect(left-1,bottom-19,14,3)
   }
   if(shop&&side===1){
    c.fillStyle='#244747';c.fillRect(1,-40,w-2,13)
    c.textAlign='center';c.fillStyle='#ffe8a5';c.font='bold 10px Arial';c.fillText(signs[id]||l.name.toUpperCase(),w/2,-30,w-5)
    for(let j=0;j<10;j++){
     c.fillStyle=j%2?'#fbe3b2':id%3?'#c95137':'#26756a'
     c.fillRect(j*w/10-3,-25,w/10+.5,7)
    }
   }
   c.restore()
  }
 }
 box(c,x,y-h+1,w+3,d+3,6,'#fff0c6','#d3ba97','#f2dfbd')
 tile(c,x,y-h, w-8,d-8,id%4?r:'#a99885')
 for(let i=0;i<8;i++)line(c,'#fff6cb3b',1.5,[x+i*8,y-h+i*4],[x+i*8-d+9,y-h+i*4+d/2-5])
 if(id===18||id===67||id===44||id===53){
  box(c,0,y-h+30,31,10,5,'#fff','#e4d9c6','#fff')
  line(c,'#e24937',6,[8,y-h+30],[8,y-h+8]);line(c,'#e24937',6,[-1,y-h+15],[17,y-h+23])
 }else if(id%2){
  box(c,0,y-h+15,16,13,11,'#9fa999','#6c726f','#ead6b8')
  line(c,'#3a5151',1.8,[0,y-h+8],[0,y-h-19]);line(c,'#3a5151',1.2,[-8,y-h-20],[8,y-h-15])
 }else if(tall>=2){
  oval(c,4,y-h+22,12,6,'#2d4b50');c.fillStyle='#334d50';c.fillRect(-8,y-h+7,24,15);oval(c,4,y-h+7,12,6,'#527072')
 }
}
export function building(c:C,l:Lot){
 const i=l.i
 if([0,43,30,45,-119].includes(i)){
  tree(c,-52,59,24);tree(c,7,37,27);tree(c,58,69,24)
  if(i===0||i===43)fountain(c,0,77)
  else box(c,-4,67,40,34,13,'#dfa36d','#b26447','#f4cb80')
  tree(c,-47,96,22);box(c,26,98,22,8,5,'#a76940','#72503c','#ebb272')
 }else if(i===5){
  tile(c,0,30,80,80,'#51967b');tile(c,0,33,74,74,'#e8ce9e');tile(c,0,35,70,70,'#bc8156');line(c,'#ebdbab',2,[-35,52],[35,87]);oval(c,0,70,12,6,'#e8ce9e')
  for(let s of [-1,1])line(c,'#fff7dc',2,[s*32,67],[s*32,46],[s*45,54],[s*45,75])
 }else if(i===6){
  box(c,0,35,65,62,3,'#d6ab88','#c0a68d','#f8d8a0')
  for(let x of [-35,15])line(c,'#364959',3,[x,89+x/2],[x,57+x/2])
  box(c,-16,45,64,26,5,'#f19540','#944532','#f1bf5c');box(c,-18,80,40,8,8,'#437b75','#32716f','#46978d')
  tree(c,56,78,36)
 }else{
  if(l.z===3&&[22,26,28,54,61].includes(i)){
   box(c,1,30,92,80,38,'#cc845b','#805754','#8aa1a0')
   for(let j=0;j<5;j++){let a=j*15;box(c,1+a,1+a/2,4,80,11,'#f4dcc0','#496460','#c5d3bc')}
   for(let j=0;j<3;j++)box(c,-47+j*18,90+j*8,17,18,12,'#f1b55c','#984e36','#fed98e')
   line(c,'#594b45',8,[50,43],[50,-41]);line(c,'#f8e6c9',6,[50,-31],[50,-24])
  }else storefront(c,l,i<0?(l.z===2?4:Math.abs(i)%3+1):l.z===2?3:[1,2,14,29,38].includes(i)?2:1)
  tree(c,64,94,23)
 }
 lamp(c,-83,85)
}
export function person(c:C,x:number,y:number,id:number,t:number,walk:boolean){
 let p=walk?Math.sin(t*.014+id)*3:0
 oval(c,x,y,8,4,'#17292f5a')
 for(let s of [-1,1])line(c,'#263746',3.4,[x+s*2,y-11],[x+s*(2+p),y-1])
 let shirt=id===-1?'#ffb438':['#ae3832','#426c96','#f6dec8','#137463','#de8751'][Math.abs(id)%5]
 line(c,shirt,9,[x,y-10],[x,y-17]);line(c,'#643a2b',2,[x+4,y-15],[x+5-p,y-10])
 oval(c,x,y-22,4.6,5,id%3?'#db9267':'#8c503a')
 oval(c,x-1,y-25,5.1,3.5,id===-1?'#2e3338':'#55372d')
}
export function car(c:C,x:number,y:number,id:number,side:number,bus=false){
 c.save();c.translate(x,y);c.scale(side,1)
 const col=bus?'#dd643c':['#3e7f85','#e5ac36','#ac4c3c','#dfd6c3','#54709d'][id%5],w=bus?49:28
 c.translate(-w/2+6,-w/4-2)
 for(let k of [4,w-4])oval(c,k-10,k/2+6,4,5,'#303840')
 box(c,0,0,w,13,8,col,'#3b4d52',col)
 box(c,5,-6,w-10,12,bus?12:6,'#29485b','#7ba29b','#fff1ba')
 if(bus)for(let j=0;j<5;j++)line(c,'#dec893',1.6,[j*8-7,j*4],[j*8-7,j*4-11])
 oval(c,w-10,w/2,2,1.6,'#ffe392');c.restore()
}
export function interior(c:C,w:number,h:number,place:number,room:number,texts:string[],hit:(x:number,y:number,id:number)=>void){
 const small=w<=950,scale=Math.min((small?w:w-420)/390,h/(small?720:460),1.58)
 c.fillStyle='#0b2427c9';c.fillRect(0,0,w,h)
 c.save();const x=small?w/2:(w-420)/2,y=small?h*.35:h*.45
 c.translate(x,y);c.scale(scale,scale)
 const teal='#418377',dark='#204848',paper='#fff3d6'
 box(c,0,-64,172,172,12,'#8f684a','#623e36','#e7c497')
 for(let i=0;i<10;i++)for(let j=0;j<10;j++)tile(c,(i-j)*17,-76+(i+j)*8.5,16,16,(i+j)%2?'#efd6ad':'#edd2a5')
 box(c,0,-76,172,6,63,'#accabc',dark,paper)
 box(c,0,-76,6,172,63,'#6b988a','#81a89a',paper)
 for(let i=0;i<4;i++){const a=i*35;box(c,15+a,-62+a/2,25,3,38,teal,dark,paper);box(c,18+a,-67+a/2,19,4,28,'#a3dcdf',dark,paper)}
 for(let i=0;i<3;i++)box(c,-98+i*13,-21+i*6.5,19,30,10,'#af7545','#9b5a40',paper)
 person(c,48,-23,5,0,false)
 box(c,25,-16,60,20,23,'#aa5b36','#8e4c3c','#ffd68b')
 box(c,35,-39,14,10,9,teal,dark,paper)
 if([3,35,36,37,38,41,66,18,67].includes(place)){
  for(let i of [-1,1]){
   box(c,i*58,33,34,28,12,'#9b6246','#a66e48',place===18||place===67?paper:'#b1553c')
   oval(c,i*58,34,9,4,paper)
  }
 }else for(let i=0;i<4;i++)box(c,-25+i*24,32+i*7,18,14,16,'#997149','#905b44',i%2?teal:'#e9aa4b')
 const positions=[[0,65],[32,19],[-65,10]]
 const [px,py]=positions[room]||positions[0]
 oval(c,px,py,13,6,'#ffba2b');person(c,px,py,-1,0,false)
 for(const [j,[a,b]] of [[0,95],[74,-72],[-96,-60]].entries()){
  c.fillStyle=j===room?'#ffc750':dark;c.beginPath();c.roundRect(a-52,b-13,104,27,6);c.fill()
  c.fillStyle=j===room?dark:paper;c.font='bold 12px Arial';c.textAlign='center';c.fillText(texts[j],a,b+4,98)
  hit(x+a*scale,y+b*scale,j)
 }
 c.restore()
}
