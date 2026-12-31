// Year 76: the day they run after Sasuke. Same headless harness as smoke-crisis-leaving.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const SAS='char_sasuke_uchiha',NAR='char_naruto_uzumaki',SHI='char_shikamaru_nara',CHO='char_choji_akimichi',KIB='char_kiba_inuzuka',NEJ='char_neji_hyuga',LEE='char_rock_lee',GAA='char_gaara_kazekage',TEM='char_temari_kazekage',KAN='char_kankuro_kazekage',KIM='char_kimimaro_kaguya',ORO='char_orochimaru',ITA='char_itachi_uchiha',BOOK='canon-sasuke_uchiha';
for(const k of [BOOK,'canon-neji_hyuga'])Q.registerPack(k,JSON.parse(fs.readFileSync(path.join(APP,Q.PACK_URLS[k]),'utf8')));
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
// mem: {book:'keep1 keep2'}; went: he left at the end of the sixth chapter of his book
function life(o){o=o||{};const by=o.by||62,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:'clan_'+(o.clan||'yamanaka'),village:'village_'+v,sex:'f'});
  S=G.state();S.age=76-by;S.rank=o.rank||'genin';S.health=100;S.level=o.level||30;S.rep=20;S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);q.stories??={};
  for(const b in o.mem||{})q.stories['canon-'+b]=Object.fromEntries(o.mem[b].split(' ').filter(Boolean).map(k=>[k,true]));
  if(o.went){q.stories[BOOK]=Object.assign(q.stories[BOOK]||{},{introduced:true});W.setFlag('uchiha.sasuke','revenge');}
  if(o.bond)S.npc[SAS]={met:1,rel:o.bond,mt:{how:'x',y:70}};return S;}
const start=()=>assert(S.ledger.flags['uchiha.sasuke']==='revenge'?g.FARBANK.after():C.start('farbank'),'the event starts'),past=()=>C.past('farbank'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'the day is recorded');assert(!/undefined|\[object/.test(text()),text());}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['farbank.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c);
const kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:74,cause:'x',killer:'world'}));

// 1. It interrupts the year once, and time stands still while it runs. The old one-screen version is gone.
life();S.age--;ev('ageUp()');assert.equal(A()?.id,'farbank');{const a=S.age;ev('ageUp()');assert.equal(S.age,a);}assert(!ev('ST_EV.some(e=>e.id==="retrieval")'));
// 2. Left alone it goes as it always went: he leaves, everybody else comes home hurt, only the white-haired boy dies.
finish();assert.equal(past().end,'gone');assert(!flag('home')&&!flag('kept')&&flag('thin')&&flag('kim')==='stood');assert(dead(KIM));
for(const id of [SAS,NAR,SHI,CHO,KIB,NEJ,LEE,GAA,TEM,KAN])assert(!dead(id),id);assert(ev("hxAway('"+SAS+"')"),'he is away');assert.equal(W.actorStatus(CHO).state,'injured');assert(!C.start('farbank'),'once');S.age++;assert(W.actorStatus(CHO).available,'a year later he is up again');
// 3. Lives in which it never comes to that.
life({village:'kumo',clan:'yotsuki'});assert(!C.start('farbank'));life();kill(SAS);assert(!C.start('farbank'));life();kill(ORO);assert(!C.start('farbank'));life({by:68,rank:'student'});assert(!C.start('farbank'),'too small');
life();W.setFlag('oro.held',true);assert(!C.start('farbank'),'nobody sends for him');life();W.setFlag('massacre.occurred',false);assert(!C.start('farbank'),'he has got a family');life();W.setFlag('uchiha.sasuke','stay');assert(!C.start('farbank'));
life();S.quests.stories[BOOK]={introduced:true};assert(!C.start('farbank'),'his own book tells it');assert.equal(g.FARBANK.after(),false,'only if he has really gone');
// 4. His book leads straight into it: the sixth chapter ends, and somebody is running along the street.
life({bond:60});{const d=Q.getQuest(BOOK+'-6'),q=S.quests;for(let i=1;i<6;i++)q.resolved[BOOK+'-'+i]={status:'completed',year:75};q.stories[BOOK]={introduced:true,care:true};
  W.setFlag('massacre.occurred',true);assert(Q.accept(d.id,S).ok);let n=0,r;const pick={story_can:/Sit down/,bench6:/I’d only miss you/,gone6:/Take the can/};
  while(S.quests.active[d.id]&&n++<9){const s=Q.liveScene(d,S.quests.active[d.id],S),c=s.choices.find(x=>pick[s.id].test(x.label));assert(c,s.id);assert(!A(),'not in the middle of the chapter');r=Q.choose(d.id,c.id,S);assert(r.ok);}
  assert(r.completed);assert.equal(A()?.id,'farbank','it begins there and then');assert(offered('gate','order'));go('gate','run');assert(offered('gate','can'),'the can is on the doorstep');finish();
  assert.equal(S.quests.stories[BOOK].onlymissyou,true);}
{const d=Q.getQuest(BOOK+'-7'),el=()=>{S.age=77-S.by;return Q.liveScene(d,{sceneId:d.scenes[0].id,branchLog:[]},S).id;};
  life({went:1});start();finish();assert.equal(el(),'story_lair','he is under the ground');life({went:1,bond:60});start();until(9);go('valley','climb');go('valley','fight');finish();assert.equal(past().end,'caught');assert.equal(el(),'story_station','he is a constable');}
