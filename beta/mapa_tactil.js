'use strict';
const mapCameras={};
let suppressMapClick=false;
function mapKey(){return nation?'pais':'ciudad'+g.city}
function mapCamera(){return mapCameras[mapKey()]??={x:0,y:0,z:1}}
function mapView(c){return [c.x,c.y,580/c.z,420/c.z].join(' ')}
function constrainMap(c){c.z=Math.max(1,Math.min(4,c.z));c.x=Math.max(0,Math.min(580-580/c.z,c.x));c.y=Math.max(0,Math.min(420-420/c.z,c.y));return c}
function zoomCamera(c,z,fx=.5,fy=.5){let x=c.x+fx*580/c.z,y=c.y+fy*420/c.z;c.z=Math.min(4,Math.max(1,z));c.x=x-fx*580/c.z;c.y=y-fy*420/c.z;return constrainMap(c)}
function updateAtlas(svg,c){svg?.setAttribute('viewBox',mapView(c));let t=document.getElementById('mapZoom');if(t)t.textContent=Math.round(c.z*100)+'%'}
function atlasControl(i){let c=mapCamera();if(i===0){c.x=0;c.y=0;c.z=1}else zoomCamera(c,c.z*(i===1?1.35:1/1.35));updateAtlas(document.querySelector('.atlas'),c)}
function atlasToolbar(){return '<div class="map-tools">'+group(B('−','mapzoom 2'),B('＋','mapzoom 1'),B('Centrar','mapzoom 0'))+'<span id="mapZoom">'+Math.round(mapCamera().z*100)+'%</span><small>Arrastra para mover · Pellizca para acercar</small></div>'}
function attachAtlas(){
 let svg=document.querySelector('.atlas');if(!svg||!svg.addEventListener)return;
 const c=mapCamera(),points=new Map();let start=null,drag=false;
 const pos=e=>({x:e.clientX,y:e.clientY});
 const metrics=()=>{let r=svg.getBoundingClientRect(),scale=Math.min(r.width/(580/c.z),r.height/(420/c.z));return {r,scale}};
 const midpoint=()=>{let [a,b]=points.values();return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:{...a,d:0}};
 svg.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  points.set(e.pointerId,pos(e));start=midpoint();if(points.size===1){drag=false;suppressMapClick=false}else{drag=true;suppressMapClick=true;for(let id of points.keys())try{svg.setPointerCapture(id)}catch{}}
 });
 svg.addEventListener('pointermove',e=>{
  if(!points.has(e.pointerId))return;
  points.set(e.pointerId,pos(e));let next=midpoint();if(!start){start=next;return}
  if(!drag&&Math.hypot(next.x-start.x,next.y-start.y)<5)return;
  drag=true;suppressMapClick=true;try{svg.setPointerCapture(e.pointerId)}catch{}
  let {r,scale}=metrics();
  if(next.d&&start.d){let w=580/c.z*scale,h=420/c.z*scale;let fx=Math.max(0,Math.min(1,(start.x-r.left-(r.width-w)/2)/w)),fy=Math.max(0,Math.min(1,(start.y-r.top-(r.height-h)/2)/h));zoomCamera(c,c.z*next.d/start.d,fx,fy)}
  c.x-=(next.x-start.x)/scale;c.y-=(next.y-start.y)/scale;constrainMap(c);updateAtlas(svg,c);start=next;
 });
 const finish=e=>{points.delete(e.pointerId);start=points.size?midpoint():null;if(!points.size&&drag)setTimeout(()=>{suppressMapClick=false},350)};
 svg.addEventListener('pointerup',finish);svg.addEventListener('pointercancel',finish);svg.addEventListener('lostpointercapture',e=>{if(e.target===svg&&points.has(e.pointerId))finish(e)});
 svg.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();zoomCamera(c,c.z*Math.exp(-e.deltaY*.005));updateAtlas(svg,c)},{passive:false});
 svg.addEventListener('click',e=>{if(suppressMapClick){e.preventDefault();e.stopPropagation()}},true)
}

