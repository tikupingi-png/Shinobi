// Who has got any business in the street with the fans (Year 70), what a stranger may want there, and what happens if they stay at home.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;vm.createContext(ctx);
for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,R=g.REASONS,ev=g.__ev,W=g.WLEDGER,Q=g._QUESTS_API;
const FU='char_fugaku_uchiha',IT='char_itachi_uchiha',DA='char_danzo_shimura',SA='char_sasuke_uchiha',HI='char_hiruzen_sarutobi';
const {WALK}=require('./crisis-walk.js')(C,W,ev);let S;const deeds={};
function life(o){o=o||{};G.newLife({name:'Test',by:o.by||45,clan:'clan_'+(o.clan||'nara'),village:'village_konoha',sex:'f'});
  S=G.state();S.age=70-(o.by||45);S.rank=o.rank||'jonin';S.health=100;S.happiness=60;S.trauma=0;S.level=50;S.rep=o.rep==null?80:o.rep;S.anbu=o.anbu?{rank:1}:null;S.posts=[];S.ledger=null;S.npc={};S.family=[];S.partner=null;S.kids=[];S.villageStanding=o.st==null?20:o.st;S.quests=null;
  ev('stS(); p4ensure(S)');S.arc.f.root=o.root?1:0;W.ensure(S);Q.state();return S;}
const start=()=>assert(C.start('massacre')),past=()=>C.past('massacre'),flag=k=>S.ledger.flags['massacre.'+k];
const ways=()=>R.ask(C.defs.massacre)?.ways.map(w=>w.id).join()??'belongs';
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);deeds[r+'/'+c]=1;return x;}
function until(t){while(C.active()&&C.active().t<t)assert(C.wait());}
const route=r=>C.routes().find(x=>x.id===r),text=()=>past().text.join(' ');
const rels=()=>JSON.stringify(Object.values(S.npc).map(n=>n.rel||0).filter(Boolean));
const curY=()=>ev('curYear()');
const jars=()=>ev("eyS().jar.filter(j=>j.from==='Tekka Uchiha').length");

// 1. Who belongs there without being asked.
life();assert.equal(ways(),'eyes');
life({clan:'uchiha'});assert.equal(ways(),'belongs');
life({rank:'kage'});assert.equal(ways(),'belongs');
life({anbu:1});assert.equal(ways(),'belongs');
life();W.relate(FU,{friendship:60},'x');assert.equal(ways(),'belongs','close to somebody there');
life();S.partner={name:'Emi Uchiha',alive:true};assert.equal(ways(),'belongs','married into the clan');
life();S.npc['char_itachi_uchiha']={rel:20,met:1};assert.notEqual(ways(),'belongs','a nod in the street is not enough');
for(const b of Q.eventBooks('massacre')){life();S.quests.resolved[b+'-1']={y:69};assert.equal(ways(),'belongs',b);}
assert(Q.eventBooks('massacre').length>=1);
// 2. Which reasons a stranger can have.
life({by:62,rank:'student',rep:0});assert.equal(ways(),'','a child has none');
life({rep:10});assert.equal(ways(),'root,eyes');life({root:1});assert.equal(ways(),'root,eyes');life({root:1,anbu:1});assert.equal(ways(),'root,eyes','Root is not there as a friend');
life({st:80});assert.equal(ways(),'eyes,rota');
// 3. Nothing goes on until it's answered; the question survives a reload; home means home.
life({st:80});start();assert(C.active().ask);assert(!C.wait());assert(!C.choose('fan','eat').ok);assert(/data-cr="why" data-w="eyes"/.test(C.html())&&/data-w=""/.test(C.html()));
ev('S=JSON.parse(JSON.stringify(S))');S=G.state();assert(C.active().ask);assert(!C.answer('root'),'a reason that is not open cannot be taken');
{const b={xp:S.xp,rep:S.rep,ryo:S.ryo,h:S.happiness,hp:S.health,tr:S.trauma,npc:rels(),aw:JSON.stringify(S.titles||S.honors||null)};
 assert(C.answer(''));assert(!C.active());assert.equal(past().end,'massacre');assert(past().out);assert(W.actorStatus(FU).state==='dead');assert.equal(W.getDeath(FU).killer,IT);assert.equal(flag('occurred'),true);
 assert.deepEqual({xp:S.xp,rep:S.rep,ryo:S.ryo,h:S.happiness,hp:S.health,tr:S.trauma||0,npc:rels(),aw:JSON.stringify(S.titles||S.honors||null)},b,'nothing happens to somebody who is asleep');
 assert(!/order|Danz/i.test(text()),'nobody knows about the order: '+text());assert(!past().rw,'no reward');}
