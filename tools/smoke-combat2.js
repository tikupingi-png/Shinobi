// v0.3.0 combat smoke: HP by rank, outmatched fights (flee / hold off only), fight-ending seals, kill gate, take eyes + eye skill tree.
const fs=require('fs'),path=require('path'),vm=require('vm');let pw=null;try{pw=require('playwright');}catch(e){}
const APP=process.env.APPDIR||path.join(__dirname,'..'),fail=m=>{console.error('SMOKE-COMBAT2 FAIL: '+m);process.exit(1);};
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.EY_DIRECT=true;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,C=G.combat;
function life(clan,rank,lv,stat){const cl=D.clans.find(c=>c.id===clan);G.newLife({name:'T',clan,village:cl.villages[0].id,sex:'m',by:30});const S=G.state();S.age=30;S.rank=rank;S.level=lv;Object.keys(S.stats).forEach(k=>S.stats[k]=stat);S.health=100;return S;}
const kage=D.chars.find(x=>x.id==='char_hiruzen_sarutobi');const kageEn=S=>({name:kage.name,lv:70,base:85,techs:kage.techs.filter(t=>D.techs[t]),kg:kage.kg||[],cid:kage.id,tier:'S',kage:1});
// 1. HP by rank
let S=life('clan_hatake','genin',12,35);let c=C.newCombat({title:'t',enemy:kageEn(S),kind:'duel',lethal:true});
if(!(c.p.maxhp>=700&&c.p.maxhp<=1300))fail('genin HP '+c.p.maxhp);if(!(c.e.maxhp>=6000))fail('Kage HP '+c.e.maxhp);if(!c.outmatched)fail('genin vs Kage not outmatched');
console.log('HP by rank: genin '+c.p.maxhp+' vs Kage '+c.e.maxhp+' (outmatched): OK');
// 2. outmatched: no offensive moves, hold off available, attacking turns into a guard
const L=C.legal(c,c.p);if(L.some(x=>x.id==='basic'||x.cat==='off'))fail('offensive moves legal while outmatched');if(!L.some(x=>x.id==='hold'))fail('no hold action');
let held=0,lost=0;for(let i=0;i<60;i++){S=life('clan_hatake','chunin',22,50);c=C.newCombat({title:'t',enemy:kageEn(S),kind:'duel'});C.autoResolve(c);if(c.res==='hold')held++;if(c.res==='win')fail('outmatched chunin beat a Kage');}
if(!held)fail('nobody ever held off the Kage');console.log('outmatched: no attacks, hold off works ('+held+'/60 held): OK');
// 3. generic enemies stay tuned to you
let w=0;for(let i=0;i<30;i++){S=life('clan_hatake','genin',12,35);c=C.newCombat({title:'t',enemy:C.genEnemy('C'),kind:'mission'});if(c.outmatched)fail('generic enemy outmatched');C.autoResolve(c);if(c.res==='win')w++;}
if(w<20)fail('genin vs generic C wins only '+w+'/30');console.log('generic C fights: '+w+'/30 wins: OK');
// 4. equal Kage fight is winnable
w=0;for(let i=0;i<30;i++){S=life('clan_hatake','kage',60,85);G.mt.ensure();Object.keys(S.mast).forEach(k=>S.mast[k].lv=5);G.clanNodes(S.clan).forEach(n=>{if(G.nodeVisible(n)&&!G.nodeBlock(n))G.learn(n.id);});c=C.newCombat({title:'t',enemy:kageEn(S),kind:'duel'});C.autoResolve(c);if(c.res==='win')w++;}
if(w<3||w>27)fail('Kage vs Kage wins '+w+'/30');console.log('Kage vs Kage: '+w+'/30 wins: OK');
// 5. fight-ending seal on a weaker foe ends the fight; on a Kage it only hurts
S=life('clan_uzumaki','jonin',45,80);S.learned.st_x=1;
c=C.newCombat({title:'t',enemy:C.genEnemy('B'),kind:'mission'});const mv={id:'t:tq_uzumaki_four_symbols_seal',tid:'tq_uzumaki_four_symbols_seal',name:'Four Symbols Seal',rank:'A',cat:'deb',cost:1,cd:2,fx:[{k:'t',s:'sealed',c:0.85,t:6}]};
let sealed=0;for(let i=0;i<20;i++){c=C.newCombat({title:'t',enemy:C.genEnemy('B'),kind:'mission'});c.p.moves.push(mv);c.p.ch=c.p.maxch;C.step(c,mv.id);if(c.over&&c.res==='win'&&c.sealed==='e')sealed++;}
if(sealed<10)fail('seal ended only '+sealed+'/20 fights');
c=C.newCombat({title:'t',enemy:kageEn(S),kind:'duel'});c.p.moves.push(mv);c.p.ch=c.p.maxch;const hp0=c.e.hp;C.step(c,mv.id);if(c.sealed==='e')fail('sealed a far stronger Kage');
console.log('fight-ending seal: '+sealed+'/20 sealed a B-rank foe, Kage resisted: OK');
// 6. kill option only when strong enough
S=life('clan_hatake','genin',12,35);if(C.canKill(kage))fail('genin may challenge a Kage to the death');S=life('clan_hatake','kage',70,90);if(!C.canKill(kage))fail('Kage may not challenge a Kage');console.log('kill gate by strength: OK');
// 7. take eyes: a Hatake who takes a Sharingan gets the eye, an eye track and the Sharingan nodes in the tree
S=life('clan_hatake','jonin',40,70);if(C.eyeOf(['kg_mangekyo_sharingan'])!=='kg_sharingan')fail('eyeOf MS');
C.takeEyes('kg_sharingan','Test Uchiha');if(!S.kg.kg_sharingan||!S.eyeTaken.kg_sharingan)fail('eye not taken');if(!S.mast['eye:kg_sharingan'])fail('no eye track');
const eyeN=G.clanNodes(S.clan).filter(n=>n.branch==='eye_sharingan');if(eyeN.length<3)fail('eye skill tree has '+eyeN.length+' nodes');
const lay=G.treeLayout('all');if(!lay.nodes.some(p=>p.n.branch==='eye_sharingan'))fail('eye branch not in the tree layout');
const first=eyeN.find(n=>!G.nodeBlock(n));if(!first)fail('no learnable eye node: '+eyeN.slice(0,3).map(n=>n.name+': '+G.nodeBlock(n)).join('; '));if(!G.learn(first.id))fail('cannot learn eye node');
if(G.mt.track(first)!=='eye:kg_sharingan'&&!/eye:|clan|tai|gen|fire/.test(G.mt.track(first)))fail('eye node track '+G.mt.track(first));
console.log('take eyes: Sharingan + eye track + '+eyeN.length+' eye nodes, learned '+first.name+': OK');
// 8. random lives run clean with the new combat
for(let L2=0;L2<6;L2++){const cl=D.clans[(L2*5+3)%D.clans.length];G.newLife({name:'R',clan:cl.id,village:cl.villages[0].id,sex:'f',by:40});S=G.state();for(let y=0;y<45&&S.alive;y++){G.ageUp();if(S.rank!=='child'&&S.rank!=='student'){G.mission('C');G.mission('B');}}}
console.log('6 random lives: OK');
if(!pw){console.log('SMOKE-COMBAT2 OK (no browser)');process.exit(0);}
(async()=>{const b=await pw.chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.join(APP,'index.html'));await pg.evaluate(()=>localStorage.clear());await pg.reload();
  await pg.fill('#c-name','Aoi');await pg.click('#c-go');await pg.waitForTimeout(200);
  for(let i=0;i<20;i++){if(!(await pg.$('#modal.on')))break;const bs=await pg.$$('#modal.on button');await bs[bs.length-1].click();await pg.waitForTimeout(50);}
  await pg.evaluate(()=>{const G=window.ShinobiLife,S=G.state();S.age=13;S.rank='genin';S.level=12;const k=window.SHINOBI_DATA.chars.find(x=>x.id==='char_hiruzen_sarutobi');G.fight({kind:'duel',rank:'S',title:'Test vs Kage',enemy:{name:k.name,lv:70,base:85,techs:k.techs,kg:k.kg,cid:k.id,tier:'S',kage:1}});});
  await pg.waitForTimeout(200);const t=await pg.$eval('#mbox',e=>e.innerText);if(!/Outmatched/.test(t))fail('no outmatched banner: '+t.slice(0,200));if(!(await pg.$('#mbox [data-cb="hold"]')))fail('no Hold off button');
  for(let i=0;i<5;i++){const h=await pg.$('#mbox [data-cb="hold"]');if(!h)break;await h.click();await pg.waitForTimeout(80);}
  const t2=await pg.$eval('#mbox',e=>e.innerText);if(!/Held off|Defeat|Escaped/.test(t2))fail('fight did not end after holding: '+t2.slice(0,300));
  await pg.screenshot({path:'/tmp/combat2.png'});console.log('browser: outmatched banner + Hold off ends the fight: OK ('+(/Held off/.test(t2)?'held':'lost')+')');
  if(errs.length)fail('page errors: '+errs.slice(0,3).join(' | '));await b.close();console.log('SMOKE-COMBAT2 OK');
})().catch(e=>fail(e.stack||e.message));
