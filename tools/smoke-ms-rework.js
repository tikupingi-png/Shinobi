// Comprehensive smoke test for 8-Set Mangekyō Sharingan Rework + Spinning Eye Art + Izuna/Naori/Naka NPCs
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};
const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{addEventListener(){},getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.EY_DIRECT=true;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;
vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1].replace("boot();\n})();","window.__ev=function(x){return eval(x)};boot();\n})();"),ctx);

const G=ctx.ShinobiLife,CB=G.combat,M=G.mku,X=G.msys,D=ctx.SHINOBI_DATA;
const fail=m=>{console.error('SMOKE-MS-REWORK FAIL: '+m);process.exit(1);};

function uchiha(by=40){
  G.newLife({name:'TestUchiha',clan:'clan_uchiha',village:'village_konoha',sex:'m',by});
  const S=G.state();S.age=22;S.level=65;S.rank='jonin';S.kg.kg_sharingan={stage:3,mastery:90};
  return S;
}

// 1. Verify all 9 PNGs exist in mangekyo/ and match MKU_SETS
const expectedPngs=['itachi.png','sasuke.png','obito.png','shisui.png','madara.png','madara-ems.png','izuna.png','naori.png','naka.png'];
for(const f of expectedPngs){
  const fp=path.join(APP,'mangekyo',f);
  if(!fs.existsSync(fp)||fs.statSync(fp).size<1000)fail('missing or empty PNG: '+f);
}
if(M.imgFor('madara',false)!=='mangekyo/madara.png')fail('madara img');
if(M.imgFor('madara',true)!=='mangekyo/madara-ems.png')fail('madara-ems img');
console.log('1. All 9 Mangekyō PNGs exist & map cleanly: OK');

// 2. Verify all 15 sets have distinct Left + Right abilities (and Izuna has NO fire/Sasuke copy)
const expectedSets={
  itachi:['tsukuyomi','amaterasu'],
  sasuke:['amaterasu','kagutsuchi'],
  obito:['kamui_long','kamui_short'],
  shisui:['koto_subtle','koto_command'],
  madara:['jikan_record','jikan_rewind'],
  naori:['reality_gaze','echo_loop'],
  naka:['false_fate','fate_reversal'],
  izuna:['severance_gaze','zero_gap'],
  fugaku:['beast_command','foresight'],
  kagami:['mirror_world','true_face'],
  tajima:['blood_debt','father_shield'],
  hollow:['hitoshizuku','utsusemi'],
  floating:['shuen','ukiyo'],
  lastlove:['shikizuki','aizogan'],
  ancestors:['senzogan','kuyo']
};
for(const [sid,[L,R]] of Object.entries(expectedSets)){
  const st=M.sets[sid];
  if(!st)fail('missing set '+sid);
  if(st.L!==L||st.R!==R)fail('set '+sid+' mismatch: '+st.L+','+st.R);
  if(!M.ab[L]||!M.ab[R])fail('missing abilities for '+sid);
}
if(M.sets.izuna.L==='amaterasu'||M.sets.izuna.R==='kagutsuchi')fail('Izuna copied Sasuke!');
console.log('2. All 15 MS sets + 30 Left/Right abilities + Susanoo verified: OK');

