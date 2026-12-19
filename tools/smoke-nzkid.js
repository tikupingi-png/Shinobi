// v0.5.140: a child keeps space-time affinity + gets the gifted Mangekyō on top when you Continue as them.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1].replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();'),ctx);
const G=ctx.ShinobiLife,NC=ctx.NPC_CARD;const fail=m=>{console.error('SMOKE-NZKID FAIL: '+m);process.exit(1);};ctx.SL_DEBUG=true;
let kept=0,eyes=0,sw=0,N=20;
for(let i=0;i<N;i++){G.newLife({name:'Minato'+i,clan:'clan_namikaze',village:'village_konoha',sex:'m',by:40});let S=G.state();S.age=25;S.level=40;S.nz={fc:0,gate:null,v2:1,aff:1};
  G.fam.forceMarry();S.partner.clan='clan_uchiha';const k=G.fam.birth();k.blood={clan_namikaze:50,clan_uchiha:50};k.eligible={};k.age=14;
  if(!G.teach.nz.kid(k))continue;
  S.ey=S.ey||{};S.ey.jar=[{kg:'kg_sharingan',from:'Naka Uchiha',lv:60,kgs:['kg_sharingan','kg_mangekyo_sharingan'],cid:null,y:40}];
  const r=NC.giftEye('k',k.id,0);if(!r||!r.ok)fail('gift failed '+JSON.stringify(r&&r.reason));
  const html=G.fam&&ctx.famPeopleHTML?ctx.famPeopleHTML():'';
  if(!NC.profile({kind:'k',id:k.id}).natures.includes('Space-time'))fail('kid profile lost space-time');
  const viaSwitch=i%2===0,pick=i%4<2?'clan_uchiha':'clan_namikaze';if(viaSwitch){const ok=ctx.ChildSwitch.switchTo(k.id,pick);if(!ok)fail('switch refused '+JSON.stringify(ctx.ChildSwitch.can(k.id)));}else G.continueAs(k.id,pick);S=G.state();if(S.name!==k.name)fail('continueAs failed');
  if(S.nz&&S.nz.aff)kept++;else fail('affinity lost after Continue as (clan '+S.clan+')');
  if(S.kg.kg_mangekyo_sharingan&&S.kg.kg_sharingan)eyes++;else fail('gifted MS not carried: '+Object.keys(S.kg).join());
  if(!S.blood.clan_namikaze)fail('Namikaze blood lost');
  if(!S.mk||!S.mk.u)fail('no Mangekyō power after switch');
  const etn=S.clan==='clan_uchiha'?ctx.__ev("clanNodes('clan_uchiha')"):ctx.__ev('eyeTreeNodes()');if(!etn.some(n=>/mangekyo|susanoo/.test(n.id)))fail('no Mangekyō tree nodes: '+etn.map(n=>n.id).slice(0,8).join());
  if(!G.teach.nz.aff())fail('nzAff() false');if(viaSwitch)sw++;}
console.log('affinity kept '+kept+', MS carried '+eyes+', via Switch to child '+sw);
// old heir save: Namikaze blood, Uchiha name, gen 2, aff 0 without v2 → restored
G.newLife({name:'Old',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:40});let S=G.state();S.gen=2;S.blood={clan_uchiha:50,clan_namikaze:50};S.nz={fc:0,gate:null,aff:0};
if(!G.teach.nz.aff())fail('old save heir not restored');
G.newLife({name:'Old2',clan:'clan_namikaze',village:'village_konoha',sex:'m',by:40});S=G.state();S.gen=3;S.blood={clan_namikaze:80};S.nz={fc:0,gate:null,aff:0,v2:1,kv:1};
if(!G.teach.nz.aff())fail('Namikaze-named old heir (already on v0.5.140) not restored');
console.log('SMOKE-NZKID OK');
