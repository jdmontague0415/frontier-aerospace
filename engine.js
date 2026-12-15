let g
const sum=a=>a.reduce((x,y)=>x+y,0),has=i=>+g.tech.includes(i),ready=a=>a.every(has),money=x=>(x<0?'−':'')+'$'+Math.abs(x).toFixed(2)+'M',roll=()=> (g.seed=g.seed*16807%2147483647)/2147483647
function start(name='Frontier Aerospace',founder='Director',color='#b84e27',logo=0,diff=1,seed=134){
 g={schema:1,version:'1.1.0',events:{failure:true,finance:true,first:true,decision:true,projects:false,success:false,month:false},day:1,name,founder,color,logo,diff,seed,cash:[40,25,16][diff],rep:10,staff:[3,3,3,3,3,3],xp:[0,0,0,0,0,0],site:[1,1,1,1,1,1,1,0,1,0,0],tech:[0,6,12,24],queue:[],work:[],fleet:[],designs:[],market:[],active:[],reports:[],ledger:[],log:[],awards:{},biz:[],loan:0,payment:0,revenue:0,wins:0,id:0,price:1,rivals:rivals.map(()=>[30,10,1,0]),policy:0,repair:true,auto:false,reserve:3,profit:.25,chance:90,complexity:3,buffer:5,max:2,tutorial:true,watch:false,pause:true}
 design(0,0,'Kestrel');vehicle(0);vehicle(0);refresh()
}
function log(s){g.log.unshift([g.day,s]);g.log.length=Math.min(300,g.log.length)}
function award(i){if(!g.awards[i]){g.awards[i]=g.day;log('★ '+goals[i])}}
function post(label,n,sales=false){g.cash+=n;g.ledger.unshift([g.day,label,n,g.cash]);if(sales)g.revenue+=n}
const capacity=(t)=>g.site[{build:2,design:3,research:1,upgrade:0,repair:6}[t]]+(t=='build'?has(27):0)
const working=(t,i=-1)=>g.work.filter(w=>w.t==t&&(i<0||w.i==i)).length
const factor=i=>1+(g.staff[i]-3)*.06+Math.min(.25,g.xp[i]*.005)
function design(c,p,name){
 const gen=1+g.designs.filter(d=>d.c==c).length
 g.designs.push({born:g.day,snapshot:[...g.tech],name,c,p,gen,target:0,flights:0,cost:unit[c]*(p==1?.8:1)*(1-.15*has(26)),payload:Math.round(kg[c]*(1+.2*Number(p==2)+.1*has(28)+.04*Math.min(5,gen-1))),reuse:!c||!!has(13),life:5+5*Number(p==4)+6*has(16)})
}
function vehicle(i){g.fleet.push({i,id:++g.id,state:'Ready',uses:0})}
function quote(t,i,p=0){
 let l=g.site[i]||0,d=g.designs[i],rank=1+i%6
 switch(t){
 case 'research':return [rank**2*.31,Math.ceil(48*rank/factor(1)/(1+.15*(g.site[1]-1))),!has(i)&&ready(needs[i])&&!working(t,i)]
 case 'upgrade':return [2*(l+1)**2,75*(l+1),l<5&&!working(t,i)]
 case 'design':return [dev[i],Math.ceil(duration[i]*(p==5?.6:1)/factor(0)),ready(requires[i])&&g.site[2]>=level[i]]
 case 'build':return [d.cost,Math.ceil((15+d.c*14)*(1-.35*has(29))/factor(2)),true]
 case 'repair':return [g.designs[g.fleet[i].i].cost*.08,Math.ceil(12/g.site[6]/(1+has(15))),g.fleet[i].state=='Service']
 }}
