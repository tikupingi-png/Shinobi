// Year 70, the night of the Uchiha: every role, every end, and what it leaves behind. Same headless harness as smoke-crisis.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const FU='char_fugaku_uchiha',MI='char_mikoto_uchiha',SH='char_shisui_uchiha',IT='char_itachi_uchiha',IZ='char_izumi_uchiha',SA='char_sasuke_uchiha',DA='char_danzo_shimura',HO='char_homura_mitokado';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};

function life(o){o=o||{};
  G.newLife({name:'Test',by:o.by||45,clan:'clan_'+(o.clan||'nara'),village:'village_'+(o.village||'konoha'),sex:o.sex||'f'});
  S=G.state();S.age=70-(o.by||45);S.rank=o.rank||'jonin';S.health=100;S.level=o.level||50;S.rep=o.rep==null?80:o.rep;S.anbu=o.anbu?{rank:1}:null;S.posts=[];S.ledger=null;
  ev('stS(); p4ensure(S)');W.ensure(S);return S;}
const start=()=>assert(C.start('massacre'),'the event starts'),past=()=>C.past('massacre');
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);deeds[r+'/'+c]=1;return x;}
function until(t){while(C.active()&&C.active().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'the night is recorded');}
function load(s){ev('S=JSON.parse('+JSON.stringify(s)+')');S=G.state();}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['massacre.'+k];
const text=()=>past().text.join(' ');

// 1. The event replaces the ordinary year, freezes the clock and runs once.
life({clan:'uchiha',by:45});S.age--;ev('ageUp()');assert.equal(C.active()?.id,'massacre');assert(C.html().includes('The last ordinary evening'));
{const a=S.age;ev('ageUp()');assert.equal(S.age,a,'the year stands still');assert(!ev('useAction()'));}
finish();assert.equal(past().end,'massacre');assert(!C.start('massacre'),'never twice');
// 2. Left alone it ends as history tells it, and nobody blames the player.
for(const id of [FU,MI,IZ]){assert(dead(id),id);assert.equal(W.getDeath(id).killer,IT,JSON.stringify(W.getDeath(id)));}
assert(!dead(SA)&&!dead(IT));assert(S.trauma>=90,'an Uchiha carries that night');assert.equal(flag('occurred'),true);
// 3. An Uchiha player's parents die with the clan, unless somebody gets them out.
life({clan:'uchiha'});S.family=[{role:'Father',name:'Ren Uchiha',rel:60,alive:true,age:50},{role:'Mother',name:'Emi Uchiha',rel:60,alive:true,age:48}];start();
let snap=JSON.stringify(S);finish();assert(S.family.every(f=>!f.alive));assert(text().includes('Ren and Emi'));
load(snap);until(1);go('own','now');finish();assert(S.family.every(f=>f.alive),'warned in time');assert(S.trauma<90);
// 4. Who may take part.
life({village:'suna'});assert(!C.start('massacre'));life({by:66});assert(!C.start('massacre'));
life({by:62,rank:'student',level:3,rep:0});start();for(const r of ['shrine','office','gate','own'])assert.notEqual((until(1),route(r).st),'open',r);assert.equal(route('fan').st,'open');
go('fan','tease');go('fan','eat');assert(!C.choices('fan').some(c=>c.id==='night'),'a child does not negotiate a coup');go('fan','small');until(3);go('homes','mikoto');finish();
// 5. History already changed: an ordinary night, and people live on.
for(const set of [()=>S.arc.prev[70]=1,()=>W.setFlag('world.uchiha_accord',true),()=>S.arc.f.uchihaSafe=1]){
  life();set();start();assert(!C.active());assert.equal(past().end,'prevented');assert(S.arc.prev[70]);S.age++;for(const id of [FU,MI,IZ])assert(W.actorStatus(id).available,id);assert(dead(SH),'Shisui is not brought back by it');}
