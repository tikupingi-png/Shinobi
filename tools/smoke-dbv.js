// dbv smoke: working jutsu debuffs + enemy vulnerabilities. Usage: node tools/smoke-dbv.js  (copy to <app>/tools/ ; reads <app>/index.html)
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=process.env.DBV_APP||path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;},set onclick(f){},set onchange(f){}};}
function makeCtx(seed,headless){
  const els={},store=Object.assign({},seed||{});
  const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
  ctx.window=ctx;ctx.SL_HEADLESS=headless!==false;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;
  vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);return {ctx,els,store};
}
const fail=m=>{throw new Error('dbv: '+m);};
const {ctx}=makeCtx(); const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,C=G.combat,V=C.dbv;
if(!V)fail('combat.dbv missing');
const realRandom=Math.random; const rnd=v=>{Math.random=()=>v;}; const unrnd=()=>{Math.random=realRandom;};
function life(clan){G.newLife({name:'T',clan:clan||'clan_senju',village:'village_konoha'});const S=G.state();S.level=30;S.rank='jonin';return S;}
function fight(en){const c=C.newCombat({title:'t',enemy:Object.assign({name:'Dummy',lv:30,base:50,techs:[],kg:[],nat:[]},en||{}),onEnd(){}});c.e.hp=c.e.maxhp=1e9;c.p.hp=c.p.maxhp=1e9;c.e.dodge=0;c.p.crit=0;c.e.crit=0;c.p.kgAtk=0;c.e.kgAtk=0;return c;}
function plain(c){c.e.nat=[];c.e.arch=null;c.e.kgs=[];c.e.sts=[];c.e.dots=[];c.e.mods=[];c.e.skip=0;c.e.ctlImm=0;c.p.sts=[];c.p.dots=[];c.p.mods=[];c.p.skip=0;c.p.ctlImm=0;c.p.guard=0;c.e.guard=0;c.e.shield=0;c.e.rev=false;}
const hit=(c,att,def,el,scale)=>{att.curEl=el||null;const r=V.dealDamage(c,att,def,2000,scale||'ninjutsu');att.curEl=null;return r;};
const fx=(s,cc,t)=>({k:'t',s,c:cc==null?1:cc,t:t||2});
life();

// 1. element classification of jutsu
{const fire=D.techs.tq_uchiha_great_fireball||Object.values(D.techs).find(t=>/Fire Release: Great Fireball/.test(t.n));
 if(V.techEl(fire)!=='fire')fail('Great Fireball is not fire: '+V.techEl(fire));
 const wat=Object.values(D.techs).find(t=>t.na==='water');if(V.techEl(wat)!=='water')fail('water na');
 const seen={};Object.values(D.techs).forEach(t=>{const e=V.techEl(t);if(e)seen[e]=(seen[e]||0)+1;});
 if(Object.keys(seen).length<5)fail('not all five natures classified '+JSON.stringify(seen));
 if(V.techEl(Object.values(D.techs).find(t=>t.t==='mangekyo')))fail('mangekyo has element');
 console.log('dbv elements: OK (jutsu per nature '+JSON.stringify(seen)+')');}

