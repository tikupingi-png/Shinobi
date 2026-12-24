// p2f smoke: Tenseigan offensive abilities + stronger Tenseigan buffs + overall stronger buffs (BUFF_MULT).
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;},set onclick(f){},set onchange(f){}};}
const store={};const els={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},
  localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,C=G.combat;
const fail=m=>{throw new Error('p2f: '+m);};
function setup(clan,kgs){G.newLife({name:'T',sex:'m',clan,village:'village_konoha'});const S=G.state();
  S.level=95;S.rank='jonin';S.sp=500;G.mt.ensure();Object.keys(S.mast).forEach(k=>S.mast[k].lv=5);S.age=30;Object.keys(S.stats).forEach(k=>S.stats[k]=95);kgs.forEach(k=>S.kg[k]={stage:4,mastery:100});
  // this is about fighting with everything, not about who teaches it: tools/smoke-learn.js looks at that
  const all=G.clanNodes(clan);for(let p=0;p<8;p++)all.forEach(n=>{if(!G.learnways.rule(n))G.learnways.raw(n.id);});return S;}
function fight(){const en=C.genEnemy('S');en.lv=95;en.stats={stamina:95};const c=C.newCombat({title:'t',enemy:en});c.e.hp=1e9;c.e.dodge=-1000;c.p.crit=0;c.p.ch=c.p.maxch;c.e.skip=9;return c;}
function dmg(tid,N=300){let t=0;for(let i=0;i<N;i++){const c=fight();if(!c.p.moves.some(m=>m.tid===tid))fail('move missing '+tid);const b=c.e.hp;C.step(c,'t:'+tid);t+=b-c.e.hp;}return Math.round(t/N);}
function pw(tid){const t=D.techs[tid];return (t.e||[]).filter(e=>e.k==='d').reduce((a,e)=>a+e.p,0);}

// 1. Tenseigan tree: old nodes kept, 3 new offensive nodes with KG requirement
const hy=D.clans.find(c=>c.id==='clan_hyuga');const tn=hy.nodes.filter(n=>n.branch==='tenseigan').map(n=>n.id);
['st_hyuga_tenseigan_stirring','st_hyuga_hamura_echo','st_hyuga_moonlit_gaze','st_hyuga_tenseigan_mode'].forEach(id=>{if(!tn.includes(id))fail('old node missing '+id);});
['st_hyuga_tenseigan_gravity_pull','st_hyuga_tenseigan_orbs','st_hyuga_golden_wheel'].forEach(id=>{const n=hy.nodes.find(x=>x.id===id);if(!n||n.branch!=='tenseigan')fail('new node missing '+id);
  if(!(n.requirements.kekkei_genkai||[]).includes('kg_tenseigan'))fail('new node not KG gated '+id);});
let S=setup('clan_hyuga',['kg_byakugan','kg_tenseigan']);
tn.concat(['st_hyuga_tenseigan_gravity_pull','st_hyuga_tenseigan_orbs','st_hyuga_golden_wheel']).forEach(id=>{if(!S.learned[id])fail('could not learn '+id);});
// without Tenseigan the new nodes are blocked
{G.newLife({name:'H',clan:'clan_hyuga',village:'village_konoha'});const s=G.state();s.level=95;s.rank='jonin';s.kg.kg_byakugan={stage:4,mastery:100};
  const n=hy.nodes.find(x=>x.id==='st_hyuga_golden_wheel');if(!G.nodeBlock(n))fail('golden wheel learnable without Tenseigan');}
S=setup('clan_hyuga',['kg_byakugan','kg_tenseigan']);
const moves=C.playerFighter().moves;
const menu=fight();const L=C.legal(menu,menu.p).map(x=>x.id);
['tq_hyuga_tenseigan_gravity_pull','tq_hyuga_tenseigan_orbs','tq_hyuga_golden_wheel','tq_hyuga_tenseigan_mode'].forEach(t=>{const m=moves.find(x=>x.tid===t);if(!m)fail('not in moves '+t);if(!L.includes('t:'+t))fail('not in action menu '+t);if(!(m.cost>0)||!(m.cd>0))fail('cost/cd '+t);});
['tq_hyuga_tenseigan_gravity_pull','tq_hyuga_tenseigan_orbs','tq_hyuga_golden_wheel'].forEach(t=>{if(moves.find(x=>x.tid===t).cat!=='off')fail('not offensive '+t);});
console.log('p2f Tenseigan nodes + action menu: OK ('+tn.length+' branch nodes)');