life();W.setStatus(IT,'missing',{until:75});W.setStatus(DA,'missing',{until:75});start();assert.equal(past().end,'prevented','nobody left to carry it out');
life();W.recordDeath(FU,{year:69,cause:'prior event',killer:'x'});W.setFlag('world.uchiha_accord',true);start();assert(dead(FU),'the dead stay dead');
// 6. The hard way to peace: Fugaku's word, the Hokage's word, and Itachi in time.
life({clan:'uchiha'});start();go('fan','wait');go('fan','eat');go('fan','night');assert.notEqual(route('word').st,'open','not without the second paper');
go('office','kids');go('office','letter');
assert(C.active().f.recall);go('word','home');assert.equal(past().end,'accord');assert(S.arc.prev[70]&&S.arc.f.uchihaSafe&&S.ledger.flags['world.uchiha_accord']);
{const p=S.ryo;load(JSON.stringify(S));assert(!C.start('massacre'));assert.equal(S.ryo,p);S.age++;for(const id of [FU,MI,IZ,IT])assert(W.actorStatus(id).available);}
// paper does not stop it once it has begun
life({clan:'uchiha'});start();go('fan','wait');go('fan','eat');go('fan','night');until(4);go('office','kids');go('office','letter');until(6);assert.equal(route('word').st,'locked');finish();assert(dead(FU));
life({clan:'uchiha'});start();go('shrine','names');go('shrine','cold');go('shrine','sign');assert(C.active().f.letter,'the clan can be won over under the shrine');finish();
// 7. The Hokage has the pen.
life({rank:'kage'});start();until(1);go('office','say');go('office','sign');finish();assert(flag('signed')&&flag('truth'));assert(text().includes('drawer'));
life({rank:'kage'});start();until(1);go('office','sorry');go('office','burn');assert(C.active().f.recall);finish();
// 8. A stranger is a stranger; a friend is not.
life({rep:0,rank:'chunin'});start();
go('cliff','sit');assert(!C.choices('cliff').find(c=>c.id==='nine'),'he does not open with a promise');go('cliff','street');assert(!C.choose('cliff','nine').ok,'no trust, no time');
until(6);assert(!C.choose('homes','face').ok);finish();
life();S.npc[IT]={met:1,rel:60};start();go('cliff','dango');go('cliff','who');go('cliff','nine');assert(C.active().f.delay);until(6);assert(!C.active().log.some(l=>/first lamp goes out/.test(l.x)),'he waits until nine');until(7);assert(C.active().log.some(l=>/first lamp goes out/.test(l.x)));finish();
// 9. Individual people can be saved, each by a deed of their own.
life();start();go('fan','show');go('fan','photos');go('fan','father');until(5);go('izumi','what');go('izumi','true');go('house','kneel');go('house','go');finish();
for(const id of [FU,MI,IZ]){assert(!dead(id),id);assert(S.ledger.savedCanon['canon_death_'+id.slice(5)].saved);}
S.age+=3;for(const id of [FU,MI,IZ])assert(W.actorStatus(id).available,'still alive later: '+id);
life();start();go('fan','show');go('fan','eat');go('fan','father');until(6);go('house','sasuke');go('house','mother');finish();assert(dead(FU)&&!dead(MI));
life();start();go('fan','show');go('fan','eat');until(6);go('house','sasuke');go('house','words');finish();assert(dead(FU)&&dead(MI)&&flag('words'));
life();start();go('fan','show');until(7);go('sasuke','again');go('sasuke','care');finish();assert(flag('sasuke_spared')&&flag('care'));
// 10. Evacuation makes another ending.
life();start();go('fan','show');go('fan','photos');until(3);go('homes','mikoto');go('homes','hatch');go('homes','lure');finish();assert.equal(past().end,'refuge');assert(flag('survivors'));
// 11. Missing people are not on stage.
for(const st of ['missing','captive','injured']){life();W.setStatus(IT,st,{until:71});start();assert.equal(route('cliff').st,'locked');finish();assert(!text().includes('Itachi'),text());assert.notEqual(W.getDeath(FU)?.killer,IT);}
life();W.setStatus(IT,'missing',{until:71});start();until(5);go('izumi','mother');go('izumi','live');finish();assert(!dead(IZ),'she can be stopped when others come');
life();ev("stSave('"+SH+"')");start();finish();assert(!dead(SH));
life();S.arc.f.obitoSaved=1;start();finish();assert(!text().includes('gatepost'));
life({clan:'uchiha'});W.setFlag('kyuubi.uchiha_cleared',true);start();go('shrine','fox');finish();
life({level:60});S.arc.f.obitoSaved=1;start();until(5);go('gate','root');finish();
life({clan:'uchiha',rank:'kage'});start();go('fan','wait');go('fan','eat');go('fan','night');go('office','say');go('office','letter');go('word','both');assert.equal(past().end,'accord');
// 12. Same save, same night. Failure has its price.
life({anbu:1,level:55});start();snap=JSON.stringify(S);
function replay(){load(snap);go('cliff','sit');go('cliff','wake');go('cliff','draw');until(6);C.choose('homes','truth');finish();return JSON.stringify([past(),S.ryo,S.health]);}
assert.equal(replay(),replay());load(snap);go('cliff','sit');go('cliff','wake');go('cliff','draw','lose');assert.equal(S.health,85);assert(!C.settle('win').ok);finish();
// 13. The stories afterwards belong to the history that really happened.
const Q=g.quests||g._QUESTS_API,ready=()=>Q.allQuests().filter(d=>/^AFT-UCH-/.test(d.id)&&Q.eligibility(d,S).ok).map(d=>d.id).sort().join();
function playAll(id){assert(Q.accept(id,S).ok,id);let n=0,r;do{const d=Q.allQuests().find(q=>q.id===id),p=(S.quests.active||{})[id],sc=d.scenes.find(x=>x.id===(p&&(p.scene||p.sceneId)))||d.scenes[n];r=null;for(const ch of sc.choices){r=Q.choose(id,ch.id,S);if(r.ok)break;}assert(r&&r.ok,id+' can be played: '+JSON.stringify(r));n++;}while(!r.completed&&n<6);assert(r.completed,id);assert(!ready().includes(id),'once');}
life();start();finish();assert.equal(ready(),'AFT-UCH-TABLE');playAll('AFT-UCH-TABLE');
life();start();go('fan','show');go('fan','photos');until(3);go('homes','mikoto');go('homes','hatch');finish();assert.equal(ready(),'AFT-UCH-RIVER,AFT-UCH-TABLE');playAll('AFT-UCH-RIVER');
life({clan:'uchiha',rank:'kage'});start();go('fan','wait');go('fan','eat');go('fan','night');go('office','say');go('office','letter');go('word','home');assert.equal(ready(),'AFT-UCH-BENCH');playAll('AFT-UCH-BENCH');
// 14. His order names every Uchiha, and only them. You can fight it, flee it, or leave in time; those he loves he crosses off himself.
const uch=o=>{life(Object.assign({clan:'uchiha'},o));S.kg={};S.family=[];S.npc={};start();};
for(const c of ['fight','run'])for(const v of ['win','lose']){uch();until(8);assert.equal(route('mark').st,'open');assert(C.routes().every(r=>r.id==='mark'||r.st!=='open'),'he does not let you past');
  go('mark',c,v);assert.equal(S.alive,v==='win',c+' '+v);if(S.alive)finish();else{assert(/^Killed by Itachi Uchiha/.test(S.cause),S.cause);assert(past(),'the night ends without you');}}
