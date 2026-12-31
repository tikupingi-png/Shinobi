// Exercise the built game in disposable contexts, never a player's local storage.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'), out=process.argv[2];
const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace('ENGINE.seal();','window.ev=x=>eval(x);ENGINE.seal();');
const themes=['scroll','fate','manga'];
async function run(browser,width,height){
 const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const errors=[],packs=new Set();
 page.on('pageerror',e=>errors.push(String(e)));
 page.setDefaultTimeout(7500);
 await page.route('**/*',r=>{
   const f=decodeURIComponent(new URL(r.request().url()).pathname).slice(1);
   if(!f)return r.fulfill({body:html,contentType:'text/html'});
   const file=path.join(root,f);
   if(f.includes('..')||!fs.existsSync(file)||!fs.statSync(file).isFile())return r.abort();
   if(f.startsWith('quests/'))packs.add(f);
   return r.fulfill({path:file});
 });
 await page.addInitScript(()=>localStorage.setItem('shindai.intro','off'));
 await page.goto('http://127.0.0.1:3100/',{waitUntil:'domcontentloaded',timeout:30000});
 const click=sel=>page.locator(sel).first().click();
 let views=0;
 async function check(screen,selector){
   console.log(width,screen);
   await page.waitForSelector(selector);
   for(const theme of themes){
     await page.evaluate(id=>window.dispatchEvent(new StorageEvent('storage',{key:'shindai.appearance.v1',newValue:id})),theme);
     await page.evaluate(()=>document.fonts.ready);
     const bad=await page.evaluate(selector=>{
       const el=document.querySelector(selector);
       const boxes=[document.documentElement,el,el.closest('#main,#create,#menu-pn,#mbox')].filter(Boolean);
       return boxes.filter(b=>b.scrollWidth>b.clientWidth+2).map(b=>[b.id,b.className,b.scrollWidth,b.clientWidth]);
     },selector);
     if(bad.length)errors.push(screen+" "+theme+" "+width+" overflow "+JSON.stringify(bad));
     if(screen==='skills'){
       const [space,title]=await page.evaluate(()=>['.st-wrap','.st-title'].map(s=>document.querySelector(s).getBoundingClientRect()));
       assert(space.height>=height*.27&&title.width>90,'Unusable tree '+JSON.stringify({space,title}));
     }
     if(out)await page.screenshot({path:path.join(out,theme+'-'+screen+'-'+width+'.png')});
     views++;
   }
 }
 await check('create','#create');
 await click('#shindai-appearance-create');
 await click('[data-theme-choice=fate]');
 await click('[data-theme-close]');
 await page.reload({waitUntil:'domcontentloaded',timeout:30000});
 await page.waitForSelector('html[data-shindai-theme=fate]');
 await click('#c-go');
 await page.evaluate(async()=>{
   await _QUESTS_API.loadAllPacks();
   ShinobiLife.newLife({name:'Hinoki',clan:'clan_uchiha',sex:'m',by:57,village:'village_konoha'});
   Object.assign(ShinobiLife.state(),{age:18,rank:'jonin',level:51,autoCombat:false,kg:{kg_sharingan:{stage:3,mastery:80}}});
   ev('modalQ=[];modalOn=false;render()');
 });
 assert(packs.size>2);
 await page.evaluate(()=>ev(`
   log('Practice complete','good','progress');log('Practice complete','good','progress');
   log('Afternoon visit','info','people');log('Report received','info','village');
   log('News from afar','info','world');render();
 `));
 await page.waitForSelector('.year-report');
 assert.equal(await page.locator('.year-report').count(),4);
 await click('[data-report="progress"] summary');
 assert.match(await page.locator('[data-report="progress"]').innerText(),/Practice complete.*×2/);
 await click('[data-report="progress"] summary');
 await check('life','#main');
 for(const tab of ['ninja','blood','people','skills','war']){
   await click('footer [data-t="'+tab+'"]');
   await check(tab,'#main[data-view="'+tab+'"]');
   if(tab==='blood'){
     for(const cg of ['blood','jin']){
       await click('button[data-cg="'+cg+'"]');
       await check(cg==='blood'?'lineage':'beast','#main');
     }
   }
   if(tab==='ninja'){
     await click('button[data-ng=kit]');
     await check('kit','#main');
     await click('[data-a=wnarm]');
     await check('armory','#wn-root');
     await click('[data-wa="tab:smith"]');
     await check('shop','#wn-root');
     const before=await page.evaluate(()=>{
       const s=ShinobiLife.state();s.ryo=100000;
       return s.wn.own.length;
     });
     await click('[data-wa="buy:0"]');
     await click('[data-wa="b:0"]');
     assert(await page.evaluate(n=>{
       const s=ShinobiLife.state();return s.wn.own.length===n+1&&s.ryo<100000;
     },before));
     await click('#mbox [data-i]');
     for(let i=0;i<5 && await page.locator('#modal.on').count();i++){
       await page.locator('#mbox [data-i]').last().click();
     }
   }
 }
 await page.evaluate(()=>{const s=ShinobiLife.state();s.by=-2;ShinobiLife.setTab('war')});
 await check('front','#main[data-view="war"]');
 assert.match(await page.innerText('#main'),/front strength|world war/i);
 await page.evaluate(()=>{ShinobiLife.state().by=57;ShinobiLife.setTab('life')});
 await click('#menu-btn');
 await check('menu','#menu-pn');
 await click('#shindai-appearance-entry');
 await check('settings','#shindai-appearance');
 await click('[data-theme-close]');
 await click('#mn-x');
 await click('#hd-map');
 await check('map','#gw-ov.on');
 await click('#gw-x');
 await click('#hd-quests');
 await check('journal','#mbox');
 await page.evaluate(()=>{
   ev('modalQ=[];modalOn=false;runCombat({title:"Training ground",rank:"B",enemy:genEnemy("B",{}),spar:true})');
 });
 await check('duel','#mbox:has(.cb-bars)');
 await page.evaluate(()=>{
   ev('modalQ=[];modalOn=false');document.querySelector('#modal').classList.remove('on');
   let s=ShinobiLife.state();Object.assign(s,{age:12,by:57,ledger:null});
   ev('stS(); p4ensure(S); WLEDGER.ensure(S)');
   if(!CRISIS.start('cliff'))throw Error('Missing cliff event');
   ev('render()');
 });
 await click('#mbox [data-i]');
 await check('crisis','#main .cr');
 await page.evaluate(()=>{
   ShinobiLife.newLife({name:'Hinoki',clan:'clan_uchiha',sex:'m',by:57,village:'village_konoha'});
   ev('modalQ=[];modalOn=false;S.age=73;S.level=51;S.rank="jonin";die("Old age")');
 });
 await check('summary','#mbox:has(.life-summary)');
 console.log(errors);assert.deepEqual(errors,[]);
 console.log(width+'px • '+views+' views • '+packs.size+' quest files');
 await page.close();
}
(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-webgl']});
 try{for(const dims of [[390,844],[834,1194]])await run(browser,...dims)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
