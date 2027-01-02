// v0.2.26 heir history: world history (Kage term, seat holder, Kage numbering, Met records) must carry over to the heir.
// A Hyūga born in the Founding era becomes the Third Hokage at year 40, dies in office, and the child continues.
// Checks: the successor is voted in as Fourth; the heir's Kage history lists the player as Third; no canon "Sarutobi/Hiruzen stepped down"
// or canon Hokage succession news fires for the overwritten seat through year 65; reload keeps it; Switch to child while alive as Kage too;
// a player who never became Kage still gets normal canon news.
const path=require('path');let pw=null;for(const p of ['/workspace/shinobi/p4/pw/node_modules/playwright','playwright']){try{pw=require(p);break;}catch(e){}}
const APP=process.env.APPDIR||path.join(__dirname,'..'),fails=[];const fail=m=>{fails.push(m);console.error('  FAIL: '+m);};
if(!pw){console.error('SMOKE-HEIR-HISTORY FAIL: playwright not found');process.exit(1);}
const CANON_BAD=/(Sarutobi|Hiruzen) stepped down|(Sarutobi|Hiruzen)[^.]*is voted in as Third Hokage|becomes the (Third|Fourth|Fifth|Sixth) Hokage of Konoha|Minato Namikaze (becomes|is voted in as)( the)? Fourth Hokage|Nine-Tails attacks Konoha\. The Fourth Hokage|Third Hokage falls/;
async function open(b){const pg=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept().catch(()=>{}));
  await pg.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({path:path.join(APP,'index.html')}):r.abort());await pg.addInitScript(()=>{localStorage.setItem('shindai.intro','off');localStorage.setItem('shindaiEyeFx','off')});
  await pg.goto('http://127.0.0.1:8000/');return {pg,errs};}
async function dismiss(pg){const seen=[];for(let i=0;i<30;i++){if(!(await pg.$('#modal.on'))||!await pg.evaluate(()=>ShinobiLife.state()?.alive))break;seen.push((await pg.$eval('#mbox',e=>e.innerText)).replace(/\n/g,' | '));
  let btn=await pg.$('#modal.on #cb-auto');if(!btn)btn=await pg.$('#modal.on #cb-done');if(!btn){const bs=await pg.$$('#modal.on button');btn=bs[bs.length-1];}
  if(!btn)break;await btn.evaluate(b=>b.click()).catch(()=>{});await pg.waitForTimeout(10);}return seen;}
async function newLife(pg,name){await pg.evaluate(()=>{localStorage.clear();localStorage.setItem('shindaiSpin_v1','{"god":1}');});await pg.reload();await pg.waitForTimeout(200);
  await pg.fill('#c-name',name);await pg.selectOption('#c-clan','clan_hyuga');await pg.selectOption('#c-era','found');await pg.click('#c-go');await pg.waitForTimeout(250);await dismiss(pg);}
const snap=pg=>pg.evaluate(()=>{const S=ShinobiLife.state(),w=S.wh&&S.wh.vil&&S.wh.vil[S.village];return {y:ShinobiLife.curYear(),alive:S.alive,gen:S.gen,rank:S.rank,seat:S.pol&&S.pol.seat||null,
  line:w?w.line.map(e=>({t:e.t,n:e.n,num:e.num,from:e.from,to:e.to,player:!!e.player})):null,log:S.log.map(e=>e.t),world:ShinobiLife.worldLines(ShinobiLife.curYear()),met:Object.keys(S.npc||{}).filter(k=>S.npc[k].mt),kids:S.kids.filter(k=>k.alive).map(k=>({id:k.id,age:k.age}))};});
async function year(pg){await pg.evaluate(()=>{const S=ShinobiLife.state();if(S.alive)ShinobiLife.ageUp();});await pg.waitForTimeout(10);const m=await dismiss(pg);
  if(await pg.evaluate(()=>{let on=0;while(window.CRISIS&&CRISIS.active()&&on<40){on++;if(!CRISIS.wait())break;}return on;}))m.push(...await dismiss(pg)); // v0.5.186: a crisis freezes the year; sit the night out so later years are still covered
  const s=await snap(pg);s.modal=m;return s;}
