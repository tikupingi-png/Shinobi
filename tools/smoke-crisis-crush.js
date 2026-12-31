// Year 75, the Konoha Crush from both sides of the wall. Same headless harness as smoke-crisis.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const TH='char_hiruzen_sarutobi',ORO='char_orochimaru',RA='char_rasa_kazekage',GA='char_gaara_kazekage',NA='char_naruto_uzumaki',TE='char_temari_kazekage',BA='char_baki',KO='char_konohamaru_sarutobi',JI='char_jiraiya';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||49,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:'clan_'+(o.clan||(v==='suna'?'sabaku':'nara')),village:'village_'+v,sex:'f'});
  S=G.state();S.age=75-by;S.rank=o.rank||'jonin';S.health=100;S.level=o.level||60;S.rep=80;S.anbu=o.anbu?{rank:1}:null;S.posts=[];S.ledger=null;
  ev('stS(); p4ensure(S)');W.ensure(S);return S;}
const sand=o=>life(Object.assign({village:'suna'},o));
const start=id=>assert(C.start(id||'crush'),'the event starts'),past=id=>C.past(id||'crush'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);deeds[r+'/'+c]=1;return x;}
function until(t){while(C.active()&&C.active().t<t)assert(C.wait());}
function finish(id){until(99);assert(past(id),'the day is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['crush.'+k],text=id=>past(id).text.join(' ');

// 1. In Konoha it interrupts the year, once, and only one side of it is ever played.
life();S.age--;ev('ageUp()');assert.equal(A()?.id,'forest','the forest comes first in Year 75');while(A()?.id==='forest')assert(C.wait());assert(past('forest'));assert.equal(A()?.id,'crush','and the finals come straight after it');assert(C.html().includes('The finals'));{const a=S.age;ev('ageUp()');assert.equal(S.age,a);}
finish();assert.equal(past().end,'last_seal');assert(!C.start('crush')&&!C.start('crush_suna'));
// 2. Left alone: the Third seals Orochimaru's arms and dies; the real Kazekage has been dead for weeks. Neither is the player's doing.
for(const x of [TH,RA]){assert(dead(x),x);assert.equal(W.getDeath(x).killer,ORO);}assert(flag('arms_sealed')&&!flag('third_alive'));assert(!dead(GA)&&!dead(NA));
// 3. Suna plays the other side.
sand();S.age--;ev('ageUp()');assert.equal(A()?.id,'crush_suna');finish('crush_suna');assert.equal(past('crush_suna').end,'last_seal');assert(dead(TH)&&dead(RA));assert.equal(W.getDeath(TH).killer,ORO);
sand({by:66,rank:'student'});assert(!C.start(),'no children in the wood');life({village:'kiri'});assert(!C.start());
// 4. No invasion where this life has already prevented it; the Third lives on.
for(const f of [()=>S.arc.prev[75]=1,()=>W.setFlag('crush.prevented',true),()=>S.arc.f.sunaNoInvasion=1,()=>{S.quests=S.quests||{};S.quests.flags=S.quests.flags||{};S.quests.flags['suna.konoha_crush_averted']=true;},()=>ev("stSave('"+RA+"')"),()=>W.setStatus(ORO,'captive',{until:80})])
  for(const v of ['konoha','suna']){life({village:v});f();const id=v==='suna'?'crush_suna':'crush';start(id);assert(!A());assert.equal(past(id).end,'prevented');assert(S.arc.prev[75]);S.age+=2;assert(W.actorStatus(TH).available);}
// 5. The Third is saved only by getting through the barrier and winning there.
life();start();go('box','teach');go('box','eyes');until(4);go('roof','slip');go('roof','duel');finish();assert.equal(past().end,'breakthrough');assert(!dead(TH)&&flag('third_alive')&&!flag('arms_sealed'));assert(S.ledger.savedCanon.canon_death_hiruzen_sarutobi.saved);S.age+=3;assert(W.actorStatus(TH).available);
life();start();until(4);go('roof','force','win');go('roof','duel','lose');finish();assert(dead(TH));
life();start();until(4);go('roof','see');assert(!C.choose('roof','duel').ok,'not from outside');go('roof','last');finish();assert(dead(TH)&&flag('kwords'));
// 6. A child has a day of its own.
life({by:64,rank:'student',level:3});start();for(const r of ['box','forest','roof']){until(r==='box'?0:4);assert.notEqual(route(r).st,'open',r);}
life({by:64,rank:'student',level:3});start();go('stands','nuts');go('stands','child');until(3);go('kids','job');go('kids','talk');finish();assert(flag('homes_safe')>=60&&flag('kono'));
// 7. The forest: talking needs to have listened first.
life();start();go('gaara','ask');go('gaara','sit');until(4);go('forest','nine');go('forest','bro');go('forest','word');assert(S.npc[GA].rel>0);finish();assert(flag('gaara_friend'));
life();start();until(4);go('forest','fast');go('forest','bro');assert(!C.choose('forest','word').ok);go('forest','with');finish();
life();W.setStatus(NA,'missing',{until:76});start();until(4);go('forest','fast');assert(!C.choices('forest').some(c=>c.id==='with'));go('forest','help');go('forest','alone');finish();assert(!/Naruto|orange/.test(text()));
life();ev("S.jin={k:'shukaku'}");start();until(5);assert.notEqual(route('forest').st,'open','the One-Tail is with the player');finish();assert(!/Gaara/.test(text()));
// 8. Absent people stay absent.
life();W.setStatus(JI,'missing',{until:76});start();finish();assert(!/Jiraiya|toad/i.test(text()));
life();W.setStatus(TH,'missing',{until:76});start();assert.equal(route('box').st,'locked');finish();assert.equal(past().end,'withdrawal');assert(!dead(TH));
life();W.recordDeath(TH,{year:70,cause:'earlier',killer:'x'});start();finish();assert.equal(W.getDeath(TH).killer,'x');assert(!/old man|The Third/.test(text()),text());
// 9. Sand: proof, recall, and the letter on the roof. That is the only way Sand can save him.
sand();start('crush_suna');go('orders','who');go('orders','seal');go('hawk','open');go('recall','now');go('recall','warn');finish('crush_suna');assert.equal(past('crush_suna').end,'breakthrough');assert(!dead(TH)&&dead(RA));assert(flag('withdrawal')&&flag('warning'));
sand();start('crush_suna');until(1);assert.equal(route('recall').st,'locked');go('hawk','water');go('hawk','read');go('recall','now');go('recall','white');finish('crush_suna');assert.equal(past('crush_suna').end,'withdrawal');assert(dead(TH));
sand();start('crush_suna');go('stands','never');go('stands','stay');until(4);go('forest','three');go('forest','sibs');finish('crush_suna');assert(flag('siblings'));assert(!/crawled across/.test(text('crush_suna')));
sand({rank:'kage'});start('crush_suna');go('orders','why');go('orders','face');assert(A().f.proof);finish('crush_suna');
// 10. Same save, same day.
life();start();const snap=JSON.stringify(S);function replay(){ev('S=JSON.parse('+JSON.stringify(snap)+')');S=G.state();C.choose('stands','bet');C.choose('stands','count');until(4);C.choose('gate','eye');finish();return JSON.stringify([past(),S.ryo,S.health]);}assert.equal(replay(),replay());
// 11. The stories afterwards.
const Q=g.quests||g._QUESTS_API,ready=()=>Q.allQuests().filter(d=>/^AFT-CRU-/.test(d.id)&&Q.eligibility(d,S).ok).map(d=>d.id).sort().join();
function playAll(id){assert(Q.accept(id,S).ok,id);let n=0,r;do{const d=Q.allQuests().find(q=>q.id===id),p=(S.quests.active||{})[id],sc=d.scenes.find(x=>x.id===(p&&(p.scene||p.sceneId)))||d.scenes[n];r=null;for(const ch of sc.choices){r=Q.choose(id,ch.id,S);if(r.ok)break;}assert(r&&r.ok,id+' can be played: '+JSON.stringify(r));n++;}while(!r.completed&&n<6);assert(r.completed,id);assert(!ready().includes(id),'once');}
life();start();finish();assert.equal(ready(),'AFT-CRU-RAIN');playAll('AFT-CRU-RAIN');
life();start();go('box','teach');go('box','eyes');until(4);go('roof','slip');go('roof','duel');finish();assert.equal(ready(),'AFT-CRU-PIPE');playAll('AFT-CRU-PIPE');
sand();start('crush_suna');finish('crush_suna');assert.equal(ready(),'AFT-CRU-GAARA');playAll('AFT-CRU-GAARA');
// 12. Random lives on both sides.
{const w=WALK('crush',o=>life(o),['nara','uchiha','sarutobi'],['konoha'],200,deeds);assert.deepEqual(w.never,[],'every choice in Konoha can be reached');for(const e of ['last_seal','breakthrough'])assert(w.ends.includes(e),e);}
{const w=WALK('crush_suna',o=>life(o),['sabaku'],['suna'],200,{});assert.deepEqual(w.never,[],'every choice in Suna can be reached');for(const e of ['last_seal','withdrawal'])assert(w.ends.includes(e),e);}
console.log('Year 75 passed: both sides, prevention, the Third, the forest, absent people, replay and '+count()+' random days.');
