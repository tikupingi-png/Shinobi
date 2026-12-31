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
  await p.evaluate(()=>{
    ShinobiLife.newLife({name:'Hinoki',clan:'clan_uchiha',sex:'m',by:57,village:'village_konoha'});
    let s=ShinobiLife.state();Object.assign(s,{age:11,rank:'jonin',level:51,cc:{pair:'fugaku_mikoto'},autoCombat:false});
    if(!Letters.offer())throw Error('Missing ANBU question');
    ev('modalQ=[];modalOn=false');
    const team=n=>Array.from({length:6},(_,i)=>({gen:1,n:n+i,tier:'C',pl:40,v:'village_iwa'}));
    Field.start({title:'Hill',us:team('Leaf').slice(1),them:team('Stone'),lethal:false});
  });
  const click=async selector=>p.locator('.sf '+selector).first().click();
  assert.equal(await p.locator('.sf [data-unit]').count(),12);
  await click('[data-letters]');await p.locator('dialog [data-letter]').first().click();
  if(await p.locator('dialog[open]').count())await p.locator('dialog[open] [data-close]').click();
  assert.match(await p.locator('.sf header').innerText(),/Round 1/);
  await click('[data-unit="8"]');await click('[data-unit="1"]');await click('[data-order="clear"]');
  await click('[data-lane="1"]');
  assert.ok(await p.locator('.sf').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().right<=390));
  await click('[data-go]');await p.waitForSelector('.sf [data-exit]');await click('[data-exit]');
  assert.equal(await p.locator('.sf').count(),0);
  for(let i=0;i<5&&await p.locator('#modal.on').count();i++)await p.locator('#mbox [data-i]').last().click();
  await p.evaluate(()=>{ShinobiLife.setTab('people')});
  await p.locator('[data-section="connections"]').click();
  await p.locator('[data-crow]').first().click();
  await p.waitForSelector('#mbox [data-i]');
  assert.match(await p.locator('#mbox').innerText(),/Two Children/);
  assert.ok(await p.locator('#mbox').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  assert.deepEqual(errors,[]);console.log('390px 6v6 targeting, ordering, movement, next round and retreat passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
