// Historical Event Engine + the night of the Nine-Tails: freeze, routes, divergent endings, reloads, consequences.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,ev=g.__ev,C=g.CRISIS,MI='char_minato_namikaze',KU='char_kushina_uzumaki',HI='char_hiruzen_sarutobi',FU='char_fugaku_uchiha',IR='char_iruka_umino';
let S;
function life(o={},prep){ // a life that is about to turn the page into Year 62
  G.newLife({name:'T',clan:o.clan||'clan_nara',village:o.village||'village_konoha',sex:'f',by:62-(o.age||25)});S=G.state();S.age=(o.age||25)-1;
  S.rank=o.rank||'jonin';S.level=o.level||60;S.health=100;Object.keys(S.stats).forEach(k=>S.stats[k]=o.stat??70);ev('p4ensure(S)');if(prep)prep(S);return S;}
const begin=(o,prep)=>{life(o,prep);S.arc=S.arc||{};ev('S.age++');assert(C.start('kyuubi'),'crisis starts');return S;};
const A=()=>S.crisis.active,past=()=>S.crisis.past.kyuubi,fl=k=>S.ledger.flags['kyuubi.'+k];
const learn=n=>{const id=ev(`(function(){var r=null;D.clans.forEach(function(c){clanNodes(c.id).forEach(function(n){if((n.technique_ids||[]).indexOf('${n}')>=0)r=r||n.id;});});return r;})()`);assert(id,'node for '+n);S.learned[id]=1;};
const idle=(to=99)=>{let i=0;while(A()&&A().t<to&&i++<30)C.wait();};
const go=(r,c,res)=>{const o=C.choose(r,c,res);assert(o.ok,r+'/'+c+': '+o.reason);return o;};
const st=id=>g.WLEDGER.actorStatus(id).state;
let n=0;const t=(name,f)=>{try{f();n++;console.log('ok  '+name);}catch(e){console.error('SMOKE-CRISIS FAIL: '+name+'\n'+e.stack);process.exit(1);}};

t('a full year-turn starts the crisis, once, without the canon headline',()=>{
  for(let i=0;i<4;i++){life();ev('ageUp()');if(!S.alive)continue;assert(A(),'active after age-up');assert.equal(S.age,25);
    assert(!S.log.some(e=>/at the cost of his life/.test(e.t)),'headline spoiled the outcome');
    assert(!S.log.some(e=>e.a===25&&/council votes|voted in|Council vote/i.test(e.t)),'the seat was decided before the night');idle();assert(past());assert(!C.start('kyuubi'));
    if(S.alive&&S.rank!=='kage'&&past().end==='reaper'){assert.notEqual(S.pol.seat.id,MI,'a dead Hokage still holds the seat');assert(S.log.some(e=>e.a===25&&/council votes|voted in|Council vote/i.test(e.t)),'the council votes after the night');}}});
t('the year and ordinary actions stay frozen, also after a reload',()=>{
  begin();C.wait();const age=S.age,act=S.actions;ev('ageUp()');assert.equal(S.age,age);
  assert.equal(ev('useAction()'),false);assert.equal(ev('useTrain()'),false);assert.equal(ev('useRel()'),false);assert.equal(S.actions,act);
  ev('S=JSON.parse(JSON.stringify(S))');S=G.state();assert.equal(A().t,1);ev('ageUp()');assert.equal(S.age,age);
  assert.equal(g.ShinobiLife.quests.eligibility({id:'AFT-KYU-CHAIR'},S).ok,false);idle();ev('ageUp()');assert.equal(S.age,age+1,'time moves again');});
t('left alone, the night ends as history tells it',()=>{
  for(let i=0;i<15;i++){begin();idle();assert.equal(past().end,'reaper');assert.equal(st(MI),'dead');assert.equal(st(KU),'dead');assert.equal(st(HI),'available');
    assert.equal(g.BJ&&ev("bjWho('kurama').cid"),'char_naruto_uzumaki');assert.equal(ev("kageOf('village_konoha',62).c.id"),HI);assert(fl('uchiha_blamed'));}});
t('a save made mid-night replays to the same result',()=>{
  begin({stat:40});idle(2);const snap=JSON.stringify(S),run=()=>{ev('S=JSON.parse('+JSON.stringify(snap)+')');S=G.state();C.choose('evac','voice');C.choose('line','bait');idle();return JSON.stringify([past(),S.ledger.flags]);};
  const a=run();for(let i=0;i<5;i++)assert.equal(run(),a);});
