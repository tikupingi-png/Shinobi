// rumour.js: rumours that resolve true/false + rivals' children
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1].replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();'),ctx);
const G=ctx.ShinobiLife,RU=ctx.RU,ev=ctx.__ev;const fail=m=>{console.error('SMOKE-RUMOUR FAIL: '+m);process.exit(1);};ctx.SL_DEBUG=true;
if(!RU)fail('no RU api');
// 1. a canon-death rumour resolves true, and false when the person was saved
G.newLife({name:'Ear',clan:'clan_hatake',village:'village_konoha',sex:'m',by:60});let S=G.state();S.age=15;
const y=ev('curYear()');const s=RU.S();s.l.push({k:'death',id:'char_jiraiya',due:y,t:'test',y:y});
ev('curYear')(); // jiraiya alive at 75, dies 76
S.by=76-S.age+1;RU.year();if(s.l.find(r=>r.t==='test').res!==1)fail('death rumour should be true after Jiraiya\'s death year (res '+s.l[0].res+')');
s.l.push({k:'death',id:'char_jiraiya',due:ev('curYear()'),t:'test2',y:0});S.saved={char_jiraiya:70};RU.year();const t2=s.l.find(r=>r.t==='test2');if(t2.res!==0)fail('saved Jiraiya should make the rumour false');
if(!/because you changed/.test(RU.line(t2,false)))fail('saved line missing');
// 2. random years: rumours appear, resolve, never more than 2 open
let made=0,res=0,T=0,F=0;
for(let i=0;i<6;i++){G.newLife({name:'R'+i,clan:i%2?'clan_uchiha':'clanless',village:'village_konoha',sex:'m',by:[0,24,52,62][i%4]});
  for(let k=0;k<50&&G.state().alive;k++){ev('ageUp()');const l=RU.S().l;if(l.filter(r=>r.res==null).length>2)fail('more than 2 open rumours');}
  const l=RU.S().l;made+=l.length;l.forEach(r=>{if(r.res!=null){res++;r.res?T++:F++;}});}
if(made<5)fail('too few rumours: '+made);if(!res)fail('no rumour ever resolved');
// 3. rivals' children
G.newLife({name:'Feud',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:40});S=G.state();S.age=30;
S.rivals=[{id:null,name:'Kuro Hoshigaki',title:'Jōnin',v:'village_kiri',y:60,n:0,last:60,done:'killed',dead:60}];
let got=0;for(let k=0;k<80&&!got;k++){RU.S().ky=null;RU.rivalYear();if(S.rivals.some(r=>r.ruKid))got=1;}
if(!got)fail('rival child never appeared');const kid=S.rivals.find(r=>r.ruKid);if(!/Hoshigaki$/.test(kid.name))fail('child lacks surname: '+kid.name);if(kid.id!==null)fail('child id must be null');
RU.rivalYear();if(S.rivals.filter(r=>r.ruKid).length>1)fail('second child while one feud is active');
// heir keeps one unfinished rival
G.fam.forceMarry();const ch=G.fam.birth();ch.age=16;S.rivals.push({id:null,name:'Ao Test',title:'Chūnin',v:'village_kumo',y:70,n:0,last:70});
const nk=S.rivals.filter(r=>!r.done&&!r.dead).length;G.continueAs(ch.id);S=G.state();
if(!(S.rivals||[]).some(r=>/parent’s rival/.test(r.title)))fail('heir did not inherit a rival');if(S.rivals.filter(r=>/parent’s rival/.test(r.title)).length!==1)fail('heir inherited more than one');
console.log('rumours made '+made+', resolved '+res+' ('+T+' true / '+F+' false), rival child: '+kid.name+' ('+kid.title+')');
console.log('SMOKE-RUMOUR OK');