// 2. nature cycle: Fire > Wind > Lightning > Earth > Water > Fire
{const cyc=['fire','wind','lightning','earth','water'];cyc.forEach((a,i)=>{if(V.beatenBy(cyc[(i+1)%5])!==a)fail('cycle '+a);});
 const c=fight();plain(c);let w=0,r=0,n=0;
 ['fire','water','wind','earth','lightning'].forEach(el=>['fire','water','wind','earth','lightning'].forEach(nat=>{c.e.nat=[nat];const m=V.natMult(el,c.e);
   const beats=cyc[(cyc.indexOf(nat)+4)%5]===el; if(beats){if(!m.weak||m.m!==1.4)fail(el+' vs '+nat+' should be weak');w++;}
   else if(el===nat){if(!m.res||m.m!==0.85)fail('same nature should resist');r++;}
   else if(cyc[(cyc.indexOf(el)+1)%5]===nat){/* el beats nat handled above */}
   else if(cyc[(cyc.indexOf(nat)+1)%5]===el){if(!m.res||m.m!==0.7)fail(nat+' should resist '+el);r++;}
   else{if(m.m!==1)fail(el+' vs '+nat+' should be neutral');n++;}}));
 if(w!==5||r<10)fail('cycle counts '+w+'/'+r+'/'+n);
 // real damage numbers
 rnd(0.99);try{const base=hit(c,c.p,c.e,null).dmg;c.e.nat=['wind'];const weak=hit(c,c.p,c.e,'fire').dmg,res=hit(c,c.p,c.e,'lightning').dmg,same=hit(c,c.p,c.e,'wind').dmg;
  const rw=weak/base,rr=res/base,rs=same/base;if(Math.abs(rw-1.4)>0.02)fail('weakness x'+rw);if(Math.abs(rr-0.7)>0.02)fail('lightning should be beaten by wind? x'+rr);if(Math.abs(rs-0.85)>0.02)fail('same x'+rs);
  c.e.nat=['lightning'];const w2=hit(c,c.p,c.e,'wind').dmg/base;if(Math.abs(w2-1.4)>0.02)fail('Weak to Wind (lightning enemy) x'+w2);
  console.log('dbv nature damage: OK (weak x'+rw.toFixed(2)+', resisted x'+rr.toFixed(2)+', same x'+rs.toFixed(2)+'; lightning foe weak to Wind x'+w2.toFixed(2)+')');}finally{unrnd();}
 // KG + archetype
 rnd(0.99);try{c.e.nat=[];c.e.kgs=['kg_mokuton'];const base=hit(c,c.p,c.e,null).dmg,k=hit(c,c.p,c.e,'fire').dmg/base;if(Math.abs(k-1.3)>0.02)fail('mokuton fire x'+k);
  c.e.kgs=[];c.e.arch=null;const bn=hit(c,c.p,c.e,null,'ninjutsu').dmg,bg=hit(c,c.p,c.e,null,'genjutsu').dmg;c.e.arch='taijutsu';const a=hit(c,c.p,c.e,null,'ninjutsu').dmg/bn,b=hit(c,c.p,c.e,null,'genjutsu').dmg/bg;if(Math.abs(a-1.12)>0.02||Math.abs(b-0.92)>0.02)fail('archetype '+a+' '+b);
  console.log('dbv kg/archetype: OK (Mokuton weak to Fire x'+k.toFixed(2)+'; ninjutsu vs taijutsu x'+a.toFixed(2)+', genjutsu x'+b.toFixed(2)+')');}finally{unrnd();}}