// a child without a reason isn't even asked
life({by:62,rank:'student',rep:0});start();assert(!C.active());assert(past().out);
// nobody without a business there plays it in a headless life either
g.SL_CRISIS_MANUAL=false;life();start();assert(past().out);life({clan:'uchiha'});start();assert(!past().out);g.SL_CRISIS_MANUAL=true;
// Root: staying away has a price
life({root:1});W.relate(DA,{friendship:40},'x');{const b=S.npc[DA].rel;start();C.answer('');assert(S.npc[DA].rel<b);}
// 4. Every route of a stranger is only there with that reason.
for(const [w,r] of [['root','job'],['eyes','jar'],['rota','rota']]){life({rep:10,st:80});start();assert(C.answer(w),w);until(6);for(const x of ['job','jar','rota'])assert.equal(route(x).st==='locked',x!==r&&!(x==='job'&&0),w+' '+x+' '+route(x).st+' '+route(x).why);until(99);}
// 5. Eyes: the jar, the girl, Itachi; and the empty jar.
function eyes(){life();start();assert(C.answer('eyes'));assert.equal(route('jar').st,'later');until(6);}
eyes();go('jar','take');go('jar','carry');go('jar','run');until(99);assert.equal(jars(),1);assert.equal(flag('thief'),true);assert(/PLUMS/.test(text())&&/looks at your bag/.test(text()));
eyes();go('jar','take');go('jar','hush');go('jar','give');until(99);assert.equal(jars(),0);assert(!flag('thief'));
eyes();go('jar','take');go('jar','hush');{const h=S.health;go('jar','fight','lose');assert(S.health<h);}until(99);assert.equal(jars(),0);
eyes();go('jar','close');go('jar','carry');assert.equal(route('jar').st,'done','nobody asks for an empty jar');until(99);assert.equal(jars(),0);assert(/waves with it/.test(text()));
// 6. Root: a shut gate, an open gate, the box.
function root(){life({root:1});W.relate(DA,{friendship:40},'x');start();assert(C.answer('root'));}
{let a,b;root();go('job','yes');assert.equal(route('job').st,'locked','the gate is only shut at half past seven');until(4);go('job','shut');until(6);const m=S.ryo;go('job','box');assert(S.ryo>m);until(99);a=past();assert.equal(flag('rootgate'),'shut');
 root();go('job','why');until(4);go('job','word');until(6);assert.notEqual(route('job').st,'open');const r=S.npc[DA].rel;until(99);assert(S.npc[DA].rel<r);assert.equal(flag('rootgate'),'open');assert(past().pts>a.pts);}
