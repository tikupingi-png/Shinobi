const assert=require('node:assert/strict'),{chromium}=require('playwright');
const url=process.env.PREVIEW;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-webgl','--no-proxy-server']});
 try{
  for(const [width,height] of [[390,844],[834,1194]]){
   const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
   p.on('pageerror',err=>errors.push(err.message));
   p.setDefaultTimeout(14000);
   await p.goto(url);
   await p.waitForFunction(()=>document.querySelector('video').readyState>=1);
   const v=p.locator('video'),tabs=p.locator('nav button');
   assert.equal(await tabs.count(),6);
   await p.screenshot({path:process.env.OUT+'/review-'+width+'.png'});
   for(let i=0;i<6;i++){
     await tabs.nth(i).tap();
     const dur=[19.6,5.2,5.2,2.4,2.8,4][i];
     await p.waitForFunction(dur=>{
       const v=document.querySelector('video');return Math.abs(v.duration-dur)<.04&&v.currentTime>0&&!v.paused&&v.readyState>=2
     },dur);
     assert(await v.evaluate(v=>v.videoWidth===1080&&v.videoHeight===1920&&!v.error));
     await v.evaluate(v=>{v.pause();v.currentTime=v.duration*.65});
     await p.waitForFunction(()=>!document.querySelector('video').seeking);
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
     console.log(width,i,await v.evaluate(v=>[v.duration,v.currentTime]));
   }
   await tabs.nth(5).tap();
   await p.waitForFunction(()=>{let v=document.querySelector('video');return v.currentTime<.75&&!v.paused});
   assert.deepEqual(errors,[]);
   await p.close();
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
