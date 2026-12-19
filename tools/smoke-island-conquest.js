// v0.5.132 island conquest smoke: sea lanes link every island cluster to the mainland; island clans war, take a beachhead, push inland. + 390x844 UI
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
let html=fs.readFileSync(path.join(APP,'index.html'),'utf8');html=html.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);sc.forEach(s=>vm.runInContext(s,ctx));
const G=ctx.ShinobiLife,M=ctx.GW_API,T=ctx.TW,ev=ctx.__ev;const fail=m=>{console.error('SMOKE-ISLAND FAIL: '+m);process.exit(1);};T.fight=spec=>spec.onEnd('win');
const ISL=['water','uzu','waves'];
function life(clan){G.newLife({name:'I',clan:clan,village:'village_konoha',sex:'m',by:-30});const S=G.state();S.age=20;S.level=50;S.alive=true;S.ryo=50000;delete S.tw;delete S.gw;return S;}
life('clan_uzumaki');const B=M.build();
const seen={};let comps=0;B.tiles.forEach(t=>{if(seen[t.id])return;comps++;const st=[t.id];seen[t.id]=1;while(st.length)B.byId[st.pop()].nb.forEach(n=>{if(!seen[n]){seen[n]=1;st.push(n);}});});
if(comps!==1)fail('map split into '+comps+' components');
B.tiles.forEach(t=>t.nb.forEach(n=>{if(B.byId[n].nb.indexOf(t.id)<0)fail('asymmetric lane '+t.id+'-'+n);}));
console.log('map fully connected, '+ev('GW.lanes.length')+' symmetric long sea lanes: OK');
function run(clanKey,clanId){life(clanId);if(!M.ws())fail('not WS');
  const mine=B.tiles.filter(t=>M.owner(t.id)===clanKey);if(!mine.length)fail(clanKey+' owns nothing');
  const beach=[];mine.forEach(t=>t.nb.forEach(n=>{const u=B.byId[n];if(ISL.indexOf(u.nat)<0&&M.owner(n)!==clanKey&&M.owner(n)!=='ruin')beach.push([t.id,n]);}));
  if(!beach.length)fail(clanKey+' has no mainland target across the sea');
  const tgt=beach[0][1],foe=M.owner(tgt);
  const w=T.start(foe,'canon');if(!w)fail(clanKey+' cannot declare war on '+foe);
  if(w.exp)fail('needed expedition fallback (no lane)');if(w.ct.indexOf(tgt)<0)fail('beach tile '+tgt+' not contested: '+w.ct);
  w.mom=70;T.shift(w,5,'test',tgt);if(M.owner(tgt)!==clanKey)fail('beachhead did not flip, owner '+M.owner(tgt));
  const inland=B.byId[tgt].nb.filter(n=>ISL.indexOf(B.byId[n].nat)<0&&M.owner(n)!==clanKey);if(!inland.length)fail('no inland tiles from beachhead');
  T.contested(w);const ok=w.ct.some(id=>inland.indexOf(id)>=0);if(!ok)fail('inland not contested after beachhead');
  console.log(clanKey+': lane '+beach[0][0]+'→'+tgt+' ('+B.byId[tgt].nat+'), war on '+foe+', beachhead taken, '+inland.length+' inland tiles reachable: OK');}
if(typeof T.contested!=='function')T.contested=w=>ev('twContested')(w);
run('uzumaki','clan_uzumaki');run('kaguya','clan_kaguya');
// mainland -> island symmetry
life('clan_uchiha');const isl=B.tiles.filter(t=>ISL.indexOf(t.nat)>=0&&t.nb.some(n=>ISL.indexOf(B.byId[n].nat)<0));if(!isl.length)fail('no island tile reachable from mainland');
console.log('mainland coasts reach '+isl.length+' island tiles: OK');
(async()=>{const {chromium}=require('playwright');const br=await chromium.launch({headless:true});const p=await br.newPage({viewport:{width:390,height:844}});const errs=[];
 p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.join(APP,'index.html'));await p.waitForTimeout(250);
 await p.evaluate(()=>{window.ShinobiLife.newLife({name:'U',sex:'m',clan:'clan_uzumaki',by:-30,village:'village_konoha'});const m=document.querySelector('#modal');if(m)m.classList.remove('on');const S=window.ShinobiLife.state();S.age=20;S.level=50;});
 for(const t of ['war','life']){await p.evaluate(t=>window.ShinobiLife.setTab(t),t);await p.waitForTimeout(120);if(await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth))errs.push('overflow '+t);}
 await p.evaluate(()=>{const B=GW_API.build();const id=B.tiles.find(t=>GW_API.owner(t.id)==='uzumaki'&&t.sea).id;GW_API.open(id);});await p.waitForTimeout(400);
 if(await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth))errs.push('overflow map');
 await br.close();if(errs.length)fail('UI: '+errs.join(' | '));console.log('390x844 Map + War tab as Uzumaki: 0 errors, 0 overflow: OK');console.log('SMOKE-ISLAND PASS');})().catch(e=>fail(e.message));