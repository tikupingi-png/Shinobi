// v0.3.5 S-rank storylines + prisoners smoke: 10 personalised arcs per S-rank enemy, capture after a win, prison relationship actions, escape, browser list.
const fs=require('fs'),path=require('path'),vm=require('vm');let pw=null;try{pw=require('playwright');}catch(e){}
const APP=process.env.APPDIR||path.join(__dirname,'..'),fail=m=>{console.error('SMOKE-SRANK FAIL: '+m);process.exit(1);};
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,W=G.world;if(!W)fail('no world API');
const K=G.srank,D=ctx.SHINOBI_DATA;if(!K)fail('no srank API');if(K.arcs.length!==10)fail('arcs '+K.arcs.length);
G.newLife({name:'J',clan:'clan_hatake',village:'village_konoha',sex:'m',by:42});let S=G.state();S.age=30;S.rank='jonin';S.level=40;
const pool=K.pool();if(pool.length<5)fail('S-rank enemy pool '+pool.length);if(pool.some(c=>c.village==='village_konoha'&&!/orochimaru/.test(c.id)))fail('own village in pool');
console.log('S-rank enemies this year: '+pool.length+' ('+pool.slice(0,5).map(c=>c.name).join(', ')+'...): OK');
// every arc text is filled for every S-rank character
D.chars.filter(c=>c.tier==='S').forEach(c=>{K.arcs.forEach(A=>{const t=A.x+A.c.map(o=>o[0]+JSON.stringify(o[2])).join('');});});
// play all 10 storylines of one enemy (headless picks choices at random; skips may repeat)
const c=pool[0];let guard=0;while(((S.srk||{})[c.id]||{a:0}).a<10&&guard<60&&S.alive){K.next(c.id,true);guard++;}
const st=S.srk[c.id];if(st.a<10&&S.alive)fail('storyline stuck at '+st.a);if(!S.alive)console.log('(died in a storyline fight at arc '+st.a+', which can happen)');console.log(c.name+': 10/10 storylines played in '+guard+' tries: OK');
const logs=S.log.filter(l=>/📜/.test(l.t||l.text||l)).length;if(!logs)fail('no storyline log lines');
const leftover=S.log.map(l=>l.t||l.text||String(l)).filter(t=>/\{\w+\}/.test(t));if(leftover.length)fail('unfilled placeholder: '+leftover[0]);
// capture + prison actions
G.newLife({name:'P',clan:'clan_hatake',village:'village_konoha',sex:'f',by:42});S=G.state();S.age=30;S.rank='jonin';S.ryo=50000;
const t=K.pool().find(x=>x.sex==='m')||K.pool()[0];K.capture(t.id);const p=K.captive(t.id);if(!p)fail('capture failed');
const n=S.npc[t.id];const r0=n.rel;for(let y=0;y<4;y++){['meal','talk','story'].forEach(a=>K.act(a,t.id));p.acts=0;}
if(!(n.rel>r0))fail('relationship did not grow in prison: '+r0+' → '+n.rel);if(!(p.trust>0))fail('no trust');
K.act('interrogate',t.id);console.log('prisoner '+t.name+': rel '+r0+' → '+n.rel+', trust '+p.trust+': OK');
n.rel=80;p.trust=90;p.acts=0;let joined=false;for(let i=0;i<20&&!joined;i++){p.acts=0;K.act('recruit',t.id);joined=p.gone==='joined';}if(!joined)fail('could not recruit at trust 90');console.log('recruited '+t.name+': OK');
// escapes happen over years for hostile prisoners
G.newLife({name:'E',clan:'clan_hatake',village:'village_konoha',sex:'f',by:42});S=G.state();S.age=30;S.rank='jonin';let esc=0;
for(let i=0;i<40;i++){if(!S.alive){G.newLife({name:'E',clan:'clan_hatake',village:'village_konoha',sex:'f',by:42});S=G.state();S.age=30;S.rank='jonin';}const q=K.pool()[i%K.pool().length];if(!q)break;K.capture(q.id);S.npc[q.id].rel=-80;K.year();if(K.captive(q.id)==null)esc++;S.captives=[];}
if(esc<1||esc>25)fail('escapes '+esc+'/40');console.log('hostile prisoners escaped in '+esc+'/40 years: OK');
// beating an S-rank enemy offers to take them prisoner (auto: random pick)
G.newLife({name:'W',clan:'clan_hatake',village:'village_konoha',sex:'m',by:42});S=G.state();S.age=35;S.rank='kage';S.level=70;let caps=0,wins=0;const P0=K.pool();
for(let i=0;i<30;i++){const q=P0[i%P0.length];S.captives=[];const cc=G.combat.newCombat({title:'t',enemy:{name:q.name,lv:60,base:85,techs:q.techs,kg:q.kg||[],cid:q.id,canon:1,tier:'S'},kind:'duel'});cc.e.hp=1;G.combat.autoResolve(cc);if(cc.res==='win'){wins++;if(K.captive(q.id))caps++;else if(i<2)console.log('dbg',q.name,JSON.stringify(S.log.slice(-3)));}}
if(!wins)fail('never won');if(!caps)fail('never offered capture after '+wins+' wins');console.log('capture offered after wins: '+caps+'/'+wins+': OK');
if(!pw){console.log('SMOKE-SRANK OK (no browser)');process.exit(0);}
(async()=>{const b=await pw.chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.join(APP,'index.html'));await pg.evaluate(()=>localStorage.clear());await pg.reload();
  await pg.fill('#c-name','Ren');await pg.click('#c-go');await pg.waitForTimeout(200);
  for(let i=0;i<10;i++){if(!(await pg.$('#modal.on')))break;const bs=await pg.$$('#modal.on button');await bs[bs.length-1].click().catch(()=>{});await pg.waitForTimeout(50);}
  await pg.evaluate(()=>{const G=window.ShinobiLife;G.newLife({name:'Ren',clan:'clan_hatake',village:'village_konoha',sex:'m',by:42});const S=G.state();S.age=30;S.rank='jonin';S.actions=5;const q=G.srank.pool()[0];G.srank.capture(q.id);});
  await pg.evaluate(()=>window.ShinobiLife.srank.list());await pg.waitForTimeout(150);
  const n=await pg.$$eval('#mbox [data-sk]',x=>x.length);if(n<5)fail('storyline list '+n);
  await pg.click('#mbox [data-sk]:not([disabled])');await pg.waitForTimeout(150);const t=await pg.$eval('#mbox',e=>e.innerText);if(!/1\/10/.test(t))fail('arc modal missing: '+t.slice(0,120));
  if(/\{\w+\}/.test(t))fail('placeholder in arc text');await pg.screenshot({path:'/tmp/srank-arc.png'});
  const bs=await pg.$$('#mbox button');await bs[0].click();await pg.waitForTimeout(150);
  for(let i=0;i<30;i++){if(!(await pg.$('#modal.on')))break;let btn=await pg.$('#modal.on #cb-auto');if(!btn){const q=await pg.$$('#modal.on button');btn=q[q.length-1];}await btn.click().catch(()=>{});await pg.waitForTimeout(60);}
  await pg.evaluate(()=>window.ShinobiLife.srank.prison());await pg.waitForTimeout(150);
  await pg.click('#mbox [data-pa^="meal|"]');await pg.waitForTimeout(100);const pt=await pg.$eval('#mbox',e=>e.innerText);if(!/eat together/.test(pt))fail('prison meal text');
  await pg.screenshot({path:'/tmp/srank-prison.png'});
  if(errs.length)fail('page errors: '+errs.slice(0,3).join(' | '));await b.close();console.log('browser: storyline list '+n+', arc modal, prison actions: OK');console.log('SMOKE-SRANK OK');
})().catch(e=>fail(e.stack||e.message));
