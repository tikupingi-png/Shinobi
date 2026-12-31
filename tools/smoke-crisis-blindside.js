// Year 67 in Konoha: Mukai Kohinata, his blind side, his lock and his son's shoes. Same headless harness as smoke-crisis-wetpaint.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const IT='char_itachi_uchiha',SH='char_shisui_uchiha',DA='char_danzo_shimura';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||43,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:o.clan?'clan_'+o.clan:'clanless',village:'village_'+v,sex:'f'});
  S=G.state();S.age=67-by;S.rank=o.rank||'chunin';S.health=100;S.level=o.level||30;S.rep=80;S.anbu=o.anbu?{rank:1,codename:'Owl',mask:'owl',missions:3,story:0}:null;S.posts=[];S.ledger=null;S.jin=null;S.bj=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=o.sib?[{id:'f_cc_itachi',name:'Itachi Uchiha',role:o.sib+' brother',age:10,alive:true,rel:60,charId:IT,sib:true}]:[];S.partner=null;S.npc={};Q.ensure(S);return S;}
const twin=o=>life(Object.assign({by:57,rank:'genin',clan:'uchiha',sib:'Twin'},o)),old=o=>life(Object.assign({by:50,clan:'uchiha',sib:'Younger'},o));
const start=()=>assert(C.start('blindside'),'the event starts'),past=()=>C.past('blindside'),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[r+'/'+c]=1;return x;}
function until(t){while(A()?.id==='blindside'&&A().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'it is recorded');}
const flag=k=>S.ledger.flags['blindside.'+k],text=()=>past().text.join(' '),offered=(r,c)=>C.choices(r).some(x=>x.id===c&&!x.why&&x.ok),strong={level:75,rank:'jonin'};
// 1. It comes in its year, to everybody who's old enough, and once.
for(let i=0;i<12;i++){life({rank:['genin','chunin','jonin'][i%3]});S.age--;ev('ageUp()');if(!S.alive)continue;assert.equal(A()?.id,'blindside','life '+i);finish();assert(!C.start('blindside'),'once');}
life({by:58,rank:'genin'});assert(!C.start('blindside'),'a child stays at home');life({rank:'student'});assert(!C.start('blindside'));life({village:'suna'});assert(!C.start('blindside'));
twin();start();finish();
// 2. Left alone it goes as it's told.
life();start();finish();assert.equal(past().end,'told',text());assert(/His own hand was quicker/.test(text())&&/haven’t seen that/.test(text()));assert.equal(flag('end'),'told');
// 3. Without Shisui or Itachi nobody goes after him.
life();W.recordDeath(SH,{year:65,cause:'x',killer:'world'});C.start('blindside');for(let k=0;A()&&k<3;k++)C.wait();assert.equal(past()?.end,'prevented');assert.equal(flag('end'),'gone');
// 4. Three ways to bring him home: the lock heard in the reeds, the lock he tells you about, no eyes at all.
life();start();until(4);go('ferry','listen');while(A()&&!A().f.held)C.wait();go('still','tie');assert.equal(past().end,'caught',text());assert(/Four of you/.test(text()));
life();start();go('shoes','boy');until(5);go('chair','boyq');while(!A().f.held)C.wait();go('still','tie');assert.equal(past().end,'caught');
life(strong);start();go('shoes','wall');until(3);go('itachi','plan');until(7);go('mukai','gap');go('still','tie');assert.equal(past().end,'caught');
life(strong);start();until(7);assert(!offered('mukai','gap'),'his blind side has to be found first');go('mukai','fight');assert(A().f.beat);until(99);assert.equal(past().end,'caught','beaten and nobody decides: Itachi reads the first line');
// 5. A hand's breadth short, if nobody knew.
life();start();while(!A().f.held)C.wait();assert(!offered('still','go'));go('still','tie');assert.equal(past().end,'told');assert(/hand’s breadth/.test(text()));
// 6. Let him go, or do it oneself.
life(strong);start();go('shoes','boy');until(5);go('chair','boyq');until(7);go('mukai','fight');go('still','go');assert.equal(past().end,'spared');assert(/blue door/.test(text()));
life(strong);start();until(7);go('mukai','fight');assert(!offered('still','go'),'he would not believe a stranger');go('still','kill');assert.equal(past().end,'killed');
// 7. The fight gets easier the better one knows him.
{const c=C.defs.blindside.routes.find(r=>r.id==='mukai').stages[0].ch[0],q=n=>c.fight({m:{side:n}}).adj;assert(q(0)>q(30)&&q(30)>q(50)&&q(50)>q(80));assert.equal(c.fight({m:{side:0}}).tier,'S');}
// 8. Who one is changes what's said and what one can do.
const intro=()=>C.defs.blindside.intro(),seen=new Set();
for(const f of [()=>twin(),()=>old(),()=>life({clan:'uchiha'}),()=>life({anbu:1}),()=>life({rank:'kage'}),()=>life()]){f();seen.add(intro());}assert.equal(seen.size,6,'six beginnings');
twin();start();until(1);assert(offered('itachi','swap')&&!offered('itachi','carry'));go('itachi','swap');until(7);assert(A().m.side>=40);finish();assert(/on both of you/.test(text()));
old();start();until(1);assert(offered('itachi','carry')&&!offered('itachi','swap'));go('itachi','carry');while(!A().f.held)C.wait();assert(/his bag/.test(C.scene('still').text));finish();assert(/Always/.test(text()));
life();start();until(1);assert(!offered('itachi','swap')&&!offered('itachi','carry'));finish();
// 9. Seven years later his son comes, in every life he can come in, once.
const E=()=>ev("ST_EV.find(e=>e.id==='blindside_boy')");
for(const [e,re] of [['told',/What was he LIKE/],['killed',/What was he LIKE/],['caught',/One|tied you up/],['spared',/GREW OUT/]])for(let k=0;k<3;k++){life();start();finish();S.ledger.flags['blindside.end']=e;assert(E().pre());
  ev('window.__oq=queueModal;queueModal=function(x){window.__m=x;}');E().run();ev('queueModal=window.__oq');const m=g.__m;assert(re.test(m.text),e);assert(!/undefined|NaN/.test(m.text));if(!m.choices[k])continue;m.choices[k].fn();assert(!E().pre(),'once');}
life();assert(!E().pre(),'nobody was there');
// 10. Saving in the middle, and random days.
life();start();go('order','line');{const a=JSON.stringify(S.crisis);assert.equal(JSON.stringify(JSON.parse(JSON.stringify(S)).crisis),a);}finish();
for(const c of ['why','ten']){life();start();go('order',c);finish();}
{const w=WALK('blindside',o=>life(Object.assign(o,{by:Math.min(o.by,54)})),[null,'nara','uchiha','hyuga'],['konoha'],400,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 console.log('Year 67 in Konoha passed: four ways it can end, six beginnings, a lock, a blind side, a pair of shoes and '+count()+' random days. Endings: '+w.ends.join(', '));}
