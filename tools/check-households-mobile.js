const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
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
  const start=async(by,clan,cc,y)=>{
    await p.evaluate(async o=>{
      ShinobiLife.newLife(o);
      const s=ShinobiLife.state();s.age=o.y-o.by;for(const f of s.family)if(f.charId&&ShinobiLife.TL[f.charId])f.age=o.y-ShinobiLife.TL[f.charId][0];s.tp=8;s.rp=20;
      WLEDGER.ensure(s);await _QUESTS_API.loadAllPacks();
      FamilyLife.check();
    },{name:'Rei',by,clan,cc,y,sex:'m',village:'village_konoha'});
    await p.click('[data-t="people"]');
  };
  const button=text=>p.locator('#mbox button').filter({hasText:text}).first();
  const tap=async text=>{const el=button(text);await el.scrollIntoViewIfNeeded();
    const r=await el.boundingBox();assert(r.x>=0&&r.x+r.width<=391&&await el.evaluate(e=>e.scrollWidth<=e.clientWidth+1),text);await el.click();};
  const visit=async id=>p.locator('[data-house="'+id+'"]').first().click();
  await start(62,'clan_uchiha','fugaku_mikoto',69);
  const a='char_sasuke_uchiha',i='char_itachi_uchiha';
  await visit(a);await tap('A whole afternoon');await tap('Promise Sasuke');await tap('Continue');
  await visit(a);await tap('Train together ·');await visit(a);
  assert.match(await p.locator('#mbox').innerText(),/Kept in Year 69/);
  await tap('Close');await visit(i);await tap('The wrong hand');await tap('Mend the seam');await tap('Continue');
  await visit(i);await tap('The last lamp');await tap('Stand beside him');await tap('Continue');
  await p.evaluate(()=>{const s=ShinobiLife.state();s.health-=22;FamilyLife.check();});
  await tap('Let them help');await tap('Continue');
  assert.equal(await p.locator('#modal.on').count(),0);
  await p.reload({timeout:30000});
  assert(await p.evaluate(()=>FamilyLife.has('uWitness')));
  await start(-26,'clan_senju',null,-19);
  await visit('char_kawarama_senju');await tap('The underside');await tap('Mark a safe ring');
  if(await p.locator('#eyefx').count())await p.locator('#eyefx').click({force:true});
  await tap('Continue');
  assert.deepEqual(errors,[]);
  console.log('390px Uchiha, promise, training, memory, injury, reload and Senju visits passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
