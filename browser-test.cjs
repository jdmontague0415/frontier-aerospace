const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {spawn}=require('node:child_process')
async function main(){
 const server=spawn(process.execPath,['serve.cjs'])
 let browser
 try{
 browser=await chromium.launch({channel:'chrome',headless:true})
 const p=await browser.newPage({viewport:{width:390,height:844}})
 p.on('pageerror',e=>{console.error(e);process.exitCode=1})
 p.setDefaultTimeout(7000)
 const click=name=>p.getByRole('button',{name,exact:true}).first().click()
 await p.goto('http://127.0.0.1:4178/frontier-aerospace/')
 await click('New company');await click('Use slot');await click('Launch company')
 await click('Operations');await click('Review');await click('Accept & schedule')
 await p.reload();await p.getByText('Preparing',{exact:true}).first().waitFor()
 await click('Next event');await click('Watch launch');await click('Results');await click('Close')
 const sizes=[[375,667],[390,844],[430,932],[768,1024],[1024,768],[1280,720],[1366,768],[1920,1080],[667,375],[1093,614],[911,512]]
 for(const [width,height] of sizes){
 await p.setViewportSize({width,height})
 const nav=p.locator(width<=1060?'footer button':'nav button')
 assert.equal(await nav.count(),5)
 for(let i=0;i<5;i++){
 await nav.nth(i).click()
 const actual=await p.evaluate(()=>document.documentElement.scrollWidth)
 assert(actual<=width,'overflow '+[width,height,i,actual])
 if(width===390||width===1366)await p.screenshot({path:'screen-'+width+'-'+i+'.png'})
 }
 console.log('Five screens fit',width,height)
 }
 await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 await p.context().setOffline(true);await p.reload()
 await p.getByRole('heading',{name:'Frontier',exact:true}).first().waitFor()
 console.log('Offline and persisted save passed')
 }finally{await browser?.close();server.kill()}
}
main().catch(e=>{console.error(e);process.exitCode=1})