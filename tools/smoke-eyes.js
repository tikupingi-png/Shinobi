// eyes.js smoke (v0.5.74+): Tiku's 14 eye ideas. Usage: node tools/smoke-eyes.js
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
let sc=[...fs.readFileSync(path.join(APP,'index.html'),'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
sc[1]=sc[1].replace(/boot\(\);\n\}\)\(\);\s*$/,'window.__ev=function(x){return eval(x)};boot();\n})();');
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
ctx.EY_DIRECT=true;const G=ctx.ShinobiLife,CB=G.combat,E=ctx.__ev;const fail=m=>{console.error('SMOKE-EYES FAIL: '+m);process.exit(1);};
function life(clan){G.newLife({name:'E',clan:clan||'clan_nara',village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=25;S.level=50;S.rank='jonin';S.ryo=99999;return S;}
function take(S,kg,lv,kgs,name){S._eyD={n:name||'Foe',lv:lv,kgs:kgs||[kg],cid:null};return CB.takeEyes(kg,name||'Foe');}
// 1. donor strength
{const S=life();take(S,'kg_sharingan',55,['kg_sharingan']);if(!S.kg.kg_sharingan||S.kg.kg_sharingan.stage!==3)fail('3-tomoe donor gave stage '+(S.kg.kg_sharingan||{}).stage);
 const T=life();take(T,'kg_byakugan',5);if(T.kg.kg_byakugan&&T.kg.kg_byakugan.stage!==0)fail('weak donor stage');console.log('1 donor strength: OK');}
// 2. Kakashi-style Mangekyō
{const S=life('clan_hatake');S._eyD={n:'Obito Uchiha',lv:50,kgs:['kg_sharingan','kg_mangekyo_sharingan'],cid:'char_obito_uchiha'};CB.takeEyes('kg_sharingan','Obito Uchiha');
 if(!S.kg.kg_mangekyo_sharingan||!S.mk||!/^kamui/.test(S.mk.u.id))fail('no borrowed MS with Kamui '+JSON.stringify(S.mk&&S.mk.u));if(!S.mk.borrowed)fail('not marked borrowed');
 const s0=S.strain;S.strain=0;G.ageUp();if(!(S.strain>=4))fail('borrowed strain does not grow '+S.strain);
 const f=CB.playerFighter();if(!(f.ch<f.maxch))fail('no chakra drain');console.log('2 Kakashi-style Mangekyō: OK');}
// 3. rejection risk
{ctx.EY_DIRECT=false;const X=G.eyes;let rej=0;for(let i=0;i<200;i++){const S=life('clan_nara');X.transplant('kg_byakugan','Foe',{n:'Foe',lv:5,kgs:['kg_byakugan']},false,null);if(!S.kg.kg_byakugan)rej++;}
 if(rej<25||rej>80)fail('rejection rate '+rej+'/200 (want ~25%)');const H=life('clan_hyuga');if(X.risk('kg_byakugan',true)>0.05)fail('own clan eye risk');
 const S=life('clan_nara');const r0=S.ryo;X.transplant('kg_byakugan','Foe',{n:'Foe',lv:5,kgs:['kg_byakugan']},true,null);if(S.ryo!==r0-3000)fail('hospital not paid');ctx.EY_DIRECT=true;console.log('3 rejection '+rej+'/200: OK');}
// 5. jars, clan gift, Danzō arm
{const X=G.eyes,S=life('clan_senju');X.jarAdd('kg_sharingan','Foe',{n:'Foe',lv:30,kgs:['kg_sharingan']});X.jarAdd('kg_byakugan','Foe2',{n:'Foe2',lv:30,kgs:['kg_byakugan']});
 if(S.ey.jar.length!==2)fail('jar');if(!/Eye jars/.test(E('bloodTab()')))fail('jar not shown');const a0=CB.playerFighter().kgAtk;
 const cs=S.clanStanding;X.jarAct(1,'g');if(S.clanStanding!==Math.min(100,(cs||0)+8))fail('clan gift');let arm=0;for(let i=0;i<20;i++){X.jarAdd('kg_sharingan','F',{n:'F',lv:30,kgs:['kg_sharingan']});X.jarAct(S.ey.jar.length-1,'a');}
 if(!(S.ey.arm>=8&&S.ey.arm<=10))fail('arm '+S.ey.arm);if(!(CB.playerFighter().kgAtk>a0))fail('arm bonus');console.log('5 jars/clan/arm: OK');}
// 4. two sockets
{const X=G.eyes,S=life('clan_uchiha');S.kg.kg_sharingan={stage:3,mastery:80};X.sock();take(S,'kg_byakugan',30);const sk=X.sock();
 if(sk.L!=='kg_sharingan'||sk.R!=='kg_byakugan')fail('sockets '+JSON.stringify(sk));
 X.swap('L','kg_rinnegan');S.kg.kg_rinnegan={stage:0,mastery:0};if(S.kg.kg_sharingan||!S.ey.jar.some(j=>j.kg==='kg_sharingan'&&j.ent))fail('replaced eye not jarred');
 const i=S.ey.jar.findIndex(j=>j.kg==='kg_sharingan');ctx.EY_DIRECT=true;X.jarAct(i,'t');if(!S.kg.kg_sharingan||S.kg.kg_sharingan.stage!==3)fail('surgery did not restore '+JSON.stringify(S.kg.kg_sharingan));
 console.log('4 sockets: OK');}
// 6. eye hunters
{const X=G.eyes;let fights=0,caps=0,back=0;for(let i=0;i<30;i++){const S=life('clan_hyuga');S.kg.kg_byakugan={stage:2,mastery:40};X.captured('kg_byakugan','Hunter');
  if(S.kg.kg_byakugan||!S.ey.stolen)fail('eyes not stolen');if(!S.blind)fail('not blind after both eyes taken');caps++;
  S.ey.lead=1;for(let k=0;k<5&&S.ey.stolen&&S.alive;k++)X.lead();if(S.kg.kg_byakugan){back++;if(S.blind)fail('still blind after recovery');}}
 for(let i=0;i<10;i++){const S=life('clan_hyuga');S.kg.kg_byakugan={stage:2,mastery:40};X.hunt();fights++;}
 if(!back)fail('never got eyes back');console.log('6 eye hunters: captured '+caps+', recovered '+back+': OK');}
// 7. Rinnegan path
{const X=G.eyes;let got=0;for(let i=0;i<20;i++){const S=life('clan_uchiha');S.kg.kg_sharingan={stage:3,mastery:90};G.awaken('kg_mangekyo_sharingan','t');S.kg.kg_eternal_mangekyo_sharingan={stage:0,mastery:0};X.s().cells=1;
  for(let y=0;y<60&&!S.kg.kg_rinnegan;y++)X.rinne();if(S.kg.kg_rinnegan){got++;if(X.sock().R!=='kg_rinnegan'||!S.kg.kg_sharingan)fail('one-eye Rinnegan sockets '+JSON.stringify(X.sock()));}}
 if(got<15)fail('Rinnegan path too rare '+got+'/20');const T=life('clan_uchiha');T.kg.kg_sharingan={stage:3,mastery:90};for(let y=0;y<200;y++)X.rinne();if(T.kg.kg_rinnegan)fail('Rinnegan without EMS');console.log('7 Rinnegan path '+got+'/20: OK');}
// 8. Tenseigan story path
{const X=G.eyes;let calls=0,got=0;for(let i=0;i<20;i++){const S=life('clan_hyuga');S.kg.kg_byakugan={stage:3,mastery:70};S.level=90;
  for(let y=0;y<200&&!S.kg.kg_tenseigan;y++){X.moon();if(S.ey.moonY){calls++;S.ey.moonY=0;}}if(S.kg.kg_tenseigan)got++;}
 const T=life('clan_hyuga');T.kg.kg_byakugan={stage:4,mastery:90};if(E('KG_REQ.kg_tenseigan()'))fail('Tenseigan open without the moon');
 if(!calls)fail('Hamura never called');{const W=life('clan_hyuga');W.kg.kg_byakugan={stage:3,mastery:70};X.sock();X.moonWin();if(!W.kg.kg_tenseigan||X.sock().L!=='kg_tenseigan')fail('moon win');}console.log('8 Tenseigan path: '+got+'/20 awakened: OK');}
// 9. stage-up pop-ups
{const S=life('clan_uchiha');S.kg.kg_sharingan={stage:1,mastery:44};S.mk=null;E("trainKG('kg_sharingan')");if(S.kg.kg_sharingan.stage<2)E("trainKG('kg_sharingan')");
 if(!(S.tl||[]).some(t=>/Sharingan → .*training/.test(t.t)))fail('no stage-up timeline line '+JSON.stringify((S.tl||[]).slice(-3)));console.log('9 stage-up pop-ups: OK');}
// 10. Byakugan stages
{const S=life('clan_hyuga');S.kg.kg_byakugan={stage:0,mastery:0};const p0=E('tmMyPL()');S.kg.kg_byakugan={stage:4,mastery:90};const p4=E('tmMyPL()');if(!(p4>p0))fail('Byakugan war power '+p0+' '+p4);
 let h='';try{h=E('wtHTML()');}catch(e){h='';}console.log('10 Byakugan stages: power '+p0+' -> '+p4+(/scouting/.test(h)?' (War tab line shown)':'')+': OK');}
// 11. cleaner taken-eye trees
{const S=life('clan_nara');take(S,'kg_byakugan',10);const ns=E('eyeTreeNodes()');if(!ns.length)fail('empty taken tree');
 const off=ns.filter(n=>((n.requirements||{}).kekkei_genkai||[]).indexOf('kg_byakugan')<0);if(off.length)fail('non-eye nodes: '+off.map(n=>n.name).join(', '));
 const bad=ns.filter(n=>(n.requires||[]).some(r=>!E("findNode('"+r+"')")));if(bad.length)fail('broken requires');console.log('11 clean taken tree ('+ns.length+' Byakugan jutsu): OK');}
// random lives (Uchiha / Hyūga) age up with every eye system on, no errors
for(let i=0;i<16;i++){G.newLife({name:'L'+i,clan:i%2?'clan_uchiha':'clan_hyuga',village:'village_konoha',sex:i%2?'m':'f',by:40});const S=G.state();for(let y=0;y<60&&S.alive;y++)G.ageUp();}
console.log('16 random lives: OK');
// 14. blindness cures
{const X=G.eyes;let cured=0;for(let i=0;i<20;i++){const S=life('clan_uchiha');S.kg.kg_sharingan={stage:3,mastery:80};S.blind=true;S.actions=20;
  if(!/Blindness/.test(E('bloodTab()')))fail('no blindness card');for(let k=0;k<8&&S.blind;k++)X.treat('vil');if(!S.blind)cured++;}
 if(cured<20)fail('medical treatment did not cure '+cured+'/20');
 {const S=life('clan_hyuga');S.kg.kg_byakugan={stage:2,mastery:40};X.captured('kg_byakugan','Hunter');S.actions=5;if(X.treat('vil'))fail('healed empty sockets');
  X.stay();if(S.blind||S.actions!==0)fail('hospital stay did not give donor eyes');}
 {let ok=0;for(let i=0;i<40;i++){const S=life('clan_uchiha');S.kg.kg_sharingan={stage:3,mastery:80};S.blind=true;S.actions=3;X.stay();if(!S.blind)ok++;}if(ok<10||ok>34)fail('stay cure rate '+ok+'/40');console.log('14 blindness cures: stay '+ok+'/40: OK');}}
// 12. Izanagi / Izanami
{const X=G.eyes,S=life('clan_uchiha');S.kg.kg_sharingan={stage:3,mastery:80};X.sock();S.ey.arm=1;S.flash={y:60,age:20}; // the one breath (flash.js) is used up, otherwise it can save them before Izanagi has to
 if(X.izUses()!==3)fail('izanagi uses '+X.izUses());E("die('Killed by a test foe')");if(!S.alive||S.ey.arm!==0||S.health!==40)fail('Izanagi did not use the arm eye');
 E("die('Killed by a test foe')");if(!S.alive||X.sock().R!==null||!S.kg.kg_sharingan)fail('Izanagi own eye '+JSON.stringify(X.sock()));
 E("die('Died peacefully of old age')");if(S.alive)fail('Izanagi undid old age');
 const T=life('clan_uchiha');T.kg.kg_sharingan={stage:3,mastery:80};X.sock();X.izDecline('Killed by a test foe');if(T.alive||T.ey.iz)fail('Izanagi ran although the player said no');
 const U=life('clan_uchiha');U.kg.kg_sharingan={stage:3,mastery:80};X.sock();const f=CB.playerFighter();if(!f.moves.some(m=>m.tid==='tq_izanami'))fail('no Izanami move');
 let ends=0;for(let i=0;i<20;i++){const V=life('clan_uchiha');V.kg.kg_sharingan={stage:3,mastery:80};X.sock();const c=CB.newCombat({kind:'test',rank:'B',title:'t',enemy:E("genEnemy('B')"),lethal:false});
   CB.step(c,'t:tq_izanami');if(c.e.hp<=0)ends++;if(X.sock().R!==null)fail('Izanami did not cost an eye '+JSON.stringify(X.sock()));}
 if(ends<12)fail('Izanami ended only '+ends+'/20');
 const N=life('clan_nara');if(CB.playerFighter().moves.some(m=>m.tid==='tq_izanami'))fail('Izanami without Sharingan');console.log('12 Izanagi/Izanami (Izanami ended '+ends+'/20): OK');}
// 13. take the Rinne Sharingan
{const S=life('clan_nara');const L=CB.eyesOf(['kg_rinnegan','kg_sharingan','kg_rinne_sharingan']);if(L.length!==3||L.indexOf('kg_rinne_sharingan')<0)fail('eyesOf '+L);
 take(S,'kg_rinne_sharingan',70);if(!S.kg.kg_rinne_sharingan)fail('Rinne Sharingan not taken');if(!S.kg.kg_rinne_sharingan.stage)fail('strong donor stage 0');
 const sk=G.eyes.sock();if(sk.L==='kg_rinne_sharingan'||sk.R==='kg_rinne_sharingan')fail('Rinne Sharingan put in a socket');
 if(!(G.eyes.risk('kg_rinne_sharingan',false)>G.eyes.risk('kg_rinnegan',false)))fail('Rinne Sharingan risk not higher');
 const en={name:'Rogue',lv:70,kg:['kg_rinnegan','kg_sharingan']};let modal=null;const q=E('queueModal');ctx.__q=m=>{modal=m;};E('queueModal=function(m){__q(m);}');
 const T=life('clan_nara');T.ks=T.ks||{mercy:0,kills:0,crimes:0,sp:[],ent:{}};try{E('ksKill')({lethal:true},{en:en});}finally{ctx.__q2=q;E('queueModal=__q2');}
 const txt=JSON.stringify(modal&&modal.choices&&modal.choices.map(c=>c.text));if(!/Rinne Sharingan/.test(txt)||!/all/.test(txt))fail('kill modal choices '+txt);
 if(E("D.kgs.kg_ketsuryugan"))fail('Ketsuryugan came back');console.log('13 take Rinne Sharingan: OK');}
console.log('SMOKE-EYES OK');
