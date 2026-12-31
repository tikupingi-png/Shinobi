// Kannabi Bridge, from both ends. Same VM harness as smoke-crisis.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,W=g.WLEDGER,ev=g.__ev;
const OB='char_obito_uchiha',KA='char_kakashi_hatake',RI='char_rin_nohara',MI='char_minato_namikaze',GU='char_might_guy',KU='char_kushina_uzumaki',ON='char_onoki_tsuchikage';
let S,id;const missed=[];
function life(o={}){
  const iwa=!!o.iwa,age=o.age||12;id=iwa?'kannabi_iwa':'kannabi';
  G.newLife({name:'Test',by:61-age,clan:o.clan||(iwa?'clan_kamizuru':'clan_nara'),village:iwa?'village_iwa':'village_konoha',sex:'f'});
  S=G.state();S.age=age;S.rank=o.rank||'genin';S.level=o.level||20;S.health=100;S.posts=o.posts||[];S.team=null;
  ev('stS();p4ensure(S)');W.ensure(S);
  for(const k in o.bond||{})ev(`npc('${k}').rel=${o.bond[k]};npc('${k}').met=1`);
  if(o.skilled){ // one technique of each kind the event asks about
    for(const k of ['medic','sense','earth','space'])if(!C.skill(k))ev(`(function(){D.clans.some(function(c){return clanNodes(c.id).some(function(n){if(S.learned[n.id])return false;S.learned[n.id]=1;if(CRISIS.skill('${k}'))return true;delete S.learned[n.id];return false;});});})()`);
    if(!C.skill('space'))S.learned.sg_ftg_core=1;
  }
  for(const k in o.stats||{})S.stats[k]=o.stats[k];
}
const ctxOf=()=>C.ctx();
const flag=k=>S.ledger.flags['kannabi.'+k],A=()=>C.active(),route=r=>C.routes().find(x=>x.id===r)?.st;
function start(){assert(C.start(id),'start '+id);}
function go(r,c,v){const x=C.choose(r,c,v);assert(x.ok,r+'/'+c+': '+x.reason);return x;}
function until(t){while(A()&&A().t<t)assert(C.wait());}
function finish(){let n=0;while(A()&&n++<20)assert(C.wait());assert(!A());assert(C.past(id));return C.past(id).end;}
function load(s){ev('S=JSON.parse('+JSON.stringify(s)+')');S=G.state();}
const snap=()=>JSON.stringify(S),friend={[OB]:40,[KA]:30};
let ok=0;const bad=[];const T=(n,f)=>{try{f();ok++;}catch(e){bad.push(n);console.log('FAIL '+n+': '+(e.stack||e).split('\n').filter(l=>!/node:internal|Module\.|eval at/.test(l)).slice(0,60).join('\n'));}};

