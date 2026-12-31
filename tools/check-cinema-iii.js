// Play real squad turns in the built page, then inspect the five canvas renderers.
const withPage=require('./cine-render');
withPage(async p=>{
  await p.click('#c-go');
  await p.evaluate(async()=>{
    const api=ShindaiCinema,C=api.camera,B=Field,s=ShinobiLife.state();
    Object.assign(s,{age:30,level:80,rank:'chunin',rep:95,village:'village_konoha'});
    const seen=[],original=EYEFX.play;
    EYEFX.play=(eye,o)=>{if(o.cine)seen.push(o.cine.kind);return true;};
    let b;
    function setup(){
      const team=(v,n)=>[{gen:1,n,tier:'C',pl:40,v}];
      b=B.create({title:'Hill',rank:'C',v:'village_iwa',us:team(s.village,'Leaf'),them:team('village_iwa','Stone')});
      for(const u of b.units){
        u.f.hp=u.f.maxhp=12000;u.f.speed=10;u.f.dodge=-100;
        u.intent.a={id:'guard',label:'Guard'};
      }
      return b.units;
    }
    function move(u,el,name){
      const m={tid:'test'+el,id:'t:test'+el,cost:10,el,rank:'B',name,cat:'off',fx:[{k:'d',p:100,s:'ninjutsu'}],cd:3};
      u.f.moves=[m];u.f.maxch=u.f.ch=100;
      return B.list(b,u).find(a=>a.id===m.id);
    }
    for(const mode of ['interrupt','auto','cast']){
      const [hero,m,t]=setup();
      const a=move(hero,'wind','Wind knife');move(m,'fire','Flame');b.partner=m.i;
      if(mode==='interrupt'){t.f.speed=300;t.intent={dest:0,target:m.i,a:move(t,'water','Water dart')};}
      else hero.f.speed=m.f.speed=150;
      b.auto=mode==='auto';
      B.round(b,a);
      if(mode!=='interrupt'&&!(hero.f.ch<100&&m.f.ch<100))throw Error('missing joint costs');
      if(seen.splice(0).join()!==(mode==='cast'?'Firestorm':''))throw Error('Firestorm '+mode);
    }
    for(const mode of ['retreat','auto','aid']){
      const [hero,m]=setup();
      hero.f.hp=0;m.m.bond=100;m.f.ch=m.f.maxch=mode==='retreat'?5:40;b.auto=mode==='auto';
      B.round(b);
      if(mode==='retreat'?b.end!=='retreat':hero.f.hp!==Math.ceil(hero.f.maxhp*.15))throw Error('rescue result '+mode);
      if(seen.splice(0).join()!==(mode==='aid'?'Rescue':''))throw Error('Rescue '+mode);
    }
    EYEFX.play=original;
    for(const [kind,t,length] of [['Kirin',2.92,5.2],['Rasenshuriken',2.4,5.2],['Firestorm',1.22,2.4],['Rescue',1.93,2.8],['Jonin',2.76,4]]){
      const o=C.details(kind,{meta:{mark:'雷',subtitle:'Kumogakure'}});
      await C.load(o);
      const audio=api.audio.samples(o);
      if(o.length!==length||audio.length!==length*24000||!audio.some(x=>x>.1)||audio.some(x=>!Number.isFinite(x)))throw Error(kind+' audio');
      const v=C.create(o);v.size(390,844,1);
      const ctx=v.draw(t).getContext('2d');
      if(!ctx.getImageData(0,0,390,844).data.some((n,i)=>i%4!==3&&n>170))throw Error(kind+' is blank');
      v.reduce(390,844);v.draw(t+.1);v.free();
    }
  });
  for(const kind of ['Firestorm','Rescue']){
    await p.evaluate(k=>ShindaiCinema.squad({},k),kind);
    const fx=p.locator('#eyefx.cine');
    await fx.waitFor({timeout:4000});
    await fx.locator('button').click({force:true});
    await fx.waitFor({state:'detached',timeout:3000});
  }
  console.log('PASS Firestorm, interruption, rescue, retreat, auto, skip, five canvas scenes and audio');
},{gpu:false}).catch(e=>{console.error(e);process.exitCode=1;});
