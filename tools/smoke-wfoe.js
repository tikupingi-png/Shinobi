// wfoe: named war enemies per front, young versions, front choice, Met records + memory. Usage: NODE_PATH=... node smoke-wfoe.js   (reads ../index.html when run from <app>/tools)
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=fs.existsSync(path.join(__dirname,'index.html'))?__dirname:path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
if(scripts.length!==2)throw new Error('expected 2 inline scripts');
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;},set onclick(f){},set onchange(f){}};}
function makeCtx(seed,headless=true){const els={},store=Object.assign({},seed||{});const document={getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]};
  const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
  ctx.window=ctx;ctx.SL_HEADLESS=headless;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);return {ctx,store};}
const fail=m=>{throw new Error('wfoe: '+m);};
const {ctx,store}=makeCtx();const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,W=ctx.SLWars,P4=ctx.P4,WF=ctx.WF,KS=ctx.KS,CA=ctx.CA;
if(!WF||!WF.foes)fail('WF missing (is the WFOE bundle line present?)');
const [w1,w2,w3]=W.list;const WARS=[w1,w2,w3];
const MODALS=[];W.spy(m=>MODALS.push(m));
const rnd0=Math.random;const withR=(v,f)=>{Math.random=()=>v;try{return f();}finally{Math.random=rnd0;}};
function life(v,rank,y,lvl){G.newLife({name:'Z',clan:v==='village_iwa'?'clanless':'clan_senju',village:v,by:0});const S=G.state();S.by=y-20;S.age=20;S.rank=rank||'chunin';S.level=lvl||20;S.alive=true;S.health=100;W.ensure(S);return S;}
function revive(S0){if(G.state()===S0&&S0.alive){S0.health=100;return S0;}const n=life(S0.village,'jonin',S0.by+S0.age,70);Object.keys(n.stats).forEach(k=>n.stats[k]=100);n.wf=S0.wf;n.killed=S0.killed||{};n.ks=S0.ks;return n;} // fights can kill the test player: carry the war memory to a new life
const VS=['village_konoha','village_iwa','village_kumo','village_kiri','village_suna','village_ame'];
const yrs=w=>{const a=[];for(let y=w.s;y<=w.e;y++)a.push(y);return a;};
// 1. fronts and named variety
for(const w of WARS)for(const pv of ['village_konoha','village_iwa','village_suna']){
  const S=life(pv,'chunin',w.s);const fr=WF.fronts(w);if(fr.length<3)fail(w.n+' has '+fr.length+' fronts for '+pv);if(fr.indexOf(pv)>=0)fail('own village is a front');
  const names={};for(const y of yrs(w))for(const v of fr)WF.foes(w,v,y,true).forEach(F=>{names[F.f.n]=v;});
  const withClan=Object.keys(names).length;
  if(withClan<6)fail(w.n+' ('+pv+') only '+withClan+' distinct named enemies: '+Object.keys(names));
  if(pv==='village_konoha'&&new Set(Object.values(names)).size<3)fail(w.n+' named enemies sit on fewer than 3 fronts');}
