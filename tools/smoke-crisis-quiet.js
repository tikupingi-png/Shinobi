// Year 60: the quiet ones. A barn, nineteen wounded, ten hours, and somebody of twelve who's only holding the lamp. Same headless harness as smoke-crisis-fourth.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const RIN='char_rin_nohara',BOOK='canon-rin_nohara';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||40,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:o.clan?'clan_'+o.clan:'clanless',village:'village_'+v,sex:'f'});
  S=G.state();S.age=60-by;S.rank=o.rank||'genin';S.health=100;S.level=o.level||30;S.rep=80;S.nature=o.nature||'fire';S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(const k of (o.mem||'').split(' ').filter(Boolean))S.ledger.flags['story.'+BOOK+'.'+k]=true;
  for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:59};if(o.bond)S.npc[RIN]={met:1,rel:o.bond,mt:{how:'x',y:55}};return S;}
const start=()=>assert(C.start('quiet'),'the event starts'),past=()=>C.past('quiet'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()?.id==='quiet'&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'it is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['quiet.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c);
const kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:57,cause:'x',killer:'world'}));


const m=k=>A().m[k];
// 1. It comes in its year, in every life in Konoha, and only once.
for(let i=0;i<20;i++){life({rank:['student','genin','chunin','jonin'][i%4],by:i%4?40:51});S.age--;if(i%5===0)W.setStatus(RIN,'injured',{until:60,why:'x'});ev('ageUp()');if(!S.alive)continue;assert.equal(A()?.id,'quiet','it comes in every life '+i);finish();assert(!C.start('quiet'),'once');}
// 2. Left alone Rin does it all by herself: not everybody's still there, and she's fine.
life();start();finish();assert.equal(past().end,'alone',text());assert(flag('played')&&!flag('asked')&&flag('stone'),'she goes to the one under the blanket by herself');assert(/Seventeen of them/.test(text())&&/called Shun\. He never told anybody/.test(text())&&/“Fine,” said Rin/.test(text()));assert(!dead(RIN));
// 3. Where it doesn't come.
life({village:'kiri'});assert(!C.start('quiet'));life({by:55});assert(!C.start('quiet'),'too small');life();kill(RIN);assert(!C.start('quiet'));
life();{const w=S.wars;(S.wars??={}).ww3=Object.assign({},(w||{}).ww3,{out:'prevented'});C.start('quiet');if(!ev('wWarAt(60)'))assert(!A(),'no war, no barn');}
// 4. All nineteen: whoever goes to the quiet ones first has got enough time for everybody.
const all=(a,b)=>{go('cap','hold');go('door',a||'listen');go('door','press');go('stone','front');go('stone','teach');go('light','open');go('joke','belly');go('joke','sing');go('rin','you');go('rin',b||'wait');};
for(const b of ['wait','round']){life();start();all('listen',b);finish();assert.equal(past().end,'all',text());assert(flag('all')&&flag('asked'));assert(/That’s never right/.test(text())&&/one and a half ears/.test(text())&&/fell off the cart/.test(text())&&/18|eighteen fingers/.test(text()));}
// 5. The wrong order: whoever goes to the ones who are shouting and laughing first comes too late to the door.
life();start();go('cap','leg');go('joke','belly');go('joke','sing');until(4);assert.equal(route('door').st==='open',false,'it is too late by the door');go('rin','you');go('rin','wait');finish();assert.equal(past().end,'asked',text());assert(/Eighteen of them/.test(text()));
life();start();go('door','listen');go('door','press');go('stone','front');go('stone','teach');until(9);assert(route('joke').st!=='open','the goat stopped in the middle');finish();
// 6. Something slips: one can do it again, if there's still time.
life();start();go('cap','hold');go('door','listen');go('door','press','lose');assert(offered('door','again'));go('door','again');assert(route('door').st!=='open','done');finish();assert(/shown everybody where the Dumpling is/.test(text()));
life();start();go('cap','hold');go('joke','belly');go('joke','hold','lose');go('joke','now');finish();assert(/the one with the goat\. Rin’s laughed/.test(text()));
// 7. The light: nobody goes out, somebody hides, somebody fights.
for(const [c,v] of [['dark','win'],['dark','lose'],['fight','win'],['fight','lose']]){life({level:50,rank:'jonin'});start();until(4);go('light',c,v);finish();}
life();start();until(4);assert(!offered('light','open'),'one needs somebody from Iwa for that');finish();
// 8. Rin can't stand up any more. One can still ask her.
life();start();go('joke','belly');until(8);if(A().f.fell){assert(/legs/.test(JSON.stringify(A().log)));}go('rin','order');go('rin','later');finish();assert.equal(past().end,'alone');
// 9. A child on the cart.
life({by:51,rank:'student',level:3});start();assert(!offered('stone','grab'));until(4);assert(!offered('light','fight'));go('rin','you');go('rin','round');finish();assert.equal(past().end,'asked');assert(/two puddings/.test(text()));
// 10. What the book teaches.
life();start();assert(!offered('door','sign')&&!offered('joke','second'));finish();life({mem:'firstthequietones pretendthatyouremakingabow quietaboutthat'});start();go('door','sign');go('door','knot');go('joke','second');finish();
// 11. The event closes the seventh chapter, and the next one knows how it went.
Q.registerPack(BOOK,JSON.parse(fs.readFileSync(path.join(APP,'quests/story-rin_nohara.json'))));
for(const win of [0,1]){life({read:6,bond:40});start();if(win)all();finish();S.crisis.active=null;Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-7'].status,'completed');const r=Q.accept(BOOK+'-8',S);assert(r.ok,win+' '+r.reason);const v=Q.liveScene(Q.getQuest(BOOK+'-8'),S.quests.active[BOOK+'-8'],S);assert.equal(/She’s told you why, straight out/.test(v.prompt),!!win);}
// 12. Saving and loading in the middle changes nothing.
life();start();go('cap','hold');go('door','listen');{const a=JSON.stringify(S.crisis);assert.equal(JSON.stringify(JSON.parse(JSON.stringify(S)).crisis),a);}finish();
// 13. Random nights.
{const L=['','firstthequietones pretendthatyouremakingabow','quietaboutthat theyreonduty'];let i=0;const w=WALK('quiet',o=>{const k=i++;return life(Object.assign(o,{mem:L[k%3],by:k%5?40:51,rank:k%5?['genin','chunin','jonin'][k%3]:'student'}));},[null,'nara'],['konoha'],240,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 console.log('Year 60 passed: three ways it can end, the right order and the wrong one, a second go, the light between the trees, a child on the cart, a world without that war and '+count()+' random nights. Endings: '+w.ends.join(', '));}
