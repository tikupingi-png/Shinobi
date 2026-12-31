// Year 78. Interception, extraction, failed and successful diplomacy, death persistence.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const NAG="char_nagato_uzumaki",KON="char_konan",JI="char_jiraiya";
let S;
function life(o){o=o||{};const by=o.by||52,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:'clan_'+(o.clan||'nara'),village:'village_'+v,sex:'f'});
  S=G.state();S.age=78-by;S.rank=o.rank||'jonin';S.health=100;S.level=o.level||60;S.rep=80;S.anbu=o.anbu?{rank:1}:null;S.posts=[];S.ledger=null;
  ev('stS(); p4ensure(S)');W.ensure(S);return S;}
const start=()=>assert(C.start('rain')),active=()=>C.active(),flag=k=>S.ledger.flags['rain.'+k];
function go(r,c,v='win'){const x=C.choose(r,c,v);assert(x.ok,r+'/'+c+': '+x.reason);}
function finish(){while(active())assert(C.wait());}
function setBook(who,flags){S.quests=S.quests||{};S.quests.stories=S.quests.stories||{};S.quests.stories['canon-'+who]=flags;}
function saved(){assert(flag('saved'));S.age+=2;assert(W.actorStatus(JI).available);}
life();S.age--;ev('ageUp()');assert.equal(active()?.id,'bounty','the small house by the road comes first (crisis-bounty.js)');while(active()?.id==='bounty')C.wait();assert.equal(active()?.id,'rain','and the fifth knock straight after it');assert(C.html().includes('data-crisis="rain"'));ev('ageUp()');assert.equal(S.age,26);finish();
assert(flag('played')&&flag('intel')&&!flag('saved'));assert.equal(W.actorStatus(JI).state,'dead');assert(!C.start('rain'));
life();start();go('pump','animal');go('pump','asura');go('pump','carry');go('retreat','leave');saved();
life();start();go('pump','animal','lose');go('message','guard','lose');go('retreat','leave');assert(!flag('intel'));assert.equal(C.past('rain').end,'silence');
life();setBook('jiraiya',{tunnel:1,receiver:1});start();go('shortcut','tunnel');go('signal','feel');assert(active().f.located);go('tower','drop');go('tower','truce');assert(flag('peace')&&S.arc.prev.pain);assert.equal(C.past('pain').end,'prevented');S.age++;assert(!C.start('pain'));saved();
life();setBook('konan',{trust:1});start();go('tower','witness');go('tower','truce');assert(flag('peace'));saved();
life();setBook('nagato_uzumaki',{tower:1});start();go('tower','climb');go('tower','strike');assert(W.getDeath(NAG));assert(S.arc.prev.pain);assert(!flag('peace'));saved();
life();W.recordDeath(NAG,{year:77,cause:'test'});start();assert(!active());assert.equal(C.past('rain').end,'prevented');saved();
life();W.recordDeath(JI,{year:77,cause:'test'});assert(!C.start('rain'));assert(!flag('saved'));
life({village:'kiri'});assert(!C.start('rain'));ev('window._QUESTS_API.ensure(S).resolved["canon-jiraiya-9"]={status:"completed"}');start();finish();
life();S.learned={sg_ftg_core:1};start();go('shortcut','mark');finish();saved();
life();start();active().pend={r:'pump',c:'animal'};S.crisis=JSON.parse(JSON.stringify(S.crisis));assert(C.settle('win').ok);assert(!C.settle('win').ok);assert.equal(active().t,1);go('pump','asura');go('pump','carry');finish();saved();
console.log('Rain crisis passed');