async function growToKage(pg,diverged){ // Jōnin with children, then Third Hokage at year 40
  await pg.evaluate(()=>{const S=ShinobiLife.state();S.age=30;S.rank='jonin';S.level=40;S.rep=200;S.villageStanding=90;P4.ensure(S);ShinobiLife.fam.forceMarry(0);ShinobiLife.fam.birth();ShinobiLife.fam.birth();});
  for(let i=0;i<20;i++){await year(pg);const y=await pg.evaluate(()=>ShinobiLife.curYear());
    // now and then the council picks somebody else in year 32; these parts test the player as Third, part 6 tests that case
    if(y===40&&!diverged&&await pg.evaluate(()=>{const w=ShinobiLife.state().wh?.vil?.[ShinobiLife.state().village];return !!(w&&w.div);})){await newLife(pg,'Hiashi');return growToKage(pg);}
    if(y===40){await pg.evaluate(()=>{const S=ShinobiLife.state();S.rank='kage';S.pol.seat={id:'player',n:S.name,t:'Hokage',until:null,c:0,player:1};S.pol.kage=S.name;S.pol.kageFrom=ShinobiLife.curYear();S.pol.override=1;if(S.posts.indexOf('kage')<0)S.posts.push('kage');P4.ensure(S);});return snap(pg);}
    if(y>40)break;}
  return snap(pg);}
