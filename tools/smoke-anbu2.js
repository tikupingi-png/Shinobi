// ANBU missions by conversation smoke. Usage: NODE_PATH=/workspace/shinobi/p4/pw/node_modules node tools/smoke-anbu2.js  (APPDIR=<built app> to override)
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=process.env.APPDIR||path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
if(scripts.length!==2)throw new Error('expected 2 inline scripts');
const fail=m=>{console.log('SMOKE-ANBU2 FAIL: '+m);process.exit(1);};
const ok=(c,m)=>{if(!c)fail(m);};
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){},contains(){return false}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},setAttribute(){},appendChild(){},addEventListener(){},remove(){},focus(){},set onclick(f){},set onchange(f){}};}
function makeCtx(headless,auto){const els={},store={};
  const document={getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,createElement:mkEl,body:mkEl(),head:mkEl(),addEventListener(t,f){(document._h=document._h||{});(document._h[t]=document._h[t]||[]).push(f);}};
  const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}},addEventListener(){},navigator:{}};
  ctx.window=ctx;ctx.SL_HEADLESS=headless;ctx.SL_AUTO=auto;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);return {ctx,els,document};}
// ---- UI ctx: real modal buttons parsed from #mbox ----
function makeUI(){const H=makeCtx(false,false);const mb=H.document.getElementById('mbox');let btns=[];
  Object.defineProperty(mb,'innerHTML',{set(v){this._h=v;btns=[...String(v).matchAll(/<button class="btn" data-i="(\d+)">([^<]*)<\/button>/g)].map(m=>({t:m[2],getAttribute:()=>m[1],set onclick(f){this.click=f;}}));},get(){return this._h||'';}});
  Object.defineProperty(mb,'querySelectorAll',{value:()=>btns});
  H.modal=()=>({html:mb.innerHTML,title:(/<h3>([^<]*)<\/h3>/.exec(mb.innerHTML)||[])[1]||'',btns:btns.map(b=>b.t)});
  H.click=t=>{const b=btns.find(b=>b.t===t)||btns.find(b=>b.t.indexOf(t)>=0);if(!b||!b.click)fail('no modal button "'+t+'" in '+JSON.stringify(btns.map(x=>x.t)));b.click();};
  H.tapAnbu=()=>{const el={closest:()=>el,getAttribute:k=>k==='data-p4'?'anbu':null,hasAttribute:()=>false};(H.document._h&&H.document._h.click||[]).forEach(f=>f({target:el}));};
  return H;}
function setup(ctx,o){o=o||{};const G=ctx.ShinobiLife;G.newLife({name:'A2',clan:ctx.SHINOBI_DATA.clans[0].id,village:'village_konoha',by:o.by==null?0:o.by});const S=G.state();
  if(ctx.SL_HEADLESS){while(S.age<22&&S.alive)G.ageUp();}else{S.age=22;}S.alive=true;S.health=100;S.rank='jonin';S.level=o.level||20;S.villageStanding=80;S.village='village_konoha';S.trauma=0;S.rep=20;S.flags=S.flags||{};
  ctx.P4.ensure(S);S.anbu={rank:o.rank==null?1:o.rank,codename:'Fox',mask:'fox',missions:o.rank>=2?9:5,story:o.story||0};S.pol.amYear=-1;S.pol.am=0;delete S.a2;
  if(o.strong){Object.keys(S.stats).forEach(k=>S.stats[k]=100);S.level=60;}return S;}
