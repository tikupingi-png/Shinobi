// p2e check: an old save that already has the Mangekyō (pair, no unique power) loads through the real boot path, rolls exactly one power, keeps it across reloads; then 390px screenshots.
const path=require('path');const {webkit}=require('playwright');
const APP=path.join(__dirname,'..'),OUT=process.env.OUT||path.resolve(APP,'..','app-p2e-shots');
(async()=>{
  const b=await webkit.launch();const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.join(APP,'index.html'));await pg.evaluate(()=>localStorage.clear());await pg.reload();
  await pg.fill('#c-name','Oldeye');await pg.selectOption('#c-clan','clan_uchiha');await pg.click('#c-go');await pg.waitForTimeout(400);
  const old=await pg.evaluate(()=>{const S=JSON.parse(JSON.stringify(window.ShinobiLife.state()));
    S.age=22;S.level=48;S.rank='jonin';S.sp=12;S.stats.chakra_reserve=70;S.kg.kg_sharingan={stage:3,mastery:90};S.kg.kg_mangekyo_sharingan={stage:0,mastery:10};
    S.mk={pair:'mk_reality_sensory',m:[30,10],inh:null};S.strain=22;delete S.mk.u;return JSON.stringify(S);});
  await pg.evaluate(s=>{localStorage.setItem('shinobiLifeSave_v2',s);},old);await pg.reload();await pg.waitForTimeout(700);
  const r1=await pg.evaluate(()=>{const S=window.ShinobiLife.state();return {u:S.mk.u,learned:Object.keys(S.learned).filter(k=>/mku/.test(k)),logs:S.log.filter(l=>/personal power/.test(l.t)).length,modal:!!document.querySelector('.modal,#mbox')&&document.body.innerText.indexOf('Unique Mangekyō')>=0};});
  await pg.evaluate(()=>{window.ShinobiLife.state();});
  await pg.click('text=Accept this power').catch(()=>{});
  await pg.evaluate(()=>{try{localStorage.setItem('shinobiLifeSave_v2',JSON.stringify(window.ShinobiLife.state()));}catch(e){}});
  await pg.reload();await pg.waitForTimeout(600);await pg.click('text=Accept this power').catch(()=>{});
  const r2=await pg.evaluate(()=>{const S=window.ShinobiLife.state();return {u:S.mk.u,logs:S.log.filter(l=>/personal power/.test(l.t)).length};});
  if(!r1.u||!r1.u.id)throw new Error('old save: nothing rolled '+JSON.stringify(r1));
  if(r2.u.id!==r1.u.id||r2.logs!==1)throw new Error('old save: rolled again '+JSON.stringify([r1,r2]));
  // eye view
  await pg.click('.tab[data-t="blood"]');await pg.waitForTimeout(400);
  const txt=await pg.evaluate(()=>document.getElementById('main').innerText);
  const card=await pg.$('.mku-card');if(!card)throw new Error('no unique power card on the eye view');
  await card.scrollIntoViewIfNeeded();await pg.waitForTimeout(200);await pg.screenshot({path:path.join(OUT,'p2e-eye-390.png')});
  // tree view: the unique power's branch
  await pg.click('.tab[data-t="skills"]');await pg.waitForTimeout(400);
  await pg.selectOption('#st-branch','mangekyo_u_'+r1.u.id);await pg.waitForTimeout(400);
  await pg.click('.tn[data-nid="st_mku_'+r1.u.id+'"]');await pg.waitForTimeout(400);
  await pg.screenshot({path:path.join(OUT,'p2e-tree-390.png')});
  const tree=await pg.evaluate(()=>document.getElementById('main').innerText);
  const bad=/undefined|NaN/.test(txt+tree);
  console.log(JSON.stringify({oldSaveRolled:r1.u,afterReload:r2.u,logsOnce:r2.logs===1,eyeViewHasPower:txt.indexOf('Unique power')>=0,treeHasNodes:/Mastery/.test(tree),bad,errs}));
  if(bad||errs.length)throw new Error('page errors / undefined');
  await b.close();
})().catch(e=>{console.error('FAIL',e.message);process.exit(1);});
