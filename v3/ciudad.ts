import Phaser from 'phaser'
import {Frame,Lot,Point,iso,limit,inverse,street,path,along,blocks,entrance,zoneAt} from './calles'
import {C,person,ground,building,interior,line,oval,car,poly} from './arte'
declare global{interface Window{vesper3:{frame:()=>Frame,pick:(type:string,id:number,p?:Point)=>void,ready:()=>void},cam3:(cmd:string)=>void}}
const api=window.vesper3
function label(c:C,x:number,y:number,text:string,selected=false,color='#18363a'){
 c.font='bold 12px Arial';c.textAlign='center'
 const w=Math.round(c.measureText(text).width+20)
 c.fillStyle=selected?'#ffcd66':color;c.beginPath();c.roundRect(x-w/2,y-15,w,24,6);c.fill()
 c.fillStyle=selected?'#143338':'#fff8de';c.fillText(text,x,y+1)
 return w
}
type Hit={x:number,y:number,w:number,h:number,type:string,id:number}
class Vesper extends Phaser.Scene {
 private sheet!:Phaser.Textures.CanvasTexture
 private image!:Phaser.GameObjects.Image
 private pan:Point=[0,0]
 private z=1
 private frame!:Frame
 private last=0
 private team:Lot[]=[]
 private hits:Hit[]=[]
 private route:Point[]=[]
 private location=''
 private target:Point=[0,0]
 private sprites3=new Map<number,HTMLCanvasElement>()
 private fingers=new Map<number,Point>()
 private follow=true
 private dragged=false
 private lastTitle=0
 private active=''
 private priorZone=-1
 private stepTime=0
 private minute=-1
 private stepStart=0
 private stepEnd=0
 private redraw=true
 create(){
  this.sheet=this.textures.createCanvas('calles',this.scale.width,this.scale.height)!
  this.image=this.add.image(0,0,this.sheet).setOrigin(0)
  const cv=this.game.canvas
  this.scale.on('resize',(size:Phaser.Structs.Size)=>{this.sheet.setSize(size.width,size.height);this.image.setTexture('calles');this.redraw=true})
  this.z=cv.width<600?.86:1.13
  cv.style.touchAction='none'
  const point=(e:MouseEvent):Point=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]}
  const dist=()=>{const [a,b]=[...this.fingers.values()];return b?Math.hypot(a[0]-b[0],a[1]-b[1]):0}
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);this.fingers.set(e.pointerId,point(e));this.dragged=this.fingers.size>1}
  cv.onpointermove=e=>{
   let old=this.fingers.get(e.pointerId);if(!old)return
   const p=point(e),d=dist(),dx=p[0]-old[0],dy=p[1]-old[1]
   if(!this.dragged&&Math.hypot(dx,dy)<5)return
   this.dragged=true;this.fingers.set(e.pointerId,p)
   if(d>1)this.zoom(dist()/d,p)
   else this.shift(-dx/this.z,-dy/this.z)
  }
  cv.onpointerup=e=>{if(!this.fingers.delete(e.pointerId))return;if(!this.dragged)this.select(point(e))}
  cv.onpointercancel=e=>this.fingers.delete(e.pointerId)
  cv.onwheel=e=>{e.preventDefault();this.zoom(Math.exp(-e.deltaY*.001),point(e))}
  window.cam3=(cmd)=>{
   if(cmd==='center'){this.follow=true;this.redraw=true}
   else if(cmd==='+'||cmd==='-')this.zoom(cmd==='+'?1.22:1/1.22,[cv.width/2,cv.height/2])
   else this.shift(cmd==='ArrowLeft'?-52:cmd==='ArrowRight'?52:0,cmd==='ArrowUp'?-52:cmd==='ArrowDown'?52:0)
  }
  api.ready()
 }
 shift(dx:number,dy:number){
  const [x,y]=inverse([this.pan[0]+dx,this.pan[1]+dy])
  this.pan=iso([limit(x,0,60),limit(y,0,32)]);this.follow=false;this.redraw=true
 }
 zoom(m:number,p:Point){
  const from=this.z;this.z=limit(this.z*m,.4,2.15)
  this.shift((p[0]-this.scale.width/2)*(1/from-1/this.z),(p[1]-this.scale.height/2)*(1/from-1/this.z))
 }
 select(p:Point){
  if(!this.frame||this.frame.front)return
  for(let i=this.hits.length-1;i>=0;i--){
   const h=this.hits[i]
   if(Math.abs(p[0]-h.x)<h.w/2&&Math.abs(p[1]-h.y)<h.h/2){api.pick(h.type,h.id);this.redraw=true;return}
  }
  if(this.frame.room>=0)return
  const xy=this.world(p)
  const building=this.team.find(l=>xy[0]>l.x+.44&&xy[0]<l.x+3.56&&xy[1]>l.y+.44&&xy[1]<l.y+3.56)
  if(building){api.pick('site',building.i);return}
  const n=street(xy)
  api.pick('road',zoneAt(n),n)
 }
 world(p:Point){return inverse([(p[0]-this.scale.width/2)/this.z+this.pan[0],(p[1]-this.scale.height/2)/this.z+this.pan[1]])}
 sprite(l:Lot){
  const key=l.i*2+(l.open?1:0)
  let cv=this.sprites3.get(key)
  if(!cv){
   cv=document.createElement('canvas');cv.width=260;cv.height=304
   const c=cv.getContext('2d')!;c.translate(130,161);building(c,l)
   if(this.sprites3.size>72)this.sprites3.delete(this.sprites3.keys().next().value!)
   this.sprites3.set(key,cv)
  }
  return cv
 }
 update(t:number){
  if(document.body.classList.contains("classic3"))return
  if(!this.redraw&&t-this.last<([30,25,15][this.frame?.quality??1]))return
  this.redraw=false;this.last=t
  const f=this.frame=api.frame(),r=f.trip
  if(f.front&&this.priorZone!==-1&&t-this.lastTitle<100)return
  this.lastTitle=t
  if(this.active!==f.places.map(l=>l.id+Number(l.open)*100+Number(l.own)*200).join(',')){
   this.team=blocks(f.places);this.active=f.places.map(l=>l.id+Number(l.open)*100+Number(l.own)*200).join(',')
  }
  const dest=entrance(this.team,f.zone,r?r.from:f.site,r?r.origin:f.node)
  if(r){
   const key=JSON.stringify([dest,r.z,r.site,r.node])
   if(this.location!==key){this.route=path(dest,entrance(this.team,r.z,r.site,r.node));this.location=key;this.minute=-1}
   const progress=1-r.left/r.total
   if(f.time!==this.minute){
    this.stepStart=this.minute<0?progress:this.stepEnd;this.stepTime=t;this.minute=f.time;this.stepEnd=progress
   }
   const tween=f.speed?Math.min(1,(t-this.stepTime)/600):1
   this.target=along(this.route,this.stepStart+(this.stepEnd-this.stepStart)*tween)
  }else{this.target=dest;this.route=[];this.location=''}
  const a=iso(this.target)
  this.game.canvas.dataset.zoom=String(this.z)
  if(this.priorZone!==f.zone){this.follow=true;this.priorZone=f.zone}
  if(this.follow)this.pan=[a[0],a[1]-(f.front?74:14)/this.z]
  const c=this.sheet.context,w=c.canvas.width,h=c.canvas.height,z=this.z
  this.hits=[]
  c.fillStyle='#509695';c.fillRect(0,0,w,h)
  c.save();c.translate(w/2-this.pan[0]*z,h/2-this.pan[1]*z);c.scale(z,z)
  for(let j=0;j<230;j++){let x=(j*427)%4200-1560,y=(j*143)%2400-300;line(c,'#90cbc047',2,[x,y],[x+20,y+3])}
  const seen=this.team.filter(l=>{const [x,y]=iso([l.x,l.y]);return Math.abs(x-this.pan[0])<w/(2*z)+164&&Math.abs(y-this.pan[1])<h/(2*z)+174})
  for(let l of seen){c.save();c.translate(...iso([l.x,l.y]));ground(c,l);c.restore()}
  const layers:{d:number,draw:()=>void}[]=[]
  const overlays:(()=>void)[]=[]
  const screen=(x:number,y:number):Point=>[w/2+(x-this.pan[0])*z,h/2+(y-this.pan[1])*z]
  const hit=(x:number,y:number,w:number,h:number,type:string,id:number)=>this.hits.push({x,y,w,h,type,id})
  const hour=f.time%1440/60,night=hour<6||hour>=19
  for(const l of seen){
   const [x,y]=iso([l.x,l.y]),sel=l.i===f.selected
   if(sel||l.own||[2,4,5,6].includes(f.layer)){
    const col=sel?'#ffdf77':l.own?'#a8ffc9':f.metrics[l.z]>50?'#8ed29a':'#e8907c'
    line(c,col,sel?5:3,[x,y+10],[x+124,y+72],[x,y+134],[x-124,y+72],[x,y+10])
   }
   if(l.z===3&&l.y===28){
    const u=x-130,v=y+89
    line(c,'#9a7048',19,[u,v],[u-76,v+38]);line(c,'#d49e63',14,[u,v],[u-76,v+38])
    poly(c,'#f7e0bd',[u-73,v+7],[u-16,v-17],[u-24,v-3],[u-69,v+18])
    oval(c,u-49,v+1,10,5,'#ca5c36')
   }
   layers.push({d:y+94,draw:()=>{
    c.globalAlpha=![0,43,5].includes(l.i)&&y>a[1]-28&&y<a[1]+76&&Math.abs(x-a[0])<83?.49:1
    c.drawImage(this.sprite(l),x-130,y-161);c.globalAlpha=1
    if(l.i>=0){
     const [sx,sy]=screen(x,y+53)
     hit(sx,sy,Math.max(44,116*z),Math.max(44,75*z),'site',l.i)
    }
    if(night){const glow=c.createRadialGradient(x-77,y+48,1,x-77,y+48,36);glow.addColorStop(0,'#fff499');glow.addColorStop(1,'#ffae2200');c.fillStyle=glow;c.fillRect(x-113,y+12,72,72)}
   }})
   if(!f.front&&l.i>=0&&(sel||l.own||z>.74&&(!f.layer?[0,3,6,7,15,18,22,29,36].includes(l.i):f.layer===1&&l.open||[2,4,5,6].includes(f.layer)&&l.i===this.team[l.z*20].i))){
    const [sx,sy]=screen(x,y+(l.i===0?38:-6))
    overlays.push(()=>{const wide=label(c,sx,sy,[2,4,5,6].includes(f.layer)?['','','Prosperidad ','','Policía ','Salud ','Comercio '][f.layer]+f.metrics[l.z]+'%':(l.own?'◆ ':'')+l.name,sel,l.open?'#173437ef':'#564a44');hit(sx,sy,wide,34,'site',l.i)})
   }
  }
  for(const region of new Set(f.alerts)){
   const [x,y]=screen(...iso(entrance(this.team,region,-1,null)))
   overlays.push(()=>{label(c,x-20,y-70,'!',false,'#a13c28');hit(x-20,y-70,44,44,'panel',25)})
  }
  if(this.route.length>1)line(c,'#ffdd72',4,...this.route.map(iso))
  for(let j=0;j<[25,60,105][f.quality];j++){
   const side=j%2===0?1:-1,n=(t*.0018+j*7.1)%(side===1?60:32),k=4*(j*5%(side===1?8:15))+.1
   const [x,y]=iso(side===1?[n,k]:[k,n])
   if(Math.abs(x-this.pan[0])<w/(2*z)+60&&Math.abs(y-this.pan[1])<h/(2*z)+60)layers.push({d:y,draw:()=>car(c,x,y,j,side,j%6===1)})
  }
  // Peatones ambientales. La densidad cambia sin tocar el generador del mundo.
  for(const l of seen){
   if(l.i<0||night||l.i%3>f.quality||z<.6)continue
   const n=(Math.sin(t*.00039+l.i*3)*1.62)
   const [u,v]=iso([l.x+2+n,l.y+3.68])
   layers.push({d:v,draw:()=>person(c,u,v,l.i+7,t,true)})
  }
  for(let j=0;j<f.people.length;j++){
   const p=f.people[j],b=this.team[f.zone*20+(j<4?j:j+1)]
   const step=((p.id+f.time/18)%2),offset=step<1?step:2-step
   const [x,y]=iso([b.door[0]+(j===0?-1.5:-1)+offset*(j===0?.6:1.7),b.door[1]-.23])
   layers.push({d:y,draw:()=>person(c,x,y,p.id,t,f.speed>0)})
   const [sx,sy]=screen(x,y-15)
   overlays.push(()=>{hit(sx,sy,44,48,'person',p.id);if((j<2&&z>.75)||f.layer===3){const width=label(c,sx,sy-27,p.name.split(' ')[0],false,'#30605b');hit(sx,sy-27,width,29,'person',p.id)}})
  }
  layers.push({d:a[1]+.1,draw:()=>{
   oval(c,...a,15,8,'#f9c652');oval(c,...a,12,6,'#20434a')
   if(r&&['bus','auto'].includes(r.mode))car(c,...a,3,1,r.mode==='bus')
   else person(c,...a,-1,t,!!r&&!!f.speed)
  }})
  if(f.battle){
   const bx=a[0]+38*f.battle,by=a[1]+19*f.battle
   line(c,'#ce462c',4,a,[bx,by]);layers.push({d:by,draw:()=>{oval(c,bx,by,16,8,'#af3c2b');person(c,bx,by,0,t,false)}})
   overlays.push(()=>label(c,...screen(bx,by-47),'Rival',false,'#a83628'))
  }
  layers.sort((x,y)=>x.d-y.d).forEach(l=>l.draw());c.restore()
  if(night||hour<8||hour>=17){c.fillStyle=night?'#10235087':hour>=17?'#ff723a33':'#ffbb4821';c.fillRect(0,0,w,h)}
  if(/lluvia|torment/i.test(f.weather)){c.fillStyle='#2c486041';c.fillRect(0,0,w,h);for(let i=0;i<[22,80,165][f.quality];i++){const x=(i*113-t*.09)%(w+30),y=(i*89+t*.44)%h;line(c,'#e1fcff92',1,[x,y],[x-4,y+12])}}
  overlays.forEach(fn=>fn())
  const [px,py]=screen(...a)
  poly(c,'#ffdb69',[px-7,py-42*z],[px+7,py-42*z],[px,py-32*z])
  hit(px,py-12,42,50,'hero',0)
  if(f.room>=0&&!f.front){
   this.hits=[]
   interior(c,w,h,f.site,f.room,f.rooms,(x,y,id)=>hit(x,y,100,44,'room',id))
  }
  this.sheet.refresh()
 }
}
new Phaser.Game({type:Phaser.CANVAS,parent:'paisaje',backgroundColor:'#316565',banner:false,audio:{noAudio:true},scale:{mode:Phaser.Scale.RESIZE,width:'100%',height:'100%'},scene:Vesper,input:{mouse:false,touch:false,keyboard:false},fps:{target:60}})