// 3. every debuff applies, ticks and expires
const NAMES=Object.keys(D.techs).reduce((a,id)=>{(D.techs[id].e||[]).forEach(e=>{if(e.k==='t'&&a.indexOf(e.s)<0)a.push(e.s);});return a;},[]);
{const ctl=[],dot=[],other=[];
 NAMES.forEach(nm=>{const id=V.stsId(nm),info=V.STS[id];if(!info)fail('no STS for '+nm);
  const c=fight();plain(c);rnd(0);try{V.applyStatus(c,c.p,c.e,fx(nm,1,3));}finally{unrnd();}
  const e=c.e,hp0=e.hp;
  if(info.k==='dot'){if(!e.dots.length)fail(nm+' did not apply a DoT');V.endTurn(c,e,c.p);if(e.hp>=hp0)fail(nm+' did not tick');let g=0;while(e.dots.length&&g++<8)V.endTurn(c,e,c.p);if(e.dots.length)fail(nm+' never expired');dot.push(nm);}
  else if(info.k==='ctl'){if(!(e.skip>0)||!(e.sts||[]).some(s=>s.k==='ctl'))fail(nm+' did not stun');if(V.expoOf(e)<=1.4)fail(nm+' no exposure');
    if(!V.cannotAct(c,e))fail(nm+' did not lose the turn');let g=0;while((e.sts||[]).length&&g++<8)V.endTurn(c,e,c.p);if((e.sts||[]).length)fail(nm+' never expired');if(V.expoOf(e)>1)fail(nm+' exposure stuck');ctl.push(nm);}
  else if(info.k==='fum'||info.k==='blind'||info.k==='seal'){if(!(e.sts||[]).some(s=>s.k===info.k))fail(nm+' not applied');let g=0;while((e.sts||[]).length&&g++<8)V.endTurn(c,e,c.p);if((e.sts||[]).length)fail(nm+' never expired');other.push(nm);}
  else if(info.k==='drain'){if(e.ch>=e.maxch)fail(nm+' did not drain');const c0=e.ch;V.endTurn(c,e,c.p);if(e.ch>c0)fail(nm+' regen not blocked');let g=0;while((e.sts||[]).length&&g++<8)V.endTurn(c,e,c.p);e.ch=0;V.endTurn(c,e,c.p);if(!(e.ch>0))fail(nm+' regen never returns');other.push(nm);}
  else{const lab=e.mods.filter(m=>m.lab);if(!lab.length&&info.k!=='stag')fail(nm+' no mod');if(!e.mods.some(m=>m.k==='dodge'&&m.v<0))fail(nm+' no evade penalty');let g=0;while(e.mods.length&&g++<8)V.endTurn(c,e,c.p);if(e.mods.length)fail(nm+' never expired');other.push(nm);}});
 console.log('dbv statuses: OK ('+NAMES.length+' status names from jutsu data all apply, tick and expire: control '+ctl.join('/')+'; dot '+dot.join('/')+'; other '+other.join('/')+')');}

// 4. stat debuffs (x effects): apply, expire, drain, no infinite stacking
{const c=fight();plain(c);const m={name:'Weaken',cat:'deb'};const txt=[];
  // via a real deb jutsu
 const dj=Object.keys(D.techs).find(id=>D.techs[id].g==='deb'&&(D.techs[id].e||[]).some(e=>e.k==='x'&&e.st==='strength'));
 const mv=C.enemyFighter({name:'x',lv:30,base:50,techs:[dj],kg:[]}).moves.find(q=>q.tid===dj);c.p.moves=[mv];rnd(0.99);
 try{for(let i=0;i<12;i++){c.p.ch=c.p.maxch;c.p.cds={};C.step(c,mv.id);}}finally{unrnd();}
 const neg=c.e.mods.filter(q=>q.v<0&&q.k==='atk');if(neg.length>1)fail('same jutsu stacked '+neg.length+' atk debuffs');
 if(!neg.length)fail('strength debuff not applied');
 // many different sources: total floor
 for(let i=0;i<10;i++)V.setMod(c.e,'atk',-30,3,'src'+i);if(V.modSum(c.e,'atk')<-50)fail('atk floor '+V.modSum(c.e,'atk'));
 for(let i=0;i<10;i++)V.setMod(c.e,'dodge',-30,3,'d'+i);if(V.modSum(c.e,'dodge')<-40)fail('dodge floor');
 for(let i=0;i<10;i++)V.setMod(c.e,'def',-30,3,'f'+i);if(V.modSum(c.e,'def')<-40)fail('def floor');
 // defence down really increases damage taken
 plain(c);rnd(0.99);try{const base=hit(c,c.p,c.e,null).dmg;V.setMod(c.e,'def',-40,3,'DefDown');const dd=hit(c,c.p,c.e,null).dmg;if(!(dd>base*1.15))fail('defence down does nothing '+base+' -> '+dd);
  plain(c);V.setMod(c.p,'atk',-40,3,'Weak');const wk=hit(c,c.p,c.e,null).dmg;if(!(wk<base*0.75))fail('attack down does nothing');
  // chakra drain debuff
  plain(c);const cj=Object.keys(D.techs).find(id=>(D.techs[id].e||[]).some(e=>e.k==='x'&&e.st==='chakra_reserve'));
  const mv2=C.enemyFighter({name:'x',lv:30,base:50,techs:[cj],kg:[]}).moves.find(q=>q.tid===cj);c.p.moves=[mv2];c.p.ch=c.p.maxch;c.e.ch=c.e.maxch;c.p.cds={};C.step(c,mv2.id);if(!(c.e.ch<c.e.maxch))fail('chakra debuff does not drain');
  console.log('dbv stat debuffs: OK (recast refreshes, floors atk -50/def -40/evade -40, defence down x'+(dd/base).toFixed(2)+', attack down x'+(wk/base).toFixed(2)+', chakra drain works)');}finally{unrnd();}}

