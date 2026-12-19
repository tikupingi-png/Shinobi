// Comprehensive smoke test for Part 1: Rich Friend/Teammate Character Cards + Jarred Eye Gifting & Transplant
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',clientWidth:390,clientHeight:640,scrollHeight:1200,scrollTop:0,scrollLeft:0,style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};
const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,innerWidth:390,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;
vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);

const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,NC=ctx.NPC_CARD,getProf=ctx.getAllyProfile;
const fail=m=>{console.error('SMOKE-ALLY-EYE-GIFT FAIL: '+m);process.exit(1);};
const assert=(cond,m)=>{if(!cond)fail(m);};

assert(typeof getProf==='function','window.getAllyProfile missing');
assert(NC&&typeof NC.giftEye==='function'&&typeof NC.cardHTML==='function','window.NPC_CARD API missing');
assert(G.allycard===NC,'ShinobiLife.allycard export missing');

// Setup a rich test life with canon friends, squad teammates, family, spouse, and child
G.newLife({name:'Riku',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:50});
const S=G.state();
S.age=22;S.level=45;S.rank='jonin';S.ryo=50000;
S.ey=S.ey||{};S.ey.jar=[];

// Ensure a living canon friend (Kakashi or first alive Konoha canon char)
const canonTarget=D.chars.find(c=>c.id==='char_kakashi_hatake'&&G.canonAlive(c.id))||D.chars.find(c=>c.village==='village_konoha'&&G.canonAlive(c.id));
assert(canonTarget,'No living canon target found');
S.npc[canonTarget.id]={rel:40,st:'friend',met:1,mt:{how:'mission',y:G.curYear()}};

// Setup squad with non-canon teammate & sensei
S.team={
  sensei:{id:'s_genma',name:'Genma Shiranui',canon:false,dead:false},
  mates:[
    {id:'m_ren',name:'Ren Sato',canon:false,dead:false,rel:35},
    {id:'m_dead',name:'Fallen Ken',canon:false,dead:true,rel:20}
  ],
  bonds:{m_ren:35,s_genma:40},
  y:G.curYear()-6
};

// Setup living sibling, dead sibling, spouse, and child
S.family=[
  {id:'f_sib_ok',name:'Sora Uchiha',sex:'m',role:'Younger brother',age:19,alive:true,rel:65,sib:true},
  {id:'f_sib_dead',name:'Taro Uchiha',sex:'m',role:'Older brother',age:25,alive:false,rel:70,sib:true}
];
S.partner={id:'p_1',name:'Hana Hyūga',clan:'clan_hyuga',sex:'f',age:21,alive:true,status:'married',rel:80,blood:{clan_hyuga:100},kg:['kg_byakugan'],traits:[],stats:{stamina:55,chakra_reserve:60,ninjutsu:55,taijutsu:65}};
S.kids=[{id:'k_1',name:'Kaito Uchiha',sex:'m',age:10,alive:true,rel:75,from:['p_1','Hana Hyūga'],blood:{clan_uchiha:50,clan_hyuga:50},eligible:{},destiny:{},traits:[],talents:[],nature:'fire',stats:{stamina:35,chakra_reserve:40,ninjutsu:35,taijutsu:30}}];

// 1. Rich Character Card & getAllyProfile for canon + non-canon/squad/family/spouse/heir
{
  const pCanon=getProf('c',canonTarget.id);
  assert(pCanon&&pCanon.name===canonTarget.name,'canon profile name mismatch');
  assert(pCanon.level>0&&pCanon.hp>0&&pCanon.chakra>0&&pCanon.power>0,'canon profile stats invalid');
  assert(Array.isArray(pCanon.natures)&&pCanon.natures.length>=1,'canon natures missing');
  assert(Array.isArray(pCanon.techniques)&&pCanon.techniques.length>=1,'canon techniques missing');
  const htmlCanon=NC.cardHTML(pCanon);
  assert(htmlCanon.includes(pCanon.name)&&htmlCanon.includes('Lv.'+pCanon.level)&&htmlCanon.includes('Chakra Natures')&&htmlCanon.includes('Key Techniques'),'canon card HTML missing required sections');

  const pMate=getProf('m','m_ren');
  assert(pMate&&pMate.name==='Ren Sato'&&pMate.alive,'mate profile missing');
  assert(pMate.natures.length>=1&&pMate.techniques.length>=1,'mate natures/techs missing');
  // Deterministic natures check across repeated calls
  assert(JSON.stringify(pMate.natures)===JSON.stringify(getProf('m','m_ren').natures),'mate natures not deterministic');

  const pSpouse=getProf('p','p_1');
  assert(pSpouse&&pSpouse.eyes.some(e=>e.type==='byakugan'),'spouse natural Byakugan not detected');

  const pKid=getProf('k','k_1');
  assert(pKid&&pKid.natures.includes('Fire'),'kid nature not detected');
}
console.log('1. Rich character card & getAllyProfile (canon, squad, family, spouse, heir): OK');