function checkHeir(tag,s,news,playerName){
  const pl=s.line&&s.line.filter(e=>e.player)[0];
  if(!pl)fail(tag+': heir history has no player Kage term: '+JSON.stringify(s.line));
  else if(pl.num!==3||!/^Third Hokage/.test(pl.t)||pl.n!==playerName)fail(tag+': player is not recorded as Third Hokage: '+JSON.stringify(pl));
  const nx=s.line&&pl?s.line[s.line.indexOf(pl)+1]:null;
  if(!nx)fail(tag+': no successor recorded after the player');else if(nx.num!==4||!/^Fourth Hokage/.test(nx.t))fail(tag+': successor not numbered Fourth: '+JSON.stringify(nx));
  if(!s.seat||s.seat.player)fail(tag+': heir seat missing or still the player: '+JSON.stringify(s.seat));
  else if(!(s.seat.num>=4))fail(tag+': sitting Kage number is below Fourth: '+JSON.stringify(s.seat));
  const bad=news.filter(t=>CANON_BAD.test(t));
  if(bad.length)fail(tag+': canon Kage news fired for the overwritten seat: '+JSON.stringify(bad.slice(0,4)));
  const cnt={};(s.line||[]).forEach(e=>{if(e.num)cnt[e.num]=(cnt[e.num]||0)+1;});
  const dups=Object.keys(cnt).filter(n=>cnt[n]>1);
  if(dups.length)fail(tag+': Kage number appears more than once ('+dups.join(',')+'): '+(s.line||[]).map(e=>e.t+' '+e.n).join('; '));
  else console.log(tag+': each Kage number appears once: '+(s.line||[]).map(e=>e.num).join(','));
  console.log(tag+': history = '+(s.line||[]).map(e=>e.t+' '+e.n+' ('+e.from+'–'+(e.to==null?'now':e.to)+')').join('; ')+' | seat now: '+(s.seat?s.seat.t+' '+s.seat.n:'none')+' | canon-news hits: '+bad.length);
}
(async()=>{
  const b=await pw.chromium.launch({executablePath:process.env.CHROMIUM || (require('fs').existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
  // ---- 1) die as Third Hokage, continue as child ----
  {const {pg,errs}=await open(b);await newLife(pg,'Hiashi');
   let s=await growToKage(pg);const playerName=await pg.evaluate(()=>ShinobiLife.state().name);
   if(!s.seat||s.seat.t!=='Third Hokage')fail('parent seat is not titled Third Hokage: '+JSON.stringify(s.seat));
   await pg.evaluate(()=>{const S=ShinobiLife.state();Object.keys(S.npc).length;});
   for(let i=0;i<6;i++){s=await year(pg);if(s.kids.some(k=>k.age>=6)){} }
   const metBefore=await pg.evaluate(()=>{const S=ShinobiLife.state();return Object.keys(S.npc).filter(k=>S.npc[k].mt);});
   for(let i=0;i<8&&(await pg.evaluate(()=>ShinobiLife.state().alive));i++){await pg.evaluate(()=>{const S=ShinobiLife.state();/* no lucky recovery this year */Object.defineProperty(S,'health',{get:()=>0,set(){},enumerable:true,configurable:true});});await year(pg);}
   s=await snap(pg);if(s.alive)fail('parent did not die');
   const deathLog=s.log.filter(t=>/dies in office/.test(t)).slice(-1)[0]||'';
   console.log('death in office: '+deathLog);
   if(!/dies in office/.test(deathLog))fail('no death-in-office succession logged');
   if(!/voted in as Fourth Hokage/.test(deathLog))fail('successor after the player is not numbered Fourth: '+deathLog);
   if(/Third Hokage\./.test(deathLog.replace(/dies in office.*/,''))){}
   const kid=await pg.evaluate(()=>{const S=ShinobiLife.state();const k=S.kids.filter(k=>k.alive)[0];if(!k)return null;ShinobiLife.continueAs(k.id);return k.id;});
   if(!kid)fail('no living child to continue as');await pg.waitForTimeout(100);await dismiss(pg);
   let h=await snap(pg);if(h.gen!==2)fail('continueAs did not start generation 2');
   const tlEnd=await pg.evaluate(ids=>ids.map(id=>(ShinobiLife.TL[id]||[0,999])[1]),metBefore);const lost=metBefore.filter((id,i)=>h.met.indexOf(id)<0&&h.y<=tlEnd[i]);
   if(lost.length)fail('Met records lost on continue: '+lost.join(','));else console.log('Met records carried to heir: '+metBefore.length+' ('+metBefore.join(',')+')');
   const news=h.log.slice();let allWorld=[];
   for(let i=0;i<20;i++){h=await year(pg);h.log.forEach(t=>{if(news.indexOf(t)<0)news.push(t);});h.modal.forEach(t=>news.push(t));h.world.forEach(t=>news.push(t));if(h.y>=65)break;}
   checkHeir('death → heir',h,news,playerName);
   // reload: history persists
   await pg.reload();await pg.waitForTimeout(300);await dismiss(pg);const r=await snap(pg);
   if(!r.line||!r.line.some(e=>e.player&&e.num===3))fail('history lost after reload');else console.log('reload: Kage history kept ('+r.line.length+' entries), seat '+(r.seat?r.seat.t+' '+r.seat.n:'none'));
   if(errs.length)fail('page errors: '+errs.join('; '));
   await pg.close();}
  // ---- 2) Switch to child while alive as Third Hokage ----
  {const {pg,errs}=await open(b);await newLife(pg,'Hiashi');
   let s=await growToKage(pg);const playerName=await pg.evaluate(()=>ShinobiLife.state().name);
   for(let i=0;i<4;i++)s=await year(pg);
   const ok=await pg.evaluate(()=>{const S=ShinobiLife.state();const k=S.kids.filter(k=>k.alive&&k.age>=6)[0];return k?ChildSwitch.switchTo(k.id):false;});
   if(!ok)fail('Switch to child failed');await pg.waitForTimeout(100);await dismiss(pg);
   let h=await snap(pg);const news=h.log.slice();
   for(let i=0;i<22;i++){h=await year(pg);h.log.forEach(t=>{if(news.indexOf(t)<0)news.push(t);});h.modal.forEach(t=>news.push(t));h.world.forEach(t=>news.push(t));if(h.y>=65)break;}
   checkHeir('switch while alive → child',h,news,playerName);
   if(errs.length)fail('page errors (switch): '+errs.join('; '));
   await pg.close();}
  // ---- 3) non-Kage player: normal canon news ----
  {const {pg,errs}=await open(b);await newLife(pg,'Hinata');
   await pg.evaluate(()=>{const S=ShinobiLife.state();S.age=30;S.rank='jonin';S.level=30;S.health=100;});
   const news=[];let sawHiruzen=false,diverged=false;
   for(let i=0;i<40;i++){await pg.evaluate(()=>{const S=ShinobiLife.state();S.health=100;});const s=await year(pg);s.log.forEach(t=>news.push(t));s.world.forEach(t=>news.push(t));s.modal.forEach(t=>news.push(t));
     if(s.line)diverged=true;if(s.y>=63)break;}
   sawHiruzen=news.some(t=>/Hiruzen Sarutobi is voted in as Third Hokage|Hiruzen Sarutobi becomes the Third Hokage/.test(t=>t)) || news.some(t=>/Hiruzen Sarutobi (is voted in as|becomes the) Third Hokage/.test(t));
   const y61=news.some(t=>/Third Hokage Hiruzen Sarutobi stepped down|Minato Namikaze becomes the Fourth Hokage/.test(t));
   // v0.5.186: a life that hosts the Nine-Tails or saves Obito prevents the attack, so Minato stays. Nothing else may change the line.
   const kept=diverged&&await pg.evaluate(()=>{const S=ShinobiLife.state(),p=CRISIS.past('kyuubi'),L=S.wh.vil[S.village].line,ids=['char_hashirama_senju','char_tobirama_senju','char_hiruzen_sarutobi','char_minato_namikaze'];
     return !!(p&&p.end==='prevented'&&S.saved&&S.saved.char_minato_namikaze!=null&&L.length===4&&L.every((e,i)=>e.id===ids[i]&&!e.player)&&L[3].to==null);});
   if(diverged&&!kept)fail('non-Kage life got a diverged history record');
   if(!sawHiruzen)fail('non-Kage life: canon news "Hiruzen Sarutobi ... Third Hokage" missing');
   if(!y61)fail('non-Kage life: canon handover at year 61 (Hiruzen stepped down / Minato Fourth) missing');
   console.log('non-Kage life: canon news present — Hiruzen Third: '+sawHiruzen+', year-61 handover: '+y61+'; diverged: '+diverged);
   if(errs.length)fail('page errors (non-Kage): '+errs.join('; '));
   await pg.close();}
  // ---- 4) v0.2.27: an existing v0.2.26 save/heir that already has the duplicate Third Hokage is cleaned on load ----
  {const {pg,errs}=await open(b);await newLife(pg,'Hiashi');
   await growToKage(pg);for(let i=0;i<4;i++)await year(pg);
   const dup=await pg.evaluate(()=>{const S=JSON.parse(JSON.stringify(ShinobiLife.state()));const w=S.wh.vil[S.village];
     if(!w.line.some(e=>e.canon&&e.num===3))w.line.splice(2,0,{id:'char_hiruzen_sarutobi',n:'Hiruzen Sarutobi',t:'Third Hokage',num:3,from:33,to:40,canon:1});
     return JSON.stringify(S);});
   const before=JSON.parse(dup).wh;console.log('v0.2.26-style save before load: '+Object.values(before.vil)[0].line.map(e=>e.t+' '+e.n).join('; '));
   await pg.evaluate(s=>{localStorage.setItem('shinobiLifeSave_v2',s);},dup);await pg.reload();await pg.waitForTimeout(300);await dismiss(pg);
   await pg.evaluate(()=>{const S=ShinobiLife.state();S.age=S.age;});
   const L=await pg.evaluate(()=>{const S=ShinobiLife.state();const w=S.wh&&S.wh.vil[S.village];return w?w.line:null;});
   const c={};(L||[]).forEach(e=>{if(e.num)c[e.num]=(c[e.num]||0)+1;});
   if(!L)fail('migrated save lost its Kage history');else if(Object.values(c).some(x=>x>1))fail('duplicate Kage number still in loaded save: '+L.map(e=>e.t+' '+e.n).join('; '));
   if(L&&!L.some(e=>e.player&&e.num===3))fail('player Third Hokage missing after migration');
   console.log('loaded v0.2.26-style save: '+(L||[]).map(e=>e.t+' '+e.n).join('; '));
   if(errs.length)fail('page errors (migration): '+errs.join('; '));
   await pg.close();}
  // ---- 6) the council had already picked other holders before the player: the player counts on from them ----
  {const {pg,errs}=await open(b);await newLife(pg,'Hiashi');
   await pg.evaluate(()=>{const S=ShinobiLife.state(),v=S.village;S.wh={v:1,vil:{[v]:{div:1,since:32,line:[
     {id:'char_hashirama_senju',n:'Hashirama Senju',t:'First Hokage',num:1,from:0,to:26,canon:1},{id:'char_tobirama_senju',n:'Tobirama Senju',t:'Second Hokage',num:2,from:27,to:32,canon:1},
     {id:null,n:'Naori Uchiha',t:'Third Hokage',num:3,from:32,to:36,npc:1},{id:'char_hiruzen_sarutobi',n:'Hiruzen Sarutobi',t:'Fourth Hokage',num:4,from:36,to:null}],
     seat:{id:'char_hiruzen_sarutobi',n:'Hiruzen Sarutobi',t:'Fourth Hokage',num:4,since:36,c:1,wh:1}}}};});
   await growToKage(pg,true);await year(pg);
   const L=(await snap(pg)).line||[],me=L.filter(e=>e.player),nums=L.map(e=>e.num);
   if(me.length!==1||me[0].num!==Math.max(...nums.slice(0,L.indexOf(me[0])))+1||new Set(nums).size!==nums.length)fail('diverged before the player: wrong numbers: '+L.map(e=>e.t+' '+e.n).join('; '));
   else console.log('diverged before the player: '+L.map(e=>e.t+' '+e.n).join('; '));
   if(errs.length)fail('page errors (diverged): '+errs.join('; '));
   await pg.close();}
  // ---- 5) v0.5.186: the attack is prevented; the canon handover vote must not replace the living Hokage afterwards ----
  {const {pg,errs}=await open(b);await newLife(pg,'Hinata');
   await pg.evaluate(()=>{const S=ShinobiLife.state();S.by=30;S.age=30;S.rank='jonin';S.level=30;S.health=100;S.crisis=null;S.arc={done:{},prev:{},f:{obitoSaved:1}};});
   for(let i=0;i<4;i++){await pg.evaluate(()=>{ShinobiLife.state().health=100;});await year(pg);}
   const r=await pg.evaluate(()=>{const S=ShinobiLife.state(),p=CRISIS.past('kyuubi'),w=S.wh&&S.wh.vil[S.village];return {y:ShinobiLife.curYear(),alive:S.alive,end:p&&p.end,seat:S.pol.seat.id,line:w?w.line.map(e=>e.id+' '+e.to):null};});
   if(r.end!=='prevented')fail('prevented attack: ending is '+r.end);
   else if(r.alive&&(r.seat!=='char_minato_namikaze'||r.line.length!==4||r.line[3]!=='char_minato_namikaze null'))fail('prevented attack: Minato was replaced: '+JSON.stringify(r));
   else console.log('prevented attack: Minato still holds the seat in year '+r.y);
   if(errs.length)fail('page errors (prevented): '+errs.join('; '));
   await pg.close();}
  await b.close();
  if(fails.length){console.error('SMOKE-HEIR-HISTORY FAIL ('+fails.length+')');process.exit(1);}
  console.log('SMOKE-HEIR-HISTORY OK');
})().catch(e=>{console.error(e);console.error('SMOKE-HEIR-HISTORY FAIL: '+e.message);process.exit(1);});
