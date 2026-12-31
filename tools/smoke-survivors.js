// People who live past their canon death: every scene and choice, who may ask, what an heir finds, and whether they come when it matters.
const T=require('./engine-play.js'),assert=require('assert/strict');
const c=T.load(process.argv[2]||'index.html'),ev=c.__ev,G=c.ShinobiLife,W=c.WLEDGER,V=c.SURVIVORS;c.SL_DEBUG=true;c.SL_CRISIS_MANUAL=true;c.SL_ANYONE=true;
ev("window.__sm=null;queueModal=(function(q){return function(m){window.__sm=m;return q.apply(this,arguments);};})(queueModal)");ev("fight=function(s){s.onEnd(window.__out);}");
let S;const at=y=>S.age=y-S.by,bad=/undefined|NaN|\[object|null/,E=id=>V.events.find(e=>e.id===id),A=n=>'char_'+n;
const WHO={izuna_uchiha:0,madara_uchiha:0,tobirama_senju:0,jiraiya:0,shisui_uchiha:0,itachi_uchiha:0,fugaku_uchiha:0,mikoto_uchiha:0,izumi_uchiha:0};
function life(y,o={}){G.newLife({name:'T',by:y-25,clan:o.clan||'clan_nara',village:'village_'+(o.v||'konoha'),sex:'f'});S=G.state();S.rank='jonin';S.level=60;S.health=100;S.ryo=5000;ev('stS()');W.ensure(S);
  if(o.save!==false)Object.keys(WHO).forEach(n=>{if(ev('TL')[A(n)][1]<y)S.saved[A(n)]=ev('TL')[A(n)][1];});if(o.save!==false&&y>=70){W.setFlag('world.uchiha_accord',true);W.setFlag('massacre.occurred',false);}
  Object.entries(o.f||{}).forEach(([k,v])=>W.setFlag('sv.'+k,v));at(y);return S;}
const reload=()=>{const s=JSON.parse(JSON.stringify(S));Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,s);};
const KEY={sv_iz1:'izuna',sv_iz2:'izuna_eyes',sv_sh1:'shisui',sv_sh2:'shisui_look',sv_fu1:'police',sv_fu2:'chief',sv_mi1:'mikoto',sv_mi2:'mikoto_team',sv_it1:'itachi',sv_it2:'itachi_class',sv_ji1:'jiraiya',sv_ji2:'jiraiya_cards'};
const FIRST={sv_iz2:['izuna',['rope','self','toll']],sv_sh2:['shisui',['fought','lost','open','hidden']],sv_fu2:['police',['open','earned','closed']],sv_mi2:['mikoto',['field','home']],sv_it2:['itachi',['treated','sasuke','secret']],sv_ji2:['jiraiya',['box','noodles','names']]};
// 1. every choice, won and lost, after every earlier decision
let plays=0;const seen={},texts=new Set();
for(const e of V.events)for(const first of FIRST[e.id]?FIRST[e.id][1]:[null])for(const out of ['win','lose'])for(const luck of [.01,.99])for(const y of e.y)for(const medic of [0,1])for(let i=0;i<4;i++){
  life(y,{clan:i%2?'clan_uchiha':'clan_nara',f:first?{[FIRST[e.id][0]]:first}:{}});c.__out=out;if(medic){const m=ev('Object.keys(OPEN_BY_ID)').find(id=>{S.learned={[id]:1};return c.CRISIS.skill('medic');});assert(m);}
  assert(e.pre(),e.id+' in '+y);e.run();const m=c.__sm;assert(m.choices.length>=3||e.id==='sv_ji2'&&m.choices.length===2,e.id+' choices '+m.choices.length);texts.add(m.text);assert(!bad.test(m.title+m.text+m.choices.map(x=>x.text)),m.text);if(!m.choices[i])continue;
  const r=c.Math.random;c.Math.random=()=>luck;m.choices[i].fn();c.Math.random=r;reload();plays++;(seen[e.id]=seen[e.id]||new Set()).add(V.get(KEY[e.id]));
  const l=S.log.map(x=>x.t).join('\n');assert(!bad.test(l),l);assert(V.get(KEY[e.id]),e.id+' '+m.choices[i].text);assert(!e.pre(),e.id+' is asked once');assert(S.alive&&S.health>0&&S.happiness>=0&&S.happiness<=100&&S.ryo>=0);
  Object.values(S.npc).forEach(n=>assert(Number.isFinite(n.rel||0)));}
