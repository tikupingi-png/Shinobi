// v0.3.0 jutsu mastery smoke: headless rules (no SP / level / stat gates; mastery gates by rank; old saves keep jutsu and convert SP)
// + real Chromium: the Learn button learns a jutsu straight away (v0.5.4: no mini-games).
const fs=require('fs'),path=require('path'),vm=require('vm');let pw=null;try{pw=require('playwright');}catch(e){}
const APP=process.env.APPDIR||path.join(__dirname,'..'),fail=m=>{console.error('SMOKE-MASTERY FAIL: '+m);process.exit(1);};
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;}};}
function ctx0(store){const els={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>delete store[k]}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);return ctx;}
const ctx=ctx0({}),G=ctx.ShinobiLife,M=G.mt;
G.newLife({name:'T',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:60});let S=G.state();
for(let i=0;i<13;i++)G.ageUp();
S.alive=true;S.rank='jonin';
const every=G.clanNodes(S.clan).filter(n=>G.nodeVisible(n)&&n.type==='technique');const steps=every.filter(n=>G.paths.own(n)&&n.rank!=='D'&&n.rank!=='C');Object.keys(G.mt.ensure()).forEach(k=>S.mast[k].lv=1);every.concat(G.openNodes||[]).forEach(n=>{if(/mastery/i.test((G.nodeBlock(n)||'').replace(/^First: .*/,'')))fail('a jutsu asks for a mastery: '+n.name);});
// mastery locks nothing any more, in no tree: only the age for the rank counts
const nodes=every.concat(G.openNodes||[]).filter(n=>!G.paths.own(n));
Object.keys(G.mt.ensure()).forEach(k=>S.mast[k].lv=5);const B=nodes.find(n=>{if(n.rank!=='B')return false;const sv=Object.assign({},S.learned);S.lib=S.lib||{};if(n.open)S.lib[n.id]=1;/* you own the scroll */(n.requires||[]).forEach(r=>S.learned[r]=1);const q=G.paths.own(n);if(q){S.pa={m:[q.path.id],p:{}};q.path.steps.slice(0,q.i).forEach(x=>{S.learned[x.node]=1;S.pa.p[x.t]=18;});}if(!G.nodeBlock(n))return true;S.learned=sv;return false;});
if(!B)fail('no plain B node to test');
const k=M.track(B);S.mast[k].lv=1;S.mast[k].xp=0;S.level=99;S.stats.chakra_reserve=100;
const age0=S.age;S.age=M.AGE.B-1;let bl=G.nodeBlock(B);if(bl!=='From age '+M.AGE.B)fail('B-rank should wait for the age, got '+bl);
S.age=age0;bl=G.nodeBlock(B);if(bl)fail('B-rank still blocked with one star: '+bl);
['A','S'].forEach(r=>{const n=nodes.find(x=>x.rank===r);S.age=M.AGE[r]-1;if(!M.block(n))fail(r+' has no age');S.age=M.AGE[r];if(M.block(n))fail(r+' is shut at its age');});S.age=age0;
S.level=1;S.stats.chakra_reserve=5;bl=G.nodeBlock(B);if(bl&&/Level|SP|Chakra /.test(bl))fail('level/stat gate still applies: '+bl);
console.log('rank gate: only the age counts ('+k+'), no level/SP/stat gates: OK');
// mastery levels up with xp
S.level=99;S.mast.tai={lv:1,xp:0};M.add('tai',M.XP[1]+1);if(S.mast.tai.lv!==2)fail('mastery did not level: '+JSON.stringify(S.mast.tai));
// the plan of the year raises a track
S.mast.gen={lv:1,xp:0};ctx.TRAIN.gain('chakra',1);if(S.mast.gen.xp<=0&&S.mast.gen.lv===1)fail('a year of chakra gave genjutsu nothing');console.log('mastery xp/level + training: OK');
// old save: learned jutsu kept, tracks start at the level of their best jutsu, SP converted
const old=JSON.parse(JSON.stringify(S));delete old.mast;old.sp=30;const sn=nodes.find(n=>n.rank==='A');old.learned[sn.id]=1;
M.ensure(old);const ka=M.track(sn,old);if(!old.learned[sn.id])fail('old save lost a jutsu');if(old.mast[ka].lv<3)fail('old save A-rank track '+ka+' level '+old.mast[ka].lv);if(old.sp!==0)fail('old SP not converted');
console.log('old save: jutsu kept, '+ka+' track starts at '+old.mast[ka].lv+', 30 SP converted: OK');
// sensei pick: a canon sensei teaches one of their own jutsu when possible
const kak=ctx.SHINOBI_DATA.chars.find(c=>c.id==='char_kakashi_hatake')||ctx.SHINOBI_DATA.chars.find(c=>(c.techs||[]).length);
Object.keys(S.mast).forEach(k=>S.mast[k].lv=5);const pk=M.senseiPick({id:kak.id,name:kak.name});
console.log('sensei '+kak.name+' picks: '+(pk?pk.name+' ('+pk.rank+')':'nothing'));
// random lives with mastery run clean
for(let L=0;L<8;L++){const cl=ctx.SHINOBI_DATA.clans[(L*7)%ctx.SHINOBI_DATA.clans.length];G.newLife({name:'R',clan:cl.id,village:cl.villages[0].id,sex:L%2?'f':'m',by:40});S=G.state();
  for(let y=0;y<45&&S.alive;y++){G.ageUp();if(S.rank!=='child'&&S.rank!=='student')G.mission('C');G.clanNodes(S.clan).forEach(n=>{if(G.nodeVisible(n)&&!G.nodeBlock(n))G.learn(n.id);});}
  Object.values(S.mast).forEach(m=>{if(!(m.lv>=1&&m.lv<=5)||isNaN(m.xp))fail('bad mastery '+JSON.stringify(m));});}
