const fs=require('fs'),assert=require('node:assert/strict')
eval(['data.js','engine.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n('+tests.toString()+')()')
function tests(){
 start()
 let offer=g.market[1]
 assert(approve(offer));let balance=g.cash
 assert(!approve(offer));assert.equal(g.cash,balance)
 let legacy=JSON.parse(JSON.stringify(g));delete legacy.events;legacy.version='1.0.0'
 restore(JSON.stringify(legacy));assert.equal(g.version,'1.1.0');assert.equal(g.cash,balance)
 assert.equal(g.fleet[g.active[0].k].state,'Assigned')
 let end=g.active[0].end
 assert(order('build',0));g.work[0].end=end
 assert.equal(timeline()[0].at,end)
 assert(advance(1,true).stop);assert.equal(g.day,end);assert.equal(g.reports[0].paid,offer.fee);assert.equal(g.fleet.length,3)
 g.designs[0].target=4;assert.equal(recommended(0),1);assert(order('build',0));assert.equal(recommended(0),0)
 start();book(g.market[0]);assert(advance(7).stop);assert.equal(g.day,1)
 g.active[0].approved=true;advance(1);assert(g.active[0].end)
 start();assert(order('research',7));g.events.projects=true
 assert(advance(250).stop);assert(has(7));assert(g.day<251)
 console.log('Workflow, migration, simultaneous events, reservations, recommendations and pauses passed')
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