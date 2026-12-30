// Per-ability Mangekyō Sharingan skill trees, including all five Susanoo stages.
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',clientWidth:390,clientHeight:640,scrollHeight:1200,scrollTop:0,scrollLeft:0,style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};
const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,innerWidth:390,confirm:()=>true,document:{addEventListener(){},getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;
vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);

const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,M=G.mku,X=G.msys,CB=G.combat;
const fail=m=>{console.error('SMOKE-MS-TREES FAIL: '+m);process.exit(1);};

const EXPECTED=['tsukuyomi','amaterasu','kagutsuchi','kamui_long','kamui_short','koto_subtle','koto_command','jikan_record','jikan_rewind','reality_gaze','echo_loop','false_fate','fate_reversal','severance_gaze','zero_gap','beast_command','foresight','mirror_world','true_face','blood_debt','father_shield','hitoshizuku','utsusemi','shuen','ukiyo','shikizuki','aizogan','senzogan','kuyo','susanoo'];

function mkUchiha(maxed){
  G.newLife({name:'Test',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:40});
  const S=G.state();
  S.age=25;S.level=maxed?80:20;S.rank='jonin';S.clanStanding=90;S.sp=10;
  S.kg.kg_sharingan={stage:3,mastery:100};
  S.ey=S.ey||{};S.ey.sock={L:'kg_sharingan',R:'kg_sharingan'};
  if(maxed){G.mt.ensure();Object.keys(S.mast).forEach(k=>S.mast[k].lv=5);}
  return S;
}

function checkNoOverlaps(lay,label){
  // Check all nodes in layout for bounding-box collisions (node circle diameter is 50px, T_NW=76px)
  const ns=lay.nodes;
  for(let i=0;i<ns.length;i++){
    for(let j=i+1;j<ns.length;j++){
      const dx=Math.abs(ns[i].x-ns[j].x),dy=Math.abs(ns[i].y-ns[j].y);
      if(dx<56&&dy<50)fail('node overlap in '+label+': '+ns[i].id+' ('+ns[i].x+','+ns[i].y+') vs '+ns[j].id+' ('+ns[j].x+','+ns[j].y+')');
    }
  }
}

// 1. Generic MS/EMS branch removed from clan_uchiha; non-MS Uchiha branches intact
{
  const u=D.clans.find(c=>c.id==='clan_uchiha');
  if(u.branches.ems)fail('generic ems branch still present on clan_uchiha');
  if(u.branches.susanoo)fail('old always-visible susanoo branch still present on clan_uchiha');
  if(Object.keys(u.branches).some(b=>b.indexOf('mangekyo_u_')===0))fail('legacy mangekyo_u_* branch still present');
  if(u.nodes.some(n=>n.branch==='ems'||(n.branch||'').indexOf('mangekyo_u_')===0))fail('legacy generic EMS or mangekyo_u_* nodes still present');
  for(const keep of ['fire','sharingan','blade_and_fan','passive']){
    if(!u.branches[keep])fail('missing normal Uchiha branch: '+keep);
  }
  const S=mkUchiha(true);
  const lay=G.treeLayout('all');
  checkNoOverlaps(lay,'clan_uchiha (no MS)');
}
console.log('1. Generic MS/EMS branch removed & normal Uchiha branches intact (0 overlaps): OK');

// 2. All MS abilities end with EMS. Susanoo has an additional Humanoid form.
{
  if(X.treeIds.length!==EXPECTED.length)fail('expected '+EXPECTED.length+' MS ability trees, got '+X.treeIds.length);
  for(const id of EXPECTED)if(!X.treeIds.includes(id))fail('missing ability '+id);
  for(const abId of X.treeIds){
    if(!X.trees[abId])fail('missing MS_TREE_DEFS for '+abId);
    const ns=X.treeNodes[abId];
    const n=abId==='susanoo'?5:4;
    if(!ns||ns.length!==n)fail(abId+' expected '+n+' tiers, got '+(ns?ns.length:0));
    if(ns.some((node,i)=>node.msTier!==i+1))fail(abId+' bad msTier sequence');
    if(ns.some((node,i)=>i&&node.requires[0]!==ns[i-1].id))fail(abId+' broken prereq chain');
    if(!(ns[n-1].requirements.kekkei_genkai||[]).includes('kg_eternal_mangekyo_sharingan'))fail(abId+' final tier does not require EMS');
  }
}
console.log('2. All MS ability trees have chained tiers and require EMS for the final tier: OK');

