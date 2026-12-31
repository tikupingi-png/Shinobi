// Year 55: the beans are up. Sakumo Hatake's summer. Same headless harness as smoke-crisis-harbour.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const SAK='char_sakumo_hatake',KAK='char_kakashi_hatake',HIR='char_hiruzen_sarutobi',DAN='char_danzo_shimura',BOOK='canon-sakumo_hatake';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||30,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:o.clan?'clan_'+o.clan:'clanless',village:'village_'+v,sex:'f'});
  S=G.state();S.age=55-by;S.rank=o.rank||'jonin';S.health=100;S.level=o.level||60;S.rep=80;S.nature=o.nature||'wind';S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(const k of (o.mem||'').split(' ').filter(Boolean))S.ledger.flags['story.'+BOOK+'.'+k]=true;
  for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:54};if(o.bond)S.npc[SAK]={met:1,rel:o.bond,mt:{how:'x',y:50}};return S;}
const start=()=>assert(C.start('whitefang'),'the event starts'),past=()=>C.past('whitefang'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'it is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['fang.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c);
const kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:54,cause:'x',killer:'world'}));

// 1. It interrupts the year once, and time stands still while it runs.
for(let i=0;i<40;i++){life();S.age--;if(i%4===0)W.setStatus(SAK,'injured',{until:55,why:'x'});ev('ageUp()');if(S.alive)assert.equal(A()?.id,'whitefang','it comes in every life');}life();S.age--;ev('ageUp()');if(!A())start();{const a=S.age;ev('ageUp()');assert.equal(S.age,a);}
// 2. Left alone it goes as it is written. Nothing in it says how.
life();start();finish();
assert.equal(past().end,'late',text());assert(dead(SAK)&&!flag('saved'));assert(/He told people|told people that he was late/.test(text()));assert(!C.start('whitefang'),'once');
{const src=fs.readFileSync(path.join(APP,'src/crisis-whitefang.js'),'utf8').replace(/\/\*[\s\S]*?\*\//g,'');assert(!/suicid|took his (own )?life|kill(ed)? himself|stab|belly|his own blade/i.test(src),'how is never told');}
// 3. Where it doesn't come.
life({village:'suna'});assert(!C.start('whitefang'));life({by:50});assert(!C.start('whitefang'),'too small');life();kill(SAK);assert(!C.start('whitefang'));life();W.setStatus(SAK,'captive',{until:56,why:'x'});assert(!C.start('whitefang'),'he is a prisoner');life();S.saved[SAK]=52;assert(!C.start('whitefang'),'that summer has been told');
// 4. The box and all five.
life();start();go('gorge','rope');go('gorge','both');finish();assert.equal(past().end,'both',text());assert(!dead(SAK)&&flag('both')&&flag('saved'));
// 5. Somebody comes in and stays, whatever else went wrong. Even somebody who's said “the box”.
life();start();go('gorge','captain','lose');go('gorge','box');until(9);go('night','go');finish();assert.equal(past().end,'stay',text());assert(!dead(SAK)&&S.saved[SAK]!=null);
life({mem:'firsttome'});start();until(9);assert(/page forty/.test(go('night','go').text));finish();assert.equal(past().end,'stay');
// 6. Fetching them all takes at least two who already look you in the eye.
life();start();until(5);go('five','socks');until(9);assert(!offered('night','all'));life();start();until(5);go('five','shop');go('five','carry');until(9);go('night','all');finish();assert.equal(past().end,'many',text());assert.equal(flag('five'),2);
// 7. A house that's never empty needs nobody in the rain.
life();start();until(5);go('door','tea');go('door','ask');go('five','socks');go('five','invite');go('five','with');finish();assert.equal(past().end,'door',text());assert(flag('asked')&&!dead(SAK));
// 8. Shutting the window: only the others can still help.
life();start();until(5);go('door','fine');go('door','take');until(9);go('night','leave');finish();assert.equal(past().end,'late');assert(dead(SAK));
// 9. What the book has taught.
const M='healwayslooksattheboots frightenedoftherightthing fortygentlemen sixtyonetimeseverybody firsttome numberonehundredandeight movedthechair afullkettle thekeyonastring';
life();start();for(const [r,c] of [['gorge','boots']])assert(!offered(r,c));life({mem:M});start();go('gorge','boots');go('gorge','right');until(5);go('street','letter');go('tower','forty');assert(flag('word')===undefined&&A().f.word);go('door','chair');go('door','key');go('boy','rule');finish();assert(!dead(SAK)&&flag('word'));
life({mem:M});start();until(5);go('five','socks');go('five','invite');go('five','everybody');go('door','kettle');finish();assert(!dead(SAK));
// 10. The Hokage, the list and the boy.
life();start();go('gorge','rope','lose');go('gorge','both','lose');assert(A().f.tried&&!A().f.both);until(5);go('tower','both');go('street','morning');go('street','other');go('boy','home');until(9);assert(/came home early/.test(C.scene('night').text));go('night','go');finish();
life();start();until(5);go('tower','visit');go('street','argue');go('street','ink');go('boy','throw');finish();life();start();until(5);go('tower','both','lose');go('street','morning');go('street','read');finish();life();start();until(4);go('street','argue','lose');go('street','read','lose');go('five','shame');finish();life();start();until(5);go('five','socks');finish();life();start();go('gorge','rope');go('gorge','them');finish();
// 11. A child waits at the gate, and may go in as well as anybody.
life({by:46,rank:'student',level:3});start();assert.equal(route('gorge').st,'locked');go('gate','listen');until(5);assert.equal(route('tower').st,'locked');until(9);go('night','go');finish();assert(!dead(SAK));life({by:46,rank:'student'});start();go('gate','coat');finish();
// 12. Whoever isn't there isn't there.
for(const id of [KAK,HIR,DAN,'char_might_duy']){life();kill(id);start();finish();if(id===KAK)assert(!/Kakashi/.test(text()));}
// 13. The event closes the ninth chapter, and the tenth can be opened after it.
if(fs.existsSync(path.join(APP,'quests/story-sakumo_hatake.json'))){for(const save of [0,1]){life({read:8,bond:40});start();if(save){until(9);go('night','go');}finish();Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-9'].status,'completed');Q.registerPack(BOOK,JSON.parse(fs.readFileSync(path.join(APP,'quests/story-sakumo_hatake.json'))));S.age++;const r=Q.accept(BOOK+'-10',S);assert(r.ok,r.reason);}}
// 14. Saving and loading in the middle changes nothing.
life();start();until(5);go('door','tea');{const a=JSON.stringify(S.crisis);const o=JSON.parse(JSON.stringify(S));assert.equal(JSON.stringify(o.crisis),a);}finish();
// 15. Random lives.
{const w=WALK('whitefang',life,['hatake','uchiha','nara','hyuga'],['konoha'],220,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');for(const e of ['late','stay'])assert(w.ends.includes(e),e+' can happen');
 console.log('Year 55 passed: five ways it can end, what the book teaches, a child, absent people, the chapter after it and '+count()+' random summers. Endings: '+w.ends.join(', '));}
