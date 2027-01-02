// v0.3.0 QoL smoke (real Chromium 390x844): save slots + export/import, timeline, age to next event, battle log replay, family tree, People search, faces.
// Usage: node tools/smoke-qol.js   (APPDIR env = folder with a built index.html)
const path=require('path');let pw=null;for(const p of ['playwright']){try{pw=require(p);break;}catch(e){}}
const APP=process.env.APPDIR||path.join(__dirname,'..'),fail=m=>{console.error('SMOKE-QOL FAIL: '+m);process.exit(1);};
if(!pw)fail('playwright not found');
(async()=>{
  const b=await pw.chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
  await pg.goto('file://'+path.join(APP,'index.html'));await pg.evaluate(()=>{localStorage.clear();localStorage.setItem('shindaiSpin_v1','{"god":1}');});await pg.reload();
  await pg.fill('#c-name','Aoi');await pg.selectOption('#c-clan','clan_uchiha');await pg.click('#c-go');await pg.waitForTimeout(300);
  const modalText=async()=>(await pg.$('#modal.on'))?await pg.$eval('#mbox',e=>e.innerText):'';
  const dismiss=async()=>{for(let i=0;i<40;i++){if(!(await pg.$('#modal.on')))break;
    let btn=await pg.$('#modal.on #cb-auto');if(!btn)btn=await pg.$('#modal.on #cb-done');if(!btn){const bs=await pg.$$('#modal.on button[data-i]');btn=bs[bs.length-1];}
    if(!btn){const bs=await pg.$$('#modal.on button');btn=bs[bs.length-1];}if(!btn)break;await btn.click().catch(()=>{});await pg.waitForTimeout(80);}};
  await dismiss();
  if(await pg.$('svg.face'))fail('drawn faces should be gone (v0.3.2)');
  // age to next event
  const a0=await pg.evaluate(()=>window.ShinobiLife.state().age);
  await pg.click('#yearbar [data-yb="next"]');await pg.waitForTimeout(300);
  const t=await modalText();const a1=await pg.evaluate(()=>window.ShinobiLife.state().age);
  if(a1<=a0)fail('age to next event did not age');console.log('age to next: '+a0+' -> '+a1+' first modal: '+t.slice(0,50).replace(/\n/g,' | '));
  await dismiss();
  for(let i=0;i<14;i++){await pg.click('#age-btn');await pg.waitForTimeout(80);await dismiss();}
  // fights: force a couple of sparring fights so the battle log has entries
  await pg.evaluate(()=>{const G=window.ShinobiLife,c=G.combat;for(let i=0;i<2;i++){const cb=c.newCombat({title:'Test spar '+i,enemy:c.genEnemy('D'),spar:true});c.autoResolve(cb);}});
  const nb=await pg.evaluate(()=>(window.ShinobiLife.state().battles||[]).length);if(nb<2)fail('battle log not recorded ('+nb+')');
  await pg.click('#yearbar [data-yb="bl"]');await pg.waitForTimeout(200);
  if(!/Battle log/.test(await modalText()))fail('battle log modal');
  await pg.click('#mbox [data-bl]');await pg.waitForTimeout(1600);
  const rp=await modalText();if(!/Line \d+ \/ \d+/.test(rp))fail('replay did not open: '+rp.slice(0,80));
  await pg.click('#rp-st');await pg.waitForTimeout(100);await pg.click('#rp-x');await pg.waitForTimeout(100);await dismiss();
  console.log('battle log replay: OK ('+nb+' fights)');
  // timeline
  await pg.click('#yearbar [data-yb="tl"]');await pg.waitForTimeout(200);const tl=await modalText();
  if(!/Life timeline/.test(tl)||!/Age \d+/.test(tl))fail('timeline: '+tl.slice(0,100));await dismiss();console.log('timeline: OK');
  // family tree
  await pg.evaluate(()=>window.ShinobiLife.fam.showTree());await pg.waitForTimeout(200);
  const ft=await pg.$$eval('#mbox .ft-p',x=>x.length);if(ft<3)fail('family tree shows '+ft+' people');
  if(!(await pg.$('#mbox .ft-p.me')))fail('family tree has no "you" card');await dismiss();console.log('family tree: OK ('+ft+' people)');
  // people search
  await pg.click('.tab[data-t="people"]');await pg.waitForTimeout(200);
  if(!(await pg.$('#pp-q')))fail('no people search box');
  await pg.fill('#pp-q','zzzzqqq');await pg.waitForTimeout(100);
  const vis=await pg.$$eval('#main .card',x=>x.filter(c=>!c.classList.contains('srch')&&c.style.display!=='none').length);if(vis!==0)fail('search did not hide cards: '+vis);
  await pg.fill('#pp-q','');console.log('people search: OK');
  // save slots: export, switch to slot 2 (new life), back to slot 1, import
  const exp=await pg.evaluate(()=>JSON.stringify({shindai:1,save:window.ShinobiLife.state()}));
  await pg.click('#menu-btn');await pg.click('#m-slots');await pg.waitForTimeout(200);
  if(!/Slot 1/.test(await modalText()))fail('slots modal');
  await pg.click('#mbox [data-slot="exp|0"]');await pg.waitForTimeout(200);if(!(await pg.$('#slot-txt')))fail('export text missing');
  await Promise.all([pg.waitForNavigation(),pg.click('#mbox [data-slot="use|2"]')]);await pg.waitForTimeout(300);
  if(!(await pg.$('#c-go')))fail('empty slot 2 did not open new life');
  await pg.fill('#c-name','Ren');await pg.click('#c-go');await pg.waitForTimeout(200);await dismiss();
  const s2=await pg.evaluate(()=>window.ShinobiLife.state().name);if(s2!=='Ren')fail('slot 2 life '+s2);
  await pg.click('#menu-btn');await pg.click('#m-slots');await pg.waitForTimeout(200);
  await Promise.all([pg.waitForNavigation(),pg.click('#mbox [data-slot="use|1"]')]);await pg.waitForTimeout(300);
  const s1=await pg.evaluate(()=>window.ShinobiLife.state().name);if(s1!=='Aoi')fail('slot 1 life is '+s1);
  // import into slot 1: modify the age to prove it took
  const mod=JSON.parse(exp);mod.save.name='Imported';
  await pg.click('#menu-btn');await pg.click('#m-slots');await pg.waitForTimeout(200);await pg.click('#mbox [data-slot="imp|0"]');
  await pg.fill('#slot-txt',JSON.stringify(mod));await Promise.all([pg.waitForNavigation(),pg.click('#slot-go')]);await pg.waitForTimeout(300);
  const s3=await pg.evaluate(()=>window.ShinobiLife.state().name);if(s3!=='Imported')fail('import failed: '+s3);
  // bad import is rejected
  await pg.click('#menu-btn');await pg.click('#m-slots');await pg.waitForTimeout(200);await pg.click('#mbox [data-slot="imp|0"]');await pg.fill('#slot-txt','{"foo":1}');await pg.click('#slot-go');await pg.waitForTimeout(100);
  if(!/not a Shindai save/.test(await pg.$eval('#slot-err',e=>e.textContent)))fail('bad import not rejected');
  console.log('save slots + export/import: OK');
  if(errs.length)fail('page errors: '+errs.slice(0,3).join(' | '));
  await b.close();console.log('SMOKE-QOL OK');
})().catch(e=>fail(e.stack||e.message));
