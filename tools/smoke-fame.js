// v0.5.54+ fame: reputation titles, respect/fear, People card, reactions. ~1 min.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1].replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();'),ctx);
ctx.SL_DEBUG=true;const G=ctx.ShinobiLife,FM=ctx.FM,ev=ctx.__ev;const fail=m=>{console.error('SMOKE-FAME FAIL: '+m);process.exit(1);};
if(!FM)fail('no FM api');
const pops=[];const _q=ev('queueModal');ev('(function(f){var o=queueModal;queueModal=function(m){f(m);return o.apply(this,arguments);};})')(m=>pops.push(m));
// 1. prodigy: Jōnin at 12
G.newLife({name:'P',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:40});let S=G.state();S.age=12;S.rank='chunin';S.level=40;
ev("promote('jonin','test')");const tags=FM.tags().map(t=>t.id);if(!tags.includes('prodigy'))fail('Jōnin at 12 is not a prodigy: '+tags);
console.log('prodigy tags: '+FM.tags().map(t=>t.e+t.n+' ('+t.d+')').join(' | '));
const card=FM.card();if(!/Your name/.test(card)||!/Prodigy/.test(card))fail('no People card');const pt=ev('peopleTab()');if(!/fm-card/.test(pt))fail('card not on People tab');
// 2. monster: many kills
S.ks=S.ks||{};S.ks.kills=40;S.ks.crimes=2;if(!FM.tags().some(t=>t.id==='monster'))fail('no Monster tag');console.log('fear '+FM.fear()+' respect '+FM.respect());
// 3. dialogue mentions titles
let hit=0;for(let i=0;i<60;i++){const L=ev("dgContext(null,{},'c')");if(L.some(l=>/Jōnin at twelve|genius|stare|bodies|scare me/.test(l)))hit++;}if(!hit)fail('dialogue never mentions titles');
FM.modal();const md=pops.find(m=>/Your name/.test(m.title||''));if(!md)fail('modal did not open');
// 4. 30 random lives: no errors, tags appear
const seen={};for(let i=0;i<30;i++){const D=ctx.SHINOBI_DATA,cl=D.clans[i%D.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[10,25,40,45,60][i%5]});S=G.state();
  for(let y=0;y<35&&S.alive;y++){G.ageUp();if(y%7===0){FM.card();ev('peopleTab()');}}FM.tags().forEach(t=>seen[t.id]=(seen[t.id]||0)+1);}
console.log('30 lives, tags seen: '+JSON.stringify(seen));if(Object.keys(seen).length<4)fail('too few tags in 30 lives');
if(process.env.PART>=2){require('./smoke-fame2.js')(ctx,G,FM,ev,pops,fail);}
console.log('SMOKE-FAME OK');