uch();until(8);C.wait();C.wait();assert(!S.alive,'he does not go away by himself');
for(const c of ['turn','row']){uch();until(4);go('away',c);finish();assert(S.alive);}
for(const v of ['win','lose']){uch();until(8);assert(!C.choices('mark').find(c=>c.id==='order').ok,'only if you know why');C.active().f.know=1;go('mark','order',v);assert.equal(S.alive,v==='win');}
uch({by:58,rank:'genin',level:5});until(8);go('mark','hide');finish();assert(S.alive);
uch();S.npc[IT]={met:1,rel:60};until(8);assert.notEqual(route('mark').st,'open','a friend is not on his list');finish();assert(S.alive);
uch();go('cliff','sit');go('cliff','wake');go('cliff','draw','lose');assert(!S.alive);
uch();go('cliff','sit');go('cliff','wake');C.choose('cliff','draw','win');until(8);assert.notEqual(route('mark').st,'open','a beaten man does not come');finish();assert(S.alive);
life({clan:'nara'});start();until(8);assert.notEqual(route('mark').st,'open','nobody else is on it');finish();assert(S.alive);
life({clan:'nara'});start();go('cliff','sit');go('cliff','wake');go('cliff','draw','lose');assert(S.alive);finish();
uch();ev('eyS()').arm=1;until(8);C.choose('mark','fight','lose');assert(S.alive,'Izanagi turns this death into a dream');assert(C.active(),'and the night goes on');finish();
// 15. The two deeds that need a craft.
const learn=k=>assert(ev("D.clans.some(function(c){return clanNodes(c.id).some(function(n){S.learned[n.id]=1;if(CRISIS.skill('"+k+"'))return true;delete S.learned[n.id];});})"),k);
life();learn('medic');start();until(6);C.active().m.safe=50;go('landing','heal');finish();
life();learn('seal');start();until(5);go('gate','seal');finish();
// 16. The night remembers Itachi's book. Without a memory nothing of it can be seen; with it, the night plays differently.
const BOOK='canon-itachi_uchiha',book=(o,...k)=>{life(o);S.quests=S.quests||{};(g._QUESTS_API||g.quests).ensure(S);(S.quests.stories??={})[BOOK]=Object.fromEntries(k.map(x=>[x,true]));k.forEach(x=>W.setFlag('story.'+BOOK+'.'+x,true));start();};
const offered=(r,c)=>(C.choices(r)||[]).find(x=>x.id===c),logs=re=>C.active().log.some(l=>re.test(l.x)),odds=(r,c)=>offered(r,c).odds;
{ // nobody who has not read it is shown a door they cannot open
  life();start();assert(!logs(/shoe shop|goodbye|back room/));go('fan','show');go('fan','eat');assert(!offered('fan','thief'));go('cliff','sit');go('cliff','street');for(const c of ['saved'])assert(!offered('cliff',c));until(4);assert.notEqual(route('cedar').st,'open');finish();}
