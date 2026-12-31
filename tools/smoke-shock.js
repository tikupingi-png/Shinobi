const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv.slice(2).find(a=>!a.startsWith('--'))||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const Shock=g.Shock;
function life(clan,id){
  G.newLife({name:'Hinoki',clan,sex:'m',by:40,village:'village_konoha'});
  const s=G.state();
  Object.assign(s,{age:16,rank:'chunin',level:25,blood:{[clan]:100},eligible:{},kg:{},destiny:id?{[id]:{guaranteed:1}}:{}});
  return s;
}
let s=life('clan_senju','kg_volcano_release');
const fight=G.combat.newCombat({kind:'mission',rank:'A',enemy:G.combat.genEnemy('A'),title:'Ford',lethal:true});
fight.p.hp=10;fight.p.ch=56;fight.p.shield=5000;fight.p.shT=5;
fight.p.cds.test=4;fight.e.skip=2;
ev('window.normalR=R;R=()=>0.01');
const p=fight.p,e=fight.e;
G.combat.step(fight,'guard');
assert.equal(fight.turn,1);assert.equal(fight.over,false);
assert.equal(p,fight.p);assert.equal(e,fight.e);
assert.ok(p.cds.test>0&&p.hp<p.maxhp/2&&p.ch<p.maxch);
assert.equal(s.lastShock.kind,'danger');assert.ok(s.kg.kg_volcano_release);
assert.equal(p.moves.filter(m=>m.id==='t:senju_volcano').length,1);
assert.ok(G.combat.legal(fight,p).some(a=>a.id==='t:senju_volcano'));
const last=s.lastShock;Shock.afterTurn(fight);assert.equal(last,s.lastShock);
ev('R=normalR');
s=life('clan_senju','kg_typhoon_release');
const A={log:[],pend:{}};
const crisis={A,kin:()=>true,bond:()=>0,name:()=> 'Kawarama'};
s.crisis={active:A,past:{}};
const combat={...fight,p:{...fight.p,hp:3},emotionRolled:false};
ev('R=()=>0.99');Shock.afterTurn(combat);assert.equal(s.lastShock.success,false);
s.crisis=JSON.parse(JSON.stringify(s.crisis));ev('R=()=>0.01');
Shock.afterTurn(combat);assert.ok(!s.kg.kg_typhoon_release);
Shock.mark(crisis,'char_kawarama_senju',false);Shock.flush(A);assert.ok(s.kg.kg_typhoon_release);
assert.equal(s.lastShock.kind,'protect');assert.equal(A.log.length,1);
ev('R=normalR');
s=life('clan_nara','kg_typhoon_release');assert.equal(Shock.choose('danger'),undefined);
s=life('clan_uchiha');
s.kg.kg_sharingan={stage:3,mastery:85};
assert.equal(Shock.choose('danger'),undefined);
assert.equal(Shock.choose('story')[1],.8);
assert.equal(Shock.choose('comrade')[1],.7);
assert.equal(Shock.choose('loss')[1],.55);
s.mkC={'c:char_shisui_uchiha':'Shisui'};
ev('R=()=>0.54');
Shock.mark({...crisis,name:()=> 'Shisui'},'char_shisui_uchiha',true);Shock.flush(A);
assert.ok(s.kg.kg_mangekyo_sharingan);assert.ok(s.mk.L&&s.mk.R);assert.deepEqual(Object.keys(s.mkC),[]);
ev('R=normalR');
s=life('clan_uchiha','kg_sharingan');
const spy={key:'c:friend',rec:{rel:85,sec:{k:'betrayal',tx:'Exposed'}},name:'Akane'};
g.spy=spy;ev('R=()=>0.01;spReveal(window.spy,false,true)');
assert.equal(s.lastShock.kind,'betrayal');assert.ok(s.kg.kg_sharingan);
console.log('Emotional awakening, combat continuity, reload protection, ancestry and loss checks passed.');
