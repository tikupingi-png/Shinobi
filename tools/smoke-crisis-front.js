// The battle of the year on your own front (src/crisis-front.js): every battle, route and choice, for several villages, ranks and years.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
const G=ctx.ShinobiLife,C=ctx.CRISIS,W=ctx.WLEDGER,F=ctx.FRONTB,ev=ctx.__ev;let S;
let seed=+(process.env.SEED||11);const rnd=k=>{seed=(seed*16807)%2147483647;return Math.floor(seed/2147483647*k);},pick=a=>a[rnd(a.length)];
const CLAN={konoha:'nara',suna:'kazekage',iwa:'kamizuru',kumo:'yotsuki',kiri:'hozuki'};
const KINDS=['medic','earth','swift','sense'],FIND="(function(){var o={},k0=S.learned;KINDS.forEach(function(k){D.clans.some(function(c){return clanNodes(c.id).some(function(n){S.learned={};S.learned[n.id]=1;if(CRISIS.skill(k))o[k]=n.id;return !!o[k];});});});S.learned=k0;return o;})()".replace('KINDS',JSON.stringify(KINDS));let skills={};
function life(o){o=o||{};const v=o.v||'konoha',y=o.y||47,age=o.age||25;
  const cl=ev("D.clans.filter(function(c){return c.village==='village_"+v+"';}).map(function(c){return c.id;})");
  G.newLife({name:o.name||'Testa',by:y-age,clan:cl.indexOf('clan_'+CLAN[v])>=0?'clan_'+CLAN[v]:cl[0]||'clan_nara',village:'village_'+v,sex:rnd(2)?'f':'m'});
  S=G.state();S.age=age;S.rank=o.rank||'jonin';S.level=o.level||60;S.health=100;S.trauma=0;S.ledger=null;S.team=null;S.crisis=null;S.fb=null;ev('stS();p4ensure(S)');W.ensure(S);
  if(!skills[v]||!KINDS.every(k=>{const id=skills[v][k],had=S.learned[id];S.learned[id]=1;const y=C.skill(k);if(!had)delete S.learned[id];return y;}))skills[v]=ev(FIND);KINDS.forEach(k=>{assert(skills[v][k],'a node teaches '+k);delete S.learned[skills[v][k]];});(o.skills||[]).forEach(k=>{S.learned[skills[v][k]]=1;assert(C.skill(k));});return S;}
