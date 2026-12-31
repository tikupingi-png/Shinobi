// Built game. Use real manual turns, then inspect the pixels and exercise the Bloodline UI.
const withPage=require('./cine-render'),assert=require('node:assert/strict');
withPage(async p=>{
  await p.click('#c-go');
  const sets={izuna:['severance','zero_gap'],fugaku:['beastcmd','foresight'],
    kagami:['mirrorworld','trueface'],tajima:['blooddebt','fathershield'],
    madara:['record','rewind'],naori:['reality','echo_loop'],naka:['false_fate','fate_rev'],
    sasuke:['pyre','shaper']};
  await p.evaluate(async sets=>{
    const G=ShinobiLife,B=G.combat,C=ShindaiCinema.camera,M=G.mku,seen=[],orig=EYEFX.play;
    const check=(v,m)=>{if(!v)throw Error(m);};
    for(const pair of Object.values(M.sets))for(const id of [pair.L,pair.R]){
      check(ShindaiCinema.eyeScene(id),'missing scene '+id);
    }
    EYEFX.play=(eye,o)=>{if(o?.cine)seen.push(o.cine);return true;};
    window.setupEyes=set=>{
      window.SL_AUTO=true;
      G.newLife({name:'Aoi',clan:'clan_uchiha',village:'village_konoha',sex:'f',by:40});
      const s=G.state();
      Object.assign(s,{age:30,rank:'jonin',level:76});
      s.kg.kg_sharingan={stage:3,mastery:100};
      s.ey=s.ey||{};s.ey.sock={L:'kg_sharingan',R:'kg_sharingan'};
      window.SL_FORCE_MKU=set;G.awaken('kg_mangekyo_sharingan','test');
      window.SL_FORCE_MKU=null;window.SL_AUTO=false;
      check(s.mk?.L?.set===set,'opening '+set);
      return s;
    };
    function duel(id){
      const c=B.newCombat({kind:'duel',rank:'A',title:'Test',enemy:B.genEnemy('A'),lethal:false});
      c.e.who=null;c.e.skip=10;c.e.speed=1;c.p.speed=500;c.p.ch=c.p.maxch=1000;
      c.p.hp=c.p.maxhp=c.e.hp=c.e.maxhp=90000;
      c.manualCast=id;c.spar=1;c.p.dodge=-999;c.e.dodge=-999;
      return c;
    }
    for(const [set,powers] of Object.entries(sets)){
      const s=setupEyes(set);
      for(const [i,kind] of powers.entries()){
        const id=i?'eye:R':'eye:L',c=duel(id);
        c.p.skip=1;B.step(c,id);
        check(!seen.length,'interrupted '+kind);
        if(kind==='rewind'){
          WN._t.act(c,c.e,c.p,'basic');check(c.p.hp<c.p.maxhp,'opposing blow');
        }
        if(kind==='blooddebt')c.p.debt=45000;
        if(kind==='beastcmd')c.e.beastK=1;
        if(kind==='shaper')ENTON.light(c.e,c.p,3,1);
        if(kind==='reality')c.e.shield=300;
        if(kind==='echo_loop')c.e.lv=20;
        B.step(c,id);
        const o=seen.shift();
        check(o?.kind===kind&&o.eye===set&&o.eyePair?.join(',')===set+','+set&&o.intro===.8&&o.length===6&&c.p.ch<1000,'cast '+kind+' '+JSON.stringify(o));
        if(kind==='rewind')check(o.meta.restored>0&&c.p.hp===c.p.maxhp,'rewind');
        if(kind==='blooddebt')check(o.meta.debt===.5&&!c.p.debt,'paid debt');
        if(kind==='beastcmd')check(o.meta.beast&&c.e.skip,'command');
        if(kind==='reality')check(o.meta.guarded&&!c.e.shield,'stripped guard');
        if(kind==='shaper')check(o.meta.heat===1&&c.p.flameShield,'ignited spikes');
        if(kind==='echo_loop')check(o.meta.sealed&&c.e.hp===0,'closed loop');
        const other=duel(id);other.e.lv=80;other.e.shield=0;other.e.mods=[];other.e.phase=0;
        B.step(other,id);
        const clean=seen.shift();
        check(clean?.kind===kind&&!clean.repeat,'fresh battle '+kind);
        if(Object.keys(o.meta).length){
          const key=Object.keys(o.meta)[0];
          check(Object.hasOwn(clean.meta,key)&&!clean.meta[key],'baseline '+kind+' '+JSON.stringify(clean.meta));
        }
        other.p.cds={};other.p.strain=0;other.e.skip=10;
        B.step(other,id);
        const repeat=seen.shift();
        check(repeat?.kind===kind&&repeat.repeat&&!repeat.intro&&repeat.length===1.35,'repeat '+kind);
        const before=JSON.stringify(s);
        await C.load(o);
        const frame=(scene,t)=>{
          const v=C.create(scene,'Low');v.size(390,844,1);
          const pixels=v.draw(scene.intro+t).toDataURL('image/jpeg',.4);v.free();return pixels;
        };
        check(frame(o,2.52)!==frame(o,3.8)&&frame(repeat,.45).length>4800,'motion '+kind);
        if(Object.keys(o.meta).length)check(frame(o,2.52)!==frame(clean,2.52)||frame(o,3.85)!==frame(clean,3.85),'variant '+kind);
        check(before===JSON.stringify(s),'animation changed save '+kind);
      }
    }
    setupEyes('kagami');
    const b=Field.create({title:'Hill',us:[],lethal:false,them:[{gen:1,tier:'C',pl:40,n:'Guard'}]});
    b.c.p.ch=b.c.p.maxch=1000;
    Field.round(b,Field.list(b,b.units[0]).find(x=>x.id==='eye:L'));
    check(seen.shift()?.kind==='mirrorworld','field');
    window.SL_AUTO=true;B.step(duel('eye:R'),'eye:R');window.SL_AUTO=false;
    check(!seen.length,'auto or extra casts');EYEFX.play=orig;
    localStorage.setItem('shindai.cinema','Low');
  },sets);
  console.log('PASS all pair mappings, 16 paid socket casts, interrupts, variants, repeats, squad and auto');
  for(const [width,height,set] of [[390,844,'madara'],[834,1194,'fugaku'],[390,844,'shisui']]){
    await p.setViewportSize({width,height});
    await p.evaluate(set=>{setupEyes(set);ShinobiLife.setTab('blood');},set);
    await p.tap('button[data-cg=blood]');
    const buttons=p.locator('[data-wish-preview]'),fx=p.locator('#eyefx.cine');
    assert.equal(await buttons.count(),2);
    const state=()=>p.evaluate(()=>JSON.stringify(ShinobiLife.state()));
    for(let i=0;i<2;i++){
      const before=await state(),box=await buttons.nth(i).boundingBox();
      assert(box.height>=44&&box.x>=0&&box.x+box.width<=width+1);
      await buttons.nth(i).tap();await fx.waitFor();
      assert.equal((await fx.locator('canvas').boundingBox()).width,width);
      await fx.locator('button').tap();await fx.waitFor({state:'detached'});
      assert.equal(await state(),before,'replay changed life '+set);
    }
  }
  console.log('PASS 390px and 834px Bloodline replays, no costs or save changes');
},{gpu:false}).catch(error=>{console.error(error);process.exit(1);});
