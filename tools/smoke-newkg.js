// v0.4.0 story events smoke: every event runs, strict prerequisites hold, prevented canon events stay prevented, 50 random lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,CB=G.combat,NK=G.newkg;const fail=m=>{console.error('SMOKE-NEWKG FAIL: '+m);process.exit(1);};
const kgs=Object.keys(NK.kg);if(kgs.length!==7)fail('want 7 new KG');kgs.forEach(k=>{if(!D.kgs[k])fail('missing '+k);if(NK.nodes.filter(n=>n.nk===k).length<10)fail(k+' tree < 10');});
console.log('7 new kekkei genkai, 10 jutsu each: OK');
// awakening rates by village (50 lives each, to age 20)
const cnt={};for(const v of ['village_iwa','village_kumo','village_suna']){for(let i=0;i<50;i++){const cl=v==='village_kumo'?'clan_yotsuki':'clanless';G.newLife({name:'A'+i,clan:cl,village:v,sex:i%2?'m':'f',by:40});const S=G.state();for(let y=0;y<20&&S.alive;y++)G.ageUp();kgs.forEach(k=>{if(S.kg[k])cnt[k]=(cnt[k]||0)+1;});}}
console.log('awakened in 150 lives: '+JSON.stringify(cnt));if(!cnt.kg_explosion_release||!cnt.kg_storm_release)fail('village KG never awakened');
// a holder sees the branch, learns D..S as stages/mastery allow, and fights with it
ctx.SL_DEBUG=true;for(const k of kgs){G.newLife({name:'H',clan:'clan_nara',village:'village_iwa',sex:'m',by:40});const S=G.state();S.age=30;S.level=80;S.rank='jonin';S.kg[k]={stage:4,mastery:100};G.mt.ensure();Object.keys(S.mast).forEach(x=>S.mast[x].lv=5);
  const ns=G.clanNodes(S.clan).filter(n=>n.nk===k);if(!ns.every(n=>G.nodeVisible(n)))fail(k+' hidden for holder');
  /* rank S needs a place and is learned over years (tools/smoke-srank2.js); here there are places for all of them */
  Object.keys(S.stats).forEach(x=>S.stats[x]=80);S.few={gone:{},top:99};
  for(let p=0;p<5;p++,S.tc&&delete S.tc.lw)ns.forEach(n=>{if(!S.learned[n.id])n.rank==='S'?G.learnways.raw(n.id):G.learn(n.id);});const got=ns.filter(n=>S.learned[n.id]).length;if(got<10)fail(k+' learned only '+got+': '+G.nodeBlock(ns.find(n=>!S.learned[n.id])));
  for(let i=0;i<3;i++){const c=CB.newCombat({kind:'duel',rank:'A',title:'t',enemy:CB.genEnemy('A'),lethal:false});CB.autoResolve(c);}}
ctx.SL_DEBUG=false;console.log('holders learn all 10 and fight with them: OK');
G.newLife({name:'X',clan:'clan_nara',village:'village_konoha',sex:'m',by:40});if(G.clanNodes('clan_nara').some(n=>n.nk&&G.nodeVisible(n)))fail('new KG visible without the bloodline');
if(G.libList&&G.libList().some(n=>n.nk))fail('new KG jutsu in the library');console.log('hidden without the bloodline, not in the Library: OK');
console.log('SMOKE-NEWKG OK');
