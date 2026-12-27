// War rework Phase 1: one clear war year. Old saves, folded passive war chapters, interactive choices, aftermath, War tab phase line,
// and a headless Chrome render at 390x844.
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process'),os=require('os');
const APP=path.join(__dirname,'..');
let fails=0,passes=0;const ok=(c,m)=>{if(c)passes++;else{fails++;console.error('FAIL: '+m);}};
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
function boot(){
  const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
  const mkEl=()=>({innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){},contains(){return false;}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){},setAttribute(){}});
  const els={},store={};
  const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);
  for(let i=0;i<sc.length;i++){let s=sc[i];if(s.includes('boot();'))s=s.replace('boot();','window.__ev=function(x){return eval(x)};boot();');vm.runInContext(s,ctx);}
  ctx.__store=store;return ctx;
}
// ---------- 1. vm checks ----------
const ctx=boot(),G=ctx.ShinobiLife,ev=ctx.__ev,WY=ctx.WY,WT=ctx.WT,W1=ctx.WARYEAR;
ok(!!W1,'WARYEAR api missing');
const shown=[];
ev('var __b0=queueModal;queueModal=function(m){window.__shown.push(m);return __b0.apply(this,arguments);}');ctx.__shown=shown;
const passiveShown=()=>shown.filter(m=>m&&!m.combatSpec&&W1.passive(m));

// old save: checked in the browser section below through the real boot path
let savedLife=null;

// village war years
shown.length=0;
G.newLife({name:'W',clan:'clan_senju',village:'village_konoha',sex:'m',by:28});S=G.state();S.age=12;S.rank='chunin';S.level=40;
let chapters=0,aftermaths=0,warYears=0,ordersSeen=0,vowOK=false,battleChoice=false,steps=[];
const seenSteps=new Set();
for(let i=0;i<14;i++){
  const n=shown.length;S.alive=true;S.health=100;G.ageUp();S=G.state();
  const wars=WT.wars();const h=WT.html();
  if(wars.length){warYears++;
    ok(/id="wy-phase"/.test(h),'war year without the phase line');
    ok(/Chapter<\/span>.*Orders<\/span>.*Actions.*Battle<\/span>.*Aftermath<\/span>/.test(h),'phase line order wrong');
    const ph=W1.phase();if(ph)seenSteps.add(ph.cur);
    const t=S.wy||{},arcs=Object.keys(t.a||{}).map(k=>t.a[k]).concat(t.past||[]);
    arcs.forEach(a=>(a.ch||[]).forEach(c=>{if(/📖 Chapter/.test(c.t))chapters++;if(/Aftermath of year/.test(c.t))aftermaths++;}));
  }
  shown.slice(n).forEach(m=>{if(/Choose your front|The war needs you/.test(m.title||'')){ordersSeen++;if((m.choices||[]).length<2)ok(false,'front choice lost its choices');}
    if(/War begins/.test(m.tag||'')&&(m.choices||[]).length>=2)vowOK=true;
    if(/turning point/.test(m.tag||''))ok((m.choices||[]).length>=2,'turning point without 2+ choices: '+m.title);
    if(m.fbAsk)battleChoice=true;});
}
ok(warYears>=4,'too few war years: '+warYears);
{const ps=passiveShown();const foldedTitles=W1.folded().map(f=>f.title);ok(ps.every(m=>foldedTitles.indexOf(m.title)>=0),'passive war pop-ups not folded: '+ps.filter(m=>foldedTitles.indexOf(m.title)<0).map(m=>m.title).join(' | '));}
ok(chapters>=3,'chapters not recorded in the chronicle: '+chapters);
ok(aftermaths>=2,'yearly aftermath not recorded in the chronicle: '+aftermaths);
ok(ordersSeen>=2,'front orders missing: '+ordersSeen);
ok(vowOK,'war opening vow choices missing');
const folded=W1.folded();ok(folded.some(f=>/Chapter/.test(f.title||'')),'no chapter folded into the chronicle');
console.log('village war: '+warYears+' war years, '+chapters+' chapter lines and '+aftermaths+' aftermath lines in the chronicle, '+folded.length+' passive pop-ups folded, '+ordersSeen+' front orders, vow '+vowOK);
console.log('phase steps seen: '+[...seenSteps].join(', '));

