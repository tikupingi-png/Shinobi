// v0.2.33: wmap -> warmode adapter. A collapsing front (strength < 20) can trigger Cum's enemy Kage boss fight through WM.kageBoss(village,{f,p},{war,year}); a healthy front cannot.
const fs=require('fs'),path=require('path'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;},set onclick(f){},set onchange(f){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);
const G=ctx.ShinobiLife,W=ctx.SLWars,WF=ctx.WF,WMB=ctx.WM;const fail=m=>{console.error('SMOKE-WMBOSS FAIL: '+m);process.exit(1);};
if(!WMB||!WMB.kageBoss||!WF||!WF.wm)fail('WM (warmode) or WF.wm (wmap) missing');
const w2=W.list[1],y=w2.s+4,mods=[];W.spy(m=>mods.push(m));WMB.spy(m=>mods.push(m));
function kage(){G.newLife({name:'K',clan:'clan_senju',village:'village_konoha',by:0});const S=G.state();S.by=y-40;S.age=40;S.rank='kage';S.level=70;S.alive=true;S.health=100;Object.keys(S.stats).forEach(k=>S.stats[k]=100);W.ensure(S);
  try{ctx.P4.ensure(S);}catch(e){}return S;}
function setFront(S,v,n){WF.wm.ensure(w2);S.wmap.y=0;WF.wm.step(w2,w2.s+4);S.wmap.y=w2.s+4;S.wmap.s[v]=n;S.wmap.base[v]=n;}
const kb={f:{id:'x',n:'Foe'},p:{fight:1}};
// healthy front: no boss fight
let S=kage();setFront(S,'village_iwa',60);const n0=(S.wm&&S.wm.n)||0;mods.length=0;WMB.kageBoss('village_iwa',kb,{war:w2.id,year:y});
if(((S.wm&&S.wm.n)||0)!==n0)fail('boss fight started on a healthy front');
// collapsing front: boss fight starts (WM.kageBoss legacy form with {force} still works too)
S=kage();setFront(S,'village_iwa',10);const n1=(S.wm&&S.wm.n)||0;mods.length=0;WMB.kageBoss('village_iwa',kb,{war:w2.id,year:y});
if(((S.wm&&S.wm.n)||0)!==n1+1||!mods.some(m=>/phase 1\/3/.test(m.title||'')))fail('collapsing front did not trigger the enemy Kage boss fight: n '+n1+' -> '+((S.wm&&S.wm.n)||0));
S=kage();const n2=(S.wm&&S.wm.n)||0;WMB.kageBoss('village_iwa',{force:true});if(((S.wm&&S.wm.n)||0)!==n2+1)fail('legacy {force} form broke');
console.log('wmboss: healthy front -> no boss; collapsing front (<20) -> enemy Kage boss fight (phase 1/3 modal); legacy {force} form intact: OK');
console.log('SMOKE-WMBOSS OK');
