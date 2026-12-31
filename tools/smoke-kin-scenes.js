// Family conversations for invented relatives: every scene and choice, later scenes that depend on earlier answers, nobody who is dead, missing or too young, and the authored siblings left alone.
const T=require('./engine-play.js'),assert=require('assert/strict');
const c=T.load(process.argv[2]||'index.html'),ev=c.__ev,G=c.ShinobiLife,W=c.WLEDGER,L=c.FamilyLife;c.SL_DEBUG=true;c.SL_CRISIS_MANUAL=true;c.SL_ANYONE=true;
let S;const at=y=>{S.age=y-S.by;S.rp=30;S.tp=10;},bad=/undefined|NaN|\[object|null/;
function life(){G.newLife({name:'T',by:50,clan:'clan_nara',village:'village_konoha',sex:'f'});S=G.state();W.ensure(S);at(90);S.rank='jonin';S.crisis&&(S.crisis.active=null);
  const mk=(id,name,role,age,o)=>Object.assign({id,name,role,age,alive:true,rel:60,sex:'f',village:S.village},o);
  S.family=[mk('f_father','Ken Nara','Father',66),mk('f_mother','Emi Nara','Mother',58),mk('f_sis','Aoi Nara','Sister',36,{sib:1}),mk('f_bro','Ren Nara','Brother',44,{sib:1})];
  S.partner=mk('p_1','Haru Mori','Spouse',38);S.kids=[mk('k1','Riku Nara','Son',17,{twin:'k2',stats:{}}),mk('k2','Hina Nara','Daughter',17,{twin:'k1',stats:{}})];return S;}
const mine=()=>L.scenes().filter(x=>x.id.startsWith('k.')),kind=x=>x.id.split('.')[1];
const reload=()=>{const s=JSON.parse(JSON.stringify(S));Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,s);};
const taken={},texts={};
for(let n=0;n<400;n++){life();for(let y=90;y<=100;y++){at(y);const M=mine();for(const x of M.filter(()=>Math.random()<.5)){
  if(!mine().some(q=>q.id===x.id))continue;const now=mine().find(q=>q.id===x.id);assert(!bad.test(now.title+now.text+now.choices.map(q=>q.label+q.result)),now.id+now.text);assert(now.choices.length>=2,now.id);
  const ch=now.choices[Math.floor(Math.random()*now.choices.length)];if(ch.promise&&S.ledger.promises&&Object.values(S.ledger.promises).some(p=>p.to===now.actor&&p.state!=='closed'))continue;
  S.rp=30;assert(L.choose(now,ch),now.id);assert(!L.choose(now,ch));(taken[kind(now)]=taken[kind(now)]||new Set()).add(ch.keep.split('.')[1]);(texts[kind(now)]=texts[kind(now)]||new Set()).add(now.text.slice(0,60));reload();S=G.state();}}}
const kinds=['post','post2','soon','duty','duty2','soup','soup2','name','name2','twin','twin2','other','other2'];
for(const k of kinds)assert(taken[k]&&taken[k].size>=2,k+' '+[...(taken[k]||[])]);assert(texts.post2.size===2&&texts.other2.size>=2&&texts.name.size>=2,'later scenes differ');
assert(taken.post2.size===4&&taken.soup2.size===3,'answers depend on what you said');
// a later scene waits, and never comes without the first
life();assert(!mine().some(x=>/2$/.test(kind(x))));
// absent people start nothing
const all=()=>[...new Set(mine().map(x=>x.actor))];life();assert.equal(all().length,7,all().join());
for(const id of ['f_father','f_mother','f_sis','p_1','k1']){life();const f=[...S.family,...S.kids,S.partner].find(q=>q.id===id);f.alive=false;assert(!mine().some(x=>x.actor===id),id+' dead');
  life();W.setStatus(id,'missing',{until:99,why:'t'});assert(!mine().some(x=>x.actor===id),id+' missing');
  life();[...S.family,...S.kids,S.partner].find(q=>q.id===id).captive=true;assert(!mine().some(x=>x.actor===id),id+' captive');}
life();S.kids[1].alive=false;assert(!mine().some(x=>kind(x)==='twin'),'a twin without the other');
life();S.kids.forEach(k=>k.age=9);assert(!mine().some(x=>/twin|other/.test(kind(x))));life();S.partner.age=17;assert(!mine().some(x=>x.actor==='p_1'));S.partner.age=38;S.age=17;assert(!mine().some(x=>x.actor==='p_1'));
// the authored families keep their own voices: both Uchiha twins, the oldest, and the Senju brothers
const seen={};for(const [n,by] of [['oldest',56],['itachiTwin',57],['sasukeTwin',62]]){G.newLife({name:'Rei',by,cc:'fugaku_mikoto',clan:'clan_uchiha',sex:'m',village:'village_konoha'});S=G.state();W.ensure(S);let tries=0;while(S.by+S.age<(n==='sasukeTwin'?68:69)&&tries++<80){S.health=100;G.ageUp();if(!S.alive){S.alive=true;S.health=100;}if(c.CRISIS.active())c.CRISIS.abandon();}S.crisis&&(S.crisis.active=null);S.rp=30;S.household={done:{},choices:{},last:{},goals:{},tasks:{},archive:{}};ev('CCHILD.sync()');S.ledger.status={};/* healed: squad battles injure at random */const who={oldest:'char_fugaku_uchiha',itachiTwin:'char_itachi_uchiha',sasukeTwin:'char_sasuke_uchiha'}[n];W.setStatus(who,'injured',{until:99,why:'t'});assert(!L.scenes().some(x=>x.actor===who),'nobody receives visitors from a hospital bed: '+who);S.ledger.status={};const M=L.scenes();assert(M.length>=3,n+' '+M.length);const own=M.filter(x=>x.id.startsWith('k.'));assert.equal(own.map(x=>x.id.split('.')[1]).join(),{oldest:'seat',itachiTwin:'coat',sasukeTwin:'tooth'}[n],'an evening only this child has');assert.equal(own[0].choices.length,3);own.forEach(x=>assert(!bad.test(x.text+x.choices.map(q=>q.label+q.result))));M.forEach(x=>{(seen[x.id]=seen[x.id]||new Set()).add(x.text);});}
assert(Object.values(seen).filter(s=>s.size===3).length>=3,'three different lives, three different conversations: '+Object.values(seen).map(s=>s.size));
G.newLife({name:'Rei',by:-26,clan:'clan_senju',sex:'m',village:'village_konoha'});S=G.state();W.ensure(S);at(-13);const J=S.family.filter(f=>/hashirama|tobirama|kawarama|itama/.test(f.charId||''));
if(J.length){assert(L.scenes().length&&!L.scenes().some(x=>x.id.startsWith('k.')&&J.some(f=>f.charId===x.actor)));const id=J.find(f=>/hashirama/.test(f.charId)).charId;W.recordDeath(id,{year:-13,cause:'t'});assert(!L.scenes().some(x=>x.actor===id),'a dead brother says nothing');}
console.log('brothers in the Senju house: '+J.length);console.log('SMOKE-KIN-SCENES OK: '+kinds.length+' conversations, '+Object.values(taken).reduce((a,s)=>a+s.size,0)+' answers');
