// Year 73 in Kumo, the whole of him. Same headless harness as smoke-crisis.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const BEE='char_killer_b',AAA='char_a_yotsuki',YUG='char_yugito_nii',OMO='char_omoi',KAR='char_karui',MAB='char_mabui',BOOK='canon-killer_b';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||43,v=o.village||'kumo';
  G.newLife({name:'Test',by,clan:'clan_'+(o.clan||'yotsuki'),village:'village_'+v,sex:'f'});
  S=G.state();S.age=73-by;S.rank=o.rank||'jonin';S.health=100;S.level=o.level||60;S.rep=80;S.anbu=o.anbu?{rank:1}:null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=g._QUESTS_API.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:60};if(o.bond)S.npc[BEE]={met:1,rel:o.bond,mt:{how:'x',y:60}};return S;}
const start=()=>assert(C.start('harbour'),'the event starts'),past=()=>C.past('harbour'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(C.active()&&C.active().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'the night is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['harbour.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c);
const kid=o=>life(Object.assign({by:62,rank:'student',level:3},o));

// 1. It interrupts the year once, and time stands still while it runs.
life();S.age--;ev('ageUp()');assert.equal(A()?.id,'harbour');{const a=S.age;ev('ageUp()');assert.equal(S.age,a);}
// 2. Left alone: he holds, somebody shoots, he doesn't turn round, the lighthouse falls. The boats still come home. Nobody famous dies of it.
finish();assert.equal(past().end,'back');assert(flag('shot')&&!flag('setsu')&&!flag('law')&&flag('fleet'),JSON.stringify(S.ledger.flags));assert(!dead(BEE)&&!dead(AAA)&&!dead(YUG));assert(S.saved[YUG]==null,'Yugito’s fate is not changed by accident');assert(!C.start('harbour'),'once');
// 3. Lives in which it never comes to that.
life({village:'konoha',clan:'nara'});assert(!C.start('harbour'));
life();W.recordDeath(BEE,{year:70,cause:'x',killer:'world'});assert(!C.start('harbour'));
life();S.jin={k:'gyuki'};assert(!C.start('harbour'),'the beast lives in the player');
life();S.bj={st:{gyuki:{wild:1}}};assert(!C.start('harbour'),'the beast is free');
life({by:68});assert(!C.start('harbour'),'too small');
// 4. The best night needs no rank: a child can lend out a drum and wake a street.
kid();start();assert.equal(route('boats').st==='open'||route('gun').st==='open',false);go('setsu','man');go('setsu','rope');until(3);go('folk','song');go('folk','mole');
go('drum','keep');go('drum','give');assert.equal(A().t,8);assert(A().f.out);assert(/drum/.test(C.scene('fist').text));go('fist','kids');go('shutters','fists');go('shutters','gang');finish();
assert.equal(past().end,'whole',text());assert(flag('setsu')&&flag('kids')&&flag('shutters')&&flag('fleet'));
for(const r of ['boats','post','gun','head']){kid();start();until({boats:5,post:5,gun:7,head:8}[r]);assert.equal(route(r).st,'locked',r);}
// 4b. Somebody who missed the whole beginning can still work it out: each step is named by the scene, the night's log or a reason before it is needed.
life();start();until(4);{const seen=()=>A().log.map(l=>l.x||l.t||l).join(' ');assert.match(seen(),/HE HAS HEARD THE DRUM/);until(5);assert.match(C.scene('drum').text,/If I stop, there’ll be thirty-one boats/);
 assert.match(go('drum','keep').text,/Tetsuo.*gone to MEET them with this thing/s);assert.match(C.scene('drum').text,/then it ought to go to sea/);assert.match(C.scene('drum').text,/only one who could carry that/);
 assert.match(go('drum','give').text,/any fool can do that with two bits of wood/i);until(8);assert.match(seen(),/loose shutter’s banging/);assert.equal(route('shutters').st,'open');go('shutters','fists');go('shutters','run');finish();assert.equal(past().end,'whole');}
life();start();until(5);assert.match(C.choices('drum').map(c=>c.why||'').join(),/beats/);
// 4c. The screen doesn't tell the night in advance.
life();start();{const h=C.html();for(const r of C.defs.harbour.routes.filter(r=>r.from))assert(!h.includes(r.t.replace(/&/g,'&amp;')),'not listed yet: '+r.id);}kid();start();until(5);assert(C.html().includes('too young for this bit'),'but a locked door says why');
// 5. The drum alone saves the town, but nobody calls the boats.
life();start();go('setsu','learn');until(5);go('drum','left','lose');go('drum','give');finish();assert.equal(past().end,'quiet');assert(!flag('fleet')&&flag('setsu'));
life();start();until(5);go('drum','keep');go('drum','plead','lose');assert(!A().f.drum);finish();assert(!flag('setsu'),'she stayed');
life();start();until(5);go('drum','stop');finish();assert(flag('setsu')&&!flag('fleet'),'a silent drum costs boats');
// 6. The two brothers.
life({mem:'brotherfirst'});start();until(5);go('post','time');until(7);go('gun','which');finish();assert.equal(past().end,'brothers');assert(!flag('shot')&&flag('brother'));assert(/the one with the soup/i.test(text()));
life();start();until(7);assert(!C.choose('gun','which').ok,'A does not listen to a stranger');go('gun','stand','lose');finish();assert(flag('shot'));
for(const c of ['stand','cap']){life();start();until(7);go('gun',c);finish();assert.equal(past().end,'held');}
life({mem:'dream'});W.recordDeath(AAA,{year:70,cause:'x',killer:'world'});start();until(5);assert.equal(C.scene('post').who||'','');until(7);assert(!C.choose('gun','which').ok);finish();assert(!/A sits beside|roars A|\bRaikage of Kumo/.test(text()));
life();start();go('stage','barber');assert.match(C.scene('stage').text,/My brother has/);
life();W.recordDeath(AAA,{year:70,cause:'x',killer:'world'});start();go('stage','barber');assert.match(C.scene('stage').text,/The council has/);assert.doesNotMatch(C.scene('stage').text,/My brother has/);
life({mem:'dream'});W.recordDeath(MAB,{year:72,cause:'x',killer:'world'});start();until(7);go('gun','which');finish();assert(/MY BROTHERS/.test(text())&&!/Mabui/.test(text()));
// 7. The Raikage decides, about the gun and about the law.
life({rank:'kage'});start();until(5);go('post','unload');until(7);assert.equal(route('gun').st,'locked');until(8);go('head','rhyme');finish();assert(!flag('shot'));
life({rank:'kage'});start();until(5);go('mole','answer');until(7);go('gun','order');finish();assert(flag('law')&&!flag('shot'));assert(/only had|only the one copy/.test(text()));
life({rank:'kage'});start();until(7);assert(!offered('gun','which'));go('gun','order');finish();assert(!flag('shot'));
// 8. Yugito: hard to earn, and it changes a life years later.
const matatabi=y=>ev('bjWho("matatabi",'+y+')');
life();start();until(5);go('yugito','dark');assert(!C.choose('yugito','look').ok);go('yugito','hand');finish();assert(S.saved[YUG]!=null&&flag('yugito'));S.age+=7;assert(W.actorStatus(YUG).available,'she is still here in year 80');assert.equal(matatabi(79).cid,YUG);
life({mem:'catstone'});start();until(6);go('yugito','falls');until(7);go('yugito','look');finish();assert(flag('yugito'));
life();start();until(5);go('yugito','nores');go('yugito','hand','lose');finish();assert(!flag('yugito'));S.age+=7;assert(!W.actorStatus(YUG).available);
// 9. The book is remembered: the name, the notebook, the feet, the list, the word in the middle.
life({mem:'oldname firstpage tetsuo feet stamped nexttime theand love genbu beat minds',bond:80,read:9});start();assert(/hadn’t|wasn’t a rhyme/.test(C.defs.harbour.intro(C.ctx())));go('setsu','page');go('setsu','answer');until(4);go('mole','and');until(8);go('head','name');assert(/NEXT TIME/.test(go('fist','fist').text));finish();assert(flag('name')&&/rhyme with anything/.test(text()));
life({mem:'genbu'});start();until(4);go('boats','lamps');go('boats','evening');finish();assert(flag('evening'));
life({mem:'love',bond:80});start();go('stage','glasses');until(5);go('mole','love');until(8);go('head','both');finish();
life();start();assert(!offered('stage','glasses')&&!offered('setsu','page'));until(5);assert(!offered('mole','and')&&!offered('mole','love'));until(8);assert(!offered('head','name'));finish();
// 10. Setsu and the arm; and people who aren't there aren't there.
life();start();until(4);go('drum','stop');until(8);go('fist','wrong');assert.match(C.scene('fist').text,/Setsu/);go('fist','wait');finish();assert(flag('setsu'));
for(const id of [AAA,YUG,OMO,KAR,MAB]){life();W.recordDeath(id,{year:72,cause:'x',killer:'world'});start();until(5);if(id===YUG)assert.notEqual(route('yugito').st,'open');finish();const w={[AAA]:/A sits/,[YUG]:/Yugito/,[OMO]:/Omoi/,[KAR]:/Karui’s mother/,[MAB]:/Mabui/}[id];assert(!w.test(text()),id+': '+text());}
// 11. The event is the last chapter of his book, also for a life that only read one page of it.
const Q=g._QUESTS_API,book=BOOK+'-10';
life({read:9,bond:60});start();finish();Q.ensure(S);assert.equal(S.quests.resolved[book].status,'completed');assert.equal(S.quests.resolved[book].endingId,past().end);{const n=S.quests.consequences.length;Q.ensure(S);assert.equal(S.quests.consequences.length,n,'once');}
kid();S.quests.resolved[BOOK+'-9']={status:'completed',year:70};start();finish();Q.ensure(S);assert(S.quests.resolved[book]);
life();start();finish();Q.ensure(S);assert(!S.quests.resolved[book]);
// 12. Afterwards, years later.
const ready=()=>Q.allQuests().filter(d=>/^AFT-HAR-/.test(d.id)&&Q.eligibility(d,S).ok).map(d=>d.id).sort().join();
function playAll(id){const base=JSON.stringify(S),d=Q.allQuests().find(q=>q.id===id);let seen=0;
  for(let k=0;k<4;k++)for(let j=0;j<2;j++){ev('S=JSON.parse('+JSON.stringify(base)+')');S=G.state();assert(Q.accept(id,S).ok,id);
    const one=Q.liveScene(d,S.quests.active[id],S);if(k>=one.choices.length)continue;assert(Q.choose(id,one.choices[k].id,S).ok);
    const two=Q.liveScene(d,S.quests.active[id],S),r=Q.choose(id,two.choices[j].id,S);assert(r.ok&&r.completed,id);seen++;}
  assert(seen>=4,id);}
life();start();finish();S.age++;assert.equal(ready(),'AFT-HAR-NIGHT');assert.match(Q.liveScene(Q.allQuests().find(q=>q.id==='AFT-HAR-NIGHT'),{sceneId:'story_wall'},S).prompt,/shot it in the back/);playAll('AFT-HAR-NIGHT');S.age=82-S.by;playAll('AFT-HAR-TURTLE');
kid();start();go('setsu','man');go('setsu','rope');until(3);go('folk','song');until(5);go('drum','keep');go('drum','give');until(8);go('fist','fist');go('shutters','feet');go('shutters','run');finish();assert(flag('law')&&flag('fist'));
S.age+=2;S.rank='genin';assert.equal(ready(),'AFT-HAR-THURSDAY');playAll('AFT-HAR-THURSDAY');S.age=81-S.by;assert.equal(ready(),'AFT-HAR-TURTLE');playAll('AFT-HAR-TURTLE');
life();start();until(5);go('yugito','dark');go('yugito','hand');until(8);S.quests.stories[BOOK].oldname=true;go('head','name');finish();S.age=80-S.by;assert.equal(ready(),'AFT-HAR-CAT');playAll('AFT-HAR-CAT');S.age=85-S.by;playAll('AFT-HAR-TURTLE');
// 13. Same save, same night.
life();start();const snap=JSON.stringify(S),run=()=>{ev('S=JSON.parse('+JSON.stringify(snap)+')');S=G.state();C.choose('stage','fist');C.choose('stage','sea');finish();return JSON.stringify([past(),S.ryo,S.health]);};assert.equal(run(),run());
// 14. Random nights.
const learn=k=>assert(ev("D.clans.some(function(c){return clanNodes(c.id).some(function(n){if(S.learned[n.id])return false;S.learned[n.id]=1;if(CRISIS.skill('"+k+"'))return true;delete S.learned[n.id];});})"),k);
life();learn('swift');start();until(4);go('boats','swift');go('boats','tow');finish();
{const mems=['','oldname firstpage theand kept beat catstone nexttime','love gyufist clackpage genbu brotherfirst','stamped gyuki coins'];let i=0;
 const w=WALK('harbour',o=>life(Object.assign(o,{read:[0,3,9][i++%3],mem:mems[i%4],bond:[0,60,70,20][i%4]})),['yotsuki','senju','nara'],['kumo'],200,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 for(const e of ['back','brothers','held','quiet'])assert(w.ends.includes(e),e+' can happen'); // the best night has to be earned: see 4
 console.log('Year 73 passed: five endings, a child’s best night, the brothers, the law, Yugito, the remembered book, absent people, last chapter, four follow-ups, replay and '+count()+' random nights. Endings: '+w.ends.join(', '));}
