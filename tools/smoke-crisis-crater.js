// Year 79: the last night in the crater. Same headless harness as smoke-crisis-harbour.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C0=g.CRISIS,C=Object.assign({},C0,{start:id=>C0.start(id,1)}),ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const GUY='char_might_guy',NEJ='char_neji_hyuga',LEE='char_rock_lee',KAK='char_kakashi_hatake',GAA='char_gaara_kazekage',TSU='char_tsunade_senju',NAR='char_naruto_uzumaki',HIN='char_hinata_hyuga',BOOK='canon-might_guy';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||49,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:'clan_'+(o.clan||'nara'),village:'village_'+v,sex:'f'});
  S=G.state();S.age=79-by;S.rank=o.rank||'jonin';S.health=100;S.level=o.level||60;S.rep=80;S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;S.wars={};S.war4=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:78};if(o.bond)S.npc[GUY]={met:1,rel:o.bond,mt:{how:'x',y:60}};return S;}
const start=()=>assert(C.start('crater'),'the event starts'),past=()=>C.past('crater'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'the night is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['crt.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c);
const kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:78,cause:'x',killer:'world'}));

// 1. Left alone it goes as it is written: Neji dies, the eighth gate opens, Guy lives, his leg is gone.
life();start();finish();assert.equal(past().end,'leg',text());assert(dead(NEJ)&&!dead(GUY)&&flag('leg')&&!flag('walks')&&!flag('neji')&&flag('played'));
S.age+=6;assert(dead(NEJ)&&W.actorStatus(GUY).available);
// 2. Neji: four ways to save him, and each of them can fail except the one that hurts.
for(const [first,c] of [['back','turn'],['front','earth'],['front','take'],['front','degree']])for(const v of ['win','lose']){life();start();if(c==='degree')go('wall','blind');go('wall','genius');go('wall',first);go('wall',c,v);
  const ok=v==='win'||c==='take';assert.equal(!dead(NEJ),ok,c+' '+v);finish();assert.equal(!!flag('neji'),ok);assert(ok?/nothing planned for today/.test(text()):/carried Neji Hyūga home/.test(text()));S.age+=6;assert.equal(W.actorStatus(NEJ).available,ok,c+' and he grows old');}
