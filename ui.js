const logs=n=>g.log.slice(0,n).map(([d,s])=>'<div class=line><code>'+date(d)+'</code> '+esc(s)+'</div>').join('')
const screens=['Headquarters','Operations','Operations','Development','Development','Mission Control','Infrastructure','Frontier','Finance','Frontier','Archives','Settings']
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
 try{restore(slotsData['s'+i+(backup?'b':'')]);slot=i;mode='play';flight=null;lastSummary=notice='';popup.close();go(0)}catch{alert('Unable to read this save. Try the backup.')}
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
const sections=['Headquarters','Operations','Development','Infrastructure','Frontier'],routes=[0,1,3,6,9]
const fold=(name,body,open=false)=>'<details '+(open?'open':'')+'><summary>'+name+'</summary>'+body+'</details>'
let sortBy=0,positions={},expanded={},lastSummary='',reg,rate=10
function go(i){
 if(i===5)i=1
 if(i===2)i=1
 if(i===4)i=3
 if(i===7)i=9
 remember();positions[page]=typeof scrollY=='number'?scrollY:0
 page=i;speed=0;popup.close();location.hash='screen-'+i;notice='';render();scrollTo(0,positions[i]||0)
}
function act(ok=true,msg='Changes saved'){
 speed=0;notice=ok===false?'Action unavailable. Check capacity, prerequisites and funds.':msg
 save();render()
}
function purchase(t,i,p,name){
 let [cost]=quote(t,i,p)
 if(cost>=5&&!confirm('Commit '+money(cost)+' to '+name+'?'))return
 let ok=order(t,i,p,name)
 if(ok&&t=='research')g.queue=g.queue.filter(x=>x!=i)
 popup.close();act(ok,name+' started • '+money(cost))
}
function tick(n,next=false){
 if(popup.open||mode!='play')return
 let r=advance(n,next),items=g.reports.slice(0,g.reports.length-r.count)
 if(r.stop||next)speed=0
 if(r.summary.length||!speed)lastSummary='Day +'+(g.day-r.startDay)+' • '+(r.summary.slice(-3).join(' / ')||'Operations in progress')+(r.summary.length>3?' • '+r.summary.length+' events':'')
 notice='';save();render()
 if(items.length==1&&g.watch&&!items[0].approved&&localStorage.reduce!=1&&items[0].model)watch(items[0])
 else if(items.length&&!speed)modal(items.slice(0,3).map(result).join('')+nextOffer())
}
function watch(m){
 speed=0;flight=m;phase=flightFrames=0;playback=1;clearInterval(timer)
 modal(control())
 timer=setInterval(()=>{
 if(!popup.open||!popup.querySelector('.crt')||phase>=6){clearInterval(timer);return}
 if((flightFrames+=playback)>=10){flightFrames=0;phase++;popup.innerHTML=control()+btn('Return to operations','closeBox()')}
 },250)
}
function control(){
 let m=flight,p=phase
 let calls=['Guidance internal','Cleared for liftoff','Peak dynamic pressure',m.z==1?'Coasting':'Stage separation',m.z>=6?'Lunar transfer':m.z==1?'Apogee':'Orbit insertion',m.z==7?'Powered descent':'Payload sequence',m.result]
 return p>=6?result(m)+nextOffer():'<div class=crt>● FLIGHT '+m.id+' / REPLAY<h2>'+esc(m.name)+'</h2><strong>T+'+String(p*15).padStart(3,'0')+' s</strong> · '+m.pay+' kg'+art(p)+'<progress max=6 value='+p+'></progress>'+calls[p]+'</div>'+btn('5×','playback=5')+btn('Results','phase=6;popup.innerHTML=control()+btn(\'Close\',\'closeBox()\')')
}
function result(m){
 return (Object.values(g.awards).includes(m.day)?'<div class=ribbon>★ COMPANY MILESTONE</div>':'')+report(m)+(m.model?btn('Watch launch','watch(g.reports.find(m=>m.id=='+m.id+'))'):'')
}
const offers=()=>g.market.map(m=>({m,a:plan(m)})).sort((x,y)=>Number(!!y.a)-Number(!!x.a)||(sortBy==1?x.m.due-y.m.due:sortBy==2?y.m.fee-x.m.fee:(y.a?.net||0)-(x.a?.net||0)))
function nextOffer(){let x=offers().find(x=>x.a&&x.a.net>0);return x?btn('Review '+esc(x.m.name),'preview('+x.m.id+')','primary'):btn('View opportunities','go(1)')}
const mission=id=>[...g.active,...g.market].find(m=>m.id==id)
function requirement(i){
 let missing=needs[i].find(j=>!has(j))
 if(missing!=null)return '<p>Needs '+tech[missing][0]+'</p>'+requirement(missing)
 return tech[i][0]+orderButton('research',i,'tech['+i+'][0]')
}
function remedy(m){
 let i=g.designs.findIndex(d=>fit(m,d)&&level[d.c]<=g.site[4])
 if(i>=0){
 let w=g.work.find(w=>w.t=='build'&&w.i==i||w.t=='repair'&&g.fleet[w.i].i==i)
 let v=g.fleet.findIndex(v=>v.i==i&&v.state=='Service')
 return '<p>'+esc(g.designs[i].name)+(w?' available '+date(w.end):' • check inventory')+'</p>'+(v>=0?orderButton('repair',v,"'Refit'"):'')+orderButton('build',i,'g.designs['+i+'].name')
 }
 let c=kg.findIndex((payload,c)=>fit(m,{payload,c}))
 if(c<0)return 'Requires improved payload performance.'
 let j=requires[c].find(j=>!has(j))
 return '<p>'+classes[c]+' required • plant & pad L'+level[c]+'</p>'+(j!=null?requirement(j):'')+[2,4].filter(k=>g.site[k]<level[c]).map(k=>'<p>'+sites[k]+'</p>'+orderButton('upgrade',k,'sites['+k+']')).join('')+(g.designs.some(d=>fit(m,d))?'':orderButton('design',c,'classes['+c+']'))
}
function statusOf(m,a){
 if(m.end)return m.delay?'Weather hold':'Preparing'
 if(!a){
 if(g.designs.some(d=>fit(m,d)&&level[d.c]>g.site[4]))return 'Facility upgrade required'
 let c=kg.findIndex((payload,c)=>fit(m,{payload,c}))
 if(c>=0&&!ready(requires[c]))return 'Research required'
 return g.fleet.some(v=>v.state=='Ready'&&fit(m,g.designs[v.i]))?'High-risk deadline':'Vehicle required'
 }
 return busy()>=slots()?'Launch slots full':g.cash<a.cost?'Financing required':a.end+3>m.due?'High-risk deadline':'Ready to execute'
}
function preview(id,k=-1){
 let m=mission(id);if(!m)return
 let options=candidates(m),a=m.end?m:k<0?options[0]:options.find(x=>x.k==k),signed=g.active.includes(m)
 let body='<p>'+places[m.z]+' · '+m.pay+' kg · due '+date(m.due)+'</p>'
 if(a){
 body+='<h2>'+esc(a.model)+' #'+a.serial+'</h2>Launch complex L'+g.site[4]+' · '+(a.end-g.day)+'d to launch & delivery '+date(a.end)+'<p>Reliability '+a.chance.toFixed(1)+'% • '+(m.due-a.end)+'d margin for weather</p>'+stats({Payment:money(m.fee),Launch:money(a.cost),'Vehicle + service':money(m.fee-a.net-a.cost),Profit:money(a.net)})
 if(!m.end){
 body+=fold('Advanced • vehicle override',options.map(o=>btn(esc(o.model)+' #'+o.serial+' · '+money(o.net),'preview('+id+','+o.k+')',o.k==a.k?'primary':'')).join(''))
 if(busy()<slots()&&a.cost<=g.cash)body+=btn(signed?'Approve & schedule':'Accept & schedule','commitFlight('+id+','+a.k+')','primary')
 else if(busy()>=slots())body+='Next slot '+date(Math.min(...g.active.filter(x=>x.end).map(x=>x.end)))
 }else body+=btn('Next event','closeBox();tick(1,true)','primary')
 }else body+=remedy(m)+'<p>Offers expire independently of project completion.</p>'
 if(signed&&!m.end)body+=btn(m.approved?'Cancel automatic approval':'Approve when ready • respect reserve','closeBox();mission('+id+').approved=!mission('+id+').approved;act()')
 if(!a||g.cash<a.cost)body+=link(8)
 modal(card(statusOf(m,a),esc(m.name),body))
}
function commitFlight(id,k){
 let m=mission(id),a=candidates(m).find(x=>x.k==k)
 if(a&&(a.cost>=5||a.net<0||g.cash-a.cost<g.reserve)&&!confirm('Authorize '+money(a.cost)+' launch expense with estimated profit '+money(a.net)+'?'))return
 popup.close();act(approve(m,k),'Scheduled • '+m.name+' / '+date(m.end))
}
function offerCard(m){
 let a=m.end?m:plan(m)
 return card(esc(m.client)+' / '+places[m.z],esc(m.name),'<strong>'+money(m.fee)+'</strong> · '+(a?money(a.net)+' est. profit':'Plan pending')+'<p>Due '+date(m.due)+(m.end?' · launch in '+(m.end-g.day)+'d':g.market.includes(m)?' · offer '+(m.expires-g.day)+'d':'')+'</p>'+(m.end?progressBar(m):'')+'<div class=strip><b class='+(a?'ok':'bad')+'>'+statusOf(m,a)+'</b>'+btn(m.end?'Details':'Review','preview('+m.id+')',a?'primary':'')+'</div>')
}
function progressBar(w){return '<progress max="'+(w.end-(w.start||g.day))+'" value="'+(g.day-(w.start||g.day))+'"></progress>'}
function eventDetail(id){
 if(id>0)return preview(id)
 if(id===0)return go(8)
 let w=g.work[-1-id]
 modal(card(w.t,esc(w.name),progressBar(w)+'Due '+date(w.end)+' · '+(w.end-g.day)+'d remaining'))
}
function scheduleList(limit=1000){
 return timeline().slice(0,limit).map(row=>btn('<time>'+date(row.at)+' · '+(row.at-g.day)+'d</time><span>'+esc(row.name)+'</span><small>'+row.type+' / scheduled ›</small>','eventDetail('+row.id+')','event')).join('')
}
function operations(){
 return (g.active.length?grid(g.active.map(offerCard)):'')+fold('Flight schedule & company timeline',scheduleList())+
 '<div class=strip><h2>Contract desk</h2>'+select('sort',['Best profit','Deadline','Highest payment','Compatible only'],sortBy,'sortBy=+this.value;render()')+'</div>'+
 fold('Planner • '+policies[g.policy],select('policy',policies,g.policy,'act(g.policy=+this.value)'))+
 (offers().some(x=>sortBy!=3||x.a)?grid(offers().filter(x=>sortBy!=3||x.a).map(x=>offerCard(x.m))):'No matching offers. Check the timeline for vehicle returns.')+
 fold('Mission reports · '+g.reports.length,g.reports.slice(0,10).map(result).join('')+link(10))
}
function report(m){return card('Flight '+m.id+' / '+date(m.day),esc(m.name)+' • '+m.result,`<p>${places[m.z]} · ${m.pay} kg · ${esc(m.model||'Unassigned')} #${m.serial||'—'} · ${m.recovery}</p>Reputation ${m.change>0?"+":""}${m.change??0} · Flight XP +${Number(m.success)}${m.delay?" · Weather hold +3d":""}<br>Payment ${money(m.paid)}<br>Operations ${money(m.cost||0)}<br>Vehicle & service ${money(m.charge)}<p><strong>Net ${money(m.profit)}</strong></p>`+Object.keys(g.awards).filter(i=>g.awards[i]==m.day).map(i=>'★ '+goals[i]).join('<br>'))}
function orderButton(t,i,name,p=0){
 let [cost,time,ok]=quote(t,i,p),full=working(t)>=capacity(t)
 return '<p>'+money(cost)+' • '+time+' days</p>'+btn(working(t,i)&&t!='build'?'Under way':!ok?'Locked':full?'At capacity':cost>g.cash?'Insufficient funds':t.toUpperCase(),`purchase('${t}',${i},${p},${name})`,'primary',!ok||full||cost>g.cash)
}
const link=i=>btn(screens[i],'go('+i+')')
function input(label,k,value,max=10000){return '<label>'+label+'<input type=number min=0 max='+max+' step=any value="'+value+'" onchange="if(this.checkValidity())act('+k+'=+this.value)"></label>'}
let cls=1,priority=0
function program(){return card('New program','Commission vehicle family',select('class',classes,cls,'cls=+this.value;render()')+select('priority',priorities,priority,'priority=+this.value;render()')+`<input id=model maxlength=25 aria-label="Family name" value="${['Swift','Pioneer','Vector','Horizon','Titan','Odyssey'][cls]}"><p>${kg[cls]} kg base · plant & pad L${level[cls]} · ${requires[cls].map(i=>tech[i][0]).join(', ')}<br>${!cls||has(13)?'Recoverable':'Expendable • research Booster recovery before design for reuse'}</p>`+orderButton('design',cls,"clean(val('model'))||classes[cls]",priority))}
function facilities(){return grid(sites.map((s,i)=>card('Level '+g.site[i],s,effects[i]+(g.site[i]<5?orderButton('upgrade',i,'sites['+i+']'):''))))+'<h2>Personnel</h2>'+grid(departments.map((s,i)=>card(g.xp[i]+' XP',s,g.staff[i]+' staff • '+money(g.staff[i]*.01)+'/mo<br>'+btn('−','act(g.staff['+i+']--)','',g.staff[i]<=1)+btn('+','act(g.staff['+i+']++)','',g.staff[i]>=15))))
 }
