// Kisame's book ("Three Sentences, One Lie"): every way through all chapters, for a stranger, a relative and a child; with Itachi under the other hat and without him;
// and the two chapters after the island for a life in which he sat it out on the pier, for one in which somebody was with him, and for one in which nobody was.
const T=require('./story-walk.cjs')('canon-kisame_hoshigaki',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[9]);
T.facts(['kin','small','pier','heard','obisafe','calm79']);
const ITA='char_itachi_uchiha',more=(s,i,o)=>{if(o.kin)s.family=[{name:'Kisame',charId:lead,rel:'cousin',alive:true}];
 if(i>9){s.crisis.past.fourth={y:79,end:o.pier?'home':o.heard?'heard':'late',title:'t',text:['x']};wl.setFlag('fourth.played',true);s.quests.resolved['canon-kisame_hoshigaki-9']={status:'completed',year:79};
  if(o.pier||o.calm)(s.saved??={})[lead]=79;else kill(lead)(s);if(o.pier)wl.setFlag('fourth.home',true);if(o.heard)wl.setFlag('fourth.heard',true);}
 if(o.obi)((s.arc??={}).f??={}).obitoSaved=1;if(o.calm)((s.arc??={}).f??={}).yahiko=1;if(o.dead)kill(...o.dead)(s);};
const E=[10,11],lives={last:{},stranger:{o:{stranger:1},only:[1]},small:{o:{age:7,rank:'student'},only:[1]},kin:{o:{kin:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},
 worried:{f:s=>mem(s,'youreworriedthatstrue'),only:[4]},called:{f:s=>mem(s,'thencomeandgetme'),only:[5]},obi:{o:{obi:1},only:[5,6,7,8],not:[6,7,8]},calmed:{o:{calm:1},only:[6,7,8,10,11],not:[7,8]},noitachi:{o:{dead:[ITA]},only:[8]},
 pier:{o:{pier:1},only:E},pierMem:{o:{pier:1},f:s=>mem(s,...good),only:E},heard:{o:{heard:1},only:E},barrel:{f:s=>mem(s,'naointhebarrel'),only:[10]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. The game: each of the three guesses is wrong, and nobody says why.
has('1small',/the same height/);has('1kin',/they shut the window first/);has('2last',/“Wrong,” said Kisame at once/,/“Wrong,” said Kisame\. It’s come so quickly/,/“Wrong,” he said\. “I did tell them/,/A duck|a duck/);
// 2. Who was fetched on the ninth, and who had to go and look.
has('4worried',/You haven’t said that you’d told him so/);not('4last',/You haven’t said that you’d told him so/);has('5called',/a very big one, with a bit of web/);has('5last',/they’ve sent somebody to have a look/);not('5last',/a bit of web/);
// 3. The other hat.
has('8last',/two red eyes under it/,/a crow sitting next to him/);has('8noitachi',/It looks friendlier/,/He’s got a home/);not('8noitachi',/Itachi/);
// 4. The inn: who sent one there, and who's in the kitchen.
has('10last',/They’ve given you his things/,/empty perch/,/two whistles hanging/);not('10last',/two pens in her hair/);has('10barrel',/a parrot swearing along/,/whether I get seasick/);has('10heard',/with his chin/);has('10pier',/a line painted across the planks/,/Tell him it was a duck/);has('10calmed',/I’ve never dared/);not('10calmed',/line painted/);
// 5. The girl with the leaf, and who else is sitting there.
has('11last',/that’s smoother than the rest/,/It’s got a tarpaulin in it, and a barrel/,/between them there was a bucket/);has('11heard',/a boot hanging on it/);has('11pier',/finger on his mouth/,/You cheated/,/“Good morning,” said Kisame/,/all said at the same time/);not('11pier',/a boot hanging on it/,/tarpaulin/);has('11calmed',/there’s room for three/);
// What the evening on the island asks for can be learned before it.
const src=fs.readFileSync('src/crisis-fourth.js','utf8'),asked=[...src.matchAll(/(?:un|told)\(('[^)]*')\)/g)].flatMap(m=>m[1].replace(/'/g,'').split(',')),keeps=new Set(chapters.slice(0,8).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=9);for(const k of asked)assert(keeps.has(k),'the event asks for '+k);
// One can come in late.
for(const i of [2,3,4,5,6,7,8,10,11]){const n=T.setup(i,{age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);
 n.quests.resolved=i>9?{'canon-kisame_hoshigaki-9':{status:'completed',year:79}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
console.log('Kisame passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
