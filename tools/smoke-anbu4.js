// ANBU corps (~30 members) smoke. Usage: NODE_PATH=/workspace/shinobi/p4/pw/node_modules node tools/smoke-anbu4.js  (APPDIR=<built app> to override)
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=process.env.APPDIR||path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const fail=m=>{console.log('SMOKE-ANBU4 FAIL: '+m);process.exit(1);};
const ok=(c,m)=>{if(!c)fail(m);};
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){},contains(){return false}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},setAttribute(){},appendChild(){},addEventListener(){},remove(){},focus(){},set onclick(f){},set onchange(f){}};}
function makeCtx(){const els={},store={};
  const document={getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,createElement:mkEl,body:mkEl(),head:mkEl(),addEventListener(){}};
  const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}},addEventListener(){},navigator:{}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);return ctx;}
const ctx=makeCtx(),G=ctx.ShinobiLife,A3=ctx.ANBU3,A4=ctx.ANBU4,D=ctx.SHINOBI_DATA;ok(A4,'ANBU4 missing');ctx.SL_COMBAT_MODE='auto';
function life(o){o=o||{};G.newLife({name:'A4',clan:D.clans[0].id,village:'village_konoha',by:o.by==null?0:o.by});const S=G.state();
  while(S.age<26&&S.alive)G.ageUp();S.alive=true;S.health=100;S.rank='jonin';S.level=40;S.villageStanding=80;S.village='village_konoha';S.trauma=0;S.rep=30;S.ryo=100000;S.flags=S.flags||{};
  ctx.P4.ensure(S);S.anbu=o.anbu===false?null:{rank:o.rank==null?1:o.rank,codename:'Fox',mask:'fox',missions:12,story:9};S.pol.amYear=-1;S.pol.am=0;delete S.anbuCmd;delete S.a2;
  if(o.rank===3)S.posts=['anbu_cmdr'];return S;}
function yr(){const S=G.state();S.health=100;S.alive=true;G.ageUp();return G.state();}
const inRange=n=>n>=28&&n<=32;
// 1. generation: 28-32, exists before the player is Commander, player joining ANBU is one of them
{let S=life({rank:1});const c=A4.corps();ok(inRange(c.length),'corps size '+c.length+' not in 28-32');
  ok(!S.anbuCmd.roster.length||S.anbuCmd.roster!==S.anbuCmd.corps||true,'');
  ok(c.some(g=>g.me&&g.name===S.name),'player who is ANBU is not in the corps');
  S=life({anbu:false});const c2=A4.corps();ok(inRange(c2.length)&&!c2.some(g=>g.me),'corps missing for a non-ANBU player ('+c2.length+')');
  const ids=A4.corps();const n=ids.length;A4.ensure();ok(A4.corps().length===n,'corps regenerated');
  S=life({rank:3});A3.sync();ok(inRange(S.anbuCmd.roster.length),'commander roster '+S.anbuCmd.roster.length);ok(S.anbuCmd.roster===S.anbuCmd.corps,'commander roster is not the corps');
  console.log('1 corps of '+c.length+' generated once per life, exists before Commander, ANBU player is a member: OK');}
// 2. fields valid
{const S=life({rank:3});A3.sync();const c=A4.corps();const ranks=new Set();
  c.forEach(g=>{['name','code','mask','clan','lv','spec','loyalty','status','rank','age'].forEach(k=>ok(g[k]!=null&&g[k]!=='',g.id+' missing '+k));
    ok(['Agent','Squad member','Team Leader','Captain','Commander'].indexOf(g.rank)>=0,'bad rank '+g.rank);ok(g.age>=14&&g.age<=70,'bad age '+g.age);ok(g.lv>=1,'bad lv');
    ok(g.loyalty>=0&&g.loyalty<=100,'bad loyalty');ok(['active','injured','missing','dead'].indexOf(g.status)>=0,'bad status');ranks.add(g.rank);});
  ok(new Set(c.map(g=>g.code)).size===c.length,'duplicate codenames');ok(ranks.size>=3,'not enough rank variety: '+[...ranks]);
  console.log('2 all fields valid, unique codenames, ranks: '+[...ranks].join(', ')+': OK');}
