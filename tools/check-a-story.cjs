// A's book ("Please Use the Door"): every way through all chapters, for a stranger, a relative and a child; with his father dead and with his father alive;
// after a day at the Keyhole on which it was the player who asked; and in a world without the last war, in which he has still got both arms.
const T=require('./story-walk.cjs')('canon-a_yotsuki',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[3]);
T.facts(['kin','small','envdad','envhidden','envgiven','calm79','nowar']);
const DAD='char_third_raikage',DOD='char_dodai',more=(s,i,o)=>{if(o.kin)s.family=[{name:'A',charId:lead,rel:'cousin',alive:true}];
 if(i>3){s.crisis.past.keyhole={y:59,end:o.dad?'tapped':'fell',title:'t',text:['x']};wl.setFlag('keyhole.played',true);s.quests.resolved['canon-a_yotsuki-3']={status:'completed',year:59};if(o.dad)(s.saved??={})[DAD]=59;else kill(DAD)(s);}
 if(o.hizlives)wl.setFlag('env.dad',true);if(o.nodod)kill(DOD)(s);
 if(o.calm)((s.arc??={}).f??={}).yahiko=1;if(o.nowar)((s.wars??={}).ww3??={}).out='prevented';};
const lives={last:{},stranger:{o:{stranger:1},only:[1]},small:{o:{age:7,rank:'student'},only:[1]},kin:{o:{kin:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},dad:{o:{dad:1},only:[4,8]},
 nodod:{o:{nodod:1},only:[8]},calm:{o:{calm:1},only:[8,9,10,11],not:[8,9]},nowar:{o:{nowar:1,dad:1},only:[2,4],not:[2,4]},hizlives:{o:{hizlives:1},only:[5],not:[5]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. Who's standing in front of the hole, and what the sign says.
has('1last',/two arms that are stretched out/,/PLEASE USE THE DOOR/,/It was a wasp/);has('1small',/basket on your head/);has('1kin',/a cousin of yours/);not('1last',/a cousin of yours/);
// 2. The rule of the Keyhole is learned before it's needed.
has('2last',/taps me on the shoulder/,/Then that’s how fast we are/);
// 4. He's told it: with a father in the laundry, or with a father's belt.
has('4last',/wearing his father’s belt/,/nobody’d TOLD him/);not('4last',/playing cards/);has('4dad',/playing cards/,/until somebody thought of it/);not('4dad',/nobody’d TOLD him/);
// 8. The dead man in the fog, or the old one with his stick; the same two fingers.
has('8last',/He’s been dead for twenty years/,/tucks somebody in/,/old Dodai next to you/);has('8dad',/He’s eighty-four/,/He’s to be CARRIED/);not('8dad',/dead for twenty years/,/tucks somebody in/);not('8last',/He’s eighty-four/);has('8nodod',/an old captain lying next to you/);
for(const k of ['8last','8dad'])has(k,/All home, father/);
// 10. and 11. One arm, or two if nobody ever had to go to the Land of Iron.
has('10last',/the only one that he’s got/,/So THAT’S what it’s like/);has('10calm',/both arms up over his head/);not('10calm',/the only one that he’s got/);has('11last',/it’s had one arm/,/It says PULL on it/);has('11calm',/it’s had two arms/);
// What the three days at the Keyhole ask for can be learned before them.
const src=fs.readFileSync('src/crisis-keyhole.js','utf8'),asked=[...src.matchAll(/(?:un|told)\(('[^)]*')\)/g)].flatMap(m=>m[1].replace(/'/g,'').split(',')),keeps=new Set(chapters.slice(0,2).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=4);for(const k of asked)assert(keeps.has(k),'the event asks for '+k);
// One can come in late.
for(const i of [2,4,5,6,7,8,9,10,11]){const n=T.setup(i,{age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);
 n.quests.resolved=i>3?{'canon-a_yotsuki-3':{status:'completed',year:59}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
console.log('A passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
