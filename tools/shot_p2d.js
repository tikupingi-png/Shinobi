// p2d screenshots + layout measures at 390x844. Usage: NODE_PATH=/workspace/shinobi/p4/pw/node_modules node tools/shot_p2d.js [label]
const path=require('path'),fs=require('fs');const {webkit}=require('playwright');
const APP=process.env.APPDIR||path.join(__dirname,'..'),OUT=process.env.SHOTDIR||'/workspace/shinobi/app-p2d-shots',LABEL=process.argv[2]||'p2d';
const measure=()=>{
  const r=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {top:Math.round(b.top),bottom:Math.round(b.bottom),h:Math.round(b.height),w:Math.round(b.width)};};
  const nx=document.querySelector('.xpnext');let lines=null;
  if(nx){const rg=document.createRange();rg.selectNodeContents(nx);const tops=new Set([...rg.getClientRects()].filter(x=>x.width>0).map(x=>Math.round(x.top/4)));lines=tops.size;}
  return {xpnext:r('.xpnext'),xpnextText:nx&&nx.textContent,xpnextLines:lines,lib:r('.lib-open'),stTop:r('.st-top'),view:r('.st-view'),
    scrollW:document.documentElement.scrollWidth};
};
(async()=>{
  const b=await webkit.launch();const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.join(APP,'index.html'));await pg.evaluate(()=>localStorage.clear());await pg.reload();
  await pg.fill('#c-name','Aoi');await pg.selectOption('#c-clan','clan_hyuga');await pg.click('#c-go');await pg.waitForTimeout(400);
  await pg.evaluate(()=>{const S=window.ShinobiLife.state();S.age=12;S.rank='genin';S.level=7;S.sp=4;S.nature='fire';});
  await pg.evaluate(()=>window.ShinobiLife.save&&window.ShinobiLife.save());
  const dismiss=async()=>{for(let i=0;i<5;i++){const m=await pg.$('#modal.on');if(!m)break;const btn=await pg.$('#modal.on button');if(!btn)break;await btn.click().catch(()=>{});await pg.waitForTimeout(200);}};
  await dismiss();
  await pg.click('.tab[data-t="skills"]');await pg.waitForTimeout(500);await dismiss();
  await pg.click('.tab[data-t="skills"]').catch(()=>{});await pg.waitForTimeout(300);
  console.log(LABEL,'skills',JSON.stringify(await pg.evaluate(measure)));
  await pg.screenshot({path:path.join(OUT,LABEL+'-skills-genin-390.png')});
  if(/^p2d/.test(LABEL)){
    const lib=await pg.$('.lib-open');if(lib){await lib.click();await pg.waitForTimeout(400);
      const c=await pg.$('.lib-tier[data-g="B"]');if(c){await c.click();await pg.waitForTimeout(300);}
      await pg.screenshot({path:path.join(OUT,'p2d-library-requirements-390.png')});
      // p2d v0219: scroll the Library to the bottom and check the last item is reachable above the nav
      const lm=await pg.evaluate(()=>{const lib=document.querySelector('.lib'),cs=getComputedStyle(lib);return {oy:cs.overflowY,sh:lib.scrollHeight,ch:lib.clientHeight};});
      await pg.evaluate(()=>{document.querySelector('.lib').scrollTop=1e6;});await pg.waitForTimeout(300);
      const lb=await pg.evaluate(()=>{const rows=[...document.querySelectorAll('.lib-sec, .lib-row')];const r=rows[rows.length-1].getBoundingClientRect(),nav=document.querySelector('footer').getBoundingClientRect();return {scrollTop:Math.round(document.querySelector('.lib').scrollTop),lastBottom:Math.round(r.bottom),navTop:Math.round(nav.top),ok:r.bottom<=nav.top+0.5&&r.top>=0};});
      console.log(LABEL,'library scroll',JSON.stringify(Object.assign(lm,lb)));
      await pg.screenshot({path:path.join(OUT,LABEL+'-library-bottom-390.png')});
      // tap target of the compact Library button (hit area via elementFromPoint)
      await pg.click('.lib-back');await pg.waitForTimeout(300);
      const hit=await pg.evaluate(()=>{const b=document.querySelector('.st-top .lib-open');if(!b)return null;const r=b.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let up=0,dn=0;while(up<40){const e=document.elementFromPoint(cx,cy-up-1);if(e&&(e===b||b.contains(e)))up++;else break;}while(dn<40){const e=document.elementFromPoint(cx,cy+dn+1);if(e&&(e===b||b.contains(e)))dn++;else break;}return {visualH:Math.round(r.height),tapH:up+dn+1,w:Math.round(r.width)};});
      console.log(LABEL,'library button',JSON.stringify(hit));
      console.log('library text:',(await pg.evaluate(()=>{const l=document.querySelector('.lib');return l?l.innerText:'';})).slice(0,400).replace(/\n/g,' | '));}
  }
  console.log('errs',errs);
  await b.close();
})();
