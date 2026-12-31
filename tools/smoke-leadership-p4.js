const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv.slice(2).find(a=>!a.startsWith('--'))||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
function life(clan='clan_senju'){
 G.newLife({name:'Rei',by:40,clan,sex:'m',village:'village_konoha'});
 const s=G.state();Object.assign(s,{age:40,rank:'jonin',level:85,rep:100,villageStanding:95,ryo:5000});
 g.P4.ensure(s);W.ensure(s);return s;
}
let s=life();g.SL_VOTE_MANUAL=true;
const old={n:'Former leader',t:'Hokage',id:null,c:0,until:20};
s.pol.seat=old;
ev('p4seatTick()');assert.equal(s.pol.seat.n,old.n);
g.P4.succeed(80,null,old,'stepped down');
const choose=re=>{const c=g.Vote.view().choices.find(c=>re.test(c.text));assert.ok(c,String(re));c.fn();};
choose(/Stand as/);choose(/Fund village/);assert.equal(s.ryo,2000);
ev('S=JSON.parse(JSON.stringify(S))');s=G.state();
assert.equal(s.vlead.succ.camp,2);assert.ok(!g.Vote.view().choices.some(c=>/Fund village/.test(c.text)));
choose(/Vote for yourself/);
assert.equal(s.vlead.succ.open,0);assert.ok(s.vlead.succ.rows.length>1);assert.equal(s.pol.lastTally,s.vlead.succ.result);
console.log('Succession: vacancy, campaign, reload, breakdown passed');
for(const key of ['volcano','typhoon']){
 s=life();const id='kg_'+key+'_release', move='t:senju_'+key;
 assert.ok(G.senju.KGS.includes(id));s.destiny={[id]:{guaranteed:1}};s.age=12;
 ev('yearlyAwakening()');assert.ok(s.kg[id]);
 assert.ok(ev('bloodShowcase("'+id+'")').includes('Showcase'));
 for(const rank of ['C','B','S']){
   if(rank!=='C')ev('addMastery("'+id+'",45)');
   ev('window.b=playerFighter()');
   const m=g.b.moves.filter(m=>m.id===move);assert.equal(m.length,1);assert.equal(m[0].rank,rank);
   const c=G.combat.newCombat({kind:'test',rank:'A',enemy:G.combat.genEnemy('A'),lethal:false});
   g.battle=c;c.p.ch=m[0].cost;
   assert.ok(G.combat.legal(c,c.p).some(a=>a.id===move));
   ev('doAction(battle,battle.p,battle.e,"'+move+'")');assert.ok(c.p.cds[move]>0);assert.equal(c.p.ch,0);
   if(key==='typhoon')assert.ok(c.p.shield>0);
 }
 console.log(key+' awakening, training, showcase and combat passed');
}
s=life('clan_uchiha');s.kg.kg_sharingan={stage:3,mastery:100};s.mkWhy={age:s.age,sure:1};
ev('R=()=>.75;yearlyAwakening()');assert.ok(s.kg.kg_mangekyo_sharingan);
assert.equal(ev('MK_TRIGGER'),.55);
console.log('MS trigger passed');