// 5. no infinite stacking of statuses
{const c=fight();plain(c);rnd(0);try{
  for(let i=0;i<40;i++){V.applyStatus(c,c.p,c.e,fx('burning',1,5));V.applyStatus(c,c.p,c.e,fx('poisoned',1,5));V.applyStatus(c,c.p,c.e,fx('bleeding',1,5));V.applyStatus(c,c.p,c.e,fx('paralysed',1,5));V.applyStatus(c,c.p,c.e,fx('stunned',1,5));V.applyStatus(c,c.p,c.e,fx('confused',1,5));V.applyStatus(c,c.p,c.e,fx('blinded',1,5));V.applyStatus(c,c.p,c.e,fx('slowed',1,5));}
  if(c.e.dots.length>3)fail('dots stacked '+c.e.dots.length);const ids=c.e.dots.map(d=>d.id);if(new Set(ids).size!==ids.length)fail('duplicate dot types');
  c.e.dots.forEach(d=>{if(d.pct>0.07||d.t>5)fail('dot out of bounds '+JSON.stringify(d));});
  if(c.e.skip>2)fail('skip stacked '+c.e.skip);if((c.e.sts||[]).length>4)fail('status list grew');
  if(c.e.mods.filter(m=>m.k==='dodge').length>2)fail('dodge mods stacked');
  console.log('dbv stacking: OK (40 re-applications each: dots '+c.e.dots.length+', skip '+c.e.skip+', statuses '+c.e.sts.length+', mods '+c.e.mods.length+')');}finally{unrnd();}
 // stun-lock: immunity after a control effect
 const d=fight();plain(d);rnd(0);try{let stuns=0;for(let t=0;t<12;t++){const before=d.e.skip;V.applyStatus(d,d.p,d.e,fx('stunned',1,2));if(d.e.skip>before)stuns++;V.cannotAct(d,d.e);V.endTurn(d,d.e,d.p);}
  if(stuns>4)fail('stun-lock: '+stuns+' stuns in 12 turns');if(stuns<2)fail('immunity too long: '+stuns);console.log('dbv stun-lock guard: OK ('+stuns+' stuns in 12 turns)');}finally{unrnd();}}