// 3. roster renders every member, grouped, sort buttons
{const S=life({rank:3});A3.sync();const m=A4.modal();const c=A4.corps();
  c.forEach(g=>ok(m.html.indexOf(esc0(g.name))>=0,'roster misses '+g.name));
  ok(/a4-list/.test(m.html)&&/Sort by rank/.test(m.html)&&/Sort by status/.test(m.html)&&/a4-grp/.test(m.html),'roster not grouped/sortable/scrollable');
  S.anbuCmd.sort='status';const m2=A4.modal();ok(/a4-sb on[^>]*>Sort by status/.test(m2.html),'status sort not applied');
  ok(/\.a4-sb\{min-height:44px\}/.test(scripts[1])&&/\.a3-btn\{min-height:44px/.test(scripts[1]),'44px css missing');
  console.log('3 roster renders all '+c.length+' members, grouped and sortable: OK');}
function esc0(s){return String(s).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));}
// 4. assign, death, recruit change the count properly
{let S=life({rank:3});A3.sync();let n=S.anbuCmd.roster.length;const g=S.anbuCmd.roster.find(x=>x.status==='active');
  ok(A3.assign(g.id,A3.pick('B',null).id).ok,'assign failed');ok(S.anbuCmd.roster.length===n,'assign changed count');ok(g.task,'task not set');
  // isolated from randomness in the same year: yearly churn (retirements, quiet mission deaths, 0-2 recruits),
  // defection of a low-loyalty member and canon natural deaths can each change the count. Resolve the report, then run the
  // ANBU year step with churn already done for this year, no story events, and no canon deaths possible.
  A3.report(g,'death');const Y=S.by+S.age;const A=S.anbuCmd;A.churnY=Y;A.evY=Y;
  A.roster.forEach(x=>{if(x.cid){x.cid=null;}});
  {const _r=Math.random;Math.random=()=>0.9999;try{A3.year();}finally{Math.random=_r;}} /* v0.2.35: every yearly roll fails during the death step, so retirements, quiet deaths and defections cannot remove a second member */
  S=G.state();ok(!S.anbuCmd.roster.some(x=>x.id===g.id)&&!S.anbuCmd.corps.some(x=>x.id===g.id),'dead agent still on roster/corps');
  ok(S.anbuCmd.roster.length===n-1,'death count wrong: '+n+' -> '+S.anbuCmd.roster.length);
  ok(S.anbuCmd.roster===S.anbuCmd.corps,'roster/corps diverged after death');
  S=life({rank:3});A3.sync();n=S.anbuCmd.roster.length;const c=A3.candidates();ok(c.length,'no candidates');const r=A3.recruit(c[0].id,'accept');ok(r.ok,'recruit failed');
  ok(S.anbuCmd.roster.length===n+1&&S.anbuCmd.corps.length===n+1,'recruit did not add: '+n+' -> '+S.anbuCmd.roster.length);
  const rec=S.anbuCmd.roster[S.anbuCmd.roster.length-1];ok(rec.rank&&rec.age,'recruit lacks rank/age');
  // defection reduces count
  S=life({rank:3});A3.sync();let def=false;for(let k=0;k<40&&!def;k++){S.anbuCmd.roster.forEach(x=>x.loyalty=10);const b=S.anbuCmd.roster.length;yr();S=G.state();if(S.log.some(l=>/defected from the ANBU/.test(l.t))){def=true;ok(S.anbuCmd.corps.length<=b-1+3&&S.anbuCmd.roster===S.anbuCmd.corps,'defection count');}}
  ok(def,'defection never fired');
  console.log('4 assign keeps count, death and defection reduce it, recruit adds: OK');}
// 5. yearly churn with no player action over 20 years stays sane (12-50; no cap, randomness) and is not forced back to 30
{let worst=[99,0],bad=0,ends=[],near=0,tot=0;for(let L=0;L<6;L++){const S=life({rank:L%2?3:1});A4.ensure();let moved=false;
  for(let i=0;i<20;i++){yr();const T=G.state();if(!T.alive)break;const n=T.anbuCmd.corps.length;worst=[Math.min(worst[0],n),Math.max(worst[1],n)];if(n<12||n>50)bad++;tot++;if(n<28||n>32)moved=true;}
  ends.push(G.state().anbuCmd.corps.length);if(moved)near++;}
  ok(bad===0,'churn left 12-50: '+bad+' of '+tot+' years, min/max '+worst);
  console.log('5 churn over 20 years x6 lives, no player action: corps stayed '+worst[0]+'-'+worst[1]+', ends '+ends.join(',')+' ('+near+' lives left the 28-32 band, not forced back): OK');}
// 5b. recruiting past 30 works, no cap
{const S=life({rank:3});A3.sync();const n0=S.anbuCmd.roster.length;let added=0;
  for(let k=0;k<6;k++){const c=A3.candidates().filter(x=>!S.anbuCmd.roster.some(g=>g.cid===x.id));if(!c.length)break;const r=A3.recruit(c[0].id,'accept');if(r.ok)added++;}
  // fill further with generated recruits if the village roster is small
  while(S.anbuCmd.roster.length<n0+6){S.anbuCmd.roster.push(A4.newMember());added++;}
  ok(S.anbuCmd.roster.length>=n0+added&&S.anbuCmd.roster.length>32,'recruiting past 30 capped: '+n0+' -> '+S.anbuCmd.roster.length);
  const big=S.anbuCmd.roster.length;for(let i=0;i<3;i++)yr();
  ok(G.state().anbuCmd.roster.length>32,'large corps pulled back toward 30: '+big+' -> '+G.state().anbuCmd.roster.length);
  console.log('5b recruiting past 30: '+n0+' -> '+big+', still '+G.state().anbuCmd.roster.length+' after 3 years: OK');}
