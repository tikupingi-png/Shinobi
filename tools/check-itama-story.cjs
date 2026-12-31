// Itama's book ("The Bigger Half"): every way through all chapters, for a life in which he came off the gravel bank and one in which he didn't,
// with Kawarama and without him. The two halves of a wooden fish belong together at the end in every one of them.
const T=require('./story-walk.cjs')('canon-itama_senju',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[5]);
T.facts(['kin','uchiha','senju','itMe','itKept','itSpared','kawAlive','huntMine']);
const K='char_kawarama_senju',more=(s,i,o)=>{if(o.clan)s.clan=o.clan;if(o.kin)s.family=[{name:'Itama Senju',charId:lead,rel:'brother',sib:true,alive:true}];const F=s.ledger.flags??={};
 if(i>3){if(o.kaw){F['kawarama.alive']=F['kawarama.saved']=true;(s.saved??={})[K]=-18;}else{F['kawarama.alive']=F['kawarama.saved']=false;kill(K)(s);}}
 if(i>5){s.crisis.past.itama={y:-15,end:o.dead?'canon':o.kept?'prevented':'saved',title:'t',text:['x']};s.quests.resolved['canon-itama_senju-5']={status:'completed',year:-15};
  F['itama.alive']=F['itama.saved']=!o.dead;if(o.dead)kill(lead)(s);else(s.saved??={})[lead]=-15;
  if(o.spared){F['itama.sparedByUchiha']=true;F['itama.rescuerId']=o.spared;F['itama.rescuerClan']='clan_uchiha';F['itama.rescuerName']=s.name;}
  if(o.hunt)F['itama.huntMine']=true;}};
const D={dead:1},late=[6,9,10,11],lives={last:{},stranger:{o:{stranger:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},small:{o:{age:7,rank:'student'}},senju:{o:{clan:'clan_senju'}},uchiha:{o:{clan:'clan_uchiha'}},kin:{o:{kin:1,clan:'clan_senju'},only:[1]},
 brothers:{o:{kaw:1},only:[4,9]},me:{o:{spared:'player',clan:'clan_uchiha'},only:[6]},kept:{o:{kept:1},only:[6]},
 dead:{o:D,only:late.concat(7,8),not:[7,8]},deadMem:{o:D,f:s=>mem(s,...good),only:late},hunt:{o:{dead:1,hunt:1,clan:'clan_uchiha'},only:[6]},tail:{f:s=>mem(s,'fishtail'),only:[7,11]},head:{f:s=>mem(s,'fishhead'),only:[7,11]},deadTail:{o:D,f:s=>mem(s,'fishtail'),only:[11]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. He's here, or he isn't. The two never touch.
const speaks=/(says|whispers|calls|asks|murmured|said) Itama|Itama’s (sitting|lying|got|read it|looked)/;for(const i of late){not(i+'dead',speaks);not(i+'deadMem',speaks);has(i+'last',/Itama/);}
has('6dead',/forty things there/,/He asked whether it was enough/);not('6last',/forty things there/);has('6last',/thirty-one dried fish/,/I said thank you/);not('6dead',/thirty-one dried fish/);
has('9dead',/How did it go, again/);not('9last',/How did it go, again/);has('10dead',/BLACK trousers/);has('10last',/four legs in winter/);has('11last',/So THAT’S what it’s like/);has('11dead',/BOTH HALVES/);not('11dead',/Now I’m only one/);
// 2. One pair of boots: two brothers in it, or one of them.
has('4brothers',/There are two brothers/);not('4brothers',/Kawarama’s,” he says/);has('4last',/only got one boot on/);not('4last',/There are two brothers/);has('9brothers',/Everybody here’s got some/);has('9last',/one boot that was much too big/);
has('6me',/You’d opened the ring for him/);has('6kept',/last year/);has('6hunt',/You’d given the signal/);not('6dead',/You’d given the signal/);
// 3. The fish fits, whoever has which half, and also if you never took yours.
has('11tail',/You did the swimming/);has('11head',/I came after you/);has('11deadTail',/He was waiting for YOU/);not('11deadTail',/He’d got them both with him/);has('11dead',/He’d got them both with him/);not('11dead',/He was waiting for YOU/);
has('1kin',/He’s your brother/);has('1uchiha',/the fan on your back/);
// 4. What the gravel bank asks for can be learned before it, and it brings him home.
const src=fs.readFileSync('src/crisis-itama.js','utf8'),asked=[...src.matchAll(/told\(('[^)]*)\)/g)].flatMap(m=>[...m[1].matchAll(/'(\w+)'/g)].map(x=>x[1])),keeps=new Set(chapters.slice(0,4).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=12);for(const k of asked)assert(keeps.has(k),'the bank asks for '+k);
const C=ctx.CRISIS,fog=(clan,...flags)=>{ctx.ShinobiLife.newLife({name:'Rin',by:-24,clan,village:'village_konoha',sex:'f'});const s=ctx.ShinobiLife.state();s.age=9;s.level=10;s.health=100;ev('stS();p4ensure(S)');wl.ensure(s);for(const f of flags)wl.setFlag('story.canon-itama_senju.'+f,true);assert(C.start('itama'));return s;};
const go=(...a)=>{const r=C.choose(...a);assert(r.ok,a.join(' ')+' '+r.reason);},end=()=>{for(let i=0;C.active()&&i<20;i++)C.wait();assert(!C.active());};
let s=fog('clan_senju');go('ford','raft');assert(!C.choose('ford','fish').ok,'no fish, no crack');C.choose('retreat','leave');end();
s=fog('clan_senju','fishtail','biggerhalf');go('ford','raft');go('ford','fish');go('ford','wadehalf');end();assert(s.itama.saved&&s.itama.peacePath);
s=fog('clan_uchiha');go('ford','douse');go('ford','cutRope');assert(!C.choose('ford','takehalf').ok);go('ford','sealShingle');end();assert(!s.itama.saved);assert(s.ledger.flags['itama.huntMine']);
s=fog('clan_uchiha','onecuts');go('ford','douse');go('ford','cutRope');go('ford','takehalf');end();assert(s.itama.saved&&s.itama.sparedByUchiha&&s.itama.rescuerId==='player');
// 5. One can come in late, from any clan, whether he's there or not.
for(const [i,o] of [[2,{}],[4,{}],[6,{}],[8,{}],[10,{}],[6,D],[9,D],[11,D]]){const n=T.setup(i,{...o,age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);n.quests.resolved=i>5?{'canon-itama_senju-5':{status:'completed',year:-15}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
console.log('Itama passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
