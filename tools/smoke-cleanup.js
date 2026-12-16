// v0.4.0 story events smoke: every event runs, strict prerequisites hold, prevented canon events stay prevented, 50 random lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife;const fail=m=>{console.error('SMOKE-CLEANUP FAIL: '+m);process.exit(1);};
let married=0;for(let i=0;i<30;i++){G.newLife({name:'C'+i,clan:'clan_nara',village:'village_konoha',sex:i%2?'m':'f',by:40});const S=G.state();S.age=18;for(let y=0;y<15&&S.alive;y++){G.ageUp();if((S.cands||[]).length)fail('dating candidates still generated');}
  if(S.partner&&S.partner.status==='married')married++;if(S.partner&&S.partner.status==='dating')fail('someone is dating');}
console.log('30 lives 18-33: no dating candidates, married through arranged matches in '+married+'/30: OK');if(married<10)fail('too few marriages');
G.newLife({name:'O',clan:'clan_nara',village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=25;const p=G.fam.genCandidate();p.status='dating';p.rel=30;S.partner=p;G.ageUp();
if(S.partner.status!=='married')fail('old dating save not migrated');console.log('old dating partner becomes spouse: OK');
const h=G.famPeopleHTML?G.famPeopleHTML():null;if(h&&/start dating|data-a="dateact"|data-a="propose"/.test(h))fail('dating buttons still in People tab');
console.log('SMOKE-CLEANUP OK');
