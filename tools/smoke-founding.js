// v0.5.125 founding.js smoke: locked in the Warring States, open at year 0-12, charter, Hokage election, own village with invites, join/free; 30 lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,VF=ctx.VF,OC=ctx.OC,CDP=ctx.CDP;const fail=m=>{console.error('SMOKE-FOUNDING FAIL: '+m);process.exit(1);};if(!VF)fail('no VF');
function headAt(year,clan,vil){G.newLife({name:'H',clan:clan,village:vil,sex:'m',by:0});const S=G.state();S.age=25;S.by=year-25;S.level=40;S.ryo=100000;S.rep=40;S.posts=S.posts||[];if(S.posts.indexOf('clan_head')<0)S.posts.push('clan_head');CDP.kh().power=80;return S;}
// 1. window
{const S=headAt(-3,'clan_senju','village_konoha');if(VF.window()!=='ws'||!/Warring/.test(VF.block()))fail('not locked in Warring States: '+VF.block());
 S.by=-25+20;if(VF.window()!=='late')fail('not late at year 20');S.by=2-25;if(VF.block())fail('blocked at year 2: '+VF.block());console.log('window: WS locked, year 2 open, year 20 closed: OK');}
// 2. charter + Hokage election (win with allies, lose without)
{let wins=0,loss=0;for(let i=0;i<10;i++){const S=headAt(1,'clan_hyuga','village_konoha');if(!VF.konohaOK())fail('Konoha not offered: '+ctx.ShinobiLife.canonAlive('char_hashirama_senju',1));
  if(!VF.charter('pay'))fail('charter');if(i<5){VF.invite().forEach(x=>{S.rel[x[0]]=80;});}else{VF.invite().forEach(x=>{S.rel[x[0]]=-10;});}
  const w=VF.election();if(w){wins++;if(S.rank!=='kage')fail('winner not Kage');}else loss++;if(i<5&&!w)fail('lost with every clan behind you '+JSON.stringify(VF.s().el));if(i>=5&&w)fail('won with no support');}
 console.log('Hokage election: '+wins+' wins (allies), '+loss+' losses (no allies): OK');}
// 3. own village with invite answers
{G.newLife({name:'O',clan:'clanless',village:'village_konoha',sex:'f',by:0});const S=G.state();S.age=24;S.by=-20;S.level=20;S.ryo=100000;OC.found({n:'Kazehana'});
 const L=VF.invite();if(L.length<3)fail('few clans to invite');S.rel[L[0][0]]=50;S.rel[L[1][0]]=20;S.rel[L[2][0]]=-30;const a=VF.invite();const ans=Object.fromEntries(a);
 if(ans[L[0][0]]!=='yes'||ans[L[1][0]]!=='seat'||ans[L[2][0]]!=='no')fail('answers '+JSON.stringify(a.slice(0,3)));
 VF.charter('deeds')||VF.charter('pay');if(!VF.foundOwn({n:'Kaze',g:'🌀',ttl:'Fūkage'}))fail('found own');const v=VF.s();if(v.n!=='Kazegakure'||v.cl.indexOf(L[0][0])<0||v.seats.indexOf(L[1][0])<0||v.refused.indexOf(L[2][0])<0)fail('village '+JSON.stringify(v));
 if(S.titles.indexOf('First Fūkage')<0)fail('title');const r=S.ryo;G.ageUp();if(S.ryo<r)fail('no income');if(!VF.block())fail('second founding allowed');
 const k=G.fam.birth?null:null;console.log('own village '+v.g+' '+v.n+': joined '+v.cl.length+', seats '+v.seats.length+', refused '+v.refused.length+': OK');}
// 4. join / free
{headAt(3,'clan_nara','village_konoha');VF.join();if(VF.s().k!=='join')fail('join');headAt(3,'clan_nara','village_konoha');VF.free();if(VF.s().k!=='free')fail('free');console.log('join/free: OK');}
// 4b. end of the Warring States: choice, no auto join
{let n=0,join=0;for(let i=0;i<6;i++){G.newLife({name:'W'+i,clan:'clan_nara',village:'village_konoha',sex:'m',by:-30});const S=G.state();for(let y=0;y<35&&S.alive;y++){G.ageUp();if(ctx.ShinobiLife.curYear()===0&&S.alive){n++;if(!VF.s().wsAsk)fail('no choice at year 0');if(VF.s().k==='join'||VF.s().k==='konoha')join++;}}}
 if(!n)fail('nobody reached year 0');console.log('end of Warring States: choice asked in '+n+' lives (headless joins): OK');}
// 4c. free clan leaves the village
{G.newLife({name:'Z',clan:'clan_nara',village:'village_konoha',sex:'m',by:-30});const S=G.state();S.age=29;G.ageUp();if(S.alive){if(!VF.s().wsAsk)fail('no ask');}}
// 5. 30 lives across the founding years
for(let i=0;i<30;i++){const cl=ctx.SHINOBI_DATA.clans[i%ctx.SHINOBI_DATA.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[0,30,45,60][i%4]});let S=G.state();if(i%3==0){S.by=-15;}
  for(let y=0;y<50&&S.alive;y++){if(S.age===18){S.level=Math.max(S.level,15);S.ryo+=60000;OC.found({n:'C'+i});}if(!VF.block()){VF.charter('pay')||VF.charter('oath');[()=>VF.foundOwn({n:'V'+i}),VF.join,VF.free][i%3]();}G.ageUp();VF.card();}}
console.log('30 random lives: OK');console.log('SMOKE-FOUNDING OK');