// 3. Socket binding: Dual-MS gives L + R + Susanoo; single-socket MS gives ONLY that socket (NO Susanoo); mismatched L+R gives both + Susanoo
{
  const S=uchiha();
  ctx.SL_FORCE_MKU='izuna';G.awaken('kg_mangekyo_sharingan','test');ctx.SL_FORCE_MKU=null;
  const dualIds=CB.playerFighter().eyes.map(e=>e.id);
  if(dualIds.indexOf('eye:L')<0||dualIds.indexOf('eye:R')<0||dualIds.indexOf('eye:sus')<0)fail('dual-MS missing actions: '+dualIds);

  // Single-socket MS (Left = Sharingan/MS, Right = Byakugan)
  S.ey=S.ey||{};S.ey.sock={L:'kg_sharingan',R:'kg_byakugan'};
  const singleL=CB.playerFighter().eyes.map(e=>e.id);
  if(singleL.indexOf('eye:L')<0||singleL.indexOf('eye:R')>=0||singleL.indexOf('eye:sus')>=0)fail('single-socket L should not have R or Susanoo: '+singleL);

  // Mismatched transplanted Left (Itachi) + Right (Obito) -> both + Susanoo
  S.ey.sock={L:'kg_sharingan',R:'kg_sharingan'};
  M.setOneSocket('L','itachi','tsukuyomi');
  M.setOneSocket('R','obito','kamui_short');
  const mix=CB.playerFighter().eyes;
  const mixAbs=mix.map(e=>e.abId);
  if(mixAbs.indexOf('tsukuyomi')<0||mixAbs.indexOf('kamui_short')<0||mixAbs.indexOf('susanoo')<0)fail('mismatched dual-MS failed: '+mixAbs);
  if(mix[0].img!=='mangekyo/itachi.png'||mix[1].img!=='mangekyo/obito.png')fail('mismatched socket PNGs wrong');
}
console.log('3. Eye socket binding (dual, single-socket, mismatched transplant): OK');

// 4. Every single one of the 17 abilities executes in combat (no NaN, real damage/effects, strain/CD)
const allAbs=Object.keys(M.ab);
if(allAbs.length!==30)fail('expected 30 unique ability entries (Amaterasu shared between Itachi R & Sasuke L + Susanoo = 30): got '+allAbs.length);
for(const abId of allAbs){
  const ab=M.ab[abId];
  const S=uchiha();
  const sid=ab.set==='shared'?'itachi':ab.set;
  ctx.SL_FORCE_MKU=sid;G.awaken('kg_mangekyo_sharingan','test');ctx.SL_FORCE_MKU=null;
  S.ey={sock:{L:'kg_sharingan',R:'kg_sharingan'}};
  if(abId!=='susanoo'){M.setOneSocket('L',sid,abId);}
  const c=CB.newCombat({kind:'duel',rank:'A',title:'test '+abId,enemy:CB.genEnemy('A'),lethal:false});
  c.p.ch=c.p.maxch;c.p.hp=Math.round(c.p.maxhp*0.65);c.e.hp=c.e.maxhp;
  const act=abId==='susanoo'?'eye:sus':'eye:L';
  CB.step(c,act);
  if(Number.isNaN(c.p.hp)||Number.isNaN(c.p.ch)||Number.isNaN(c.e.hp)||Number.isNaN(c.p.strain))fail('NaN in combat for '+abId);
  if(!/^(jikan_|father_shield)/.test(abId)&&c.e.hp>=c.e.maxhp&&!c.over&&!c.log.some(l=>/You use .*dodged/.test(l)))fail('no damage/impact for '+abId); // the Jikan eyes read and rewind, they don't hit; and an enemy may dodge
  if(c.p.strain<=0)fail('no strain for '+abId);
}
console.log('4. All '+allAbs.length+' MS abilities combat execution (no NaN, damage/effects, strain): OK');

// 5. v0.5.110: [👁️ Use ...] MS story options are NEVER injected into popups (Tiku: popup spam removed)
{
  const S=uchiha();
  ctx.SL_FORCE_MKU='itachi';G.awaken('kg_mangekyo_sharingan','test');ctx.SL_FORCE_MKU=null;
  S.ey={sock:{L:'kg_sharingan',R:'kg_sharingan'}};
  const qsrc=String(ctx.__ev('queueModal'));
  if(/👁️ Use|msStoryChoices|msDetectStoryCat/.test(qsrc))fail('queueModal still wrapped with MS story choices');
  const mods=[{title:'🐸 Sage training',text:'Mount Myōboku elders train you.',choices:[{text:'Train'},{text:'Leave'}]},
    {title:'Ōnoki · 3/10 · Ambush',text:'An ambush on the war front! The commander attacks.',choices:[{text:'Fight'},{text:'Flee'}]},
    {title:'Council vote',text:'The Kage council and elders debate a coup plot and a prisoner interrogation.',choices:[{text:'Yes'},{text:'No'}]}];
  for(const m of mods){ctx.__ev('queueModal')(m);if(m.choices.some(c=>/👁️ Use/.test(c.text||''))||m.choices.length!==2)fail('MS story option injected into '+m.title);}
  try{ctx.__ev('S.modalQ=[];closeModal&&closeModal()');}catch(e){}
}
console.log('5. No [👁️ Use ...] MS story options injected into Sage training / Ambush / council popups: OK');