t('holding the birth chamber prevents everything',()=>{
  begin({},s=>{s.kg.kg_byakugan={stage:1,mastery:10};});go('chamber','sense');assert(!past());go('chamber','fight','win');
  assert.equal(past().end,'foiled');assert.equal(st(MI),'available');assert.equal(st(KU),'available');assert.equal(ev("bjWho('kurama').cid"),KU);assert.equal(fl('attack'),false);});
const save4=()=>{learn('tq_uzumaki_barrier_seal');go('patrol','family');idle(2);go('hunt','study','win');go('hunt','break');idle(7);};
t('a shared seal saves Minato, who stays Hokage for years',()=>{
  begin({stat:100,level:90},s=>{s.npc[KU]={rel:70,met:1};});save4();go('forest','in');go('forest','give','win');idle(10);go('rite','anchor');idle();
  assert.equal(past().end,'shared');assert.equal(st(MI),'available');assert.equal(st(KU),'available');
  assert.equal(ev("kageOf('village_konoha',62).c.id"),MI);for(let i=0;i<5&&S.alive;i++){S.health=100;ev('ageUp()');}
  if(S.alive&&S.rank!=='kage')assert.equal(ev("kageOf('village_konoha',curYear()).c.id"),MI,'still Hokage in '+ev('curYear()'));
  assert(g.WLEDGER.eventsFor({type:'leadership'}).length===1);});
t('returning the fox, and becoming its vessel, both change the host',()=>{
  const prep=s=>{s.npc[KU]={rel:70,met:1};};
  begin({stat:100,level:90},prep);save4();go('forest','in');go('forest','give','win');A().m.kushina=80;idle(10);go('rite','home');idle();
  assert.equal(past().end,'returned');assert.equal(ev("bjWho('kurama').cid"),KU);
  begin({stat:100,level:90},prep);save4();go('forest','in');go('forest','give','win');idle(10);go('rite','me');idle();
  assert.equal(past().end,'vessel');assert.equal(S.jin.k,'kurama');assert(ev("bjWho('kurama').you"));});
t('absent leaders change who pays: Hiruzen, or nobody',()=>{
  begin({},s=>{s.killed={[MI]:61};});idle();assert.equal(st(MI),'dead');assert(['professor'].includes(past().end),past().end);assert.equal(st(HI),'dead');
  begin({},s=>{s.killed={[MI]:61,[HI]:61};});idle();assert.equal(past().end,'loose');assert(ev("bjWho('kurama').wild"));});
t('captives and the missing do not act, lead routes or appear on the field',()=>{
  begin({},s=>{s.captives=[{id:FU,cid:FU}];s.npc[MI]={rel:0,met:1,missing:true};});idle(2);
  const p=C.routes().find(r=>r.id==='police');assert.equal(p.st,'locked');assert.match(p.why,/Fugaku/);idle();assert.equal(past().end,'professor');assert.equal(st(MI),'missing');});
t('earlier choices prevent the attack',()=>{
  for(const prep of [s=>{s.arc={done:{},prev:{},f:{obitoSaved:1}};},s=>{s.killed={[KU]:60};},()=>ev("bjMakeHost('kurama','offer',10)")]){begin({},prep);assert(!A());assert.equal(past().end,'prevented');assert.equal(st(MI),'available');}
  assert.equal(S.jin&&S.jin.k,'kurama','the player keeps the fox');assert(ev("bjWho('kurama').you"));
  life({},s=>{s.arc={done:{},prev:{},f:{obitoSaved:1}};});ev('ageUp()');if(S.alive){assert.equal(past().end,'prevented');assert(!S.log.some(e=>/at the cost of his life/.test(e.t)));
    if(S.rank!=='kage'){assert.equal(S.pol.seat.id,MI);const L=S.wh.vil.village_konoha.line;assert.equal(L.length,4);assert.equal(L[3].to,null,'nobody replaces a living Hokage');}}});