// 3. Dynamic visibility & gating across all 5 eye configurations
{
  // 3a. No MS -> 0 MS trees
  const S0=mkUchiha(true);
  const br0=G.treeLayout('all').branches.filter(b=>b.indexOf('mangekyo_ab_')===0);
  if(br0.length!==0)fail('no-MS Uchiha saw MS branches: '+br0.join(','));

  // 3b. Single transplanted MS eye (Kakashi / Hatake with Left Kamui Long-Range only)
  G.newLife({name:'Kakashi',clan:'clan_hatake',village:'village_konoha',sex:'m',by:40});
  const SK=G.state();SK.age=25;SK.level=80;SK.rank='jonin';SK.clanStanding=90;
  SK.kg.kg_sharingan={stage:3,mastery:100};SK.kg.kg_mangekyo_sharingan={stage:0,mastery:40};
  SK.ey=SK.ey||{};SK.ey.sock={L:'kg_sharingan',R:null};
  SK.mk={set:'obito',L:{set:'obito',ab:'kamui_long',m:40,uses:0},R:null,u:{id:'kamui_long',set:'obito',m:40,uses:0,gen:SK.gen}};
  G.mt.ensure();Object.keys(SK.mast).forEach(k=>SK.mast[k].lv=5);
  const brK=G.treeLayout('all').branches.filter(b=>b.indexOf('mangekyo_ab_')===0);
  if(brK.length!==1||brK[0]!=='mangekyo_ab_kamui_long')fail('single-eye Kakashi branches wrong: '+JSON.stringify(brK));
  checkNoOverlaps(G.treeLayout('all'),'Kakashi single-eye all');
  checkNoOverlaps(G.treeLayout('mangekyo_ab_kamui_long'),'Kakashi kamui_long');
  if(!G.learn('st_ms_kamui_long_1'))fail('Kakashi could not learn owned kamui_long T1');
  if(G.learn('st_ms_kamui_short_1'))fail('Kakashi learned unowned kamui_short T1!');
  if(G.learn('st_uchiha_susanoo_ribcage'))fail('Single-eye Kakashi learned Susanoo!');

  // 3c. Matched dual-MS (Itachi & Sasuke share Amaterasu tree)
  const SI=mkUchiha(true);
  ctx.SL_FORCE_MKU='itachi';G.awaken('kg_mangekyo_sharingan','test');ctx.SL_FORCE_MKU=null;
  const brI=G.treeLayout('all').branches.filter(b=>b.indexOf('mangekyo_ab_')===0).sort();
  if(JSON.stringify(brI)!==JSON.stringify(['mangekyo_ab_amaterasu','mangekyo_ab_susanoo','mangekyo_ab_tsukuyomi']))fail('Itachi branches wrong: '+JSON.stringify(brI));
  checkNoOverlaps(G.treeLayout('all'),'Itachi dual-MS all');

  const SS=mkUchiha(true);
  ctx.SL_FORCE_MKU='sasuke';G.awaken('kg_mangekyo_sharingan','test');ctx.SL_FORCE_MKU=null;
  const brS=G.treeLayout('all').branches.filter(b=>b.indexOf('mangekyo_ab_')===0).sort();
  if(JSON.stringify(brS)!==JSON.stringify(['mangekyo_ab_amaterasu','mangekyo_ab_kagutsuchi','mangekyo_ab_susanoo']))fail('Sasuke branches wrong: '+JSON.stringify(brS));
  // Sasuke's Amaterasu icon should use sasuke.png
  if(X.treeIconHTML('amaterasu').indexOf('mangekyo/sasuke.png')<0)fail('Sasuke Amaterasu did not use sasuke.png');

  // 3d. Mismatched transplanted dual-MS (Left Tsukuyomi + Right Kamui Short-Range)
  const SM=mkUchiha(true);
  SM.kg.kg_mangekyo_sharingan={stage:0,mastery:50};
  SM.mk={set:'itachi',L:{set:'itachi',ab:'tsukuyomi',m:50,uses:0},R:{set:'obito',ab:'kamui_short',m:50,uses:0},u:{id:'tsukuyomi',set:'itachi',m:50,uses:0,gen:SM.gen}};
  const brM=G.treeLayout('all').branches.filter(b=>b.indexOf('mangekyo_ab_')===0).sort();
  if(JSON.stringify(brM)!==JSON.stringify(['mangekyo_ab_kamui_short','mangekyo_ab_susanoo','mangekyo_ab_tsukuyomi']))fail('Mismatched dual-MS branches wrong: '+JSON.stringify(brM));
  checkNoOverlaps(G.treeLayout('all'),'Mismatched dual-MS all');
  if(X.treeIconHTML('tsukuyomi').indexOf('mangekyo/itachi.png')<0)fail('Mismatched L icon wrong');
  if(X.treeIconHTML('kamui_short').indexOf('mangekyo/obito.png')<0)fail('Mismatched R icon wrong');

  // 3e. EMS with inherited S.mk.u2 (Madara + Izuna's severance_gaze)
  const SE=mkUchiha(true);
  ctx.SL_FORCE_MKU='madara';G.awaken('kg_mangekyo_sharingan','test');ctx.SL_FORCE_MKU=null;
  SE.kg.kg_eternal_mangekyo_sharingan={stage:0,mastery:50};
  SE.mk.u2='severance_gaze';
  const brE=G.treeLayout('all').branches.filter(b=>b.indexOf('mangekyo_ab_')===0).sort();
  if(JSON.stringify(brE)!==JSON.stringify(['mangekyo_ab_jikan_record','mangekyo_ab_jikan_rewind','mangekyo_ab_severance_gaze','mangekyo_ab_susanoo']))fail('EMS + u2 branches wrong: '+JSON.stringify(brE));
  checkNoOverlaps(G.treeLayout('all'),'EMS + u2 all');
  // Can learn all 4 tiers including Tier 4 EMS mastery on owned + inherited trees
  for(const abId of ['jikan_record','jikan_rewind','severance_gaze']){
    for(let t=1;t<=4;t++){
      if(!(t===1&&SE.learned['st_ms_'+abId+'_1'])&&!G.learn('st_ms_'+abId+'_'+t))fail('EMS player failed to learn st_ms_'+abId+'_'+t);
    }
  }
  if(X.treeIconHTML('jikan_record').indexOf('mangekyo/madara-ems.png')<0)fail('Madara EMS tree icon did not use madara-ems.png');
}
console.log('3. Dynamic gating (no MS, single eye, matched dual, mismatched dual, EMS + inherited u2): OK');

