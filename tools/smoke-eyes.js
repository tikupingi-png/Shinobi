// eyes.js smoke (v0.5.74+): Tiku's 14 eye ideas. Usage: node tools/smoke-eyes.js
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
let sc=[...fs.readFileSync(path.join(APP,'index.html'),'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
sc[1]=sc[1].replace(/boot\(\);\n\}\)\(\);\s*$/,'window.__ev=function(x){return eval(x)};boot();\n})();');
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,CB=G.combat,E=ctx.__ev;const fail=m=>{console.error('SMOKE-EYES FAIL: '+m);process.exit(1);};
function life(clan){G.newLife({name:'E',clan:clan||'clan_nara',village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=25;S.level=50;S.rank='jonin';S.ryo=99999;return S;}
function take(S,kg,lv,kgs,name){S._eyD={n:name||'Foe',lv:lv,kgs:kgs||[kg],cid:null};return CB.takeEyes(kg,name||'Foe');}
// 1. donor strength
{const S=life();take(S,'kg_sharingan',55,['kg_sharingan']);if(!S.kg.kg_sharingan||S.kg.kg_sharingan.stage!==3)fail('3-tomoe donor gave stage '+(S.kg.kg_sharingan||{}).stage);
 const T=life();take(T,'kg_byakugan',5);if(T.kg.kg_byakugan&&T.kg.kg_byakugan.stage!==0)fail('weak donor stage');console.log('1 donor strength: OK');}
// 2. Kakashi-style Mangekyō
{const S=life('clan_hatake');S._eyD={n:'Obito Uchiha',lv:50,kgs:['kg_sharingan','kg_mangekyo_sharingan'],cid:'char_obito_uchiha'};CB.takeEyes('kg_sharingan','Obito Uchiha');
 if(!S.kg.kg_mangekyo_sharingan||!S.mk||S.mk.u.id!=='kamui')fail('no borrowed MS with Kamui '+JSON.stringify(S.mk&&S.mk.u));if(!S.mk.borrowed)fail('not marked borrowed');
 const s0=S.strain;S.strain=0;G.ageUp();if(!(S.strain>=4))fail('borrowed strain does not grow '+S.strain);
 const f=CB.playerFighter();if(!(f.ch<f.maxch))fail('no chakra drain');console.log('2 Kakashi-style Mangekyō: OK');}
console.log('SMOKE-EYES OK');