// 6. a stunned / paralysed / trapped enemy takes the bonus (and cannot dodge)
{const c=fight();plain(c);c.e.dodge=45;rnd(0.3);try{
  const miss=hit(c,c.p,c.e,null);if(!miss.dodged)fail('control sample: baseline should dodge');
  rnd(0.99);const base=hit(c,c.p,c.e,null).dmg;
  const res={};[['stunned',1.7],['paralysed',1.9],['frozen',1.7],['bound',1.5],['hypnotised',1.6],['confused',1.25]].forEach(([nm,m])=>{plain(c);c.e.dodge=45;rnd(0);V.applyStatus(c,c.p,c.e,fx(nm,1,2));rnd(0.3);
    const h=hit(c,c.p,c.e,null);if(nm!=='confused'&&h.dodged)fail(nm+' enemy dodged');rnd(0.99);const d=hit(c,c.p,c.e,null).dmg;const r=d/base;res[nm]=r.toFixed(2);if(Math.abs(r-m)>0.03)fail(nm+' bonus x'+r+' expected x'+m);});
  // exploit highlight + cap with a nature weakness on top
  plain(c);rnd(0);V.applyStatus(c,c.p,c.e,fx('paralysed',1,2));c.e.nat=['wind'];rnd(0.99);const top=hit(c,c.p,c.e,'fire');const rt=top.dmg/base;
  if(rt>2.25)fail('cap broken x'+rt);if(rt<2.1)fail('cap not reached x'+rt);
  // and the player is hurt less by the same state
  plain(c);rnd(0);V.applyStatus(c,c.e,c.p,fx('stunned',1,2));rnd(0.99);c.e.curEl=null;const pb=V.dealDamage(c,c.e,c.p,2000,'ninjutsu').dmg;plain(c);const pn=V.dealDamage(c,c.e,c.p,2000,'ninjutsu').dmg;if(!(pb/pn>1.2&&pb/pn<1.4))fail('player exposure x'+pb/pn);
  console.log('dbv exploit: OK (bonus '+JSON.stringify(res)+'; paralysed + weak capped at x'+rt.toFixed(2)+'; stunned player takes x'+(pb/pn).toFixed(2)+')');}finally{unrnd();}}

// 7. enemy debuffs hit the player: a stunned player loses the turn, blind misses, seal removes jutsu
{const c=fight();plain(c);const hp=c.e.hp;rnd(0);V.applyStatus(c,c.e,c.p,fx('stunned',1,2));unrnd();
 if(!(c.p.skip>0))fail('player not stunned');rnd(0.99);try{C.step(c,'basic');}finally{unrnd();}
 if(c.e.hp<hp)fail('stunned player still attacked');if(!c.log.some(l=>/You are stunned and cannot act/.test(l)))fail('no stun log '+c.log.slice(-4));
 plain(c);rnd(0);V.applyStatus(c,c.e,c.p,fx('blinded',1,3));unrnd();rnd(0.1);let miss=hit(c,c.p,c.e,null);unrnd();if(!miss.blind||!miss.dodged)fail('blind did not miss');
 plain(c);const mv=C.enemyFighter({name:'x',lv:30,base:50,techs:[Object.keys(D.techs).find(id=>D.techs[id].g==='off'&&D.techs[id].r==='D'&&D.techs[id].t!=='mangekyo'&&(D.techs[id].e||[]).some(e=>e.k==='d'))],kg:[]}).moves[0];c.p.moves=[mv];c.p.ch=c.p.maxch;
 if(!C.legal(c,c.p).some(x=>x.id===mv.id))fail('move not legal before seal');rnd(0);V.applyStatus(c,c.e,c.p,fx('sealed',1,2));unrnd();if(C.legal(c,c.p).some(x=>x.id===mv.id))fail('sealed player can use jutsu');
 let g=0;rnd(0.99);try{while((c.p.sts||[]).length&&g++<8)V.endTurn(c,c.p,c.e);}finally{unrnd();}if(!C.legal(c,c.p).some(x=>x.id===mv.id))fail('seal never lifted');
 // enemy AI really inflicts statuses on the player in full fights
 let inflicted=0;const tj=Object.keys(D.techs).filter(id=>(D.techs[id].e||[]).some(e=>e.k==='t'&&/stun|paraly|bound|burning|poison|bleed|confus|blind|sealed|slow/.test(e.s))&&(D.techs[id].e||[]).some(e=>e.k==='d')&&D.techs[id].r!=='S'&&D.techs[id].t!=='mangekyo').slice(0,25);
 for(let i=0;i<120;i++){const cc=C.newCombat({title:'t',enemy:{name:'Caster',lv:30,base:55,techs:[tj[i%tj.length]],kg:[]},onEnd(){}});for(let k=0;k<8&&!cc.over;k++)C.step(cc,'guard');if(cc.log.some(l=>/^[^🛡]*(You are|You take|Your jutsu)/.test(l)&&/(burning|poisoned|bleeding|stunned|paralysed|bound|confused|blinded|sealed|slowed|frozen|off balance|trance|damage from)/.test(l)))inflicted++;}
 if(inflicted<10)fail('enemies rarely inflict debuffs on the player ('+inflicted+'/120)');
 console.log('dbv enemy debuffs on you: OK (stun skips your turn, blind misses, seal removes jutsu; enemy casters inflicted a status in '+inflicted+'/120 test fights)');}