function order(t,i,p=0,name='',auto=false){
 let [cost,time,ok]=quote(t,i,p)
 if(!ok||working(t)>=capacity(t)||g.cash-cost<(auto?g.reserve:0))return false
 post(t+' • '+name,-cost);g.work.push({start:g.day,t,i,p,name,end:g.day+time})
 if(t=='repair')g.fleet[i].state='Refitting'
 log((auto?'Auto • ':'')+t+' started • '+name);return true
}
function finish({t,i,p,name}){
 if(t=='research'){g.tech.push(i);g.xp[1]++}
 if(t=='design'){design(i,p,name);award(3);if(i>=4)award(9);g.xp[0]++}
 if(t=='build'){vehicle(i);g.xp[2]++}
 if(t=='upgrade')g.site[i]++
 if(t=='repair')g.fleet[i].state='Ready'
 log(t+' complete • '+name)
}
function refresh(){
 g.market=g.market.filter(m=>m.expires>=g.day)
 jobs.forEach(([name,z,pay,value,req],j)=>{
 if(!ready(req)||g.market.some(m=>m.j==j)||z>=6&&!g.site[10]||[8,13].includes(j)&&!g.site[7])return
 const id=++g.id
 g.market.push({name,z,pay,j,id,client:['Pacific Labs','Arden Telecom','Northstar','Civil Space Office'][id%4],fee:value*(g.day==1?1:g.price*(.95+.1*roll())*(1+g.rep/500)*factor(4)),expires:g.day+30-5*g.diff,due:g.day+45+z*9})
 })
}
function candidates(m){
 let options=[]
 g.fleet.forEach((v,k)=>{
 let d=g.designs[v.i],z=m.z
 if(v.state!='Ready'||(!d.c)!=(z==1)||level[d.c]>g.site[4]||d.payload*[0,1,1,.8,.38,.5,.22,.1][z]<m.pay)return
 let time=Math.ceil((4+z*2+d.c)/factor(3)),end=g.day+time
 if(end>m.due)return
 let chance=Math.min(99.7,95-g.diff-z*.9+3*Number(d.p==3)-4*Number(d.p==5)+Math.min(4,d.flights)+has(8)+has(25)+has(30)+g.site[8]+factor(3))
 let cost=d.cost*(.21-.03*has(4)-.02*has(9))+.025*z*(1-.25*has(34)),net=m.fee-cost-d.cost*(d.reuse?.08+1/d.life:1)
 let score=[net+chance*.05-time*.01,net,chance,time*-1,(d.reuse?1000:0)+v.uses][g.policy]
 options.push({k,end,cost,net,chance,score,serial:v.id,model:d.name})
 })
 return options.sort((a,b)=>b.score-a.score)
}
function plan(m){return candidates(m)[0]
}
const slots=()=>Math.min(g.site[4],g.site[5])
function book(m,auto=false){
 if(!g.market.includes(m)||m.expires<g.day||g.active.length>=g.site[0]+2)return false
 let a=plan(m)
 if(auto&&(!a||a.net<g.profit||a.chance<g.chance||m.z>g.complexity||m.due-a.end<g.buffer||g.active.length>=g.max||g.active.filter(x=>x.end).length>=slots()||g.cash-a.cost<g.reserve))return false
 g.market.splice(g.market.indexOf(m),1);g.active.push(m);award(0);log((auto?'Auto • ':'')+'Signed '+m.name)
 if(auto)schedule(m,true)
 return true
}
function schedule(m,auto=false,k=-1){
 let a=k<0?plan(m):candidates(m).find(a=>a.k==k)
 if(!g.active.includes(m)||m.end||!a||g.active.filter(x=>x.end).length>=slots()||g.cash-a.cost<(auto?g.reserve:0))return false
 Object.assign(m,a,{start:g.day});g.fleet[a.k].state='Assigned';post(m.name,-m.cost);log('Scheduled '+m.name);return true
}
function resolveFlight(m){
 if(!g.active.includes(m)||g.day<=m.due&&(!m.end||m.end>g.day))return
 let late=g.day>m.due,v=g.fleet[m.k],d=v&&g.designs[v.i]
 if(!late&&!m.delay&&g.reports.length&&roll()<.07){m.delay=true;m.end+=3;log('Weather hold • '+m.name);return}
 let r=roll()*100,success=!late&&(!g.reports.length||r<m.chance),partial=!success&&!late&&r<m.chance+2
 let result=late?'Deadline missed':success?'Delivered':partial?'Partial delivery':r>99?'Vehicle failure':r>98?'Aborted':'Payload lost'
 let paid=m.fee*(success?1:partial?.4:-.12),recovery='No flight',charge=0
 if(v){
 if(late)v.state='Ready'
 else{
 v.uses++
 v.state=!d.reuse?'Expended':result=='Vehicle failure'||roll()>.94+.025*has(14)+.02*Number(d.p==4)?'Lost':v.uses>=d.life?'Retired':'Service'
 recovery=v.state
 charge=d.cost*(v.state=='Service'?.08+1/d.life:d.reuse?1-(v.uses-1)/d.life:1)
 if(v.state=='Service')award(6)
 if(success)d.flights++
 }}
 if(success){g.wins++;g.xp[3]++;g.xp[4]++
 if(m.z==1)award(1);else award(4)
 if([2,3,4].includes(m.j))award(5)
 if(g.wins>=10)award(7)
 if(m.j==8)award(11)
 if(m.z==6)award(13)
 if(m.z==7)award(14)
 }
 let profit=paid-(m.cost||0)-charge
 if(profit>0&&success){award(2);if(m.z==7)award(15)}
 let prior=g.rep;g.rep=Math.max(0,Math.min(100,g.rep+(success?2:-4)))
 post(m.name+' • '+result,paid,paid>0);g.active.splice(g.active.indexOf(m),1)
 g.reports.unshift({...m,result,paid,recovery,profit,charge,change:g.rep-prior,day:g.day,success});log(result+' • '+m.name+' • '+money(profit))
}
const income=()=>sum(g.biz.map(i=>ventures[i][3])),overhead=()=>sum(g.staff)*.01+sum(g.site)*.00875+income()*.22,valuation=()=>g.cash-g.loan+income()*15+g.revenue*.35
function invest(i){
 let [,req,c]=ventures[i]
 if(!has(req)||!g.awards[5]||g.biz.includes(i)||c>g.cash||i==3&&!g.site[9]||i==4&&!g.awards[11]||i==5&&!g.awards[14])return false
 g.biz.push(i);post(ventures[i][0],-c);if(i<3)award(10);if(i==3)award(12);return true
}
function borrow(){
 if(g.loan>0)return
 g.loan=Math.min(150,5+g.rep*.5+g.revenue*.04);g.payment=g.loan/36;post('Credit facility',g.loan)
}
function automate(){
 for(let m of g.active)if(m.approved&&!m.end)schedule(m,true)
 if(g.cash<g.reserve)return
 if(g.repair)g.fleet.forEach((v,i)=>{if(v.state=='Service')order('repair',i,0,'Hull '+v.id,true)})
 if(g.auto&&g.site[0]>=2)for(let m of [...g.market].sort((a,b)=>b.fee-a.fee))book(m,true)
 g.designs.forEach((d,i)=>{if(d.target>working('build',i)+g.fleet.filter(v=>v.i==i&&!['Retired','Expended','Lost','Sold'].includes(v.state)).length)order('build',i,0,d.name,true)})
 for(let i of [...g.queue])if(order('research',i,0,tech[i][0],true))g.queue.splice(g.queue.indexOf(i),1)
}
function day(){
 g.day++
 let done=g.work.filter(w=>w.end<=g.day);g.work=g.work.filter(w=>w.end>g.day);done.forEach(finish)
 for(let m of [...g.active])if(m.end<=g.day||m.due<g.day)resolveFlight(m)
 if((g.day-1)%30==0){
 post('Services',income(),true);post('Payroll & operations',-overhead())
 if(g.loan){let n=Math.min(g.loan,g.payment);post('Debt service',-n-g.loan*.006/factor(5));g.loan=Math.max(0,g.loan-n);if(g.loan<1e-6)g.loan=0}
 g.rivals.forEach(r=>{r[0]+=roll()*3;r[1]=Math.min(100,r[1]+roll());r[2]+=roll()*.1;r[3]+=Math.floor(roll()*5)})
 g.price=.9+roll()*.32-.04*g.diff-.001*g.rivals[0][1]
 log('Month closed • market '+Math.round(g.price*100)+'%')
 }
 if(g.day%5==0||g.market.some(m=>m.expires<g.day))refresh()
 g.market=g.market.filter(m=>m.expires>=g.day)
 if(g.revenue>=100)award(8);if(valuation()>=1000)award(16)
 automate()
}
function restore(raw){
 let x=JSON.parse(raw)
 if(x.schema!==1||!Number.isFinite(x.cash)||!Number.isInteger(x.day)||!Number.isInteger(x.seed)||!Array.isArray(x.designs)||!x.designs.length||!x.fleet.every(v=>x.designs[v.i])||x.site.length!=11||x.staff.length!=6||!x.tech.every(i=>tech[i])||!x.biz.every(i=>ventures[i])||!/^#[a-f0-9]{6}$/i.test(x.color))throw Error('Invalid file')
 if(JSON.stringify(x).match(/[<>]/))throw Error('Unsupported markup')
 if(!Number.isInteger(x.policy)||!Number.isInteger(x.logo)||!Number.isInteger(x.diff)||!Array.isArray(x.rivals)||!x.rivals.every(r=>r.length===4&&r.every(Number.isFinite)))throw Error()
 if(x.pause===undefined)x.pause=true
 let old=g
 try{start();x.events={...g.events,projects:x.version==="1.0.0"&&x.pause,...x.events};x.version=g.version;for(let k in g)if(typeof g[k]!=typeof x[k]||Array.isArray(g[k])&&!Array.isArray(x[k])||x[k]===null)throw Error()
 for(let a of [x.staff,x.site])if(!a.every(n=>Number.isInteger(n)&&n>=0&&n<=100))throw Error()
 for(let m of [...x.active,...x.market,...x.reports])if(!jobs[m.j]||!Number.isFinite(m.fee)||m.end&&!x.fleet[m.k])throw Error()
 for(let d of x.designs)if(!classes[d.c]||!(d.cost>0))throw Error()
 if(!x.work.every(w=>['build','repair','design','research','upgrade'].includes(w.t)&&w.end>x.day))throw Error()
 if(!x.queue.every(i=>tech[i])||!x.log.every(Array.isArray)||!x.ledger.every(Array.isArray)||!x.rivals.every(Array.isArray)||!x.xp.every(Number.isFinite)||!x.work.every(w=>Number.isInteger(w.i)&&w.i>=0))throw Error()
 g=x;overhead();g.market.forEach(plan)
 }catch{g=old;throw Error('Invalid save')}
}
const busy=()=>g.active.filter(m=>m.end).length
const fit=(m,d)=> (!d.c)==(m.z==1)&&d.payload*[0,1,1,.8,.38,.5,.22,.1][m.z]>=m.pay
function approve(m,k=-1){
 if(!m||m.end||busy()>=slots())return false
 let a=k<0?plan(m):candidates(m).find(v=>v.k==k)
 if(!a||a.cost>g.cash||(!g.active.includes(m)&&!book(m)))return false
 return schedule(m,false,k)
}
function recommended(i){
 let d=g.designs[i],supply=working('build',i),inventory=supply
 for(let v of g.fleet)if(v.i==i&&!['Lost','Expended','Retired','Sold'].includes(v.state)){
 if(v.state=='Assigned'&&(!d.reuse||v.uses+1>=d.life))continue
 inventory++;supply++
 }
 let demand=g.active.filter(m=>!m.end&&g.designs.findIndex(x=>fit(m,x)&&level[x.c]<=g.site[4])==i&&!plan(m)).length
 return Math.max(0,d.target-inventory,demand-supply)
}
function timeline(){
 let rows=[],add=(at,type,name,id)=>rows.push({at,type,name,id})
 for(let m of g.active){
 if(m.end)add(m.end,'Launch & delivery',m.name,m.id)
 add(m.due,'Deadline',m.name,m.id)
 }
 g.work.forEach((w,i)=>add(w.end,w.t,w.name,-1-i))
 add(g.day+30-(g.day-1)%30,'Monthly close','Payroll'+(g.loan?' · loan payment':'')+(g.biz.length?' · services':''),0)
 return rows.sort((a,b)=>a.at-b.at)
}
function advance(limit,next=false){
 let summary=[],startDay=g.day,count=g.reports.length,first=Object.keys(g.awards).length
 let pending=()=>g.active.find(m=>!m.end&&!m.approved&&busy()<slots()&&plan(m)&&plan(m).cost<=g.cash)
 if(next)limit=Math.max(1,timeline()[0].at-g.day)
 for(let i=0;i<limit;i++){
 if(g.events.decision&&pending()){summary.push('Approval needed • '+pending().name);break}
 let work=g.work.filter(w=>w.end==g.day+1),before=g.reports.length,hold=g.active.filter(m=>m.end==g.day+1),prev=g.cash
 day()
 let results=g.reports.slice(0,g.reports.length-before),month=(g.day-1)%30==0
 for(let w of work)summary.push(w.name+' complete')
 for(let m of results)summary.push(m.name+' • '+m.result+' '+money(m.profit))
 for(let m of hold)if(g.active.includes(m))summary.push('Weather hold • '+m.name)
 if(month)summary.push('Month closed • '+money(income()-overhead())+' before debt')
 let e=g.events,urgent=g.active.some(m=>!m.end&&m.due==g.day+3)
 if(urgent)summary.push('Delivery deadline in 3 days')
 if(g.cash<0||e.finance&&prev>=g.reserve&&g.cash<g.reserve||e.first&&Object.keys(g.awards).length>first||e.projects&&work.length||month&&e.month||e.decision&&urgent||results.some(m=>m.success?e.success||g.watch&&!m.approved:e.failure))return {summary,stop:true,count,startDay}
 }
 return {summary,stop:g.day-startDay<limit||next,count,startDay}
}