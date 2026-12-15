const screens=['Headquarters','Contracts','Missions','Research','Vehicles','Mission Control','Facilities','Business','Finance','Star Chart','Archives','Settings']
let playback=1,flightFrames=0;let page=0,speed=0,slot=0,db,slotsData={},timer,phase=0,flight,notice='',mode='title'
const clean=s=>s.replace(/[<>]/g,'').trim()
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(label,action,cls='',off=false)=>`<button class="${cls}" onclick="${action}" ${off?'disabled':''}>${label}</button>`
const card=(tag,title,body,cls='')=>`<article class="${cls}"><small>${tag}</small><h3>${title}</h3>${body}</article>`
const grid=a=>'<div class=grid>'+a.join('')+'</div>',stats=o=>'<div class=stats>'+Object.entries(o).map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>'
const select=(id,a,v=0,change='')=>`<select aria-label="${id}" id="${id}" onchange="${change}">${a.map((x,i)=>'<option '+(i==v?'selected':'')+' value='+i+'>'+esc(x)+'</option>').join('')}</select>`
const val=id=>/** @type {HTMLInputElement} */(document.getElementById(id)).value
const date=d=>'Y'+Math.ceil(d/360)+' / D'+String((d-1)%360+1).padStart(3,'0')
const mark=i=>['◢','◉','◆','▲'][i]
function art(live=-1){
 let t=live/6,x=185+235*t*t,y=356-251*t
 return `<svg viewBox="0 0 540 470" role="img" aria-label="Launch vehicle departing Earth beneath a copper moon">
 <defs><pattern width="32" height="32" patternUnits="userSpaceOnUse" id="grid"><path d="M32 0H0V32" fill="none" stroke="#91a99d" opacity=".24"/></pattern><clipPath id="sun"><circle cx="343" cy="189" r="152"/></clipPath></defs>
 <rect width="540" height="470" fill="url(#grid)"/>
 <circle cx="343" cy="189" r="152" fill="#d56335"/>
 <g clip-path="url(#sun)" stroke="#202829">${Array.from({length:26},(_,i)=>`<path d="M170 ${154+i*8}h350" stroke-width="${i*.27}"/>`).join('')}</g>
 <g fill="none" stroke="#eee9d9"><ellipse cx="276" cy="216" rx="273" ry="89" transform="rotate(-32 276 216)"/><path d="M30 50h24m-12-12v24M474 342h24m-12-12v24M370 16v28m-14-14h28"/></g>
 <path fill="#8b9887" d="M0 390l86-59 59 24 66-25 56 30 76-48 121 57 76-28v129H0"/>
 <path fill="#364547" d="M0 362l114 42 127-50 80 20 106-29 113 59v66H0"/>
 <path fill="#121c1d" d="M0 424l98-25h169l90 24 116-28 67 7v68H0"/>
 <g stroke="#f2ecda" stroke-width="4" fill="none"><path d="M98 394V161h32v233M98 161l32 40-32 40 32 40-32 40 32 40-32 32M130 186h44m-44 87h44M71 395h180"/></g>
 ${live>=0?`<path d="M185 380Q185 205 ${x} ${y}" stroke="#ffb663" fill="none" stroke-width="7" opacity=".8"/>`:''}
 <g transform="translate(${live<0?186:x} ${live<0?388:y}) rotate(${live<0?0:50*t}) scale(${live<0?1:.76-.51*t})">
 <path fill="#f8efda" stroke="#202829" stroke-width="3" d="M-25 0v-209l11-32v-31L0-313l14 41v31l11 32V0z"/>
 <path fill="#bcbdb0" d="M8-236l15 32V0H8z"/><path fill="#202829" d="M-25-204h50v26h-50zm0 116h50v14h-50zm0 62h50V0h-50zM-14-266h28v14h-28z"/>
 <path fill="#d56335" d="M-24-59L-47-8V4l23-9M24-59L47-8V4L24-5M-12-121l12-28 12 28z"/>
 </g><text x="20" y="454" fill="#e8e4d8" font-family="monospace" letter-spacing="3" font-size="12">FA  /  FLIGHT OPERATIONS     +     LC–01</text></svg>`
}
function modal(html){speed=0;popup.innerHTML=html+'<p></p>'+btn('Close','closeBox()');popup.showModal()}
function closeBox(){popup.close();render()}
function save(){
 if(!g)return
 let raw=JSON.stringify(g),key='s'+slot
 if(slotsData[key]===raw)return
 let tx=db?.transaction('saves','readwrite')
 for(let [k,v] of [[key+'b',slotsData[key]],[key,raw]])if(v){
 slotsData[k]=v
 if(tx)tx.objectStore('saves').put(v,k);else try{localStorage.setItem('frontier'+k,v)}catch{notice='Storage full. Export a backup.'}
 }
 if(tx)tx.onabort=()=>{notice='Save failed. Export a backup.';speed=0}
 localStorage.frontierLast=slot
}
function loadSlot(i,backup=false){
 try{restore(slotsData['s'+i+(backup?'b':'')]);slot=i;mode='play';flight=null;notice='';popup.close();go(0)}catch{alert('Unable to read this save. Try the backup.')}
}
function slotsMenu(create=false){
 modal('<h2>'+ (create?'Choose company slot':'Company files')+'</h2>'+[0,1,2].map(i=>{
 let r=slotsData['s'+i],title='Empty'
 if(r)try{let a=JSON.parse(r);title=esc(a.name)+' • '+date(a.day)}catch{title='Unreadable'}
 return '<div class=line>'+ (i+1)+' / '+title+'<br>'+ (create?btn('Use slot','createForm('+i+')'):r?btn('Load','loadSlot('+i+')')+btn('Delete','removeSlot('+i+')'):'')+(!create&&slotsData['s'+i+'b']?btn('Restore backup','loadSlot('+i+',true)'):'')+'</div>'
 }).join('')+'<label>Import JSON into slot '+(slot+1)+'<input type=file accept=".json" onchange="importSave(this)"></label>')
}
function removeSlot(i){
 if(!confirm('Delete this company and its backup?'))return
 for(let k of ['s'+i,'s'+i+'b']){delete slotsData[k];db?.transaction('saves','readwrite').objectStore('saves').delete(k);localStorage.removeItem('frontier'+k)}
 if(slot==i){g=undefined;mode='title';render()}slotsMenu()
}
async function importSave(input){
 let f=input.files[0];if(!f||!confirm('Replace slot '+(slot+1)+' with this file?'))return
 let old=g
 try{restore(await f.text());flight=null;mode='play';popup.close();go(0);save()}catch{g=old;alert('Invalid or unsupported company file')}
}
function exportSave(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(g)],{type:'application/json'}));a.download='Frontier-Day-'+g.day+'.json';a.click()}
function createForm(i){
 if(slotsData['s'+i]&&!confirm('Replace existing company when you launch?'))return
 modal(`<small>Corporate charter / 0${i+1}</small><h2>New company</h2><form onsubmit="event.preventDefault();found(${i})"><label>Company<input required maxlength=35 id=company value="Frontier Aerospace"></label><label>Founder<input required maxlength=28 id=founder value="Director"></label><label>Insignia ${select('logo',[0,1,2,3].map(mark))}</label><label>Company color<input type=color value="#b74b24" id=color></label><label>Difficulty${select('diff',['Casual • $40M','Standard • $25M','Executive • $16M'],1)}</label><button class=primary>Launch company</button></form>`)
}
function found(i){slot=i;start(clean(val('company'))||'Frontier Aerospace',clean(val('founder'))||'Director',val('color'),+val('logo'),+val('diff'),1+Math.floor(Math.random()*2e9));flight=null;mode='play';popup.close();go(0);save()}
function go(i){page=i;speed=0;popup.close();location.hash='screen-'+i;render();scrollTo(0,0)}
function act(ok=true){speed=0;notice=ok===false?'Check cash, capacity and prerequisites. No transaction made.':'';save();render()}
function tick(n,next=false){

 if(!g||mode!='play'||popup.open)return
 let log0=g.log[0],r=g.reports.length,aw=Object.keys(g.awards).length
 for(let i=0;i<n;i++){
 let project=g.work.some(w=>w.end==g.day+1),deadline=g.active.some(m=>!m.end&&m.due==g.day+4)
 day()
 if((g.watch&&g.reports.length!=r)||(g.pause&&(project||deadline||g.reports.length!=r))||next&&g.reports.length!=r||g.cash<0||next&&g.log[0]!=log0||Object.keys(g.awards).length!=aw){speed=0;break}
 }
 save();render()
 if(g.reports.length!=r&&(g.watch||g.pause||next||n==1)){
 let list=g.reports.slice(0,g.reports.length-r)
 if(g.watch&&localStorage.reduce!=1&&list.length==1&&list[0].model)watch(list[0]);else modal(list.map(report).join(''))
 }else if(g.cash<0)go(8)
}
function watch(m){speed=0;flight=m;phase=flightFrames=0;playback=1;go(5);clearInterval(timer);timer=setInterval(()=>{if(page!=5||mode!='play'||phase>=6){clearInterval(timer);return}if((flightFrames+=playback)>=10){flightFrames=0;phase++;render()}},250)}
function report(m){return card('Flight '+m.id+' / '+date(m.day),esc(m.name)+' • '+m.result,`<p>${places[m.z]} · ${m.pay} kg · ${esc(m.model||'Unassigned')} #${m.serial||'—'} · ${m.recovery}</p>Reputation ${m.change>0?"+":""}${m.change??0} · Flight XP +${Number(m.success)}${m.delay?" · Weather hold +3d":""}<br>Payment ${money(m.paid)}<br>Operations ${money(m.cost||0)}<br>Vehicle & service ${money(m.charge)}<p><strong>Net ${money(m.profit)}</strong></p>`+Object.keys(g.awards).filter(i=>g.awards[i]==m.day).map(i=>'★ '+goals[i]).join('<br>'))}
function orderButton(t,i,name,p=0){
 let [cost,time,ok]=quote(t,i,p),full=working(t)>=capacity(t)
 return '<p>'+money(cost)+' • '+time+' days</p>'+btn(working(t,i)&&t!='build'?'Under way':!ok?'Locked':full?'At capacity':cost>g.cash?'Insufficient funds':t.toUpperCase(),`act(order('${t}',${i},${p},${name}))`,'primary',!ok||full||cost>g.cash)
}
const link=i=>btn(screens[i],'go('+i+')')
function contract(m,i,signed=false){
 let a=plan(m),c=m.end?m:a
 return card(m.client+' / '+m.id,esc(m.name),`<strong>${money(m.fee)}</strong> · ${m.pay} kg<p>${places[m.z]} • due ${date(m.due)}</p>`+
 (c?`<p><b>${esc(c.model)} #${c.serial}</b> · ${c.chance.toFixed(1)}%<br>Launch ${date(c.end)} · cost ${money(c.cost)}<br>Est. profit <b>${money(c.net)}</b></p>`:'<p class=bad>No compatible ready vehicle. Check payload, pad level and availability.</p>')+
 (m.end?btn('Advance to next event','tick(365,true)','primary'):signed?btn('Approve & schedule','act(schedule(g.active['+i+']))','primary',!a||g.active.filter(x=>x.end).length>=slots()):btn('Accept contract','accept('+i+')','primary',!a||g.active.length>=g.site[0]+2)+' Expires in '+(m.expires-g.day)+'d'))
}
function accept(i){if(book(g.market[i])){save();go(2)}else act(false)}
const activity=()=>g.work.map(w=>'<div class=line>'+esc(w.name)+' • '+w.t+' / <b>'+(w.end-g.day)+'d</b></div>').join('')||'No work in progress'
const logs=n=>g.log.slice(0,n).map(([d,s])=>'<div class=line><code>'+date(d)+'</code> '+esc(s)+'</div>').join('')
function input(label,k,value,max=10000){return '<label>'+label+'<input type=number min=0 max='+max+' step=any value="'+value+'" onchange="if(this.checkValidity())act('+k+'=+this.value)"></label>'}
let cls=1,priority=0
function view(){
 switch(page){
 case 0:{
 let step=!g.active.length&&!g.reports.length?1:g.active.some(m=>!m.end)?2:g.active.length?0:!has(17)?3:!g.designs.some(d=>d.c)?4:1
 return card('Executive briefing / '+esc(g.founder),g.awards[14]?'Lunar touchdown confirmed':g.awards[4]?'Establish a lunar supply line':'Reach Earth orbit',`<p>${!g.reports.length?'Start with a paid suborbital experiment.':!has(17)?'Research Digital guidance and Satellite deployment systems.':!g.awards[4]?'Commission Small Lift, then build a flight vehicle.':'Grow recurring revenue and develop heavy lift.'}</p>`+(step?btn('Open '+screens[step],'go('+step+')','primary'):btn('Next event','tick(365,true)','primary')),'dark hero').replace('<small>','<div><small>').replace('</article>','</div>'+art()+'</article>')+
 stats({'Cash':money(g.cash),'Monthly net':money(income()-overhead()-g.payment*Number(!!g.loan)),'Reputation':g.rep+'/100','Flights won':g.wins})+
 (g.tutorial?'<div class=warn>'+btn('Dismiss','g.tutorial=false;act()')+' Sign a contract, approve the proposed vehicle, then use Next event. Keep cash above your automation reserve for service. Every 30 days payroll comes due.</div>':'')+
 grid([card('01 / Flight line','Operations',g.active.map(m=>esc(m.name)+' • '+(m.end?date(m.end):'Awaiting approval')).join('<br>')||'Pads clear'),card('02 / Programs','Development',activity()),card('03 / Dispatch','Recent events',logs(5))])}
 case 1:return '<p>Signed '+g.active.length+' / '+(g.site[0]+2)+' · Offers refresh every five days. Missed deliveries cost 12%.</p>'+grid(g.market.map((m,i)=>contract(m,i)))
 case 2:return 'Planning policy'+select('policy',policies,g.policy,'act(g.policy=+this.value)')+'<p>'+slots()+' simultaneous launch slots • Approved flights launch automatically.</p>'+(g.active.length?grid(g.active.map((m,i)=>contract(m,i,true))):link(1))+(g.reports[0]?report(g.reports[0])+btn('Replay','watch(g.reports[0])'):'')
 case 3:return card('Programs','Research queue',activity()+'<p>'+g.queue.map((i,k)=>btn(tech[i][0]+' ×','act(g.queue.splice('+k+',1))')).join('')+'</p>')+['Propulsion','Flight systems','Reusability','Spacecraft','Manufacturing','Infrastructure'].map((s,b)=>'<h2>'+s+'</h2>'+grid(tech.slice(6*b,6*b+6).map(([n,e],k)=>{
 let i=6*b+k
 return card(has(i)?'✓ Complete':'R&D / '+i,n,e+(has(i)?'':'<p>Requires '+needs[i].map(j=>tech[j][0]).join(', ')+'</p>'+orderButton('research',i,'tech['+i+'][0]')+btn('Queue','act(g.queue.push('+i+'))','',g.queue.includes(i)||!!working('research',i))))
 })).replaceAll('✓ Complete','✓ Complete')).join('')
 case 4:return card('New program','Commission vehicle family',select('class',classes,cls,'cls=+this.value;render()')+select('priority',priorities,priority,'priority=+this.value;render()')+`<input id=model maxlength=25 aria-label="Family name" value="${['Swift','Pioneer','Vector','Horizon','Titan','Odyssey'][cls]}"><p>${kg[cls]} kg base · plant & pad L${level[cls]} · ${requires[cls].map(i=>tech[i][0]).join(', ')}<br>${!cls||has(13)?'Recoverable':'Expendable • research Booster recovery before design for reuse'}</p>`+orderButton('design',cls,"clean(val('model'))||classes[cls]",priority))+activity()+grid(g.designs.map((d,i)=>card(classes[d.c]+' / Mk '+d.gen,esc(d.name),d.payload+' kg • '+priorities[d.p]+' • '+(d.reuse?d.life+' uses':'Expendable')+orderButton('build',i,'g.designs['+i+'].name')+input('Maintain fleet quantity','g.designs['+i+'].target',d.target,50))))+'<h2>Fleet register</h2>'+g.fleet.map((v,i)=>'<div class=line>#'+v.id+' '+esc(g.designs[v.i].name)+' · '+v.uses+' flights · '+v.state+' '+(v.state=='Service'?orderButton('repair',i,"'Service'"):v.state=='Ready'?btn('Sell '+money(g.designs[v.i].cost*.2),'sell('+i+')'):'')+'</div>').join('')
 case 5:{
 let m=flight||g.reports[0]
 if(!m)return card('Standby','Awaiting first flight',link(2))+art()
 let p=flight?phase:6
 return '<div class=crt>FLIGHT '+m.id+' / '+esc(m.name)+'<br>'+art(p)+'<br>'+['T−10  •  GUIDANCE INTERNAL','LIFTOFF','MAX Q',m.z==1?'COAST':'STAGE SEPARATION',m.z>=6?'TRANSLUNAR INJECTION':m.z==1?'APOGEE':'ORBIT INSERTION',m.z==7?'POWERED DESCENT':'PAYLOAD SEQUENCE',m.result][p]+'<br><progress max=6 value='+p+'></progress></div>'+(p<6?btn(playback==1?'Accelerate 5×':'Normal speed','playback=playback==1?5:1;render()')+btn('Skip to report','phase=6;render()')+link(0):report(m)+link(1)+link(0))}
 case 6:return activity()+grid(sites.map((s,i)=>card('Level '+g.site[i],s,effects[i]+(g.site[i]<5?orderButton('upgrade',i,'sites['+i+']'):''))))+'<h2>Personnel</h2>'+grid(departments.map((s,i)=>card(g.xp[i]+' XP',s,g.staff[i]+' staff • '+money(g.staff[i]*.01)+'/mo<br>'+btn('−','act(g.staff['+i+']--)','',g.staff[i]<=1)+btn('+','act(g.staff['+i+']++)','',g.staff[i]>=15))))
 case 7:return '<p>Deploy a satellite to enter commercial services. Operating expenses consume 22% of sales.</p>'+grid(ventures.map(([s,t,c,r],i)=>card(g.biz.includes(i)?'Operational':'Investment',s,tech[t][0]+(['','','',' + Orbital Infrastructure facility',' + crew flight',' + lunar landing'][i])+'<p>'+money(r)+'/month</p>'+ (g.biz.includes(i)?'✓ Active':btn('Fund '+money(c),'act(invest('+i+'))')))))+'<h2>Competition</h2>'+grid(g.rivals.map(([c,r,t,n],i)=>card('Rival / '+i,rivals[i],money(c)+' · Rep '+Math.floor(r)+' · Tech '+t.toFixed(1)+' · '+n+' flights')))
 case 8:return stats({Cash:money(g.cash),Valuation:money(valuation()),Sales:money(g.revenue),Overhead:money(overhead()),'Monthly sales':money(income()),Debt:money(g.loan)})+card('36 months • 0.6% monthly before administration savings','Credit facility',g.loan?money(g.payment)+' principal per month plus interest':btn('Borrow '+money(Math.min(150,5+g.rep*.5+g.revenue*.04)),'act(borrow())'))+(g.cash<0?'Sell idle vehicles or reduce staffing. '+link(4)+link(6):'')+g.ledger.slice(0,150).map(([d,s,n,c])=>'<div class="strip line"><code>'+date(d)+'</code> '+esc(s)+' <b class='+(n<0?'bad':'ok')+'>'+money(n)+'</b> Balance '+money(c)+'</div>').join('')
 case 9:return '<div class=crt>EARTH / CISLUNAR SPACE<svg viewBox="0 0 500 180" fill="none" stroke="currentColor"><circle cx="100" cy="90" r="35" fill="#48705c"/><circle cx="100" cy="90" r="57"/><circle cx="100" cy="90" r="78"/><path d="M100 33 Q320 -20 421 90" stroke-dasharray="4 4"/><circle cx="421" cy="90" r="22" fill="#98b6a0"/></svg></div>'+grid(places.map((s,i)=>card(i?'Destination 0'+i:'Home',s,(i?'Payload factor '+[0,100,100,80,38,50,22,10][i]+'% • ':'')+g.reports.filter(m=>m.success&&m.z==i).length+' deliveries')))+'<p>Beyond v1 • Locked — Mars, Venus, near-Earth asteroids, asteroid belt, Jupiter, Saturn, outer planets and nearby stars.</p>'
 case 10:return card('Milestones',Object.keys(g.awards).length+' / '+goals.length,goals.map((s,i)=>'<div class=line>'+(g.awards[i]?'★ '+date(g.awards[i]):'○')+' '+s+'</div>').join(''))+grid(g.reports.map((m,i)=>report(m).replace('</article>',btn('Replay','watch(g.reports['+i+'])')+'</article>')))+logs(100)
 case 11:return card('Slot '+(slot+1),'Company files',btn('Save','save();modal(\'Saved locally\')')+btn('Load / import','slotsMenu()')+btn('Export JSON','exportSave()')+btn('Reset','createForm(slot)')+btn('Title','mode=\'title\';render()'))+card('Operations','Policies',toggles()+input('Minimum reserve ($M)','g.reserve',g.reserve)+ (g.site[0]<2?'Upgrade headquarters to level 2 for automatic bidding.':btn('Auto bid '+(g.auto?'ON':'OFF'),'g.auto=!g.auto;act()')+[['profit','Minimum profit ($M)'],['chance','Minimum reliability %'],['complexity','Maximum destination number'],['buffer','Deadline buffer (days)'],['max','Contract limit']].map(([k,s])=>input(s,'g.'+k,g[k])).join('')))
 }}