life();start();go('wall','front');assert(!C.choose('wall','turn').ok);assert(!offered('wall','degree'));
// 3. The best night: both of them. It has to be fought for on the ridge first.
life({mem:'livewith duyrule geese losingcoin',bond:70});start();go('wall','back');go('wall','turn');go('kak','eye');go('mad','shadow');go('mad','duel');assert(A().m.mad<=45,A().m.mad);
go('guy','duy');go('guy','live');go('guy','ask');go('guy','seven');go('guy','both');finish();assert.equal(past().end,'walks',text());assert(flag('walks')&&flag('neji')&&!flag('leg'));
// ... and it can still go wrong at the last moment
life();start();until(2);go('kak','eye');until(4);go('mad','ash');go('mad','brother');go('guy','fold');assert(A().m.mad<=45,A().m.mad);go('guy','seven');go('guy','both','lose');finish();assert.equal(past().end,'leg');
life();start();until(4);go('guy','ask');assert(!C.choose('guy','seven').ok,'seven is not enough for a man who isn’t even out of breath');go('guy','go');until(9);go('guy','below','lose');finish();assert.equal(past().end,'leg');
// 4. Without Naruto somebody has to be there, and somebody has to be able to do something.
life();kill(NAR);start();finish();assert.equal(past().end,'burned');assert(dead(GUY)&&flag('burned'));
for(const [c,re] of [['tsu',/Tsunade was kneeling/],['girl',/three children with a stretcher/]]){life();kill(NAR);start();go('tent',c);until(4);go('guy','fold');go('guy','go');until(9);go('guy','below');finish();assert.equal(past().end,'leg');assert(re.test(text()),text());}
life();kill(NAR);start();go('tent','tsu');finish();assert.equal(past().end,'burned','nobody caught him');
life();start();until(6);go('tent','tsu');go('tent','him');finish();assert.equal(past().end,'burned','the last one who could have come was sent to somebody else');
life();start();go('tent','tsu');until(6);go('tent','send');finish();assert.equal(past().end,'leg');assert(/Naruto got there/.test(text()));
// 5. The boy with the bucket, the sand, and a flat hand.
life({mem:'livewith taughtrule'});start();until(1);go('lee','rule');go('lee','wait');go('lee','sand');until(4);go('guy','ask');go('guy','go');until(9);go('guy','sand');finish();assert.equal(past().end,'leg');
life();start();until(1);go('lee','with');go('lee','lift');go('kak','msg');until(4);go('guy','fold');go('guy','rps');assert(A().f.tie);until(9);go('guy','watch');finish();assert(flag('tie'));assert(/It was flat/.test(text()));
life();start();until(2);go('kak','come','lose');finish();life();start();until(2);go('kak','come');finish();
// 6. A beginner carries water; nobody lets them up the ridge.
life({rank:'genin',level:8,by:66});start();until(4);assert.equal(route('mad').st,'locked',JSON.stringify([route('mad').st,A().t,S.rank,S.level]));assert.equal(route('guy').st,'open');finish();
// 7. Whoever isn't there isn't there.
for(const id of [GUY,NEJ,LEE,KAK,GAA,TSU,NAR,HIN]){life();kill(id);start();for(let g=0;A()&&g<60;g++){for(const r of C.routes())if(r.st==='open'){const q=C.scene(r.id);assert(!/undefined/.test(q.text)&&q.who!==id,r.id);}const o=C.routes().find(r=>r.st==='open');const c=o&&C.choices(o.id).find(x=>x.ok);if(g%2&&c)C.choose(o.id,c.id,'win');else C.wait();}
  assert(past());const nm={[GUY]:/Guy/,[NEJ]:/Neji/,[LEE]:/Lee/,[KAK]:/Kakashi/,[TSU]:/Tsunade/,[NAR]:/Naruto/}[id];if(nm)assert(!nm.test(text()),id+': '+text());}
life();kill(GUY);start();finish();assert.equal(past().end,'others');
// 8. The event closes the eighth chapter for somebody who has read that far, and the ninth can be opened after it.
life({read:7,bond:60});start();finish();Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-8'].status,'completed');Q.registerPack(BOOK,JSON.parse(fs.readFileSync(path.join(APP,'quests/story-might_guy.json'))));S.age++;assert(Q.accept(BOOK+'-9',S).ok);
life({read:7});kill(NAR);start();finish();Q.ensure(S);S.age++;assert(!Q.accept(BOOK+'-9',S).ok,'dead is dead');
// 9. When it comes: in the middle of the campaign, for people from every village, never without a war, and not on the run.
const due=()=>ev('CRATER.due()');life();assert(due());life({village:'kumo',clan:'yotsuki'});assert(due());life();S.wars.ww4={out:'prevented'};assert(!due());ev('CRATER.note()');S.age++;ev('CRATER.note()');assert.equal(past().end,'prevented');assert(!flag('leg'));S.age+=5;for(const id of g.AKA.GREATWAR)assert(W.actorStatus(id).available,id+' has nothing to die of');
life();S.rogue={active:true};assert(!due());life({by:69});assert(!due(),'ten years old');S.age++;ev('CRATER.note()');assert(flag('leg'),'it happened without them');
{life();ev("window.__q=[];queueModal=function(m){window.__q.push(m)}");g.SL_WAR_FOURTH.start({force:1});const pick=k=>{const m=g.__q.pop();assert(m,'a part of the campaign is waiting');(m.choices[k].fn||(()=>{}))();return m;};
 pick(0);pick(1);assert.match(g.__q.at(-1).tag,/Beat 3/);assert(!A());pick(1);assert.equal(A()?.id,'crater','the night comes after the third part');assert(!g.__q.some(m=>/Beat 4/.test(m.tag||'')));
 g.SL_WAR_FOURTH.resume();assert(!g.__q.some(m=>/Beat 4/.test(m.tag||'')),'the campaign waits');finish();assert(!g.__q.some(m=>/Beat 4/.test(m.tag||'')),'there is only one last night');assert(g.__q.some(m=>/5 of 5/.test(m.tag||'')),'then comes the peace');assert(S.war4.medal);}
