// Yugito's book ("Ten Minutes"): every way through all chapters, for a stranger, a relative and a child; the later chapters with her and without her,
// and in a world in which the two men never came. Whoever carries the Two-Tails themselves can't read it: then she doesn't.
const T=require('./story-walk.cjs')('canon-yugito_nii',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[8]);
T.facts(['kin','small','nowar','host','calm']);
const more=(s,i,o)=>{if(o.kin)s.family=[{name:'Yugito',charId:lead,rel:'cousin',alive:true}];if(o.nowar)s.wars={ww3:{out:'prevented'}};
 if(i>8){const e=o.calm?'prevented':o.gone?'taken':'guest';s.crisis.past.twodoors={y:78,end:e,title:'t',text:['x']};wl.setFlag('twodoors.played',true);if(o.calm)wl.setFlag('twodoors.calm',true);s.quests.resolved['canon-yugito_nii-8']={status:'completed',year:78};
  if(o.gone)kill(lead)(s);else{wl.setFlag('twodoors.alive',true);(s.saved??={})[lead]=78;}}};
const L=[9,10,11],lives={last:{},stranger:{o:{stranger:1},only:[1]},small:{o:{age:7,rank:'student'},only:[1,2]},kin:{o:{kin:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},
 nowar:{o:{nowar:1},only:[3]},gone:{o:{gone:1},only:L},calm:{o:{calm:1},only:L}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. The girl in the quarry, the cat with its paws over its ears, the ridge with and without a war.
has('1last',/feel a bit foolish/);has('1small',/not much bigger than she is/);has('2last',/TEACH YOU TO KNOCK/,/WIPE YOUR FEET/);has('3last',/^It’s war|\nIt’s war|It’s war\./);has('3nowar',/There isn’t any war/);not('3nowar',/It’s war\./);
// 2. The quarry a year later: with her at the window, with a stone that's got nothing under it, or with a cold.
has('9last',/It still hurts if I bellow/,/THAT WAS A GOOD ONE/);not('9last',/gone for a year/);has('9gone',/gone for a year/,/I’m calm now/);not('9gone',/THAT WAS A GOOD ONE/);has('9calm',/The two men never came/);not('9calm',/gone for a year/,/It still hurts/);
// 3. There's a knock at night.
has('10last',/GO FOR A WALK/,/ACT AS IF SHE HAD SLEPT/);has('10gone',/WAITED FOR ELEVEN DAYS/,/IT WAS A MIXED ONE/);not('10gone',/GO FOR A WALK/);
// 4. Nine bolts for the satchels.
has('11last',/Her plait’s got grey in it/,/asks Yugito/);has('11gone',/Miss Nami standing at the front/,/asks Matatabi/);not('11gone',/Her plait’s got grey/);
// 5. Somebody who's got the Two-Tails themselves.
{const s=T.setup(1,{},more);s.jin={k:'matatabi'};assert(!api.accept('canon-yugito_nii-1',s).ok,'two hosts');}
// What the hour in the mine asks for can be learned before it.
const src=fs.readFileSync('src/crisis-twodoors.js','utf8'),asked=[...src.matchAll(/(?:un|told)\(('[^)]*')\)/g)].flatMap(m=>m[1].replace(/'/g,'').split(',')),keeps=new Set(chapters.slice(0,7).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=9);for(const k of asked)assert(keeps.has(k),'the event asks for '+k);
// One can come in late.
for(const i of [2,3,4,5,6,7,9,10,11]){const n=T.setup(i,{age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);
 n.quests.resolved=i>8?{'canon-yugito_nii-8':{status:'completed',year:78}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
console.log('Yugito passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
