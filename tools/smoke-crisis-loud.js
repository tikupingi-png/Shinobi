// Year 78: Look, hm. A clay sparrow, a meeting about gravel, a pair of glasses, and the biggest one of all. Same headless harness as smoke-crisis-kettle.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const ON='char_onoki_tsuchikage',DEI='char_deidara',SAS='char_sasuke_uchiha',BOOK='canon-onoki_tsuchikage';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||56,v=o.village||'iwa';
  G.newLife({name:'Test',by,clan:o.clan?'clan_'+o.clan:'clanless',village:'village_'+v,sex:'f'});
  S=G.state();S.age=78-by;S.rank=o.rank||'genin';S.health=100;S.level=o.level||30;S.rep=80;S.nature=o.nature||'earth';S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(const k of (o.mem||'').split(' ').filter(Boolean))S.ledger.flags['story.'+BOOK+'.'+k]=true;
  for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:77};if(o.bond)S.npc[ON]={met:1,rel:o.bond,mt:{how:'x',y:60}};return S;}
const start=()=>assert(C.start('loud'),'the event starts'),past=()=>C.past('loud'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()?.id==='loud'&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'it is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['loud.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c);
const kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:70,cause:'x',killer:'world'}));


// 1. It comes in its year, in every life in Iwa, and only once.
for(let i=0;i<20;i++){life({rank:['student','genin','chunin','jonin'][i%4],by:i%4?56:69});S.age--;if(i%5===0)W.setStatus(ON,'injured',{until:78,why:'x'});ev('ageUp()');if(!S.alive||dead(DEI)&&!A())continue;assert.equal(A()?.id,'loud','it comes in every life '+i);finish();assert(!C.start('loud'),'once');}
// 2. Left alone it goes as it is written.
life();start();finish();assert.equal(past().end,'late',text());assert(dead(DEI));assert(flag('played')&&!flag('seen')&&!flag('boy'));assert(/What was that/.test(text())&&/bent over like a hairpin/.test(text()));
// 3. Where it doesn't come, and two worlds in which nothing goes bang.
life({village:'konoha'});assert(!C.start('loud'));life({by:74});assert(!C.start('loud'),'too small');for(const id of [ON,DEI]){life();kill(id);assert(!C.start('loud'),id);}
for(const w of ['clay','calm']){life();if(w==='clay')W.setFlag('clay.home',true);else((S.arc??={}).f??={}).yahiko=1;C.start('loud');assert(!A(),'nothing to do');assert(!dead(DEI));S.age+=3;assert(W.actorStatus(DEI).available,'and he goes on living '+w);}
// 4. Too late: off at dusk, or without the wind.
life();start();until(2);go('desk','gravel');go('desk','laugh');finish();assert.equal(past().end,'late',text());assert(/You were still in the air/.test(text())&&/forty times as much/.test(text()));
// 5. With glasses on: he looks, and he says it.
const west=()=>{let n=0;while(route('field').st!=='open'){assert(A()&&n++<9,'one gets there');C.wait();}};
for(const [a,b,c] of [['read','tell','stone'],['say','carry','socks'],['read','tell','socks']]){life();start();go('desk',a);go('desk','glasses');go('sky',b);go('sky','practise');west();go('field','call');go('field',c);go('field','see');finish();assert.equal(past().end,'up',a+b+c+text());assert(flag('boy')&&flag('seen')&&!dead(DEI));assert(/two big ears/.test(text()));S.age+=4;assert(W.actorStatus(DEI).available,'he goes on living');assert(ev("cloakOff('char_deidara')"),'and nobody comes to fetch him any more');}
life();start();go('desk','read');go('desk','glasses','lose');go('sky','tell');west();go('field','drag');go('field','stone');go('field','see');finish();assert.equal(past().end,'up');
// 6. Without them: up with it, or three people on a bench that isn't there.
life();start();go('desk','say');go('desk','laugh');go('sky','tell');go('sky','practise');west();go('field','call');assert(offered('field','laugh'));go('field','laugh');assert(!offered('field','see'));go('field','throw');finish();assert.equal(past().end,'up',text());
life();start();go('desk','read');go('desk','crate');go('sky','tell');west();go('field','drag');assert(!offered('field','laugh'));go('field','stone');assert(!offered('field','throw'),'he does not know what to say yet');go('field','stay');finish();assert.equal(past().end,'looked',text());assert(dead(DEI)&&flag('seen')&&!flag('boy'));assert(/it had wings/.test(text()));
// One gets there, but it goes off before the third sentence.
life();start();go('desk','read');go('desk','crate');go('sky','tell');west();go('field','drag');finish();assert.equal(past().end,'looked',text());
// 7. The fights on the way, and the one with the red eyes.
for(const v of ['win','lose']){life({level:70,rank:'jonin'});start();go('desk','read');go('desk','crate');go('sky','patrol',v);go('sky','fast',v);west();go('field','between',v);if(A())go('field','stone');finish();}
life();kill(SAS);start();go('desk','read');go('desk','crate');go('sky','tell');west();go('field','drag');finish();
// 8. A child comes along on his back.
life({by:69,rank:'student',level:3});start();go('desk','read');go('desk','glasses');assert(!offered('sky','patrol'));go('sky','tell');go('sky','practise');west();assert(!offered('field','between'));go('field','call');go('field','socks');go('field','see');finish();assert.equal(past().end,'up',text());assert(/keep the map/.test(text()));
// 9. What the book teaches.
life();start();assert(!offered('desk','heavy'));finish();life({mem:'sothatitdoesntrubhim'});start();go('desk','heavy');finish();
// 10. The event closes the eighth chapter, and the last one knows how it went.
Q.registerPack(BOOK,JSON.parse(fs.readFileSync(path.join(APP,'quests/story-onoki_tsuchikage.json'))));
for(const win of [0,1]){life({read:7,bond:40});start();if(win){go('desk','read');go('desk','glasses');go('sky','tell');west();go('field','call');go('field','stone');go('field','see');}finish();Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-8'].status,'completed');S.age=94-S.by;S.quests.resolved[BOOK+'-9']=S.quests.resolved[BOOK+'-10']={status:'completed',year:82};const r=Q.accept(BOOK+'-11',S);assert(r.ok,win+' '+r.reason);const v=Q.liveScene(Q.getQuest(BOOK+'-11'),S.quests.active[BOOK+'-11'],S);assert.equal(/SUNDAYS ONLY/.test(v.prompt),!!win);}
// 11. Saving and loading in the middle changes nothing.
life();start();go('desk','say');{const a=JSON.stringify(S.crisis);assert.equal(JSON.stringify(JSON.parse(JSON.stringify(S)).crisis),a);}finish();
// 12. Random days.
{const L=['','sothatitdoesntrubhim','hewastryingtobebent asparrowonfoot'];let i=0;const w=WALK('loud',o=>{const k=i++;return life(Object.assign(o,{mem:L[k%3],by:k%5?56:69,rank:k%5?['genin','chunin','jonin'][k%3]:'student'}));},[null,'kamizuru'],['iwa'],240,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 console.log('Year 78 passed: three ways it can end, the desk, the glasses, the sky, the clearing, a child with the map, two quiet worlds and '+count()+' random days. Endings: '+w.ends.join(', '));}
