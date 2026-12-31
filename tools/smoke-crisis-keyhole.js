// Year 59: the three days of the Keyhole. The Third Raikage, his son, ten thousand from Iwa, a mule, and a child with a slate. Same headless harness as smoke-crisis-bounty.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const AAA='char_a_yotsuki',DAD='char_third_raikage',BEE='char_killer_b',DOD='char_dodai',BOOK='canon-a_yotsuki';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||40,v=o.village||'kumo';
  G.newLife({name:'Test',by,clan:o.clan?'clan_'+o.clan:'clanless',village:'village_'+v,sex:'f'});
  S=G.state();S.age=59-by;S.rank=o.rank||'genin';S.health=100;S.level=o.level||30;S.rep=80;S.nature=o.nature||'lightning';S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(const k of (o.mem||'').split(' ').filter(Boolean))S.ledger.flags['story.'+BOOK+'.'+k]=true;
  for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:58};if(o.bond)S.npc[AAA]={met:1,rel:o.bond,mt:{how:'x',y:55}};return S;}
const start=()=>assert(C.start('keyhole'),'the event starts'),past=()=>C.past('keyhole'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()?.id==='keyhole'&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'it is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['keyhole.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c);
const kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:54,cause:'x',killer:'world'}));


// 1. It comes in its year, in every life in Kumo.
for(let i=0;i<20;i++){life({rank:['student','genin','chunin','jonin'][i%4],by:i%4?40:50});S.age--;if(i%5===0)W.setStatus(DAD,'injured',{until:59,why:'x'});ev('ageUp()');if(!S.alive)continue;assert.equal(A()?.id,'keyhole','it comes in every life '+i+W.actorStatus(DAD).state+W.actorStatus(AAA).state);finish();assert(!C.start('keyhole'),'once');}
// 2. Left alone it goes as it is written.
life();start();finish();assert.equal(past().end,'fell',text());assert(dead(DAD));assert(flag('played')&&!flag('third')&&!flag('you'));assert(/They found him standing up/.test(text())&&/toffee/.test(text())&&/looking at his elbow/.test(text()));S.age++;assert.equal(ev("kageOf('village_kumo',60)").c.id,AAA);
// 3. Where it doesn't come.
life({village:'konoha'});assert(!C.start('keyhole'));life({by:55});assert(!C.start('keyhole'),'too small');for(const id of [AAA,DAD]){life();kill(id);assert(!C.start('keyhole'),id);}
// 4. One only has to ask: at the table, on the empty chair; his son does the rest by himself.
for(const c of ['tapped','chair']){life();start();go('gap','last');until(2);go('fire',c);finish();assert.equal(past().end,'tapped',c+text());assert(flag('third')&&flag('you')&&flag('son')&&!dead(DAD));assert(/at the speed of the slowest one/.test(text()));S.age++;assert(W.actorStatus(DAD).available,'and he goes on living');assert.equal(ev("kageOf('village_kumo',60)").c.id,AAA,'his son gets the hat all the same');}
life();start();until(2);assert(!offered('fire','tapped'),'nobody has thought of it yet');go('fire','proud');finish();assert.equal(past().end,'fell');
life();start();go('gap','last');until(6);go('fire','tapped');finish();assert.equal(past().end,'fell');assert(flag('you')&&/as long as it takes to have a bath/.test(text()),text());
// 5. Asked in the hut by the road, and by the man on the ridge.
life();start();go('road','carry');go('road','think');go('fire','tapped');finish();assert.equal(past().end,'tapped');for(const v of ['win','lose']){life();start();go('road','ridge',v);until(3);assert(offered('fire','tapped'));go('road','sleep');finish();}
// 6. A child with a slate can do all of it.
for(const c of [['lines','one'],['ask','wait']]){life({by:50,rank:'student',level:3});start();assert.notEqual(route('gap').st,'open');assert.notEqual(route('road').st,'open');go('gate',c[0]);until(2);go('gate',c[1]);go('fire','tapped');go('back','along');assert(!offered('back','guard')&&!offered('back','parley'));go('back','son');finish();assert.equal(past().end,'tapped');assert(flag('son')&&/two hundred and fourteen lines/.test(text()));}
life({by:50,rank:'student',level:3});start();finish();assert.equal(past().end,'fell');assert(/a bit of space next to them/.test(text()));life();start();assert.notEqual(route('gate').st,'open');
// 7. Up at the pass: with his son, by oneself, in his place, or with a shirt on a stick.
life();start();go('gap','last');until(2);go('fire','tapped');go('back','mule');go('back','tap');finish();assert.equal(past().end,'tapped');assert(!flag('son')&&/Minister’s carried him home/.test(text())&&/bare feet in the snow/.test(text()));
life({level:60,rank:'jonin'});start();go('gap','last');go('gap','stones');finish();
for(const v of ['win','lose']){life({level:60,rank:'jonin'});start();go('gap','last');until(2);go('fire','chair');go('back','along');go('back','guard',v);finish();if(v==='win')assert.equal(past().end,'changed',text());}
for(const v of ['win','lose']){life();start();go('gap','last');until(2);go('fire','tapped');go('back','goat',v);go('back','parley',v);finish();if(v==='win')assert.equal(past().end,'truce',text());}
// 8. What the first two chapters teach: the promise, the song, the two fingers.
life();start();assert(!offered('gap','promise')&&!offered('road','sing'));until(2);assert.notEqual(route('back').st,'open');finish();
life({mem:'twofingers allfourteenverses'});start();go('gap','promise');go('road','sing');until(2);assert(offered('fire','tapped'));assert.equal(route('back').st,'open');assert(!offered('back','along'));go('back','goat');go('back','tap');finish();assert.equal(past().end,'tapped');assert(flag('you')&&!flag('son'));
life();start();go('gap','soup');finish();
// 9. Without B and without Dodai.
life();kill(BEE,DOD);start();go('gap','last');until(2);go('fire','tapped');finish();assert(!/said B/.test(text()));life({by:50,rank:'student'});kill(DOD);start();go('gate','lines');until(2);go('gate','one');finish();
// 10. The event closes the third chapter, and the fourth knows how it went. Killer B's chapter on the roof only belongs to a world in which he has died.
Q.registerPack(BOOK,JSON.parse(fs.readFileSync(path.join(APP,'quests/story-a_yotsuki.json'))));
for(const win of [0,1]){life({read:2,bond:40});start();if(win){go('gap','last');until(2);go('fire','tapped');}finish();Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-3'].status,'completed');S.age+=2;const r=Q.accept(BOOK+'-4',S);assert(r.ok,win+' '+r.reason);const v=Q.liveScene(Q.getQuest(BOOK+'-4'),S.quests.active[BOOK+'-4'],S);assert.equal(/playing cards/.test(v.prompt),!!win);}
// 11. Saving and loading in the middle changes nothing.
life();start();go('gap','last');{const a=JSON.stringify(S.crisis);assert.equal(JSON.stringify(JSON.parse(JSON.stringify(S)).crisis),a);}finish();
// 12. Random days.
{const L=['','twofingers allfourteenverses','untilsomebodythinksofit','theypractisedit ministerranforonce'];let i=0;const w=WALK('keyhole',o=>{const k=i++;return life(Object.assign(o,{mem:L[k%4],by:k%5?40:50,rank:k%5?['genin','chunin','jonin'][k%3]:'student'}));},[null,'yotsuki'],['kumo'],240,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 console.log('Year 59 passed: four ways it can end, a table that goes quiet, a child with a slate, the way back up, absent people and '+count()+' random days. Endings: '+w.ends.join(', '));}