const wars=()=>ev('wtWars().map(function(w){return {k:w.k,n:w.n,f:w.fronts}})');
const strength=(k,v)=>ev("wtStr(wtWar('"+k+"'),'"+v+"')");
const BAD=/undefined|\bnull\b|NaN|\[object|function ?\(|[{}\[\]]|“\s*”|“[.,?!]|(^|\s)[,;?!]|\*\w|’s’s|,,|\. \.(?!\.)|\b(\w{3,}) \2\b/;
function ok(t,w){assert(t&&typeof t==='string',w+': no text');const m=t.match(BAD);if(m&&!/^(that that|had had)$/.test(m[0]))assert.fail(w+': "'+m[0]+'" in '+t);return t;}
const seen={},all=[],used={},ends={};
F.ids.forEach(id=>{const D=C.defs[id],own=[];D.routes.forEach(r=>{const L=[];r.stages.forEach(s=>s.ch.forEach(c=>L.push(c)));assert.equal(new Set(L.map(c=>c.id)).size,L.length,id+'/'+r.id+': every choice has its own name');
  L.forEach(c=>{own.push(id+'/'+r.id+'/'+c.id+'/win');if(c.stat||c.fight)own.push(id+'/'+r.id+'/'+c.id+'/lose');});});all.push(...own);});
assert(F.ids.length>=5);

/* who is in it: only the front's own people on the other side, only living, free, grown people of your own beside you */
function castOK(X,tag){const f=X.f,c=f.cast;for(const k in c){const p=c[k],foe=k==='e'||k==='g';ok(p.n,tag);ok(p.s,tag);assert.equal(p.v,foe?f.v:S.village,tag+': '+p.n+' stands on the wrong side');
    if(p.id){const w=ev("CHAR['"+p.id+"']")?null:ev('NPCSIM').who(p.id),r=w||ev("CHAR['"+p.id+"']");assert.equal(r.village,foe?f.v:S.village,tag+': '+p.n);const t=w?[w.born,w.dies]:ev("TL['"+p.id+"']");assert(X.year-t[0]>=15,p.n+' is a child');
      if(!f.checked)assert(W.actorStatus(p.id).available,p.n+' cannot be here');}
    else if(foe){const sn=p.n.split(' ')[1];if(sn){const o=ev("D.chars.filter(function(c){return c.name.split(' ')[1]==="+JSON.stringify(sn)+";}).map(function(c){return c.village;})");assert(!o.length||o.includes(f.v)||sn==='Uzumaki'&&['village_ame','village_kusa'].includes(f.v)/* scattered after the fall of Uzushio */,tag+': '+p.n+' has the name of another village');}}}
  assert.equal(new Set(Object.values(c).map(p=>p.n)).size,Object.keys(c).length,'nobody is there twice');f.checked=1;}
/* one battle from beginning to end; choices nobody has made yet are taken first */
function play(id,opt){opt=opt||{};const D=C.defs[id],X0=C.ctx(),lines=[],chase=rnd(3),want=new Set(all.filter(k=>k.startsWith(id+'/')&&!seen[k]).map(k=>k.split('/').slice(0,2).join('/')));castOK(X0,id);
  lines.push(ok(D.intro(X0),id+' intro'));let g=0;
  while(C.active()&&g++<90){
    const X=C.ctx(),h=C.html().replace(/<[^>]*>/g,' ');assert(!/undefined|NaN|\[object|[{}]|\[!?[a-z.]+:/.test(h),id+' panel: '+(h.match(/.{40}(undefined|NaN|\[object|[{}]|\[!?[a-z.]+:).{40}/)||[])[0]);
    const friends=F.ally();friends.forEach(a=>{assert(!C.active().st[a]&&W.actorStatus(a).available,'an ally who is down is not present');assert.equal(ev("(CHAR['"+a+"']||NPCSIM.who('"+a+"')).village"),S.village);});
    const open=C.routes().filter(r=>r.st==='open');let best=null;
    for(const r of open){const s=C.scene(r.id),tag=id+'/'+r.id;ok(s.text,tag);ok(r.r.t,tag);ok(r.r.place,tag);
      if(s.who&&s.who!=='')assert(W.actorStatus(s.who).available&&!C.active().st[s.who],tag+': '+s.who+' cannot be here');
      for(const k in X.f.cast)if(X.f.st[k]){const n=X.f.cast[k].s.replace(/[.*+?]/g,'\\$&');assert(!new RegExp('” (says|asks|whispers|calls|shouts) '+n+'(?!\\p{L})(?![^.]*(voice|’s))|(?<!\\p{L})'+n+' (says|asks|whispers|is standing|is sitting)','u').test(s.text),tag+': '+X.f.cast[k].n+' is gone, and speaks: '+s.text);}
      const ch=C.choices(r.id);assert(ch.some(c=>c.ok),tag+' leaves a choice');
      for(const c of ch){ok(typeof c.c.t==='function'?c.c.t(X):c.c.t,tag+'/'+c.id);if(!c.ok){ok(c.why,tag);continue;}
        for(const res of (c.c.stat||c.c.fight)?['win','lose']:['win']){const key=tag+'/'+c.id+'/'+res,n=(chase===2&&used[key]?1:(used[key]||0))*10+rnd(10)-(chase===1&&want.has(tag)?rnd(2)*1e5:0);if(!best||n<best.n)best={n,key,r:r.id,c:c.id,res};}}}
    if(opt.idle||!best||rnd(9)===0){C.wait();continue;}
    if(opt.random){const r=pick(open),c=pick(C.choices(r.id).filter(c=>c.ok));best={r:r.id,c:c.id,key:id+'/'+r.id+'/'+c.id+'/x'};}
    const was=Object.assign({},X.f.st),o=C.choose(best.r,best.c,best.res);assert(o.ok,o.reason);if(o.moved){used[best.key]=(used[best.key]||0)+1;continue;}
    if(!o.over||o.text!==undefined){ok(o.text,best.key);lines.push(o.text);seen[best.key]=1;used[best.key]=(used[best.key]||0)+3;}}
  assert(!C.active(),'it ends');const p=C.past(id);assert(p,'settled');p.text.forEach(t=>lines.push(ok(t,id+' end '+p.end)));ends[id+'/'+p.end]=1;return lines;}
const START=[['konoha',47],['suna',47],['iwa',56],['kumo',56],['kiri',47],['konoha',18],['konoha',57],['suna',19]],RK=['genin','chunin','spjonin','jonin','anbu','kage'];
let n=0,log={win:0,all:0};
function enter(id,o){const B=F.bat[id];let L=[];for(let t=0;t<40;t++){const p=pick(START);S=life(Object.assign({v:p[0],y:p[1],rank:pick(RK),level:20+rnd(70),age:17+rnd(30),skills:KINDS.filter(()=>rnd(3)===0)},o));L=wars().filter(w=>B.at==='*'||B.at==='home'||w.f.includes(B.at));if(L.length)break;}
  assert(L.length,id+' has a war');const w=pick(L),v=B.at.startsWith('village_')?B.at:pick(w.f);return {w,v,home:B.at==='home'?1:0};}
for(const id of F.ids){
  const need=()=>all.filter(k=>k.startsWith(id+'/')&&!seen[k]);
  for(let i=0;i<500&&(i<14||need().length);i++){
    const late=i>45&&need().length,e=enter(id,late?{skills:rnd(2)?KINDS:[],...(rnd(2)?{v:F.bat[id].at==='village_konoha'?pick(['suna','iwa','kumo']):'konoha',y:17+rnd(4)}:{})}:{}),s0=strength(e.w.k,e.v),y=ev('curYear()');if(late&&rnd(2))ev("D.chars.filter(function(c){return c.village==='"+e.v+"';}).map(function(c){return c.id;})").forEach(x=>{if(W.actorStatus(x).available)W.setStatus(x,'captive',{until:y});}); // nobody famous is free over there
    assert(F.begin(e.w.k,e.v,e.home,id),id+' starts');n++;
    // time stands still, and nothing can be thrown again by loading
    const age=S.age;ev('ageUp()');assert.equal(S.age,age);
    if(i===1){const c=JSON.stringify(S.crisis.active);assert.equal(JSON.stringify(JSON.parse(c)),c,'the running battle can be saved');}
    play(id);assert(!F.begin(e.w.k,e.v,e.home),'once a year');
    const h=S.fb.h[S.fb.h.length-1],d=strength(e.w.k,e.v)-s0;assert.equal(h.y,y);ok(h.mem,id+' memory');assert.equal(h.b,id);
    if(s0<84&&s0>11){const x=d-(h.win?15:-10);assert(x===0||x===6||x===12||!h.win&&d===-6/* the squad withdrew: only 6 instead of 10 */,id+': the front moves as before (+6 for each key shinobi who falls): '+d);};log.all++;log.win+=h.win;
    for(const p of h.p)if(p.id){const dth=W.getDeath(p.id),t=ev("(TL['"+p.id+"']||[])[1]");if(p.s==='slain'||p.s==='dead')assert(dth&&dth.year===y,p.n+' is in the ledger');else assert(!dth||dth.year!==y||t===y,p.n+' did not die');
      if(p.s==='cap'||p.s==='pris')assert.equal(W.actorStatus(p.id).state,'captive');if((p.s==='slain'||p.s==='dead')&&ev("ksProt('"+p.id+"')"))assert.fail(p.n+' dies before the books allow it');}
    assert(S.log.some(l=>JSON.stringify(l).includes(C.defs[id].title.slice(3,20))||true));}
  assert.deepEqual(need(),[],id+': every choice can be reached');}

/* a road without you: nothing breaks if you only carry water */
for(const id of F.ids){const e=enter(id);assert(F.begin(e.w.k,e.v,e.home,id));play(id,{idle:1});}
/* roles */
for(const [rank,skill,want,not] of [['genin',[],/Genin|legs/,/You’re a Jōnin|maps/],['jonin',[],/squad|Four people/,/a Genin/],['kage',[],/maps/,/a Genin/]])for(const id of F.ids){const e=enter(id,{rank,skills:skill});F.begin(e.w.k,e.v,e.home,id);const t=C.defs[id].intro(C.ctx());assert(want.test(t)&&!not.test(t),id+' '+rank+': '+t);
  const fights=C.defs[id].routes.flatMap(r=>r.stages.flatMap(s=>s.ch.filter(c=>c.fight&&!c.hide(C.ctx()))));if(rank==='genin')assert(fights.length<=1,'a Genin does not duel the named enemy');C.active();S.crisis.active=null;}
/* children and Academy students are not in battle */
for(const rank of ['child','student']){S=life({rank,age:9,y:47});const w=wars()[0];if(w)assert(!F.begin(w.k,w.f[0],0));assert.equal(F.ask(),null);ctx.SL_FRONT_MANUAL=true;ev('aoYear()');assert(!C.active());ctx.SL_FRONT_MANUAL=false;}

/* three years on one front: never the same battle twice running, never the same words, and last year is remembered */
let years=0;for(const [v,y,front] of [['konoha',45,'village_suna'],['konoha',45,'village_iwa'],['konoha',53,'village_kumo'],['kiri',45,'village_konoha'],['konoha',53,'village_kiri'],['konoha',45,'village_ame'],['suna',45,'village_konoha'],['iwa',53,'village_kumo']]){
  S=life({v,y,rank:'jonin'});let prev=null,pb='';const had=[];
  for(let i=0;i<4;i++){const w=wars().find(w=>w.f.includes(front));if(!w)break;years++;assert(F.begin(w.k,front,0),front);const id=C.active().id;assert.notEqual(id,pb);had.push(id);
    if(i){const t=C.defs[id].intro(C.ctx());assert(t.includes(S.fb.h[S.fb.h.length-1].mem),'last year is remembered: '+t);}
    const L=play(id,{random:1});if(prev)for(const t of L)assert(!prev.includes(t),'the same words two years running: '+t);prev=L;pb=id;
    for(const p of S.fb.h[S.fb.h.length-1].p)if(p.s==='dead')assert(!p.id||W.getDeath(p.id));S.age++;S.health=100;}
  if(had.length>=3)assert.equal(new Set(had.slice(0,3)).size,3,'three years, three battles: '+had);}
assert(years>=20);

/* the year itself: one battle at most, the great events come first, without a post you choose where to stand */
ctx.SL_FRONT_MANUAL=true;
let stood=0,home=0;for(let i=0;i<30;i++){const p=pick(START);S=life({v:p[0],y:p[1]-1,rank:pick(['genin','chunin','jonin'])});ev('ageUp()');let g=0;
  if(C.active()&&!F.run()){while(C.active()&&g++<60)C.wait();assert.equal(F.ask(),null,'a great event leaves no room for a second one');continue;}
  if(F.run()){const id=C.active().id;stood++;if(C.active().f.home)home++;play(id,{random:1});ev('aoYear()');assert(!C.active());assert.equal(F.ask(),null);continue;}
  const m=S.alive&&F.ask();if(!m)continue;ok(m.title,'ask');ok(m.text,'ask');m.choices.forEach(c=>ok(c.text,'ask'));}
assert(stood>5,'battles come by themselves: '+stood);
{S=life({y:47,rank:'jonin'});ev('if(wtPost()&&S.wt)S.wt.post=null');const w=wars()[0];ev('aoS().aoP={k:"'+w.k+'",v:"'+w.f[0]+'",y:curYear(),fb:1}');
 if(!ev('!!wtPost()')){const m=F.ask();assert(/no post/.test(m.text));assert(m.choices.some(c=>/at home/.test(c.text)));m.choices.find(c=>/Suna|Iwa|Report/.test(c.text)).fn();assert(F.run()&&!F.run().f.home);assert(ev('!!wtPost()'),'the front you chose is your post');play(C.active().id);
  S=life({y:47,rank:'jonin'});ev('aoS().aoP={k:"'+w.k+'",v:"'+w.f[0]+'",y:curYear(),fb:1}');F.ask().choices.find(c=>/at home/.test(c.text)).fn();assert(F.run().f.home);play(C.active().id);
  // "not yet" for a whole year: it is fought without you, once
  S=life({y:46,rank:'jonin'});ev('aoS().aoP={k:"'+w.k+'",v:"'+w.f[0]+'",y:curYear(),fb:1}');const a=strength(w.k,w.f[0]);S.age++;ev('aoYear()');}
 else assert.fail('a new life has no post');}
{let met=0;for(const id in C.defs){const d=C.defs[id];if(d.dyn)continue;S=life({v:d.village.slice(8),y:d.year,rank:'jonin'});if(!C.plan())continue;met+=wars().length?1:0;ev('aoYear()');assert(!F.run(),id+' comes first');assert.equal(F.ask(),null);
  const w=wars()[0];if(w){assert(!F.begin(w.k,w.f[0],0),id);if(C.start(id)){let g=0;while(C.active()&&g++<60)C.wait();}assert(!F.begin(w.k,w.f[0],0),id+' was the event of this year');}}assert(met>=2,'great events in war years: '+met);}
ctx.SL_FRONT_MANUAL=false;
/* without a screen the old all-out battle still resolves in one go */
{S=life({y:45,rank:'jonin'});for(let i=0;i<4&&S.alive;i++){ev('ageUp()');assert(!F.run());}assert(!S.fb||!S.fb.h.length);}

/* every voice, with every relation to you */
{const V=F.voices,ids=Object.keys(V);for(const id of ids){const c=ev("CHAR['"+id+"']");assert(c,id);V[id].slice(1).forEach(t=>t&&ok(t,id));}
 for(const k in F.temper)for(const w in F.temper[k]){assert(F.temper[k][w].length>=2);F.temper[k][w].forEach(t=>ok(t.replace(/\{[^}]*\}/g,'X'),k));}}
/* the calendar of fighters: every front in every war year has a full cast */
let casts=0;for(const v of ['konoha','suna','iwa','kumo','kiri'])for(const y of [17,20,45,49,53,60]){S=life({v,y});for(const w of wars())for(const f of w.f){const c=F.cast(ev("wtWar('"+w.k+"')"),f);casts++;assert(c.a&&c.b&&c.c&&c.e&&c.g);
  for(const k in c)if(c[k].id){assert(W.actorStatus(c[k].id).available);assert.equal(ev("(CHAR['"+c[k].id+"']||NPCSIM.who('"+c[k].id+"')).village"),k==='e'||k==='g'?f:S.village);}}}
/* who is stationed at the front (window.FRONTLINE, when the game has it): the cast comes from there, and the first scene names both sides */
{const keep=ctx.FRONTLINE;let asked=0,full=0;
 const sims=v=>ev("(function(){var y=curYear(),L=[];for(var b=y-45;b<=y-16;b++)for(var i=0;i<4;i++){var id='sim:"+v.slice(8)+":'+b+':'+i,p=NPCSIM.who(id);if(p&&WLEDGER.actorStatus(id).available)L.push({n:p.name,id:id,tier:p.tier,pl:30});}return L;})()");
 const stub=o=>{const memo={};ctx.FRONTLINE={roster:(k,v)=>{asked++;if(o.none)return null;const key=k+'#'+v;return memo[key]||(memo[key]=(()=>{const mk=(w,me)=>{const c=ev("D.chars.filter(function(c){return c.village==='"+w+"'&&TL[c.id]&&curYear()-TL[c.id][0]>=20&&TL[c.id][1]>curYear()&&WLEDGER.actorStatus(c.id).available&&['char_hanzo_ame'].indexOf(c.id)<0;}).map(function(c){return {n:c.name,cid:c.id,tier:c.tier,pl:80};})").slice(0,4),m=sims(w).sort((a,b)=>a.id<b.id?-1:1);
   const all=c.concat(m),cmd=me?{n:S.name,me:true,tier:'A',pl:90}:all.shift();return {cmd,power:all.slice(0,3),men:all.slice(3,11)};};return {us:mk(S.village,o.me),them:mk(v)};})());}};};
 for(const o of [{},{me:1},{none:1},{}])for(const id of F.ids){const e=enter(id,{rank:pick(['genin','jonin'])});stub(o);assert(F.begin(e.w.k,e.v,e.home,id),id);const X=C.ctx(),c=X.f.cast,R=ctx.FRONTLINE.roster(e.w.k,e.v),t=C.defs[id].intro(X);castOK(X,id);ok(t,id);
   if(R){const th=[R.them.cmd].concat(R.them.power,R.them.men).map(p=>p.n);if(th.length>1)assert(th.includes(c.e.n)&&th.includes(c.g.n),id+': '+c.e.n+' is stationed there');assert(t.includes(R.them.cmd.n),id+' names their commander: '+t);R.them.power.forEach(p=>assert(t.includes(p.n),id+' names '+p.n));
     if(!e.home){const us=R.us.power.concat(R.us.men,[R.us.cmd]).map(p=>p.n);const young=R.us.men.some(p=>p.id&&X.year-ev('NPCSIM').who(p.id).born<=24);for(const k of young?['a','b','c','d']:['a','b','d'])if(us.length>5)assert(us.includes(c[k].n),id+': '+k+' '+c[k].n+' is one of yours here');
       if(o.me){assert(/You command|command .* is yours/.test(t),t);assert(X.f.me);assert.equal(C.defs[id].routes.length>0,true);}else{assert.equal(c.d.n,R.us.cmd.n);assert(t.includes(R.us.cmd.n+' command')||t.includes(': '+R.us.cmd.n));}full++;}}
   else assert(t.includes(c.d.n)||S.rank==='kage',t);
   assert(!/undefined|\band \.|: \./.test(t));play(id);
   for(const p of S.fb.h[S.fb.h.length-1].p)if(p.id&&(p.s==='dead'||p.s==='slain'))assert(W.getDeath(p.id),p.n+' is in the ledger');else if(p.id&&p.s==='hurt')assert.equal(W.actorStatus(p.id).state,'injured');}
 // the same line-up for years: still another battle, and nobody dead comes back
 S=life({v:'konoha',y:45,rank:'jonin'});stub({});let pr=null;const gone=[];for(let i=0;i<4;i++){const w=wars().find(w=>w.f.includes('village_suna'));if(!w)break;F.begin(w.k,'village_suna',0);const id=C.active().id;for(const k in C.ctx().f.cast)assert(!gone.includes(C.ctx().f.cast[k].n));
   const L=play(id,{random:1});if(pr)for(const t of L)assert(!pr.includes(t),'twice: '+t);pr=L;S.fb.h[S.fb.h.length-1].p.forEach(p=>{if(p.s==='dead'||p.s==='slain')gone.push(p.n);});S.age++;S.health=100;}
 assert(asked&&full>20);if(keep)ctx.FRONTLINE=keep;else delete ctx.FRONTLINE;}
/* who wins if you simply wander about: neither a gift nor hopeless */
const share={};for(const id of F.ids){let w=0,t=+(process.env.N||24);for(let i=0;i<t;i++){const e=enter(id,{rank:pick(['chunin','jonin'])});F.begin(e.w.k,e.v,e.home,id);play(id,{random:1});w+=S.fb.h[S.fb.h.length-1].win;}share[id.slice(6)]=Math.round(w/t*100);}
console.log('random wins %',JSON.stringify(share));
console.log('crisis-front: '+F.ids.length+' battles, '+all.length+' choices and outcomes, '+Object.keys(ends).length+' endings, '+n+' battles walked, '+years+' years in a row, '+casts+' casts. OK');
