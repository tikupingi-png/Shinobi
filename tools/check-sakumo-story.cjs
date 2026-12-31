// Sakumo's book ("Only Borrowed"): every way through all chapters, for a stranger, a relative, a Hatake and whoever lives with him; and after the
// summer of Year 55, with him and without him.
const T=require('./story-walk.cjs')('canon-sakumo_hatake',process.argv[2]),{ctx,ev,api,wl,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[9]);
T.facts(['kin','partner','hatake','grown']);
const KAK='char_kakashi_hatake',more=(s,i,o)=>{if(o.clan)s.clan=o.clan;if(o.kin)s.family=[{name:'Sakumo Hatake',charId:lead,rel:'cousin',alive:true}];if(o.love)s.partner={name:'x',charId:lead,status:'married',alive:true,rel:92};
 if(i>9){s.crisis.past.whitefang={y:55,end:o.lives?'stay':'late',title:'t',text:['x']};s.quests.resolved['canon-sakumo_hatake-9']={status:'completed',year:55};if(o.lives)(s.saved??={})[lead]=55;else kill(lead)(s);}};
const L={lives:1},E=[10,11],lives={last:{},stranger:{o:{stranger:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},small:{o:{age:7,rank:'student'},only:[1,2]},clan:{o:{clan:'clan_hatake'},only:[1]},kin:{o:{kin:1},only:[1,5]},
 love:{o:{love:1},only:[4,5,6,7,8]},with:{o:L,only:E},withMem:{o:L,f:s=>mem(s,...good),only:E},withLove:{o:{lives:1,love:1},only:E},letters:{o:L,f:s=>mem(s,'whatweretheycalled'),only:[11]},seven:{f:s=>mem(s,'underlinedseven'),only:[10]},hundred:{f:s=>mem(s,'numberonehundredandeight'),only:[10]},rubble:{f:s=>mem(s,'onlystones'),only:[11]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. Who's squatting on the road, and for whom.
has('1last',/It’s a snail/,/only going the same way|know him by sight/);has('1clan',/He’s a Hatake, the same as you/);has('1kin',/one of your family/);has('5kin',/The whole family/);
// 2. The woman next door, or whoever's lived with him for years.
has('4last',/waiting for the right moment/,/moved in in the spring/);not('4last',/She’s come round/);has('4love',/She’s come round/,/It’s Fumi/);not('4love',/waiting for the right moment|To borrow an egg/);
has('6last',/Fumi’s asleep/);has('6love',/belongs to the two of you/);not('6love',/Fumi’s asleep/);has('7last',/dead for two winters/);not('7love',/dead for two winters/);
// 3. After the summer: with him, and without him.
for(const k of ['with','withMem','withLove']){has('10'+k,/decide/,/doorstop/i,/three nails in his mouth/);not('10'+k,/key’s been hanging/);has('11'+k,/clean coat/,/He’s hopped/);not('11'+k,/He’d wanted to come himself/);}
has('10last',/key’s been hanging/,/EVERYBODY/,/doorstop/i);not('10last',/says Sakumo|stammering/);has('11last',/He’d wanted to come himself|He wrote to you/,/keeping the place for it/);not('11last',/He’s hopped|says Sakumo/);has('11withLove',/He’s calling you in/);has('11letters',/Three times/);
has('10seven',/underlined so often/);has('10hundred',/One can still read it/);has('11rubble',/without a word, years after/);
// 4. What helps in the summer of Year 55 can be learned before it.
const src=fs.readFileSync('src/crisis-whitefang.js','utf8'),asked=[...src.matchAll(/(?:un|told)\(('[^)]*')\)/g)].flatMap(m=>m[1].replace(/'/g,'').split(',')),keeps=new Set(chapters.slice(0,8).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=12);for(const k of asked)assert(keeps.has(k),'the summer asks for '+k);
// 5. The old short quest about the same summer isn't offered beside it.
{const s=T.setup(8,{year:54},more);s.npc[lead]={met:true,rel:90,bf:{trust:90}};api.registerPack('saveable_deaths',JSON.parse(fs.readFileSync('quests/saveable-deaths.json')));assert(!api.accept('SCD-W2-03',s).ok);}
// 6. One can come in late.
for(const [i,o] of [[2,{}],[3,{}],[4,{}],[5,{}],[6,{}],[7,{}],[8,{}],[10,{}],[11,L]]){const n=T.setup(i,{...o,age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);n.quests.resolved=i>9?{'canon-sakumo_hatake-9':{status:'completed',year:55}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
// 7. His son's book knows whether he's still there.
{const id='canon-kakashi_hatake',book=JSON.parse(fs.readFileSync(api.PACK_URLS[id]));api.registerPack(id,book);
 const say=(n,scene,alive)=>{const d=api.getQuest(id+'-'+n),s=T.setup(1,{year:d.yearMin,age:20},x=>{x.npc.char_kakashi_hatake={met:true,rel:60,mt:{how:'x',y:50},bf:{trust:32}};if(alive)(x.saved??={})[lead]=55;else kill(lead)(x);});
  s.quests.active[d.id]={status:'active',step:0,progress:0,acceptedYear:d.yearMin,sceneId:scene,history:[]};const v=api.liveScene(d,s.quests.active[d.id],s);assert(v&&!v.reason,scene+' '+v?.reason);return [v.prompt,...v.choices.flatMap(c=>[c.label,c.passText])].join(' ');};
 for(const [n,scene,here,gone] of [[3,'cup',/He’s away/,/He took his tea/],[3,'door',/a quarter of an hour wide/,/Nobody forgave him\. Not even the ones he had carried home\. In the end/],[3,'night',/when he comes back/,/“I dust the handle,” he says\. “Saturdays\.”/],[9,'names',/somebody went back for them/,/My father died of one/],[9,'mason',/apologise to the stone/,/He’s cold/]]){
  const a=say(n,scene,true),b=say(n,scene,false);assert(here.test(a)&&!gone.test(a),scene+' with him: '+a.slice(0,300));assert(gone.test(b)&&!here.test(b),scene+' without him: '+b.slice(0,300));}}
console.log('Sakumo passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
