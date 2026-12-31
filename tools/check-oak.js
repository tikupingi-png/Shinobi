const withPage=require('./cine-render');
const assert=require('node:assert/strict');
withPage(async p=>{
  await p.click('#c-go');
  const dialog=p.locator('#shindai-moment');
  await p.evaluate(()=>{
    const G=ShinobiLife;
    window.SL_AUTO=true;
    G.newLife({name:'Kiri',clan:'clanless',village:'village_konoha',sex:'f',by:46});
    const s=G.state();Object.assign(s,{age:20,rank:'chunin',level:30});
    window.SL_AUTO=false;
    const mount=ShindaiCinema.mount;
    window.cuts=[];
    ShindaiCinema.mount=(host,o,next)=>{
      cuts.push([o.kind,o.length]);return mount(host,o,next);
    };
  });
  const active=()=>p.evaluate(()=>JSON.stringify(CRISIS.active()));
  const cuts=()=>p.evaluate(()=>window.cuts);
  assert.deepEqual(await cuts(),[]);
  await p.evaluate(()=>{
    if(!CRISIS.start('procession')||!CRISIS.answer(null))throw Error('Could not decline the escort');
  });
  assert.equal(await active(),'null');
  assert.deepEqual(await cuts(),[],'declining the escort started a film');
  await p.evaluate(()=>{
    window.SL_AUTO=true;
    ShinobiLife.newLife({name:'Sora',clan:'clanless',village:'village_konoha',sex:'f',by:46});
    Object.assign(ShinobiLife.state(),{age:20,rank:'chunin',level:30});
    window.SL_AUTO=false;
  });
  await p.evaluate(()=>{
    if(!CRISIS.start('procession')||!CRISIS.active())throw Error('Year 66 did not start');
  });
  assert.deepEqual(await cuts(),[],'no reveal before choosing to attend');
  assert.equal(await p.evaluate(()=>CRISIS.answer('duty')),true);
  await dialog.waitFor({timeout:5000});
  assert.match(await dialog.getAttribute('aria-label'),/Bend with the Oak/);
  const event=await active();
  await dialog.locator('button').tap();
  await dialog.waitFor({state:'detached'});
  assert.equal(await active(),event,'skipping spent a moment');
  for(let i=0;i<4;i++)assert.equal(await p.evaluate(()=>CRISIS.wait()),true);
  assert.deepEqual(await cuts(),[['procession',3]]);
  await p.reload({waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.CRISIS?.active()?.id==='procession');
  assert.equal(await dialog.count(),0,'loading played the entry scene again');
  assert.equal(await p.evaluate(()=>CRISIS.active().t),4);
  console.log('PASS Year 66, single entry, skip, four actions and reload at 390px');
},{gpu:false}).catch(e=>{console.error(e);process.exitCode=1;});
