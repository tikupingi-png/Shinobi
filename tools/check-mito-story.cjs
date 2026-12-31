// Mito's book ("Later"): every way through all chapters, for a life in which she's there until the end and one in which she isn't,
// whoever's carrying the fox, and whoever's married to whom.
const T=require('./story-walk.cjs')('canon-mito_uzumaki',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[6]);
T.facts(['kin','sibling','uzumaki','hischild','hisheart','partner','married','hashAlive','pact','split','fox','foxmine']);
const id=n=>'char_'+n,H=id('hashirama_senju'),more=(s,i,o)=>{const F=s.ledger.flags??={};if(o.clan)s.clan=o.clan;if(o.kin)s.family=[{name:'Mito Uzumaki',charId:lead,rel:'sister',sib:true,alive:true}];
 if(o.child)s.cc={pair:'hashirama_mito'};if(o.love)s.partner={name:'x',charId:o.love,status:o.status||'married',alive:!o.widow,rel:92};
 if(o.pact!=null)F['pact.success']=o.pact;if(o.nohash)kill(H)(s);else if(o.hash)(s.saved??={})[H]=1;if(o.jin)s.jin={k:'kurama',n:9};
 if(o.free){s.bj=null;ev('bjS()').st.kurama={wild:1};}
 if(i>6){s.crisis.past.pact={y:-2,end:o.pact===false?'pact_failed':'pact_succeeded',title:'t',text:['x']};s.quests.resolved['canon-mito_uzumaki-6']={status:'completed',year:-2};}
 if(o.dead)kill(lead)(s);};
const D={dead:1},lives={last:{},stranger:{o:{stranger:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},small:{o:{age:7,rank:'student'},only:[1,2,3]},uzu:{o:{clan:'clan_uzumaki'},only:[1,4]},
 kin:{o:{kin:1,clan:'clan_uzumaki'},only:[1,4,11]},child:{o:{child:1,clan:'clan_senju'},only:[9,10,11]},wife:{o:{love:lead},only:[4,5,7,8,10,11]},dating:{o:{love:lead,status:'dating'},only:[4,5,7]},heart:{o:{love:H,hash:1},only:[5,7,11]},
 nohash:{o:{nohash:1},only:[5,7,10]},hash:{o:{hash:1},only:[10]},pact:{o:{pact:true},only:[7]},split:{o:{pact:false},only:[7]},jin:{o:{jin:1},only:[8,9,11]},free:{o:{free:1},only:[8,9,11]},freeMem:{o:{free:1},f:s=>mem(s,...good),only:[8,9,11]},
 dead:{o:D,only:[11,9],not:[9]},deadMem:{o:D,f:s=>mem(s,...good),only:[11]},deadChild:{o:{dead:1,child:1},only:[11]},deadWife:{o:{dead:1,love:lead},only:[11]},deadKin:{o:{dead:1,kin:1},only:[11]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. She's there, or she isn't.
for(const k of ['dead','deadMem','deadChild','deadWife','deadKin']){not('11'+k,/(says|said|whispers) Mito|Mito’s (taken|been|lifted)/);has('11'+k,/Mito’s dead/,/NOW I’M SURE/);}
not('11last',/Mito’s dead/);has('11last',/FILL IT WITH SOMETHING GOOD FIRST/,/That’s me/);has('11deadChild',/She was your mother/);has('11deadWife',/She went on a Sunday/);has('11child',/You’re my child/);
// 2. The fox is in her, in you, or in nobody.
has('8last',/There’s one,” she said/,/round her navel/);not('8last',/tablecloths|It’s yours/);has('8free',/It’s nobody’s/,/trotted off into the hills/);not('8free',/round her navel|flat on her stomach/);has('8jin',/It’s yours/,/hiccuping/);not('8jin',/It’s nobody’s|trotted off/);
has('9last',/under her ribs/);for(const k of ['free','jin']){not('9'+k,/under her ribs/);has('9'+k,/three hundred and thirteen/);has('11'+k,/three hundred and thirteen/);}
// 3. Who's the husband.
has('5last',/HUSBAND/,/Is that HIM/);for(const k of ['wife','dating']){not('5'+k,/HUSBAND|Is that HIM/);has('5'+k,/THE EAR/);}has('5wife',/I AM married/);has('5dating',/I’m not free/);not('5heart',/Is that HIM/);has('5nohash',/mending her doll/);not('5nohash',/dreadful haircut/);
has('7pact',/odd shoes/);has('7split',/It fell through/);has('7wife',/moved here together/);not('7heart',/odd shoes/);
has('10nohash',/Hashirama’s dead/,/eleven thousand times/);has('10hash',/Kenta’s dead/);not('10hash',/Hashirama’s dead/);not('10wife',/They’d been married/);has('11last',/That’s her granddaughter/);has('11wife',/isn’t related to anybody/);has('1kin',/She’s your sister/);has('1uzu',/same hair/);has('1last',/salt ship/);
// 4. The pact asks for what was learned before it, and her own demand still counts.
const src=fs.readFileSync('src/crisis-pact.js','utf8'),asked=[...src.matchAll(/told\(('[^)]*)\)/g)].flatMap(m=>[...m[1].matchAll(/'(\w+)'/g)].map(x=>x[1])),keeps=new Set(chapters.slice(0,5).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=12&&keeps.has('defense'));for(const k of asked)assert(keeps.has(k),'the pact asks for '+k);
const C=ctx.CRISIS,talks=(...flags)=>{ctx.ShinobiLife.newLife({name:'Rin',by:-27,clan:'clan_senju',village:'village_konoha',sex:'f'});const s=ctx.ShinobiLife.state();s.age=25;s.level=70;s.rank='jonin';s.health=100;ev('stS();p4ensure(S)');wl.ensure(s);s.ford={resolved:true,saved:true,tobiramaDead:false};for(const f of flags)wl.setFlag('story.canon-mito_uzumaki.'+f,true);assert(C.start('pact'));return s;};
const go=(...a)=>{const r=C.choose(...a);assert(r.ok,a.join(' ')+' '+r.reason);},end=()=>{for(let i=0;C.active()&&i<20;i++)C.wait();assert(!C.active());};
talks();for(const [r,c] of [['watch','threetugs'],['landing','inthebarrels']])assert(!C.choose(r,c).ok,c+' has to be learned');end();
let s=talks('defense','properslips');assert(C.active().f.defenseOffer);go('watch','threetugs');go('landing','inthebarrels');go('landing','wave2_fight','win');go('landing','wave3_warlord','win');go('landing','spare_warlord');go('mediate','nobut');go('mediate','sixwhocome');go('endpact','finish');end();
assert.equal(s.pact.type,'military_defense');assert(s.pact.uzushioDefenseGuaranteed);assert.equal(s.ledger.flags['pact.success'],true);
// 5. One can come in late.
for(const [i,o] of [[2,{}],[3,{}],[5,{}],[7,{}],[8,{}],[9,{}],[10,{}],[11,{child:1}],[11,D],[11,{dead:1,child:1}]]){const n=T.setup(i,{...o,age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);n.quests.resolved=i>6?{'canon-mito_uzumaki-6':{status:'completed',year:-2}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
console.log('Mito passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
