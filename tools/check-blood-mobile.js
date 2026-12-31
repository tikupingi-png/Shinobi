const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8').replace('ENGINE.seal();','window.ev=x=>eval(x);ENGINE.seal();');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(String(e)));
  p.setDefaultTimeout(7500);
  await p.route('**/*',r=>{
    const f=new URL(r.request().url()).pathname.slice(1);
    if(!f)return r.fulfill({body:html,contentType:'text/html'});
    if(f.startsWith('quests/')&&fs.existsSync(f))return r.fulfill({path:f});
    return r.abort();
  });
  await p.addInitScript(()=>localStorage.setItem('shindai.intro','off'));
  await p.goto('http://127.0.0.1:8000/',{timeout:30000});
  await p.click('#c-go');
  await p.evaluate(()=>{let s=ShinobiLife.state();Object.assign(s,{age:21,rank:'jonin',level:51,tp:4,clan:'clan_senju',kg:{kg_typhoon_release:{stage:3,mastery:70}}});ShinobiLife.setTab('skills')});
  const settle=async()=>{for(let i=0;i<5&&await p.locator('#modal.on').count();i++){
    const choices=p.locator('#mbox button');await choices.last().click();
  }};
  const click=async selector=>p.locator(selector).first().click();
  for(const tab of ['skills','blood']){
   await p.evaluate(t=>ShinobiLife.setTab(t),tab);
   await settle();if(tab==='blood')await click('button[data-cg=blood]');await click('.bp>summary');await click('.bp-book>summary');
   assert.ok(await p.locator('.bp').evaluate(e=>e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().right<=390));
   if(tab==='skills'){
     await click('[data-drill]');await settle();await click('[data-drill]');
     assert.ok(await p.evaluate(()=>Paths.ready('kg_typhoon_release',1)));
   }
   await settle();await click('[data-preview]');await p.waitForTimeout(2500);
   await p.evaluate(()=>window.EYEFX?.stop?.());
  }
  assert.deepEqual(errors,[]);console.log('390px paths, training and replay passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