// turning points and battle choices still interactive
{
  let war=null,a=null;
  for(let life=0;life<8&&!a;life++){
    G.newLife({name:'T',clan:'clan_senju',village:'village_konoha',sex:'m',by:28});const s=G.state();s.age=17;s.rank='jonin';s.level=45;
    for(let y=0;y<4&&!a;y++){s.alive=true;s.health=100;G.ageUp();war=WT.wars()[0];a=war&&WY.arc(war.k);}
  }
  ok(!!a,'no arc for turning points');
  let tp=0;if(a)WY.turns.forEach(t=>{if(!t.ok(war,a))return;const m=t.go(war,a);if(m&&m.choices.length>=2)tp++;});
  ok(tp>=3,'turning points lost choices: '+tp);console.log('turning points with 2+ choices: '+tp);
}
// the battle of the year offer still has real choices (manual front battle path)
{
  ctx.SL_FRONT_MANUAL=true;let found=0,bad=0;
  for(let life=0;life<6&&!found;life++){G.newLife({name:'B',clan:'clan_senju',village:'village_konoha',sex:'m',by:28});const s=G.state();s.age=16;s.rank='chunin';s.level=40;
    for(let y=0;y<6;y++){s.alive=true;s.health=100;G.ageUp();const w=WT.wars()[0];if(!w)continue;if(!WT.post())WT.setPost(w.k,w.fronts[0]);
      const p=WT.post();if(!p)continue;s.wt.aoP={k:p.war.k,v:p.v,y:G.curYear(),fb:1};
      const q=[];const before=shown.length;ctx.AO.offer();shown.slice(before).forEach(m=>q.push(m));
      q.forEach(m=>{const mm=m.build?m.build():m;if(mm&&(mm.choices||[]).length>=2)found++;else if(mm)bad++;});}}
  ok(found>=1,'battle of the year / war mission offer has no choices (bad '+bad+')');console.log('battle-of-the-year offers with choices: '+found);
}
// zero Boruto, ledger untouched
ok(!/Boruto/.test(fs.readFileSync(path.join(APP,'src','war-year.js'),'utf8')),'Boruto mentioned');

