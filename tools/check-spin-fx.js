#!/usr/bin/env node
// Run against the rebuilt game. Only this disposable Chromium context gets a test clock.
const assert=require('node:assert/strict');
const withPage=require('./cine-render');
const sizes=[[390,844],[834,1194]];

async function check(p){
  const packs=await p.evaluate(async()=>{
    const {packs}=await (await fetch('quests/manifest.json')).json();
    await Promise.all(Object.values(packs).map(async url=>{
      const response=await fetch(url);
      if(!response.ok||!await response.json())throw Error(url);
    }));
    return Object.keys(packs).length;
  });
  assert.ok(packs>0);
  // Pause the safety timers, and sample the real rAF callback at chosen timestamps.
  await p.clock.install({time:new Date(2026,0,1)});
  await p.clock.pauseAt(new Date(2026,0,1,0,0,1));
  await p.evaluate(()=>{
    const yes=(x,m)=>{if(!x)throw Error(m)};
    const bodies=[document.body,document.documentElement];
    const overflow=()=>bodies.map(e=>getComputedStyle(e).overflow).join('/');
    const before=overflow();
    const audio=ShindaiCinema.audio;
    const fx=window.SPINFX;
    const realAudio=audio.prepare;
    let pending=new Map(),seq=0,current;
    window.requestAnimationFrame=f=>{pending.set(++seq,f);return seq};
    window.cancelAnimationFrame=n=>pending.delete(n);
    const step=t=>{
      const q=Array.from(pending.values());pending.clear();
      q.forEach(f=>f(t*1000));
    };
    const host=document.querySelector('[data-spc=clan]');
    const cv=()=>document.querySelector('#shindai-spin canvas');
    const sample={common:['clan_nara','Nara','奈良'],uncommon:['clan_hyuga','Hyūga','日向'],
      rare:['clan_uchiha','Uchiha','うちは'],legendary:['clan_otsutsuki','Ōtsutsuki','大筒木']};
    const all=Object.entries(sample).map(([tier,[id,name,kanji]])=>({id,name,kanji,tier}));
    const take=(kind,tier)=>{
      const result={...all.find(x=>x.tier===tier)};
      if(kind==='kin')Object.assign(result,{id:'minato_kushina',name:'Minato and Kushina',kanji:'⚡'});
      if(kind==='inner')Object.assign(result,{id:'beast',name:'A tailed beast',kanji:'尾'});
      const items=all.filter(x=>x.id!==result.id).concat([result]);
      return {kind,host,items:Object.freeze(items.map(Object.freeze)),result:Object.freeze(result)};
    };
    function start(kind,tier,opts={}){
      const o={...take(kind,tier),...opts};
      const state=current={done:0,start:0,stop:0,o,saved:localStorage.getItem(SPIN.KEY)};
      audio.prepare=data=>{
        state.clock=data.meta;
        yes(data.kind==='spin','spin sound');
        return {start(){state.start++},stop(){state.stop++}};
      };
      fx.play({...o,done(){
        state.done++;
        state.cleaned=!cv()&&overflow()===before&&state.stop===1;
      }});
      yes(cv()&&overflow()==='hidden/hidden','scroll lock');
      step(0);
      yes(state.start===1,'sound start');
      return state;
    }
    function complete(state=current){
      yes(state.done===1&&state.cleaned&&state.stop===1,'exactly one clean completion');
      yes(!cv()&&!pending.size&&overflow()===before,'overlay, clock or scroll leak');
      yes(localStorage.getItem(SPIN.KEY)===state.saved,'playback changed save');
    }
    function run(kind,tier){
      const state=start(kind,tier),{clock:c}=state;
      const limit=tier==='legendary'?5:3.5;
      yes(c.length<=limit&&c.length>=limit-.2&&c.land>=2.6,'full duration');
      yes(c.ticks.length===c.count-1&&c.ticks.at(-1)<c.land,'tick count');
      const samples=audio.samples({kind:'spin',intro:0,meta:c,length:c.length});
      for(const t of [...c.ticks,c.land]){
        const i=Math.round(t*24000);
        yes(samples.subarray(i,i+480).some(v=>Math.abs(v)>.12),'silent cue');
      }
      const rect=cv().getBoundingClientRect();
      yes(rect.width===innerWidth&&rect.height===innerHeight,'viewport');
      const startPixels=cv().width*cv().height;
      for(let f=1;f<10;f++)step(f*.04);
      yes(cv().width*cv().height<startPixels,'adaptive resolution');
      for(const t of [...c.ticks.slice(-3),c.land-.01])step(t);
      yes(!cv().dataset.landed,'early reveal');
      for(const t of [c.land+.15,c.land+.29,c.length-.06])step(t);
      yes(cv().dataset.landed===state.o.result.id&&!state.done,'wrong card');
      const g=cv().getContext('2d');
      yes(g.getImageData(cv().width/2,cv().height/2,1,1).data[3]>0,'blank centre');
      step(c.length+.001);step(c.length+1);complete();
    }
    window.testSpin={start,complete,run,step,cv,yes,fx,realAudio,host};
  });
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height});
    for(const kind of ['clan','kin','inner'])for(const tier of ['common','uncommon','rare','legendary']){
      await p.clock.fastForward(2100);
      await p.evaluate(([k,t])=>testSpin.run(k,t),[kind,tier]);
    }
    await p.clock.fastForward(2100);
    await p.evaluate(()=>testSpin.start('clan','legendary')&&true);
    await p.touchscreen.tap(26,155);
    await p.evaluate(()=>{
      const {complete,start,step,yes,cv,host}=testSpin;
      complete();
      const next=start('kin','rare');
      yes(next.clock.length===1.2,'repeat length');
      step(1.16);yes(!next.done&&cv().dataset.landed===next.o.result.id,'repeat skipped card');
      step(1.2);complete();
      const interrupted=start('inner','common');
      start('clan','common');
      yes(interrupted.cleaned&&interrupted.done===1,'overlapping spins');
      window.dispatchEvent(new Event('pagehide'));complete();
      start('clan','rare');cv().dispatchEvent(new Event('contextlost'));complete();
      const detached=host.cloneNode(true);
      host.after(detached);
      start('clan','common',{host:detached});detached.remove();
    });
    await p.evaluate(()=>testSpin.complete());
    await p.evaluate(()=>testSpin.start('clan','rare')&&true);
    await p.clock.fastForward(5500);
    await p.evaluate(()=>testSpin.complete());
    console.log(width+'px: all 12 kind/tier combinations, skip, rapid repeat, overlap, close and timeout passed');
  }
  await p.evaluate(()=>{
    const {realAudio,fx,step,cv,yes}=testSpin,audio=ShindaiCinema.audio;
    localStorage.setItem('shindai.intro.sound','off');
    let silent=0,calls=0;
    audio.prepare=d=>{const out=realAudio(d);if(!out)silent++;return out};
    const run=fx.play;
    fx.play=o=>run({...o,done(){calls++;o.done()}});
    // Real form, including its saved result, locked buttons and final card.
    const playBtn=document.querySelector('[data-sp=clan]');
    const prev=SPIN.read().draw;
    playBtn.click();
    const saved=localStorage.getItem(SPIN.KEY),hand=SPIN.read().draw;
    yes(hand.left===prev.left-1&&hand.clan!==prev.clan&&playBtn.disabled,'save before animation');
    step(0);step(.25);
    cv().getContext('2d').drawImage=()=>{throw Error('simulated rendering failure')};
    step(.4);step(6);
    yes(!cv()&&calls===1&&silent===1,'failed draw or mute');
    yes(localStorage.getItem(SPIN.KEY)===saved,'rerolled after failure');
    yes(document.getElementById('c-clan').value===hand.clan&&!document.getElementById('c-go').disabled,'wrong form after failure');
    yes(document.querySelector('[data-spc=clan] b').textContent.length>0,'missing card');
  });
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.reload({waitUntil:'domcontentloaded'});
  assert.equal(await p.evaluate(()=>{
    let played=false;SPINFX.play=()=>{played=true};
    const n=SPIN.read().draw.left;
    document.querySelector('[data-sp=inner]').click();
    return !played&&SPIN.read().draw.left===n-1&&!!document.querySelector('[data-spc=inner]');
  }),true);
  console.log('Saved hand after mid-frame failure, mute, reduced motion and '+packs+' fetched quest packs passed');
}
withPage(check,{gpu:false}).catch(error=>{console.error(error);process.exitCode=1});
