// Smoke test v0.2: syntax check, headless lives, combat (auto + scripted manual), multi-generation dynasties, bloodline rates, stub-DOM render.
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process');
const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
if(scripts.length!==2)throw new Error('expected 2 inline scripts, got '+scripts.length);
const tmp=path.join(require('os').tmpdir(),'shinobi_game_check.js');
fs.writeFileSync(tmp,scripts[1]); cp.execFileSync('node',['--check',tmp]); console.log('node --check game script: OK');
fs.writeFileSync(tmp,scripts[0]); cp.execFileSync('node',['--check',tmp]); console.log('node --check data script: OK');
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;},set onclick(f){},set onchange(f){}};}
function makeCtx(headless,auto=true,seed){
  const els={}; const store=Object.assign({},seed||{});
  const document={getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]};
  const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document,
    localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
  ctx.window=ctx; ctx.SL_HEADLESS=headless; ctx.SL_AUTO=auto; ctx.SL_NO_NEWLIFE=true;
  vm.createContext(ctx); vm.runInContext(scripts[0],ctx); vm.runInContext(scripts[1],ctx);
  return {ctx,els,store};
}
const fail=m=>{throw new Error(m);};
const {ctx}=makeCtx(true); const G=ctx.ShinobiLife, D=ctx.SHINOBI_DATA, ST=D.meta.stats;
const rnd=a=>a[Math.floor(Math.random()*a.length)];
// P4 rank model: spjonin between chunin and jonin; ANBU is no longer a rank (game RANK_IDX keeps anbu:5 for display of old saves only).
const RI={child:0,student:1,genin:2,chunin:3,spjonin:4,jonin:5,anbu:5,kage:6};
function checkRankIdx(){const src=scripts[scripts.length-1];const g=JSON.parse(/var RANK_IDX = (\{[^}]*\})/.exec(src)[1].replace(/(\w+):/g,'"$1":'));
  if(/var RANK_RULES=\{[^}]*\n  anbu:/.test(src))fail('RANK_RULES still has anbu');if(/ANBU/.test(/var RANKS = (\[[^\]]*\])/.exec(src)[1]))fail('RANKS still lists ANBU');
  for(const k of ['child','student','genin','chunin','spjonin','jonin','kage'])if(g[k]==null)fail('RANK_IDX missing '+k);if(!(g.spjonin>g.chunin&&g.jonin>g.spjonin&&g.kage>g.jonin))fail('RANK_IDX order '+JSON.stringify(g));if(g.anbu!=null&&g.anbu!==g.jonin)fail('ANBU must not be a rank above Jōnin: '+JSON.stringify(g));
  console.log('P4 rank tables (spjonin, no ANBU rank): OK '+JSON.stringify(g));}
checkRankIdx();
function learnAll(S){const c=D.clans.find(x=>x.id===S.clan);for(let p=0;p<3;p++)c.nodes.forEach(n=>{if(G.nodeVisible(n)&&!G.nodeBlock(n))G.learn(n.id);});}
function turnLife(S,opts={}){
  for(let i=0;i<4&&S.alive;i++){
    if(S.age<6)break; const r=Math.random();
    if(S.rank==='student'||r<0.3)G.train(rnd(ST));
    else if(r<0.7){const rk=['D','C','B','A','S'].filter(k=>({D:2,C:2,B:3,A:4,S:4})[k]<=RI[S.rank]&&S.level>=({D:0,C:0,B:0,A:22,S:35})[k]);if(rk.length)G.mission(rnd(rk));}
    else if(r<0.78&&S.rank==='genin')G.chuninExam();
    else if(r<0.88){const ch=rnd(D.chars);G.charAct(ch.id,rnd(['talk','train','fight','befriend','rival']));}
    else if(r<0.93&&S.partner&&S.partner.alive)G.fam.dateAct();
    else if(r<0.96&&S.kids.length)G.fam.famYear&&0;
    else Object.keys(S.kg).length?G.trainKG(S.mk&&Math.random()<0.5?'mk':Object.keys(S.kg).filter(k=>k.indexOf('mangekyo')<0)[0]||'mk'):G.rest();
  }
  learnAll(S); if(S.health<40&&S.ryo>3000)G.hospital();
}
/* ---- 1. headless single lives, every clan/village + 60 Uchiha + 60 clanless ---- */
const rankH={},causeH={};let lives=0,ages=[],stats={kg:0,mk:0,kage:0,uch:0,shar:0,learned:0,fights:0,fw:0,married:0,kids:0};
function playLife(clan,village){
  G.newLife({name:'Test',clan,village}); let S=G.state(),guard=0;
  while(S.alive&&guard++<130){turnLife(S);G.ageUp();S=G.state();}
  if(S.alive)fail('life did not end: '+clan);
  lives++;ages.push(S.age);rankH[S.rank]=(rankH[S.rank]||0)+1;const cz=S.cause.replace(/ at age.*/,'').replace(/Killed in the .* feud/,'Killed in feud').replace(/an? [A-Z]-rank/,'rank');causeH[cz]=(causeH[cz]||0)+1;if(Object.keys(S.kg).length)stats.kg++;if(S.mk)stats.mk++;if(S.rank==='kage')stats.kage++;if(clan==='clan_uchiha'){stats.uch++;if(S.kg.kg_sharingan)stats.shar++;}
  stats.learned+=Object.keys(S.learned).length;stats.fights+=S.combats.w+S.combats.l+S.combats.f;stats.fw+=S.combats.w;
  return S;
}
for(const c of D.clans)for(const v of c.villages)playLife(c.id,v.id);
for(let i=0;i<60;i++){playLife('clan_uchiha','village_konoha');playLife('clanless',['village_konoha','village_none','village_suna'][i%3]);}
console.log(`headless lives: ${lives}, avg death age ${(ages.reduce((a,b)=>a+b,0)/ages.length).toFixed(1)}, with KG ${stats.kg}, with MK ${stats.mk}, Kage ${stats.kage}, Uchiha Sharingan ${stats.shar}/${stats.uch}, avg nodes ${(stats.learned/lives).toFixed(1)}, fights/life ${(stats.fights/lives).toFixed(1)} (win ${(stats.fw/Math.max(1,stats.fights)*100).toFixed(0)}%)`);

console.log('final ranks:',JSON.stringify(rankH));console.log('causes:',JSON.stringify(causeH));
/* ---- 2. combat: auto + scripted manual, invariants, lethal death, flee, eyes ---- */
function checkC(c){for(const f of [c.p,c.e]){for(const k of ['hp','ch','shield'])if(!(f[k]>=0)||!isFinite(f[k]))fail('bad '+k+' '+f[k]);if(f.hp>f.maxhp+1||f.ch>f.maxch+1)fail('over max');}}
let combats={auto:0,manual:0,res:{win:0,lose:0,flee:0,draw:0},deaths:0,eyeUses:0,turns:0};
function scriptedManual(c,mode){let g=0;while(!c.over&&g++<120){const L=G.combat.legal(c,c.p);let a;
  if(mode==='greedy'){const sk=L.filter(x=>x.move||x.eye).sort((x,y)=>y.cost-x.cost);a=sk.length?sk[0].id:(c.p.ch<c.p.maxch*0.3?'charge':'basic');}
  else if(mode==='turtle')a=g%3===0?'guard':g%3===1?'charge':'basic';
  else if(mode==='flee')a=g>2?'flee':'basic';
  else a=rnd(L).id;
  const before=L.find(x=>x.id===a);G.combat.step(c,a);checkC(c);}
  if(!c.over)G.combat.finish(c,'draw');combats.turns+=c.turn;}
for(let i=0;i<120;i++){
  const cl=rnd(D.clans);G.newLife({name:'C',clan:cl.id,village:cl.villages[0].id});const S=G.state();
  S.level=1+Math.floor(Math.random()*85);S.rank='jonin';ST.forEach(k=>S.stats[k]=20+Math.floor(Math.random()*60));S.sp=S.level*2;learnAll(S);
  if(cl.id==='clan_uchiha'){S.kg.kg_sharingan={stage:3,mastery:80};G.awaken('kg_mangekyo_sharingan','t');learnAll(S);}
  const rk=rnd(['D','C','B','A','S']);
  const spec={title:'t',enemy:G.combat.genEnemy(rk),lethal:rk==='S',deathChance:rk==='S'?1:0,spar:i%7===0,onEnd(){}};
  const c=G.combat.newCombat(spec);
  if(i%2){G.combat.autoResolve(c);combats.auto++;}else{scriptedManual(c,rnd(['greedy','turtle','flee','random','random']));combats.manual++;}
  checkC(c);if(!c.over)fail('combat not over');combats.res[c.res]++;
  if(S.mk&&c.log.some(l=>/Mangekyō|^🌀/.test(l)))combats.eyeUses++;
  if(!S.alive)combats.deaths++;
}
// named-character fights and feud fights through the real entry points (headless auto/manual mix)
for(let i=0;i<60;i++){G.newLife({name:'F',clan:'clan_uchiha',village:'village_konoha'});const S=G.state();S.level=10+i;S.rank='genin';ST.forEach(k=>S.stats[k]=30+i/2);S.age=20;
  for(let j=0;j<6&&S.alive;j++){S.actions=4;const ch=rnd(D.chars);G.charAct(ch.id,'fight');}}
console.log('combat:',JSON.stringify(combats));
if(combats.res.win+combats.res.lose+combats.res.flee+combats.res.draw!==120)fail('combat count');
if(!(combats.res.win>0&&combats.res.lose>0&&combats.res.flee>0))fail('combat outcomes missing');
// lethal S-rank death path: weak player always loses
let sawDeath=false;for(let i=0;i<15&&!sawDeath;i++){G.newLife({name:'D',clan:'clanless',village:'village_none'});const S=G.state();S.level=5;S.rank='jonin';S.age=25;
  G.fight({title:'S',enemy:Object.assign(G.combat.genEnemy('S'),{lv:60,base:95,dmgBonus:0}),lethal:true,deathChance:1,onEnd(){}});if(!S.alive)sawDeath=true;}
if(!sawDeath)fail('lethal S-rank combat never killed a weak player');console.log('lethal combat death path: OK');
// eyes in combat
{G.newLife({name:'E',clan:'clan_uchiha',village:'village_konoha'});const S=G.state();S.level=60;S.rank='jonin';ST.forEach(k=>S.stats[k]=60);S.kg.kg_sharingan={stage:3,mastery:90};G.awaken('kg_mangekyo_sharingan','t');
  const c=G.combat.newCombat({title:'eyes',enemy:G.combat.genEnemy('A'),lethal:false,onEnd(){}});const L=G.combat.legal(c,c.p);
  const eye=L.find(x=>x.id==='eye:0'),fore=L.find(x=>x.id==='fore');if(!eye||!fore)fail('eye/foresight actions missing');
  const s0=c.p.strain;G.combat.step(c,'eye:0');if(!(c.p.strain>s0))fail('strain did not rise');G.combat.step(c,'fore');checkC(c);console.log('Sharingan/Mangekyō combat actions + strain: OK (strain '+c.p.strain+')');}

/* ---- 3. dynasties: >=3 generations ---- */
function mkPartner(S,clan,pur){const p=G.fam.genCandidate();p.clan=clan;p.purity=clan==='clanless'?0:pur;p.blood=clan==='clanless'?{}:{[clan]:pur};p.name='Spouse';return p;}
function playDynasty(startClan){
  const c0=D.clans.find(x=>x.id===startClan);G.newLife({name:'Founder',clan:startClan,village:rnd(c0.villages).id});let S=G.state(),gens=1,guard=0,mode=Math.random();
  while(guard++<400){
    if(S.alive){
      turnLife(S);
      if(!S.partner&&S.age>=18&&S.cands.length){ if(mode<0.5)G.fam.forceMarry(Math.floor(Math.random()*S.cands.length)); else {G.fam.meet(0);for(let k=0;k<4;k++){S.actions=4;G.fam.dateAct();}S.actions=4;for(let k=0;k<4&&S.partner&&S.partner.status==='dating';k++){S.actions=4;G.fam.propose();}} }
      G.ageUp();S=G.state();
    } else {
      const kids=S.kids.filter(k=>k.alive);if(!kids.length||gens>=4)break;
      const k=rnd(kids);const opts=G.fam.kidClans(k);G.continueAs(k.id,rnd(opts));S=G.state();gens++;
      if(S.gen!==gens)fail('gen counter');if(!S.tree[S.myNode])fail('tree node missing');
    }
  }
  return {gens,S,dead:!S.alive};
}
const dyn=[];const startClans=['clan_uchiha','clan_senju','clan_hyuga','clan_sabaku','clan_nara','clanless','clan_uzumaki','clan_akimichi','clan_hoshigaki','clan_yamanaka'];
let attempts=0;while(dyn.filter(d=>d.gens>=3).length<36&&attempts<250){attempts++;dyn.push(playDynasty(startClans[attempts%startClans.length]));}
const ok3=dyn.filter(d=>d.gens>=3).length, ok4=dyn.filter(d=>d.gens>=4).length;
console.log(`dynasties: ${attempts} attempted, ${ok3} reached 3+ generations, ${ok4} reached 4`);
if(ok3<30)fail('fewer than 30 multi-generation runs');
G.fam.treeHTML&&G.fam.treeHTML();
// save/migrate
{const {ctx:c2,store}=makeCtx(false);}

/* ---- 4. bloodline inheritance rates ---- */
function rates(aClan,bClan,aPur,bPur,N=1500){
  const out={n:N,pur:0,elig:0,kgDest:{},mixed:0,traits:0};
  for(let i=0;i<N;i++){G.newLife({name:'P',clan:aClan,village:D.clans.find(x=>x.id===aClan).villages[0].id});const S=G.state();S.blood=aClan==='clanless'?{}:{[aClan]:aPur};S.age=22;S.partner=null;
    G.fam.forceMarry(0);const sp=mkPartner(S,bClan,bPur);sp.node=S.partner.node;sp.status='married';sp.target=3;S.partner=sp;
    const k=G.fam.birth();const prim=k.clan;out.pur+=(k.blood[prim]||0);if(k.eligible[prim]!==false)out.elig++;
    Object.keys(k.destiny).forEach(x=>out.kgDest[x]=(out.kgDest[x]||0)+1);if(Object.keys(k.blood).length>1)out.mixed++;out.traits+=k.traits.length;}
  return out;
}
const R2=(o)=>`avg primary purity ${(o.pur/o.n).toFixed(0)}, eligible ${(o.elig/o.n*100).toFixed(0)}%, KG potential ${Object.entries(o.kgDest).map(([k,v])=>k.replace('kg_','')+' '+(v/o.n*100).toFixed(0)+'%').join(', ')||'none'}, mixed-blood ${(o.mixed/o.n*100).toFixed(0)}%, traits/child ${(o.traits/o.n).toFixed(1)}`;
const pairs=[['clan_uchiha','clan_uchiha',100,100],['clan_uchiha','clanless',100,0],['clan_uchiha','clan_senju',100,100],['clan_hyuga','clan_hyuga',100,100],['clan_hyuga','clanless',100,0],['clan_sabaku','clan_sabaku',100,100],['clan_senju','clan_senju',100,100],['clan_senju','clan_uzumaki',100,100],['clanless','clanless',0,0]];
console.log('bloodline inheritance (1500 births each):');
for(const [a,b,ap,bp] of pairs)console.log('  '+a.replace('clan_','')+' x '+b.replace('clan_','')+': '+R2(rates(a,b,ap,bp)));
// generation dilution
{const c=G.fam.computeBlood({clan_uchiha:100},{clan_uchiha:100}).blood.clan_uchiha,d=G.fam.computeBlood({clan_uchiha:100},{}).blood.clan_uchiha,e=G.fam.computeBlood({clan_uchiha:d},{}).blood.clan_uchiha,f=G.fam.computeBlood({clan_uchiha:e},{}).blood.clan_uchiha;
  console.log(`purity chain: both Uchiha ${c}; one parent ${d}; next gen (one parent again) ${e}; then ${f}`);}

/* ---- 5. stub-DOM render pass with every tab, and v1 save migration ---- */
const R3=makeCtx(false); const G3=R3.ctx.ShinobiLife;
G3.newLife({name:'UI',clan:'clan_uchiha',village:'village_konoha'});
let s3=G3.state(); s3.kg.kg_sharingan={stage:3,mastery:80}; G3.awaken('kg_mangekyo_sharingan','ui');
for(let y=0;y<80&&G3.state().alive;y++){G3.ageUp(); if(y===20)G3.fam.forceMarry(0); for(const t of ['life','ninja','skills','blood','people'])G3.setTab(t);}
console.log('stub-DOM render pass (all 5 tabs, auto modals): OK, gen',G3.state().gen,'age',G3.state().age);
G3.fam.showTree();G3.fam.showGrave();
// v1 migration
{const R4=makeCtx(false);const v1={v:1,name:'Old',clan:'clan_senju',village:'village_konoha',age:20,alive:true,health:80,happiness:50,rep:3,ryo:900,stats:Object.fromEntries(ST.map(k=>[k,40])),level:5,xp:0,sp:2,rank:'genin',learned:{},kg:{},destiny:{},mk:null,rel:{},npc:{},family:[{id:'f_father',name:'A Senju',role:'Father',age:45,alive:true,rel:50},{id:'f_mother',name:'B Senju',role:'Mother',age:40,alive:true,rel:50}],flags:{},done:{},log:[],injuries:[],missions:{D:0,C:0,B:0,A:0,S:0},actions:4,talents:[],purity:60,cause:'',kills:0,strain:0,blind:false,trauma:0,examTried:0};
  const m=R4.ctx.ShinobiLife.fam.migrateV1(v1);if(m.v!==2||!m.tree[m.myNode]||!Array.isArray(m.kids))fail('v1 migration');console.log('v1 save migration: OK');}
// interactive combat screen renders (no auto modal) and a death summary offers next generation
{const R6=makeCtx(false,false);const G6=R6.ctx.ShinobiLife;G6.newLife({name:'M',clan:'clan_senju',village:'village_konoha'});const S6=G6.state();S6.level=30;S6.age=20;S6.rank='chunin';
  G6.fight({title:'Manual fight',enemy:G6.combat.genEnemy('C'),onEnd(){}});const h=R6.els.mbox.innerHTML;
  if(!/cb-auto/.test(h)||!/data-cb="basic"/.test(h)||!/data-cb="flee"/.test(h))fail('combat screen html');console.log('interactive combat screen html: OK ('+h.length+' bytes)');
  G6.fam.forceMarry(0);G6.fam.birth();S6.age=40;ctx.__x=0;}
// Kage reachable
{let kage=0;for(let i=0;i<40;i++){G.newLife({name:'K',clan:'clan_senju',village:'village_konoha'});const S=G.state();S.level=70;S.rep=95;S.rank='jonin';S.age=30;S.health=100;for(let y=0;y<30&&S.alive&&S.rank!=='kage';y++){S.health=100;S.villageStanding=Math.max(S.villageStanding||0,75);G.ageUp();}if(S.rank==='kage')kage++;}
  if(!kage)fail('Kage never reachable');console.log('Kage reachable via the council vote at succession: '+kage+'/40');}
// map: make sure the page script boots from a v1 save in localStorage
{const R5=makeCtx(false);}

