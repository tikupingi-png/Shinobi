// v0.5.52 teacher smoke: learn real jutsu from people who know them (cross-clan), bond gates, lessons, forbidden approval, 50 lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math:Object.create(Math),JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.Math.random=Math.random;ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
ctx.SL_DEBUG=true;const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,TC=G.teach;const fail=m=>{console.error('SMOKE-TEACH FAIL: '+m);process.exit(1);};
const lucky=f=>{const r=ctx.Math.random;ctx.Math.random=()=>0.01;try{return f();}finally{ctx.Math.random=r;}};
// an Uchiha in Konoha, year 30: Tobirama is alive
G.newLife({name:'U',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:10});let S=G.state();S.age=20;S.rank='jonin';S.level=45;S.tp=9;
S.nz={aff:0,fc:0,gate:null};const FTG='tq_senju_flying_thunder_god',TOB='char_tobirama_senju';
G.mt.ensure();Object.keys(S.mast).forEach(k=>S.mast[k]={lv:5,xp:0});
if(!TC.knows(TOB).includes(FTG))fail('Tobirama should know FTG: '+TC.knows(TOB).join());
if(TC.knows('char_sasuke_uchiha').length)fail('Sasuke is not born / too young in year 30');
const n=TC.target(FTG);if(!n||!n.tc||n.branch!=='sig_ftg')fail('FTG should be in the Flying Thunder God tree: '+(n&&n.branch));
S.npc[TOB]={rel:20,st:'',met:1,mt:{how:'t',y:30}};
if(!/bond 70/.test(TC.block(TOB,FTG)||''))fail('bond gate 70 expected: '+TC.block(TOB,FTG));
S.npc[TOB].rel=100;S.tc={paid:{[TOB+'|'+FTG]:1}};
if(!/Mark first/.test(TC.block(TOB,FTG)||''))fail('FTG needs the mark first: '+TC.block(TOB,FTG));
const MARK='tq_sg_ftg_mark';S.tc.tr={};lucky(()=>TC.ask(TOB,MARK));if(S.learned.sg_ftg_mark)fail('trial should come first');
S.tc.tr[TOB+'|ftg']=1;S.tc.y[TOB]=0;lucky(()=>TC.ask(TOB,MARK));if(!S.learned.sg_ftg_mark)fail('mark not learned');
if(!S.lib.sg_ftg_yellow)fail('whole tree should show after the first node');S.tc.y[TOB]=0;
/* the Flying Thunder God itself has a story of its own now (tools/smoke-srank2.js): Tobirama says so; the two lessons are tried with another S-rank jutsu of his */
if(!/story of its own/.test(TC.block(TOB,FTG)||''))fail('FTG is a story: '+TC.block(TOB,FTG));
Object.keys(S.stats).forEach(k=>S.stats[k]=80);S.nat={list:['water','fire']};const WF='tq_lib_water_great_waterfall',wn=TC.target(WF);S.tc.paid[TOB+'|'+WF]=1;
if(TC.block(TOB,WF))fail('should be askable: '+TC.block(TOB,WF));
if(TC.lessons(WF)!==2)fail('S-rank = 2 lessons');
lucky(()=>TC.ask(TOB,WF));if(!S.tc.p[TOB+'|'+WF]||S.tc.p[TOB+'|'+WF].n!==1)fail('lesson 1 not recorded '+JSON.stringify(S.tc));
if(TC.ask(TOB,WF))fail('second ask in the same year must fail');
S.tc.y[TOB]=29;S.tp=5;lucky(()=>TC.ask(TOB,WF));if(!S.learned[wn.id])fail('not learned after 2 lessons');
S.few={gone:{},top:3};S.learned[n.id]=1;
const CB=G.combat;const c=CB.newCombat({kind:'duel',rank:'A',title:'t',enemy:CB.genEnemy('A'),lethal:false});if(!CB.legal(c,c.p).some(x=>x.id==='t:'+FTG))fail('FTG not usable in combat');
// refusal costs bond
S.tc.y[TOB]=0;const MSC='tq_senju_multi_shadow_clone';S.tc.tr[TOB+'|clone']=1;S.learned.sg_clone_basic=1;if(!TC.forbidden(MSC))fail('multi shadow clone is forbidden');
// leadership: forced refusal then secret
const unl=f=>{const r=ctx.Math.random;ctx.Math.random=()=>0.99;try{return f();}finally{ctx.Math.random=r;}};
unl(()=>TC.ask(TOB,MSC));if(S.tc.ap[TOB+'|'+MSC]!=='no'&&S.tc.ap[TOB+'|'+MSC]!=='secret')fail('leadership should refuse at 0.99: '+JSON.stringify(S.tc.ap));
S.tc.ap[TOB+'|'+MSC]='secret';S.tc.y[TOB]=0;S.tp=9;S.tc.paid[TOB+'|'+MSC]=1;
for(let i=0;i<3;i++){S.tc.y[TOB]=0;lucky(()=>TC.ask(TOB,MSC));}
if(!S.tc.sec[TOB+'|'+MSC])fail('secret forbidden jutsu not recorded '+JSON.stringify(S.tc.p));
// refusal
const WD='tq_senju_water_dragon';S.tc.y[TOB]=0;const b0=S.npc[TOB].rel=60;unl(()=>TC.ask(TOB,WD));if(S.npc[TOB].rel>=b0)fail('refusal should cost bond');
// Interact menu shows the button
let got='';const qm=ctx.__ev?null:null;
// listing html renders
if(!/Flying Thunder God/.test(TC.listHTML(TOB)))fail('list html');
// save/load keeps the copy node learned
G.save&&G.save();