// 2. offensive actions deal damage; pull stuns sometimes; orbs shield
const dPull=dmg('tq_hyuga_tenseigan_gravity_pull'),dOrbs=dmg('tq_hyuga_tenseigan_orbs'),dWheel=dmg('tq_hyuga_golden_wheel'),dMode=dmg('tq_hyuga_tenseigan_mode');
if(!(dPull>0&&dOrbs>dPull&&dWheel>dOrbs&&dMode>0))fail('damage order '+[dPull,dOrbs,dWheel,dMode]);
{let st=0;for(let i=0;i<200;i++){const c=fight();c.e.skip=0;C.step(c,'t:tq_hyuga_tenseigan_gravity_pull');if(/pulled in and stunned/.test(c.log.join(' ')))st++;}if(st<60||st>190)fail('pull stun rate '+st+'/200');}
{const c=fight();C.step(c,'t:tq_hyuga_tenseigan_orbs');if(!(c.p.shield>0))fail('orbs shield');}
console.log('p2f Tenseigan attacks deal damage: OK (avg dmg pull '+dPull+', mode strike '+dMode+', orbs '+dOrbs+', golden wheel '+dWheel+')');

// 3. end ability >= other KG end abilities (power and measured damage)
const ends=['tq_terumi_dual_fusion','tq_kaguya_bone_forest','tq_terumi_volcano_form','tq_sabaku_magnet_sovereign','tq_senju_tsu_dominion','tq_otsutsuki_planetary_devastation','tq_hyuga_thousand_palm','tq_senju_true_thousand_hands','tq_uchiha_susanoo_perfect','tq_otsutsuki_soul_removal'];
const wp=pw('tq_hyuga_golden_wheel');ends.forEach(t=>{if(wp<pw(t))fail('golden wheel power '+wp+' < '+t+' '+pw(t));});
const clans={tq_terumi_dual_fusion:['clan_terumi',['kg_lava_release','kg_boil_release']],tq_kaguya_bone_forest:['clan_kaguya',['kg_shikotsumyaku']],tq_sabaku_magnet_sovereign:['clan_sabaku',['kg_magnet_release','kg_sand_release']],
  tq_senju_tsu_dominion:['clan_senju',['kg_tsunami_release']],/* planetary devastation is a fight-ender (v0.5.5 seals.js), not compared by damage */tq_uchiha_susanoo_perfect:['clan_uchiha',['kg_sharingan','kg_mangekyo_sharingan','kg_eternal_mangekyo_sharingan']]};
let best=['',0];for(const [t,[cl,k]] of Object.entries(clans)){setup(cl,k);if(!C.playerFighter().moves.some(m=>m.tid===t))continue;const d=dmg(t);if(d>best[1])best=[t,d];}
if(!(dWheel>=best[1]))fail('golden wheel dmg '+dWheel+' < '+best.join(' '));
console.log('p2f Golden Wheel is the strongest KG end: OK (power '+wp+' vs max other '+Math.max(...ends.map(pw))+'; avg dmg '+dWheel+' vs best other '+best[0]+' '+best[1]+')');

// 4. Tenseigan buffs at new values
S=setup('clan_hyuga',['kg_byakugan','kg_tenseigan']);
function buffOf(tid){const c=fight();C.step(c,'t:'+tid);return c;}
const baseDodge=fight().p.dodge;let c=buffOf('tq_hyuga_tenseigan_stirring');if(Math.abs((c.p.dodge-baseDodge)-25)>0.01)fail('stirring dodge '+c.p.dodge+' (base '+baseDodge+')');
c=buffOf('tq_hyuga_hamura_echo');if(c.p.mods.filter(m=>m.k==='atk'&&m.v===100).length!==2)fail('hamura '+JSON.stringify(c.p.mods));
c=buffOf('tq_hyuga_moonlit_gaze');if(!c.p.mods.some(m=>m.k==='atk'&&m.v===100))fail('moonlit '+JSON.stringify(c.p.mods));
c=buffOf('tq_hyuga_tenseigan_mode');if(c.p.mods.filter(m=>m.k==='atk'&&m.v===100).length!==2||!(c.p.shield>0)||!(c.p.dodge>20))fail('mode '+JSON.stringify(c.p.mods));
if(!/Combat: /.test(D.techs.tq_hyuga_tenseigan_mode.d)||!/\+90/.test(D.techs.tq_hyuga_hamura_echo.d))fail('tenseigan descriptions');
console.log('p2f Tenseigan buffs stronger: OK (stirring +20% dodge/11t, hamura +90% x2/11t, moonlit +100%/13t, mode +90% x2 +22.5% dodge/11t + shield + strike)');

// 5. auto-fight AI uses Chakra Mode and the new attacks
{let mode=0,atk=0;for(let i=0;i<40;i++){const c=fight();C.autoResolve(c);const lg=c.log.join('\n');if(/Tenseigan Chakra Mode/.test(lg))mode++;if(/Gravity Pull|Truth-Seeking Orbs|Golden Wheel/.test(lg))atk++;}
  if(mode<20||atk<20)fail('AI usage mode '+mode+' attacks '+atk);}
console.log('p2f auto-fight AI uses Chakra Mode and new attacks: OK');

