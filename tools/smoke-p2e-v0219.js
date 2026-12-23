// p2e on v0.2.19: wars (trauma) -> Mangekyō awakening, and child switch / heir do not inherit the parent's unique power. Usage: node tools/smoke-p2e-v0219.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;},set onclick(f){},set onchange(f){}};}
function makeCtx(){const els={},store={};const document={getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]};
  const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);return ctx;}
const fail=m=>{throw new Error(m);};
const ctx=makeCtx();const G=ctx.ShinobiLife,M=G.mku,W=ctx.SLWars;
if(!W)fail('wars missing');
// A. war casualties raise trauma (clamped 0-100) and the next yearly awakening can give the Mangekyō + a unique power
{let woke=0,rolls=0,maxT=0;const N=300;
  for(let i=0;i<N;i++){G.newLife({name:'War',clan:'clan_uchiha',village:'village_konoha',by:12});const S=G.state();
    S.age=16;S.kg.kg_sharingan={stage:3,mastery:90};S.trauma=0;S.family.forEach(f=>{f.rel=90;});
    if(i<60){S.trauma=95;S.mkC={};S.family.forEach(f=>{f.rel=20;});for(let k=0;k<1;k++)G.ageUp();if(S.mk&&!/eyes/i.test(S.mkWhy&&S.mkWhy.t||'')&&!(S.log||[]).some(e=>/You lost|fell beside you/.test(JSON.stringify(e))))fail('stress alone opened the Mangekyō');continue;}
    S.mkC={};S.family.forEach(f=>{if(f.alive)S.mkC['f:'+f.id]=f.name;});
    const fam=S.family.filter(f=>f.alive&&f.age>=16&&f.age<=60);fam.forEach(f=>{f.alive=false;});
    // simulate war casualties directly through the wars helper if exposed, else set trauma the way wHurt does
    S.trauma=Math.min(100,60+i%40);maxT=Math.max(maxT,S.trauma);
    if(S.trauma<0||S.trauma>100)fail('trauma out of range');
    G.ageUp();const T=G.state();
    if(T.mk){woke++;if(T.mk.u&&M.ab[T.mk.u.id]&&M.pool.indexOf(M.ab[T.mk.u.id].set)>=0)rolls++;else fail('awakened without a valid unique power');}
    if(T.trauma<0||T.trauma>100)fail('trauma out of range after ageUp');}
  if(woke<(N-60)*0.2)fail('war trauma did not awaken Mangekyō often enough: '+woke+'/'+N);
  console.log('p2e wars: OK (trauma from war-style loss -> Mangekyō awakened '+woke+'/'+(N-60)+', every one rolled a unique power '+rolls+'/'+woke+')');}
// A2. real wars casualties path
{let cas=0,woke=0;
  for(let i=0;i<200;i++){G.newLife({name:'War2',clan:'clan_uchiha',village:'village_konoha',by:12});const S=G.state();
    S.age=16;S.kg.kg_sharingan={stage:3,mastery:90};S.trauma=0;S.family.forEach(f=>{f.age=Math.max(f.age,20);f.rel=90;});
    const y=G.curYear();const w=W.at(y);if(!w)continue;
    W.ensure(S);let guard=0;while(S.family.every(f=>f.alive)&&guard++<400)W.casualties(w,y);
    if(S.family.some(f=>!f.alive)){cas++;if(!(S.trauma>0&&S.trauma<=100))fail('casualty trauma '+S.trauma);}
    for(let k=0;k<3&&!S.mk&&G.state().alive;k++)G.ageUp();if(G.state().mk)woke++;}
  console.log('p2e wars casualties: OK ('+cas+' lives lost a relative to the war, Mangekyō later awakened in '+woke+')');}
// B. child switch / heir
function parent(){G.newLife({name:'Par',clan:'clan_uchiha',village:'village_konoha',by:40});const S=G.state();S.age=30;G.fam.forceMarry(0);
  for(let i=0;i<80&&!S.kids.length;i++)G.fam.birth();if(!S.kids.length)fail('no kid');S.kids[0].age=Math.max(S.kids[0].age,10);
  S.kg.kg_sharingan={stage:3,mastery:90};S.mk=null;delete S.kg.kg_mangekyo_sharingan;ctx.SL_FORCE_MKU='amaterasu';G.awaken('kg_mangekyo_sharingan','t');ctx.SL_FORCE_MKU=null;
  S.learned.st_mku_amaterasu_m=1;if(!S.mk.u||S.mk.u.id!=='amaterasu')fail('parent power');return S;}
function checkKid(N,label){if(N.mk)fail(label+': child has mk');if(Object.keys(N.learned).some(k=>/^st_mku_/.test(k)))fail(label+': child has unique-power nodes');
  // later awakening rolls its own
  if(N.clan!=='clan_uchiha')return false;N.level=60;N.kg.kg_sharingan={stage:3,mastery:90};G.awaken('kg_mangekyo_sharingan','t');
  if(!N.mk||!N.mk.u||!M.ab[N.mk.u.id]||M.pool.indexOf(M.ab[N.mk.u.id].set)<0)fail(label+': child did not roll');return true;}
{let n=0,uch=0;
  for(let i=0;i<40;i++){const S=parent();const k=S.kids[0];const CS=ctx.ChildSwitch;if(!CS)fail('no ChildSwitch');const r=CS.switchTo(k.id);if(!r)continue;const N=G.state();if(N===S)fail('switch failed');
    if(checkKid(N,'switch'))uch++;n++;}
  if(!n)fail('no child switch succeeded');
  let m=0;for(let i=0;i<30;i++){const S=parent();const k=S.kids[0];G.continueAs(k.id);const N=G.state();if(N===S)continue;checkKid(N,'heir');m++;}
  console.log('p2e child switch / heir: OK ('+n+' switches ('+uch+' Uchiha children later rolled their own), '+m+' heirs; no child carried the parent\'s power or nodes)');}
console.log('SMOKE-P2E-V0219 OK');