// the word: he says no to one part of it, and waits
book({},'word','savedno');go('cliff','sit');go('cliff','street');assert(/saving something/.test(ev("CRISIS.defs.massacre.routes.find(r=>r.id==='cliff').stages[2].ch.find(c=>c.id==='saved').t()")));
{const before=C.active().m.safe;go('cliff','saved');assert(C.active().f.delay&&C.active().f.no&&C.active().m.safe>=before+15);}until(6);assert(!logs(/first lamp goes out/));finish();
book({},'word');go('cliff','sit');go('cliff','street');go('cliff','saved','lose');assert(!C.active().f.delay&&C.active().f.know);finish();
// the foot: he hides where the right person can find him, and nobody else
for(const c of ['stay','kids']){book({rep:0,rank:'chunin'},'foot','hisshoes');until(4);assert.equal(route('cedar').st,'open');assert.notEqual(route('cliff').st,'open','he is in one place at a time');
  C.active().cur='cedar';assert(/you bought him/.test(C.scene('cedar').text));go('cedar',c==='stay'?'found':'climb');const m=C.active().m.safe;go('cedar',c);if(c==='stay'){assert(C.active().f.delay);until(6);assert(!logs(/first lamp goes out/));}else assert(C.active().m.safe>=m+20);finish();
  assert(/pair of sandals/.test(text()),'he took them off before he went in');}
book({},'foot');W.setStatus(IT,'missing',{until:75});until(4);assert.notEqual(route('cedar').st,'open');finish();
// what a careful reader has understood; one or two signs are not enough
book({},'shoes','packing');assert(!C.active().f.know);finish();
book({},'shoes','packing','children');assert(C.active().f.know&&C.active().f.asked&&logs(/saying goodbye/));finish();assert(flag('truth'));
// the sandal on the table, the night of the spoons, and the word on the roof: another way to the same peace
book({by:45,rank:'jonin'},'shoes','laugh','word');go('fan','wait');go('fan','eat');assert(odds('fan','thief')>=odds('fan','father')||odds('fan','thief')>0.5);go('fan','thief');assert(C.active().f.letter);
go('office','kids');go('office','shoes');assert(C.active().f.recall);go('word','no');assert.equal(past().end,'accord');assert(/But I still like you/.test(text())&&/five boxes/.test(text()));
book({},'shoes');until(1);go('office','kids');go('office','shoes','lose');assert(!C.active().f.recall);finish();
book({},'laugh');go('fan','wait');go('fan','eat');go('fan','thief','lose');assert(!C.active().f.letter);finish();
// the key opens the gate; the reminder of the wood holds Izumi back; Fugaku gets up more easily
book({},'key','carriedhome');until(3);go('homes','drill');go('homes','key');assert(C.active().f.open);until(5);go('izumi','is');go('izumi','seek');finish();assert(!dead(IZ));
life();S.npc[FU]={met:1,rel:60};start();until(6);go('house','why');const hard=odds('house','go');finish();
book({},'laugh');S.npc[FU]={met:1,rel:60};until(6);go('house','kneel');assert(offered('house','go').ok&&odds('house','go')>hard+0.1);go('house','go');finish();assert(!dead(FU));
// his left side: the same fight, but you know him
{const f=()=>ev("CRISIS.defs.massacre.routes.find(r=>r.id==='mark').stages[0].ch[0].fight"),h=()=>ev("CRISIS.defs.massacre.routes.find(r=>r.id==='house').stages[1].ch.find(c=>c.id==='stand').fight");
 life();start();assert.equal(f().lv,72);assert.equal(f().adj,0);assert.equal(h().lv,78);assert.equal(h().adj,4);finish();
 book({},'left');assert.equal(f().lv,56);assert.equal(f().adj,-12);go('cliff','sit');go('cliff','street');assert(/from his left/.test(ev("CRISIS.defs.massacre.routes.find(r=>r.id==='cliff').stages[2].ch.find(c=>c.id==='draw').t({})")));finish();}