// 8. reveal message, weakness highlight, status chips
{const S=life('clan_senju');delete S.kg.kg_byakugan;delete S.kg.kg_sharingan;delete S.kg.kg_rinnegan;
 const fire=Object.keys(D.techs).find(id=>V.techEl(D.techs[id])==='fire'&&D.techs[id].g==='off'&&D.techs[id].t!=='mangekyo');const mv=C.enemyFighter({name:'x',lv:30,base:50,techs:[fire],kg:[]}).moves.find(q=>q.tid===fire);
 if(!mv||mv.el!=='fire')fail('fire jutsu move el '+(mv&&mv.el));
 const c=fight({nat:['wind']});plain(c);c.e.nat=['wind'];c.p.moves=[mv];c.p.ch=c.p.maxch;
 if(!/nature unknown/.test(V.sideHTML(c.e)))fail('nature should be hidden before the first hit');
 rnd(0.99);try{C.step(c,mv.id);}finally{unrnd();}
 if(!c.log.some(l=>/^🎯 Weak to Fire!/.test(l)))fail('no weakness message: '+c.log.slice(-5).join(' | '));
 if(!c.e.rev)fail('not revealed');const h=V.sideHTML(c.e);if(!/Weak to Fire/.test(h)||!/Wind/.test(h)||!/cb-side flash/.test(h))fail('chips/flash missing: '+h.slice(0,300));
 // neutral first hit still reveals
 const c2=fight({nat:['earth']});plain(c2);c2.e.nat=['earth'];rnd(0.99);try{C.step(c2,'basic');}finally{unrnd();}if(!c2.e.rev||!c2.log.some(l=>/You read Dummy: Earth nature · weak to Lightning/.test(l)))fail('neutral reveal '+c2.log.slice(-3).join('|'));
 // resisted message
 const c3=fight();plain(c3);c3.e.nat=['water'];c3.e.rev=true;c3.p.moves=[mv];c3.p.ch=c3.p.maxch;rnd(0.99);try{C.step(c3,mv.id);}finally{unrnd();}if(!c3.log.some(l=>/^🛡 Dummy resists Fire/.test(l)))fail('no resist message '+c3.log.slice(-4).join('|'));
 // eyes reveal at once
 const S2=life('clan_hyuga');S2.kg.kg_byakugan={stage:0,mastery:0};const c4=C.newCombat({title:'t',enemy:{name:'Eyed',lv:20,base:40,techs:[],kg:[],nat:['lightning']},onEnd(){}});if(!c4.e.rev||!c4.log.some(l=>/Your Byakugan reads Eyed: Lightning nature · weak to Wind/.test(l)))fail('byakugan reveal '+c4.log.join('|'));
 const S3=life('clan_senju');delete S3.kg.kg_byakugan;const c5=C.newCombat({title:'t',enemy:{name:'Eyed',lv:20,base:40,techs:[],kg:[]},onEnd(){}});if(c5.e.rev&&!c5.log.some(l=>/reads/.test(l)))fail('reveal without message');
 // exploit message + status chips
 const c6=fight();plain(c6);rnd(0);V.applyStatus(c6,c6.p,c6.e,fx('paralysed',1,2));unrnd();c6.e.rev=true;const hh=V.sideHTML(c6.e);if(!/paralysed ×1\.9/.test(hh))fail('paralysed chip '+hh.slice(0,200));
 rnd(0.99);try{C.step(c6,'basic');}finally{unrnd();}if(!c6.log.some(l=>/^💥 Exploit! Dummy is paralysed — ×1\.9 damage\./.test(l)))fail('exploit message '+c6.log.slice(-5).join('|'));
 console.log('dbv reveal: OK ("🎯 Weak to Fire!", neutral read-out after the first hit, resist message, Byakugan reveals at once, exploit message + chips + flash)');}

