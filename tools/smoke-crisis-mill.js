// Year 73 in Konoha: the mill. Thirty children, a boat that holds nine, a broom with a hood on. Same headless harness as smoke-crisis-twodoors.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const IR='char_iruka_umino',NA='char_naruto_uzumaki',MI='char_minato_namikaze',KU='char_kushina_uzumaki',BOOK='canon-iruka_umino';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||50,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:o.clan?'clan_'+o.clan:'clanless',village:'village_'+v,sex:'f'});
  S=G.state();S.age=73-by;S.rank=o.rank||'genin';S.health=100;S.level=o.level||30;S.rep=80;S.nature=o.nature||'wind';S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};if(o.parents){S.saved=S.saved||{};S.saved[MI]=S.saved[KU]=62;}else kill(MI,KU);const q=Q.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(const k of (o.mem||'').split(' ').filter(Boolean))S.ledger.flags['story.'+BOOK+'.'+k]=true;
  for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:72};if(o.bond)S.npc[IR]={met:1,rel:o.bond,mt:{how:'x',y:65}};return S;}
const kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:62,cause:'x',killer:'world'}));
const start=()=>assert(C.start('mill'),'the event starts'),past=()=>C.past('mill'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()?.id==='mill'&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'it is recorded');}
const flag=k=>S.ledger.flags['mill.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c),shut=r=>{const x=C.routes().find(x=>x.id===r);return !x||x.st!=='open'||!!x.why;};
const dead=id=>W.actorStatus(id).state==='dead';

// 1. It comes in its year, in every life in Konoha, and only once.
for(let i=0;i<20;i++){life({rank:['student','genin','chunin','jonin'][i%4],by:i%4?50:62});S.age--;if(i%5===0)W.setStatus(IR,'injured',{until:73,why:'x'});ev('ageUp()');if(!S.alive)continue;assert.equal(A()?.id,'mill','it comes in every life '+i);finish();assert(!C.start('mill'),'once');}
// 2. Left alone Iruka goes back by himself, and gets a reprimand for it. Nobody dies.
life();start();finish();assert.equal(past().end,'night',text());assert(flag('reprimand')&&!flag('boy')&&!flag('counted')&&!dead(IR)&&!dead(NA));assert(/singing, down at the willow/.test(text())&&/29 PUPILS UNATTENDED/.test(text())&&/Naruto/.test(text())&&!/Kaito/.test(text()));
// 3. Where it doesn't come, and where there's no teacher.
life({village:'suna'});assert(!C.start('mill'));life({by:68});assert(!C.start('mill'),'too small');
life();kill(IR);C.start('mill');for(let g=0;A()&&g<3;g++)C.wait();assert.equal(past()?.end,'prevented');
// 4. Whoever looks under the hood. Then inside, and out again with the wheel or on the rope.
for(const [c,w] of [['sign','wheel'],['grab','rope2']]){life({level:60,rank:'jonin'});start();until(5);assert(!offered('count','left')&&!offered('count','duck'));go('count','hood');go('inside',c);go('inside',w);finish();assert.equal(past().end,'all',text());assert(flag('boy')&&!flag('counted')&&/the wrong question/.test(text()));}
// 5. Somebody says: thirty.
life();start();until(5);go('count','yes');assert(shut('count'));finish();assert.equal(past().end,'counted');assert(flag('counted')&&!flag('reprimand')&&/It had got a hood on/.test(text()));
life();start();until(5);go('count','yes');go('inside','sign');go('inside','rope2');finish();assert.equal(past().end,'all','one can still change one’s mind');
// 6. Too late for the question: he's gone back in already.
life();start();until(6);assert(!offered('count','yes')||shut('count'));go('inside','sign');go('inside','rope2');finish();assert.equal(past().end,'all');
// 7. Dry feet.
life({level:60,rank:'jonin'});start();go('dam','turn','win');until(2);go('roof','carry','win');go('boat','bull','win');finish();assert(flag('dry')&&/spare socks for everybody/.test(text())&&/Gerald’s got a medal/.test(text()));
life();start();finish();assert(/three broken arms/.test(text()));
// 8. The form.
life();start();until(5);go('count','hood');until(7);go('form','mizuki');finish();assert(flag('mizuki')&&!flag('reprimand')&&/question mark in the margin/.test(text()));
life();start();until(7);assert(!offered('form','mizuki'));go('form','truth');finish();assert(!flag('reprimand')&&/hoofprint/.test(text()));
life();start();until(7);go('form','quiet');finish();assert(flag('reprimand'));
// 9. A pupil of his: no bull, no planks, but an essay.
life({by:62,rank:'student',level:3});start();assert(!offered('dam','plank'));until(2);assert(!offered('boat','bull'));finish();assert(/Where Flour Comes From/.test(text()));
// 10. What the book teaches.
life({mem:'countswhosmissing thenhesgottoshout'});start();until(2);go('roof','pairs');until(5);go('count','left');go('inside','shout');go('inside','rope2');finish();assert.equal(past().end,'all');
life({mem:'myheadturnsround theotherswing'});start();until(5);go('count','duck');go('inside','swing');go('inside','wheel','lose');finish();assert.equal(past().end,'all');
// 11. Another boy, if Naruto's got his parents or is one's own brother.
for(const f of ['parents','brother','gone']){life({parents:f==='parents'});if(f==='brother')S.family=[{name:'Naruto',charId:NA,rel:'brother',sib:true,alive:true}];if(f==='gone')kill(NA);start();until(6);go('inside','sign');go('inside','rope2');finish();assert(/Kaito/.test(text())&&!/Naruto/.test(text()),f);}
// 12. The event closes the seventh chapter, and Mizuki remembers what was said.
Q.registerPack(BOOK,JSON.parse(fs.readFileSync(path.join(APP,'quests/story-iruka_umino.json'))));
for(const counted of [0,1]){life({read:6,bond:40});start();if(counted){until(5);go('count','yes');}finish();S.crisis.active=null;Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-7'].status,'completed');S.age+=2;ev('stS(); p4ensure(S)');S.crisis.active=null;const r=Q.accept(BOOK+'-8',S);assert(r.ok,counted+' '+r.reason);}
// 13. Saving and loading in the middle changes nothing.
life();start();go('dam','shout');{const a=JSON.stringify(S.crisis);assert.equal(JSON.stringify(JSON.parse(JSON.stringify(S)).crisis),a);}finish();
// 14. Random afternoons.
{const M=['','countswhosmissing thenhesgottoshout theotherswing','likeawholecompany onesgottobesurprised thatsateacher myheadturnsround withhisshoeson'];let i=0;const w=WALK('mill',o=>{const k=i++;return life(Object.assign(o,{mem:M[k%3],by:k%5?50:62,rank:k%5?['genin','chunin','jonin'][k%3]:'student',parents:k%7===0}));},[null,'nara'],['konoha'],300,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 console.log('Year 73 in Konoha passed: three ways it can end, a broom with a hood on, a bull who can’t swim, a form with a hoofprint, another boy if Naruto has parents, and '+count()+' random afternoons. Endings: '+w.ends.join(', '));}
