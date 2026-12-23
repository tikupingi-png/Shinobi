// Year 50, the Sannin against Hanzō. Same headless harness as smoke-crisis.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const TSU='char_tsunade_senju',JIR='char_jiraiya',ORO='char_orochimaru',HAN='char_hanzo_ame',YAH='char_yahiko',HIR='char_hiruzen_sarutobi',NAG='char_nagato_uzumaki',BOOK='canon-tsunade_senju',THREE=[TSU,JIR,ORO];
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||20,v=o.village||'konoha';
  G.newLife({name:'Test',by,clan:'clan_'+(o.clan||'nara'),village:'village_'+v,sex:'f'});
  S=G.state();S.age=50-by;S.rank=o.rank||'jonin';S.health=100;S.level=o.level||60;S.rep=80;S.anbu=o.anbu?{rank:1}:null;S.posts=[];S.ledger=null;S.wars={};
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=[];S.partner=null;S.npc={};const q=g._QUESTS_API.ensure(S);(q.stories??={})[BOOK]=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,true]));for(let i=1;i<=(o.read||0);i++)q.resolved[BOOK+'-'+i]={status:'completed',year:48};
  if(o.bond)S.npc[TSU]={met:1,rel:o.bond,mt:{how:'x',y:40}};if(o.pal){const p=ev("NPCSIM.pool('village_konoha',{min:18,max:30})")[0];assert(p,'somebody to be friends with');S.npc[p.id]={met:1,rel:70,mt:{how:'x',y:40}};life.pal=p;}return S;}