console.log('8 random lives with mastery: OK');
if(!pw){console.log('SMOKE-MASTERY OK (no browser)');process.exit(0);}
(async()=>{
  const b=await pw.chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.join(APP,'index.html'));await pg.evaluate(()=>{localStorage.clear();localStorage.setItem('shindaiSpin_v1','{"god":1}');});await pg.reload();
  await pg.fill('#c-name','Aoi');await pg.selectOption('#c-clan','clan_sarutobi');await pg.click('#c-go');await pg.waitForTimeout(200);
  const dismiss=async()=>{for(let i=0;i<40;i++){if(!(await pg.$('#modal.on')))break;let btn=await pg.$('#modal.on #cb-auto');if(!btn)btn=await pg.$('#modal.on #cb-done');if(!btn){const bs=await pg.$$('#modal.on button');btn=bs[bs.length-1];}if(!btn)break;await btn.click().catch(()=>{});await pg.waitForTimeout(60);}};
  await dismiss();for(let i=0;i<60&&await pg.evaluate(()=>window.ShinobiLife.state().age<13||!!document.querySelector('.cr'));i++){/* an event stops the year: play on with its own button */const cr=await pg.$('[data-cr="wait"]');if(cr)await cr.click();else await pg.click('#age-btn');await pg.waitForTimeout(40);await dismiss();}
  // pick a learnable non-taijutsu technique and run the seal game through the real Learn button
  const pick=await pg.evaluate(()=>{const G=window.ShinobiLife,S=G.state();const ns=G.clanNodes(S.clan).filter(n=>n.type==='technique'&&G.nodeVisible(n)&&!G.nodeBlock(n));
    const D=window.SHINOBI_DATA;const n=ns.find(n=>{const t=D.techs[(n.technique_ids||[])[0]];return t&&t.t!=='taijutsu';});const t=ns.find(n=>{const t=D.techs[(n.technique_ids||[])[0]];return t&&t.t==='taijutsu';});
    return {n:n&&n.id,rank:n&&n.rank,tid:n&&n.technique_ids[0],tai:t&&t.id};});
  if(!pick.n)fail('no learnable seal jutsu');
  await pg.evaluate(id=>{window.ShinobiLife.setTab('skills');},pick.n);
  await pg.evaluate(id=>{const b=document.createElement('button');b.setAttribute('data-a','learn');b.setAttribute('data-g',id);b.id='tlearn';document.getElementById('main').appendChild(b);},pick.n);
  await pg.evaluate(()=>{window.ShinobiLife.setTab('skills');});
  // use the real bindMain handler: render the tree with the node selected
  await pg.evaluate(id=>{window.ShinobiLife.TR.sel=id;window.ShinobiLife.setTab('skills');},pick.n);await pg.waitForTimeout(100);
  const lb=await pg.$('#main button[data-a="learn"]');if(!lb)fail('no Learn button in the tree sheet');if(/seal|timing/i.test(await lb.innerText()))fail('Learn button still mentions a mini-game: '+await lb.innerText());
  await lb.click();await pg.waitForTimeout(150);
  if(await pg.$('#mbox .sg-pad, #mbox .cg-bar, #sg-go, #cg-hit'))fail('a mini-game opened');
  if(!(await pg.evaluate(id=>!!window.ShinobiLife.state().learned[id],pick.n)))fail('jutsu not learned by the Learn button');console.log('Learn button learns '+pick.n+' at once: OK');
  await dismiss();
  if(pick.tai){await pg.evaluate(id=>{window.ShinobiLife.mt.learn(id);},pick.tai);await pg.waitForTimeout(100);if(await pg.$('#cg-hit'))fail('taijutsu combo still opens');
    if(!(await pg.evaluate(id=>!!window.ShinobiLife.state().learned[id],pick.tai)))fail('taijutsu not learned');console.log('taijutsu learns at once: OK');await dismiss();}
  await pg.evaluate(()=>{document.getElementById('xp-sp').click();});await pg.waitForTimeout(100);if(!/Jutsu mastery/.test(await pg.$eval('#mbox',e=>e.innerText)))fail('mastery modal from XP bar');
  if(errs.length)fail('page errors: '+errs.slice(0,3).join(' | '));
  await b.close();console.log('SMOKE-MASTERY OK');
})().catch(e=>fail(e.stack||e.message));