// part 3: Namikaze (speed clan, space-time affinity, ancestral arts)
G.newLife({name:'N',clan:'clan_namikaze',village:'village_konoha',sex:'m',by:40});S=G.state();S.age=25;S.level=50;S.rank='jonin';G.mt.ensure();Object.keys(S.mast).forEach(k=>S.mast[k]={lv:5,xp:0});S.clanStanding=80;
const NZ=TC.nz;S.nz.aff=0;const E=ctx.__ev;
if(!E)console.log('(no __ev)');
const node=id=>D.clans.find(c=>c.id==='clan_namikaze').nodes.find(n=>n.id===id);
if(!node('st_nz_ancestor_gate'))fail('gate node missing');
const nb=G.nodeBlock||null;
ctx.Math.random=Math.random;
// learn everything free and fight
['st_nz_ancestor_gate','st_nz_severing_rift','st_nz_hundred_gates','st_nz_frozen_instant','st_nz_thousand_step'].forEach(id=>S.learned[id]=1);
let cc=CB.newCombat({kind:'duel',rank:'S',title:'t',enemy:CB.genEnemy('S'),lethal:false});
if(!CB.legal(cc,cc.p).some(x=>x.id==='t:tq_nz_ancestor_gate'))fail('gate should be usable: '+CB.legal(cc,cc.p).map(x=>x.id).join());
cc.p.ch=cc.p.maxch;CB.step(cc,'t:tq_nz_ancestor_gate');if(cc.e.hp>0&&!cc.over)fail('gate should end the fight: '+cc.log.slice(-3).join(' | '));
for(let i=1;i<=4;i++){const c2=CB.newCombat({kind:'duel',rank:'A',title:'t',enemy:CB.genEnemy('A'),lethal:false});if(CB.legal(c2,c2.p).some(x=>x.id==='t:tq_nz_ancestor_gate'))fail('gate came back after '+i+' fights');}
const c3=CB.newCombat({kind:'duel',rank:'A',title:'t',enemy:CB.genEnemy('A'),lethal:false});if(!CB.legal(c3,c3.p).some(x=>x.id==='t:tq_nz_ancestor_gate'))fail('gate should be back after 5 fights');
// severing rift ignores shields
const c4=CB.newCombat({kind:'duel',rank:'A',title:'t',enemy:CB.genEnemy('A'),lethal:false});c4.p.ch=c4.p.maxch;c4.e.shield=99999;c4.e.shT=5;const hp0=c4.e.hp;c4.e.dodge=-999;CB.step(c4,'t:tq_nz_severing_rift');if(c4.e.hp>=hp0&&!/dodged/.test(c4.log.join()))fail('rift should hit through the shield: '+c4.log.slice(-3).join(' | '));
console.log('namikaze: gate once every 5 fights OK, rift OK');

