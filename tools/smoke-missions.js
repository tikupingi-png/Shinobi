// v0.2.23 mission fix: real browser (WebKit 390x844 touch). A fresh Genin must start and finish a D mission through the real
// Ninja-tab button (tap), a Jōnin must start a mission, and every Ninja-tab action button must keep its handler after render.
const path=require('path');let pw=null;for(const p of ['/workspace/shinobi/p4/pw/node_modules/playwright','playwright']){try{pw=require(p);break;}catch(e){}}
const APP=process.env.APPDIR||path.join(__dirname,'..'),fail=m=>{console.error('SMOKE-MISSIONS FAIL: '+m);process.exit(1);};
if(!pw)fail('playwright not found');
(async()=>{
  const b=await pw.webkit.launch();const pg=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.join(APP,'index.html'));await pg.evaluate(()=>localStorage.clear());await pg.reload();
  await pg.fill('#c-name','Aoi');await pg.selectOption('#c-clan','clan_hyuga');await pg.click('#c-go');await pg.waitForTimeout(300);
  const modalText=async()=>(await pg.$('#modal.on'))?await pg.$eval('#mbox',e=>e.innerText):'';
  const dismiss=async()=>{const seen=[];for(let i=0;i<30;i++){if(!(await pg.$('#modal.on')))break;seen.push((await modalText()).slice(0,60).replace(/\n/g,' | '));
    let btn=await pg.$('#modal.on #cb-auto');if(!btn)btn=await pg.$('#modal.on #cb-done');if(!btn){const bs=await pg.$$('#modal.on button');btn=bs[bs.length-1];}
    if(!btn)break;await btn.click().catch(()=>{});await pg.waitForTimeout(120);}return seen;};
  await dismiss();
  for(let a=0;a<12;a++){await pg.click('#age-btn');await pg.waitForTimeout(150);await dismiss();}
  const st=()=>pg.evaluate(()=>{const S=window.ShinobiLife.state();return {age:S.age,rank:S.rank,level:S.level,actions:S.actions,alive:S.alive,missions:Object.assign({},S.missions),total:Object.values(S.missions).reduce((x,y)=>x+y,0)};});
  let s=await st();if(s.rank!=='genin')fail('fresh life is not a Genin at age '+s.age+': '+s.rank);
  const openNinja=async()=>{await pg.click('.tab[data-t="ninja"]');await pg.waitForTimeout(200);};
  const unbound=()=>pg.evaluate(()=>[...document.querySelectorAll('#main [data-a]')].filter(x=>typeof x.onclick!=='function').map(x=>x.dataset.a+':'+x.dataset.g));
  await openNinja();
  let u=await unbound();if(u.length)fail('Ninja tab buttons without a handler: '+u.join(', '));
  const chip=await pg.$('#main .nat-chip');if(!chip)fail('natures chip missing on Ninja tab');
  // fresh Genin: tap D-rank mission, finish it
  const tap=async r=>{const el=await pg.$(`#main button[data-a="mission"][data-g="${r}"]`);if(!el)fail('no '+r+' mission button');if(await el.isDisabled())fail(r+' mission button disabled');
    await el.scrollIntoViewIfNeeded();await el.tap();await pg.waitForTimeout(300);};
  // elementFromPoint at each mission button's centre must be the button itself (nothing covering it)
  const tops=await pg.evaluate(()=>['D','C','B','A','S'].map(r=>{const el=document.querySelector(`#main button[data-a="mission"][data-g="${r}"]`);if(!el)return r+':missing';el.scrollIntoView({block:'center'});
    const q=el.getBoundingClientRect(),e=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return r+':'+(e&&(e===el||el.contains(e))?'top':(e?e.tagName+'#'+e.id+'.'+e.className:'none'))+(el.disabled?'(disabled)':'');}));
  console.log('elementFromPoint on mission buttons:',tops.join(' '));
  if(!tops.slice(0,2).every(t=>/:top$/.test(t)))fail('something covers an enabled mission button: '+tops.join(' '));
  const before=await st();const logBefore=await pg.evaluate(()=>window.ShinobiLife.state().log.length);await tap('D');
  const started=(await st()).actions===before.actions-1;if(!started)fail('fresh Genin: tapping D mission did not start it (energy '+before.actions+' -> '+(await st()).actions+')');
  const seen=await dismiss();const after=await st();
  const newLog=await pg.evaluate(n=>window.ShinobiLife.state().log.slice(n).map(e=>e.t),logBefore);seen.push(...newLog.map(t=>t.slice(0,60)));
  if(!(after.total>before.total||newLog.some(t=>/D-rank mission/.test(t))))fail('fresh Genin: D mission did not finish: '+JSON.stringify(seen));
  if(!after.alive)fail('died on a D mission');
  console.log('fresh Genin D mission: started and finished (energy '+before.actions+'->'+after.actions+', missions '+before.total+'->'+after.total+', screens: '+JSON.stringify(seen)+')');
  // energy resets on age-up (yearly limit)
  await pg.click('#age-btn');await pg.waitForTimeout(150);await dismiss();const yr=await st();if(yr.actions!==4)fail('energy did not reset on age-up: '+yr.actions);
  // Jōnin: start a mission
  await pg.evaluate(()=>{const S=window.ShinobiLife.state();S.rank='jonin';S.level=32;S.age=25;S.actions=4;});
  await openNinja();u=await unbound();if(u.length)fail('Jōnin Ninja tab buttons without a handler: '+u.join(', '));
  const jb=await st();let jr=null;
  for(const r of ['B','C','D']){const el=await pg.$(`#main button[data-a="mission"][data-g="${r}"]`);if(el&&!(await el.isDisabled())){jr=r;break;}}
  if(!jr)fail('Jōnin has no enabled mission');await tap(jr);
  const ja=await st();if(ja.actions!==jb.actions-1)fail('Jōnin: tapping '+jr+' mission did not start it');
  await dismiss();
  console.log('Jōnin '+jr+' mission: started (energy '+jb.actions+'->'+ja.actions+'); energy reset to 4 on age-up');
  if(errs.length)fail('page errors: '+errs.join('; '));
  await b.close();console.log('SMOKE-MISSIONS OK');
})().catch(e=>{console.error(e);fail(e.message);});