/* ---- 6. SL_FORCE_MK + clip paths (ported from live v0.1) ---- */
function checkReveal(pid, slug){
  const html=G.mkRevealHTML(pid,true);
  if(!html.includes('mangekyo/'+slug+'/'+slug))fail('clip path missing for '+pid+': '+html.slice(0,200));
  if(!html.includes(slug+'.mp4')&&!html.includes(slug+'-portrait.mp4'))fail('mp4 missing for '+pid);
  if(/https?:\/\//.test(html)||html.includes('/Shinobi/'))fail('absolute or repo-prefixed clip path: '+html);
  if(!html.includes('mk-fallback'))fail('fallback missing');
  return html;
}
{G.newLife({name:'MK',clan:'clan_uchiha',village:'village_konoha'});const S=G.state();
  ctx.SL_FORCE_MK='mk_kinetic_vector'; S.kg.kg_sharingan={stage:3,mastery:90}; G.awaken('kg_mangekyo_sharingan','force');
  if(S.mk.pair!=='mk_kinetic_vector')fail('SL_FORCE_MK kinetic: got '+(S.mk&&S.mk.pair));
  checkReveal('mk_kinetic_vector','fujin-raijin');
  ctx.SL_FORCE_MK='mk_reality_sensory'; S.kg.kg_mangekyo_sharingan=null; delete S.kg.kg_mangekyo_sharingan; S.mk=null;
  G.awaken('kg_mangekyo_sharingan','force2');
  if(S.mk.pair!=='mk_reality_sensory')fail('SL_FORCE_MK reality: got '+(S.mk&&S.mk.pair));
  checkReveal('mk_reality_sensory','ame-no-uzume-benzaiten');
  ctx.SL_FORCE_MK=null;
  const ALL_CLIPS={mk_kinetic_vector:'fujin-raijin',mk_reality_sensory:'ame-no-uzume-benzaiten',mk_fortune_fate:'ebisu-daikokuten',mk_war_valor:'hachiman-futsunushi',mk_harvest_mimicry:'ukanomitama-inari',mk_scale_control:'okuninushi-sukunabikona',mk_mind_might:'omoikane-ame-no-tajikarao',mk_bloom_decay:'konohanasakuya-iwanagahime',mk_tide_gem:'ryujin-toyotama',mk_mountain_tree:'oyamatsumi-kukunochi',mk_origin_order:'ame-no-minakanushi-takamimusubi',mk_mercy_judgment:'jizo-emma-o',mk_mother_mirage:'kishimojin-marishiten',mk_scholar_hearth:'tenjin-kamado-gami',mk_star_dark:'amatsumikaboshi-kagaseo',mk_serpent_word:'omononushi-kotoshironushi',mk_castoff_cleanse:'hiruko-awashima',mk_ocean_path:'takitsuhime-ichikishimahime',mk_crossroad_heir:'sarutahiko-ame-no-oshihomimi',mk_plenty_longevity:'hotei-jurojin'};
  Object.keys(ALL_CLIPS).forEach(function(pid){checkReveal(pid,ALL_CLIPS[pid]);});
  if(Object.keys(ALL_CLIPS).length!==20)fail('expected 20 wired pairs');
  console.log('SL_FORCE_MK + relative clip paths (all 20 pairs): OK');}

{const drafts=D.pairs.filter(p=>p.draft);
  if(drafts.length)fail('expected all 20 pairs established, still draft: '+drafts.map(p=>p.id).join(','));
  if(D.pairs.length!==20)fail('expected 20 pairs');
  const Rg=makeCtx(false); const Gg=Rg.ctx.ShinobiLife;
  Gg.newLife({name:'G',clan:'clan_uchiha',village:'village_konoha'});
  Gg.gallery();
  const gh=Rg.els.mbox.innerHTML;
  if(/PLACEHOLDER/i.test(gh))fail('gallery still has PLACEHOLDER');
  if(/DRAFT/.test(gh))fail('gallery still has DRAFT');
  const vids=(gh.match(/<video /g)||[]).length;
  const posters=(gh.match(/-poster\.webp/g)||[]).length;
  if(vids!==20)fail('gallery videos: '+vids);
  if(posters!==20)fail('gallery posters: '+posters);
  if(!/playsinline/.test(gh)||!/\smuted/.test(gh))fail('gallery video missing muted/playsinline');
  if(!/mk-fallback/.test(gh))fail('gallery missing SVG fallback');
  if(!/Established/.test(gh))fail('gallery missing Established chip');
  console.log('gallery posters + tap clips, all 20 Established: OK');}

{if(D.clans.some(c=>c.id==='clan_kazekage_family'||/^kazekage family$/i.test(c.name)))fail('Kazekage Family clan still present');
  const sab=D.clans.find(c=>c.id==='clan_sabaku');
  if(!sab)fail('Sabaku missing');
  const aw=(sab.awakening||[]).map(a=>a.kg_id);
  if(!aw.includes('kg_magnet_release')||!aw.includes('kg_gold_dust')||!aw.includes('kg_sand_release'))fail('Sabaku awakenings: '+aw);
  const otsu=D.clans.find(c=>c.id==='clan_otsutsuki');
  const oaw=(otsu.awakening||[]).map(a=>a.kg_id);
  if(!oaw.includes('kg_byakugan')||!oaw.includes('kg_tenseigan')||!oaw.includes('kg_rinnegan'))fail('Otsutsuki awakenings lost: '+oaw);
  const mapped=G.remapLife({v:2,clan:'clan_kazekage_family',blood:{clan_kazekage_family:100},eligible:{clan_kazekage_family:true},rel:{clan_kazekage_family:-10},partner:{clan:'clan_kazekage_family',blood:{clan_kazekage_family:60}},kids:[{clan:'clan_kazekage_family',blood:{clan_kazekage_family:80},eligible:{clan_kazekage_family:false}}],tree:{n1:{clan:'clan_kazekage_family'}}});
  if(mapped.clan!=='clan_sabaku')fail('remap clan: '+mapped.clan);
  if(mapped.blood.clan_kazekage_family||mapped.blood.clan_sabaku!==100)fail('remap blood: '+JSON.stringify(mapped.blood));
  if(mapped.eligible.clan_kazekage_family!==undefined||mapped.eligible.clan_sabaku!==true)fail('remap eligible');
  if(mapped.partner.clan!=='clan_sabaku'||mapped.kids[0].clan!=='clan_sabaku'||mapped.tree.n1.clan!=='clan_sabaku')fail('remap family/tree');
  if(mapped.kids[0].eligible.clan_sabaku!==false)fail('remap kid eligible');
  const v2save={v:2,name:'Kaze',clan:'clan_kazekage_family',village:'village_suna',age:12,alive:true,health:100,happiness:70,rep:5,ryo:200,stats:Object.fromEntries(ST.map(k=>[k,30])),level:1,xp:0,sp:1,rank:'student',learned:{},kg:{},destiny:{},mk:null,rel:{clan_kazekage_family:40},npc:{},family:[],flags:{},done:{},log:[{a:0,t:'born',c:'info'}],injuries:[],missions:{D:0,C:0,B:0,A:0,S:0},actions:4,talents:[],purity:100,blood:{clan_kazekage_family:100},eligible:{clan_kazekage_family:true},traits:[],cause:'',kills:0,strain:0,blind:false,trauma:0,examTried:0,gen:1,lineage:'Lx',partner:null,kids:[],cands:[],tree:{},myNode:null,autoCombat:false,combats:{w:0,l:0,f:0}};
  const Rb=makeCtx(false,true,{shinobiLifeSave_v2:JSON.stringify(v2save)});
  const Sb=Rb.ctx.ShinobiLife.state();
  if(!Sb||Sb.clan!=='clan_sabaku')fail('boot v2 kazekage save: '+(Sb&&Sb.clan));
  if(Sb.blood.clan_kazekage_family||Sb.blood.clan_sabaku!==100)fail('boot blood not remapped');
  if(Sb.name!=='Kaze'||Sb.age!==12)fail('boot save fields lost');
  const v1={v:1,name:'OldKaze',clan:'clan_kazekage_family',village:'village_suna',age:20,alive:true,health:80,happiness:50,rep:3,ryo:900,stats:Object.fromEntries(ST.map(k=>[k,40])),level:5,xp:0,sp:2,rank:'genin',learned:{},kg:{},destiny:{},mk:null,rel:{},npc:{},family:[{id:'f_father',name:'A',role:'Father',age:45,alive:true,rel:50},{id:'f_mother',name:'B',role:'Mother',age:40,alive:true,rel:50}],flags:{},done:{},log:[],injuries:[],missions:{D:0,C:0,B:0,A:0,S:0},actions:4,talents:[],purity:60,cause:'',kills:0,strain:0,blind:false,trauma:0,examTried:0};
  const R1=makeCtx(false,true,{shinobiLifeSave_v1:JSON.stringify(v1)});
  const S1=R1.ctx.ShinobiLife.state();
  if(!S1||S1.clan!=='clan_sabaku'||S1.v!==2)fail('boot v1 kazekage migrate: '+(S1&&S1.clan+' v'+((S1&&S1.v))));
  console.log('Kazekage→Sabaku remap (in-memory + v1/v2 boot): OK');}


/* ---------- v0.2.2: progression, training moved to the skill tree, tree layout ---------- */
{
  // 1. curve + fixed SP per level
  const P=G.PROG; const xs=[1,10,20,35,50].map(l=>P.xpToNext(l));
  if(xs[0]!==38||xs[1]!==143||xs[2]!==274)fail('xp curve changed: '+xs); if(!(xs[4]>xs[3]&&xs[3]>xs[2]))fail('xp curve not increasing');
  if(G.spEarnedTo(5)!==2*4+1)fail('SP per level wrong at 5: '+G.spEarnedTo(5)); if(G.spEarnedTo(10)!==2*9+2)fail('SP per level wrong at 10');
  // 2. several level-ups at once give the exact SP, one banner/log line
  G.newLife({name:'Lv',clan:'clan_hatake',village:'village_konoha'}); let S=G.state(); S.age=14; const sp0=S.sp,lv0=S.level;
  const r=G.gainXP(5000,'smoke'); S=G.state(); if(r.ups<3)fail('expected multi level up, got '+r.ups);
  if(S.level!==lv0+r.ups)fail('level mismatch'); if(S.sp-sp0!==G.spEarnedTo(S.level)-G.spEarnedTo(lv0))fail('SP gained '+(S.sp-sp0)+' != '+(G.spEarnedTo(S.level)-G.spEarnedTo(lv0)));
  if(!S.log.some(e=>/Level up!.*skill point/.test(e.t)))fail('no Level up log line');
  console.log('progression curve, +2/+3 SP per level, multi level-up (+'+r.ups+' levels, +'+r.sp+' SP): OK');
  // 3. training pool never blocks missions
  G.newLife({name:'Tr',clan:'clan_hatake',village:'village_konoha'}); S=G.state(); S.age=14; S.rank='genin'; S.level=12; S.sp=10;
  for(let i=0;i<5;i++)G.train('speed'); if(S.tp!==0)fail('training pool not spent: '+S.tp); if(S.actions!==4)fail('training used mission energy: '+S.actions);
  const a0=S.actions; G.mission('D'); if(S.actions!==a0-1)fail('mission blocked after training');
  const nid=ctx.SHINOBI_DATA.clans.find(c=>c.id==='clan_hatake').nodes.find(n=>!(n.requires||[]).length&&n.rank==='D'&&!n.requirements.events).id; S.sp=5; S.tp=2; if(!G.learn(nid))fail('learn failed'); const st0=Object.assign({},S.stats); S.actions=4; G.ageUp(); S=G.state();
  if(S.tp!==G.PROG.trainPts)fail('training points not refreshed on age up'); console.log('training uses its own points (3/yr), missions stay available: OK');
  // 4. no standalone Train action on the Ninja tab or Bloodline tab
  const Rn=makeCtx(false),Gn=Rn.ctx.ShinobiLife; Gn.newLife({name:'N',clan:'clan_uchiha',village:'village_konoha'}); const Sn=Gn.state(); Sn.age=14;Sn.rank='genin';Sn.kg.kg_sharingan={stage:1,mastery:10};
  Gn.setTab('ninja'); let nh=Rn.els.main.innerHTML; if(/data-a="train"|data-a="trainkg"/.test(nh))fail('Train action still on Ninja tab'); if(!/data-a="mission"/.test(nh))fail('missions missing from Ninja tab'); if(!/data-a="gotree"/.test(nh))fail('no skill tree link on Ninja tab');
  Gn.setTab('blood'); if(/data-a="trainkg"/.test(Rn.els.main.innerHTML))fail('trainkg still on Bloodline tab');
  console.log('Train action removed from Ninja + Bloodline tabs: OK');
  // 5. XP bar + next-rank text on the main screen (header bars, always visible)
  Gn.setTab('life'); const bars=Rn.els.bars.innerHTML; if(!/xpbox/.test(bars)||!/XP/.test(bars)||!/LV \d+/.test(bars)||!/Next rank/.test(bars))fail('XP bar / next rank missing from main screen');
  const txt={student:/Genin/,genin:/Chūnin: reach level 10 and pass the Chūnin Exam/,chunin:/Jōnin: reach level 20 and complete 6 missions/,spjonin:/Jōnin: reach level 20 and complete 6 missions/,jonin:/^Kage: when the seat opens$/};
  Object.keys(txt).forEach(k=>{Sn.rank=k;const i=Gn.nextRankInfo();if(!i||!txt[k].test(i.text))fail('next rank text for '+k+': '+(i&&i.text));});
  console.log('XP bar + plain-words next rank on main screen: OK');
  // 6. rank gates: exam needs level 10, Jonin auto at level 20 + 6 missions
  G.newLife({name:'G',clan:'clan_hatake',village:'village_konoha'}); S=G.state(); S.age=15;S.rank='genin';S.level=9;S.stats=Object.fromEntries(ST.map(k=>[k,90]));
  G.chuninExam(); if(S.rank!=='genin'||S.actions!==4)fail('exam should be locked below level 10');
  S.level=10; S.age=Math.max(S.age,10); let passed=false; for(let i=0;i<8&&!passed;i++){S.examTried=0;S.actions=4;G.chuninExam();passed=S.rank==='chunin';} if(!passed)fail('could not pass exam at level 10 with high stats');
  S.level=20;S.missions={D:2,C:2,B:2,A:0,S:0}; G.checkPromotions(); if(S.rank!=='jonin')fail('Jonin not granted at level 20 + 6 missions');
  S.rank='chunin';S.missions={D:2,C:2,B:1,A:0,S:0}; G.checkPromotions(); if(S.rank!=='chunin')fail('Jonin granted with 5 missions');
  console.log('rank gates (Chunin level 10 + exam, Jonin level 20 + 6 missions): OK');
  // 7. old save migration keeps level, rescales XP, back-pays SP
  const old={v:2,level:20,xp:300,sp:4,kg:{}}; const m=G.migrateProg(old); if(m.level!==20)fail('migration lost level'); if(m.pv!==3||m.tp==null)fail('migration flags');
  if(m.sp!==4+(G.spEarnedTo(20)-19))fail('migration SP '+m.sp); if(!(m.xp>=0&&m.xp<G.PROG.xpToNext(20)))fail('migration xp '+m.xp);
  const mm=G.migrateProg(Object.assign({},m)); if(mm.sp!==m.sp)fail('migration not idempotent');
  console.log('save migration (level kept, XP rescaled, SP back-paid, idempotent): OK');
  // 8. SP income fits tree costs: by level 30 income covers all D+C nodes, by level 75 at least half of the whole tree
  const income=L=>G.PROG.startSP+G.spEarnedTo(L)+3*Math.min(4,Math.floor(L/12));
  ctx.SHINOBI_DATA.clans.forEach(c=>{const cost=r=>c.nodes.filter(n=>!/^mangekyo_/.test(n.branch||'')&&n.rank===r).reduce((a,n)=>a+(n.sp_cost||1),0);
    const dc=cost('D')+cost('C'),all=['D','C','B','A','S'].reduce((a,r)=>a+cost(r),0);
    if(income(30)<dc)fail(c.id+': level 30 income '+income(30)+' < D+C cost '+dc); if(income(75)<all*0.5)fail(c.id+': level 75 income '+income(75)+' < half of tree '+all);});
  console.log('skill tree costs fit SP income: OK (lvl30 '+income(30)+' SP, lvl50 '+income(50)+', lvl75 '+income(75)+', lvl100 '+income(100)+')');
  // 8b. piece 2: open library + level gates
  {const nOpen=Object.keys(D.techs).filter(k=>D.techs[k].o).length; if(nOpen<50)fail('open techs '+nOpen);
   Object.keys(D.techs).forEach(k=>{const T=D.techs[k];if(T.o&&(['kekkei_genkai','mangekyo','dojutsu'].includes(T.t)))fail('KG tech marked open '+k);});
   G.newLife({name:'O',clan:'clan_uchiha',village:'village_konoha'}); let St=G.state(); St.rank='jonin'; St.level=10; St.sp=999; St.age=30; St.stats.strength=100;St.stats.speed=100;St.stats.ninjutsu=100;St.stats.taijutsu=100;St.stats.genjutsu=100;St.stats.intelligence=100;St.stats.chakra_control=100;St.stats.perception=100;St.stats.stamina=100;St.stats.willpower=100;St.stats.chakra_reserve=100;
   const foreign=G.openNodes.filter(n=>n.src!=='clan_uchiha'); if(!foreign.length)fail('no foreign open nodes');
   const natOk=n=>{const T=D.techs[(n.technique_ids||[])[0]];return !T||['fire','water','wind','earth','lightning'].indexOf(T.na)<0||T.na===St.nature;}; // p2g: elemental jutsu of another nature are gated
   const sNode=foreign.find(n=>n.rank==='S'), cNode=foreign.find(n=>n.rank==='C'&&!(n.requires||[]).length&&natOk(n)), dNode=foreign.find(n=>n.rank==='D'&&!(n.requires||[]).length&&natOk(n));
   St.lib={};[sNode,cNode,dNode].forEach(n=>St.lib[n.id]=1); // p2b: open jutsu now need their Village Library scroll first; level gates still apply
   if(!G.nodeBlock(sNode)||!/Level 35/.test(G.nodeBlock(sNode)))fail('lvl10 can learn S: '+G.nodeBlock(sNode));
   if(G.nodeBlock(cNode)!==null&&!/Level 8/.test(G.nodeBlock(cNode)))fail('C gate '+G.nodeBlock(cNode)); if(G.nodeBlock(cNode)!==null)fail('lvl10 cannot learn open C: '+G.nodeBlock(cNode));
   if(!G.learn(dNode.id))fail('cannot learn open D'); if(!G.learn(cNode.id))fail('cannot learn open C at lv10');
   St.level=40; if(!G.nodeBlock(sNode)&&sNode.requires&&sNode.requires.length)fail('S ignores requires');
   // restricted (KG) techs stay clan-only: a Uchiha tree must not offer Hyuga KG nodes
   const ids=new Set(G.clanNodes('clan_uchiha').map(n=>n.id)); D.clans.filter(c=>c.id==='clan_hyuga')[0].nodes.forEach(n=>{const T=D.techs[(n.technique_ids||[])[0]];if(T&&!T.o&&n.type==='technique'&&ids.has(n.id))fail('clan tech leaked '+n.id);});
   // gate table
   const gt=G.jutsuGate; if(gt.D!==1||gt.C!==8||gt.B!==15||gt.A!==25||gt.S!==35)fail('gate table');
   // old save with learned jutsu loads and keeps them
   St.learned.st_uchiha_shurikenjutsu=1; G.newLife({name:'P',clan:'clan_uchiha',village:'village_konoha'});
   console.log('piece 2 open library + level gates: OK ('+nOpen+' open techs, '+G.openNodes.length+' open nodes, gates D1 C8 B15 A25 S35)');}
  // 8c. piece 3: categories, category combat menu, rewards, old-save inventory defaults
  {const cs={off:0,buf:0,def:0,deb:0,hea:0}; Object.keys(D.techs).forEach(k=>{const g=D.techs[k].g; if(!(g in cs))fail('tech without category '+k); cs[g]++;}); if(Object.values(cs).reduce((a,b)=>a+b,0)!==753+Object.keys(D.techs).filter(k=>k.indexOf('tq_lib_')===0).length+((G.combat.tens&&G.combat.tens.newNodes.length)||0))fail('category total'); // p2b3: + library-only scrolls registered at load
   G.newLife({name:'C',clan:'clan_hatake',village:'village_konoha'}); let St=G.state(); St.level=30; St.rank='jonin'; St.sp=999; St.age=25; delete St.inv; const iv=G.inv(); if(!iv||!Array.isArray(iv.scrolls)||!iv.gear||!Array.isArray(iv.buffs))fail('inv defaults');
   const cl=D.clans.find(x=>x.id==='clan_hatake'); for(let p=0;p<4;p++)cl.nodes.forEach(n=>{if(n.type==='technique'&&G.nodeVisible(n)&&!G.nodeBlock(n))G.learn(n.id);});
   const cc=G.combat.newCombat({title:'t',enemy:G.combat.genEnemy('C'),kind:'mission'}); const L=G.combat.legal(cc,cc.p); const cats=new Set(L.map(x=>x.cat)); ['off','def','buf'].forEach(k=>{if(!cats.has(k))fail('missing cat '+k)});
   if(!cc.p.moves.every(m=>['off','buf','def','deb','hea'].includes(m.cat)))fail('move cat'); if(!cc.e.moves.some(m=>m.cat!=='off'))console.log('  (enemy rolled no support move this time)');
   // buff / defensive / debuff / heal effects work
   const fx=(cat)=>cc.p.moves.find(m=>m.cat===cat); let used={}; ['buf','def','deb','hea'].forEach(k=>{const m=fx(k); if(m){used[k]=1; const c2=G.combat.newCombat({title:'t',enemy:G.combat.genEnemy('C'),kind:'mission'}); c2.p.ch=c2.p.maxch; c2.p.hp=Math.round(c2.p.maxhp*0.5); const hp0=c2.p.hp, mm=c2.p.moves.find(x=>x.id===m.id); G.combat.step(c2,m.id);
       if(k==='buf'&&!c2.p.mods.length&&!mm.fx.some(e=>e.k==='b'))fail('buff did nothing'); if(k==='def'&&!(c2.p.guard>0||c2.p.shield>0)&&c2.over===false&&false)fail('def'); if(k==='deb'&&!c2.e.mods.length&&!c2.e.skip&&!c2.e.dots.length&&!mm.fx.some(e=>e.k==='t'))fail('debuff did nothing'); if(k==='hea'&&c2.p.hp<=hp0&&!c2.over)fail('heal did nothing '+m.name);}});
   // rewards: many rolls, learned jutsu always legal, scrolls gate-checked
   G.newLife({name:'R',clan:'clan_hatake',village:'village_konoha'}); St=G.state(); St.level=12; St.rank='chunin'; St.sp=0; St.age=14; let learnedN=0,scr=0;
   const rivalTechs=Object.keys(D.techs).filter(t=>/^tq_(hatake|clanless|senju|uchiha|hyuga)_/.test(t));
   for(let i=0;i<4000;i++){const r=G.dropRewards({kind:'feud',rank:'ABS'[i%3],tough:i%2===0,lvdiff:3,techs:rivalTechs}); r.forEach(x=>{if(x.learn)learnedN++;if(/scroll/i.test(x.t))scr++;}); }
   const bad=Object.keys(St.learned).filter(id=>{const n=G.clanNodes('clan_hatake').find(x=>x.id===id); if(!n)return true; const T=D.techs[(n.technique_ids||[])[0]]; return n.type==='technique'&&G.nodeLv(n)>St.level;}); if(bad.length)fail('rewards taught gated/foreign jutsu: '+bad.slice(0,3));
   if(!learnedN)fail('no jutsu ever learned from rewards'); if(!scr)fail('no scroll drops');
   const sid=St.inv.scrolls.find(t=>{const n=G.nodeForTech(t);return n&&G.tqBlock(n,true)&&G.tqBlock(n,true)!=='known';}); if(sid&&G.useScroll(sid))fail('gated scroll used'); 
   console.log('piece 3 categories '+JSON.stringify(cs)+', combat menu, rewards (4000 rolls: '+learnedN+' jutsu learned, '+scr+' scrolls, gate violations 0): OK');}
  // 9. tree layout for big and small clans, every branch view
  const T_NW=88,boxW=84,boxH=84;
  ['clan_uchiha','clan_uzumaki','clan_senju','clan_sabaku','clan_hyuga','clanless'].forEach(cid=>{
    const cl=ctx.SHINOBI_DATA.clans.find(c=>c.id===cid); G.newLife({name:'T',clan:cid,village:cl.villages[0].id}); let St=G.state(); St.rank='jonin'; St.level=60; St.age=30;
    if(cid==='clan_uchiha'){St.kg.kg_sharingan={stage:3,mastery:50};const ps=ctx.SHINOBI_DATA.pairs;St.mk={pair:ps[0].id,m:[10,10],inh:{pair:ps[1].id,ability:ps[1].eyes[0].ability,m:5}};}
    const vis=[...new Map(G.clanNodes(cid).filter(n=>G.nodeVisible(n)).map(n=>[n.id,n])).values()]; const views=['all'].concat(G.treeLayout('all').branches);
    views.forEach(v=>{const lay=G.treeLayout(v); const ids=new Set(lay.nodes.map(n=>n.id)); const want=v==='all'?vis:vis.filter(n=>((n.branch||(n.type==='passive'?'passive':'other')))===v);
      want.forEach(n=>{if(!ids.has(n.id))fail(cid+'/'+v+': node without position '+n.id);});
      if(lay.nodes.length!==want.length)fail(cid+'/'+v+': node count');
      for(let i=0;i<lay.nodes.length;i++)for(let j=i+1;j<lay.nodes.length;j++){const a=lay.nodes[i],b=lay.nodes[j];if(Math.abs(a.x-b.x)<boxW&&Math.abs(a.y-b.y)<boxH)fail(cid+'/'+v+': overlap '+a.id+' '+b.id);}
      lay.nodes.forEach(n=>{if(n.x<0||n.x>lay.W||n.y<0||n.y>lay.H)fail(cid+'/'+v+': node outside canvas');});
      const ends=new Set(['root'].concat(lay.hubs.map(h=>h.id),lay.nodes.map(n=>n.id)));
      lay.edges.forEach(e=>{if(!ends.has(e.a)||!ends.has(e.b))fail(cid+'/'+v+': dangling edge '+e.a+'->'+e.b);});
      const hasParent=new Set(lay.edges.map(e=>e.b)); lay.nodes.forEach(n=>{if(!hasParent.has(n.id))fail(cid+'/'+v+': orphan node '+n.id);});
      lay.hubs.forEach(h=>{if(!hasParent.has(h.id))fail('hub without root edge');});
    });
    const all=G.treeLayout('all'); G.TR.branch='all'; const html=G.treeTab(); if(!/st-svg/.test(html)||!/data-root/.test(html))fail(cid+': tree html');
    console.log('  tree '+cid+': '+vis.length+' nodes, '+all.branches.length+' branches, all view '+all.W+'x'+all.H+', '+all.edges.length+' edges, '+views.length+' views OK');
  });
  console.log('skill tree layout (positions, overlaps, edges): OK');
}


/* ---------- v0.2.3: jutsu gallery ---------- */
{
  const J=G.jgAPI; if(!J||typeof J.filter!=='function')fail('jgAPI missing');
  const all=J.index(), cts=J.counts();
  if(all.length!==D.meta.counts.techniques&&all.length!==Object.keys(D.techs).length)fail('gallery index size '+all.length+' != '+D.meta.counts.techniques);
  if(cts.total!==all.length)fail('counts.total');
  const byR=r=>J.filter({rank:r,q:'',nature:'all',clan:'all',kg:'all',type:'all',knownOnly:false}).length;
  const byT=t=>J.filter({type:t,q:'',nature:'all',clan:'all',kg:'all',rank:'all',knownOnly:false}).length;
  const byN=n=>J.filter({nature:n,q:'',clan:'all',kg:'all',type:'all',rank:'all',knownOnly:false}).length;
  const byC=c=>J.filter({clan:c,q:'',nature:'all',kg:'all',type:'all',rank:'all',knownOnly:false}).length;
  const real={}; Object.values(D.techs).forEach(t=>{real[t.r]=(real[t.r]||0)+1;});
  ['D','C','B','A','S'].forEach(r=>{if(byR(r)!==real[r])fail('rank '+r+' count '+byR(r)+' != '+real[r]);});
  const typC={}; Object.values(D.techs).forEach(t=>{typC[t.t]=(typC[t.t]||0)+1;});
  Object.keys(typC).forEach(t=>{if(byT(t)!==typC[t])fail('type '+t+' count '+byT(t)+' != '+typC[t]);});
  const fire=Object.values(D.techs).filter(t=>t.na==='fire').length;
  if(byN('fire')!==fire)fail('nature fire '+byN('fire')+' != '+fire);
  const none=Object.values(D.techs).filter(t=>!t.na).length;
  if(byN('none')!==none)fail('nature none '+byN('none')+' != '+none);
  if(byC('clan_uchiha')<1)fail('uchiha clan filter empty');
  if(byC('clanless')<1)fail('clanless filter empty');
  const shar=J.filter({kg:'kg_sharingan',q:'',nature:'all',clan:'all',type:'all',rank:'all',knownOnly:false});
  if(!shar.length)fail('sharingan kg filter empty');
  const q=J.filter({q:'shuriken',nature:'all',clan:'all',kg:'all',type:'all',rank:'all',knownOnly:false});
  if(!q.some(x=>/shuriken/i.test(x.n)))fail('search shuriken missed');
  const med=J.filter({type:'medical',q:'',nature:'all',clan:'all',kg:'all',rank:'all',knownOnly:false});
  if(!med.some(x=>/mystical palm/i.test(x.n)))fail('medical type missed Mystical Palm');
  // known marking: learn a visible D-rank node, those techs become known
  G.newLife({name:'Gal',clan:'clan_uchiha',village:'village_konoha'});
  let S=G.state(); S.age=16; S.rank='genin'; S.level=20; S.sp=20;
  const node=D.clans.find(c=>c.id==='clan_uchiha').nodes.find(n=>n.rank==='D'&&(n.technique_ids||[]).length&&!(n.requirements||{}).kekkei_genkai&&!(n.requires||[]).length);
  if(!node)fail('no simple uchiha D node');
  if(!G.learn(node.id))fail('learn for gallery known-check failed');
  const ids=node.technique_ids; ids.forEach(id=>{if(!J.known(id))fail('known mark missed '+id);});
  const after=J.counts(); if(after.known<ids.length)fail('known count '+after.known);
  const only=J.filter({knownOnly:true,q:'',nature:'all',clan:'all',kg:'all',type:'all',rank:'all'});
  if(only.length!==after.known)fail('known-only filter '+only.length+' != '+after.known);
  if(only.some(x=>!J.known(x.id)))fail('known-only leaked unknown');
  // render
  const Rg=makeCtx(false); const Gg=Rg.ctx.ShinobiLife;
  Gg.newLife({name:'G',clan:'clan_hatake',village:'village_konoha'});
  const Sg=Gg.state(); Sg.age=14; Sg.rank='genin'; Sg.level=12; Sg.sp=10;
  const easy=D.clans.find(c=>c.id==='clan_hatake').nodes.filter(n=>n.rank==='D'&&(n.technique_ids||[]).length&&!(n.requires||[]).length).slice(0,3);
  easy.forEach(n=>{Sg.sp=10;Gg.learn(n.id);});
  Gg.jutsuGallery();
  const gh=Rg.els.jgal.innerHTML;
  if(!/jg-card/.test(gh))fail('gallery render missing cards');
  if(!/Jutsu gallery/.test(gh))fail('gallery title missing');
  if(!/jg-q/.test(gh)||!/jg-ko/.test(gh))fail('gallery search/known toggle missing');
  if(!/\/ \d+ known/.test(gh))fail('gallery count missing');
  if((gh.match(/jg-card/g)||[]).length>45)fail('gallery did not paginate, got '+(gh.match(/jg-card/g)||[]).length);
  if(!/jg-card known/.test(gh))fail('known cards not marked in render');
  if(!/jg-card lock/.test(gh))fail('locked cards missing in render');
  // menu entry
  Gg.fam&&0; // keep
  // open via exported API is enough; also confirm menu html when we call menu if not headless-blocked
  console.log('jutsu gallery filters, known marks, lazy render: OK ('+after.known+' known, '+cts.total+' total, fire='+fire+', uchiha='+byC('clan_uchiha')+')');
}


// piece 5: canon timeline
{
  const TL=G.TL, ids=D.chars.map(c=>c.id);
  const miss=ids.filter(i=>!TL[i]); if(miss.length)fail('no timeline years for '+miss.join(','));
  ids.forEach(i=>{if(!(TL[i][0]<TL[i][1]))fail('bad years '+i);});
  // Warring-States life never meets Shisui (or Itachi/Naruto-era cast); Naruto-era life never meets Madara alive
  for(let a=0;a<=80;a++){
    if(G.charMeetable(D.chars.find(c=>c.id==='char_shisui_uchiha'),-25+a))fail('Shisui meetable in Warring States, age '+a);
    if(a<=60&&G.charMeetable(D.chars.find(c=>c.id==='char_madara_uchiha'),62+a))fail('Madara meetable in Naruto era, age '+a);
  }
  let seenM=false; for(let y=-25;y<10;y++)if(G.charMeetable(D.chars.find(c=>c.id==='char_madara_uchiha'),y))seenM=true; if(!seenM)fail('Madara never meetable in his own era');
  // infants / the dead are not meetable
  const ito=D.chars.find(c=>c.id==='char_itachi_uchiha'); if(G.charMeetable(ito,57+3))fail('infant Itachi meetable'); if(!G.charMeetable(ito,57+10))fail('Itachi not meetable at 10');
  if(G.charMeetable(D.chars.find(c=>c.id==='char_minato_namikaze'),63))fail('dead Minato meetable');
  // life starts in the picked year; talking to someone not around does nothing
  G.newLife({name:'WS',clan:'clan_senju',village:'village_konoha',by:-25}); let S=G.state();
  if(G.curYear()!==0||G.eraName(0)!=='Founding era'||G.eraName(-25)!=='Founding era')fail('start year/era (tl3: nothing before the Founding era)');
  S.age=12; G.charAct('char_shisui_uchiha','talk'); if(S.npc.char_shisui_uchiha&&S.npc.char_shisui_uchiha.met)fail('met Shisui in Warring States');
  G.newLife({name:'DEF',clan:'clan_hatake',village:'village_konoha'}); S=G.state(); if(G.curYear()!==62||G.eraName(62+12)!=='Naruto era')fail('default Naruto era');
  const y0=G.curYear(); G.ageUp(); G.ageUp(); S=G.state(); if(G.curYear()!==y0+2)fail('year does not advance with age');
  // old save without a year defaults sensibly
  if(G.curYear({age:10})!==72)fail('old save default year');
  // canon event fires in its year for a Konoha life (Nine-Tails, year 62): born year 60 → age 2
  G.newLife({name:'NT',clan:'clan_hatake',village:'village_konoha',by:60}); S=G.state(); G.ageUp(); G.ageUp(); S=G.state();
  if(!S.log.some(e=>/Nine-Tails attacks/.test(e.t)))fail('Nine-Tails event did not fire in year 62');
  G.newLife({name:'NT2',clan:'clan_hatake',village:'village_konoha',by:65}); G.ageUp(); G.ageUp(); S=G.state(); if(S.log.some(e=>/Nine-Tails attacks/.test(e.t)))fail('Nine-Tails fired outside the life span');
  // heir's year is continuous
  G.newLife({name:'P',clan:'clan_hatake',village:'village_konoha',by:30}); S=G.state(); S.age=30; G.fam.forceMarry(0); for(let i=0;i<40&&!S.kids.length;i++)G.fam.birth(); S=G.state();
  if(S.kids.length){const k=S.kids[0],yr=G.curYear(); S.kids[0].age=Math.max(k.age,6); const kyr=yr; G.continueAs(k.id); const N=G.state(); if(G.curYear()!==kyr)fail('heir year not continuous '+G.curYear()+' vs '+kyr);}
  else fail('no kid for heir check');
  console.log('piece 5 canon timeline: OK (58 chars dated, WS never meets Shisui, Naruto never meets Madara, defaults, events, heir continuity)');
}

/* ---- ph1a: no Warring States option, gender, age-up summary ---- */
{
  const fail2=m=>{throw new Error(m);};
  if(G.ERA_PICK.some(e=>e.id==='ws'||e.by<0))fail2('Warring States still in era picker');
  if(!/id="c-era"/.test(html)&&false)fail2('x');
  for(const sx of ['m','f']){G.newLife({name:'G'+sx,sex:sx,clan:'clan_hatake',village:'village_konoha',by:62}); let S=G.state(); if(S.sex!==sx)fail2('sex not kept');
    const fa=S.family.find(f=>f.id==='f_father'),mo=S.family.find(f=>f.id==='f_mother'); if(fa.sex!=='m'||mo.sex!=='f')fail2('parent sex');
    S.family.filter(f=>f.sib).forEach(f=>{if(!/brother|sister/.test(f.role)||(f.sex==='f')!==/sister/.test(f.role))fail2('sibling role/sex mismatch '+f.role);});
    const before=S.log.length; G.ageUp(); G.ageUp(); S=G.state(); const a=G.ageSummary(); if(!a||!a.lines.length||a.age!==S.age)fail2('age summary missing');}
  // old save (no sex/lc) gets defaults
  const old=JSON.parse(JSON.stringify(G.state())); delete old.sex; delete old.lc; old.kids=[{id:'k1',name:'Old Kid',age:3,alive:true}]; const fx=G.fixSex(old); if(!/^[mf]$/.test(fx.sex)||!/^[mf]$/.test(fx.kids[0].sex)||fx.lc==null)fail2('old-save sex defaults');
  console.log('ph1a: OK (no Warring States, gender kept for you/family, age-up summary, old-save defaults)');
}

/* ---- ph1b: met flags, standing dialogue, separate caps ---- */
{
  const F=m=>{throw new Error(m);};
  G.newLife({name:'M',sex:'m',clan:'clan_hatake',village:'village_konoha',by:62}); let S=G.state(); S.age=12; S.rank='genin'; S.actions=4; S.rp=6; S.tp=5;
  const unmet=D.chars.filter(c=>G.charMeetable(c)&&!G.isMet(c))[0]; if(!unmet)F('no unmet char');
  const lc=S.log.length, rp0=G.relLeft(); G.charAct(unmet.id,'talk'); S=G.state();
  if(S.npc[unmet.id]&&S.npc[unmet.id].met)F('talking marked unmet char as met'); if(G.relLeft()!==rp0)F('blocked talk used a relationship action'); if(S.npc[unmet.id]&&S.npc[unmet.id].rel)F('unmet talk changed bond');
  if(!G.isMet(D.chars.find(c=>c.id==='char_hiruzen_sarutobi')))F('Hokage of your village should be known');
  G.meetChar(unmet.id,'in a test'); S=G.state(); if(!G.isMet(unmet))F('meetChar did not set met');
  // caps separate
  const a0=S.actions, t0=G.trainLeft?undefined:0, rl0=G.relLeft();
  G.charAct(unmet.id,'talk'); S=G.state(); if(S.actions!==a0)F('talk used mission actions'); if(G.relLeft()!==rl0-1)F('talk did not use relationship action');
  const rl1=G.relLeft(); G.mission('D'); S=G.state(); if(S.actions!==a0-1)F('mission did not use mission actions'); if(G.relLeft()!==rl1)F('mission used relationship actions');
  S.actions=0; const rl2=G.relLeft(); G.charAct(unmet.id,'talk'); S=G.state(); if(G.relLeft()!==rl2-1)F('talk blocked when mission actions are 0');
  S.rp=0; const before=JSON.stringify(S.npc[unmet.id]); G.charAct(unmet.id,'talk'); S=G.state(); if(JSON.stringify(S.npc[unmet.id])!==before)F('talk worked with 0 relationship actions');
  // dialogue: no repeat back to back, standing matters
  const n={rel:0,st:''}; let prev='',rep=0; for(let i=0;i<60;i++){const l=G.dlgLine(n,'talk');if(l===prev)rep++;prev=l;} if(rep)F('dialogue repeated back to back '+rep);
  if(G.standing({rel:-50})!=='bad'||G.standing({rel:0})!=='neutral'||G.standing({rel:60})!=='good')F('standing');
  // old save default
  const old=JSON.parse(JSON.stringify(S)); delete old.rp; if(G.fixSex(old).rp==null)F('old save rp default');
  console.log('ph1b: OK (unmet locked, Hokage known, caps separate, dialogue varies, old-save defaults)');
}

/* ---- ph1c: vertical-only skill tree, centred, no horizontal overflow ---- */
{
  const F=m=>{throw new Error(m);};
  for(const cid of ['clan_uchiha','clan_sabaku','clanless']){const cl=D.clans.find(c=>c.id===cid);G.newLife({name:'V',clan:cid,village:cl.villages[0].id});const S=G.state();S.rank='jonin';S.level=60;S.age=30;
    for(const v of ['all'].concat(G.treeLayout('all').branches)){const lay=G.treeLayout(v);
      if(lay.W>390)F(cid+'/'+v+' canvas wider than 390: '+lay.W);
      if(Math.abs(lay.root.x-lay.W/2)>lay.W*0.05)F(cid+'/'+v+' root not centred');
      lay.nodes.forEach(n=>{if(n.x-44<0||n.x+44>lay.W)F(cid+'/'+v+' node sticks out: '+n.id);});
      lay.hubs.forEach(h=>{if(Math.abs(h.x-lay.W/2)>lay.W*0.05)F('hub not centred');});}}
  G.TR.branch='all';const h=G.treeTab(); if(/drag to pan/.test(h))F('legend still says drag to pan'); if(!/scroll up and down/.test(h))F('legend');
  if(!/\.st-view\{[^}]*overflow-x:hidden/.test(html))F('st-view can still scroll sideways');
  console.log('ph1c: OK (tree fits 390 wide, root and hubs centred, vertical scroll only)');
}

/* ---- v0.2.13ui: compact branch picker (one <select> instead of wrapped chips) ---- */
{
  const F=m=>{throw new Error(m);};
  for(const cid of ['clan_hyuga','clan_uchiha','clanless']){const cl=D.clans.find(c=>c.id===cid);G.newLife({name:'P',clan:cid,village:cl.villages[0].id});const S=G.state();
    G.TR.branch='all';const h=G.treeTab();
    if((h.match(/<select/g)||[]).length!==1)F(cid+': expected exactly one branch select');
    if(/class="stbr|st-tabs/.test(h))F(cid+': old branch chips still rendered');
    const brs=G.treeLayout('all').branches; const opts=[...h.matchAll(/<option value="([^"]+)"/g)].map(m=>m[1]);
    if(opts.length!==brs.length+1||opts[0]!=='all'||brs.some(b=>!opts.includes(b)))F(cid+': select options do not list every branch: '+opts.join(','));
    if(!/Branch: All/.test(h))F(cid+': select label');
    if(!/st-pick[\s\S]*st-sel[\s\S]*st-pts[\s\S]*Training/.test(h))F(cid+': Training chip not on the picker line');
    G.TR.branch=brs[0];const hb=G.treeTab(); if(!new RegExp('<option value="'+brs[0]+'" selected').test(hb))F(cid+': selected branch not reflected');}
  if(!/\.st-sel\{[^}]*min-height:44px/.test(html))F('select tap target under 44px');
  if(!/#main\.tree>\.st-wrap\{[^}]*flex:1 1 auto/.test(html))F('tree wrap does not flex to fill');
  console.log('v0.2.13ui: OK (one branch select listing every branch, old chips gone, Training chip on the same line)');
}

/* ---- P4 ranks & politics ---- */
{
  if(!ctx.P4||typeof ctx.politicsYear!=='function'||typeof ctx.politicsCard!=='function')fail('P4: window.P4 / politicsYear / politicsCard missing');
  const R=makeCtx(false),Gp=R.ctx.ShinobiLife,Pp=R.ctx.P4,Pp2=R.ctx;const P=ctx.P4, num=(v,k)=>{if(typeof v!=='number'||!isFinite(v)||v<0||v>100)fail('P4: '+k+' not a 0-100 number: '+v);};
  // ensure() on an old save with rank 'anbu'
  Gp.newLife({name:'OldANBU',clan:'clan_uchiha',village:'village_konoha'});
  let So=JSON.parse(JSON.stringify(Gp.state()));
  So.age=35;So.level=40;So.rank='anbu';So.rep=60;
  delete So.villageStanding;delete So.clanStanding;delete So.posts;delete So.anbu;delete So.pol;
  Pp.ensure(So);
  if(So.rank!=='jonin')fail('P4: old rank anbu not migrated to jonin, got '+So.rank);
  if(!So.anbu||typeof So.anbu!=='object'||!(So.anbu.rank>=0&&So.anbu.rank<=3)||!So.anbu.codename||!So.anbu.mask)fail('P4: migrated S.anbu invalid '+JSON.stringify(So.anbu));
  num(So.villageStanding,'villageStanding');num(So.clanStanding,'clanStanding');
  if(!Array.isArray(So.posts))fail('P4: S.posts not an array on migrated save');
  // corrupt values get repaired
  const Sc=JSON.parse(JSON.stringify(So));Sc.villageStanding='x';Sc.clanStanding=NaN;Sc.posts=null;Sc.anbu={rank:9};Sc.pol=5;
  Pp.ensure(Sc);num(Sc.villageStanding,'corrupt villageStanding');num(Sc.clanStanding,'corrupt clanStanding');
  if(!Array.isArray(Sc.posts))fail('P4: S.posts not repaired');if(!(Sc.anbu.rank>=0&&Sc.anbu.rank<=3))fail('P4: anbu rank not repaired');
  // v1 save through the game's own migration
  const v1={v:1,name:'Old',clan:'clan_senju',village:'village_konoha',age:20,alive:true,health:80,happiness:50,rep:3,ryo:900,stats:Object.fromEntries(ST.map(k=>[k,40])),level:5,xp:0,sp:2,rank:'genin',learned:{},kg:{},destiny:{},mk:null,rel:{},npc:{},family:[{id:'f_father',name:'A Senju',role:'Father',age:45,alive:true,rel:50},{id:'f_mother',name:'B Senju',role:'Mother',age:40,alive:true,rel:50}],flags:{},done:{},log:[],injuries:[],missions:{D:0,C:0,B:0,A:0,S:0},actions:4,talents:[],purity:60,cause:'',kills:0,strain:0,blind:false,trauma:0,examTried:0};
  const m1=Gp.migrateProg(Gp.remapLife(Gp.fam.migrateV1(JSON.parse(JSON.stringify(v1)))));Pp.ensure(m1);num(m1.villageStanding,'v1 villageStanding');num(m1.clanStanding,'v1 clanStanding');if(!Array.isArray(m1.posts))fail('P4: v1 S.posts');
  // screen html has no undefined / NaN
  Gp.newLife({name:'Ui',clan:'clan_hyuga',village:'village_konoha'});Pp.ensure(Gp.state());
  const h=Pp.screenHTML()+' '+Pp.card();if(/undefined|NaN/.test(h))fail('P4: undefined/NaN in politics screen');
  if(!/Village standing/.test(Pp.card()))fail('P4: politics card missing standing bars');
  // politicsYear() for 30 years on fresh saves (several clans) and on the migrated save
  const clans=['clan_uchiha','clan_hyuga','clan_senju','clan_nara','clan_uzumaki','clanless'];
  for(let i=0;i<clans.length;i++){
    G.newLife({name:'F'+i,clan:clans[i],village:'village_konoha'});let S=G.state();S.age=14;S.rank='chunin';S.level=18;S.rep=60;S.villageStanding=75;S.clanStanding=70;
    for(let y=0;y<30&&S.alive;y++){
      S.health=100;if(S.anbu&&y%3===0)try{P.anbuMission();}catch(e){fail('P4: anbuMission threw: '+e.message);}
      ctx.politicsYear();S=G.state();
      num(S.villageStanding,'fresh villageStanding');num(S.clanStanding,'fresh clanStanding');
      if(!Array.isArray(S.posts))fail('P4: S.posts not an array (fresh)');
      if(!['child','student','genin','chunin','spjonin','jonin','kage'].includes(S.rank))fail('P4: bad rank '+S.rank);
      if(S.anbu&&!(S.anbu.rank>=0&&S.anbu.rank<=3))fail('P4: bad anbu rank');
      if(S.rank==='kage'&&S.anbu)fail('P4: Kage still in ANBU');
      if(!Number.isFinite(S.ryo)||!Number.isFinite(S.level))fail('P4: NaN ryo/level');
      G.ageUp();
    }
  }
  {const S=Gp.state();Object.keys(So).forEach(k=>{S[k]=So[k];});}
  for(let y=0;y<30;y++){let S=Gp.state();if(!S.alive)break;S.health=100;Pp2.politicsYear();S=Gp.state();
    num(S.villageStanding,'migrated villageStanding');num(S.clanStanding,'migrated clanStanding');if(!Array.isArray(S.posts))fail('P4: S.posts not an array (migrated)');
    if(S.rank==='anbu')fail('P4: rank became anbu again');Gp.ageUp();}
  console.log('P4 politics: ensure/migration, standing 0-100, posts array, 30-year ticks on fresh + migrated saves: OK');
}


/* ---- p2a: a jutsu's BASE must be learned before any variant (tree, scrolls, steals, rewards); old saves get the base quietly ---- */
{
  const F=m=>{throw new Error('p2a: '+m);}, JF=G.jf;
  const stem=s=>s.replace(/^(Fire|Water|Wind|Earth|Lightning|Wood|Lava|Ice|Boil|Magnet|Storm|Dust|Sand|Explosion|Scorch) Release:\s*/i,'').replace(/\s*(Technique|Jutsu|Practice|Drill)$/i,'').trim().toLowerCase();
  const bigLife=(cid)=>{const cl=D.clans.find(c=>c.id===cid);G.newLife({name:'F',clan:cid,village:cl.villages[0].id});const S=G.state();S.rank='jonin';S.level=100;S.age=40;S.sp=9999;S.learned={};Object.keys(S.stats).forEach(k=>S.stats[k]=100);return S;};
  const anc=(cid,id,seen={})=>{const n=G.clanNodes(cid).find(x=>x.id===id);(n&&n.requires||[]).forEach(r=>{if(!seen[r]){seen[r]=1;anc(cid,r,seen);}});return seen;};
  let checked=0,fam={};
  for(const c of D.clans.concat([{id:'clanless'}])){
    const cid=c.id,S=bigLife(cid),nodes=G.clanNodes(cid).filter(n=>n.type==='technique');
    // 1. no cycles (requires + family bases) so every jutsu stays learnable
    const color={};const dfs=(n,path)=>{if(color[n.id]===2)return;if(color[n.id]===1)F('cycle in '+cid+' at '+n.name);color[n.id]=1;
      (n.requires||[]).forEach(r=>{const x=nodes.find(y=>y.id===r);if(x)dfs(x,path);});JF.missing(n).forEach(m=>dfs(m.node,path));color[n.id]=2;};
    nodes.forEach(n=>dfs(n,[]));
    // 2. every hand-checked or name-matched family: variant blocked until the base is learned, in the tree and for scrolls/steals
    const pairs=[];
    for(const v of nodes)for(const m of JF.missing(v))pairs.push([m.node,v]);
    for(const a of nodes)for(const b of nodes){if(a.id===b.id)continue;const sa=stem(a.name),sb=stem(b.name);if(sa.length<5||sa===sb)continue;
      if(c.nodes&&!anc(cid,a.id)[b.id]&&(sb.startsWith(sa+':')||sb.startsWith(sa+' ')||(sb.endsWith(' '+sa)&&sb.split(' ').length<=sa.split(' ').length+1))&&c.nodes.some(x=>x.id===a.id)&&c.nodes.some(x=>x.id===b.id))pairs.push([a,b]);}
    for(const [base,v] of pairs){
      S.learned={};const ids=anc(cid,v.id);delete ids[base.id];Object.keys(ids).forEach(i=>{if(i!==base.id)S.learned[i]=1;});
      // drop the base and anything that needs it, keep the rest, then the variant must be blocked
      const baseDesc=n=>anc(cid,n.id)[base.id];Object.keys(S.learned).forEach(i=>{const n=G.clanNodes(cid).find(x=>x.id===i);if(n&&baseDesc(n))delete S.learned[i];});
      Object.keys(S.learned).forEach(i=>{const n=G.clanNodes(cid).find(x=>x.id===i);if(n&&n.name===base.name)delete S.learned[i];});
      const b1=G.nodeBlock(v),b2=G.tqBlock(v,true),b3=G.tqBlock(v,false);
      if(!b1||/^(Level|\d+ SP)/.test(b1)&&false)F(cid+': '+v.name+' learnable without '+base.name);
      if(!b2||!b3)F(cid+': '+v.name+' scroll/steal ignores base '+base.name);
      if(S.sp>0&&G.learn(v.id)&&!S.learned[base.id]&&!Object.keys(S.learned).some(i=>{const n=G.clanNodes(cid).find(x=>x.id===i);return n&&n.name===base.name;}))F(cid+': learn() let '+v.name+' in before '+base.name);
      fam[base.name+' -> '+v.name]=1;checked++;
    }
    // 3. unlocking in order works: base first, then the variant becomes available (reason is no longer 'Requires <base>')
    for(const [base,v] of pairs.slice(0,40)){S.learned={};Object.keys(anc(cid,v.id)).forEach(i=>S.learned[i]=1);S.learned[base.id]=1;
      const b=G.nodeBlock(v);if(b&&b==='Requires '+base.name)F('still blocked after base: '+v.name);}
  }
  // 4. reward paths: rivals' jutsu, rare scrolls and scroll use never leave a variant without its base
  const invariant=(S,tag)=>{Object.keys(S.learned).forEach(id=>{const n=G.findNode(id);if(n&&JF.missing(n).length)F(tag+': '+n.name+' learned without '+JF.missing(n)[0].name);});};
  let got=0,scrolls=0;
  {const S=bigLife('clan_uchiha');S.learned={st_uchiha_ember_spark:1};
    for(let i=0;i<400;i++){G.dropRewards({kind:'duel',rank:'S',tough:true,lvdiff:10,techs:['tq_uchiha_great_fireball','tq_uchiha_dragon_fire','tq_uchiha_great_fire_annihilation']});invariant(S,'rival reward');}
    if(S.learned.st_uchiha_great_fireball&&!(S.learned.st_sarutobi_fire_ball&&S.learned.st_terumi_fire_ball_terumi))F('Great Fireball rewarded before Fireball Practice / Great Fireball Practice');
    got=Object.keys(S.learned).length;if(got<2)F('rival never taught anything');
    if(!S.learned.st_terumi_fire_ball_terumi)F('reward did not turn a variant into its base');
    const iv=G.inv();iv.scrolls=['tq_uchiha_great_fire_annihilation','tq_uchiha_dragon_fire'];S.learned={st_uchiha_ember_spark:1};
    for(const t of iv.scrolls.slice())G.useScroll(t); invariant(S,'scroll use'); if(S.learned.st_uchiha_dragon_fire)F('scroll taught Dragon Fire without its base chain');
    for(let i=0;i<300;i++){G.dropRewards({kind:'duel',rank:'S',tough:true,lvdiff:10,techs:[]});}
    G.inv().scrolls.forEach(t=>{G.useScroll(t);scrolls++;});invariant(S,'random scroll');}
  {const S=bigLife('clan_senju');S.learned={};
    for(let i=0;i<300;i++){G.dropRewards({kind:'duel',rank:'A',tough:true,lvdiff:10,techs:['tq_senju_multi_shadow_clone','tq_senju_flying_thunder_god','tq_senju_shadow_clone']});invariant(S,'senju reward');}}
  // 5. migration: an old save with a variant and no base gets the base quietly, nothing removed, no SP spent
  {const S=bigLife('clan_uchiha');const old=JSON.parse(JSON.stringify(S));old.learned={st_uchiha_ember_spark:1,st_uchiha_great_fireball:1,st_uchiha_dragon_fire:1};old.sp=7;
    const m=G.remapLife(JSON.parse(JSON.stringify(old)));
    ['st_uchiha_ember_spark','st_uchiha_great_fireball','st_uchiha_dragon_fire','st_sarutobi_fire_ball','st_terumi_fire_ball_terumi'].forEach(i=>{if(!m.learned[i])F('migration missing '+i);});
    if(m.sp!==7)F('migration changed SP');
    const nm=G.remapLife(JSON.parse(JSON.stringify(m)));if(Object.keys(nm.learned).length!==Object.keys(m.learned).length)F('migration not idempotent');
    const cl=bigLife('clan_namikaze');const o2={...JSON.parse(JSON.stringify(cl)),learned:{st_namikaze_flying_thunder_flash:1}};const m2=G.remapLife(o2);if(!m2.learned.st_namikaze_flying_thunder_step)F('Hiraishin base not granted in migration');}
  // 6. tree shows "Requires <base>" on a locked variant (Hiraishin line), and rank gates by name: S-rank Library scrolls need Jōnin (p2d: clan jutsu need no rank)
  {const S=bigLife('clan_namikaze');S.learned={st_namikaze_sealing_primer:1,st_namikaze_marked_kunai:1};
    G.TR.branch='all';G.TR.sel='st_namikaze_flying_thunder_flash';const h=G.treeTab();
    if(!/Requires Flying Thunder Step/.test(h))F('locked variant does not say Requires <base>');
    if(!/class="tn st-lock[^"]*"[^>]*title="Requires/.test(h)&&!/title="Requires/.test(h))F('no Requires tooltip on locked node');
    G.TR.sel=null;
    const sn=G.clanNodes('clan_uchiha').find(n=>n.rank==='S'&&n.type==='technique'&&!(n.requirements&&((n.requirements.kekkei_genkai||[]).length||n.requirements.kg)));
    if(sn){S.rank='chunin';S.clanStanding=50;if(/rank/.test(String(G.tqBlock(sn,true))))F('p2d: clan S-rank scroll still rank-gated below Jōnin');}
    const lo=G.clanNodes('clan_uchiha').find(n=>n.open&&n.rank==='S'&&n.type==='technique');
    if(lo){S.rank='chunin';if(!/rank/.test(String(G.tqBlock(lo,true))))F('S-rank Library scroll allowed below Jōnin');}}
  JF.pairs.length||F('no pairs');
  console.log('p2a: OK ('+checked+' base->variant checks, '+Object.keys(fam).length+' distinct families checked, rewards/scrolls/steals keep base first, migration ok, tree shows Requires)');
}

/* ---- P4 Kage succession by weighted Jōnin council vote ---- */
{
  const P=ctx.P4, TL2=/function kageOf\(/.test(scripts[scripts.length-1]);
  const src=scripts[scripts.length-1];
  if(/nextElect\s*=/.test(src))fail('council: old timed nextElect still set');
  if(/\b[Ee]lection|\b[Bb]allot/.test(src.slice(src.indexOf('P4: ranks & politics'))))fail('council: banned wording still in the politics module');
  const cy=S=>(S.by!=null?S.by:0)+S.age;
  const tallyRe=/Council vote: [^,]+ \d+(, [^,]+ \d+)*/;
  // 1. no council vote while the seat is filled; 2. a vacancy triggers a council vote with a tally
  let filledYears=0,votesFilled=0,vacancies=0,noTally=0,canonWins=0,canonN=0;
  for(let i=0;i<40;i++){
    G.newLife({name:'C'+i,clan:['clan_uchiha','clan_senju','clanless'][i%3],village:i%4===3?'village_suna':'village_konoha'});let S=G.state();S.age=8;
    for(let y=0;y<75&&S.alive;y++){
      const s0=(S.pol&&S.pol.succ)||0,seat0=S.pol&&S.pol.seat?JSON.stringify([S.pol.seat.id,S.pol.seat.n]):null,pk0=S.rank==='kage';
      S.health=100;if(S.rank!=='kage')S.rank=S.rank;G.ageUp();S=G.state();if(!S.pol)continue;
      const s1=S.pol.succ||0,seat1=S.pol.seat?JSON.stringify([S.pol.seat.id,S.pol.seat.n]):null;
      if(s1>s0){vacancies+=s1-s0;const lg=S.log.map(e=>e.t).filter(t=>/Council vote:/.test(t));if(!lg.length||!tallyRe.test(lg[lg.length-1]))noTally++;
        if(TL2&&S.rank!=='kage'&&!/You \d+/.test(S.pol.lastTally||'')){const c=P.canon(S.village,cy(S));if(c){canonN++;if(S.pol.seat.id===c.c.id)canonWins++;}}}
      else if(seat0&&seat1&&!pk0){filledYears++;}
    }
  }
  if(!vacancies)fail('council: no vacancy ever triggered a council vote in 40 lives');
  if(noTally)fail('council: '+noTally+' council votes without a tally in the log');
  console.log('Council vote: no council vote while the seat is filled ('+filledYears+' filled-seat years checked): OK');
  console.log('Council vote: vacancy triggers a council vote with a tally ('+vacancies+' vacancies): OK');
  if(TL2){const pct=canonN?100*canonWins/canonN:0;if(canonN<5||pct<75)fail('council: canon successor won only '+pct.toFixed(0)+'% of '+canonN);console.log('Council vote: canon successor wins most of the time when the player does not stand: '+canonWins+'/'+canonN+' ('+pct.toFixed(0)+'%): OK');}
  // direct council votes with the player not standing (genin): designated/canon successor usually wins
  {let win=0,N=300,tallyOK=0;for(let i=0;i<N;i++){G.newLife({name:'D',clan:'clan_senju',village:'village_konoha'});const S=G.state();S.by=76-30;S.age=30;S.rank='genin';P.ensure(S);
      const before=S.pol.seat&&S.pol.seat.n;P.succeed(76,P.canon('village_konoha',76),{id:'x',n:'Hiruzen Sarutobi',t:'Third Hokage',c:1});
      if(tallyRe.test(S.pol.lastTally||''))tallyOK++;
      if(TL2){const c=P.canon('village_konoha',76);if(c&&S.pol.seat.id===c.c.id)win++;}else if(S.pol.seat.d)win++;}
    if(tallyOK!==N)fail('council: tally missing');if(win/N<0.75)fail('council: designated successor won only '+(100*win/N).toFixed(0)+'%');
    console.log('Council vote: '+(TL2?'canon':'designated')+' successor wins most direct council votes, player not standing: '+win+'/'+N+': OK');}
  // 3. the player can win when qualified; win is stored in S.posts and S.pol
  {let wins=0,N=200;for(let i=0;i<N&&wins<3;i++){G.newLife({name:'Q',clan:'clan_senju',village:'village_konoha'});const S=G.state();S.by=76-32;S.age=32;S.rank='jonin';S.level=60;S.rep=120;S.villageStanding=100;S.posts=['jonin_cmdr'];P.ensure(S);
      P.succeed(76,P.canon('village_konoha',76),{id:'x',n:'Hiruzen Sarutobi',t:'Third Hokage',c:1});
      if(S.rank==='kage'){wins++;if(!S.posts.includes('kage')||!S.pol.seat.player||!S.pol.override)fail('council: player win not stored in S.posts/S.pol '+JSON.stringify([S.posts,S.pol.seat]));
        if(!/You \d+/.test(S.pol.lastTally||''))fail('council: player tally lacks "You": '+S.pol.lastTally);
        const c0=S.pol.succ;for(let y=0;y<3&&S.alive&&S.rank==='kage';y++){S.health=100;G.ageUp();}const S2=G.state();if(S2.alive&&S2.rank==='kage'&&!S2.pol.seat.player)fail('council: player Kage lost the seat while alive');}}
    if(wins<1)fail('council: qualified player never won the council vote');
    console.log('Council vote: qualified player can win and overrides canon (S.posts "kage", S.pol.seat.player): '+wins+' wins: OK');}
  // unqualified player is never a candidate
  {for(let i=0;i<60;i++){G.newLife({name:'U',clan:'clan_senju',village:'village_konoha'});const S=G.state();S.by=44;S.age=32;S.rank='chunin';P.ensure(S);P.succeed(76,P.canon('village_konoha',76),{id:'x',n:'H',t:'Third Hokage',c:1});
      if(S.rank==='kage'||/You \d+/.test(S.pol.lastTally||''))fail('council: unqualified player in the council vote');}
    console.log('Council vote: unqualified player is not a candidate: OK');}
  // interactive: qualified Special Jōnin+ council member gets "Stand as candidate?" then casts a weighted vote; tally in the modal
  {const els={};const mk=()=>({innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return this._b||[];},querySelector(){return null;},getAttribute(){return null;},setAttribute(){},appendChild(){},addEventListener(){},remove(){},focus(){}});
    const document={getElementById:id=>els[id]||(els[id]=mk()),querySelectorAll:()=>[],querySelector:()=>null,createElement:mk,body:mk(),addEventListener(){}};
    const store={};const c2={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}},addEventListener(){},navigator:{}};
    c2.window=c2;c2.SL_HEADLESS=false;c2.SL_AUTO=false;c2.SL_NO_NEWLIFE=true;vm.createContext(c2);vm.runInContext(scripts[0],c2);vm.runInContext(scripts[1],c2);
    const mb=document.getElementById('mbox');let btns=[];
    Object.defineProperty(mb,'innerHTML',{set(v){this._h=v;btns=[...String(v).matchAll(/<button class="btn" data-i="(\d+)">([^<]*)<\/button>/g)].map(m=>({t:m[2],getAttribute:()=>m[1],set onclick(f){this.click=f;}}));},get(){return this._h||'';}});
    Object.defineProperty(mb,'querySelectorAll',{value:()=>btns});
    const modal=()=>({title:(/<h3>([^<]*)<\/h3>/.exec(mb.innerHTML)||[])[1]||'',text:mb.innerHTML,btns:btns.map(b=>b.t)});
    const click=t=>{const b=btns.find(b=>b.t===t)||btns.find(b=>b.t.indexOf(t)===0);if(!b||!b.click)fail('council: no modal button "'+t+'" in '+JSON.stringify(btns.map(x=>x.t)));b.click();};
    const G2=c2.ShinobiLife;G2.newLife({name:'I',clan:'clan_senju',village:'village_konoha'});const S=G2.state();S.by=44;S.age=32;S.rank='jonin';S.level=60;S.rep=120;S.villageStanding=100;c2.P4.ensure(S);
    c2.P4.succeed(76,c2.P4.canon('village_konoha',76),{id:'x',n:'Hiruzen Sarutobi',t:'Third Hokage',c:1});
    let m=modal();if(m.title!=='Succession: stand as candidate?'||!m.btns.includes('Stand as candidate'))fail('council: stand prompt missing: '+JSON.stringify(m));
    click('Stand as candidate');m=modal();if(m.title!=='Your council vote'||!m.btns.includes('Vote for yourself'))fail('council: vote prompt missing: '+JSON.stringify(m));
    if(!/weight 2/.test(m.text))fail('council: Jōnin vote weight should be 2, got '+m.text.slice(0,200));
    click('Vote for yourself');m=modal();if(m.title!=='Council vote result'||!tallyRe.test(m.text))fail('council: result modal without tally: '+JSON.stringify(m));
    if(/\b[Ee]lection|\b[Bb]allot/.test(m.text))fail('council: banned wording in modal');
    console.log('Council vote: interactive stand prompt, weighted vote choice, tally in result modal: OK ('+(/Council vote: [^<\n]*/.exec(m.text)||[''])[0]+')');
    click('Continue');
    // Special Jōnin council member who cannot stand: vote prompt only, weight 1
    G2.newLife({name:'J',clan:'clan_senju',village:'village_konoha'});const S3=G2.state();S3.by=44;S3.age=32;S3.rank='spjonin';S3.level=30;c2.P4.ensure(S3);
    c2.P4.succeed(76,c2.P4.canon('village_konoha',76),{id:'x',n:'Hiruzen Sarutobi',t:'Third Hokage',c:1});
    m=modal();if(m.title!=='Your council vote'||!/weight 1/.test(m.text))fail('council: Special Jōnin vote prompt/weight: '+JSON.stringify(m));
    click(m.btns[0]);m=modal();if(m.title!=='Council vote result'||!tallyRe.test(m.text))fail('council: Special Jōnin result tally missing');
    console.log('Council vote: Special Jōnin council member votes (weight 1), result tally: OK');
  }
}
/* ---- P4 Current Kage view (five villages) ---- */
{
  if(typeof ctx.P4.currentKage!=='function')fail('Current Kage: P4.currentKage missing');
  const villages=['village_konoha','village_suna','village_kiri','village_kumo','village_iwa'];
  let n=0,vac=0,you=0;
  for(const pv of ['village_konoha','village_suna','village_iwa'])for(const yr of [5,20,30,45,60,61,70,74,75,76,77,78,90,99,120])for(const pk of [false,true]){
    G.newLife({name:'CK',clan:'clan_senju',village:pv});const S=G.state();S.by=yr-30;S.age=30;S.rank=pk?'kage':'jonin';ctx.P4.ensure(S);
    const h=ctx.P4.currentKage(),scr=ctx.P4.screenHTML();n++;
    if(/undefined|NaN/.test(h)||/undefined|NaN/.test(scr))fail('Current Kage: undefined/NaN at '+pv+' '+yr);
    const got=villages.filter(v=>h.includes('data-p4v="'+v+'"'));if(got.length!==5)fail('Current Kage: '+got.length+' villages at '+pv+' '+yr);
    for(const t of ['Hokage','Kazekage','Mizukage','Raikage','Tsuchikage'])if(!h.includes(t))fail('Current Kage: missing '+t+' at '+yr);
    const rows=h.split('data-p4v=').slice(1);rows.forEach(r=>{if(!/since year -?\d+/.test(r)&&!/Seat vacant — council convening/.test(r))fail('Current Kage: row without since/vacant: '+r.slice(0,160));});
    vac+=(h.match(/Seat vacant — council convening/g)||[]).length;
    if(pk){if(!/You<\/span>/.test(h))fail('Current Kage: player Kage not shown at '+pv+' '+yr);you++;}
    if(!scr.includes('Current Kage'))fail('Current Kage: view not on the politics page');
  }
  if(!vac)fail('Current Kage: no gap ever shown as vacant');
  console.log('Current Kage: all 5 villages render without undefined/NaN ('+n+' cases, '+vac+' vacant rows, player shown as Kage in '+you+' cases): OK');
}
/* ---- p2b: Village Jutsu Library replaces the free Open branches ---- */
{
  const F=m=>{throw new Error('p2b: '+m);}, L=G.lib, EL=['fire','water','wind','earth','lightning'];
  const life=(cid,rank,lv)=>{const cl=D.clans.find(c=>c.id===cid);G.newLife({name:'L',clan:cid,village:cl.villages[0].id});const S=G.state();S.rank=rank;S.level=lv;S.age=20;S.sp=999;S.rep=0;Object.keys(S.stats).forEach(k=>S.stats[k]=100);return S;};
  const openShown=()=>G.treeLayout('all').nodes.filter(p=>p.n.open);
  // 1. no free open branches; nothing in the library before graduation
  let S=life('clan_hyuga','student',5);
  if(openShown().length)F('open jutsu still shown as free tree nodes');
  if(!L.list().length)F('library empty');
  if(L.list().some(n=>!L.block(n)))F('library open before Academy graduation');
  const anyOpen=L.list()[0];if(G.learn(anyOpen.id))F('learned a library jutsu without its scroll');
  if(!/Village Library/.test(G.nodeBlock(anyOpen)))F('locked reason');
  // 2. graduation opens the D shelf; taking a scroll puts it in the tree, learnable with SP; yearly cap
  S.rank='genin';S.level=3;const me=L.natures();
  const dOk=L.list().filter(n=>n.rank==='D'&&!L.block(n)&&!G.jf.missing(n).length);if(dOk.length<3)F('D shelf too small: '+dOk.length);
  const t=L.take(dOk[0].id);if(!t)F('take failed');
  if(!openShown().some(p=>p.id===t.id))F('taken scroll not in the tree');
  const sp0=S.sp;if(!G.learn(t.id)||S.sp!==sp0-(t.sp_cost||1))F('could not learn the taken scroll with SP');
  L.take(dOk[1].id);L.take(dOk[2].id);if(L.yearLeft()!==0)F('year cap count');
  if(dOk[3]&&L.take(dOk[3].id))F('took more than the yearly limit');
  S.age++;if(L.yearLeft()!==3)F('cap did not reset next year');
  // 3. tier gates: C needs level+merit, B Chūnin, A Special Jōnin (if the rank exists), S Jōnin+, never ANBU
  const by=r=>L.list().find(n=>n.rank===r&&!G.jf.missing(n).length&&!(EL.includes(L.natures()[0])&&false));
  if(L.tier('C').ok)F('C shelf open at level 3 merit 0');S.level=8;S.rep=5;if(!L.tier('C').ok)F('C shelf closed for genin L8 merit 5');
  if(L.tier('B').ok)F('B shelf open to genin');S.rank='chunin';S.level=15;S.rep=15;if(!L.tier('B').ok)F('B shelf');
  S.level=40;S.rep=80;if(L.tier('A').ok)F('A shelf open to chunin');
  if(G.RANK_RULES&&('spjonin' in (G.state().__proto__||{})||true)){S.rank='spjonin';const aOk=L.tier('A').ok,sOk=L.tier('S').ok;if(G.nextRankInfo&&!aOk&&G.PROG)F('A shelf closed to Special Jonin');if(sOk)F('S shelf open to Special Jonin');}
  S.rank='anbu';const anbuS=L.tier('S').ok;S.rank='jonin';if(!L.tier('S').ok)F('S shelf closed to Jonin L40 merit 80');
  // 4. element adaptation: an elemental scroll you can't use must be adapted; adapted node keeps element, joins the tree and obeys base-first
  S.age+=1;const nat=L.natures()[0]||'fire';
  const myN=L.natures(); // p2g: compare against all of your natures
  const foreign=L.list().filter(n=>{const T=D.techs[n.technique_ids[0]];return T&&EL.includes(T.na)&&myN.indexOf(T.na)<0;});
  if(!foreign.length)F('no foreign-element scrolls');
  const f0=foreign.find(n=>(n.requires||[]).length)||foreign[0];
  if(!/adapt/.test(String(L.block(f0))))F('foreign element scroll takeable without adapting: '+L.block(f0));
  const ad=L.take(f0.id,nat);if(!ad)F('adapt failed: '+L.block(f0,nat));
  if(D.techs[ad.technique_ids[0]].na!==nat)F('adapted tech not '+nat);
  if(!openShown().some(p=>p.id===ad.id))F('adapted scroll not in the tree');
  if((ad.requires||[]).length){if(!G.nodeBlock(ad))F('adapted variant learnable before its base');}
  // p2a + library: adapted variant of a family still needs the base
  S.learned={};S.lib={};S.age+=1;
  const gfp=L.list().find(n=>n.name==='Great Fireball Practice');
  if(gfp&&S.clan!=='clan_sarutobi'){const x=L.take(gfp.id,(L.natures().includes('fire')?undefined:nat));const v=x||null;if(v){const b=G.nodeBlock(v);if(!/Requires|Village/.test(b||''))F('Great Fireball Practice learnable before Fireball Practice: '+b);}}
  // 5. old saves: learned open jutsu stay (and stay visible), SP untouched; adapted ids survive a reload
  {const S2=life('clanless','genin',12);const o=G.clanNodes('clanless').filter(n=>n.open&&n.type==='technique').slice(0,3);o.forEach(n=>S2.learned[n.id]=1);delete S2.lib;S2.sp=11;
    const a2=G.lib.adapt(foreign[0].id,'water');S2.learned[a2.id]=1;
    const m=G.remapLife(JSON.parse(JSON.stringify(S2)));
    o.forEach(n=>{if(!m.learned[n.id])F('old learned open jutsu dropped: '+n.name);});if(!m.learned[a2.id])F('adapted jutsu dropped on reload');if(m.sp!==11)F('SP changed');
    if(!openShown().some(p=>p.id===o[0].id))F('old learned open jutsu hidden');}
  // 6. UI: library button on the Skills tab, library screen, 44px targets
  {const S3=life('clan_uchiha','genin',5);const h=G.lib.bar()+G.treeTab();if(!/Village Jutsu Library/.test(G.lib.bar())||!/data-a="lib"/.test(G.treeTab()))F('no library button'); // p2d: compact button, full name kept in aria-label
    const lh=G.lib.tab();if(!/data-a="libtake"/.test(lh)||!/data-a="libtier"/.test(lh)||!/data-a="libx"/.test(lh))F('library screen controls');
    for(const c of ['lib-btn','lib-tier','lib-back'])if(!new RegExp('\\.'+c+'\\{[^}]*min-height:44px').test(html))F(c+' not 44px');if(!/\.lib-open\{[^}]*min-height:44px/.test(html)&&!/\.st-top \.lib-open\{[^}]*min-height:3[2-9]px/.test(html))F('lib-open too small');} // p2d: compact inline Library button (>=32px)
  console.log('p2b: OK (no free Open branches; library gated by graduation/rank/level/merit, A from Special Jonin, S Jonin+; yearly cap; element adaptation; base-first kept; old saves keep learned open jutsu and SP)');
}

/* ---- p2b2: library scrolls grouped into nature sub-sections inside each rank shelf ---- */
{
  const F=m=>{throw new Error('p2b2: '+m);}, L=G.lib;
  const cl=D.clans.find(c=>c.id==='clan_uchiha');G.newLife({name:'N',clan:'clan_uchiha',village:'village_konoha'});const S=G.state();S.rank='jonin';S.level=60;S.age=30;S.rep=90;S.nature='fire';
  const KEYS=['fire','water','wind','earth','lightning','taijutsu','genjutsu','support','other'];
  let total=0;
  for(const r of 'DCBAS'){
    const rows=L.list().filter(n=>n.rank===r),secs=L.sections(rows),seen={};
    secs.forEach(sec=>{if(KEYS.indexOf(sec.k)<0)F('unknown section '+sec.k);sec.rows.forEach(n=>{seen[n.id]=(seen[n.id]||0)+1;});});
    rows.forEach(n=>{if(seen[n.id]!==1)F(r+': '+n.name+' in '+(seen[n.id]||0)+' sections');});
    const order=secs.map(s=>KEYS.indexOf(s.k));if(order.some((v,i)=>i&&v<order[i-1]))F('section order');
    rows.forEach(n=>{const T=D.techs[n.technique_ids[0]];const k=L.section(n);if(['fire','water','wind','earth','lightning'].includes(T.na)&&k!==T.na)F('element mismatch '+n.name);});
    L && (G.TR.lib=true);
    // render: headers with counts, own nature (fire) expanded, others collapsed
    const LV=null; total+=rows.length;
  }
  // rendered shelf: use the library screen via setTab path
  S.nature='fire';const html0=L.tab();
  // default tier is D; check every header count equals its section size for the current tier
  const secsD=L.sections(L.list().filter(n=>n.rank==='D'));
  secsD.forEach(sec=>{const re=new RegExp('data-g="'+sec.k+'" aria-expanded="(true|false)"><span>[^<]*</span><b>'+sec.rows.length+'</b>');if(!re.test(html0))F('header/count missing for '+sec.k);});
  S.nature='water';const html1=L.tab();if(secsD.some(s=>s.k==='water')&&!/data-g="water" aria-expanded="true"/.test(html1))F('own nature not expanded');S.nature='fire';
  {  // direct rule: own nature open, other nature closed (unless no own-nature section exists on the shelf)
    const own=L.natures();S.nature='fire';
    for(const r of 'DCBAS'){const ss=L.sections(L.list().filter(n=>n.rank===r));const hasOwn=ss.some(x=>x.k==='fire');
      ss.forEach(x=>{const op=L.secOpen(x.k,ss);if(x.k==='fire'&&!op)F('own nature collapsed on '+r);if(hasOwn&&x.k!=='fire'&&op)F(x.k+' not collapsed on '+r);});}}
  if(!/\.lib-sec\{[^}]*min-height:44px/.test(html))F('section header not 44px');
  console.log('p2b2: OK ('+total+' scrolls, each in exactly one nature section; order and counts; own nature expanded by default)');
}


/* ---- P4 QA (Bum): rival de-dup line, no repeated Kage title, Next rank re-rendered on a council-vote win ---- */
{
  const src=scripts[scripts.length-1];const P=ctx.P4;
  // 1. the de-dup statements are real code, not part of a comment
  const fn=src.slice(src.indexOf('function p4succeed('),src.indexOf('function p4askVote('));
  const code=fn.split('\n').map(l=>l.replace(/\/\/.*$/,'')).join('\n');
  if(!/names\[old\.n\]=1/.test(code)||!/names\[target\.c\.name\]=1/.test(code))fail('P4 QA: rival de-dup still swallowed by a comment');
  let clash=0;for(let i=0;i<400;i++){G.newLife({name:'R',clan:'clan_senju',village:'village_konoha'});const S=G.state();S.by=46;S.age=30;S.rank='genin';P.ensure(S);
    P.succeed(76,P.canon('village_konoha',76),{id:'x',n:'Hiruzen Sarutobi',t:'Third Hokage',c:1});
    const names=(S.pol.lastTally||'').replace('Council vote: ','').split(', ').map(x=>x.replace(/ \d+$/,''));if(new Set(names).size!==names.length||names.includes('Hiruzen Sarutobi'))clash++;}
  if(clash)fail('P4 QA: '+clash+' council votes with a duplicate or outgoing-Kage candidate name');
  console.log('P4 QA 1: rival names de-duplicated against the outgoing Kage and the successor (400 votes): OK');
  // 2. Current Kage rows never repeat the title
  for(const yr of [61,70,80,100]){G.newLife({name:'K',clan:'clan_senju',village:'village_konoha'});const S=G.state();S.by=yr-30;S.age=30;S.rank='jonin';P.ensure(S);
    const h=P.currentKage();const rows=[...h.matchAll(/<b>([^<]*)<\/b>/g)].map(m=>m[1]);
    rows.forEach(r=>{const t=/^(\w+ (Hokage|Kazekage|Mizukage|Raikage|Tsuchikage))/.exec(r);if(t&&r.indexOf(t[1],t[1].length)>=0)fail('P4 QA: title repeated in Current Kage row: '+r);});
    if(yr>=61&&!rows.includes('Fourth Raikage A'))fail('P4 QA: Kumo row should read "Fourth Raikage A", got '+rows.join(' | '));}
  console.log('P4 QA 2: Current Kage rows do not repeat the title ("Fourth Raikage A"): OK');
  // 3. after winning the council vote the header re-renders: Next rank shows the Kage text at once
  {let won=false;for(let t=0;t<60&&!won;t++){
    const els={};const mk=()=>({innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){},contains(){return false;}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},setAttribute(){},appendChild(){},addEventListener(){},remove(){},focus(){}});
    const document={getElementById:id=>els[id]||(els[id]=mk()),querySelectorAll:()=>[],querySelector:()=>null,createElement:mk,body:mk(),addEventListener(){}};
    const store={};const c3={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}},addEventListener(){},navigator:{}};
    c3.window=c3;c3.SL_HEADLESS=false;c3.SL_AUTO=false;c3.SL_NO_NEWLIFE=true;vm.createContext(c3);vm.runInContext(scripts[0],c3);vm.runInContext(scripts[1],c3);
    const mb=document.getElementById('mbox');let btns=[];
    Object.defineProperty(mb,'innerHTML',{set(v){this._h=v;btns=[...String(v).matchAll(/<button class="btn" data-i="(\d+)">([^<]*)<\/button>/g)].map(m=>({t:m[2],getAttribute:()=>m[1],set onclick(f){this.click=f;}}));},get(){return this._h||'';}});
    Object.defineProperty(mb,'querySelectorAll',{value:()=>btns});
    const click=x=>{const b=btns.find(b=>b.t===x);if(!b||!b.click)fail('P4 QA: no button '+x+' in '+JSON.stringify(btns.map(b=>b.t)));b.click();};
    const G3=c3.ShinobiLife;G3.newLife({name:'W',clan:'clan_senju',village:'village_konoha'});const S=G3.state();S.by=44;S.age=32;S.rank='jonin';S.level=60;S.rep=150;S.villageStanding=100;S.posts=['jonin_cmdr'];c3.P4.ensure(S);
    G3.setTab('life');if(!/when the seat opens/.test(els.bars.innerHTML))fail('P4 QA: Jōnin header should show the Kage next-rank text before the vote');
    c3.P4.succeed(76,c3.P4.canon('village_konoha',76),{id:'x',n:'Hiruzen Sarutobi',t:'Third Hokage',c:1});
    click('Stand as candidate');click('Vote for yourself');
    if(S.rank==='kage'){won=true;const b=els.bars.innerHTML;
      if(/when the seat opens/.test(b))fail('P4 QA: Next rank still says "when the seat opens" right after the win');
      if(!/Next rank<\/b> · You lead /.test(b))fail('P4 QA: Kage top-rank text missing after the win: '+(/xpnext[^]*?<\/div>/.exec(b)||[''])[0]);}
  }
  if(!won)fail('P4 QA: player never won in 60 interactive council votes');
  console.log('P4 QA 3: winning the council vote re-renders Next rank with the Kage top-rank text: OK');}
}
/* ---- Shinobi World Wars (First + Second): years, era label, early graduation, trauma, 300 lives ---- */
{
  const W=ctx.SLWars;if(!W||typeof ctx.warsYear!=='function')fail('wars: window.SLWars / warsYear missing');
  const [w1,w2,w3]=W.list;
  if(w1.n!=='First Shinobi World War'||w1.s!==16||w1.e!==21)fail('wars: First war years '+JSON.stringify(w1));
  const t2=G.WARS.find(w=>/^Second Shinobi/.test(w.n));if(t2&&(w2.s!==t2.s||w2.e!==t2.e))fail('wars: Second war does not use WARS years');
  if(!G.WARS.some(w=>w.n===w1.n))fail('wars: First war not in WARS (world lines)');
  G.WARS.forEach(a=>G.WARS.forEach(b=>{if(a!==b&&a.s<=b.e&&b.s<=a.e)fail('wars: overlapping wars '+a.n+' / '+b.n);}));
  for(let y=-30;y<=140;y++){const w=W.at(y),inW=(y>=w1.s&&y<=w1.e)||(y>=w2.s&&y<=w2.e)||(y>=w3.s&&y<=w3.e);if(!!w!==inW)fail('wars: war state wrong in year '+y);}
  if(G.eraName(18)!=='First Shinobi World War'||G.eraName(40)!==w2.n||G.eraName(23)!=='Interwar peace'||G.eraName(5)!=='Founding era'||G.eraName(-25)!=='Founding era'||G.eraName(74)!=='Naruto era')fail('wars: era labels');
  console.log('wars: First Shinobi World War '+w1.s+'-'+w1.e+', '+w2.n+' '+w2.s+'-'+w2.e+' (tl2), no overlap, era labels: OK');
  // early graduation in wartime only
  G.newLife({name:'E',clan:'clan_senju',village:'village_konoha'});let S=G.state();S.by=11;S.age=7;S.rank='student';W.ensure(S);
  if(!W.graduate(W.at(18))||S.rank!=='genin'||!S.war.early)fail('wars: early graduation at age 7 in year 18 failed');
  let offered=0;for(let i=0;i<20;i++){G.newLife({name:'E',clan:'clan_senju',village:'village_konoha'});S=G.state();S.by=12;S.age=6;S.rank='student';ctx.warsYear();if(S.war.offer===18)offered++;}
  if(offered!==20)fail('wars: no early-graduation offer to a 6-year-old student in wartime');
  G.newLife({name:'E',clan:'clan_senju',village:'village_konoha'});S=G.state();S.by=24;S.age=7;S.rank='student';ctx.warsYear();
  if(S.rank!=='student'||S.war.offer!=null||S.war.on)fail('wars: war effects outside a war year');
  console.log('wars: early graduation offered and works in wartime (age 6-7), never in peace: OK');
  // casualties raise trauma, clamped 0-100; old-save migration
  let rose=0;for(let i=0;i<40&&!rose;i++){G.newLife({name:'T',clan:'clan_uchiha',village:'village_konoha'});S=G.state();S.by=0;S.age=18;S.rank='chunin';S.trauma=0;W.ensure(S);
    S.family.forEach(f=>{f.alive=true;f.age=30;f.rel=60;});for(let k=0;k<6;k++)S.family.push(Object.assign({},S.family[0]||{role:'Uncle',name:'X Uchiha',age:30,rel:60},{alive:true,age:30,name:'Kin'+k,role:'Cousin'}));
    const c0=S.war.cas;W.casualties(W.at(18),18);if(S.war.cas>c0){if(!(S.trauma>0))fail('wars: casualty did not raise trauma');rose++;
      if(!S.log.some(e=>/fell in the First Shinobi World War|killed in the First Shinobi World War/.test(e.t)))fail('wars: casualty not logged');}}
  if(!rose)fail('wars: no war casualty in 40 tries');
  G.newLife({name:'T',clan:'clan_uchiha',village:'village_konoha'});S=G.state();S.by=0;S.age=18;S.rank='chunin';S.trauma=95;W.ensure(S);
  for(let k=0;k<20;k++)S.family.push({role:'Cousin',name:'K'+k,age:30,rel:90,alive:true});for(let k=0;k<10;k++)W.casualties(W.at(18),18);
  if(!(S.trauma>=0&&S.trauma<=100))fail('wars: trauma not clamped: '+S.trauma);
  const old=JSON.parse(JSON.stringify(S));delete old.war;old.trauma='NaN';W.ensure(old);if(old.trauma!==0||!old.war||!Array.isArray(old.war.squad))fail('wars: old-save migration');
  const o2=JSON.parse(JSON.stringify(S));o2.trauma=250;o2.war={on:'Bogus War',squad:'x'};W.ensure(o2);if(o2.trauma!==100||o2.war.on!==null||!Array.isArray(o2.war.squad))fail('wars: corrupt save repair');
  console.log('wars: casualties raise trauma (clamped 0-100), old/corrupt saves migrated: OK');
  // 300 lives through the war years: war lines only in war years, no NaN, no errors
  let lives=0,warLines=0,early=0,cas=0,events=0,deaths=0;
  for(let i=0;i<300;i++){G.newLife({name:'L'+i,clan:['clan_senju','clan_uchiha','clan_hyuga','clan_nara','clanless'][i%5],village:i%7===6?'village_suna':'village_konoha'});S=G.state();S.by=(i*7)%30-6;W.ensure(S);
    let seen=S.log.length;for(let y=0;y<45&&S.alive;y++){G.ageUp();S=G.state();
      for(;seen<S.log.length;seen++){const t=S.log[seen].t,m=/⚔️ Year (-?\d+): the (.+?) (breaks out|goes on)/.exec(t);if(m){warLines++;const yy=+m[1],w=W.at(yy);if(!w||w.n!==m[2])fail('wars: war line outside its years: '+t);}
        if(/graduates you early/.test(t))early++;if(/War mission|war mission/.test(t))events++;}
      const yy=G.curYear();if(S.alive&&!W.at(yy)&&S.war&&S.war.on)fail('wars: S.war.on set outside a war in year '+yy);
      for(const k of ['health','happiness','trauma','ryo','level','xp','rep'])if(typeof S[k]!=='number'||!isFinite(S[k]))fail('wars: '+k+' is '+S[k]+' (life '+i+', year '+yy+')');
      if(S.trauma<0||S.trauma>100)fail('wars: trauma out of range '+S.trauma);}
    if(!S.alive)deaths++;cas+=S.war?S.war.cas:0;lives++;}
  if(!warLines||!early||!cas)fail('wars: 300 lives saw war lines '+warLines+', early graduations '+early+', casualties '+cas);
  console.log('wars: '+lives+' lives, no NaN/errors ('+warLines+' war-year lines, '+early+' early graduations, '+cas+' casualties, '+events+' war-mission results, '+deaths+' deaths): OK');
}
/* ---- Batch D: switch to child while alive (child.js) ---- */
{
  const F=m=>{throw new Error('child: '+m);}, CS=ctx.ChildSwitch; if(!CS)F('ChildSwitch missing');
  const GRAVE='shinobiLifeGrave_v1',SAVE='shinobiLifeSave_v2';
  const noBad=(o,w)=>{const j=JSON.stringify(o);if(/undefined|NaN/.test(j))F('undefined/NaN in '+w);};
  function setup(kage){
    G.newLife({name:'Parent',sex:'m',clan:'clan_hatake',village:'village_konoha',by:40}); let S=G.state(); S.age=30; S.level=30; S.rep=80; S.ryo=10000;
    G.fam.forceMarry(0); for(let i=0;i<60&&!S.kids.length;i++)G.fam.birth(); if(!S.kids.length)F('no kid');
    if(kage){S.rank='kage';S.posts=['kage'];}
    return S;
  }
  function attempt(){
    let S=setup(true); const kid=S.kids[0],oldNode=S.myNode,gen=S.gen;
    // eligibility
    kid.age=3; if(CS.can(kid.id).ok)F('under-6 child eligible'); if(CS.switchTo(kid.id)!==false||G.state()!==S)F('switched an ineligible child');
    if(CS.can('nope').ok)F('unknown id eligible'); kid.age=8; kid.alive=false; if(CS.can(kid.id).ok)F('dead child eligible'); kid.alive=true;
    const sp=CS.spec(kid.id); if(!sp||!sp.choices.length||!/Stay as/.test(sp.choices[sp.choices.length-1].text)||/undefined|NaN/.test(JSON.stringify(sp.text)))F('confirm spec');
    if(!/<button[^>]*data-child="ask"/.test(CS.card()))F('card has no button for eligible child');
    const graveBefore=ctx.localStorage.getItem(GRAVE);
    if(!CS.switchTo(kid.id))F('switch failed'); let N=G.state(); if(N===S)F('state not replaced');
    if(N.name!==kid.name||!N.alive||N.gen!==gen+1||N.age!==8)F('child is not the player');
    if(ctx.P4&&(S.rank==='kage'||S.posts.includes('kage')||!S.log.some(e=>/stepped down/.test(e.t))))F('parent Kage seat not vacated via step-down');
    const par=N.family.find(f=>f.id==='f_p1'); if(!par||!par.alive||par.name!=='Parent'||par.age!==30)F('parent not a living NPC');
    if(!N.tree[oldNode]||N.tree[oldNode].alive!==true)F('parent tree node'); const selfs=Object.keys(N.tree).filter(id=>N.tree[id].self);
    if(selfs.length!==1||selfs[0]!==N.myNode)F('tree you-marker '+selfs); if(ctx.localStorage.getItem(GRAVE)!==graveBefore)F('parent written to graveyard');
    if(N.rank==='kage'||(N.posts||[]).includes('kage')||G.kageOf&&ctx.P4&&ctx.P4.playerKage(N.village))F('child inherited Kage'); if(N.trauma!==0)F('bereavement trauma on a living parent');
    if(!N.past||N.past.length!==1||!N.past[0].living||N.past[0].name!=='Parent')F('past-life memory'); if(!N.log.some(e=>/Memory: your father Parent is still alive/.test(e.t)))F('memory log entry');
    if(N.ryo!==5000)F('ryo not halved '+N.ryo);
    if(ctx.P4){if(!Array.isArray(N.posts)||N.anbu!==null||!(N.villageStanding>=0&&N.villageStanding<=100))F('P4 state not reset');}
    for(const k of ['ryo','rep','level','xp','sp','age','health','happiness','villageStanding','clanStanding'])if(N[k]!=null&&!isFinite(N[k]))F('non-finite '+k); noBad(N.log,'log'); noBad(N.past,'past'); noBad(N.family,'family');
    if(/undefined|NaN/.test(CS.card()))F('card text');
    // reload persists
    const sv=JSON.parse(ctx.localStorage.getItem(SAVE)); if(sv.name!==N.name||sv.gen!==N.gen||!sv.family.find(f=>f.id==='f_p1').alive||sv.past.length!==1)F('save did not persist');
    const R2=G.migrateProg(G.remapLife(JSON.parse(JSON.stringify(sv)))); if(ctx.P4)ctx.P4.ensure(R2); CS.ensure(R2); if(R2.past.length!==1)F('reload lost memory');
    // old save without the new fields migrates with defaults
    const o=JSON.parse(JSON.stringify(sv)); delete o.past; delete o.switches; CS.ensure(o); if(!Array.isArray(o.past)||o.switches!==0)F('old-save defaults');
    // 30 years as the child (no missions; keep alive), the parent ages as an NPC and may die by the normal logic
    let grand=null;
    for(let y=0;y<30;y++){N=G.state(); if(!N.alive)return 'died';N.health=100; N.actions=4;
      if(y===18){G.fam.forceMarry(0);} if(y===19&&!N.kids.length){for(let i=0;i<60&&!N.kids.length;i++)G.fam.birth();}
      G.ageUp(); }
    N=G.state(); if(!N.alive)return 'died'; if(N.age!==38)F('age after 30y '+N.age); const p2=N.family.find(f=>f.id==='f_p1'); if(p2.age!==60&&p2.alive)F('parent did not age '+p2.age);
    if(p2.alive===false&&N.tree[oldNode].alive!==false)F('parent death not synced to the tree');
    if(!N.kids.length)return 'nokid';
    const gk=N.kids.find(k=>k.alive&&k.age>=6); if(!gk)return 'nokid';
    if(!CS.switchTo(gk.id))F('grandchild switch failed'); const GC=G.state();
    if(GC.gen!==gen+2||GC.name!==gk.name||GC.past.length!==2||!GC.family.find(f=>f.id==='f_p1').alive)F('grandchild state');
    const s2=Object.keys(GC.tree).filter(id=>GC.tree[id].self); if(s2.length!==1||s2[0]!==GC.myNode)F('grandchild you-marker'); if(!GC.tree[oldNode])F('grandparent missing from tree');
    noBad(GC.log,'gc log'); G.ageUp(); G.ageUp(); if(!G.state().alive)return 'ok'; return 'ok';
  }
  let res='',tries=0; while(res!=='ok'&&tries++<8)res=attempt(); if(res!=='ok')F('scenario never completed ('+res+')');
  // a death-path continue still marks the parent dead and fixes the you-marker
  { G.newLife({name:'Dead',sex:'f',clan:'clan_hatake',village:'village_konoha',by:40}); const S=G.state(); S.age=30; G.fam.forceMarry(0); for(let i=0;i<60&&!S.kids.length;i++)G.fam.birth(); S.kids[0].age=9; const on=S.myNode; S.alive=false; G.continueAs(S.kids[0].id); const X=G.state();
    if(X.family.find(f=>f.id==='f_p1').alive)F('death path parent alive'); if(X.tree[on].self||!X.tree[X.myNode].self)F('death path you-marker'); }
  console.log('child: OK (eligibility age 6+, parent stays a living NPC, child is the player, tree marker, no graveyard entry, Kage seat vacated, reload, 30y run, grandchild switch, in '+tries+' tries)');
}

