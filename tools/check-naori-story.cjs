// Naori's book ("Again"): every way through all chapters, with her cousin landed, victorious or dead, with Izanagi banned or allowed; the end twice:
// she's sitting by the wall, or her slate is. The afternoon that repeats itself can be left at any time, but only one way counts. What the shrine asks for is learned here.
const T=require('./story-walk.cjs')('canon-naori_uchiha',process.argv[2]),{ctx,ev,api,wl,C,lead,chapters,memories,good,mem,kill,assert}=T,fs=require('node:fs');
assert.equal(chapters.length,11);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[7]);
T.facts(['senju','clansman','campchild','nakaDead','nakaHere','nakaByYou','ban','legal']);
const more=(s,i,o)=>{if(o.clan)s.clan=o.clan;if(o.pair)s.cc={pair:o.pair};
 if(i>7){const F=s.ledger.flags??={};F['naori.alive']=!o.dead;F['naka.alive']=!o.naka;F['izanagi.banned']=!o.legal;s.crisis.past.civilwar={y:-10,end:o.legal?'izanagi_victory':'izanagi_banned',title:'t',text:['x']};s.quests.resolved['canon-naori_uchiha-7']={status:'completed',year:-10};
  if(o.dead)kill(lead)(s);else s.saved[lead]=-10;if(o.naka)wl.recordDeath(C.naka,{cause:'test',killer:o.naka,state:s});else s.saved[C.naka]=-10;}};
const N={naka:'world'},D={dead:1},lives={last:{},stranger:{o:{stranger:1},only:[1]},remembers:{f:s=>mem(s,...memories)},goodMem:{f:s=>mem(s,...good)},small:{o:{age:7,rank:'student'}},senju:{o:{clan:'clan_senju'}},clansman:{o:{clan:'clan_uchiha'}},camp:{o:{pair:'izuna',age:8},only:[1]},
 legal:{o:{legal:1},only:[8,9,10,11]},nakaDead:{o:N,only:[8,9,10,11]},nakaMem:{o:N,f:s=>mem(s,...good),only:[8,10]},nakaYou:{o:{naka:'player'},only:[8]},dead:{o:D,only:[8,9,10,11],not:[8,9,10]},deadMem:{o:D,f:s=>mem(s,...good),only:[11]}};
const X=T.run(lives,more),has=(k,...r)=>r.forEach(q=>assert(q.test(X[k]),k+' says '+q)),not=(k,...r)=>r.forEach(q=>assert(!q.test(X[k]),k+' does not say '+q));
// 1. The end: she gives the mark, or the children do. The two never touch.
has('11last',/“Four,” says Naori Uchiha/,/You’re late/);not('11last',/She fell in the shrine/,/thirty of them, they’re conferring/);has('11dead',/She fell in the shrine/,/GOT UP/,/without any front teeth/);not('11dead',/says Naori/,/You’re late/);
has('11deadMem',/A blue cup’s standing in the middle/);
// 2. After the shrine: a fish as a hat, a ferry, or an empty cushion.
has('8last',/fish on her head/);not('8last',/two cushions/,/pulling the rope/);has('8legal',/pulling the rope/,/water lily/);not('8legal',/fish on her head/);has('8nakaDead',/two cushions/,/THAT WAS ME/);not('8nakaDead',/says Naka/,/Naka’s sat down/);
has('8nakaYou',/whose sword it was/);not('8nakaDead',/whose sword it was/);has('8nakaMem',/underneath with his arms out/);
has('9last',/forbidden Izanagi/);has('9legal',/woman with a grey eye/);not('10nakaDead',/He’s humming/);has('10last',/He’s humming/);
// 3. The afternoon that repeats itself.
const cup=chapters[5],scene=id=>cup.scenes.find(v=>v.id===id);assert.equal(scene('story_cup').choices[0].nextScene,'cup2');assert.equal(scene('story_cup').choices[1].nextScene,'pieces6');
for(const id of ['story_cup','cup2','cup3'])assert(/A cock crows/.test(scene(id).prompt));assert(scene('cup3').choices.some(c=>/^“Stop/.test(c.label)));
// 4. What the shrine asks for can be learned in the six chapters before it, and it works.
const src=fs.readFileSync('src/crisis-civilwar.js','utf8'),asked=[...src.matchAll(/bookFlag\('(\w+)'\)/g)].map(m=>m[1]),keeps=new Set(chapters.slice(0,6).flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>c.keep||[]))));
assert(asked.length>=7);for(const k of asked)assert(keeps.has(k),'the shrine asks for '+k);
const night=(age,...flags)=>{ctx.ShinobiLife.newLife({name:'Rin',by:-10-age,clan:'clan_uchiha',village:'village_konoha',sex:'f'});const s=ctx.ShinobiLife.state();s.age=age;s.level=70;s.rank=age>12?'jonin':'student';s.health=100;ev('stS();p4ensure(S)');wl.ensure(s);for(const f of flags)wl.setFlag('story.canon-naori_uchiha.'+f,true);assert(ctx.CRISIS.start('civilwar'));return s;};
const routes=()=>ctx.CRISIS.defs.civilwar.routes,holds=(c)=>routes().find(r=>r.stages.some(st=>(typeof st.ch==='function'?[]:st.ch).some(x=>x.id===c)));
for(const [age,flag,id] of [[8,'armsout','armsout'],[20,'sixthpiece','wave3_cup'],[20,'onlyground','threewords']]){
 const r=holds(id),opt=r.stages.flatMap(st=>st.ch).find(x=>x.id===id),st=r.stages.findIndex(q=>q.ch.includes(opt));
 night(age);let a=ctx.CRISIS.active();const Xo={f:a.f,m:a.m,up:k=>wl.actorStatus(k).available,alive:k=>wl.actorStatus(k).state!=='dead'};assert(opt.hide(Xo),id+' has to be learned');
 night(age,flag);assert(!opt.hide(Xo),id+' is there');assert(st>=0);}
// 5. One can come in late, from any clan; without her only the last chapter opens.
for(const i of [3,5,9,10]){const n=T.setup(i,{age:15,rank:'genin',year:Math.max(chapters[i-2].yearMax+1,chapters[i-1].yearMin)},more);n.quests.resolved=i>7?{'canon-naori_uchiha-7':{status:'completed',year:-10}}:{};const r=api.accept(chapters[i-1].id,n);assert(r.ok||n.by+n.age>chapters[i-1].yearMax,'late start '+i+' '+r.reason);}
for(const i of [2,4]){const n=T.setup(i,{},more);kill(lead)(n);assert(!api.accept(chapters[i-1].id,n).ok);}
console.log('Naori passed:',chapters.length,'chapters,',T.buttons.size,'choices,',T.paths(),'ways through');
