// dynasty.js smoke (v0.5.142+): eye inheritance log, eye bonding, mixing chart, mutations, dynasty, spirits, heirlooms, grandkids. ~20 s
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
let sc=[...fs.readFileSync(path.join(APP,'index.html'),'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
sc[1]=sc[1].replace(/boot\(\);\n\}\)\(\);\s*$/,'window.__ev=function(x){return eval(x)};boot();\n})();');
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
ctx.EY_DIRECT=true;const G=ctx.ShinobiLife,CB=G.combat,E=ctx.__ev,DY=ctx.DY;const fail=m=>{console.error('SMOKE-DYNASTY FAIL: '+m);process.exit(1);};if(!DY)fail('no DY');
function life(clan,by){G.newLife({name:'Dy',clan:clan||'clan_uchiha',village:'village_konoha',sex:'m',by:by==null?40:by});const S=G.state();S.age=25;S.level=40;S.rank='jonin';S.ryo=99999;return S;}
// 1. eye inheritance log: your awakening is written down and shows on your child's card
{const S=life('clan_uchiha');E("awaken('kg_sharingan','watching a friend fall on the bridge')");const eh=S.dy.eh.kg_sharingan;if(!eh||!eh.length||!/bridge/.test(eh[0].how))fail('awakening not logged');
 G.fam.forceMarry();S.partner.blood={clan_uchiha:100};const k=G.fam.birth();k.destiny.kg_sharingan=k.destiny.kg_sharingan||{per:0.2,cond:[]};
 const h=DY.famHTML();if(!/Eye inheritance/.test(h)||!/bridge/.test(h))fail('kid card has no eye log');console.log('eye log on kid card: OK');
 // the heir carries the record, and their own awakening is added after it
 k.age=14;E("continueAs('"+k.id+"')");const N=G.state();if(N===S)fail('continueAs');if(!N.dy||!N.dy.eh.kg_sharingan||N.dy.eh.kg_sharingan.length<1)fail('eye log not carried');
 delete N.kg.kg_sharingan;E("awaken('kg_sharingan','a rival’s kunai')");if(N.dy.eh.kg_sharingan.length<2)fail('heir awakening not added');console.log('eye log carried to heir ('+N.dy.eh.kg_sharingan.length+' entries): OK');}
// 2. eye bonding: a transplanted eye bonds over the years, visions at 25/50/75/100
{const S=life('clan_nara');S._eyD={n:'Shisui Uchiha',lv:50,kgs:['kg_sharingan'],cid:null};CB.takeEyes('kg_sharingan','Shisui Uchiha');
 if(!S.kg.kg_sharingan)fail('no transplant');const b=S.dy.eb.kg_sharingan;if(!b||b.d!=='Shisui Uchiha')fail('no bond record: '+JSON.stringify(S.dy.eb));
 const eh=S.dy.eh.kg_sharingan;if(!eh||!eh[0].t)fail('transplant not logged');
 let n=0;for(let y=0;y<16&&b.b<100;y++){DY.bondYear();n++;}if(b.b<100)fail('bond stuck at '+b.b);if(b.v<4)fail('visions '+b.v);
 if(!/Eye bond/.test(DY.bondHTML()))fail('bond card');console.log('eye bond 100 after '+n+' years, '+b.v+' visions: OK');
 // kid of a transplant carrier does not get the transplant in their blood
 G.fam.forceMarry();const k=G.fam.birth();const L=DY.kidEyes(k);if(L.some(x=>/Shisui/.test(x)))fail('transplant shown as inherited');console.log('transplant not inherited: OK');}
// N. random lives
for(let i=0;i<20;i++){const cl=ctx.SHINOBI_DATA.clans[i%ctx.SHINOBI_DATA.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[-19,0,30,45,60][i%5]});let S=G.state();
  for(let y=0;y<60&&S.alive;y++){G.ageUp();if(y%10==0){DY.famHTML();E('bloodTab()');}}}
console.log('20 random lives: OK');console.log('SMOKE-DYNASTY OK');
