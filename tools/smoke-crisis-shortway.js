// Year 64 in Konoha: the short way. The Hokage with a lantern, eleven people in the trees, and somebody right at the back. Same headless harness as smoke-crisis-mill.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const HI='char_hiruzen_sarutobi',DA='char_danzo_shimura',KA='char_kakashi_hatake',BOOK='canon-hiruzen_sarutobi';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||40,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:o.clan?'clan_'+o.clan:'clanless',village:'village_'+v,sex:'f'});
  S=G.state();S.age=64-by;S.rank=o.rank||'genin';S.health=100;S.level=o.level||30;S.rep=80;S.nature=o.nature||'wind';S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(const k of (o.mem||'').split(' ').filter(Boolean))S.ledger.flags['story.'+BOOK+'.'+k]=true;
  for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:63};if(o.bond)S.npc[HI]={met:1,rel:o.bond,mt:{how:'x',y:55}};return S;}
const kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:62,cause:'x',killer:'world'}));
const start=()=>assert(C.start('shortway'),'the event starts'),past=()=>C.past('shortway'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()?.id==='shortway'&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'it is recorded');}
const flag=k=>S.ledger.flags['shortway.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c&&!x.why),dead=id=>W.actorStatus(id).state==='dead',strong={level:70,rank:'jonin'};

// 1. It comes in its year, in every life in Konoha, and only once.
for(let i=0;i<20;i++){life({rank:['student','genin','chunin','jonin'][i%4],by:i%4?40:53});S.age--;if(i%5===0)W.setStatus(HI,'injured',{until:64,why:'x'});ev('ageUp()');if(!S.alive)continue;assert.equal(A()?.id,'shortway','it comes in every life '+i);finish();assert(!C.start('shortway'),'once');}
// 2. Left alone it fails, he knows it, and he says nothing.
life();start();finish();assert.equal(past().end,'known',text());assert(flag('played')&&!flag('said')&&!flag('off')&&!dead(HI)&&!dead(DA));assert(/the ones with sesame/.test(text())&&/He asked twice/.test(text()));
life();kill(KA);start();finish();assert.equal(past().end,'known');assert(/two hundred and six needles/.test(text()));
// 3. Where it doesn't come, and when nobody's waiting in the wood.
life({village:'suna'});assert(!C.start('shortway'));life({by:58});assert(!C.start('shortway'),'too small');life();kill(HI);assert(!C.start('shortway'));
for(const f of ['danzo','kage']){life();if(f==='danzo')kill(DA);else S.rank='kage';C.start('shortway');for(let g=0;A()&&g<3;g++)C.wait();assert.equal(past()?.end,'prevented',f);assert(flag('calm'));}
// 4. The first one, for once. He's got to doubt it before the owl calls.
life({mem:'acupwithadonit'});start();until(1);go('behind','cup');go('behind','off');finish();assert.equal(past().end,'off',text());assert(flag('off')&&/NOTHING/.test(text())&&!/needles lying/.test(text()));
life(strong);start();until(1);go('behind','fight','win');assert(offered('behind','off'));go('behind','off');finish();assert.equal(past().end,'off');
life();start();until(1);go('behind','say');assert(!offered('behind','off')&&!offered('behind','go'),'still too sure');go('behind','home');finish();assert.equal(past().end,'known');
// 5. They say it to each other: on the path, or on the steps.
life({mem:'fifteensteps heneversaidboth'});start();go('path','oath');until(4);go('behind','steps');assert(!offered('behind','off'),'too late for that');go('behind','go');finish();assert.equal(past().end,'said',text());assert(/in the brambles/.test(text()));
life({mem:'fifteensteps'});start();until(2);go('behind','steps');until(6);assert(offered('temple','tree'));go('temple','tree');finish();assert.equal(past().end,'said');
life();start();until(6);assert(!offered('temple','tree'));go('temple','light');finish();assert.equal(past().end,'known');
// 6. The eleven of them.
life({mem:'calledinforsupper'});start();go('boots','name');finish();assert.equal(past().end,'known');assert(/trying to remember something/.test(text())&&!flag('hurt'));
life();start();assert(!offered('boots','name'));go('boots','owl','win');finish();assert(!flag('hurt'));life(strong);start();go('boots','fight','win');finish();assert(!flag('hurt'));
// 7. Somebody's got to stand behind him.
for(const [c,v] of [['stand','win'],['polite'],['fight','win'],['fight','lose']]){life(strong);start();until(3);go('back',c,v);finish();assert.equal(past().end,'known',c);}
life();start();finish();assert(flag('hurt')&&/he says it’s the pipe/.test(text()));life();start();until(6);go('temple','ask','win');finish();assert(/one for cellars/.test(text()));
// 8. A child who ought to be in bed.
life({by:55,rank:'student',level:3});start();assert(!offered('boots','fight'));until(3);assert(!offered('back','fight'));finish();assert(/walk in your sleep/.test(text()));
// 9. The event closes the eighth chapter, and the next one knows how it went.
Q.registerPack(BOOK,JSON.parse(fs.readFileSync(path.join(APP,'quests/story-hiruzen_sarutobi.json'))));
for(const off of [0,1]){life({read:7,bond:40,mem:'acupwithadonit'});start();if(off){until(1);go('behind','cup');go('behind','off');}finish();S.crisis.active=null;Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-8'].status,'completed');S.age+=7;ev('stS(); p4ensure(S)');S.crisis.active=null;const r=Q.accept(BOOK+'-9',S);assert(r.ok,off+' '+r.reason);}
// 10. Saving and loading in the middle changes nothing.
life();start();go('path','long');{const a=JSON.stringify(S.crisis);assert.equal(JSON.stringify(JSON.parse(JSON.stringify(S)).crisis),a);}finish();
// 11. Random evenings.
{const M=['','acupwithadonit goodmorningtotherocks','calledinforsupper fifteensteps heneversaidboth'];let i=0;const w=WALK('shortway',o=>{const k=i++;return life(Object.assign(o,{mem:M[k%3],by:k%5?40:53,rank:k%5?['genin','chunin','jonin'][k%3]:'student'}));},[null,'nara'],['konoha'],400,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 console.log('Year 64 in Konoha passed: three ways it can end, an owl that is answered wrongly, a cup with a D on it, ninety-nine steps, nobody in the wood, a child with moss on its feet and '+count()+' random evenings. Endings: '+w.ends.join(', '));}
