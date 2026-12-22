// legacy.js: yearly goals, achievements, (later) hall of fame, New Game+
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1].replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();'),ctx);
const G=ctx.ShinobiLife,LG=ctx.LG,ev=ctx.__ev;const fail=m=>{console.error('SMOKE-LEGACY FAIL: '+m);process.exit(1);};ctx.SL_DEBUG=true;
if(!LG)fail('no LG api');
// 1. goals roll, progress and pay
G.newLife({name:'Goal',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:62});let S=G.state();S.age=14;S.rank='chunin';S.level=20;
LG.roll();const g=LG.S();if(g.g.length!==3)fail('expected 3 goals, got '+g.g.length);
if(new Set(g.g.map(x=>x.id)).size!==3)fail('duplicate goals');
if(!/This year’s goals/.test(ev('ninjaTab()')))fail('goal card not on Ninja tab');
// force all three done by faking progress
g.g=[{id:'win',t:1,n:'Win 1 fight'},{id:'lv',t:1,n:'Gain a level'},{id:'rep',t:3,n:'Gain 3 reputation'}];
S.combats.w+=2;S.level+=1;S.rep+=5;const xp0=S.xp,lv0=S.level,ry=S.ryo;
const d=LG.eval();if(!d||d.length!==3)fail('eval did not see 3 done: '+JSON.stringify(d));
ev('ageUp()');S=G.state();if(LG.S().py!==1)fail('perfect year not counted');if(!S.log.some(e=>/Perfect year/.test(e.t)))fail('no perfect-year log');
if(LG.S().y!==S.age||LG.S().g.length!==3)fail('goals not re-rolled for the new year');
if(!(S.ach||LG.S().ach).perfect&&LG.S().ach.perfect==null)fail('perfect achievement missing');
// 2. achievements: per life + global
S.saved=S.saved||{};S.saved.char_izuna_uchiha=3;S.rank='kage';const nw=LG.check();
if(!nw.some(a=>a[0]==='izuna'))fail('Saved Izuna not unlocked');if(!nw.some(a=>a[0]==='kage'))fail('kage not unlocked');
const gl=JSON.parse(store.shindaiAchievements||'{}');if(!gl.izuna||gl.izuna.n!=='Goal')fail('global store missing izuna');
// new life keeps global, not per-life
G.newLife({name:'Next',clan:'clan_senju',village:'village_konoha',sex:'f',by:0});if(Object.keys(LG.S().ach).length>1)fail('per-life achievements leaked: '+Object.keys(LG.S().ach));
if(!LG.global().izuna)fail('global lost on new life');
// 3. 40 random years, no throw, goals always valid
let years=0,done=0;for(let i=0;i<4;i++){G.newLife({name:'R'+i,clan:i%2?'clan_hyuga':'clanless',village:'village_konoha',sex:'m',by:62});
  for(let y=0;y<45&&G.state().alive;y++){ev('ageUp()');years++;}done+=LG.S().gd;}
console.log('years '+years+', goals done '+done+', achievements '+Object.keys(LG.global()).length);
// 4. hall of fame + New Game+
for(const k of Object.keys(store))if(/HallOfFame|NewGamePlus/.test(k))delete store[k];
G.newLife({name:'Hero',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:62});S=G.state();S.age=40;S.level=60;S.rank='jonin';
const lib=G.lib;let anyNode=null;for(const nid of Object.keys(S.learned))anyNode=nid;
// learn a few clan jutsu so New Game+ has something to offer
const cn=ev("clanNodes('clan_uchiha')").filter(n=>n.type==='technique'&&(n.technique_ids||[]).length).slice(0,6);cn.forEach(n=>S.learned[n.id]=1);
ev('wnS()');const wi=ev('wnMake')('tanto',2,{n:'Test Blade'});S.wn.own.push(wi);S.wn.eq=wi.id;
ev("die('Fell in a test')");const hof=LG.hof();if(!hof.length||hof[0].n.indexOf('Hero')!==0)fail('no hall of fame record');if(!(hof[0].sc>0))fail('no score');
if(LG.record())fail('recorded twice');
const ng=LG.ngp.get();if(!ng)fail('no New Game+ stored');if(!ng.w||ng.w.n!=='Test Blade')fail('weapon not stored: '+JSON.stringify(ng.w));if(!ng.j.length)fail('no jutsu stored');
G.newLife({name:'Reborn',clan:'clan_hyuga',village:'village_konoha',sex:'f',by:62});S=G.state();S.age=13;S.rank='genin';
if(!LG.ngp.use(LG.ngp.get(),'w'))fail('use weapon failed');if(!S.wn.own.some(x=>x.n==='Test Blade'))fail('heirloom weapon not given');if(LG.ngp.get())fail('NG+ not consumed');
if(!LG.S().ach.ngp&&LG.S().ach.ngp!==0)fail('ngp achievement missing');
// jutsu path on another fresh death
G.newLife({name:'Hero2',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:62});S=G.state();S.age=30;cn.forEach(n=>S.learned[n.id]=1);ev("die('Old age')");
G.newLife({name:'Reborn2',clan:'clan_senju',village:'village_konoha',sex:'m',by:62});S=G.state();S.age=20;S.level=40;S.rank='jonin';const L0=Object.keys(S.learned).length,sc0=ev('inv()').scrolls.length;
const o2=LG.ngp.get();if(!LG.ngp.use(o2,0))fail('use jutsu failed');if(Object.keys(S.learned).length===L0&&ev('inv()').scrolls.length===sc0)fail('jutsu not given (no node, no scroll)');
if(!/Hall of fame/.test(ev("(function(){var t='';var q=queueModal;queueModal=function(m){t=m.title;};showGrave();queueModal=q;return t;})()")))fail('graveyard is not the hall of fame');
console.log('hall of fame '+LG.hof().length+' lives, NG+ ok');
console.log('SMOKE-LEGACY OK');
