// Year 78: three days, and the sand over Suna. Same headless harness as smoke-crisis-harbour.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const GAA='char_gaara_kazekage',TEM='char_temari_kazekage',KAN='char_kankuro_kazekage',CHI='char_chiyo',EBI='char_ebizo',SAS='char_sasori',DEI='char_deidara',KON='char_konan',KAZ='char_kakuzu',NAR='char_naruto_uzumaki',BOOK='canon-gaara_kazekage';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||48,v=o.village||'suna';
  G.newLife({name:'Test',by,clan:o.clan?'clan_'+o.clan:'clanless',village:'village_'+v,sex:'f'});
  S=G.state();S.age=78-by;S.rank=o.rank||'jonin';S.health=100;S.level=o.level||60;S.rep=80;S.nature=o.nature||'wind';S.anbu=null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=Q.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:77};if(o.bond)S.npc[GAA]={met:1,rel:o.bond,mt:{how:'x',y:70}};return S;}
const start=()=>assert(C.start('threedays'),'the event starts'),past=()=>C.past('threedays'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'it is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>!!S.ledger.flags['tdy.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c),host=y=>ev(`bjWho('shukaku',${y})`);
const kill=(...a)=>a.forEach(id=>W.recordDeath(id,{year:77,cause:'x',killer:'world'}));

