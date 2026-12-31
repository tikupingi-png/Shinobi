// Rock Lee's book ("The Right Way Up"): every way through all chapters, for a stranger, a relative and a child; after the forest with him on his feet and
// without; with Neji and without him; and the last street with Lee and without him.
const T=require('./story-walk.cjs')('canon-rock_lee',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[6]);
T.facts(['kin','grown','stood']);
const NEJ='char_neji_hyuga',GUY='char_might_guy',more=(s,i,o)=>{if(o.kin)s.family=[{name:'Rock Lee',charId:lead,rel:'cousin',alive:true}];
 if(i>6){s.crisis.past.forest={y:75,end:o.stood?'stood':'alone',title:'t',text:['x']};s.quests.resolved['canon-rock_lee-6']={status:'completed',year:75};if(o.stood)wl.setFlag('forest.stood',true);}
 if(o.alone)kill(NEJ)(s);else if(i>8)(s.saved??={})[NEJ]=79;if(o.noguy)kill(GUY)(s);else if(i>8)(s.saved??={})[GUY]=79;if(o.gone)kill(lead)(s);};
const lives={last:{},stranger:{o:{stranger:1},only:[1]},small:{o:{age:7,rank:'student'},only:[1,2,3,4]},kin:{o:{kin:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},stood:{o:{stood:1},only:[7]},
 alone:{o:{alone:1},only:[5,9,10,11]},noguy:{o:{noguy:1},only:[10]},gone:{o:{gone:1},only:[11]},goneAlone:{o:{gone:1,alone:1},only:[11]},hidden:{f:s=>mem(s,'atthetipofyourtongue'),only:[10]},knows:{f:s=>mem(s,'shewassmiling','nobodyclapped'),only:[4,10]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. The boy, and which way up it is.
has('1last',/look down rather a long way/,/deliver a letter/,/I do know which way up it is/);has('1small',/only the other way round/,/fetch your exercise book/);has('1kin',/one of your family/);not('1last',/He’s one of your family/);
has('2remembers',/a bit from the side/);has('2goodMem',/pulled your corners down/);
// 2. What the player keeps to themselves about Mrs Kuma comes back years later, once.
has('4last',/four teeth in it/);has('10hidden',/DID YOU SEE\?/);not('10knows',/DID YOU SEE\?/);has('10knows',/FOR THE IDIOT WITH THE FEET/,/He’s remembered it after all/);has('10last',/I’d had a plum/);not('10knows',/I’d had a plum/);
// 3. The forest leaves a trace.
has('7stood',/a squirrel sitting on the window sill/);not('7last',/squirrel/);has('7last',/one ear with a bandage/);
// 4. Neji: the note in the fox, found with him or without him.
has('9last',/He’s got a stick, since that war/,/betwe|Otherwise no complaints/i);not('9last',/photograph standing on Lee’s shelf/);has('9alone',/photograph standing on Lee’s shelf/,/Otherwise no complaints/);not('9alone',/He’s a jōnin/);
has('10last',/wheelchair standing under the tree/);has('10noguy',/two grey weights standing on the wall/);
// 5. Five to six: with Lee, and without him.
has('11last',/GOOD MORNING, KONOHA/,/very straight back/,/There you are/);not('11last',/eleven of them, in a row/);
has('11gone',/There’s nobody coming along here any more/,/Why are they all so PLEASED/);not('11gone',/GOOD MORNING, KONOHA/,/There you are/);has('11goneAlone',/turned it so that it can look out/);
// 6. What the forest asks for can be learned before it.
const src=fs.readFileSync('src/crisis-forest.js','utf8'),asked=[...src.matchAll(/(?:un|told)\(('[^)]*')\)/g)].flatMap(m=>m[1].replace(/'/g,'').split(',')),keeps=new Set(chapters.slice(0,5).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=10);for(const k of asked)assert(keeps.has(k),'the forest asks for '+k);
// 7. One can come in late.
for(const i of [2,3,4,5,7,8,9,10,11]){const n=T.setup(i,{age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);if(n.by+n.age===75)n.crisis.past.forest={y:75,end:'alone',title:'t',text:['x']}; // the year opens with the event
 n.quests.resolved=i>6?{'canon-rock_lee-6':{status:'completed',year:75}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
console.log('Lee passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