// two fingers, a print in the wall, and a place on a porch
book({},'tap','hands');until(7);go('sasuke','tap');assert(C.active().f.sa_spared);go('sasuke','print');finish();assert(flag('sasuke_spared')&&/three hands/.test(text()));
book({},'dream');go('cliff','sit');go('cliff','street');assert(/warm porch/.test(C.choose('cliff','draw','lose').text));assert(S.alive);finish();
book({clan:'uchiha'},'dream');S.kg={};S.family=[];S.npc={};until(8);assert.equal(route('mark').st,'open','the book alone does not cross you off his list');assert(/warm porch/.test(C.choose('mark','fight','lose').text));assert(!S.alive);
book({},'almost');assert(C.active().m.wait>=30);finish();
// the event closes the book, and one box waits for the autumn
book({},'shoes');S.quests.resolved[BOOK+'-9']={status:'completed',year:69,age:24};finish();(g._QUESTS_API||g.quests).ensure(S);assert.equal(S.quests.resolved[BOOK+'-10'].endingId,'massacre');assert(!ready().includes('SHOES'),'not before autumn');
S.age++;assert(ready().includes('AFT-UCH-SHOES'));playAll('AFT-UCH-SHOES');
// 17. The night remembers Fugaku's book as well: "You're under arrest", said to the people he never managed to say it to.
const FBOOK='canon-fugaku_uchiha',fbook=(o,...k)=>{life(o);S.quests=S.quests||{};(g._QUESTS_API||g.quests).ensure(S);(S.quests.stories??={})[FBOOK]=Object.fromEntries(k.map(x=>[x,true]));k.forEach(x=>W.setFlag('story.'+FBOOK+'.'+x,true));start();};
{ // without the book none of it is there
  life();start();assert(!C.active().f.hatch&&!logs(/well-polished|good evening to a policeman/));go('fan','show');go('fan','eat');assert(!offered('fan','statement'));go('cliff','sit');go('cliff','street');assert(!offered('cliff','arrest'));until(3);
  for(const c of ['voice'])assert(!offered('homes',c));go('homes','drill');assert(!offered('homes','sparrow'));until(6);assert(!offered('house','eyes'));go('house','kneel');assert(!offered('house','arrest'));until(7);C.active().f.sasuke=1;assert(!offered('sasuke','order'));finish();assert(!/handcuffs/.test(text()));}
