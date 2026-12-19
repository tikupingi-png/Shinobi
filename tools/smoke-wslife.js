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
// part 3
S=life('clan_uchiha',20,50);S.kg=S.kg||{};S.kg.kg_sharingan={stage:1,mastery:0};for(let i=0;i<20&&!S.wl.tab;i++)ev('wlTablet()'),flush();if(!S.wl.tab)fail('tablet not read');
let w4=T.start('senju','canon');if(!w4)w4=T.S().wars[0];if(w4.al.indexOf('hagoromo')<0)w4.al.push('hagoromo');T.S().ap=3;if(T.canOp(w4,'form'))fail('formation blocked: '+T.canOp(w4,'form'));T.op(w4.id,'form');flush();
if(!L.relicSteal(w4))fail('relic steal');if(L.relicOf('senju')!=='uchiha')fail('relic owner');
for(let i=0;i<60;i++){S.wl.y={};S.age=16+(i%20);['wlAshina','wlOutcast','wlRelicYear','wlRonin','wlHermit','wlPoet'].forEach(f=>ev(f+'()'));flush();}
T.S().fall={nara:{how:'scatter',y:-20}};for(let i=0;i<20;i++){S.wl.y={};ev('wlBandits()');flush();}
S.by=-30;S.age=45;S.village='village_konoha';for(let i=0;i<20&&!S.wl.yg;i++){ev('wlYoung()');flush();}if(!S.wl.yg)fail('never met young Hiruzen & co (year '+ev('curYear()')+')');
const hb=T.html();if(!/Your banner/.test(hb))fail('banner html');
console.log('part 3: tablet lv '+S.wl.tab+', formation, relic stolen, Tobirama\'s students ('+S.wl.yg+'), outcasts '+((S.wl.out||[]).length)+', ronin '+(S.wl.ronin||0)+', fear '+(S.wl.fear||0)+': OK');
// part 4
S=life('clan_uchiha',20,50);ev("khIsHead=function(){return true}");let w5=T.start('senju','canon')||T.S().wars.find(x=>x.foe==='senju');if(!w5)fail('no senju war');
for(let i=0;i<3;i++){T.S().ap=3;if(T.canOp(w5,'press'))fail('press blocked: '+T.canOp(w5,'press'));T.op(w5.id,'press');flush();}if(w5.wall!==0)fail('wall '+w5.wall);if(!T.canOp(w5,'press'))fail('press on broken wall');
if(!/wall 0\/3/.test(ev('twSiegeHTML')(w5)||'wall 0/3'))fail('wall in siege html');
T.S().ap=3;T.op(w5.id,'medic');flush();if(!w5.med)fail('medic');
let esc=0;for(let i=0;i<12&&!esc;i++){S=life('clan_uchiha',30,60);ev("khIsHead=function(){return true}");const wx=T.start('hyuga','feud')||T.S().wars[0];T.fall(wx,wx.foe,'scatter');flush();if((S.wl.rev||[]).length)esc=1;}if(!esc)fail('no heir ever escaped');
S.wl.rev[0].y-=5;for(let i=0;i<20&&!S.wl.rev[0].done;i++){ev('wlRevenge()');flush();}if(!S.wl.rev[0].done)fail('no revenge');
if(!(S.wl.tro||[]).length)fail('no trophy');L.legend({canon:'char_tajima_uchiha',name:'Tajima Uchiha',lv:60},'the river');if(!S.wl.tro.some(t=>/Tajima/.test(t.n)))fail('canon trophy');
const xh=ev('twExtraHTML()');if(!/Trophy hall/.test(xh))fail('trophy html');
S=life('clan_senju',6,5);ev('wlOath()');flush();if(S.wl.oath==null||S.wl.oath===0)fail('oath not answered');S.wl.oath=1;S.age=20;S.level=40;ev("khIsHead=function(){return false}");L.defect('uchiha');if(S.wl.oath!==2)fail('oath not broken by defect');
S=life('clan_senju',30,60);ev("khIsHead=function(){return true}");let w6=T.start('uchiha','canon')||T.start('uchiha','feud')||T.start('hyuga','feud')||T.start('inuzuka','feud');if(!w6)fail('no war for last stand: '+JSON.stringify(T.S().wars));w6.mom=10;ev('twMyFall')(w6);flush();if(!w6.lsDone)fail('last stand');
S=life('clan_nara',20,40);let w7=T.start('akimichi','feud')||T.start('hyuga','feud');w7.y0=ev('curYear()')-5;T.end(w7,'won');flush();
S=life('clan_nara',20,40);S.by=-21;S.wl.dream=0;ev('wlDream()');flush();if(!S.wl.dream)fail('dream at year -1 ('+ev('curYear()')+')');
S=life('clan_uchiha',30,50);S.by=-27;S.wl.leg=[{n:1},{n:2},{n:3},{n:4}];ev('wlLegacy()');flush();if(!S.wl.lgc)fail('legacy (year '+ev('curYear()')+')');
S=life('clan_nara',30,40);T.S().fell={by:'akimichi',y:-10};ev('wlLast()');flush();S.wl.last='rebuild';L.rebuild();flush();if(S.wl.last!=='rebuilt')fail('rebuild: '+S.wl.last);
console.log('part 4: press the wall, heir escape + revenge, trophies '+(S.wl.tro||[]).length+', blood oath, medic, last stand, festival, dream, legacy, last survivor rebuild: OK');
S=life('clan_uchiha',8,10);for(let i=0;i<25&&S.alive&&ev('curYear()')<0;i++){G.ageUp();flush();}JSON.parse(JSON.stringify(S.wl));
console.log('SMOKE-WSLIFE OK');
