// Exercise paid sockets in the built browser game, including a target who will live to old age.
const withPage=require('./cine-render');
withPage(async p=>{
  await p.click('#c-go');
  await p.evaluate(async()=>{
    const G=ShinobiLife,B=G.combat,C=ShindaiCinema.camera,seen=[],orig=EYEFX.play;
    EYEFX.play=(eye,o)=>{if(o?.cine)seen.push(o.cine);return true;};
    const check=(v,m)=>{if(!v)throw Error(m);};
    const cases={hollow:['tear','husk'],floating:['endflame','lifetime'],
      lastlove:['deathday','lovehate'],ancestors:['thousandeyes','memorial']};
    for(const [set,kinds] of Object.entries(cases)){
      window.SL_AUTO=true;
      G.newLife({name:'Aoi',clan:'clan_uchiha',village:'village_konoha',sex:'f',by:40});
      const s=G.state();
      Object.assign(s,{age:30,rank:'jonin',level:60});
      s.kg.kg_sharingan={stage:3,mastery:100};
      s.ey=s.ey||{};s.ey.sock={L:'kg_sharingan',R:'kg_sharingan'};
      window.SL_FORCE_MKU=set;G.awaken('kg_mangekyo_sharingan','test');
      window.SL_FORCE_MKU=null;window.SL_AUTO=false;
      check(s.mk?.L?.set===set,'opening '+set);
      function duel(){
        const c=B.newCombat({kind:'duel',rank:'A',title:'Test',enemy:B.genEnemy('A'),lethal:false});
        c.e.who=null;c.e.skip=10;c.e.speed=1;c.p.speed=500;c.p.ch=c.p.maxch=1000;
        c.p.hp=c.p.maxhp=c.e.hp=c.e.maxhp=90000;
        return c;
      }
      for(const [index,kind] of kinds.entries()){
        const c=duel(),side=index?'R':'L',id='eye:'+side;
        c.manualCast=id;c.p.skip=1;B.step(c,id);
        check(!seen.length,'interrupted '+kind);
        B.step(c,id);
        const o=seen.shift();
        check(o?.kind===kind&&o.eye===set&&o.eyePair?.join(',')===set+','+set&&o.intro===.8&&o.length===6,'cast '+kind+' '+JSON.stringify(o));
        if(kind==='deathday'){
          check(o.meta.faded===false&&c.e.lastday,'wound');
          const other=duel();other.e.who='char_tsunade_senju';other.manualCast=id;
          B.step(other,id);
          check(seen.shift()?.meta.faded&&!other.e.lastday,'no wound for a long life');
        }
        if(kind==='memorial')check(o.meta.fallen===OWNEYES.fallen(c.p),'memorial count');
        const before=JSON.stringify(s);
        ShindaiCinema.eyeCast(c,id,s.mk[side].ab,set,side,c.e);
        const short=seen.shift();
        check(short?.kind===kind&&!short.intro&&short.length===1.35,'repeat '+kind);
        await C.load(o);
        for(const [scene,w,h] of [[o,390,844],[short,834,1194]]){
          const v=C.create(scene,'Low');v.size(w,h,1);
          const pixels=at=>v.draw(at).toDataURL('image/jpeg',.4);
          const a=pixels(scene.repeat?.12:.49),b=pixels(scene.repeat?.6:3.61);
          check(a!==b&&b.length>4800,'static or blank '+kind);v.free();
        }
        check(before===JSON.stringify(s),'animation changed save '+kind);
      }
    }
    EYEFX.play=orig;
  });
  console.log('PASS 8 paid Mangekyō casts, skipped turns, full and short scenes, both fates, family count, unchanged saves');
},{gpu:false}).catch(error=>{console.error(error);process.exit(1);});
