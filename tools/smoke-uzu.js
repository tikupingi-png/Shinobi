// v0.3.8 Uzushiogakure smoke: falls 3 years into the Second War unless its leaders prepare; leaders get prevention choices;
// a saved Uzushio stays on the map; a fallen one sends its people to Konoha.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,U=G.uzu;const fail=m=>{console.error('SMOKE-UZU FAIL: '+m);process.exit(1);};
const fy=G.uzFallYear();if(fy!==47)fail('fall year '+fy);
// 1. passive Uzushio Genin: the village usually falls and they end up in Konoha
let fell=0,saved=0,moved=0,n=0;
for(let i=0;i<30;i++){G.newLife({name:'P'+i,clan:'clan_uzumaki',village:'village_uzushio',sex:i%2?'m':'f',by:18});const S=G.state();S.rank='genin';while(S.alive&&G.curYear()<fy+1){S.health=100;G.ageUp();}
  if(!S.alive)continue;n++;if(S.uz&&S.uz.saved)saved++;else{fell++;if(S.village!=='village_uzushio')moved++;}}
if(fell<n*0.5)fail('Genin-only Uzushio rarely falls: '+fell+'/'+n);if(moved!==fell)fail('survivors still in Uzushio '+moved+'/'+fell);
console.log('Genin lives: Uzushio fell '+fell+'/'+n+' (saved '+saved+'), survivors left the island: OK');
// 2. leaders who prepare (always pick the strongest options) save it more often
let sv=0,m=0;
for(let i=0;i<40;i++){G.newLife({name:'L'+i,clan:'clan_uzumaki',village:'village_uzushio',sex:'m',by:22});const S=G.state();S.age=20;S.rank='jonin';S.level=50;S.ryo=999999;S.rep=60;
  while(S.alive&&G.curYear()<fy+1){S.health=100;G.ageUp();S.rank='jonin';}if(!S.alive)continue;m++;if(S.uz.saved)sv++;}
if(!(sv/m>saved/Math.max(1,n)))fail('leaders do not save Uzushio more often: '+sv+'/'+m+' vs '+saved+'/'+n);if(!U.leader&&true)fail('no leader api');
console.log('Jōnin leaders saved Uzushio in '+sv+'/'+m+' lives: OK');
// 3. a saved Uzushio is not fallen later
G.newLife({name:'S',clan:'clan_uzumaki',village:'village_uzushio',sex:'m',by:13});const S=G.state();S.uz={def:100};for(let y=0;y<40&&S.alive;y++)G.ageUp();
if(S.alive&&G.curYear()>fy){if(!S.uz.saved)fail('def 100 not saved');if(U.fallen())fail('saved Uzushio reports fallen');}
// 4. other villages: Uzushio is fallen after the fall year
G.newLife({name:'K',clan:'clan_hatake',village:'village_konoha',sex:'m',by:30});const K=G.state();K.age=20;if(!U.fallen())fail('Uzushio not fallen for a Konoha life in year '+G.curYear());
// 5. v0.5.22 siege: played every fall year, both outcomes reachable, Konoha can help, attackers can betray
let sgN=0,sv5=0,fl5=0,sc5=0;const outs=new Set();
for(let i=0;i<50;i++){G.newLife({name:'G'+i,clan:'clan_uzumaki',village:'village_uzushio',sex:'m',by:fy-22});const S=G.state();S.rank='jonin';S.level=40;S.age=fy-1-S.by;S.uz={def:30+(i%5)*10,y:fy-1,warned:1};
  G.ageUp();if(!S.alive)continue;if(!S.uz.sg)fail('no siege in fall year (def '+S.uz.def+')');sgN++;if(S.uz.saved){sv5++;if(S.village!=='village_uzushio')fail('saved but moved');}
  else{if(!S.uz.fell)fail('siege ended with no result');fl5++;if(S.uz.how==='scatter')sc5++;outs.add(S.village);if(S.village==='village_uzushio')fail('fell but still in Uzushio');}}
if(!sv5||!fl5)fail('siege outcomes not both reachable: saved '+sv5+' fell '+fl5);
console.log('siege: '+sgN+' played, saved '+sv5+', fell '+fl5+' ('+sc5+' scattered to '+[...outs].join(', ')+'): OK');
let ka=0,kh=0;for(let i=0;i<30;i++){G.newLife({name:'H'+i,clan:'clan_hatake',village:'village_konoha',sex:'m',by:fy-25});const S=G.state();S.age=fy-1-S.by;S.rank='kage';S.level=45;S.uz={def:0,y:fy-1};G.ageUp();if(!S.alive)continue;if(S.uz.sg)ka++;if(S.uz.saved)kh++;}
if(!ka)fail('Konoha Kage never sailed to Uzushio');console.log('Konoha Hokage sailed '+ka+'x, saved Uzushio '+kh+'x: OK');
let at=0;for(let i=0;i<30;i++){G.newLife({name:'A'+i,clan:'clan_hozuki',village:'village_kiri',sex:'m',by:fy-25});const S=G.state();S.age=fy-1-S.by;S.rank='chunin';S.level=30;S.uz={def:0,y:fy-1};G.ageUp();if(!S.alive)continue;if(S.uz.saved||S.uz.fell)at++;}
if(!at)fail('Kiri attackers never got the coalition choice');console.log('Kiri attackers decided '+at+'x: OK');
console.log('SMOKE-UZU OK');