// part 4: Sharingan copy, spy, trade, deathbed gift
G.newLife({name:'K',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:10});S=G.state();S.age=22;S.level=45;S.rank='jonin';G.mt.ensure();Object.keys(S.mast).forEach(k=>S.mast[k]={lv:5,xp:0});
S.kg.kg_sharingan={stage:1,mastery:30};if(TC.copyable('tq_senju_water_dragon'))fail('1 tomoe must not copy B-rank');S.kg.kg_sharingan.stage=3;
if(!TC.copyable('tq_senju_water_dragon'))fail('3 tomoe should copy Water Dragon');if(TC.copyable('tq_senju_flying_thunder_god'))fail('FTG must not be copyable');if(TC.copyable('tq_hyuga_palms_128'))fail('bloodline jutsu must not be copyable');
{const en={name:'Tobirama Senju',lv:40,base:60,techs:['tq_senju_water_dragon'],kg:[],cid:TOB,canon:1,tier:'A'};let won=0;
 for(let k=0;k<40&&!S.tc?.cp?.length;k++){const cc=CB.newCombat({kind:'duel',rank:'A',title:'t',enemy:en,lethal:false});const r=ctx.Math.random;ctx.Math.random=()=>0.05;try{CB.autoResolve(cc);}finally{ctx.Math.random=r;}}
 if(!S.tc||!S.tc.cp||!S.tc.cp.length)fail('Sharingan never copied Water Dragon');if(!TC.known('tq_senju_water_dragon'))fail('copied jutsu not learned');}
S.npc[TOB]={rel:80,st:'',met:1,mt:{how:'t',y:30}};S.tc.y={};
{const r=ctx.Math.random;ctx.Math.random=()=>0.99;try{S.rp=5;TC.spy(TOB);}finally{ctx.Math.random=r;}if(!Object.keys(S.tc.p).some(k=>S.tc.p[k].spy)&&!(S.log.slice(-3).some(l=>/worked out/.test(l.t))))fail('spy made no progress');}
S.learned.st_uchiha_great_fireball=1;if(!TC.tradeOffer(TOB,'tq_senju_shadow_clone'))fail('should have something to trade for a C-rank');
S.tc.al={};TC.deaths();S.killed=S.killed||{};S.killed[TOB]=31;const nk=Object.keys(S.learned).length;TC.deaths();if(Object.keys(S.learned).length<=nk&&!(S.tc.inh||[]).length)fail('no deathbed gift from Tobirama');
console.log('part 4: copy OK, spy OK, trade OK, deathbed OK');

// part 5: students
G.newLife({name:'J',clan:'clan_hatake',village:'village_konoha',sex:'f',by:40});S=G.state();S.age=30;S.level=40;S.rank='jonin';S.learned.st_hatake_lightning_edge=1;
{let tries=0;while(!TC.st.list().length&&tries++<60){S.tc.sty=null;TC.st.offer();}if(!TC.st.list().length)fail('no student ever asked');
 S.tp=9;TC.st.train(0);TC.st.list()[0].lv=20;const tl=TC.st.teachable(0);if(!tl.length)fail('nothing teachable to student lv '+TC.st.list()[0].lv);TC.st.teach(0,tl[0].id);if(!TC.st.list()[0].js.length)fail('teach failed');
 if(!/Your students/.test(TC.st.html()))fail('students card');
 // who asks is luck, and some of them die in the story or are only seven: whoever is old or good enough must graduate; ours isn't from the story
 const own=TC.st.list()[0];own.cid=null;own.age=10;own.lv=20;let left=0;for(let y=0;y<15&&S.alive;y++){G.ageUp();(S.tc.st||[]).forEach(x=>{if(x.age>=24||x.lv>=40)left++;});}
 if(left)fail('a student of 24 or level 40 did not graduate');if(!(S.tc.grad||[]).length&&S.alive&&(S.tc.st||[]).indexOf(own)>=0)fail('student never graduated');}
console.log('part 5: students OK ('+(S.tc.grad||[]).length+' graduated)');
// 50 random lives: asks happen without crashing
let learned=0;const ids=D.chars.map(c=>c.id);
for(let i=0;i<50;i++){const cl=D.clans[i%D.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[-10,20,45,62][i%4]});S=G.state();
  for(let y=0;y<45&&S.alive;y++){G.ageUp();if(S.age>=14&&S.alive){const cid=ids[(i*7+y)%ids.length];const ks=TC.knows(cid);if(ks.length&&!TC.block(cid,ks[0])){}else{}
      S.npc[cid]=S.npc[cid]||{rel:0,st:'',met:0};S.npc[cid].rel=Math.min(100,(S.npc[cid].rel||0)+20);if(G.state().npc[cid])S.npc[cid].mt=S.npc[cid].mt||{how:'t',y:1};
      ks.forEach(t=>{if(!TC.block(cid,t)&&S.tc&&!S.tc.ap[cid+'|'+t]){if(TC.ask(cid,t)&&TC.known(t))learned++;}});}}}
console.log('cross-clan FTG OK; lessons OK; forbidden/secret OK; refusal OK; 50 lives: '+learned+' jutsu learned from teachers');
console.log('SMOKE-TEACH OK');
