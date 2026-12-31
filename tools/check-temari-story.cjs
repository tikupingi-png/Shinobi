// Temari and Kankuro's book ("That's Everybody"): every way through all chapters, for a stranger, a relative and a child; and the later chapters twice over: with a brother
// who pushes the chest himself, and for a life in which there's one missing and she's got to find out how one counts then.
const T=require('./story-walk.cjs')('canon-temari_kazekage',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[7]);
T.facts(['kin','small','kept','all','calm75']);
const KA='char_kankuro_kazekage',GA='char_gaara_kazekage',RA='char_rasa_kazekage',SH='char_shikamaru_nara',more=(s,i,o)=>{if(o.kin)s.family=[{name:'Temari',charId:lead,rel:'cousin',alive:true}];
 if(i>5&&!o.rasa)kill(RA)(s);if(i>5&&o.rasa)(s.saved??={})[RA]=75;if(o.calm)wl.setFlag('crush.prevented',true);
 if(i>7){const e=o.all?'all':o.kept?'kept':'slept';s.crisis.past.vigil={y:76,end:e,title:'t',text:['x']};wl.setFlag('vigil.played',true);if(e!=='slept')wl.setFlag('vigil.kept',true);if(e==='all')wl.setFlag('vigil.all',true);s.quests.resolved['canon-temari_kazekage-7']={status:'completed',year:76};}
 if(o.dead)kill(...o.dead)(s);};
const E=[10,11],lives={last:{},stranger:{o:{stranger:1},only:[1]},small:{o:{age:7,rank:'student'},only:[1,2,3,4]},kin:{o:{kin:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},
 rasa:{o:{rasa:1},only:[6]},calm:{o:{calm:1},only:[6]},kept:{o:{kept:1},only:[8]},all:{o:{all:1},only:[8]},
 nogaara:{o:{dead:[GA]},only:[9,10,11]},noGaaraMem:{o:{dead:[GA]},f:s=>mem(s,...good),only:[9,10,11]},nokan:{o:{dead:[KA]},only:E},alone:{o:{dead:[KA,GA]},only:E},noshika:{o:{dead:[SH]},only:[10]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. Who's in front of the chest.
has('1last',/She’s got a system/,/That’s the wind/);has('1small',/She won’t get down/);has('1kin',/big family parties/);
// 2. After Konoha: with a father or with a hat in a bag, and with or without the sign.
has('6last',/in a bag/,/It went wrong in Konoha/,/It’s got a ceiling/);has('6rasa',/only sent down a note/);not('6rasa',/in a bag/);has('6calm',/The sign never came/);not('6calm',/It went wrong/);
// 3. The market place knows how the night before the hat went.
has('8last',/They’re all looking at the hat/);has('8kept',/He kept his word that night/);has('8all',/had their nightshirts on/);
// 4. The chest from the other side, or a spot on the wood.
has('9last',/I saw how one does that/,/That was a lie, I’m never ill/);not('9last',/He grew/);has('9nogaara',/It stays three/,/He grew/,/ONE EVENING ONLY/);not('9nogaara',/I saw how one does that/,/says Gaara/);
// 5. The small bag, and who's standing at the gate.
has('10last',/lies on the grass all day/,/as big as a matchbox/,/It polishes/);has('10noshika',/let their shutters get rusty/);has('10nogaara',/a pinch of sand from the third floor/);not('10nogaara',/Gaara’s given her/);has('10nokan',/so that it can wave as well/);not('10nokan',/Kankurō’s carved/);has('10alone',/She’s packed it herself/);
// 6. Come in.
has('11last',/Here one simply comes in/,/he’d knocked/,/That’s everybody/,/Kankurō,” one can hear. “Gaara/);has('11nogaara',/He’s perhaps seven/,/She counts him as well/);not('11nogaara',/a man with red hair/);has('11nokan',/It’s been given a number/);not('11nokan',/spectacles on/);has('11alone',/She’s said two names/);has('11goodMem',/just got to the third moon/);
// What the night on the third floor asks for can be learned before it.
const src=fs.readFileSync('src/crisis-vigil.js','utf8'),asked=[...src.matchAll(/(?:un|told)\(('[^)]*')\)/g)].flatMap(m=>m[1].replace(/'/g,'').split(',')),keeps=new Set(chapters.slice(0,6).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=9);for(const k of asked)assert(keeps.has(k),'the event asks for '+k);
// One can come in late.
for(const i of [2,3,4,5,6,8,9,10,11]){const n=T.setup(i,{age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);
 n.quests.resolved=i>7?{'canon-temari_kazekage-7':{status:'completed',year:76}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
console.log('Temari passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
