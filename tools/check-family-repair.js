// Exercise the real slot loader, including a reload while the decision is still open.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const page=fs.readFileSync(process.argv[2]||'index.html','utf8');
const key='shinobiLifeSave_v2',id='char_itachi_uchiha';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
  try{
    const p=await browser.newPage({viewport:{width:390,height:844}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(15000);
    await p.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({body:page,contentType:'text/html'}):r.abort());
    await p.addInitScript(()=>localStorage.setItem('shindai.intro','off'));
    await p.goto('http://127.0.0.1:8000/');
    const clean=await p.evaluate(()=>{
      ShinobiLife.newLife({name:'Rei',by:57,cc:'fugaku_mikoto',clan:'clan_uchiha',sex:'m',village:'village_konoha'});
      const s=ShinobiLife.state();s.age=12;WLEDGER.ensure(s);return s;
    });
    const read=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
    const open=async s=>{
      await p.evaluate(([key,s])=>localStorage.setItem(key,JSON.stringify(s)),[key,s]);
      await p.reload();
    };
    const relative=s=>s.family.find(f=>f.charId===id);
    assert(relative(clean)?.alive);
    const later=structuredClone(clean);
    later.saved={[id]:66};
    later.ledger.deaths[id]={id,year:68,source:'crisis',name:'Itachi Uchiha',cause:'Fell on a mission'};
    later.team={mates:[{id,dead:0}]};
    await open(later);
    await p.getByText('Family records restored',{exact:true}).waitFor();
    assert.equal(await p.evaluate(raw=>BACKUP.list(1).some(b=>localStorage.getItem(b.k)===raw),JSON.stringify(later)),true);
    const after=await read();
    assert.equal(relative(after).alive,false);
    assert.equal(after.team.mates[0].dead,1);
    assert.equal(after.saved[id],undefined);
    assert.equal(after.ledger.deaths[id].year,68);
    assert.equal(after.ledger.events.length,later.ledger.events.length);
    await p.getByRole('button',{name:'Continue',exact:true}).click();
    await p.reload();
    assert.equal(await p.locator('#mbox').getByText('Family records restored').count(),0);
    for(const alive of [true,false]){
      const old=structuredClone(clean);
      relative(old).alive=false;
      old.saved={[id]:68};
      await open(old);
      const prompt=p.getByText('Two records disagree',{exact:true});
      await prompt.waitFor();
      assert.deepEqual(await read(),old);
      await p.reload();await prompt.waitFor();
      const choice=p.getByRole('button',{name:alive?'Survived':'Died after the rescue',exact:true});
      const box=await choice.boundingBox();assert(box.x>=0&&box.x+box.width<=391);
      await choice.click();
      await p.getByText('Family records restored',{exact:true}).waitFor();
      const result=await read();
      assert.equal(relative(result).alive,alive);
      assert.equal(!!result.ledger.deaths[id],!alive);
      assert.equal(result.saved[id],alive?68:undefined);
      assert.equal(await p.evaluate(()=>FamilyRepair.needsReview(ShinobiLife.state())),false);
    }
    await open(clean);
    assert.equal(await p.evaluate(()=>FamilyRepair.needsReview(ShinobiLife.state())),false);
    assert.deepEqual(errors,[]);
    console.log('Family repairs passed · exact backup, death after rescue, both disputed choices, idempotent reload at 390px');
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