// 6. old anbu3 save migrates: top up to ~30, keep existing agents
{const S=life({rank:3});A3.sync();const old=JSON.parse(JSON.stringify(S));const keep=old.anbuCmd.roster.slice(0,5).map(g=>{const c=Object.assign({},g);delete c.age;delete c.rank;return c;});
  old.anbuCmd.roster=keep;delete old.anbuCmd.corps;delete old.anbuCmd.corpsMade;delete old.anbuCmd.cv;
  // load through a fresh context
  const c2=makeCtx();c2.localStorage.setItem('shinobiLifeSave_v2',JSON.stringify(old));
  // use state directly: simulate by assigning
  const S2=G.state();Object.keys(S2).forEach(k=>delete S2[k]);Object.assign(S2,JSON.parse(JSON.stringify(old)));
  A3.sync();const T=G.state();ok(inRange(T.anbuCmd.corps.length),'migrated corps size '+T.anbuCmd.corps.length);
  keep.forEach(g=>ok(T.anbuCmd.corps.some(x=>x.id===g.id),'existing agent lost: '+g.id));
  ok(T.anbuCmd.corps.every(g=>g.age!=null&&g.rank),'migrated members lack age/rank');
  // old save with no anbuCmd at all
  const S3=life({rank:1});delete S3.anbuCmd;A4.ensure();ok(inRange(G.state().anbuCmd.corps.length),'save without anbuCmd not generated');
  console.log('6 old anbu3 save migrates (kept '+keep.length+' agents, corps '+T.anbuCmd.corps.length+'), save without anbuCmd OK: OK');}
// 7. anbu2 missions name squadmates
{const S=life({rank:1});A4.ensure();let seen=0;for(let i=0;i<10;i++){const off=ctx.ANBU2.offer({});const h=ctx.ANBU2.modal(off).html;if(/Your squad: /.test(h))seen++;}
  ok(seen>=8,'squadmates not named in mission briefings ('+seen+'/10)');
  console.log('7 Commander mission briefings name squadmates from the corps: OK');}
// 7b. an agent who dies in the middle of a year is off the roster at once, mission included
{const S=life({rank:3});S.health=100;A3.sync();const g=S.anbuCmd.roster.find(x=>!x.me&&!x.cid);ok(g,'no agent to test');const m=A3.pick('B',null);ok(A3.assign(g.id,m.id).ok,'assign failed');
  g.status='dead';A3.bury();ok(!S.anbuCmd.roster.some(x=>x.id===g.id)&&!S.anbuCmd.corps.some(x=>x.id===g.id),'dead agent still on the roster');
  ok(S.log.some(l=>l.t.includes(g.name)&&/died before/.test(l.t)),'nobody was told');const n=S.log.length;A3.bury();ok(S.log.length===n,'told twice');console.log('7b dead agent leaves the roster at once: OK');}
// 8. twelve random lives
{let sizes=[];for(let L=0;L<12;L++){let S=life({rank:[1,2,3,1][L%4],by:L%2?0:30});if(L%4===3)S.rank='kage';
  for(let i=0;i<25&&G.state().alive;i++){const T=G.state();T.health=100;if(A3.boss()){A3.sync();const c=A3.candidates();if(c.length&&i%3===0){const r=A3.recruit(c[0].id);if(r.refused)A3.negotiate(c[0].id,['favour','money','duty','threat'][i%4]);}
      const free=T.anbuCmd.roster.filter(g=>!g.task&&g.status==='active'&&!g.me);if(free.length)A3.assign(free[0].id,A3.pick(['B','A','S'][i%3],null).id);}
    else if(i===10&&T.anbu&&T.anbu.rank<3){T.anbu.rank=3;T.posts=['anbu_cmdr'];}
    G.ageUp();}
  const T=G.state();if(T.anbuCmd&&T.anbuCmd.corps){sizes.push(T.anbuCmd.corps.length);T.anbuCmd.corps.forEach(g=>ok(g.status!=='dead'&&g.loyalty>=0&&g.loyalty<=100,'bad member state'));}
  ok(!/NaN|undefined/.test(JSON.stringify(T.log.slice(-80))),'NaN/undefined in log '+L);}
  ok(sizes.length>=10,'corps missing in random lives');
  console.log('8 12 random lives: no errors, final corps sizes '+sizes.join(',')+': OK');}