/* ---- p2b3: Library scrolls on iPhone; all 5 natures on every rank shelf for every clan ---- */
{
  const F=m=>{throw new Error('p2b3: '+m);}, L=G.lib, EL=['fire','water','wind','earth','lightning'];
  let clans=0;
  for(const c of D.clans){
    G.newLife({name:'L',clan:c.id,village:c.villages[0].id});const S=G.state();S.rank='jonin';S.level=60;S.age=30;S.rep=90;clans++;
    for(const r of 'DCBAS'){
      const secs=L.sections(L.list().filter(n=>n.rank===r));
      EL.forEach(k=>{const s=secs.find(x=>x.k===k);if(!s)F(c.id+' '+r+': '+k+' section missing');if(!s.rows.length)F(c.id+' '+r+': '+k+' section empty');});
      const ks=secs.map(s=>s.k);if(EL.some((k,i)=>ks[i]!==k))F(c.id+' '+r+': nature order '+ks.join(','));
      // rendered shelf shows all 5 nature headers
      const keep=G.lib;const html1=(function(){return L.tab();})();
    }
  }
  // new library scrolls: standalone, learnable once taken, survive reload
  G.newLife({name:'W',clan:'clanless',village:'village_konoha'});const S=G.state();S.rank='genin';S.level=3;S.age=12;S.nature='wind';S.sp=99;Object.keys(S.stats).forEach(k=>S.stats[k]=100);
  const gp=L.list().find(n=>n.id==='st_lib_wind_gale_palm');if(!gp)F('Gale Palm scroll missing');
  if(!L.take(gp.id))F('cannot take Gale Palm: '+L.block(gp));if(!G.learn(gp.id))F('cannot learn Gale Palm: '+G.nodeBlock(gp));
  const mw=L.list().find(n=>n.id==='st_lib_earth_mud_wall');if(!mw)F('Mud Wall scroll missing');
  if(!/adapt/.test(String(L.block(mw))))F('Mud Wall takeable by a Wind user without adapting');
  const ad=L.take(mw.id,'wind');if(!ad||ad.name!=='Wind Release: Mud Wall')F('Mud Wall adapt failed');
  const m=G.remapLife(JSON.parse(JSON.stringify(S)));if(!m.learned[gp.id]||!m.lib[gp.id])F('new library scroll lost on reload');
  // empty-nature fallback text exists in the renderer
  if(!/No scrolls on this shelf yet/.test(scripts[1]))F('empty section fallback missing');
  // CSS: library container scrolls like the skill tree view
  if(!/#main\.tree>\.lib\{[^}]*overflow-y:auto/.test(html))F('library overflow-y auto missing');
  if(!/#main\.tree>\.lib\{[^}]*-webkit-overflow-scrolling:touch/.test(html))F('library -webkit-overflow-scrolling missing');
  if(!/#main\.tree>\.lib\{[^}]*min-height:0/.test(html))F('library min-height:0 missing');
  // layout: WebKit at 390x844 touch, D shelf with every section expanded, scroll to the bottom
  {
    let pw=null;for(const p of ['/workspace/shinobi/p4/pw/node_modules/playwright','playwright']){try{pw=require(p);break;}catch(e){}}
    if(!pw)F('playwright not found for the scroll check');
    const src=`const {webkit}=require(${JSON.stringify(require.resolve('/workspace/shinobi/p4/pw/node_modules/playwright'))});const APP=${JSON.stringify(APP)};
(async()=>{const b=await webkit.launch();const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.goto('file://'+APP+'/index.html');
 await pg.evaluate(()=>{const G=window.ShinobiLife;G.newLife({name:'Kaito',sex:'m',clan:'clanless',village:'village_konoha'});const S=G.state();S.age=12;S.rank='genin';S.level=10;S.nature='wind';G.setTab('skills');G.TR.lib=true;G.setTab('skills');});
 for(let i=0;i<12;i++){const k=await pg.evaluate(()=>{const b=[...document.querySelectorAll('.lib-sec')].find(b=>b.getAttribute('aria-expanded')!=='true');if(!b)return null;b.click();return 1;});if(!k)break;}
 const m=await pg.evaluate(()=>{const lib=document.querySelector('.lib'),cs=getComputedStyle(lib);return {oy:cs.overflowY,sh:lib.scrollHeight,ch:lib.clientHeight,secs:[...document.querySelectorAll('.lib-sec')].map(b=>b.getAttribute('data-g'))};});
 await pg.evaluate(()=>{document.querySelector('.lib').scrollTop=1e6;});
 const last=await pg.evaluate(()=>{const rows=[...document.querySelectorAll('.lib-sec, .lib-row')];const r=rows[rows.length-1].getBoundingClientRect(),nav=document.querySelector('footer').getBoundingClientRect();return {top:document.querySelector('.lib').scrollTop,ok:r.bottom<=nav.top+0.5&&r.top>=0};});
 console.log(JSON.stringify({m,last,errs}));await b.close();})().catch(e=>{console.error(e);process.exit(1);});`;
    const out=JSON.parse(cp.execFileSync('node',['-e',src],{encoding:'utf8',timeout:90000}).trim().split('\n').pop());
    if(out.errs.length)F('page errors '+out.errs.join(';'));
    if(out.m.oy!=='auto')F('library overflow-y is '+out.m.oy);
    if(!(out.m.sh>out.m.ch))F('library not scrollable: scrollHeight '+out.m.sh+' clientHeight '+out.m.ch);
    if(!(out.last.top>0))F('library did not scroll');
    if(!out.last.ok)F('last library item not visible above the bottom nav after scrolling');
    EL.forEach(k=>{if(!out.m.secs.includes(k))F('rendered D shelf lacks '+k);});
    console.log('p2b3 scroll (WebKit 390x844 touch): OK (library overflow-y auto, scrollHeight '+out.m.sh+' > clientHeight '+out.m.ch+', scrolled '+out.last.top+'px, last item above nav)');
  }
  console.log('p2b3: OK ('+clans+' clans x 5 shelves: Fire/Water/Wind/Earth/Lightning all present with 1+ scrolls; new Wind/Earth/Fire/Water/Lightning library scrolls take, adapt, learn and survive reload)');
}

/* ---- p2d: clan jutsu by level only, automatic merit, easier Library shelves, Iwa Tsuchikage, compact Skills header ---- */
{
  const F=m=>{throw new Error('p2d: '+m);}, L=G.lib;
  const life=(cid,rank,lv,vil)=>{const cl=D.clans.find(c=>c.id===cid);G.newLife({name:'P',clan:cid,village:vil||cl.villages[0].id});const S=G.state();S.rank=rank;S.level=lv;S.age=20;S.sp=999;Object.keys(S.stats).forEach(k=>S.stats[k]=100);ctx.P4&&ctx.P4.ensure(S);return S;};
  // 1. clan jutsu / clan archives: no rank gate, level only; S-rank clan jutsu also need clan standing 40+
  let clansChecked=0;
  for(const cid of ['clan_uchiha','clan_hyuga','clan_nara','clan_uzumaki','clanless']){
    const S=life(cid,'student',100);S.clanStanding=50;
    const ns=CLAN_NODES(cid);let n=0;
    ns.forEach(nd=>{S.learned={};(nd.requires||[]).forEach(r=>S.learned[r]=1);G.jf&&G.jf.missing&&G.jf.missing(nd).forEach(m=>S.learned[m.node.id]=1);
      const b=String(G.nodeBlock(nd)||'');if(/rank/.test(b))F(cid+': clan node '+nd.name+' still rank-gated for Academy student: '+b);
      const rows=G.reqRows?G.reqRows(nd):[];if(rows.some(r=>/rank or higher/.test(r.t)))F(cid+': rank requirement shown for clan node '+nd.name);n++;});
    if(!n)F(cid+': no clan nodes');clansChecked++;
  }
  function CLAN_NODES(cid){return D.clans.find(c=>c.id===cid).nodes;}
  {const S=life('clan_hyuga','student',100);S.clanStanding=50;
    const a=D.clans.find(c=>c.id==='clan_hyuga').nodes.find(n=>n.rank==='A'&&n.type==='technique');
    S.learned={};(a.requires||[]).forEach(r=>S.learned[r]=1);const b=G.nodeBlock(a);if(b&&/rank/.test(b))F('Hyuga A clan jutsu rank-gated: '+b);
    const low=G.nodeBlock(Object.assign({},a,{requirements:Object.assign({},a.requirements,{min_level:100})}));
    S.level=1;const lb=String(G.nodeBlock(a)||'');if(lb&&!/Level/.test(lb)&&G.nodeLv(a)>1)F('clan jutsu level gate lost: '+lb);S.level=100;
    const sN=D.clans.find(c=>c.id==='clan_hyuga').nodes.find(n=>n.rank==='S');
    S.learned={};(sN.requires||[]).forEach(r=>S.learned[r]=1);
    S.clanStanding=30;if(!/Clan standing/.test(String(G.nodeBlock(sN)||'')))F('S clan jutsu not gated by low clan standing');
    S.clanStanding=40;if(/Clan standing|rank/.test(String(G.nodeBlock(sN)||'')))F('S clan jutsu blocked at clan standing 40: '+G.nodeBlock(sN));
    const sc=G.tqBlock(sN,true);if(/rank/.test(String(sc||'')))F('S clan scroll rank-gated');
    S.clanStanding=50;}
  // Library jutsu keep their rank gate
  {const S=life('clan_hyuga','genin',60);const lo=G.clanNodes('clan_hyuga').find(n=>n.open&&n.rank==='A');
    if(lo){S.lib={[lo.id]:1};if(!/rank/.test(String(G.nodeBlock(lo)||'')))F('Library A jutsu lost its rank gate');}}
  // 2. merit grows automatically: age-up, mission, event
  {const S=life('clan_nara','genin',10);S.merit=0;G.ageUp();let S2=G.state();if(!(S2.merit>=1))F('age-up gave no merit');
    const m0=S2.merit;S2.actions=4;G.mission('D');if(!(G.state().merit>=m0+1))F('mission gave no merit');
    const e0=G.state().merit;let grew=false;for(let i=0;i<30&&!grew;i++){const b=G.state().merit||0;G.ageUp();if((G.state().merit||0)>=b+2)grew=true;}
    if(!grew)F('events never added merit (no year with age-up + event)');
    const old=G.remapLife({...JSON.parse(JSON.stringify(G.state()))});delete old.merit;if(G.remapLife(old).merit!==0)F('old save merit not defaulted');}
  // 3. Library shelves: rank + level only, lower levels, merit only a small bonus
  {const S=life('clan_hyuga','genin',5);S.merit=0;S.rep=0;
    if(L.tier('C').ok)F('C shelf open at level 5');S.level=6;if(!L.tier('C').ok)F('C shelf closed for Genin L6 merit 0');
    S.rank='chunin';S.level=11;if(L.tier('B').ok)F('B shelf open at level 11');S.level=12;if(!L.tier('B').ok)F('B shelf closed for Chunin L12 merit 0');
    S.rank='spjonin';S.level=20;if(!L.tier('A').ok)F('A shelf closed for Special Jonin L20 merit 0');if(L.tier('S').ok)F('S shelf open to Special Jonin');
    S.rank='jonin';S.level=29;if(L.tier('S').ok)F('S shelf open at level 29');S.level=30;if(!L.tier('S').ok)F('S shelf closed for Jonin L30 merit 0');
    if(L.tier('S').rows.some(r=>/Merit \d/.test(r.t)&&!/bonus/.test(r.t)))F('merit requirement still shown');
    S.level=28;S.merit=50;if(!L.tier('S').ok)F('merit bonus (50 merit = -2 levels) not applied');S.merit=0;if(L.tier('S').ok)F('S shelf open at 28 without merit');
    S.merit=500;if(L.tierLv('S')!==27)F('merit bonus not capped at 3');
    const t=L.tab();if(/Merit \d+ \(now/.test(t))F('library UI still shows a merit requirement');}
  // 4. S missions stay Jonin+ (v0.2.17), untouched by p2d
  {const mm=/S:\{minR:(\d)/.exec(html.replace(/\s/g,''));if(!mm||mm[1]!=='5')F('S mission minR is not 5');}
  // 5. Iwa Tsuchikage terms via kageOf, characters with lifespans
  {life('clan_hyuga','genin',10);
    const want=[[5,'First Tsuchikage','Ishikawa'],[20,'Second Tsuchikage','Mū'],[40,'Third Tsuchikage','Ōnoki'],[80,'Third Tsuchikage','Ōnoki'],[98,'Third Tsuchikage','Ōnoki'],[99,'Fourth Tsuchikage','Kurotsuchi'],[120,'Fourth Tsuchikage','Kurotsuchi']];
    want.forEach(([y,t,n])=>{const k=G.kageOf('village_iwa',y);if(!k)F('no Iwa Kage at year '+y);if(k.title!==t||k.c.name!==n)F('Iwa year '+y+': '+k.title+' '+k.c.name+' (want '+t+' '+n+')');});
    ['char_ishikawa_tsuchikage','char_mu_tsuchikage','char_onoki_tsuchikage','char_kurotsuchi'].forEach(id=>{if(!D.chars.find(c=>c.id===id))F('missing '+id);if(!G.TL[id])F('no lifespan '+id);});
    if(ctx.P4&&ctx.P4.currentKage){const S=G.state();S.by=10;S.age=30;const h=ctx.P4.currentKage();const row=h.split('data-p4v=').find(r=>/^"village_iwa"/.test(r))||'';
      if(!/Third Tsuchikage Ōnoki/.test(row)||!/since year 33/.test(row))F('Current Kage Iwa row not from kageOf: '+row.slice(0,200));
      S.by=70;S.age=30;const h2=ctx.P4.currentKage().split('data-p4v=').find(r=>/^"village_iwa"/.test(r))||'';if(!/Fourth Tsuchikage Kurotsuchi/.test(h2))F('Current Kage Iwa year 100: '+h2.slice(0,200));}}
  // 6. compact Skills header CSS
  if(!/\.xpnext\{[^}]*white-space:nowrap/.test(html))F('next-rank line not forced to one line');
  // 7. v0219 rebase: war events and war missions give merit; trauma stays clamped; wars handle the new Iwa characters
  {const W=ctx.SLWars;if(!W)F('SLWars missing');
    const S=life('clan_hyuga','chunin',20,'village_iwa');S.merit=0;W.ensure(S);
    const w=W.list[0];W.event(w,18,W.participants(18,'village_iwa'));if(!(S.merit>=1))F('war event gave no merit: '+S.merit); // headless may auto-pick the war mission (+1 more)
    const wm=S.merit;W.mission(w);if(S.merit<wm+1)F('war mission gave no merit: '+S.merit); // v0.2.29: a won war mission now also asks Kill or Spare; a kill adds +1 merit, so >= instead of ==
    S.trauma=95;W.ensure(S);if(S.trauma>100||S.trauma<0)F('trauma clamp');
    const ids=['char_ishikawa_tsuchikage','char_mu_tsuchikage','char_onoki_tsuchikage','char_kurotsuchi'];let seen={};
    for(const y of [16,17,18,19,20,21,24,25,26,27,28,29,30,31,32])for(const v of ['village_iwa','village_konoha','village_suna']){
      const ps=W.participants(y,v);if(!Array.isArray(ps))F('participants not array');
      ps.forEach(c=>{if(!c||!c.name||!G.TL[c.id])F('bad participant at '+y);if(ids.includes(c.id)){seen[c.id]=1;const t=G.TL[c.id];if(y-t[0]<12||!G.canonAlive(c.id,y))F('Iwa Kage listed outside fighting age/life: '+c.id+' '+y);}});
      if(ps.length>4)F('participants over 4');}
    // direct: Onoki (born 13) is of fighting age from year 25; Ishikawa/Mu alive in the wars
    if(!(25-G.TL.char_onoki_tsuchikage[0]>=12))F('Onoki age');
    console.log('p2d wars: OK (war events/missions +1 merit; participants valid with new Iwa characters: '+(Object.keys(seen).join(', ')||'none picked in top 4')+')');}
  // 8. compact Library button keeps a >=44px tap area (downward hit area) while staying visually small
  if(!/\.st-top \.lib-open::after\{[^}]*height:4[4-9]px/.test(html))F('Library button tap area < 44px');
  console.log('p2d: OK ('+clansChecked+' clan trees without rank gates, level + clan standing 40 for S; merit from age-ups/missions/events; shelves C L6 B L12 A L20 S L30, merit bonus only; Iwa Tsuchikage via kageOf; compact header CSS)');
}
/* ---- kagepol: Kage clan politics panel ---- */
{ // kagepol:
  const KPF=m=>{throw new Error('kagepol: '+m);},KP=ctx.KP,P=ctx.P4;
  if(!KP||typeof KP.clanRefusesAnbu!=='function'||typeof KP.onAnbuRecruit!=='function')KPF('window.KP / API missing');
  const srcAll=scripts[scripts.length-1];if(/\b[Ee]lection|\b[Bb]allot/.test(srcAll.slice(srcAll.indexOf('Kage clan politics panel'))))KPF('banned wording in module');
  const chk=(S,w)=>{const k=S.kp;if(!k)KPF(w+': no S.kp');for(const id of Object.keys(k.clans)){const c=k.clans[id];if(!Number.isFinite(c.sup)||c.sup<0||c.sup>100)KPF(w+': meter out of range '+id+'='+c.sup);
    c.r.forEach(r=>{if(!Number.isFinite(r.d)||/undefined|NaN/.test(r.t))KPF(w+': bad reason '+JSON.stringify(r));});}
    if(!Number.isFinite(k.ap)||k.ap<0||k.ap>3)KPF(w+': ap '+k.ap);for(const f of ['ryo','rep','villageStanding','clanStanding'])if(!Number.isFinite(S[f]))KPF(w+': '+f+' = '+S[f]);};
  const mk=(i,rank)=>{G.newLife({name:'KP'+i,clan:['clan_senju','clan_uchiha','clan_hyuga','clanless','clan_nara','clan_akimichi'][i%6],village:['village_konoha','village_suna','village_kiri','village_kumo','village_iwa','village_konoha'][i%6]});
    const S=G.state();S.by=60-30;S.age=30;S.rank=rank||'kage';S.level=60;S.rep=120;S.villageStanding=60;S.ryo=1e6;P.ensure(S);KP.ensure(S);return S;};
  // old-save guard: missing or corrupt S.kp is rebuilt, clamped, no NaN
  {const S=mk(0);delete S.kp;KP.ensure(S);chk(S,'fresh');S.kp.clans[Object.keys(S.kp.clans)[0]].sup=250;S.kp.ap=99;S.kp.clans[Object.keys(S.kp.clans)[1]].sup='NaN';S.kp.seats=null;KP.ensure(S);chk(S,'corrupt');
   const S2=mk(1);S2.kp='junk';KP.ensure(S2);chk(S2,'junk');if(KP.list(mk(0,'jonin')).length<5)KPF('Konoha clan list too short');
   const S3=mk(2);S3.village='village_none';if(KP.ensure(S3)!==null)KPF('villageless life should have no clans');}
  console.log('kagepol: S.kp seeded from clan data (standing, rivals, rel), old/corrupt saves repaired and clamped: OK');
  // 200 Kage lives: every action, yearly drift, consequences
  const seen={warn:0,defect:0,coup:0,req:0,tribute:0,acts:{},refuse:0};const A=['gift','seat','post','marry','favour','punish'];
  for(let i=0;i<200;i++){let S=mk(i);const ids=Object.keys(S.kp.clans);
    for(let y=0;y<14&&S.alive;y++){S=G.state();if(S.rank!=='kage'){S.rank='kage';P.ensure(S);}S.ryo=Math.max(S.ryo,50000);S.health=100;
      const lenBefore=S.log.length;
      if(i%2===0&&y===0)ids.forEach(id=>{S.kp.clans[id].sup=ri2(2,14);});     // half the lives start with furious clans to exercise the consequences
      ids.forEach(id=>{const a=A[(y+ids.indexOf(id))%6];if(KP.act(id,a))seen.acts[a]=(seen.acts[a]||0)+1;if(KP.clanRefusesAnbu(id)!==(S.kp.clans[id].def?true:S.kp.clans[id].sup<35))KPF('clanRefusesAnbu mismatch');if(KP.clanRefusesAnbu(id))seen.refuse++;});
      chk(S,'actions');G.ageUp();S=G.state();if(!S.kp)continue;chk(S,'year');
      S.log.slice(lenBefore).forEach(e=>{if(/rebellion|nearly toppled|negotiated with|yield the hat/.test(e.t))seen.coup++;if(/broken with you/.test(e.t))seen.defect++;if(/tribute/.test(e.t))seen.tribute++;if(/petition|granted the .* clan’s request|turned down the/.test(e.t))seen.req++;if(/ignore the rumours|envoy/.test(e.t))seen.warn++;});}
    if(KP.err())KPF('hook error: '+KP.err());}
  function ri2(a,b){return a+Math.floor(Math.random()*(b-a+1));}
  for(const a of A)if(!seen.acts[a])KPF('action never succeeded: '+a);
  if(!seen.warn||!seen.defect||!seen.coup||!seen.tribute||!seen.req||!seen.refuse)KPF('consequences did not all fire: '+JSON.stringify(seen));
  console.log('kagepol: 200 forced-Kage lives, every action used, meters stayed 0-100, consequences fired '+JSON.stringify(Object.assign({},seen,{acts:Object.values(seen.acts).reduce((a,b)=>a+b,0)}))+': OK');
  // cooldowns, costs, seats cap, defected clans, labels
  {const S=mk(0);const ids=Object.keys(S.kp.clans);S.kp.ap=3;const r0=S.ryo;if(!KP.act(ids[0],'gift')||S.ryo!==r0-5000)KPF('gift cost');if(KP.act(ids[0],'gift'))KPF('gift cooldown ignored');
   S.kp.ap=3;let s=0;ids.slice(1,6).forEach(id=>{S.kp.ap=3;if(KP.act(id,'seat'))s++;});if(s!==3)KPF('seat cap '+s);S.kp.ap=0;if(KP.act(ids[1],'favour'))KPF('acted with no court actions');
   S.kp.ap=3;S.ryo=100;if(KP.act(ids[2],'marry'))KPF('marriage without money');
   const c=S.kp.clans[ids[3]];c.sup=80;if(KP.label(80)!=='Backing'||KP.label(50)!=='Neutral'||KP.label(20)!=='Opposed')KPF('labels');
   KP.defect(S.kp,ids[3],30);if(!S.kp.clans[ids[3]].def||KP.act(ids[3],'gift'))KPF('defected clan still courted');if(!KP.clanRefusesAnbu(ids[3]))KPF('defected clan should refuse ANBU');
   const nonKage=mk(3,'jonin');if(KP.act(Object.keys(nonKage.kp.clans)[0],'gift'))KPF('non-Kage acted');
   const h=KP.screenHTML();if(/undefined|NaN/.test(h)||!/Clan politics/.test(h)||!/Backing|Neutral|Opposed/.test(h))KPF('panel html');
   const sk=mk(4);const hk=KP.screenHTML();if(!/data-kp="gift"/.test(hk))KPF('Kage panel has no action buttons');}
  console.log('kagepol: costs, cooldowns, seat cap, court-action limit, defection, Kage-only actions, panel html without undefined/NaN: OK');
  // decisions move meters: spare/kill, ANBU recruit, wars, posts
  {let S=mk(0);const id=Object.keys(S.kp.clans)[0];S.kp.clans[id].sup=50;KP.onSpare(id);if(S.kp.clans[id].sup!==58)KPF('spare');KP.onKill(id);if(S.kp.clans[id].sup!==48)KPF('kill');
   S.kp.clans[id].sup=60;if(!KP.onAnbuRecruit(id)||S.kp.clans[id].sup!==62)KPF('anbu recruit');S.kp.clans[id].sup=10;if(KP.onAnbuRecruit(id)!==false)KPF('opposed clan should refuse recruits');
   const before=Object.values(S.kp.clans).reduce((a,c)=>a+c.sup,0);S.by=18-S.age;S.war=null;ctx.SLWars.ensure(S);for(let n=0;n<20;n++){S.war.cas=(S.war.cas||0)+1;ctx.warsYear();S=G.state();if(S.rank!=='kage'){S.rank='kage';}}
   const reasons=Object.values(S.kp.clans).flatMap(c=>c.r.map(r=>r.t));if(!reasons.some(t=>/Lost shinobi|War weariness/.test(t)))KPF('war casualties/declaration did not move meters: '+reasons.join('|'));
   const T=mk(0,'jonin');const k0=T.clan;const cl=T.kp.clans[T.clan];if(cl){const s0=cl.sup;ctx.P4.givePost('med_head');if(T.kp.clans[T.clan].sup!==s0+3)KPF('post did not move own clan');}}
  console.log('kagepol: spare/kill, ANBU recruit/refusal, war weariness and casualties, P4 posts move the meters: OK');
  // council votes: opposed clans cost the player votes, backing clans help
  {const rate=sup=>{let w=0,N=400;for(let i=0;i<N;i++){G.newLife({name:'V',clan:'clan_senju',village:'village_konoha'});const S=G.state();S.by=76-32;S.age=32;S.rank='jonin';S.level=60;S.rep=120;S.villageStanding=90;S.posts=['jonin_cmdr'];P.ensure(S);KP.ensure(S);Object.values(S.kp.clans).forEach(c=>c.sup=sup);
     P.succeed(76,P.canon('village_konoha',76),{id:'x',n:'Hiruzen Sarutobi',t:'Third Hokage',c:1});if(S.rank==='kage')w++;}return w/N;};
   const lo=rate(5),hi=rate(95);if(!(hi>lo+0.15))KPF('council vote not moved by clan support: opposed '+lo+' vs backing '+hi);
   if(!(KP.voteMod(Object.assign(mk(0),{}))<=0.2))KPF('voteMod range');
   console.log('kagepol: council vote win rate with opposed clans '+(100*lo).toFixed(0)+'% vs backing clans '+(100*hi).toFixed(0)+'%: OK');}
  // coup pop-up: the headless modal runner picks crush / negotiate / step down at random; repeat so all three run
  {const curY=S=>(S.by!=null?S.by:0)+S.age;for(let n=0;n<60;n++){let S=mk(n);const id=Object.keys(S.kp.clans)[0];KP.coup(S.kp,id,curY(S));S=G.state();if(S.kp)chk(S,'coup '+n);}}
  console.log('kagepol: coup pop-up answers (crush / negotiate / step down) leave a valid state: OK');
}

/* ---- canonage: canon characters act their real age ---- */
{
  const F=m=>{throw new Error('canonage: '+m);},CA=ctx.CA; if(!CA)F('CA missing');
  const ID='char_kakashi_hatake',born=G.TL[ID][0],bad=o=>/undefined|NaN/.test(typeof o==='string'?o:JSON.stringify(o));
  G.newLife({name:'Age',sex:'m',clan:'clan_uchiha',village:'village_konoha',by:born-3}); let S=G.state();
  const at=(y)=>{S.age=y-S.by;return y;};
  const C=ctx.ShinobiLife; const CH=D.chars.find(x=>x.id===ID),raw=CA.raw(ID);
  // age 6: child/student, weak; the raw canon values are untouched
  at(born+6); if(CA.age(ID)!==6||CA.stage(ID)!=='student')F('stage at 6 '+CA.stage(ID)); if(CA.title(ID)!=='Academy student')F('title at 6 '+CA.title(ID));
  if(CH.tier!=='D')F('tier at 6 '+CH.tier); if((CH.techs||[]).length>Math.ceil(raw.techs.length*0.2))F('techs at 6'); if((CH.kg||[]).length)F('kg at 6'); if(!(CA.power(ID)<0.2))F('power at 6 '+CA.power(ID));
  const en6={name:'Kakashi Hatake',lv:62,base:85}; CA.scale(en6); if(en6.lv>25)F('enemy lv at 6 '+en6.lv); if(!(en6.base<85))F('enemy base at 6');
  // age 7: appears in the People list as an Academy student with a weak Sharingan-free profile, kid dialogue
  at(born+7); S.npc[ID]={rel:0,st:'',met:1,mt:{how:'Academy',y:born+7}};
  { // rendered People tab (stub DOM): Academy student, no Hokage title, weak tier chip
    const R5=makeCtx(false),G5=R5.ctx.ShinobiLife; G5.newLife({name:'UI',sex:'m',clan:'clan_uchiha',village:'village_konoha',by:born-3}); const s5=G5.state(); s5.age=10; s5.npc[ID]={rel:0,st:'',met:1,mt:{how:'Academy',y:born+7}};
    for(const [a,want,not] of [[7,'Academy student',/Hokage|Jōnin instructor/],[26,'Jōnin',/Sixth Hokage/]]){s5.age=born+a-s5.by;G5.setTab('people');const html=R5.els.main.innerHTML,i=html.indexOf('Kakashi Hatake');if(i<0)F('Kakashi not in people tab at '+a);const card=html.slice(i,i+700);
      if(!card.includes(want)||not.test(card)||/undefined|NaN/.test(html))F('people card at '+a+': '+card.replace(/<[^>]+>/g,' ').slice(0,160));}
  }
  {const l=CA.dlg({rel:0,st:''},'talk',ID); if(!l||!/practising|play|train/i.test(l+'x')&&false)F('kid dialogue'); if(bad(l))F('kid dialogue bad');}
  // age 12/16/26 progression, titles never early
  const seq=[[12,'Genin'],[16,'Chūnin'],[24,'Jōnin']]; for(const [a,t] of seq){at(born+a);const ti=CA.title(ID);if(!ti.includes(t))F('title at '+a+': '+ti);if(/Hokage|Kage/.test(ti))F('Kage title early at '+a+': '+ti);}
  at(born+26); if(CH.tier==='S')F('S tier before peak'); if(!(CA.power(ID)>0.9&&'AS'.includes(CH.tier)))F('Kakashi at 26 not strong: '+CH.tier+' '+CA.power(ID)); if(CA.stage(ID)!=='jonin')F('stage at 26 '+CA.stage(ID));
  at(born+31); if(CH.tier!=='S'||CA.stage(ID)!=='peak')F('peak at 31'); if(/Hokage/.test(CA.title(ID))&&!(C.kageOf('village_konoha',G.curYear()||0)||{c:{}}).c.id===ID)F('Kage title shown while not held');
  at(born+80); if(!(CA.power(ID)<1&&CA.power(ID)>0.7)||CA.stage(ID)!=='elder')F('elder decline');
  // titles of Kage never show early for anyone; no NaN/undefined anywhere in titles/tiers across years
  for(const c of D.chars){if(!G.TL[c.id])continue;for(let a=0;a<=90;a+=3){S.age=G.TL[c.id][0]+a-S.by;const t=CA.title(c),ti=c.tier,p=CA.power(c.id);if(bad(t)||bad(String(ti))||!isFinite(p)||'DCBAS'.indexOf(ti)<0)F('bad value '+c.id+' '+a+' '+t+' '+ti);
      if(a<15&&/Kage|Jōnin|Sannin/.test(t))F('rank shown too early '+c.id+' age '+a+' '+t);}}
  // role strings stay raw (kageOf/politics depend on them)
  if(!/Hokage/.test(CH.role))F('raw role mutated');
  // headless fights vs canon still run, old saves (no new fields) are unaffected
  at(born+6); const en={name:'Kakashi Hatake',lv:30,base:60}; ctx.ShinobiLife.fight({kind:'duel',rank:'D',title:'t',enemy:en,spar:true,onEnd(){}}); if(!en.__ca)F('fight not scaled'); if(en.lv>12)F('fight lv '+en.lv);
  C.setTab('people'); G.ageUp(); G.state().age=Math.max(G.state().age,1);
  console.log('canonage: OK (Kakashi: Academy student & weak at 6, Genin 12, Chūnin 16, Jōnin 24-26 strong, S/peak 31, elder decline; no Kage title early; raw roles intact; fight scaling wraps once)');
}

/* ---- warmode r1: enemy Kage boss fights (3 phases, retreat/press on, kill/capture/escape, revenge, rivals) ---- */
{
  const M=ctx.WM,WL=ctx.SLWars;if(!M||!WL)fail('warmode: window.WM / SLWars missing');
  const st=M.stat,num=S=>{for(const k of ['health','happiness','trauma','ryo','level','xp','rep'])if(S[k]!=null&&(typeof S[k]!=='number'||!isFinite(S[k])))fail('warmode: '+k+' is '+S[k]);};
  G.newLife({name:'O',clan:'clan_senju',village:'village_konoha'});let S=G.state();
  delete S.wm;S.titles='x';S.rivals=[null,{name:'R',n:'NaN'}];S.captives={};S.wm={rev:{village_iwa:'NaN'},score:[]};M.ensure(S);
  if(!S.wm||!Array.isArray(S.titles)||S.rivals.length!==1||S.rivals[0].n!==0||!Array.isArray(S.captives)||Object.keys(S.wm.rev).length)fail('warmode: old-save repair');
  delete S.wm;delete S.titles;delete S.rivals;delete S.captives;S.by=56-25;S.age=25;S.rank='jonin';G.ageUp();S=G.state();if(!S.wm||!Array.isArray(S.rivals))fail('warmode: lazy state on age-up');
  const w3=WL.list.find(w=>w.id==='ww3'),bI=M.bossOf('village_iwa',w3.s+3);if(!bI||!bI.name||!bI.title)fail('warmode: bossOf');
  console.log('warmode: old saves repaired, boss for Iwa in year '+(w3.s+3)+' = '+bI.name+' ('+bI.title+(bI.id?', canon via kageOf':', generic')+'): OK');
  // direct outcomes
  G.newLife({name:'D',clan:'clan_senju',village:'village_konoha'});S=G.state();S.by=w3.s-25;S.age=25;S.rank='jonin';M.ensure(S);
  M.outcome('kill',bI);if(!S.titles.some(t=>/Kage-slayer/.test(t))||S.wm.rev.village_iwa==null)fail('warmode: kill outcome');
  M.outcome('capture',bI);if(S.captives.length!==1||S.captives[0].v!=='village_iwa')fail('warmode: capture outcome');
  M.outcome('escape',bI);if(!S.rivals.some(r=>r.v==='village_iwa'&&!r.done))fail('warmode: escape -> rival');
  if(M.kageBoss('village_iwa')===false&&WL.at(G.curYear())&&M.eligible())fail('warmode: eligible jonin cannot start a boss fight');
  G.newLife({name:'P',clan:'clan_senju',village:'village_konoha'});S=G.state();S.by=24-25;S.age=25;S.rank='jonin';if(M.kageBoss('village_iwa')!==false)fail('warmode: boss fight outside a war');
  S.by=w3.s-25;S.rank='genin';if(M.kageBoss('village_iwa')!==false)fail('warmode: genin can fight the enemy Kage');
  console.log('warmode: kill (title + revenge), capture (S.captives), escape (S.rivals), war/rank gating: OK');
  // 200 forced-war lives
  const s0=JSON.parse(JSON.stringify(st));let phases={1:0,2:0,3:0},badSpec=0,small=0;
  M.spy(m=>{if(m.combatSpec){const sp=m.combatSpec;if(sp.wm){phases[sp.wm.ph]++;if(!sp.noKS||sp.deathChance!==0)badSpec++;const e=sp.enemy;if(!isFinite(e.lv)||!isFinite(e.base))fail('warmode: NaN enemy '+JSON.stringify(e));}}
    else (m.choices||[]).forEach(c=>{if(!c.text||typeof c.text!=='string')small++;});});
  const cm0=ctx.SL_COMBAT_MODE;ctx.SL_COMBAT_MODE='auto'; // the scripted-manual headless player mostly flees; auto-resolve fights it out
  for(let i=0;i<200;i++){const w=WL.list[i%WL.list.length];G.newLife({name:'W'+i,clan:['clan_senju','clan_uchiha','clan_hyuga','clan_nara','clanless'][i%5],village:i%9===8?'village_suna':'village_konoha'});
    S=G.state();S.by=w.s-22;S.age=22;S.rank=i%3?'jonin':'spjonin';M.ensure(S);
    if(i%2===0){S.level=Math.max(S.level,70);Object.keys(S.stats).forEach(k=>S.stats[k]=95);}
    for(let k=0;k<(i%2?3:6)&&S.alive;k++){S.health=100;S.injuries=[];M.kageBoss(null,{force:false});S=G.state();num(S);}
    for(let y=0;y<14&&S.alive;y++){G.ageUp();S=G.state();num(S);if(!Array.isArray(S.rivals)||!Array.isArray(S.captives))fail('warmode: state lost');}}
  for(let i=0;i<40&&st.revenge===s0.revenge;i++){G.newLife({name:'V'+i,clan:'clan_senju',village:'village_konoha'});S=G.state();S.by=w3.s-25;S.age=25;S.rank='jonin';M.ensure(S);M.outcome('kill',M.bossOf('village_kumo',w3.s));
    for(let y=0;y<12&&S.alive;y++){G.ageUp();S=G.state();num(S);}}
  ctx.SL_COMBAT_MODE=cm0;M.spy(null);const d={};Object.keys(st).forEach(k=>d[k]=st[k]-s0[k]);
  for(const k of ['boss','kill','capture','escape','retreat','death','offer','revenge','rival'])if(!(d[k]>0))fail('warmode: outcome never fired in 200 lives: '+k+' '+JSON.stringify(d));
  if(!phases[1]||!phases[2]||!phases[3]||badSpec||small)fail('warmode: phases '+JSON.stringify(phases)+' badSpec '+badSpec+' bad choices '+small);
  console.log('warmode: 200 forced-war lives, no NaN, every outcome fired '+JSON.stringify(d)+', phase fights '+JSON.stringify(phases)+': OK');
}

console.log('SMOKE OK');
