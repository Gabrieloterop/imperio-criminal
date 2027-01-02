export type Point=[number,number]
export type Lot={i:number,z:number,x:number,y:number,name:string,door:Point,open:boolean,own:boolean}
export type Place={id:number,z:number,name:string,open:boolean,own:boolean}
export type Walker={id:number,name:string,at:number,work:boolean}
export type Frame={time:number,zone:number,city:number,site:number,node:Point|null,weather:string,places:Place[],people:Walker[],layer:number,metrics:number[],quality:number,selected:number|null,speed:number,room:number,rooms:string[],trip:null|{from:number,origin:Point|null,z:number,site:number,node:Point|null,left:number,total:number,mode:string},battle:number,alerts:number[],front:boolean}
export const iso=([x,y]:Point):Point=>[(x-y)*38,(x+y)*19]
export const limit=(x:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,x))
export const inverse=([x,y]:Point):Point=>[x/76+y/38,y/38-x/76]
const ids=[[0,1,2,3,4,5,6,42,43,59,66],[7,8,9,10,11,12,13,49,52,57],[14,15,16,17,18,19,20,21,44,47,48,53,58,62,63,64,65,67,68],[22,23,24,25,26,27,28,45,46,54,55,56,61],[29,30,31,32,33,34,35,50,51,60],[36,37,38,39,40,41]]
const order=[7,6,2,8,12,1,11,3,13,16,17,10,9,14,18,5,0,4,15,19]
export function blocks(places:Place[]){
 const out:Lot[]=[]
 // Cada manzana ocupa cuatro unidades entre dos ejes de calle.
 for(let z=0;z<6;z++)for(let k=0;k<20;k++){
  let b=order[k],x=(z%3*5+b%5)*4,y=(Math.floor(z/3)*4+Math.floor(b/5))*4
  let i=ids[z][k],p=places.find(q=>q.id===i)
  out.push({i:p?i:-100-z*20-k,z,x,y,name:p?.name||'Viviendas',open:!!p?.open,own:!!p?.own,door:[x+2,y+4]})
 }
 return out
}
export function entrance(a:Lot[],z:number,i:number,node:Point|null):Point{
 return node||a.find(l=>l.i===i&&l.z===z)?.door||[z%3*20+10,Math.floor(z/3)*16+8]
}
export function street(p:Point):Point{
 const [x,y]=p.map(Math.round),a=Math.round(x/4)*4,b=Math.round(y/4)*4
 return Math.abs(x-a)<Math.abs(y-b)?[limit(a,0,60),limit(y,0,32)]:[limit(x,0,60),limit(b,0,32)]
}
export function zoneAt([x,y]:Point){return Math.min(2,Math.floor(x/20))+3*Math.min(1,Math.floor(y/16))}
// Búsqueda en anchura en la red, sin diagonales a través de edificios.
export function path(from:Point,to:Point):Point[]{
 const a=street(from),b=street(to),q:Point[]=[a],prev=new Map<string,Point|null>([[String(a),null]])
 for(let j=0;j<q.length;j++){
  const v=q[j],[x,y]=v
  if(String(v)===String(b)){
   let result:Point[]=[],u:Point|null=v
   while(u){result.push(u);u=prev.get(String(u))||null}
   return result.reverse()
  }
  for(const n of [[x+1,y],[x,y+1],[x-1,y],[x,y-1]] as Point[]){
   if(n[0]<0||n[0]>60||n[1]<0||n[1]>32||(n[0]%4&&n[1]%4)||prev.has(String(n)))continue
   prev.set(String(n),v);q.push(n)
  }
 }
 return [a]
}
export function along(line:Point[],progress:number):Point{
 const t=limit(progress,0,1)*(line.length-1),a=line[Math.floor(t)],b=line[Math.ceil(t)]
 return [a[0]+(b[0]-a[0])*(t%1),a[1]+(b[1]-a[1])*(t%1)]
}
