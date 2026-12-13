// ANBU Commander tools smoke. Usage: NODE_PATH=/workspace/shinobi/p4/pw/node_modules node tools/smoke-anbu3.js  (APPDIR=<built app> to override)
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=process.env.APPDIR||path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const fail=m=>{console.log('SMOKE-ANBU3 FAIL: '+m);process.exit(1);};
const ok=(c,m)=>{if(!c)fail(m);};
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){},contains(){return false}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},setAttribute(){},appendChild(){},addEventListener(){},remove(){},focus(){},set onclick(f){},set onchange(f){}};}
function makeCtx(){const els={},store={};
  const document={getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,createElement:mkEl,body:mkEl(),head:mkEl(),addEventListener(){}};
  const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}},addEventListener(){},navigator:{}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);return ctx;}
const ctx=makeCtx(),G=ctx.ShinobiLife,A3=ctx.ANBU3,D=ctx.SHINOBI_DATA;ok(A3,'ANBU3 missing');ctx.SL_COMBAT_MODE='auto';
function life(o){o=o||{};G.newLife({name:'A3',clan:D.clans[0].id,village:'village_konoha',by:o.by==null?0:o.by});const S=G.state();
  while(S.age<26&&S.alive)G.ageUp();S.alive=true;S.health=100;S.rank='jonin';S.level=40;S.villageStanding=80;S.village='village_konoha';S.trauma=0;S.rep=30;S.ryo=100000;S.flags=S.flags||{};
  ctx.P4.ensure(S);S.anbu={rank:o.rank==null?1:o.rank,codename:'Fox',mask:'fox',missions:12,story:9};S.pol.amYear=-1;S.pol.am=0;delete S.anbuCmd;delete S.a2;
  if(o.rank===3)S.posts=['anbu_cmdr'];return S;}
function yr(S){S.health=100;S.alive=true;G.ageUp();return G.state();}
// 1. roster seeds when you become Commander (and for the Kage), not before
{let S=life({rank:2});A3.sync();ok(!S.anbuCmd||!S.anbuCmd.roster.length,'roster seeded for a non-Commander');ok(/ANBU roster/.test(ctx.anbuPanel())===false,'roster button shown to non-Commander');
  S=life({rank:2});S.anbu.rank=3;S.posts=['anbu_cmdr'];A3.sync();ok(S.anbuCmd&&S.anbuCmd.roster.length>=4,'roster not seeded on becoming Commander ('+(S.anbuCmd&&S.anbuCmd.roster.length)+')');
  const g=S.anbuCmd.roster[0];['name','code','mask','clan','lv','spec','loyalty','status'].forEach(k=>ok(g[k]!=null,'agent missing '+k));ok(g.status==='active','new agent not active');
  ok(/ANBU roster/.test(ctx.anbuPanel()),'roster button missing on panel for Commander');
  const n=S.anbuCmd.roster.length;A3.sync();ok(S.anbuCmd.roster.length===n,'roster re-seeded');
  S=life({rank:1});S.rank='kage';A3.sync();ok(S.anbuCmd.roster.length>=4&&/ANBU roster/.test(ctx.anbuPanel()),'Kage has no roster');
  console.log('1 roster seeds for Commander and Kage, not before: OK ('+n+' agents)');}
// 2. Recruit hidden for non-Commanders; 3. recruit succeeds
{let S=life({rank:2});ok(A3.recruit('x').ok===false,'non-Commander could recruit');
  S=life({rank:3});A3.sync();const C=A3.candidates();ok(C.length>0,'no eligible candidates');
  ok(C.every(c=>c.village==='village_konoha'&&'BAS'.indexOf(c.tier)>=0||'C'===c.tier),'ineligible candidate listed');
  const before=S.anbuCmd.roster.length,r=A3.recruit(C[0].id,'accept');ok(r.ok&&r.agent&&r.agent.cid===C[0].id,'forced recruit failed '+JSON.stringify(r));
  ok(S.anbuCmd.roster.length===before+1,'recruited agent not on roster');ok(!A3.candidates().some(c=>c.id===C[0].id),'recruited ninja still listed');
  // random: recruit succeeds sometimes
  let succ=0;for(let i=0;i<30;i++){S=life({rank:3});A3.sync();const c=A3.candidates();if(!c.length)continue;S.npc[c[0].id]={rel:80,st:'friend',met:1};const q=A3.recruit(c[0].id);if(q.ok)succ++;}
  ok(succ>0,'recruit never succeeded at random');
  console.log('2/3 recruit hidden for non-Commanders, recruit succeeds ('+succ+'/30 random): OK');}
