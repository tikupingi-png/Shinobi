const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=process.argv[2]||'/tmp/designs';
fs.mkdirSync(dir,{recursive:true});
require('./cine-render')(async p=>{
 const packs=new Set();
 p.setDefaultTimeout(5000);
 p.on('response',r=>{if(r.url().includes('/quests/')&&r.ok())packs.add(r.url())});
 for(const theme of ['scroll','fate','manga']){
  await p.click('#shindai-appearance-create');
  await p.click('[data-theme-choice="'+theme+'"]');
  await p.reload();
  await p.waitForSelector('html[data-shindai-theme="'+theme+'"]');
  await p.click('#c-go');
  await p.evaluate(()=>{
   ShinobiLife.newLife({name:'Hinoki',clan:'clan_uchiha',sex:'m',by:57,village:'village_konoha'});
   Object.assign(ShinobiLife.state(),{age:11,rank:'jonin',level:51,autoCombat:false});
   ShinobiLife.setTab('life');
  });
  async function capture(screen){
   for(const [width,height] of [[390,844],[834,1194]]){
    await p.setViewportSize({width,height});
    await p.waitForTimeout(380);
    await p.evaluate(()=>document.fonts.ready);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await p.screenshot({path:path.join(dir,theme+'-'+screen+'-'+width+'.png')});
   }
  }
  await capture('life');
  await p.evaluate(()=>ShinobiLife.quests.openJournal('characters'));
  await p.waitForSelector('.q-wrap');
  await capture('journal');
  await p.evaluate(()=>{
   const team=names=>names.map(n=>({gen:1,n,tier:'C',pl:40,v:'village_iwa'}));
   const b=Field.create({title:'Forest crossing',us:team(['Itachi']),them:team(['Scout','Captain','Tracker'])});
   const f=b.c.p;f.hp=Math.floor(f.maxhp*.6);f.ch=f.maxch=100;
   f.moves=[{id:'t:palm',name:'Mystical Palm',cost:20,rank:'A',cat:'hea',fx:[{k:'h',v:25}],cd:2},{id:'t:flame',name:'Great Fireball',cost:30,rank:'B',cat:'off',fx:[{k:'d',p:150,s:'ninjutsu'}],cd:1},{id:'t:wall',name:'Earth Wall',cost:120,rank:'B',cat:'def',fx:[{k:'s',v:70}]}];
   Field.show(b);
  });
  await p.click('[data-group="hea"]');
  await p.click('[data-tech]');
  assert.match(await p.innerText('[data-go]'),/Palm → You/);
  assert.match(await p.innerText('[data-tech]'),/Heal \d+ HP/);
  await p.click('[data-star]');
  await p.click('[data-group="fav"]');
  assert.match(await p.innerText('.tech-list'),/Palm/);
  await p.click('[data-group="all"]');
  assert.match(await p.innerText('.tech-list'),/≈ [0-9]+–[0-9]+ damage/);
  assert(await p.locator('[data-tech]:disabled').count());
  await capture('battle');
  await p.setViewportSize({width:390,height:844});
  await p.evaluate(()=>{
    const b=Field.create({title:'Training',us:[{gen:1,tier:'C',pl:40,n:'Ally'}],them:[{gen:1,tier:'C',pl:40,n:'Guard'}]});
    const f=b.c.p;f.hp=f.maxhp-7;f.ch=f.maxch=100;f.shield=40;
    const move=(name,cat,fx,el)=>({id:'t:'+name,name,cost:10,rank:'B',cat,fx,el,cd:2});
    const attack=(name,el)=>move(name,'off',[{k:'d',p:220,s:'ninjutsu'}],el);
    f.moves=[move('Palm','hea',[{k:'h',v:30}]),move('Swift','buf',[{k:'b',st:'speed',v:12,t:4}]),
      move('Seal','deb',[{k:'x',st:'stamina',v:15,t:3}]),move('Barrier','def',[{k:'s',v:30}]),
      attack('Thunderclap across the northern mountain ranges','lightning')];
    f.cds['t:Barrier']=2;
    b.units[1].f.moves=[attack('Rain','water')];b.units[1].f.ch=100;
    for(const u of b.units)u.pos=0;
    b.dest=0;b.zones[0].ground='water';
    window.fixture=b;
    Field.show(b);
  });
  const all=await p.innerText('.tech-list');
  for(const re of [/Heal 7 HP/,/4% dodge for 4 turns/,/−15% for 3 turns/,/cooldown 2/])assert.match(all,re);
  assert.match(await p.locator('.sf-effects').textContent(),/Shield 40/);
  await p.click('[data-group="off"]');
  await p.locator('[data-tech]').filter({hasText:'Thunderclap'}).click();
  assert.match(await p.innerText('.sf'),/Conductive water.*Ally/);
  assert.match(await p.innerText('[data-joint]'),/Thunder pool.*10 \+ 10 chakra/);
  assert(await p.locator('.sf').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  assert.deepEqual(await p.evaluate(()=>[fixture.round,fixture.c.p.ch,fixture.c.p.maxhp-fixture.c.p.hp]),[1,100,7]);
  await p.evaluate(()=>localStorage.clear()); // isolated Playwright context only
  await p.reload();
 }
 console.log(packs.size,'packs');
 assert(packs.size>1);
},{gpu:false}).catch(e=>{console.error(e);process.exitCode=1});