// 4. Direct learn(nodeId) for unowned MS ability is rejected and spends 0 SP
{
  const S=mkUchiha(true);
  ctx.SL_FORCE_MKU='izuna';G.awaken('kg_mangekyo_sharingan','test');ctx.SL_FORCE_MKU=null;
  S.kg.kg_eternal_mangekyo_sharingan={stage:0,mastery:50};
  S.sp=7;
  for(const badId of ['st_ms_tsukuyomi_1','st_ms_amaterasu_1','st_ms_kamui_long_1','st_ms_koto_command_1','st_ms_jikan_rewind_1']){
    if(G.learn(badId))fail('direct learn() allowed unowned MS node '+badId);
    if(S.learned[badId])fail('unowned MS node written to S.learned: '+badId);
  }
  if(S.sp!==7)fail('failed direct learn() spent SP: '+S.sp);
}
console.log('4. Direct learn(nodeId) for unowned MS abilities rejected & spends 0 SP: OK');

// 5. Learned Tier 1-4 nodes measurably affect combat stats (damage/strain/cost/CD) with no NaN
{
  const S=mkUchiha(true);
  ctx.SL_FORCE_MKU='izuna';G.awaken('kg_mangekyo_sharingan','test');ctx.SL_FORCE_MKU=null;
  const stats=[];
  for(let tier=1;tier<=4;tier++){
    if(tier===4)S.kg.kg_eternal_mangekyo_sharingan={stage:0,mastery:0};
    if(tier>1){if(!G.learn('st_ms_severance_gaze_'+tier))fail('could not learn severance_gaze T'+tier);}
    const b=X.treeBonus('severance_gaze');
    if(b.tier!==tier)fail('expected tier '+tier+', got '+b.tier);
    const c=CB.newCombat({kind:'duel',rank:'A',title:'ms-tier-'+tier,enemy:CB.genEnemy('A'),lethal:false});
    c.p.ch=c.p.maxch;c.p.strain=0;c.e.maxhp=50000;c.e.hp=50000;
    const ch0=c.p.ch,hp0=c.e.hp;
    CB.step(c,'eye:L');
    const spentCh=ch0-c.p.ch,dmg=hp0-c.e.hp,cd=c.p.cds['eye:L']||0,strain=c.p.strain;
    if(Number.isNaN(spentCh)||Number.isNaN(dmg)||Number.isNaN(cd)||Number.isNaN(strain))fail('NaN at tier '+tier);
    stats[tier]={tier,dmg,spentCh,cd,strain,b};
  }
  if(!(stats[2].spentCh<stats[1].spentCh))fail('T2 chakra cost did not drop: '+stats[1].spentCh+' -> '+stats[2].spentCh);
  if(!(stats[2].strain<stats[1].strain))fail('T2 strain did not drop: '+stats[1].strain+' -> '+stats[2].strain);
  if(!(stats[2].cd<stats[1].cd))fail('T2 cooldown did not drop: '+stats[1].cd+' -> '+stats[2].cd);
  if(!(stats[4].spentCh<stats[2].spentCh))fail('T4 chakra cost did not drop further');
  if(!(stats[4].cd<=stats[2].cd&&stats[4].strain===0))fail('T4 CD/strain wrong');
  if(!(stats[3].b.dmg>stats[1].b.dmg&&stats[4].b.dmg>stats[3].b.dmg))fail('damage multiplier not scaling across tiers');
}
console.log('5. Learned Tier 1-4 nodes measurably improve damage/cost/strain/CD with 0 NaN: OK');

