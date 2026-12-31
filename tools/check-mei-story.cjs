// Mei's book ("Who's the Coldest One Here?"): every way through all chapters, for a stranger, a relative and a child; with Ao home from the war and with only his
// cushion left; after a night on which Yagura woke up and after one on which he didn't; and in worlds without the man in the mask, or without the lists.
const T=require('./story-walk.cjs')('canon-mei_terumi',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[8]);
T.facts(['kin','small','nomask','purgeover','calm79']);
const YAG='char_yagura_karatachi',AO='char_ao',more=(s,i,o)=>{if(o.kin)s.family=[{name:'Mei',charId:lead,rel:'cousin',alive:true}];
 if(i>8){s.crisis.past.kettle={y:76,end:o.yag?'woken':'swords',title:'t',text:['x']};wl.setFlag('kettle.played',true);s.quests.resolved['canon-mei_terumi-8']={status:'completed',year:76};if(o.yag)(s.saved??={})[YAG]=76;else kill(YAG)(s);}
 if(i>9){if(o.ao)(s.saved??={})[AO]=79;else kill(AO)(s);}
 const f=((s.arc??={}).f??={});if(o.nomask)f.obitoSaved=1;if(o.calm)f.yahiko=1;if(o.purgeover)((s.cv??={}).cp??={}).mist='end';};
const lives={last:{},stranger:{o:{stranger:1},only:[1]},small:{o:{age:7,rank:'student'},only:[1,2]},kin:{o:{kin:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},yag:{o:{yag:1},only:[9,11]},
 ao:{o:{ao:1},only:[10]},nomask:{o:{nomask:1},only:[4,5,6,7,9,10,11],not:[4,5,7,9,10]},purgeover:{o:{purgeover:1},only:[4],not:[4]},calm:{o:{calm:1},only:[10],not:[10]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. Who comes into the warm, and who's the fire.
has('1last',/hauling nets since four/,/I’m the FIRE/,/Who’s the coldest one here/);has('1small',/your boots leak/);has('1kin',/some cousin of yours/);not('1last',/some cousin of yours/);
// 2. A child has got the same slip of paper; a grown-up is supposed to stand at the door with a list. Nobody is on time.
has('2small',/You’ve got a slip of paper as well/);has('2last',/ticks them off/,/They were all ON TIME/);not('2last',/You’ve got a slip of paper as well/);
// 9. The one who sat there before her washes cups now, or has left a flower.
has('9last',/hanging on a staff once/,/nobody’s late/);has('9yag',/I always had a cushion/);not('9last',/I always had a cushion/);not('9yag',/hanging on a staff once/);
// 10. Ao goes himself, or somebody goes for him.
has('10last',/He hasn’t come home from the war/,/Then he wasn’t alone/);has('10ao',/got as far as the harbour four times/,/Has it seen a lot/);not('10ao',/He hasn’t come home from the war/,/Then he wasn’t alone/);not('10last',/Has it seen a lot/);
// 11. The end is the beginning.
has('11last',/I’m the FIRE/,/a flower standing on the counter/);has('11yag',/a grey beard/);
// What the longest night asks for can be learned before it.
const src=fs.readFileSync('src/crisis-kettle.js','utf8'),asked=[...src.matchAll(/(?:un|told)\(('[^)]*')\)/g)].flatMap(m=>m[1].replace(/'/g,'').split(',')),keeps=new Set(chapters.slice(0,7).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=5);for(const k of asked)assert(keeps.has(k),'the event asks for '+k);
// One can come in late.
for(const i of [2,3,4,5,6,7,9,10,11]){const n=T.setup(i,{age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);
 n.quests.resolved=i>8?{'canon-mei_terumi-8':{status:'completed',year:76}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
console.log('Mei passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
