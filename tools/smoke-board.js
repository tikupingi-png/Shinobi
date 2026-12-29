// board.js: the "This year" cards on the Life screen lead to something real in every kind of life
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},appendChild(){},remove(){},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);
const last=sc.length-1;for(let i=0;i<sc.length;i++){let s=sc[i];if(s.includes('boot();\ninstallShindaiOpening();\n})();'))s=s.replace('boot();\ninstallShindaiOpening();\n})();','window.__ev=function(x){return eval(x)};boot();\ninstallShindaiOpening();\n})();');vm.runInContext(s,ctx);}
const G=ctx.ShinobiLife,B=ctx.BOARD,ev=ctx.__ev;const fail=m=>{console.error('SMOKE-BOARD FAIL: '+m);process.exit(1);};ctx.SL_DEBUG=true;
if(!B||!ev)fail('no BOARD api');
const API=ctx._QUESTS_API;Object.keys(API.PACK_URLS).forEach(k=>{const f=path.join(APP,API.PACK_URLS[k]);if(/story-/.test(f)&&fs.existsSync(f))API.registerPack(k,JSON.parse(fs.readFileSync(f,'utf8')));});
const TABS=['ninja','war','people'];let n=0,kinds={};
const check=(S,why)=>{const C=B.cards();if(C.length>5)fail('too many cards '+why);const seen={};
 for(const c of C){n++;const k=c.g.split('|')[0];kinds[k]=(kinds[k]||0)+1;if(!c.t||!c.d||!c.b||/undefined|NaN|null/.test(c.t+c.d+c.b))fail('bad card '+JSON.stringify(c)+' '+why);if(seen[c.g+c.t])fail('twice: '+c.t);seen[c.g+c.t]=1;
  const a=c.g.slice(k.length+1);if(k==='tab'&&!TABS.includes(a))fail('unknown tab '+a);
  if(k==='q'){const st=API.statusOf(API.getQuest(a),S);if(st!=='ready'&&st!=='active')fail('chapter is '+st+': '+a);}
  if(k==='duo'&&ctx.DUO.block(a))fail('combo is blocked: '+ctx.DUO.block(a));if(k==='battle'&&!ctx.AO.pending())fail('no battle');}
 for(let i=1;i<C.length;i++)if(C[i].p>C[i-1].p)fail('order');if(/undefined|NaN/.test(B.html()))fail('html '+why);return C;};
const life=(o,extra={})=>{G.newLife(Object.assign({name:'Bo',clan:'clan_nara',village:'village_konoha',sex:'f'},o));const S=G.state();return Object.assign(S,extra);};
for(const v of ['village_konoha','village_suna','village_kumo','village_iwa','village_kiri'])for(const by of [2,20,30,45,62])for(const [age,rank] of [[2,'child'],[8,'student'],[14,'genin'],[17,'chunin'],[26,'jonin'],[35,'kage']])check(life({village:v,by,clan:'clanless'},{age,rank,level:age*2}),[v,by,age,rank].join(' '));
// a friend's next chapter, the front and the friend's idea are all there
{const S=life({by:2},{age:20,rank:'jonin',level:40});S.npc.char_tobirama_senju={rel:85,met:1,st:'friend'};const C=check(S,'tobirama');if(!C.some(c=>/^q\|canon-tobirama/.test(c.g)))fail('Tobirama chapter missing: '+C.map(c=>c.g));if(!C.some(c=>c.g==='duo|char_tobirama_senju'))fail('combo card missing');}
{const S=life({by:28},{age:20,rank:'jonin',level:40});const w=ctx.WT.wars()[0];if(!check(S,'war').some(c=>c.g==='tab|war'))fail('no war card');ctx.WT.setPost(w.k,w.fronts[0]);ctx.WT.ensure().aoP={k:w.k,v:w.fronts[0],y:S.by+S.age};const C=check(S,'battle');if(C[0].g!=='battle')fail('the battle is not first: '+C.map(c=>c.g));}
if(!process.argv.includes('--fixed'))for(let i=0;i<10;i++){const S=life({by:[10,35,60][i%3]});while(G.state().alive&&G.state().age<40){G.ageUp();if(G.state().alive)check(G.state(),'random '+i);}}
console.log(n+' cards checked: '+JSON.stringify(kinds));console.log('SMOKE-BOARD OK');process.exit(0);