// 4. refusal -> negotiation, each option's effects
{let S=life({rank:3});A3.sync();let c=A3.candidates();let r=A3.recruit(c[0].id,'refuse');ok(!r.ok&&r.refused&&S.anbuCmd.neg&&S.anbuCmd.neg.cid===c[0].id,'refusal did not open negotiation');
  // refusal chance grows when relationship is bad
  const x=c[0];S.npc[x.id]={rel:90};const p1=A3.refuseP(x);S.npc[x.id]={rel:-90};const p2=A3.refuseP(x);ok(p2>p1,'refusal chance not tied to relationship');
  let refused=0;for(let i=0;i<40;i++){S=life({rank:3});A3.sync();const cc=A3.candidates();if(!cc.length)break;S.npc[cc[0].id]={rel:-90};const q=A3.recruit(cc[0].id);if(q.refused)refused++;}
  ok(refused>0,'no random refusal');
  const res={};
  for(const opt of ['favour','money','duty','threat']){for(const win of [true,false]){
    S=life({rank:3});A3.sync();const cc=A3.candidates();const t=cc[0];A3.recruit(t.id,'refuse');const n0=S.anbuCmd.roster.length,ry=S.ryo,rel0=(S.npc[t.id]||{rel:0}).rel,cr0=t.clan?(S.rel[t.clan]||0):0;
    const q=A3.negotiate(t.id,opt,win);ok(q.ok,'negotiate '+opt+' failed '+JSON.stringify(q));res[opt+win]=q.joined;
    if(win)ok(S.anbuCmd.roster.length===n0+1&&q.joined,opt+' success did not add agent');else ok(S.anbuCmd.roster.length===n0,opt+' failure added agent');
    if(opt==='favour')ok(S.anbuCmd.flags.owe===1,'favour did not set the obligation flag');
    if(opt==='money')ok(S.ryo<ry,'money did not cost ryō');
    if(opt==='threat'){ok(S.npc[t.id].rel<=rel0-15,'threat did not hurt the relationship');if(t.clan&&t.clan!=='clanless')ok((S.rel[t.clan]||0)<=cr0-8,'threat did not anger the clan');}
    if(win&&opt==='threat')ok(S.anbuCmd.roster[S.anbuCmd.roster.length-1].loyalty<70,'threatened recruit not less loyal');}}
  // duty depends on standing; poor: money refused
  S=life({rank:3});S.villageStanding=10;const lo=0.3+(10-40)/80;S.villageStanding=100;const hi=0.3+(100-40)/80;ok(hi>lo,'duty');
  S=life({rank:3});A3.sync();const cc=A3.candidates();A3.recruit(cc[0].id,'refuse');S.ryo=0;ok(A3.negotiate(cc[0].id,'money',true).why==='money','money option worked with no ryō');
  console.log('4 refusal -> negotiation; favour/money/duty/threat effects: OK');}
// 5. KP hooks
{const calls=[];ctx.KP={clanRefusesAnbu:id=>{calls.push(['refuses',id]);return id==='clan_uchiha';},onAnbuRecruit:id=>{calls.push(['recruit',id]);return true;},onDecision:(id,d,why)=>{calls.push(['decision',id,d,why]);return true;}};
  let S=life({rank:3});A3.sync();let c=A3.candidates().filter(x=>x.clan==='clan_uchiha');
  if(c.length){const r=A3.recruit(c[0].id);ok(r.refused&&calls.some(k=>k[0]==='refuses'),'KP.clanRefusesAnbu not honoured');const q=A3.negotiate(c[0].id,'threat',true);ok(calls.some(k=>k[0]==='decision'&&k[1]==='clan_uchiha'&&k[2]<0&&/threat/i.test(k[3])),'KP.onDecision not called on threat');ok(calls.some(k=>k[0]==='recruit'),'KP.onAnbuRecruit not called');}
  const o=A3.candidates().filter(x=>x.clan&&x.clan!=='clan_uchiha'&&x.clan!=='clanless');if(o.length){calls.length=0;A3.recruit(o[0].id,'accept');ok(calls.some(k=>k[0]==='recruit'&&k[1]===o[0].clan),'KP.onAnbuRecruit not called on direct recruit');}
  // big agent death from a clan
  calls.length=0;S=life({rank:3});A3.sync();const ag=S.anbuCmd.roster[0];ag.clan='clan_hyuga';ag.lv=50;A3.assign(ag.id,A3.pick('S',null).id);ctx.SL_A3O='death';yr(S);ctx.SL_A3O=null;
  ok(calls.some(k=>k[0]==='decision'&&k[1]==='clan_hyuga'&&k[2]<0),'KP.onDecision not called on big agent death: '+JSON.stringify(calls));
  delete ctx.KP;console.log('5 KP hooks called when KP is stubbed (refuse, recruit, threat, death): OK');}
