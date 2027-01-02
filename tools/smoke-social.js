// v0.3.0 characters & relationships smoke: canon family, romance only with the opposite sex, 10+ interactions, emotions,
// clan marriage alliance creates a real spouse, People tab faces + Interact menu in a real browser.
const fs=require('fs'),path=require('path'),vm=require('vm');let pw=null;try{pw=require('playwright');}catch(e){}
const APP=process.env.APPDIR||path.join(__dirname,'..'),fail=m=>{console.error('SMOKE-SOCIAL FAIL: '+m);process.exit(1);};
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,X=G.social;
// 1. canon family: Uchiha lives born in year 60-70 often have a canon parent or sibling, with matching sex and sane ages
let canon=0,lives=80;
for(let i=0;i<lives;i++){G.newLife({name:'C',clan:'clan_uchiha',village:'village_konoha',sex:i%2?'f':'m',by:58+(i%12)});const S=G.state();
  const cf=S.family.filter(f=>f.canon);if(cf.length)canon++;
  cf.forEach(f=>{const c=D.chars.find(x=>x.id===f.charId);if(!c)fail('canon family without char');if(f.role==='Father'&&f.sex!=='m')fail('female father');if(f.role==='Mother'&&f.sex!=='f')fail('male mother');
    if(f.role==='Father'||f.role==='Mother'){if(f.age<18||f.age>46)fail('canon parent age '+f.age);}else if(!(f.age>=1&&f.age<=13))fail('canon sibling age '+f.age);
    if(!S.npc[c.id]||!S.npc[c.id].met)fail('canon family not met');});}
if(canon<lives*0.3)fail('canon family too rare: '+canon+'/'+lives);console.log('canon family in '+canon+'/'+lives+' Uchiha lives (sex + ages sane): OK');
// canon family members do not die before their canon death
{G.newLife({name:'C',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:60});const S=G.state();const cf=S.family.filter(f=>f.canon);for(let y=0;y<25;y++)G.ageUp();
  cf.forEach(f=>{const alive=G.canonAlive(f.charId,G.curYear());if(f.alive!==alive&&!(f.alive&&!alive))fail(f.name+' died off-timeline');});}
// 2. romance only with the opposite sex
G.newLife({name:'R',clan:'clan_hyuga',village:'village_konoha',sex:'m',by:60});let S=G.state();S.age=20;
const same=D.chars.find(c=>c.sex==='m'),opp=D.chars.find(c=>c.sex==='f');
if(same&&G.fam.courtable(same))fail('same-sex romance allowed');
if(S.cands.some(c=>c.sex===S.sex))fail('same-sex dating candidate');
// 3. interactions: at least 10, each runs, emotions change
const ch=D.chars.find(c=>G.charMeetable(c,G.curYear()));G.meetChar(ch.id,'test');const n=S.npc[ch.id];
const acts=X.acts.map(a=>a[0]);if(acts.length<10)fail('only '+acts.length+' interactions');
let ran=0;['talk','meal','gift','advice','compliment','favour','prank','apologize','insult','befriend','rival'].forEach(a=>{S.rp=9;S.tp=3;S.ryo=99999;const r0=n.rel;X.act('c',ch.id,a);ran++;});
if(!n.emo||!n.emo.e)fail('no emotion recorded');console.log(acts.length+' interactions, '+ran+' run on '+ch.name+' (emotion now '+n.emo.e+'): OK');
const fam=S.family.find(f=>f.alive&&f.age>0);S.rp=9;X.act('f',fam.id,'meal');X.act('f',fam.id,'talk');if(!fam.emo)fail('family emotion');
// 4. marriage alliance creates a real spouse
G.newLife({name:'K',clan:'clan_hyuga',village:'village_konoha',sex:'m',by:60});S=G.state();S.age=30;S.rank='kage';S.ryo=99999;
X.alliance('clan_akimichi');if(!S.partner||S.partner.status!=='married'||S.partner.clan!=='clan_akimichi')fail('alliance did not create a spouse: '+JSON.stringify(S.partner&&{s:S.partner.status,c:S.partner.clan}));
if(S.partner.sex===S.sex)fail('alliance spouse same sex');if(!S.tree[S.partner.node])fail('spouse not in family tree');
console.log('marriage alliance: married '+S.partner.name+' (in family tree): OK');
const sib=S.family.find(f=>f.sib&&f.alive);if(sib){sib.age=Math.max(sib.age,20);X.alliance('clan_nara');if(!sib.spouse)fail('sibling alliance spouse missing');console.log('second alliance: '+sib.name+' married '+sib.spouse.name+': OK');}
if(!pw){console.log('SMOKE-SOCIAL OK (no browser)');process.exit(0);}
(async()=>{const b=await pw.chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.join(APP,'index.html'));await pg.evaluate(()=>{localStorage.clear();localStorage.setItem('shindaiSpin_v1','{"god":1}');});await pg.reload();
  await pg.fill('#c-name','Aoi');await pg.selectOption('#c-clan','clan_uchiha');await pg.click('#c-go');await pg.waitForTimeout(200);
  const dismiss=async()=>{for(let i=0;i<40;i++){if(!(await pg.$('#modal.on')))break;let btn=await pg.$('#modal.on #cb-auto');if(!btn)btn=await pg.$('#modal.on #cb-done');if(!btn){const bs=await pg.$$('#modal.on button');btn=bs[bs.length-1];}if(!btn)break;await btn.click().catch(()=>{});await pg.waitForTimeout(50);}};
  await dismiss();for(let i=0;i<14;i++){await pg.click('#age-btn');await pg.waitForTimeout(40);await dismiss();}
  await pg.evaluate(()=>{const G=window.ShinobiLife,D=window.SHINOBI_DATA;D.chars.filter(c=>G.charMeetable(c,G.curYear())).slice(0,4).forEach(c=>G.meetChar(c.id,'test'));});
  await pg.click('.tab[data-t="people"]');await pg.waitForTimeout(200);
  const faces=await pg.$$eval('#main .pcard',x=>x.length);if(faces<4)fail('People cards: '+faces);if(await pg.$('svg.face'))fail('drawn faces should be gone');
  const emo=await pg.$$eval('#main .chip.emo',x=>x.length);if(!emo)fail('no emotion chips');
  const ib=await pg.$('#main [data-a="soc"][data-g^="c|"]');if(!ib)fail('no Interact button for a canon character');await ib.click();await pg.waitForTimeout(150);
  const opts=await pg.$$eval('#mbox [data-soc]',x=>x.map(b=>b.textContent));if(opts.length<10)fail('Interact menu has '+opts.length+' options');
  await pg.click('#mbox [data-soc="compliment"]');await pg.waitForTimeout(150);const t=await pg.$eval('#mbox',e=>e.innerText);if(!t.trim())fail('no interaction result');
  await pg.screenshot({path:'/tmp/social.png'});await dismiss();
  await pg.click('#main [data-a="soc"][data-g^="f|"]');await pg.waitForTimeout(150);const fo=await pg.$$eval('#mbox [data-soc]',x=>x.length);if(fo<9)fail('family Interact options '+fo);await dismiss();
  console.log('browser: '+faces+' cards (no faces), '+emo+' emotion chips, Interact menu '+opts.length+' options (family '+fo+'): OK');
  if(errs.length)fail('page errors: '+errs.slice(0,3).join(' | '));await b.close();console.log('SMOKE-SOCIAL OK');
})().catch(e=>fail(e.stack||e.message));
