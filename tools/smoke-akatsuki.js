// What Akatsuki is in this life: three ways to save Yahiko, one outcome. Encounters are forced, so a missed roll can't pass for peace.
const T=require('./engine-play.js'),assert=require('assert/strict');
const c=T.load(process.argv[2]||'index.html'),ev=c.__ev,G=c.ShinobiLife,W=c.WLEDGER,A=c.AKA;c.SL_DEBUG=true;c.SL_CRISIS_MANUAL=true;c.SL_ANYONE=true;
const YAH='char_yahiko',NAG='char_nagato_uzumaki',HOSTS=['char_yugito_nii','char_roshi','char_han_iwa','char_utakata','char_asuma_sarutobi','char_chiyo'];
let S;ev("window.__sm=null;queueModal=(function(q){return function(m){window.__sm=m;return q.apply(this,arguments);};})(queueModal)");
ev("fight=function(s){window.__fights.push(s.enemy.name);s.onEnd(window.__out);}");c.__fights=[];c.__out='win';
const at=y=>{S.age=y-S.by;return y;},alive=id=>W.actorStatus(id).state!=='dead',beasts=y=>ev('BJ_K.map(k=>{const w=bjWho(k,'+y+');return w.aka?"s":w.wild?"w":"h"}).join("")');
const event=id=>ev('ST_EV').find(e=>e.id===id);
function life(how,o={}){
  G.newLife({name:'T',by:o.by||45,clan:'clan_nara',village:'village_'+(o.v||'konoha'),sex:'f'});S=G.state();at(o.y||60);S.rank='jonin';S.level=60;S.health=100;S.ryo=9000;S.family=S.family||[];ev('stS()');W.ensure(S);
  if(how==='event'){at(58);const e=event('ame_war');c.__out='win';e.run();c.__sm.choices[0].fn();}
  if(how==='quest'){W.ensure(S).savedCanon={canon_death_yahiko:{saved:true,worldLedgerState:'alive_saved',year:60,npcIds:[YAH]}};}
  if(how==='bridge'){ev('window._QUESTS_API').ensure(S).flags['world.akatsuki_remained_peaceful']=true;}
  return S;}
function reload(){const s=JSON.parse(JSON.stringify(S));Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,s);}
function hunted(y){at(y);S.rep=0;S.jin={k:'matatabi',bond:20};ev('bjS().akaY=0');c.__sm=null;const r=c.Math.random;c.Math.random=()=>0.01;ev('bjAkatsuki()');c.Math.random=r;S.jin=null;const m=c.__sm;return !!m&&/hunting you/.test(m.title);}
// 1. The familiar history still works: the hunt, the recruiter, the statue and the deaths.
life('none');assert.equal(A.path(),'red');at(74);S.rep=0;assert(event('akatsuki').pre());assert(hunted(78));assert.equal(beasts(78),'ssssssshh'.slice(0,9));at(79);HOSTS.forEach(id=>assert(!alive(id),id));assert.equal(beasts(80),'wwwwwwwhh');
// 2. Whichever story saved him, he lives, and nobody hunts anybody. Also after a reload.
for(const how of ['event','quest','bridge']){
  life(how);if(how==='event')at(62);A.sync();reload();assert.equal(A.path(),'peace',how);assert(S.arc.f.yahiko&&S.saved[YAH]!=null&&S.ledger.savedCanon.canon_death_yahiko);
  assert.deepEqual(Object.keys(S.saved),[YAH],'only he counts as your rescue');
  at(62);assert(alive(YAH));assert(!event('ame_war').pre());
  for(const y of [77,78,79])assert(!hunted(y),how+' hunt in '+y);
  at(74);S.rep=0;assert(!event('akatsuki').pre());at(78);assert(!event('bijuu_hunt').pre());
  for(const y of [78,79,80,85])assert(!/s/.test(beasts(y)),how+' '+y+' '+beasts(y));assert.equal(beasts(81),'hhhhhhhhh');
  at(81);HOSTS.concat(NAG,'char_konan').forEach(id=>assert(alive(id),how+' '+id));
  at(79);assert(c.CRISIS.defs.pain.check().prevented);at(78);assert(c.CRISIS.defs.rain.check().prevented);
  assert(!/hunting/.test(ev('erNewsYear(78)')));assert(!/Danzō|Fourth War/.test(ev('erNewsYear(72)')));}
