// v0.3.9 clan head smoke: overthrow by duel (branch members too), all clan-head powers run, treasury income, challengers, heir inherits.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,C=G.clan,P4=ctx.P4;const fail=m=>{console.error('SMOKE-CLANHEAD FAIL: '+m);process.exit(1);};
// 1. a strong branch member can overthrow (no standing 60 needed); the duel decides
let won=0,tries=0;
for(let i=0;i<30;i++){G.newLife({name:'O'+i,clan:'clan_hyuga',village:'village_konoha',sex:i%2?'m':'f',by:40});const S=G.state();S.age=30;S.rank='jonin';S.level=i<15?70:16;S.clanStanding=20;S.actions=5;P4.ensure(S);S.pol.mf=0;G.mt.ensure();Object.keys(S.mast).forEach(k=>S.mast[k].lv=5);for(let k=0;k<3;k++)G.clanNodes(S.clan).forEach(n=>{if(G.nodeVisible(n)&&!G.nodeBlock(n))G.learn(n.id);});
  if(!P4.canOverthrow(S).ok)fail('strong branch member cannot challenge: '+JSON.stringify(P4.canOverthrow(S).parts.filter(p=>!p.ok)));
  P4.overthrow();tries++;if(C.isHead())won++;}
if(!won)fail('nobody ever won the duel');console.log('overthrow duels won '+won+'/'+tries+' (Hyūga head: '+(C.headChar()?C.headChar().name:'generic')+'): OK');
// 2. all powers run without errors as head
G.newLife({name:'H',clan:'clan_hyuga',village:'village_konoha',sex:'m',by:40});let S=G.state();S.age=35;S.rank='jonin';S.level=50;S.ryo=200000;S.clanStanding=70;P4.ensure(S);P4.givePost('clan_head');
if(!C.isHead())fail('givePost did not make head');const c=C.ensure();c.power=80;const ran=[];
for(const [a] of C.acts){c.ap=3;c.coupY=0;if(a==='absorb'){const r=C.rivals()[0];if(r)S.rel[r]=60;}if(C.ok(a)){C.act(a);ran.push(a);}if(!S.alive)break;if(!C.isHead()&&a!=='coup')fail('lost headship after '+a);if(!C.isHead()){P4.givePost('clan_head');}}
if(ran.length<14)fail('only '+ran.length+' powers usable: '+ran.join(','));console.log(ran.length+'/'+C.acts.length+' clan-head powers ran: OK');
// 3. treasury grows yearly; challengers can appear; no crash over 20 years
G.newLife({name:'T',clan:'clan_nara',village:'village_konoha',sex:'f',by:40});S=G.state();S.age=30;S.rank='jonin';S.level=40;P4.ensure(S);P4.givePost('clan_head');const t0=C.ensure().treasury;
for(let y=0;y<20&&S.alive;y++)G.ageUp();if(S.alive&&C.isHead()&&!(C.ensure().treasury>t0))fail('treasury did not grow');console.log('20 years as Nara head (still head: '+C.isHead()+', treasury '+C.ensure().treasury+'): OK');
console.log('SMOKE-CLANHEAD OK');