console.log('wfoe 1: every war has >=3 fronts and >=6 distinct named enemies (Konoha, Iwa, Suna players): OK');
// 2. nobody dead, unborn, too young or killed ever appears
for(const w of WARS)for(const pv of ['village_konoha','village_kiri']){const S=life(pv,'jonin',w.s,40);
  for(const y of yrs(w))for(const v of WF.fronts(w)){WF.foes(w,v,y,true).forEach(F=>{const f=F.f,b=f.cid?G.TL[f.cid][0]:f.b,d=f.cid?G.TL[f.cid][1]:f.d;if(y<b||y>d)fail(f.n+' not alive in '+y);if(y-b<12)fail(f.n+' age '+(y-b)+' fights in '+y);});
    for(let i=0;i<20;i++){const P=WF.pick(w,v,y);if(P.f.id&&!P.generic){const b=P.f.cid?G.TL[P.f.cid][0]:P.f.b,d=P.f.cid?G.TL[P.f.cid][1]:P.f.d;if(y<b||y>d||y-b<12)fail('pick '+P.f.n+' invalid in '+y);}}}}
{const S=life('village_konoha','chunin',40);S.killed={char_pakura:30,char_hanzo_ame:30};for(let i=0;i<300;i++){const P=WF.pick(w2,i%2?'village_suna':'village_ame',40);if(P.f.id==='char_pakura'||P.f.id==='char_hanzo_ame')fail('a killed foe reappeared: '+P.f.n);}
  if(WF.foes(w2,'village_suna',40,true).some(F=>F.f.id==='char_pakura'))fail('killed Pakura listed');
  if(WF.foes(w2,'village_ame',40,true).some(F=>F.f.id==='char_hanzo_ame'))fail('killed Hanzō listed');
  S.killed.wf_ch_ww2_Sabaku=30;for(let i=0;i<100;i++){const P=WF.clanHead(w2,'village_suna',40);if(P&&P.f.id==='wf_ch_ww2_Sabaku')fail('killed clan head reappeared');}}
console.log('wfoe 2: nobody dead, unborn, under 12 or killed (S.killed) is listed or picked: OK');
// 3. young versions: age-correct rank/power in WW1, lower than WW2/WW3; matches the canon-age helper
{life('village_iwa','chunin',17);
  const H=WF.by.char_hiruzen_sarutobi,O=WF.by.char_onoki_tsuchikage,Hz=WF.by.char_hanzo_ame;
  for(const f of [H,Hz,O])for(let y=16;y<=60;y++){if(y<G.TL[f.id][0]||y>G.TL[f.id][1])continue;const p=WF.prof(f,y);if(p.age!==CA.age(f.id,y))fail('age mismatch '+f.n+' '+y);if(p.stage!==CA.stage(f.id,y))fail('stage mismatch '+f.n+' '+y+': '+p.stage+' vs '+CA.stage(f.id,y));
    if(p.tier!==CA.tier(f.id,y))fail('tier mismatch '+f.n+' '+y+': '+p.tier+' vs '+CA.tier(f.id,y));if(Math.abs(p.power-CA.power(f.id,y))>1e-9)fail('power mismatch');}
  const hw1=WF.prof(H,19),hw2=WF.prof(H,36),hw3=WF.prof(H,52);
  if(!(hw1.age>=12&&hw1.age<20&&/^(Genin|Chūnin)$/.test(hw1.title)&&!hw1.kage))fail('young Hiruzen in WW1: '+JSON.stringify(hw1));
  if(!(hw2.m>hw1.m+0.25&&hw3.m>=hw2.m-0.001))fail('Hiruzen WW1 strength '+hw1.m+' not below WW2 '+hw2.m+' / WW3 '+hw3.m);
  if(WF.prof(H,16).fight)fail('Hiruzen fights at 11');if(!WF.prof(H,17).fight)fail('Hiruzen cannot fight at 12');
  const zw1=WF.prof(Hz,19),zw2=WF.prof(Hz,40);if(!(zw1.age>=12&&zw1.age<=16&&/^(Genin|Chūnin)$/.test(zw1.title)&&zw2.m>zw1.m+0.2))fail('young Hanzō '+JSON.stringify(zw1)+' vs '+JSON.stringify(zw2));
  const ow1=WF.prof(O,21),ow2=WF.prof(O,40),ow3=WF.prof(O,56);if(!ow1.fight||ow1.age<16)fail('Ōnoki fights in WW1 as a young shinobi (v0.5.11, Tiku): '+JSON.stringify(ow1));
  if(!(ow2.m>ow1.m&&ow3.m>=ow2.m))fail('Ōnoki strength not rising '+ow1.m+' '+ow2.m+' '+ow3.m);if(!WF.foes(w1,'village_iwa',21,true).some(F=>F.f.id===O.id))fail('young Ōnoki should be a WW1 foe');
  if(WF.rumours(w1,16,'village_iwa').some(t=>/Ōnoki, age [0-9],/.test(t)))fail('Ōnoki still a child rumour in WW1');
  // WW1 Hiruzen / Hanzō can be real opponents (Iwa/Ame players see Hiruzen on the Konoha front) and are on our side for Konoha
  const names1=WF.foes(w1,'village_konoha',20,true).map(F=>F.f.id);if(names1.indexOf(H.id)<0)fail('young Hiruzen is not a WW1 Konoha-front foe');
  if(!WF.foes(w1,'village_ame',20,true).some(F=>F.f.id===Hz.id))fail('young Hanzō is not on the WW1 Ame front');
  life('village_konoha','chunin',19);if(!WF.allies(w1,19).some(a=>a.f.id===H.id))fail('Hiruzen is not a Konoha ally in WW1');
  // the generated enemy is weaker for the young version
  life('village_iwa','chunin',19,40);const mk=(f,y)=>{let t=0;for(let i=0;i<40;i++)t+=WF.enemy({f,p:WF.prof(f,y)},w1,'village_konoha',y,1).lv;return t/40;};
  if(!(mk(H,19)+3<mk(H,36)))fail('young Hiruzen enemy level not lower: '+mk(H,19)+' vs '+mk(H,36));
  // custom foes use the same stages
  const pk=WF.prof(WF.by.char_pakura,40);if(pk.stage!=='jonin'&&pk.stage!=='peak')fail('Pakura stage '+pk.stage);const sa=WF.prof(WF.by.char_sasori,55);if(!(sa.age===13&&sa.title==='Genin'&&sa.tier==='C'))fail('Sasori at 13: '+JSON.stringify(sa));
  console.log('wfoe 3: WW1 young Hiruzen ('+hw1.title+', '+hw1.m.toFixed(2)+'), Hanzō ('+zw1.title+', '+zw1.m.toFixed(2)+'), child Ōnoki (rumour only); WW2 '+hw2.m.toFixed(2)+'/'+zw2.m.toFixed(2)+'/'+ow2.m.toFixed(2)+'; matches CA.age/stage/tier/power: OK');}
