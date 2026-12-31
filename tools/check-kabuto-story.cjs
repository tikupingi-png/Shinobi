// Kabuto's book ("The White Card"): every way through all chapters, for a stranger, a relative and a child; and the later chapters for all three evenings at the inn:
// she lives and keeps bees, she recognised him, or she asked him who he is. The clearing with and without a war.
const T=require('./story-walk.cjs')('canon-kabuto_yakushi',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[7]);
T.facts(['kin','small','nono','known','warcame']);
const IT='char_itachi_uchiha',more=(s,i,o)=>{if(o.kin)s.family=[{name:'Kabuto',charId:lead,rel:'cousin',alive:true}];
 if(i>7){const e=o.nono?'home':o.known?'known':'who';s.crisis.past.blank={y:68,end:e,title:'t',text:['x']};wl.setFlag('blank.played',true);if(e!=='who')wl.setFlag('blank.known',true);if(e==='home')wl.setFlag('blank.nono',true);s.quests.resolved['canon-kabuto_yakushi-7']={status:'completed',year:68};}
 if(i>9){if(o.itachi)(s.saved??={})[IT]=78;else kill(IT)(s);}if(o.peace)s.wars={ww4:{out:'prevented'}};if(o.dead)kill(...o.dead)(s);};
const L=[8,9,10,11],lives={last:{},stranger:{o:{stranger:1},only:[1]},small:{o:{age:7,rank:'student'},only:[1,2,3,4]},kin:{o:{kin:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},
 nono:{o:{nono:1},only:L},known:{o:{known:1},only:L},peace:{o:{peace:1},only:[10]},itachi:{o:{itachi:1},only:[10]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. The empty card.
has('1last',/sack of potatoes/,/It’s swimming/,/He was always sitting exactly where one was looking/);has('1small',/cup of your own/);has('2small',/being the last one to go home/);has('2last',/back to the wall/);
// 2. What's left of the evening at the inn.
has('8last',/hasn’t said a word about Iwa/,/She didn’t know it any more/);has('8nono',/She keeps bees now/,/They’re from a rope/);not('8nono',/cracked since that winter/);has('8known',/She did know/,/It sounded the same/);
has('9nono',/goes looking for a beekeeper/);has('9last',/One only needs a small bit of them/);not('9nono',/small bit of them/);
// 3. The clearing: who did it to him, and who's standing at the edge.
has('10last',/There was a war/,/she asked me who I am/);not('10last',/beekeeper/);for(const k of ['10peace','10itachi']){has(k,/Nobody did that to him/);not(k,/There was a war/);}has('10nono',/beekeeper’s hat/);not('10nono',/WHAT did she say/);has('10known',/WHAT did she say/);
// 4. Bed's at nine.
has('11last',/two cards hanging over the stove/,/a loaf of bread/,/He’s quite nice/);has('11nono',/She’s sewn the pocket on upside down/,/sugar on it/);not('11nono',/in a frame/);
// What the evening at the inn asks for can be learned before it.
const src=fs.readFileSync('src/crisis-blank.js','utf8'),asked=[...src.matchAll(/(?:un|told)\(('[^)]*')\)/g)].flatMap(m=>m[1].replace(/'/g,'').split(',')),keeps=new Set(chapters.slice(0,6).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=9);for(const k of asked)assert(keeps.has(k),'the event asks for '+k);
// One can come in late.
for(const i of [2,3,4,5,6,8,9,10,11]){const n=T.setup(i,{age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);
 n.quests.resolved=i>7?{'canon-kabuto_yakushi-7':{status:'completed',year:68}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
console.log('Kabuto passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