/* ---------- wiring ---------- */
T('the year opens the event, freezes time and holds the news back',()=>{
  life({age:12,bond:friend});S.age--;assert(!C.start('kannabi'));ev('ageUp()');assert.equal(A()?.id,'kannabi');assert.equal(ev('curYear()'),61);
  const seen=S.log.map(e=>e.t).join('\n');assert(!/does not come home|Fourth Hokage|believed dead|supply line falls/.test(seen),seen);
  assert(C.html().includes('Across the border'));assert(!/The night so far/.test(C.html()));ev('ageUp()');assert.equal(S.age,12);assert(!ev('useAction()'));
  assert.equal(ev("kageOf('village_konoha',61).c.id"),'char_hiruzen_sarutobi');assert(!/masked/.test(C.html()),'no mask on the boy');
  const end=finish();assert.equal(end,'stone');assert.equal(ev("kageOf('village_konoha',61).c.id"),MI);const L=S.log.map(e=>e.t);
  assert.equal(L.filter(x=>/^📰 Year 61/.test(x)).length,1);assert.equal(L.filter(x=>/did not come home/.test(x)).length,1);
  assert(!C.start('kannabi'));assert.equal(S.pol.seat.id,MI);assert.equal(S.arc.done.kannabi,61);
});
T('told once: no second telling in the years after',()=>{
  const n=()=>S.log.filter(e=>/Kannabi/.test(e.t)).length;ev('window.SL_CRISIS_MANUAL=false');const b=n();
  for(let i=0;i<4&&S.alive;i++)ev('ageUp()');ev('window.SL_CRISIS_MANUAL=true');
  assert(S.log.filter(e=>/Rin Nohara died in the winter/.test(e.t)).length<=1);
  assert(!S.log.slice(0).some(e=>/🕯️ Obito|Obito Uchiha (dies|died)/.test(e.t)),'Obito is not buried twice');assert(n()-b<=1,'Kannabi retold');
});
T('no other prompt, quest or list tells the bridge',()=>{
  for(const f of ['saveable-deaths','village-quests','war3']){const t=fs.readFileSync(path.join(APP,'quests',f+'.json'),'utf8');assert(!/"(SCD-W3-01|VQ-IWA-09)"/.test(t),f);assert(!/Defense of Kannabi|"landmark": "Kannabi Bridge"/.test(t),f);}
  assert(!/t:'Kannabi Bridge',[a-z]*:?\s*x:/.test(fs.readFileSync(path.join(APP,'src/wars.js'),'utf8')));
  assert.equal(ev("ST_EV.filter(function(e){return e.id==='kannabi';}).length"),1);assert.equal(ev("WARS.filter(function(w){return /^Third/.test(w.n);})[0].e"),61);
  assert.deepEqual(JSON.parse(ev("JSON.stringify(KAGE_TERMS.village_konoha.slice(2,5).map(function(k){return [k[1],k[2]];}))")),[[33,60],[61,62],[63,75]]);
  assert.equal(ev("TL.char_obito_uchiha[1]"),61);assert.equal(ev("TL.char_rin_nohara[1]"),61);
});

/* ---------- roles ---------- */
T('the life decides the post',()=>{
  const R=[[{age:12,bond:friend},'squad','border'],[{age:12,clan:'clan_uchiha'},'squad','border'],[{age:12},'courier','pouch'],[{age:25,rank:'jonin',level:55},'bridge','second'],
    [{age:30,rank:'jonin',level:60,posts:['jonin_cmdr']},'commander','tent'],[{age:35,rank:'kage',level:80},'commander','tent'],[{age:24,rank:'chunin',posts:['med_head']},'medic','ward'],[{age:7,rank:'student',level:3},'child','gate']];
  for(const [o,role,r] of R){life(o);start();assert.equal(A().f.role,role);assert.equal(route(r),'open',role);if(role==='child'){assert.equal(route('span')==='open',false);until(5);assert.notEqual(route('cave'),'open');}finish();}
  life({age:5,rank:'student'});assert(!C.plan());life();S.village='village_kiri';assert(!C.plan());
});

/* ---------- the story ---------- */
const SQ={age:12,bond:friend,level:30,stats:{speed:40,intelligence:40,willpower:40,perception:40,genjutsu:40}};
function toCave(win='win'){ // four things done right, in order
  go('border','cover');assert.equal(A().t,0,'talk is free');go('border','lend');go('border','taken');go('border','case','win');go('border','why');
  go('camp','goggles');go('camp','left');until(4);go('camp','throw',win);go('argue','hear');go('argue','father',win);go('cave','grass',win);go('cave','roof',win);}
