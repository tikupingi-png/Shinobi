// v0.5.72 clan life smoke: members' clan screen (library shelves, missions, elders, meetings, rival duels, festivals, kids, plotting, ranks), 50 lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math:Object.create(Math),JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.Math.random=Math.random;ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
ctx.SL_DEBUG=true;const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,MB=G.clanlife;const fail=m=>{console.error('SMOKE-CLANLIFE FAIL: '+m);process.exit(1);};
G.newLife({name:'H',clan:'clan_hyuga',village:'village_konoha',sex:'f',by:40});let S=G.state();S.age=20;S.level=25;S.rank='chunin';S.clanStanding=55;G.mt.ensure();Object.keys(S.mast).forEach(k=>S.mast[k]={lv:3,xp:0});
if(!MB.on())fail('member should have clan life');const m=MB.ensure();if(m.ap!==3)fail('3 actions');
if(!/Clan library/.test(MB.html()))fail('html');
const lib0=MB.lib();if(lib0.some(n=>'BAS'.indexOf(n.rank)>=0))fail('member sees only D/C shelf');
m.ms=2;MB.rankUp();if(m.rk!==1)fail('should be Trusted');if(!MB.lib().some(n=>'BA'.indexOf(n.rank)>=0)&&MB.lib().length)console.log('(no B/A shelf jutsu left)');
const L=MB.lib().filter(n=>!G.mt.block(n));if(L.length){MB.study(L[0].id);if(!S.learned[L[0].id])fail('study failed: '+L[0].name);}
['read','meet','fest','kids','plot','mission','duel','elder','forb'].forEach(a=>{const mm=MB.ensure();mm.ap=3;S.tp=5;MB.act(a);});
if(!(S.mb.plot>0||S.mb.caught))fail('plot did nothing');
// head can't use it
// 50 lives
let ranks=[0,0,0,0];for(let i=0;i<50;i++){const CL=D.clans.filter(c=>c.id!=='clanless'&&c.villages&&c.villages.length),cl=CL[i%CL.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[20,40,55][i%3]});S=G.state();
  for(let y=0;y<45&&S.alive;y++){G.ageUp();if(MB.on()){const mm=MB.ensure();['mission','meet','fest','kids','read'].forEach(a=>{if(mm.ap>0)MB.act(a);});}}if(S.mb)ranks[S.mb.rk]++;}
console.log('member screen OK; shelves OK; actions OK; 50 lives ranks (member/trusted/elder/heir): '+ranks.join('/'));
console.log('SMOKE-CLANLIFE OK');