t('routes respect age, rank, clan and the clock',()=>{
  begin({age:8,rank:'student',level:3,stat:20});const by=()=>Object.fromEntries(C.routes().map(r=>[r.id,r.st]));
  assert.equal(by().chamber,'locked');idle(2);const s=by();assert.equal(s.line,'locked');assert.equal(s.hunt,'locked');assert.equal(s.command,'locked');assert.equal(s.academy,'open');assert.equal(s.evac,'open');assert.equal(s.patrol,'missed');
  assert.equal(C.choose('line','bait').ok,false);assert.equal(C.choose('patrol','family').ok,false);idle();assert(past());
  begin({clan:'clan_uchiha',rank:'genin',age:13,level:12});idle(2);assert.equal(C.routes().find(r=>r.id==='police').st,'open');});
t('changing place costs time; space-time techniques remove the road',()=>{
  begin();idle(2);go('evac','voice');assert.equal(A().t,3);go('line','bait');assert.equal(A().t,5,'one for the road, one for the deed');
  begin();S.learned.sg_ftg_core=1;idle(2);go('evac','voice');go('line','bait');assert.equal(A().t,4);});
t('nobody can complete every route',()=>{
  begin({level:99,stat:100});S.learned.sg_ftg_core=1;let done=0,i=0;while(A()&&i++<40){const r=C.routes().find(x=>x.st==='open'),c=r&&C.choices(r.id).find(x=>x.ok);if(c)C.choose(r.id,c.id,'win');else C.wait();}
  done=past().routes.length;assert(done<C.defs.kyuubi.routes.length);});
t('a fight survives a reload and is settled exactly once',()=>{
  begin();idle(2);A().pend={r:'hunt',c:'duel'};ev('S=JSON.parse(JSON.stringify(S))');S=G.state();
  assert.equal(C.wait(),false);assert.equal(C.choose('evac','voice').ok,false);const p=A().pts;assert(C.settle('win').ok);assert.equal(A().pts,p+7);assert.equal(C.settle('win').ok,false);assert.equal(A().pts,p+7);});
t('either-or choices lock the alternative, and police change the blame',()=>{
  begin({clan:'clan_uchiha'});idle(2);go('police','defy');assert.equal(C.routes().find(r=>r.id==='police').st,'done');assert.equal(C.choose('police','obey').ok,false);idle();
  assert(fl('uchiha_cleared'));assert.equal(fl('uchiha_blamed'),false);assert.match(ev('erNewsYear(63)'),/thanked/);});
t('a promise is remembered whether it is kept or broken',()=>{
  begin({age:12,rank:'genin'});idle(2);go('academy','promise');go('academy','search');idle();assert.equal(S.ledger.promises.kyuubi_iruka.state,'kept');const kept=g.WLEDGER.relation(IR).trust;
  begin({age:12,rank:'genin'});idle(2);go('academy','promise');idle();assert.equal(S.ledger.promises.kyuubi_iruka.state,'broken');assert(g.WLEDGER.relation(IR).trust<kept);assert(S.npc[IR].mem.length>=2);});
t('rewards follow contribution and are paid once',()=>{
  begin();idle();const lazy=past().rw.xp;begin();idle(2);go('evac','second');go('line','hit');idle();assert(past().rw.xp>lazy);
  const xp=[S.rep,S.ryo,S.qCredits];assert.equal(C.start('kyuubi'),false);C.abandon();assert.deepEqual([S.rep,S.ryo,S.qCredits],xp);});
t('dying mid-crisis finishes the night, and the heir inherits that world',()=>{
  begin({age:40});G.fam.forceMarry();const kid=G.fam.birth();kid.age=14;idle(3);ev("die('Test')");assert(!A());assert(past());assert(!past().rw);assert(!S.log.some(e=>e.a===40&&/council votes|Council vote/i.test(e.t)),'no council vote for a dying player');const end=past().end;
  assert(G.continueAs(kid.id)!==false);S=G.state();assert.equal(past().end,end);assert.equal(st(MI),'dead');assert.equal(C.plan(),null);assert(fl('attack'));});
