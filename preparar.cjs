const fs=require('node:fs'), crypto=require('node:crypto'), path=require('node:path')
const read=f=>fs.readFileSync(f,'utf8'), put=(f,s)=>fs.writeFileSync('dist/'+f,s)
const html=read('index.html')
const assets=[...new Set(['index.html','Imperio_Criminal.html','icon-512.png','icon-maskable.png',...Array.from(html.matchAll(/(?:href|src)="([\w.-]+)"/g),m=>m[1])])]
for(let f of assets){
 if(f==='isometria.js')continue
 if(f==='phaser.min.js')fs.copyFileSync('node_modules/phaser/dist/phaser.min.js','dist/'+f)
 else if(f.endsWith('.html'))put(f,html)
 else fs.copyFileSync(f,'dist/'+f)
}
put('LICENCIAS.txt',['phaser','eventemitter3'].map(p=>read('node_modules/'+p+'/LICENSE'+(p==='phaser'?'.md':''))).join('\n'))
assets.push('LICENCIAS.txt')
const hash=crypto.createHash('sha256')
for(let f of assets){hash.update(f);hash.update(fs.readFileSync('dist/'+f))}
const id=hash.digest('hex').slice(0,18)
put('sw.js',read('sw.js').replace(/const CACHE=.*/, "const CACHE=PREFIX+'"+id+"';").replace(/const ASSETS=.*/,'const ASSETS='+JSON.stringify(assets)+';'))
put('.nojekyll','')
console.log('Caché',id,assets.length,'recursos')
