// Sasori's book ("Who Lets Go First"): every way through all chapters, for a stranger, a relative and a child; and after the night with the sandal, for a
// life in which he stayed, for one in which he left, and for one in which he has died, with his grandmother and without her.
const T=require('./story-walk.cjs')('canon-sasori',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[9]);
T.facts(['kin','inarms','grown','stays','told']);
const CHI='char_chiyo',THI='char_third_kazekage',more=(s,i,o)=>{if(o.kin)s.family=[{name:'Sasori',charId:lead,rel:'cousin',alive:true}];
 if(i>9){s.crisis.past.redsand={y:57,end:o.stays?'home':'late',title:'t',text:['x']};s.quests.resolved['canon-sasori-9']={status:'completed',year:57};
  if(o.stays)wl.setFlag('redsand.home',true);if(o.told||o.stays)wl.setFlag('redsand.told',true);if(o.lives||o.stays)(s.saved??={})[lead]=57;if(o.third)(s.saved??={})[THI]=57;else kill(THI)(s);
  if(o.gran)(s.saved??={})[CHI]=78;else if(i>10)kill(CHI)(s);if(o.inarms)wl.recordDeath(lead,{cause:'x',killer:CHI,state:s});}};
const E=[10,11],ST={stays:1,third:1},lives={last:{o:{lives:1},only:[1,2,3,4,5,6,7,8,10]},dead:{only:[11]},stranger:{o:{stranger:1},only:[1]},remembers:{f:s=>mem(s,...memories),only:[1,2,3,4,5,6,7,8]},goodMem:{f:s=>mem(s,...good),only:[1,2,3,4,5,6,7,8]},small:{o:{age:7,rank:'student'},only:[1,2,3,4]},kin:{o:{kin:1},only:[1]},
 stays:{o:ST,only:E},staysGran:{o:{...ST,gran:1},only:[11]},staysMem:{o:ST,f:s=>mem(s,...good),only:E},away:{o:{lives:1},only:[11]},awayTold:{o:{lives:1,told:1,gran:1},only:[11]},awayMem:{o:{lives:1,third:1},f:s=>mem(s,...good),only:E},inarms:{o:{inarms:1,gran:1},only:[11]},slate:{f:s=>mem(s,'heleftyoutheslate'),only:[11]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. Who's sitting on the well, and for whom.
has('1last',/shopping list|You don’t know him/);has('1kin',/one of your family/,/out of your own family/);has('2small',/another child sitting next to him/,/deliver a letter/);has('2last',/much too big for that/);
// 2. What Chiyo does at night is only ever told where one sees it.
has('3last',/A quarter to the left/);for(const i of [4,5,6,8])not(i+'last',/little key/);
// 3. He left, or he stayed.
has('10last',/exactly as fifteen/,/third scroll from the left/,/Eleven\. And he’s|“Ten\. Eleven\.”/);not('10last',/queue/);has('10stays',/queue/,/Kankurō/,/Their owner’s sitting in the queue/);not('10stays',/exactly as fifteen/);has('10awayMem',/He spills his tea now/);
// 4. The screw: in the storeroom, on the workbench, or at three in the morning.
has('11dead',/They don’t open/,/HANDS/,/It turns to the left/);not('11dead',/He’s got grey hair now|a quarter of an hour ago/);has('11inarms',/somebody between them/,/she’ll be dead when you come/);not('11dead',/somebody between them/);
has('11stays',/He’s got grey hair now/,/HEE, it says/,/YOU’RE LATE/);has('11staysGran',/I was going to tell you tomorrow/);not('11staysGran',/HEE, it says/);not('11stays',/They don’t open/);
has('11away',/He’s been fifteen for over twenty years/,/bird circling/);has('11awayTold',/For a quarter turn/,/you’re quite cold/);not('11away',/They don’t open|YOU’RE LATE/);has('11slate',/since that inn/);
// 5. What helps on the dune can be learned before it.
const src=fs.readFileSync('src/crisis-redsand.js','utf8'),asked=[...src.matchAll(/(?:un|told)\(('[^)]*')\)/g)].flatMap(m=>m[1].replace(/'/g,'').split(',')),keeps=new Set(chapters.slice(0,8).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=16);for(const k of asked)assert(keeps.has(k),'the night asks for '+k);
// 6. The short old quests about the same people don't tell it differently.
{const s=T.setup(8,{year:56},more);s.npc[THI]={met:true,rel:90,bf:{trust:90}};api.registerPack('saveable_deaths',JSON.parse(fs.readFileSync('quests/saveable-deaths.json')));assert(!api.accept('SCD-W2-04',s).ok);}
// 7. One can come in late.
for(const [i,o] of [[2,{}],[3,{}],[4,{}],[5,{}],[6,{}],[7,{}],[10,{lives:1}],[11,ST]]){const n=T.setup(i,{...o,age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);n.quests.resolved=i>9?{'canon-sasori-9':{status:'completed',year:57}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
console.log('Sasori passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
