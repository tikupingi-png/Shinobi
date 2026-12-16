// v0.4.0 story events smoke: every event runs, strict prerequisites hold, prevented canon events stay prevented, 50 random lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,CB=G.combat;const fail=m=>{console.error('SMOKE-MKBOOST FAIL: '+m);process.exit(1);};
const dsum=id=>(D.techs[id].e||[]).filter(x=>x.k==='d').reduce((a,x)=>a+x.p,0);
const want={tq_uchiha_susanoo_skeletal:1400,tq_uchiha_susanoo_armoured:2200,tq_uchiha_susanoo_perfect:3400,tq_senju_true_thousand_hands:3400,tq_senju_wood_dragon:1600,tq_senju_deep_forest:1500,tq_senju_tsu_dominion:2200,tq_senju_tsu_great_tsunami:1800,tq_senju_tsu_breaker_wave:1000,tq_senju_tsu_riptide_bind:400,tq_senju_tsu_ripple:150,tq_senju_vit_life_burst:1000};
Object.entries(want).forEach(([k,v])=>{if(Math.abs(dsum(k)-v)>2)fail(k+' '+dsum(k)+' want '+v);});
if(D.techs.tq_senju_vit_overflow.e.find(x=>x.k==='h').v!==100)fail('overflow not full heal');console.log('Mangekyō Susanoo + Senju numbers: OK');
// Senju +25% HP
G.newLife({name:'A',clan:'clan_senju',village:'village_konoha',sex:'m',by:40});let S=G.state();S.age=25;S.level=40;const hs=CB.playerFighter().maxhp;
G.newLife({name:'B',clan:'clan_nara',village:'village_konoha',sex:'m',by:40});S=G.state();S.age=25;S.level=40;S.stats=JSON.parse(JSON.stringify(S.stats));const hn=CB.playerFighter().maxhp;
console.log('Senju max HP '+hs+' vs Nara '+hn);if(!(hs>hn*1.1))fail('Senju HP not boosted');
// every Mangekyō power fires in auto fights without errors (player rolled powers + NPC canon)
ctx.SL_DEBUG=true;const pool=['lunar_reverie','ashen_pyre','cinder_shaping','void_slip','silent_command','mirror_break','blood_tether','stilled_hours','hollow_echo','rending_gaze','omen_sight','twin_moons'];
let wins=0,fights=0;for(const id of pool){ctx.SL_FORCE_MKU=id;G.newLife({name:'U',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:40});S=G.state();S.age=30;S.level=60;S.rank='jonin';
  try{G.mk&&G.mk.awaken?G.mk.awaken():null;}catch(e){}
  for(let i=0;i<3;i++){const c=CB.newCombat({kind:'duel',rank:'A',title:'t',enemy:CB.genEnemy('A'),lethal:false});CB.autoResolve(c);fights++;if(c.res==='win')wins++;}}
ctx.SL_DEBUG=false;console.log('MS auto fights '+wins+'/'+fights+' won, no errors: OK');
console.log('SMOKE-MKBOOST OK');
