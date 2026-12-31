// Hashirama's book ("No Helping"): every way through all chapters, for a life in which he's there until the end and one in which he isn't,
// with Mito, without her, and for whoever's married to one of them. The tree in the square is never helped, and the apple's picked in every one.
const T=require('./story-walk.cjs')('canon-hashirama_senju',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[4]);
T.facts(['kin','uchiha','senju','hischild','hisheart','partner','mitoAlive','madaraAlive','pact','split','kawAlive','itAlive','kawDead','itDead','butsumaDead','peacekept','noduel']);
const id=n=>'char_'+n,M=id('mito_uzumaki'),more=(s,i,o)=>{const F=s.ledger.flags??={};if(o.clan)s.clan=o.clan;if(o.kin)s.family=[{name:'Hashirama Senju',charId:lead,rel:'brother',sib:true,alive:true}];
 if(o.child)s.cc={pair:'hashirama_mito'};if(o.love)s.partner={name:'x',charId:o.love,status:'married',alive:true,rel:92};
 for(const [n,y] of [['kawarama',-18],['itama',-15]])if(chapters[i-1].yearMin>y||o.after){F[n+'.alive']=F[n+'.saved']=!!o.boys?.includes(n);if(F[n+'.alive'])(s.saved??={})[id(n+'_senju')]=y;else kill(id(n+'_senju'))(s);}
 if(o.fatherless)kill(id('butsuma_senju'))(s);if(o.nomito)kill(M)(s);if(o.pact!=null)F['pact.success']=o.pact;if(o.valley)F['valley.outcome']=o.valley;
 if(i>9||o.alone)if(o.madara)(s.saved??={})[id('madara_uchiha')]=1;else if(chapters[i-1].yearMin>1||o.alone)kill(id('madara_uchiha'))(s);
 if(i>4){s.crisis.past.riverbank={y:-14,end:'canon_break',title:'t',text:['x']};s.quests.resolved['canon-hashirama_senju-4']={status:'completed',year:-14};}
 if(o.dead)kill(lead)(s);else if(i>9)(s.saved??={})[lead]=1;};
