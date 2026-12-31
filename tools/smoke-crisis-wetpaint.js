// Year 77 in Konoha: wet paint. A corner's missing from the sky, and a girl who can't climb the stairs is painting the village. Same headless harness as smoke-crisis-shortway.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const KU='char_kurenai_yuhi',YA='char_yakumo_kurama',KI='char_kiba_inuzuka',BOOK='canon-kurenai_yuhi';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||53,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:o.clan?'clan_'+o.clan:'clanless',village:'village_'+v,sex:'f'});
  S=G.state();S.age=77-by;S.rank=o.rank||'genin';S.health=100;S.level=o.level||30;S.rep=80;S.nature=o.nature||'wind';S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(const k of (o.mem||'').split(' ').filter(Boolean))S.ledger.flags['story.'+BOOK+'.'+k]=true;
  for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:76};if(o.bond)S.npc[KU]={met:1,rel:o.bond,mt:{how:'x',y:65}};return S;}
const kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:75,cause:'x',killer:'world'}));
const start=()=>assert(C.start('wetpaint'),'the event starts'),past=()=>C.past('wetpaint'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()?.id==='wetpaint'&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'it is recorded');}
const flag=k=>S.ledger.flags['wetpaint.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c&&!x.why),dead=id=>W.actorStatus(id).state==='dead',strong={level:75,rank:'jonin'};

// 1. It comes in its year, in every life in Konoha, and only once.
for(let i=0;i<20;i++){life({rank:['student','genin','chunin','jonin'][i%4],by:i%4?53:66});S.age--;if(i%5===0)W.setStatus(KU,'injured',{until:77,why:'x'});ev('ageUp()');if(!S.alive)continue;assert.equal(A()?.id,'wetpaint','it comes in every life '+i);finish();assert(!C.start('wetpaint'),'once');}
// 2. Left alone it goes as it's told: she does it herself, on her own two feet.
life();start();finish();assert.equal(past().end,'own',text());assert(flag('played')&&!flag('door')&&!flag('sealed')&&!dead(KU)&&!dead(YA));assert(/every Tuesday/.test(text())&&/three walls/.test(text())&&/looks like a brush stroke/.test(text()));
// 3. Where it doesn't come, and when there's nobody at the window.
life({village:'suna'});assert(!C.start('wetpaint'));life({by:73});assert(!C.start('wetpaint'),'too small');
for(const id of [KU,YA]){life();kill(id);C.start('wetpaint');for(let g=0;A()&&g<3;g++)C.wait();assert.equal(past()?.end,'prevented',id);assert(flag('calm'));}
// 4. The door: somebody's told her the truth, and there's enough of her left to carry it.
life({mem:'cryingontheoneside adoorthatopensinwards'});start();go('stairs','tear');go('picture','knock');assert(offered('picture','share'));go('picture','share');finish();assert.equal(past().end,'door',text());assert(flag('door')&&/one fork/.test(text())&&!/three walls/.test(text().replace('three walls that have really','')));
life();start();go('stairs','truth','win');go('picture','gaps');go('picture','share');finish();assert.equal(past().end,'door');
life();start();until(1);go('picture','coin');assert(!offered('picture','share'),'nobody has told her');go('picture','fetch');finish();assert.equal(past().end,'own');assert(/by the belt/.test(text()));
life(strong);start();until(1);go('picture','gaps');go('picture','fight','win');finish();assert.equal(past().end,'own');
// 5. Settled: one goes along with the masks.
life();start();until(1);go('picture','coin');assert(!offered('picture','seal'));finish();
life();start();go('guard','along');go('picture','gaps');go('picture','seal');finish();assert.equal(past().end,'sealed',text());assert(flag('sealed')&&/SETTLED/.test(text())&&!/every Tuesday/.test(text()));
// 6. The masks can be made to wait, and the market can be made to laugh.
for(const [c,v,m] of [['door','win','thebluedoorattheback'],['stand','win'],['fight','win']]){life(Object.assign({mem:m},strong));start();go('guard',c,v);finish();assert(/page five/.test(text()),c);}
for(const [c,v,m] of [['find','win','dogwithhands'],['smell'],['cellar','win'],['fight','win']]){life(Object.assign({mem:m},strong));start();go('market',c,v);finish();assert(/hundred and four buns/.test(text()),c);}
life();kill(KI);start();assert(!offered('market','smell'));assert(!offered('market','find'));finish();
// 7. A child who was sent to get eggs.
life({by:68,rank:'student',level:3});start();assert(!offered('guard','fight')&&!offered('market','fight'));finish();assert(/without any eggs/.test(text()));
// 8. The event closes the ninth chapter, and the next one can be read.
Q.registerPack(BOOK,JSON.parse(fs.readFileSync(path.join(APP,'quests/story-kurenai_yuhi.json'))));
for(const open of [0,1]){life({read:8,bond:40,mem:'cryingontheoneside adoorthatopensinwards'});start();if(open){go('stairs','tear');go('picture','knock');go('picture','share');}finish();S.crisis.active=null;Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-9'].status,'completed');S.age+=2;ev('stS(); p4ensure(S)');S.crisis.active=null;const r=Q.accept(BOOK+'-10',S);assert(r.ok,open+' '+r.reason);}
// 9. Saving and loading in the middle changes nothing.
life();start();go('stairs','belt');{const a=JSON.stringify(S.crisis);assert.equal(JSON.stringify(JSON.parse(JSON.stringify(S)).crisis),a);}finish();
// 10. Random mornings.
{const M=['','dogwithhands thebluedoorattheback cryingontheoneside','hillinyourears adoorthatopensinwards shepaintedherselfacollar'];let i=0;const w=WALK('wetpaint',o=>{const k=i++;return life(Object.assign(o,{mem:M[k%3],by:k%5?53:66,rank:k%5?['genin','chunin','jonin'][k%3]:'student'}));},[null,'nara'],['konoha'],400,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 console.log('Year 77 in Konoha passed: three ways it can end, forty children looking for mistakes, a heron who reads page three, a cake with cherries, nobody at the window, a child without any eggs and '+count()+' random mornings. Endings: '+w.ends.join(', '));}
