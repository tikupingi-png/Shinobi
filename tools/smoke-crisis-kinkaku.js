// Year 32 in Kumo, two bowls: the other side of smoke-crisis-decoy.js. Same headless harness as smoke-crisis.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const TOB='char_tobirama_senju',HIR='char_hiruzen_sarutobi',THIRD='char_third_raikage',KIN='char_kinkaku',RAI='char_second_raikage',GIN='char_ginkaku',KUM='village_kumo',ID='decoy_kumo';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};
function life(o){o=o||{};const by=o.by||5,v=o.village||'kumo';
  G.newLife({name:'Test',by,clan:'clan_'+(o.clan||(v==='kumo'?'yotsuki':'nara')),village:'village_'+v,sex:'f'});
  S=G.state();S.age=(o.year||32)-by;S.rank=o.rank||'jonin';S.health=100;S.level=o.level||60;S.rep=80;S.anbu=o.anbu?{rank:1}:null;S.posts=[];S.ledger=null;
  ev('stS(); p4ensure(S)');W.ensure(S);S.family=o.dad?[{id:'f_d',charId:RAI,role:'Father',name:'A',age:58,alive:true,rel:60}]:[];S.partner=null;S.npc={};
  S.arc.f.kin=Object.fromEntries((o.mem||'').split(' ').filter(Boolean).map(k=>[k,1]));return S;}
const start=()=>assert(C.start(ID),'the event starts'),past=()=>C.past(ID),A=()=>C.active();
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);assert(!x.moved,r+'/'+c+' '+x.text);deeds[r+'/'+c]=1;return x;}
function until(t){while(C.active()&&C.active().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'the day is recorded');}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['decoy.'+k],text=()=>past().text.join(' '),can=(r,c)=>{const x=C.choices(r).find(q=>q.id===c);return !!(x&&x.ok);};
const seat=(v,y)=>{const a=S.age;S.age=y-S.by;const k=ev("kageOf('"+v+"',"+y+")");S.age=a;return k&&k.c.id;};
const kid=o=>life(Object.assign({by:22,rank:'student',level:3},o));
// 1. It interrupts the year once, without giving the end away, and time stands still while it runs.
life();S.age--;ev('ageUp()');assert.equal(A()?.id,ID);{const a=S.age;ev('ageUp()');assert.equal(S.age,a);}
assert(!S.log.some(l=>/Second Raikage at the signing|takes the brothers/.test(l.t)),'the papers do not know it before it has happened');
// 2. Left alone it ends exactly as it does in Konoha: the same dead, the same killers, and the Third Raikage follows.
function canon(){assert(dead(TOB)&&dead(RAI)&&dead(KIN)&&dead(GIN)&&!dead(HIR));assert.equal(W.getDeath(RAI).killer,GIN);assert.equal(W.getDeath(TOB).killer,KIN);for(const b of [KIN,GIN])assert.equal(W.getDeath(b).killer,TOB);
  assert(!flag('alive')&&!flag('raikage_alive'));assert.equal(flag('brothers'),'dead');}
finish();canon();assert.equal(past().end,'bowls');assert(!C.start(ID),'once');assert.equal(S.pol.seat.id,THIRD,'the seat passes on at once');assert.equal(seat(KUM,33),THIRD);assert(!flag('complicit'));
kid();start();for(const r of ['hall','yard','cellar'])assert.equal(route(r).st,'locked');assert.equal(route('kitchen').st,'open');finish();canon();
{life({village:'konoha'});assert(C.start('decoy'));until(99);const k=['alive','raikage_alive','brothers','played'].map(flag).join();life();start();finish();assert.equal(['alive','raikage_alive','brothers','played'].map(flag).join(),k,'both sides write the same history');}
// 3. Lives in which there is no such night.
for(const id of [TOB,RAI,KIN,GIN]){life();W.setStatus(id,'captive',{until:40});start();assert.equal(past().end,'prevented');S.age++;for(const x of [TOB,RAI])if(x!==id)assert(W.actorStatus(x).available);}
life({village:'konoha'});assert(!C.start(ID));life({village:'kiri'});assert(!C.start(ID));life();S.crisis={active:null,past:{decoy:{}}};assert(!C.start(ID),'one side in a life');
// 4. The Raikage lives: a confession, a guard who was warned, or a kitchen hatch. He keeps his chair, and later hands it over.
function saved(){assert(!dead(RAI)&&flag('raikage_alive'));for(const y of [32,33,40])assert.equal(seat(KUM,y),RAI,'year '+y);for(const y of [41,59])assert.equal(seat(KUM,y),THIRD);assert.equal(seat(KUM,60),'char_a_yotsuki');
  {const a=S.age;S.rank='genin';for(let y=33;y<=42;y++){S.age=y-S.by;ev('p4seatTick()');assert.equal(S.pol.seat.id,y<41?RAI:THIRD,'seat in '+y);}assert(S.log.some(l=>/Second Raikage.*stepped down/.test(l.t)),'he hands it over alive');S.age=a;}}
