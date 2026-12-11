// v0.2.15: People tab top + Remembered line after a known person dies. NODE_PATH=/workspace/shinobi/p4/pw/node_modules node tools/shot_v0215_remembered.js
const path=require('path');const {webkit}=require('playwright');
const APP=path.join(__dirname,'..'),OUT='/workspace/shinobi-v0215-shots';
(async()=>{
  const b=await webkit.launch();const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.join(APP,'index.html'));await pg.evaluate(()=>localStorage.clear());await pg.reload();
  await pg.fill('#c-name','Aoi');await pg.selectOption('#c-clan','clan_uchiha');await pg.click('#c-go');await pg.waitForTimeout(400);
  const save=await pg.evaluate(()=>{const G=window.ShinobiLife;G.newLife({name:'Aoi',sex:'f',clan:'clan_uchiha',village:'village_konoha',by:56});const S=G.state();
    S.age=13;S.rank='genin';S.level=9;S.actions=3;S.rp=6;
    S.npc={char_itachi_uchiha:{rel:35,st:'friend',met:1,mt:{how:'Clan gathering',y:66}},char_fugaku_uchiha:{rel:20,st:'',met:1,mt:{how:'Chūnin Exam',y:68}},char_shisui_uchiha:{rel:30,st:'',met:1,mt:{how:'Village life in Konohagakure',y:67}}};
    if(window.P4)P4.ensure(S);return JSON.stringify(S);});
  await pg.evaluate(s=>{localStorage.setItem('shinobiLifeSave_v2',s);},save);await pg.reload();await pg.waitForTimeout(600);
  await pg.click('.tab[data-t="people"]');await pg.waitForTimeout(400);
  await pg.evaluate(()=>{const m=document.getElementById('main');const el=[...m.querySelectorAll('*')].find(x=>/SHINOBI YOU CAN MEET/i.test(x.textContent)&&x.children.length===0);if(el)m.scrollTop=el.offsetTop-m.offsetTop-8;});
  await pg.waitForTimeout(200);await pg.screenshot({path:path.join(OUT,'v0215-people-met-top-390.png')});
  // jump past the Uchiha Massacre (year 70) and run the yearly timeline fix, as ageUp does
  await pg.evaluate(()=>{const G=window.ShinobiLife,S=G.state();S.age=16;G.fixTimeline(S);});
  await pg.click('.tab[data-t="people"]');await pg.waitForTimeout(400);
  const t=await pg.evaluate(()=>{const m=document.getElementById('main');const el=[...m.querySelectorAll('*')].find(x=>/Remembered/.test(x.textContent)&&x.children.length===0);if(el)m.scrollTop=el.offsetTop-m.offsetTop-300;return m.innerText;});
  await pg.waitForTimeout(200);await pg.screenshot({path:path.join(OUT,'v0215-people-remembered-390.png')});
  const st=await pg.evaluate(()=>{const S=window.ShinobiLife.state();return {age:S.age,year:window.ShinobiLife.curYear(),passed:S.passed,npc:Object.keys(S.npc)};});
  console.log(JSON.stringify({st,remembered:(t.match(/Remembered[^\n]*/g)||[]),met:(t.match(/Met: [^\n]*/g)||[]),bad:/undefined|NaN/.test(t),errs},null,1));
  await b.close();
})();
