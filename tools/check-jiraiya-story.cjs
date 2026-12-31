// Jiraiya's book ("The Spare Sandal"): every way through all chapters, with his friends and pupils alive or dead, with the boy on loan or on
// a long journey; the end twice: he's standing at the door, or only his shoe is standing behind it. What the night in the rain asks for is learned here.
const T=require('./story-walk.cjs')('canon-jiraiya',process.argv[2]),{ctx,ev,api,wl,B,C,lead,chapters,memories,good,mem,kill,view,use,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[10]);
T.facts(['foxAway','minatoGone','paperKey','played']);
const more=(s,i,o)=>{const F=(s.ledger.flags??={});
 if(o.minato)s.saved[C.minato]=62;else kill(C.minato)(s);
 if(i>10){s.crisis.past.rain={y:78,end:o.dead?'message':o.quiet?'prevented':'rescued',title:'t',text:['x']};s.quests.resolved['canon-jiraiya-10']={status:'completed',year:78};if(!o.quiet)F['rain.played']=true;if(o.dead)kill(lead)(s);else s.saved[lead]=78;}
 for(const f of o.flags||[])F[f]=true;};
const D={dead:1},lives={last:{},stranger:{o:{stranger:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},genin:{o:{age:12,rank:'genin'}},kage:{o:{age:45,rank:'jonin'}},minato:{o:{minato:1}},
 noNaruto:{f:kill(C.fox)},noTsunade:{f:kill(C.slug)},noKonan:{f:kill(C.paper)},noNagato:{f:kill(C.painLeader)},alone:{f:kill(C.paper,C.painLeader,C.slug,C.fox)},key:{o:{flags:['story.canon-konan.trust']},only:[8]},keyDead:{o:{flags:['story.canon-konan.trust']},f:kill(C.paper),only:[8]},
 dead:{o:D,only:[11]},deadMem:{o:D,f:s=>mem(s,...good),only:[11]},deadFlop:{o:D,f:s=>mem(s,'twoleftfeet'),only:[11]},deadNoFox:{o:D,f:kill(C.fox),only:[11]},quiet:{o:{quiet:1},only:[11]},quietFlop:{o:{quiet:1},f:s=>mem(s,'twoleftfeet'),only:[11]},flop:{f:s=>mem(s,'twoleftfeet'),only:[11]},
 said:{f:s=>mem(s,'likethat'),only:[11]},cress:{f:s=>mem(s,'cress'),only:[11]},drunk:{f:s=>mem(s,'drunkard'),only:[4]},shoe:{f:s=>mem(s,'shoe'),only:[4]},left:{f:s=>mem(s,'twolefts'),only:[2,9]},own:{f:s=>mem(s,'ownshoe'),only:[9]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. The end: at the door, or behind it. The two never touch.
has('11last',/I’ve come for my shoe/,/He’s got a crutch/);not('11last',/eyes like milk/,/toad with the waistcoat/);has('11dead',/eyes like milk/,/It’s the right one/);not('11dead',/(says|asks|growls) Jiraiya/,/I’ve come for my shoe/);
has('11quiet',/a bag with ginger/);not('11quiet',/a crutch/);not('11quietFlop',/whole tower could hear/,/a crutch/);has('11flop',/whole tower could hear/);has('11deadFlop',/duckweed/);has('11said',/you wouldn’t come/);has('11cress',/FLOWERPOT/);
has('11dead',/melted ice lolly/);not('11deadNoFox',/Naruto/);
has('11last',/three voices/);not('11noNagato',/three voices/);has('11noNagato',/a woman’s voice/);has('11noKonan',/only the wind/);not('11noKonan',/a woman’s voice/);
// 2. Pupils and friends.
has('2last',/He was my pupil/);not('2minato',/He was my pupil/);has('2minato',/He read it in ONE night/);has('7minato',/write to his father/);not('7last',/write to his father/);
has('7last',/He’s on a journey with him/);has('9last',/inside with Tsunade/);not('9noTsunade',/inside with Tsunade/);has('9noTsunade',/lit a candle/);
has('8key',/paper key/);not('8last',/paper key/);not('8keyDead',/paper key/);
// 3. What the night in the rain asks for by name can be learned in the nine chapters before it.
const src=fs.readFileSync('src/crisis-rain.js','utf8'),asked=new Set([...src.matchAll(/memory\(J,'(\w+)'\)/g)].map(m=>m[1])),keeps=new Set(chapters.slice(0,9).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.size>=6);for(const k of asked)assert(keeps.has(k),'the rain asks for '+k);
const words=chapters.slice(0,9).flatMap(d=>d.scenes.map(v=>v.prompt)).join(' ');assert(/And four’s RUN/.test(words)&&/There’s a fifth one/.test(words));
// 4. One can come in late; the dead don't open doors, except the last one.
for(const i of [3,5,7,8]){const n=T.setup(i,{age:15,rank:'genin',year:chapters[i-2].yearMax+1},more);n.quests.resolved={};const r=api.accept(chapters[i-1].id,n);assert(r.ok,'late start '+i+' '+r.reason);}
for(const i of [2,7,9]){const n=T.setup(i,{},more);kill(lead)(n);assert(!api.accept(chapters[i-1].id,n).ok);}
console.log('Jiraiya passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
