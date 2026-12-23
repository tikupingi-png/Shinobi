// Who stands where: one commander, powerhouses and stationed shinobi per front, the same people in the battles.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
ctx.SL_DEBUG=true;const G=ctx.ShinobiLife,WT=ctx.WT,F=ctx.FRONTLINE;const ev=x=>vm.runInContext(x,ctx);const fail=m=>{console.error('SMOKE-FRONTLINE FAIL: '+m);process.exit(1);};
if(!F)fail('no API');const CH={};ctx.SHINOBI_DATA.chars.forEach(c=>CH[c.id]=c);let S;
function life(v,by,age,rank){G.newLife({name:'F',clan:v==='village_konoha'?'clan_nara':ctx.SHINOBI_DATA.clans.find(c=>c.village===v)?.id||ctx.SHINOBI_DATA.clans[0].id,village:v,sex:'f',by});S=G.state();S.age=age;S.rank=rank||'jonin';S.level=45;S.village=v;return S;}
const all=s=>(s.cmd?[s.cmd]:[]).concat(s.power,s.men),names=s=>all(s).map(o=>o.n).join('|');let fronts=0,canon=0,people=0;
// 1. every village, all three wars: complete, everybody at one front, the right village, stable
for(const v of ['village_konoha','village_suna','village_iwa','village_kumo','village_kiri'])for(const [by,age] of [[-9,25],[18,25],[36,25]]){life(v,by,age);
  for(const war of WT.wars()){const seen={};if(war.fronts.length)WT.setPost(war.k,war.fronts[0]);
    for(const f of war.fronts){const r=F.roster(war.k,f);fronts++;if(!r||!r.us.cmd||!r.them.cmd)fail('no commander: '+v+' '+war.k+' '+f);if(r.us.power.length>3||r.them.power.length>3||all(r.them).length<4||all(r.us).length<6)fail('sizes '+v+' '+f+' '+all(r.us).length+' '+all(r.them).length);
      if(r.us.cmd.me)fail('a Jōnin is not the commander');if((f===war.fronts[0])!==all(r.us).some(o=>o.me))fail('you are at the wrong front');
      for(const [L,w] of [[all(r.us),v],[all(r.them),f]])for(const o of L){people++;if(!o.n||/undefined|null/.test(o.n)||!(o.pl>0))fail('bad entry '+JSON.stringify(o));if(!o.cid)continue;canon++;if(seen[o.cid])fail(o.n+' serves at two fronts');seen[o.cid]=1;if(CH[o.cid].village!==w)fail(o.n+' is not from '+w);if(!G.canonAlive(o.cid,G.curYear()))fail(o.n+' is dead');}
      const L=all(r.us).filter(o=>!o.me);if(new Set(L.map(o=>o.n)).size!==L.length)fail('twice at one front');}
    const a=war.fronts.map(f=>names(F.roster(war.k,f).us)+names(F.roster(war.k,f).them)).join();if(a!==war.fronts.map(f=>names(F.roster(war.k,f).us)+names(F.roster(war.k,f).them)).join())fail('the line-up changes when you look');
    const h=F.html(war);if(/undefined|\[object|NaN/.test(h)||(h.match(/Commander</g)||[]).length!==2*war.fronts.length)fail('html');}}
if(fronts<25||canon<90)fail('too little seen: '+fronts+' '+canon);
// 2. the same people in the battles
{life('village_konoha',22,25);const war=WT.wars().find(w=>w.kind==='c'),v=war.fronts[0];WT.setPost(war.k,v);let c=0;for(let i=0;i<25;i++){const r=F.roster(war.k,v),U=ctx.TM.our(v,7),T=ctx.TM.their(v,8,null,2);
   for(const o of U)if(o.cid&&CH[o.cid].village==='village_konoha'&&!all(r.us).some(x=>x.cid===o.cid))fail(o.n+' fights at a front where they are not stationed');
   if(!U.some(o=>o.n===r.us.cmd.n))fail('your commander is missing: '+r.us.cmd.n+' / '+U.map(o=>o.n));if(U.length!==7||T.length!==8)fail('team sizes '+U.length+' '+T.length);c+=T.filter(o=>all(r.them).some(x=>x.n===o.n)).length;}
 if(c/25<4)fail('the enemy line-up is not in the battle: '+c/25);
 const f=ctx.AO.foes(war,v),r=F.roster(war.k,v);if(!f.some(o=>o.cid?o.cid===r.them.cmd.cid:o.key===r.them.cmd.key))fail('the enemy commander is not in the all-out battle');if(F.icon(war.k,v,f.find(o=>o.key===r.them.cmd.key))!=='👑 ')fail('no crown');}
// 3. the dead are replaced, and there is a new commander
{const war=WT.wars().find(w=>w.kind==='c'),v=war.fronts[0];let r=F.roster(war.k,v);const old=r.us.cmd,ec=r.them.cmd;S.killed=S.killed||{};if(old.cid)S.killed[old.cid]=G.curYear();else old.fl.dead=1;WT.keyDown(war.k+'|'+ec.key.id);
 r=F.roster(war.k,v);if(r.us.cmd.n===old.n||all(r.us).some(o=>o.n===old.n))fail('a dead commander');if(r.them.cmd.key===ec.key)fail('a dead enemy commander');if(!r.us.dead.some(o=>o.n===old.n)||!r.them.dead.some(o=>o.n===ec.n))fail('the dead are not remembered');if(all(r.us).length<8)fail('not replaced');}
// 4. friends come to your front; the Kage and the Jōnin Commander command; saving works
{life('village_konoha',22,25);const war=WT.wars().find(w=>w.kind==='c');WT.setPost(war.k,war.fronts[0]);const o=all(F.roster(war.k,war.fronts[1]).us).find(x=>x.cid&&x!==F.roster(war.k,war.fronts[1]).us.cmd&&x.cid!==F.roster(war.k,war.fronts[1]).us.cmd.cid);
 S.npc[o.cid]=Object.assign(S.npc[o.cid]||{},{id:o.cid,name:o.n,met:1,rel:90});if(!all(F.roster(war.k,war.fronts[0]).us).some(x=>x.cid===o.cid)||all(F.roster(war.k,war.fronts[1]).us).some(x=>x.cid===o.cid))fail('your friend serves elsewhere: '+o.n);
 S.posts=['jonin_cmdr'];if(!F.roster(war.k,war.fronts[0]).us.cmd.me)fail('the Jōnin Commander does not command');const a=names(F.roster(war.k,war.fronts[0]).us),t=JSON.stringify(S.wt.line);S.wt.line=JSON.parse(t);if(names(F.roster(war.k,war.fronts[0]).us)!==a)fail('lost by saving');}
console.log('fronts '+fronts+', '+canon+' of '+people+' people are from the series');console.log('SMOKE-FRONTLINE OK');