// 5. The best day with the can: he comes home on his own feet, and nobody is left lying there.
life({went:1,bond:60,mem:{sasuke_uchiha:'onlymissyou'}});start();go('gate','order');go('gate','food');go('gate','tell');go('gate','run');go('gate','can');go('barrel','creep');go('barrel','bench');until(8);go('valley','can');go('valley','naruto');go('valley','boys');go('valley','climb');assert(A().m.hold>=60,A().m.hold);go('valley','ask');finish();
assert.equal(past().end,'home',text());assert.equal(S.ledger.flags['uchiha.sasuke'],'stay');assert(!ev("hxAway('"+SAS+"')"));assert(S.saved[ITA]!=null);assert(flag('home')&&flag('item')==='can');
// 6. In between: with something to hold him it holds; without, it costs a shoulder.
life({bond:60});start();go('gate','run');go('gate','rice');until(8);go('valley','rice');go('valley','naruto');go('valley','climb');go('valley','between');finish();assert.equal(past().end,'home');
life();start();until(8);go('valley','climb');const h0=S.health;go('valley','between');assert(S.health<=h0-30);finish();assert.equal(past().end,'gone');
// 7. He goes, and takes something with him: one ending for each thing you can carry.
for(const [it,went,re] of [['can',1,/rose of a watering can/],['rice',0,/breakfast/],['rope',0,/clothes peg/]]){life({went,bond:20});start();go('gate','run');go('gate',it);until(9);go('valley',it);go('valley','climb');go('valley','give');finish();assert.equal(past().end,'took',it);assert.match(text(),re);assert.equal(flag('item'),it);}
life();start();go('gate','run');go('gate','rope');until(9);go('valley','climb');go('valley','give');finish();assert.equal(past().end,'gone','not if nothing holds him');
life();start();until(9);assert(!offered('valley','give')&&!offered('valley','can'));go('valley','climb');assert(!offered('valley','give'));go('valley','watch');finish();
life({level:8,rank:'genin'});start();until(9);go('valley','climb');assert(!C.choices('valley').find(c=>c.id==='fight').ok);go('valley','ask');finish();assert.equal(past().end,'gone');
life();start();until(9);go('valley','climb');go('valley','fight','lose');finish();assert.equal(past().end,'gone');
// 8. The barrel: every way.
for(const [c,v] of [['why'],['roll'],['roll','lose']]){life();start();until(1);go('barrel','creep');go('barrel',c,v);until(8);assert.match(C.scene('valley').text,c==='roll'&&!v?/You ROLLED me/:/With the barrel/);finish();}
for(const [c,v] of [['creep','lose'],['strap'],['fight'],['fight','lose']]){life();start();until(1);go('barrel',c,v);assert.equal(route('barrel').st,'done');finish();}
life();start();until(1);go('barrel','creep');assert(!C.choose('barrel','lid').ok,'you don’t know that seal');
// 9. Everybody who stays behind, and every way of staying with them.
const down=()=>[CHO,NEJ,KIB,SHI].filter(id=>W.actorStatus(id).state==='injured');
for(const [r,t,id,list] of [['choji',3,CHO,['arrow','together','together!','go']],['web',4,NEJ,['back','threads','threads!','go']],['ravine',5,KIB,['quarrel','quarrel!','dog','go']],['flute',6,SHI,['sing','finger','fight','fight!','go']]])for(const c of list){
  life();start();until(t);go(r,c.replace('!',''),c.endsWith('!')?'lose':'win');finish();assert.equal(down().includes(id),c==='go',r+'/'+c);assert.equal(down().length,c==='go'?4:3);}
