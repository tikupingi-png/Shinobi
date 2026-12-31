// Rin's book ("And You?"): every way through all chapters, for a stranger, a relative and a child; and the last three chapters twice over: for a life in which she's
// gone since that winter, and for one in which she's still there, with Obito or without him, with three tails or without a war.
const T=require('./story-walk.cjs')('canon-rin_nohara',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[7]);
T.facts(['kin','small','played','asked','nowar','carries','cave']);
const OB='char_obito_uchiha',KA='char_kakashi_hatake',more=(s,i,o)=>{if(o.kin)s.family=[{name:'Rin',charId:lead,rel:'cousin',alive:true}];
 if(i>7){s.crisis.past.quiet={y:60,end:o.asked?'all':'alone',title:'t',text:['x']};wl.setFlag('quiet.played',true);if(o.asked)wl.setFlag('quiet.asked',true);s.quests.resolved['canon-rin_nohara-7']={status:'completed',year:60};}
 if(i>8){if(o.lives)(s.saved??={})[lead]=61;else kill(lead)(s);if(o.obito)(s.saved??={})[OB]=61;else kill(OB)(s);if(o.nowar)wl.setFlag('kannabi.no_war',true);if(o.carries)wl.setFlag('kannabi.rin_saved',true);if(o.cave)wl.setFlag('kannabi.fought',true);}if(o.dead)kill(...o.dead)(s);};
const E=[9,10,11],lives={last:{},stranger:{o:{stranger:1},only:[1]},small:{o:{age:7,rank:'student'},only:[1,2,3]},kin:{o:{kin:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},
 told:{o:{asked:1},only:[8]},question:{f:s=>mem(s,'twowordsandaquestionmark'),only:[9]},back:{f:s=>mem(s,'hecantreachhisownback'),only:[9]},nokaka:{o:{dead:[KA]},only:[5,9]},charts:{f:s=>mem(s,'andrinoneverychart'),only:[10]},
 lives:{o:{lives:1},only:E},livesMem:{o:{lives:1},f:s=>mem(s,...good),only:E},home:{o:{lives:1,obito:1,cave:1},only:E},tails:{o:{lives:1,carries:1,cave:1},only:[9]},peace:{o:{lives:1,obito:1,nowar:1},only:[9]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. The tin, and who's asking whom.
has('1last',/crane on its lid/,/It’s better since just now/,/only trying them out/);has('1small',/the same height/);has('1kin',/family table/);
has('5last',/He’s got silver hair/);not('5nokaka',/He’s got silver hair/);
// 2. What she says about the barn depends on whether anybody waited for the answer there.
has('8last',/hasn’t said a word about the barn/);has('8told',/She’s told you why, straight out/);
// 3. After the winter: the tin on Mrs Ibuse's lap, or number forty-four.
has('9last',/two hundred and six/,/Kakashi was standing in front of her/,/“Later,” said Kakashi/,/You aren’t Rin/);not('9last',/number forty-four/,/eleven chairs/);has('9question',/I never answered that/);has('9back',/One, two, three, four/);has('9nokaka',/They’ve all of them asked back/);not('9nokaka',/Kakashi/);
has('9lives',/eleven chairs/,/an empty chair next to her/,/Not since the autumn/,/eleven blankets/);not('9lives',/two hundred and six/,/You aren’t Rin/);has('9home',/Obito’s sitting on chair eight/,/I dream of that cave/);has('9tails',/three tails/);not('9tails',/that cave/);has('9peace',/There isn’t a war/);
// 4. The shed again.
has('10last',/You’ve got good hands/,/only the goggles missing/,/Nobody sits on it/);has('10charts',/AND RIN\?, it says on it/);has('10lives',/It always takes ten yards/,/on tiptoe/);not('10lives',/Nobody sits on it/);has('10home',/two mummies/);
// 5. The last splinter.
has('11last',/There’s nobody there/,/It’s got a rin in it/,/“Fine! And YOU\?”/,/DOG, MILL LANE/);not('11last',/Now it’s complete/);has('11lives',/It’s coming out/,/Now it’s complete/,/He lived to be seventeen/);not('11lives',/There’s nobody there/);
// What the night in the barn asks for can be learned before it.
const src=fs.readFileSync('src/crisis-quiet.js','utf8'),asked=[...src.matchAll(/(?:un|told)\(('[^)]*')\)/g)].flatMap(m=>m[1].replace(/'/g,'').split(',')),keeps=new Set(chapters.slice(0,6).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=9);for(const k of asked)assert(keeps.has(k),'the event asks for '+k);
// One can come in late.
for(const i of [2,3,4,5,6,8,9,10,11]){const n=T.setup(i,{age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);
 n.quests.resolved=i>7?{'canon-rin_nohara-7':{status:'completed',year:60}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
console.log('Rin passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
