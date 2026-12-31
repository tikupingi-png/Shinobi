// Madara's book ("The Middle of the River"): every way through all chapters, with his brother alive or dead, as his child, his nephew, a Senju or a
// stranger; the end twice: he gets one across, or one comes back out of the mist. What the valley asks for is learned here.
const T=require('./story-walk.cjs')('canon-madara_uchiha',process.argv[2]),{ctx,ev,api,wl,C,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[10]);
T.facts(['own','nephew','falcon','fordSaved','otherBridge','senju','clansman','darkened','eyesKept','valley.peace','valley.canon']);
const more=(s,i,o)=>{const y=s.by+s.age;
 if(y>-3){s.ford={resolved:true,saved:!!o.izuna,eyeOwner:o.eyes};if(o.izuna)s.saved[C.izuna]=-3;else kill(C.izuna)(s);}
 if(i>10){s.crisis.past.valley={y:1,end:o.dead?'canon':'peace',title:'t',text:['x']};s.quests.resolved['canon-madara_uchiha-10']={status:'completed',year:1};if(o.dead)kill(lead)(s);else s.saved[lead]=1;}
 if(o.clan)s.clan=o.clan;if(o.pair)s.cc={pair:o.pair};};
const lives={last:{},stranger:{o:{stranger:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},small:{o:{age:7,rank:'student'}},senju:{o:{clan:'clan_senju'}},clansman:{o:{clan:'clan_uchiha'}},
 izuna:{o:{izuna:1},only:[8,9,11]},izunaMem:{o:{izuna:1},f:s=>mem(s,...good),only:[8,9,11]},own:{o:{pair:'madara',clan:'clan_uchiha',age:8},only:[7,8,9,11]},nephew:{o:{pair:'izuna',clan:'clan_uchiha',age:8},only:[8,9]},
 buried:{o:{eyes:'seal'},only:[8]},kept:{o:{eyes:'keep'},only:[8]},given:{o:{eyes:'madara'},only:[8]},noHashirama:{f:kill(C.hashirama),only:[9,11]},dead:{o:{dead:1},only:[11]},deadMem:{o:{dead:1},f:s=>mem(s,...good),only:[11]},deadAsked:{o:{dead:1},f:s=>mem(s,'nobodyasked'),only:[11]},deadOwn:{o:{dead:1,pair:'madara',age:12},only:[11]},deadNoH:{o:{dead:1},f:kill(C.hashirama),only:[11]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. The end: he's throwing, or nobody's there. The two never touch.
has('11last',/There’s somebody standing behind me/,/Did you SEE that/,/I paid for two/,/THERE WAS SOMEBODY/);not('11last',/THERE WAS NOBODY/);has('11dead',/THERE WAS NOBODY STANDING BEHIND ME/,/eight/i);not('11dead',/(says|whispers|growls) Madara/,/Did you SEE/);
not('11noHashirama',/THERE WAS SOMEBODY STANDING/);has('11noHashirama',/done the donkey himself/);not('11deadNoH',/Hashirama held the speech/);has('11deadAsked',/like to have it back/);has('11deadOwn',/got his hair/);
// 2. His brother: dead, he's looking out of Madara's face; alive, he's lying in bed and driving a hard bargain.
has('8last',/There are three cups/);not('8last',/says Izuna/);has('8izuna',/One each/);not('8izuna',/three cups on the table/);has('8nephew',/learnt to laugh from those eyes/);has('8own',/fitted under the table/);
has('8buried',/I let them go with him/,/three cups/);not('8buried',/I can see everything/);has('8kept',/Is it dry where they’re lying/);has('8given',/I can see EVERYTHING/);
has('9izuna',/Bet you/);not('9last',/asks Izuna/);has('9last',/taking bets by now/);
// 3. Which badge one's wearing.
has('1senju',/It’s the Senju one/);has('1clansman',/same one, only bigger/);has('1last',/You’re nobody/);
// 4. What the valley asks for can be learned in the nine chapters before it, and it really does call him down.
const src=fs.readFileSync('src/crisis-valley.js','utf8'),asked=[...src.matchAll(/told\(([^)]*)\)/g)].flatMap(m=>[...m[1].matchAll(/'(\w+)'/g)].map(x=>x[1])).concat('bridge'),keeps=new Set(chapters.slice(0,9).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=6);for(const k of asked)assert(keeps.has(k),'the valley asks for '+k);
for(const [flag,c] of [['behind','behind'],['please','stone'],['dismissed','waves']]){
 const mk=()=>{ctx.ShinobiLife.newLife({name:'Rin',by:-18,clan:'clan_uchiha',village:'village_konoha',sex:'f'});const s=ctx.ShinobiLife.state();s.age=19;s.level=60;s.rank='jonin';ev('stS();p4ensure(S)');wl.ensure(s);return s;};
 mk();assert(ctx.CRISIS.start('valley'));assert(!ctx.CRISIS.html().includes('stand behind him'));
 mk();wl.setFlag('story.canon-madara_uchiha.'+flag,true);assert(ctx.CRISIS.start('valley'));assert(ctx.CRISIS.choose('boat','splice').ok);
 let r=ctx.CRISIS.choose('call',c);assert(r.ok,c+' '+r.reason);r=ctx.CRISIS.choose('call','together');assert(r.ok,c+' '+r.reason);assert.equal(ctx.ShinobiLife.state().ledger.flags['valley.outcome'],'peace');}
// 5. One can come in late; the dead don't throw, except for the last one.
for(const i of [3,5,7,8]){const n=T.setup(i,{age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);n.quests.resolved={};const r=api.accept(chapters[i-1].id,n);assert(r.ok,'late start '+i+' '+r.reason);}
for(const i of [2,7,9]){const n=T.setup(i,{},more);kill(lead)(n);assert(!api.accept(chapters[i-1].id,n).ok);}
console.log('Madara passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
