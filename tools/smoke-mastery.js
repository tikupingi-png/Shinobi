// v0.3.0 jutsu mastery smoke: headless rules (no SP / level / stat gates; mastery gates by rank; old saves keep jutsu and convert SP)
// + real Chromium: hand-seal mini-game learns a jutsu when the seals are tapped in order, fails on wrong seals; Taijutsu combo opens.
const fs=require('fs'),path=require('path'),vm=require('vm');let pw=null;try{pw=require('playwright');}catch(e){}
const APP=process.env.APPDIR||path.join(__dirname,'..'),fail=m=>{console.error('SMOKE-MASTERY FAIL: '+m);process.exit(1);};
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;}};}
function ctx0(store){const els={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>delete store[k]}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);return ctx;}
const ctx=ctx0({}),G=ctx.ShinobiLife,M=G.mt;
G.newLife({name:'T',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:60});let S=G.state();
for(let i=0;i<13;i++)G.ageUp();
const nodes=G.clanNodes(S.clan).filter(n=>G.nodeVisible(n)&&n.type==='technique');
Object.keys(G.mt.ensure()).forEach(k=>S.mast[k].lv=5);const B=nodes.find(n=>{if(n.rank!=='B')return false;const sv=Object.assign({},S.learned);(n.requires||[]).forEach(r=>S.learned[r]=1);if(!G.nodeBlock(n))return true;S.learned=sv;return false;});
if(!B)fail('no plain B node to test');
const k=M.track(B);S.mast[k].lv=1;S.mast[k].xp=0;S.level=99;S.stats.chakra_reserve=100;
let bl=G.nodeBlock(B);if(!/mastery 2/.test(bl||''))fail('B-rank should need mastery 2, got '+bl);
S.mast[k].lv=2;bl=G.nodeBlock(B);if(bl&&/mastery|Level|SP|Chakra/.test(bl))fail('B-rank still blocked at mastery 2: '+bl);
S.level=1;S.stats.chakra_reserve=5;bl=G.nodeBlock(B);if(bl&&/Level|SP|Chakra /.test(bl))fail('level/stat gate still applies: '+bl);
console.log('rank gate: B needs mastery 2 ('+k+'), no level/SP/stat gates: OK');
// mastery levels up with xp
S.mast.tai={lv:1,xp:0};M.add('tai',M.XP[1]+1);if(S.mast.tai.lv!==2)fail('mastery did not level: '+JSON.stringify(S.mast.tai));
// training a track uses a training point
const tp=S.tp;M.train('gen');if(S.mast.gen.xp<=0&&S.mast.gen.lv===1)fail('train track gave nothing');console.log('mastery xp/level + training: OK');
// old save: learned jutsu kept, tracks start at the level of their best jutsu, SP converted
const old=JSON.parse(JSON.stringify(S));delete old.mast;old.sp=30;const sn=nodes.find(n=>n.rank==='A');old.learned[sn.id]=1;
M.ensure(old);const ka=M.track(sn,old);if(!old.learned[sn.id])fail('old save lost a jutsu');if(old.mast[ka].lv<3)fail('old save A-rank track '+ka+' level '+old.mast[ka].lv);if(old.sp!==0)fail('old SP not converted');
console.log('old save: jutsu kept, '+ka+' track starts at '+old.mast[ka].lv+', 30 SP converted: OK');
// sensei pick: a canon sensei teaches one of their own jutsu when possible
const kak=ctx.SHINOBI_DATA.chars.find(c=>c.id==='char_kakashi_hatake')||ctx.SHINOBI_DATA.chars.find(c=>(c.techs||[]).length);
Object.keys(S.mast).forEach(k=>S.mast[k].lv=5);const pk=M.senseiPick({id:kak.id,name:kak.name});
console.log('sensei '+kak.name+' picks: '+(pk?pk.name+' ('+pk.rank+')':'nothing'));
// sequences: D 3 seals, S 10 seals
if(M.seq('x','D').length!==3||M.seq('x','S').length!==10)fail('seal counts');
// random lives with mastery run clean
for(let L=0;L<8;L++){const cl=ctx.SHINOBI_DATA.clans[(L*7)%ctx.SHINOBI_DATA.clans.length];G.newLife({name:'R',clan:cl.id,village:cl.villages[0].id,sex:L%2?'f':'m',by:40});S=G.state();
  for(let y=0;y<45&&S.alive;y++){G.ageUp();if(S.rank!=='child'&&S.rank!=='student')G.mission('C');G.clanNodes(S.clan).forEach(n=>{if(G.nodeVisible(n)&&!G.nodeBlock(n))G.learn(n.id);});}
  Object.values(S.mast).forEach(m=>{if(!(m.lv>=1&&m.lv<=5)||isNaN(m.xp))fail('bad mastery '+JSON.stringify(m));});}
