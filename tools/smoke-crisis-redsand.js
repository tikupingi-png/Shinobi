// Year 57: the night with the sandal. Sasori, the Third Kazekage and the dune behind the well. Same headless harness as smoke-crisis-harbour.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const SAS='char_sasori',THI='char_third_kazekage',CHI='char_chiyo',RAS='char_rasa_kazekage',BOOK='canon-sasori';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||32,v=o.village||'suna';
  G.newLife({name:'Test',by,clan:o.clan?'clan_'+o.clan:'clanless',village:'village_'+v,sex:'f'});
  S=G.state();S.age=57-by;S.rank=o.rank||'jonin';S.health=100;S.level=o.level||60;S.rep=80;S.nature=o.nature||'wind';S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(const k of (o.mem||'').split(' ').filter(Boolean))S.ledger.flags['story.'+BOOK+'.'+k]=true;
  for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:56};if(o.bond)S.npc[SAS]={met:1,rel:o.bond,mt:{how:'x',y:50}};return S;}
const start=()=>assert(C.start('redsand'),'the event starts'),past=()=>C.past('redsand'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'it is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['redsand.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c);
const kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:54,cause:'x',killer:'world'}));

const kage=y=>ev("kageOf('village_suna',"+y+")")?.c?.id;

// 1. It interrupts the year once, and time stands still while it runs; someone in a sling comes all the same.
for(let i=0;i<40;i++){life();S.age--;if(i%4===0)W.setStatus(i%8?SAS:THI,'injured',{until:57,why:'x'});ev('ageUp()');if(S.alive)assert.equal(A()?.id,'redsand','it comes in every life');}
// 2. Left alone it goes as it is written.
life();start();finish();assert.equal(past().end,'late',text());assert(dead(THI)&&!dead(SAS)&&!flag('home')&&!flag('told'));assert.equal(W.getDeath(THI).killer,SAS);assert(!C.start('redsand'),'once');
// 3. Where it doesn't come.
life({village:'konoha'});assert(!C.start('redsand'));life({by:52});assert(!C.start('redsand'),'too small');for(const id of [SAS,THI]){life();kill(id);assert(!C.start('redsand'));}
// 4. The best way: Chiyo, her two, the button, the Third at home.
life({mem:'thelittlekey'});start();go('big','stay');go('chiyo','key');go('chiyo','both');until(4);go('dune','fight');go('dune','cold');until(6);assert(A().f.told,'she says it herself');go('dune','hold');finish();assert.equal(past().end,'home',text());assert(flag('home')&&flag('told')&&!dead(THI)&&!dead(SAS)&&S.saved[SAS]!=null&&S.saved[THI]!=null);assert(/nine hundred/.test(text()));
// ... and he's at home then, everywhere: no cloak, no bounty, no dune in Year 78.
assert(ev("cloakOff('char_sasori')")&&!ev("cloakOff('char_deidara')"));assert.equal(kage(58),RAS,'the hat goes on to Rasa');assert(/queue going round a well/.test(ev('erNewsYear(58)')));
{const p=ev('ER_CH.filter(e=>e.id==="w3_sasori")[0].pre()');assert(!p,'nobody is sent to look for him');}
S.age=78-S.by;W.ensure(S);S.saved.char_gaara_kazekage=70;if(C.start('threedays')){assert(!/Sasori/.test(JSON.stringify(C.routes().map(r=>r.st==='open'?C.scene(r.id):0))),'somebody else stands on the dune');finish();assert(!dead(SAS),'nobody kills him in a cave');}
// 5. He goes, but the Third lives: with the bottle, by force, or because an old woman knows the recipe.
life();start();go('cellar','bottle');until(3);go('dune','bottle');go('dune','best');go('dune','arrest');finish();assert.equal(past().end,'saved',text());assert(flag('third')&&!flag('home')&&!dead(THI));
life();start();until(3);go('dune','fight');finish();assert.equal(past().end,'saved');assert.equal(kage(58),RAS);
life({by:49,rank:'student',level:3});start();assert.equal(route('dune').st==='open',false,'a child stays at the gate');go('chiyo','dune');go('chiyo','both');finish();assert.equal(past().end,'saved',text());assert(flag('told'),'Chiyo went by herself');assert.equal(route('dune')?.st,undefined);
// 6. A child can bring him home as well, without ever leaving the town.
life({by:46,rank:'genin',mem:'thelittlekey shewasthefirsttoletgo thegatewasopen thelowervoice'});start();go('chiyo','key');go('chiyo','both');go('wash','come');go('gate','night');finish();assert.equal(past().end,'home',text());
// 7. Too late for the Third, but he knows it now.
life({mem:'thescarf'});start();until(5);assert(A().f.lost);go('dune','fight');go('dune','cold');go('dune','say');finish();assert.equal(past().end,'told',text());assert(dead(THI)&&flag('told')&&!flag('home'));assert(/taken the key/.test(text()));
// 8. Without knowing it he goes, however hard one holds on.
life();start();until(3);go('dune','fight');go('dune','cold');assert(!offered('dune','say'));go('dune','hold');finish();assert.equal(past().end,'saved');assert(/Thirteen/.test(text()));
// 9. What the book has taught.
life();start();assert(!offered('big','camel')&&!offered('chiyo','key')&&!offered('chiyo','tomorrow'));life({mem:'acamelthatspits tomorrowisanx thelowervoice thebuttononthewrist likeatthewells tomorrowsaidchiyo'});start();go('big','camel');go('cellar','slate');go('cellar','hum');until(3);go('dune','wells');go('dune','x');go('dune','gap');finish();
life({mem:'tomorrowisanx thelowervoice thebuttononthewrist'});start();go('cellar','cut');go('cellar','button');until(3);go('dune','fight','lose');go('dune','song');finish();life();start();go('cellar','cut','lose');go('cellar','stool');go('gate','shut');go('wash','shirt');go('dune','fight');finish();
life();start();go('cellar','bottle','lose');finish();life();start();go('big','stay','lose');finish();life();start();go('big','mail');finish();life();start();go('chiyo','dune','lose');go('chiyo','pull');finish();life();start();go('gate','open');go('wash','ask');finish();
life({mem:'tomorrowsaidchiyo'});start();go('chiyo','tomorrow');go('chiyo','pull');go('dune','fight');go('dune','cold');if(offered('dune','say'))go('dune','say');finish();
// 10. Whoever isn't there isn't there.
for(const id of [CHI,'char_ebizo',RAS]){life();kill(id);start();if(id===CHI)assert.notEqual(route('chiyo').st,'open');finish();}
// 11. The event closes the ninth chapter, and the tenth can be opened after it, for a boy who stayed and for one who left.
Q.registerPack(BOOK,JSON.parse(fs.readFileSync(path.join(APP,'quests/story-sasori.json'))));
for(const save of [0,1]){life({read:8,bond:40,mem:'thelittlekey'});start();if(save){go('big','stay');go('chiyo','key');go('chiyo','both');until(4);go('dune','fight');go('dune','cold');}finish();Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-9'].status,'completed');S.age+=8;const r=Q.accept(BOOK+'-10',S);assert(r.ok,save+' '+r.reason);assert.equal(Q.liveScene(Q.getQuest(BOOK+'-10'),S.quests.active[BOOK+'-10'],S).id,flag('home')?'story_queue':'story_late');}
// 12. Saving and loading in the middle changes nothing.
life();start();go('cellar','bottle');{const a=JSON.stringify(S.crisis);assert.equal(JSON.stringify(JSON.parse(JSON.stringify(S)).crisis),a);}finish();
// 13. Random nights.
{const L=['','thelittlekey tomorrowisanx thelowervoice','tomorrowsaidchiyo thebuttononthewrist shewasthefirsttoletgo','likeatthewells acamelthatspits thegatewasopen'];let i=0;const w=WALK('redsand',o=>life(Object.assign(o,{mem:L[i++%4]})),[null,'sabaku'],['suna'],220,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');for(const e of ['late','saved'])assert(w.ends.includes(e),e+' can happen');
 console.log('Year 57 passed: four ways it can end, what the book teaches, children, absent people, a hat for Rasa, Year 78 without him and '+count()+' random nights. Endings: '+w.ends.join(', '));}
