// Exercise the built game in disposable contexts, never a player's local storage.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace('ENGINE.seal();','window.ev=x=>eval(x);ENGINE.seal();');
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
 await click('#c-go');
 await page.evaluate(async()=>{await _QUESTS_API.loadAllPacks()});
 assert(packs.size>=24);
 const runExpr=x=>page.evaluate(x=>ev(x),x);
 await runExpr(`
   modalOn=false;modalQ=[];S.health=100;
   window.picks=0;window.bound=0;
   modalQ.push({stillValid:()=>false,build:()=>{throw Error('expired builder ran')}},
     {build:()=>null},
     {title:'Report',text:'Ferry secured',reportGroup:'village',choices:[{text:'OK'}]},
     {title:'Story',text:'Hold position?',reportGroup:'village',choices:[{text:'Continue',fn:()=>window.picks++}],bind:()=>window.bound++});
   nextModal()
 `);
 assert.equal(await runExpr('window.bound'),1);
 assert.equal(await runExpr('window.picks'),0);
 assert.equal(await runExpr("S.log.filter(e=>e.group==='village'&&e.t.includes('Ferry secured')).length"),1);
 await click('#mbox [data-i="0"]');
 assert.equal(await runExpr('window.picks'),1);
 assert.equal(await runExpr("modalOn?$('mbox').textContent:''"),'');
 await page.reload({waitUntil:'domcontentloaded'});
 assert.equal(await runExpr("S.log.filter(e=>e.t.includes('Ferry secured')).length"),1);
 // A pending Academy offer must disappear when the belligerents sign peace.
 await runExpr(`
    S.rank='student';S.age=7;S.by=9;wEnsure(S);modalQ=[];modalOn=true;
    const w=wWarAt(16);wEarlyOffer(w,16);
    if(!modalQ[0]?.stillValid())throw Error('Missing valid academy offer');
    (S.wars??={})[w.id]={out:'peace',e:16};
    modalQ.push({title:'After peace',choices:[{text:'OK'}]});nextModal();
 `);
 assert.equal(await runExpr("$('mbox').textContent"),'After peaceOK');
 await runExpr(`
    modalOn=false;modalQ=[];S.rank='jonin';S.age=23;S.by=20;S.level=30;
    p4ensure(S);S.anbu={rank:1,codename:'Fox',mask:'fox',missions:5,story:0};
    const offer=a2Offer({rank:'D'}),brief=a2OfferModal(offer);
    if(!brief.stillValid())throw Error('Valid ANBU briefing blocked');
    const before=S.ryo;offer.shady=false;
    a2Succeed(offer);
    if(S.ryo!==before+offer.rew.ry||S.anbu.missions!==6)throw Error('Incorrect mission payout');
    if(modalOn||modalQ.length)throw Error('Unexpected mission interruption');
    S.anbu=null;
    if(brief.stillValid())throw Error('Orders survived leaving ANBU');
 `);
 for(const rank of ['student','jonin','kage','rogue']){
   await runExpr(`modalQ=[];modalOn=false;S.rank='${rank}';S.alive=true;S.health=100;S.age=S.rank==='student'?2:32;
     S.by=100-S.age;queueModal({reportGroup:'progress',title:'Routine',text:'Supplies arrived',choices:[{text:'OK'}]})`);
   assert.equal(await runExpr("modalOn?$('mbox').textContent:''"),'');
 }
 await runExpr(`ShinobiLife.newLife({name:'Test',clan:'clan_senju',sex:'m',by:105,village:'village_konoha'});
   modalOn=false;modalQ=[];S.age=0;const orig=R;try{R=()=>.98;ageUp()}finally{R=orig}`);
 assert.equal(await runExpr('S.age'),1);
 assert.equal(await runExpr("modalOn?$('mbox').textContent:''"),'');
 await runExpr("const active=CRISIS.active;try{CRISIS.active=()=>true;ageToNext()}finally{CRISIS.active=active}");
 assert.equal(await runExpr('S.age'),1);
 await runExpr("ageToNext()");
 assert(await runExpr('S.age>1'));
 assert(!/— your year|years passed/.test(await runExpr("modalOn?$('mbox').textContent:''")));
 assert.deepEqual(errors,[]);
 console.log(width,'reports, queue, choices, save, quiet year, skip passed',packs.size);
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-webgl']});
 try{for(const dims of [[390,844],[834,1194]])await run(browser,...dims)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