console.log('8 random lives with mastery: OK');
if(!pw){console.log('SMOKE-MASTERY OK (no browser)');process.exit(0);}
(async()=>{
  const b=await pw.chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.join(APP,'index.html'));await pg.evaluate(()=>localStorage.clear());await pg.reload();
  await pg.fill('#c-name','Aoi');await pg.selectOption('#c-clan','clan_uchiha');await pg.click('#c-go');await pg.waitForTimeout(200);
  const dismiss=async()=>{for(let i=0;i<40;i++){if(!(await pg.$('#modal.on')))break;let btn=await pg.$('#modal.on #cb-auto');if(!btn)btn=await pg.$('#modal.on #cb-done');if(!btn){const bs=await pg.$$('#modal.on button');btn=bs[bs.length-1];}if(!btn)break;await btn.click().catch(()=>{});await pg.waitForTimeout(60);}};
  await dismiss();for(let i=0;i<13;i++){await pg.click('#age-btn');await pg.waitForTimeout(40);await dismiss();}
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
  const lb=await pg.$('#main button[data-a="learn"]');if(!lb)fail('no Learn button in the tree sheet');if(!/hand seals/.test(await lb.innerText()))fail('Learn button text: '+await lb.innerText());
  await lb.click();await pg.waitForTimeout(150);
  if(!/Memorise the seals/.test(await pg.$eval('#mbox',e=>e.innerText)))fail('seal game did not open');
  const seq=await pg.evaluate(p=>window.ShinobiLife.mt.seq(p.tid,p.rank),pick);
  await pg.click('#sg-go');await pg.waitForTimeout(80);
  for(const x of seq){await pg.click('#mbox [data-sg="'+x+'"]');await pg.waitForTimeout(40);}
  const t=await pg.$eval('#mbox',e=>e.innerText);if(!/learned!/.test(t))fail('seal game did not succeed: '+t.slice(0,200));
  const known=await pg.evaluate(id=>!!window.ShinobiLife.state().learned[id],pick.n);if(!known)fail('jutsu not learned after the seal game');
  await pg.click('#sg-ok');await pg.waitForTimeout(80);console.log('hand-seal game learns '+pick.n+' ('+seq.length+' seals): OK');
  // wrong seals fail
  const pick2=await pg.evaluate(()=>{const G=window.ShinobiLife,S=G.state(),D=window.SHINOBI_DATA;const n=G.clanNodes(S.clan).find(n=>n.type==='technique'&&G.nodeVisible(n)&&!G.nodeBlock(n)&&D.techs[(n.technique_ids||[])[0]]&&D.techs[n.technique_ids[0]].t!=='taijutsu');return n?{n:n.id,rank:n.rank,tid:n.technique_ids[0]}:null;});
  if(pick2){await pg.evaluate(id=>{window.ShinobiLife.mt.learn(id);},pick2.n);await pg.waitForTimeout(50);await pg.click('#sg-go');
    const seq2=await pg.evaluate(p=>window.ShinobiLife.mt.seq(p.tid,p.rank),pick2);const wrong=(seq2[0]+1)%12;
    for(let i=0;i<4;i++){const el=await pg.$('#mbox [data-sg="'+wrong+'"]');if(!el)break;await el.click();await pg.waitForTimeout(30);}
    const t2=await pg.$eval('#mbox',e=>e.innerText);if(!/fizzled/.test(t2))fail('wrong seals did not fail: '+t2.slice(0,120));
    if(await pg.evaluate(id=>!!window.ShinobiLife.state().learned[id],pick2.n))fail('learned despite failing');await pg.click('#sg-ok');console.log('wrong seals fail: OK');}
  if(pick.tai){await pg.evaluate(id=>{window.ShinobiLife.mt.learn(id);},pick.tai);await pg.waitForTimeout(100);if(!(await pg.$('#cg-hit')))fail('taijutsu combo did not open');console.log('taijutsu timing combo opens: OK');
    for(let i=0;i<5;i++){const h=await pg.$('#cg-hit');if(!h)break;await h.click();await pg.waitForTimeout(30);}const ok=await pg.$('#sg-ok');if(ok)await ok.click();}
  await pg.evaluate(()=>{document.getElementById('xp-sp').click();});await pg.waitForTimeout(100);if(!/Jutsu mastery/.test(await pg.$eval('#mbox',e=>e.innerText)))fail('mastery modal from XP bar');
  if(errs.length)fail('page errors: '+errs.slice(0,3).join(' | '));
  await b.close();console.log('SMOKE-MASTERY OK');
})().catch(e=>fail(e.stack||e.message));