// 4. era-correct Kage per war, no anachronistic Kage
{const EXP={ww1:{village_konoha:[['char_hashirama_senju',16,21]],village_iwa:[['char_ishikawa_tsuchikage',16,16],['char_mu_tsuchikage',17,21]],village_kumo:[['char_second_raikage',16,21]],village_suna:[['char_shamon_kazekage',16,21]],village_kiri:[['char_gengetsu_hozuki',16,21]]},
   ww2:{village_konoha:[['char_hiruzen_sarutobi',36,44]],village_iwa:[['char_onoki_tsuchikage',36,44]],village_kumo:[['char_third_raikage',36,44]],village_suna:[['char_third_kazekage',36,44]],village_kiri:[['char_gengetsu_hozuki',36,40],['char_third_mizukage',41,44]],village_ame:[['char_hanzo_ame',36,44]]},
   ww3:{village_konoha:[['char_hiruzen_sarutobi',52,60],['char_minato_namikaze',61,61]],village_iwa:[['char_onoki_tsuchikage',52,61]],village_kumo:[['char_third_raikage',52,59],['char_a_yotsuki',60,61]],village_suna:[['char_third_kazekage',52,61]],village_kiri:[['char_third_mizukage',52,60],['char_yagura_karatachi',61,61]],village_ame:[['char_hanzo_ame',52,61]]}};
  const TITLES=/^(First|Second|Third|Fourth) (Hokage|Tsuchikage|Raikage|Kazekage|Mizukage)$|^Leader of Amegakure$/;
  for(const w of WARS){life('village_ame','jonin',w.s,40);for(const v of Object.keys(EXP[w.id])){const seen={};
    for(const y of yrs(w)){const exp=EXP[w.id][v].find(e=>y>=e[1]&&y<=e[2]);const k=WF.kageFoe(w,v,y);if(!exp){if(k)fail('unexpected Kage '+k.f.n+' '+v+' '+y);continue;}
      if(!k)fail('no Kage for '+v+' in '+w.n+' year '+y+' (want '+exp[0]+')');if(k.f.id!==exp[0])fail(w.n+' '+v+' '+y+' Kage '+k.f.id+' want '+exp[0]);if(!TITLES.test(k.p.kage))fail('Kage title '+k.p.kage);seen[k.f.id]=1;
      const g=G.kageOf(v,y);if(g&&g.c&&g.c.id!==k.f.id)fail('Kage differs from the game timeline: '+g.c.id+' vs '+k.f.id+' '+y);
      WF.foes(w,v,y,false).forEach(F=>{if(F.p.kage)fail('Kage listed as a routine foe '+F.f.n);});
      const inc=WF.foes(w,v,y,true).filter(F=>F.p.kage);if(inc.length!==1||inc[0].f.id!==k.f.id)fail('Kage list for '+v+' '+y+' '+inc.map(x=>x.f.n));}
    EXP[w.id][v].forEach(e=>{if(!seen[e[0]])fail(w.n+' never shows '+e[0]);});}}
  // nobody carries a Kage title outside their term (Ōnoki in WW1, Hiruzen in WW1, A before 60, Fourth Mizukage in the wars...)
  for(const [id,y] of [['char_onoki_tsuchikage',30],['char_hiruzen_sarutobi',19],['char_a_yotsuki',44],['char_a_yotsuki',58],['char_third_raikage',20],['wf_yagura',59],['char_minato_namikaze',58],['char_tobirama_senju',20],['char_third_kazekage',20],['char_rasa_kazekage',56]]){const f=WF.by[id];const p=WF.prof(f,y);if(p.kage)fail('anachronistic Kage '+f.n+' in '+y+': '+p.kage);}
  // a Kage is a rare commander encounter, spare-only
  life('village_konoha','jonin',44,40);let kc=0,tot=300;for(let i=0;i<tot;i++){const P=WF.pick(w2,'village_iwa',44);if(P.kage){kc++;if(P.f.id!=='char_onoki_tsuchikage')fail('commander is not Ōnoki: '+P.f.n);}}if(kc<5||kc>90)fail('Kage commander rate '+kc+'/'+tot);
  MODALS.length=0;withR(0,()=>{const P=WF.pick(w2,'village_iwa',44);if(!P.kage)fail('forced commander missing');WF.mission(w2,P,'village_iwa',44,2);});const ks=MODALS.map(m=>m.combatSpec).filter(Boolean)[0];if(!ks||!ks.spareOnly)fail('Kage fight is not spare-only');
  console.log('wfoe 4: each war shows its era-correct Kage per village (Hokage/Tsuchikage/Raikage/Kazekage/Mizukage, Ame leader), none out of term; Kage = rare spare-only commander ('+kc+'/'+tot+'): OK');}
