// Automatic backups and the rescue screen, in a real browser: hourly, three per slot, restore, damaged save, full storage.
const path=require('path'),{chromium}=require('playwright');const url='file://'+path.join(__dirname,'..','index.html');
const fail=m=>{console.error('SMOKE-BACKUP FAIL: '+m);process.exit(1);};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844}}),er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
 const load=async()=>{await p.goto(url);await p.waitForFunction(()=>window.BACKUP&&window.ShinobiLife);await p.waitForTimeout(300);};
 await load();
 let r=await p.evaluate(()=>{const G=ShinobiLife;G.newLife({name:'Aki',clan:'clan_nara',village:'village_konoha',sex:'f',by:50});const S=G.state();S.age=12;const out={first:BACKUP.now(),again:BACKUP.now()};
  const t0=Date.now;for(let i=1;i<=5;i++){S.age=12+i;Date.now=()=>t0()+i*3700000;G.save?G.save():localStorage.setItem('shinobiLifeSave_v2',JSON.stringify(S));BACKUP.now();}Date.now=t0;out.n=BACKUP.list(1).length;out.html=BACKUP.html();out.ages=BACKUP.list(1).map(x=>JSON.parse(localStorage.getItem(x.k)).age);return out;});
 if(r.again)fail('two backups in one minute');if(r.n!==3)fail('want 3 backups, got '+r.n);if(r.ages.join()!=='17,16,15')fail('wrong states '+r.ages);if(!/age 17/.test(r.html))fail('not listed');
 r=await p.evaluate(()=>{const L=BACKUP.list(1);const x=BACKUP.load(L[2].k);return {x,age:JSON.parse(localStorage.getItem('shinobiLifeSave_v2')).age,n:BACKUP.list(1).length,bad:BACKUP.load('shindaiBackup_1_5')};});
 if(r.x!==true||r.age!==15)fail('restore '+JSON.stringify(r));if(r.n>3)fail('too many');if(r.bad===true||!r.bad)fail('loads a missing backup');
 // a damaged save: rescue screen with the backups, the damaged text stays, and one tap brings the life back
 for(const bad of ['{"v":2,"name":"Ak','{"v":2,"clan":"no_such_clan","age":3,"name":"X"}']){await p.evaluate(x=>localStorage.setItem('shinobiLifeSave_v2',x),bad);await load();
  const t=await p.evaluate(()=>document.getElementById('mbox').innerText);if(!/could not be opened/.test(t))fail('no rescue screen for '+bad+': '+t.slice(0,120));if(await p.evaluate(()=>localStorage.getItem('shinobiLifeSave_v2'))!==bad)fail('the damaged save was thrown away');
  if(bad[8]==='n')await p.screenshot({path:process.env.SHOT||'/tmp/rescue.png'});
  await Promise.all([p.waitForNavigation(),p.evaluate(()=>[...document.querySelectorAll('#modal button')].find(x=>/age/.test(x.innerText)).click())]);await p.waitForTimeout(500);{const q=await p.evaluate(()=>({n:ShinobiLife.state()&&ShinobiLife.state().name,raw:String(localStorage.getItem('shinobiLifeSave_v2')).slice(0,80),m:document.getElementById('mbox').innerText.slice(0,200)}));if(q.n!=='Aki')fail('not back: '+JSON.stringify(q)+er);}}
 // full storage: backups make room for the real save
 r=await p.evaluate(()=>{const S=ShinobiLife.state();let n=0;const t0=Date.now;for(let i=1;i<=3;i++){S.pad='p'.repeat(60000+i);localStorage.setItem('shinobiLifeSave_v2',JSON.stringify(S));Date.now=()=>t0()+(9+i)*3700000;BACKUP.now();}Date.now=t0;try{for(let k=200000;k>50;k=k>>1)for(;;){localStorage.setItem('zz'+n,'x'.repeat(k));n++;if(n>2000)break;}}catch(e){}
  let k=100000;while(k>10){try{localStorage.setItem('zz'+(n++),'x'.repeat(k));}catch(e){k>>=1;}}S.bigNote='y'.repeat(3000);const had=BACKUP.list(1).length;const bk=BACKUP.list(1).map(x=>localStorage.getItem(x.k).length),sz=JSON.stringify(S).length;document.getElementById('age-btn').click();const s=JSON.parse(localStorage.getItem('shinobiLifeSave_v2'));Object.keys(localStorage).filter(x=>/^zz/.test(x)).forEach(x=>localStorage.removeItem(x));return {had,left:BACKUP.list(1).length,ok:!!s.bigNote,bk,sz,same:ShinobiLife.state()===S,age:s.age,now:S.age,msg:document.getElementById('mbox').innerText.slice(0,80)};});
 if(!r.had||!r.ok)fail('full storage: '+JSON.stringify(r));
 if(er.length)fail('page errors: '+er.slice(0,3));console.log('SMOKE-BACKUP OK');await b.close();})().catch(e=>fail(e.stack.slice(0,500)));