T('squad: history without preparation',()=>{
  life(SQ);start();until(5);assert(A().f.taken);until(6);go('cave','calm');go('cave','roof','lose');
  assert(!C.choose('cave','grab').ok);go('cave','out');assert(A().f.crushed);go('stone','time');go('stone','lamp');go('stone','promise');
  assert.equal(finish(),'stone');assert(flag('obito_lost')&&flag('eye_given')&&flag('promise')&&flag('bridge_down'));
  const st=W.actorStatus(OB);assert.equal(st.state,'missing');assert(/[Bb]elieved dead/.test(st.reason));assert(!W.getDeath(OB));assert(!ev(`canonAlive('${OB}',61)`));assert(!ev(`stAlive('${OB}')`));
  assert(W.actorStatus(RI).available);assert(!S.arc.f.obitoSaved);assert(S.passed[OB]);
});
T('squad: saving Obito is earned, and stays possible to lose',()=>{
  life(SQ);start();toCave();assert(!A().f.crushed,'the roof is still up');const s=snap();
  const odds=C.choices('cave').find(c=>c.id==='grab');assert(odds.ok);assert(odds.odds<0.75,'never safe: '+odds.odds);
  go('cave','grab','lose');assert.equal(finish(),'stone');load(s);
  go('cave','grab','win');assert.equal(finish(),'home');
  assert(S.arc.f.obitoSaved&&S.ledger.flags['world.bridge_rescue']&&flag('obito_saved'));assert(W.actorStatus(OB).available);assert(!flag('obito_lost'));
  assert(S.saved[OB]!=null&&S.saved[RI]!=null);assert(/tells everybody/.test(ev('erNewsYear(61)')));
  assert.equal(ev(`_portraitFor('${OB}',70)`),ev(`_portraitFor('${OB}',60)`),'no mask');
  S.age=13;const p=C.plan();assert.equal(p&&p.def.id,'kyuubi');assert(p.c.prevented,'the night of the Nine-Tails follows');
  assert(!ev("ST_EV.filter(function(e){return e.id==='rin';})[0].pre()"),'Rin lives');
});
T('squad: the marked blade, and what it costs',()=>{
  life(Object.assign({},SQ,{bond:{[OB]:40,[KA]:30,[MI]:60}}));start();go('border','sleep');go('border','rice');go('border','kunai','win');go('border','fight','win');until(3);go('camp','hat');go('camp','map');until(5);
  go('cave','grass','win');go('cave','roof','win');const s=snap();A().m.front=49;assert(!C.choices('cave').find(c=>c.id==='throw').ok);load(s);
  const f=A().m.front;assert(f>=50,'front '+f);go('cave','throw','win');assert(A().m.front<f);assert(['home','friend'].includes(finish()));assert(S.arc.f.obitoSaved);
});
T('bridge: blow it early and the woods wake up',()=>{
  const o={age:26,rank:'jonin',level:55};life(o);start();until(3);go('span','count','win');go('span','set','win');until(5);go('span','blow');
  assert.equal(A().m.bridge,0);assert(A().f.early);until(8);assert(A().f.crushed,'an hour sooner');assert.equal(finish(),'stone');
  life(o);start();go('second','back');go('second','yes');go('second','signal');assert.equal(route('second'),'open');until(3);go('span','tea');go('span','set','lose');go('span','wait');assert.equal(A().m.bridge>0,true);finish();assert(flag('bridge_down'),'charges at dusk');
});
T('commander: relieving Minato saves Obito only if the line can bear it',()=>{
  const o={age:32,rank:'jonin',level:70,posts:['jonin_cmdr']};life(o);start();go('tent','me');go('tent','order');go('tent','spare');until(3);const s=snap();
  go('line','lead','lose');until(5);assert(!C.choose('runner','go').ok);go('runner','four');finish();
  let saved=0;const N=60;for(let i=0;i<N;i++){load(s);A().rng=i*7919;go('line','lead','win');until(5);go('runner','go');finish();if(flag('obito_saved'))saved++;}
  assert(saved>N*0.2&&saved<N*0.75,'saved '+saved);load(s);until(5);go('runner','hold');assert.equal(finish(),'stone');
});
T('courier, medic, child',()=>{
  life({age:11,level:25});start();go('pouch','team');go('pouch','swap');go('pouch','ditch');until(5);go('trail','flares');assert(A().f.decoy);finish();
  life({age:24,rank:'chunin',posts:['med_head'],level:40});start();go('ward','pack');go('ward','sort','win');go('ward','treat');until(5);go('ward','stay');until(9);assert.equal(route('eye'),'open');go('eye','cloth');finish();
  life({age:7,rank:'student',level:2});start();go('gate','whistle');go('gate','join');until(2);go('kitchen','who');go('kitchen','note');until(9);go('kitchen','sit');until(10);assert(/whistle/.test(C.defs.kannabi.routes.find(r=>r.id==='home').stages[0].x({A:A(),f:A().f,up:()=>true})));go('home','walk');finish();
  assert(C.past(id).text.some(t=>/whistle/.test(t)));
});
T('no bridge at all: the front breaks and nobody can go',()=>{
  life({age:30,rank:'jonin',level:50});W.setStatus(MI,'missing',{until:61});start();assert.equal(finish(),'stands');assert(!flag('bridge_down'));assert(/still stands/.test(ev('erNewsYear(61)')));
});