// his own confession, kept for a year, is the clan's word; his failure does not close the other ways
fbook({},'statement');go('fan','show');go('fan','eat');go('fan','statement');assert(C.active().f.letter&&C.active().m.wait>=50);go('office','kids');go('office','letter');go('word','both');assert.equal(past().end,'accord');
fbook({},'statement');go('fan','show');go('fan','eat');go('fan','statement','lose');assert(!C.active().f.letter&&C.active().f.fu_father);finish();
fbook({},'nearlypeace');assert(C.active().m.wait>=30&&logs(/good evening to a policeman/));finish();
// Itachi has always known what was behind his father's back
fbook({},'lightson');go('cliff','sit');go('cliff','street');{const m=C.active().m.safe;go('cliff','arrest');assert(C.active().f.delay&&C.active().f.know&&C.active().m.safe>=m+10);}until(6);assert(!logs(/first lamp goes out/));finish();
fbook({},'lightson');go('cliff','sit');go('cliff','street');go('cliff','arrest','lose');assert(!C.active().f.delay);finish();
// the voice empties a street, the boy from the roof finds the loose board, and you know the third lamp
fbook({},'bellow','sparrow','hatch');assert(C.active().f.hatch&&logs(/well-polished/));until(3);{const m=C.active().m.safe;go('homes','voice');assert(C.active().m.safe>=m+34);go('homes','sparrow');assert(C.active().f.open);}finish();assert.equal(past().end,'refuge');
fbook({clan:'nara'},'hatch');until(3);go('homes','drill');go('homes','hatch');finish();
// he has never resisted an arrest
for(const [k,dead2] of [[['warmcuffs'],0],[['warmcuffs','rightcharge'],0],[['suspect','lightson'],1]]){fbook({},...k,'blackwheel');S.npc[FU]={met:1,rel:60};until(6);go('house','eyes');assert(C.active().f.fu_father);
  assert(odds('house','arrest')>odds('house','go')+0.1,'he listens to his own language');go('house','arrest',dead2?'lose':'win');finish();assert.equal(dead(FU),!!dead2);assert.equal(dead(MI),!!dead2);
  assert.equal(/still warm/.test(text()),!!dead2);assert.equal(/arrested twice/.test(text()),!dead2);}
fbook({},'warmcuffs','rightcharge');S.npc[FU]={met:1,rel:60};until(6);go('house','kneel');assert.equal(ev("CRISIS.defs.massacre.routes.find(r=>r.id==='house').stages[1].ch.find(c=>c.id==='arrest').dc()"),22);finish();
fbook({},'warmcuffs');W.setStatus(IT,'missing',{until:75});finish();assert(!/still warm/.test(text()),'no step on the porch, no handcuffs');
// Sasuke has been waiting for that sentence all his life
fbook({rep:0,rank:'chunin'},'wanted');until(7);go('sasuke','order');assert(C.active().f.sa_spared);finish();assert(flag('sasuke_spared')&&/Cell Four/.test(text()));
assert(!ready().includes('CHARGES'),'not in the same year');S.age++;assert(ready().includes('AFT-UCH-CHARGES'));playAll('AFT-UCH-CHARGES');
fbook({},'wanted');W.setStatus(FU,'missing',{until:75});until(7);C.active().f.sasuke=1;assert(!offered('sasuke','order'),'not in the name of a man who is not there');finish();
// both books at once: neither hides the other, and one event closes both
life();S.quests=S.quests||{};(g._QUESTS_API||g.quests).ensure(S);S.quests.stories={[BOOK]:{word:true,laugh:true,tap:true,shoes:true},[FBOOK]:{lightson:true,statement:true,wanted:true,warmcuffs:true}};S.quests.resolved[BOOK+'-9']={status:'completed',year:69,age:24};S.quests.resolved[FBOOK+'-8']={status:'completed',year:68,age:23};start();
go('fan','show');go('fan','eat');for(const c of ['thief','statement'])assert(offered('fan',c).ok,c);go('cliff','sit');go('cliff','street');for(const c of ['saved','arrest'])assert(offered('cliff',c).ok,c);until(7);for(const c of ['tap','order'])assert(offered('sasuke',c).ok,c);finish();
(g._QUESTS_API||g.quests).ensure(S);for(const b of [BOOK,FBOOK])assert.equal(S.quests.resolved[b+'-10'].status,'completed',b);
fbook({},'lightson','statement');go('fan','show');go('fan','eat');go('fan','statement');go('office','kids');go('office','letter');go('word','both');assert(/furious/i.test(text()));
// The living witness cannot appear on the untouched calendar.
life();ev("stSave('char_shisui_uchiha')");start();go('ink','escort');go('ink','vouch');go('ink','expose');assert.equal(past().end,'accord');
life();start();go('ink','press');go('ink','call');go('ink','conceal');assert.equal(S.ledger.flags['uchiha.itachi'],'framed');
{const w=WALK('massacre',o=>life(o),['nara','uchiha'],['konoha'],300,deeds);assert.deepEqual(w.never.filter(k=>!/^(job|jar|rota)\//.test(k)),[] /* a stranger's three routes: every choice of them is played in smoke-crisis-reasons.js */,'every choice can really be reached');for(const e of ['massacre','refuge'])assert(w.ends.includes(e),e);}
console.log('Year 70 passed: roles, availability, peace, single rescues, refuge, blame, replay and '+count()+' random nights.');
