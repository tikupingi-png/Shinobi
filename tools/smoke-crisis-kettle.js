// Year 76: the longest night in Kiri. A copper kettle, a warm chair, two hundred people under a floor, and somebody hammering behind the glass. Same headless harness as smoke-crisis-keyhole.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const MEI='char_mei_terumi',YAG='char_yagura_karatachi',AO='char_ao',CHO='char_chojuro',BOOK='canon-mei_terumi';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||56,v=o.village||'kiri';
  G.newLife({name:'Test',by,clan:o.clan?'clan_'+o.clan:'clanless',village:'village_'+v,sex:'f'});
  S=G.state();S.age=76-by;S.rank=o.rank||'genin';S.health=100;S.level=o.level||30;S.rep=80;S.nature=o.nature||'water';S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(const k of (o.mem||'').split(' ').filter(Boolean))S.ledger.flags['story.'+BOOK+'.'+k]=true;
  for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:75};if(o.bond)S.npc[MEI]={met:1,rel:o.bond,mt:{how:'x',y:60}};return S;}
const start=()=>assert(C.start('kettle'),'the event starts'),past=()=>C.past('kettle'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()?.id==='kettle'&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'it is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['kettle.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c);
const kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:70,cause:'x',killer:'world'}));


// 1. It comes in its year, in every life in Kiri, and only once.
for(let i=0;i<20;i++){life({rank:['student','genin','chunin','jonin'][i%4],by:i%4?56:67});S.age--;if(i%5===0)W.setStatus(MEI,'injured',{until:76,why:'x'});ev('ageUp()');if(!S.alive)continue;assert.equal(A()?.id,'kettle','it comes in every life '+i);finish();assert(!C.start('kettle'),'once');}
// 2. Left alone it goes as it is written.
life();start();finish();assert.equal(past().end,'swords',text());assert(dead(YAG));assert(flag('played')&&!flag('yagura')&&!flag('awake'));assert(/he’s said thank you/.test(text()));S.age++;assert.equal(ev("kageOf('village_kiri',77)").c.id,MEI);
// 3. Where it doesn't come, and a world in which there was never anybody behind his eyes.
life({village:'konoha'});assert(!C.start('kettle'));life({by:72});assert(!C.start('kettle'),'too small');for(const id of [MEI,YAG]){life();kill(id);assert(!C.start('kettle'),id);}
life();((S.arc??={}).f??={}).obitoSaved=1;C.start('kettle');assert(!A(),'nothing to do');assert(!dead(YAG));
// 4. Straight into the hall with nothing in one's hands: he's himself for as long as it takes to drink a cup.
life();start();until(3);go('hall','hands');go('hall','chair');go('hall','call');finish();assert.equal(past().end,'sea',text());assert(dead(YAG)&&flag('awake')&&!flag('yagura'));assert(/I’m sorry/.test(text())&&/something very big/.test(text()));
life();S.jin={k:'isobu',b:'x',n:3,ex:[]};start();until(3);go('hall','hands');go('hall','chair');go('hall','call');finish();assert(!/something very big/.test(text()),'the turtle is with you');
// 5. The cook's secret wakes him up.
for(const c of ['call','hold']){life();start();until(1);go('kitchen','fish');until(3);go('hall','sugar');go('hall','fish');go('hall',c);finish();assert.equal(past().end,c==='hold'?'woken':'sea',c+text());}
for(const v of ['win','lose']){life();start();until(1);go('kitchen','fork',v);until(3);go('hall','sugar');go('hall','fish');if(v==='win')go('hall','fork');else{assert(!offered('hall','fork'));go('hall','hold');}finish();if(v==='win'){assert.equal(past().end,'woken',text());assert(flag('yagura')&&!dead(YAG));assert(/a bib with a duck on it/.test(text()));S.age++;assert(W.actorStatus(YAG).available,'he goes on living');assert.equal(ev("kageOf('village_kiri',77)").c.id,MEI,'she gets the hat all the same');}}
life();start();until(1);go('kitchen','fork');until(3);go('hall','hands');go('hall','names');go('hall','fork');finish();assert.equal(past().end,'sea');
// 6. The man on the roof: fighting him or giving him a cup of tea.
for(const [c,v] of [['busy','win'],['busy','lose'],['offer','win']]){life({level:70,rank:'jonin'});start();until(3);if(c==='offer')go('roof','who');go('roof',c,v);until(5);go('hall','hands');go('hall','names');go('hall','call');finish();assert(flag('roof'));assert.equal(past().end,v==='win'?'woken':'sea',c+v+text());if(c==='offer')assert(/a cup missing/.test(text()));}
// 7. Too early.
life();start();until(3);go('hall','hands');go('hall','names');A();finish();assert.equal(past().end,'swords');
// 8. The street, the gate and the cellar: patience is what's needed.
for(const c of ['join','cold']){life();start();go('street',c);go('street','cup');finish();}for(const v of ['win','lose']){life();start();go('street','join');go('street','fight',v);until(2);go('cellar','duel',v);finish();}
{life();start();until(2);go('cellar','true');until(4);assert(offered('hall','knock'),'one has heard about the hammering');go('hall','knock');go('hall','chair');go('hall','hold');finish();assert(flag('awake'));}
life();start();until(1);go('cellar','kettlesong');finish();
// 9. A child carries the sugar.
life({by:67,rank:'student',level:3});start();assert.notEqual(route('cellar').st,'open');go('street','sugar');go('street','cup');go('kitchen','fish');until(4);assert.notEqual(route('roof').st,'open');go('hall','sugar');go('hall','fish');go('hall','call');finish();assert.equal(past().end,'woken',text());assert(/eleven lumps/.test(text()));life();start();assert(!offered('street','sugar'));
// 10. What the book teaches: how one knocks back, one word, and the man with the moustache.
life();start();assert(!offered('hall','knock')&&!offered('street','ueda'));finish();
life({mem:'likealodger lemonsyouwhispered hewascalledmrueda'});start();go('street','cold');go('street','ueda');until(3);go('hall','knock');go('hall','lemons');go('hall','call');finish();assert.notEqual(past().end,'swords');
// 11. Without Ao and without Chōjūrō.
life();kill(AO,CHO);start();until(2);go('cellar','true');finish();
// 12. The event closes the eighth chapter, and the ninth knows how it went.
Q.registerPack(BOOK,JSON.parse(fs.readFileSync(path.join(APP,'quests/story-mei_terumi.json'))));
for(const win of [0,1]){life({read:7,bond:40});start();if(win){until(1);go('kitchen','fork');until(3);go('hall','sugar');go('hall','fish');go('hall','fork');}finish();Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-8'].status,'completed');S.age+=1;const r=Q.accept(BOOK+'-9',S);assert(r.ok,win+' '+r.reason);const v=Q.liveScene(Q.getQuest(BOOK+'-9'),S.quests.active[BOOK+'-9'],S);assert.equal(/I always had a cushion/.test(v.prompt),!!win);}
// 13. Saving and loading in the middle changes nothing.
life();start();until(1);go('kitchen','fish');{const a=JSON.stringify(S.crisis);assert.equal(JSON.stringify(JSON.parse(JSON.stringify(S)).crisis),a);}finish();
// 14. Random days.
{const L=['','likealodger lemonsyouwhispered','hewascalledmrueda','hesonlythecoldestone shewasonalist'];let i=0;const w=WALK('kettle',o=>{const k=i++;return life(Object.assign(o,{mem:L[k%4],by:k%5?56:67,rank:k%5?['genin','chunin','jonin'][k%3]:'student'}));},[null,'terumi'],['kiri'],240,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 console.log('Year 76 passed: three ways it can end, the street, the cook, the cellar, the man on the roof, a child with the sugar, absent people and '+count()+' random days. Endings: '+w.ends.join(', '));}
