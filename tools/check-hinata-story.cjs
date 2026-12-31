// Hinata's book ("Snail Post"): every way through all chapters, for a stranger, a relative and a child; with her father and Neji and without them;
// after Pain's day with her sentence said or not; and the bottom drawer with Hinata and without her.
const T=require('./story-walk.cjs')('canon-hinata_hyuga',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[8]);
T.facts(['kin','grown','said']);
const NEJ='char_neji_hyuga',DAD='char_hiashi_hyuga',more=(s,i,o)=>{if(o.kin)s.family=[{name:'Hinata Hyūga',charId:lead,rel:'cousin',alive:true}];
 if(i>8){s.crisis.past.pain={y:79,end:'x',title:'t',text:['x']};s.quests.resolved['canon-hinata_hyuga-8']={status:'completed',year:79};if(o.said)wl.setFlag('pain.hinata',true);}
 if(o.alone)kill(NEJ)(s);else if(i>8)(s.saved??={})[NEJ]=79;if(o.nodad)kill(DAD)(s);if(o.gone)kill(lead)(s);};
const lives={last:{},stranger:{o:{stranger:1},only:[1]},small:{o:{age:7,rank:'student'},only:[1,2,3]},kin:{o:{kin:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},said:{o:{said:1},only:[9]},
 alone:{o:{alone:1},only:[9]},nodad:{o:{nodad:1},only:[6,10,11]},gone:{o:{gone:1},only:[11]},button:{f:s=>mem(s,'throughallfourholes'),only:[11]},pocket:{f:s=>mem(s,'buttonedup'),only:[11]},pocketGone:{o:{gone:1},f:s=>mem(s,'buttonedup'),only:[11]},night:{f:s=>mem(s,'thatitwasregular'),only:[6]},small9:{f:s=>mem(s,'thesmallonesfirst'),only:[9]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. How one gets into the garden.
has('1last',/deliver something/,/Is a-anybody in\?/,/a very small mouse/);has('1small',/because of a ball/);has('1kin',/one of your family/);not('1last',/one of your family/);
has('3last',/carry the tea/);has('3small',/carry the towels/);
// 2. What he said into the shell stays with him.
has('6night',/He’s counting how they’re breathing/);has('6last',/the knuckles are white/);has('6nodad',/an empty cushion/);not('6nodad',/He’s got his hands on his knees/);
// 3. Forty for Neji, with him or without him.
has('9last',/room for four on the bench/,/You got up/);not('9last',/It hummed/);has('9alone',/It hummed/,/He’ll sort that out/,/Wait for me/);not('9alone',/room for four on the bench/);
has('9said',/eleven thousand people have heard it/);has('9small9',/begun with the small ones/);not('9last',/eleven thousand people have heard/);
has('10last',/s-sick before every speech/);has('10nodad',/I’ve got a cold,” says Hinata/);has('10last',/That’s the SEA/,/nobody’d hear it/);
// 4. The last shell: given at the garden wall, or found on the window sill, and never listened to.
has('11pocket',/replaced four times/);has('11button',/She’s got the button/);has('11last',/lying on your window sill one morning/,/UNTIL TOMORROW!/);not('11last',/replaced four times/,/It’s Friday/);not('11pocket',/on your window sill/);
has('11gone',/It’s Friday/,/doesn’t belong to one simply/,/W-will you come again tomorrow/);has('11pocketGone',/not until\. She hadn’t known/);not('11gone',/UNTIL TOMORROW!/,/kneeling in front of the bottom drawer/);
has('11nodad',/a big grey shell/);not('11nodad',/a very straight shadow/);
// 5. What Pain's day asks for can be learned before it, and changes that day.
const src=fs.readFileSync('src/crisis-pain.js','utf8'),asked=[...src.matchAll(/remembers\('hinata_hyuga','(\w+)'\)/g)].map(m=>m[1]),keeps=new Set(chapters.slice(0,7).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert.deepEqual(asked.sort(),['itsapresent','sixtyfour']);for(const k of asked)assert(keeps.has(k),'the event asks for '+k);
// 6. One can come in late.
for(const i of [2,3,4,5,6,7,9,10,11]){const n=T.setup(i,{age:15,rank:'genin',year:chapters[i-1].yearMin},more);if(n.by+n.age===75)n.crisis.past.forest={y:75,end:'alone',title:'t',text:['x']};
 n.quests.resolved=i>8?{'canon-hinata_hyuga-8':{status:'completed',year:79}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok,'late start '+i+' '+r.reason);}
console.log('Hinata passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
