const fs=require('fs'),assert=require('assert/strict'),vm=require('vm')
const read=f=>fs.readFileSync('dist/'+f,'utf8')
let context=vm.createContext({root:{style:{setProperty(){}}},popup:{close(){},showModal(){}},localStorage:{setItem(k,v){this[k]=v}},location:{},scrollTo(){},setInterval(){},clearInterval(){}})
let run=s=>vm.runInContext(s,context)
for(let f of ['data.js','engine.js','ui.js'])run(read(f).replace(/init\(\)\s*$/,''))
run("render()");assert(context.root.innerHTML.includes('New company'))
run("start();mode='play';go(1);preview(g.market[1].id);commitFlight(g.market[1].id,plan(g.market[1]).k);save()")
let file=context.localStorage.frontiers0;assert(JSON.parse(file).active[0].end)
run("tick(10);save()");assert(JSON.parse(context.localStorage.frontiers0).wins===1)
run("restore(localStorage.frontiers0);go(0)")
for(let i of [0,1,3,6,9,8,10,11]){
 run('go('+i+')')
 let html=context.root.innerHTML
 assert(!html.includes('NaN')&&!html.includes('undefined'),i+' invalid')
 for(let [,s] of html.matchAll(/onclick="([^"]*)"/g))new Function(s)
}
console.log('All screens rendered and controls parsed, storage fallback passed')
let events={},cached=new Map(),cache={addAll(files){for(let f of files)cached.set(f,read(f==='./'?'index.html':f))},match:f=>cached.get(f.url)}
vm.runInNewContext(read('sw.js'),{self:{addEventListener:(k,v)=>events[k]=v},caches:{open:async()=>cache},fetch:()=>assert.fail()})
async function offline(){
 let p
 events.install({waitUntil:v=>p=v});await p
 for(let url of cached.keys()){
 events.fetch({request:{method:'GET',url},respondWith:v=>p=v})
 let result=await p;assert(result)
 }
 assert.equal(cached.size,10);console.log('Offline asset inventory passed')
}
offline()