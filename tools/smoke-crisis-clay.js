// Year 72, the white bird over Iwa. Same headless harness as smoke-crisis.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const KIT='char_kitsuchi',ON='char_onoki_tsuchikage',KUR='char_kurotsuchi',DEI='char_deidara',AKA='char_akatsuchi',BOOK='canon-kitsuchi';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||47,v=o.village||'iwa',y=o.year||72;
  G.newLife({name:'Test',by,clan:'clan_'+(o.clan||'nara'),village:'village_'+v,sex:'f'});
  S=G.state();S.age=y-by;S.rank=o.rank||'jonin';S.health=100;S.level=o.level||60;S.rep=80;S.anbu=o.anbu?{rank:1}:null;S.posts=[];S.ledger=null;S.village='village_'+v;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=g._QUESTS_API.ensure(S);
  (o.mem||'').split(' ').filter(Boolean).forEach(k=>{((q.stories??={})[BOOK]??={})[k]=true;W.setFlag('story.'+BOOK+'.'+k,true);});
  for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:60};if(o.bond)S.npc[KIT]={met:1,rel:o.bond,mt:{how:'x',y:53}};return S;}
const start=()=>assert(C.start('clay'),'the event starts'),past=()=>C.past('clay'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);deeds[r+'/'+c]=1;return x;}
function until(t){while(C.active()&&C.active().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'the evening is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['clay.'+k],text=()=>past().text.join(' ');
const kid=o=>life(Object.assign({by:61,rank:'student',level:3},o));

// 1. It interrupts the year once, and time stands still while it runs.
life();S.age--;ev('ageUp()');assert.equal(A()?.id,'clay');{const a=S.age;ev('ageUp()');assert.equal(S.age,a);}
// 2. Without the player it ends as everybody remembers: the boy is gone, he stayed at his post, and nobody was asked. Nobody of the family dies.
A().f={};A().m.street=20;A().m.hold=75;while(A()){A().aid=9;A().m.street=Math.min(A().m.street,60);C.wait();}
assert.equal(past().end,'slide');assert(!dead(KIT)&&!dead(ON)&&!dead(KUR)&&!dead(DEI));assert(flag('alone')&&flag('dead')&&!flag('asked')&&!flag('home'));for(const id of [KIT,ON,KUR])assert.equal(W.actorStatus(id).state,'injured',id);assert(!C.start('clay'),'once');
{S.age++;for(const id of [KIT,ON,KUR])assert(W.actorStatus(id).available,'they get well again');}
// 3. Lives in which it never comes to that.
for(const id of [DEI,ON,KUR]){life();W.setStatus(id,'captive',{until:80});start();assert.equal(past().end,'prevented');assert(!/Deidara|Ōnoki|Kurotsuchi/.test(text()));}
life();W.recordDeath(KIT,{year:70,cause:'x',killer:'world'});assert(!C.start('clay'));
for(const v of ['konoha','kumo','suna']){life({village:v});assert(!C.start('clay'),v);}
// 4. Letting go: only when the street is really empty, and only for somebody he believes.
const clear=()=>{go('street','wine');assert.notEqual(route('street').st,'open','nobody leaves home on a peaceful evening');until(3);go('street','awning');go('street','chain');go('street','doors');};
life({bond:60,read:9,mem:'letfall doubt'});start();clear();until(7);go('cliff','shoulder');go('cliff','truth');assert(A().m.street>=90,'early enough: '+A().m.street);go('cliff','letgo');
assert.equal(past().end,'letgo');assert(flag('letgo')&&flag('truth')&&flag('asked')&&!flag('dead')&&flag('street_gone'));assert(/a girl, exactly there.*an old man, exactly there/s.test(text())&&/That wasn’t a sheep/.test(text()));for(const id of [KIT,ON,KUR])assert(W.actorStatus(id).available,id);
life();start();until(7);go('cliff','beams');go('cliff','truth');assert(!C.choices('cliff').find(c=>c.id==='letgo').ok,'not while there is anybody in there');go('cliff','liego');assert.equal(past().end,'price');assert(flag('lie')&&flag('dead')&&!flag('asked')&&S.trauma>=45);assert(/You said nobody/.test(text()));
life();start();clear();until(7);go('cliff','shoulder');go('cliff','truth');go('cliff','letgo','lose');assert(A(),'his hands won’t open');finish();assert(!flag('letgo'));
// 5. His father comes: with the secret it is certain, without it it has to be won, and lost it still helps the street.
life({bond:50,read:9,mem:'hill promised'});start();until(7);go('sky','line');go('sky','left');assert.equal(A().m.hold,100);assert.equal(route('cliff').st,'locked');finish();assert.equal(past().end,'open');assert(flag('truth')&&flag('asked')&&!flag('street_gone'));
for(const v of ['win','lose']){life();start();until(7);go('sky','line','lose');assert(!C.choices('sky').find(c=>c.id==='left').ok);go('sky','alone',v);finish();assert.equal(!!flag('truth'),v==='win');}
life({mem:'forehead shard stones'});start();assert(/clay shoulder/.test(JSON.stringify((go('stove','notch'),C.defs.clay.routes.find(r=>r.id==='stove').stages[1].x(C.ctx())))));until(3);assert.match(go('temple','hurt').text,/trick/);assert.match(go('temple','where').text,/rain barrel/);finish();assert(/nearly calls out/.test(text()));
// 6. The secret told under the mountain, with or without a broken promise.
life({bond:50,mem:'hill promised',read:9});start();until(7);go('cliff','beams');const x6=go('cliff','hill');assert(/given your hand/.test(x6.text)&&/MUTTERED/.test(x6.text));go('cliff','mine');finish();assert.equal(past().end,'said');assert(flag('truth')&&flag('asked'));
life();start();until(7);go('cliff','beams');assert(!C.choices('cliff').find(c=>c.id==='hill').ok);go('cliff','fine');finish();assert.equal(past().end,flag('street_gone')?'slide':'held');assert(!flag('asked'));
// 7. She: kept, roped, caught in the awning, talked down, flown down.
for(const [v,want] of [['win',true],['lose',false]]){life();start();until(5);go('tail','catch',v);until(7);assert.equal(route('crane').st==='open',!want);finish();assert.equal(W.actorStatus(KUR).state,want?'available':'injured');}
life();start();go('ridge','tie');finish();assert(W.actorStatus(KUR).available);life();start();until(5);go('tail','rope');finish();assert(W.actorStatus(KUR).available);
life();start();until(3);go('street','ear','lose');go('street','awning');until(7);go('crane','awning');finish();assert(/two ryō/.test(text())&&W.actorStatus(KUR).available);
for(const c of ['swing','he']){life();start();until(7);go('crane','talk');go('crane',c);finish();assert.equal(W.actorStatus(KUR).state,c==='swing'?'available':'injured');}
// 8. The boy. Nobody on that bird can be anywhere else; he only listens once he has been told what he wanted to hear.
life();start();until(5);go('tail','with');assert(C.routes().every(r=>r.id==='bird'||r.st!=='open'),'nobody gets off a flying bird');go('bird','louder');go('bird','people');assert(!C.choices('bird').find(c=>c.id==='home').ok);go('bird','bye');finish();assert(flag('bye')&&!flag('home')&&W.actorStatus(KUR).available);
life();start();until(5);go('tail','with');until(9);assert(/heap of melons/.test(JSON.stringify(A().log)),'the bird puts them down by itself');assert.notEqual(route('bird').st,'open');finish();assert(W.actorStatus(KUR).available&&!flag('home'));
const hard=v=>{life({bond:60,read:9,mem:'hill nopromise wantsgood statue saidgood supper string eyebrow iasked'});start();go('stove','notch');go('stove','praise');go('ridge','look');until(3);go('temple','hurt');go('temple','note');until(5);go('tail','with');go('bird','hold');go('bird','people');go('bird','home',v);};
hard('win');assert(A().t<=8);go('sky','line');go('sky','left');finish();assert.equal(past().end,'all');assert(flag('home')&&flag('asked')&&/strip of paper/.test(text())&&/second one/.test(text())&&/eyebrow/.test(text()));
S.age=80-S.by;assert(W.actorStatus(DEI).available,'he outlives the year he would have died in');assert(!/missing/i.test(JSON.stringify(g.NPCSIM&&g.NPCSIM.who?g.NPCSIM.who(DEI):'')),'and he is no missing-nin');
hard('lose');finish();assert(flag('bye')&&!flag('home')&&!dead(DEI));
// 9. The Tsuchikage, a child, a wife: the words fit the life.
life({rank:'kage'});start();assert(/You’re the Tsuchikage/.test(C.defs.clay.intro(C.ctx())));until(7);go('sky','line');go('sky','alone');finish();assert(!/Would you like to be Tsuchikage/.test(text())&&/ought to have asked you/.test(text()));
kid();start();assert(/stay up/.test(C.defs.clay.intro(C.ctx())));until(3);assert(!C.choices('temple').find(c=>c.id==='grab').ok);finish();
life();S.partner={charId:KIT,name:'Kitsuchi',alive:true,rel:80};start();assert(/took you twelve/.test(C.defs.clay.intro(C.ctx())));clear();until(7);go('cliff','shoulder');go('cliff','truth');go('cliff','letgo');assert(!/Hisa/.test(text())&&/You measured it yourself/.test(text()));
life();W.setStatus(AKA,'missing',{until:90});start();until(7);go('crane','climb');finish();assert(!/Akatsuchi/.test(text()));
// 10. The event is the last chapter of his book. It closes by itself, once, for whoever has read any of it.
const Q=g._QUESTS_API;
life({read:3,bond:60});start();finish();Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-10'].endingId,past().end);{const n=S.quests.consequences.length;Q.ensure(S);assert.equal(S.quests.consequences.length,n,'once');}
life();start();finish();Q.ensure(S);assert(!S.quests.resolved[BOOK+'-10']);
// 11. Afterwards: every ending has its own years later, and every reply in them can be given.
const ready=()=>Q.allQuests().filter(d=>/^AFT-(CLAY|KIT)-/.test(d.id)&&Q.eligibility(d,S).ok).map(d=>d.id).sort().join();
const replies=new Set();
function playAll(id){const snap=JSON.stringify(S),bad=/undefined|\[object|\{\w+\}/;assert(Q.accept(id,S).ok,id);const d=Q.allQuests().find(q=>q.id===id);
 (function rec(depth){assert(depth<6);const here=JSON.stringify(S),sc=Q.liveScene(d,S.quests.active[id],S);assert(sc.choices.length,id);assert(!bad.test(sc.prompt));
  for(const ch of sc.choices){ev('S=JSON.parse('+JSON.stringify(here)+')');S=G.state();const r=Q.choose(id,ch.id,S);assert(r.ok,id+' '+ch.id+' '+r.reason);assert(!bad.test(r.narrative));replies.add(id+'/'+sc.id+'/'+ch.id);if(!r.completed)rec(depth+1);}})(0);
 ev('S=JSON.parse('+JSON.stringify(snap)+')');S=G.state();}
life({bond:60,read:9,mem:'letfall wantsasked kneltback paperhat hook stones'});start();clear();until(7);go('cliff','shoulder');go('cliff','truth');go('cliff','letgo');assert(/lamp hook/.test(text())&&/And it was you/.test(text()));S.age++;assert.equal(ready(),'AFT-CLAY-CEILING');playAll('AFT-CLAY-CEILING');
S.age=79-S.by;assert.equal(ready(),'AFT-CLAY-DIVISION');playAll('AFT-CLAY-DIVISION');S.age=94-S.by;assert.equal(ready(),'AFT-CLAY-HAT');playAll('AFT-CLAY-HAT');
W.recordDeath(ON,{year:90,cause:'x',killer:'world'});assert(Q.accept('AFT-CLAY-HAT',S).ok);S.quests.active['AFT-CLAY-HAT'].sceneId='story_door';assert(/From old Ōnoki/.test(Q.liveScene(Q.getQuest('AFT-CLAY-HAT'),S.quests.active['AFT-CLAY-HAT'],S).prompt));
S.rank='kage';delete S.quests.active['AFT-CLAY-HAT'];assert.equal(ready(),'','whoever wears the hat isn’t waiting on the bench');
hard('win');go('sky','line');go('sky','left');finish();S.age++;assert(Q.accept('AFT-CLAY-CEILING',S).ok);S.quests.active['AFT-CLAY-CEILING'].sceneId='story_up';assert(/yellow hair/.test(Q.liveScene(Q.getQuest('AFT-CLAY-CEILING'),S.quests.active['AFT-CLAY-CEILING'],S).prompt));
life({mem:'hill'});start();finish();S.age++;assert.equal(ready(),'AFT-CLAY-ARMS');playAll('AFT-CLAY-ARMS');Q.accept('AFT-CLAY-ARMS',S);Q.choose('AFT-CLAY-ARMS','hill',S);assert.equal(flag('truth'),true,'it can still be said years later');
life();start();until(7);go('cliff','beams');go('cliff','truth');go('cliff','liego');S.age++;assert.equal(ready(),'AFT-CLAY-LIE');playAll('AFT-CLAY-LIE');
// 12. The other side of the front: one night in a hut, and twenty years later he still knows who had the bread.
for(const [v,T] of [['konoha','LEAF'],['kumo','CLOUD']]){life({village:v,year:55,by:37});assert.equal(ready(),'AFT-KIT-HUT-'+T);playAll('AFT-KIT-HUT-'+T);
 for(const last of ['hold','go']){life({village:v,year:55,by:37});assert(Q.accept('AFT-KIT-HUT-'+T,S).ok);Q.choose('AFT-KIT-HUT-'+T,'shut',S);assert(Q.choose('AFT-KIT-HUT-'+T,last,S).completed);S.age=79-S.by;assert.equal(ready(),'AFT-KIT-ALLY-'+T);playAll('AFT-KIT-ALLY-'+T);}
 life({village:v,year:79,by:55});assert.equal(ready(),'','no old friends out of nowhere');life({village:v,year:55,by:37});S.wars={ww3:{out:'prevented'}};assert.equal(ready(),'');}
life({village:'suna',year:55,by:37});assert.equal(ready(),'');life({year:55,by:37});assert.equal(ready(),'');
for(const d of Q.allQuests().filter(d=>/^AFT-(CLAY|KIT)-/.test(d.id)))for(const s of d.scenes)for(const c of s.choices)assert(replies.has(d.id+'/'+s.id+'/'+c.id),d.id+'/'+s.id+'/'+c.id+' can be said');
// 13. Same save, same evening.
life();start();const snap=JSON.stringify(S),run=()=>{ev('S=JSON.parse('+JSON.stringify(snap)+')');S=G.state();C.choose('stove','praise');C.choose('ridge','look');finish();return JSON.stringify([past(),S.ryo,S.health]);};assert.equal(run(),run());
// 14. Random evenings.
const learn=k=>assert(ev("D.clans.some(function(c){return clanNodes(c.id).some(function(n){if(S.learned[n.id])return false;S.learned[n.id]=1;if(CRISIS.skill('"+k+"'))return true;delete S.learned[n.id];});})"),k);
life();learn('swift');start();until(7);go('sky','fetch');finish();
{let i=0;const mems=['','hill promised statue wantsgood donkey','hill tellhim saidgood hop supper letfall string ducks dumpling'];const w=WALK('clay',o=>life(Object.assign(o,{read:[0,3,9][i++%3],mem:mems[i%3],bond:[0,60,70][i%3]})),['nara','uchiha','senju'],['iwa'],160,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 console.log('Year 72 passed: the old story, letting go, the lie, the father, the secret, the girl, the boy, last chapter, follow-ups on both sides, replay and '+count()+' random evenings. Endings: '+w.ends.join(', '));}