/* ---------- Iwa ---------- */
T('iwa: four ways through',()=>{
  const o={iwa:1,age:25,rank:'jonin',level:55,learn:[]};life(o);S.age--;ev('ageUp()');assert.equal(A()?.id,'kannabi_iwa');assert.equal(finish(),'fell');if(!W.getDeath(OB)){assert(flag('obito_lost'));assert.equal(W.actorStatus(OB).state,'missing');}
  life(o);start();go('post','home');go('post','under','win');go('post','sleep');go('orders','bridge','win');until(6);go('flash','fight','win');assert.equal(finish(),'held');assert(!flag('bridge_down'));
  life(o);start();until(3);assert(!C.choices('prisoner').find(c=>c.id==='free'));go('prisoner','quiet');assert(!C.choose('prisoner','free').ok);go('prisoner','obey');finish();
  life(o);start();until(3);go('prisoner','show');go('prisoner','free','win');finish();assert(flag('obito_saved'));assert(S.arc.f.obitoSaved);
  life({iwa:1,age:7,rank:'student',level:2});start();assert.equal(route('school'),'open');go('school','draw');finish();
});

/* ---------- reload, payout, history ---------- */
T('reload in the middle, same dice, paid once',()=>{
  life(SQ);start();toCave();const s=snap();
  const run=()=>{load(s);go('cave','grab');finish();return JSON.stringify([C.past(id),S.health,S.ryo,S.qCredits]);};assert.equal(run(),run());
  const paid=S.ryo;load(snap());assert(!C.start(id));C.settle('win');assert.equal(S.ryo,paid);
  life({age:26,rank:'jonin',level:55});start();until(3);go('span','count','win');go('span','draw');assert(!C.settle('lose').ok,'a fight is settled once');finish();
});
T('already decided before the year began',()=>{
  life();S.arc.f.obitoSaved=1;start();assert.equal(C.past(id).end,'prevented');assert(W.actorStatus(OB).available);
  life();ev("S.wars=S.wars||{};");const real=ev('wWarAt');ev('window.__w=wWarAt;wWarAt=function(){return null;}');
  try{start();assert.equal(C.past(id).end,'prevented');assert(flag('no_war'));assert(!flag('bridge_down'));assert(!/Kannabi Bridge falls/.test(ev('erNewsYear(61)')));}finally{ev('wWarAt=window.__w');}
});
T('the heir inherits the belief, and the dead boy is not dead for ever',()=>{
  life({age:40,rank:'jonin',level:50,bond:{[OB]:50}});G.fam.forceMarry();const kid=G.fam.birth();kid.age=14;start();until(9);ev("die('Test')");assert(!A());assert(C.past('kannabi'));assert(!C.past('kannabi').rw,'the dead are not paid');
  assert(G.continueAs(kid.id)!==false);S=G.state();assert(C.past('kannabi'));assert(!C.plan());assert.equal(W.actorStatus(OB).state,'missing');assert(!ev(`canonAlive('${OB}',curYear())`));
});

