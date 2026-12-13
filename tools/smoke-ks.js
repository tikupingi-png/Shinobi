// Kill or Spare + ANBU entrance smoke. Usage: NODE_PATH=/workspace/shinobi/p4/pw/node_modules node tools/smoke-ks.js
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process');
const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
if(scripts.length!==2)throw new Error('expected 2 inline scripts');
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){},contains(){return false}},querySelectorAll(){return [];},getAttribute(){return null;},set onclick(f){},set onchange(f){}};}
function makeCtx(headless,auto){
  const els={},store={};
  const document={getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]};
  const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
  ctx.window=ctx;ctx.SL_HEADLESS=headless;ctx.SL_AUTO=auto;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);
  return {ctx,els};
}
const fail=m=>{console.log('KS SMOKE FAIL: '+m);process.exit(1);};
const ok=(c,m)=>{if(!c)fail(m);};
const H=makeCtx(true,true),ctx=H.ctx,G=ctx.ShinobiLife,KS=ctx.KS,D=ctx.SHINOBI_DATA;
ok(KS,'KS missing');
function life(by){G.newLife({name:'KS',clan:D.clans[0].id,village:'village_konoha',by:by==null?0:by});const S=G.state();
  while(S.age<22&&S.alive)G.ageUp();S.alive=true;S.health=100;S.rank='chunin';S.level=20;S.villageStanding=80;S.village='village_konoha';S.anbu=null;S.trauma=0;S.rep=20;S.flags=S.flags||{};delete S.ks;delete S.killed;KS.ensure(S);return S;}
