// The eye animations in a real browser: every eye draws, the awakening shows one, a tap ends it, a fight shows the jutsu, off means off, nothing stays on the screen.
const withPage=require('./cine-render');
const fail=m=>{throw Error('SMOKE-EYEFX FAIL: '+m)};
withPage(async (p,errs)=>{
 const out=process.env.EFX_OUT;
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('shindaiSpin_v1','{"god":1}');});await p.reload();await p.waitForTimeout(600);await p.evaluate(()=>{window.SL_DEBUG=true;});await p.fill('#c-name','Aoi');await p.selectOption('#c-clan','clan_uchiha');await p.click('#c-go');await p.waitForTimeout(200);
 const n=await p.evaluate(()=>{let k=0;for(const e of ['s0','s1','s2','s3','byakugan','tenseigan','rinnegan','rinne','ketsuryugan'].concat(ShinobiLife.mku.setIds,ShinobiLife.mku.setIds.map(x=>x+'+ems')))for(const j of [undefined,'','flames','moon','giant'])for(const t of [0,.2,.8,1.1,2,4]){const c=document.createElement('canvas');c.width=195;c.height=420;EYEFX.draw(c.getContext('2d'),195,420,{eye:e,jutsu:j,blood:1},t);if(t===2&&!j){const d=c.getContext('2d').getImageData(0,0,195,420).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2];if(s<50000)throw Error('nothing to see: '+e);}k++;}return k;});
 const missing=await p.evaluate(async()=>{const o=[];for(const f of new Set(Object.values(EYEFX.JUTSU))){if(EYEFX.procedural.includes(f)){
   const cv=document.createElement('canvas');cv.width=240;cv.height=390;
   const ctx=cv.getContext('2d');
   EYEFX.draw(ctx,240,390,{eye:'itachi',jutsu:f},.92);
   const pixels=ctx.getImageData(0,229,240,158).data;
   if(!pixels.some((v,i)=>i%4!==3&&v>50))o.push(f);
   continue;
 }const im=new Image();im.src='eyefx/'+f+'.webp';try{await im.decode();}catch(e){o.push(f);}}return o.concat(Object.keys(EYEFX.JUTSU).filter(a=>!ShinobiLife.mku.ab[a]));});if(missing.length)fail('no picture or no such power: '+missing);
 const up=()=>p.evaluate(()=>!!document.getElementById('eyefx'));
 const clear=async()=>{for(let i=0;i<30&&await p.$('#modal.on');i++){await p.evaluate(()=>{const q=[...document.querySelectorAll('#modal.on button')];q[q.length-1].click();});await p.waitForTimeout(20);}};
 await clear();await p.evaluate(()=>{const S=ShinobiLife.state();S.age=20;S.rank='jonin';S.level=70;S.kg.kg_sharingan={stage:3,mastery:90};S.ey=S.ey||{};S.ey.sock={L:'kg_sharingan',R:'kg_sharingan'};SL_FORCE_MKU='itachi';ShinobiLife.awaken('kg_mangekyo_sharingan','test');SL_FORCE_MKU=null;});
 if(!await up())fail('the awakening shows nothing');await p.waitForTimeout(2000);await p.waitForTimeout(700);if(out)await p.screenshot({path:out+'/a.png'});await p.waitForTimeout(1700);if(await up())fail('it does not end by itself');
 await clear();
 // A promotion scene may be on the screen: the eyes wait behind it now, so finish it first.
 const fight=async a=>{for(let i=0;i<20&&await p.$('#shindai-moment');i++){await p.evaluate(()=>document.getElementById('shindai-moment')?.click());await p.waitForTimeout(250);}await p.evaluate(a=>{const d=document.createElement('button');d.setAttribute('data-cb',a);d.id='tb';document.body.appendChild(d);d.click();d.remove();
 {
    if(EYEFX.busy())throw Error('a tap alone played '+a);
    const api=ShinobiLife.combat,c=api.newCombat({kind:'duel',rank:'B',title:'eye check',enemy:api.genEnemy('B')});
    c.manualCast=a;c.e.skip=4;c.p.speed=450;c.e.speed=1;c.p.ch=c.p.maxch=10000;c.e.hp=c.e.maxhp=50000;
    c.p.skip=1;api.step(c,a);
    if(EYEFX.busy())throw Error('interrupted eye move played '+a);
    api.step(c,a);
    const title=document.querySelector('#eyefx.cine')?.getAttribute('aria-label');
    if(title!==({'eye:R':'Amaterasu','eye:L':'Tsukuyomi','eye:sus':'Susanoo'})[a])
      throw Error('unexpected scene for '+a+': '+title);
 }},a);};
 for(const [i,a] of ['eye:R','eye:L','eye:sus'].entries()){await fight(a);if(!await up())fail(a+' shows nothing');await p.waitForTimeout(1200);if(out)await p.screenshot({path:out+'/j'+i+'.png'});await p.click('#eyefx');await p.waitForTimeout(350);if(await up())fail('a tap does not end it');}
 await p.evaluate(()=>{
   const S=ShinobiLife.state(),api=ShinobiLife.combat,seen=[],play=EYEFX.play;
   S.kg.kg_eternal_mangekyo_sharingan={stage:1,mastery:90};
   S.mk.donorSet='obito';S.mk.u2='kamui_long';S.mk.u2s=['kamui_short'];
   EYEFX.play=(_,o)=>{seen.push(o.cine);return true;};
   const c=api.newCombat({kind:'duel',rank:'B',title:'Donor',enemy:api.genEnemy('B')});
   c.p.ch=c.p.maxch=10000;c.e.hp=c.e.maxhp=900000;c.e.skip=8;c.p.speed=450;c.e.speed=1;
   for(const action of ['eye:i','eye:i2']){c.manualCast=action;api.step(c,action);}
   EYEFX.play=play;
   if(seen.length!==2||seen.some(x=>x.kind!=='warp'||x.eye!=='obito+ems'||x.eyePair)||seen[0].repeat||!seen[1].repeat)
     throw Error('Donor pattern or repeat missing '+JSON.stringify(seen));
 });
 await p.evaluate(()=>localStorage.setItem(EYEFX.KEY,'off'));if(await p.evaluate(()=>EYEFX.play('s3',{})))fail('off is not off');
 await p.evaluate(()=>localStorage.removeItem(EYEFX.KEY));await p.emulateMedia({reducedMotion:'reduce'});if(await p.evaluate(()=>EYEFX.play('s3',{})))fail('shown although the device asks for less motion');
 if(errs.length)fail(errs.join(' | '));console.log('SMOKE-EYEFX OK: '+n+' pictures');},{gpu:false}).catch(e=>{console.error(e);process.exit(1)});
