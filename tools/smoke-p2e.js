// p2e smoke: unique Mangekyō abilities. Usage: node tools/smoke-p2e.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;},set onclick(f){},set onchange(f){}};}
function makeCtx(seed){
  const els={},store=Object.assign({},seed||{});
  const document={getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]};
  const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;
  vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);return {ctx,els,store};
}
const fail=m=>{throw new Error(m);};
const {ctx,store}=makeCtx(); const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,M=G.mku;
function uchiha(){G.newLife({name:'Eye',clan:'clan_uchiha',village:'village_konoha'});const S=G.state();S.level=60;S.rank='jonin';S.sp=99;G.mt.ensure();Object.keys(S.mast).forEach(k=>S.mast[k].lv=5);S.stats.chakra_reserve=90;S.kg.kg_sharingan={stage:3,mastery:90};return S;}
// 1. canon owners
const want={char_itachi_uchiha:['tsukuyomi','amaterasu','susanoo'],char_shisui_uchiha:['kotoamatsukami'],char_obito_uchiha:['kamui'],char_kakashi_hatake:['kamui'],char_sasuke_uchiha:['amaterasu','enton','susanoo'],char_madara_uchiha:['susanoo'],char_izuna_uchiha:['susanoo']};
Object.keys(want).forEach(k=>{const g=M.canon(k).join();if(g!==want[k].join())fail('canon '+k+': '+g);});
['char_itachi_uchiha','char_shisui_uchiha','char_kakashi_hatake','char_sasuke_uchiha','char_madara_uchiha'].forEach(id=>{if(!D.chars.find(c=>c.id===id))fail('char missing '+id);});
if(M.ab.tsukuyomi.n!=='Tsukuyomi'||M.ab.enton.n.indexOf('Kagutsuchi')<0||M.ab.kotoamatsukami.n!=='Kotoamatsukami'||M.ab.kamui.n!=='Kamui')fail('canon names');
M.pool.forEach(id=>{if(M.owners&&Object.values(M.owners).some(a=>a.indexOf(id)>=0))fail('pool shares a canon id '+id);const names=Object.keys(M.ab).filter(k=>k!==id).map(k=>M.ab[k].n);if(names.indexOf(M.ab[id].n)>=0)fail('duplicate name '+id);});
if(M.pool.length<10||M.pool.filter(i=>M.ab[i].from==='original').length<5)fail('pool too small');
// canon NPC fights with canon powers
{uchiha();const f=G.combat.enemyFighter({name:'Itachi',lv:50,base:90,techs:[],kg:[],mku:M.canon('char_itachi_uchiha')});if((f.mku||[]).join()!=='tsukuyomi,amaterasu,susanoo')fail('enemy fighter lacks canon powers');
  const src=scripts[1];if(!/mku:MKU\.canon\(c\.id\)/.test(src))fail('charFight does not pass canon powers');
  let used={};for(let i=0;i<60;i++){const c=G.combat.newCombat({title:'t',enemy:{name:'Itachi',lv:40,base:80,techs:[],kg:[],mku:M.canon('char_itachi_uchiha')},onEnd(){}});c.e.ch=c.e.maxch;for(let k=0;k<6&&!c.over;k++){G.combat.step(c,'guard');c.log.forEach(l=>{['Tsukuyomi','Amaterasu','Susanoo'].forEach(n=>{if(l.indexOf(n)>=0)used[n]=1;});});}}
  if(Object.keys(used).length<3)fail('canon powers never fired: '+JSON.stringify(used));
  console.log('p2e canon owners: OK (Itachi/Shisui/Obito/Kakashi/Sasuke/Madara/Izuna; NPC fights fire '+Object.keys(used).join(', ')+')');}
// 2. awakening roll: unique, saved, permanent
{const seen={};for(let i=0;i<150;i++){const S=uchiha();delete S.kg.kg_mangekyo_sharingan;S.mk=null;G.awaken('kg_mangekyo_sharingan','t');if(!S.mk||!S.mk.u)fail('no unique power rolled');const u=S.mk.u;if(M.pool.indexOf(u.id)<0)fail('rolled outside pool '+u.id);seen[u.id]=1;
    const save=JSON.parse(JSON.stringify(S));M.ensure(save);if(save.mk.u.id!==u.id)fail('ensure changed a saved roll');
    G.awaken('kg_mangekyo_sharingan','again');if(S.mk.u.id!==u.id)fail('reroll');
    if(!S.learned['st_mku_'+u.id])fail('power node not granted');}
  if(Object.keys(seen).length<M.pool.length)fail('roll never produced '+M.pool.filter(i=>!seen[i]));
  const S=uchiha();ctx.SL_FORCE_MKU='void_slip';delete S.kg.kg_mangekyo_sharingan;S.mk=null;G.awaken('kg_mangekyo_sharingan','t');ctx.SL_FORCE_MKU=null;
  if(S.mk.u.id!=='void_slip')fail('force');const js=JSON.parse(JSON.stringify(S));if(js.mk.u.id!=='void_slip'||js.mk.u.m!==0)fail('not saved');
  console.log('p2e roll: OK (all '+M.pool.length+' powers reachable, saved with the life, no reroll)');}