function business(){return '<p>Deploy a satellite to enter commercial services. Operating expenses consume 22% of sales.</p>'+grid(ventures.map(([s,t,c,r],i)=>card(g.biz.includes(i)?'Operational':'Investment',s,tech[t][0]+(['','','',' + Orbital Infrastructure facility',' + crew flight',' + lunar landing'][i])+'<p>'+money(r)+'/month</p>'+ (g.biz.includes(i)?'✓ Active':btn('Fund '+money(c),'if(confirm(\'Fund service?\'))act(invest('+i+'))')))))+'<h2>Competition</h2>'+grid(g.rivals.map(([c,r,t,n],i)=>card('Rival / '+i,rivals[i],money(c)+' · Rep '+Math.floor(r)+' · Tech '+t.toFixed(1)+' · '+n+' flights')))
 }
function chart(){return '<div class=crt>EARTH / CISLUNAR SPACE<svg viewBox="0 0 500 180" fill="none" stroke="currentColor"><circle cx="100" cy="90" r="35" fill="#48705c"/><circle cx="100" cy="90" r="57"/><circle cx="100" cy="90" r="78"/><path d="M100 33 Q320 -20 421 90" stroke-dasharray="4 4"/><circle cx="421" cy="90" r="22" fill="#98b6a0"/></svg></div>'+grid(places.map((s,i)=>card(i?'Destination 0'+i:'Home',s,(i?'Payload factor '+[0,100,100,80,38,50,22,10][i]+'% • ':'')+g.reports.filter(m=>m.success&&m.z==i).length+' deliveries')))+'<p>Beyond v1 • Locked — Mars, Venus, near-Earth asteroids, asteroid belt, Jupiter, Saturn, outer planets and nearby stars.</p>'
 }
