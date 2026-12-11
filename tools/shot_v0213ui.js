// v0.2.13ui screenshots at 390x844. Usage: NODE_PATH=/workspace/shinobi/p4/pw/node_modules node tools/shot_v0213ui.js
const path=require('path');const {webkit}=require('playwright');
const APP=path.join(__dirname,'..'),OUT='/workspace/shinobi-v0213ui-shots';
const measure=()=>{
  const r=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {top:Math.round(b.top),bottom:Math.round(b.bottom),h:Math.round(b.height),w:Math.round(b.width)};};
  const sel=document.getElementById('st-branch');
  return {vh:innerHeight,view:r('.st-view'),wrap:r('.st-wrap'),legend:r('.st-legend'),top:r('.st-top'),title:r('.st-title'),sel:r('#st-branch'),pts:r('.st-top .st-pts'),footer:r('footer'),
    selects:document.querySelectorAll('#main select').length,oldChips:document.querySelectorAll('.stbr,.st-tabs').length,
    options:sel?[...sel.options].map(o=>o.textContent):[],value:sel&&sel.value,
    titleText:(document.querySelector('.st-title')||{}).textContent,
    docScrollW:document.documentElement.scrollWidth,bodyScrollW:document.body.scrollWidth,mainScrollW:document.getElementById('main').scrollWidth,
    viewScrollW:(document.getElementById('st-view')||{}).scrollWidth,viewClientW:(document.getElementById('st-view')||{}).clientWidth,
    overflowX:getComputedStyle(document.getElementById('st-view')).overflowX};
};
(async()=>{
  const b=await webkit.launch();const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.join(APP,'index.html'));await pg.evaluate(()=>localStorage.clear());await pg.reload();
  await pg.fill('#c-name','Hinata');await pg.selectOption('#c-clan','clan_hyuga');await pg.click('#c-go');
  await pg.waitForTimeout(400);
  // dismiss any pop-up
  for(let i=0;i<4;i++){const btn=await pg.$('#modal.on button, #modal.show button');if(!btn)break;await btn.click().catch(()=>{});await pg.waitForTimeout(200);}
  await pg.click('.tab[data-t="skills"]');await pg.waitForTimeout(500);
  for(let i=0;i<4;i++){const m=await pg.$('#modal');const vis=m&&await m.evaluate(e=>getComputedStyle(e).display!=='none'&&e.classList.length>0);if(!vis)break;const btn=await pg.$('#modal button');if(!btn)break;await btn.click().catch(()=>{});await pg.waitForTimeout(200);}
  await pg.click('.tab[data-t="skills"]').catch(()=>{});await pg.waitForTimeout(300);
  const a=await pg.evaluate(measure);
  await pg.screenshot({path:path.join(OUT,'v0213ui-skills-all-390.png')});
  const target=a.options.find(o=>/Gentle Fist/.test(o));
  const val=await pg.$eval('#st-branch',(s,t)=>{const o=[...s.options].find(o=>o.textContent===t);return o&&o.value;},target);
  await pg.selectOption('#st-branch',val);await pg.waitForTimeout(400);
  const c=await pg.evaluate(measure);
  await pg.screenshot({path:path.join(OUT,'v0213ui-skills-branch-390.png')});
  const pct=m=>(100*m.view.h/m.vh).toFixed(1);
  console.log(JSON.stringify({all:a,branch:c,pctAll:pct(a),pctBranch:pct(c),errors:errs},null,1));
  await b.close();
})();
