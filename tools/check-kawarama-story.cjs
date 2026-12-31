// Kawarama's book ("Ready or Not"): every way through all chapters, for a life in which he came home from the wet alder and one in which he didn't.
// Who saved him, who closed the ring, a father who's dead, a brother who isn't there. What the alder asks for is learned in the three chapters before it.
const T=require('./story-walk.cjs')('canon-kawarama_senju',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[4]);
T.facts(['kin','uchiha','senju','kawMe','kawKept','kawSpared','butsumaDead','ringMine','itAlive']);
const more=(s,i,o)=>{if(o.clan)s.clan=o.clan;if(o.kin)s.family=[{name:'Kawarama Senju',charId:lead,rel:'brother',sib:true,alive:true}];
 if(i>4){const F=s.ledger.flags??={};s.crisis.past.kawarama={y:-18,end:o.dead?'canon':o.kept?'prevented':'saved',title:'t',text:['x']};s.quests.resolved['canon-kawarama_senju-4']={status:'completed',year:-18};
  F['kawarama.alive']=F['kawarama.saved']=!o.dead;if(o.dead)kill(lead)(s);else(s.saved??={})[lead]=-18;
  if(o.spared){F['kawarama.sparedByUchiha']=true;F['kawarama.rescuerId']=o.spared;F['kawarama.rescuerClan']='clan_uchiha';F['kawarama.rescuerName']=s.name;}
  if(o.ring)F['kawarama.ringMine']=true;if(o.noButsuma)F['kawarama.butsumaDead']=true;if(o.itama){F['itama.alive']=F['itama.saved']=true;(s.saved??={}).char_itama_senju=-15;}}};
const D={dead:1},late=[5,8,10,11],lives={last:{},stranger:{o:{stranger:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},small:{o:{age:7,rank:'student'}},senju:{o:{clan:'clan_senju'}},uchiha:{o:{clan:'clan_uchiha'}},kin:{o:{kin:1,clan:'clan_senju'},only:[1]},
 me:{o:{spared:'player',clan:'clan_uchiha'},only:[5,7]},spared:{o:{spared:'x'},only:[5]},kept:{o:{kept:1},only:[5]},noButsuma:{o:{noButsuma:1},only:[5]},knock:{f:s=>mem(s,'knockback'),only:[6]},elephant:{f:s=>mem(s,'elephant'),only:[6]},
 dead:{o:D,only:late.concat(6,7,9),not:[6,7,9]},deadMem:{o:D,f:s=>mem(s,...good),only:late},ring:{o:{dead:1,ring:1,clan:'clan_uchiha'},only:[5]},heir:{o:{dead:1,itama:1},f:s=>mem(s,'itamaslantern'),only:[8]},four:{o:D,f:s=>mem(s,'fourinthewillow'),only:[10,11]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. He's alive, or he isn't. The two never touch.
const speaks=/(says|whispers|calls|asks) Kawarama|Kawarama’s (sitting|got his|nodded)/;for(const i of late){not(i+'dead',speaks);not(i+'deadMem',speaks);has(i+'last',/Kawarama/);}
has('5dead',/Forty-nine and a half/,/FOUND BY HIS BROTHER/);not('5last',/Forty-nine and a half/);has('8dead',/finds out something for the second time/,/You’ve won, Shō/);has('8last',/You’ve won, Shō/);
has('11last',/sitting under the table/,/“Found,” said the little boy/);not('11last',/thirty oaks/);has('11dead',/thirty oaks/,/“Really\?” it says/);
// 2. Who was in the alder that morning.
has('5me',/You’d closed your eyes/);has('5spared',/only said that they were kind/);has('5kept',/Shin went in his place/);has('5ring',/You know whose whistle that was/);not('5dead',/You know whose whistle/);has('7me',/You’ve looked into your bowl/);
has('5last',/BUTSUMA! Get your boots/);not('5noButsuma',/BUTSUMA!/);has('5noButsuma',/There’s nobody in them any more/);
// 3. Two different passwords, and both of them work a chapter later.
has('6knock',/You’d gone up and knocked|gone up and knocked/);has('6elephant',/ELEPHANT!/);not('6knock',/ELEPHANT/);has('8heir',/Then I’ll do the right side/);has('10four',/There were four of us in that willow/);
has('1kin',/shared a blanket with Kawarama/);has('1uchiha',/fan under your wisp of straw/);
// 4. What the alder asks for can be learned before it, and it brings him home.
const src=fs.readFileSync('src/crisis-kawarama.js','utf8'),asked=[...src.matchAll(/told\(('[^)]*)\)/g)].flatMap(m=>[...m[1].matchAll(/'(\w+)'/g)].map(x=>x[1])),keeps=new Set(chapters.slice(0,3).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=8);for(const k of asked)assert(keeps.has(k),'the alder asks for '+k);
const C=ctx.CRISIS,dawn=(clan,...flags)=>{ctx.ShinobiLife.newLife({name:'Rin',by:-26,clan,village:'village_konoha',sex:'f'});const s=ctx.ShinobiLife.state();s.age=8;s.level=10;s.health=100;ev('stS();p4ensure(S)');wl.ensure(s);for(const f of flags)wl.setFlag('story.canon-kawarama_senju.'+f,true);assert(C.start('kawarama'));return s;};
const go=(...a)=>{const r=C.choose(...a);assert(r.ok,a.join(' ')+' '+r.reason);},end=()=>{for(let i=0;C.active()&&i<20;i++)C.wait();assert(!C.active());};
let s=dawn('clan_senju');go('ridge','smoke');go('ridge','guide');assert(!C.choose('ridge','knock').ok,'one has to have learned to knock');go('ridge','pull');end();
s=dawn('clan_senju','threeknocks');go('ridge','count');go('ridge','drain');go('ridge','knock');end();assert(s.kawarama.saved);
s=dawn('clan_uchiha');go('ridge','spotSenju');go('ridge','bridge');assert(!C.choose('ridge','countfifty').ok);go('ridge','closeRing');end();assert(!s.kawarama.saved);assert(wl.getFlag?wl.getFlag('kawarama.ringMine'):s.ledger.flags['kawarama.ringMine']);
s=dawn('clan_uchiha','tofifty');go('ridge','spotSenju');go('ridge','bridge');go('ridge','countfifty');end();assert(s.kawarama.saved&&s.kawarama.sparedByUchiha&&s.kawarama.rescuerId==='player');
// 5. One can come in late, from any clan, whether he's there or not.
for(const [i,o] of [[3,{}],[5,{}],[6,{}],[9,{}],[10,{}],[5,D],[8,D],[11,D]]){const n=T.setup(i,{...o,age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);n.quests.resolved=i>4?{'canon-kawarama_senju-4':{status:'completed',year:-18}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
console.log('Kawarama passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