life();start();go('gate','run');go('gate','rope');until(5);assert(offered('ravine','rope'));go('ravine','rope');finish();assert(!down().includes(KIB));
// 10. Turning round. Whoever stops for the others is not there when it is decided; and it is counted.
for(const c of ['carry','smoke']){life();start();until(7);go('back',c);go('back',c==='carry'?'count':'up');finish();assert(flag('kept'));assert.equal(!!flag('all'),c==='carry');assert.match(text(),/You turned round/);}
life();start();until(7);assert(!C.choose('back','medic').ok);finish();
// 11. The boy in the grass: with his flower, without it, and in a life in which somebody has already cured him.
life({mem:{orochimaru:'flowername'}});start();until(6);go('grass','why');go('grass','flower');finish();assert.equal(flag('kim'),'sat');assert(dead(KIM));assert.match(text(),/camellia/);
for(const [c,v] of [['first'],['first','lose'],['others'],['fight'],['fight','lose']]){life();start();until(6);assert(!offered('grass','flower'));go('grass',c,v);finish();assert(dead(KIM));}
life();ev("stSave('"+KIM+"')");start();until(6);assert.equal(route('grass').st,'locked');finish();assert(!dead(KIM));assert(!/white hair|boy in the grass/.test(text()));
// 12. The whistle that everybody practised with Naruto; and Neji, who has got his own chapter about that sort of forest.
life({mem:{naruto_uzumaki:'signal'}});start();until(8);go('valley','whistle');go('valley','climb');finish();life();start();until(8);assert(!offered('valley','whistle'));
life({mem:{neji_hyuga:'x'}});start();until(4);assert.equal(route('web').st,'locked');assert(!/Neji/.test(A().log.map(l=>l.x).join(' ')));finish();assert(!/Neji/.test(text()));assert(!down().includes(NEJ));
{const d=Q.getQuest('canon-neji_hyuga-8'),s=Q.liveScene(d,{sceneId:d.scenes[0].id,branchLog:[]},S);assert.match(s.prompt,/cart with medicine/);assert(!/fetch him back/.test(s.prompt));}
// 13. Whoever isn't there isn't there.
for(const [id,re] of [[NAR,/Naruto/],[SHI,/Shikamaru/],[CHO,/Chōji/],[KIB,/Kiba/],[NEJ,/Neji/],[LEE,/Lee/],[GAA,/Gaara/],[TEM,/Temari/],[KAN,/Kankurō/]]){life();kill(id);start();const seen=()=>C.html().replace(/<[^>]*>/g,' ')+C.routes().filter(r=>r.st==='open').map(r=>C.scene(r.id).text).join(' ');
  while(A()){if(id!==SHI)assert(!re.test(A().log.map(l=>l.x).join(' ')),id+' in the log at '+A().t);for(const r of C.routes())if(r.st==='open'){const s=C.scene(r.id);assert(s.who!==id);if(r.id!=='grass'||id!==KIM)assert(!re.test(s.text),r.id+' '+id+': '+s.text.match(re));}C.wait();}
  assert(past());assert(!re.test(text()),id+': '+text());}
life();kill(NAR,SHI,CHO,KIB,NEJ,LEE,GAA,TEM,KAN);start();go('gate','run');go('gate','rice');until(9);go('valley','climb');go('valley','ask');finish();assert.match(text(),/came home/);
for(const o of [{rank:'kage',by:40},{rank:'jonin',by:45}]){life(o);assert(!/undefined/.test(C.defs.farbank.intro({f:{},up:()=>true})));start();finish();}
// 14. Afterwards.
const ready=()=>Q.allQuests().filter(d=>/^AFT-FAR-/.test(d.id)&&Q.eligibility(d,S).ok).map(d=>d.id).sort().join();
function playAll(id){const base=JSON.stringify(S),d=Q.allQuests().find(q=>q.id===id);
  for(let k=0;k<2;k++)for(let j=0;j<2;j++){ev('S=JSON.parse('+JSON.stringify(base)+')');S=G.state();assert(Q.accept(id,S).ok,id);
    const one=Q.liveScene(d,S.quests.active[id],S);assert(Q.choose(id,one.choices[k].id,S).ok);const two=Q.liveScene(d,S.quests.active[id],S),r=Q.choose(id,two.choices[j].id,S);assert(r.ok&&r.completed,id);}ev('S=JSON.parse('+JSON.stringify(base)+')');S=G.state();}
life();start();finish();S.age++;assert.equal(ready(),'AFT-FAR-SCARF,AFT-FAR-WARD');ready().split(',').forEach(playAll);
life();start();until(3);go('choji','arrow');until(9);go('valley','climb');go('valley','fight');finish();S.age++;assert.equal(ready(),'AFT-FAR-PORCH,AFT-FAR-WARD');playAll('AFT-FAR-PORCH');
life({bond:20});start();go('gate','run');go('gate','rice');until(9);go('valley','rice');go('valley','climb');go('valley','give');finish();S.age++;assert.match(ready(),/AFT-FAR-POST/);playAll('AFT-FAR-POST');
// 15. Same save, same day.
life();start();const snap=JSON.stringify(S),run=()=>{ev('S=JSON.parse('+JSON.stringify(snap)+')');S=G.state();C.choose('gate','run');C.choose('gate','rice');finish();return JSON.stringify([past(),S.ryo,S.health]);};assert.equal(run(),run());
{let i=0;const w=WALK('farbank',o=>{const went=i%3===0;return life(Object.assign(o,{went,by:Math.min(o.by,64),mem:[{},{orochimaru:'flowername'},{naruto_uzumaki:'signal'},{neji_hyuga:'x'}][i%4],bond:[0,60,70,20][i++%4]}));},['nara','uchiha','senju'],['konoha'],420,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 for(const e of ['gone','caught','took'])assert(w.ends.includes(e),e+' can happen');
 console.log('Year 76 passed: four endings, the book that leads into it, the barrel, the four clearings, the boy in the grass, the way back, absent people, four follow-ups, replay and '+count()+' random days. Endings: '+w.ends.join(', '));}