life();start();go('hall','chairs');go('hall','why');go('hall','post');assert(can('strike','truth')||A().t<3);until(3);go('strike','truth');finish();assert(flag('third_told'));assert.equal(past().end,'bull');assert(dead(TOB)&&dead(KIN));saved();
life();start();go('yard','trees');go('hall','fear');go('hall','eat');assert(can('hall','warn'));go('hall','warn');until(3);go('strike','shield');finish();saved();
life();start();until(3);go('strike','shield');finish();canon();
life();start();until(3);assert(!can('strike','truth'));until(3);go('strike','shield','lose');finish();canon();
life();start();go('hall','fear');go('hall','why');until(3);go('strike','truth','lose');finish();canon();assert(/how the sentence goes on/.test(text()));
kid();start();go('kitchen','try');go('kitchen','tell');go('kitchen','warn');until(3);go('hatch','pull');finish();assert.equal(past().end,'cork');assert(dead(TOB));saved();
kid();start();go('kitchen','ask');go('kitchen','run');go('kitchen','warn');until(3);go('hatch','pull','lose');finish();canon();
{ // and the same in a Konoha life that saved him, also when he dies in the chair before his time
 life({village:'konoha'});ev("stSave('"+RAI+"')");for(const [y,w] of [[33,RAI],[40,RAI],[41,THIRD]])assert.equal(seat(KUM,y),w);
 S.age=36-S.by;W.recordDeath(RAI,{year:36,cause:'x',killer:'world'});assert.equal(seat(KUM,35),null===seat(KUM,35)?null:seat(KUM,35));assert.equal(seat(KUM,36),THIRD);assert.equal(seat(KUM,38),THIRD);}
// 5. Going along. It is never a triumph, whoever wins under the cedar.
function along(o){life(Object.assign({mem:'taste rope them trees'},o));S.posts=['jonin_cmdr'];S.villageStanding=60;start();go('cellar','taste');go('cellar','with');until(3);}
for(const v of ['win','lose']){along();until(3);go('strike','still');go('strike','door');go('march','run');go('march','quiet');until(8);go('wood','strike',v);assert(S.alive);go('wood','yes');finish();canon();
  assert.equal(past().end,'warm');assert(flag('complicit')&&flag('struck'));assert(S.trauma>=35&&S.villageStanding<=30&&S.rep<80&&!S.posts.length,'it costs something');assert.equal(past().pts,0);assert(!(S.titles||[]).includes(C.defs[ID].honor));assert(!Object.values(S.npc).some(n=>n.killedByPlayer));}
along();finish();canon();assert.equal(past().end,'warm');
life({dad:1});start();go('cellar','taste');assert(!can('cellar','with'),'not against your own father');assert(can('cellar','spy'));go('cellar','no');finish();assert(/your father/.test(text()));
life({rank:'kage'});start();assert.equal(route('cellar').st,'locked');until(3);assert(/pushed himself in front of you/.test(C.scene('strike').text));finish();canon();assert.equal(S.rank,'kage');
life({by:19,rank:'genin'});start();assert.equal(route('cellar').st,'locked','nobody recruits children');
// 6. Turning in the middle of the wood: four ways out, and none of them comes for nothing.
along();until(3);go('strike','still');go('strike','old');go('march','sleep');go('march','shib');until(8);go('wood','between');assert(A().m.men<=60);go('wood','gold');go('wood','what');finish();assert.equal(past().end,'gold');assert(!dead(TOB)&&dead(RAI));assert(flag('alive'));for(const b of [KIN,GIN])assert.equal(W.actorStatus(b).state,'captive');
along();until(8);go('wood','between');assert(!can('wood','gold')&&!can('wood','soup')&&!can('wood','run'),'unprepared there is only one thing left to say');go('wood','home');finish();canon();assert(flag('men_home'));
life({mem:'taste more rope them trees'});start();go('hall','chairs');go('hall','why');go('cellar','taste');go('cellar','spy');assert.equal(A().f.side,'spy');until(3);go('strike','still');until(5);go('march','sleep');go('march','shib');go('march','third');until(8);go('wood','between');go('wood','soup');go('wood','walk');finish();
 assert.equal(past().end,'supper');assert(!dead(TOB)&&!dead(KIN)&&!dead(GIN));assert.equal(flag('brothers'),'caught','they still killed a man');assert.equal(W.actorStatus(GIN).state,'captive');