// 9. old saves and old in-memory fighters load / run unchanged
{const {ctx:c1,store}=makeCtx();const G1=c1.ShinobiLife;G1.newLife({name:'Old',clan:'clan_uchiha',village:'village_konoha'});const S=G1.state();S.level=25;S.rank='chunin';
 const old=JSON.parse(JSON.stringify(S));delete old.nat;delete old.natures;delete old.nature;delete old.sts;store.shinobiLifeSave_v2=JSON.stringify(old);
 const {ctx:c2}=makeCtx(store,false);const G2=c2.ShinobiLife,S2=G2.state();if(!S2||S2.name!=='Old')fail('old save not loaded');
 for(let i=0;i<3;i++){const c=G2.combat.newCombat({title:'t',enemy:G2.combat.genEnemy('C'),onEnd(){}});G2.combat.autoResolve(c);if(!c.over)fail('old save fight did not finish');}
 // fighter objects without the new fields (a fight saved mid-way by an older version)
 const c=G2.combat.newCombat({title:'t',enemy:G2.combat.genEnemy('B'),onEnd(){}});[c.p,c.e].forEach(f=>{delete f.sts;delete f.ctlImm;delete f.nat;delete f.arch;delete f.rev;});
 const GC=G2.combat;
 for(let i=0;i<6&&!c.over;i++)GC.step(c,'basic');GC.dbv.sideHTML(c.e);GC.dbv.sideHTML(c.p);
 console.log('dbv old save: OK (save without natures loads, fights finish, fighters without the new fields still step and render)');}

// 10. 12 random lives with combat (auto + manual) run without errors
{const clans=['clan_uchiha','clan_hyuga','clan_senju','clan_uzumaki','clan_nara','clan_aburame','clan_inuzuka','clan_yamanaka','clan_akimichi','clan_hatake','clan_yuki','clan_sarutobi'];
 let fights=0,notes=0,statuses=0;const rr={};
 for(let L=0;L<12;L++){const {ctx:cx}=makeCtx();const GX=cx.ShinobiLife;
  const cl=clans.find((q,i)=>i>=L&&GX.clanNodes&&GX.clanNodes(q).length)||'clan_senju';
  GX.newLife({name:'R'+L,clan:cl,village:'village_konoha'});
  for(let y=0;y<45&&GX.state().alive;y++){GX.ageUp();
    if(y>8&&y%3===0&&GX.state().alive){const S=GX.state();const k=['D','C','B','A','S'][Math.min(4,Math.floor(y/9))];for(let q=0;q<2;q++){const c=GX.combat.newCombat({title:'t',enemy:GX.combat.genEnemy(k),lethal:q===0,onEnd(){}});
      if(L%2)GX.combat.autoResolve(c);else{let g=0;while(!c.over&&g++<70){const o=GX.combat.legal(c,c.p);GX.combat.step(c,o[Math.floor(Math.random()*o.length)].id);}if(!c.over)GX.combat.finish(c,'draw');}
      fights++;c.log.forEach(l=>{if(/Weak to|Exploit|resists|You read/.test(l))notes++;if(/stunned|burning|poisoned|bleeding|paralysed|confused|bound|blinded|sealed|slowed|trance|frozen|off balance/.test(l))statuses++;});
      if(!isFinite(c.p.hp)||!isFinite(c.e.hp)||c.e.dots.some(d=>!isFinite(d.pct)))fail('NaN in fight');
      if(GX.state()&&GX.state().alive===false)break;}}}
  rr[L]=GX.state().age;}
 console.log('dbv 12 random lives: OK ('+fights+' fights, '+notes+' vulnerability log lines, '+statuses+' status log lines, no errors)');}
console.log('SMOKE-DBV OK');