// 3. Death is respected: the trap closes on him, or somebody kills him after his rescue. Peace has other hands by then.
life('none');at(58);c.__out='lose';event('ame_war').run();c.__sm.choices[0].fn();assert(!alive(YAH));assert.equal(A.path(),'red');at(60);assert(!event('ame_war').pre());A.sync();assert(!alive(YAH));c.__out='win';
life('event');at(65);A.sync();W.recordDeath(YAH,{year:65,cause:'test'});at(66);A.sync();A.sync();assert(!alive(YAH),'no resurrection');assert.equal(A.path(),'peace');assert.equal(A.head(),'char_konan');
life('event');at(70);A.sync();W.recordDeath('char_roshi',{year:70,cause:'test'});at(79);assert(!alive('char_roshi'),'a real death stays');
// 4. The treaty and Nagato's death end the hunt; nobody who was already dead comes back.
life('none');at(78);W.setFlag('rain.peace',true);assert.equal(A.path(),'ended');assert(!hunted(79));assert.equal(beasts(79),'wwwwwwwhh');at(79);assert(!alive('char_yugito_nii'));
life('none');at(78);W.recordDeath(NAG,{year:78,cause:'test'});assert(!hunted(79));
// 5. A later story may turn Akatsuki again. A date can't.
life('event');A.sync();at(78);assert.equal(A.path(),'peace');S.arc.f.akaTurn='red';assert(hunted(78));
// 6. Every choice of the peaceful road can be taken, won and lost, with the later scene remembering it.
let played=0,texts=new Set();
for(const e of A.events)for(let i=0;i<3;i++)for(const res of ['win','lose'])for(const luck of [0.01,0.99])for(const past of [['broken','cost'],['sisters','paid'],['guard','all'],['spring','all']]){
  life('event',{});at(Math.max(e.y[0],66));A.sync();if(e.id!=='aka_soup')S.arc.f.akatsuki=1;if(e.id!=='aka_well')S.arc.f.aka_well=past[0];if(e.id==='aka_answer')S.arc.f.aka_bridge=past[1];
  if(e.id==='aka_host'){at(78);S.jin={k:'matatabi',bond:20};}
  assert(e.pre(),e.id+' is offered');c.__out=res;const r=c.Math.random;c.Math.random=()=>luck;if(past[1]==='cost')S.ryo=100;e.run();const m=c.__sm;assert(m.choices.length===3);assert(!/undefined|null|NaN/.test(m.title+m.text),m.text);
  const n=S.log.length;m.choices[i].fn();c.Math.random=r;const L=S.log.slice(-1)[0].t+S.log[0].t;assert(!/undefined|NaN/.test(L),L);texts.add(m.text);played++;
  assert(Number.isFinite(S.rep)&&Number.isFinite(S.ryo)&&S.health>0);reload();}
life('event');at(66);A.sync();assert(!event('aka_well').pre(),'only for members');
life('none');at(66);A.events.forEach(e=>assert(!e.pre(),e.id));
life('event');A.sync();at(78);S.jin={k:'gyuki',bond:10};assert(event('aka_host').pre());W.recordDeath('char_konan',{year:77,cause:'test'});assert(!event('aka_host').pre(),'the dead don’t write');
// 7. A new life starts clean.
life('none');assert(!A.rescued());
console.log('SMOKE-AKATSUKI OK: '+played+' plays, '+texts.size+' different openings');
