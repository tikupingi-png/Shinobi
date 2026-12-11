// v0.2.14 screenshots at 390x844 (Skills picker + Ninja/rank screen + politics screen). Usage: NODE_PATH=/workspace/shinobi/p4/pw/node_modules node tools/shot_v0214.js
const path=require('path');const {webkit}=require('playwright');
const APP=path.join(__dirname,'..'),OUT='/workspace/shinobi-v0214-shots';
const measure=()=>{
  const r=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {top:Math.round(b.top),bottom:Math.round(b.bottom),h:Math.round(b.height),w:Math.round(b.width)};};
  const sel=document.getElementById('st-branch');
  const txt=document.body.innerText;
  return {vh:innerHeight,view:r('.st-view'),sel:r('#st-branch'),pts:r('.st-top .st-pts'),
    selects:document.querySelectorAll('#main select').length,oldChips:document.querySelectorAll('.stbr,.st-tabs').length,
    options:sel?[...sel.options].map(o=>o.textContent):[],value:sel&&sel.value,
    undefinedOrNaN:/undefined|NaN/.test(txt),docScrollW:document.documentElement.scrollWidth};
};
(async()=>{
  const b=await webkit.launch();const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
  await pg.goto('file://'+path.join(APP,'index.html'));await pg.evaluate(()=>localStorage.clear());await pg.reload();
  await pg.fill('#c-name','Hinata');await pg.selectOption('#c-clan','clan_hyuga');await pg.click('#c-go');
  await pg.waitForTimeout(400);
  const dismiss=async()=>{for(let i=0;i<6;i++){const btn=await pg.$('#modal.on button, #modal.show button');if(!btn)break;await btn.click().catch(()=>{});await pg.waitForTimeout(200);}};
  await dismiss();
  // make it a Jōnin with some politics state so the rank/politics card is populated
  await pg.evaluate(()=>{const S=window.ShinobiLife.state();S.age=30;S.level=40;S.rank='jonin';S.rep=70;S.missions={D:5,C:5,B:4,A:2,S:0};if(window.P4)P4.ensure(S);S.villageStanding=72;S.clanStanding=65;});
  await pg.click('.tab[data-t="ninja"]');await pg.waitForTimeout(400);await dismiss();
  await pg.click('.tab[data-t="ninja"]').catch(()=>{});await pg.waitForTimeout(300);
  const ninja=await pg.evaluate(()=>{const m=document.getElementById('main');const t=m.innerText;return {undefinedOrNaN:/undefined|NaN/.test(document.body.innerText),text:t.slice(0,900),polBtn:[...document.querySelectorAll('#main button')].map(b=>b.textContent).filter(x=>/politics/i.test(x))};});
  await pg.screenshot({path:path.join(OUT,'v0214-ninja-rank-390.png')});
  // politics screen
  let pol=null;
  const pb=await pg.$('#main button:has-text("Ranks & politics")');
  if(pb){await pb.click();await pg.waitForTimeout(500);
    pol=await pg.evaluate(()=>{const s=document.getElementById('p4scr');return {open:!!s&&getComputedStyle(s).display!=='none',undefinedOrNaN:/undefined|NaN/.test(document.body.innerText),text:(s||document.body).innerText.slice(0,900)};});
    await pg.screenshot({path:path.join(OUT,'v0214-politics-390.png')});
    const cl=await pg.$('#p4scr button:has-text("Close"), #p4scr [data-p4="close"], #p4scr button:has-text("✕")');if(cl)await cl.click().catch(()=>{});await pg.waitForTimeout(300);
    await pg.evaluate(()=>{const s=document.getElementById('p4scr');if(s)s.remove();});}
  await pg.click('.tab[data-t="skills"]');await pg.waitForTimeout(500);await dismiss();
  await pg.click('.tab[data-t="skills"]').catch(()=>{});await pg.waitForTimeout(300);
  const a=await pg.evaluate(measure);
  await pg.screenshot({path:path.join(OUT,'v0214-skills-390.png')});
  console.log(JSON.stringify({skills:a,pctSkills:(100*a.view.h/a.vh).toFixed(1),ninja,pol,errors:errs},null,1));
  await b.close();
})();
