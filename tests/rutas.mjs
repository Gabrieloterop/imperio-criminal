import assert from 'node:assert/strict'
import {path,street,blocks,zoneAt} from '../v3/calles.ts'
let n=0
for(const l of blocks([])){
 let a=path([10,8],l.door)
 assert.deepEqual(a.at(-1),l.door)
 assert.equal(zoneAt(l.door),l.z===zoneAt(l.door)?l.z:Math.min(l.z+3,5))
 for(let j=0;j<a.length;j++){
  assert.deepEqual(a[j],street(a[j]))
  if(j)assert.equal(Math.abs(a[j][0]-a[j-1][0])+Math.abs(a[j][1]-a[j-1][1]),1)
 }
 n++
}
for(let v of [[1,1],[3,3],[2,2],[5,7],[23,9]])assert.notDeepEqual(street(v),v)
console.log(n,'rutas y cinco puntos interiores OK')