// 10. Pain's day comes first: the war doesn't push itself in front of it.
{life({by:50});S.age--;ev('window.__q=[]');ev('ageUp()');if(A()){assert.equal(A().id,'pain');assert(!g.__q.some(m=>/Beat 1/.test(m.tag||'')));until(99);assert(g.__q.some(m=>/Beat 1/.test(m.tag||'')),'the war begins when that day is over');}else assert.fail('Pain comes in year 79');}
// 11. Afterwards.
const ready=()=>Q.allQuests().filter(d=>/^AFT-CRT-/.test(d.id)&&Q.eligibility(d,S).ok).map(d=>d.id).sort().join();
function playAll(id){const base=JSON.stringify(S),d=Q.allQuests().find(q=>q.id===id);let seen=0;
  for(let k=0;k<4;k++)for(let j=0;j<2;j++){ev('S=JSON.parse('+JSON.stringify(base)+')');S=G.state();assert(Q.accept(id,S).ok,id);
    const one=Q.liveScene(d,S.quests.active[id],S);if(k>=one.choices.length)continue;assert(Q.choose(id,one.choices[k].id,S).ok);
    const two=Q.liveScene(d,S.quests.active[id],S);assert(Q.choose(id,two.choices[j].id,S).completed,id);seen++;}
  assert.equal(seen,4,id);}
life();start();finish();S.age+=2;assert.equal(ready(),'AFT-CRT-LOG');playAll('AFT-CRT-LOG');
life();start();go('wall','front');go('wall','take');finish();S.age+=2;S.health=100;assert.equal(ready(),'AFT-CRT-FREE');playAll('AFT-CRT-FREE');
life();kill(NAR);start();finish();S.age+=2;assert.equal(ready(),'AFT-CRT-BOOK,AFT-CRT-LOG');playAll('AFT-CRT-BOOK');
// 11b. The man in the mask, if somebody said the right thing to him one winter. Never for somebody who really died, or who came home.
{const OB='char_obito_uchiha',book=m=>{Q.ensure(S);(S.quests.stories=S.quests.stories||{})['canon-obito_uchiha']=m;},M={steppedover:true,tookticket:true};
 const night=(m,f)=>{life();W.setStatus(OB,'missing',{until:79,lost:1});book(m);if(f)f();start();until(8);const g=!!A().f.guest;finish();return g;};
 assert(night(M));assert(!night({steppedover:true}));assert(!night({tookticket:true}));assert(!night(M,()=>W.recordDeath(OB,{year:70,cause:'test',source:'test'})));
 life();book(M);start();until(8);assert(!A().f.guest);finish();}
// 12. Random nights: nothing breaks, nobody absent speaks, every choice can really be reached.
{let i=0;const mems=['','livewith duyrule','geese taughtrule sawit','livewith losingcoin'];const w=WALK('crater',o=>life(Object.assign(o,{by:Math.min(o.by,66),read:[0,3,7][i++%3],mem:mems[i%4],bond:[0,60,70,20][i%4]})),['nara','uchiha','senju'],['konoha'],170,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 for(const e of ['leg','burned'])assert(w.ends.includes(e),e+' can happen'); // that he walks has to be earned: see 3
 console.log('Year 79 passed: four endings, Neji four ways, the ridge, the bucket, a flat hand, absent people, both sides of the campaign, the eighth chapter, three follow-ups and '+count()+' random nights. Endings: '+w.ends.join(', '));}
