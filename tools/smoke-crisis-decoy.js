// Year 32, the last one out. Same headless harness as smoke-crisis.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const TOB='char_tobirama_senju',HIR='char_hiruzen_sarutobi',DAN='char_danzo_shimura',KIN='char_kinkaku',RAI='char_second_raikage',GIN='char_ginkaku',MIT='char_mito_uzumaki',BOOK='canon-tobirama_senju';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||5,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:'clan_'+(o.clan||'nara'),village:'village_'+v,sex:'f'});
  S=G.state();S.age=32-by;S.rank=o.rank||'jonin';S.health=100;S.level=o.level||60;S.rep=80;S.anbu=o.anbu?{rank:1}:null;S.posts=[];S.ledger=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=g._QUESTS_API.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:30};if(o.bond)S.npc[TOB]={met:1,rel:o.bond,mt:{how:'x',y:20}};return S;}
const start=()=>assert(C.start('decoy'),'the event starts'),past=()=>C.past('decoy'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);deeds[r+'/'+c]=1;return x;}
function until(t){while(C.active()&&C.active().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'the day is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['decoy.'+k],text=()=>past().text.join(' ');

const kid=o=>life(Object.assign({by:22,rank:'student',level:3},o));

// 1. It interrupts the year once, and time stands still while it runs.
life();S.age--;ev('ageUp()');assert.equal(A()?.id,'decoy');{const a=S.age;ev('ageUp()');assert.equal(S.age,a);}
// 2. Left alone it goes the way everybody remembers it. Nobody blames the player.
finish();assert.equal(past().end,'notes');assert(dead(TOB)&&!dead(HIR)&&!dead(DAN));assert.equal(W.getDeath(TOB).killer,KIN);for(const b of [KIN,GIN])assert.equal(W.getDeath(b).killer,TOB,'he takes them with him');assert.equal(W.getDeath(RAI).killer,GIN,'and the Raikage died at his own table');assert(!C.start('decoy'),'once');assert(!flag('alive'));
kid();start();assert.equal(route('hall').st,'locked');assert.equal(route('gate').st,'open');finish();assert(dead(TOB));
// 3. Lives in which it never comes to that.
life();W.recordDeath(TOB,{year:30,cause:'x',killer:'world'});assert(!C.start('decoy'));
life();W.setStatus(KIN,'captive',{until:40});start();assert.equal(past().end,'prevented');assert(!dead(TOB));S.age++;assert(W.actorStatus(TOB).available);
life({village:'kumo',clan:'yotsuki'});assert(!C.start('decoy'));
// 4. Nobody has to stay: only with a very long lead and nobody left on a root.
life({read:3,mem:'marsh child freed'});start();go('hall','nod');go('hall','chairs');go('pupils','whistle');until(3);go('coup','wrong');until(5);go('wood','lamps');go('wood','ford');go('wounded','carry');until(8);
assert(C.routes().every(r=>r.id==='circle'||r.st!=='open'),'nothing else matters now');go('circle','wait');A().m.lead=Math.max(A().m.lead,0);
assert(A().m.lead>=80&&A().m.squad>=70,'the best evening is enough: '+A().m.lead+' '+A().m.squad);go('circle','nobody');finish();assert.equal(past().end,'together');assert(!dead(TOB));assert(!dead(RAI)&&flag('raikage_alive'),'the warning saved him as well');
life();start();until(8);go('circle','wait');assert(!C.choose('circle','nobody').ok,'a bad start is not enough');finish();assert(dead(TOB));
// 5. Two against twenty: win, or be sent home by the knife. Nobody dies by accident here, except him.
for(const v of ['win','lose'])for(const c of ['king','snow']){life({bond:60,read:9,mem:'knife'});start();until(8);go('circle','me');go('circle','stay');go('stand','question');go('stand',c,v);assert(S.alive);finish();assert.equal(past().end,v==='win'?'two':'knife');assert.equal(dead(TOB),v!=='win');for(const b of [KIN,GIN])assert.equal(W.actorStatus(b).state,v==='win'?'captive':'dead');}
life();start();until(8);go('circle','me');assert(!C.choose('circle','stay').ok,'a stranger is sent home');finish();
for(const c of ['hum','yes']){life({bond:60});start();until(8);go('circle','me');go('circle','stay');go('stand',c);finish();assert(dead(TOB),'standing there is not enough');}
// 6. Turning round.
for(const v of ['win','lose']){life();start();until(8);go('circle','me');go('circle','go');until(10);A().m.lead=70;go('whistle','back',v);finish();assert.equal(dead(TOB),v!=='win');assert.equal(past().end,v==='win'?'four_hands':'notes');}
life();start();until(8);go('circle','me');go('circle','go');until(10);go('whistle','here');go('whistle','count');finish();assert(dead(TOB)&&flag('answered'));
// 7. Those who wait can bring him home as well, but only with riders AND light.
kid();start();go('gate','draw');go('gate','teach');until(5);go('hawk','read');go('hawk','speak');until(8);go('lights','sing');finish();assert.equal(past().end,'lights');assert(!dead(TOB));
kid();start();until(5);go('hawk','coat');until(8);go('lights','all');finish();assert(dead(TOB),'light alone is not enough');
kid();start();until(5);go('hawk','coat');go('hawk','horse');finish();assert(dead(TOB),'riders alone find nobody');
// 8. He remembers. And who isn't there isn't there.
life({read:9,mem:'freed scarf comeback knife love counted',bond:70});start();until(3);go('coup','fight');until(5);go('wood','river');assert(/Sero/.test(C.scene('wood').text));go('wounded','per');go('wounded','love');until(8);go('circle','me');assert(/COME BACK/.test(ev("(function(X,c){return c.t(X)})")(C.ctx(),C.defs.decoy.routes.find(r=>r.id==='circle').stages[1].ch.find(c=>c.id==='go'))));go('circle','go');finish();assert(/second chair/.test(text()));
for(const id of [HIR,DAN,RAI,MIT]){life();W.recordDeath(id,{year:31,cause:'x',killer:'world'});start();finish();const w={[HIR]:/Hiruzen/,[DAN]:/Danz/,[MIT]:/Mito/,[RAI]:/Raikage/}[id];assert(!w.test(text()),id+': '+text());}
life({rank:'kage'});start();until(8);go('circle','me');assert(/You are the Hokage/.test(C.scene('circle').text));go('circle','go');finish();assert(!/Hiruzen gets the hat/.test(text()));
life();start();go('pupils','fish');go('pupils','hand');until(8);go('circle','both');go('circle','go');finish();assert(flag('danzo'));
// 9. The event is the last chapter of his book. It closes by itself, once, and only for those who have read the book.
const Q=g._QUESTS_API,book=BOOK+'-10';
life({read:9,bond:60});start();finish();Q.ensure(S);assert.equal(S.quests.resolved[book].status,'completed');assert.equal(S.quests.resolved[book].endingId,past().end);{const n=S.quests.consequences.length;Q.ensure(S);assert.equal(S.quests.consequences.length,n,'once');}
life({read:4});start();finish();Q.ensure(S);assert(!S.quests.resolved[book]);
// 10. Afterwards.
const ready=()=>Q.allQuests().filter(d=>/^AFT-DEC-/.test(d.id)&&Q.eligibility(d,S).ok).map(d=>d.id).sort().join();
function playAll(id){assert(Q.accept(id,S).ok,id);let n=0,r;do{const d=Q.allQuests().find(q=>q.id===id),sc=Q.liveScene(d,S.quests.active[id],S);r=null;for(const ch of sc.choices){r=Q.choose(id,ch.id,S);if(r.ok)break;}assert(r&&r.ok,id);n++;}while(!r.completed&&n<6);assert(r.completed,id);}
life();start();finish();S.age++;assert.equal(ready(),'AFT-DEC-HAND,AFT-DEC-STEP');for(const id of ready().split(','))playAll(id);
kid();start();until(5);go('hawk','coat');go('hawk','horse');until(8);go('lights','all');finish();S.age+=2;S.rank='genin';assert.equal(ready(),'AFT-DEC-FISH,AFT-DEC-HAND');playAll('AFT-DEC-FISH');
// 11. Same save, same night.
life();start();const snap=JSON.stringify(S),run=()=>{ev('S=JSON.parse('+JSON.stringify(snap)+')');S=G.state();C.choose('hall','nod');C.choose('hall','chairs');finish();return JSON.stringify([past(),S.ryo,S.health]);};assert.equal(run(),run());
// 12. Random nights.
const learn=k=>assert(ev("D.clans.some(function(c){return clanNodes(c.id).some(function(n){if(S.learned[n.id])return false;S.learned[n.id]=1;if(CRISIS.skill('"+k+"'))return true;delete S.learned[n.id];});})"),k);
life();learn('medic');learn('earth');start();until(5);go('wounded','medic');go('wood','earth');finish();
{const seen={};let i=0;const w=WALK('decoy',o=>life(Object.assign(o,{read:[0,3,9][i++%3],mem:['','freed','kept love mended'][i%3],bond:[0,60,70][i%3]})),['nara','uchiha','senju'],['konoha'],160,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 console.log('Year 32 passed: escort and gate, four ways home, the knife, absent people, last chapter, follow-ups, replay and '+count()+' random nights. Endings: '+w.ends.join(', '));}
