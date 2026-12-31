const withPage=require('./cine-render');
const assert=require('node:assert/strict');
withPage(async p=>{
  await p.click('#c-go');
  const fx=p.locator('#eyefx.cine');
  await p.evaluate(()=>{
    const G=ShinobiLife;
    window.testLife=()=>{
      window.SL_AUTO=true;window.SL_FORCE_MKU='madara';
      G.newLife({name:'Aoi',clan:'clan_uchiha',village:'village_konoha',sex:'f',by:40});
      const s=G.state();Object.assign(s,{age:26,level:60,rank:'jonin'});
      s.kg.kg_sharingan={stage:3,mastery:100};s.ey=s.ey||{};s.ey.sock={L:'kg_sharingan',R:'kg_sharingan'};
      G.awaken('kg_mangekyo_sharingan','test');window.SL_FORCE_MKU=null;window.SL_AUTO=false;
      return s;
    };
    const seen=window.shots=[],original=EYEFX.play;
    EYEFX.play=function(id,o){if(o?.cine)seen.push(o.cine);return original.apply(this,arguments);};
    for(let i=0;i<32;i++){
      const s=testLife();G.msys.ems({n:'Ren Uchiha',cid:'char_izuna_uchiha'});
      if(s.kg.kg_eternal_mangekyo_sharingan)break;
      if(seen.length)throw Error('Rejected eyes played the scene');
    }
    const o=seen[0];
    if(seen.length!==1||o?.kind!=='eternal'||o.length!==6||o.meta.name!=='Ren Uchiha'||o.meta.kin||
       o.meta.merged!=='mangekyo/eternal/izuna-madara.webp')throw Error('transplant '+JSON.stringify(o));
  });
  const skip=async()=>{await fx.locator('button').tap();await fx.waitFor({state:'detached'});};
  const state=()=>p.evaluate(()=>JSON.stringify(ShinobiLife.state()));
  const saved=await state();
  await skip();
  assert.equal(await state(),saved);
  await p.evaluate(async()=>{
    const api=ShindaiCinema,C=api.camera,seen=window.shots;
    const o=seen[0];await C.load(o);
    const v=C.create(o,'Low');v.size(390,844,1);
    const frames=[.92,2.77,4.76].map(t=>v.draw(t).toDataURL());
    if(new Set(frames).size!==3||!api.audio.samples(o).some(x=>x>.1))throw Error('static awakening');
    v.free();
    if(C.details('guardian',{eye:'madara+ems'}).intro!==.8)throw Error('changed cast');
    const s=testLife();ShinobiLife.awaken('kg_eternal_mangekyo_sharingan','test');
    if(seen.length!==2||seen[1].meta.donor||seen[1].meta.name)throw Error('unknown donor');
    ShinobiLife.awaken('kg_eternal_mangekyo_sharingan','test');
    if(seen.length!==2)throw Error('duplicate');
  });
  await skip();
  await p.setViewportSize({width:834,height:1194});
  await p.evaluate(()=>{
    const G=ShinobiLife;
    window.SL_AUTO=true;G.newLife({name:'Aoi',clan:'clan_uchiha',village:'village_konoha',sex:'f',by:40});
    const s=G.state();s.age=9;s.tp=12;delete s.kg.kg_sharingan;
    window.SL_AUTO=false;shots.length=0;G.awaken('kg_sharingan','test');
  });
  for(let stage=1;stage<=3;stage++){
    if(stage>1)await p.evaluate(stage=>{
      ShinobiLife.state().kg.kg_sharingan.mastery=SHINOBI_DATA.kgs.kg_sharingan.stages[stage].th-1;
      ShinobiLife.trainKG('kg_sharingan');
    },stage);
    assert.deepEqual(await p.evaluate(()=>shots.map(x=>[x.kind,x.length])),[['tomoe'+stage,stage===1?3:1.5]]);
    await skip();
    await p.evaluate(()=>{shots.length=0;});
  }
  console.log('PASS three tomoe through awakening and training');
  console.log('PASS successful transplant, unknown donor, skip, no duplicate, motion, audio and unchanged save');
},{gpu:false}).catch(error=>{console.error(error);process.exit(1);});