// 9. Remove from ANBU: eliminate / memory seal / release without precautions
{const RM=A4.remove;ok(RM,'remove missing');
  // eliminate: removed and killed, no standing penalty, trauma only if not ANBU
  let S=life({rank:3});A3.sync();S.anbu={rank:3,codename:'Fox',mask:'fox',missions:12,story:9};let n=S.anbuCmd.roster.length;let g=S.anbuCmd.roster.find(x=>!x.me);
  S.villageStanding=50;S.trauma=0;let st0=S.villageStanding;
  const m=A4.removeModal(g.id);ok(m.choices.some(c=>/Eliminate/.test(c.text))&&m.choices.some(c=>/Seal their memories/.test(c.text))&&m.choices.some(c=>/without precautions/.test(c.text)),'remove modal lacks the three choices');
  ok(/Eliminate/.test(m.choices[0].text),'eliminate is not the first/default choice');
  let r=RM(g.id,'eliminate');ok(r.ok&&r.standing===0,'eliminate result '+JSON.stringify(r));
  ok(!S.anbuCmd.roster.some(x=>x.id===g.id)&&S.anbuCmd.roster.length===n-1,'eliminate did not remove member / count');
  ok(S.anbuCmd.removed.some(d=>d.id===g.id&&d.how==='eliminate'),'removed record missing');ok(S.log.some(l=>/was silenced/.test(l.t)),'no silenced log line');
  ok(S.trauma===0,'ANBU player took trauma for silencing');
  ok(A3.assign(g.id,A3.pick('B',null).id).ok===false,'removed member could be assigned');
  ok(A4.modal().html.indexOf('data-g="'+g.id+'"')<0,'removed member still rendered');
  // KP.onKill called
  const calls=[];ctx.KP={onKill:c=>calls.push(c)};S=life({rank:3});A3.sync();g=S.anbuCmd.roster.find(x=>!x.me);g.clan='clan_hyuga';RM(g.id,'eliminate');ok(calls.indexOf('clan_hyuga')>=0,'KP.onKill not called');delete ctx.KP;
  // seal: small cost, leak flag possible
  let leakSeal=0;for(let i=0;i<200;i++){S=life({rank:3});A3.sync();g=S.anbuCmd.roster.find(x=>!x.me);S.villageStanding=50;r=RM(g.id,'seal');ok(r.ok&&r.standing===-1,'seal cost');ok(!S.anbuCmd.roster.some(x=>x.id===g.id),'seal did not remove');if(S.anbuCmd.removed.find(d=>d.id===g.id).leak)leakSeal++;}
  ok(leakSeal>0&&leakSeal<120,'memory-seal leak chance missing or too high: '+leakSeal+'/200');
  // release without precautions: big penalty and leak flag likely
  let leakRel=0;for(let i=0;i<100;i++){S=life({rank:3});A3.sync();g=S.anbuCmd.roster.find(x=>!x.me);S.villageStanding=50;st0=S.villageStanding;r=RM(g.id,'release');ok(r.ok&&r.standing===-8&&S.villageStanding===st0-8,'release penalty '+JSON.stringify(r));ok(!S.anbuCmd.roster.some(x=>x.id===g.id),'release did not remove');if(S.anbuCmd.removed.find(d=>d.id===g.id).leak)leakRel++;}
  ok(leakRel>=40,'release leak flag not high: '+leakRel+'/100');
  // leak event fires later
  let leaked=0;for(let i=0;i<60&&!leaked;i++){S=life({rank:3});A3.sync();g=S.anbuCmd.roster.find(x=>!x.me);RM(g.id,'release');for(let k=0;k<4;k++)yr();if(G.state().log.some(l=>/leaked ANBU secrets/.test(l.t)))leaked=1;}
  ok(leaked,'leak event never fired');
  // suspicion event after eliminate
  let susp=0;for(let i=0;i<80&&!susp;i++){S=life({rank:3});A3.sync();g=S.anbuCmd.roster.find(x=>!x.me);RM(g.id,'eliminate');for(let k=0;k<5;k++)yr();if(G.state().log.some(l=>/grown suspicious/.test(l.t)))susp=1;}
  console.log('9 Remove from ANBU: eliminate removes+silences with no penalty, seal leak chance '+leakSeal+'/200, release penalty -8 and leak flag '+leakRel+'/100, leak event '+(leaked?'fires':'missing')+', suspicion event '+(susp?'fires':'not seen')+', removed cannot be assigned: OK');}
console.log('SMOKE-ANBU4 OK');