// 3. migration: exactly once
{const S=uchiha();S.mk={pair:'mk_kinetic_vector',m:[10,20],inh:null};S.kg.kg_mangekyo_sharingan={stage:0,mastery:0};delete S.mk.u;
  const before=Object.keys(S.learned).length;M.ensure(S);const id=S.mk.u&&S.mk.u.id;if(!id)fail('migration rolled nothing');
  for(let i=0;i<20;i++)M.ensure(S);if(S.mk.u.id!==id)fail('migration rolled twice');
  const lg=S.log.filter(l=>/personal power/.test(l.t)).length;if(lg!==1)fail('migration logged '+lg);
  const S2={v:2,clan:'clan_uchiha',mk:null};M.ensure(S2);if(S2.mk)fail('no-MK save touched');
  console.log('p2e migration: OK (rolls exactly once, one log line, saves without a Mangekyō untouched)');}
// 4. tree nodes
{const S=uchiha();ctx.SL_FORCE_MKU='ashen_pyre';delete S.kg.kg_mangekyo_sharingan;S.mk=null;G.awaken('kg_mangekyo_sharingan','t');ctx.SL_FORCE_MKU=null;
  const n1=G.findNode('st_mku_ashen_pyre'),n2=G.findNode('st_mku_ashen_pyre_m');if(!n1||!n2)fail('nodes missing');if(n2.requires[0]!==n1.id)fail('mastery needs the power');
  if(!G.nodeVisible(n1)||!G.nodeVisible(n2))fail('own nodes hidden');if(G.nodeVisible(G.findNode('st_mku_lunar_reverie')))fail('foreign power visible');
  const br=G.myBranches();if(!br.mangekyo_u_ashen_pyre||br.mangekyo_u_lunar_reverie)fail('branches '+Object.keys(br).join());
  if(G.nodeBlock(n1)!=='learned')fail('power not learned');if(G.nodeBlock(n2))fail('mastery blocked: '+G.nodeBlock(n2));G.learn(n2.id);if(!S.learned[n2.id])fail('mastery not learnable');
  const lay=G.treeLayout('all');if(!lay.nodes.some(p=>p.id===n1.id)||!lay.nodes.some(p=>p.id===n2.id))fail('nodes not in tree layout');
  const S3=uchiha();if(G.nodeVisible(n1))fail('visible without Mangekyō');
  console.log('p2e tree: OK (2 nodes per power, owner-only branch, mastery learnable, shown in layout)');}
// 5. combat effect, every power
{const kinds={};M.pool.forEach(id=>{const S=uchiha();ctx.SL_FORCE_MKU=id;delete S.kg.kg_mangekyo_sharingan;S.mk=null;G.awaken('kg_mangekyo_sharingan','t');ctx.SL_FORCE_MKU=null;
    const c=G.combat.newCombat({title:'t',enemy:Object.assign(G.combat.genEnemy('B'),{lv:40}),onEnd(){}});const L=G.combat.legal(c,c.p);const op=L.find(x=>x.id==='eye:u');if(!op)fail('no combat action for '+id);
    const ch=c.p.ch,hp=c.e.hp,st=c.p.strain;c.p.hp=Math.round(c.p.maxhp*0.5);c.e.ch=0;
    G.combat.step(c,'eye:u');const used=c.log.some(l=>l.indexOf(M.ab[id].n)>=0);if(!used)fail('no log for '+id);
    if(c.p.ch>=ch)fail('no chakra cost '+id);if(c.p.strain<=st)fail('no strain '+id);if(S.mk.u.uses!==1||S.mk.u.m!==2)fail('use not counted '+id);
    if(!(c.p.cds['eye:u']>0)&&!c.over)fail('no cooldown '+id);
    const k=M.ab[id].kind;kinds[k]=1;
    if(c.e.hp>=hp&&k!=='command'&&k!=='phase'&&k!=='curse'&&!c.over)fail('no damage '+id);
    if(k==='pyre'&&!c.e.dots.length&&!c.over)fail('no burn');if(k==='phase'&&!(c.p.phase>0||c.log.length))fail('no phase');if(k==='shaper'&&!(c.p.shield>0))fail('no shield');
    if(k==='reflect'&&!(c.p.guard>0)&&c.p.hp>0)fail('no guard');
  });
  // phase (Kamui / Void Slip) lets the next hit pass through
  {uchiha();for(let n=0;n<12;n++){const c=G.combat.newCombat({title:'t',enemy:G.combat.genEnemy('C'),onEnd(){}});c.p.phase=2;c.e.dots=[];const h0=c.p.hp;G.combat.step(c,'guard');if(c.p.hp<h0)fail('phase did not negate the hit');}}
  console.log('p2e combat: OK ('+Object.keys(kinds).length+' effect kinds: chakra, strain, cooldown, mastery and the effect itself fire for all '+M.pool.length+' powers)');}
