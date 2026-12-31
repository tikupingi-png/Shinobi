const withPage=require('./cine-render');
const assert=require('node:assert/strict');
withPage(async p=>{
  await p.click('#c-go');
  const fx=p.locator('#eyefx:not(.cine)');
  async function checkEyes(expected){
    await fx.waitFor({timeout:7500});
    assert.equal(await fx.locator('.efx-cap b').innerText(),expected);
    // Both eyes appear on black, separated by the original broad gap.
    await p.waitForFunction(()=>{
      const canvas=document.querySelector('#eyefx canvas');
      if(!canvas)return false;
      const {width:w,height:h}=canvas;
      const row=canvas.getContext('2d').getImageData(0,Math.round(h*.44+.012*w),w,1).data;
      const red=x=>row[Math.round(w*x)*4];
      return red(.1)>180&&red(.9)>180&&red(.5)===0&&red(.01)===0;
    },null,{timeout:2800});
  }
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
    const seen=window.shots=[],original=EYEFX.show;
    EYEFX.show=function(id){
      const played=original(id);
      if(played)seen.push(EYEFX.mine(id));
      return played;
    };
    for(let i=0;i<32;i++){
      const s=testLife();G.msys.ems({n:'Ren Uchiha',cid:'char_izuna_uchiha'});
      if(s.kg.kg_eternal_mangekyo_sharingan)break;
      if(seen.length)throw Error('Rejected eyes played the scene');
    }
    if(seen.length!==1||seen[0]!=='madara+ems')throw Error('transplant '+JSON.stringify(seen));
    const image=EYEFX.preloadEye(seen[0]);
    if(!image.src.endsWith('mangekyo/eternal/izuna-madara.webp'))throw Error('lost merged pattern');
    return image.decode();
  });
  const skip=async()=>{await fx.tap();await fx.waitFor({state:'detached'});};
  await checkEyes('Eternal Mangekyō Sharingan');
  const state=()=>p.evaluate(()=>JSON.stringify(ShinobiLife.state()));
  const saved=await state();
  await skip();
  assert.equal(await state(),saved);
  await p.evaluate(async()=>{
    const C=ShindaiCinema.camera,seen=window.shots;
    if(C.details('guardian',{eye:'madara+ems'}).intro!==.8)throw Error('changed cast');
    const s=testLife();ShinobiLife.awaken('kg_eternal_mangekyo_sharingan','test');
    if(seen.length!==2||EYEFX.preloadEye(seen[1]).src.includes('/eternal/'))throw Error('unknown donor');
    ShinobiLife.awaken('kg_eternal_mangekyo_sharingan','test');
    if(seen.length!==2)throw Error('duplicate');
  });
  await checkEyes('Eternal Mangekyō Sharingan');
  await skip();
  await p.evaluate(()=>{testLife();EYEFX.show('kg_mangekyo_sharingan');});
  await checkEyes('Mangekyō Sharingan');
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
    assert.deepEqual(await p.evaluate(()=>shots),['s'+stage]);
    await checkEyes('Sharingan');
    await skip();
    await p.evaluate(()=>{shots.length=0;});
  }
  const before=await state();
  await p.evaluate(()=>EYEFX.show('kg_sharingan'));
  await checkEyes('Sharingan');
  await skip();
  assert.equal(await state(),before);
  await p.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await p.evaluate(()=>EYEFX.show('kg_sharingan')),false);
  console.log('PASS paired eyes on black for 3 tomoe, MS and EMS, merged and unknown donor, skip, replay, reduced motion and saves');
},{gpu:false}).catch(error=>{console.error(error);process.exit(1);});