// 2. nobody asks who can't
for(const e of V.events){const o={f:FIRST[e.id]?{[FIRST[e.id][0]]:FIRST[e.id][1][0]}:{}};
  life(e.y[0],o);assert(e.pre());W.recordDeath(e.who,{year:S.by+S.age,cause:'t'});assert(!e.pre(),e.id+' dead');
  life(e.y[0],o);W.setStatus(e.who,'missing',{until:e.y[0],why:'t'});assert(!e.pre(),e.id+' missing');at(e.y[0]+1);assert(e.pre()||e.y[0]+1>e.y[1],e.id+' back');
  life(e.y[0],{...o,v:'kiri'});assert(!e.pre(),'other village');life(e.y[0],{...o,save:false});assert(!e.pre(),e.id+' in the familiar history');
  if(FIRST[e.id]){life(e.y[0]);assert(!e.pre(),e.id+' needs the first scene');}}
life(76);W.setFlag('uchiha.itachi','exiled');assert(!E('sv_it1').pre(),'an exile isn’t at the dango stall');
life(84,{f:{jiraiya:'box'}});W.recordDeath('char_tsunade_senju',{year:83,cause:'t'});assert(!E('sv_ji2').pre());
assert.equal((life(72),ev('eraName(72)')),'Post-war era');life(72,{save:false});assert.equal(ev('eraName(72)'),'Uchiha Massacre era');
// 3. they come when it matters, and only then
const begin=(id,y,o)=>{life(y,o);const m={},said=[],d=c.CRISIS.defs[id];Object.keys(d.meters).forEach(k=>m[k]=d.meters[k].v);
  const X={A:{prog:{}},m,f:{},t:0,year:y,rank:5,up:i=>W.actorStatus(i).available,alive:i=>W.actorStatus(i).state!=='dead',bond:()=>0,knows:()=>false,kin:()=>false,skill:()=>false,post:()=>false,roll:()=>.5,name:i=>i,add:(k,v)=>{assert(k in m,id+' '+k);m[k]=Math.max(0,Math.min(100,m[k]+v));},say:t=>{assert(!bad.test(t),t);said.push(t);},relate(){},pts(){},spare(){},die(){},hurtActor(){},wound(){}};d.begin(X);return {m,said:said.join('\n')};};
const base=begin('pain',79,{}),full=begin('pain',79,{f:{police:'open',shisui:'open',mikoto:'field'}});assert(full.m.safe>=base.m.safe+20);assert(/Natsu/.test(full.said)&&/trapdoor/.test(full.said)&&/roofs/.test(full.said));
assert(/own district/.test(begin('pain',79,{f:{police:'closed'}}).said));assert(!/trapdoor/.test(begin('pain',79,{f:{shisui:'lost'}}).said));
assert(/ferry/.test(begin('decoy',32,{f:{izuna:'rope'}}).said));assert(!/ferry/.test(begin('decoy',32,{f:{izuna:'rope'},save:false}).said),'a dead ferryman sends no boat');
const r0=begin('rainwar',79,{}),r1=begin('rainwar',79,{f:{itachi:'treated',shisui:'fought'}});assert(r1.m.faces<r0.m.faces&&/Mame/.test(r1.said));
// 4. The heir finds the decision made
life(72,{});c.__out='win';E('sv_sh1').run();c.__sm.choices[1].fn();S.age=30;G.fam.forceMarry();let k=G.fam.birth();if(Array.isArray(k))k=k[0];k.age=17;const old=S;assert(G.continueAs(k.id)!==false,'the child takes over');S=G.state();assert(S!==old);assert.equal(V.get('shisui'),'open','heir');S.village='village_konoha';S.age=74-S.by;assert(!E('sv_sh1').pre());
for(const [k,s] of Object.entries(seen))console.log(k,[...s].join(' '));
console.log('SMOKE-SURVIVORS OK: '+plays+' plays, '+texts.size+' openings');