for(const c of ['river','purse']){root();go('job','yes');until(4);go('job','shut');until(6);go('job',c);until(99);assert(past());}
root();go('job','why');until(4);go('job','open');until(99);assert.equal(flag('rootgate'),'open');assert(/looked at the stars/.test(text()));
root();until(4);go('job','yes');go('job','word','lose');until(99);assert.equal(flag('rootgate'),'open');
// 7. The gate watch.
for(const [a,b] of [['stamp','stand'],['men','drill'],['stamp','drill']]){life({st:80});start();C.answer('rota');go('rota',a);go('rota',b);until(99);assert(/guard book/.test(text()));}
for(const r of C.defs.massacre.routes.filter(r=>['job','jar','rota'].includes(r.id)))for(const s of r.stages)for(const c of s.ch)assert(deeds[r.id+'/'+c.id],'played: '+r.id+'/'+c.id);
// 8. The jar comes back once.
const E=()=>ev("ST_EV.find(e=>e.id==='massacre_jar')");
eyes();go('jar','take');go('jar','hush');go('jar','run');until(99);assert(E().pre());E().run();assert(!E().pre(),'once');
{let n=0;for(const k of [0,1,2])for(const has of [1,0]){eyes();go('jar','take');go('jar','hush');go('jar','run');until(99);if(!has)ev('eyS().jar.length=0');
  ev('window.__oq=queueModal;queueModal=function(x){window.__m=x;}');E().run();ev('queueModal=window.__oq');const m=g.__m;if(!m.choices[k])continue;assert(m.text.length>80);m.choices[k].fn();n++;if(has)assert.equal(jars(),k===1?1:0,'choice '+k);}assert(n>=5,'ways '+n);}
