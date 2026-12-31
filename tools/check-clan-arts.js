// Run against a rebuilt page. Use the actual S-rank effects and costs in both engines.
const withPage=require('./cine-render');
withPage(async p=>{
  await p.click('#c-go');
  const tested=await p.evaluate(()=>{
    const api=ShindaiCinema,C=api.camera,CB=ShinobiLife.combat,seen=[],s=ShinobiLife.state();
    Object.assign(s,{age:26,level:65,rank:'jonin'});
    EYEFX.play=(_,o)=>{if(o.cine)seen.push([o.cine.kind,o.cine.repeat]);return true;};
    const ids=new Set();
    for(const [kind,[tid]] of Object.entries(C.clans)){
      const def=SHINOBI_DATA.techs[tid],id='t:'+tid;
      if(def?.r!=='S'||ids.has(tid))throw Error('Missing or duplicate S technique '+tid);
      ids.add(tid);
      function teach(c){
        c.p.moves=[{id,tid,name:def.n,rank:def.r,cat:def.g,cost:def.c,cd:def.cd,fx:def.e}];
        c.p.ch=c.p.maxch=10000;c.e.hp=c.e.maxhp=90000;c.e.skip=5;c.p.speed=400;c.e.speed=1;
      }
      const c=CB.newCombat({kind:'duel',title:'Clans',rank:'B',enemy:CB.genEnemy('B')});
      teach(c);c.spar=1;c.manualCast=id;c.p.skip=1;
      CB.step(c,id);
      if(seen.length)throw Error('Interrupted '+tid);
      CB.step(c,id);
      const save=JSON.stringify(s);
      api.cast(c,tid);
      if(save!==JSON.stringify(s))throw Error('Changed save '+tid);
      const b=Field.create({title:'Squad',us:[],lethal:false,them:[{gen:1,tier:'C',pl:40,n:'Guard'}]});
      teach(b.c);
      const move=Field.list(b,b.units[0]).find(x=>x.id===id);
      if(!move)throw Error('Squad cannot select '+tid);
      Field.round(b,move);
      if(JSON.stringify(seen)!==JSON.stringify([[kind,false],[kind,true],[kind,false]]))
        throw Error('Expected duel, repeat, new squad '+tid+' '+JSON.stringify(seen));
      seen.length=0;
    }
    return ids.size;
  });
  if(tested!==18)throw Error('Missing clan scenes');
  console.log('PASS',tested,'S-rank techniques in duels and squads, interruptions and repeats');
},{gpu:false}).catch(e=>{console.error(e);process.exitCode=1;});
