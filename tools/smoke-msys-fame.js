// v0.5.110 smoke: no MS story popup injection; Word spreads skips dead NPCs and uses the real enemy village
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.EY_DIRECT=true;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1].replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();'),ctx);
const G=ctx.ShinobiLife,FM=ctx.FM,ev=ctx.__ev;const fail=m=>{console.error('SMOKE-MSYS-FAME FAIL: '+m);process.exit(1);};
if(!ev)fail('no eval hook');
// A. no [👁️ Use ...] in popups while holding dual MS
G.newLife({name:'Izuna Test',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:5});let S=G.state();S.age=32;S.level=70;S.rank='jonin';S.kg.kg_sharingan={stage:3,mastery:90};
ctx.SL_FORCE_MKU='itachi';G.awaken('kg_mangekyo_sharingan','test');ctx.SL_FORCE_MKU=null;
if(/👁️ Use|msStoryChoices|msDetectStoryCat/.test(String(ev('queueModal'))))fail('queueModal still wrapped');
const mods=[{title:'🐸 Sage training',text:'Mount Myōboku: train with the toads.',choices:[{text:'Train'},{text:'Leave'}]},
 {title:'Ōnoki · 3/10 · Ambush',text:'Ambush on the war front, the commander attacks.',choices:[{text:'Fight'},{text:'Retreat'},{text:'Hide'}]},
 {title:'A choice',text:'The council of elders debates a coup plot, a prisoner and a duel.',choices:[{text:'A'},{text:'B'}]}];
for(const m of mods){const n=m.choices.length;ev('queueModal')(m);if(m.choices.length!==n||m.choices.some(c=>/👁️ Use/.test(c.text||'')))fail('injected into '+m.title);}
console.log('A. no [👁️ Use ...] options in Sage training / Ambush / generic popups: OK');
// B. dead NPCs never speak
S=G.state();S.age=32; // Year 37
const tob='char_tobirama_senju';if(!ctx.SHINOBI_DATA||!ev('CHAR')[tob])fail('no Tobirama');
const live=Object.keys(ev('CHAR')).filter(id=>ev('canonAlive')(id,37)&&id!==tob).slice(0,3);
S.npc={};S.npc[tob]={rel:100,met:1};live.forEach((id,i)=>S.npc[id]={rel:90-i,met:1});
const killedId=live[0],deadId=live[1];S.killed=S.killed||{};S.killed[killedId]=36;S.npc[deadId].dead=true;
const names=[tob,killedId,deadId].map(id=>ev('CHAR')[id].name);
for(let i=0;i<200;i++){const vs=FM.voices({t:'war_win',war:'the Border War against Amegakure',fr:['village_ame']});
  for(const v of vs){if(names.includes(v.n)||[tob,killedId,deadId].includes(v.cid))fail('dead NPC spoke: '+v.n);}}
// even if TL says alive, S.passed marks dead
const saved=ev('TL')[tob].slice();ev('TL')[tob][1]=99;S.passed=S.passed||{};S.passed[tob]={name:'Tobirama Senju',how:'x',y:32};
for(let i=0;i<100;i++)if(FM.voices({t:'war_win',war:'the war'}).some(v=>v.cid===tob))fail('passed Tobirama spoke');
ev('TL')[tob][0]=saved[0];ev('TL')[tob][1]=saved[1];
console.log('B. dead canon (Tobirama, Year 37), S.killed, npc.dead and S.passed NPCs never speak: OK');
// C. enemy speaker from the real defeated village
const V=ev('VILLAGES');const cases=[['village_ame',{fr:['village_ame']}],['village_ame',{war:'the Border War against Amegakure'}],['village_ame',{fr:['Amegakure']}],['village_ame',{fr:['Rain']}],
 ['village_kiri',{fr:['village_kiri']}],['village_iwa',{war:'the Great War against Iwagakure'}]].concat(['village_oto','village_taki','village_kusa'].filter(v=>V[v]).map(v=>[v,{fr:[v]}]));
for(const [vid,m] of cases){for(let i=0;i<60;i++){const vs=FM.voices(Object.assign({t:'war_win'},m));const e=vs.find(v=>v.r==='enemy');if(!e)continue;
  if(e.w!=='in '+V[vid].n||e.n.indexOf(V[vid].s||V[vid].n)<0)fail(vid+' wrong enemy speaker: '+e.n+' / '+e.w);}}
console.log('C. war enemy voice comes from the defeated village ('+cases.map(c=>c[0]).join(', ')+'): OK');
// D. end-to-end: real fmCheck path carries a2.fr
S.wy=S.wy||{};S.wy.past=[{k:'x',n:'The Border War',kind:'c',out:'victory',fr:['village_ame']}];
const pops=[];const o=ev('queueModal');ev('(function(f){var q=queueModal;queueModal=function(m){f(m);return q.apply(this,arguments);};})')(m=>pops.push(m));
S.rank='jonin';try{ev('fmS()').sn.past=0;}catch(e){}ev('fmCheck()');const r=pops.find(p=>/Word spreads/.test(p.title||'')&&/Border War|is won/.test(p.tag||''));
if(r){if(/Kirigakure|Iwagakure|Kumogakure|Sunagakure/.test(r.html)&&!/Amegakure/.test(r.html))fail('wrong village in reaction');console.log('D. reaction: '+r.tag+(/in Amegakure/.test(r.html)?' · Amegakure voice':'')+': OK');}
else console.log('D. (no war reaction fired in this state; covered by C)');
console.log('SMOKE-MSYS-FAME OK');