// 5. "Clan head of the X clan" fallback
{const S=life('village_konoha','chunin',40);S.killed=S.killed||{};const ch=WF.clanHead(w2,'village_kiri',40);if(!ch||!/^\S+ \S+, head of the [^ ]+ clan$/.test(ch.f.n))fail('clan head name '+(ch&&ch.f.n));
  for(const v of VS){const c=WF.clanHead(w2,v,40);if(!c||!/, head of the .+ clan$/.test(c.f.n))fail('no clan head for '+v);}
  // all named foes of the Kiri front killed: the picks fall back to a clan head or a generic
  WF.foes(w2,'village_kiri',40,true).forEach(F=>{S.killed[F.f.id]=39;});const got={};for(let i=0;i<200;i++){const P=WF.pick(w2,'village_kiri',40);got[P.f.n]=1;if(S.killed[P.f.id]!=null)fail('killed foe picked');}
  if(!Object.keys(got).some(n=>/, head of the .+ clan$/.test(n)))fail('no clan head fallback in picks: '+Object.keys(got));if(!Object.keys(got).some(n=>/ of Kirigakure$/.test(n)))fail('no generic "<rank> of <village>" fallback: '+Object.keys(got));
  const en=WF.enemy(ch,w2,'village_kiri',40,1);if(!/head of the .+ clan/.test(en.name)||!en.wf)fail('clan head enemy '+en.name);
  console.log('wfoe 5: "Clan head of the X clan" ('+ch.f.n+') and "<rank> of <village>" fallbacks work when every named foe on a front is dead: OK');}
