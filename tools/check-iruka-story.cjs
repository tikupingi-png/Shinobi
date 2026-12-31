// Iruka's book ("Please Excuse Iruka"): every way through all chapters, for a stranger, a relative and a child;
// with Naruto and with another boy (parents alive, own brother, no Naruto), with a quiet night of the fox, a flat village, and what was said at the mill.
const T=require('./story-walk.cjs')('canon-iruka_umino',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
const NA='char_naruto_uzumaki',MI='char_minato_namikaze',KU='char_kushina_uzumaki';
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[7]);
T.facts(['kin','brother','quietfox']);
const more=(s,i,o)=>{if(o.kin)s.family=[{name:'Iruka',charId:lead,rel:'cousin',alive:true}];if(o.brother)s.family=[{name:'Naruto',charId:NA,rel:'brother',sib:true,alive:true}];
 wl.setFlag('kyuubi.attack',!o.quietfox);if(o.flat)wl.setFlag('pain.flat',true);if(o.parents){s.saved??={};s.saved[MI]=s.saved[KU]=62;}else if(i>3)kill(MI,KU)(s);if(o.alone)kill(NA)(s);if(o.husband)s.partner={charId:NA,name:'Naruto',alive:true};
 if(i>7){s.crisis.past.mill={y:73,end:o.counted?'counted':'all',title:'t',text:['x']};wl.setFlag('mill.played',true);if(o.counted)wl.setFlag('mill.counted',true);s.quests.resolved['canon-iruka_umino-7']={status:'completed',year:73};}};
const B=[5,6,10],lives={last:{},stranger:{o:{stranger:1},only:[1]},small:{o:{age:7,rank:'student'},only:[1]},kin:{o:{kin:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},
 quiet:{o:{quietfox:1},only:[2,6]},parents:{o:{parents:1},only:B},brother:{o:{brother:1},only:B},alone:{o:{alone:1},only:B},flat:{o:{flat:1},only:[9]},counted:{o:{counted:1},only:[8]},husband:{o:{husband:1,age:21},only:[10]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. The boy at the gate, and what happened to his parents.
has('1last',/You were only going past/);has('1small',/You’re too late as well/);has('2last',/On the night of the fox somebody carried him off/);has('2quiet',/never got as far as the village/);not('2quiet',/night of the fox somebody/);
// 2. The orange crayon is Naruto's only if he's got nobody at home.
for(const i of B){has(i+'last',/Naruto|NARUTO/);not(i+'last',/Kaito|KAITO/);for(const k of ['parents','brother','alone']){has(i+k,/Kaito|KAITO/);not(i+k,/Naruto|NARUTO/);}}
has('5last',/PLEASE EXCUSE NARUTO/,/one doesn’t play with him/);has('5parents',/PLEASE EXCUSE KAITO/,/home with the leaking roof/);has('6last',/day of the fox/);not('6parents',/day of the fox/);
// 3. What Mizuki says about the mill, the tent, and who's getting married.
has('8last',/turned round and has looked himself/);has('8counted',/he DID believe me/);not('8counted',/has looked himself/);
has('9last',/roof of the Academy’s being mended/);has('9flat',/There isn’t any Academy/);has('10husband',/You’re the one he’s marrying/);not('10last',/You’re the one/);has('10parents',/carpenter/);
// What the afternoon at the mill asks for can be learned before it.
const src=fs.readFileSync('src/crisis-mill.js','utf8'),asked=[...src.matchAll(/(?:un|told)\(('[^)]*')\)/g)].flatMap(m=>m[1].replace(/'/g,'').split(',')),keeps=new Set(chapters.slice(0,6).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=9);for(const k of asked)assert(keeps.has(k),'the event asks for '+k);
// One can come in late.
for(const i of [2,3,4,5,6,8,9,10,11]){const n=T.setup(i,{age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);
 n.quests.resolved=i>7?{'canon-iruka_umino-7':{status:'completed',year:73}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
console.log('Iruka passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
