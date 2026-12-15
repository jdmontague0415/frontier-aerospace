const fs=require('fs'),assert=require('node:assert/strict')
eval(['data.js','engine.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n('+tests.toString()+')()')
function tests(){
 const days=n=>{while(n--)day()}
 start()
 assert.equal(g.cash,25);assert(!order('research',23))
 assert(order('build',0));assert(!order('build',0));assert.equal(g.cash,24.45)
 assert(order('upgrade',0));days(150);assert.equal(g.site[0],2)
 assert(!plan({...g.market[0],z:2}))
 let m=g.market[0];assert(book(m));assert(schedule(m));assert(!schedule(m));assert.notEqual(plan(g.market[0]).k,m.k)
 let raw=JSON.stringify(g);days(30);let out=JSON.stringify(g)
 resolveFlight(m);assert.equal(JSON.stringify(g),out);restore(raw);assert.equal(JSON.stringify(g),raw);days(30);assert.equal(JSON.stringify(g),out)
 assert.equal(g.fleet[m.k].state,'Ready')
 assert.throws(()=>restore('{}'));assert.throws(()=>restore('[]'))
 m=g.market[0];book(m);days(60);assert.equal(g.reports[0].result,'Deadline missed')
 assert(Math.abs(g.cash-25-sum(g.ledger.map(x=>x[2])))<1e-6)
 g.reserve=999;g.auto=true;g.designs[0].target=12;automate();assert(!g.active.length&&!g.work.length)
 g.fleet.forEach((v,i)=>v.state=i?'Lost':'Expended');assert(!plan(g.market[0]))
 start();g.site[4]=g.site[5]=2
 for(let m of [...g.market]){assert(book(m));assert(schedule(m))}
 days(15);assert.equal(g.reports.length,2)
 start();days(15);g.biz=[0];let before=g.cash;days(15);assert(Math.abs(g.cash-before-income()+overhead())<1e-6)
 console.log('Core checks passed')
 for(let diff of [0,1,2]){
 start('Test','Director','#aa4422',0,diff,987+diff)
 g.reserve=1;g.designs[0].target=2
 function until(fn){let count=0;while(!fn()){
 if(count++>4000||g.cash<0)throw Error([diff,g.day,g.cash,g.wins,fn])
 day()
 }}
 order('upgrade',0);until(()=>g.site[0]==2);g.auto=true
 g.queue=[7,17,13,30,31,1,2,3,8,9,10,11,18,22,23]
 until(()=>has(13)&&g.cash>17);assert(order('design',1,3,'Orbit'));until(()=>g.designs.length==2)
 g.designs[1].target=2
 until(()=>invest(0))
 for(let i of [2,4])for(let l=2;l<=4;l++){until(()=>g.cash>quote('upgrade',i)[0]+8&&order('upgrade',i));until(()=>g.site[i]==l)}
 until(()=>order('upgrade',10));until(()=>g.cash>460&&order('design',4,3,'Moon'))
 until(()=>g.designs.length==3);g.designs[2].target=1;g.complexity=7
 until(()=>g.awards[14])
 console.log('Lunar landing',diff,g.day,g.wins,g.cash)
 }
}