// v0.2.15 check: an old pre-tl2 save (P4 ANBU rank, ph1b met flags) loaded through the real boot path in Playwright.
const path=require('path');const {webkit}=require('playwright');
const APP=path.join(__dirname,'..'),OUT='/workspace/shinobi-v0215-shots';
(async()=>{
  const b=await webkit.launch();const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.join(APP,'index.html'));await pg.evaluate(()=>localStorage.clear());await pg.reload();
  await pg.fill('#c-name','Oldtimer');await pg.selectOption('#c-clan','clan_uchiha');await pg.click('#c-go');await pg.waitForTimeout(400);
  const old=await pg.evaluate(()=>{const S=JSON.parse(JSON.stringify(window.ShinobiLife.state()));
    S.by=62;S.age=14;S.level=40;S.rank='anbu';S.rep=60;
    delete S.villageStanding;delete S.clanStanding;delete S.posts;delete S.anbu;delete S.pol;delete S.tlv;delete S.passed;
    // ph1b-era people: met flags, no mt records
    S.npc={char_sasuke_uchiha:{rel:40,st:'friend',met:1},char_itachi_uchiha:{rel:20,st:'',met:1},char_shisui_uchiha:{rel:25,st:'',met:1},
           char_fugaku_uchiha:{rel:15,st:'',met:0},char_obito_uchiha:{rel:10,st:'',met:1},char_madara_uchiha:{rel:50,st:'friend',met:1}};
    return JSON.stringify(S);});
  await pg.evaluate(s=>{localStorage.setItem('shinobiLifeSave_v2',s);},old);await pg.reload();await pg.waitForTimeout(600);
  const r=await pg.evaluate(()=>{const S=window.ShinobiLife.state();return S&&{rank:S.rank,anbu:S.anbu&&{rank:S.anbu.rank,codename:S.anbu.codename},posts:S.posts,vs:S.villageStanding,cs:S.clanStanding,year:window.ShinobiLife.curYear(),
    npc:S.npc,passed:S.passed,alive:S.alive,name:S.name,level:S.level,age:S.age};});
  await pg.click('.tab[data-t="people"]').catch(()=>{});await pg.waitForTimeout(400);
  const people=await pg.evaluate(()=>document.getElementById('main').innerText);
  await pg.screenshot({path:path.join(OUT,'v0215-oldsave-people-390.png')});
  console.log(JSON.stringify({r,people:people.slice(0,1500),bad:/undefined|NaN/.test(people),errs},null,1));
  await b.close();
})();
