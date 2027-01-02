#!/usr/bin/env node
// Run against the rebuilt page. Capture only accepted casts, then check their actual camera and sound.
const assert=require('node:assert/strict');
const withPage=require('./cine-render');
withPage(async p=>{
  await p.click('#c-go');
  const packs=await p.evaluate(async()=>{
    const {packs}=await (await fetch('quests/manifest.json')).json();
    await Promise.all(Object.values(packs).map(async url=>{
      const r=await fetch(url);
      if(!r.ok||!await r.json())throw Error(url);
    }));
    return Object.keys(packs).length;
  });
  assert.ok(packs>0);
  const count=await p.evaluate(async()=>{
    const G=ShinobiLife,B=G.combat,C=ShindaiCinema.camera,CF=CLANFIGHT;
    const check=(v,m)=>{if(!v)throw Error(m)};
    window.SL_AUTO=true;
    G.newLife({name:'Aoi',clan:'clan_otsutsuki',village:'village_none',sex:'m',by:40});
    const s=G.state();
    Object.assign(s,{age:30,rank:'jonin',level:60,autoCombat:false});
    window.SL_AUTO=false;
    const orig=EYEFX.play,dice=Math.random,scenes=[],openings=new Set(),seen=[];
    let seed=4;
    Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    EYEFX.play=(eye,o)=>{if(o?.cine)seen.push(o.cine);return true};
    function duel(id){
      Object.assign(s.ot,{e:id,l:4,p:0,h:1});
      const c=B.newCombat({kind:'mission',title:'Test',rank:'B',noKS:true,
        enemy:{name:'Guard',tier:'B',lv:50,base:60,techs:[],kg:[],clan:'clan_otsutsuki'}});
      for(const f of [c.p,c.e]){
        f.maxhp=f.hp=f.start=1e6;f.dodge=-99;f.crit=f.regen=f.shield=0;
        f.nat=[];f.ch=f.maxch=1000;f.mods=[];f.paRules=[];
      }
      c.e.speed=1;c.p.speed=500;c.outmatched=false;c.ratio=1;
      CF.begin(c);check(GODEYES.me(c),'no clan strip '+id);
      return c;
    }
    function press(c,k){
      const st=GODEYES.me(c);
      st.cd={};st.store=94;
      c.p.skip=c.e.skip=0;c.plan=null;
      const plan=INTENT.plan(c);
      plan.act='guard';plan.kind=plan.show=INTENT.kind(c,'guard');
      CF.press(c,'cf:otsutsuki:p:'+k,k==='h');
    }
    function run(id,buttons,off){
      if(off)localStorage.setItem(EYEFX.KEY,'off');else localStorage.removeItem(EYEFX.KEY);
      seed=139;
      const c=duel(id),stats=[],played=new Set();
      for(const k of buttons){
        const label=id+' '+k,repeat=played.has(k),intro=played.size?0:1.5;
        press(c,k);
        const st=GODEYES.me(c);
        stats.push([c.p.ch,c.e.ch,c.p.hp,c.e.hp,st.e,st.store,st.pets,st.kept,st.lent,st.back]);
        if(off){check(!seen.length,'off '+label);continue}
        const o=seen.shift(),family=k==='h'||k==='k';
        const length=family?(k==='h'?4:3):k==='g'?(repeat?1.35:5):(repeat?.8:2.5);
        check(o?.kind==='god_'+(family?'shu':id)+'_'+k,'cast '+label+' '+o?.kind);
        check(o.intro===intro&&o.repeat===repeat&&o.length===length+intro,'timing '+label);
        if(k==='h')check(o.meta.original===id&&o.eye===st.e&&o.eye!==id,'borrowed eye');
        if(k==='k')check(st.back,'family seal');
        if(k==='g'&&id==='shinju')check(o.meta.store===94&&st.store<94,'pre-spend store');
        if(k==='g'&&id==='sozo')check(o.meta.pets===2,'second animal');
        played.add(k);scenes.push(o);
      }
      return JSON.stringify(stats);
    }
    const compare=(id,buttons)=>{
      const off=run(id,buttons,true),on=run(id,buttons,false);
      check(on===off,'damage or chakra changed '+id+' '+off+' vs '+on);
    };
    for(const id of GODEYES.IDS){
      const keys=Object.keys(GODEYES.BTN[id]).filter(k=>GODEYES.BTN[id][k]);
      compare(id,keys.concat(keys));
    }
    compare('shinju',['k','h']);
    check(scenes.length===54,'expected 26 full, 26 repeats and two Shūkon');
    const thrower=duel('kokugan');
    GODEYES.me(thrower).kept=2;press(thrower,'d');seen.shift();press(thrower,'g');
    check(seen[0]?.meta.kept===2&&GODEYES.me(thrower).kept===0,'throw back after Shrink');
    scenes.push(seen.shift());
    const made=new Set();
    for(let i=0;i<4;i++){
      const c=duel('sozo');c.turn=12+i;press(c,'a');
      made.add(seen[0]?.meta.made);scenes.push(seen.shift());
    }
    check(made.size===4,'creation variants '+[...made]);
    const c=duel('shinju'),cast=()=>ShindaiCinema.godCast(c,'shinju','a',GODEYES.me(c));
    c.auto0=true;cast();c.auto0=false;s.autoCombat=true;cast();s.autoCombat=false;
    window.SL_AUTO=true;cast();window.SL_AUTO=false;
    check(!seen.length,'automatic fight');
    const capture=EYEFX.play;EYEFX.play=()=>false;cast();EYEFX.play=capture;cast();
    check(seen.shift()?.intro===1.5,'refused queue consumed first cast');
    Math.random=dice;EYEFX.play=orig;
    const before=JSON.stringify(s);
    for(const o of scenes){
      await C.load(o);
      const samples=ShindaiCinema.audio.samples(o);
      check(samples.every(Number.isFinite)&&samples.some(x=>x!==0),'sound '+o.kind);
      for(const [w,h] of [[390,844],[834,1194]]){
        const v=C.create(o,'Low');v.size(w,h,1);
        const snap=t=>v.draw(t).toDataURL('image/jpeg',.4);
        if(o.intro&&w===390)openings.add(snap(1.23));
        const at=u=>snap(o.intro+u*(o.length-o.intro));
        const a=at(.23),b=at(.67);
        check(a!==b&&b.length>4300,'blank/static '+o.kind+' '+w);
        at(0);at(.93);v.free();
      }
    }
    check(openings.size===9,'expected nine original patterns, got '+openings.size);
    check(JSON.stringify(s)===before,'camera wrote to save');
    return scenes.length;
  });
  console.log(count+' scene cases with sound and '+packs+' quest packs');
  // Exercise the real queue, overlay, skip and cancellation paths.
  await p.evaluate(()=>{
    localStorage.setItem('shindai.intro.sound','off');
    window.showEye=()=>{
      window.fight={};
      ShindaiCinema.godCast(fight,'shinju','g',{store:85});
    };
  });
  const clean=()=>p.waitForFunction(()=>!EYEFX.busy()&&!document.querySelector('#eyefx,.cine'),null,{timeout:1600});
  for(const [width,height] of [[390,844],[834,1194]]){
    await p.setViewportSize({width,height});
    for(const mode of ['tap','over','leave']){
      await p.evaluate(()=>showEye());
      await p.waitForSelector('#eyefx canvas',{timeout:1500});
      await p.waitForTimeout(300);
      assert.ok(await p.evaluate(()=>EYEFX.busy()));
      if(mode==='tap')await p.touchscreen.tap(width/2,height/2);
      if(mode==='over')await p.evaluate(()=>fight.over=true);
      if(mode==='leave')await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
      await clean();
    }
  }
  await p.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await p.evaluate(()=>{showEye();return EYEFX.busy()}),false);
  await clean();
  console.log('PASS Ōtsutsuki buttons, repeats, timing, damage, chakra, skip, fight end, page exit and reduced motion at 390 and 834 px');
},{gpu:false}).catch(error=>{console.error(error);process.exit(1)});
