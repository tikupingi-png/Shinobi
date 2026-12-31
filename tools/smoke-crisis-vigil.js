// Year 76: the night before the hat. One room, one night without sand, and a chest of drawers in front of the door, on the other side. Same headless harness as smoke-crisis-quiet.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const TEM='char_temari_kazekage',KAN='char_kankuro_kazekage',GAA='char_gaara_kazekage',RASA='char_rasa_kazekage',BOOK='canon-temari_kazekage';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||54,v=o.village||'suna';
  G.newLife({name:'Test',by,clan:o.clan?'clan_'+o.clan:'clanless',village:'village_'+v,sex:'f'});
  S=G.state();S.age=76-by;S.rank=o.rank||'genin';S.health=100;S.level=o.level||30;S.rep=80;S.nature=o.nature||'wind';S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(const k of (o.mem||'').split(' ').filter(Boolean))S.ledger.flags['story.'+BOOK+'.'+k]=true;
  for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:75};if(o.bond)S.npc[TEM]={met:1,rel:o.bond,mt:{how:'x',y:70}};return S;}
const start=()=>assert(C.start('vigil'),'the event starts'),past=()=>C.past('vigil'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()?.id==='vigil'&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'it is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['vigil.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c);
const kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:72,cause:'x',killer:'world'}));


// 1. It comes in its year, in every life in Suna, and only once.
for(let i=0;i<20;i++){life({rank:['student','genin','chunin','jonin'][i%4],by:i%4?54:67});kill(RASA);S.age--;if(i%5===0)W.setStatus(TEM,'injured',{until:76,why:'x'});ev('ageUp()');if(!S.alive)continue;assert.equal(A()?.id,'vigil','it comes in every life '+i);finish();assert(!C.start('vigil'),'once');}
const L=o=>{life(o);kill(RASA);return S;};
// 2. Left alone the jug goes up, and there's a paw in the wall. He's given the hat all the same.
L();start();finish();assert.equal(past().end,'slept',text());assert(flag('played')&&!flag('kept')&&!flag('said')&&!flag('all'));assert(/big paw/.test(text())&&/He’s been given the hat/.test(text()));assert(!dead(GAA)&&!dead(TEM)&&!dead(KAN));
// 3. Where it doesn't come.
L({village:'konoha'});assert(!C.start('vigil'));L({by:71});assert(!C.start('vigil'),'too small');for(const k of [TEM,KAN,GAA]){L();kill(k);assert(!C.start('vigil'),k);}
life();(S.saved??={})[RASA]=75;if(W.actorStatus(RASA).available){C.start('vigil');assert(!A(),'the old hat stays where it is');}
// 4. Everything: the jug, the smoke, the street, the old man, and the sentence.
const all=(a,b)=>{go('cook','carry');go('cook',a||'brew');go('door','stage');go('stairs','rug');go('roof','legs');go('street',b||'sing');go('door','beast');go('old','bring');go('door','say');};
for(const [a,b] of [['brew','sing'],['spill','one']]){L();start();all(a,b);finish();assert.equal(past().end,'all',text());assert(flag('all')&&flag('kept')&&flag('said'));assert(/sixty people in nightshirts/.test(text())&&/good night/.test(text())&&/Old Tobei/.test(text()));}
// 5. He can be kept awake with much less, and nobody says the sentence for them.
L();start();go('cook','smell','win');go('cook','brew');go('roof','climb','win');until(3);go('stairs','dark','win');go('door','noise');go('door','pinch');go('door','fear');finish();assert.equal(past().end,'kept',text());assert(!flag('said')&&!flag('all'));assert(/May I come out/.test(text()));
// 6. Too late for the jug, too late for the stairs.
L();start();until(3);assert(route('cook').st!=='open','the jug has gone up');assert(A().f.drunk);until(6);assert(route('stairs').st!=='open'&&A().f.smoke);finish();
// 7. Nobody knows whom to talk to until somebody's told them.
L();start();until(4);assert(route('old').st!=='open');finish();L();start();go('cook','smell','lose');go('cook','spill');until(4);assert(route('old').st==='open');go('old','why','lose');assert(route('old').st!=='open');finish();assert(!/Old Tobei/.test(text()));
// 8. Every way over the landing and over the tiles.
for(const [c,v] of [['fan','win'],['fan','lose'],['dark','win'],['dark','lose'],['rug','win']]){L({level:50,rank:'jonin'});start();until(3);go('stairs',c,v);finish();}
for(const [c,v] of [['legs','win'],['climb','win'],['climb','lose'],['two','win'],['two','lose']]){L({level:50,rank:'jonin'});start();until(2);go('roof',c,v);finish();}
L();start();until(4);go('street','send');finish();assert(!flag('all'));
// 9. A child who ought to have been in bed.
L({by:67,rank:'student',level:3});start();until(3);assert(!offered('stairs','fan')&&!offered('roof','two'));go('stairs','rug');finish();assert(/a sock on your face/.test(text()));
// 10. What the book teaches.
L();start();go('door','noise');assert(!offered('door','three'));finish();L({mem:'whisperedthree turnedthestageround whatonehastolistenfor'});start();go('door','stage');go('door','three');finish();L({mem:'thenearestplace'});start();go('door','noise');go('door','pinch');go('door','side');finish();assert(flag('said'));
// 11. The event closes the seventh chapter, and the next one knows how it went.
Q.registerPack(BOOK,JSON.parse(fs.readFileSync(path.join(APP,'quests/story-temari_kazekage.json'))));
for(const win of [0,1]){L({read:6,bond:40});start();if(win)all();finish();S.crisis.active=null;Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-7'].status,'completed');S.age++;ev('stS(); p4ensure(S)');const r=Q.accept(BOOK+'-8',S);assert(r.ok,win+' '+r.reason);S.quests.active[BOOK+'-8'].sceneId='bow8';S.quests.active[BOOK+'-8'].branchLog=['x'];const v=Q.liveScene(Q.getQuest(BOOK+'-8'),S.quests.active[BOOK+'-8'],S);assert.equal(/had their nightshirts on/.test(v.prompt),!!win);}
// 12. Saving and loading in the middle changes nothing.
L();start();go('cook','carry');{const a=JSON.stringify(S.crisis);assert.equal(JSON.stringify(JSON.parse(JSON.stringify(S)).crisis),a);}finish();
// 13. Random nights.
{const M=['','thenearestplace','whisperedthree turnedthestageround','whatonehastolistenfor inthewindowpane'];let i=0;const w=WALK('vigil',o=>{const k=i++;const s=life(Object.assign(o,{mem:M[k%4],by:k%5?54:67,rank:k%5?['genin','chunin','jonin'][k%3]:'student'}));kill(RASA);return s;},[null,'nara'],['suna'],240,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 console.log('Year 76 in Suna passed: three ways it can end, a jug that goes up, felt shoes, smoke in the chimney, sixty nightshirts, an old man, a child in a drawer and '+count()+' random nights. Endings: '+w.ends.join(', '));}
