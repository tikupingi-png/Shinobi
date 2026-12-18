// v0.5.92 dedup.js smoke: no clan sees the same jutsu twice (own tree + Library), old saves move to the kept jutsu, Sage Mode counts once, fights list a name once.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
let html=fs.readFileSync(path.join(APP,'index.html'),'utf8');html=html.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);sc.forEach(s=>vm.runInContext(s,ctx));
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,DD=G.dedup,ev=ctx.__ev;const fail=m=>{console.error('SMOKE-DEDUP FAIL: '+m);process.exit(1);};
// 1. removed jutsu are gone everywhere
Object.keys(DD.node).forEach(id=>{if(ev('OPEN_BY_ID')[id])fail(id+' still in the Library');D.clans.forEach(c=>{if(c.nodes.some(n=>n.id===id))fail(id+' still in '+c.id);if(c.nodes.some(n=>(n.requires||[]).includes(id)))fail('a node still requires '+id);});});
Object.keys(DD.tech).forEach(t=>{if(D.techs[t])fail('technique '+t+' still exists');});
if(Object.keys(DD.node).length<17)fail('only '+Object.keys(DD.node).length+' removed');
// 2. every clan: no jutsu name twice in own tree + Library
for(const c of D.clans){G.newLife({name:'T',clan:c.id,village:c.villages[0].id,sex:'m',by:40});const seen={};
  ev('libList()').concat(c.nodes.filter(n=>n.type!=='passive'&&!n.open)).forEach(n=>{const k=DD.stem(n.name);if(seen[k]&&seen[k]!==n.id)fail(c.id+': "'+n.name+'" twice ('+seen[k]+', '+n.id+')');seen[k]=n.id;});}
console.log('no clan sees a jutsu twice (tree + Library): OK');
// 3. old save that learned removed jutsu
G.newLife({name:'O',clan:'clan_sarutobi',village:'village_konoha',sex:'m',by:40});let S=G.state();
S.lib=S.lib||{};S.learned.st_tr_sarutobi_earth_release_mud_wall=1;S.learned.st_tr_sarutobi_chakra_blades=1;S.lib.st_lib_fire_great_flame=1;S.lib['st_lib_earth_flow_river@fire']=1;S.tc={cp:[{t:'tq_tr_sarutobi_chakra_blades'}]};
const s2=G.remapLife(JSON.parse(JSON.stringify(S)));
if(!s2.learned.st_lib_earth_mud_wall||s2.learned.st_tr_sarutobi_earth_release_mud_wall)fail('Mud Wall not moved over');
if(!s2.learned.st_sarutobi_chakra_blade)fail('Chakra Blades not moved to Chakra Blade');
if(!s2.lib.st_lib_fire_great_flame_flower)fail('library scroll not moved');if(!s2.lib['st_lib_earth_earth_flow_river@fire'])fail('adapted scroll not moved');
if(s2.tc.cp[0].t!=='tq_sarutobi_chakra_blade')fail('taught record not moved');
console.log('old saves keep the kept jutsu: OK');
// 4. Sage Mode once
G.newLife({name:'S',clan:'clan_senju',village:'village_konoha',sex:'m',by:40});S=G.state();S.learned.st_senju_sage_mode=1;G.ageUp();
if(!S.learned.st_mode_sage)fail('Senju Sage Mode does not count as Sage Mode');if(ev('nodeVisible(OPEN_BY_ID.st_mode_sage)'))fail('second Sage Mode node visible');
let f=G.combat.playerFighter();if(f.moves.filter(m=>/Sage Mode/.test(m.name)).length!==1)fail('Sage Mode moves: '+f.moves.filter(m=>/Sage Mode/.test(m.name)).length);
// 5. fight: same name once
G.newLife({name:'W',clan:'clan_sarutobi',village:'village_konoha',sex:'m',by:40});S=G.state();S.learned.st_tr_sarutobi_flying_swallow=1;
f=G.combat.playerFighter();const names=f.moves.map(m=>DD.stem(m.name));if(new Set(names).size!==names.length)fail('a move name twice');
console.log('Sage Mode once, fights list each name once: OK');
for(let i=0;i<10;i++){const cl=D.clans[(i*7)%D.clans.length];G.newLife({name:'R'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'f':'m',by:40});S=G.state();for(let y=0;y<30&&S.alive;y++)G.ageUp();}
console.log('10 random lives: OK');console.log('SMOKE-DEDUP OK');
