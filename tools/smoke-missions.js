// v0.2.23 mission fix: real browser (WebKit 390x844 touch). A fresh Genin must start and finish a D mission through the real
// Ninja-tab button (tap), a Jōnin must start a mission, and every Ninja-tab action button must keep its handler after render.
const path=require('path');let pw=null;for(const p of ['/workspace/shinobi/p4/pw/node_modules/playwright','playwright']){try{pw=require(p);break;}catch(e){}}
const APP=process.env.APPDIR||path.join(__dirname,'..'),fail=m=>{console.error('SMOKE-MISSIONS FAIL: '+m);process.exit(1);};
if(!pw)fail('playwright not found');
(async()=>{
  const b=await pw.chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.join(APP,'index.html'));await pg.evaluate(()=>{localStorage.clear();localStorage.setItem('shindaiSpin_v1','{"god":1}');});await pg.reload();
  await pg.fill('#c-name','Aoi');await pg.selectOption('#c-clan','clan_hyuga');await pg.click('#c-go');await pg.waitForTimeout(300);
  const modalText=async()=>(await pg.$('#modal.on'))?await pg.$eval('#mbox',e=>e.innerText):'';
  const dismiss=async()=>{const seen=[];for(let i=0;i<30;i++){if(!(await pg.$('#modal.on')))break;seen.push((await modalText()).slice(0,60).replace(/\n/g,' | '));
    let btn=await pg.$('#modal.on #cb-auto');if(!btn)btn=await pg.$('#modal.on #cb-done');if(!btn){const bs=await pg.$$('#modal.on button');btn=bs[bs.length-1];}
    if(!btn)break;await btn.click().catch(()=>{});await pg.waitForTimeout(120);}return seen;};
  await dismiss();
  for(let a=0;a<60&&await pg.evaluate(()=>window.ShinobiLife.state().age<12);a++){/* an event stops the year: play on with its own button */const cr=await pg.$('[data-cr="wait"]');if(cr)await cr.click();else await pg.click('#age-btn');await pg.waitForTimeout(150);await dismiss();}
  const st=()=>pg.evaluate(()=>{const S=window.ShinobiLife.state();return {age:S.age,rank:S.rank,level:S.level,actions:S.actions,alive:S.alive,missions:Object.assign({},S.missions),total:Object.values(S.missions).reduce((x,y)=>x+y,0)};});
  let s=await st();if(s.rank!=='genin')fail('fresh life is not a Genin at age '+s.age+': '+s.rank);
  const openNinja=async()=>{for(let i=0;i<40;i++){const cr=await pg.$('[data-cr="wait"]');if(!cr)break;await cr.click();await pg.waitForTimeout(60);await dismiss();}/* finish an open event first */await pg.click('.tab[data-t="ninja"]');await pg.waitForTimeout(200);};
  const unbound=()=>pg.evaluate(()=>[...document.querySelectorAll('#main [data-a]')].filter(x=>typeof x.onclick!=='function').map(x=>x.dataset.a+':'+x.dataset.g));
  await openNinja();
  let u=await unbound();if(u.length)fail('Ninja tab buttons without a handler: '+u.join(', '));
  const chip=await pg.$('#main .nat-chip');if(!chip)fail('natures chip missing on Ninja tab');
  // fresh Genin: tap D-rank mission, finish it
  const tap=async r=>{const el=await pg.$(`#main button[data-a="mission"][data-g="${r}"]`);if(!el)fail('no '+r+' mission button');if(await el.isDisabled())fail(r+' mission button disabled');
    await el.scrollIntoViewIfNeeded();await el.tap();await pg.waitForTimeout(200);
    /* v0.3.0: a briefing opens first; accept it */const br=await modalText();if(!/mission briefing/.test(br))fail(r+' mission: no briefing ('+br.slice(0,60)+')');const ac=await pg.$('#mbox button[data-i="0"]');await ac.tap();await pg.waitForTimeout(300);};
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

// v0.2.24: ANBU panel checks (appended by the v0.2.24 build)
(async()=>{
  const b=await pw.chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.dismiss().catch(()=>{}));
  await pg.goto('file://'+path.join(APP,'index.html'));await pg.evaluate(()=>{localStorage.clear();localStorage.setItem('shindaiSpin_v1','{"god":1}');});await pg.reload();
  await pg.fill('#c-name','Aoi');await pg.selectOption('#c-clan','clan_hyuga');await pg.click('#c-go');await pg.waitForTimeout(300);
  const dismiss=async()=>{for(let i=0;i<30;i++){if(!(await pg.$('#modal.on')))break;
    let btn=await pg.$('#modal.on #cb-auto');if(!btn)btn=await pg.$('#modal.on #cb-done');if(!btn){const bs=await pg.$$('#modal.on button');btn=bs[bs.length-1];}
    if(!btn)break;await btn.click().catch(()=>{});await pg.waitForTimeout(120);}};
  await dismiss();
  for(let a=0;a<60&&await pg.evaluate(()=>window.ShinobiLife.state().age<12);a++){/* an event stops the year: play on with its own button */const cr=await pg.$('[data-cr="wait"]');if(cr)await cr.click();else await pg.click('#age-btn');await pg.waitForTimeout(150);await dismiss();}
  const openNinja=async()=>{for(let i=0;i<40;i++){const cr=await pg.$('[data-cr="wait"]');if(!cr)break;await cr.click();await pg.waitForTimeout(60);await dismiss();}/* finish an open event first */await pg.click('.tab[data-t="ninja"]');await pg.waitForTimeout(250);};
  const unbound=()=>pg.evaluate(()=>[...document.querySelectorAll('#main [data-a]')].filter(x=>typeof x.onclick!=='function').map(x=>x.dataset.a+':'+x.dataset.g));
  const topAt=sel=>pg.evaluate(sel=>{const el=document.querySelector(sel);if(!el)return 'missing';el.scrollIntoView({block:'center'});const q=el.getBoundingClientRect(),e=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return e&&(e===el||el.contains(e))?'top':(e?e.tagName+'.'+e.className:'none');},sel);
  const subTab=async ng=>{const b=await pg.$('#main .mn-sub button[data-ng="'+ng+'"]');if(b){await b.click();await pg.waitForTimeout(150);}};
  const order=()=>pg.evaluate(()=>{const m=document.getElementById('main'),p=m.querySelector('#anbu-panel');if(!p)return 'no panel';
    const h2=m.querySelector('h2'),chip=m.querySelector('.nat-chip'),sub=!!m.querySelector('.mn-sub'),mis=[...m.querySelectorAll('h3')].find(x=>x.textContent==='Missions');
    const after=(a,b)=>!!(a&&b&&(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING));return {afterH2:after(h2,p),afterChip:after(chip,p),beforeMissions:sub||after(p,mis),chip:!!chip,sub};});
  const rerender=()=>pg.evaluate(()=>{window.ShinobiLife.setTab('ninja');});
  // non-ANBU Genin
  await openNinja();await subTab('vil');let o=await order();console.log('ANBU panel order (Genin):',JSON.stringify(o));
  if(o==='no panel'||!o.afterH2||!o.beforeMissions||(o.chip&&!o.afterChip))fail('ANBU panel not placed after the heading/natures label and above Missions: '+JSON.stringify(o));
  const txt=await pg.$eval('#anbu-panel',e=>e.innerText);if(!/How to be picked/.test(txt)||!/Not selected/.test(txt))fail('non-ANBU panel missing status/teaser: '+txt);
  if(await pg.$('#anbu-badge'))fail('ANBU badge shown for a non-ANBU Genin');
  console.log('non-ANBU panel: '+JSON.stringify(txt.replace(/\n+/g,' | ')));
  // old save reload (v0.2.23-style save without anything new)
  await pg.reload();await pg.waitForTimeout(400);await dismiss();await openNinja();
  if(!(await pg.$('#anbu-panel')))fail('panel missing after reload');let u=await unbound();if(u.length)fail('after reload, unbound: '+u.join(', '));
  // ANBU member
  await pg.evaluate(()=>{const S=window.ShinobiLife.state();S.rank='jonin';S.level=26;S.age=24;S.actions=4;S.anbu={rank:1,codename:'Kitsune',mask:'fox',missions:5,story:1};});
  await rerender();await pg.waitForTimeout(250);await subTab('vil');
  const t2=await pg.$eval('#anbu-panel',e=>e.innerText);console.log('ANBU panel: '+JSON.stringify(t2.replace(/\n+/g,' | ')));
  if(!/ANBU/.test(t2)||!/Kitsune/.test(t2))fail('ANBU panel missing rank/codename');
  const badge=await pg.$('#anbu-badge');if(!badge||!(await badge.isVisible()))fail('ANBU badge missing in header');
  u=await unbound();if(u.length)fail('ANBU Ninja tab buttons without a handler: '+u.join(', '));
  for(const a of ['anbu','open','leave']){const t=await topAt('#anbu-panel [data-p4="'+a+'"]');if(t!=='top')fail('ANBU panel button '+a+' covered or missing: '+t);}
  await subTab('mis');
  for(const r of ['D','C','B']){const t=await topAt('#main button[data-a="mission"][data-g="'+r+'"]');if(t!=='top')fail('mission '+r+' covered: '+t);}
  // tap squad mission
  await subTab('vil');
  const mb=await pg.$('#anbu-panel [data-p4="anbu"]');await mb.scrollIntoViewIfNeeded();
  const m0=await pg.evaluate(()=>window.ShinobiLife.state().anbu.missions+':'+((window.ShinobiLife.state().pol||{}).am||0));
  await mb.tap();await pg.waitForTimeout(400);
  if(!(await pg.$('#modal.on')))fail('tapping ANBU squad mission did not open it');
  const mt=await pg.$eval('#mbox',e=>e.innerText);console.log('squad mission modal: '+JSON.stringify(mt.slice(0,80).replace(/\n/g,' | ')));
  await dismiss();
  // tap Ranks & politics
  await openNinja();await subTab('vil');const ob=await pg.$('#anbu-panel [data-p4="open"]');await ob.scrollIntoViewIfNeeded();await ob.tap();await pg.waitForTimeout(400);
  const p4open=await pg.evaluate(()=>!!document.querySelector('#p4scr.on'));if(!p4open)fail('tapping Ranks & politics in the panel did not open it');
  await pg.evaluate(()=>{const c=document.querySelector('#p4scr [data-p4="close"]');if(c)c.click();});await pg.waitForTimeout(300);
  console.log('ANBU panel: squad mission opened, Ranks & politics opened, buttons on top, header badge visible');
  // mission buttons still work for the ANBU member
  await openNinja();await subTab('mis');u=await unbound();if(u.length)fail('ANBU Ninja tab buttons without a handler: '+u.join(', '));
  const a0=await pg.evaluate(()=>window.ShinobiLife.state().actions);
  let el=null;for(const r of ['B','C','D']){const e=await pg.$('#main button[data-a="mission"][data-g="'+r+'"]');if(e&&!(await e.isDisabled())){el=e;break;}}
  if(!el)fail('ANBU member has no enabled mission');await el.scrollIntoViewIfNeeded();await el.tap();await pg.waitForTimeout(200);{const ac=await pg.$("#mbox button[data-i=\"0\"]");if(ac){await ac.tap();await pg.waitForTimeout(300);}}
  const a1=await pg.evaluate(()=>window.ShinobiLife.state().actions);if(a1!==a0-1)fail('ANBU member: tapping a mission did not start it');await dismiss();
  console.log('ANBU member mission tap: started (energy '+a0+'->'+a1+')');
  // leave ANBU from the panel (confirm accepted)
  pg.removeAllListeners('dialog');pg.on('dialog',d=>d.accept().catch(()=>{}));
  await openNinja();await subTab('vil');const lb=await pg.$('#anbu-panel [data-p4="leave"]');await lb.scrollIntoViewIfNeeded();await lb.tap();await pg.waitForTimeout(400);await dismiss();
  const left=await pg.evaluate(()=>!window.ShinobiLife.state().anbu);if(!left)fail('Leave the ANBU in the panel did not work');
  await openNinja();if(await pg.$('#anbu-badge'))fail('badge still shown after leaving ANBU');
  u=await unbound();if(u.length)fail('after leaving ANBU, unbound: '+u.join(', '));
  console.log('Leave the ANBU from the panel: left, badge removed');
  if(errs.length)fail('page errors: '+errs.join('; '));
  await b.close();console.log('SMOKE-MISSIONS-ANBU OK');
})().catch(e=>{console.error(e);fail(e.message);});