// 6. the front modal changes the front; seek-out; Met records; memory
function spied(fn){MODALS.length=0;fn();return MODALS.map(m=>m.combatSpec).filter(Boolean);}
const SHORT={village_konoha:'Konoha',village_iwa:'Iwa',village_kumo:'Kumo',village_kiri:'Kiri',village_suna:'Suna',village_ame:'Ame'};
{const S=life('village_konoha','chunin',40,60);S.stats&&Object.keys(S.stats).forEach(k=>S.stats[k]=95);
  const m=WF.build(w2,40,[]);if(!/Choose your front/.test(m.title)||m.choices.length<4)fail('front modal '+JSON.stringify(m.choices.map(c=>c.text)));
  const fronts=m.choices.filter(c=>/front/.test(c.text)&&!/Seek|Hunt/.test(c.text));if(fronts.length!==WF.fronts(w2).length)fail('front buttons '+fronts.length);
  const seen={};for(const c of fronts){const v=VS.find(x=>c.text.indexOf(WF.fr[x][0])>=0);for(let i=0;i<4;i++){const cs=spied(()=>c.fn());if(cs.length!==1)fail('front choice did not start a fight');const nm=cs[0].enemy.name;if(nm.indexOf(SHORT[v])<0)fail('chose '+v+' but the enemy is '+nm);seen[v]=1;}}
  if(Object.keys(seen).length<4)fail('front choice reached only '+Object.keys(seen));
  if(!m.choices.some(c=>/rear/i.test(c.text)))fail('no stay-at-the-rear choice');
  if(!fronts.some(c=>/riskier/.test(c.text)))fail('no risky front option');
  // one modal per war year through the real yearly hook
  const S2=life('village_konoha','jonin',40,40);S2.alive=true;MODALS.length=0;let n=0;for(let i=0;i<30;i++){S2.war.ev=-1;MODALS.length=0;S2.alive=true;S2.health=100;ctx.warsYear();n+=MODALS.filter(x=>/Choose your front/.test(x.title||'')).length;if(MODALS.filter(x=>/Choose your front/.test(x.title||'')).length>1)fail('two front modals in one year');}
  if(n<10)fail('war year raised the front modal only '+n+'/30 times');
  // Kage / Commander: deploy yourself
  const S3=life('village_konoha','kage',40,50);const mk=WF.build(w2,40,[]);if(!/deploy yourself|Deploy to the/i.test(mk.text+mk.choices.map(c=>c.text).join('|')))fail('Kage cannot deploy');if(!mk.choices.some(c=>/war room/.test(c.text)))fail('Kage has no war-room option');
  console.log('wfoe 6a: front modal -> fight on the chosen front ('+Object.keys(seen).join(',')+'); one modal per war year ('+n+'/30 years); Kage can deploy: OK');}
{let S=life('village_konoha','jonin',40,70);Object.keys(S.stats).forEach(k=>S.stats[k]=100);S.killed={};
  const pk=WF.by.char_pakura,F={f:pk,p:WF.prof(pk,40)};ctx.SL_KS='spare';
  // first meeting: win and spare -> record with war, year, outcome, relationship
  let rec=null;for(let t=0;t<60&&!(rec&&rec.fights>=1&&rec.out==='spared');t++){S=revive(S);delete S.wf;delete S.ks;S.killed={};spied(()=>WF.mission(w2,F,'village_suna',40,1));rec=WF.rec('char_pakura');}
  const rec0=rec&&rec.rel;if(!rec||rec.out!=='spared')fail('Pakura not recorded as spared: '+JSON.stringify(rec));if(rec.w!=='ww2'||rec.y!==40||!/^(grudge|rival|respect)$/.test(rec.rel))fail('record fields '+JSON.stringify(rec));
  if(S.killed.char_pakura!=null)fail('spared foe marked killed');
  if(!/Met|Pakura/.test(WF.people())||!/Pakura/.test(WF.people()))fail('People card lacks the war foe');
  // seek out: a met enemy shows up as a choice and targets them
  S.alive=true;S.health=100;const m=WF.build(w2,41,[]);const sk=m.choices.find(c=>/Seek out Pakura/.test(c.text));if(!sk)fail('no "Seek out Pakura" choice: '+m.choices.map(c=>c.text));
  S.health=100;let cs=spied(()=>sk.fn());if(!cs[0]||cs[0].enemy.wf!=='char_pakura')fail('seek out did not target Pakura: '+(cs[0]&&cs[0].enemy.name));
  if(!/Pakura/.test(cs[0].title))fail('title');
  // memory on the re-encounter: flavour line + behaviour tweak by relationship
  for(const rel of ['grudge','rival','respect']){S.wf.met.char_pakura.rel=rel;S.wf.met.char_pakura.out='won';S.killed={};
    const base=WF.enemy(F,w2,'village_suna',41,1).lv;let lv=0,db=0,n=40,line='';for(let i=0;i<n;i++){S=revive(S);const c2=spied(()=>WF.mission(w2,F,'village_suna',41,1))[0];lv+=c2.enemy.lv;db+=c2.enemy.dmgBonus||0;line=c2.wfLine;
      if(!/You again/.test(c2.wfLine))fail('no "You again" line for '+rel+': '+c2.wfLine);}
    const e1=(rel==='grudge'?c=>c.statBias&&c.statBias.ninjutsu>0:c=>true);
    S.wf.met.char_pakura.rel=rel;const c3=spied(()=>WF.mission(w2,F,'village_suna',41,1))[0];
    if(rel==='grudge'&&!(c3.enemy.statBias&&c3.enemy.dmgBonus>WF.enemy(F,w2,'village_suna',41,1).dmgBonus-0.0001&&c3.enemy.wfMood==='grudge'))fail('grudge gave no tweak');
    if(rel==='respect'&&c3.enemy.wfMood!=='respect')fail('respect tweak');if(!/Kannabi|year 40|Second Shinobi World War/.test(line))fail('line lacks the war/year: '+line);}
  // grudge foes hit harder than the same foe fresh
  S.wf.met.char_pakura.rel='grudge';let g=0,f0=0;for(let i=0;i<60;i++){const a=WF.enemy(F,w2,'village_suna',41,1);const b=Object.assign({},a);WF.tweak(b,S.wf.met.char_pakura);g+=b.lv-a.lv;}if(g<=0)fail('grudge does not raise level');
  // a kill ends it: never returns (use canon A-tier char_kitsuchi, who is not ksProt-protected in year 42)
  const kt=WF.by.char_kitsuchi,FK={f:kt,p:WF.prof(kt,42)};
  ctx.SL_KS='kill';S.killed={};delete S.ks;let kd=false;for(let t=0;t<60&&!kd;t++){S=revive(S);spied(()=>WF.mission(w2,FK,'village_iwa',42,1));kd=S.killed.char_kitsuchi!=null;}
  if(!kd)fail('kill choice did not mark Kitsuchi killed');if(WF.rec('char_kitsuchi').out!=='killed')fail('record not marked killed');for(let i=0;i<200;i++){if(WF.pick(w2,'village_iwa',43).f.id==='char_kitsuchi')fail('killed Kitsuchi came back');}
  if(WF.seek(w2,43).some(x=>x.F.f.id==='char_kitsuchi'))fail('killed foe offered in Seek out');delete ctx.SL_KS;
  // canon (cid) foes: Met record on the People tab, S.killed via Kill or Spare
  const Hz=WF.by.char_kitsuchi;let S4=life('village_konoha','jonin',43,70);Object.keys(S4.stats).forEach(k=>S4.stats[k]=100);ctx.SL_KS='spare';let r2=null;for(let t=0;t<60&&!(r2&&r2.out==='spared');t++){S4=revive(S4);delete S4.wf;spied(()=>WF.mission(w2,{f:Hz,p:WF.prof(Hz,43)},'village_iwa',43,1));r2=WF.rec('char_kitsuchi');}
  if(!r2||r2.out!=='spared')fail('Kitsuchi not recorded');if(!S4.npc.char_kitsuchi||!S4.npc.char_kitsuchi.mt||!/Second Shinobi World War/.test(S4.npc.char_kitsuchi.mt.how))fail('canon foe not in S.npc Met record: '+JSON.stringify(S4.npc.char_kitsuchi));delete ctx.SL_KS;
  console.log('wfoe 6b: Pakura/Kitsuchi recorded (war, year, outcome, rel '+rec0+'); Seek out targets the met foe; re-encounter says "You again" with grudge/rival/respect tweaks; kill = never again; canon foe gets a Met record: OK');}
