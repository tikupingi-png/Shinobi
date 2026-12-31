// Year 79: the fourth sentence. A wooden room on an island that swims, a game with three fingers, and three sharks waiting for the tide. Same headless harness as smoke-crisis-loud.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const KIS='char_kisame_hoshigaki',GUY='char_might_guy',YAM='char_yamato',BOOK='canon-kisame_hoshigaki';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||56,v=o.village||'kiri';
  G.newLife({name:'Test',by,clan:o.clan?'clan_'+o.clan:'clanless',village:'village_'+v,sex:'f'});
  S=G.state();S.age=79-by;S.rank=o.rank||'genin';S.health=100;S.level=o.level||30;S.rep=80;S.nature=o.nature||'water';S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(const k of (o.mem||'').split(' ').filter(Boolean))S.ledger.flags['story.'+BOOK+'.'+k]=true;
  for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:78};if(o.bond)S.npc[KIS]={met:1,rel:o.bond,mt:{how:'x',y:60}};return S;}
const start=()=>assert(C.start('fourth'),'the event starts'),past=()=>C.past('fourth'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()?.id==='fourth'&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'it is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['fourth.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c);
const kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:70,cause:'x',killer:'world'}));


// 1. It comes in its year, in every life in Kiri, and only once.
for(let i=0;i<20;i++){life({rank:['student','genin','chunin','jonin'][i%4],by:i%4?56:70});S.age--;if(i%5===0)W.setStatus(KIS,'injured',{until:79,why:'x'});ev('ageUp()');if(!S.alive||dead(KIS)&&!A())continue;assert.equal(A()?.id,'fourth','it comes in every life '+i);finish();assert(!C.start('fourth'),'once');}
// 2. Left alone it goes as it is written.
life();start();finish();assert.equal(past().end,'late',text());assert(dead(KIS));assert(flag('played')&&!flag('heard')&&!flag('home'));assert(/They found out nothing/.test(text())&&/as wide as two planks/.test(text()));
// 3. Where it doesn't come, and two worlds without a bridge in the snow.
life({village:'konoha'});assert(!C.start('fourth'));life({by:75});assert(!C.start('fourth'),'too small');life();kill(KIS);assert(!C.start('fourth'));
for(const w of ['yahiko','obitoSaved']){life();((S.arc??={}).f??={})[w]=1;C.start('fourth');assert(!A(),'nothing to do');assert(!dead(KIS));S.age+=3;assert(W.actorStatus(KIS).available,'and he goes on living '+w);}
// 4. All three lies found, and nobody touches his head: there was a duck.
const men=(a,b)=>{go('men',a||'tide');go('men',b||'hole');};
for(const [a,b,c] of [['shoes','names','whistle'],['angry','names','nobody'],['shoes','seat','whistle']]){life();start();men();go('sit',a);go('sit','left');go('sit',b);go('sit','four');go('sit',c);finish();assert.equal(past().end,'home',a+b+c+text());assert(flag('home')&&!flag('heard')&&!dead(KIS));assert(/isn’t to go over that/.test(text()));S.age+=5;assert(W.actorStatus(KIS).available,'he goes on living');assert(ev("cloakOff('char_kisame_hoshigaki')"),'and nobody comes to fetch him any more');}
// 5. Somebody was with him: guessed wrongly, stayed, or the man with the dark glasses was quicker.
for(const w of ['one','two','three']){life();start();men();go('sit','shoes');go('sit','left');go('sit','names');go('sit',w);assert(!offered('sit','whistle'),'no whistle after a wrong guess');if(A())go('sit','stay');finish();assert.equal(past().end,'heard',text());assert(dead(KIS)&&flag('heard')&&!flag('home'));assert(/HE WAS NOT A BAD ONE/.test(text()));}
life();start();until(2);go('sit','shoes');go('sit','left');go('sit','names');go('sit','four');if(A())go('sit','whistle');finish();assert.equal(past().end,'heard','without a word to the people in front of the door '+text());
life();start();men();go('sit','shoes');finish();assert.equal(past().end,'heard',text());
// 6. The letter.
for(const [c,v,f] of [['grab','win',1],['grab','lose',0],['fish','win',1],['fish','lose',0]]){life({level:60,rank:'jonin'});start();until(2);go('reef',c,v);finish();assert.equal(!!flag('letter'),!!f,c+v);assert.equal(/The letter never arrived/.test(text()),!!f);}
// 7. Nobody in green, nobody with a pencil; and an evening with a bad start.
life();kill(GUY,YAM);start();assert(!/dressed in green/.test(past()?.text||''));men('tide','boots');finish();life();start();go('men','tide','lose');go('men','nothing');go('sit','shoes');finish();assert.equal(past().end,'heard');
// 8. A child sits down with him, too.
life({by:70,rank:'student',level:3});start();until(2);assert(!offered('reef','grab'));men();go('sit','shoes');go('sit','left');go('sit','names');go('sit','four');go('sit','whistle');finish();assert.equal(past().end,'home',text());assert(/The biscuit/.test(text()));
// 9. What the book teaches.
life();start();assert(!offered('men','order')&&!offered('men','read'));finish();life({mem:'theninthcostlessthanthegate imtheonewhoseestoit'});start();assert(offered('men','order'));go('men','read');finish();
// 10. The event closes the ninth chapter, and the last one knows how it went.
Q.registerPack(BOOK,JSON.parse(fs.readFileSync(path.join(APP,'quests/story-kisame_hoshigaki.json'))));
for(const win of [0,1]){life({read:8,bond:40});start();if(win){men();go('sit','shoes');go('sit','left');go('sit','names');go('sit','four');go('sit','whistle');}finish();S.crisis.active=null;/* the war of that year may be next */Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-9'].status,'completed');S.age=92-S.by;S.quests.resolved[BOOK+'-10']={status:'completed',year:82};const r=Q.accept(BOOK+'-11',S);assert(r.ok,win+' '+r.reason);const v=Q.liveScene(Q.getQuest(BOOK+'-11'),S.quests.active[BOOK+'-11'],S);assert.equal(/finger on his mouth/.test(v.prompt),!!win);}
// 11. Saving and loading in the middle changes nothing.
life();start();men();{const a=JSON.stringify(S.crisis);assert.equal(JSON.stringify(JSON.parse(JSON.stringify(S)).crisis),a);}finish();
// 12. Random days.
{const L=['','imtheonewhoseestoit guessedrunaway','theninthcostlessthanthegate naointhebarrel guessedhelped','guessedtoldthem'];let i=0;const w=WALK('fourth',o=>{const k=i++;return life(Object.assign(o,{mem:L[k%4],by:k%5?56:70,rank:k%5?['genin','chunin','jonin'][k%3]:'student'}));},[null,'hoshigaki'],['kiri'],240,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 console.log('Year 79 passed: three ways it can end, three rounds of his game, the people in front of the door, the letter, a child with a biscuit, two quiet worlds and '+count()+' random days. Endings: '+w.ends.join(', '));}