// ---------- 2. headless Chrome at 390x844 ----------
(async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'wyp1-'));const port=9400+Math.floor(Math.random()*400);
  const chrome=cp.spawn('google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port='+port,'--user-data-dir='+dir,'--window-size=390,844','about:blank'],{stdio:'ignore'});
  try{
    let list=null;for(let i=0;i<40&&!list;i++){await new Promise(r=>setTimeout(r,250));try{list=await (await fetch('http://localhost:'+port+'/json')).json();}catch(e){}}
    const pg=list.find(p=>p.type==='page');const ws=new WebSocket(pg.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
    let id=0;const pend={};const errs=[];
    ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id]){pend[m.id](m);delete pend[m.id];}
      if(m.method==='Runtime.exceptionThrown')errs.push((m.params.exceptionDetails.exception||{}).description||m.params.exceptionDetails.text);
      if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errs.push(m.params.args.map(a=>a.value||a.description).join(' '));};
    const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}));});
    const E=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.result.exceptionDetails)return 'EXC '+((r.result.exceptionDetails.exception||{}).description||'');return r.result.result.value;};
    await send('Runtime.enable');await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
    await send('Page.navigate',{url:'file://'+path.join(APP,'index.html')});await new Promise(r=>setTimeout(r,4000));
    ok(await E('typeof WARYEAR')==='object','browser: WARYEAR missing');
    await E(`(function(){ShinobiLife.newLife({name:'W',clan:'clan_senju',village:'village_konoha',sex:'m',by:28});var S=ShinobiLife.state();S.age=15;S.rank='chunin';S.level=40;})()`);
    const modal=`(function(){var m=document.getElementById('modal');var on=m&&m.classList.contains('on');var b=document.getElementById('mbox');return JSON.stringify({on:!!on,title:on&&b?((b.querySelector('h3')||{}).textContent||''):'',btns:on&&b?[...b.querySelectorAll('button')].map(x=>x.textContent):[]});})()`;
    const closeAll=async(log)=>{for(let k=0;k<30;k++){const st=JSON.parse(await E(modal));if(!st.on)return;if(log)log.push(st);
      await E(`(function(){var b=document.getElementById('mbox');var bs=[...b.querySelectorAll('button')];var pick=bs.find(x=>/Auto/.test(x.textContent))||bs.find(x=>/Confirm/.test(x.textContent))||bs.find(x=>/Not yet|enough for now|Continue|OK/.test(x.textContent))||bs[0];if(pick)pick.click();})()`);
      await new Promise(r=>setTimeout(r,120));}};
    const log=[];let passivePop=0,ordersBeforeBattle=0,yearsChecked=0;
    for(let y=0;y<7;y++){
      await closeAll(null);
      await E(`(function(){var S=ShinobiLife.state();S.alive=true;S.health=100;ShinobiLife.ageUp();})()`);
      const yl=[];await closeAll(yl);
      yl.forEach(st=>{if(/Chapter \d/.test(st.title)&&st.btns.length===1&&/Continue/.test(st.btns[0]))passivePop++;if(/War ends/.test(st.title))passivePop++;});
      const io=yl.findIndex(st=>/Choose your front|The war needs you/.test(st.title)),ib=yl.findIndex(st=>/Where will you stand|battle of the year|War mission/.test(st.title));
      if(io>=0&&ib>=0){yearsChecked++;if(io<ib)ordersBeforeBattle++;}
      if(process.env.V)console.log('year',y,yl.map(s=>s.title).join(' | '));
    }
    ok(passivePop===0,'browser: passive chapter/ending pop-ups shown: '+passivePop);
    ok(yearsChecked===0||ordersBeforeBattle===yearsChecked,'browser: orders did not come before the battle: '+ordersBeforeBattle+'/'+yearsChecked);
    await E(`(function(){try{if(window.CRISIS&&CRISIS.active&&CRISIS.active()&&CRISIS.abandon)CRISIS.abandon();}catch(e){}})()`);
    await closeAll(null);
    const tab=await E(`(function(){ShinobiLife.setTab('war');var m=document.getElementById('main');var ph=document.getElementById('wy-phase');return JSON.stringify({war:/War<\\/h2>/.test(m.innerHTML),phase:ph?ph.textContent:'',story:/War story/.test(m.innerHTML),chapter:/This year's chapter/.test(m.innerHTML),over:m.scrollWidth>window.innerWidth+1,w:window.innerWidth});})()`);
    const T=JSON.parse(tab);
    ok(T.war&&T.phase,'browser: War tab or phase line missing '+tab);
    ok(/Chapter/.test(T.phase)&&/Orders/.test(T.phase)&&/Actions/.test(T.phase)&&/Battle/.test(T.phase)&&/Aftermath/.test(T.phase),'browser: phase line incomplete: '+T.phase);
    ok(T.story,'browser: War story card missing');
    ok(!T.over,'browser: War tab overflows the 390px viewport');
    savedLife=await E(`(function(){var s=JSON.parse(localStorage.getItem('shinobiLifeSave_v2')||'null');if(s&&s.wy)delete s.wy.p1;localStorage.setItem('shinobiLifeSave_v2',JSON.stringify(s));return s&&s.name;})()`);
    await send('Page.reload');await new Promise(r=>setTimeout(r,3500));
    const old=await E(`(function(){var S=ShinobiLife.state();if(!S)return 'none';var e='';try{for(var i=0;i<3;i++){S.alive=true;S.health=100;ShinobiLife.ageUp();}ShinobiLife.setTab('war');WT.html();}catch(x){e=x.message;}return S.name+'|'+S.age+'|'+e;})()`);
    ok(savedLife==='W'&&/^W\|/.test(String(old))&&/\|$/.test(String(old)),'old save without S.wy.p1 failed: '+savedLife+' -> '+old);
    console.log('old save in browser: saved '+savedLife+', reloaded '+old);
    await E(`(function(){try{if(window.CRISIS&&CRISIS.active&&CRISIS.active()&&CRISIS.abandon)CRISIS.abandon();}catch(e){}})()`);
    await closeAll(null);
    await E(`(function(){try{ShinobiLife.setTab('war');}catch(e){}})()`);
    const chron=await E(`(function(){var S=ShinobiLife.state();var t=S.wy||{};var L=[];Object.keys(t.a||{}).forEach(k=>L=L.concat(t.a[k].ch||[]));(t.past||[]).forEach(a=>L=L.concat(a.ch||[]));return JSON.stringify({ch:L.filter(c=>/Chapter/.test(c.t)).length,af:L.filter(c=>/Aftermath of year/.test(c.t)).length,txt:document.getElementById('main').textContent.indexOf('Aftermath of year')>=0});})()`);
    const C=JSON.parse(chron);ok(C.ch>=1&&C.af>=1,'browser: chronicle lacks chapters or aftermath '+chron);ok(C.txt,'browser: aftermath not visible in War tab');
    ok(errs.length===0,'browser errors: '+errs.join(' || '));
    console.log('browser 390x844: phase "'+T.phase.trim()+'", chronicle chapters '+C.ch+', aftermath '+C.af+', orders before battle '+ordersBeforeBattle+'/'+yearsChecked+', errors '+errs.length);
    ws.close();
  }catch(e){ok(false,'browser check crashed: '+e.message);}
  finally{chrome.kill();}
  console.log((fails?'SMOKE-WAR-PHASE1 FAIL ':'SMOKE-WAR-PHASE1 OK ')+passes+' passed, '+fails+' failed');
  process.exit(fails?1:0);
})();