// 2. Gifting all 7 supported eye types from S.ey.jar
const EYE_CASES=[
  {label:'Sharingan',jar:{kg:'kg_sharingan',from:'Fugaku Uchiha',lv:50,kgs:['kg_sharingan'],stage:3,y:70},expectType:'sharingan',expectTech:'Sharingan Precognition'},
  {label:'Mangekyō (Obito)',jar:{kg:'kg_sharingan',from:'Obito Uchiha',lv:65,kgs:['kg_sharingan','kg_mangekyo_sharingan'],mkSet:'obito',side:'L',y:71},expectType:'mangekyo',expectTech:'Kamui: Long-Range',expectSpin:true},
  {label:'EMS (Madara)',jar:{kg:'kg_eternal_mangekyo_sharingan',from:'Madara Uchiha',lv:80,kgs:['kg_sharingan','kg_mangekyo_sharingan','kg_eternal_mangekyo_sharingan'],mkSet:'madara',ems:true,y:71},expectType:'ems',expectTech:'Perfect Susanoo',expectSpin:true},
  {label:'Byakugan',jar:{kg:'kg_byakugan',from:'Hiashi Hyūga',lv:55,kgs:['kg_byakugan'],y:71},expectType:'byakugan',expectTech:'360° Byakugan Sight'},
  {label:'Rinnegan',jar:{kg:'kg_rinnegan',from:'Nagato',lv:80,kgs:['kg_rinnegan'],y:71},expectType:'rinnegan',expectTech:'Almighty Push (Shinra Tensei)'},
  {label:'Tenseigan',jar:{kg:'kg_tenseigan',from:'Toneri Ōtsutsuki',lv:78,kgs:['kg_tenseigan'],y:71},expectType:'tenseigan',expectTech:'Tenseigan Chakra Mode'},
  {label:'Ketsuryūgan',jar:{kg:'kg_ketsuryugan',from:'Chino',lv:45,kgs:['kg_ketsuryugan'],y:71},expectType:'ketsuryugan',expectTech:'Blood Dragon Ascension'}
];

for(const tc of EYE_CASES){
  S.giftedEyes={};S.team.bonds.m_ren=35;
  S.ey.jar=[Object.assign({},tc.jar)];
  const before=getProf('m','m_ren');
  const bondBefore=S.team.bonds.m_ren;
  const logBefore=S.log.length;

  const res=NC.giftEye('m','m_ren',0);
  assert(res&&res.ok,'giftEye failed for '+tc.label+': '+(res&&res.reason));
  assert(S.ey.jar.length===0,'jar eye not removed for '+tc.label);
  assert(S.giftedEyes['m:m_ren']&&S.giftedEyes['m:m_ren'].type===tc.expectType,'S.giftedEyes wrong type for '+tc.label);
  assert(res.profile.power>before.power,'power did not increase for '+tc.label);
  assert(res.profile.hp>before.hp&&res.profile.chakra>before.chakra,'HP/chakra did not increase for '+tc.label);
  assert(res.profile.techniques.includes(tc.expectTech),'missing technique '+tc.expectTech+' for '+tc.label);
  assert(S.team.bonds.m_ren>bondBefore,'bond did not increase for '+tc.label);
  assert(S.log.length>logBefore,'narrative log not appended for '+tc.label);

  const cardH=NC.cardHTML(res.profile);
  if(tc.expectSpin){
    assert(cardH.includes('ms-eye-ico')&&cardH.includes('mangekyo/'),'spinning MS icon missing for '+tc.label);
  }
}
console.log('2. All 7 eye types (Sharingan, MS, EMS, Byakugan, Rinnegan, Tenseigan, Ketsuryūgan) gift & upgrade: OK');

// 3. Dual-MS Susanoo + MS-to-EMS upgrade check
{
  S.giftedEyes={};
  S.ey.jar=[
    {kg:'kg_sharingan',from:'Itachi Uchiha',lv:70,kgs:['kg_sharingan','kg_mangekyo_sharingan'],mkSet:'itachi',side:'L',y:72},
    {kg:'kg_sharingan',from:'Shisui Uchiha',lv:70,kgs:['kg_sharingan','kg_mangekyo_sharingan'],mkSet:'shisui',side:'R',y:72}
  ];
  const r1=NC.giftEye('f','f_sib_ok',0);
  assert(r1.ok&&r1.profile.hasMS&&!r1.profile.hasEMS,'first MS gift failed');
  const r2=NC.giftEye('f','f_sib_ok',0);
  assert(r2.ok&&r2.emsUpgrade&&r2.profile.hasEMS,'second MS gift did not awaken EMS');
  assert(r2.profile.techniques.includes('Perfect Susanoo'),'EMS upgrade missing Perfect Susanoo');
}
console.log('3. MS + MS -> Eternal Mangekyō upgrade on ally: OK');