function projects(){return g.work.map(w=>'<div class=line>'+esc(w.name)+' · '+w.t+' / '+(w.end-g.day)+'d'+progressBar(w)+'</div>').join('')||'No active projects.'}
function dashboard(){
 let signed=g.active.find(m=>!m.end),best=offers().find(x=>x.a&&x.a.net>0),low=g.designs.findIndex((d,i)=>recommended(i)>0),r=g.reports[0]
 let picks=[]
 if(signed)picks.push(offerCard(signed))
 if(busy()>=slots())picks.push(card('Flight line','All launch slots occupied','<p>Next flight in '+(Math.min(...g.active.filter(m=>m.end).map(m=>m.end))-g.day)+' days.</p>'+btn('Next event','tick(1,true)','primary')))
 else if(best)picks.push(offerCard(best.m))
 if(low>=0)picks.push(card('Inventory',esc(g.designs[low].name),'Shortfall of '+recommended(low)+' vehicles'+orderButton('build',low,'g.designs['+low+'].name')))
 let j=[7,17,13,1,30,31,2,3,8,9,10,11,18,22,23].find(i=>!has(i)&&ready(needs[i])&&!working('research',i)&&!g.queue.includes(i))
 if(j!=null&&working('research')<capacity('research'))picks.push(card('Research opportunity',tech[j][0],tech[j][1]+orderButton('research',j,'tech['+j+'][0]')))
 if(!picks.length)picks.push(card('Next event',esc(timeline()[0].name),'Due in '+(timeline()[0].at-g.day)+' days '+btn('Advance','tick(1,true)')))
 return (g.active.some(m=>m.due-g.day<=5)?'<div class=warn>Delivery due within five days '+link(1)+'</div>':'')+
 '<div class=strip><h2>Director’s desk</h2><small>'+esc(g.founder)+' / '+g.wins+' successful flights</small></div>'+grid(picks.slice(0,3))+
 (g.tutorial&&!g.reports.length?'<div class=warn>Review an offer, accept the plan and tap Next event. Service begins automatically above your reserve.</div>':'')+
 grid([card('01 / Next up','Operations',scheduleList(4)),card('02 / Programs','Work in progress',projects()+link(3))])+
 stats({Cash:money(g.cash),'Monthly margin':money(income()-overhead()),Reputation:g.rep+'/100',Milestones:Object.keys(g.awards).length+'/'+goals.length})+
 link(8)+link(10)+fold('Recent activity',logs(6)+(r?result(r):''),true)
}
function researchDesk(){
 let pick=kg.findIndex((payload,c)=>c&&ready(requires[c])&&level[c]<=g.site[2]&&!g.designs.some(d=>d.c==c)&&!working('design',c)&&g.market.some(m=>fit(m,{payload,c})&&!g.designs.some(d=>fit(m,d))))
 let item=i=>card(has(i)?'Complete':working('research',i)?'Researching':g.queue.includes(i)?'Queued':ready(needs[i])?'Available':'Locked',tech[i][0],tech[i][1]+'<p>Requires '+(needs[i].map(j=>tech[j][0]).join(', ')||'no prior research')+'</p>'+(has(i)?'':orderButton('research',i,'tech['+i+'][0]')+btn('Queue','act(g.queue.push('+i+'))','',g.queue.includes(i)||!!working('research',i)))+fold('Unlocks',needs.map((a,j)=>a.includes(i)?tech[j][0]:'').filter(Boolean).concat(requires.map((a,j)=>a.includes(i)?classes[j]:'').filter(Boolean)).join(' · ')||tech[i][1]))
 return (pick>=0?card('Recommended program',classes[pick],'Current offers exceed fleet capability. Your plant and technology support this class. '+btn('Configure','cls='+pick+';render()')):'')+
 fold('Commission or upgrade a vehicle family',program(),pick>=0||!!has(7))+
 fold('Programs & queue · '+g.queue.length,projects()+g.queue.map((i,k)=>btn(tech[i][0]+' ×','act(g.queue.splice('+k+',1))')).join(''),true)+
 ['Propulsion','Flight systems','Reusability','Spacecraft','Manufacturing','Infrastructure'].map((s,b)=>fold(s+' · '+tech.slice(b*6,b*6+6).filter((_,k)=>has(b*6+k)).length+'/6',grid(tech.slice(b*6,b*6+6).map((_,k)=>item(b*6+k))),b==1&&!has(7))).join('')
}
function infrastructure(){
 let count=s=>g.fleet.filter(v=>v.state==s).length
 let limit=busy()>=slots()?g.site[4]<=g.site[5]?4:5:working('build')>=capacity('build')?2:working('repair')>=capacity('repair')?6:working('research')>=capacity('research')?1:-1
 return stats({Ready:count('Ready'),Reserved:count('Assigned'),Refitting:count('Refitting'),Manufacturing:working('build')+'/'+capacity('build'),Research:working('research')+'/'+capacity('research'),Launch:busy()+'/'+slots()})+
 (limit>=0?card('Capacity constraint',sites[limit]+' full',effects[limit]+(g.site[limit]<5?orderButton('upgrade',limit,'sites['+limit+']'):'')):'')+
 fold('Assignments & projects',g.active.filter(m=>m.end).map(m=>'#'+m.serial+' · '+esc(m.name)+' · '+date(m.end)).join('<br>')+projects())+
 grid(g.designs.map((d,i)=>{
 let stock=g.fleet.filter(v=>v.i==i),history=g.reports.filter(m=>stock.some(v=>v.id==m.serial))
 return card(classes[d.c]+' / Mk '+d.gen,esc(d.name),'<strong>'+stock.filter(v=>v.state=='Ready').length+' ready</strong> · '+d.payload+' kg<p>'+(d.reuse?'Reusable':'Expendable')+' · '+(history.length?Math.round(100*history.filter(m=>m.success).length/history.length)+'% delivered':'Untested')+' · '+money(d.cost*(.21-.03*has(4)-.02*has(9)))+' base ops</p>Suggested builds '+recommended(i)+' · '+working('build',i)+' underway'+orderButton('build',i,'g.designs['+i+'].name')+fold('Inventory & records',input('Maintain quantity','g.designs['+i+'].target',d.target,50)+priorities[d.p]+' · '+history.length+' missions · '+money(sum(history.map(m=>m.profit)))+' net<p>'+(d.born?date(d.born)+' · '+d.snapshot.map(k=>tech[k][0]).join(', '):'Legacy family')+'</p>'+stock.map(v=>'<div class=line>#'+v.id+' · '+v.state+' · '+v.uses+' flights '+(v.state=='Ready'?btn('Sell '+money(d.cost*.2),'sell('+g.fleet.indexOf(v)+')'):v.state=='Service'?orderButton('repair',g.fleet.indexOf(v),"'Service'"):'')+'</div>').join('')))
 }))+fold('Facilities & personnel',facilities())
}
function view(){
 switch(page){
 case 0:return dashboard()
 case 1:return operations()
 case 3:return researchDesk()
 case 6:return infrastructure()
 case 9:return card('Campaign objective',g.awards[14]?'Lunar delivery achieved':g.awards[4]?'Deliver lunar cargo':'Establish orbital service','Owned assets • '+(g.biz.map(i=>ventures[i][0]).join(', ')||'None yet'))+fold('Destinations & future exploration',chart(),true)+fold('Commercial services & competition',business())
case 8:return stats({Cash:money(g.cash),Valuation:money(valuation()),Sales:money(g.revenue),Overhead:money(overhead()),'Monthly sales':money(income()),Debt:money(g.loan)})+card('36 months • 0.6% monthly before administration savings','Credit facility',g.loan?money(g.payment)+' principal per month plus interest':btn('Borrow '+money(Math.min(150,5+g.rep*.5+g.revenue*.04)),'act(borrow())'))+(g.cash<0?'Sell idle vehicles or reduce staffing. '+link(4)+link(6):'')+g.ledger.slice(0,150).map(([d,s,n,c])=>'<div class="strip line"><code>'+date(d)+'</code> '+esc(s)+' <b class='+(n<0?'bad':'ok')+'>'+money(n)+'</b> Balance '+money(c)+'</div>').join('')
 case 10:return card('Milestones',Object.keys(g.awards).length+' / '+goals.length,goals.map((s,i)=>'<div class=line>'+(g.awards[i]?'★ '+date(g.awards[i]):'○')+' '+s+'</div>').join(''))+grid(g.reports.map((m,i)=>report(m).replace('</article>',btn('Replay','watch(g.reports['+i+'])')+'</article>')))+logs(100)
 case 11:return card('Slot '+(slot+1),'Company files',btn('Save','save();modal(\'Saved locally\')')+btn('Load / import','slotsMenu()')+btn('Export JSON','exportSave()')+btn('Reset','createForm(slot)')+btn('Title','mode=\'title\';render()'))+card('Operations','Policies',toggles()+input('Minimum reserve ($M)','g.reserve',g.reserve)+ (g.site[0]<2?'Upgrade headquarters to level 2 for automatic bidding.':btn('Auto bid '+(g.auto?'ON':'OFF'),'g.auto=!g.auto;act()')+[['profit','Minimum profit ($M)'],['chance','Minimum reliability %'],['complexity','Maximum destination number'],['buffer','Deadline buffer (days)'],['max','Contract limit']].map(([k,s])=>input(s,'g.'+k,g[k])).join('')))
 }}
