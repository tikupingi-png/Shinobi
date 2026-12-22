// combo.js: teammate combo jutsu + fight highlights
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);
const last=sc.length-1;for(let i=0;i<sc.length;i++){let s=sc[i];if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
const G=ctx.ShinobiLife,EJ=ctx.EJ,LG=ctx.LG,ev=ctx.__ev;const fail=m=>{console.error('SMOKE-ERAJUMP FAIL: '+m);process.exit(1);};ctx.SL_DEBUG=true;
if(!EJ)fail('no EJ api');
// canon moments: statuses follow your world
G.newLife({name:'Cm',clan:'clan_senju',village:'village_konoha',sex:'f',by:40});let S=G.state();S.age=20;// year 60
const st=k=>EJ.status(EJ.CM.find(m=>m[1]===k));
if(st('char_izuna_uchiha')!=='canon')fail('Izuna should be canon: '+st('char_izuna_uchiha'));
if(st('char_jiraiya')!=='soon')fail('Jiraiya should be soon');
S.saved={char_dan_kato:43};if(st('char_dan_kato')!=='changed')fail('saved Dan should be changed: '+st('char_dan_kato'));
let title='';const q=ev('queueModal');ev('(function(f){queueModal=f;})')(m=>{title=m.title;});EJ.modal();ev('(function(f){queueModal=f;})')(q);if(!/Canon moments/.test(title))fail('modal');
// epilogue on death, kept on the hall of fame record, no Boruto names
for(const k of Object.keys(store))if(/HallOfFame/.test(k))delete store[k];
G.newLife({name:'Old',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:30});S=G.state();S.age=70;S.level=50;S.rank='jonin';S.saved={char_obito_uchiha:60};
G.fam.forceMarry();const kid=G.fam.birth();kid.age=30;
ev("die('Old age')");const r=LG.hof()[0];if(!r||!r.ep||r.ep.length<4)fail('no epilogue on record: '+JSON.stringify(r&&r.ep));
const txt=r.ep.join(' ');if(!/Fifty years later/.test(txt))fail('epilogue header');if(!/Obito/.test(txt))fail('saved person missing');if(!/line goes on/.test(txt))fail('children line missing');
if(/Boruto|Kawaki|Himawari|Sarada/.test(txt))fail('Boruto content in epilogue');
if(!S.log.some(e=>/Fifty years later/.test(e.t)))fail('epilogue not in the life story');
// random lives end fine
for(let i=0;i<4;i++){G.newLife({name:'E'+i,clan:'clanless',village:'village_konoha',sex:'m',by:[0,24,52,62][i]});for(let y=0;y<90&&G.state().alive;y++)ev('ageUp()');if(G.state().alive)ev("die('Test')");}
console.log('epilogue: '+r.ep.slice(0,3).join(' | '));console.log('hall of fame lives '+LG.hof().length+', all with epilogue: '+LG.hof().every(x=>x.ep));
console.log('SMOKE-ERAJUMP OK');
