// Warring States era core (sengoku.js): ranks, heads, canon families, grief/elders/hostage/shrine, no village content before year 0
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=process.env.APPDIR||path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const fail=m=>{console.error('SMOKE-SENGOKU FAIL: '+m);process.exit(1);};const ok=(c,m)=>{if(!c)fail(m);};
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){},contains(){return false;}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},setAttribute(){},appendChild(){},addEventListener(){},remove(){},focus(){},insertAdjacentHTML(){}};}
function makeCtx(){const els={},store={};const document={getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,createElement:mkEl,body:mkEl(),head:mkEl(),addEventListener(){}};
  const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}},addEventListener(){},navigator:{}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_COMBAT_MODE='auto';vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);return ctx;}
const ctx=makeCtx(),G=ctx.ShinobiLife,WS=ctx.WS;
ok(WS&&WS.active,'window.WS missing');
ok(G.ERA_PICK[0].id==='warring'&&G.ERA_PICK[0].by===-30,'era picker has no Warring States start');
ok(G.eraName(-5)==='Warring States era'&&G.eraName(0)==='Founding era','era labels');
// 1. tiers
const tier=(cl)=>{G.newLife({name:'T',clan:'clan_nara',village:'village_konoha',by:-30});return WS.tier(cl);};
ok(tier('clan_uzumaki')==='apex','Ashina apex');ok(WS.tier('clan_senju')==='kage','Butsuma kage-tier');ok(WS.tier('clan_hyuga')==='elite','Hyuga elite');ok(WS.tier('ws_earth')==='kage','Ishikawa kage');
ok(WS.head('clan_namikaze').name==='Kazehaya Namikaze','Namikaze head');ok(WS.head('clan_hagoromo').name==='Kurogane Hagoromo','Hagoromo head');
console.log('sengoku 1: era picker, labels, 4 power tiers, hand-crafted heads: OK');
// 2. canon families
G.newLife({name:'S',clan:'clan_senju',village:'village_konoha',by:-30});let S=G.state();
ok(S.by===-30&&WS.active(),'Senju life not in Warring States');
const fam=S.family.map(f=>f.name);
['Butsuma Senju','Hashirama Senju','Tobirama Senju','Kawarama Senju','Itama Senju'].forEach(n=>ok(fam.includes(n),'Senju family missing '+n+': '+fam));
for(let a=0;a<4;a++)G.ageUp();S=G.state();ok(S.npc.char_toka_senju&&S.npc.char_toka_senju.met,'Toka not met as kin');
G.newLife({name:'U',clan:'clan_uchiha',village:'village_konoha',by:-30});S=G.state();
['Tajima Uchiha','Madara Uchiha','Izuna Uchiha'].forEach(n=>ok(S.family.some(f=>f.name===n),'Uchiha family missing '+n));
G.newLife({name:'Z',clan:'clan_uzumaki',village:'village_uzushio',by:-30});S=G.state();
['Ashina Uzumaki','Mito Uzumaki'].forEach(n=>ok(S.family.some(f=>f.name===n),'Uzumaki family missing '+n));
G.newLife({name:'R',clan:'clan_sarutobi',village:'village_konoha',by:-30});S=G.state();ok(S.family.some(f=>f.name==='Sasuke Sarutobi'),'Sarutobi father');
console.log('sengoku 2: canon families (Senju incl. Kawarama/Itama/Tōka, Uchiha, Uzumaki, Sarutobi): OK');
// 3. lives through the era: no village/Academy/Kage text before year 0, ranks, transition
const BAN=/Academy|Genin|Ch[uū]nin|J[oō]nin|Hokage|Kazekage|Mizukage|Raikage|Tsuchikage|\bKage\b|ANBU|Konohagakure|forehead protector|hidden village/i;
const clans=[['clan_senju','village_konoha'],['clan_uchiha','village_konoha'],['clan_hyuga','village_konoha'],['clan_nara','village_konoha'],['clan_uzumaki','village_uzushio'],['clan_yuki','village_kiri'],['clan_namikaze','village_konoha'],['clan_kamizuru','village_iwa']];
let saved=0,grief=0,host=0,bless=0,elders=0,lives=0,ranks={},bad=[];
const N=+process.env.N||24;
for(let i=0;i<N;i++){const [cl,v]=clans[i%clans.length];G.newLife({name:'L'+i,clan:cl,village:v,by:-30});S=G.state();lives++;
  for(let a=0;a<32&&S.alive;a++){const n0=S.log.length;G.ageUp();
    const y=G.curYear();S.log.slice(n0).forEach(l=>{if(y<0&&BAN.test(l.t.replace(/ \((First|Second|Third|Fourth|Fifth) \w+kage\)/g,'')))bad.push(y+' '+cl+': '+l.t.slice(0,160));});
    if(y<0){ranks[G.ShinobiLife?0:0];const rn=WS.rankName();ranks[rn]=(ranks[rn]||0)+1;ok(!/Genin|Ch[uū]nin|J[oō]nin|Kage|Academy/.test(rn),'rank title '+rn);}
  }
  const w=S.ws||{};if(S.saved&&(S.saved.char_kawarama_senju!=null||S.saved.char_itama_senju!=null))saved++;grief+=(w.grief||[]).length;host+=w.hostDone||0;
  if(S.log.some(l=>/⛩️ You pray/.test(l.t)))bless++;if(S.log.some(l=>/elders choose/.test(l.t)))elders++;
  if(S.alive&&G.curYear()>=0)ok(w.end!=null&&S.log.some(l=>/Warring States era is over/.test(l.t)),'no end-of-era transition');
}
if(bad.length){console.log(bad.slice(0,25).join('\n'));fail(bad.length+' village/Academy/Kage lines before year 0');}
console.log('ranks seen:',JSON.stringify(ranks));
ok(Object.keys(ranks).some(r=>r==='War Captain'||r==='Clan Warrior'),'nobody rose past initiate');
ok(elders>0&&bless>0,'elders/shrine never happened: '+elders+'/'+bless);
console.log('sengoku 3: '+lives+' Warring States lives, no village/Academy/Kage text before year 0, ladder ranks, end of era at year 0 (grief '+grief+', saved sibling lives '+saved+', hostage stints '+host+', shrine '+bless+', elders '+elders+'): OK');
// 4. later-era lives unchanged
G.newLife({name:'N',clan:'clan_senju',village:'village_konoha',by:62});S=G.state();ok(!WS.active()&&!S.ws,'Naruto-era life marked Warring States');for(let a=0;a<7;a++)G.ageUp();ok(S.rank==='student'||!S.alive||S.rank==='genin','Academy broken for later eras: '+S.rank);
console.log('sengoku 4: lives born at year 0+ keep villages and the Academy: OK');
