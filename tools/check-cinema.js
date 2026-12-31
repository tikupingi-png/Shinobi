const assert=require('node:assert/strict'),withPage=require('./cine-render');
async function check(p){
  await p.click('#c-go');
  const results=await p.evaluate(async()=>{
    const api=ShindaiCinema,C=api.camera,CB=ShinobiLife.combat,opts={};
    const s=ShinobiLife.state();
    Object.assign(s,{age:26,level:65,rank:'jonin'});
    for(const kind of Object.keys(C.titles)){
      const o=C.details(kind);await C.load(o);
      const full=api.audio.samples(o),r=api.audio.samples(C.details(kind,{repeat:true}));
      if(full.length!==Math.round(o.length*24000)||r.length!==32400||!r.some(x=>Math.abs(x)>.2)||full.some(x=>!Number.isFinite(x)||Math.abs(x)>1))throw Error('sound '+kind);
      const v=C.create(o);v.size(390,844,2);
      const gl=v.gpu;
      v.draw(o.intro+2.6);
      if(v.gpu!==gl)throw Error('WebGL pass dropped');
      v.reduce(390,844);v.draw(o.intro+3.45);v.reduce(390,844);
      if(v.gpu||v.quality!==.45)throw Error('adaptive reduction');
      v.draw(o.intro+4);v.free();
      opts[kind]=[gl,o.length];
    }
    const original=EYEFX.play,seen=[];
    EYEFX.play=(eye,o)=>{if(o.cine)seen.push([o.cine.kind,o.cine.repeat]);return true;};
    const act='t:tq_senju_flying_thunder_god';
    function teach(c){
      c.p.moves=[{id:act,tid:act.slice(2),name:'Flying Thunder God Technique',rank:'S',fx:[{k:'d',p:5,s:'ninjutsu'}],cost:15,cd:0,cat:'off'}];
      c.p.ch=c.p.maxch=100;c.e.hp=c.e.maxhp=90000;c.e.moves=[];c.p.speed=400;c.e.speed=1;
    }
    const c=CB.newCombat({kind:'duel',title:'Cast',rank:'B',enemy:CB.genEnemy('B')});
    teach(c);c.manualCast=act;c.p.skip=1;c.e.skip=10;
    CB.step(c,act);
    if(seen.length)throw Error('interrupted cast counted');
    CB.step(c,act);CB.step(c,act);
    const b=Field.create({title:'Field',us:[],lethal:false,them:[{gen:1,tier:'C',pl:40,n:'Guard'}]});
    teach(b.c);
    const a=Field.list(b,b.units[0]).find(x=>x.id===act);
    Field.round(b,a);
    const sent=seen.length;
    for(const [tid,kind] of [
      ['tq_otsutsuki_almighty_push','push'],['tq_senju_deep_forest','forest'],
      ['tq_uzumaki_reaper_death_seal','reaper'],['tq_uzumaki_chakra_chains','chains'],
      ['tq_kaguya_seedling_fern_dance','fern'],['tq_lib_lightning_kirin','Kirin'],
      ['tq_wind_rasenshuriken','Rasenshuriken']
    ]){
      const def=SHINOBI_DATA.techs[tid],id='t:'+tid;
      const duel=CB.newCombat({kind:'duel',title:'Legends',rank:'B',enemy:CB.genEnemy('B')});
      duel.spar=1;duel.p.moves=[{id,tid,name:def.n,rank:def.r,cat:def.g,cost:def.c,cd:def.cd,fx:def.e}];
      duel.p.ch=duel.p.maxch=10000;duel.e.hp=duel.e.maxhp=90000;duel.e.skip=5;duel.p.speed=400;duel.e.speed=1;
      duel.manualCast=id;duel.p.skip=1;
      CB.step(duel,id);
      if(seen.length!==sent)throw Error('interrupted '+tid);
      CB.step(duel,id);
      api.cast(duel,tid);api.cast({},tid);
      if(JSON.stringify(seen.splice(sent))!==JSON.stringify([[kind,false],[kind,true],[kind,false]]))throw Error('first cast, repeat or new duel '+tid);
    }
    if(C.details('push').eye!=='rinnegan'||C.details('push',{repeat:true}).intro)throw Error('Rinnegan opening');
    const prior=JSON.stringify(s);
    api.cast(b.c,'tq_bijuu_bomb');api.cast(b.c,'tq_senju_edo_tensei');api.cast(b.c,'tq_sg_edo');
    api.cast(b.c,'tq_otsutsuki_planetary_devastation');
    for(const id of ['tq_uchiha_susanoo_ribcage','tq_uchiha_susanoo_perfect'])api.cast(b.c,id);
    if(prior!==JSON.stringify(s))throw Error('visual changed save');
    window.SL_AUTO=true;api.cast({},act.slice(2));window.SL_AUTO=false;
    localStorage.setItem(EYEFX.KEY,'off');api.cast({},act.slice(2));localStorage.removeItem(EYEFX.KEY);
    EYEFX.play=original;
    return {opts,seen};
  });
  assert.equal(results.opts.guardian[1],6);assert.ok(Object.values(results.opts).every(r=>r[0]));
  assert.deepEqual(results.seen,[['flash',false],['flash',true],['flash',false],['bomb',false],['edo',false],['edo',true],['gravity',false],['guardian',false],['guardian',true]]);
  console.log('Committed casts in duel and squad, interrupted action, repeats, disabled/auto, immutable saves, sound, GPU and adaptive tiers passed');
  for(const [width,height,k] of [[390,844,'flash'],[820,1180,'guardian'],[1440,900,'gravity']]){
    await p.setViewportSize({width,height});
    await p.evaluate(k=>{const api=ShindaiCinema;api.cast({},Object.keys(api.ids).find(x=>api.ids[x]===k&&x!=='eye:sus'));},k);
    const root=p.locator('#eyefx.cine');
    await root.waitFor({state:'visible'});
    const pos=await root.locator('canvas').boundingBox();
    assert.equal(pos.width,width);assert.equal(pos.height,height);
    if(width===1440)await p.keyboard.press('Escape');
    else await root.locator('button').click({force:true});
    await root.waitFor({state:'detached',timeout:2600});
  }
  await p.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await p.evaluate(()=>{ShindaiCinema.cast({},'tq_bijuu_bomb');return EYEFX.busy();}),false);
  console.log('390px, tablet, desktop, skip, reduced motion passed');
}
async function fallback(p){
  await p.evaluate(async()=>{
    const api=ShindaiCinema,C=api.camera;
    const toggle=document.createElement('button');api.toggle(toggle);
    for(const preset of ['Cinematic','Balanced','Low','Cinematic']){
      if(api.quality()!==preset)throw Error('quality preference');
      toggle.click();
    }
    localStorage.setItem('shindai.intro.sound','off');
    for(const kind of Object.keys(C.titles)){
      for(const stage of kind==='guardian'?[1,2,3,4,5]:[1]){
        const o=C.details(kind,{stage,hue:stage*42});
        await C.load(o);
        if(api.audio.prepare(o))throw Error('muted');
        const v=C.create(o);v.size(390,844,1);
        if(v.gpu)throw Error('Expected 2D');
        const frame=v.draw(o.intro+2.92);
        if(!frame.getContext('2d').getImageData(0,0,390,844).data.some((n,i)=>i%4!==3&&n>170))throw Error('no visible art '+kind);
        v.free();
      }
    }
  });
  console.log('No WebGL, missing background and kunai, five guardian stages, mute and settings passed');
}
withPage(check).then(()=>withPage(fallback,{gpu:false,fail:['eyefx/ravine.webp','eyefx/kunai.webp']}))
 .catch(e=>{console.error(e);process.exit(1)});
