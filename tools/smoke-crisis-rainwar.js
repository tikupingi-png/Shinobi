// The War for the Rain: takes the place of the Fourth War in lives where Yahiko lived, and only there.
const T=require('./engine-play.js'),assert=require('assert/strict');
const c=T.load(process.argv[2]||'index.html'),ev=c.__ev,G=c.ShinobiLife,W=c.WLEDGER,A=c.AKA,C=c.CRISIS;c.SL_DEBUG=true;c.SL_CRISIS_MANUAL=true;c.SL_ANYONE=true;
const YAH='char_yahiko',NAG='char_nagato_uzumaki',KON='char_konan',GW=['char_neji_hyuga','char_shikaku_nara','char_inoichi_yamanaka'];
let S;ev("window.__sm=null;queueModal=(function(q){return function(m){window.__sm=m;return q.apply(this,arguments);};})(queueModal)");
ev("fight=function(s){s.onEnd(window.__out);}");c.__out='win';
const at=y=>S.age=y-S.by,alive=id=>W.actorStatus(id).state!=='dead',event=id=>ev('ST_EV').find(e=>e.id===id),seen=new Set(),bad=/undefined|NaN|\[object|null/;
function life(peace,o={}){G.newLife({name:'T',by:45,clan:o.clan||'clan_nara',village:'village_'+(o.v||'konoha'),sex:'f'});S=G.state();S.rank=o.rank||'jonin';S.level=o.lv||60;S.health=100;S.ryo=9000;ev('stS()');W.ensure(S);
  Object.keys(S.stats).forEach(k=>S.stats[k]=o.st||60);at(66);if(peace)S.arc.f.yahiko=1;Object.assign(S.arc.f,o.f||{});Object.entries(o.flags||{}).forEach(([k,v])=>W.setFlag(k,v));A.sync();at(78);c.RAINWAR.mark();at(79);return S;}
function reload(){const s=JSON.parse(JSON.stringify(S));Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,s);}
// 1. Which war comes
life(false);assert(!event('rainwar').pre());assert(!c.RAINWAR.comes());assert(c.SL_WAR_FOURTH.eligible(S));at(80);GW.forEach(id=>assert(!alive(id),id));
life(true);assert(event('rainwar').pre());assert(!c.SL_WAR_FOURTH.eligible(S));assert(!event('ww4_edo').pre());at(81);GW.forEach(id=>assert(alive(id),id));
for(const id of ['n_alliance','n_peace']){const e=ev('ER_BY')[id];assert(e&&!e.pre(),id);}
life(true);S.wars.ww4=undefined;S.war4={resolved:true};c.RAINWAR.mark();assert(!S.wars.ww4,'a war already fought stays fought');
// 2. Hundreds of nights: each choice tells something, survives a reload, and leaves one consistent world
const ends={},rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647;})();let nights=0;
const kinds=[{},{f:{akatsuki:1,aka_well:'guard',aka_bridge:'all',aka_host:'friend'},flags:{'kannabi.rin_home':true},clan:'clan_hyuga',lv:85,st:90},{f:{obitoSaved:1,aka_well:'broken',aka_bridge:'cost'},v:'kumo',lv:80,st:85},{rank:'academy',lv:8,st:12,v:'suna'},{f:{akatsuki:1,aka_well:'sisters',aka_bridge:'paid'},flags:{'kannabi.obito_lost':true},v:'iwa',lv:100,st:99}];
const D=C.defs.rainwar,all=new Set();D.routes.forEach(r=>r.stages.forEach(s=>s.ch.forEach(x=>all.add(r.id+'.'+x.id))));
life(true);const know=['sg_ftg_core'];for(const k of ['sense','medic'])know.push(ev('Object.keys(OPEN_BY_ID)').find(id=>{S.learned={[id]:1};return C.skill(k);}));assert(know.every(Boolean));
const tower={n:0,won:0};
for(let i=0;i<500;i++){
  life(true,kinds[i%5]);if(i%3===0)know.forEach(k=>S.learned[k]=1);if(i%7===0)W.recordDeath(KON,{year:70,cause:'t'});if(i%11===0)W.recordDeath(NAG,{year:70,cause:'t'});
  const nag0=alive(NAG);event('rainwar').run();assert.equal(C.active().id,'rainwar');assert(!bad.test(D.intro(C.ctx())));let g=0;
  while(C.active()&&g++<60){
    const open=C.routes().filter(r=>r.st==='open'&&(r.id!=='home'||i%25===0));for(const r of C.routes())assert(!bad.test(r.why),r.why);assert(!/undefined|NaN/.test(C.html()));
    const want=i%4===1?open.find(r=>r.id==='tower')||open.find(r=>r.id==='hosts'):null;
    const r=want||open[Math.floor(rnd()*open.length)];if(!r){C.wait();continue;}
    const sc=C.scene(r.id);assert(sc.text&&!bad.test(sc.text),sc.text);const ch=C.choices(r.id);assert(ch.length,r.id+' has a choice');const ok=ch.filter(x=>x.ok);if(!ok.length){C.wait();continue;}
    const p=ok.find(x=>!seen.has(r.id+'.'+x.id))||ok[Math.floor(rnd()*ok.length)];const o=C.choose(r.id,p.id,rnd()<(i%2?0.8:0.35)?'win':'lose');assert(o.ok,o.reason);assert(o.text&&!bad.test(o.text),o.text);if(!o.moved)seen.add(r.id+'.'+p.id);if(g%4===0)reload();}
  const rec=C.past('rainwar'),f=k=>S.ledger.flags['rainwar.'+k];assert(rec,'it ends');nights++;ends[rec.end]=(ends[rec.end]||0)+1;assert(rec.text.length>=2&&!bad.test(rec.title+rec.text.join()));
  assert.equal(alive(NAG),nag0&&f('eyes'));assert.equal(f('yahiko'),alive(YAH));assert(S.alive&&S.health>0);assert.equal(A.path(),'peace','the hosts stay free');assert(!event('rainwar').pre());if(S.village==='village_konoha')assert(C.past('pain'));
  if(i%4===1&&nag0&&i%5!==3){tower.n++;tower.won+=!!f('eyes');}
  at(80);assert(!bad.test(ev('erNewsYear(80)')||''));const e=event('rainwar_after');
  if(e.pre()){for(let k=0;k<3;k++){c.__out=rnd()<.5?'win':'lose';e.run();const m=c.__sm;assert(!bad.test(m.title+m.text));if(!m.choices[k])continue;const keep=JSON.stringify(S);m.choices[k].fn();assert(!bad.test(S.log.map(l=>l.t).slice(-2).join()));if(k<2){Object.keys(S).forEach(x=>delete S[x]);Object.assign(S,JSON.parse(keep));}}}
}
const miss=[...all].filter(x=>!seen.has(x));console.log('went up to the tower:',tower,JSON.stringify(ends),'not reached:',miss.join(' ')||'none');
for(const k of ['home','fell','fled','eyes'])assert(ends[k],'ending '+k);assert(miss.every(x=>/toad|bubble/.test(x)),'choices nobody can take: '+miss);
// 3. The years turn by themselves. Nobody calls mark() here: the war has to notice on its own.
for(const v of ['konoha','kiri','kumo'])for(const peace of [1,0]){life(peace,{v});delete S.wars;delete S.war4;S.arc.done={};at(78);S.health=100;c.SL_CRISIS_MANUAL=false;
  G.ageUp();if(!S.alive)continue;assert.equal(!!C.past('rainwar'),!!peace,v+' rain');assert.equal(!!S.war4,!peace,v+' great war');
  const out=S.wars.ww4.out;for(let i=0;i<3&&S.alive;i++)G.ageUp();if(S.alive)assert.equal(S.wars.ww4&&S.wars.ww4.out,out,'the record of the war stays');
  const txt=S.log.map(l=>l.t).join('\n');assert.equal(/Fourth Great Ninja War begins/.test(txt),!peace,v+' headline');c.SL_CRISIS_MANUAL=true;}
console.log('SMOKE-RAINWAR OK: '+nights+' nights');