// 6. overall buff scaling
const B=C.buffs;if(!B||B.mult!==1.5)fail('BUFF_MULT');
let nb=0;Object.keys(D.techs).forEach(k=>{const t=D.techs[k];if(k.indexOf('tq_hyuga_tenseigan')===0||k.indexOf('tq_mode_')===0||k.indexOf('tq_rg_')===0||k==='tq_hyuga_hamura_echo'||k==='tq_hyuga_moonlit_gaze')return;
  (t.e||[]).forEach(e=>{if(e.k==='b'&&e.v0!=null){/* techs added after p2f (newkg, modes...) carry their own approved numbers */nb++;if(Math.abs(e.v-Math.round(e.v0*1.5*10)/10)>0.01||e.t!==(e.t0||3)+2)fail('buff not scaled '+k);}
    if(e.k==='s'&&e.v0!=null&&e.v<1000&&e.v!==Math.round(e.v0*1.5))/* v0.4.5 approved fixed shields (Susanoo 1500-3400) are exempt */fail('shield not scaled '+k);});});
if(nb<150)fail('few buffs '+nb);
let np=0;D.clans.forEach(cl=>cl.nodes.forEach(n=>(n.effects||[]).forEach(e=>{if(e.kind==='stat'){np++;const x1=e.v0==null?null:Math.max(e.v0,Math.round(e.v0*1.5)),want=cl.id==='clanless'?x1:Math.max(x1,Math.round(x1*1.4)); /* v0.2.28: v0.2.27 clan passives x1.4 on top of p2f x1.5 */ if(e.v0==null||(cl.id!=='clanless'&&e.cv0!==x1)||e.value!==want)fail('passive not scaled '+n.id);}})));
setup('clan_senju',['kg_mokuton']);c=fight();const bd2=c.p.dodge;if(!c.p.moves.some(m=>m.tid==='tq_senju_sage_mode'))c.p.moves.push(C.mkMove('tq_senju_sage_mode'));C.step(c,'t:tq_senju_sage_mode');if(!c.p.mods.some(m=>m.k==='atk'&&m.v>=60)||Math.abs((c.p.dodge-bd2)-20)>0.01)fail('sage mode '+JSON.stringify(c.p.mods)+' dodge '+c.p.dodge+' (base '+bd2+')');
if(!/ninjutsu \+60/.test(D.techs.tq_senju_sage_mode.d))fail('sage description '+D.techs.tq_senju_sage_mode.d);
console.log('p2f overall buffs x1.5 (+2 turns): OK ('+nb+' combat buff effects, '+np+' passive stat effects; Sage Mode +60% attack, +20% dodge)');

// 7. old save: learned Tenseigan nodes kept, new nodes learnable, passive top-up once
{S=setup('clan_hyuga',['kg_byakugan','kg_tenseigan']);
  const old=JSON.parse(JSON.stringify(S));['st_hyuga_tenseigan_gravity_pull','st_hyuga_tenseigan_orbs','st_hyuga_golden_wheel'].forEach(id=>delete old.learned[id]);delete old.p2fBuff;
  const pass=hy.nodes.filter(n=>(n.effects||[]).some(e=>e.kind==='stat'&&e.v0!=null));const lp=pass.filter(n=>old.learned[n.id]);
  // simulate the stats an old save had: subtract the top-up
  lp.forEach(n=>n.effects.forEach(e=>{if(e.kind==='stat'&&e.v0!=null)old.stats[e.stat]=Math.max(0,old.stats[e.stat]-(e.value-e.v0));}));
  store.shinobiLifeSave_v2=JSON.stringify(old);
  const ctx2={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
  ctx2.window=ctx2;ctx2.SL_HEADLESS=false;ctx2.SL_AUTO=true;vm.createContext(ctx2);vm.runInContext(scripts[0],ctx2);vm.runInContext(scripts[1],ctx2);
  const G2=ctx2.ShinobiLife,S2=G2.state();if(!S2)fail('old save did not load');
  ['st_hyuga_tenseigan_stirring','st_hyuga_hamura_echo','st_hyuga_moonlit_gaze','st_hyuga_tenseigan_mode'].forEach(id=>{if(!S2.learned[id])fail('old save lost '+id);});
  G2.combat.playerFighter();
  if(!S2.p2fBuff)fail('top-up flag');
  const before=JSON.stringify(S2.stats);G2.combat.buffs.topUp(S2);if(JSON.stringify(S2.stats)!==before)fail('top-up twice');
  for(let p=0;p<3;p++)['st_hyuga_tenseigan_gravity_pull','st_hyuga_tenseigan_orbs','st_hyuga_golden_wheel'].forEach(id=>{if(!G2.nodeBlock(hy.nodes.find(n=>n.id===id)))G2.learn(id);});
  ['st_hyuga_tenseigan_gravity_pull','st_hyuga_tenseigan_orbs','st_hyuga_golden_wheel'].forEach(id=>{if(!S2.learned[id])fail('old save cannot learn '+id+' '+G2.nodeBlock(hy.nodes.find(n=>n.id===id)));});
  console.log('p2f old save: OK (old Tenseigan nodes kept, '+lp.length+' learned passives topped up once, new nodes learned normally)');}
console.log('SMOKE-P2F OK');