t('aftermath quests match the world and can be played through',()=>{
  const Q=G.quests,ready=()=>Q.allQuests().filter(d=>/^AFT-/.test(d.id)&&Q.eligibility(d,S).ok).map(d=>d.id).sort();
  begin();idle();assert.equal(ready().join(),['AFT-KYU-CHAIR','AFT-KYU-MAP'].join());
  let c=0;for(const d of Q.allQuests().filter(d=>/^AFT-/.test(d.id)))for(const s of d.scenes)for(const ch of s.choices){c++;assert(!ch.nextScene||d.scenes.some(x=>x.id===ch.nextScene));if(ch.rewards&&ch.rewards.tech)assert(ev(`findNode('${ch.rewards.tech}')`),'tech '+ch.rewards.tech);}assert(c>=16);
  assert(Q.accept('AFT-KYU-MAP',S).ok);assert(Q.choose('AFT-KYU-MAP','ask',S).ok);S.stats.intelligence=90;const r=Q.choose('AFT-KYU-MAP','speak',S);assert(r.ok&&r.completed,JSON.stringify(r));assert.equal(fl('uchiha_cleared'),true);assert.equal(fl('uchiha_blamed'),false);
  ev('S=JSON.parse(JSON.stringify(S))');S=G.state();Q.ensure(S);assert(S.quests.resolved['AFT-KYU-MAP'],'kept after reload');assert(!Q.accept('AFT-KYU-MAP',S).ok);
  begin({},s=>{s.kg.kg_byakugan={stage:1,mastery:10};});go('chamber','sense');go('chamber','fight','win');assert.equal(ready().join(),['AFT-KYU-DAWN'].join());});
t('other villages and later lives are untouched',()=>{
  life({village:'village_suna',clan:'clanless'});ev('ageUp()');assert(!A());assert(!(S.crisis&&S.crisis.past.kyuubi));
  life();S.by=42;ev('S.age=30');assert.equal(C.plan(),null);/* Year 72 has no event of its own in Konoha */});
t('300 random nights always end, with a consistent world',()=>{
  g.SL_CRISIS_MANUAL=false;const ends={};const K=['clan_uchiha','clan_uzumaki','clan_nara','clan_hyuga','clanless'],Rk=['student','genin','chunin','jonin'];
  for(let i=0;i<300;i++){const age=6+i%50;begin({age,clan:K[i%5],rank:age<12?'student':Rk[1+i%3],level:1+(i*7)%95,stat:10+(i*13)%90});assert(!A());const e=past().end;ends[e]=(ends[e]||0)+1;assert(S.alive);
    if(e==='reaper')assert.equal(st(MI),'dead');else assert.equal(st(MI),'available');assert.equal(fl('minato_alive'),st(MI)==='available');assert.equal(fl('kushina_alive'),st(KU)==='available');}
  console.log('    endings of 300 random nights: '+JSON.stringify(ends));});
t('the night remembers the story of Minato',()=>{g.SL_CRISIS_MANUAL=true;
  const mem=m=>s=>{const q=g._QUESTS_API.ensure(s);(q.stories??={})['canon-minato_namikaze']=Object.fromEntries(m.split(' ').map(k=>[k,true]));};
  const rite=C.defs.kyuubi.routes.find(r=>r.id==='rite'),shown=()=>rite.stages[0].ch.filter(c=>!c.hide||!c.hide(C.ctx())).map(c=>c.id).join();
  begin({rank:'chunin'});assert(!C.choose('chamber','door').ok,'a stranger is not told');
  begin({rank:'chunin'},mem('introduced secret'));assert(!C.choose('chamber','door').ok,'he never asked her');
  for(const [m,want,pick] of [['introduced secret consent tap low window','sixth,tap,name,home','tap'],['introduced secret mother sandwich','name,home','name'],['introduced privacy','sixth,home','sixth'],['introduced','home','home']]){
    begin({rank:'jonin'},mem(m));idle(10);A().f.near=1;assert.equal(shown(),want,m);assert(/humming/.test(C.scene('rite').text));go('rite',pick);assert(/first sign/.test(C.scene('rite').text));go('rite','let');idle();assert.equal(past().end,'reaper');
    assert.equal(/windowsill/.test(past().text.join()),/window/.test(m));assert.equal(/sandwich/.test(past().text.join()),/sandwich/.test(m));}
  begin({rank:'chunin'},mem('introduced secret consent'));assert.equal(C.routes().find(r=>r.id==='chamber').st,'open');
  begin();idle(10);A().f.near=1;assert(!/humming/.test(C.scene('rite').text),'nobody hums for a stranger');});
console.log('SMOKE-CRISIS OK ('+n+' checks)');
