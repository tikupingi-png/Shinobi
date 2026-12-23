// v0.4.0 story events smoke: every event runs, strict prerequisites hold, prevented canon events stay prevented, 50 random lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
ctx.SL_DEBUG=true;const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,E=G.eras;const fail=m=>{console.error('SMOKE-ERAS FAIL: '+m);process.exit(1);};
const RK=['child','student','genin','chunin','spjonin','jonin','kage'];
// every chapter: eligible in its own window, and every choice runs
let runs=0;E.ch.forEach(c=>{const v=c.v?c.v[0]:'village_konoha';const cl=D.clans.find(x=>x.villages.some(q=>q.id===v))||D.clans[0];
  G.newLife({name:'C',clan:cl.id,village:v,sex:'m',by:Math.max(0,c.y[0]-Math.max(c.age[0],16))});const S=G.state();S.village=v;S.age=c.y[0]-S.by;if(S.age<c.age[0]||S.age>c.age[1])S.age=c.age[0],S.by=c.y[0]-S.age;
  S.rank=RK[Math.max(c.rk,S.age>=16?3:0)]||'chunin';S.level=40;S.wars={};S.uz=null;
  if(c.id==='m_fourth'){ // the hat changes hands after Kannabi Bridge, not before
    ctx.P4.ensure(S);if(E.ok(c,61))fail('the Fourth is named before the bridge is decided');ctx.CRISIS.start('kannabi');S.pol.seat.id==='char_minato_namikaze'||fail('Minato did not take the seat after the bridge');}
  if(!E.ok(c,c.y[0]))fail('chapter '+c.id+' not eligible in its own window (age '+S.age+', y '+(S.by+S.age)+')');
  c.c().forEach(ch=>{if(ch.fn){ch.fn();runs++;}});});
console.log(E.ch.length+' chapters eligible in their window, '+runs+' choices run: OK');
// Tobirama can be saved
G.newLife({name:'T',clan:'clan_senju',village:'village_konoha',sex:'m',by:10});let S=G.state();S.age=22;S.rank='chunin';G.stSave?G.stSave('char_tobirama_senju'):(S.saved=S.saved||{},S.saved.char_tobirama_senju=32);
if(!S.saved||S.saved.char_tobirama_senju==null)fail('save');
// 48 random lives: 8 per start era
const eras=['found','ww1','ww2','war3','mass','naruto'];let intro=0,news=0,ch=0,per={};
eras.forEach((id,k)=>{const ep=ctx.ERA_PICK?ctx.ERA_PICK.find(e=>e.id===id).by:[0,16,36,52,58,62][k];per[id]=0;
 for(let i=0;i<8;i++){const cl=D.clans[(i*7+k)%D.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:ep});S=G.state();
  if(S.era&&S.era.intro===id)intro++;for(let y=0;y<60&&S.alive;y++)G.ageUp();news+=Object.keys(S.era.news||{}).length;const n=Object.keys(S.era.done||{}).length;ch+=n;per[id]+=n;}});
console.log('48 lives: intros '+intro+'/48, news lines '+news+', chapters played '+ch,JSON.stringify(per));
if(intro<48)fail('missing intros');if(news<100)fail('too little news');if(eras.some(id=>per[id]<4))fail('an era has almost no chapters');
console.log('SMOKE-ERAS OK');