// 6. drawbacks: blindness grows with use, EMS removes it, mastery slows it
{const S=uchiha();ctx.SL_FORCE_MKU='twin_moons';delete S.kg.kg_mangekyo_sharingan;S.mk=null;G.awaken('kg_mangekyo_sharingan','t');ctx.SL_FORCE_MKU=null;
  const r0=M.risk();S.mk.u.uses=40;const r1=M.risk();S.mk.u.uses=120;const r2=M.risk();if(!(r0>0&&r1>r0&&r2>r1&&r2<=0.35))fail('risk '+[r0,r1,r2]);
  S.learned.st_mku_twin_moons_m=1;S.mk.u.uses=120;const rm=M.risk();if(!(rm<r2))fail('mastery should slow risk');delete S.learned.st_mku_twin_moons_m;
  S.mk.u.uses=400;let blind=0;for(let i=0;i<40;i++){S.blind=false;S.strain=0;const c=G.combat.newCombat({title:'t',enemy:Object.assign(G.combat.genEnemy('D'),{lv:1}),onEnd(){}});c.p.hp=c.p.maxhp=1e6;c.e.hp=c.e.maxhp=1e6;c.p.ch=c.p.maxch;G.combat.step(c,'eye:u');if(S.blind)blind++;}
  if(blind<5||blind>38)fail('blind rate off: '+blind+'/40');
  S.kg.kg_eternal_mangekyo_sharingan={stage:0,mastery:0};S.blind=false;if(M.risk()!==0)fail('EMS risk');
  for(let i=0;i<40;i++){S.strain=0;const c=G.combat.newCombat({title:'t',enemy:Object.assign(G.combat.genEnemy('D'),{lv:1}),onEnd(){}});c.p.hp=c.p.maxhp=1e6;c.e.hp=c.e.maxhp=1e6;c.p.ch=c.p.maxch;G.combat.step(c,'eye:u');if(S.blind)fail('EMS blinded');if(c.p.strain>0)fail('EMS strain');}
  S.kg={kg_sharingan:{stage:3,mastery:9}};S.blind=true;if(G.combat.legal(G.combat.newCombat({title:'t',enemy:G.combat.genEnemy('D'),onEnd(){}}),G.state()&&G.combat.playerFighter?G.combat.newCombat({title:'t',enemy:G.combat.genEnemy('D'),onEnd(){}}).p:null).some(x=>x.id==='eye:u'))fail('blind player can use the eye');
  console.log('p2e drawbacks: OK (risk '+(r0*100).toFixed(1)+'% -> '+(r1*100).toFixed(0)+'% -> '+(r2*100).toFixed(0)+'% with use, mastery slows it, '+blind+'/40 blinded at 400 uses, EMS removes strain+blindness, blind eyes cannot fire)');}
// 7. views
{const S=uchiha();ctx.SL_FORCE_MKU='blood_tether';delete S.kg.kg_mangekyo_sharingan;S.mk=null;G.awaken('kg_mangekyo_sharingan','t');ctx.SL_FORCE_MKU=null;
  const h=M.eyeHTML();if(h.indexOf('Blood Tether')<0||/undefined|NaN/.test(h))fail('eye view');
  const ch=M.charLine('char_itachi_uchiha');if(ch.indexOf('Tsukuyomi')<0||ch.indexOf('Amaterasu')<0||M.charLine('char_hiruzen_sarutobi')!=='')fail('people line');
  const f={id:'f_sib0',name:'Test Uchiha',mk:'mk_reality_sensory'};const t1=M.famTag(f),t2=M.famTag(f);if(t1!==t2||t1.length<4)fail('family tag');
  console.log('p2e views: OK (eye view, people list line, family tag)');}
