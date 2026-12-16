// v0.2.27 balance: awakening rates for the Mangekyō and rare Kekkei Genkai by age 30, and one clan jutsu's damage old vs new.
// Usage: NODE_PATH=/workspace/shinobi/p4/pw/node_modules node tools/smoke-balance-v0227.js [N]   (BASE=<old tree> for the old-vs-new damage, default ../deploy-shinobi-v0226)
const path=require('path');let pw=null;for(const p of ['/workspace/shinobi/p4/pw/node_modules/playwright','playwright']){try{pw=require(p);break;}catch(e){}}
const APP=process.env.APPDIR||path.join(__dirname,'..'),BASE=process.env.BASE||path.join(APP,'..','deploy-shinobi-v0226');
const N=+(process.argv[2]||50) /* 600 crashed the browser page */,fails=[];const fail=m=>{fails.push(m);console.error('  FAIL: '+m);};
async function open(dir){const b=await pw.chromium.launch();const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{window.SL_HEADLESS=true;});await pg.goto('file://'+path.join(dir,'index.html'));return {b,pg,errs};}
// Mangekyō: Uchiha lives to age 30. dedicated = trains the Sharingan every year (and takes missions from 12); passive = ages up only.
const mk=(pg,n,dedicated)=>pg.evaluate(([n,dedicated])=>{let mk=0,elig=0;
  for(let i=0;i<n;i++){localStorage.clear();ShinobiLife.newLife({name:'T',clan:'clan_uchiha',sex:'m'});const S=ShinobiLife.state();let e3=false;
    while(S.alive&&S.age<30){
      if(dedicated&&S.kg.kg_sharingan){let g=0;while(S.tp>0&&g++<8){try{ShinobiLife.trainKG('kg_sharingan');}catch(e){break;}}}
      if(dedicated&&S.age>=12){let g=0;while(S.actions>0&&g++<6){const rk=S.level>=22?'B':S.level>=12?'C':'D';try{ShinobiLife.mission(rk);}catch(e){break;}}}
      ShinobiLife.ageUp();if(S.kg.kg_sharingan&&S.kg.kg_sharingan.stage>=3)e3=true;}
    if(e3||S.kg.kg_mangekyo_sharingan)elig++;if(S.kg.kg_mangekyo_sharingan)mk++;}
  return {n,mk,elig};},[n,dedicated]);
// Rare Kekkei Genkai: lives to age 30, training chakra/ninjutsu stats and any awakened bloodline every year.
const RARE=['kg_mokuton','kg_tsunami_release','kg_vitality_release','kg_magnet_release','kg_gold_dust','kg_rinnegan','kg_tenseigan'];
const kg=(pg,n)=>pg.evaluate(([n,RARE])=>{const out={};
  for(const cl of ['clan_senju','clan_sabaku','clan_otsutsuki','clan_hyuga']){let rare=0;const each={};
    for(let i=0;i<n;i++){localStorage.clear();ShinobiLife.newLife({name:'T',clan:cl,sex:'m'});const S=ShinobiLife.state();
      while(S.alive&&S.age<30){if(S.age>=6){for(let k=0;k<4;k++){S.actions=4;try{ShinobiLife.train(['chakra_control','chakra_reserve','ninjutsu','chakra_control'][k]);}catch(e){}}}
        Object.keys(S.kg).forEach(id=>{let g=0;while(S.tp>0&&g++<8){try{ShinobiLife.trainKG(id);}catch(e){break;}}});ShinobiLife.ageUp();}
      RARE.forEach(k=>{if(S.kg[k])each[k]=(each[k]||0)+1;});if(RARE.some(k=>S.kg[k]))rare++;}
    out[cl]={n,rare,each};}
  return out;},[n,RARE]);
