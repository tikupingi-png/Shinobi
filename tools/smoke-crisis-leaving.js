// Year 63: the night Orochimaru goes. Same headless harness as smoke-crisis-harbour.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const ORO='char_orochimaru',THIRD='char_hiruzen_sarutobi',JIR='char_jiraiya',ANK='char_anko_mitarashi',TEN='char_yamato',DAN='char_danzo_shimura',BOOK='canon-orochimaru';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||33,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:'clan_'+(o.clan||'nara'),village:'village_'+v,sex:'f'});
  S=G.state();S.age=63-by;S.rank=o.rank||'jonin';S.health=100;S.level=o.level||60;S.rep=80;S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:60};if(o.bond)S.npc[ORO]={met:1,rel:o.bond,mt:{how:'x',y:50}};return S;}
const start=()=>assert(C.start('leaving'),'the event starts'),past=()=>C.past('leaving'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'the night is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['oro.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c);
const kid=o=>life(Object.assign({by:53,rank:'student',level:3},o)),kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:62,cause:'x',killer:'world'}));

// 1. It interrupts the year once, and time stands still while it runs.
life();S.age--;ev('ageUp()');assert.equal(A()?.id,'leaving');{const a=S.age;ev('ageUp()');assert.equal(S.age,a);}
// 2. Left alone it goes as it always went: he leaves, three children come out, Anko has the mark, nobody famous dies.
finish();assert.equal(past().end,'gone');assert(!flag('held')&&flag('mark')&&!flag('kids')&&flag('kids_n')===3,JSON.stringify(S.ledger.flags));
for(const id of [ORO,THIRD,JIR,ANK,TEN,DAN])assert(!dead(id));assert(W.actorStatus(ORO).available);assert(!C.start('leaving'),'once');S.age+=12;assert.equal(C.crushComes(),true,'the invasion of year 75 still comes');
// 3. Lives in which it never comes to that.
life({village:'kumo',clan:'yotsuki'});assert(!C.start('leaving'));life();kill(ORO);assert(!C.start('leaving'));life({by:58});assert(!C.start('leaving'),'too small');
// 4. The best night: the plates, the children, the girl, and a word. Then there is no invasion, and the old man lives.
life({mem:'dango dontknow fourthplate pact',bond:70});start();go('house','plates');go('house','anko');go('anko','truth');go('anko','with');go('cellar','boy');go('cellar','say');go('cellar','both');until(8);go('gate','nine');assert(A().m.hold>=60,A().m.hold);go('gate','ankosays');finish();
assert.equal(past().end,'stopped',text());assert(flag('held')&&flag('kids')&&flag('dango')&&flag('danzo')&&!flag('mark'));assert.equal(W.actorStatus(ORO).state,'captive');assert.equal(W.actorStatus(DAN).state,'captive');
S.age=75-S.by;assert.equal(C.crushComes(),false,'nobody gives the sign in year 75');{const p=C.start('crush');assert(!p||C.past('crush')?.end==='prevented');}assert(S.saved[THIRD]!=null,'Hiruzen lives');
assert(!/Otogakure/.test(ev('erNewsYear(72)')||''));assert(!ev('ST_EV.find(e=>e.id==="farbank").pre()'));S.age=82-S.by;assert(W.actorStatus(ORO).available,'and one day the door opens');
// 5. The word alone is not enough for somebody who came for nothing else; but it still counts for something.
life({mem:'dango'});start();until(8);go('gate','know');go('gate','dango');finish();assert(['promise','gone'].includes(past().end));assert(!flag('held'));
life({mem:'dango dontknow',bond:60});start();go('house','where');go('house','anko');until(8);go('gate','know');go('gate','dango');finish();assert.equal(past().end,'promise',text());assert(flag('promise'));
life();start();until(8);go('gate','arrest');assert(!C.choose('gate','dango').ok,'nobody told you the word');assert.match(C.choices('gate').map(c=>c.why||'').join(),/word that he listens to/);go('gate','watch');finish();assert.equal(past().end,'gone');
life();start();go('anko','word');go('anko','with');until(8);go('gate','anko');assert(C.choices('gate').find(c=>c.id==='dango').ok,'Anko told you');go('gate','first');finish();assert.equal(past().end,'promise');
// 6. By force.
life();start();go('house','nine');assert(A().f.key);go('house','ask');go('cellar','key');until(8);go('gate','know');go('gate','fight');finish();assert.equal(past().end,'caught');assert(flag('held')&&!flag('dango'));assert.equal(W.actorStatus(ORO).state,'captive');
life();start();until(8);go('gate','know');go('gate','fight','lose');finish();assert.equal(past().end,'gone');
life({rank:'genin',level:8,by:48});start();until(8);go('gate','know');assert(!C.choose('gate','fight').ok,'a beginner can’t');
// 7. The cellar: every way in and out, and what it costs.
for(const [c,n,box] of [['nine',9,false],['box',8,true]]){life();start();until(1);go('cellar','boy');go('cellar','fight');go('cellar',c);finish();assert.equal(flag('kids_n'),n);assert.equal(!!flag('danzo'),box);}
life();start();until(1);go('cellar','break','lose');go('cellar','fight','lose');assert.equal(A().f.kids,3);finish();assert(/came out of the cellar/.test(text()));
life();start();until(1);go('cellar','break');go('cellar','say','lose');go('cellar','both','lose');finish();assert.equal(flag('kids_n'),9);assert(!flag('danzo'));
life({rank:'kage'});start();assert(!C.scene('tower').text.includes('undefined'));until(1);go('cellar','wait');go('cellar','order');go('cellar','nine');finish();assert(flag('kids'));
// 8. The old man: his men save everybody, or he comes with the staff, or with the answer.
life({mem:'paper thelook'});start();go('tower','paper');go('tower','both');finish();assert(flag('danzo'));assert.equal(W.actorStatus(DAN).available,true,'one slip of paper is not enough');
life();start();go('tower','men');assert(!C.choose('tower','come').ok);go('tower','stay');finish();assert(flag('kids'),text());assert(!offeredName());
life({mem:'thelook'});start();go('tower','say');go('tower','come');until(8);go('gate','know');assert.match(C.scene('gate').text,/I don’t know\. I’ve never known/);go('gate','watch');finish();assert(flag('answer'));
function offeredName(){return /undefined|\[object/.test(text());}
// 9. Jiraiya, with and without the table.
life({mem:'letters'});start();until(5);go('jir','table');until(8);go('gate','know');assert.match(C.scene('gate').text,/CANDLES/);finish();assert(flag('table'));
for(const c of ['run','let']){life();start();until(5);assert(!offered('jir','table'));go('jir',c);finish();}
// 10. A child can be there, if somebody takes them by the hand; otherwise the gate stays shut.
kid();start();until(8);assert.equal(route('gate').st,'locked');finish();
kid({mem:'dango dontknow fourthplate',bond:70});start();go('house','plates');go('house','ask');go('anko','sit');go('anko','with');until(8);assert.equal(route('gate').st,'open');go('gate','anko');go('gate','ankosays');finish();assert.equal(past().end,'stopped',text());
life();start();go('anko','sit');go('anko','keep');finish();assert(!flag('mark')&&flag('anko_home'));life();start();go('anko','sit');go('anko','keep','lose');finish();assert(flag('mark'));
life();start();go('house','accuse');go('house','stop');finish();
// 11. Whoever isn't there isn't there.
for(const id of [THIRD,JIR,ANK,TEN,DAN]){life();kill(id);start();until(1);const w={[THIRD]:/Hiruzen/,[JIR]:/Jiraiya/,[ANK]:/Anko/,[DAN]:/Danzō/}[id];go('cellar','break');go('cellar','fight');go('cellar','box');until(8);go('gate','know');go('gate','watch');finish();if(w)assert(!w.test(text()),id+': '+text());}

life();kill(THIRD,JIR,ANK,TEN,DAN);start();WALKTEXT();finish();function WALKTEXT(){for(const r of C.routes())if(r.st==='open'){const t=C.scene(r.id);assert(t&&!/undefined/.test(t.text));}}
// 12. The event closes the seventh chapter, and the eighth can be opened after it.
life({read:6,bond:60});start();finish();Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-7'].status,'completed');assert(!S.quests.resolved[BOOK+'-8']);
life();start();finish();Q.ensure(S);assert(!S.quests.resolved[BOOK+'-7'],'not for somebody who never opened the book');
// 13. Afterwards.
const ready=()=>Q.allQuests().filter(d=>/^AFT-LEA-/.test(d.id)&&Q.eligibility(d,S).ok).map(d=>d.id).sort().join();
function playAll(id){const base=JSON.stringify(S),d=Q.allQuests().find(q=>q.id===id);let seen=0;
  for(let k=0;k<4;k++)for(let j=0;j<2;j++){ev('S=JSON.parse('+JSON.stringify(base)+')');S=G.state();assert(Q.accept(id,S).ok,id);
    const one=Q.liveScene(d,S.quests.active[id],S);if(k>=one.choices.length)continue;assert(Q.choose(id,one.choices[k].id,S).ok);
    const two=Q.liveScene(d,S.quests.active[id],S),r=Q.choose(id,two.choices[j].id,S);assert(r.ok&&r.completed,id);seen++;}
  assert(seen>=4,id);}
life();start();finish();S.age++;assert.equal(ready(),'AFT-LEA-SHOES');assert.equal(Q.liveScene(Q.allQuests().find(q=>q.id==='AFT-LEA-SHOES'),{sceneId:'story_bow'},S).choices.length,3);playAll('AFT-LEA-SHOES');
life();start();until(1);go('cellar','boy');go('cellar','say');go('cellar','nine');until(8);go('gate','know');go('gate','fight');finish();S.age++;assert.equal(ready(),'AFT-LEA-HATCH,AFT-LEA-KERB,AFT-LEA-SHOES');{const was=JSON.stringify(S);for(const id of ready().split(',')){ev('S=JSON.parse('+JSON.stringify(was)+')');S=G.state();playAll(id);}}
// 14. Same save, same night.
life();start();const snap=JSON.stringify(S),run=()=>{ev('S=JSON.parse('+JSON.stringify(snap)+')');S=G.state();C.choose('house','where');C.choose('house','stop');finish();return JSON.stringify([past(),S.ryo,S.health]);};assert.equal(run(),run());
for(const r of C.defs.leaving.routes.filter(r=>!r.own/* smoke-crisis-reasons.js plays those */))for(const s of r.stages)for(const c of s.ch)assert(deeds[r.id+'/'+c.id],'played: '+r.id+'/'+c.id);
{let i=0;const mems=['','letters','paper thelook','dango dontknow fourthplate'];const w=WALK('leaving',o=>life(Object.assign(o,{by:o.by>57?55:o.by,read:[0,3,6][i++%3],mem:mems[i%4],bond:[0,60,70,20][i%4]})),['nara','uchiha','senju'],['konoha'],170,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 for(const e of ['gone','caught','promise'])assert(w.ends.includes(e),e+' can happen'); // that he stops has to be earned: see 4 and 10
 console.log('Year 63 passed: four endings, the cellar, the word, a child at the gate, absent people, the seventh chapter, three follow-ups, replay and '+count()+' random nights. Endings: '+w.ends.join(', '));}