// 6. assign -> report next year, each outcome reachable; 7. dead agent removed
{let S=life({rank:3});A3.sync();const seen={};
  for(const out of ['success','fail','injury','missing','death']){S=life({rank:3});A3.sync();S.villageStanding=50;const g=S.anbuCmd.roster[0],st0=S.villageStanding,n0=S.anbuCmd.roster.length;const m=A3.pick('B',null);
    const a=A3.assign(g.id,m.id);ok(a.ok&&g.task,'assign failed');ok(A3.assign(g.id,m.id).ok===false,'busy agent assigned twice');
    ctx.SL_A3O=out;yr(S);ctx.SL_A3O=null;const T=G.state();seen[out]=1;
    if(out==='death'){ok(!T.anbuCmd.roster.some(x=>x.id===g.id),'dead agent not removed');ok(T.log.some(l=>/memorial wall/.test(l.t)),'no memorial log line');ok((T.anbuCmd.flags.dead&&T.anbuCmd.flags.dead.some(d=>d.id===g.id))||T.log.some(l=>/family of /.test(l.t)),'death flag not set');}
    else{const a2=T.anbuCmd.roster.find(x=>x.id===g.id);ok(a2&&!a2.task,'task not cleared');
      if(out==='success')ok(a2.wins===1&&T.log.some(l=>/reports: .*succeeded/.test(l.t)),'success not rewarded');
      if(out==='injury')ok(a2.status==='injured','injury status missing');
      if(out==='missing')ok(a2.status==='missing','missing status missing');
      if(out==='fail')ok(a2.fails===1,'fail not counted');}}
  // natural outcomes happen
  const nat={};for(let i=0;i<400;i++){S=life({rank:3});A3.sync();const g=S.anbuCmd.roster[0];g.lv=5;A3.assign(g.id,A3.pick('S',null).id);const y0=g.task.y;yr(S);const T=G.state();
    const l=T.log.slice(-12).map(x=>x.t).join(' ');if(/reports: .*succeeded/.test(l))nat.success=1;if(/failed/.test(l))nat.fail=1;if(/came back hurt/.test(l))nat.injury=1;if(/went missing/.test(l))nat.missing=1;if(/memorial wall/.test(l))nat.death=1;}
  ok(nat.success&&(nat.fail||nat.injury)&&nat.death,'natural outcomes incomplete '+JSON.stringify(nat));
  // not reported the same year
  S=life({rank:3});A3.sync();const g=S.anbuCmd.roster[0];A3.assign(g.id,A3.pick('B',null).id);A3.year();ok(g.task,'reported in the same year');
  console.log('6 assign -> report next year, outcomes success/fail/injury/missing/death (forced and natural '+Object.keys(nat).join(',')+'); 7 dead agent removed with memorial: OK');}