const start=(id='sannin')=>assert(C.start(id),'the event starts'),past=(id='sannin')=>C.past(id),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' came too late');deeds[A()?.id+'/'+r+'/'+c]=1;deeds[r+'/'+c]=1;return x;}
function until(t){while(C.active()&&C.active().t<t)assert(C.wait());}
function finish(id){until(99);assert(past(id),'the day is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['sannin.'+k],text=id=>past(id).text.join(' '),has=(r,c)=>C.choices(r).some(x=>x.id===c&&x.ok);
const kid=o=>life(Object.assign({by:40,rank:'student',level:3},o)),alive=()=>{for(const id of [...THREE,HAN])assert(!dead(id),id);};

// 1. It interrupts the year once, through the old doorway, and time stands still while it runs. The old pop-up is gone.
life();S.age--;ev('ageUp()');assert.equal(A()?.id,'sannin');{const a=S.age;ev('ageUp()');assert.equal(S.age,a);}
assert.equal(ev("ST_EV.filter(function(e){return e.id==='hanzo'}).length"),1);
// 2. Left alone it goes the way everybody remembers it: the three live, Hanzō lives, the carts pay for it. One telling, no contradicting news.
finish();assert.equal(past().end,'three');alive();assert(!C.start('sannin'),'once');assert.equal(S.arc.done.hanzo,50);assert(!S.arc.f.beatHanzo);assert(/Four carts/.test(text()));
assert(!ev("ST_EV.filter(function(e){return e.id==='hanzo'})[0].pre()"),'the pop-up does not come back');
assert.equal(ev('worldLines(50)').filter(x=>/Sannin/.test(x)).length,1,'told once: '+ev('worldLines(50)').filter(x=>/Sannin/.test(x)));
life();assert.equal(ev('worldLines(50)').filter(x=>/Sannin/.test(x)).length,0,'nothing is known beforehand');assert.equal(ev('erNewsYear(50)'),null);
life({village:'kumo',clan:'yotsuki'});assert(!C.start('sannin'));assert(/Sannin/.test(ev('erNewsYear(50)')),'other villages still read it in the papers');
// 3. Lives in which it never comes to that.
for(const id of [HAN,JIR,ORO]){life();W.setStatus(id,'captive',{until:60});start();assert.equal(past().end,'prevented');assert(!/Sannin/.test(ev('erNewsYear(50)')));}
life();S.wars.ww2={out:'prevented'};start();assert.equal(past().end,'prevented');
life();W.recordDeath(TSU,{year:48,cause:'x',killer:'world'});assert(!C.start('sannin'));
// 4. All eleven carts: earned step by step.
life({read:9,mem:'lookrunning vinegar'});start();go('carts','ears');go('carts','keepit');go('carts','look');until(3);go('mist','cloths');go('mist','breath');until(6);go('river','rope');go('river','back');finish();
assert.equal(past().end,'carts');alive();assert(flag('suzu')&&flag('hachi'));assert(/HASN’T SEEN ANYTHING/.test(text())&&/ONE MORE STEP/.test(text())&&/teaches it to everyone/.test(text()));
life();start();go('carts','steps');go('carts','throw');until(6);go('river','rope','lose');finish();assert.equal(past().end,'three','half of it is not enough');
// 5. The friend on the third cart is really at stake, and never a face from the history books.
life({pal:1});start();const pal=life.pal.id;assert.equal(A().f.pal,pal);go('carts','ears');go('carts','keepit');go('carts','top');assert.equal(C.scene('carts').who,pal);go('carts','both');finish();
assert(W.getDeath(pal),'fell');assert.equal(W.getDeath(pal).killer,HAN);assert(ev("!NPCSIM.can('"+pal+"').ok"),'and is not met again next year');assert(text().includes(life.pal.name));
life({pal:1});start();go('carts','ears');go('carts','throw');go('carts','top');go('carts','same');finish();assert(!W.getDeath(life.pal.id));assert(/sup-per/i.test(text()));
life({pal:1});start();until(6);go('river','chain');go('river','back','lose');finish();assert(!W.getDeath(life.pal.id),'one person can be carried');
life({bond:70});assert.equal((start(),A().f.pal),null,'Tsunade is not the friend on the cart');finish();
// 6. In front of Hanzō. Nobody wins, and there is more than one way of not losing.
for(const v of ['win','lose']){life({bond:60});start();until(6);go('hanzo','joke');go('hanzo','fight',v);assert(S.alive);finish();assert.equal(past().end,v==='win'?'four':'three');assert.equal(!!S.arc.f.beatHanzo,v==='win');alive();}
life({rank:'genin',by:36});start();until(6);assert.equal(route('hanzo').st,'locked','a stranger does not get that far');finish();
life();start();until(6);go('hanzo','tired');assert(!has('hanzo','bet'),'only somebody who knows how she bets');go('hanzo','stand');go('hanzo','mask');finish();assert(flag('face'));
life();start();until(6);go('hanzo','joke');go('hanzo','stand','lose');assert(!has('hanzo','mask'),'he takes it off for nobody who has not spoken to him');go('hanzo','baker');finish();
life({read:9,mem:'againstme secret turnipday',bond:80});start();go('three','turnip');go('three','stand');until(6);go('hanzo','whose');{const x=go('hanzo','bet');assert(/SAYS THAT YOU’LL KILL US ALL/.test(x.text));}go('hanzo','names');until(9);go('fire','turn');{const x=go('fire','debt');assert(/You paid HANZŌ/.test(x.text));}finish();
assert.equal(past().end,'mask');alive();for(const k of ['suzu','hachi','bet','turnip'])assert(flag(k),k);assert(/ten ryō/i.test(ev('erNewsYear(50)')));
life({read:9,mem:'againstme',bond:80});start();until(6);go('hanzo','joke');go('hanzo','bet','lose');finish();assert.equal(past().end,'three');
// 7. It remembers the book.
for(const [mem,at,r,pre,c,word] of [['turnipday',0,'three',[],'turnip',/raining on all of us/],['holdsstone',10,'fire',['let'],'stone',/makes twenty/],['dansnote',10,'fire',['let'],'note',/I would make it again/],['stoodthere',3,'ibuse',['dark'],'bell',/DING/],['lookrunning',0,'carts',['ears','keepit'],'look',/boy on a stone nose/]]){
  life({read:9,mem,bond:70});start();until(at);pre.forEach(x=>go(r,x));assert(word.test(go(r,c).text),mem);
  life({bond:70});start();until(at);for(const x of pre)go(r,x==='dark'?'three':x);assert(!has(r,c),'without '+mem+' it is not offered');}
for(const [mem,word] of [['secret','only one who knows why'],['toldthem','Jiraiya has already looked round'],['','strikes you as odd']]){life({mem});start();go('three','letter');assert(C.scene('three').text.includes(word),mem);}
life({read:5});start();assert(/It’s YOU/.test(C.scene('carts').text));life();start();assert(!/It’s YOU/.test(C.scene('carts').text));
life({rank:'kage'});start();assert(/You’re the Hokage/.test(C.scene('three').text));until(6);assert(/I’m in charge/.test(C.scene('hanzo').text));
life();start();assert(!A().f.shield);until(8);assert(A().f.frozen,'nobody stood in front of her');life();start();go('three','letter');go('three','stand');until(8);assert(!A().f.frozen);
// 8. The hut stays empty if one of the three children isn't there.
life();W.recordDeath(YAH,{year:49,cause:'x',killer:'world'});start();until(10);assert.equal(route('hut').st,'locked');finish();assert(!/Jiraiya’s stayed/.test(text()));
life();start();until(10);go('hut','jir');finish();assert(/didn’t tell anybody/.test(text()));
// 9. Those who are too young bring the carts home from Konoha, but only with all three things.
const deedsHome=[['slug','hello','old'],['gate','street'],['beds','ring','run']],at=[0,3,6];
for(let skip=-1;skip<3;skip++){kid();start();assert.equal(route('three').st,'locked');deedsHome.forEach(([r,...cs],i)=>{if(i===skip)return;until(at[i]);cs.forEach(c=>go(r,c));});finish();assert.equal(past().end,skip<0?'carts':'three');alive();}
kid({read:5});start();go('slug','tsu');assert(/ALWAYS said so/.test(go('slug','four').text));
kid();W.recordDeath(HIR,{year:49,cause:'x',killer:'world'});start();until(3);assert(!/Hiruzen/.test(C.scene('gate').text));
// 10. The event is the last chapter of her book. It closes by itself, once, and only for those who have read the book.
const Q=g._QUESTS_API,book=BOOK+'-10';
life({read:9,bond:60});start();finish();Q.ensure(S);assert.equal(S.quests.resolved[book].status,'completed');assert.equal(S.quests.resolved[book].endingId,past().end);{const n=S.quests.consequences.length;Q.ensure(S);assert.equal(S.quests.consequences.length,n,'once');}
life({read:4});start();finish();Q.ensure(S);assert(!S.quests.resolved[book]);
// 11. Afterwards: the breakfast decides whether she goes, the turnip waits, the bread is burnt.
const ready=()=>Q.allQuests().filter(d=>/^AFT-SAN-/.test(d.id)&&Q.eligibility(d,S).ok).map(d=>d.id).sort().join();
function playAll(id,last){assert(Q.accept(id,S).ok,id);let n=0,r;do{const d=Q.allQuests().find(q=>q.id===id),sc=Q.liveScene(d,S.quests.active[id],S);assert(!/undefined|[{}]/.test(sc.prompt));r=null;for(const ch of last?[...sc.choices].reverse():sc.choices){r=Q.choose(id,ch.id,S);if(r.ok)break;}assert(r&&r.ok,id);n++;}while(!r.completed&&n<6);assert(r.completed,id);}
const breakfast=(ids)=>{assert(Q.accept('AFT-SAN-BREAKFAST',S).ok);for(const k of ids){const r=Q.choose('AFT-SAN-BREAKFAST',k,S);assert(r.ok,k+' '+r.reason);}};
life({bond:80});start();finish();S.age++;assert.equal(ready(),'AFT-SAN-BREAKFAST,AFT-SAN-TURNIP');playAll('AFT-SAN-TURNIP');breakfast(['girl','teach','bet']);S.age++;assert.equal(ev("hxAway('"+TSU+"')"),false,'she has stayed');
life({bond:80});start();finish();S.age++;playAll('AFT-SAN-TURNIP',1);breakfast(['bag','teach','free','toss']);S.age++;assert.equal(ev("hxAway('"+TSU+"')"),true,'she has gone, and owes twenty');
life();start();finish();S.age++;S.npc[TSU]={met:1,rel:10};assert(Q.accept('AFT-SAN-BREAKFAST',S).ok);assert(Q.choose('AFT-SAN-BREAKFAST','middle',S).ok);assert(!Q.choose('AFT-SAN-BREAKFAST','teach',S).ok,'nobody stays for a stranger');
// 12. The same day from the other side of the road, once per life: here or in Hanzō's book, never both.
const ame=o=>life(Object.assign({village:'ame',clan:'uzumaki'},o));
ame();start('sannin_ame');go('ridge','wind');go('cross','pot');go('cross','cloth');until(5);go('watch','cough');until(7);go('back','bread');assert.equal(past('sannin_ame').end,'hill');alive();assert.equal(ev('worldLines(50)').filter(x=>/Sannin/.test(x)).length,1);
{S.quests.resolved['canon-hanzo_ame-5']={status:'completed',year:49};const d=Q.getQuest('canon-hanzo_ame-6');if(d)assert.match(Q.eligibility(d,S).reason,/already been told/);S.age++;assert.equal(ready(),'AFT-SAN-STOVE');playAll('AFT-SAN-STOVE');}
ame();start('sannin_ame');finish('sannin_ame');assert.equal(past('sannin_ame').end,'dark');alive();
ame();S.quests.resolved['canon-hanzo_ame-5']={status:'completed',year:49};assert(!C.start('sannin_ame'),'whoever reads it in his book reads it there');
ame();S.quests.resolved['VQ-AME-01']={status:'completed',year:48};assert(!C.start('sannin_ame'));
ame({by:40,rank:'student'});start('sannin_ame');assert.equal(route('ridge').st,'locked');go('cross','carry');finish('sannin_ame');
// 13. Same save, same day.
life({pal:1});start();const snap=JSON.stringify(S),run=()=>{ev('S=JSON.parse('+JSON.stringify(snap)+')');S=G.state();C.choose('three','letter');C.choose('carts','ears');C.choose('carts','keepit');until(3);C.choose('mist','push');finish();return JSON.stringify([past(),S.ryo,S.health]);};assert.equal(run(),run());
// 14. Random days on both sides.
{let i=0;const mems=['','turnipday stoodthere lookrunning vinegar secret holdsstone againstme palmed','voices pumpkin toldthem dansnote mudline'];
 const w=WALK('sannin',o=>life(Object.assign(o,{read:[0,9,9][i++%3],mem:mems[i%3],bond:[0,60,70][i%3],pal:i%2})),['nara','uchiha','senju'],['konoha'],220,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 const a=WALK('sannin_ame',o=>ame(o),['uzumaki'],['ame'],80);assert.deepEqual(a.never,[]);
 console.log('Year 50 passed: cart road, home, Hanzō, absent people, last chapter, breakfast, Ame, replay and '+count()+' random days. Endings: '+w.ends.join(', ')+' / '+a.ends.join(', '));}