// 9. Random strangers: no errors, always an end.
let N=0;for(let i=0;i<60;i++){life({rep:10,st:80,root:i%2});start();const w=R.ask(C.defs.massacre).ways;C.answer(w[i%w.length].id);let k=0;
  while(C.active()&&k++<200){const o=C.routes().filter(x=>x.st==='open');const r=o.length&&Math.random()<.8?o[Math.random()*o.length|0]:null,c=r?C.choices(r.id).filter(c=>c.ok):[];if(c.length)assert(C.choose(r.id,c[Math.random()*c.length|0].id,Math.random()<.6?'win':'lose').ok);else C.wait();}
  assert(past(),'ends');assert(!/undefined|NaN|\[object/.test(text()));N++;}
// 10. Every other personal event: who belongs, who's asked, what the third reason does, and what one hears at home.
const EV=Object.keys(R.list).filter(k=>k!=='massacre');assert.equal(EV.length,20);const bad=/undefined|NaN|\[object|function ?\(/;let played=0;
function person(id,o){o=o||{};const d=C.defs[id];G.newLife({name:'Test',by:d.year-(o.age||26),clan:o.clan||'clanless',village:d.village,sex:'f'});
  S=G.state();S.age=o.age||26;S.rank=o.rank||'jonin';S.health=100;S.happiness=60;S.trauma=0;S.level=55;S.rep=70;S.posts=[];S.ledger=null;S.npc={};S.family=[];S.partner=null;S.kids=o.kid?[{name:'Mio',age:8,alive:true}]:[];S.villageStanding=60;S.quests=null;
  ev('stS(); p4ensure(S)');W.ensure(S);Q.state();if(o.root)S.arc.f.root=1;if(o.danzo)W.relate(DA,{friendship:40},'x');return S;}
const list=()=>R.ask(C.active()?C.defs[C.active().id]:null);
for(const id of EV){const d=C.defs[id],L=R.list[id],own=d.routes.filter(r=>r.own);assert.equal(own.length,1,id);const third=L.ways.find(w=>L.intro[w.id]&&own[0].why({f:{came:w.id},up:()=>true})==='').id;
  for(const c of L.who)assert(ev('!!CHAR['+JSON.stringify(c)+']'),id+': nobody is called '+c);
  person(id);assert(!R.belongs(id),id+': a stranger is a stranger');
  for(const c of L.who){person(id);W.relate(c,{friendship:60},'x');if((S.npc[c]||{}).rel>=35)assert(R.belongs(id),id+' '+c);}
  for(const c of L.clan||[]){person(id,{clan:c});assert(R.belongs(id),id+' '+c);}
  const B=Q.eventBooks(id);for(const b of B){person(id);S.quests.resolved[b+'-1']={y:1};assert(R.belongs(id),b);}
  if(id!=='farbank')assert(B.length,id+' has a book');
  person(id,{rank:'kage'});assert(R.belongs(id));
  // at home
  person(id);{const b=[S.rep,S.ryo,S.happiness,S.health,S.xp];if(!C.start(id)){console.log('no start '+id);assert(0,id);}assert(C.active()?.ask,id+' asks');assert(!bad.test(C.html().replace(/<[^>]*>/g,' ')));assert(!C.wait());assert(C.answer(''));const p=C.past(id);assert(p&&p.out,id);assert(!p.rw);assert(p.text.every(t=>t.length>60&&!bad.test(t)),id);if(d.year!==79)/* the Fourth War begins right after that year's events and is played here at once */assert.deepEqual([S.rep,S.ryo,S.happiness,S.health,S.xp],b,id+': nothing happens to them');}
  // every way in can be had by somebody
  const got={};const from=g.DOORS.EVENTS[id];for(const o of [{},{age:Math.max(9,from.any),rank:from.g?'genin':'student'},{age:15,rank:'genin'},{age:26,rank:'chunin',danzo:1},{kid:1},{clan:'clan_hyuga'}]){person(id,o);for(const w of R.ask(d)?.ways||[])got[w.id]=o;}
  assert.equal(L.ways.filter(w=>!got[w.id]).map(w=>w.id).join(),'',id+' ways');
  for(const w of L.ways){person(id,got[w.id]);assert(C.start(id),id+' '+w.id+' '+JSON.stringify(got[w.id])+' '+curY());assert(C.answer(w.id),id+'/'+w.id);assert.equal(C.active().f.came,w.id);const r=C.routes().find(x=>x.id===own[0].id);assert.equal(r.st==='locked',w.id!==third&&own[0].from===0,id+'/'+w.id+' '+r.st+' '+r.why);
    let k=0;while(C.active()?.id===id&&k++<200){const o=C.routes().filter(x=>x.st==='open');const r=o.length&&Math.random()<.8?o[Math.random()*o.length|0]:null,c=r?C.choices(r.id).filter(c=>c.ok):[];if(c.length){const q=c[Math.random()*c.length|0],x=C.choose(r.id,q.id,Math.random()<.6?'win':'lose');assert(x.ok,id+'/'+w.id+' '+r.id+'/'+q.id+': '+x.reason+' t'+C.active()?.t);}else C.wait();}
    assert(C.past(id)&&!C.past(id).out);assert(!bad.test(C.past(id).text.join(' ')));}
  // the third reason: every choice, won and lost
  for(const c of own[0].stages[0].ch)for(const v of c.bad?['win','lose']:['win']){person(id,got[third]);assert(C.start(id));C.answer(third);until(own[0].from);const st=C.routes().find(x=>x.id===own[0].id);assert.equal(st.st,'open',id+' '+st.why);const x=C.choose(own[0].id,c.id,v);assert(x.ok);assert(x.text.length>150&&!bad.test(x.text),id+'/'+c.id);assert.notEqual(C.routes().find(x=>x.id===own[0].id)?.st,'open','once');
    ev('S.health=100');while(C.active()?.id===id)assert(C.wait());assert.equal(S.ledger.flags[id+'.own'],c.id+(v==='lose'?'_not':''));const T=C.past(id).text;assert(/^\p{Extended_Pictographic}/u.test(T[T.length-1]),id+': '+T[T.length-1]);played++;}
}
// what follows after the forest and the small house follows for somebody who was at home as well
person('forest');assert(C.start('forest'));C.answer('');assert.equal(C.active()?.id||C.plan()?.def.id,'crush','after the forest comes the crush');
console.log('strangers played '+played+' choices in '+EV.length+' other events');
console.log('smoke-crisis-reasons passed: '+N+' random strangers');process.exit(0);
