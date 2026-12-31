// Year 75: the third night in the Forest of Death. Rock Lee, a squirrel, three from Oto, and the finals that come after it in the same year. Same headless harness as smoke-crisis-harbour.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const LEE='char_rock_lee',NEJ='char_neji_hyuga',SAS='char_sasuke_uchiha',ORO='char_orochimaru',BOOK='canon-rock_lee';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||60,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:o.clan?'clan_'+o.clan:'clanless',village:'village_'+v,sex:'f'});
  S=G.state();S.age=75-by;S.rank=o.rank||'genin';S.health=100;S.level=o.level||30;S.rep=80;S.nature=o.nature||'wind';S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(const k of (o.mem||'').split(' ').filter(Boolean))S.ledger.flags['story.'+BOOK+'.'+k]=true;
  for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:74};if(o.bond)S.npc[LEE]={met:1,rel:o.bond,mt:{how:'x',y:70}};return S;}
const start=()=>assert(C.start('forest'),'the event starts'),past=()=>C.past('forest'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()?.id==='forest'&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'it is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['forest.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c);
const kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:54,cause:'x',killer:'world'}));


// 1. It comes first in its year, in every life; the finals follow it straight away, once.
for(let i=0;i<30;i++){life({rank:['student','genin','chunin','jonin'][i%4],by:i%4?58:66});S.age--;if(i%5===0)W.setStatus(LEE,'injured',{until:75,why:'x'});ev('ageUp()');if(!S.alive)continue;assert.equal(A()?.id,'forest','it comes in every life');finish();assert.equal(A()?.id,'crush','the finals come after it');for(let g=0;A()&&g<40;g++)C.wait();assert(S.crisis.past.crush&&S.crisis.past.forest);assert(!C.start('forest')&&!C.start('crush'),'once');}
// 2. Left alone it goes as it is written: he's beaten, and the boy under the roots gets up.
life();start();finish();assert.equal(past().end,'alone',text());assert(!flag('stood')&&!flag('calm')&&!flag('home'));assert(!dead(LEE)&&!dead(SAS));assert(/It’s gone crack twice/.test(text())&&/Did I win/.test(text()));assert.equal(A()?.id,'crush');
// 3. Where it doesn't come.
life({village:'suna'});assert(!C.start('forest'));life({by:71});assert(!C.start('forest'),'too small');for(const id of [LEE,SAS,ORO]){life();kill(id);assert(!C.start('forest'),id);if(id!==ORO)assert(C.start('crush'),'the finals still come without it');}
// 4. Standing next to him.
life();start();go('lee','with');until(3);go('clearing','stand','win');finish();assert.equal(past().end,'stood',text());assert(flag('stood')&&flag('calm'));assert(/There are two of us|one next to the other/.test(text()));
life({rank:'chunin',by:55,level:45});start();until(4);go('clearing','stand','lose');finish();assert(['alone','stood'].includes(past().end));
// 5. On his hands. Only somebody who's told him about it, or has seen it from below, can call that out.
life();start();until(3);assert(!offered('clearing','upside'));life({mem:'thecornersofthemouth'});start();go('lee','hands');until(3);go('clearing','upside');finish();assert.equal(past().end,'stood');assert(flag('stood')&&/It wasn’t on his head/.test(text()));
// 6. The other two.
for(const [c,m] of [['seven','theseventhone'],['rule',''],['girl','']]){life({mem:m});start();go('team',c,'win');finish();assert.equal(past().end,'stood',c+text());assert(/Your left elbow/.test(text()));}
life();start();go('team','rule','lose');finish();assert.equal(past().end,'alone');life();kill(NEJ);start();assert.notEqual(route('team').st,'open');finish();
// 7. The three from Oto go home. A child can do that, through a hole in the fence.
life({by:67,rank:'student',level:3});start();assert(!offered('lee','with'));go('bell','listen');go('bell','say');go('bell','north');finish();assert.equal(past().end,'home',text());assert(flag('home')&&flag('calm')&&flag('stood'));assert(/He was listening/.test(text()));
life({mem:'youwerebeaming'});start();go('bell','squirrel');go('bell','morning');finish();life();start();go('bell','listen');go('bell','squirrel');go('bell','count','win');finish();life();start();go('bell','listen');go('bell','squirrel');go('bell','count','lose');finish();
// 8. The boy under the roots: cooled down, or held on to.
life();start();go('boy','cloth');finish();assert.equal(past().end,'alone');assert(flag('calm')&&/somebody who’s come out of a bush/.test(text()));life();start();until(5);go('boy','hold');finish();assert(flag('calm'));life();start();go('boy','trap');finish();
// 9. The fence.
for(const c of ['neck','form']){life();start();go('sign',c);finish();}
life();start();go('lee','three','lose');until(3);go('clearing','front');finish();life();start();go('lee','three','win');finish();
life({by:67,rank:'student',level:3});start();until(3);assert.notEqual(route('clearing').st,'open','a child stays in the bush');finish();
// 10. The event closes the sixth chapter, and the seventh knows how it went.
Q.registerPack(BOOK,JSON.parse(fs.readFileSync(path.join(APP,'quests/story-rock_lee.json'))));
for(const win of [0,1]){life({read:5,bond:40});start();if(win){go('team','girl');}finish();for(let g=0;A()&&g<40;g++)C.wait();Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-6'].status,'completed');const r=Q.accept(BOOK+'-7',S);assert(r.ok,win+' '+r.reason);const v=Q.liveScene(Q.getQuest(BOOK+'-7'),S.quests.active[BOOK+'-7'],S);assert.equal(/squirrel/.test(v.prompt),!!win);}
// 11. Saving and loading in the middle changes nothing.
life();start();go('bell','listen');{const a=JSON.stringify(S.crisis);assert.equal(JSON.stringify(JSON.parse(JSON.stringify(S)).crisis),a);}finish();
// 12. Random nights.
{const L=['','thecornersofthemouth theseventhone','itispossible threeweeksofrain','itsmellsoffeet nobodyelseatsix'];let i=0;const w=WALK('forest',o=>life(Object.assign(o,{mem:L[i++%4],by:60,rank:['genin','chunin','jonin'][i%3]})),[null,'nara'],['konoha'],220,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 console.log('Year 75 passed: three ways it can end, a child behind the fence, the other two, the finals straight after it, absent people and '+count()+' random nights. Endings: '+w.ends.join(', '));}
