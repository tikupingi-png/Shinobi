// p2g smoke: limited chakra natures (cap, gating, grandfathering, unlock timing).
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=path.join(__dirname,'..');const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;},set onclick(f){},set onchange(f){}};}
const store={};const els={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,N=ctx.P2G_NAT,EL=['fire','water','wind','earth','lightning'];
const fail=m=>{throw new Error('p2g: '+m);};
function life(clan){G.newLife({name:'N',clan,village:'village_konoha'});const S=G.state();N.ensure(S);return S;}
// 1. birth: one nature (Hyuga sometimes none), clan bias for Uchiha = mostly fire
let fire=0;for(let i=0;i<200;i++){const S=life('clan_uchiha');if(N.list(S).length!==1)fail('birth count '+N.list(S));if(S.nature==='fire')fire++;}
if(fire<120)fail('Uchiha fire bias '+fire);
let none=0;for(let i=0;i<200;i++){const S=life('clan_hyuga');if(N.list(S).length===0)none++;}
if(none<50||none>150)fail('Hyuga none share '+none);
console.log('p2g birth: OK (1 nature; Uchiha fire '+fire+'/200; Hyūga no nature '+none+'/200)');
// 2. unlock timing and cap
let S=life('clan_senju');S.age=12;S.rank='genin';S.level=10;N.progress(S,true);if(N.list(S).length!==1)fail('genin got extra nature');
S.rank='chunin';N.progress(S,true);if(N.list(S).length!==2)fail('chunin unlock '+N.list(S));
S.rank='spjonin';S.level=30;N.progress(S,true);if(N.list(S).length!==2)fail('spjonin extra '+N.list(S));
S.rank='jonin';N.progress(S,true);if(N.list(S).length!==3)fail('jonin unlock '+N.list(S));
S.rank='kage';S.level=90;N.progress(S,true);if(N.list(S).length!==3||N.cap(S)!==3)fail('cap 3 '+N.list(S));
S=life('clan_otsutsuki');S.rank='kage';S.level=90;N.progress(S,true);if(N.cap(S)!==5||N.list(S).length!==5)fail('otsutsuki cap '+N.list(S));
S=life('clan_senju');S.level=25;S.rank='genin';N.progress(S,true);if(N.list(S).length!==2)fail('level 20 unlock');S.level=40;N.progress(S,true);if(N.list(S).length!==3)fail('level 40 unlock');
S=life('clan_senju');S.kg.kg_mokuton={stage:0,mastery:0};N.ensure(S);S.nat=null;N.ensure(S);
console.log('p2g unlock timing + cap: OK (1 at birth, 2 at Chūnin/L20, 3 at Jōnin/L40, cap 3, Ōtsutsuki/Rinnegan cap 5)');
// 3. KG components
S=life('clan_yuki');S.kg.kg_ice_release={stage:0,mastery:0};S.nat=null;S.learned={};const age0=S.age;S.age=0;N.ensure(S);S.age=age0;
if(!(N.list(S).includes('water')&&N.list(S).includes('wind')))fail('ice components '+N.list(S));
console.log('p2g KG components: OK (Ice Release grants Water + Wind: '+N.list(S)+')');
// 4. gating in the tree
S=life('clan_uchiha');S.rank='genin';S.level=30;S.sp=999;S.age=20;Object.keys(S.stats).forEach(k=>S.stats[k]=100);
const nodes=G.clanNodes('clan_uchiha').filter(n=>n.type==='technique');
const elOf=n=>{const T=D.techs[(n.technique_ids||[])[0]];return T&&EL.includes(T.na)?T.na:null;};
let blocked=0,okOther=0;
for(let p=0;p<4;p++)nodes.forEach(n=>{const e=elOf(n);if(S.learned[n.id])return;let b=G.nodeBlock(n);
  if(e&&N.list(S).indexOf(e)<0){if(n.open){S.lib=S.lib||{};S.lib[n.id]=1;b=G.nodeBlock(n);}if(!b)fail('foreign element learnable '+n.id+' '+b);blocked++;}
  else if(!b){G.learn(n.id);if(e)okOther++;}});
if(!blocked)fail('no foreign elemental clan nodes found');
console.log('p2g tree gating: OK ('+blocked+' node checks blocked for missing natures; own-nature elemental learned '+okOther+')');
// library: foreign element shows adapt
{const L=G.lib;const my=L.natures();const f=L.list().find(n=>{const T=D.techs[n.technique_ids[0]];return T&&EL.includes(T.na)&&my.indexOf(T.na)<0&&!L.owned(n);});
 if(f&&!/adapt|nature|Library limit|Level|rank|Graduate|prerequisite|base/i.test(String(L.block(f)||''))&&!/Library limit|Level|rank|Graduate/.test(String(L.block(f))))fail('library foreign '+L.block(f));}
// 5. old save grandfathering
{S=life('clan_uchiha');S.rank='genin';S.level=30;S.sp=999;S.age=20;
 const fx=nodes.find(n=>elOf(n)&&elOf(n)!=='fire')||G.clanNodes('clan_uchiha').find(n=>elOf(n)&&elOf(n)!==S.nature);
 const old=JSON.parse(JSON.stringify(S));delete old.nat;delete old.natures;if(fx)old.learned[fx.id]=1;
 store.shinobiLifeSave_v2=JSON.stringify(old);
 const els2={};const c2={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els2[id]||(els2[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
 c2.window=c2;c2.SL_HEADLESS=false;c2.SL_AUTO=true;vm.createContext(c2);vm.runInContext(scripts[0],c2);vm.runInContext(scripts[1],c2);
 const G2=c2.ShinobiLife,S2=G2.state();if(!S2)fail('old save not loaded');c2.P2G_NAT.ensure(S2);
 if(fx&&!S2.learned[fx.id])fail('old save lost learned jutsu '+fx.id);
 if(fx&&!c2.P2G_NAT.list(S2).includes(elOf(fx)))fail('old save natures missing learned element '+c2.P2G_NAT.list(S2));
 if(c2.P2G_NAT.list(S2).length>c2.P2G_NAT.cap(S2))fail('old save over cap');
 if(!S2.nat.old)fail('old flag');
 console.log('p2g old save: OK (learned '+(fx?fx.id:'-')+' kept; natures '+c2.P2G_NAT.list(S2)+')');}
console.log('SMOKE-P2G OK');