// 6. Spinning Mangekyō eye icon HTML rendered in treeTab() for hubs, nodes, and branch header
{
  const S=mkUchiha(true);
  ctx.SL_FORCE_MKU='shisui';G.awaken('kg_mangekyo_sharingan','test');ctx.SL_FORCE_MKU=null;
  G.TR.branch='mangekyo_ab_koto_subtle';
  const htmlTree=G.treeTab();
  if(htmlTree.indexOf('mangekyo/shisui.png')<0)fail('treeTab missing shisui.png spinning eye icon');
  if(htmlTree.indexOf('ms-eye-hub')<0)fail('treeTab missing ms-eye-hub icon');
  if(htmlTree.indexOf('ms-eye-node')<0)fail('treeTab missing ms-eye-node icon');
}
console.log('6. Spinning Mangekyō eye icons rendered on MS tree headers, hubs & nodes: OK');

// 7. Old saves with previously learned generic Uchiha EMS & legacy st_mku_* nodes load cleanly
{
  const S=mkUchiha(true);
  ctx.SL_FORCE_MKU='itachi';G.awaken('kg_mangekyo_sharingan','test');ctx.SL_FORCE_MKU=null;
  S.kg.kg_eternal_mangekyo_sharingan={stage:0,mastery:50};
  S.learned.st_tr_uchiha_eternal_kagutsuchi=1;
  S.learned.st_tr_uchiha_eternal_sight=1;
  S.learned.st_tr_uchiha_yata_mirror=1;
  S.learned.st_tr_uchiha_indra_s_arrow=1;
  S.learned.st_mku_itachi=1;
  S.learned.st_mku_itachi_m=1;
  M.ensure(S);
  if(S.learned.st_tr_uchiha_eternal_kagutsuchi||S.learned.st_tr_uchiha_indra_s_arrow)fail('old generic EMS nodes were not cleaned up');
  if(S.learned.st_mku_itachi||S.learned.st_mku_itachi_m)fail('old st_mku_* nodes were not cleaned up');
  if(!S.learned.st_ms_tsukuyomi_2||!S.learned.st_ms_amaterasu_2)fail('old st_mku_*_m was not migrated to T1+T2 of owned eyes');
  const htmlOld=G.treeTab();
  if(!htmlOld||htmlOld.length<100)fail('treeTab failed on migrated old save');
  G.ageUp();
}
console.log('7. Old saves with deleted generic EMS / legacy st_mku_* nodes migrate & run cleanly: OK');

console.log('SMOKE-MS-TREES OK');
