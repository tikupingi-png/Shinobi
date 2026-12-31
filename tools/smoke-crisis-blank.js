// Year 68: one minute to nine. An inn at the border, two people who've been sent to each other and don't know it, and somebody at the counter who counts. Same headless harness as smoke-crisis-vigil.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const KAB='char_kabuto_yakushi',BOOK='canon-kabuto_yakushi';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||48,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:o.clan?'clan_'+o.clan:'clanless',village:'village_'+v,sex:'f'});
  S=G.state();S.age=68-by;S.rank=o.rank||'genin';S.health=100;S.level=o.level||30;S.rep=80;S.nature=o.nature||'fire';S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(const k of (o.mem||'').split(' ').filter(Boolean))S.ledger.flags['story.'+BOOK+'.'+k]=true;
  for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:67};if(o.bond)S.npc[KAB]={met:1,rel:o.bond,mt:{how:'x',y:63}};return S;}
const start=()=>assert(C.start('blank'),'the event starts'),past=()=>C.past('blank'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()?.id==='blank'&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'it is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['blank.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c);
const kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:65,cause:'x',killer:'world'}));


// 1. It comes in its year, in every life in Konoha, and only once.
for(let i=0;i<20;i++){life({rank:['student','genin','chunin','jonin'][i%4],by:i%4?48:59});S.age--;if(i%5===0)W.setStatus(KAB,'injured',{until:68,why:'x'});ev('ageUp()');if(!S.alive)continue;assert.equal(A()?.id,'blank','it comes in every life '+i);finish();assert(!C.start('blank'),'once');}
// 2. Left alone he's quicker, and she asks him who he is.
life();start();finish();assert.equal(past().end,'who',text());assert(flag('played')&&!flag('known')&&!flag('nono'));assert(/“Who are you\?” asked Mother/.test(text()));assert(!dead(KAB));
// 3. Where it doesn't come.
life({village:'kiri'});assert(!C.start('blank'));life({by:63});assert(!C.start('blank'),'too small');life();kill(KAB);assert(!C.start('blank'));
// 4. Both of them know it, and nobody's watching: honey with salt in it. Four ways to blind the man at the counter.
const she=c=>{go('her','soup');go('her',c||'draw');},he=c=>{go('him','turnip');go('him',c||'tin');};
for(const w of ['card','nine','out','net','cut']){life({level:55,rank:'jonin'});start();she();he();if(w==='card'||w==='nine'){go('eye','sit');go('eye',w,'win');}else if(w==='out')go('eye','out','win');else go('rope',w,'win');finish();assert.equal(past().end,'home',w+' '+text());assert(flag('nono')&&flag('known'));assert(/salt in it/.test(text())&&/worked|comes out like that/.test(text()));assert.equal(/Soup/.test(text()),w==='card');}
// 5. If they both know it, but somebody's watching, then she stands in front of him.
life();start();she();he();finish();assert.equal(past().end,'known',text());assert(!flag('nono')&&/She was in front of him/.test(text())&&/You’ve grown/.test(text()));
life();start();she();finish();assert.equal(past().end,'known');assert(/across the whole room/.test(text()));
life();start();he();go('eye','sit');go('eye','card');finish();assert.equal(past().end,'known');assert(/Mother\?”/.test(text()));
// 6. One minute more: with the clock standing still it's enough if one of them knows it.
for(const c of ['stop','tell'])for(const s of [0,1]){life();start();s?she():he();go('eye','sit');go('eye','card');go('clock',c);finish();assert.equal(past().end,'home',c+s);assert(/It hasn’t struck/.test(text()));}
life();start();go('clock','stop');go('rope','net');finish();assert.equal(past().end,'who','a clock and a net don’t help anybody by themselves');
// 7. Too loud: the man puts down his spoon, and then the net's no use, either.
life({level:50,rank:'jonin'});start();go('her','wall');go('her','plain','lose');go('eye','out','lose');go('him','buy');go('him','arm','lose');go('him','count');go('her','again');go('rope','net');assert(A().f.up,'he has put down the spoon');finish();assert.equal(past().end,'known',text());
// 8. A second go for each of them.
life();start();go('her','soup');go('her','plain','lose');go('her','again');assert(route('her').st!=='open');go('him','buy');go('him','arm','win');finish();assert.equal(past().end,'known');
life();start();go('rope','cut','lose');assert(route('rope').st!=='open');finish();
// 9. A child on the milk sledge.
life({by:59,rank:'student',level:3});start();until(1);assert(!offered('eye','out'));she();he();go('eye','sit');go('eye','card');finish();assert.equal(past().end,'home');assert(/given you his gloves/.test(text()));
// 10. What the book teaches.
life();start();go('her','soup');assert(!offered('her','blanket'));go('him','buy');assert(!offered('him','mother'));finish();life({mem:'wassheasleep thatisntrens'});start();she('blanket');he('mother');go('eye','sit');go('eye','card');finish();assert(/never borrowed/.test(text()));
// 11. The event closes the seventh chapter, and the next one knows how it went.
Q.registerPack(BOOK,JSON.parse(fs.readFileSync(path.join(APP,'quests/story-kabuto_yakushi.json'))));
for(const win of [0,1]){life({read:6,bond:40});start();if(win){she();he();go('rope','net');}finish();S.crisis.active=null;Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-7'].status,'completed');S.age+=2;ev('stS(); p4ensure(S)');S.crisis.active=null;const r=Q.accept(BOOK+'-8',S);assert(r.ok,win+' '+r.reason);const v=Q.liveScene(Q.getQuest(BOOK+'-8'),S.quests.active[BOOK+'-8'],S);assert.equal(/She keeps bees now/.test(v.prompt),!!win);}
// 12. Saving and loading in the middle changes nothing.
life();start();go('her','soup');{const a=JSON.stringify(S.crisis);assert.equal(JSON.stringify(JSON.parse(JSON.stringify(S)).crisis),a);}finish();
// 13. Random evenings.
{const M=['','wassheasleep','thatisntrens onlywithyourfinger'];let i=0;const w=WALK('blank',o=>{const k=i++;return life(Object.assign(o,{mem:M[k%3],by:k%5?48:59,rank:k%5?['genin','chunin','jonin'][k%3]:'student'}));},[null,'nara'],['konoha'],240,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 console.log('Year 68 passed: three ways it can end, five ways to blind the man at the counter, one minute more, a spoon that is put down, a child on the milk sledge and '+count()+' random evenings. Endings: '+w.ends.join(', '));}
