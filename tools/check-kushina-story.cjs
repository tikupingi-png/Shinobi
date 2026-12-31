// Kushina's book ("Tomato"): every way through all chapters, with the fox, without it, or with it in the player; with an island that fell or held;
// with Minato, without him, and for whoever's married to one of them; for a boy who's got a mother and for one who hasn't.
const T=require('./story-walk.cjs')('canon-kushina_uzumaki',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[10]);
T.facts(['kin','uzumaki','partner','married','uzufallen','fox','foxmine']);
const id=n=>'char_'+n,MIN=id('minato_namikaze'),OLD=id('mito_uzumaki'),BOY=id('naruto_uzumaki'),more=(s,i,o)=>{const F=s.ledger.flags??={};if(o.clan)s.clan=o.clan;if(o.kin)s.family=[{name:'Kushina Uzumaki',charId:lead,rel:'cousin',alive:true}];
 if(o.love)s.partner={name:'x',charId:o.love,status:o.status||'married',alive:true,rel:92};if(o.nomin)kill(MIN)(s);if(o.noold)kill(OLD)(s);if(o.jin)s.jin={k:'kurama',n:9};
 if(o.free){s.bj=null;ev('bjS()').st.kurama={wild:1};}if(o.island)s.uz={saved:1,y:47,konoha:o.aid?1:0};if(o.asked)F['story.canon-mito_uzumaki.whomakesyoulaugh']=true;
 if(i>10){s.crisis.past.kyuubi={y:62,end:'reaper',title:'t',text:['x']};s.quests.resolved['canon-kushina_uzumaki-10']={status:'completed',year:62};if(o.mum)(s.saved??={})[lead]=62;else kill(lead)(s);if(o.dad)(s.saved??={})[MIN]=62;else if(!o.nomin)kill(MIN)(s);}};
const M={mum:1},E=[11],lives={last:{},stranger:{o:{stranger:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},small:{o:{age:7,rank:'student'},only:[1,2,3,4]},uzu:{o:{clan:'clan_uzumaki'},only:[1]},kin:{o:{kin:1},only:[1,9,11]},
 nomin:{o:{nomin:1},only:[1,2,4,8,9]},noold:{o:{noold:1},only:[3]},asked:{o:{asked:1},only:[3]},jin:{o:{jin:1},only:[3,5,7,9]},free:{o:{free:1},only:[3,5,7,9]},
 island:{o:{island:1},only:[6]},aid:{o:{island:1,aid:1},only:[6]},wife:{o:{love:lead},only:[8,9]},dating:{o:{love:lead,status:'dating'},only:[8]},his:{o:{love:MIN},only:[8,9]},
 mum:{o:M,only:E},mumMem:{o:M,f:s=>mem(s,...good),only:E},mumDad:{o:{mum:1,dad:1},only:E},mumWife:{o:{mum:1,love:lead},only:E},dad:{o:{dad:1},only:E},quick:{f:s=>mem(s,'theshortone'),only:E},string:{f:s=>mem(s,'underthebed'),only:E}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. Whoever's got the fox.
has('3last',/tore? somebody|somebody whom|somebody else/,/fox/);has('3free',/There isn’t any fox/,/echo in it/);has('3jin',/It’s in you/,/That was YOURS/);not('3last',/There isn’t any fox|It’s in you/);
has('3last',/old lady sitting at the end/,/She’s Mito/);not('3noold',/She’s Mito|Mito’s smiled/);has('3noold',/FOR THE NEXT ONE/);has('3asked',/That was YOUR question/);not('3last',/That was YOUR question/);
has('7last',/The vessel is to be brought/,/red creeping/);has('7free',/one with the chains/);not('7free',/red creeping/);has('5jin',/the one who’s got the fox/);
// 2. The island that fell, and the one that held out.
has('6last',/isn’t a single roof/,/come back from the mountain/);not('6last',/The island’s standing/);for(const k of ['island','aid']){has('6'+k,/The island’s standing/,/bawled back/);not('6'+k,/isn’t a single roof/);}has('6aid',/ships came just in time/);not('6island',/ships came just in time/);
// 3. Minato, or somebody else, or nobody.
has('4last',/It’s Minato/,/walked into a tree/);not('4nomin',/Minato/);has('8last',/He’s called Minato/,/four minutes late/);has('8wife',/It’s your wedding/);has('8dating',/engagement party/);for(const k of ['wife','dating','his','nomin'])not('8'+k,/her wedding|Minato/);has('8his',/feast for the island/);has('8nomin',/feast for the island/);
has('9last',/building the cradle/);has('9wife',/It’s yours, too/);not('9nomin',/Minato/);not('9his',/Minato/);
// 4. Half past three: a boy who's got a mother, and one who hasn't.
for(const k of ['mum','mumMem','mumDad','mumWife']){has('11'+k,/MUUUM/,/There are TWO of them/);not('11'+k,/lamppost|There’s a law/);}has('11mumWife',/belongs to the two of you/);
has('11last',/lamppost/,/There’s a law/,/There she is/);not('11last',/says Kushina|MUUUM/);has('11dad',/sitting in the tower/,/From Mum/);not('11dad',/There’s a law|not allowed to say/);has('11kin',/looking for your brother/);not('11kin',/There’s a law/);has('11quick',/You know it by heart/);has('11string',/right at the back/);
// 5. What the night of the fox asks for can be learned before it, and it reaches the night.
const src=fs.readFileSync('src/crisis-kyuubi.js','utf8'),asked=[...src.matchAll(/K\('([^']*)'\)/g)].flatMap(m=>m[1].split(' ')),keeps=new Set(chapters.slice(0,9).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=18);for(const k of asked)assert(keeps.has(k),'the night asks for '+k);
const C=ctx.CRISIS,night=(...keep)=>{ctx.ShinobiLife.newLife({name:'Rin',by:38,clan:'clan_nara',village:'village_konoha',sex:'f'});const s=ctx.ShinobiLife.state();s.age=24;s.level=80;s.rank='jonin';s.health=100;ev('stS();p4ensure(S)');api.ensure(s);wl.ensure(s);s.npc[lead]={met:true,rel:70,bf:{trust:40}};mem(s,...keep);assert(C.start('kyuubi'));return s;};
const go=(...a)=>{const r=C.choose(...a);assert(r.ok,a.join(' ')+' '+r.reason);},until=t=>{for(let i=0;C.active()&&C.active().t<t&&i<20;i++)C.wait();};
night();assert(!C.choose('chamber','names').ok);assert(!C.choose('evac','sailor').ok);
let s=night('caughtit','singingsack','somebodysknocked','withwhatonesgot','theshortone');go('chamber','names');until(2);go('evac','sailor');until(7);assert.equal(C.active().f.outside,1);go('forest','knock');go('forest','noise');until(10);go('rite','shortone');assert(C.active());for(let i=0;C.active()&&i<20;i++)C.wait();assert(s.crisis.past.kyuubi);
// 6. One can come in late.
for(const [i,o] of [[2,{}],[3,{}],[4,{}],[6,{}],[7,{}],[8,{}],[9,{}],[11,{}],[11,M]]){const n=T.setup(i,{...o,age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);n.quests.resolved=i>10?{'canon-kushina_uzumaki-10':{status:'completed',year:62}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
console.log('Kushina passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
