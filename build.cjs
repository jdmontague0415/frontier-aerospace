const fs=require('fs'),z=require('zlib'),hash=require('crypto').createHash('sha256')
fs.mkdirSync('dist',{recursive:true})
function word(n){let b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(tag,data){let b=Buffer.concat([Buffer.from(tag),data]);return Buffer.concat([word(data.length),b,word(z.crc32(b))])}
for(let n of [180,192,512]){
 let b=Buffer.alloc(n*(1+3*n))
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 let u=x/n-.5,v=y/n-.5
 let color=v>-.32&&v<.24&&Math.abs(u)<(v+.32)*.43&&Math.abs(u)>(v-.12)*1.9?'f6f2e8':Math.abs(Math.hypot(u,v)-.34)<.026||Math.abs(v+.46*u)<.018&&Math.abs(u)<.38?'d56335':'202829'
 b.write(color,y*(1+3*n)+1+x*3,3,'hex')
 }
 fs.writeFileSync('dist/'+n+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([word(n),word(n),Buffer.from([8,2,0,0,0])])),chunk('IDAT',z.deflateSync(b)),chunk('IEND',Buffer.alloc(0))]))
}
const read=f=>fs.readFileSync(f,'utf8')
for(let f of ['index.html','style.css','data.js','engine.js','ui.js','manifest.webmanifest']){
 hash.update(read(f));fs.copyFileSync(f,'dist/'+f)
}
fs.writeFileSync('dist/sw.js',read('sw.js').replace('BUILD_HASH',hash.update(read('sw.js')).digest('hex').slice(0,16)))
fs.writeFileSync('Frontier.html',read('index.html').replace(/<link[^>]+>/g,'').replace('<body>',()=>'<style>'+read('style.css')+'</style><body>').replace(/<script src=([^>]+)><\/script>/g,(_,f)=>'<script>'+read(f)+'</script>'))
console.log('Production bundle ready')