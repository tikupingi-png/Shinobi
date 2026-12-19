// wslife.js smoke: the 40 approved Warring States ideas. ~15 s
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
let html=fs.readFileSync(path.join(APP,'index.html'),'utf8');html=html.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);sc.forEach(s=>vm.runInContext(s,ctx));
const G=ctx.ShinobiLife,M=ctx.GW_API,T=ctx.TW,L=ctx.WL,ev=ctx.__ev;const fail=m=>{console.error('SMOKE-WSLIFE FAIL: '+m);process.exit(1);};
let forced=null;T.fight=spec=>spec.onEnd(forced||'win');
const flush=()=>{for(let k=0;k<12;k++)ev('nextModal()');};
function life(clan,age,lv){G.newLife({name:'W',clan:clan,village:'village_konoha',sex:'m',by:-30});const S=G.state();S.by=-40;S.age=age;S.level=lv||30;S.alive=true;S.ryo=50000;delete S.tw;delete S.wl;ev('wlS()');return S;}
let S=life('clan_nara',8,10);
// part 1
L.firstKill('a Senju scout');flush();if(!S.wl.fk||!S.wl.fkT)fail('first kill');
let w=T.start('akimichi','feud')||T.start('hyuga','feud');if(!w)fail('no war');S.age=20;S.level=50;T.S().ap=3;
L.night(w);flush();L.kidnap(w.foe);flush();if(!S.wl.kid.length)fail('kidnap');const ck=S.wl.kid.findIndex(c=>c.use==='chip');if(ck>=0){L.kidBack(ck,'ransom');}
w.dec=1;T.end(w,'won');flush();
let w2=T.start('hyuga','feud')||T.start('inuzuka','feud');ev('wlMercs')(w2);w2.fal.push('kurama');w2.merc=w2.merc||{};w2.merc.kurama=4000;ev("khIsHead=function(){return true}");const r0=S.ryo;L.buyMerc(w2.id,'kurama');if(w2.al.indexOf('kurama')<0||S.ryo!==r0-4000)fail('merc');
L.truce(w2);for(let i=0;i<20&&!w2.tf;i++){w2.tfY=null;L.truce(w2);flush();}
L.legend({canon:'char_madara_uchiha',name:'Madara Uchiha',lv:70},'the Naka River');if(!S.wl.leg.length)fail('legend');
for(let i=0;i<30;i++){S.wl.y={};S.age=8+(i%6);ev('wlCamp()');ev('wlFamine()');ev('wlEyeHunt()');flush();}
S.age=50;S.by=-20;for(let i=0;i<8;i++)ev('wlLegYear()');
console.log('part 1: first kill ('+S.wl.fkT+'), night raid/kidnap, funerals, mercs, truce flags, legends, camps/famine/eye hunts: OK');
// part 2
S=life('clan_nara',10,20);for(let i=0;i<40&&!S.wl.pen;i++){S.wl.y={};ev('wlPen()');flush();}if(!S.wl.pen)fail('no secret letters');S.wl.pen.b=70;S.age=15;for(let i=0;i<6;i++){ev('wlPenYear()');flush();}
S.age=20;S.level=40;ev("khIsHead=function(){return false}");const born=M.mine();L.defect('akimichi');if(M.mine()!=='akimichi')fail('defect: mine '+M.mine());if(!S.wl.price)fail('no price on head');for(let i=0;i<6;i++){ev('wlHunters()');flush();}
for(let i=0;i<20;i++){S.wl.y={};ev('wlCourt()');flush();}const o=T.offer();
ev("khIsHead=function(){return true}");let w3=T.start('hyuga','feud')||T.S().wars[0];if(w3){T.S().ap=3;S.ryo=100000;T.op(w3.id,'hire');flush();}
for(let i=0;i<40;i++){S.wl.y={};ev('wlCivil()');ev('wlDebt()');ev('wlSpySib()');ev('wlScandal()');flush();}
console.log('part 2: letters (friendship '+S.wl.pen.b+'), defect '+born+'→'+M.mine()+', hunters, court x'+(S.wl.court==null?'-':S.wl.court)+', assassins, civil war, blood debt '+(S.wl.debt?S.wl.debt.done||'owed':'none')+': OK');
S=life('clan_uchiha',8,10);for(let i=0;i<25&&S.alive&&ev('curYear()')<0;i++){G.ageUp();flush();}JSON.parse(JSON.stringify(S.wl));
console.log('SMOKE-WSLIFE OK');