const dmg=(pg,clan,tid)=>pg.evaluate(([clan,tid])=>{const G=ShinobiLife;G.newLife({name:'D',clan,sex:'m'});const S=G.state();S.level=40;S.rank='jonin';
  const ns=G.clanNodes(clan),nd=ns.find(n=>(n.technique_ids||[]).includes(tid));if(!nd)return null;
  const give=id=>{const m=ns.find(x=>x.id===id);if(!m||S.learned[id])return;(m.requires||[]).forEach(give);S.learned[id]=1;};give(nd.id);
  let tot=0,M=2000;for(let i=0;i<M;i++){const c=G.combat.newCombat({title:'t',enemy:G.combat.genEnemy('B')});c.e.hp=1e9;c.e.maxhp=1e9;c.e.dodge=-1000;c.p.crit=0;c.p.ch=c.p.maxch;c.p.cds={};const b=c.e.hp;G.combat.step(c,'t:'+tid);tot+=b-c.e.hp;}
  const mv=G.combat.playerFighter().moves.find(m=>m.tid===tid);return {avg:+(tot/M).toFixed(1),power:mv?(mv.fx||[]).filter(e=>e.k==='d').reduce((a,e)=>a+e.p,0):null};},[clan,tid]);
const pct=(a,b)=>(100*a/Math.max(1,b)).toFixed(1)+'%';
(async()=>{
  const A=await open(APP);
  const md=await mk(A.pg,N,true),mp=await mk(A.pg,N,false);
  console.log('Mangekyō by age 30, dedicated Uchiha (trains Sharingan + missions): '+md.mk+'/'+md.elig+' eligible lives = '+pct(md.mk,md.elig)+' ('+pct(md.mk,md.n)+' of all lives)');
  console.log('Mangekyō by age 30, passive Uchiha (3 tomoe comes late, ~age 26): '+mp.mk+'/'+mp.elig+' eligible lives = '+pct(mp.mk,mp.elig));
  const K=await kg(A.pg,N);const rates=[];
  for(const cl in K){const r=K[cl];rates.push(r.rare/r.n);console.log('Rare Kekkei Genkai by age 30, '+cl.replace('clan_','')+': '+r.rare+'/'+r.n+' = '+pct(r.rare,r.n)+'  '+JSON.stringify(r.each));}
  const mkr=md.mk/Math.max(1,md.elig);
  if(!(mkr>=0.33&&mkr<=0.8)) /* v0.3.0: wars and canon family (canon parents die on the canon timeline, e.g. the massacre) push this to ~63-73% */fail('dedicated Mangekyō rate outside ~1/3..1/2 (+margin): '+pct(md.mk,md.elig));
  /* 50-life samples are noisy (+-0.1) */rates.forEach(r=>{if(!(r>=0.25&&r<=0.68))fail('rare Kekkei Genkai rate outside ~1/3..1/2 (+margin): '+r.toFixed(3));});
  const nd=await dmg(A.pg,'clan_hyuga','tq_hyuga_trigrams_64'),nn=await dmg(A.pg,'clan_nara','tq_nara_shadow_sewing');
  await A.b.close();
  try{const B=await open(BASE);const od=await dmg(B.pg,'clan_hyuga','tq_hyuga_trigrams_64'),on=await dmg(B.pg,'clan_nara','tq_nara_shadow_sewing');await B.b.close();
    console.log('Clan jutsu damage, Eight Trigrams: Sixty-Four Palms (Hyūga): power '+od.power+' -> '+nd.power+', avg damage '+od.avg+' -> '+nd.avg+' (x'+(nd.avg/od.avg).toFixed(2)+')');
    console.log('Clan jutsu damage, Shadow Sewing (Nara): power '+on.power+' -> '+nn.power+', avg damage '+on.avg+' -> '+nn.avg+' (x'+(nn.avg/on.avg).toFixed(2)+')');
    if(!(nd.power>od.power&&nn.power>on.power))fail('clan jutsu power not buffed');
  }catch(e){console.log('old tree not available for damage comparison: '+e.message);}
  if(A.errs.length)fail('page errors: '+A.errs.join('; '));
  if(fails.length){console.error('SMOKE-BALANCE-V0227 FAIL ('+fails.length+')');process.exit(1);}
  console.log('SMOKE-BALANCE-V0227 OK');
})().catch(e=>{console.error(e);console.error('SMOKE-BALANCE-V0227 FAIL: '+e.message);process.exit(1);});