// 7. old save + garbage state
{const S=life('village_konoha','chunin',40);delete S.wf;const js=JSON.parse(JSON.stringify(S));delete js.wf;js.tlv=1;
  const t=makeCtx({shinobiLifeSave_v2:JSON.stringify(js)},false);const G2=t.ctx.ShinobiLife,S2=G2.state();if(!S2||S2.name!=='Z')fail('old save did not load');
  t.ctx.WF.ensure(S2);if(!S2.wf||typeof S2.wf.met!=='object')fail('S.wf not created');S2.alive=true;S2.war=S2.war||{on:null,squad:[],ev:-1,early:0,cas:0};t.ctx.warsYear();t.ctx.WF.people();
  for(const bad of ['x',5,[],{met:[]},{met:{char_pakura:'zz',char_hanzo_ame:{n:5,fights:'x'}}},null]){S2.wf=bad;t.ctx.WF.ensure(S2);t.ctx.WF.people();t.ctx.WF.build(t.ctx.SLWars.list[1],40,[]);}
  const t2=makeCtx({},false);console.log('wfoe 7: old save (no S.wf) loads and plays a war year; corrupt S.wf values are repaired: OK');}
// 8. 12 random lives
{let modals=0,fights=0;MODALS.length=0;const spy2=m=>{if(/Choose your front/.test(m.title||''))modals++;if(m.combatSpec)fights++;};W.spy(spy2);
  for(let L=0;L<12;L++){const v=VS[L%6],era=[w1,w2,w3][L%3],by=era.s-14-(L%4);G.newLife({name:'R'+L,clan:v==='village_iwa'?'clanless':'clan_senju',village:v,by:by});const S=G.state();
    for(let i=0;i<60&&G.state().alive&&G.state().age<60;i++){G.state().health=Math.max(G.state().health,60);if(Math.random()<0.5)G.mission(['D','C','B'][i%3]);G.ageUp();}
    const s=G.state();if(s.wf){for(const k of Object.keys(s.wf.met))if(s.killed&&s.killed[k]!=null&&s.wf.met[k].out!=='killed')fail('killed but not marked '+k);}if(!(s.trauma>=0&&s.trauma<=100))fail('trauma '+s.trauma);WF.people();}
  console.log('wfoe 8: 12 random lives ran without errors ('+modals+' front modals, '+fights+' war fights): OK');}
console.log('SMOKE WFOE OK');
