// Smoke test: extracts scripts from index.html, syntax-checks them, then runs headless lives + a stub-DOM render pass.
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process');
const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
if(scripts.length!==2)throw new Error('expected 2 inline scripts, got '+scripts.length);
const tmp=path.join(require('os').tmpdir(),'shinobi_game_check.js');
fs.writeFileSync(tmp,scripts[1]); cp.execFileSync('node',['--check',tmp]); console.log('node --check game script: OK');
fs.writeFileSync(tmp,scripts[0]); cp.execFileSync('node',['--check',tmp]); console.log('node --check data script: OK');
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;},set onclick(f){},set onchange(f){}};}
function makeCtx(headless){
  const els={}; const store={};
  const document={getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]};
  const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document,
    localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
  ctx.window=ctx; ctx.SL_HEADLESS=headless; ctx.SL_AUTO=true; ctx.SL_NO_NEWLIFE=true;
  vm.createContext(ctx); vm.runInContext(scripts[0],ctx); vm.runInContext(scripts[1],ctx);
  return {ctx,els};
}
const {ctx}=makeCtx(true); const G=ctx.ShinobiLife, D=ctx.SHINOBI_DATA;
const clans=D.clans.map(c=>c.id);
let lives=0,maxAge=0,stats={kg:0,mk:0,ems:0,kage:0,learned:0,uch:0,shar:0};
function playLife(clan,village,opts){
  G.newLife({name:'Test',clan,village});
  let S=G.state(),guard=0;
  while(S.alive&&guard++<130){
    // spend energy like a player
    for(let i=0;i<4&&S.alive;i++){
      const r=Math.random();
      if(S.age<6)break;
      if(S.rank==='student'||r<0.35)G.train(D.meta.stats[Math.floor(Math.random()*11)]);
      else if(r<0.75){const rk=['D','C','B','A','S'].filter(k=>({D:2,C:2,B:3,A:4,S:4})[k]<= {child:0,student:1,genin:2,chunin:3,jonin:4,anbu:5,kage:6}[S.rank]);if(rk.length)G.mission(rk[Math.floor(Math.random()*rk.length)]);}
      else if(r<0.85&&S.rank==='genin')G.chuninExam();
      else if(r<0.93){const ch=D.chars[Math.floor(Math.random()*D.chars.length)];G.charAct(ch.id,['talk','train','fight','befriend','rival'][Math.floor(Math.random()*5)]);}
      else Object.keys(S.kg).length?G.trainKG(S.mk&&Math.random()<0.5?'mk':Object.keys(S.kg).filter(k=>k.indexOf('mangekyo')<0)[0]||'mk'):G.rest();
    }
    // learn whatever is learnable
    const c=D.clans.find(x=>x.id===S.clan);
    c.nodes.forEach(n=>{if(G.nodeVisible(n)&&!G.nodeBlock(n))G.learn(n.id);});
    if(S.health<40&&S.ryo>3000)G.hospital();
    G.ageUp(); S=G.state();
  }
  if(S.alive)throw new Error('life did not end: '+clan+' age '+S.age);
  lives++; maxAge=Math.max(maxAge,S.age); if(Object.keys(S.kg).length)stats.kg++; if(S.mk)stats.mk++; if(S.kg.kg_eternal_mangekyo_sharingan)stats.ems++; if(S.rank==='kage')stats.kage++; if(clan==='clan_uchiha'){stats.uch++; if(S.kg.kg_sharingan)stats.shar++;} stats.learned+=Object.keys(S.learned).length;
  return S;
}
let ages=[];
for(const cl of clans){const c=D.clans.find(x=>x.id===cl);for(const v of c.villages){ages.push(playLife(cl,v.id).age);}}
for(let i=0;i<60;i++){ages.push(playLife('clan_uchiha','village_konoha').age);ages.push(playLife('clanless',['village_konoha','village_none','village_suna'][i%3]).age);}
// forced Mangekyō -> EMS path
G.newLife({name:'Eyes',clan:'clan_uchiha',village:'village_konoha'});let S=G.state();
S.kg.kg_sharingan={stage:3,mastery:80}; S.level=60; S.rank='jonin'; G.awaken('kg_mangekyo_sharingan','test');
if(!S.mk)throw new Error('mangekyo not assigned');
const mkNodes=D.clans[0].nodes.filter(n=>G.nodeVisible(n)&&(n.branch||'').startsWith('mangekyo_'));
if(!mkNodes.length)throw new Error('no MK nodes visible for pair '+S.mk.pair);
let emsOK=0;
for(let t=0;t<20;t++){G.newLife({name:'E',clan:'clan_uchiha',village:'village_konoha'});S=G.state();S.kg.kg_sharingan={stage:3,mastery:80};G.awaken('kg_mangekyo_sharingan','test');
  const f={id:'f_x',name:'Donor',role:'Older sibling',age:95,alive:true,rel:95,sib:true,mk:D.pairs.find(p=>p.id!==S.mk.pair).id};S.family.push(f);
  for(let i=0;i<30&&S.alive&&!S.kg.kg_eternal_mangekyo_sharingan;i++){f.alive=true;f.age=95;G.ageUp();}
  if(S.kg.kg_eternal_mangekyo_sharingan){emsOK++;const own=D.pairs.find(p=>p.id===S.mk.pair).eyes.map(e=>e.ability);if(own.includes(S.mk.inh.ability))throw new Error('EMS inherited own ability');}}
console.log('EMS forced-path: '+emsOK+'/20 lives got EMS (refuse/fail are random); inherited ability always differs from own: OK');
console.log(`headless lives: ${lives}, avg death age ${(ages.reduce((a,b)=>a+b,0)/ages.length).toFixed(1)}, max ${maxAge}, with KG ${stats.kg}, with MK ${stats.mk}, Kage ${stats.kage}, avg nodes learned ${(stats.learned/lives).toFixed(1)}, Uchiha with Sharingan ${stats.shar}/${stats.uch}`);
// stub-DOM render pass (non-headless): boot, create, play, render all tabs
const R2=makeCtx(false); const G2=R2.ctx.ShinobiLife;
G2.newLife({name:'UI',clan:'clan_uchiha',village:'village_konoha'});
let s2=G2.state(); s2.kg.kg_sharingan={stage:3,mastery:80}; G2.awaken('kg_mangekyo_sharingan','ui');
for(let y=0;y<200&&G2.state().alive;y++){G2.ageUp();}
console.log('stub-DOM render pass: OK, life ended at', G2.state().age, '| main html bytes', R2.els.main.innerHTML.length);
// svg for all pairs
D.pairs.forEach(p=>{const s=G.mkSVG(p.id,64);if(!/<svg/.test(s))throw new Error('svg '+p.id);});
console.log('mkSVG for 20 pairs: OK');
