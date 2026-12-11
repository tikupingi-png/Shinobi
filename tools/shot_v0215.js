// v0.2.15 screenshots at 390x844: Skills (branch dropdown), People with Met lines, yearly recap with World this year.
// Usage: NODE_PATH=/workspace/shinobi/p4/pw/node_modules node tools/shot_v0215.js
const path=require('path');const {webkit}=require('playwright');
const APP=path.join(__dirname,'..'),OUT='/workspace/shinobi-v0215-shots';
const bad=t=>/undefined|NaN/.test(t);
(async()=>{
  const b=await webkit.launch();const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
  await pg.goto('file://'+path.join(APP,'index.html'));await pg.evaluate(()=>localStorage.clear());await pg.reload();
  await pg.fill('#c-name','Aoi');await pg.selectOption('#c-clan','clan_uchiha');await pg.click('#c-go');await pg.waitForTimeout(400);
  const dismiss=async()=>{for(let i=0;i<8;i++){const btn=await pg.$('#modal.on button, #modal.show button, #mbox button');if(!btn)break;await btn.click().catch(()=>{});await pg.waitForTimeout(200);}};
  await dismiss();
  // Tum's tl2 scenario: Uchiha born year 56, age 13 (year 69), three recorded meetings
  const save=await pg.evaluate(()=>{const G=window.ShinobiLife;G.newLife({name:'Aoi',sex:'f',clan:'clan_uchiha',village:'village_konoha',by:56});const S=G.state();
    S.age=13;S.rank='genin';S.level=9;S.actions=3;S.rp=6;
    S.npc={char_itachi_uchiha:{rel:35,st:'friend',met:1,mt:{how:'Clan gathering',y:66}},char_fugaku_uchiha:{rel:20,st:'',met:1,mt:{how:'Chūnin Exam',y:68}},char_shisui_uchiha:{rel:30,st:'',met:1,mt:{how:'Village life in Konohagakure',y:67}}};
    if(window.P4)P4.ensure(S);return JSON.stringify(S);});
  await pg.evaluate(s=>{localStorage.setItem('shinobiLifeSave_v2',s);},save);await pg.reload();await pg.waitForTimeout(600);await dismiss();
  const out={};
  out.yearbar=await pg.evaluate(()=>{const e=document.getElementById('yearbar');const cs=getComputedStyle(e);return {text:e.innerText,font:cs.fontSize,weight:cs.fontWeight,h:Math.round(e.getBoundingClientRect().height)};});
  // Skills
  await pg.click('.tab[data-t="skills"]');await pg.waitForTimeout(500);await dismiss();
  await pg.click('.tab[data-t="skills"]').catch(()=>{});await pg.waitForTimeout(300);
  out.skills=await pg.evaluate(()=>{const r=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {top:Math.round(b.top),bottom:Math.round(b.bottom),h:Math.round(b.height),w:Math.round(b.width)};};
    const sel=document.getElementById('st-branch');const top=document.querySelector('.st-top');
    const pts=document.querySelector('.st-top .st-pts');
    return {vh:innerHeight,view:r('.st-view'),sel:r('#st-branch'),header:r('.st-top'),pts:r('.st-top .st-pts'),
      headerText:top&&top.innerText,selects:document.querySelectorAll('#main select').length,oldChips:document.querySelectorAll('.stbr,.st-tabs').length,
      sameLine:sel&&pts?Math.abs((sel.getBoundingClientRect().top+sel.getBoundingClientRect().bottom)/2-(pts.getBoundingClientRect().top+pts.getBoundingClientRect().bottom)/2)<12:null,
      bad:/undefined|NaN/.test(document.body.innerText),docScrollW:document.documentElement.scrollWidth};});
  out.skillsPct=(100*out.skills.view.h/out.skills.vh).toFixed(1);
  await pg.screenshot({path:path.join(OUT,'v0215-skills-390.png')});
  // People
  await pg.click('.tab[data-t="people"]');await pg.waitForTimeout(500);await dismiss();
  await pg.evaluate(()=>{const m=document.getElementById('main');const h=[...m.querySelectorAll('h3')].find(x=>/Shinobi you can meet/.test(x.textContent));if(h)m.scrollTop=h.offsetTop-10;});
  await pg.waitForTimeout(200);
  out.people=await pg.evaluate(()=>{const t=document.getElementById('main').innerText;return {met:(t.match(/Met: [^\n]*/g)||[]),remembered:(t.match(/Remembered[^\n]*/g)||[]),bad:/undefined|NaN/.test(document.body.innerText),text:t.slice(0,1600)};});
  await pg.screenshot({path:path.join(OUT,'v0215-people-met-390.png')});
  // Yearly recap
  await pg.click('#age-btn');await pg.waitForTimeout(700);
  for(let i=0;i<8;i++){const btns=await pg.$$('#mbox button');let clicked=false;for(const btn of btns){const t=(await btn.innerText()).trim();if(!/Continue|OK|Close/i.test(t)){await btn.click().catch(()=>{});clicked=true;await pg.waitForTimeout(300);break;}}
    const hasWorld=await pg.evaluate(()=>/World this year/.test(document.body.innerText));if(hasWorld)break;if(!clicked)break;}
  await pg.waitForTimeout(400);
  out.recap=await pg.evaluate(()=>{const el=document.querySelector('#modal.on, #modal.show, #mbox')||document.body;const t=el.innerText;const w=t.indexOf('World this year');
    const sc=[...document.querySelectorAll('#mbox *')].find(e=>/World this year/.test(e.textContent)&&e.scrollHeight>e.clientHeight);
    return {world:w>=0,worldText:w>=0?t.slice(w,w+500):null,bad:/undefined|NaN/.test(document.body.innerText),text:t.slice(0,1200)};});
  await pg.screenshot({path:path.join(OUT,'v0215-recap-world-390.png')});
  // if World this year is below the fold, scroll to it and take a second shot
  const scrolled=await pg.evaluate(()=>{const els=[...document.querySelectorAll('body *')].filter(e=>/World this year/.test(e.textContent));const leaf=els[els.length-1];if(!leaf)return false;
    let p=leaf.parentElement;while(p&&p!==document.body){if(p.scrollHeight>p.clientHeight+2&&/auto|scroll/.test(getComputedStyle(p).overflowY)){p.scrollTop=leaf.offsetTop-p.offsetTop-60;return true;}p=p.parentElement;}
    leaf.scrollIntoView({block:'center'});return true;});
  await pg.waitForTimeout(200);
  if(scrolled)await pg.screenshot({path:path.join(OUT,'v0215-recap-world-scrolled-390.png')});
  out.errors=errs;
  console.log(JSON.stringify(out,null,1));
  await b.close();
})();
