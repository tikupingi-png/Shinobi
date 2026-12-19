// v0.5.118 gmap.js smoke: 500 tiles split into the real nations, every tile has a clan + terrain, raids flip tiles, allies are never targets, yearly reset.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
let html=fs.readFileSync(path.join(APP,'index.html'),'utf8');html=html.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);sc.forEach(s=>vm.runInContext(s,ctx));
const G=ctx.ShinobiLife,M=G.gmap,ev=ctx.__ev;const fail=m=>{console.error('SMOKE-GMAP FAIL: '+m);process.exit(1);};
// 1. geometry + data
const g=M.build();if(g.tiles.length!==500)fail('tiles '+g.tiles.length);
const want={fire:120,earth:90,wind:85,lightning:75,water:45,uzu:10};const cnt={};g.tiles.forEach(t=>cnt[t.nat]=(cnt[t.nat]||0)+1);
Object.keys(want).forEach(n=>{if(cnt[n]!==want[n])fail(n+' has '+cnt[n]+' tiles');});
const minor=500-Object.values(want).reduce((a,b)=>a+b,0);if(minor!==75)fail('minor nations '+minor);
g.tiles.forEach(t=>{if(!M.clans[t.dc])fail(t.id+' has no clan');if(!M.ter[t.ter])fail(t.id+' terrain '+t.ter);if(!t.nb.length)fail(t.id+' no neighbours');if(!t.n)fail(t.id+' no name');
  t.nb.forEach(n=>{if(g.byId[n].nb.indexOf(t.id)<0)fail('neighbours not symmetric '+t.id+' '+n);});if(M.clans[t.dc].nat!==t.nat)fail(t.id+' clan from another nation');});
Object.keys(M.clans).forEach(k=>{if(!g.tiles.some(t=>t.dc===k))fail('clan '+k+' holds no tile');});
const names={};g.tiles.forEach(t=>{if(names[t.n])fail('tile name twice: '+t.n);names[t.n]=1;});
['village_konoha','village_suna','village_kiri','village_iwa','village_kumo','village_uzushio'].forEach(v=>{if(!g.cap[v])fail('no capital tile for '+v);});
console.log('500 tiles, nations, clans, terrain, neighbours: OK');
// 2. later eras: villages & nations, no clan raids
G.newLife({name:'V',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:40});G.state().age=24;
if(M.ws())fail('year 64 counted as Warring States');if(M.disp(g.cap.village_konoha)!=='v_village_konoha')fail('Konoha tile shows '+M.disp(g.cap.village_konoha));
if(!g.tiles.every(t=>/Warring States/.test(M.canRaid(t.id))))fail('clan raid allowed outside Warring States');M.found('myleaf',{n:'Hidden Ember Village',g:'燼'},[g.tiles[5].id]);if(M.disp(g.tiles[5].id)!=='v_myleaf')fail('founded village not on the map');
console.log('later eras show villages, no clan raids, founded village paints tiles: OK');
M.forceWS=true; // Warring States (sengoku.js decides this in the game)
// 3. raids
G.newLife({name:'T',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:40});let S=G.state();S.age=24;S.level=60;
if(M.mine()!=='uchiha')fail('mine '+M.mine());if(M.rel('senju')!=='Ally')fail('Senju not ally: '+M.rel('senju'));
const senjuT=g.tiles.find(t=>M.owner(t.id)==='senju');if(!/never targets/.test(M.canRaid(senjuT.id)))fail('ally raid allowed');
if(!/only falls in a war/.test(M.canRaid(g.cap.village_suna))&&!/border/.test(M.canRaid(g.cap.village_suna)))fail('capital raid allowed: '+M.canRaid(g.cap.village_suna));
let tgt=g.tiles.find(t=>!M.canRaid(t.id));if(!tgt)fail('no raidable border tile');const own0=M.owner(tgt.id);
M.fight=spec=>spec.onEnd('lose');M.ensure().ap=3;M.raid(tgt.id);if(M.owner(tgt.id)!==own0)fail('lost raid still took the tile');
M.fight=spec=>spec.onEnd('win');M.ensure().ap=3;M.raid(tgt.id);if(M.owner(tgt.id)!=='uchiha')fail('won raid did not take '+tgt.n);delete M.fight;
if(M.ensure().ap!==2)fail('raid did not use one action');const r=M.rel(own0);if(r!=='Feud'&&r!=='War')fail('raided clan relation '+r);
console.log('raid flips the tile ('+tgt.n+' from '+own0+'), relation now '+r+': OK');
// 3. scout, spy, diplomacy, year
const t2=g.tiles.find(t=>M.rel(M.owner(t.id))==='Truce');M.scout(t2.id);if(M.ensure().sc[t2.id]!==ev('curYear()'))fail('scout not stored');
S.ryo=500;M.spy(t2.id);if(S.ryo!==400||!M.ensure().spy[t2.id])fail('spy cost/store');
M.ensure().ap=1;M.dip(t2.id);if(M.ensure().ap!==0)fail('diplomacy did not use an action');
G.ageUp();if(M.ensure().ap!==3)fail('actions not reset by the year');if(Object.keys(M.ensure().bj).length!==9)fail('beasts not placed');
JSON.parse(JSON.stringify(S.gw));console.log('scout, spy, diplomacy, yearly reset, save: OK');
// 4. Uzumaki never raid Uzumaki while Uzushio stands
G.newLife({name:'U',clan:'clan_uzumaki',village:'village_uzushio',sex:'f',by:10});S=G.state();S.age=20;
g.tiles.filter(t=>M.owner(t.id)==='uzumaki').forEach(t=>{if(!M.canRaid(t.id))fail('Uzumaki can raid Uzushio tile');});
console.log('SMOKE-GMAP OK');
