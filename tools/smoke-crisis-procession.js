// Year 66 in Konoha: the Daimyō's cat, two boys and a man in the road. Same headless harness as smoke-crisis-wetpaint.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const IT='char_itachi_uchiha',BOOK='canon-itachi_uchiha';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||46,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:o.clan?'clan_'+o.clan:'clanless',village:'village_'+v,sex:'f'});
  S=G.state();S.age=66-by;S.rank=o.rank||'genin';S.health=100;S.level=o.level||30;S.rep=80;S.nature=o.nature||'wind';S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);
  for(const k of (o.mem||'').split(' ').filter(Boolean))S.ledger.flags['story.'+BOOK+'.'+k]=true;
  if(o.home)S.arc.f.obitoSaved=1;return S;}
const start=()=>assert(C.start('procession'),'the event starts'),past=()=>C.past('procession'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()?.id==='procession'&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'it is recorded');}
const flag=k=>S.ledger.flags['procession.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c&&!x.why),strong={level:75,rank:'jonin'};

// 1. It comes in its year, in every life in Konoha, and only once.
for(let i=0;i<20;i++){life({rank:['student','genin','chunin','jonin'][i%4],by:i%4?46:57});S.age--;ev('ageUp()');if(!S.alive)continue;assert.equal(A()?.id,'procession','it comes in every life '+i);finish();assert(!C.start('procession'),'once');}
// 2. Left alone it goes as it's told.
life();start();finish();assert.equal(past().end,'told',text());assert(flag('played')&&!flag('both'));assert(/They always do that/.test(text())&&/black comma/.test(text())&&/lighter than he talks/.test(text()));
assert(!/Obito/.test(text()+C.defs.procession.routes.map(r=>r.t+r.place).join()),'nobody finds out who it was');
// 3. Where it doesn't come, and a day without Itachi.
life({village:'suna'});assert(!C.start('procession'));life({by:62});assert(!C.start('procession'),'too small');
life();W.recordDeath(IT,{year:65,cause:'x',killer:'world'});C.start('procession');for(let k=0;A()&&k<3;k++)C.wait();assert.equal(past()?.end,'prevented');assert(/birds in the oak/.test(text()));
// 4. Both of them come home: it has to begin before the bend, or with the word he's been saving.
life();start();go('cat','throw');until(3);go('boys','breath');go('boys','corner');finish();assert.equal(past().end,'both',text());assert(flag('both')&&/piece of sleeve/.test(text())&&/Both of them/.test(text())&&/black comma/.test(text())&&!/lighter than he talks/.test(text()));
life({mem:'savedno'});start();until(3);go('boys','no');go('boys','hold');finish();assert.equal(past().end,'both');
life();start();until(3);assert(!offered('boys','no'),'he never put one by');go('boys','pull');assert(!offered('boys','corner'),'Tenma has never asked');go('boys','run');finish();assert.equal(past().end,'told','running is no help');
life();start();until(3);go('boys','breath');finish();assert.equal(past().end,'told','one good sentence is not enough');
// 5. The man on the road can be held up, never beaten, and he is somebody else if Obito came home.
life(strong);start();until(3);go('man','fight','win');assert(A(),'it goes on');finish();assert.equal(past().end,'told');
life({home:1});start();until(4);assert(!/mask|single hole/i.test(C.html()+C.scene('man').text));finish();assert(!/mask|They always do that/.test(text()));
life();start();until(4);assert(/single hole/.test(C.html())||A().log.some(l=>/single hole/.test(l.x)));finish();
// 6. The cat, the rockets, the oak.
life();start();until(3);go('sleepers','bite');finish();assert(flag('awake')&&/given a rank/.test(text()));
life();start();until(3);go('sleepers','rocket');finish();assert(/silver hair/.test(text()));
for(const [c,v] of [['believe','win'],['believe','lose'],['stop'],['climb','win'],['climb','lose']]){life(strong);start();until(1);go('oak',c,v);finish();}
// 7. A child in the trunk with the hats.
life({by:58,rank:'student',level:3});start();assert(/trunk with the hats/.test(ev('CRISIS.defs.procession.intro()')));until(3);assert(!offered('man','fight')&&!offered('sleepers','undo'));finish();assert(/still got the dango/.test(text()));
// 8. The next chapter of Itachi's book tells what came of it.
Q.registerPack(BOOK,JSON.parse(fs.readFileSync(path.join(APP,'quests/story-itachi_uchiha.json'))));
for(const open of [0,1]){life({mem:open?'savedno':''});start();until(3);if(open){go('boys','no');go('boys','hold');}finish();S.crisis.active=null;S.npc[IT]={met:true,rel:60,mt:{how:'x',y:63}};Q.ensure(S);for(const i of [1,2,3])S.quests.resolved[BOOK+'-'+i]={status:'completed',year:65};
  const r=Q.accept(BOOK+'-4',S);assert(r.ok,open+' '+r.reason);const v=Q.liveScene(Q.getQuest(BOOK+'-4'),S.quests.active[BOOK+'-4'],S);assert.equal(v.id,open?'story_plaster':'story_trough');assert(/You were there/.test(v.prompt));}
// 9. Saving and loading in the middle changes nothing.
life();start();go('cat','friends');{const a=JSON.stringify(S.crisis);assert.equal(JSON.stringify(JSON.parse(JSON.stringify(S)).crisis),a);}finish();
// 10. Random days on the road.
{let i=0;const w=WALK('procession',o=>{const k=i++;return life(Object.assign(o,{mem:k%2?'savedno':'',home:k%5===0}));},[null,'nara','uchiha'],['konoha'],400,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 console.log('Year 66 in Konoha passed: two ways it can end, a word that was saved, nine sleeping guards, a cat with a rank and '+count()+' random days. Endings: '+w.ends.join(', '));}
