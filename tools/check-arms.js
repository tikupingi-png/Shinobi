// Exercise the real duel and squad cast paths in the rebuilt page, including learned forms.
const withPage=require('./cine-render');
withPage(async p=>{
  await p.click('#c-go');
  await p.evaluate(async()=>{
    const G=ShinobiLife,B=G.combat,C=ShindaiCinema.camera,seen=[],orig=EYEFX.play;
    EYEFX.play=(eye,o)=>{if(o?.cine)seen.push(o.cine);return true;};
    const check=(v,m)=>{if(!v)throw Error(m);};
    window.SL_AUTO=true;
    G.newLife({name:'Aoi',clan:'clan_uchiha',village:'village_konoha',sex:'f',by:40});
    const s=G.state();
    Object.assign(s,{age:30,rank:'jonin',level:80});
    s.kg.kg_sharingan={stage:3,mastery:100};
    s.ey=s.ey||{};s.ey.sock={L:'kg_sharingan',R:'kg_sharingan'};
    window.SL_FORCE_MKU='itachi';G.awaken('kg_mangekyo_sharingan','test');
    window.SL_FORCE_MKU=null;window.SL_AUTO=false;
    for(const n of ENTON.nodes)s.learned[n.id]=1;
    for(const id of ['st_uchiha_return','st_gunbai_gust','st_gunbai_answer','st_gunbai_titan'])s.learned[id]=1;
    WN.giveU('gunbai','test',true);
    s.wn.eq=s.wn.own.find(x=>x.u==='gunbai').id;WN.sync();
    const pairs={'eye:e2':'firewall','eye:e3':'fireblade','eye:e4':'firespear','eye:sus':'clad',
      't:tq_gunbai_gust':'gust','t:tq_gunbai_answer':'counterfan','t:tq_uchiha_return':'reflectfan','t:tq_gunbai_titan':'greatfan'};
    function duel(id){
      const c=B.newCombat({kind:'duel',rank:'A',title:'Test',enemy:B.genEnemy('A'),lethal:false});
      c.e.who=null;c.e.skip=10;c.e.speed=1;c.p.speed=500;c.p.ch=c.p.maxch=1000;
      c.p.hp=c.p.maxhp=c.e.hp=c.e.maxhp=90000;c.spar=1;c.manualCast=id;
      check(B.legal(c,c.p).some(a=>a.id===id),'unavailable '+id);
      return c;
    }
    for(const [id,kind] of Object.entries(pairs)){
      const c=duel(id);c.p.skip=1;B.step(c,id);
      check(!seen.length,'interrupted '+kind);
      ENTON.light(c.e,c.p,3,1);
      const ch=c.p.ch,heat=3*ENTON.fuel(c.e)/c.e.maxhp;
      B.step(c,id);const o=seen.shift();
      check(o?.kind===kind&&c.p.ch<ch&&!o.repeat,'paid '+ch+' → '+c.p.ch+' '+kind+' '+JSON.stringify(o));
      if(id.startsWith('eye:')||kind==='greatfan')check(o.eye==='itachi'&&o.intro===.8,'iris '+kind);
      if(kind==='firespear')check(o.meta.heat===heat&&!ENTON.fuel(c.e),'consumed fuel');
      if(kind==='fireblade')check(o.meta.heat===1,'burning target');
      if(kind==='clad')check(c.p.clad,'mantle was not applied');
      c.p.cds={};c.p.strain=0;c.e.dots=[];c.e.skip=10;
      B.step(c,id);const repeat=seen.shift();
      check(repeat?.kind===kind&&repeat.repeat&&repeat.length===1.35&&!repeat.intro,'repeat '+kind);
      if(['fireblade','firespear'].includes(kind))check(repeat.meta.heat===0,'cold hit '+kind);
      const before=JSON.stringify(s);
      await C.load(o);
      const v=C.create(o,'Low');v.size(390,844,1);
      const pixels=at=>v.draw(o.intro+at).toDataURL('image/jpeg',.4);
      check(pixels(2.4)!==pixels(3.64),'motion '+kind);v.free();
      check(before===JSON.stringify(s),'animation changed save '+kind);
    }
    delete s.learned.st_enton_giant;
    B.step(duel('eye:sus'),'eye:sus');
    check(seen.shift()?.kind==='guardian','plain Susanoo');
    for(const id of ['eye:e2','t:tq_gunbai_gust']){
      const b=Field.create({title:'Hill',us:[],lethal:false,them:[{gen:1,tier:'C',pl:40,n:'Guard'}]});
      b.c.p.ch=b.c.p.maxch=10000;
      const a=Field.list(b,b.units[0]).find(x=>x.id===id);
      check(a,'field missing '+id);Field.round(b,a);
      check(seen.shift()?.kind===pairs[id],'field '+id);
    }
    // Keep an inherited flame on its donor even when the equipped eyes are different.
    const pair=G.mku.sets.hollow;
    Object.assign(s.mk.L,{set:'hollow',ab:pair.L});
    Object.assign(s.mk.R,{set:'hollow',ab:pair.R});
    Object.assign(s.mk,{set:'hollow',u2:'amaterasu',donorSet:'itachi'});
    s.kg.kg_eternal_mangekyo_sharingan={stage:0,mastery:0};
    B.step(duel('eye:e2'),'eye:e2');
    const donor=seen.shift();
    check(donor?.eye==='itachi+ems'&&!donor.eyePair,'inherited opening');
    for(const kind of ['clad','greatfan']){
      const stages=new Set();
      for(let stage=1;stage<=5;stage++){
        const o=C.details(kind,{stage,hue:212,repeat:true});
        const v=C.create(o,'Low');v.size(834,1194,1);
        stages.add(v.draw(.13).toDataURL('image/jpeg',.4));v.draw(.46);v.free();
      }
      check(stages.size===5,'identical armor '+kind);
    }
    window.SL_AUTO=true;
    B.step(duel('eye:e2'),'eye:e2');B.step(duel('t:tq_gunbai_gust'),'t:tq_gunbai_gust');
    check(!seen.length,'auto or extra casts');EYEFX.play=orig;
  });
  console.log('PASS 8 paid techniques, interrupted turns, short repeats, fuel, donor iris, five stages, plain Susanoo, squads, auto and untouched saves');
},{gpu:false}).catch(error=>{console.error(error);process.exit(1);});
