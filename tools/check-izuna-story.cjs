// Izuna's book ("I Say You're Wrong"): every way through all chapters, as his child, his nephew, a Senju or a stranger; the end twice: he's paying the
// whole camp, or the whole camp's standing in the rain to pay him. What the ford asks for is learned here.
const T=require('./story-walk.cjs')('canon-izuna_uchiha',process.argv[2]),{ctx,ev,api,wl,C,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[10]);
T.facts(['own','nephew','falcon','fordSaved','otherBridge','senju','clansman','darkened','eyesKept']);
const more=(s,i,o)=>{if(o.clan)s.clan=o.clan;if(o.pair)s.cc={pair:o.pair};
 if(i>10){s.crisis.past.ford={y:-3,end:o.dead?'fallen':'safe',title:'t',text:['x']};s.ford={resolved:true,saved:!o.dead,eyeOwner:o.eyes};s.quests.resolved['canon-izuna_uchiha-10']={status:'completed',year:-3};if(o.dead)kill(lead)(s);else s.saved[lead]=-3;}};
const D={dead:1},lives={last:{},stranger:{o:{stranger:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},small:{o:{age:7,rank:'student'}},senju:{o:{clan:'clan_senju'}},own:{o:{pair:'izuna',age:8}},nephew:{o:{pair:'madara',age:7},only:[1,8,9]},
 wager:{f:s=>mem(s,'wager'),only:[11]},nobet:{f:s=>mem(s,'nobet'),only:[11]},dead:{o:D,only:[11]},deadWager:{o:D,f:s=>mem(s,'wager'),only:[11]},deadNobet:{o:D,f:s=>mem(s,'nobet'),only:[11]},deadLetter:{o:D,f:s=>mem(s,'onelineletter'),only:[11]},deadBoat:{o:D,f:s=>mem(s,'nothingserious'),only:[11]},
 deadBlind:{o:{dead:1,eyes:'seal'},only:[11]},deadAlone:{o:D,f:kill(C.madara),only:[11]},deadHand:{o:D,f:s=>mem(s,'goodhand'),only:[11]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. The end: he pays, or he's paid. The two never touch.
has('11last',/Have you got any BUTTONS/,/four hundred and six people/);not('11last',/queue in front of his tent/,/KEY’S UNDER THE POT/);has('11dead',/He’s won/,/KEY’S UNDER THE POT/,/RICE/);not('11dead',/(says|calls|asks|murmuring|yelled) Izuna/);
has('11wager',/in capitals/);has('11nobet',/most expensive one/);has('11deadWager',/You’d said it out loud/);has('11deadNobet',/You’d been frightened/);has('11deadLetter',/quick enough back then/);has('11deadBoat',/small paper boat/);
has('11dead',/Take it up to Madara/);not('11deadBlind',/Take it up to Madara/);not('11deadAlone',/Take it up to Madara/);
has('11dead',/Ring for dinner/);not('11deadHand',/You’ve rung it like a mad thing/);
// 2. Who's got the goose.
has('1own',/He’s your father/);has('1nephew',/he’s your uncle/);has('1senju',/a Senju one/);has('1last',/a fan on his back/);
// 3. What the ford asks for can be learned in the nine chapters before it, and every one of the three helps.
const src=fs.readFileSync('src/crisis-ford.js','utf8'),asked=[...src.matchAll(/told\(([^.)]*)\)/g)].flatMap(m=>[...m[1].matchAll(/'(\w+)'/g)].map(x=>x[1])).concat('bridge'),keeps=new Set(chapters.slice(0,9).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=5);for(const k of asked)assert(keeps.has(k),'the ford asks for '+k);
const day=(...flags)=>{ctx.ShinobiLife.newLife({name:'Rin',by:-23,clan:'clan_uchiha',village:'village_konoha',sex:'f'});const s=ctx.ShinobiLife.state();s.age=20;s.level=60;s.rank='jonin';s.health=100;ev('stS();p4ensure(S)');wl.ensure(s);for(const f of flags)wl.setFlag('story.canon-izuna_uchiha.'+f,true);assert(ctx.CRISIS.start('ford'));return s;};
const go=(...a)=>{const r=ctx.CRISIS.choose(...a);assert(r.ok,a.join(' ')+' '+r.reason);return r;},home=s=>{while(ctx.CRISIS.active())ctx.CRISIS.active().f.safe?go('endford','finish'):ctx.CRISIS.wait();return s.ford.saved;};
day();for(const [r,c] of [['signal','clapper'],['line','aoi']])assert(!ctx.CRISIS.choose(r,c).ok,c+' has to be learned');ctx.CRISIS.choose('retreat','leave');
let s=day('clapper');go('signal','clapper');assert(ctx.CRISIS.active().f.heard);assert(home(s),'the bell turns him back');
s=day('whistle','wager');go('line','aoi');assert(ctx.CRISIS.active().f.near);go('line','guard','loss');assert(ctx.CRISIS.active().f.hit);go('rescue','wager');assert(home(s),'the bet holds');
// 4. One can come in late; the dead don't bet.
for(const i of [3,5,7,9]){const n=T.setup(i,{age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);n.quests.resolved={};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
for(const i of [2,7,9]){const n=T.setup(i,{},more);kill(lead)(n);assert(!api.accept(chapters[i-1].id,n).ok);}
console.log('Izuna passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