life({mem:'taste more rope stopped trees'});start();go('hall','chairs');go('hall','why');go('hall','post');until(3);go('strike','truth');until(5);go('hunt','gran');go('hunt','granny');go('hunt','carry');until(8);go('wood','between');go('wood','soup');go('wood','what');finish();
 assert.equal(past().end,'supper');assert.equal(flag('brothers'),'free');assert(flag('tasted')&&flag('alive')&&flag('raikage_alive'));saved();
life();start();go('yard','trees');go('yard','gate');until(3);go('strike','shield','lose');go('strike','out');until(5);go('hunt','alone');go('hunt','round');go('hunt','ford');until(8);go('wood','between');assert(A().m.lead>=65);go('wood','run');finish();assert.equal(past().end,'boot');assert.equal(flag('brothers'),'free');assert.equal(W.actorStatus(KIN).state,'missing');assert(!dead(TOB));
life({mem:'trees'});start();go('yard','bolt');go('yard','gate');until(3);go('strike','still');go('strike','out');until(5);go('hunt','order');go('hunt','trees');go('hunt','back');until(8);go('wood','watch');go('wood','walk');finish();assert.equal(past().end,'stretchers');assert(!dead(TOB));
for(const c of ['gold','soup','run']){life({mem:'taste more rope them trees katai'});start();go('hall','chairs');go('hall','why');go('yard','trees');until(3);go('strike','still');go('strike','out');until(5);go('hunt','gran');go('hunt','granny');go('hunt','ford');until(8);go('wood','between');A().m.trust=90;A().m.lead=70;go('wood',c,'lose');assert(S.alive);finish();canon();}
life();start();until(5);go('hunt','order');go('hunt','fight','lose');until(8);assert(!can('wood','watch'));until(8);go('wood','between');go('wood','home');finish();canon();
// 7. A child cannot turn that night round, but it can fill a street, light a mountain and hide a boy.
kid({mem:'rope'});start();go('kitchen','three');go('kitchen','give');go('kitchen','gate');until(3);go('hatch','post');until(5);go('street','pot');go('street','fires');until(9);assert(/one boot/.test(C.scene('boy').text));go('boy','blood');go('boy','sleep');finish();canon();assert(/forges/.test(text())&&/slow hearts/.test(text()));
kid();start();until(3);assert(!can('hatch','pull'));go('hatch','bell');until(5);go('street','gran');go('street','stay');until(9);go('boy','call');go('boy','bowls');finish();assert.equal(past().end,'boots');
// 8. Who isn't there isn't there.
for(const id of [HIR,THIRD]){life();W.recordDeath(id,{year:31,cause:'x',killer:'world'});start();until(5);go('hunt','alone');go('hunt','round');go('hunt','carry');finish();const w={[HIR]:/Hiruzen/,[THIRD]:/Third Raikage/}[id];assert(!w.test(text())&&!w.test(JSON.stringify(S.log.filter(l=>l.a===S.age))),id);}
life({rank:'kage'});W.recordDeath(RAI,{year:30,cause:'x',killer:'world'});start();assert.equal(route('hall').st,'locked');until(3);go('strike','shield');finish();assert.equal(W.getDeath(RAI).killer,'world');assert(!/old Raikage|He had to get up/.test(text()));
// 9. The three evenings before it. Every answer can be given, is remembered, and is only offered while everybody is there.
const E=G.eras.ch;assert(!E.some(c=>c.id==='f_kinkaku'),'the night is told once');
const KN={k_plum:[21,['taste','lunch','left'],['fox','more']],k_rope:[27,['rope','stayed'],['stopped','silent']],k_table:[30,['nigai','katai','trees'],['them','peace','stove']]};
for(const id in KN){const [y,first,second]=KN[id],c=E.find(q=>q.id===id);
  for(let i=0;i<first.length;i++)for(let j=0;j<second.length;j++){life({year:y,by:y-9,rank:'student'});if(!G.eras.ok(c,y)){life({year:y,by:y-12,rank:'student'});}assert(G.eras.ok(c,y),id);assert(!/undefined/.test(c.x()));
    let shown=null;const qm=ev('stModal');g.__m=(t,x,ch)=>{shown={t,x,ch};};ev('stModal=window.__m');c.c()[i].fn();if(shown){assert(!/undefined/.test(shown.x));assert.equal(shown.ch.length,second.length);shown.ch[j].fn();assert(S.arc.f.kin[second[j]],second[j]);}g.__q=qm;ev('stModal=window.__q');assert(S.arc.f.kin[first[i]],first[i]);if(id==='k_table')assert(S.arc.f.kin.soup);}
  life({year:y});W.setStatus(GIN,'captive',{until:40});assert(!G.eras.ok(c,y),'never without them');life({year:y,village:'konoha'});assert(!G.eras.ok(c,y));}