// 1. It interrupts the year once, and time stands still while it runs.
life();S.age--;ev('ageUp()');assert.equal(A()?.id,'threedays');{const a=S.age;ev('ageUp()');assert.equal(S.age,a);}
// 2. Left alone it goes as it is written: Chiyo gives her breath, the beast is gone, he lives.
finish();assert.equal(past().end,'breath');assert(!dead(GAA)&&dead(CHI)&&dead(SAS)&&!flag('gran')&&!flag('home'));assert(host(79).aka&&host(82).wild);assert(!C.start('threedays'),'once');
// 3. Where it doesn't come.
life({village:'konoha'});assert(!C.start('threedays'));life({by:74});assert(!C.start('threedays'),'too small');life();kill(GAA);assert(!C.start('threedays'));life();S.jin={k:'shukaku',bond:10,tn:0};assert(!C.start('threedays'),'somebody else carries the sand');
life();S.ledger.savedCanon={canon_death_chiyo:{saved:true,questId:'SCD-NR-02'}};assert(!C.start('threedays'),'that day has been told');
for(const f of [()=>{S.ledger.flags['rain.peace']=true;},()=>{S.saved.char_yahiko=60;S.arc.f.yahiko=1;},()=>kill(DEI,KON),()=>kill(SAS,KAZ)]){life();f();start();assert.equal(past().end,'prevented');assert(flag('home')&&!dead(GAA)&&!flag('played'));}
// 4. He is never taken: the small ones are yours, the bird is hit, and two of three things below are ready.
const night=(...a)=>{life();start();a.forEach(x=>go(...x));};
night(['office','rest'],['gate','blink'],['cellar','lamp'],['roof','small'],['roof','jump']);assert(A().f.stands);go('wall','lean');finish();assert.equal(past().end,'stands',text());assert(flag('stands')&&flag('home')&&flag('gran')&&!dead(GAA)&&!dead(CHI)&&dead(SAS));for(const y of [78,79,85])assert.equal(host(y).cid,GAA);
life();start();go('gate','wheel');go('office','why');go('cellar','true');until(3);go('roof','small');go('roof','left');assert(A().f.stands);go('wall','yes');finish();assert.equal(past().end,'stands');
night(['office','rest']);until(3);go('roof','small');go('roof','jump');assert(!A().f.stands,'one thing ready is not enough');finish();assert.notEqual(past().end,'stands');
night(['office','rest'],['gate','sand'],['cellar','order'],['roof','small'],['roof','jump','lose']);assert(A().f.taken);finish();assert.equal(past().end,'breath');
// 5. Fetched before the beast is out: over the dune, or by way of the pond.
life();start();until(5);go('kan','with');go('trail','straight');go('cave','five');go('cave','fight');go('cave','pull');finish();assert.equal(past().end,'early',text());assert(flag('home')&&flag('early')&&flag('kan')&&!dead(GAA)&&!dead(CHI)&&dead(SAS));assert.equal(host(80).cid,GAA);
life();start();until(5);go('pond','grandson');go('pond','fetch');go('trail','hawk');go('cave','under');go('cave','fight');go('cave','pull');finish();assert.equal(past().end,'early');assert.equal(W.getDeath(SAS).killer,CHI);
// 6. Too late for the beast: three people a third each, or an old woman's last breath.
const late=(...m)=>{life(...m);start();until(6);go('pond','mark');go('trail','straight');go('cave','five');go('cave','fight');if(A().t<10)until(10);assert(A().f.out);assert(!offered('cave','pull'));go('cave','carry');};
late();go('meadow','share');finish();assert.equal(past().end,'shared',text());assert(flag('gran')&&flag('shared')&&!flag('home')&&!dead(CHI)&&!dead(GAA));
late();go('meadow','let');finish();assert.equal(past().end,'breath');assert(dead(CHI)&&!dead(GAA));
// 7. Nobody who can do it: a real death, and nobody brings him back.
life();kill(CHI);start();until(11);assert(route('meadow').st==='locked');finish();assert.equal(past().end,'grave');assert(dead(GAA)&&flag('grave')&&!flag('home'));assert.equal(W.getDeath(GAA).killer,DEI);
life();kill(CHI);start();until(6);go('trail','straight');until(11);go('meadow','bye');finish();assert.equal(past().end,'grave');
// 8. Other people in the cloaks.
life();S.ledger.flags['clay.home']=true;start();assert(!/Deidara/.test(JSON.stringify(C.scene('office'))));until(3);go('roof','small');assert(/paper wing|Konan/.test(C.scene('roof').text));go('roof','jump');finish();assert(!/Deidara/.test(text()));
life();kill(SAS);start();until(5);assert(/notebook/.test(C.scene('kan').text));go('kan','with');go('trail','straight');go('cave','five');assert(/Kakuzu/.test(C.scene('cave').text)&&!/Sasori/.test(C.scene('cave').text));go('cave','fight');go('cave','pull');finish();assert.equal(past().end,'early');
// 9. Whoever isn't there isn't there.
for(const id of [NAR,TEM,KAN,EBI,'char_baki']){life();kill(id);start();finish();assert(past());if(id===NAR)assert(!/Naruto/.test(text()));if(id===KAN)assert(!/Kankurō/.test(text()));if(id===EBI)assert(!/her brother/.test(text()));}
// 10. A child may ring the bell and go to the pond, but not into the desert. The Kazekage can give the order.
life({by:70,rank:'student',level:3});start();go('office','dogs');until(3);assert.equal(route('roof').st,'locked');until(5);go('pond','mark');assert.equal(route('trail').st,'locked');until(10);assert.equal(route('cave').st,'locked');finish();
life({rank:'kage'});start();until(1);go('cellar','order');assert(A().m.safe>=45);finish();
life();start();go('office','rest','lose');go('gate','blink','lose');until(5);go('kan','stop','lose');go('pond','fetch','lose');finish();life();start();go('gate','wheel','lose');until(3);go('roof','wave');go('roof','left','lose');go('kan','with','lose');go('trail','straight','lose');finish();life();start();until(5);go('kan','stop');go('trail','hawk');go('cave','under','lose');finish();
// 11. The event closes the eighth chapter, and the ninth can be opened after it.
if(fs.existsSync(path.join(APP,'quests/story-gaara_kazekage.json'))){life({read:7,bond:40});start();finish();Q.ensure(S);assert.equal(S.quests.resolved[BOOK+'-8'].status,'completed');Q.registerPack(BOOK,JSON.parse(fs.readFileSync(path.join(APP,'quests/story-gaara_kazekage.json'))));S.age++;const r=Q.accept(BOOK+'-9',S);assert(r.ok,r.reason);}
// 12. Afterwards.
const ready=()=>Q.allQuests().filter(d=>/^AFT-TDY-/.test(d.id)&&Q.eligibility(d,S).ok).map(d=>d.id).sort().join();
function playAll(id){const base=JSON.stringify(S),d=Q.allQuests().find(q=>q.id===id);let seen=0;
  for(let k=0;k<2;k++)for(let j=0;j<2;j++){ev('S=JSON.parse('+JSON.stringify(base)+')');S=G.state();assert(Q.accept(id,S).ok,id);
    const one=Q.liveScene(d,S.quests.active[id],S);assert(Q.choose(id,one.choices[k].id,S).ok);
    const two=Q.liveScene(d,S.quests.active[id],S);assert(Q.choose(id,two.choices[j].id,S).completed,id);seen++;}
  assert.equal(seen,4,id);}
life();start();finish();S.age++;assert.equal(ready(),'AFT-TDY-ONE');playAll('AFT-TDY-ONE');
late();go('meadow','share');finish();S.age++;assert.equal(ready(),'AFT-TDY-TWO');playAll('AFT-TDY-TWO');
life();kill(CHI);start();finish();S.age++;assert.equal(ready(),'AFT-TDY-BUCKET');playAll('AFT-TDY-BUCKET');
// 13. Random nights: nothing breaks, nobody absent speaks, every choice can really be reached.
{let i=0;const mems=['','goodnight counted','awake askedname'];const w=WALK('threedays',o=>life(Object.assign(o,{read:[0,7][i++%2],mem:mems[i%3],bond:[0,40,60][i%3],nature:['wind','fire'][i%2]})),[null],['suna'],170,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 for(const e of ['breath','grave'])assert(w.ends.includes(e),e+' can happen');
 console.log('Year 78 passed: four outcomes and a quiet night, two ways to hold the sky, two roads to the cave, other cloaks, absent people, a child, the Kazekage, the beast afterwards, three follow-ups and '+count()+' random nights. Endings: '+w.ends.join(', '));}