// 4. Real combat power bonus in TM.pl, TM.our, and stEnemy
{
  S.giftedEyes={};
  const plBeforeCanon=ctx.TM.pl({cid:canonTarget.id});
  const enBefore=NC.applyToEnemy({name:canonTarget.name,lv:40,base:60,kg:(canonTarget.kg||[]).slice(),cid:canonTarget.id},canonTarget.id);
  const lvBefore=enBefore.lv;

  S.ey.jar=[
    {kg:'kg_sharingan',from:'Obito Uchiha',lv:65,kgs:['kg_sharingan','kg_mangekyo_sharingan'],mkSet:'obito',side:'L',y:72},
    {kg:'kg_rinnegan',from:'Nagato',lv:80,kgs:['kg_rinnegan'],y:72}
  ];
  const rC=NC.giftEye('c',canonTarget.id,0);
  assert(rC.ok,'canon gift failed');
  const plAfterCanon=ctx.TM.pl({cid:canonTarget.id});
  assert(plAfterCanon>plBeforeCanon,'TM.pl did not increase for gifted canon ally: '+plBeforeCanon+' -> '+plAfterCanon);

  const enAfter=NC.applyToEnemy({name:canonTarget.name,lv:40,base:60,kg:(canonTarget.kg||[]).slice(),cid:canonTarget.id},canonTarget.id);
  assert(enAfter.lv>lvBefore,'stEnemy lv did not increase after gifted eye');
  assert(enAfter.kg.includes('kg_mangekyo_sharingan')||enAfter.kg.includes('kg_eternal_mangekyo_sharingan'),'stEnemy kg missing gifted MS/EMS');

  const rM=NC.giftEye('m','m_ren',0);
  assert(rM.ok,'mate Rinnegan gift failed');
  const squad=ctx.TM.our('village_iwa',5);
  const renEntry=squad.find(x=>x.n==='Ren Sato');
  assert(renEntry&&renEntry.pl>=ctx.TM.pl({rank:'jonin'})+65,'TM.our did not apply gifted eye bonus to squad teammate');
}
console.log('4. Real combat power bonuses (TM.pl, TM.our, stEnemy): OK');

// 5. Dead NPC guards & empty jar guard
{
  S.ey.jar=[{kg:'kg_byakugan',from:'Neji',lv:40,kgs:['kg_byakugan'],y:72}];
  const rDeadSib=NC.giftEye('f','f_sib_dead',0);
  assert(!rDeadSib.ok&&rDeadSib.reason==='dead_target','dead sibling was allowed to receive eye');
  const rDeadMate=NC.giftEye('m','m_dead',0);
  assert(!rDeadMate.ok&&rDeadMate.reason==='dead_target','dead teammate was allowed to receive eye');
  assert(S.ey.jar.length===1,'jar eye was consumed on rejected dead target');

  S.ey.jar=[];
  assert(!NC.canGift('m','m_ren'),'canGift should be false when jar is empty');
  const rEmpty=NC.giftEye('m','m_ren',0);
  assert(!rEmpty.ok&&rEmpty.reason==='invalid_jar_index','empty jar gift should fail');
}
console.log('5. Dead NPC & empty jar guards: OK');

// 6. Save/load round-trip & backward compatibility with older saves lacking S.giftedEyes
{
  const savedStr=store[G.qol.slotKey()]||Object.values(store).find(v=>typeof v==='string'&&v.includes('giftedEyes'));
  assert(savedStr,'save key not found in localStorage');
  const parsed=JSON.parse(savedStr);
  assert(parsed.giftedEyes&&parsed.giftedEyes['c:'+canonTarget.id]&&parsed.giftedEyes['m:m_ren'],'S.giftedEyes not persisted in save');

  // Simulate older save without S.giftedEyes
  delete S.giftedEyes;
  const oldProf=getProf('c',canonTarget.id);
  assert(oldProf&&oldProf.eyePowerBonus===0&&oldProf.power>0,'old save without S.giftedEyes failed');
}
console.log('6. Save/load persistence & old-save backward compatibility: OK');

console.log('SMOKE-ALLY-EYE-GIFT PASS');