// 6. Kotoamatsukami 10-year cooldown shortened to 1 year with Hashirama cells
{
  const S=uchiha();
  ctx.SL_FORCE_MKU='shisui';G.awaken('kg_mangekyo_sharingan','test');ctx.SL_FORCE_MKU=null;
  if(M.kotoCD()!==10)fail('default Koto CD should be 10, got '+M.kotoCD());
  M.markKoto('R');
  if(M.kotoLeft('R')!==10)fail('Koto left should be 10');
  S.ey=S.ey||{};S.ey.cells=1;
  if(M.kotoCD()!==1)fail('Hashirama cells Koto CD should be 1, got '+M.kotoCD());
  S.age+=1;
  if(M.kotoLeft('R')!==0)fail('Koto with Hashirama cells should be ready after 1 year');
}
console.log('6. Kotoamatsukami 10y CD shortened to 1y by Hashirama cells: OK');

// 7. EMS clears and prevents strain & blindness
{
  const S=uchiha();
  ctx.SL_FORCE_MKU='madara';G.awaken('kg_mangekyo_sharingan','test');ctx.SL_FORCE_MKU=null;
  S.kg.kg_eternal_mangekyo_sharingan={stage:0,mastery:0};S.strain=0;S.blind=false;
  const c=CB.newCombat({kind:'duel',rank:'A',title:'ems',enemy:CB.genEnemy('A'),lethal:false});
  c.p.ch=c.p.maxch;CB.step(c,'eye:L');
  if(c.p.strain!==0||S.blind)fail('EMS allowed strain or blindness');
  const htmlBlood=M.eyeHTML();
  if(htmlBlood.indexOf('mangekyo/madara-ems.png')<0)fail('Madara EMS did not render madara-ems.png');
}
console.log('7. EMS prevents strain/blindness & renders madara-ems.png: OK');

// 8. Founding-era Uchiha NPCs (Izuna, Naori, Naka) in data.js + TL + MKU_OWNERS
for(const cid of ['char_izuna_uchiha','char_naori_uchiha','char_naka_uchiha']){
  const ch=D.chars.find(c=>c.id===cid);
  if(!ch)fail('missing NPC '+cid);
  if(ch.clan!=='clan_uchiha'||ch.village!=='village_konoha')fail('wrong clan/village for '+cid);
  if(!M.owners[cid]||M.owners[cid].length<2)fail('missing MKU_OWNERS for '+cid);
}
console.log('8. Founding-era Uchiha NPCs (Izuna, Naori, Naka) in data.js + MS bindings: OK');

// 9. Old save migration for legacy 4-power & non-canon saves
for(const [oldId,expSet] of [['tsukuyomi','itachi'],['amaterasu','sasuke'],['kamui','obito'],['kotoamatsukami','shisui'],['void_slip','obito'],['blood_tether','izuna']]){
  const S=uchiha();
  S.kg.kg_mangekyo_sharingan={stage:0,mastery:50};
  S.mk={u:{id:oldId,m:45,uses:7,gen:S.gen}};
  M.ensure(S);
  if(S.mk.set!==expSet||!S.mk.L||!S.mk.R||S.mk.u.m!==45)fail('old save migration failed for '+oldId+' -> '+JSON.stringify(S.mk));
}
console.log('9. Old save migration (legacy & non-canon): OK');

console.log('SMOKE-MS-REWORK OK');