/* ---------- every text, every missing person ---------- */
const NAMES={[OB]:/Obito/,[KA]:/Kakashi/,[RI]:/\bRin\b/,[MI]:/Minato/,[KU]:/Kushina/,[GU]:/\bGuy\b/,[ON]:/Ōnoki/};
T('random lives: no broken text, nobody speaks who is not there',()=>{
  const cfg=[SQ,{age:11,level:25},{age:26,rank:'jonin',level:55},{age:32,rank:'jonin',level:70,posts:['jonin_cmdr']},{age:24,rank:'chunin',posts:['med_head'],level:40},{age:7,rank:'student',level:2},{iwa:1,age:25,rank:'jonin',level:55},{iwa:1,age:40,rank:'kage',level:85},{iwa:1,age:8,rank:'student',level:2}];
  cfg.push(...cfg.filter(o=>o.age>8).map(o=>Object.assign({},o,{skilled:1})));
  const gone=[[],[OB],[KA],[RI],[MI],[OB,KA],[OB,KA,RI],[MI,RI],[KU,GU,ON],[OB,KA,RI,MI,KU,GU,ON]];
  const seen={},tot=[0,0],wrong=new Set();let games=0;
  for(const o of cfg)for(const miss of gone){life(o);miss.forEach(x=>W.recordDeath(x,{year:60,cause:'earlier story'}));if(!C.plan())continue;const base=snap();
    for(let k=0;k<9;k++){load(base);assert(C.start(id));if(!A())break;A().rng=(k*104729+games)|0;const def=C.defs[id];let n=0;
      const speak=(t,w)=>{assert(typeof t==='string'&&t.length&&!/undefined|\[object|NaN|function|  /.test(t),w+': '+t);
        for(const x of miss)if(NAMES[x].test(t)&&!/Kakashi will say that|Obito will say/.test(t))wrong.add(w+' names '+x+' (gone: '+miss.length+'): '+t);};
      speak(def.intro(ctxOf()),'intro');
      while(A()&&n++<120){const open=C.routes().filter(x=>x.st==='open');const e=Math.random()<0.92&&open.length?open[Math.floor(Math.random()*open.length)]:null;
        if(!e){C.wait();continue;}
        const st=e.r.stages[e.stage],key=id+'/'+e.id+'/'+e.stage;const X=ctxOf();speak(typeof st.x==='function'?st.x(X):st.x,key);
        C.choices(e.id).forEach(({c})=>speak(typeof c.t==='function'?c.t(X):c.t,key+'/'+c.id+' label'));
        const cs=C.choices(e.id).filter(c=>c.ok);assert(cs.length,'dead end '+key+' (gone: '+miss+')');const c=cs[Math.floor(Math.random()*cs.length)];
        const r=C.choose(e.id,c.id);assert(r.ok);seen[key+'/'+c.id+(r.pass===false?'-':'')]=1;speak(r.text,key+'/'+c.id);}
      assert(!A(),'never ends');const p=C.past(id);p.text.concat(p.title).forEach(t=>speak(t,'ending '+p.end));
      games++;if(!miss.length&&!o.iwa&&!o.skilled){tot[1]++;if(flag('obito_saved'))tot[0]++;}
      for(const x of miss)assert.equal(W.actorStatus(x).state,'dead',x);
      assert(!(flag('obito_saved')&&flag('obito_lost')));if(miss.includes(OB))assert(!flag('obito_saved')&&!S.arc.f.obitoSaved);}}
  assert.equal(wrong.size,0,[...wrong].join('\n'));
  let all=0;for(const d of ['kannabi','kannabi_iwa'])C.defs[d].routes.forEach(r=>r.stages.forEach((s,i)=>s.ch.forEach(c=>{all++;if(!seen[d+'/'+r.id+'/'+i+'/'+c.id])missed.push(d+'/'+r.id+'/'+i+'/'+c.id);})));
  console.log('  '+games+' random games, '+(all-missed.length)+'/'+all+' choices taken, Obito saved in '+tot[0]+' of '+tot[1]+' careless Konoha games');
  if(missed.length)console.log('  not reached at random: '+missed.join(' '));
  assert(tot[0]/tot[1]<0.12,'too easy');assert(missed.length<all*0.05);
});


/* ---------- afterwards ---------- */
const Q=G.quests,ready=()=>Q.allQuests().filter(d=>/^AFT-/.test(d.id)&&Q.eligibility(d,S).ok).map(d=>d.id).sort().join();
function play(q,pick){
  assert(Q.accept(q,S).ok,q+' accept');for(let i=0;i<6;i++){const d=Q.getQuest(q),sc=Q.liveScene?d.scenes[i]:d.scenes[i],ch=sc.choices.filter(c=>Q.matches(c.when,S));const r=Q.choose(q,ch[pick%ch.length].id,S);assert(r.ok,q+' '+JSON.stringify(r));if(r.completed)return;}
  assert.fail(q+' never ends');}
T('aftermath: the right chapters for the right history, played through and kept',()=>{
  life(Object.assign({},SQ,{bond:{[OB]:40,[KA]:30,[RI]:30}}));start();until(6);go('cave','calm');go('cave','roof','lose');go('cave','out');go('stone','hand');go('stone','take');go('stone','goggles');
  finish();
  assert.equal(ready(),'AFT-KAN-EYE,AFT-KAN-RIN,AFT-KAN-STONE');S.stats.speed=95;S.level=60;play('AFT-KAN-STONE',2);play('AFT-KAN-EYE',1);const b=S.npc[RI].rel;play('AFT-KAN-RIN',1);assert(S.npc[RI].rel>=b+40);
  load(snap());Q.ensure(S);assert.equal(ready(),'AFT-KAN-SEA','the coast road opens');assert(!Q.accept('AFT-KAN-STONE',S).ok);
  life(SQ);start();toCave();go('cave','grab','win');finish();assert.equal(ready(),'AFT-KAN-HOME');play('AFT-KAN-HOME',0);
});
T('the coast road: Rin can be saved, and stays saved; or not, and stays dead',()=>{
  life(Object.assign({},SQ,{bond:{[OB]:40,[KA]:30,[RI]:30}}));start();finish();play('AFT-KAN-RIN',0);const s=snap();
  const ways=[['ice','useless',95,'rin_saved'],['ice','kushina',95,'rin_saved'],['ice','kushina',5,'rin_gone'],['ice','let',95,'rin_gone']];
  for(const [a,b,st,want] of ways){load(s);Q.ensure(S);['speed','intelligence','willpower'].forEach(k=>S.stats[k]=st);assert(Q.accept('AFT-KAN-SEA',S).ok);assert(Q.choose('AFT-KAN-SEA','tell',S).ok);assert(Q.choose('AFT-KAN-SEA',a,S).ok);
    const r=Q.choose('AFT-KAN-SEA',b,S);assert(r.ok&&r.completed,JSON.stringify(r));ev('render()');assert(flag(want),want);const alive=want==='rin_saved';
    assert.equal(W.actorStatus(RI).state==='dead',!alive);const n=S.log.length;ev('ageUp()');assert(!A()||A().id==='kyuubi');assert.equal(W.actorStatus(RI).available,alive);assert(!S.log.some(e=>/died in the winter/.test(e.t)),'not told twice');}
});
T('Rin: heard of once, by those who knew her, unless she was saved',()=>{
  const n=()=>S.log.filter(e=>/Rin Nohara/.test(e.t)&&/died|dies|lightning/.test(e.t)).length;
  life(Object.assign({},SQ,{bond:{[RI]:60,[KA]:30,[OB]:40}}));start();finish();const s=snap();assert.equal(n(),0);ev('ageUp()');assert.equal(n(),1);
  load(s);ev(`stSave('${RI}')`);ev('ageUp()');assert.equal(n(),0);assert(W.actorStatus(RI).available);
});
assert.equal(bad.length,0,bad.length+' groups failed');
console.log('Year 61 passed — '+ok+' groups: six Konoha posts, Iwa, saving and losing Obito, reload, missing people, one telling.');