const weak={name:'Test bandit',lv:1,base:1,techs:[],kg:[]};
function win(spec,sel){ctx.SL_KS=sel;const c=G.combat.newCombat(spec);c.e.hp=0;G.combat.finish(c,'win');ctx.SL_KS=null;return c;}
function canonPick(prot){const S=G.state(),y=G.curYear();return D.chars.find(c=>G.canonAlive(c.id,y)&&G.TL[c.id][0]+7<=y&&KS.protectedId(c.id)===prot);}
// 1. kill marks a canon character dead from this year (and People / canonAlive respect it)
let S=life(60),y=G.curYear();
const cc=canonPick(false);ok(cc,'no unprotected canon char at year '+y);
let c0=win({kind:'duel',title:'Duel to the death',enemy:Object.assign({},weak,{cid:cc.id}),lethal:true},'kill');
ok(S.killed&&S.killed[cc.id]===y,'kill did not store S.killed');
ok(!G.canonAlive(cc.id,y)&&!G.canonAlive(cc.id,y+3),'killed still canonAlive');ok(G.canonAlive(cc.id,y-1)||G.TL[cc.id][0]>y-1,'past life erased');
ok(!G.peopleLists().alive.some(x=>x.id===cc.id),'killed char still in People list');
ok(G.worldLines(y).some(l=>/was killed by you/.test(l)),'World this year misses the kill');
console.log('1 kill marks dead: OK ('+cc.name+', year '+y+')');
// 2. spare sets the flag and mercy, protected canon is spare-only
S=life(0);const m0=S.ks?S.ks.mercy:0;
win({kind:'mission',title:'C-rank mission',enemy:weak,lethal:true},'spare');
ok(S.ks.mercy===m0+1&&S.ks.sp.length===1&&S.ks.sp[0].n==='Test bandit'&&'f' in S.ks.sp[0],'spare flag/mercy missing '+JSON.stringify(S.ks));
S.ks.sp[0].f='ally';S.ks.sp[0].y=G.curYear()-2;for(let i=0;i<200&&!S.ks.sp[0].ret;i++)KS.year();ok(S.ks.sp[0].ret,'spared enemy never returned');
console.log('2 spare sets flag, returns later: OK');
const pc=canonPick(true);ok(pc,'no protected canon');S=life(0);
const inf=KS.info({spec:{enemy:Object.assign({},weak,{cid:pc.id}),title:'x'}});ok(inf.only,'protected char not spare-only');
// 3. ANBU: killing is free, kill order gives a bonus, sparing a kill order fails the mission
S=life(0);S.anbu={rank:1,codename:'Fox',mask:'fox',missions:5,story:0};S.pol=S.pol||{};
let b={tr:S.trauma,rep:S.rep,st:S.villageStanding,mer:S.merit||0};
win({kind:'mission',title:'B-rank mission',enemy:weak,lethal:true},'kill');
ok(S.trauma===b.tr&&S.rep>=b.rep&&S.villageStanding>=b.st,'ANBU kill had a penalty');
b={tr:S.trauma,rep:S.rep,st:S.villageStanding,mer:S.merit||0};
win({kind:'anbu',title:'Kill order',enemy:weak,lethal:true,ko:{type:'squad'}},'kill');
ok(S.trauma===b.tr&&S.villageStanding>b.st&&(S.merit||0)>b.mer,'ANBU kill order gave no bonus / had penalty');
b={st:S.villageStanding,mis:S.anbu.missions};win({kind:'anbu',title:'Kill order',enemy:weak,lethal:true,ko:{type:'squad'}},'spare');
ok(S.villageStanding<b.st&&S.anbu.missions===b.mis-1,'sparing a kill order should fail the mission');
console.log('3 ANBU kill no penalty + kill-order bonus + spare = failure: OK');
// 3b. non-ANBU kill costs trauma (clamped), killing an ally is a crime
S=life(0);b={tr:S.trauma,st:S.villageStanding};win({kind:'mission',title:'C-rank mission',enemy:weak,lethal:true},'kill');ok(S.trauma>b.tr,'civilian life kill has no trauma');
S.trauma=99;for(let i=0;i<5;i++)win({kind:'mission',title:'C-rank mission',enemy:weak,lethal:true},'kill');ok(S.trauma<=100,'trauma not clamped');
S.trauma=0;b={st:S.villageStanding};win({kind:'duel',title:'x',enemy:Object.assign({},weak,{ally:true}),lethal:true},'kill');ok(S.villageStanding<=b.st-15&&S.ks.crimes===1,'ally kill not a crime');
console.log('3b trauma clamped, ally kill = crime: OK');
// 3c. a successful ANBU squad mission brings a kill-order fight (wrapped p4anbuRank)
S=life(0);S.anbu={rank:1,codename:'Fox',mask:'fox',missions:5,story:0};S.pol.amYear=-1;ctx.SL_KS='kill';ctx.SL_COMBAT_MODE='auto';let ko=0;
for(let i=0;i<40&&G.state().alive;i++){const m0=G.state().anbu.missions,k0=G.state().ks.kills;S.pol.amYear=-1;S.pol.am=0;ctx.P4.anbuMission();if(G.state().anbu.missions>m0)ko++;if(G.state().health<30)G.state().health=100;}
ctx.SL_KS=null;ok(ko>0&&G.state().log.some(l=>/Kill order — /.test(l.t)),'ANBU squad mission never produced a kill order fight');
console.log('3c ANBU squad mission -> kill order fight: OK ('+ko+' successes)');
// 4. entrance mission: kill admits, spare rejects with cooldown, loss rejects
const strong={name:'Elite',lv:99,base:100,techs:[],kg:[]};
function entrance(sel,en){S=life(0);ctx.SL_KS=sel;ctx.SL_COMBAT_MODE='auto';const r=KS.entrance({en});ctx.SL_KS=null;return r;}
life(0);ok(KS.eligible(),'life() should be ANBU-eligible');
let tries=0;do{entrance('kill',weak);tries++;}while(!G.state().anbu&&tries<8);S=G.state();ok(S.anbu&&S.ks.ent.pass===1,'entrance kill did not admit ('+tries+' tries)');
tries=0;do{entrance('spare',weak);S=G.state();tries++;}while(S.ks.ent.tries===0&&tries<8);ok(!S.anbu&&S.ks.ent.next>=G.curYear()+1,'spare should reject with 1+ year cooldown');
ok(KS.entrance({en:weak})===false,'cooldown not enforced');S.ks.ent.next=G.curYear();
entrance('kill',strong);S=G.state();ok(!S.anbu&&S.ks.ent.tries>=1,'a lost entrance mission must reject');
ok(G.state().ks.ent.next>G.curYear(),'no cooldown after loss');
console.log('4 entrance: kill admits, spare/loss reject with cooldown: OK');
// 5. the modal appears after a won fight (real UI path, buttons >=44px by #modal .btn rule), protected shows Spare only
const U=makeCtx(false,false),uc=U.ctx,UG=uc.ShinobiLife;UG.newLife({name:'UI',clan:D.clans[0].id,village:'village_konoha',by:0});const US=UG.state();US.level=20;
const cu=UG.combat.newCombat({kind:'mission',title:'C-rank mission',enemy:weak,lethal:true});cu.e.hp=0;UG.combat.finish(cu,'win');
let mb=U.els.mbox.innerHTML;ok(/Kill or Spare/.test(mb)&&/>🗡️ Kill</.test(mb)&&/>🕊️ Spare</.test(mb),'Kill/Spare modal not shown after win: '+mb.slice(0,120));
ok(/#modal \.btn\{min-height:44px\}/.test(html),'44px modal button rule missing');
console.log('5 modal after won fight: OK');
const U2=makeCtx(false,false),u2=U2.ctx,G2=u2.ShinobiLife;G2.newLife({name:'UI',clan:D.clans[0].id,village:'village_konoha',by:0});const S2=G2.state();S2.level=20;
const pid=D.chars.find(c=>u2.KS.protectedId(c.id)&&G2.canonAlive(c.id));
if(pid){const c2=G2.combat.newCombat({kind:'duel',title:'x',enemy:Object.assign({},weak,{cid:pid.id}),lethal:true});c2.e.hp=0;G2.combat.finish(c2,'win');const m2=U2.els.mbox.innerHTML;ok(/Spare/.test(m2)&&!/>🗡️ Kill</.test(m2),'protected char should be spare-only');}
// 6. old save: no S.ks / S.killed loads and plays
S=life(0);delete S.ks;delete S.killed;const sv=JSON.parse(JSON.stringify(S));ok(G.canonAlive(D.chars[0].id,y)!==undefined,'canonAlive on old save');
for(let i=0;i<30&&G.state().alive;i++){G.mission('D');G.ageUp();}ok(G.state().ks&&G.state().killed,'old save not migrated lazily');
// 7. random lives: no exceptions, trauma in range, panel renders
for(let L=0;L<12;L++){const s=life(L%2?0:30);for(let i=0;i<40&&G.state().alive;i++){const r=Math.random();if(r<0.5)G.mission(['D','C','B'][i%3]);G.ageUp();const t=G.state().trauma;if(!(t>=0&&t<=100))fail('trauma out of range '+t);}KS.panel();}
console.log('6/7 old save + random lives: OK');
console.log('SMOKE-KS OK');