function sell(i){let v=g.fleet[i];if(v.state=='Ready'&&confirm('Sell this vehicle?')){v.state='Sold';post('Asset sale',g.designs[v.i].cost*.2);act()}}
function toggles(){return ['watch','repair','tutorial','pause'].map((k,i)=>btn(['Watch flights','Auto service','Hints','Pause on projects & flights'][i]+' '+(g[k]?'ON':'OFF'),'g.'+k+'=!g.'+k+';act()')).join('')}
function render(){
 if(mode=='title'){
 root.innerHTML='<section class=cover><div class=poster><div><small>Independent spaceflight • Series 01</small><h1>Frontier<br><em>Aerospace</em></h1><p>Company management simulator  /  V1.0</p>'+btn('Continue →','loadSlot(slot)','',!slotsData['s'+slot])+btn('New company','slotsMenu(true)','primary')+btn('Load game','slotsMenu()')+btn('Settings','preferences()')+'</div>'+art()+'</div></section>';return}
 let nav=i=>btn('<b>'+String(i+1).padStart(2,'0')+'</b>'+screens[i]+(i==2&&g.active.length?' ('+g.active.length+')':''),'go('+i+')',page==i?'on':'')
 root.innerHTML='<header><b>'+mark(g.logo)+' '+esc(g.name)+'</b><time>'+date(g.day)+'</time><b>'+money(g.cash)+'</b><div>'+[0,1,10,100,1000].map(n=>btn(n?n+'×':'Ⅱ','speed='+n+';render()',speed==n?'on':'')).join('')+btn('+1d','tick(1)')+btn('+7d','tick(7)')+btn('Next event','tick(365,true)')+'</div></header><nav>'+screens.map((_,i)=>nav(i)).join('')+'</nav><main><small>FA / Division '+String(page+1).padStart(2,'0')+' &nbsp; • &nbsp; '+(speed?'Running':'Paused')+'</small><h1>'+screens[page]+'</h1>'+(notice?'<div class=warn>'+notice+'</div>':'')+(g.cash<g.reserve?'<div class=warn>Low cash • Automatic spending suspended. '+link(8)+'</div>':'')+view()+'</main><footer>'+['HQ','Contracts','Missions','Research','Vehicles'].map((s,i)=>btn(s,'go('+i+')',page==i?'on':'')).join('')+btn('More','more()')+'</footer>'
 root.style.setProperty('--rust',g.color)
}
function more(){modal('<h2>Divisions</h2>'+screens.map((_,i)=>link(i)).join(''))}
function preferences(){modal('<h2>Settings</h2>'+btn('Toggle reduced motion','localStorage.reduce=localStorage.reduce==1?0:1;preferences()')+' Motion '+(localStorage.reduce==1?'reduced':'normal')+'<p>Flight playback and automation can be adjusted in your company settings.</p>')}
let elapsed=0
setInterval(()=>{if(speed&&!document.hidden&&!["INPUT","SELECT"].includes(document.activeElement?.tagName)&&!popup.open){elapsed+=speed/40;if(elapsed>=1){tick(Math.floor(elapsed));elapsed%=1}}},250)
onhashchange=()=>{let i=+location.hash.split('-')[1];if(mode=='play'&&screens[i]&&page!=i){page=i;speed=0;render()}}
async function init(){
 slot=Number(localStorage.frontierLast)||0
 try{db=await new Promise((res,rej)=>{let r=indexedDB.open('frontier-aero',1);r.onupgradeneeded=()=>r.result.createObjectStore('saves');r.onsuccess=()=>res(r.result);r.onerror=rej})
 await new Promise(res=>{let r=db.transaction('saves').objectStore('saves').openCursor();r.onsuccess=()=>{let c=r.result;if(c){slotsData[c.key]=c.value;c.continue()}else res()}})
 }catch{for(let i=0;i<3;i++)for(let k of ['s'+i,'s'+i+'b'])slotsData[k]=localStorage.getItem('frontier'+k)}
 render()
 let i=+location.hash.split('-')[1];if(screens[i]&&slotsData['s'+slot]){loadSlot(slot);go(i)}
 if('serviceWorker'in navigator&&location.protocol!='file:')navigator.serviceWorker.register('./sw.js')
}
init()