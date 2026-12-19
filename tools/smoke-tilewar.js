// tilewar.js smoke (spec part 3): clan wars over map tiles, contracts, feuds, roles, ops, decisive battle, CDP bridge. ~10 s
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
let html=fs.readFileSync(path.join(APP,'index.html'),'utf8');html=html.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);sc.forEach(s=>vm.runInContext(s,ctx));
const G=ctx.ShinobiLife,M=ctx.GW_API,T=ctx.TW,ev=ctx.__ev;const fail=m=>{console.error('SMOKE-TILEWAR FAIL: '+m);process.exit(1);};
let forced=null;T.fight=spec=>spec.onEnd(forced||'win');
function life(clan,age,lv){G.newLife({name:'T',clan:clan,village:'village_konoha',sex:'m',by:-19});const S=G.state();S.age=age;S.level=lv||30;S.alive=true;S.ryo=50000;delete S.tw;return S;}
// 1. era gate
G.newLife({name:'V',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:40});G.state().age=20;if(T.start('senju','feud'))fail('war outside the Warring States');
let S=life('clan_uchiha',9);if(!M.ws())fail('not Warring States at year '+ev('curYear()'));
// 2. start, contested tiles, map pulse
let w=T.start('senju','canon');if(!w)fail('no war');if(!w.ct.length||!w.co.length)fail('no contested tiles');if(M.rel('senju')!=='War')fail('map rel '+M.rel('senju'));
const fr=M.front();if(!w.ct.some(id=>fr[id]))fail('contested tiles not pulsing on the map');
if(S.cdp&&S.cdp.r&&S.cdp.r.clan_senju&&S.cdp.r.clan_senju.st!=='war')fail('CDP not war');
console.log('war starts over '+w.ct.length+' contested tiles, map + CDP say War: OK');
// 3. roles + ops
if(T.role()!=='kid')fail('role '+T.role());if(!T.canOp(w,'clash'))fail('kid can clash');if(T.canOp(w,'patrol'))fail('kid cannot patrol: '+T.canOp(w,'patrol'));
let m0=w.mom;T.op(w.id,'patrol');ev('nextModal()');if(w.mom<=m0)fail('won patrol did not push momentum');
T.op(w.id,'protect');ev('nextModal()');T.op(w.id,'ambush');ev('nextModal()');if(T.S().ap!==0)fail('ap '+T.S().ap);if(!T.canOp(w,'patrol'))fail('op allowed with no actions');
S.by=-30;S.age=20;S.level=50;T.S().ap=3;if(T.role()!=='striker'&&T.role()!=='cmd')fail('adult role '+T.role());
// 4. tiles flip at 72
const own0=w.ct[0];w.mom=70;T.shift(w,5,'test',own0);if(M.owner(own0)!=='uchiha')fail('tile did not flip at 72');if(w.tk!==1)fail('tk');
const mine=w.co.find(id=>M.owner(id)==='uchiha');w.mom=30;T.shift(w,-5,'test');if(w.ls!==1)fail('no tile lost at 28');
console.log('ops push momentum, tiles flip both ways: OK');
// 5. head ops: tactic, allies, talk
ev("khIsHead=function(){return true}");if(T.role()!=='head')fail('head role '+T.role());T.S().ap=3;
T.op(w.id,'tactic','attr');if(S.ryo!==48000)fail('attrition cost '+S.ryo);T.op(w.id,'allies');T.op(w.id,'invade',w.ct[0]);ev('nextModal()');
// 6. decisive battle + end
forced='win';w.mom=60;T.decisive(w);for(let i=0;i<6;i++)ev('nextModal()');if(T.war(w.id))fail('war not ended after decisive win');
const past=T.S().past.slice(-1)[0];if(!past||!/won|lost/.test(past.res))fail('past '+JSON.stringify(past));if(M.rel('senju')==='War')fail('still War after the end');
console.log('decisive battle ends the war ('+past.res+', tiles '+past.tk+'/'+past.ls+'), relation now '+M.rel('senju')+': OK');
// 7. contract
S=life('clan_nara',20,40);S.by=-30;ev("khIsHead=function(){return true}");let o=null;for(let i=0;i<20&&!o;i++)o=T.offer();if(!o)fail('no contract offer');const r0=S.ryo;
const w2=T.accept(o);if(!w2||!w2.con)fail('contract war');if(S.ryo!==r0+Math.round(o.pay*0.5))fail('upfront pay');T.brk(w2);if(T.S().oath!==1||S.titles.indexOf('Oathbreaker')<0)fail('oathbreaker');
console.log('Daimyō contract: war, half paid, breaking = oathbreaker: OK');
// 8. Izuna spared
S=life('clan_senju',25,60);ev("khIsHead=function(){return false}");S.age=14;let w3=T.start('uchiha','canon');S.age=16;
const h=T.heir('uchiha');if(h.id!=='char_izuna_uchiha')fail('heir '+h.id);ev('twSpareHeir')(w3,h,h.n);if(T.S().izuna!=='spared'||!S.saved.char_izuna_uchiha)fail('Izuna not saved');
console.log('Izuna spared = saved in the story: OK');
// 9. years run, save
S=life('clan_uchiha',8);for(let i=0;i<12&&S.alive;i++){G.ageUp();for(let k=0;k<8;k++)ev('nextModal()');}
JSON.parse(JSON.stringify(S.tw));const hh=T.html();if(!/Clan wars/.test(hh))fail('tab html');
console.log('12 years of clan wars ran ('+T.S().past.length+' ended, '+T.S().wars.length+' going), save OK');
console.log('SMOKE-TILEWAR OK');