const D={dead:1},late=[10,11],lives={last:{},stranger:{o:{stranger:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},small:{o:{age:7,rank:'student'},only:[1,2,3,5]},senju:{o:{clan:'clan_senju'}},uchiha:{o:{clan:'clan_uchiha'}},
 kin:{o:{kin:1,clan:'clan_senju'},only:[1,10,11]},child:{o:{child:1,clan:'clan_senju'},only:late},heart:{o:{love:lead},only:[8,10,11]},mitos:{o:{love:M},only:[8]},nomito:{o:{nomito:1,pact:false},only:[8]},pact:{o:{pact:true},only:[8]},
 lost:{o:{after:1,year:-15},only:[3]},boys:{o:{after:1,year:-15,boys:['kawarama','itama']},only:[3]},onlykaw:{o:{after:1,year:-15,boys:['kawarama']},only:[3]},fatherless:{o:{fatherless:1},only:[3,5,6]},madara:{o:{madara:1},only:[10]},alone:{o:{alone:1},only:[9]},kept:{o:{madara:1,valley:'peace'},only:[10]},none:{o:{valley:'absent'},only:[10]},
 dead:{o:D,only:late.concat(8,9),not:[8,9]},deadMem:{o:D,f:s=>mem(s,...good),only:late},deadMadara:{o:{dead:1,madara:1},only:[10]},deadChild:{o:{dead:1,child:1},only:late},deadKin:{o:{dead:1,kin:1},only:late},deadHeart:{o:{dead:1,love:lead},only:late}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. He's there, or he isn't. The two never touch.
const speaks=/(says|whispers|calls|asks|murmured|said|roared) Hashirama|Hashirama’s (sitting|lying|got|picked|stopped)/;for(const i of late)for(const k of ['dead','deadMem','deadChild','deadKin'])not(i+k,speaks);
has('10last',/OUT AT MIDNIGHT/);not('10dead',/OUT AT MIDNIGHT/);has('10dead',/hundred and six/,/number seven/);has('11last',/IT TASTES OF EVERYTHING/);has('11dead',/sevenhundred|Seven hundred people brayed/);not('11dead',/IT TASTES OF EVERYTHING!”/);
// 2. Who's sitting on the chair.
has('8last',/Mito’s sitting there/);not('8last',/Mistress Nagi/);for(const k of ['nomito','mitos','heart']){has('8'+k,/Mistress Nagi’s sitting there/);not('8'+k,/says Mito|said Mito|think that I’m in love/);}has('8heart',/under the window/);has('8pact',/red swirl/);has('8nomito',/It all fell apart/);
// 3. Brothers, father, friend.
has('3lost',/Two of his brothers/);has('3boys',/His brothers are all at home/);has('3onlykaw',/Itama was eight/);has('3last',/Kawarama was seven/);has('3last',/It’s Butsuma/);not('3fatherless',/It’s Butsuma/);not('5fatherless',/Butsuma’s sitting/);
has('9last',/That’s Madara/);has('9alone',/empty place up on the rock/);has('10last',/He had his back to him/);not('10madara',/He had his back to him/);has('10kept',/promise in his pocket/);has('10none',/never a fight here/);has('10deadMadara',/with his arms folded/);
has('10deadChild',/He was your father/);has('10deadKin',/He was your brother/);has('11child',/You’ve got that from me/);has('11heart',/three blankets/);has('1uchiha',/fan on your back/);
// 4. What the river asks for can be learned before it, and it keeps the two boys from losing each other.
const src=fs.readFileSync('src/crisis-riverbank.js','utf8'),asked=[...src.matchAll(/told\(('[^)]*)\)/g)].flatMap(m=>[...m[1].matchAll(/'(\w+)'/g)].map(x=>x[1])),keeps=new Set(chapters.slice(0,3).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=11);for(const k of asked)assert(keeps.has(k),'the river asks for '+k);
const C=ctx.CRISIS,river=(clan,...flags)=>{ctx.ShinobiLife.newLife({name:'Rin',by:-30,clan,village:'village_konoha',sex:'f'});const s=ctx.ShinobiLife.state();s.age=16;s.level=30;s.rank='chunin';s.health=100;ev('stS();p4ensure(S)');wl.ensure(s);for(const f of flags)wl.setFlag('story.canon-hashirama_senju.'+f,true);assert(C.start('riverbank'));return s;};
const go=(...a)=>{const r=C.choose(...a);assert(r.ok,a.join(' ')+' '+r.reason);},family=()=>{if(C.choose('ridge','shelter_family').ok)return;},end=()=>{for(let i=0;C.active()&&i<20;i++)C.wait();assert(!C.active());};
let s=river('clan_senju');family();assert(!C.choose('ridge','mindthepot').ok);go('camp','leave');end();
s=river('clan_senju','hesaidallright','afraidofgeese');family();go('ridge','mindthepot');go('ridge','fortyone');end();assert.equal(s.riverbank.outcome,'fragile_truce');
s=river('clan_senju','watercan');go('senju_bank','sayittoo');go('senju_bank','seal_truce');end();assert.equal(s.riverbank.outcome,'fragile_truce');
s=river('clan_uchiha','handsroundthepot');go('uchiha_bank','tellmadara');go('uchiha_bank','secret_truce');end();assert.equal(s.riverbank.outcome,'fragile_truce');
// 5. One can come in late, from any clan, whether he's there or not. His own child can, too.
for(const [i,o] of [[2,{}],[3,{}],[5,{}],[7,{}],[9,{}],[10,{}],[11,{child:1}],[10,D],[11,D],[11,{dead:1,child:1}]]){const n=T.setup(i,{...o,age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);n.quests.resolved=i>4?{'canon-hashirama_senju-4':{status:'completed',year:-14}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
console.log('Hashirama passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
