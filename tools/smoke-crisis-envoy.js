// Year 65: the birthday in the Hyūga house. Same headless harness as smoke-crisis-harbour.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const NEJ='char_neji_hyuga',HIN='char_hinata_hyuga',HIA='char_hiashi_hyuga',THIRD='char_hiruzen_sarutobi',DAN='char_danzo_shimura',BOOK='canon-neji_hyuga';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||35,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:'clan_'+(o.clan||'nara'),village:'village_'+v,sex:'f'});
  S=G.state();S.age=65-by;S.rank=o.rank||'jonin';S.health=100;S.level=o.level||60;S.rep=80;S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:64};if(o.bond)S.npc[NEJ]={met:1,rel:o.bond,mt:{how:'x',y:64}};return S;}
const start=()=>assert(C.start('envoy'),'the event starts'),past=()=>C.past('envoy'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'it is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['env.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c);
const kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:64,cause:'x',killer:'world'}));

// 1. It interrupts the year once, and time stands still while it runs.
life();S.age--;ev('ageUp()');assert.equal(A()?.id,'envoy');{const a=S.age;ev('ageUp()');assert.equal(S.age,a);}
// 2. Left alone it goes as it is written: a coffin goes to Kumo, and nobody else is hurt.
finish();assert.equal(past().end,'given');assert(flag('given')&&!flag('dad')&&!flag('hidden')&&!flag('farewell')&&!S.arc.f.hizashi);for(const id of [NEJ,HIN,HIA])assert(!dead(id));assert(!C.start('envoy'),'once');
assert(!ev('ST_EV.find(e=>e.id==="kumo_kidnap").pre()'),'the old pop-up doesn’t tell the same night again');assert(!/Hizashi/.test(ev('erNewsYear(65)')||''));
// 3. Where it doesn't come.
life({village:'kumo',clan:'yotsuki'});assert(!C.start('envoy'));life({by:60});assert(!C.start('envoy'),'too small');for(const id of [NEJ,HIN,HIA]){life();kill(id);assert(!C.start('envoy'));}
// 4. By the front door: enough that can't be talked away.
life();start();until(4);go('wall','alive');go('girl','said');until(7);go('tower','prove');finish();assert.equal(past().end,'word',text());assert(flag('dad')&&S.arc.f.hizashi===1);assert(/doesn’t get one/.test(ev('erNewsYear(65)')));
life();start();until(4);go('inn','bags');until(6);go('girl','no');go('girl','neji');until(7);go('tower','prove');finish();assert.equal(past().end,'word');assert(flag('cousins'));
life();start();until(4);go('wall','sack');until(7);go('tower','prove','lose');finish();assert.equal(past().end,'given');
life();start();until(7);assert(!C.choose('tower','prove').ok,'nothing to show');go('tower','time');finish();
life();start();until(4);go('inn','carter');until(7);assert(!C.choose('tower','prove').ok,'one thing isn’t enough');finish();
// 5. One face too many: the old man at the gate, two brothers, and a secret.
const ishi=()=>{life();start();go('ishi','stay');until(7);go('desk','ask');until(8);go('garden','ishi');};
ishi();go('garden','tell');finish();assert.equal(past().end,'hidden',text());assert(flag('hidden')&&flag('toldneji')&&!flag('dad')&&!S.arc.f.hizashi);
ishi();go('garden','tell','lose');finish();assert(flag('hidden')&&!flag('toldneji'));ishi();go('garden','silent');finish();assert(flag('hidden')&&!flag('toldneji'));
life();start();until(8);assert(!offered('garden','ishi'),'nobody knows about the old man');life();start();go('ishi','stay');until(8);assert(!C.choose('garden','ishi').ok,'the brothers haven’t spoken');
// 6. The goodbye, the bench, the kite, the veranda, the rake, the letters.
life();start();go('boy','hurt');go('boy','hand');until(8);go('garden','neji');go('garden','bye');finish();assert.equal(past().end,'given');assert(flag('farewell')&&flag('held'));assert(/I saw it/.test(text()));
life();start();go('boy','hand','lose');go('twin','want');go('twin','between');until(7);go('desk','dress');until(8);go('garden','rake');finish();assert(!flag('held'));
life();start();go('boy','run');go('twin','watch');finish();life();start();go('ishi','wall');until(4);go('wall','alive','lose');finish();life();start();until(4);go('wall','sack','lose');finish();
// 7. A child may sit under the table, but not on the wall.
life({by:58,rank:'student',level:3});start();go('boy','hand');until(4);assert.equal(route('wall').st,'locked');until(6);go('girl','neji');finish();
// 8. Whoever isn't there isn't there.
for(const id of [THIRD,DAN]){life();kill(id);start();until(7);assert(!new RegExp(id===THIRD?'Hiruzen':'Danzō').test(C.scene('tower').text));finish();}
// 9. The old pop-up of year 65 means the same thing for lives that have had it.
life();S.crisis={active:null,past:{envoy:{y:65,end:'given',title:'t',text:['x']}}};S.arc.f.hizashi=1;ev('ageUp()');assert(flag('dad'));
// 10. The event closes the second chapter, and the third can be opened after it.
life({read:1,bond:40});start();finish();Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-2'].status,'completed');Q.registerPack(BOOK,JSON.parse(fs.readFileSync(path.join(APP,'quests/story-neji_hyuga.json'))));S.age++;assert(Q.accept(BOOK+'-3',S).ok);
// 11. Afterwards.
const ready=()=>Q.allQuests().filter(d=>/^AFT-ENV-/.test(d.id)&&Q.eligibility(d,S).ok).map(d=>d.id).sort().join();
function playAll(id){const base=JSON.stringify(S),d=Q.allQuests().find(q=>q.id===id);let seen=0;
  for(let k=0;k<2;k++)for(let j=0;j<2;j++){ev('S=JSON.parse('+JSON.stringify(base)+')');S=G.state();assert(Q.accept(id,S).ok,id);
    const one=Q.liveScene(d,S.quests.active[id],S);assert(Q.choose(id,one.choices[k].id,S).ok);
    const two=Q.liveScene(d,S.quests.active[id],S);assert(Q.choose(id,two.choices[j].id,S).completed,id);seen++;}
  assert.equal(seen,4,id);}
life();start();finish();S.age+=2;assert.equal(ready(),'AFT-ENV-BOWL');playAll('AFT-ENV-BOWL');
life();start();until(4);go('wall','alive');go('girl','said');until(7);go('tower','prove');finish();S.age+=2;assert.equal(ready(),'AFT-ENV-TWO');playAll('AFT-ENV-TWO');
ishi();go('garden','silent');finish();S.age+=2;assert.equal(ready(),'AFT-ENV-HAT');playAll('AFT-ENV-HAT');
// 12. Random days: nothing breaks, nobody absent speaks, every choice can really be reached.
{let i=0;const mems=['','string','knot letgo'];const w=WALK('envoy',o=>life(Object.assign(o,{by:Math.min(o.by,58),read:[0,1][i++%2],mem:mems[i%3],bond:[0,40,60][i%3]})),['nara','hyuga','uchiha'],['konoha'],160,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 for(const e of ['given'])assert(w.ends.includes(e),e+' can happen');
 console.log('Year 65 passed: three endings, four proofs, the old man at the gate, the secret, the goodbye, a child under the table, absent people, the old pop-up, the second chapter, three follow-ups and '+count()+' random days. Endings: '+w.ends.join(', '));}