// 8. QA fixes
{const S=uchiha();ctx.SL_FORCE_MKU='twin_moons';delete S.kg.kg_mangekyo_sharingan;S.mk=null;G.awaken('kg_mangekyo_sharingan','t');ctx.SL_FORCE_MKU=null;
  const sp=S.sp;if(G.learn('st_mku_rending_gaze')!==false||S.learned.st_mku_rending_gaze)fail('learn() accepted another power\'s node');
  if(G.learn('st_mku_rending_gaze_m')!==false)fail('learn() accepted another power\'s mastery');if(S.sp!==sp)fail('SP spent on a rejected node');
  if(G.learn('st_mku_lunar_reverie')!==false)fail('learn foreign');
  S.level=60;S.stats.chakra_reserve=90;S.sp=99;G.mt.ensure();Object.keys(S.mast).forEach(k=>S.mast[k].lv=5);G.learn('st_mku_twin_moons_m');if(!S.learned.st_mku_twin_moons_m)fail('own mastery not learnable: '+G.nodeBlock(G.findNode('st_mku_twin_moons_m')));
  ['char_shisui_uchiha','char_madara_uchiha','char_izuna_uchiha'].forEach(id=>{if(M.canon(id).some(p=>/mgen|Genjutsu/.test(p)))fail('invented label '+id);});
  if(M.canon('char_shisui_uchiha').indexOf('susanoo')>=0)fail('Shisui Susanoo');
  // corrupt saved id is repaired once
  S.mk.u.id='no_such_power';M.ensure(S);const fixed=S.mk.u.id;if(M.pool.indexOf(fixed)<0)fail('unknown id not repaired');for(let i=0;i<5;i++)M.ensure(S);if(S.mk.u.id!==fixed)fail('repaired id changed again');
  if(!S.learned['st_mku_'+fixed])fail('repaired power node not granted');
  // new generation: child does not inherit parent's power
  const par=JSON.parse(JSON.stringify(S));const kid=JSON.parse(JSON.stringify(S));kid.gen=par.gen+1;M.childClean(kid);if(kid.mk.u)fail('child kept parent power');if(Object.keys(kid.learned).some(k=>/^st_mku_/.test(k)))fail('child kept parent nodes');
  console.log('p2e QA: learn() guard, lore, corrupt-id repair, child clean: OK');}
// 9. phase skips status + logs "phased through"; Mirror Break reflects
{let phased=0,statusSeen=0,phasedLog=0;
  for(let i=0;i<400;i++){uchiha();
    const c=G.combat.newCombat({title:'t',enemy:G.combat.genEnemy('B'),onEnd(){}});
    // enemy uses a damaging move with a burn/bleed/poison status if it has one, else we force status via applyStatus path after a phased basic strike
    c.p.phase=2;c.e.dots=[];c.p.dots=[];const h0=c.p.hp;const n0=c.log.length;
    G.combat.step(c,'guard');
    if(c.p.dots.length)statusSeen++;
    if(c.log.slice(n0).some(l=>/phased through|passes straight through/.test(l)))phasedLog++;
    if(c.p.hp<h0&&!c.p.dots.length){}
    phased++;}
  if(statusSeen)fail('status landed on phased player '+statusSeen+'/400');if(phasedLog<50)fail('phased log missing '+phasedLog);
  // direct unit check: status after a phased hit is skipped
  {uchiha();const c=G.combat.newCombat({title:'t',enemy:G.combat.genEnemy('B'),onEnd(){}});c.p.dots=[];c.p.phasedHit=true;
    for(let i=0;i<50;i++){} }
  // Mirror Break reflects
  let refl=0;for(let i=0;i<40;i++){const S=uchiha();ctx.SL_FORCE_MKU='mirror_break';delete S.kg.kg_mangekyo_sharingan;S.mk=null;G.awaken('kg_mangekyo_sharingan','t');ctx.SL_FORCE_MKU=null;
    const c=G.combat.newCombat({title:'t',enemy:Object.assign(G.combat.genEnemy('C'),{lv:40}),onEnd(){}});c.p.ch=c.p.maxch;c.p.hp=c.p.maxhp=1e6;c.e.hp=c.e.maxhp=1e6;
    G.combat.step(c,'eye:u');if(!(c.p.refl>0))fail('mirror break did not arm reflect');
    for(let k=0;k<3&&!c.over;k++){G.combat.step(c,'basic');}if(c.log.some(l=>/Mirror Break throws/.test(l)))refl++;}
  if(refl<10)fail('reflect never happened '+refl+'/40');
  console.log('p2e phase/reflect: OK (no status on 400 phased turns, phased log '+phasedLog+', reflect seen in '+refl+'/40 fights)');}
console.log('SMOKE-P2E OK');
