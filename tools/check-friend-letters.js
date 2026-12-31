// Use the real page, real HTTP story packs and isolated saves.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const url=process.env.APP_URL||'http://127.0.0.1:3101/';
async function check(browser,width,height){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(12000);
  const errors=[],packs=new Set();
  page.on('pageerror',err=>errors.push(err.message));
  page.on('response',r=>{
    const f=new URL(r.url()).pathname;
    if(f.includes('/quests/')&&f.endsWith('.json')){
      if(!r.ok())errors.push(f+' '+r.status());
      else packs.add(f);
    }
  });
  await page.addInitScript(()=>localStorage.setItem('shindai.intro','off'));
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
  const tap=sel=>page.locator(sel).first().tap();
  await tap('#c-go');
  await page.evaluate(async()=>{
    ShinobiLife.newLife({name:'Nao',by:56,clan:'clan_nara',village:'village_konoha',sex:'f'});
    const s=ShinobiLife.state();
    Object.assign(s,{age:22,rank:'jonin',level:48,family:[],kids:[],partner:null,team:null,letters:null,npc:{}});
    WLEDGER.ensure(s);NPCSIM.ensure();
    s.npc.char_temari_kazekage={met:1,rel:86};
    Letters.year();await _QUESTS_API.loadAllPacks();
  });
  assert(packs.size>=24,'expected story packs');
  const dialog=page.locator('#private-letters');
  await tap('[data-t="people"]');
  await tap('[data-letters]');
  const text=await dialog.innerText();
  assert.match(text,/Turn the fan around/);assert.match(text,/Sunagakure/);
  const buttons=dialog.locator('[data-letter]');
  assert.equal(await buttons.count(),3);
  assert(await dialog.evaluate(el=>el.clientWidth>=280&&el.scrollWidth<=el.clientWidth+1));
  assert(await buttons.evaluateAll(els=>els.every(el=>el.offsetHeight>=44&&el.scrollWidth<=el.clientWidth+1)));
  await tap('#private-letters [data-close]');
  await tap('[data-t="life"]');
  await tap('[data-letters]');
  await buttons.first().tap();
  assert.match(await dialog.innerText(),/chickens back/);
  assert.equal(await buttons.count(),0);
  await tap('#private-letters [data-close]');
  await page.reload({waitUntil:'domcontentloaded',timeout:30000});
  await tap('[data-t="people"]');
  await tap('[data-letters]');
  await tap('#private-letters summary');
  assert.match(await dialog.innerText(),/Three quick snaps/);
  assert.equal(await page.evaluate(()=>ShinobiLife.state().letters.history.length),1);
  assert.deepEqual(errors,[]);
  console.log(width+'px · '+packs.size+' packs · defer, reply and reload passed');
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
  try{for(const dims of [[390,844],[834,1194]])await check(browser,...dims);}
  finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