function sell(i){let v=g.fleet[i];if(v.state=='Ready'&&confirm('Sell this vehicle?')){v.state='Sold';post('Asset sale',g.designs[v.i].cost*.2);act()}}
function toggles(){
 return ['watch','repair','tutorial'].map((k,i)=>btn(['Watch flights','Auto service','Hints'][i]+' '+(g[k]?'ON':'OFF'),'g.'+k+'=!g.'+k+';act()')).join('')+fold('Automatic pauses',Object.keys(g.events).map(k=>btn(k+' '+(g.events[k]?'ON':'OFF'),"g.events['"+k+"']=!g.events['"+k+"'];act()")).join(''))
}
function remember(){
 if(typeof document=='undefined')return
 expanded[page]=Array.from(root.querySelectorAll('details')).map(d=>d.open)
}
function installUpdate(){save();if(reg?.waiting)reg.waiting.postMessage('activate');else location.reload()}
function render(){
 if(root.dataset?.screen==String(page))remember()
 if(mode=='title'){
 root.innerHTML='<section class=cover><div class=poster><div><small>Independent spaceflight • Series 01</small><h1>Frontier<br><em>Aerospace</em></h1><p>Company management simulator  /  V1.1.0</p>'+btn('Continue →','loadSlot(slot)','',!slotsData['s'+slot])+btn('New company','slotsMenu(true)','primary')+btn('Load game','slotsMenu()')+btn('Settings','preferences()')+'</div>'+art()+'</div></section>';return}

 let nav=(i,mobile=false)=>btn(mobile?['HQ','Operations','Develop','Facilities','Frontier'][routes.indexOf(i)]:screens[i],'go('+i+')',page==i?'on':'')
 let body=view()
 root.innerHTML='<header><b>'+mark(g.logo)+' '+esc(g.name)+'</b><time>'+date(g.day)+'</time><b>'+money(g.cash)+'</b>'+btn('Menu','more()')+'<div class=clock>'+btn(speed?'Pause':'Play','speed=speed?0:rate;render()','on')+select('rate',['1×','10×','100×','1000×'],[1,10,100,1000].indexOf(rate),'rate=10**(+this.value);if(speed)speed=rate;this.blur()')+btn('+1d','speed=0;tick(1)')+btn('+7d','speed=0;tick(7)')+btn('Next event','speed=0;tick(1,true)')+'</div></header><nav>'+routes.map(i=>nav(i)).join('')+'</nav><main><div class=strip><h1>'+screens[page]+'</h1><small>FA / 1.1.0 · '+(speed?'Running':'Paused')+'</small></div>'+
 (reg?.waiting?btn('Save & update','installUpdate()','primary'):'')+(g.cash<g.reserve?'<div class=warn>Low reserves • automatic spending paused '+link(8)+'</div>':'')+
 '<div id=notice role=status>'+esc(notice||lastSummary)+'</div>'+body+'</main><footer>'+routes.map(i=>nav(i,true)).join('')+'</footer>'
 root.style.setProperty('--rust',g.color)
 if(root.dataset){root.dataset.screen=String(page);root.querySelectorAll('details').forEach((d,i)=>{if(expanded[page]?.[i]!=null)d.open=expanded[page][i]})}
}
function more(){modal('<h2>Company office</h2>'+[8,10,11].map(link).join('')+btn('Save files','slotsMenu()')+fold('Help','Review an offer in Operations and accept its plan. Next event jumps to the nearest work completion, flight or month end. Research Digital guidance and Satellite deployment, then commission Small Lift in Development and build it under Infrastructure. Upgrade HQ for automatic bids.')+fold('Changelog • 1.1.0','Five sections, one-step scheduling, shared timeline, configurable pauses and mobile layout.'))}
function preferences(){modal('<h2>Settings</h2>'+btn('Toggle reduced motion','localStorage.reduce=localStorage.reduce==1?0:1;preferences()')+' Motion '+(localStorage.reduce==1?'reduced':'normal')+'<p>Flight playback and automation can be adjusted in your company settings.</p>')}
let elapsed=0
setInterval(()=>{if(speed&&!document.hidden&&!["INPUT","SELECT"].includes(document.activeElement?.tagName)&&!popup.open){elapsed+=speed/40;if(elapsed>=1){tick(Math.floor(elapsed));elapsed%=1}}},250)
onhashchange=()=>{let i=+location.hash.split('-')[1];if(mode=='play'&&screens[i]&&page!=i)go(i)}
async function init(){
 slot=Number(localStorage.frontierLast)||0
 try{db=await new Promise((res,rej)=>{let r=indexedDB.open('frontier-aero',1);r.onupgradeneeded=()=>r.result.createObjectStore('saves');r.onsuccess=()=>res(r.result);r.onerror=rej})
 await new Promise(res=>{let r=db.transaction('saves').objectStore('saves').openCursor();r.onsuccess=()=>{let c=r.result;if(c){slotsData[c.key]=c.value;c.continue()}else res()}})
 }catch{for(let i=0;i<3;i++)for(let k of ['s'+i,'s'+i+'b'])slotsData[k]=localStorage.getItem('frontier'+k)}
 render()
 let i=+location.hash.split('-')[1];if(screens[i]&&slotsData['s'+slot]){loadSlot(slot);go(i)}
 if('serviceWorker'in navigator&&location.protocol!='file:'){
 reg=await navigator.serviceWorker.register('./sw.js')
 navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload())
 reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',()=>{if(reg.waiting)render()}))
 reg.update().catch(()=>{})
 }
}
init()