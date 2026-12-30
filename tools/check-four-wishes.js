// Play through the wish page without forcing a pattern. Serve the built game on port 3103.
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const url=process.env.APP_URL||'http://127.0.0.1:3103/';
const sets=['hollow','floating','lastlove','ancestors'];
async function check(browser){
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  p.setDefaultTimeout(16000);
  p.setDefaultNavigationTimeout(55000);
  const errors=[],packs=new Set();
  p.on('pageerror',err=>errors.push(err.message));
  p.on('response',r=>{
    const f=new URL(r.url()).pathname;
    if(/\/(quests|mangekyo)\//.test(f)&&r.status()>=400)errors.push(f);
    if(f.includes('/quests/')&&f.endsWith('.json')&&r.ok())packs.add(f);
  });
  await p.addInitScript(()=>{localStorage.setItem('shindai.intro','off');localStorage.setItem('shindai.cinema','Low');});
  await p.goto(url,{waitUntil:'domcontentloaded'});
  await p.click('#c-go');
  const next=p.locator('#owneyes .oe-ch button'),fx=p.locator('#eyefx');
  const state=()=>p.evaluate(()=>JSON.stringify(ShinobiLife.state()));
  const skip=async()=>{await p.locator('#eyefx button').tap();await fx.waitFor({state:'detached'});};
  const goBlood=async()=>{await p.evaluate(()=>ShinobiLife.setTab('blood'));await p.tap('button[data-cg=blood]');};
  for(const [i,set] of sets.entries()){
    const width=i%2?834:390;
    await p.setViewportSize({width,height:i%2?1194:844});
    await p.evaluate(async()=>{
      const G=ShinobiLife;
      G.newLife({name:'Aoi',clan:'clan_uchiha',village:'village_konoha',sex:'f',by:40});
      const s=G.state();Object.assign(s,{age:18,level:25,family:[],kids:[],partner:null});
      s.kg.kg_sharingan={stage:3,mastery:100};s.ey=s.ey||{};s.ey.sock={L:'kg_sharingan',R:'kg_sharingan'};
      await _QUESTS_API.loadAllPacks();
      G.awaken('kg_mangekyo_sharingan','Ren Uchiha');
    });
    await next.first().waitFor();
    if(i===0)await p.reload({waitUntil:'domcontentloaded'});
    await next.first().tap();
    assert.equal(await next.count(),5);
    await next.nth(i).tap();
    await fx.waitFor();
    const st=await p.evaluate(()=>{const s=ShinobiLife.state();return ShinobiLife.mku.sets[s.mk.set];});
    assert.equal(st.id,set);assert.match(await fx.innerText(),new RegExp(st.name,'i'));
    await fx.tap();await fx.waitFor({state:'detached'});
    assert.deepEqual(await p.locator('#owneyes img').evaluateAll(imgs=>imgs.map(im=>im.getAttribute('src'))),[st.img,st.img]);
    await next.first().tap();
    if(i===0||i===3)await p.reload({waitUntil:'domcontentloaded'});
    assert.deepEqual(await p.evaluate(()=>ShinobiLife.mku.eyes().map(e=>e.abId)),[st.L,st.R,'susanoo']);
    await goBlood();
    const buttons=p.locator('[data-wish-preview]');
    assert.equal(await buttons.count(),2);
    for(const id of [st.L,st.R]){
      const button=p.locator('[data-wish-preview="'+id+'"]');
      const prior=await state();
      const bounds=await button.boundingBox();
      assert(bounds.height>=44&&bounds.x>=0&&bounds.x+bounds.width<=width+1);
      await button.tap();
      await fx.waitFor();
      assert.equal(await fx.getAttribute('aria-label'),await p.evaluate(id=>ShinobiLife.mku.ab[id].n,id));
      const size=await fx.locator('canvas').boundingBox();assert.equal(size.width,width);
      await skip();
      assert.equal(await state(),prior,'preview changed the life');
    }
    const result=await p.evaluate(async set=>{
      const s=ShinobiLife.state(),M=ShinobiLife.mku;
      s.kg.kg_eternal_mangekyo_sharingan={stage:0,mastery:0};
      const eye=set+'+ems',ims=[set,eye].map(x=>EYEFX.preloadEye(x));await Promise.all(ims.map(im=>im.decode()));
      const v=document.createElement('canvas');v.width=390;v.height=480;const c=v.getContext('2d');
      const frame=(eye,t)=>{EYEFX.draw(c,390,480,{eye},t);return v.toDataURL();};
      return [ims[1].naturalWidth,frame(eye,2.4)!==frame(set,2.4),M.eyes().every(x=>x.img===M.sets[set].emsImg)];
    },set);
    assert.deepEqual(result,[512,true,true]);
    console.log(width+'px · '+st.name+' · chosen, both previews, Eternal iris');
  }
  assert(packs.size>=24,'expected full story pack set');assert.deepEqual(errors,[]);
  console.log(packs.size+' packs · reload before and after the wish, no forced eyes or preview costs');
}
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-webgl']});
  try{await check(b);}finally{await b.close();}
})().catch(err=>{console.error(err.stack?.slice(0,800));process.exitCode=1;});