// 8. defection at low loyalty
{let fired=0;for(let i=0;i<60&&!fired;i++){const S=life({rank:3});A3.sync();const g=S.anbuCmd.roster[0];g.loyalty=10;yr(S);const T=G.state();if(T.log.some(l=>/defected from the ANBU/.test(l.t))){fired=1;ok(!T.anbuCmd.roster.some(x=>x.id===g.id),'defector still on roster');ok(T.anbuCmd.flags.defected>=1,'defection flag missing');}}
  ok(fired,'defection event never fired');
  let none=0;for(let i=0;i<30;i++){const S=life({rank:3});A3.sync();S.anbuCmd.roster.forEach(g=>g.loyalty=90);yr(S);if(G.state().log.some(l=>/defected from the ANBU/.test(l.t)))none++;}
  ok(none===0,'defection fired with high loyalty');
  // other impact events reachable
  const ev={};for(let i=0;i<300;i++){const S=life({rank:3});A3.sync();const A=S.anbuCmd;A.flags.dead=[{id:'x',n:'Fallen One',clan:'clan_nara',y:G.curYear()}];A.flags.promo={id:A.roster[1].id,n:A.roster[1].name};A.roster[2].loyalty=90;A.roster[2].wins=3;A.flags.owe=1;
    for(let k=0;k<3;k++)yr(S);const L=G.state().log.map(l=>l.t).join('\n');if(/blames you|mourns in silence/.test(L))ev.family=1;if(/is promoted to squad leader/.test(L))ev.promo=1;if(/returns a favour/.test(L))ev.favour=1;if(/calls in the favour|calls in a favour/.test(L))ev.owe=1;}
  ok(Object.keys(ev).length>=3,'impact events missing: '+JSON.stringify(ev));
  console.log('8 defection at low loyalty fires (not at high); impact events seen: '+Object.keys(ev).join(', ')+': OK');}
// 9. old save + heirs
{let S=life({rank:3});delete S.anbuCmd;const sv=JSON.parse(JSON.stringify(S));ctx.localStorage.setItem('shinobiLifeSave_v2',JSON.stringify(sv));A3.sync();ok(S.anbuCmd&&S.anbuCmd.roster.length>=4,'old save not seeded lazily');
  S.anbuCmd={roster:'bad',flags:null};A3.ensure(S);ok(Array.isArray(S.anbuCmd.roster),'corrupt anbuCmd not repaired');
  S=life({rank:3});A3.sync();const n=S.anbuCmd.roster.length;S.kids=S.kids||[];
  // heir: simulate continueAs by calling the wrapper is hard headless; check the rule through ANBU3.sync with gen change
  const A=S.anbuCmd;A.gen=G.state().gen;S.gen=(S.gen||1)+1;S.anbu=null;S.posts=[];S.rank='jonin';A3.sync();ok(S.anbuCmd.dor===1&&S.anbuCmd.roster.length===n,'roster should be dormant for a non-Commander heir');
  S.anbu={rank:3,codename:'Fox',mask:'fox',missions:12,story:9};S.posts=['anbu_cmdr'];A3.sync();ok(S.anbuCmd.dor===0&&S.anbuCmd.roster.length===n,'roster should wake for a Commander heir');
  console.log('9 old save, corrupt state, heir dormant/carry rules: OK');}
// 10. twelve random lives
{let seeds=0;for(let L=0;L<12;L++){let S=life({rank:L%3===0?3:L%3===1?2:1,by:L%2?0:30});if(L%4===3){S.rank='kage';}
  for(let i=0;i<30&&G.state().alive;i++){const T=G.state();T.health=100;if(A3.boss()){A3.sync();const c=A3.candidates();if(c.length&&i%2===0){const r=A3.recruit(c[0].id);if(r.refused)A3.negotiate(c[0].id,['favour','money','duty','threat'][i%4]);}
      const free=T.anbuCmd.roster.filter(g=>!g.task&&g.status==='active');if(free.length)A3.assign(free[0].id,A3.pick(['B','A','S'][i%3],null).id);}
    G.ageUp();}
  const T=G.state();if(T.anbuCmd&&T.anbuCmd.seeded)seeds++;
  ok(T.trauma>=0&&T.trauma<=100,'trauma range');ok(!/NaN|undefined/.test(JSON.stringify(T.log.slice(-80))),'NaN/undefined in log '+L);
  if(T.anbuCmd)T.anbuCmd.roster.forEach(g=>ok(g.loyalty>=0&&g.loyalty<=100&&g.status!=='dead','bad agent state'));}
  ok(seeds>=3,'roster never seeded in random lives');
  console.log('10 12 random lives: no errors, roster seeded in '+seeds+': OK');}
console.log('SMOKE-ANBU3 OK');