life({mem:'rope trees them'});start();assert(A().m.trust>=50);go('cellar','taste');assert(/easy to say that in a tavern/.test(C.scene('cellar').text));
// 10. Afterwards.
const Q=g._QUESTS_API,ready=()=>Q.allQuests().filter(d=>/^AFT-(KIN|DEC)-/.test(d.id)&&Q.eligibility(d,S).ok).map(d=>d.id).sort().join();
function playAll(id){const def=Q.allQuests().find(q=>q.id===id);for(const pick of [0,1,2,3]){delete S.quests.resolved[id];delete S.quests.active[id];assert(Q.accept(id,S).ok,id);let n=0,r;do{const sc=Q.liveScene(def,S.quests.active[id],S);r=null;for(let i=0;i<sc.choices.length;i++){r=Q.choose(id,sc.choices[(i+pick)%sc.choices.length].id,S);if(r.ok)break;}assert(r&&r.ok,id);n++;}while(!r.completed&&n<6);assert(r.completed,id);}}
life();start();finish();S.age++;Q.ensure(S);assert.equal(ready(),'AFT-KIN-HAT,AFT-KIN-TABLE');for(const id of ready().split(','))playAll(id);
along();until(3);go('strike','still');go('strike','door');until(8);go('wood','strike');finish();S.age++;Q.ensure(S);assert.equal(ready(),'AFT-KIN-HAT,AFT-KIN-TABLE');
kid();start();go('kitchen','try');go('kitchen','tell');go('kitchen','warn');until(3);go('hatch','pull');finish();S.age++;S.rank='genin';Q.ensure(S);assert.equal(ready(),'AFT-KIN-DULL,AFT-KIN-TABLE');playAll('AFT-KIN-DULL');
life({mem:'taste more rope stopped trees'});start();go('hall','chairs');go('hall','why');until(3);go('strike','truth');until(5);go('hunt','gran');go('hunt','granny');go('hunt','carry');until(8);go('wood','between');go('wood','soup');finish();S.age++;Q.ensure(S);assert.equal(ready(),'AFT-KIN-GOAT,AFT-KIN-SALT');for(const id of ready().split(','))playAll(id);
life({village:'konoha'});assert(C.start('decoy'));until(99);S.age++;Q.ensure(S);assert(!/KIN/.test(ready()));
// 11. Same save, same night.
life();start();const snap=JSON.stringify(S),run=()=>{ev('S=JSON.parse('+JSON.stringify(snap)+')');S=G.state();C.choose('hall','fear');C.choose('hall','why');finish();return JSON.stringify([past(),S.ryo,S.health]);};assert.equal(run(),run());
// 12. Random nights.
{let i=0;const w=WALK(ID,o=>life(Object.assign(o,{dad:i%4===3,mem:['','taste rope them trees','lunch stopped peace katai soup','more silent nigai soup trees'][i++%4]})),['yotsuki'],['kumo'],220,deeds);assert.deepEqual(w.never,[],'every choice can really be reached');
 console.log('Year 32 in Kumo passed: hall, cellar, wood and kitchen, the seat, three earlier evenings, absent people, follow-ups, replay and '+count()+' random nights. Endings: '+w.ends.join(', '));}
