// The book of Onoki and Deidara ("What Does It Weigh?"): every way through all chapters, for a stranger, a relative and a child; with the boy dead since that evening in
// the west, with the boy alive, and with a boy who never left; with other people at the table in the Land of Iron; and in a world without the red clouds.
const T=require('./story-walk.cjs')('canon-onoki_tsuchikage',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[8]);
T.facts(['kin','small','clayhome','sandhome','truth','calm79']);
const DEI='char_deidara',KUR='char_kurotsuchi',KIT='char_kitsuchi',more=(s,i,o)=>{if(o.kin)s.family=[{name:'Onoki',charId:lead,rel:'uncle',alive:true}];
 if(i>8){s.crisis.past.loud={y:78,end:o.boy?'up':'late',title:'t',text:['x']};wl.setFlag('loud.played',true);s.quests.resolved['canon-onoki_tsuchikage-8']={status:'completed',year:78};if(o.boy||o.clayhome)(s.saved??={})[DEI]=78;else kill(DEI)(s);}
 if(o.clayhome)wl.setFlag('clay.home',true);if(o.truth)wl.setFlag('clay.truth',true);if(o.sandhome)wl.setFlag('redsand.home',true);if(o.calm)((s.arc??={}).f??={}).yahiko=1;if(o.dead)kill(...o.dead)(s);};
const lives={last:{},stranger:{o:{stranger:1},only:[1]},small:{o:{age:7,rank:'student'},only:[1]},kin:{o:{kin:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},boy:{o:{boy:1},only:[10,11]},
 clayhome:{o:{clayhome:1},only:[6,7,9,10,11],not:[6,7]},sandhome:{o:{sandhome:1},only:[7],not:[7]},truth:{o:{truth:1},only:[10]},calm:{o:{calm:1,boy:1},only:[7,9,10],not:[7,9]},
 nokit:{o:{dead:[KIT]},only:[3,10],not:[10]},nokur:{o:{dead:[KUR]},only:[4],not:[4]},nodanzo:{o:{dead:['char_danzo_shimura']},only:[9]},few:{o:{dead:['char_danzo_shimura','char_gaara_kazekage','char_a_yotsuki']},only:[9]},none:{o:{dead:['char_danzo_shimura','char_gaara_kazekage','char_a_yotsuki','char_mei_terumi']},only:[9]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. Nobody may mention the back; and how heavy it is for whom.
has('1last',/don’t mention the back/,/heavy as an anvil/,/never told anybody/);has('1small',/you’re small and you’re quick/,/bucket of sand/);has('1kin',/a pair of socks every year/);not('1last',/bucket of sand/,/a pair of socks every year/);
// 2. to 7. He can lift it, he takes it along, and it gets heavy for him as well.
has('2last',/Nothing, hm/,/PLING/);has('6last',/like a young goat/,/flying very low/);has('7last',/You’re late, hm/,/So that it doesn’t rub/);has('3nokit',/I’m the one who decides what’s allowed/);not('3nokit',/your son’ll be cross/);has('3last',/your son’ll be cross/);
// 9. Who's sitting at the table.
has('9last',/His name’s Danzō/,/A PEBBLE!/);has('9nodanzo',/When did you give up on yourself/);not('9nodanzo',/Danzō/);has('9few',/right at the other end/,/The biggest one was the first one/,/it’s got rather warm/);has('9none',/somebody else who’s smiling/);not('9none',/Mizukage/,/Raikage/);
// 10. and 11. With the boy, without him, and with the one who stayed.
has('10last',/It’s got the boy in it now/,/It’s about the hill/,/a mountain that fell out of the sky/);has('10boy',/a whole boyhood in it/);has('10truth',/It’s about the ceiling/);not('10truth',/It’s about the hill/);has('10calm',/there’s been peace for years/);
has('11last',/Nobody sits there/);has('11boy',/SUNDAYS ONLY/);has('11clayhome',/TOO LOW ON THE LEFT/);not('11clayhome',/SUNDAYS ONLY/);not('11last',/SUNDAYS ONLY/);
// What the evening in the west asks for can be learned before it.
const src=fs.readFileSync('src/crisis-loud.js','utf8'),asked=[...src.matchAll(/(?:un|told)\(('[^)]*')\)/g)].flatMap(m=>m[1].replace(/'/g,'').split(',')),keeps=new Set(chapters.slice(0,7).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=4);for(const k of asked)assert(keeps.has(k),'the event asks for '+k);
// One can come in late.
for(const i of [2,3,4,5,6,7,9,10,11]){const n=T.setup(i,{age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);
 n.quests.resolved=i>8?{'canon-onoki_tsuchikage-8':{status:'completed',year:78}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
console.log('Onoki passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
