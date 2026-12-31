// Shikamaru's book ("Thirty-Nine Pieces"): every way through all chapters, for a stranger, a relative and a child; after the day by the small house with
// Asuma and without him; with his father and Temari and without them; and the last move with Shikamaru and without him.
const T=require('./story-walk.cjs')('canon-shikamaru_nara',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[8]);
T.facts(['kin','grown','hunted','crush']);
const ASU='char_asuma_sarutobi',DAD='char_shikaku_nara',TEM='char_temari_kazekage',THI='char_hiruzen_sarutobi',more=(s,i,o)=>{if(o.kin)s.family=[{name:'Shikamaru Nara',charId:lead,rel:'cousin',alive:true}];
 if(i>4&&o.crush)wl.setFlag('crush.played_leaf',true);if(o.third)(s.saved??={})[THI]=75;else if(i===5)kill(THI)(s);
 if(i>8){if(!o.quiet){s.crisis.past.bounty={y:78,end:o.lives?'stood':'fell',title:'t',text:['x']};wl.setFlag('bounty.played',true);}s.quests.resolved['canon-shikamaru_nara-8']={status:'completed',year:78};if(o.lives)(s.saved??={})[ASU]=78;else kill(ASU)(s);if(o.dad)(s.saved??={})[DAD]=79;}
 if(o.notem)kill(TEM)(s);if(o.gone)kill(lead)(s);};
const lives={last:{},stranger:{o:{stranger:1},only:[1]},small:{o:{age:7,rank:'student'},only:[1,2,3]},kin:{o:{kin:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},lives:{o:{lives:1,dad:1},only:[9,10,11]},
 third:{o:{third:1,crush:1},only:[5]},notem:{o:{notem:1},only:[10]},gone:{o:{gone:1},only:[11]},goneLives:{o:{gone:1,lives:1},only:[11]},quiet:{o:{quiet:1,lives:1},only:[9],not:[9]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. How one gets on to the roof.
has('1last',/bring back a rake/,/Chōji’s eaten the king/,/He was at the front/);has('1small',/what somebody does up there/);has('1kin',/one of your cousins/);not('1last',/one of your cousins/);
// 2. The waistcoat: with his father or without him, after a crush or without one.
has('5last',/a black band round his arm/,/still celebrating/);has('5third',/My father sends you his regards/,/mending the roofs/);not('5third',/a black band/);
// 3. Asuma: gone, or lying in bed and counting the ceiling. If they never came, nobody has to dig a hole.
has('9last',/crying so that it’s shaking the paper/,/He asked me who it is/);not('9last',/I’ve counted the ceiling/);has('9lives',/I’ve counted the ceiling/,/Both of them\. In person/);not('9lives',/shaking the paper/);has('9last',/What WAS he called/);
// 4. The pass.
has('10last',/His father had his scars there/,/an iron fan on her back/,/Forty,” said Taro/);has('10lives',/His father’s standing outside/);has('10notem',/the old woman who makes the tea/);
// 5. The last move. It's his handwriting, whether he's there or not.
has('11last',/a lighter lying on the chimney/,/That one’s a duck/,/The first evening,” said Shikamaru/);not('11last',/It was his move/,/four thousand times/);has('11lives',/four thousand times/);not('11lives',/a lighter lying on the chimney/);
has('11gone',/It’s still his move/,/don’t eat this one/,/It said RICE CRACKER/,/It’ll get across/);not('11gone',/The first evening,” said Shikamaru/);
// 6. What the day by the small house asks for can be learned before it.
const src=fs.readFileSync('src/crisis-bounty.js','utf8'),asked=[...src.matchAll(/(?:un|told)\(('[^)]*')\)/g)].flatMap(m=>m[1].replace(/'/g,'').split(',')),keeps=new Set(chapters.slice(0,7).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=4);for(const k of asked)assert(keeps.has(k),'the event asks for '+k);
// 7. One can come in late.
for(const i of [2,3,4,5,6,7,9,10,11]){const n=T.setup(i,{age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);if(n.by+n.age===75)n.crisis.past.forest=n.crisis.past.crush={y:75,end:'alone',title:'t',text:['x']};
 n.quests.resolved=i>8?{'canon-shikamaru_nara-8':{status:'completed',year:78}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
console.log('Shikamaru passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