const H=makeCtx(true,true),ctx=H.ctx,G=ctx.ShinobiLife,A2=ctx.ANBU2,D=ctx.SHINOBI_DATA;ok(A2,'ANBU2 missing');ctx.SL_COMBAT_MODE='auto';
// 1. mission data
const M=A2.missions;ok(M.length>=30,'only '+M.length+' missions');
const rks=new Set(M.map(m=>m.rk));ok('DCBAS'.split('').every(r=>rks.has(r)),'missing a rank: '+[...rks]);
ok(new Set(M.map(m=>m.t)).size===M.length,'duplicate mission titles');
M.forEach(m=>ok(m.t&&m.b&&m.ok&&m.bad&&m.en&&A2.types[m.ty],'incomplete mission '+m.id));
for(const t of A2.order)for(const r of ['B','A','S'])ok(M.some(m=>m.ty===t&&m.rk===r),'no '+t+' mission at rank '+r);
['assassin','hunt','root'].forEach(t=>ok(M.some(m=>m.ty===t&&m.ko),t+' has no kill-order mission'));
ok(M.filter(m=>m.ty==='assassin'||m.ty==='hunt').every(m=>m.ko),'assassination/hunt must be kill orders');
const types=new Set(M.map(m=>m.ty));ok(types.size>=11,'only '+types.size+' mission types');
console.log('1 missions: '+M.length+' across '+[...rks].join('')+', '+types.size+' types: OK');
// 2. conversation modal from the ANBU button (real handler), labels, 390px css, non-leader has no Request
{const U=makeUI(),uc=U.ctx,UG=uc.ShinobiLife;const S=setup(uc,{rank:1});
  ok(/Report to the Commander/.test(uc.anbuPanel())&&!/ANBU squad mission/.test(uc.anbuPanel()),'ANBU panel button not relabelled');
  let seen=new Set(),got=0;for(let i=0;i<40;i++){S.pol.am=0;S.pol.amYear=UG.curYear();U.tapAnbu();const m=U.modal();ok(m.title,'ANBU button opened no modal (try '+i+')');seen.add(m.title);
    ok(m.btns.some(b=>/Accept/.test(b))&&m.btns.some(b=>/Decline/.test(b)),'offer has no accept/decline: '+m.btns);ok(!m.btns.some(b=>/Request a mission/.test(b)),'non-leader sees Request a mission');
    ok(/a2-face/.test(m.html)&&/a2-sp/.test(m.html),'no speaker header');ok(/We need .*Here’s the mission/.test(m.html.replace(/&#39;/g,'’')),'no "We need X. Here’s the mission" line: '+m.html.slice(0,300));
    if(m.title==='Report to the Commander')got++;U.click('Decline');if(U.modal().btns[0]==='Dismissed')U.click('Dismissed');
    U.els.mbox.innerHTML='';}
  ok(got>0,'never saw "Report to the Commander": '+[...seen]);for(const t of seen)ok(/^(Report to the Commander|Orders from the Hokage)$/.test(t),'unexpected title '+t);
  ok(/#modal \.btn\{min-height:44px\}/.test(html),'44px modal rule missing');ok(/\.a2-face\{width:56px/.test(scripts[1]),'speaker portrait css missing');
  // leader sees Request a mission
  setup(uc,{rank:2,level:40});uc.ANBU2.open({});const m2=U.modal();ok(m2.btns.some(b=>/Request a mission/.test(b)),'team leader does not see Request a mission: '+m2.btns);
  console.log('2 ANBU button opens the Commander conversation ('+[...seen].join(' / ')+'), non-leader has no Request: OK');}
// 3. accept runs the mission, decline costs standing
{ctx.SL_KS='kill';let ran=0,S;
  for(let i=0;i<12;i++){S=setup(ctx,{rank:1,level:30});const m0=S.anbu.missions,am0=S.pol.am,lg=S.log.length;ctx.SL_A2='accept';ok(A2.open({}),'open failed');S=G.state();
    ok(S.pol.am===am0+1,'accept did not use a mission slot');ok(S.log.slice(lg).some(l=>/accepted the ANBU mission|squad|ANBU mission/.test(l.t)),'accept logged nothing');
    if(S.log.slice(lg).some(l=>/ANBU [DCBAS]-rank mission “.*(succeeded|failed)/.test(l.t)))ran++;S.health=100;}
  ok(ran>=6,'accepted missions did not resolve (ran '+ran+'/12)');
  S=setup(ctx,{rank:1,level:30});const st0=S.villageStanding,am=S.pol.am,dc=0;ctx.SL_A2='decline';A2.open({});S=G.state();
  ok(S.villageStanding===st0-2,'decline should cost 2 standing: '+st0+' -> '+S.villageStanding);ok(S.pol.am===am,'decline used a slot');ok(S.a2.dec===1,'decline not counted');
  S.pol.am=2;S.pol.amYear=G.curYear();ok(A2.open({})===false,'cap of 2 missions/year not enforced');ctx.SL_A2=null;ctx.SL_KS=null;
  console.log('3 accept runs the mission ('+ran+'/12 resolved), decline costs 2 standing, yearly cap kept: OK');}
// 4. the Kage can assign
{const S=setup(ctx,{rank:1,level:30});const off=A2.offer({speaker:'kage'});const k=ctx.P4.kageNow('village_konoha',G.curYear());ok(off.spk.kind==='kage','speaker is not the Kage');
  ok(k&&off.spk.n.indexOf(k.n)>=0,'Kage speaker name wrong: '+off.spk.n+' vs '+(k&&k.n));ok(off.spk.role&&off.spk.e,'no kage role/portrait');
  const g=A2.offer({type:'guard',rank:'B'});ok(g.spk.kind==='kage','guard missions should come from the Kage');
  const U=makeUI(),uc=U.ctx;setup(uc,{rank:1,level:30});const o2=uc.ANBU2.offer({speaker:'kage',type:'guard',rank:'B'});uc.ANBU2.open({speaker:'kage',type:'guard',rank:'B'});const m=U.modal();
  ok(/Orders from the Hokage/.test(m.title)&&/Hokage|Hiruzen|Tobirama|Hashirama|Minato|Tsunade|Kakashi/.test(m.html),'Kage conversation not shown: '+m.title);
  console.log('4 the Kage assigns missions ('+off.spk.n+'; guard missions are Kage orders): OK');}
// 5. Request a mission: leaders only, matching rank and type, refusals
{let S=setup(ctx,{rank:1,level:60});ok(A2.leader()===false,'rank-1 ANBU counted as leader');ok(A2.request('B','hunt').ok===false,'non-leader request worked');
  S=setup(ctx,{rank:2,level:60});ok(A2.leader(),'rank-2 not leader');let n=0;
  for(const r of ['B','A','S'])for(const t of [null].concat(A2.order)){const res=A2.request(r,t);ok(res.ok&&res.offer.rk===r&&(!t||res.offer.ty===t),'request '+r+' '+t+' returned '+JSON.stringify(res.offer&&[res.offer.rk,res.offer.ty]));n++;}
  S=setup(ctx,{rank:2,level:18});const ref=A2.request('S','hunt');ok(!ref.ok&&ref.line&&ref.why,'S-rank at level 18 not refused');const ref2=A2.request('A',null);ok(!ref2.ok&&/\w/.test(ref2.line),'A-rank at level 18 not refused');
  const lines=new Set();for(let i=0;i<9;i++)lines.add(A2.request('S',null).line);ok(lines.size>=2,'refusals have no variety');
  S=setup(ctx,{rank:3,level:60});ok(A2.leader()&&A2.request('A','escort').ok,'Commander cannot request');
  // through the modals: Request -> rank -> type -> offer
  const U=makeUI(),uc=U.ctx;setup(uc,{rank:2,level:60});uc.ANBU2.open({speaker:'cmdr'});U.click('Request a mission');ok(/Request a mission/.test(U.modal().title),'no rank screen');
  ok(['B','A','S'].every(r=>U.modal().btns.some(b=>b.indexOf('Rank '+r)===0)),'rank buttons missing: '+U.modal().btns);U.click('Rank A');ok(U.modal().btns.some(b=>/Hunt missing-nin/.test(b)),'type buttons missing');
  U.click('Hunt missing-nin');const m=U.modal();ok(/class="rk A"/.test(m.html)&&/Hunt missing-nin/.test(m.html)&&/Kill order/.test(m.html),'requested offer not shown: '+m.html.slice(0,400));ok(m.btns.some(b=>/Accept/.test(b)),'no accept after request');
  const V=makeUI(),vc=V.ctx;setup(vc,{rank:2,level:18});vc.ANBU2.open({speaker:'cmdr'});V.click('Request a mission');V.click('Rank S');V.click('Any kind');ok(/Request refused/.test(V.modal().title),'refusal screen missing: '+V.modal().title);ok(V.modal().btns.some(b=>/Back to the earlier briefing/.test(b)),'no back option after refusal');V.click('Back to the earlier briefing');ok(V.modal().btns.some(b=>/Accept/.test(b)),'back did not restore the briefing');
  console.log('5 Request a mission: leaders only, '+n+' rank/type combos match, refusals with flavour, modal path works: OK');}
// 6. assassination / hunt -> Kill or Spare
{let killed=0,spared=0,okc=0;ctx.SL_A2='accept';
  for(let i=0;i<10;i++){for(const sel of ['kill','spare']){ctx.SL_KS=sel;const S=setup(ctx,{rank:2,strong:true});const lg=S.log.length,k0=S.ks?S.ks.kills:0,m0=S.ks?S.ks.mercy:0,mi=S.anbu.missions;
    const off=A2.offer({rank:'B',type:i%2?'assassin':'hunt'});ok(off.ko,'assassin/hunt offer not a kill order');ctx.window.__off=off;
    ctx.SL_A2=null;A2.accept(off);ctx.SL_A2='accept';const T=G.state(),nl=T.log.slice(lg).map(l=>l.t);
    if(!T.alive)continue;const dk=(T.ks?T.ks.kills:0)-k0,dm=(T.ks?T.ks.mercy:0)-m0;
    if(sel==='kill'&&dk===1){killed++;if(nl.some(t=>/succeeded/.test(t))&&T.anbu.missions===mi+1)okc++;}
    if(sel==='spare'&&dm===1){spared++;ok(!nl.some(t=>/mission “.*” succeeded/.test(t)),'spared kill order must not succeed');ok(nl.some(t=>/failed/.test(t)),'spared kill order should be reported as failed');}}}
  ctx.SL_A2=null;ctx.SL_KS=null;ok(killed>=5&&spared>=5,'Kill or Spare not reached ('+killed+' kills, '+spared+' spares)');ok(okc>=4,'killing the target did not complete the mission ('+okc+')');
  console.log('6 assassination/hunt -> Kill or Spare: '+killed+' kills completed '+okc+' missions, '+spared+' spares failed the mission: OK');}
// 7. old save loads
{const S=setup(ctx,{rank:1,level:30});delete S.a2;const sv=JSON.parse(JSON.stringify(S));ctx.localStorage.setItem('shinobiLifeSave_v2',JSON.stringify(sv));
  ok(!('a2' in sv),'old save has a2');A2.ensure(S);ok(S.a2&&S.a2.cmdr&&S.a2.cmdr.n&&Array.isArray(S.a2.rec),'a2 not lazily created');ctx.SL_A2='decline';ok(A2.open({}),'old save: open failed');ctx.SL_A2=null;
  const S2=setup(ctx,{rank:0});S2.a2={ask:'x',cmdr:null,rec:'bad'};A2.ensure(S2);ok(Array.isArray(S2.a2.rec)&&S2.a2.cmdr.n&&S2.a2.ask===0,'corrupt a2 not repaired');
  const S3=setup(ctx,{rank:1});S3.anbu=null;ok(A2.open({})===false,'open without ANBU should do nothing');
  console.log('7 old save (no S.a2) and a corrupt S.a2 load and run: OK');}
// 8. twelve random lives, summons, no errors
{let sum=0,fights=0,done=0;
  for(let L=0;L<12;L++){const S=setup(ctx,{rank:L%4,level:20+L*3,by:L%2?0:30});if(S.anbu.rank===3)S.posts=['anbu_cmdr'];
    for(let i=0;i<30&&G.state().alive;i++){const T=G.state();if(T.health<30)T.health=100;if(!T.anbu)break;if(i%3===0)A2.open({});G.ageUp();}
    const T=G.state();if(T.a2){if(T.a2.yr>-99)sum++;done+=T.a2.done;}
    ok(T.trauma>=0&&T.trauma<=100,'trauma out of range');ok(T.villageStanding>=0&&T.villageStanding<=100,'standing out of range');ok(!/NaN|undefined/.test(JSON.stringify(T.log.slice(-60))),'NaN/undefined in log: '+L);}
  ok(sum>=3,'yearly summons never arrived ('+sum+')');ok(done>=5,'no missions finished in random lives ('+done+')');
  console.log('8 12 random lives: no errors; summons in '+sum+' lives; '+done+' missions completed: OK');}
console.log('SMOKE-ANBU2 OK');
