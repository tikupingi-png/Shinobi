// Historical Event Engine + the night of the Nine-Tails: freeze, routes, divergent endings, reloads, consequences.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,ev=g.__ev,C=g.CRISIS,MI='char_minato_namikaze',KU='char_kushina_uzumaki',HI='char_hiruzen_sarutobi',FU='char_fugaku_uchiha',IR='char_iruka_umino';
let S;
function life(o={},prep){ // a life that is about to turn the page into Year 62
  G.newLife({name:'T',clan:o.clan||'clan_nara',village:o.village||'village_konoha',sex:'f',by:62-(o.age||25)});S=G.state();S.age=(o.age||25)-1;
  S.rank=o.rank||'jonin';S.level=o.level||60;S.health=100;Object.keys(S.stats).forEach(k=>S.stats[k]=o.stat??70);ev('p4ensure(S)');if(prep)prep(S);return S;}
const begin=(o,prep)=>{life(o,prep);S.arc=S.arc||{};ev('S.age++');assert(C.start('kyuubi'),'crisis starts');return S;};
const A=()=>S.crisis.active,past=()=>S.crisis.past.kyuubi,fl=k=>S.ledger.flags['kyuubi.'+k];
const learn=n=>{const id=ev(`(function(){var r=null;D.clans.forEach(function(c){clanNodes(c.id).forEach(function(n){if((n.technique_ids||[]).indexOf('${n}')>=0)r=r||n.id;});});return r;})()`);assert(id,'node for '+n);S.learned[id]=1;};
const idle=(to=99)=>{let i=0;while(A()&&A().t<to&&i++<30)C.wait();};
const go=(r,c,res)=>{const o=C.choose(r,c,res);assert(o.ok,r+'/'+c+': '+o.reason);return o;};
const st=id=>g.WLEDGER.actorStatus(id).state;
let n=0;const t=(name,f)=>{try{f();n++;console.log('ok  '+name);}catch(e){console.error('SMOKE-CRISIS FAIL: '+name+'\n'+e.stack);process.exit(1);}};

const D=g.NineDefense;
t('a squad can change fronts and carries its wounds across reload',()=>{
  begin();idle(2);
  const a=D.available(C.ctx())[0];
  go('orders','hunt0');
  assert(A().m.mask>0);
  A().f.wounds={[a.id]:1};ev('S=JSON.parse(JSON.stringify(S))');S=G.state();
  assert.equal(D.available(C.ctx())[0].front,'hunt');
  assert(D.available(C.ctx())[0].power<a.power);
  C.ctx().hurtActor(a.id,'test injury');assert(!D.available(C.ctx()).some(u=>u.id===a.id));
  assert.equal(D.rescue(C.ctx(),a.id),false);
});
t('personal rescue breaks off a fight without injury',()=>{
  begin();idle(2);assert(D.withdraw(C.ctx()));
  go('hunt','duel','lose');assert(A().f.shelterSaved);assert.equal(S.health,100);assert.equal(A().cur,'evac');
});
t('a delayed rescue and defeat cost the shelter, not the player',()=>{
  begin();idle(2);assert(D.delay(C.ctx()));
  go('hunt','duel','lose');assert(S.health<100);idle();
  assert(fl('shelter_lost'));assert(fl('retreated'));assert(S.alive);
});
t('reinforcements stay on evacuation duty after victory',()=>{
  begin();idle(2);const u=D.available(C.ctx()).find(a=>a.power>=60);
  assert(D.rescue(C.ctx(),u.id));assert(!D.delay(C.ctx()));
  go('hunt','duel','win');assert(A().f.shelterSaved);assert.equal(A().f.orders[u.id],'evac');
});
t('strength alone ends the attack and leaves Kurama wild',()=>{
  begin({level:90});idle(2);go('subdue','overpower','win');
  assert.equal(past().end,'subdued');assert(fl('subdued'));assert(ev("bjWho('kurama').wild"));
  assert.equal(st(MI),'available');assert.equal(st(KU),'available');assert.match(ev('erNewsYear(63)'),/north/);
  assert.equal(C.start('kyuubi'),false);
});
t('an explicit last stand saves Minato',()=>{
  begin();idle(10);A().f.near=1;go('laststand','save');assert(!S.alive);
  assert.equal(past().end,'sacrifice');assert(fl('sacrifice'));assert.equal(st(MI),'available');
  assert.equal(ev("bjWho('kurama').cid"),'char_naruto_uzumaki');
});
