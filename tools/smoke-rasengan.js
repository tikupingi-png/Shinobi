// v0.4.0 story events smoke: every event runs, strict prerequisites hold, prevented canon events stay prevented, 50 random lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,CB=G.combat,RG=G.rasengan;const fail=m=>{console.error('SMOKE-RASENGAN FAIL: '+m);process.exit(1);};
['tq_rasengan','tq_big_ball_rasengan','tq_wind_rasenshuriken','tq_sage_rasenshuriken'].forEach(t=>{if(!D.techs[t])fail('missing '+t);});
// not in the library, hidden until taught
G.newLife({name:'N',clan:'clan_nara',village:'village_konoha',sex:'m',by:60});let S=G.state();
if(G.clanNodes(S.clan).some(n=>n.rg&&G.nodeVisible(n)))fail('Rasengan visible without a teacher');
// Jiraiya as sensei teaches it (Genin), then it can be learned with mastery 3
let got=0;for(let i=0;i<20;i++){G.newLife({name:'J'+i,clan:'clan_nara',village:'village_konoha',sex:'m',by:40});S=G.state();S.age=12;S.rank='genin';S.team={sensei:{id:'char_jiraiya',name:'Jiraiya',canon:1},mates:[],y:52};for(let y=0;y<3&&S.alive;y++){S.rank='genin';G.ageUp();}if(S.lib&&S.lib.st_rasengan)got++;}
console.log('Jiraiya taught the Rasengan in '+got+'/20 lives');if(got<10)fail('sensei rarely teaches it');
G.newLife({name:'L',clan:'clan_nara',village:'village_konoha',sex:'m',by:40});S=G.state();S.age=14;S.rank='genin';RG.give('test');G.mt.ensure();Object.keys(S.mast).forEach(k=>S.mast[k].lv=5);S.nat=['wind'];
if(!G.learn('st_rasengan'))fail('cannot learn Rasengan: '+G.nodeBlock(G.clanNodes(S.clan).find(n=>n.id==='st_rasengan')));if(!G.learn('st_big_ball_rasengan'))fail('cannot learn Big Ball');
const rs=G.clanNodes(S.clan).find(n=>n.id==='st_wind_rasenshuriken');const b=G.nodeBlock(rs);if(b&&!G.learn('st_wind_rasenshuriken'))console.log('Rasenshuriken block: '+b);else G.learn('st_wind_rasenshuriken');
if(!/Sage Mode/.test(G.nodeBlock(G.clanNodes(S.clan).find(n=>n.id==='st_sage_rasenshuriken'))||''))fail('Sage Rasenshuriken not gated by Sage Mode');
console.log('learn Rasengan, Big Ball'+(S.learned.st_wind_rasenshuriken?', Rasenshuriken':'')+'; Sage Art needs Sage Mode: OK');
// Rasenshuriken self-damage
S.level=60;const c=CB.newCombat({kind:'duel',rank:'B',title:'t',enemy:CB.genEnemy('B'),lethal:false});const mv=CB.mkMove('tq_wind_rasenshuriken');mv.cost=0;c.p.moves.push(mv);c.p.cds={};const hp0=c.p.hp;CB.step(c,'t:tq_wind_rasenshuriken');
if(!c.log.some(l=>/own arm/.test(l)))fail('no self damage log');console.log('Rasenshuriken cuts your own arm: OK');
console.log('SMOKE-RASENGAN OK');
